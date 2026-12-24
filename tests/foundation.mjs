import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,createHmac} from 'node:crypto'
import {database} from '../server/db.mjs'
import {cartCatalog} from '../src/components/cart.mjs'
import {cartEstimate} from '../src/scripts/cart-model.mjs'
import {setupState,setupChange} from '../src/scripts/setup-model.mjs'
import app from '../dist/server/index.js'

const email='member@example.test',password=randomBytes(16).toString('hex')
const profile={name:'QA Member',phone:'9000000001',address:'12 Example Street',city:'Bengaluru',region:'Karnataka',postal:'560001',country:'India',revision:0}
function setup(){
  const mail=[],env={DB:database(),VH_REQUIRE_ACCOUNT:'true',VH_TEST_MAIL:m=>mail.push(m)}
  const browser=()=>{
    let cookie=''
    return async(op,data={},status=200)=>{
      const res=await app.fetch(new Request('https://shop.test/api/partner/'+op,{
        method:'POST',headers:{cookie,'content-type':'application/json',origin:'https://shop.test'},body:JSON.stringify(data)
      }),env)
      if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
      const body=await res.json()
      assert.equal(res.status,status,op+' '+(body.error||''))
      return body
    }
  }
  const call=browser()
  const join=async()=>{
    const first=await call('account-code',{email,purpose:'join'})
    assert.deepEqual(first,{ok:true})
    const code=mail.at(-1).code
    await call('client-complete',{email,password,purpose:'join',code})
    return code
  }
  return {env,mail,browser,call,join}
}
test('registration, single-use proof, expired code and self-service password reset',async()=>{
  const {env,mail,browser,call,join}=setup(), second=browser()
  const code=await join()
  await second('client-complete',{email,password,purpose:'join',code},401)
  await second('client-dashboard',{},401)
  await second('account-code',{email,purpose:'reset'})
  env.DB.prepare('UPDATE account_proofs SET expires=0').bind().run()
  await second('client-complete',{email,password,purpose:'reset',code:mail.at(-1).code},401)
  await second('account-code',{email,purpose:'reset'})
  const updated={email,password:password+'x',purpose:'reset',code:mail.at(-1).code}
  assert.deepEqual(await second('client-complete',updated),{signIn:true})
  await call('client-dashboard',{},401)
  await second('client-login',{email,password},401)
  await second('client-login',updated)
  await second('client-complete',updated,401)
  await second('crm',{},401)
})
test('profile ownership, device removal, password change and opt-in second factor',async()=>{
  const {call,join,browser,mail}=setup(), other=browser()
  await join()
  const saved=await call('client-save-profile',{...profile,email:'attacker@example.test'})
  assert.equal(saved.email,email)
  assert.equal(saved.revision,1)
  await call('client-save-profile',profile,409)
  await other('client-profile',{},401)
  await other('client-login',{email,password})
  const devices=(await call('client-sessions')).sessions
  assert.equal(devices.length,2)
  await call('client-remove-session',{id:devices.find(s=>!s.current).id})
  await other('client-sessions',{},401)
  await call('client-password',{current:password,password:password+'a'})
  const login={email,password:password+'a'}
  await call('client-security',{current:login.password,extra:true})
  assert.equal((await other('client-login',login)).challenge,true)
  await other('client-dashboard',{},401)
  await other('client-login',{...login,code:mail.at(-1).code})
  await other('client-login',{...login,code:mail.at(-1).code},401)
  assert.equal((await other('client-dashboard')).profile.address,profile.address)
})
test('verified checkout, concurrent submissions, immutable billing, recovery and retry across devices',async()=>{
  const {call,join,browser}=setup(), other=browser()
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''}, result=cartEstimate(cartCatalog,cart,true)
  const input={email,name:profile.name,phone:profile.phone,billing:profile,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:'example.in',consent:true,ticket:randomBytes(32).toString('hex'),total:result.first*100,taxRate:0}
  await call('checkout',input,401)
  await join()
  await call('checkout',{...input,total:1},409)
  await call('checkout',{...input,hostingDomain:''},400)
  const [a,b]=await Promise.all([call('checkout',input),call('checkout',input)])
  assert.equal(a.id,b.id)
  await call('checkout',{...input,ticket:randomBytes(32).toString('hex')},409)
  await call('client-save-profile',{...profile,address:'New address'})
  const order=(await call('client-dashboard')).orders[0]
  assert.equal(order.billing.address,profile.address)
  assert.equal(order.prices.total,input.total)
  assert.equal((await other('checkout-options',input)).resume,undefined)
  await other('order-retry',{id:a.id,attempt:1},404)
  await other('client-login',{email,password})
  assert.equal((await other('checkout-options',input)).resume,a.id)
  await other('order-retry',{id:a.id,attempt:1},409)
  await call('order-simulate',{id:a.id,attempt:1,outcome:'Failed'})
  assert.equal((await other('order-retry',{id:a.id,attempt:1})).attempt,2)
  await call('order-simulate',{id:a.id,attempt:2,outcome:'Paid'})
  await other('order-retry',{id:a.id,attempt:2},409)
  assert.equal((await other('checkout-options',input)).resume,undefined)
})
test('staff permissions require an enrolled factor, prevent reuse and respect role changes',async()=>{
  const {env,call,browser}=setup(), b=browser(), c=browser()
  const {id}=await call('register',{email,password,name:'Review team'})
  const secret='A'.repeat(32)
  const role=r=>env.VH_STAFF=JSON.stringify({[id]:{role:r,secret}})
  role('CRM')
  await call('crm',{},401)
  await b('login',{email,password,admin:true},401)
  const step=Buffer.alloc(8)
  step.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
  const mac=createHmac('sha1',Buffer.alloc(20)).update(step).digest()
  const otp=String((mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
  await b('login',{email,password,admin:true,otp})
  await c('login',{email,password,admin:true,otp},401)
  assert.equal((await b('crm')).role,'CRM')
  for(const op of ['crm-delete','crm-billing','crm-client-access','crm-register','crm-order','crm-schedule','triage'])
    await b(op,{},403)
  role('Support')
  await b('crm',{},401)
})
test('preview build refuses live operation and never returns a verification code',async()=>{
  const {env,call}=setup()
  delete env.VH_TEST_MAIL
  await call('account-code',{email,purpose:'join'},503)
  env.HUB_LIVE='true'
  await call('intake',{},503)
})
test('changing sign-in email verifies both inboxes, retains service ownership and moves recovery',async()=>{
  const {call,join,browser,mail}=setup()
  await join()
  const next='new@example.test'
  const data={email:next,current:password}
  await call('client-change-email',data)
  await call('client-change-email',{...data,oldCode:mail.findLast(x=>x.to===email).code,newCode:mail.findLast(x=>x.to===next).code})
  const other=browser()
  await other('client-login',{email,password},401)
  await other('client-login',{email:next,password})
  const p=await other('client-profile')
  assert.equal(p.login,next)
  assert.equal(p.email,email)
  const total=mail.length
  await other('account-code',{email,purpose:'reset'})
  assert.equal(mail.length,total)
  await other('account-code',{email:next,purpose:'reset'})
  assert.equal(mail.length,total+1)
})


test('staff get only their assigned service requests, billing records or sales functions',async()=>{
  const {env,call,browser,join}=setup()
  await join()
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''}
  const result=cartEstimate(cartCatalog,cart,true)
  const {id}=await call('checkout',{email,name:profile.name,phone:profile.phone,billing:profile,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:'example.in',consent:true,ticket:randomBytes(32).toString('hex'),total:result.first*100,taxRate:0})
  await call('order-simulate',{id,attempt:1,outcome:'Paid'})
  const {id:request}=await call('client-request',{id,action:'Hosting support',kind:'hosting',details:'Review DNS settings',consent:true})
  async function desk(role,orders=[]){
    const api=browser()
    const mail=randomBytes(4).toString('hex')+'@example.test'
    const member=await api('register',{name:'Staff member',email:mail,password})
    await api('logout')
    if(role==='Owner')env.OWNER_PARTNER_ID=member.id
    const secret='A'.repeat(32)
    env.VH_STAFF=JSON.stringify({...JSON.parse(env.VH_STAFF||'{}'),[member.id]:{role,orders,secret}})
    const step=Buffer.alloc(8)
    step.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
    const mac=createHmac('sha1',Buffer.alloc(20)).update(step).digest()
    const otp=String((mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
    await api('login',{email:mail,password,admin:true,otp})
    return api
  }
  const sales=await desk('CRM'),billing=await desk('Billing'),support=await desk('Support'),assigned=await desk('Support',[id]),admin=await desk('Admin')
  assert.deepEqual((await sales('crm')).rows,[])
  assert.deepEqual((await support('crm')).rows,[])
  const b=(await billing('crm')).rows[0]
  assert.equal(b.order.total,result.first*100)
  assert.deepEqual(b.order.client.requests,[])
  const s=(await assigned('crm')).rows[0]
  assert.equal(s.order.total,0)
  assert.equal(s.order.client.requests[0].details,'Review DNS settings')
  await admin('crm-billing')
  await admin('crm-client-access',{id},403)
  await billing('crm-order',{id},403)
  const resolution={request,id,kind:'hosting',state:'Completed',response:'DNS settings reviewed'}
  await support('crm-client-resolve',resolution,403)
  const owner=await desk('Owner')
  const post=(action,version,body='')=>({request,action,version,body})
  await sales('crm-tickets',{},403)
  await support('crm-ticket',{request},404)
  await assigned('crm-ticket',post('Note',0,'Internal only'))
  assert.deepEqual((await call('client-ticket',{request})).posts,[])
  await call('client-ticket',post('Note',1,'secret'),409)
  await call('client-ticket',{...post('Reply',1,'Please see log'),attachment:'bad'+String.fromCharCode(0)},400)
  await call('client-ticket',{...post('Reply',1,'Please see log'),attachment:'sample text'})
  await assigned('crm-ticket',post('Reply',1,'Out of date'),409)
  await assigned('crm-ticket',post('Reply',2,'Under review'))
  assert.equal((await call('client-ticket',{request})).posts.length,2)
  await call('client-ticket',post('Escalate',3))
  assert.equal((await owner('crm-tickets')).tickets[0].priority,'Urgent')
  await assigned('crm-client-resolve',resolution)
  assert.equal((await call('client-dashboard')).orders[0].requests[0].response,resolution.response)
  await call('client-ticket',{...post('Rate',5),rating:5})
  await call('client-ticket',post('Reopen',6))
  const staff=(await owner('crm-tickets')).staff
  await owner('crm-ticket',{...post('Route',7),priority:'High',assignee:staff[0]})
  await assigned('crm-ticket',{request},404)
  assert.deepEqual((await assigned('crm')).rows,[])
  await assigned('crm-client-resolve',resolution,403)
  await support('crm-ticket',post('Resolve',8,'DNS confirmed'))
  await call('client-ticket',{...post('Rate',9),rating:4})
  await admin('crm-operations',{},403)
  await owner('crm-operations',{action:'cost',id,paise:1500})
  await owner('crm-operations',{action:'review',item:'Pricing',evidence:'attempt'},400)
  await owner('crm-operations',{action:'review',item:'Policies',evidence:'Test approval'})
  const ops=await owner('crm-operations')
  assert.equal(ops.costs[0].paise,1500)
  assert.equal(ops.checks.Pricing,false)
  assert.equal(ops.tickets.satisfaction,4)
  assert.equal(ops.reviews[0].item,'Policies')
  assert.ok(!JSON.stringify(ops).includes('Internal only'))
})

test('service setup requires ownership and active service, persists progress and rejects stale saves',async()=>{
  const {env,call,join,browser,mail}=setup()
  await join()
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''}, result=cartEstimate(cartCatalog,cart,true)
  const {id}=await call('checkout',{email,name:profile.name,phone:profile.phone,billing:profile,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:'example.in',consent:true,ticket:randomBytes(32).toString('hex'),total:result.first*100,taxRate:0})
  const data={id,kind:'hosting',hostname:'example.in',version:0,task:'check'}
  const update=(version,task,value,status=200)=>call('client-setup',{...data,version,task,value},status)
  await update(0,'site','Uploaded',409)
  await call('order-simulate',{id,attempt:1,outcome:'Paid'})
  await update(0,'check',null,409)
  env.DB.prepare("INSERT INTO client_services(lead,kind,hostname,renewal) VALUES(?,'hosting','example.in','2099-01-01')").bind(id).run()
  const other=browser(),second='second@example.test'
  await other('client-setup',data,401)
  await other('account-code',{email:second,purpose:'join'})
  await other('client-complete',{email:second,password,purpose:'join',code:mail.at(-1).code})
  await other('client-setup',data,404)
  await call('client-setup',{...data,hostname:'unrelated.test'},409)
  await update(0,'payment',true,409)
  await update(0,'launch',true,409)
  await update(0,'check',null)
  await update(1,'check',null,429)
  await update(0,'site','Uploaded',409)
  await update(1,'dns',true)
  await update(2,'ssl',true)
  await update(3,'site','WordPress')
  await update(4,'email','External')
  await update(5,'launch',true)
  const state=async()=>{
    const order=(await call('client-dashboard')).orders.find(o=>o.id===id)
    assert.equal(order.services[0].progress.dns,'Simulated')
    return setupState(order,order.services[0],Date.now())
  }
  assert.equal((await state()).count,7)
  await update(6,'site','')
  assert.equal((await state()).next,'site')
  const request={id,kind:'hosting',action:'Website migration',details:'Move WordPress',consent:true}
  await call('client-request',request)
  await call('client-request',request,409)
  env.DB.prepare("UPDATE client_services SET renewal='2001-01-01' WHERE lead=?").bind(id).run()
  await update(7,'site','Migrated',409)
})
test('service checklist respects suspension, expiry, DNS and SSL failures and domain-only setup',()=>{
  const now=Date.now(),o={payment:'Paid'},s={kind:'hosting',hostname:'example.test',renewal:'2099-01-01',state:'Active',
    progress:{checked:now,dns:'Mismatch',ssl:'Invalid'}}
  for(const task of ['dns','ssl'])assert.equal(setupChange(o,s,task,true,now),null)
  for(const state of ['Suspended','Restoring','Under review','Setup pending'])
    assert.equal(setupState(o,{...s,state},now).active,false)
  assert.equal(setupState({...o,fulfillment:'On hold'},s,now).active,false)
  const domain={...s,kind:'domain',progress:{dns:'Matched',checked:now}}
  assert.equal(setupChange(o,domain,'site','Uploaded',now),null)
  assert.equal(setupState(o,domain,now+86400000).ready,false)
  domain.progress=setupChange(o,domain,'launch',true,now)
  assert.equal(setupState(o,domain,now).count,4)
})

test('customer authenticator enrolment, protected storage, replay and single-use recovery',async t=>{
  const {env,call,join,browser}=setup()
  let now=Date.now()
  t.mock.method(Date,'now',()=>now)
  await join()
  const second=browser()
  await second('client-login',{email,password})
  await call('client-factor',{action:'begin',current:password},503)
  env.CLIENT_FACTOR_KEY=randomBytes(32).toString('hex')
  const {seed}=await call('client-factor',{action:'begin',current:password})
  const bits=[...seed].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('')
  const otp=()=>{
    const step=Buffer.alloc(8)
    step.writeBigUInt64BE(BigInt(Math.floor(now/30000)))
    const mac=createHmac('sha1',Buffer.from(bits.match(/.{8}/g).map(v=>parseInt(v,2)))).update(step).digest()
    return String((mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
  }
  const {recovery}=await call('client-factor',{action:'enable',current:password,code:otp()})
  assert.equal(recovery.length,32)
  const row=env.DB.prepare('SELECT * FROM client_factors').bind().first()
  assert.ok(!JSON.stringify(row).includes(seed)&&row.recovery!==recovery)
  await second('client-dashboard',{},401)
  assert.equal((await second('client-login',{email,password})).authenticator,true)
  await second('client-login',{email,password,code:otp()},401)
  now+=30000
  await second('client-login',{email,password,code:otp()})
  await second('client-logout')
  await second('client-login',{email,password,code:recovery})
  await second('client-login',{email,password,code:recovery},401)
  now+=30000
  await call('client-factor',{action:'disable',current:password},403)
  assert.equal((await second('client-dashboard')).inbox.recovered,true)
  await second('client-factor',{action:'disable',current:password})
  assert.equal((await second('client-dashboard')).inbox.enrolled,false)
})
test('inbox and metrics respect account boundaries, opt-in and event allowlist',async()=>{
  const {env,call,join,browser}=setup()
  await join()
  await browser()('client-inbox',{muted:[]},401)
  await call('client-inbox',{muted:['Security']},400)
  await call('client-inbox',{muted:['Services']})
  await call('client-inbox',{read:['O-test:Paid:1']})
  const {inbox}=await call('client-dashboard')
  assert.deepEqual(inbox.read,['O-test:Paid:1'])
  assert.deepEqual(inbox.muted,['Services'])
  const metric={consent:true,event:'Cart'}
  assert.equal((await call('journey',metric)).recorded,false)
  env.VH_ANALYTICS='true'
  assert.equal((await call('journey',{event:'Cart'})).recorded,false)
  assert.equal((await call('journey',{...metric,event:'person@example.test'})).recorded,false)
  assert.equal((await call('journey',metric)).recorded,true)
})
