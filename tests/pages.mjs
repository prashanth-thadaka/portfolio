import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync,readdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import pages from '../build/sandbox-pages/_worker.js'
import {database} from '../server/db.mjs'

const domain='https://sandbox.veehoster.com'
const random=()=>randomBytes(32).toString('hex')
function fixture(t){
  const DB=database()
  DB.prepare('CREATE TABLE vh_sandbox_identity(id INTEGER PRIMARY KEY,origin TEXT)').bind().run()
  DB.prepare('INSERT INTO vh_sandbox_identity VALUES(1,?)').bind(domain).run()
  const env={DB,VH_SANDBOX_PASSWORD:random(),PAYU_TEST_KEY:random(),PAYU_TEST_SALT:random(),
    RC_TEST_USER_ID:'456',RC_TEST_API_KEY:random()}
  const auth='Basic '+btoa('sandbox:'+env.VH_SANDBOX_PASSWORD)
  const call=(path,authorization=auth,overrides={},post=false)=>{
    const headers=authorization?{Authorization:authorization}:{}
    const init=post?{method:'POST',headers:{...headers,'content-type':'application/x-www-form-urlencoded'},body:'txnid=invalid'}:{headers}
    return pages.fetch(new Request(new URL(path,domain),init),{...env,...overrides})
  }
  const spy=t.mock.method(globalThis,'fetch',()=>{throw Error('Outbound request blocked')})
  t.after(()=>assert.equal(spy.mock.calls.length,0))
  return {env,call,auth}
}
test('sandbox upload contains only the guarded review entry with no scheduler',()=>{
  assert.deepEqual(readdirSync('build/sandbox-pages'),['_worker.js'])
  assert.equal(pages.scheduled,undefined)
  const db=new DatabaseSync(':memory:')
  try{
    const schema=readFileSync('build/sandbox-db.sql','utf8')
    db.exec('PRAGMA foreign_keys=ON;')
    db.exec(schema)
    assert.equal(db.prepare('SELECT origin FROM vh_sandbox_identity').get().origin,domain)
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
    assert.throws(()=>db.exec(schema),/already exists/)
  }finally{db.close()}
})
test('alternate hosts, missing credentials and mixed environments cannot serve a workspace',async t=>{
  const {call,auth}=fixture(t)
  for(const host of ['https://sample.pages.dev','https://veehoster.com','http://sandbox.veehoster.com'])
    assert.equal((await call(host)).status,404)
  for(const path of ['/','/assets/main.js','/api/partner/checkout-options','/_sandbox/status','/api/payu/return','/api/payu/webhook']){
    assert.equal((await call(path,null)).status,401)
    assert.equal((await call(path,'Basic '+btoa('sandbox:'+random()))).status,401)
  }
  for(const change of [{VH_SANDBOX_PASSWORD:''},{VH_SANDBOX_PASSWORD:'short'},{DB:database()},{DB:null},
    {PAYU_MODE:'live'},{PAYU_LIVE_KEY:random()},{SERVICE_AUTOMATION:'sandbox'},{RC_TEST_REGISTER:'true'},
    {RC_TEST_API_KEY:''},{WHM_TEST_TOKEN:random()},{WA_ACCESS_TOKEN:random()},{MESSAGING_MODE:'live'}])
    assert.equal((await call('/',auth,change)).status,503)
})
test('only exact PayU callback POSTs reach the existing signed callback handler without Basic auth',async t=>{
  const {call}=fixture(t)
  for(const path of ['/api/payu/webhook','/api/payu/return']){
    assert.equal((await call(path,null,{},true)).status,400)
    assert.equal((await call(path+'/',null,{},true)).status,401)
    assert.equal((await call(path,null,{PAYU_TEST_KEY:''},true)).status,503)
  }
  assert.equal((await call('/api/partner/checkout',null,{},true)).status,401)
})
test('private diagnostics show readiness without returning credentials or contacting providers',async t=>{
  const {call,auth,env}=fixture(t)
  const ready=await call('/_sandbox/status')
  assert.equal(ready.status,200)
  assert.deepEqual(await ready.json(),{configured:true,issues:[],providerConnections:'untested',automation:'off'})
  const missing=await call('/_sandbox/status',auth,{RC_TEST_API_KEY:''})
  assert.equal(missing.status,503)
  assert.deepEqual((await missing.json()).issues,['RC_TEST_API_KEY'])
  for(const path of ['/','/assets/main.js','/_sandbox/status']){
    const result=await call(path)
    assert.equal(result.status,200)
    assert.equal(result.headers.get('cache-control'),'private, no-store')
    const body=await result.text()
    for(const key of ['VH_SANDBOX_PASSWORD','PAYU_TEST_SALT','PAYU_TEST_KEY','RC_TEST_API_KEY'])
      assert.ok(!body.includes(env[key]))
  }
})
