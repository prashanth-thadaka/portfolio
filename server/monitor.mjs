// Only fixed, operator-owned read bindings receive a project identifier. Never request a customer URL.
const readAdapters={
  'WHM/cPanel':['VH_WHM_READ','whm',x=>[x.user,x.suspended===1?'Suspended':x.suspended===0?'Active':null]],
  ResellerClub:['VH_RC_READ','domains',x=>[x.orderid,x.currentstatus]],
  'Cloudflare Pages':['VH_PAGES_READ','pages',x=>[x.result?.name,x.result?.latest_deployment?.latest_stage?.status]],
  Vercel:['VH_VERCEL_READ','projects',x=>[x.id,x.latestDeployments?.[0]?.readyState]],
  Netlify:['VH_NETLIFY_READ','sites',x=>[x.id,x.published_deploy?.state]],
  Firebase:['VH_FIREBASE_READ','hosting',x=>[x.name?.split('/').pop(),x.defaultUrl?'Configured':null]],
  'AWS Amplify':['VH_AMPLIFY_READ','apps',x=>[x.app?.appId,x.app?.productionBranch?.status]],
  VPS:['VH_VPS_READ','instances',x=>[x.id,x.state]]
}
async function readStatus(env,record){
  const [binding,path,extract]=readAdapters[record.provider]
  if(!env[binding]?.fetch)return null
  const r=await env[binding].fetch('https://inventory.internal/'+path+'?'+new URLSearchParams({id:record.project}),{method:'GET',redirect:'error',signal:AbortSignal.timeout(4500)})
  if(!r.ok)throw Error()
  const [id,status]=extract(await r.json())
  if(String(id)!==record.project||typeof status!=='string'||!/^[\w -]{1,45}$/.test(status))throw Error()
  return status
}
async function siteReview(env,q,now,row){
  const claimed=await q(`UPDATE site_authority SET checked=? WHERE account=? AND hostname=? AND project=? AND provider=?
    AND consent=? AND verified=? AND verified>? AND (checked IS NULL OR checked<?)`,now,row.account,row.hostname,row.project,row.provider,row.consent,row.verified,now-90*oneDay,now-1800000).run()
  if(!claimed.meta.changes)return false
  let provider=null,health=null
  try{provider=await readStatus(env,row)}catch{provider='Read failed'}
  if(env.VH_MONITOR?.fetch)try{
    const r=await env.VH_MONITOR.fetch('https://monitor.internal/report?'+new URLSearchParams({hostname:row.hostname,account:row.account}),
      {method:'GET',redirect:'error',signal:AbortSignal.timeout(4500)})
    const x=r.ok&&await r.json()
    if(x.hostname!==row.hostname||x.account!==row.account||!Number.isSafeInteger(x.observed)||x.observed>now||now-x.observed>3600000||
       !['Online','Offline','Degraded'].includes(x.status)||!['Matched','Mismatch','Unknown'].includes(x.dns)||
       ![x.ms,x.broken].every(v=>Number.isInteger(v)&&v>=0&&v<=1e6)||![x.ssl,x.domain,x.backup].every(v=>v===null||careDate(v)))throw Error()
    const {observed,status,dns,ms,broken,ssl,domain,backup}=x
    health={observed,status,dns,ms,broken,ssl,domain,backup}
  }catch{health=null}
  const good=!!health&&provider!=='Read failed'
  const updated=await q(`UPDATE site_authority SET result=? WHERE account=? AND hostname=? AND consent=? AND checked=? AND verified=?`,
    JSON.stringify({health,provider}),row.account,row.hostname,row.consent,now,row.verified).run()
  return good&&!!updated.meta.changes
}
async function reviewDueSites(env,now){
  if(env.VH_MONITOR_ENABLED!=='true')return
  const q=messageQuery(env)
  const {results}=await q(`SELECT s.* FROM site_authority s JOIN client_accounts a ON s.account=a.id
    WHERE a.channel=? AND s.consent IS NOT NULL AND s.verified>? AND (s.checked IS NULL OR s.checked<?)
    ORDER BY s.checked LIMIT 4`,clientChannel(env),now-90*oneDay,now-3600000).all()
  if(results.length){
    const outcomes=await Promise.allSettled(results.map(s=>siteReview(env,q,now,s)))
    await operationSignal(env,'Site monitoring',outcomes.every(x=>x.status==='fulfilled'&&x.value))
  }
}
async function monitorAction(env,q,now,data,user,client){
  const account=client?user.id:text(data.account,80),channel=clientChannel(env)
  const rows=(await q(`SELECT m.account,m.hostname,m.project,m.provider,m.status,m.capacity,m.used,
    a.verified,a.consent,a.checked,a.result FROM managed_sites m JOIN client_accounts c ON c.id=m.account
    LEFT JOIN site_authority a ON a.account=m.account AND a.hostname=m.hostname
    WHERE m.account=? AND c.channel=? AND m.status<>'Retired'`,account,channel).all()).results
  if(!data.action)return reply({sites:rows.map(({account,provider,project,result,...s})=>({...s,
    ...(client?{}:{provider,project,connected:!!env[readAdapters[provider]?.[0]]?.fetch}),
    current:s.verified>now-90*oneDay,report:s.consent&&s.verified>now-90*oneDay&&result?JSON.parse(result):null}))})
  const row=rows.find(r=>r.hostname===data.hostname)
  if(!row||data.confirm!==true)return fail('Confirm an active site.',409)
  const {hostname,project,provider}=row
  let stmt
  if(!client&&data.action==='verify'&&data.proof&&careNote(data.proof,80)&&data.project===project&&data.provider===provider){
    stmt=q(`INSERT OR REPLACE INTO site_authority(account,hostname,provider,project,proof,verified)
      SELECT account,hostname,provider,project,?,? FROM managed_sites WHERE account=? AND hostname=? AND provider=? AND project=? AND status<>'Retired'`,
      data.proof,now,account,hostname,provider,project)
  }else if(client&&['enable','disable'].includes(data.action)&&row.verified===data.verified&&
    (data.action==='disable'||row.verified>now-90*oneDay)){
    stmt=q('UPDATE site_authority SET consent=?,checked=NULL,result=NULL WHERE account=? AND hostname=? AND verified=?',
      data.action==='enable'?now:null,account,hostname,row.verified)
  }else if(!client&&data.action==='check'&&row.consent&&row.verified>now-90*oneDay){
    if(!env.VH_MONITOR?.fetch&&!env[readAdapters[provider]?.[0]]?.fetch)return fail('No read connector bound.',503)
    if(row.checked&&row.checked>=now-1800000)return fail('Wait 30 minutes between reads.',429)
    const ok=await siteReview(env,q,now,row)
    await recordAccess(q,user.id,'monitor-read',hostname).run()
    return reply({ok,partial:!ok})
  }else return fail('Verify ownership and obtain account consent first.',403)
  const [saved]=await env.DB.batch([stmt,recordAccess(q,user.id,'monitor-'+data.action,hostname)])
  return saved.meta.changes?reply({ok:true}):fail('Refresh this site.',409)
}
