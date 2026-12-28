import assert from 'node:assert/strict'
import test from 'node:test'
import { createHmac, randomBytes } from 'node:crypto'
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
    'sign-in/index.html','partners/dashboard/index.html','client-dashboard/index.html','robots.txt']){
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
test('public sitemap and HTTP indexing rules agree for sign-in, dashboards and error pages',async()=>{
  const env=environment()
  const sitemap=await (await worker.fetch(new Request(origin+'/sitemap.xml'),env)).text()
  for(const path of ['/sign-in/','/client-dashboard/','/partners/dashboard/','/404.html','/missing-page/','/company/about/','/company/careers/']){
    const res=await worker.fetch(new Request(origin+path),env)
    const listed=path.startsWith('/company/')
    assert.equal(res.status,['/404.html','/missing-page/'].includes(path)?404:200,path)
    assert.equal(res.headers.get('x-robots-tag'),listed?null:'noindex',path)
    assert.equal((await res.text()).includes('name="robots" content="noindex'),!listed,path)
    assert.equal(sitemap.includes('https://www.veehoster.com'+path+'</loc>'),listed,path)
  }
})
test('production refuses test bindings and has no demo or test checkout fallback',async()=>{
  const env=environment(),call=visit(env)
  await call('demo-login',{},404)
  assert.equal((await call('checkout-options')).channel,'disabled')
  await call('account-code',{purpose:'join',email:'fake@example.test'},400)
  for(const options of [{VH_SANDBOX_SETUP:'payu'},{VH_ENVIRONMENT:'preview'},{HUB_LIVE:'false'},{PAYU_MODE:'sandbox'},{RC_MODE:'preview'},{VH_DEMO_USERS:'{}'},{PAYU_PUBLIC_ORIGIN:'https://wrong.example.org'}])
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

test('owner launch requires live controls, reviewed catalogue and evidence, and revocation pauses checkout',async t=>{
  const env=environment(),owner=visit(env),buyer=visit(env)
  const email='launch@example.org',password=randomBytes(20).toString('hex')
  let code
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://api.resend.com/emails')
    code=JSON.parse(options.body).text.split('\n\n')[1]
    return Response.json({id:'local'})
  })
  await owner('account-code',{purpose:'partner',email})
  const {id}=await owner('register',{name:'QA Operator',email,password,recovery:code})
  Object.assign(env,{OWNER_PARTNER_ID:id,VH_STAFF:JSON.stringify({[id]:{secret:'A'.repeat(32)}}),
    VH_APPROVED_BOOK:'true',VH_ENVIRONMENT:'production',VH_TAX_BPS:'1800',CLIENT_FACTOR_KEY:randomBytes(32).toString('hex'),
    PAYU_LIVE_ENABLED:'true',PAYU_LIVE_KEY:'mock',PAYU_LIVE_SALT:'mock'})
  const step=Buffer.alloc(8)
  step.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
  const mac=createHmac('sha1',Buffer.alloc(20)).update(step).digest()
  const otp=String((mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
  await owner('login',{email,password,admin:true,otp})
  const save=(data,status)=>owner('crm-business',data,status)
  const open={action:'mode',mode:'Open',confirm:'Open'}
  await save(open,409)
  const publish=async(sku,item)=>{
    for(const [version,stage] of ['Draft','Reviewed','Published'].entries())
      await save({action:'book',sku,version,stage,item,confirm:sku})
  }
  await publish('business',{name:'QA',address:'Test location',gst:'',tax:1800,minimum:500,warning:550,support:'By appointment',activation:'After checks'})
  const {products,checks}=await save({})
  for(const p of products)await publish(p.sku,{...p,monthlyCost:80,cost:800,margin:20})
  await publish('promotion',{code:'QA50',from:Date.now()-2000,until:Date.now()+60000,enabled:true,percent:50})
  assert.equal((await save({})).complete,true)
  await env.DB.prepare('INSERT INTO operations_log VALUES(?,?,?,?)').bind('Scheduler',1,Date.now(),0).run()
  await save(open,409)
  for(const item of checks)await save({action:'review',item,proof:'QA approval'})
  await env.DB.prepare("UPDATE release_checks SET tested=? WHERE item='Fresh malware scan'").bind(Date.now()-4*86400000).run()
  await save(open,409)
  await save({action:'review',item:'Fresh malware scan',proof:'QA refreshed'})
  await env.DB.prepare("UPDATE release_checks SET tested=? WHERE item='Fresh malware scan'").bind(Date.now()+86400000).run()
  await save(open,409)
  await save({action:'review',item:'Fresh malware scan',proof:'QA refreshed'})
  delete env.VH_TAX_BPS
  await save(open,409)
  env.VH_TAX_BPS='0'
  await save(open,409)
  env.VH_TAX_BPS='1800'
  env.MESSAGING_MODE='live'
  await save(open,409)
  env.MESSAGING_MODE='preview'
  await save(open)
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''}
  const options=await buyer('checkout-options',{cart})
  assert.equal(options.channel,'live')
  assert.equal(options.prices.rate,1800)
  for(const [tier,total] of [199000,399000,799000].entries()){
    const selection={...cart,items:[{key:'shared',tier}]}
    const {prices}=await buyer('checkout-options',{cart:selection})
    assert.equal(prices.total,total)
    assert.equal(prices.renewal,total)
    assert.equal(prices.tax+prices.net,total)
  }
  env.VH_TAX_BPS='0'
  assert.equal((await buyer('checkout-options',{cart})).channel,'disabled')
  env.VH_TAX_BPS='1800'
  await buyer('checkout-options',{cart:{...cart,code:'QA50'}},400)
  await save({action:'review',item:checks[0],proof:''})
  assert.equal((await buyer('checkout-options',{cart})).channel,'disabled')
})
