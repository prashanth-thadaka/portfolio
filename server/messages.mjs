// Live dispatch is exclusive to the Worker scheduled handler. No browser send endpoint.
const oneDay = 86400000
const contactKey = (channel,destination)=>digest(channel+'|'+destination.toLowerCase())
const messageQuery = env=>(sql,...args)=>env.DB.prepare(sql).bind(...args)
function messagingMode(env,channel) {
  if (env.MESSAGING_MODE!=='live') return 'Preview'
  if (env.HUB_LIVE!=='true'||!env.OWNER_PARTNER_ID) return 'Paused'
  const ready=channel==='Email' ? env.RESEND_API_KEY && /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.FOLLOWUP_FROM||'') &&
    /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.FOLLOWUP_ORIGIN||'') :
    env.WA_ACCESS_TOKEN && env.WA_APP_SECRET && env.WA_VERIFY_TOKEN && /^\d+$/.test(env.WA_PHONE_ID||'') &&
    /^v\d+\.0$/.test(env.WA_GRAPH_VERSION||'') && env.WA_TEMPLATES_APPROVED==='true'
  return ready?'Live':'Paused'
}
async function suppressContact(env,recipient,now) {
  const q=messageQuery(env)
  await env.DB.batch([
    q('INSERT OR IGNORE INTO crm_suppression VALUES(?,?)',recipient,now),
    q("UPDATE crm_messages SET state='Cancelled',detail='Recipient opted out',updated=? WHERE recipient=? AND state='Scheduled'",now,recipient),
  ])
}
async function cancelChanged(q,lead,now) {
  // Re-read source revisions before delivery too, even if this cleanup fails.
  await q(`UPDATE crm_messages SET state='Cancelled',detail='Lead changed. Review before rescheduling.',updated=?
    WHERE state='Scheduled' AND lead=? AND (
      revision<>COALESCE((SELECT MAX(revision) FROM crm_sales WHERE lead=?),0) OR
      profile_version<>COALESCE((SELECT profile_version FROM crm_manual WHERE id=?),0))`,now,lead,lead,lead).run()
}
async function messageOverview(q,env,now) {
  // In the private preview, advance only simulated messages when the owner refreshes.
  if (env.MESSAGING_MODE!=='live') await processMessages(env,now,true)
  const {results}=await q(`SELECT id,lead,channel,template,mode,state,scheduled,updated,detail
    FROM crm_messages ORDER BY scheduled DESC`).all()
  const {results:copies}=await q('SELECT * FROM crm_email_templates').all()
  return {entries:results,copies:Object.fromEntries(copies.map(c=>[c.template,c])),
    modes:{Email:messagingMode(env,'Email'),WhatsApp:messagingMode(env,'WhatsApp')}}
}
async function messageApi(op,data,q,now,env) {
  if (op==='crm-template') {
    const {template,subject,body}=data
    if(!Object.hasOwn(messageTemplates,template)||!validEmailCopy(subject,body))
      return fail('Use plain text, a single subject line and both {name} and {service} in the body. Remove links and extra placeholders.')
    await q(`INSERT INTO crm_email_templates VALUES(?,?,?,?) ON CONFLICT(template)
      DO UPDATE SET subject=excluded.subject,body=excluded.body,updated=excluded.updated`,template,subject,body,now).run()
    return reply({ok:true})
  }
  const id=text(data.id,20)
  if(!id) return fail('Choose one lead.')
  const [lead]=await salesRows(q,id)
  if(!lead) return fail('Lead not found.',404)
  if(op==='crm-messages') {
    const {results}=await q(`SELECT m.id,channel,destination,template,subject,body,permission,mode,state,
      created,scheduled,updated,detail,provider_id,stopped FROM crm_messages m
      LEFT JOIN crm_suppression s ON s.recipient=m.recipient WHERE m.lead=? ORDER BY created DESC`,id).all()
    const emailBlocked=!!await q('SELECT 1 FROM crm_suppression WHERE recipient=?',await contactKey('Email',lead.email)).first()
    return reply({results,emailBlocked})
  }
  if(op==='crm-cancel'||op==='crm-stop') {
    const item=await q('SELECT id,recipient FROM crm_messages WHERE lead=? AND id=?',id,text(data.message,32)).first()
    if(!item) return fail('Message no longer available.',404)
    if(op==='crm-stop') await suppressContact(env,item.recipient,now)
    else {
      const result=await q("UPDATE crm_messages SET state='Cancelled',detail='Cancelled by owner',updated=? WHERE id=? AND state='Scheduled'",now,item.id).run()
      if(!result.meta.changes) return fail('This message is no longer pending.',409)
    }
    return reply({ok:true})
  }
  if(op!=='crm-schedule') return fail('Unknown action.',404)
  const {channel,template,consent,approved}=data
  if(!['Email','WhatsApp'].includes(channel)||typeof template!=='string'||!Object.hasOwn(messageTemplates,template)) return fail('Choose a channel and template.')
  const mode=messagingMode(env,channel)
  if(mode==='Paused'||mode!==data.mode) return fail('Delivery settings changed or incomplete. Refresh and review.',409)
  if(!salesOpen(lead)||lead.revision!==data.revision||lead.profileVersion!==data.profileVersion)
    return fail('This lead is closed or changed. Refresh the CRM.',409)
  const destination=channel==='Email'?lead.email:text(data.phone,16)
  if(channel==='WhatsApp' && !(mode==='Live'?/^\+[1-9]\d{7,14}$/:/^\+120255501\d{2}$/).test(destination))
    return fail(mode==='Live'?'Enter the international WhatsApp number with + and country code.':'Use +12025550100 to +12025550199 for a fictional number.')
  if(mode==='Live' && (lead.email.endsWith('.test') || /^\+120255501\d{2}$/.test(destination))) return fail('Test records cannot receive live messages.')
  if(data.destination!==destination || consent!==true || approved!==true || !text(data.permission,160,5))
    return fail('Confirm the recipient, channel permission and exact follow-up.')
  const when=messageTime(data.when)
  if(!contactHours(when)||when<=now||when>now+30*oneDay)
    return fail('Choose a future time within 30 days, from 09:00 to 17:59 IST.')
  const custom=channel==='Email'?await q('SELECT subject,body FROM crm_email_templates WHERE template=?',template).first():null
  const copy=messageCopy(lead,channel,template,custom)
  if(data.subject!==copy.subject||data.body!==copy.body) return fail('The message has changed. Refresh and approve the new preview.',409)
  const recipient=await contactKey(channel,destination)
  const keyId='F-'+key(10)
  const added=await q(`INSERT OR IGNORE INTO crm_messages
    (id,lead,inquiry,referral,manual,revision,profile_version,channel,destination,recipient,template,
    subject,body,permission,mode,state,created,scheduled,updated)
    SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'Scheduled',?,?,?
    WHERE NOT EXISTS(SELECT 1 FROM crm_suppression WHERE recipient=?)
    AND NOT EXISTS(SELECT 1 FROM crm_messages WHERE (recipient=? OR lead=?) AND
      state IN ('Accepted','Delivered','Unknown','Simulated','Failed') AND updated>?)
    AND (SELECT COUNT(*) FROM crm_messages WHERE created>=? AND state<>'Cancelled')<25`,
    keyId,id,...salesKeys(lead),lead.revision,lead.profileVersion,
    channel,destination,recipient,template,copy.subject,copy.body,data.permission.trim(),mode,now,when,now,
    recipient,recipient,id,when-oneDay,now-oneDay).run()
  if(!added.meta.changes) return fail('Blocked. Check opt-outs, pending messages and the 24-hour contact limit. Maximum 25 schedules per day.',409)
  return reply({id:keyId},201)
}

