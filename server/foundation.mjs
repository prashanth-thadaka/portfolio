// Credentials, verification codes and session cookies must never enter the activity log.
function recordAccess(q,actor,action,reference=''){
  return q('INSERT INTO access_events VALUES(?,?,?,?)',actor,action,reference,Date.now())
}
function identityEmail(value,channel){
  const address=text(value,140,5).toLowerCase()
  if(channel!=='live')return email(address)
  return /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(address)&&
    !/\.(test|example|invalid|localhost)$/.test(address)?address:''
}
async function mailCode(env,to,purpose,code){
  if(!productionBuild && clientChannel(env)!=='live' && typeof env.VH_TEST_MAIL==='function'){
    return env.VH_TEST_MAIL({to,purpose,code})
  }
  if(!productionBuild||clientChannel(env)!=='live'||!env.AUTH_RESEND_KEY||!identityEmail(env.AUTH_FROM,'live'))
    throw Error('Mail not configured')
  const task=purpose.startsWith('change:')?'confirm your sign-in email change':{join:'create your client account',reset:'reset your client password',
    partner:'verify your partner email',recover:'reset your partner password',login:'complete your sign-in'}[purpose]
  const link=purpose==='reset'?'\n\nOpen the reset form with your code included\n'+env.PAYU_PUBLIC_ORIGIN+'/client-dashboard/#reset='+code:''
  const res=await fetch('https://api.resend.com/emails',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer '+env.AUTH_RESEND_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:env.AUTH_FROM,to:[to],subject:'Veehoster verification code',
      text:'Use this code to '+task+' on Veehoster.\n\n'+code+link+'\n\nIt expires in 15 minutes. Never share this code. If you did not request it, ignore this message.'})
  })
  if(!res.ok)throw Error('Mail unavailable')
}
async function issueCode(env,q,now,address,purpose){
  const code=key(16),proof=await digest(code)
  await env.DB.batch([q('DELETE FROM account_proofs WHERE expires<=?',now),
    q('INSERT OR REPLACE INTO account_proofs VALUES(?,?,?,?)',purpose,address,proof,now+900000)])
  try{await mailCode(env,address,purpose,code)}
  catch(err){
    await q('DELETE FROM account_proofs WHERE proof=?',proof).run()
    throw err
  }
}
async function consumeCode(q,now,address,purpose,code){
  const result=await q('DELETE FROM account_proofs WHERE purpose=? AND recipient=? AND proof=? AND expires>?',
    purpose,address,await digest(text(code,32,32).toLowerCase()),now).run()
  return !!result.meta.changes
}
async function requestCode(request,env,q,now,data,ctx){
  const channel=clientChannel(env), {purpose}=data
  const address=identityEmail(data.email,channel)
  if(!channel||!address||!['join','reset','partner','recover'].includes(purpose))
    return fail(channel==='live'?'Check the email address.':'Use an email ending in .test for this preview.')
  if(!await intakeLimit(request,q,now,'verification',10) ||
     !await intakeLimit(new Request(request.url),q,now,'verification:'+address,3))
    return fail('Too many requests. Please wait ten minutes.',429)
  if(productionBuild?(!env.AUTH_RESEND_KEY||!identityEmail(env.AUTH_FROM,'live')):typeof env.VH_TEST_MAIL!=='function')
    return fail('Email verification is unavailable. Please contact support.',503)
  const send=async()=>{
    const partner=['partner','recover'].includes(purpose)
    const found=partner?await q('SELECT id FROM partners WHERE email=?',address).first():
      await q('SELECT id FROM client_accounts WHERE channel=? AND email=? AND password_hash IS NOT NULL',channel,address).first()
    if(!partner&&purpose==='reset'){
      const user=await byLogin(q,channel,address)
      if(user?.password_hash)await issueCode(env,q,now,address,purpose)
      return
    }
    if(!partner&&(await byLogin(q,channel,address))?.password_hash)return
    if(Boolean(found)===['recover','reset'].includes(purpose))
      await issueCode(env,q,now,address,purpose)
  }
  // Queue both paths equally so that a mail round trip cannot reveal account existence.
  if(ctx?.waitUntil)ctx.waitUntil(send().catch(()=>console.error('Verification delivery failed')))
  else try{await send()}catch{return fail('Verification delivery unavailable.',503)}
  return reply({ok:true})
}
async function completeClient(request,env,q,now,data,channel){
  const address=identityEmail(data.email,channel), purpose=data.purpose
  if(!address||!['join','reset'].includes(purpose)||typeof data.password!=='string'||
    data.password.length<12||data.password.length>128)return fail('Check the email and password. Use 12 to 128 characters.')
  if(!await intakeLimit(request,q,now,'client-proof',10))return fail('Too many attempts.',429)
  const denied=()=>fail('Check your code or request a new one.',401)
  if(!await consumeCode(q,now,address,purpose,data.code))return denied()
  const salt=key(16),pw=await passwordHash(data.password,salt)
  if(purpose==='join'&&!await byLogin(q,channel,address))
    await q('INSERT OR IGNORE INTO client_accounts(id,channel,email) VALUES(?,?,?)',key(16),channel,address).run()
  const login=await byLogin(q,channel,address)
  if(!login)return denied()
  const account=await q(`UPDATE client_accounts SET salt=?,password_hash=?,revision=revision+1,code_hash=NULL,code_expiry=NULL
    WHERE channel=? AND id=? AND revision=? AND password_hash IS ${purpose==='join'?'':'NOT '}NULL
    AND NOT EXISTS (SELECT 1 FROM account_security WHERE account=client_accounts.id AND locked=1)
    RETURNING id,revision`,salt,pw,channel,login.id,login.revision).first()
  if(!account)return denied()
  await env.DB.batch([q('DELETE FROM client_sessions WHERE account=?',account.id),recordAccess(q,account.id,purpose)])
  if(purpose==='reset')return reply({signIn:true})
  return clientSession(request,q,now,account)
}
async function clientSession(request,q,now,account,recovered=false){
  const session=key(), previous=await digest(request.headers.get('cookie')?.match(/(?:^|;\s*)vhClient=([a-f0-9]{64})\b/)?.[1]||'')
  await q('DELETE FROM client_sessions WHERE expires<=? OR token=?',now,previous).run()
  await q('INSERT INTO client_sessions VALUES(?,?,?,?)',await digest(session),account.id,account.revision,now+28800000).run()
  if(recovered)await q("UPDATE client_factors SET recovery=? WHERE account=? AND recovery='' AND enabled=1",
    'session:'+await digest(session),account.id).run()
  return reply({ok:true},200,'vhClient='+session+'; HttpOnly; SameSite=Strict; Path=/api/partner/; Max-Age=28800'+(request.url.startsWith('https:')?'; Secure':''))
}

