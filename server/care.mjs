// Public links carry catalogue IDs only. Every redemption uses current prices.
async function sharedPlan(request,env,q,now,data){
  const channel=clientChannel(env)
  if(!channel||!await intakeLimit(request,q,now,'share',20))return fail('Try again later.',429)
  const book=baseBook(env)
  if(data.action==='open'){
    const found=typeof data.token==='string'&&/^[a-f0-9]{48}$/.test(data.token)&&
      await q('SELECT selection FROM shared_plans WHERE channel=? AND token=? AND expires>?',channel,await digest(data.token),now).first()
    if(!found)return fail('This package link is unavailable or has expired.',404)
    const cart=JSON.parse(found.selection),quote=cartEstimate(book,cart,false)
    if(!quote)return fail('These plans have changed. Compare current packages.',409)
    return reply({cart,summary:quote.summary})
  }
  const c=data.cart
  if(data.action!=='create'||!cartEstimate(book,c,false)||c.registration||c.code||c.items.some(i=>!Number.isInteger(i.tier)))
    return fail('Only priced packages without domains or discounts can be shared.')
  const selection={term:c.term,prepaid:c.prepaid||1,code:'',items:c.items.map(({key,tier})=>({key,tier}))}
  const token=key(24),expires=now+2*oneDay
  await q('INSERT INTO shared_plans VALUES(?,?,?,?)',await digest(token),channel,JSON.stringify(selection),expires).run()
  return reply({token,expires})
}
function validSiteList(book,c,host){
  if(!c||typeof c!=='object')return false
  if(!('sites' in c)&&!('migrate' in c))return true
  if('migrate' in c&&typeof c.migrate!=='boolean'||'sites' in c&&!Array.isArray(c.sites))return false
  const sites=c.sites??[],item=Array.isArray(c.items)&&c.items.find(i=>book.plans[i?.key]?.service==='host')
  const capacity=item&&parseInt(book.plans[item.key].features?.[item.tier]?.[0],10)
  return !!(host&&item&&(!c.migrate||c.migrate===true&&!c.registration)&&Array.isArray(sites)&&sites.length<=19&&
    capacity>sites.length&&new Set([host,...sites]).size===sites.length+1&&sites.every(n=>typeof n==='string'&&cartHost({},n)===n&&n))
}
const siteProviders=['WHM/cPanel','Cloudflare Pages','AWS Amplify','Firebase','Netlify','Vercel','VPS','ResellerClub']
const moveStages={
  Start:['Assessment requested'], 'Assessment requested':['Eligible','Needs changes'],
  'Needs changes':['Assessment requested'],Eligible:['Access arranged'],
  'Access arranged':['Scheduled'],Scheduled:['Backup verified'],
  'Backup verified':['Files copied'],'Files copied':['Database checked'],
  'Database checked':['Preview ready'],'Preview ready':['Approved','Changes requested'],
  'Changes requested':['Preview ready'],Approved:['DNS switched'],
  'DNS switched':['Verified','Rolled back'],'Rolled back':['Scheduled']
}
const clientStages=['Assessment requested','Access arranged','Approved','Changes requested']
const nextMoves=(stage,client)=>(moveStages[stage]||[]).filter(s=>clientStages.includes(s)===client)
const careDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
const careNote=(v,n)=>cleanField(v,n)&&!/(?:password|passcode|auth code|secret|api key|token)\s*[:=]|\x7f/i.test(v)
async function careNotices(q,account){
  const {results}=await q(`SELECT e.lead,e.event,e.recorded,e.deadline,'project' kind FROM project_events e
    JOIN inquiries i ON i.id=e.lead JOIN shop_orders o ON o.id=i.id
    WHERE i.email=? AND o.channel=? AND o.payment='Paid' AND e.revision=(SELECT MAX(revision) FROM project_events WHERE lead=e.lead)
    UNION ALL SELECT m.lead,m.stage,m.recorded,m.slot,'migration' FROM migration_events m JOIN inquiries i ON i.id=m.lead JOIN shop_orders o ON o.id=i.id
    WHERE i.email=? AND o.channel=? AND o.payment='Paid' AND m.revision=(SELECT MAX(revision) FROM migration_events WHERE lead=m.lead)`,
    account.email,account.channel,account.email,account.channel).all()
  return results
}
async function careDesk(request,env,q,now,data,user,client){
  const channel=clientChannel(env),all=async(sql,...args)=>(await q(sql,...args).all()).results
  if(!channel||!await intakeLimit(request,q,now,'care-'+user.id,60))return fail('Please try again later.',429)
  const customers=client?[]:await all(`SELECT a.id,a.email,p.name,p.company,COUNT(s.hostname) sites
    FROM client_accounts a LEFT JOIN client_profiles p ON a.id=p.account LEFT JOIN managed_sites s ON s.account=a.id
    WHERE a.channel=? AND a.password_hash IS NOT NULL GROUP BY a.id ORDER BY a.email`,channel)
  if(!client&&!data.account&&!data.action)return reply({customers,inventory:await all(`SELECT s.* FROM managed_sites s
    JOIN client_accounts a ON a.id=s.account WHERE a.channel=? ORDER BY s.renewal`,channel)})
  const account=client?user:customers.find(c=>c.id===data.account)
  if(!account)return fail('Customer unavailable.',404)
  const {email:address,id}=account
  const sites=await all('SELECT * FROM managed_sites WHERE account=? ORDER BY hostname',id)
  if(!client&&['site','sync'].includes(data.action)){
    let {hostname,provider,project,status,ssl,php,used,capacity,cost,price,renewal,maintenance,revision}=data
    const current=sites.find(s=>s.hostname===hostname)
    if(data.confirm!==hostname||typeof hostname!=='string'||!hostname||cartHost({},hostname)!==hostname||
        revision!==(current?.revision||0))return fail('Confirm the hostname and refresh the record.',409)
    if(data.action==='sync'){
      if(!current||!(env.VH_INVENTORY?.fetch))return fail('Read-only inventory connector unavailable.',503)
      ;({provider,project,cost,price,renewal,maintenance}=current)
      try{
        const params=new URLSearchParams({provider,project,hostname})
        const r=await env.VH_INVENTORY.fetch('https://inventory.internal/snapshot?'+params,{redirect:'error',signal:AbortSignal.timeout(7000)})
        const result=r.ok&&await r.json()
        if(!result||result.hostname!==hostname||result.project!==project||result.provider!==provider)throw Error()
        ;({status,ssl,php,used,capacity}=result)
      }catch{return fail('The provider snapshot could not be verified.',503)}
    }
    if(!siteProviders.includes(provider)||!project||!careNote(project,80)||!careNote(php,18)||
       !['Pending','Online','Maintenance','Degraded','Offline','Retired'].includes(status)||!['Unknown','Valid','Expiring','Expired'].includes(ssl)||
       ![used,capacity,cost,price].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10)||!careDate(renewal)||!careDate(maintenance))
      return fail('Check provider, dates, usage and monthly amounts.')
    const [saved]=await env.DB.batch([q(`INSERT INTO managed_sites VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(account,hostname) DO UPDATE SET provider=excluded.provider,project=excluded.project,status=excluded.status,
      ssl=excluded.ssl,php=excluded.php,used=excluded.used,capacity=excluded.capacity,cost=excluded.cost,price=excluded.price,
      renewal=excluded.renewal,maintenance=excluded.maintenance,revision=excluded.revision,updated=excluded.updated
      WHERE managed_sites.revision=?`,id,hostname,provider,project,status,ssl,php,used,capacity,cost,price,renewal,maintenance,revision+1,now,revision),
      recordAccess(q,user.id,'inventory-'+data.action,id)])
    return saved.meta.changes?reply({ok:true}):fail('Refresh the inventory.',409)
  }
  const orders=await all(`SELECT o.id,o.payment,o.fulfillment,o.total,o.updated,o.cart,d.number,
    (SELECT SUM(net-cost-operations-commission) FROM sale_lines WHERE lead=o.id HAVING COUNT(*)=COUNT(cost)) contribution
    FROM shop_orders o JOIN inquiries i ON o.id=i.id LEFT JOIN business_documents d ON d.lead=o.id
    WHERE i.email=? AND o.channel=? ORDER BY o.updated DESC`,address,channel)
  const events=await all(`SELECT m.lead,m.revision,m.stage,m.details,m.preview,m.slot,m.recorded FROM migration_events m
    JOIN inquiries i ON i.id=m.lead JOIN shop_orders o ON o.id=m.lead WHERE i.email=? AND o.channel=? ORDER BY m.revision`,address,channel)
  const moves=orders.flatMap(o=>{
    const cart=JSON.parse(o.cart)
    if(o.payment!=='Paid'||!o.id.startsWith('O-')||!cart.items.some(i=>cartCatalog.plans[i.key]?.service==='host'))return []
    const history=events.filter(m=>m.lead===o.id),last=history.at(-1),stage=last?.stage||'Start'
    return [{lead:o.id,sites:cart.sites||[],requested:!!cart.migrate,history,stage,revision:last?.revision||0,
      choices:o.fulfillment==='On hold'?[]:nextMoves(stage,client)}]
  })
  if(data.action==='move'||data.action==='vault'){
    const m=moves.find(x=>x.lead===data.lead)
    if(!m||m.revision!==data.revision||data.confirm!==true)return fail('Check the order and current step.',409)
    if(data.action==='vault'){
      if(!client||!m.choices.includes('Access arranged')||!env.VH_VAULT?.fetch)return fail('Secure handoff unavailable.',409)
      try{
        const r=await env.VH_VAULT.fetch('https://vault.internal/handoff',{method:'POST',body:JSON.stringify({id,lead:m.lead}),redirect:'error',signal:AbortSignal.timeout(5000)})
        const a=r.ok&&await r.json(),u=new URL(a.url)
        if(u.origin!==env.VH_VAULT_ORIGIN||u.protocol!=='https:'||u.username||u.password||!Number.isSafeInteger(a.expires)||a.expires<=now||a.expires>now+900000)throw Error()
        await recordAccess(q,id,'vault-request',m.lead).run()
        return reply({url:u.href})
      }catch{return fail('Secure handoff unavailable.',503)}
    }
    const {stage,details,slot='',preview=''}=data
    if(!m.choices.includes(stage)||!careNote(details,650)||details.length<5||!careNote(slot,60)||
        (stage==='Scheduled'&&(!careDate(slot)||slot<renewalDay(now)))||(stage!=='Scheduled'&&slot))return fail('Check the next step, notes and schedule.',409)
    if(stage==='Preview ready'){
      try{
        const u=new URL(preview)
        if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href!==preview||preview.length>350)throw Error()
      }catch{return fail('Enter a complete HTTPS preview link without credentials or parameters.')}
    }else if(preview)return fail('Unexpected preview.')
    const [saved]=await env.DB.batch([q(`INSERT OR IGNORE INTO migration_events SELECT ?,?,?,?,?,?,?,?
      WHERE EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Paid' AND fulfillment<>'On hold')`,
      m.lead,m.revision+1,stage,details,preview,slot,now,user.id,m.lead),recordAccess(q,user.id,'move-'+stage,m.lead)])
    return saved.meta.changes?reply({ok:true}):fail('Refresh the migration.',409)
  }
  if(client&&data.action==='renewals'){
    if(!Array.isArray(data.leads)||!data.leads.length||data.leads.length>25||data.confirm!==true)return fail('Choose up to 25 domains.')
    const eligible=await all(`SELECT s.lead,s.renewal FROM client_services s JOIN shop_orders o ON o.id=s.lead JOIN inquiries i ON i.id=o.id
      WHERE i.email=? AND o.channel=? AND o.payment='Paid' AND s.kind='domain' AND s.renewal<>''`,address,channel)
    const chosen=eligible.filter(r=>data.leads.includes(r.lead))
    if(chosen.length!==data.leads.length)return fail('Refresh the domain list.',409)
    const saved=await env.DB.batch(chosen.map(r=>q(`INSERT OR IGNORE INTO client_requests(id,lead,kind,action,details,due,created,department)
      VALUES(?,?,'domain','Renew domain','Review renewal and confirm invoice',?,?,'Billing')`,'S-'+key(6).toUpperCase(),r.lead,r.renewal,now)))
    return reply({created:saved.reduce((n,r)=>n+r.meta.changes,0)})
  }
  if(data.action)return fail('Unknown action.',403)
  const vault=!!env.VH_VAULT?.fetch&&!!env.VH_VAULT_ORIGIN
  if(client)return reply({moves,vault,sites:sites.map(({hostname,status,ssl,php,used,capacity,maintenance,updated})=>({hostname,status,ssl,php,used,capacity,maintenance,updated}))})
  const linked=(table,fields)=>all('SELECT '+fields+' FROM '+table+' r JOIN inquiries i ON i.id=r.lead JOIN shop_orders o ON o.id=i.id WHERE i.email=? AND o.channel=?',address,channel)
  await recordAccess(q,user.id,'customer-view',id).run()
  return reply({account,orders:orders.map(({cart,...o})=>o),sites,moves,providers:siteProviders,sync:!!env.VH_INVENTORY?.fetch,
    services:await linked('client_services','r.lead,r.hostname,r.kind,r.renewal'),tickets:await linked('client_requests','r.id,r.action,r.state,r.department,r.created'),
    projects:await linked('project_events','r.lead,r.event,r.recorded,r.deadline'),messages:await all(`SELECT m.channel,m.template,m.state,m.updated
      FROM crm_messages m JOIN inquiries i ON i.id=m.inquiry WHERE i.email=? AND m.mode=? ORDER BY m.updated DESC LIMIT 100`,address,channel==='live'?'Live':'Preview'),
    activity:await all('SELECT action,recorded FROM access_events WHERE actor=? ORDER BY recorded DESC LIMIT 60',id)})
}
