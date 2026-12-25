// Drafts contain editable inputs only. Never accept markup, contact credentials, prices or consent.
async function journeyDraft(request,q,now,data,user){
  const {tool,action='read',revision,payload:p}=data
  if(!['planner','migration','domain'].includes(tool))return fail('Unknown tool.')
  if(!await intakeLimit(request,q,now,'draft-'+user.id,50))return fail('Try later.',429)
  const row=await q('SELECT * FROM journey_drafts WHERE account=? AND tool=?',user.id,tool).first()
  if(action==='read')return reply(row&&row.expires>now?{revision:row.revision,payload:JSON.parse(row.payload),expires:row.expires}:{revision:row?.revision||0})
  if(!Number.isSafeInteger(revision)||revision!==(row?.revision||0))return fail('Your saved draft has changed. Reload it first.',409)
  if(action==='forget'){
    await q('DELETE FROM journey_drafts WHERE account=? AND tool=? AND revision=?',user.id,tool,revision).run()
    return reply({revision:0})
  }
  if(action!=='save'||!p)return fail('Check your draft.')
  const small=n=>Number.isInteger(n)&&n>=0&&n<=30
  const bits=a=>Array.isArray(a)&&a.length<=20&&a.every(x=>typeof x==='boolean')
  let clean
  if(tool==='domain'&&typeof p.name==='string'&&p.name&&cartHost({},p.name)===p.name)clean={name:p.name}
  if(tool==='migration'&&Array.isArray(p.fields)&&p.fields.length===moveFields.length&&p.fields.every((x,i)=>small(x)&&x<moveFields[i].length-1))clean={fields:p.fields}
  if(tool==='planner'){
    const {industry,name,pages,custom,extras,goal,tier,billing,host,domain,stage,step,focus}=p
    if(/^[a-z]{2,22}$/.test(industry)&&typeof industry==='string'&&careNote(name,80)&&careNote(custom,300)&&careNote(focus,40)&&
      bits(pages)&&bits(extras)&&[goal,tier,billing,host,domain,stage,step].every(small)&&goal<=3&&step<=2&&tier<=2&&billing<=1)
      clean={industry,name,pages,custom,extras,goal,tier,billing,host,domain,stage,step,focus}
  }
  if(!clean)return fail('Check the draft fields. Remove private details and incomplete domain names.')
  const expires=now+7*oneDay,next=Math.max(now,revision+1)
  const args=[JSON.stringify(clean),next,expires,user.id,tool]
  const saved=await (row?q('UPDATE journey_drafts SET payload=?,revision=?,expires=? WHERE account=? AND tool=? AND revision=?',...args,revision):
    q('INSERT OR IGNORE INTO journey_drafts(payload,revision,expires,account,tool) VALUES(?,?,?,?,?)',...args)).run()
  return saved.meta.changes?reply({revision:next,expires}):fail('Reload the latest version.',409)
}

