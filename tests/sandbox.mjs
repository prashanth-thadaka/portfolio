// Run on the real review Worker. Every provider request is intercepted in memory.
// Process credentials, hosted databases and real customer data are never used.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {randomBytes} from 'node:crypto'
import worker from '../dist/server/index.js'
import {database} from '../server/db.mjs'
import {cartCatalog} from '../src/components/cart.mjs'
import {cartEstimate} from '../src/scripts/cart-model.mjs'

const random=()=>randomBytes(32).toString('hex')
const origin='https://review.example.org'
function setup(t,profile='all'){
  const env={DB:database(),VH_ENVIRONMENT:'preview',VH_SANDBOX_SETUP:profile}
  if(['all','payu','payu-domains'].includes(profile))Object.assign(env,{
    PAYU_MODE:'sandbox',PAYU_PUBLIC_ORIGIN:origin,PAYU_TEST_KEY:random(),PAYU_TEST_SALT:random()})
  if(['all','domains','payu-domains'].includes(profile))Object.assign(env,{
    RC_MODE:'sandbox',RC_TEST_API_KEY:random(),RC_TEST_USER_ID:'1234'})
  if(['all','whm'].includes(profile))Object.assign(env,{
    WHM_TEST_USER:'tester',WHM_TEST_DISPOSABLE:'true',WHM_TEST_TOKEN:random(),
    WHM_TEST_ORIGIN:'https://panel.example.org:2087',WHM_TEST_PLANS:'{"shared":["test_a","test_b","test_c"]}'})
  const requests=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const u=new URL(url)
    requests.push([u.origin,u.pathname,options.method])
    if(u.origin==='https://test.httpapi.com'&&u.pathname==='/api/domains/available.json'&&options.method==='GET'&&
      u.searchParams.get('api-key')===env.RC_TEST_API_KEY&&u.searchParams.get('auth-userid')===env.RC_TEST_USER_ID)
      return Response.json({'blue-oak.in':{status:'available'}})
    throw Error('Outbound request blocked')
  })
  let cookie=''
  const call=async(op,data={},status=200)=>{
    const res=await worker.fetch(new Request(origin+'/api/partner/'+op,{
      method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify(data)}),env)
    assert.equal(res.status,status,op)
    if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
    const value=await res.json()
    for(const key of ['RC_TEST_API_KEY','WHM_TEST_TOKEN','PAYU_TEST_SALT'])
      if(env[key])assert.ok(!JSON.stringify(value).includes(env[key]))
    return value
  }
  return {env,requests,call}
}
const selection=tier=>({term:'annual',code:'',items:[{key:'shared',tier}]})
function purchase(cart){
  return {cart,channel:'sandbox',ticket:random(),consent:true,context:'',name:'QA Customer',
    email:'shopper@example.test',phone:'9000000001',hostingDomain:'blue-oak.in',summary:cartEstimate(cartCatalog,cart)?.summary}
}

for(const [term,prices] of Object.entries({monthly:[19900,39900,79900],annual:[199000,399000,799000]}))
test('PayU and domain setup quotes all three '+term+' plans without WHM or charges',async t=>{
  const {env,call,requests}=setup(t,'payu-domains')
  assert.equal((await call('domain-check',{domain:'blue-oak.in'})).status,'available')
  for(const [tier,total] of prices.entries()){
    const cart={...selection(tier),term}
    const quote=await call('checkout-options',{cart})
    assert.equal(quote.channel,'sandbox')
    assert.equal(quote.prices.total,total)
    assert.equal(quote.prices.renewal,total)
    const input=purchase(cart)
    const order=await call('checkout',input)
    assert.equal(order.gateway.action,'https://test.payu.in/_payment')
    assert.equal(order.gateway.fields.surl,origin+'/api/payu/return')
    assert.equal(order.gateway.fields.furl,order.gateway.fields.surl)
    assert.equal(order.gateway.fields.amount,(total/100).toFixed(2))
    assert.equal(order.payment,'Pending')
    assert.equal((await call('checkout',input)).id,order.id)
    const row=await env.DB.prepare('SELECT cart FROM shop_orders WHERE id=?').bind(order.id).first()
    const {merchant}=JSON.parse(row.cart)
    assert.deepEqual(merchant,{name:'Veehoster',tradingName:'Prashanth',email:'info@veehoster.com',
      support:'24-hour support · info@veehoster.com',tax:null,gst:'',address:''})
  }
  for(const [cart,status] of [[{...selection(0),term:'quarterly'},200],[{...selection(0),prepaid:2},200],
    [selection(4),400],[{...selection(0),items:[{key:'wordpress',tier:0}]},200]]){
    const response=await call('checkout-options',{cart},status)
    assert.notEqual(response.channel,'sandbox')
    await call('checkout',purchase(cart),409)
  }
  await worker.scheduled({},env)
  assert.deepEqual(requests,[['https://test.httpapi.com','/api/domains/available.json','GET']])
  for(const table of ['service_jobs','registration_jobs','renewal_bills','shop_orders']){
    const count=await env.DB.prepare('SELECT count(*) AS n FROM '+table).bind().first()
    assert.equal(count.n,table==='shop_orders'?3:0)
  }
})

