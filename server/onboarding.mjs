// Only use configured API origins and the hostname recorded on the customer's service.
function setupTargets(env,channel){
  const raw=env.CLIENT_NAMESERVERS||env[channel==='live'?'RC_LIVE_NAMESERVERS':'RC_TEST_NAMESERVERS']||''
  const ns=[...new Set(raw.toLowerCase().split(',').map(n=>n.trim().replace(/\.$/,'')))].sort()
  const valid=n=>n.length<=253&&n.includes('.')&&n.split('.').every(l=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l))
  const ip=env.CLIENT_HOSTING_IPV4||''
  return {ns:ns.length>=2&&ns.length<=5&&ns.every(valid)?ns:[],
    ip:/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)&&ip.split('.').every(v=>Number(v)<256)?ip:''}
}
async function setupLookup(origin,name,type){
  try{
    const r=await fetch(origin+'?'+new URLSearchParams({name,type:type===1?'A':'NS'}),{
      headers:{Accept:'application/dns-json'},redirect:'error',signal:AbortSignal.timeout(5000)})
    if(!r.ok)return null
    const data=await r.json()
    if(data.TC||![0,3].includes(data.Status))return null
    return [...new Set((data.Answer||[]).filter(a=>a.type===type&&a.name.toLowerCase()===name+'.')
      .map(a=>a.data.toLowerCase().replace(/\.$/,'')).filter(x=>/^[a-z0-9.-]{1,253}$/.test(x)))].sort().slice(0,8)
  }catch{return null}
}
async function setupSSL(env,q,order,service,now){
  const unknown={ssl:'Unavailable',expires:0}
  if(env.CLIENT_SSL_CHECK!=='true'||!order.setup?.username||order.setup.state!=='Completed')return unknown
  const job=await q(`SELECT j.*,o.cart FROM service_jobs j JOIN shop_orders o ON o.id=j.id
    WHERE j.id=? AND j.id=j.source AND j.kind='hosting' AND j.state='Completed' AND j.host=? AND j.channel=?`,
    order.id,service.hostname,order.channel).first()
  if(!job)return unknown
  const item=hostItem(JSON.parse(job.cart)),config=item&&whmSettings(env,order.channel,item)
  if(!config||job.provider!==config.origin+'|'+config.owner||job.package!==config.plan||
    await whmAccount(config,job.username,job.host,order.email)!=='Active')return unknown
  const response=await whmCall(config,'uapi_cpanel',{'cpanel.user':job.username,'cpanel.module':'SSL','cpanel.function':'installed_hosts'})
  const info=response?.data?.uapi?.result||response?.data?.uapi||response?.data?.result
  if(Number(response?.metadata?.result)!==1||Number(info?.status)!==1||!Array.isArray(info.data))return unknown
  const row=info.data.find(r=>r?.servername===job.host||r?.domains?.includes(job.host))
  const cert=row?.certificate
  if(!cert)return {ssl:'Not found',expires:0}
  if(!Array.isArray(cert.domains)||!cert.domains.includes(job.host)||![0,'0',false].includes(cert.is_self_signed)||
      !(Number(cert.not_before)*1000<=now&&Number(cert.not_after)*1000>now))return {ssl:'Invalid',expires:0}
  return {ssl:'Installed',expires:Number(cert.not_after)*1000}
}
async function checkSetup(env,q,o,s,now){
  const {ip,ns}=setupTargets(env,o.channel)
  const hosting=s.kind==='hosting'
  const type=hosting&&ip?1:2, expected=type===1?[ip]:ns
  const prior=s.progress||{}
  if(o.channel==='preview')return {...prior,checked:now,dns:'Simulated',ssl:'Simulated',expires:0}
  const [google,cloudflare,certificate]=await Promise.all([
    setupLookup('https://dns.google/resolve',s.hostname,type),
    setupLookup('https://cloudflare-dns.com/dns-query',s.hostname,type),
    hosting?setupSSL(env,q,o,s,now):{}
  ])
  const dns=!google||!cloudflare?'Unavailable':!expected.length?'No target':
    [google,cloudflare].every(values=>values.join()===expected.join())?'Matched':
    google.join()===cloudflare.join()?'Mismatch':'Updating'
  const result={...prior,...certificate,checked:now,dns,google,cloudflare,type}
  if(dns==='Mismatch'||dns==='Matched')result.dnsManual=false
  if(['Invalid','Installed'].includes(result.ssl))result.sslManual=false
  if(!setupState(o,{...s,progress:result},now).ready)result.launched=0
  return result
}
async function saveSetup(request,env,q,now,order,service,data){
  const {id}=order,{kind,hostname,progress}=service
  if(!setupState(order,service,now).active)return fail('Check your service status and renewal date first.',409)
  if(data.hostname!==hostname||data.version!==service.setupVersion)return fail('Setup has changed. Refresh to continue.',409)
  const check=data.task==='check'
  if(!await intakeLimit(request,q,now,check?'setup-check':'setup-edit',check?12:60))return fail('Please try again in ten minutes.',429)
  if(check&&progress.checked&&now-progress.checked<60000)return fail('Wait a minute between checks.',429)
  const change=check?await checkSetup(env,q,order,service,now):setupChange(order,service,data.task,data.value,now)
  if(!change)return fail('Review the open setup steps first.',409)
  const updated=await q(`INSERT INTO service_setup(lead,kind,hostname,progress,revision,updated)
    SELECT s.lead,s.kind,s.hostname,?,?,? FROM client_services s JOIN shop_orders o ON o.id=s.lead
    WHERE s.lead=? AND s.kind=? AND s.hostname=? AND s.revision=? AND s.renewal=? AND o.payment='Paid' AND o.fulfillment<>'On hold'
      AND COALESCE((SELECT revision FROM service_setup WHERE lead=s.lead AND kind=s.kind AND hostname=s.hostname),0)=?
      AND NOT EXISTS (SELECT 1 FROM hosting_access h JOIN renewal_bills b ON b.id=h.bill
        WHERE b.lead=s.lead AND b.kind=s.kind AND b.due=s.renewal AND h.state IN ('Suspending','Suspended','Restoring','Review'))
    ON CONFLICT(lead,kind,hostname) DO UPDATE SET progress=excluded.progress,revision=excluded.revision,updated=excluded.updated
    WHERE service_setup.revision=?`,JSON.stringify(change),data.version+1,now,id,kind,hostname,service.revision,service.renewal,data.version,data.version).run()
  return updated.meta.changes?reply({ok:true}):fail('Service changed. Refresh to continue.',409)
}