async function providerRequest(env,row,fields,token) {
  const mail=row.channel==='Email'
  const url=mail?'https://api.resend.com/emails':
    `https://graph.facebook.com/${env.WA_GRAPH_VERSION}/${env.WA_PHONE_ID}/messages`
  const unsubscribe=env.FOLLOWUP_ORIGIN+'/follow-up/unsubscribe/'+token
  const payload=mail?{
    from:env.FOLLOWUP_FROM,to:[row.destination],subject:row.subject,text:row.body+'\n'+unsubscribe,
    headers:{'List-Unsubscribe':'<'+unsubscribe+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}
  }:{
    messaging_product:'whatsapp',to:row.destination.slice(1),type:'template',
    template:{name:'veehoster_'+row.template+'_v1',language:{code:'en_US'},
      components:[{type:'body',parameters:(fields.renewal||[fields.name,fields.service]).map(text=>({type:'text',text}))}]}
  }
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+(mail?env.RESEND_API_KEY:env.WA_ACCESS_TOKEN)}
  if(mail) headers['Idempotency-Key']='veehoster-'+row.id
  const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!res.ok) return {state:res.status>=500?'Unknown':'Failed',detail:'Provider HTTP '+res.status}
  const out=await res.json()
  const providerId=mail?out.id:out.messages?.[0]?.id
  if(!providerId) throw Error('No acknowledgement')
  return {state:'Accepted',detail:'Provider acknowledged the request',providerId}
}
async function processMessages(env,now,previewOnly=false) {
  const q=messageQuery(env)
  if(!previewOnly) await q("UPDATE crm_messages SET state='Unknown',detail='Interrupted. Check provider before rescheduling.',updated=? WHERE state='Sending' AND updated<?",now,now-900000).run()
  const {results}=await q(`SELECT * FROM crm_messages WHERE state='Scheduled' AND scheduled<=?
    ${previewOnly?"AND mode='Preview'":''} ORDER BY scheduled LIMIT 5`,now).all()
  for(const row of results) {
    const [lead]=await salesRows(q,row.lead)
    let reason=''
    if(!lead||!salesOpen(lead)||lead.revision!==row.revision||lead.profileVersion!==row.profile_version)
      reason='Lead changed or closed'
    else if(!await salesAllowed(q,clientChannel(env),lead.email,now))reason='Account delivery preferences'
    else if(row.mode!==messagingMode(env,row.channel)) reason='Delivery configuration changed'
    else if(row.mode==='Live' && (!contactHours(now)||now-row.scheduled>1800000)) reason='Delivery window expired'
    else if(row.mode==='Live' && !await q('SELECT id FROM partners WHERE id=?',env.OWNER_PARTNER_ID).first()) reason='Owner unavailable'
    else if(row.channel==='Email' && lead.email!==row.destination) reason='Address changed'
    else if(row.channel==='WhatsApp' && messageCopy(lead,row.channel,row.template).body!==row.body) reason='Template changed'
    if(reason) {
      await q("UPDATE crm_messages SET state='Cancelled',detail=?,updated=? WHERE id=? AND state='Scheduled'",reason,now,row.id).run()
      continue
    }
    const token=key()
    // Conditional claim prevents overlapping ticks from delivering the same message.
    const lock=await q(`UPDATE crm_messages SET state='Sending',updated=?,stop_hash=?
      WHERE id=? AND state='Scheduled' AND NOT EXISTS(SELECT 1 FROM crm_suppression WHERE recipient=?)
      AND revision=COALESCE((SELECT MAX(revision) FROM crm_sales WHERE lead=?),0)
      AND profile_version=COALESCE((SELECT profile_version FROM crm_manual WHERE id=?),0)`,
      now,await digest(token),row.id,row.recipient,row.lead,row.lead).run()
    if(!lock.meta.changes) continue
    let result={state:'Simulated',detail:'Preview only. No external message sent.'}
    if(row.mode==='Live') {
      try {
        result=await providerRequest(env,row,messageCopy(lead,row.channel,row.template).fields,token)
      } catch {
        result={state:'Unknown',detail:'No confirmation. Check the provider before rescheduling.'}
      }
    }
    // Retry only explicit rate rejection, once, with the original delivery idempotency key.
    if(row.channel==='Email'&&result.detail==='Provider HTTP 429'&&!row.retries&&contactHours(now+300000)){
      await q("UPDATE crm_messages SET retries=1,state='Scheduled',detail='Rate limited. One retry pending.',updated=?,scheduled=? WHERE id=? AND state='Sending'",now,now+300000,row.id).run()
      continue
    }
    await q("UPDATE crm_messages SET state=?,detail=?,provider_id=?,updated=? WHERE id=? AND state='Sending'",
      result.state,result.detail,result.providerId||null,now,row.id).run()
  }
}

