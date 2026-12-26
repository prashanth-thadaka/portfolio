// Per-request immutable commercial configuration. Published values never mutate the build or other tenants.
const baseBook=env=>env.book?.catalog||cartCatalog
const productGroups=['VPS','Cloud','Business email','SSL','Google Workspace','Reseller hosting','Dedicated server','Website maintenance','SEO']
const releaseItems=['Team access and revocation','Document privacy','Site monitoring consent','Backup and rollback rehearsal','Pilot cohort approval','Customer journey and checkout','Domain and migration approvals','Provider inventory isolation','Privacy and notification preferences','Owner pilot acceptance','Supplier balances and mappings','Refund and settlement drill','Project approvals and uploads','Support routing','Fresh malware scan','SEO and redirects','Accessibility and mobile performance','Alerts and recovery','Catalogue and margins','Taxes and invoices','Payment callbacks','Domain registration and renewal','Hosting lifecycle','Sender delivery','WhatsApp tested or disabled','Restore drill','Permissions and security','Policy approval','Performance and mobile','Monitoring and rollback']
const publicServices=['Website','Hosting','Domains','Payments','Email']
function defaultProducts(){
  const items=[]
  for(const [family,plan] of Object.entries(cartCatalog.plans))plan.names.forEach((name,tier)=>{
    items.push({sku:family+':'+tier,name,monthly:plan.monthly[tier],annual:plan.annual[tier],
      renewal:plan.annual[tier],cost:0,monthlyCost:0,margin:0,enabled:true})
  })
  return items
}
const amountValid=v=>Number.isInteger(v)&&v>=1&&v<=1000000
const cleanField=(s,max)=>typeof s==='string'&&s.trim()===s&&s.length<=max&&!/[<>\x00-\x1f]/.test(s)
function validateProduct(sku,x,stage,env){
  const ready=stage!=='Draft',live=clientChannel(env)==='live'
  if(!x||typeof x!=='object'||Array.isArray(x))return null
  if(sku==='business'){
    if(!x.name||!cleanField(x.name,80)||!cleanField(x.address,200)||!cleanField(x.gst,20)||
      !/^[A-Z0-9]{0,20}$/.test(x.gst)||!Number.isInteger(x.tax)||x.tax<0||x.tax>10000||
      !amountValid(x.minimum)||!amountValid(x.warning)||!cleanField(x.support,150)||!cleanField(x.activation,150)||
      ready&&live&&(!x.address||!x.support||!x.activation))return null
    return {sku,name:x.name,address:x.address,gst:x.gst,tax:x.tax,minimum:x.minimum,warning:x.warning,support:x.support,activation:x.activation}
  }
  if(sku==='promotion'){
    if(typeof x.code!=='string'||!/^[A-Z0-9]{3,20}$/.test(x.code)||x.code==='PREVIEW10'||!Number.isInteger(x.percent)||x.percent<1||x.percent>70||
      !Number.isSafeInteger(x.from)||!Number.isSafeInteger(x.until)||x.from>=x.until||typeof x.enabled!=='boolean')return null
    return {sku,code:x.code,percent:x.percent,from:x.from,until:x.until,enabled:x.enabled,referrals:x.referrals===true}
  }
  const [family,tier]=sku.split(':')
  const domain=family==='domain',future=family==='offer'
  const plan=Object.hasOwn(cartCatalog.plans,family)&&cartCatalog.plans[family]
  if(!x.name||!cleanField(x.name,55)||typeof x.enabled!=='boolean'||!Number.isInteger(x.margin)||x.margin<0||x.margin>95)return null
  const fields=domain?['annual','renewal','transfer']:future?['annual',...(x.monthly?['monthly']:[]),...(x.renewal?['renewal']:[])]:['monthly','annual','renewal']
  const values={sku,name:x.name,enabled:x.enabled,margin:x.margin,supplier:x.supplier??'',quote:x.quote??0,
    gateway:x.gateway??0,infrastructure:x.infrastructure??0,supportCost:x.supportCost??0,reward:x.reward??30}
  if(!validEconomics(values))return null
  if(future&&!/^[0-8]$/.test(tier))return null
  if(domain){
    if(!Object.hasOwn(sampleRates,tier)||!cleanField(x.product||'',55))return null
    values.product=x.product||''
  }else if(future){
    if(!productGroups[Number(tier)])return null
    values.group=productGroups[Number(tier)]
  }else{
    if(!plan||Number(tier)>15||!Number.isInteger(Number(tier)))return null
    if(Number(tier)>=plan.names.length){
      if(plan.service!=='host'||!amountValid(x.capacity)||!cleanField(x.space,40)||!cleanField(x.mail,40)||!x.space||!x.mail)return null
      Object.assign(values,{capacity:x.capacity,space:x.space,mail:x.mail})
    }
  }
  if(!domain&&!future)x={...x,renewalCost:x.renewalCost??x.cost}
  for(const field of fields){
    const cost=field==='monthly'?'monthlyCost':field==='transfer'?'transferCost':field==='renewal'?'renewalCost':'cost'
    if(!amountValid(x[field])||domain&&!validDomainRate(x[field])||!Number.isFinite(x[cost])||x[cost]<0||
      x[cost]>1000000||ready&&x.enabled&&((live&&!x[cost])||x[cost]*(10000+(env.book?.merchant.tax||0))>x[field]*100*(100-x.margin)))return null
    if(ready&&x.enabled&&marginLine(values,x[field]*100,Math.round(x[cost]*100),env.book?.merchant.tax||0,false).below)return null
    values[field]=x[field]
    values[cost]=x[cost]
  }
  return values
}
// A disposable setup DB must never publish sample prices or infer an approved tax rate.
function setupBusiness(env){
  const plans=structuredClone(cartCatalog.plans)
  for(const [key,plan] of Object.entries(plans)){
    plan.disabled=plan.names.map((_,i)=>key!=='shared'||i>2)
  }
  plans.shared.renewal=plans.shared.annual.slice()
  const support='24-hour support · '+setupBrand.email
  const merchant={...setupBrand,tradingName:'Prashanth',support,address:'',gst:'',tax:null}
  const retail={plans,support,examplePricing:true,setupTerms:['monthly','annual'],
    mode:env.PAYU_MODE==='sandbox'?'Preview':'Staging'}
  const book={merchant,approved:false,mode:retail.mode,
    public:retail,revision:1,catalog:{...cartCatalog,...retail},costs:{},rates:null}
  return {...env,book}
}
async function loadBusiness(env,now){
  if(env.VH_SANDBOX_SETUP&&!productionBuild)return setupBusiness(env)
  const channel=clientChannel(env)
  if(!channel)return env
  const {results}=await env.DB.prepare(`SELECT sku,payload,version FROM book_versions v WHERE channel=? AND stage='Published'
    AND version=(SELECT max(version) FROM book_versions WHERE channel=v.channel AND sku=v.sku AND stage='Published')
    ORDER BY length(sku),sku`).bind(channel).all()
  const mode=(await env.DB.prepare('SELECT mode FROM launch_modes WHERE channel=?').bind(channel).first())?.mode||
    (productionBuild&&!fixtureBuild?'Staging':undefined)
  if(!results.length&&(!mode||mode==='Staging'&&productionBuild))return env
  const merchant={name:'Veehoster',address:'',gst:'',minimum:500,warning:1000}
  const plans=structuredClone(cartCatalog.plans),domains={},offers=[],rates={},costs={}
  const published=new Set(),retail={plans,offers,domains}
  for(const r of results){
    const x=JSON.parse(r.payload),[family,id]=r.sku.split(':'),i=Number(id)
    published.add(r.sku)
    if(r.sku==='business'){Object.assign(merchant,x);continue}
    if(r.sku==='promotion'){
      if(x.enabled&&x.from<=now&&now<x.until)retail.promotion={code:x.code,percent:x.percent,until:x.until,referrals:x.referrals===true}
      continue
    }
    if(family==='offer'){
      costs[x.sku]=x
      if(x.enabled)offers.push({group:x.group,name:x.name,annual:x.annual,monthly:x.monthly,renewal:x.renewal})
      continue
    }
    if(family==='domain'){
      costs[x.sku]=x
      if(x.enabled){
        rates[id]=[x.annual,x.renewal]
        domains[id]={first:x.annual,renewal:x.renewal,transfer:x.transfer}
      }
      continue
    }
    const p=plans[family]
    p.names[i]=x.name
    p.monthly[i]=x.monthly
    p.annual[i]=x.annual
    ;(p.renewal||=[])[i]=x.renewal
    ;(p.disabled||=[])[i]=!x.enabled
    if(x.capacity)p.features[i]=[x.capacity+(family==='reseller'?' accounts':' websites'),x.space,x.mail]
    costs[x.sku]=x
  }
  const live=channel==='live'
  const complete=published.has('business')&&defaultProducts().every(x=>published.has(x.sku))
  const approved=complete&&(!live||env.VH_APPROVED_BOOK==='true')
  const limited=live&&env.VH_APPROVED_BOOK==='true'&&!complete
  const examplePricing=limited||(!approved&&cartCatalog.examplePricing)
  const managed=published.has('business')||[...published].some(s=>s.startsWith('domain:'))
  if(managed&&!approved){
    const existing=registrar(env,live?'live':'test')?.rates||{}
    for(const [tld,rate] of Object.entries(existing))if(!published.has('domain:'+tld))rates[tld]=rate
  }
  if(approved||retail.promotion){
    for(const x of Object.values(costs)){
      const p=plans[x.sku.split(':')[0]],i=Number(x.sku.split(':')[1])
      if(!x.enabled||!p)continue
      for(const [price,cost] of [[x.monthly,x.monthlyCost],[x.annual,x.cost]]){
        const net=price*(100-(retail.promotion?.percent||0))*100/(10000+(merchant.tax||0))
        if(cost*100>net*(100-x.margin))(p.blockPromo||=[])[i]=true
      }
    }
  }
  Object.assign(retail,{examplePricing,activation:merchant.activation,support:merchant.support,mode})
  const book={merchant,mode,approved,costs,public:retail,revision:results.length+Number(!!mode),
    catalog:{...cartCatalog,...retail},rates:managed?rates:null}
  return {...env,book,...approved&&!live?{VH_TAX_BPS:String(merchant.tax)}:{}}
}
async function editBook(env,q,now,data,viewer){
  const channel=clientChannel(env),sku=data.sku
  if(typeof sku!=='string'||!/^(?:(?:[a-z]+):(?:[0-9]|1[0-5]|[a-z.]{2,12})|business|promotion)$/.test(sku))return fail('Check product code.')
  const old=await q('SELECT * FROM book_versions WHERE channel=? AND sku=? ORDER BY version DESC LIMIT 1',channel,sku).first()
  if((old?.version||0)!==data.version)return fail('Refresh to see newer changes.',409)
  const stage=data.stage
  if(stage!=='Draft'&&!(stage==='Reviewed'&&old?.stage==='Draft')&&!(stage==='Published'&&old?.stage==='Reviewed'&&data.confirm===sku))
    return fail('Save, review and explicitly confirm the product code before publishing.',409)
  if(stage==='Published'&&env.book?.mode==='Open')return fail('Pause checkout before publishing changes.',409)
  const x=validateProduct(sku,stage==='Draft'?data.item:JSON.parse(old.payload),stage,env)
  if(!x)return fail('Check the fields, costs, dates and minimum gross margin.')
  if(stage!=='Draft'&&!await supplierMatch(q,channel,x))return fail('Select a current available supplier quote and use its costs.',409)
  if(stage==='Published'&&sku==='business'){
    const changed={...env,book:{merchant:x}}
    for(const item of Object.values(env.book?.costs||{}))
      if(!validateProduct(item.sku,item,stage,changed))return fail('Review margins for '+item.sku+' before updating the tax rate.',409)
  }
  const [family,tier]=sku.split(':')
  if(stage==='Published'&&Object.hasOwn(cartCatalog.plans,family)&&Number(tier)>baseBook(env).plans[family].names.length)
    return fail('Publish each new tier in sequence.',409)
  const saved=await q('INSERT OR IGNORE INTO book_versions VALUES(?,?,?,?,?,?,?)',
    channel,sku,data.version+1,stage,JSON.stringify(x),viewer.id,now).run()
  if(!saved.meta.changes)return fail('This record has changed.',409)
  await recordAccess(q,viewer.id,'catalogue-'+stage,sku).run()
  return reply({ok:true})
}