test('domain-only preparation uses test lookups, hides credentials and keeps checkout disabled',async t=>{
  const {call,env,requests}=setup(t,'domains')
  const result=await call('domain-check',{domain:'blue-oak.in'})
  assert.equal(result.status,'available')
  assert.equal(result.channel,'sandbox')
  assert.equal((await call('checkout-options')).channel,'disabled')
  await worker.scheduled({},env)
  assert.deepEqual(requests,[['https://test.httpapi.com','/api/domains/available.json','GET']])
})

test('mixed configuration, writes and real messaging credentials stop sandbox API and scheduler',async t=>{
  const {call,env,requests}=setup(t)
  for(const change of [{PAYU_MODE:'live'},{WHM_TEST_DISPOSABLE:'false'},{WA_ACCESS_TOKEN:random()},
    {AUTH_RESEND_KEY:random()},{SERVICE_AUTOMATION:'sandbox'},{RC_TEST_REGISTER:'true'},{VH_SANDBOX_SETUP:'unknown'}]){
    const key=Object.keys(change)[0],previous=env[key]
    Object.assign(env,change)
    await call('checkout-options',{},503)
    await worker.scheduled({},env)
    if(previous===undefined)delete env[key]
    else env[key]=previous
  }
  const js=await (await worker.fetch(new Request(origin+'/assets/main.js'),env)).text()
  for(const key of ['RC_TEST_API_KEY','WHM_TEST_TOKEN','PAYU_TEST_KEY','PAYU_TEST_SALT'])assert.ok(!js.includes(env[key]))
  assert.ok(js.includes('"setupTerms":["monthly","annual"]'))
  assert.ok(js.includes('24-hour support · info@veehoster.com'))
  assert.ok(!js.includes('"tradingName":"Prashanth"'))
  assert.equal(requests.length,0)
})

test('WHM-only preparation exposes no active checkout or provider network traffic',async t=>{
  const {call,env,requests}=setup(t,'whm')
  assert.equal((await call('checkout-options')).channel,'disabled')
  await call('domain-check',{domain:'blue-oak.in'},503)
  await worker.scheduled({},env)
  assert.deepEqual(requests,[])
})
test('PayU-only preparation accepts a hosting plan without a registrar and rejects a different origin',async t=>{
  const {call,env,requests}=setup(t,'payu')
  await call('domain-check',{domain:'blue-oak.in'},503)
  assert.equal((await call('checkout-options',{cart:selection(1)})).prices.total,399000)
  env.PAYU_PUBLIC_ORIGIN='https://other.example.org'
  assert.equal((await call('checkout-options')).channel,'disabled')
  assert.deepEqual(requests,[])
})

test('only the sandbox owner can review the business draft and even the owner cannot publish it',async t=>{
  const {env,call,requests}=setup(t,'payu-domains')
  await call('crm-business',{},401)
  const owner=await call('register',{name:'Test Owner',email:'operator@example.test',password:random()})
  await call('crm-business',{},403)
  env.OWNER_PARTNER_ID=owner.id
  const desk=await call('crm-business')
  assert.equal(desk.complete,false)
  assert.equal(desk.setupMerchant.tradingName,'Prashanth')
  assert.equal(desk.setupMerchant.name,'Veehoster')
  assert.equal(desk.setupMerchant.support,'24-hour support · info@veehoster.com')
  assert.equal(desk.setupMerchant.tax,null)
  await call('crm-business',{action:'book',sku:'business',stage:'Published'},409)
  await call('crm-business',{action:'mode',mode:'Open',confirm:'Open'},409)
  assert.deepEqual(requests,[])
})
