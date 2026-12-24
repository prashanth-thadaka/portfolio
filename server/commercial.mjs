// Stored monetary values in the ledger are paise. Catalogue prices and supplier comparisons use INR.
const nonnegative=n=>Number.isFinite(n)&&n>=0&&n<=1e6
function marginLine(x,gross,cost,rate,partner,years=1){
  const net=Math.round(gross*10000/(10000+rate))
  const fee=Math.round(gross*(x?.gateway||0)/100)
  const overhead=Math.round(((x?.infrastructure||0)+(x?.supportCost||0))*100*years)
  const reward=partner?Math.round(net*(x?.reward??30)/100):0
  const contribution=cost==null?null:net-fee-overhead-reward-cost
  return {net,operations:fee+overhead,commission:reward,contribution,
    below:contribution!==null&&contribution*100<net*(x?.margin||0)}
}
function saleSnapshot(env,cart,estimate,partner,channel,industry){
  const tax=taxRate(env,channel)||0
  return cart.items.map(({key,tier},i)=>{
    const domain=key==='domains',r=cart.registration,plan=baseBook(env).plans[key]
    const sku=domain?'domain:'+r.domain.split('.').slice(1).join('.'):key+':'+tier
    const x=env.book?.costs[sku],monthly=cart.term==='monthly'&&!domain
    const years=domain?r.years:plan.service==='host'?cart.prepaid||1:1
    const unit=monthly?x?.monthlyCost:x?.cost
    const cost=unit?Math.round((unit+(years-1)*(x.renewalCost??unit))*100):null
    const price=estimate.lines[i].price
    const gross=Math.round(price*100*(domain?1:1-estimate.discount/estimate.subtotal))
    const stats=marginLine(x,gross,cost,tax,partner,years)
    const renewal=domain?r.renewal:monthly?plan.monthly[tier]:plan.renewal?.[tier]??plan.annual[tier]
    return {sku,cost,industry,supplier:x?.supplier||'',recurring:Math.round(renewal*100/(monthly?1:12)),...stats}
  })
}
function validEconomics(x){
  return ['gateway','supportCost','infrastructure','reward'].every(k=>nonnegative(x[k]))&&x.reward<=100&&x.gateway<=100&&
    cleanField(x.supplier,50)&&Number.isInteger(x.quote)&&x.quote>=0
}
async function supplierDesk(request,env,q,now,data,viewer){
  const channel=clientChannel(env)
  if(!data.action){
    const quotes=(await q('SELECT * FROM supplier_quotes WHERE channel=? ORDER BY sku,annual',channel).all()).results
    return reply({quotes,active:Object.values(env.book?.costs||{}),tax:env.book?.merchant.tax||0,
      keys:[...defaultProducts().map(p=>p.sku),...Object.keys(sampleRates).map(t=>'domain:'+t),...productGroups.map((_,i)=>'offer:'+i)]})
  }
  const {supplier,sku,mapping,method,monthly,annual,renewal,balance,warning,available,revision}=data
  if(data.action!=='save'||!supplier||!cleanField(supplier,50)||!mapping||!cleanField(mapping,70)||
    !/^[a-z]+:[a-z0-9.]{1,15}$/.test(sku)||!['Manual','WHM','ResellerClub'].includes(method)||
    ![monthly,annual,renewal,warning].every(nonnegative)||!annual||balance!==null&&!nonnegative(balance)||typeof available!=='boolean'||
    !Number.isInteger(revision)||revision<0||data.confirm!==supplier)return fail('Check supplier, product, prices and confirmation.')
  if(method==='WHM'&&!/^(shared|wordpress|business):/.test(sku)||method==='ResellerClub'&&!sku.startsWith('domain:'))return fail('Use a supported product mapping.')
  if(!await intakeLimit(request,q,now,'supplier',40))return fail('Try again later.',429)
  const [change]=await env.DB.batch([q(`INSERT INTO supplier_quotes SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?
    WHERE ?=0 OR EXISTS(SELECT 1 FROM supplier_quotes WHERE channel=? AND sku=? AND supplier=? AND revision=?)
    ON CONFLICT(channel,supplier,sku) DO UPDATE SET mapping=excluded.mapping,method=excluded.method,monthly=excluded.monthly,
    annual=excluded.annual,renewal=excluded.renewal,balance=excluded.balance,warning=excluded.warning,checked=excluded.checked,
    available=excluded.available,revision=excluded.revision WHERE supplier_quotes.revision=?`,
    channel,supplier,sku,mapping,method,monthly,annual,renewal,balance,warning,now,+available,revision+1,revision,channel,sku,supplier,revision,revision),
    recordAccess(q,viewer.id,'supplier-reviewed',sku)])
  return change.meta.changes?reply({ok:true}):fail('Refresh the supplier comparison before editing.',409)
}
async function supplierMatch(q,channel,x){
  if(!x.supplier||!x.enabled)return true
  const s=await q('SELECT * FROM supplier_quotes WHERE channel=? AND sku=? AND supplier=?',channel,x.sku,x.supplier).first()
  if(!s?.available||s.revision!==x.quote||s.annual!==x.cost||x.monthly&&s.monthly!==x.monthlyCost||
    x.renewalCost&&x.renewalCost!==s.renewal||x.renewal&&!x.renewalCost&&s.renewal!==s.annual)return false
  x.method=s.method
  x.mapping=s.mapping
  return true
}
