import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {launchIssues} from '../server/preflight.mjs'
import {localRoles} from '../scripts/local-roles.mjs'
import {database} from '../server/db.mjs'
import worker from '../dist/server/index.js'

const secret=()=>randomBytes(32).toString('hex')
const owner='VH-111111111111',staff='VH-222222222222'
function production(){
  return {VH_ENVIRONMENT:'production',HUB_LIVE:'true',VH_APPROVED_BOOK:'true',VH_TAX_BPS:'0',
    PAYU_MODE:'live',PAYU_LIVE_ENABLED:'true',PAYU_PUBLIC_ORIGIN:'https://shop.example.org',
    PAYU_LIVE_KEY:secret(),PAYU_LIVE_SALT:secret(),AUTH_FROM:'sender@example.org',AUTH_RESEND_KEY:secret(),
    CLIENT_FACTOR_KEY:secret(),OWNER_PARTNER_ID:owner,VH_STAFF:JSON.stringify({[owner]:{secret:'A'.repeat(32)}})}
}
test('operator checks reject incomplete credentials and permissions without echoing values',()=>{
  const e=production()
  assert.deepEqual(launchIssues(e),[])
  for(const key of Object.keys(e)){
    assert.ok(launchIssues({...e,[key]:''}).length,key)
  }
  const bad=secret()
  for(const change of [{VH_DEMO_USERS:bad},{VH_STAFF:bad},{PAYU_PUBLIC_ORIGIN:'https://localhost'},
    {RC_READS:'sandbox'},{WHM_LIVE_PLANS:'bad',SERVICE_AUTOMATION:'live'},
    {AUTH_FROM:'ops@example.invalid'},{VH_STAFF:JSON.stringify({[owner]:{secret:'A'.repeat(32)},[staff]:{role:'CRM',secret:'A'.repeat(32)}})},
    {VH_STAFF:JSON.stringify({[owner]:{secret:'A'.repeat(32)},[staff]:{role:'Support',secret:'B'.repeat(32)}})}]){
    const errors=launchIssues({...e,...change})
    assert.ok(errors.length)
    assert.ok(!errors.join().includes(bad))
  }
})
test('full sandbox needs isolated PayU, registrar, renewal and three non-root WHM mappings',()=>{
  const e={PAYU_PUBLIC_ORIGIN:'https://qa.example.org',PAYU_MODE:'sandbox',PAYU_TEST_KEY:secret(),PAYU_TEST_SALT:secret(),
    RC_MODE:'sandbox',RC_TEST_API_KEY:secret(),RC_TEST_USER_ID:'111',RC_TEST_REGISTER:'true',
    RC_TEST_AUTO_REGISTER:'true',RC_TEST_RENEW:'true',RC_TEST_NAMESERVERS:'ns1.example.org,ns2.example.org',
    SERVICE_AUTOMATION:'sandbox',WHM_TEST_DISPOSABLE:'true',WHM_TEST_USER:'tester',WHM_TEST_ORIGIN:'https://whm.example.org:2087',
    WHM_TEST_TOKEN:secret(),WHM_TEST_PLANS:JSON.stringify({shared:['one','two','three']})}
  assert.deepEqual(launchIssues(e,true),[])
  for(const key of Object.keys(e))assert.ok(launchIssues({...e,[key]:''},true).length,key)
  for(const change of [{WHM_TEST_USER:'root'},{RC_TEST_NAMESERVERS:'Ns.example.org,ns.example.org'},
    {WHM_TEST_PLANS:'{"shared":["one"]}'},{PAYU_LIVE_KEY:secret()},{MESSAGING_MODE:'live'},{HUB_LIVE:'true'}])
    assert.ok(launchIssues({...e,...change},true).length)
  assert.ok(launchIssues(e).length)
})
test('enabled email and WhatsApp notices require working configuration and matching origins',()=>{
  const e={...production(),MESSAGING_MODE:'live',RESEND_API_KEY:secret(),FOLLOWUP_FROM:'qa@example.org',
    FOLLOWUP_ORIGIN:'https://shop.example.org',WA_TEMPLATES_APPROVED:'true',WA_APP_SECRET:secret(),
    WA_ACCESS_TOKEN:secret(),WA_VERIFY_TOKEN:secret(),WA_PHONE_ID:'123',WA_GRAPH_VERSION:'v20.0',
    WA_BILLING_APPROVED:'true',RENEWALS_ENABLED:'true',BILLING_ALERTS_ENABLED:'true'}
  assert.deepEqual(launchIssues(e),[])
  for(const key of ['WA_APP_SECRET','WA_PHONE_ID','WA_TEMPLATES_APPROVED','RESEND_API_KEY','RENEWALS_ENABLED'])
    assert.ok(launchIssues({...e,[key]:''}).length,key)
  assert.ok(launchIssues({...e,FOLLOWUP_ORIGIN:'https://elsewhere.example.org'}).length)
})
test('five fresh demo accounts on the packaged review Worker stay separate and can sign out',async t=>{
  const {logins,bindings}=localRoles(),env={...bindings,DB:database()}
  const outbound=t.mock.method(globalThis,'fetch',()=>{throw Error('External access disabled')})
  assert.equal(new Set(logins.map(l=>l.password)).size,5)
  const origin='https://review.test'
  async function call(op,data,status){
    const res=await worker.fetch(new Request(origin+'/api/partner/'+op,{method:'POST',
      headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),env)
    assert.equal(res.status,status,op)
    return res.json()
  }
  for(const [index,{role,id,password}] of logins.entries()){
    await call('demo-login',{id,password:logins[(index+1)%5].password},401)
    const answer=await call('demo-login',{id,password,role:'Owner'},200)
    const data={token:answer.token}
    assert.equal((await call('demo-session',data,200)).role,role)
    for(const op of ['crm','client-dashboard','crm-billing'])await call(op,data,401)
    await call('demo-end',data,200)
    await call('demo-session',data,401)
  }
  assert.equal(outbound.mock.calls.length,0)
})

test('sandbox preparation checks each provider without requesting write permissions',()=>{
  const payu={PAYU_PUBLIC_ORIGIN:'https://qa.example.org',PAYU_MODE:'sandbox',PAYU_TEST_KEY:secret(),PAYU_TEST_SALT:secret()}
  const domains={RC_MODE:'sandbox',RC_TEST_API_KEY:secret(),RC_TEST_USER_ID:'123'}
  const whm={WHM_TEST_USER:'review',WHM_TEST_ORIGIN:'https://panel.example.org:2087',WHM_TEST_DISPOSABLE:'true',
    WHM_TEST_TOKEN:secret(),WHM_TEST_PLANS:JSON.stringify({shared:['starter','grow','scale']})}
  const all={...payu,...domains,...whm}
  for(const [scope,inputs] of Object.entries({payu,domains,'payu-domains':{...payu,...domains},whm,all})){
    const settings={...inputs,VH_SANDBOX_SETUP:scope}
    assert.deepEqual(launchIssues(settings,true,scope),[])
    for(const k of Object.keys(settings))assert.ok(launchIssues({...settings,[k]:''},true,scope).length,k)
    for(const change of [{HUB_LIVE:'true'},{PAYU_LIVE_SALT:secret()},{RC_LIVE_API_KEY:secret()},
      {WHM_LIVE_TOKEN:secret()},{RC_TEST_REGISTER:'true'},{RC_TEST_RENEW:'true'},{RC_TEST_AUTO_REGISTER:'true'},
      {WA_ACCESS_TOKEN:secret()},{RESEND_API_KEY:secret()},{SERVICE_AUTOMATION:'sandbox'},{MESSAGING_MODE:'live'}])
      assert.ok(launchIssues({...settings,...change},true,scope).length)
  }
  const pair={...payu,...domains,VH_SANDBOX_SETUP:'payu-domains'}
  for(const extra of [{WHM_TEST_TOKEN:secret()},{WHM_TEST_ORIGIN:whm.WHM_TEST_ORIGIN}])
    assert.ok(launchIssues({...pair,...extra},true,'payu-domains').length)
  assert.ok(launchIssues(all,true).length)
  assert.ok(launchIssues(all,true,'unknown').length)
  assert.ok(launchIssues({...whm,VH_SANDBOX_SETUP:'whm',WHM_TEST_PLANS:'{"shared":["a","b","a"]}'},true,'whm').length)
  assert.ok(launchIssues({...domains,VH_SANDBOX_SETUP:'domains',RC_TEST_NAMESERVERS:'ns1.example.org'},true,'domains').length)
})
