// PayU India classic hosted checkout. The shop never receives card or UPI credentials.
function payuSettings(env) {
  const channel=env.PAYU_MODE || 'preview'
  if (channel==='preview' && env.HUB_LIVE!=='true') return {channel}
  const live=channel==='live'
  if (!(live || channel==='sandbox') || live!==(env.HUB_LIVE==='true')) return null
  const prefix=live?'PAYU_LIVE_':'PAYU_TEST_'
  const merchant=env[prefix+'KEY'], salt=env[prefix+'SALT'], origin=env.PAYU_PUBLIC_ORIGIN
  if (!merchant || !salt || !/^https:\/\/[a-z0-9.-]+$/.test(origin||'')) return null
  const host=live?'secure.payu.in':'test.payu.in'
  return {channel,merchant,salt,origin,action:'https://'+host+'/_payment',
    verify:'https://'+(live?'info.payu.in':'test.payu.in')+'/merchant/postservice?form=2'}
}
const checkoutPaused=env=>['Staging','Maintenance'].includes(env.book?.mode)||productionBuild&&!fixtureBuild&&env.book?.mode!=='Open'
async function checkoutSettings(request,env,q) {
  if(env.VH_SANDBOX_SETUP&&env.PAYU_MODE!=='sandbox')return null
  if(checkoutPaused(env))return null
  const config=payuSettings(env)
  if (!config || (config.origin && new URL(request.url).origin!==config.origin)) return null
  if (config.channel==='live' && (await intakeMode(env,q)!=='live' || env.PAYU_LIVE_ENABLED!=='true' ||
      !productionBuild || taxRate(env,config.channel)===null || baseBook(env).examplePricing)) return null
  return config
}
const payuHash=async parts=>hex(await crypto.subtle.digest('SHA-512',enc(parts.join('|'))))
const payuAmount=total=>(total/100).toFixed(2)
const payuProduct=id=>'Veehoster '+id
const txnId=()=>('V'+key(10).slice(0,19)).toUpperCase()
const txnPattern=/^V[A-F0-9]{19}$/
function sameAmount(value,total) {
  const raw=String(value)
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(raw))return false
  const [units,fraction='']=raw.split('.')
  return Number(units)*100+Number(fraction.padEnd(2,'0'))===total
}
async function hostedPayment(config,o) {
  const {merchant,salt,origin,action}=config
  const fields={key:merchant,txnid:o.txn,amount:payuAmount(o.total),productinfo:payuProduct(o.id),
    firstname:o.name,email:o.email,phone:o.phone,surl:origin+'/api/payu/return',furl:origin+'/api/payu/return'}
  fields.hash=await payuHash([merchant,o.txn,fields.amount,fields.productinfo,o.name,o.email,...Array(10).fill(''),salt])
  return {action,fields}
}
async function validPayuResponse(config,o,form) {
  const read=k=>form.get(k)||''
  if (read('key')!==config.merchant || !sameAmount(read('amount'),o.total) ||
      read('productinfo')!==payuProduct(o.id) || read('firstname')!==o.name || read('email')!==o.email ||
      !['success','failure','pending'].includes(read('status')) || !/^[a-f0-9]{128}$/i.test(read('hash')) ||
      !/^\d{1,32}$/.test(read('mihpayid')) || (read('currency') && read('currency')!=='INR'))return false
  const values=[config.salt,read('status'),...Array(5).fill(''),
    ...[5,4,3,2,1].map(i=>read('udf'+i)),o.email,o.name,payuProduct(o.id),read('amount'),o.txn,config.merchant]
  const extra=read('additionalCharges') || read('additional_charges')
  if(extra) values.unshift(extra)
  const expected=await payuHash(values), actual=read('hash').toLowerCase()
  let diff=0
  for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^actual.charCodeAt(i)
  return diff===0
}

// Callback data never determines payment. Query PayU directly, including on private reconciliation.
async function verifiedPayment(config,o,expectedId='') {
  const command='verify_payment', var1=o.txn
  const hash=await payuHash([config.merchant,command,var1,config.salt])
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),9000)
  try {
    const response=await fetch(config.verify,{method:'POST',redirect:'error',signal:controller.signal,
      headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({key:config.merchant,command,var1,hash}).toString()})
    if(!response.ok)return null
    const body=await response.json()
    const tx=body?.transaction_details?.[var1]
    if(Number(body?.status)!==1 || !tx || tx.txnid!==var1 || !/^\d{1,32}$/.test(String(tx.mihpayid)))return null
    const provider=String(tx.mihpayid)
    if ((expectedId && expectedId!==provider) || (o.provider_id && provider!==o.provider_id) ||
        !sameAmount(tx.transaction_amount??tx.amt,o.total) || (tx.amt!=null && !sameAmount(tx.amt,o.total)) ||
        (tx.currency && tx.currency!=='INR') || (tx.key && tx.key!==config.merchant) ||
        (tx.productinfo && tx.productinfo!==payuProduct(o.id)) ||
        (tx.additional_charges!=null && !sameAmount(tx.additional_charges,0)))return {state:'Review'}
    if(tx.status==='success' && tx.unmappedstatus==='captured')return {state:'Paid',provider}
    if(tx.status==='failure' && ['failed','usercancelled','bounced','dropped'].includes(tx.unmappedstatus))
      return {state:'Failed',provider}
    return {state:'Pending',provider}
  } catch { return null }
  finally {clearTimeout(timer)}
}

