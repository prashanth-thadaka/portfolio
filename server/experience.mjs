// Ticket threads inherit order ownership. Internal notes never enter client payloads.
async function ticketDesk(op,request,env,q,now,data,viewer){
  const client=viewer.role==='Client',manager=['Owner','Admin'].includes(viewer.role)
  const channel=clientChannel(env)
  if(!channel)return fail('Support unavailable.',503)
  const fields=`SELECT r.*,s.hostname,
    (SELECT MIN(p.created) FROM ticket_posts p WHERE p.request=r.id AND p.author='Team' AND p.kind IN ('Reply','Resolve')) AS firstReply FROM client_requests r JOIN shop_orders o ON o.id=r.lead
    JOIN inquiries i ON i.id=o.id LEFT JOIN client_services s ON s.lead=r.lead AND s.kind=r.kind
    WHERE o.channel=?`
  const allowed=r=>manager||client||r.assignee===viewer.id||(!r.assignee&&Array.isArray(viewer.orders)&&viewer.orders.includes(r.lead))
  const list=op.endsWith('tickets')
  if(!list&&!/^S-[A-F0-9]{12}$/.test(data.request))return fail('Check ticket.')
  const rows=(await q(fields+(client?' AND i.email=?':'')+(list?'':' AND r.id=?')+' ORDER BY r.created DESC',
    channel,...client?[viewer.email]:[],...list?[]:[data.request]).all()).results.filter(allowed)
  const staff=manager?Object.entries(JSON.parse(env.VH_STAFF||'{}')).filter(([,v])=>v.role==='Support').map(([id])=>id):[]
  if(list){
    const tickets=rows.map(({assignee,priority,...r})=>({...r,target:r.created+3600000*({Urgent:2,High:8,Normal:24}[priority]),...(client?{}:{assignee,priority})}))
    return reply({tickets,staff})
  }
  const r=rows[0]
  if(!r)return fail('Ticket unavailable.',404)
  const action=data.action||'Read'
  if(action==='Read'){
    const {results:posts}=await q(`SELECT author,kind,body,attachment,created FROM ticket_posts WHERE request=?
      ${client?"AND kind='Reply'":''} ORDER BY version`,r.id).all()
    return reply({posts,version:r.version})
  }
  if(!await intakeLimit(request,q,now,'ticket-edit',30))return fail('Please try again later.',429)
  if(data.version!==r.version)return fail('This ticket changed. Refresh the conversation.',409)
  const body=text(data.body,1500,2),attachment=data.attachment??''
  if(typeof attachment!=='string'||enc(attachment).length>32768||
     /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(attachment)||
     attachment&&action!=='Reply')return fail('Attach a plain text log up to 32 KB.')
  if(['Reply','Note','Resolve'].includes(action)&&(!body||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(body)))return fail('Write a message up to 1,500 characters.')
  let change='',params=[]
  const open=r.state==='Open'
  if(['Resolve','Reopen'].includes(action)&&await q('SELECT request FROM service_changes WHERE request=?',r.id).first())
    return fail('Managed service changes require a separate owner decision in Operations.',409)
  if(action==='Reply'&&open||action==='Note'&&!client&&open){
    change='rating=NULL'
  }else if(action==='Route'&&manager&&open&&['Normal','High','Urgent'].includes(data.priority)&&
      (data.assignee===''||staff.includes(data.assignee))){
    if(data.department&&!['Support','Hosting','Domains','Billing','Design'].includes(data.department))return fail('Check department.')
    change='priority=?,assignee=?,department=?'
    params=[data.priority,data.assignee,data.department||r.department]
  }else if(action==='Escalate'&&open&&r.priority!=='Urgent'){
    change="priority='Urgent'"
  }else if(action==='Resolve'&&!client&&open&&!r.action.startsWith('Renew')){
    if(body.length>300)return fail('Keep the resolution within 300 characters.')
    change="state='Completed',response=?,closed=?"
    params=[body,now]
  }else if(action==='Reopen'&&!open){
    change="state='Open',response=NULL,closed=NULL,rating=NULL"
  }else if(action==='Rate'&&client&&!open&&Number.isInteger(data.rating)&&data.rating>=1&&data.rating<=5){
    change='rating=?'
    params=[data.rating]
  }else return fail('This action is unavailable. Manage renewals through the order.',409)
  const version=r.version+1
  const message=action==='Route'?data.priority+' · '+(data.assignee||'Unassigned'):
    action==='Rate'?String(data.rating):action==='Reopen'?r.response||'Reopened':body
  try{
    // A version collision aborts the batch, including the post and the audit row.
    await env.DB.batch([
      q(`INSERT INTO ticket_posts VALUES(?,?,?,?,?,?,?)`,r.id,version,client?'Customer':'Team',action,message,attachment,now),
      q(`UPDATE client_requests SET ${change},version=? WHERE id=? AND version=?`,...params,version,r.id,r.version),
      recordAccess(q,viewer.id,'ticket-'+action,r.id)
    ])
  }catch(error){
    if(/unique|constraint/i.test(String(error)))return fail('Refresh your tickets. An open request may already exist.',409)
    throw error
  }
  return reply({ok:true})
}