function billingFields(data){
  const fields={name:60,phone:10,company:90,address:180,city:60,region:60,postal:16,country:60,tax_id:24}
  const profile={}
  for(const [field,max] of Object.entries(fields)){
    const value=data?.[field]??''
    if(typeof value!=='string'||value.length>max||/[<>\x00-\x1f]/.test(value))return null
    profile[field]=value.trim()
  }
  if(!/^[\p{L}][\p{L}\p{M} .'-]+$/u.test(profile.name)||!/^\d{10}$/.test(profile.phone)||
     !profile.address||!profile.city||!profile.region||!profile.postal||!profile.country)return null
  return profile
}
async function profileFor(q,account){
  const row=await q('SELECT * FROM client_profiles WHERE account=?',account.id).first()
  const login=(await q('SELECT address FROM login_addresses WHERE account=?',account.id).first())?.address||account.email
  const security=await q('SELECT second_factor FROM account_security WHERE account=?',account.id).first()
  return {...(row?billingFields(row):{}),revision:row?.revision||0,email:account.email,login,extra:!!security?.second_factor}
}
async function accountTools(op,request,env,q,now,account,data){
  if(op==='client-profile')return reply(await profileFor(q,account))
  if(op==='client-save-profile'){
    const fields=billingFields(data)
    if(!fields||!Number.isInteger(data.revision))return fail('Check your billing details, address and ten-digit phone number.')
    const result=await q(`INSERT INTO client_profiles SELECT ?,?,?,?,?,?,?,?,?,?,1,? WHERE ?=0 OR EXISTS
      (SELECT 1 FROM client_profiles WHERE account=? AND revision=?)
      ON CONFLICT(account) DO UPDATE SET name=excluded.name,phone=excluded.phone,company=excluded.company,
      address=excluded.address,city=excluded.city,region=excluded.region,postal=excluded.postal,
      country=excluded.country,tax_id=excluded.tax_id,revision=client_profiles.revision+1,updated=excluded.updated
      WHERE client_profiles.revision=?`,account.id,...Object.values(fields),now,data.revision,account.id,data.revision,data.revision).run()
    if(!result.meta.changes)return fail('Billing details changed. Refresh your account.',409)
    return reply(await profileFor(q,account))
  }
  const sessions=await q(`SELECT token,expires FROM client_sessions WHERE account=? AND revision=? AND expires>? ORDER BY expires DESC`,
    account.id,account.revision,now).all()
  if(op==='client-sessions')return reply({sessions:await Promise.all(sessions.results.map(async s=>({
    id:await digest('device:'+s.token),current:s.token===account.session,expires:s.expires})))})
  if(op==='client-remove-session'){
    for(const s of sessions.results)if(s.token!==account.session&&await digest('device:'+s.token)===data.id){
      await q('DELETE FROM client_sessions WHERE token=? AND account=?',s.token,account.id).run()
      await recordAccess(q,account.id,'client-remove-session').run()
      return reply({ok:true})
    }
    return fail('This session is no longer available.',404)
  }
  if(!await intakeLimit(request,q,now,'client-settings',6))return fail('Too many attempts.',429)
  const current=await q('SELECT * FROM client_accounts WHERE id=? AND revision=?',account.id,account.revision).first()
  if(!current||typeof data.current!=='string'||data.current.length>128||await passwordHash(data.current,current.salt)!==current.password_hash)
    return fail('Check your current password.',403)
  if(op==='client-change-email')return changeLogin(request,env,q,now,account,data,clientChannel(env))
  const changing=op==='client-password'
  if(changing&&(typeof data.password!=='string'||data.password.length<12||data.password.length>128||data.password===data.current))
    return fail('Choose a different password of 12 to 128 characters.')
  if(!changing&&typeof data.extra!=='boolean')return fail('Choose a sign-in preference.')
  if(!changing&&data.extra&&!(productionBuild?env.AUTH_RESEND_KEY&&identityEmail(env.AUTH_FROM,'live'):env.VH_TEST_MAIL))
    return fail('Email verification is unavailable.',503)
  const salt=changing?key(16):current.salt
  const hash=changing?await passwordHash(data.password,salt):current.password_hash
  const login=(await q('SELECT address FROM login_addresses WHERE account=?',account.id).first())?.address||account.email
  const batch=await env.DB.batch([
    ...changing?[]:[q(`INSERT INTO account_security(account,second_factor)
       SELECT id,? FROM client_accounts WHERE id=? AND revision=? ON CONFLICT(account) DO UPDATE SET second_factor=excluded.second_factor`,
       Number(data.extra),current.id,current.revision)],
    q(`UPDATE client_accounts SET salt=?,password_hash=?,code_hash=NULL,code_expiry=NULL,revision=revision+1
       WHERE id=? AND revision=?`,salt,hash,current.id,current.revision),
    q('DELETE FROM account_proofs WHERE recipient=? AND purpose IN (?,?,?)',login,'reset','join','login'),
    recordAccess(q,account.id,op)
  ])
  if(!batch[changing?0:1].meta.changes)return fail('Sign in again to update your settings.',401)
  return clientSession(request,q,now,{...current,revision:current.revision+1})
}

// The owner ID and staff grants come exclusively from operator configuration.
function staffGrant(env,id){
  const mappings=JSON.parse(env.VH_STAFF||'{}')
  const entry=Object.hasOwn(mappings,id)?mappings[id]:{}
  if(id===env.OWNER_PARTNER_ID)return {...entry,role:'Owner'}
  return ['Admin','CRM','Billing','Support'].includes(entry.role)?entry:null
}
async function staffBinding(member,grant){
  return digest(JSON.stringify([member.password_hash,grant]))
}
async function staffFactor(q,id,secret,code,now){
  if(!/^[A-Z2-7]{32}$/.test(secret||'')||typeof code!=='string'||!/^\d{6}$/.test(code))return false
  const bits=[...secret].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('')
  const raw=Uint8Array.from(bits.match(/.{8}/g),byte=>parseInt(byte,2))
  const hmac=await crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-1'},false,['sign'])
  for(const offset of [0,-1,1]){
    const step=Math.floor(now/30000)+offset, counter=new DataView(new ArrayBuffer(8))
    counter.setBigUint64(0,BigInt(step))
    const signature=new DataView(await crypto.subtle.sign('HMAC',hmac,counter))
    const value=(signature.getUint32(signature.getUint8(19)&15)&0x7fffffff)%1000000
    if(value.toString().padStart(6,'0')===code){
      const result=await q(`INSERT INTO staff_steps VALUES(?,?) ON CONFLICT(partner) DO UPDATE SET step=excluded.step
        WHERE excluded.step>staff_steps.step`,id,step).run()
      return !!result.meta.changes
    }
  }
  return false
}
async function staffDesk(op,data,q,now,env,viewer,grant){
  const {role}=grant
  const sales=role==='CRM'||role==='Admin',billing=role==='Billing'||role==='Admin'
  const support=role==='Support'||role==='Admin'
  const assigned=id=>role==='Admin'||Array.isArray(grant.orders)&&grant.orders.includes(id)
  const denied=()=>fail('This action requires additional access.',403)
  const routed=support&&role!=='Admin'?new Map((await q("SELECT id,assignee FROM client_requests WHERE state='Open' AND assignee<>''").all()).results.map(r=>[r.id,r.assignee])):new Map()
  const canHandle=(lead,ticket)=>routed.has(ticket)?routed.get(ticket)===viewer.id:assigned(lead)
  if(op==='crm'){
    const list=await salesRows(q)
    const rows=[]
    for(const row of list){
      if(row.order){
        if(row.order.channel!==clientChannel(env))continue
        const requests=support?row.order.client.requests.filter(r=>r.state==='Open'&&canHandle(row.id,r.id)):[]
        if(!billing&&!requests.length)continue
        const {id,name,service,created,source}=row
        const {channel,payment,fulfillment,total,attempts}=row.order
        rows.push({id,name,service,created,source,email:'',brief:'',stage:'Won',order:{channel,payment,fulfillment,
          total:billing?total:0,attempts:billing?attempts:[],client:{requests}}})
      }else if(sales){
        const {registration,...contact}=row
        rows.push(contact)
      }
    }
    return reply({role,rows,services,live:env.HUB_LIVE==='true',messages:{entries:[]}})
  }
  let response
  if(billing&&['crm-billing','crm-billing-history'].includes(op))return ownerBilling(op,data,q,now,env)
  if(support&&op==='crm-client-resolve'&&canHandle(data.id,data.request)){
    const [row]=await salesRows(q,text(data.id,14,14))
    if(!row?.order||row.id!==data.id)return denied()
    if(!row.order.client.requests.some(r=>r.id===data.request&&r.state==='Open'))return denied()
    response=await ownerClient(op,data,row,q,now,env,false,role==='Support'?viewer.id:'')
  }else if(sales&&['crm-create','crm-contact','crm-save','crm-history'].includes(op)){
    if(op!=='crm-create'&&(!text(data.id,14)||data.id!==data.id.trim()||await lastOrder(q,data.id)))return denied()
    response=await salesApi(op,data,q,now,env,false)
  }else return denied()
  if(response.ok&&op!=='crm-history')await recordAccess(q,viewer.id,op,text(data.id,14)).run()
  return response
}

function byLogin(q,channel,address){
  return q(`SELECT a.*,COALESCE(l.address,a.email) login FROM client_accounts a
    LEFT JOIN login_addresses l ON a.id=l.account
    WHERE a.channel=? AND COALESCE(l.address,a.email)=?`,channel,address).first()
}
// A sign-in change must not reassign another customer's orders or modify the registrar contact.
async function changeLogin(request,env,q,now,account,data,channel){
  const next=identityEmail(data.email,channel)
  const prior=(await q('SELECT address FROM login_addresses WHERE account=?',account.id).first())?.address||account.email
  if(!next||next===prior||!await intakeLimit(request,q,now,'login-change',6))return fail('Check your new address or try again later.')
  const purpose='change:'+account.id+':'+account.revision+':'+await digest(next)
  if(!data.newCode){
    if(!await intakeLimit(new Request(request.url),q,now,'verification:'+next,3))return fail('Please wait ten minutes.',429)
    try{await Promise.all([issueCode(env,q,now,next,purpose),issueCode(env,q,now,prior,purpose)])}
    catch{return fail('Could not send verification codes. Try again later.',503)}
    return reply({challenge:true})
  }
  if(!await consumeCode(q,now,prior,purpose,data.oldCode)||!await consumeCode(q,now,next,purpose,data.newCode))
    return fail('Request fresh codes and check both addresses.',403)
  const [updated]=await env.DB.batch([
    q(`INSERT INTO login_addresses(account,channel,address) SELECT id,channel,? FROM client_accounts
      WHERE id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM client_accounts WHERE channel=? AND email=? AND id<>?)
      AND NOT EXISTS(SELECT 1 FROM login_addresses WHERE channel=? AND address=?)
      ON CONFLICT(account) DO UPDATE SET address=excluded.address`,next,account.id,account.revision,channel,next,account.id,channel,next),
    q(`UPDATE client_accounts SET revision=revision+1,code_hash=NULL,code_expiry=NULL WHERE id=? AND revision=?
       AND EXISTS(SELECT 1 FROM login_addresses WHERE account=? AND address=?)`,account.id,account.revision,account.id,next),
    q("DELETE FROM account_proofs WHERE recipient IN (?,?) AND purpose IN ('reset','join','login')",prior,next)
  ])
  if(!updated.meta.changes)return fail('Cannot use this address. Verify your details and try again.',409)
  await recordAccess(q,account.id,'login-change').run()
  return clientSession(request,q,now,{...account,revision:account.revision+1})
}