async function supplierRead(env,q,now,channel){
  const rc=registrar(env,channel==='live'?'live':'test')
  if(!rc||rc.channel!==channel||!rc.secret||env.RC_READS!==channel||env.RC_CURRENCY!=='INR')return fail('Configure matching read access and confirm the supplier currency is INR.',409)
  const get=async(path,fields={})=>{
    const host=channel==='live'?'httpapi.com':'test.httpapi.com'
    try{
      const res=await fetch('https://'+host+'/api/'+path+'.json?'+new URLSearchParams({'auth-userid':rc.user,'api-key':rc.secret,...fields}),
        {redirect:'error',signal:AbortSignal.timeout(10000)})
      if(res.ok){
        const result=await res.json()
        if(result&&result.status!=='ERROR')return result
      }
    }catch{}
    return null
  }
  const [prices,history,funds]=await Promise.all([get('products/reseller-cost-price'),
    get('billing/my-transactions/search',{'no-of-records':20,'page-no':1}),
    rcId(env.RC_SUBRESELLER_ID)?get('billing/reseller-balance',{'reseller-id':env.RC_SUBRESELLER_ID}):null])
  if(!prices&&!history&&!funds)return fail('Supplier returned no verified records. Previous snapshot retained.',503)
  const numeric=n=>/^-?\d{1,10}(?:\.\d{1,8})?$/.test(String(n))?Number(n):null
  const costs={}
  for(const [id,row] of Object.entries(prices||{})){
    if(!/^[a-z0-9_-]{1,50}$/i.test(id)||!row?.addnewdomain)continue
    costs[id]=[row.addnewdomain[1],row.renewdomain?.[1],row.addtransferdomain?.[1]].map(numeric)
  }
  const paths=JSON.parse(env.VH_RC_PRODUCTS||'{}'),offers={}
  for(const [sku,path] of Object.entries(paths)){
    if(!Array.isArray(path)||!path.length)continue
    const n=numeric(path.reduce((v,k)=>v&&Object.hasOwn(v,k)?v[k]:undefined,prices))
    offers[sku]=n>0?n:null
  }
  const balance=funds?.sellingcurrencysymbol==='INR'?numeric(funds.sellingcurrencybalance):null
  const transactions=Object.values(history||{}).filter(r=>rcId(String(r?.transid))).slice(0,20)
    .map(r=>({id:String(r.transid),date:numeric(r.transactiondate),amount:numeric(r.sellingamount),
      currency:text(r.sellingcurrencysymbol,8),type:text(r.type,35)}))
  const summary={costs,transactions,balance,offers,history:!!history,pricing:!!prices}
  await q('INSERT OR REPLACE INTO provider_reads VALUES(?,?,?)',channel,JSON.stringify(summary),now).run()
  return reply({ok:true})
}
async function businessDesk(request,env,q,now,data,viewer){
  const channel=clientChannel(env)
  if(!channel)return fail('Check deployment mode.',503)
  const list=async(sql,...args)=>(await q(sql,...args).all()).results
  const action=data.action
  if(env.VH_SANDBOX_SETUP&&action)return fail('Business settings are read-only during sandbox setup.',409)
  const reviews=await list('SELECT * FROM release_checks WHERE channel=?',channel)
  const launch=env.book?.mode||(channel==='live'?'Staging':'Preview')
  if(!action){
    const versions=await list('SELECT * FROM book_versions WHERE channel=? ORDER BY recorded DESC,version DESC',channel)
    const supplier=await q('SELECT * FROM provider_reads WHERE channel=?',channel).first()
    return reply({channel,launch,...env.VH_SANDBOX_SETUP?{setupMerchant:env.book.merchant}:{},complete:!!env.book?.approved,products:defaultProducts(),versions,domains:sampleRates,groups:productGroups,
      supplier:supplier?{...JSON.parse(supplier.summary),recorded:supplier.recorded}:null,
      checks:releaseItems,reviews,services:publicServices,
      incidents:await list('SELECT * FROM status_events WHERE channel=? ORDER BY id DESC LIMIT 50',channel),
      stories:await list('SELECT * FROM approved_stories WHERE channel=? ORDER BY id DESC',channel),votes:await list('SELECT * FROM help_votes')})
  }
  // Catalogue publishing must never exhaust the owner's ability to pause checkout or revoke approval.
  const bucket=action==='sync'?'read':action==='mode'&&data.mode==='Maintenance'?'pause':action==='review'?(data.proof?'review':'revoke'):'write'
  if(!await intakeLimit(request,q,now,'business-'+bucket,({read:3,pause:10,review:40,revoke:40,write:80})[bucket]))return fail('Try later.',429)
  if(action==='book')return editBook(env,q,now,data,viewer)
  if(action==='sync')return supplierRead(env,q,now,channel)
  let stmt
  if(action==='review'&&releaseItems.includes(data.item)){
    if(!cleanField(data.proof,80))return fail('Use a non-secret review reference.')
    stmt=data.proof?q('INSERT OR REPLACE INTO release_checks VALUES(?,?,?,?,?)',channel,data.item,viewer.id,now,data.proof):
      q('DELETE FROM release_checks WHERE channel=? AND item=?',channel,data.item)
  }else if(action==='mode'&&['Open','Staging','Maintenance'].includes(data.mode)&&data.confirm===data.mode){
    if(data.mode==='Open'){
      if(channel==='live'&&launchIssues(env).length)return fail('Run the private launch configuration check before opening checkout.',409)
      const latest=await q("SELECT max(recorded) stamp FROM book_versions WHERE channel=? AND stage='Published'",channel).first()
      for(const product of Object.values(env.book?.costs||{})){
        if(!await supplierMatch(q,channel,product))return fail('Refresh the supplier mapping for '+product.sku,409)
        if(product.enabled&&product.method==='WHM'){
          const [family,tier]=product.sku.split(':')
          if(env.SERVICE_AUTOMATION!=='live'||whmSettings(env,'live',{key:family,tier:Number(tier)})?.plan!==product.mapping)
            return fail('Check the authorised WHM mapping for '+product.sku,409)
        }
        if(product.enabled&&product.method==='ResellerClub'&&env.RC_MODE!=='live')return fail('Check domain provider settings.',409)
      }
      const health=await list('SELECT * FROM operations_log')
      const config=readiness(env,now,health)
      if(!productionBuild||channel!=='live'||!env.book?.approved||env.PAYU_LIVE_ENABLED!=='true'||
        (env.RC_MODE==='live'&&!config.ResellerClub)||(env.SERVICE_AUTOMATION==='live'&&!config.Hosting)||
        !config.Pricing||!config.PayU||!config.Email||!config.Security||!config.Deployment||
        !releaseItems.every(item=>reviews.some(r=>r.item===item&&r.tested<=now&&r.tested>=latest.stamp&&r.tested>=now-(item==='Fresh malware scan'?3:30)*86400000)))
        return fail('Complete production configuration, catalogue and current acceptance reviews before opening checkout.',409)
    }
    stmt=q('INSERT OR REPLACE INTO launch_modes VALUES(?,?,?,?)',channel,data.mode,viewer.id,now)
  }else if(action==='status'&&publicServices.includes(data.service)&&['Operational','Maintenance','Degraded','Outage'].includes(data.state)&&cleanField(data.message,320)&&data.message){
    stmt=q('INSERT INTO status_events(channel,service,state,message,recorded,actor) VALUES(?,?,?,?,?,?)',channel,data.service,data.state,data.message,now,viewer.id)
  }else if(action==='story'&&['Testimonial','Case study','Infrastructure','Support commitment'].includes(data.kind)&&
    data.approved===true&&cleanField(data.title,80)&&data.title&&cleanField(data.body,1000)&&data.body&&cleanField(data.proof,100)&&data.proof){
    stmt=q('INSERT INTO approved_stories(channel,kind,title,body,proof,actor,recorded,visible) VALUES(?,?,?,?,?,?,?,1)',
      channel,data.kind,data.title,data.body,data.proof,viewer.id,now)
  }else if(action==='withdraw'&&Number.isInteger(data.id)){
    stmt=q('UPDATE approved_stories SET visible=0 WHERE id=? AND channel=?',data.id,channel)
  }else return fail('Review the fields and confirmation.')
  await env.DB.batch([stmt,recordAccess(q,viewer.id,'business-'+action,data.mode||data.item||data.service||'')])
  return reply({ok:true})
}
