import assert from 'node:assert/strict'
import test from 'node:test'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import {database} from '../server/db.mjs'
import worker from '../build/production/server/index.js'
import {cartCatalog} from '../src/components/cart.mjs'

const root='build/production/',origin='https://shop.example.org'
const read=p=>fs.readFileSync(root+p,'utf8')
function environment(){
  return {DB:database(),PAYU_MODE:'live',HUB_LIVE:'true',PAYU_PUBLIC_ORIGIN:origin,
    AUTH_FROM:'no-reply@example.org',AUTH_RESEND_KEY:randomBytes(24).toString('hex')}
}
function visit(env){
  let cookie=''
  return async(op,data={},status=200)=>{
    const res=await worker.fetch(new Request(origin+'/api/partner/'+op,{method:'POST',
      headers:{'Content-Type':'application/json',cookie,origin},body:JSON.stringify(data)}),env)
    const body=await res.json()
    assert.equal(res.status,status,op+' '+(body.error||''))
    if(res.headers.has('set-cookie')){
      assert.match(res.headers.get('set-cookie'),/Secure/)
      assert.match(res.headers.get('set-cookie'),/HttpOnly/)
      cookie=res.headers.get('set-cookie').split(';')[0]
    }
    return body
  }
}
test('release contains production pages, private routes, scripts and all migrations',async()=>{
  const env=environment()
  for(const path of ['index.html','assets/site.css','assets/main.js','assets/partner.js','assets/client.js',
    'partners/dashboard/index.html','client-dashboard/index.html','robots.txt']){
    const res=await worker.fetch(new Request(origin+'/'+path),env)
    assert.equal(res.status,200)
    assert.equal(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(root+path)),true,path)
    if(path.endsWith('index.html'))assert.equal(res.headers.has('x-robots-tag'),path!=='index.html')
  }
  for(const path of ['qa.html','server/index.js','.openai/hosting.json','.openai/drizzle/0013_foundation.sql'])
    assert.equal((await worker.fetch(new Request(origin+'/'+path),env)).status,404)
  for(const file of fs.readdirSync('drizzle'))assert.equal(read('.openai/drizzle/'+file),fs.readFileSync('drizzle/'+file,'utf8'))
  for(const name of ['client-dashboard','partners/dashboard','domains','pricing','client-acquisition-hub'])
    assert.doesNotMatch(read(name+'/index.html'),/Use fictional|Only use fictional|Preview checks are simulated|Continue as guest|Open editable draft|Activate account or reset password/i)
  assert.doesNotMatch(read('index.html'),/simulateActions|data-outcome=|PREVIEW10|Save test enquiry/)
  assert.doesNotMatch(read('assets/partner.js')+read('assets/client.js'),/function demoAccess|function exampleDesk|vee.dashboard.demo|vh.demo.session/)
  assert.equal(read('server/index.js').includes('function demoSession('),false)
  assert.match(read('robots.txt'),/Allow: \//)
})
test('production refuses test bindings and has no demo or test checkout fallback',async()=>{
  const env=environment(),call=visit(env)
  await call('demo-login',{},404)
  assert.equal((await call('checkout-options')).channel,'disabled')
  await call('account-code',{purpose:'join',email:'fake@example.test'},400)
  for(const options of [{HUB_LIVE:'false'},{PAYU_MODE:'sandbox'},{RC_MODE:'preview'},{VH_DEMO_USERS:'{}'},{PAYU_PUBLIC_ORIGIN:'https://wrong.example.org'}])
    await visit({...env,...options})('checkout-options',{},503)
})
test('production registration requires mailbox proof and ignores role fields',async t=>{
  const env=environment(),client=visit(env),partner=visit(env),outbox=[]
  const messages=[]
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(url,'https://api.resend.com/emails')
    const payload=JSON.parse(opts.body)
    messages.push(payload.text)
    outbox.push(payload.text.split('\n\n')[1])
    return Response.json({id:'test'})
  })
  const email='review@example.org',password=randomBytes(16).toString('hex')
  await client('account-code',{purpose:'join',email})
  assert.equal(outbox.length,1)
  await client('client-complete',{purpose:'join',email,password,role:'Owner',code:outbox[0]})
  await client('crm',{},401)
  assert.equal((await client('client-profile')).email,email)
  await partner('register',{name:'Tester',email,password},401)
  await partner('account-code',{purpose:'partner',email})
  const {id}=await partner('register',{name:'Tester',email,password,recovery:outbox[1]})
  await partner('login',{email,password,role:'Owner'})
  await partner('crm',{},403)
  await client('account-code',{purpose:'reset',email})
  assert.ok(messages[2].includes(origin+'/client-dashboard/#reset='+outbox[2]))
  env.OWNER_PARTNER_ID=id
  await partner('crm',{},401)
  await partner('login',{email,password,admin:true},401)
  Object.assign(env,{PAYU_LIVE_ENABLED:'true',PAYU_LIVE_KEY:'fake',PAYU_LIVE_SALT:'fake',VH_TAX_BPS:'1800'})
  const options=await client('checkout-options',{cart:{items:[{key:'shared',tier:0}],term:'annual',code:''}})
  if(cartCatalog.examplePricing)assert.equal(options.channel,'disabled')
  else{
    assert.equal(options.requireLogin,true)
    assert.equal(options.prices.tax+options.prices.net,options.prices.total)
  }
})