function campaignName(s){
  return typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{0,29}$/.test(s)?s:'direct'
}
async function overlap(q,channel,address,cart,host){
  if(!host||!hostItem(cart)&&!cart.registration)return false
  const names=[host,...cart.sites||[]]
  const rows=await q(`SELECT o.cart,j.host,s.hostname FROM shop_orders o JOIN inquiries i ON i.id=o.id
    LEFT JOIN service_jobs j ON j.id=o.id AND j.id=j.source
    LEFT JOIN client_services s ON s.lead=o.id AND s.kind='hosting'
    WHERE i.email=? AND o.channel=? AND o.payment='Paid' AND o.id LIKE 'O-%'`,address,channel).all()
  return rows.results.some(r=>{
    const original=JSON.parse(r.cart)
    return (cart.registration&&original.registration?.domain===host)||
      (hostItem(cart)&&hostItem(original)&&[r.hostname,r.host,original.hostingDomain,...original.sites||[]].some(x=>names.includes(x)))
  })
}
function dnsValue(type,value){
  if(!value||!careNote(value,180))return false
  if(type==='A')return value.split('.').length===4&&value.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&+n<256)
  if(type==='TXT')return true
  if(type==='CNAME'||type==='NS')return validDNSName(value)
  return false
}
const validDNSName=s=>typeof s==='string'&&s.length<=253&&s.includes('.')&&s.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))
async function serviceChange(request,env,q,now,data,account,o,s){
  if(!await intakeLimit(request,q,now,'change-'+account.id,60))return fail('Try later.',429)
  const rows=await q(`SELECT r.id,r.action,r.details,r.state,r.response,c.effective,c.phase,c.updated FROM client_requests r
    JOIN service_changes c ON c.request=r.id WHERE r.lead=? AND r.kind=? ORDER BY c.updated DESC`,o.id,s.kind).all()
  const {cart}=await q('SELECT cart FROM shop_orders WHERE id=?',o.id).first()
  const order=JSON.parse(cart),current=hostItem(order),hosting=s.kind==='hosting',active=setupState(o,s,now).active
  const plans=baseBook(env).plans,choices=[]
  if(hosting&&current)for(const [key,p] of Object.entries(plans)){
    if(p.service!=='host'||key==='reseller'&&current.key!=='reseller')continue
    p.names.forEach((name,tier)=>{
      if(p.disabled?.[tier]||parseInt(p.features?.[tier]?.[0])<(order.sites?.length||0)+1)return
      for(const term of ['annual','monthly'])if(current.key!==key||current.tier!==tier||order.term!==term)
        choices.push({sku:key+':'+tier+':'+term,label:p.label+' '+name+' · '+term,price:p[term][tier],tier,term,key})
    })
  }
  if(!data.action)return reply({active,choices,history:rows.results})
  if(!active||!['estimate','submit'].includes(data.action))return fail('Only active services can be changed.',409)
  let action,details,department='Hosting',effective=renewalDay(now),estimated=null
  if(hosting&&data.type==='Plan'){
    const next=choices.find(c=>c.sku===data.sku),old=plans[current?.key]?.[order.term]?.[current?.tier]
    if(!next||!old)return fail('Choose a compatible package.')
    const annual=order.term==='annual',days=Math.max(0,(Date.parse(s.renewal)-Date.parse(effective))/oneDay)
    const same=next.term===order.term&&next.key===current.key
    const upgrade=same&&next.price>old&&next.tier>current.tier
    action='Subscription change'
    if(!upgrade)effective=s.renewal
    estimated=upgrade?Math.round((next.price-old)*100*days/(annual?365:30)):0
    details=next.label+' · INR '+next.price+' per '+(next.term==='annual'?'year':'month')+' · Effective '+effective+
      ' · Estimated adjustment INR '+(estimated/100).toFixed(2)+' · '+(upgrade?'Based on '+days+' days at current list rates':'At renewal')
    department='Billing'
  }else if(hosting&&data.type==='Restore'){
    if(!['Files','Database','Files and database'].includes(data.scope)||!careDate(data.stamp)||!await q('SELECT lead FROM service_backups WHERE lead=? AND stamp=?',o.id,data.stamp).first())return fail('Choose a recorded backup and scope.')
    action='Restore backup'
    details=data.scope+' · Recover from '+data.stamp+' · Replaces current data after review'
  }else if(hosting&&['Storage','Sites'].includes(data.type)){
    if(!Number.isInteger(data.units)||data.units<1||data.units>100)return fail('Select 1 to 100 units.')
    action='Additional '+(data.type==='Storage'?'storage':'sites')
    details=data.units+(data.type==='Storage'?' GB':' websites')+' · Confirm capacity and charges before applying'
  }else if(data.type==='DNS'){
    const {record,name,value,ttl}=data
    if(!dnsValue(record,value)||!['A','CNAME','TXT'].includes(record)||typeof name!=='string'||
       !(name==='@'||/^[a-z0-9_][a-z0-9_-]{0,62}$/.test(name))||name==='@'&&record==='CNAME'||
       ![300,1800,3600,86400].includes(ttl))return fail('Check record type, relative host, target and TTL.')
    action='DNS record change'
    details=[s.hostname,record,name,value,'TTL '+ttl].join(' · ')
    department='Domains'
  }else if(!hosting&&data.type==='Nameservers'){
    if(!dnsValue('NS',data.ns1)||!dnsValue('NS',data.ns2)||data.ns1===data.ns2)return fail('Enter two distinct nameserver hostnames.')
    action='Nameserver change'
    details=[s.hostname,data.ns1,data.ns2].join(' · ')
    department='Domains'
  }else return fail('Choose a valid service action.')
  const review=await digest(JSON.stringify([account.id,o.id,s.kind,s.revision,s.hostname,action,details,effective,estimated]))
  if(data.action==='estimate')return reply({details,review})
  if(data.review!==review||data.confirm!==o.id||data.consent!==true)return fail('Review the current details and confirm your order ID.',409)
  const id='S-'+key(6).toUpperCase()
  const [saved]=await env.DB.batch([q(`INSERT OR IGNORE INTO client_requests(id,lead,kind,action,details,due,created,department)
    SELECT ?,?,?,?,?,?,?,? FROM client_services WHERE lead=? AND kind=? AND revision=? AND hostname=? AND renewal=?
    AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Paid' AND fulfillment<>'On hold')`,
    id,o.id,s.kind,action,details,effective,now,department,o.id,s.kind,s.revision,s.hostname,s.renewal,o.id),
    q("INSERT INTO service_changes SELECT id,?,?,'Requested',?,1 FROM client_requests WHERE id=?",effective,estimated,now,id),
    recordAccess(q,account.id,'service-change',id)])
  return saved.meta.changes?reply({id}):fail('Check for an existing request or a service update.',409)
}