async function inboxState(q,account,env){
  const state=await q('SELECT * FROM client_inbox WHERE account=?',account.id).first()
  const events=await q(`SELECT action,recorded FROM access_events WHERE actor=? AND action NOT LIKE 'ticket-%'
    ORDER BY recorded DESC LIMIT 20`,account.id).all()
  const enrolled=await q('SELECT enabled,recovery FROM client_factors WHERE account=?',account.id).first()
  return {read:JSON.parse(state?.read_ids||'[]'),muted:JSON.parse(state?.muted||'[]'),events:events.results,
    recovered:enrolled?.recovery==='session:'+account.session,available:/^[0-9a-f]{64}$/.test(env.CLIENT_FACTOR_KEY||''),enrolled:!!enrolled?.enabled}
}
async function inboxSettings(request,q,now,account,data){
  if(!await intakeLimit(request,q,now,'inbox',80))return fail('Please try again later.',429)
  const mute=Array.isArray(data.muted),values=mute?data.muted:data.read
  if(!Array.isArray(values)||values.length>200||!values.every(v=>typeof v==='string'&&
    (mute?['Services','Payments','Support','Renewals'].includes(v):/^[A-Za-z0-9:_.-]{1,110}$/.test(v))))return fail('Check preferences.')
  const field=mute?'muted':'read_ids'
  await q(`INSERT INTO client_inbox(account,${field}) VALUES(?,?) ON CONFLICT(account)
    DO UPDATE SET ${field}=excluded.${field}`,account.id,JSON.stringify([...new Set(values)])).run()
  return reply({ok:true})
}

// A separate deployment key protects authenticator seeds at rest. Bind ciphertext to the client.
async function factorSeed(env,id,sealed,secret){
  const raw=Uint8Array.from(env.CLIENT_FACTOR_KEY.match(/../g),h=>parseInt(h,16))
  const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
  const data=sealed?Uint8Array.from(atob(sealed),c=>c.charCodeAt(0)):null
  const iv=data?data.slice(0,12):crypto.getRandomValues(new Uint8Array(12))
  const options={name:'AES-GCM',iv,additionalData:enc(id)}
  if(data)return new TextDecoder().decode(await crypto.subtle.decrypt(options,aes,data.slice(12)))
  const bytes=await crypto.subtle.encrypt(options,aes,enc(secret))
  return btoa(String.fromCharCode(...iv,...new Uint8Array(bytes)))
}
async function verifyClientFactor(env,q,id,row,code,now){
  if(typeof code!=='string')return false
  if(/^[a-f0-9]{32}$/.test(code)){
    const result=await q('UPDATE client_factors SET recovery=? WHERE account=? AND recovery=? AND enabled=1',
      '',id,await digest(code)).run()
    return !!result.meta.changes
  }
  const secret=await factorSeed(env,id,row.sealed)
  return staffFactor(q,'client:'+id,secret,code,now)
}
async function factorSettings(request,env,q,now,account,data){
  if(!/^[a-f0-9]{64}$/.test(env.CLIENT_FACTOR_KEY||''))return fail('Authenticator setup is unavailable.',503)
  if(!await intakeLimit(request,q,now,'client-factor',8))return fail('Try again in ten minutes.',429)
  const {id,revision}=account
  const current=await q('SELECT * FROM client_accounts WHERE id=? AND revision=?',id,revision).first()
  if(!current||!text(data.current,128)||await passwordHash(data.current,current.salt)!==current.password_hash)return fail('Check your password.',403)
  const row=await q('SELECT * FROM client_factors WHERE account=?',id).first()
  if(data.action==='begin'&&!row?.enabled){
    const seed=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[x%32]).join('')
    const saved=await q(`INSERT INTO client_factors VALUES(?,?,?,0,?) ON CONFLICT(account)
      DO UPDATE SET sealed=excluded.sealed,issued=excluded.issued WHERE enabled=0`,id,await factorSeed(env,id,null,seed),'',now).run()
    return saved.meta.changes?reply({seed}):fail('Refresh your account.',409)
  }
  const enable=data.action==='enable'
  if(!row||!['enable','disable'].includes(data.action)||!!row.enabled===enable||enable&&now-row.issued>600000||
     !(!enable&&row.recovery==='session:'+account.session)&&!await verifyClientFactor(env,q,id,row,data.code,now))return fail('Check the code or restart setup.',403)
  const recovery=enable?key(16):''
  const result=await env.DB.batch([
    q(`UPDATE client_factors SET enabled=?,recovery=?,sealed=? WHERE account=? AND enabled=? AND sealed=?
      AND EXISTS(SELECT 1 FROM client_accounts WHERE id=? AND revision=?)`,Number(enable),enable?await digest(recovery):'',
      enable?row.sealed:'',id,row.enabled,row.sealed,id,revision),
    q('UPDATE client_accounts SET revision=revision+1 WHERE id=? AND revision=? AND changes()=1',id,revision),
    recordAccess(q,id,enable?'authenticator-enabled':'authenticator-disabled')
  ])
  if(!result[0].meta.changes||!result[1].meta.changes)return fail('Refresh your account.',409)
  const response=await clientSession(request,q,now,{id,revision:revision+1})
  return reply({ok:true,recovery},200,response.headers.get('Set-Cookie'))
}