const orderSelect=`SELECT o.*,i.name,i.email,a.txn,a.attempt,a.state,a.provider_id,a.checked
  FROM shop_orders o JOIN inquiries i ON i.id=o.id JOIN payment_attempts a ON a.lead=o.id`
const lastOrder=(q,id)=>q(orderSelect+' WHERE o.id=? ORDER BY a.attempt DESC LIMIT 1',id).first()
const publicOrder=o=>({id:o.id,total:o.total,channel:o.channel,payment:o.payment,
  fulfillment:o.fulfillment,attempt:o.attempt,updated:o.updated})

// Never downgrade a capture or release an ambiguous attempt for a second charge.
// Late captures on an older attempt require manual reconciliation.
async function applyPayment(env,q,o,result) {
  if(!result || o.state==='Paid' || o.state==='Review')return
  const stamp=Date.now()
  const {state,provider}=result
  await env.DB.batch([
    // A repeated PayU ID on another attempt must freeze the order without stopping the scheduler.
    q(`UPDATE payment_attempts SET state='Review',checked=? WHERE txn=? AND state IN ('Pending','Failed')
      AND EXISTS(SELECT 1 FROM payment_attempts WHERE provider_id=? AND txn<>?)`,stamp,o.txn,provider||null,o.txn),
    q(`UPDATE payment_attempts SET state=?,provider_id=COALESCE(provider_id,?),checked=?
      WHERE txn=? AND (state='Pending' OR (state='Failed' AND ? IN ('Paid','Review')))`,
      state,provider||null,stamp,o.txn,state),
    q(`UPDATE shop_orders SET payment=CASE
      WHEN EXISTS(SELECT 1 FROM payment_attempts WHERE lead=? AND (state='Review' OR
        (state='Paid' AND attempt<(SELECT MAX(attempt) FROM payment_attempts WHERE lead=?)))) THEN 'Review'
      ELSE (SELECT state FROM payment_attempts WHERE lead=? ORDER BY attempt DESC LIMIT 1) END,
      updated=? WHERE id=?`,o.id,o.id,o.id,stamp,o.id),
    q(`UPDATE shop_orders SET fulfillment=CASE
      WHEN payment='Paid' AND fulfillment='Awaiting payment' THEN 'Ready'
      WHEN payment='Review' THEN 'On hold' ELSE fulfillment END WHERE id=?`,o.id),
    q(`UPDATE registration_jobs SET state='Queued',updated=?,note='Payment confirmed. Checking registration.'
      WHERE id=? AND state='Awaiting payment' AND ${registrationGuard}`,stamp,o.id),
    q(`UPDATE registration_jobs SET state='Review',updated=?,note='Payment under review.'
      WHERE id=? AND state<>'Completed' AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Review')`,stamp,o.id,o.id),
    q(`UPDATE service_jobs SET state='Queued',updated=?,note='Payment confirmed. Waiting for setup checks.'
      WHERE id=? AND state='Awaiting payment' AND ${serviceGuard}`,stamp,o.id),
    q(`UPDATE service_jobs SET state='Review',updated=?,note='Payment under review. Reconcile provider status.'
      WHERE (id=? OR source=?) AND state<>'Completed' AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Review')`,
      stamp,o.id,o.id,o.id)
  ])
}
async function payuCallback(request,env,webhook) {
  const config=payuSettings(env)
  if (!config?.origin || new URL(request.url).origin!==config.origin || request.method!=='POST' ||
      !/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get('content-type')||'') ||
      Number(request.headers.get('content-length'))>32768) return fail('Invalid payment callback.',400)
  const raw=await request.text()
  if(raw.length>32768)return fail('Invalid callback size.',413)
  const form=new URLSearchParams(raw), txn=form.get('txnid')||''
  if(!txnPattern.test(txn) || new Set(form.keys()).size!==Array.from(form.keys()).length)return fail('Invalid payment fields.')
  const q=(sql,...args)=>env.DB.prepare(sql).bind(...args)
  const o=await q(orderSelect+' WHERE a.txn=?',txn).first()
  if(!o || o.channel!==config.channel || !await validPayuResponse(config,o,form))
    return fail('Payment response could not be authenticated.',403)
  if(o.state!=='Paid'){
    const result=await verifiedPayment(config,o,form.get('mihpayid'))
    if(!result && webhook)return fail('Verification pending.',503)
    await applyPayment(env,q,o,result)
  }
  if(webhook)return reply({received:true})
  return new Response(null,{status:303,headers:{Location:config.origin+(o.id.startsWith('R-')?'/client-dashboard/?renewals=1':'/#order='+o.id),
    'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
}

// Recover missed callbacks on the existing Worker schedule. Verification is read-only at PayU.
async function reconcilePayments(env,now) {
  const config=payuSettings(env)
  if(!config?.verify)return
  const q=(sql,...args)=>env.DB.prepare(sql).bind(...args)
  const {results}=await q(orderSelect+` WHERE o.channel=? AND o.payment='Pending' AND a.state='Pending'
    AND a.created BETWEEN ? AND ? AND (a.checked IS NULL OR a.checked<?)
    ORDER BY COALESCE(a.checked,a.created) LIMIT 5`,config.channel,now-86400000,now-120000,now-600000).all()
  for(const o of results){
    const claim=await q(`UPDATE payment_attempts SET checked=? WHERE txn=? AND state='Pending'
      AND (checked IS NULL OR checked<?)`,now,o.txn,now-600000).run()
    if(claim.meta.changes)await applyPayment(env,q,o,await verifiedPayment(config,o))
  }
}