async function emailStop(request,env) {
  const token=new URL(request.url).pathname.split('/').pop()
  if(!/^[a-f0-9]{64}$/.test(token)) return fail('Invalid link.',404)
  const page=body=>new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Veehoster email preferences</title><style>body{font:17px/1.6 system-ui;color:#142d66;background:#eef4ff;margin:8vw auto;max-width:32rem;padding:24px}button{font:inherit;color:white;background:#124ed8;padding:12px 20px;border-radius:25px;border:0;cursor:pointer}</style>
    <main><strong>Veehoster</strong><h1>Email preferences</h1>${body}</main></html>`,{
      headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'X-Robots-Tag':'noindex',"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}})
  if(request.method==='GET') return page('<p>Stop future automated email follow-ups from Veehoster?</p><form method="post"><button>Unsubscribe</button></form>')
  if(request.method!=='POST') return fail('Use the unsubscribe form.',405)
  const item=await messageQuery(env)("SELECT recipient FROM crm_messages WHERE stop_hash=? AND channel='Email' UNION ALL SELECT recipient FROM invoice_alerts WHERE stop_hash=? AND channel='Email'",await digest(token),await digest(token)).first()
  if(!item) return fail('This preference link is no longer available.',404)
  await suppressContact(env,item.recipient,Date.now())
  return page('<p>You have unsubscribed from automated Veehoster follow-ups by email.</p>')
}

async function whatsappEvents(request,env) {
  const params=new URL(request.url).searchParams
  if(request.method==='GET' && env.WA_VERIFY_TOKEN && params.get('hub.mode')==='subscribe' &&
      params.get('hub.verify_token')===env.WA_VERIFY_TOKEN)
    return new Response(params.get('hub.challenge'),{headers:{'Content-Type':'text/plain'}})
  const sig=request.headers.get('X-Hub-Signature-256')||''
  if(request.method!=='POST'||!env.WA_APP_SECRET||!env.WA_PHONE_ID||!/^sha256=[0-9a-f]{64}$/.test(sig))
    return fail('Webhook unavailable.',403)
  if(Number(request.headers.get('content-length'))>512000) return fail('Payload too large.',413)
  const raw=await request.arrayBuffer()
  const secret=await crypto.subtle.importKey('raw',enc(env.WA_APP_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify'])
  const bytes=Uint8Array.from(sig.slice(7).match(/../g),v=>parseInt(v,16))
  if(!await crypto.subtle.verify('HMAC',secret,bytes,raw)) return fail('Signature rejected.',403)
  const body=JSON.parse(new TextDecoder().decode(raw)),q=messageQuery(env)
  for(const entry of body.entry||[]) for(const change of entry.changes||[]) {
    const value=change.value
    if(value?.metadata?.phone_number_id!==env.WA_PHONE_ID) continue
    for(const message of value.messages||[]) {
      const answer=message.text?.body || message.button?.text || message.interactive?.button_reply?.title || ''
      if(/^\d{8,15}$/.test(message.from) && /^(stop|unsubscribe|cancel|opt out|end|quit)\b/i.test(answer.trim()))
        await suppressContact(env,await contactKey('WhatsApp','+'+message.from),Date.now())
    }
    for(const event of value.statuses||[]) {
      const state={delivered:'Delivered',read:'Delivered',failed:'Failed'}[event.status]
      if(state && event.id) await q(`UPDATE billing_alerts SET state=?,updated=? WHERE provider_id=? AND channel='WhatsApp' AND state='Accepted'`,state,Date.now(),event.id).run()
      if(state && event.id) await q(`UPDATE renewal_alerts SET state=?,updated=? WHERE provider_id=? AND channel='WhatsApp' AND state='Accepted'`,state,Date.now(),event.id).run()
      if(state && event.id) await q(`UPDATE crm_messages SET state=?,updated=?,detail=?
        WHERE provider_id=? AND channel='WhatsApp' AND state='Accepted'`,state,Date.now(),'WhatsApp delivery update',event.id).run()
    }
  }
  return reply({ok:true})
}
