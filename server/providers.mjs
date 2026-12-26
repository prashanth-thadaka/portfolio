// Provider configuration is server-side only. Use a separate disposable WHM for sandbox.
const enabledFor=(env,channel)=>env.SERVICE_AUTOMATION===channel && clientChannel(env)===channel
const hostItem=cart=>cart.items.find(item=>['shared','business','wordpress'].includes(item.key))
function hostingJob(env,q,id,channel,cart,host,now){
  const item=hostItem(cart)
  if(!enabledFor(env,channel)||!item||!host)return []
  const x=env.book?.costs[item.key+':'+item.tier]
  if(x?.method==='Manual'||x?.method==='WHM'&&whmSettings(env,channel,item)?.plan!==x.mapping)return []
  return [q(`INSERT INTO service_jobs(id,source,kind,host,channel,challenge,username,updated)
    VALUES(?,?,'hosting',?,?,?,?,?)`,id,id,host,channel,cart.registration?null:key(16),'vh'+key(6),now)]
}
function extensionJob(env,q,b,order,kind,now){
  if(!enabledFor(env,order.channel)||!['domain','hosting'].includes(kind))return []
  if(kind==='domain'&&env.book?.costs['domain:'+b.hostname.split('.').slice(1).join('.')]?.method==='Manual')return []
  return [q(`INSERT INTO service_jobs(id,source,kind,host,channel,updated)
    VALUES(?,?,?,?,?,?)`,b.id,order.id,kind,b.hostname,order.channel,now)]
}
function whmSettings(env,channel,item){
  if(env.VH_SANDBOX_SETUP)return null
  if(channel==='preview')return {plan:'Simulated hosting',owner:'preview'}
  if(channel==='sandbox'&&(env.WHM_TEST_DISPOSABLE!=='true'||env.WHM_TEST_ORIGIN===env.WHM_LIVE_ORIGIN))return null
  const prefix=channel==='live'?'WHM_LIVE_':'WHM_TEST_'
  const origin=env[prefix+'ORIGIN'],owner=env[prefix+'USER'],token=env[prefix+'TOKEN']
  if(!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}:2087$/.test(origin||'') ||
      !/^[a-z][a-z0-9]{0,15}$/.test(owner||'')||owner==='root'||!token)return null
  let plan
  try{plan=JSON.parse(env[prefix+'PLANS'])[item.key][item.tier]}catch{return null}
  if(typeof plan!=='string'||!/^[-a-zA-Z0-9_ .]{1,100}$/.test(plan)||!plan.trim())return null
  return {origin,owner,token,plan}
}
async function whmCall(config,operation,fields){
  try{
    const response=await fetch(config.origin+'/json-api/'+operation+'?api.version=1',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
      headers:{Authorization:'whm '+config.owner+':'+config.token,'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams(fields).toString()})
    if(response.ok)return await response.json()
  }catch{/* Responses and exceptions may contain credentials. */}
  return null
}
async function dnsProof(job){
  const name='_veehoster.'+job.host
  try{
    const r=await fetch('https://dns.google/resolve?'+new URLSearchParams({name,type:'TXT'}),{
      redirect:'error',signal:AbortSignal.timeout(7000)})
    if(!r.ok)return false
    const data=await r.json()
    return data.Status===0 && !data.TC && data.Answer?.some(a=>a.type===16 &&
      a.name?.toLowerCase()===name+'.' && [job.challenge,'"'+job.challenge+'"'].includes(a.data))
  }catch{return false}
}
async function registrationDetails(config,job){
  if(!rcId(job.order_id)||!job.customer_hash)return null
  const d=await rcCall(config,'details',{'order-id':job.order_id,options:'OrderDetails'})
  if(!d || d.status==='ERROR'||d.currentstatus!=='Active'||String(d.orderid??d.entityid)!==job.order_id||
      String(d.domainname).toLowerCase()!==job.host||!rcId(String(d.customerid))||
      await digest(job.source+'|'+d.customerid)!==job.customer_hash||
      !/^\d{10}$/.test(String(d.endtime)))return null
  return d
}
function nextTerm(date,months){
  const d=new Date(date+'T00:00:00Z'),day=d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth()+months,1)
  const end=new Date(d)
  end.setUTCMonth(end.getUTCMonth()+1,0)
  d.setUTCDate(Math.min(day,end.getUTCDate()))
  return d.toISOString().slice(0,10)
}
