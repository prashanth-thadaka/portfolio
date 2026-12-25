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
  await other('checkout-options',input,409)
  await other('checkout',{...input,ticket:randomBytes(32).toString('hex')},409)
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

async function businessFixture(){
  const ctx=setup(),owner=ctx.browser(),partner=ctx.browser()
  ctx.env.OWNER_PARTNER_ID=(await owner('register',{name:'Account Owner',email:'owner@example.test',password})).id
  const {id:referrer}=await partner('register',{name:'Partner Name',email:'ally@example.test',password})
  return {...ctx,owner,partner,referrer}
}
test('business publishing enforces margin, review order, private provider fields and maintenance',async()=>{
  const {env,owner,partner,call}=await businessFixture()
  const item={name:'Managed Plan',monthly:199,annual:2100,renewal:2200,enabled:true,cost:1110,monthlyCost:90,margin:20}
  const set=(stage,version,fields={},status=200)=>owner('crm-business',{action:'book',sku:'shared:0',stage,version,...fields},status)
  await partner('crm-business',{},403)
  await partner('crm-finance',{},403)
  await set('Draft',0,{item:{...item,cost:2099}})
  await set('Reviewed',1,{},400)
  await set('Draft',1,{item})
  await set('Published',2,{confirm:'shared:0'},409)
  await set('Reviewed',2)
  await set('Published',3,{confirm:'shared:0'})
  const code=await (await app.fetch(new Request('https://shop.test/assets/main.js'),env)).text()
  assert.ok(code.includes('Managed Plan'))
  assert.ok(!code.includes('monthlyCost'))
  assert.equal((await owner('crm-business')).versions[0].version,4)
  await owner('crm-business',{action:'mode',mode:'Open',confirm:'Open'},409)
  await owner('crm-business',{action:'mode',mode:'Maintenance',confirm:'Maintenance'})
  await call('checkout',{channel:'preview',ticket:randomBytes(32).toString('hex')},503)
  await owner('crm-business',{action:'sync'},409)
})
test('prepaid hosting, client receipt, partner attribution, refund hold and private audit references',async()=>{
  const {owner,partner,referrer,call,join}=await businessFixture()
  await join()
  await call('partner-click',{partner:referrer,campaign:'campus'})
  const cart={items:[{key:'shared',tier:0}],term:'annual',prepaid:2,code:''},result=cartEstimate(cartCatalog,cart,true)
  assert.equal(result.first,result.recurring*2)
  assert.equal(cartEstimate(cartCatalog,{...cart,term:'monthly'}),null)
  const {id}=await call('checkout',{email,name:profile.name,phone:profile.phone,billing:profile,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:'example.in',consent:true,ticket:randomBytes(32).toString('hex'),total:result.first*100,taxRate:0,referrer,campaign:'campus'})
  await call('order-simulate',{id,attempt:1,outcome:'Paid'})
  const {business}=await call('client-dashboard')
  assert.equal(business.docs[0].number,1)
  assert.equal(business.docs[0].lead,id)
  await call('client-service',{id,action:'panel'},409)
  const links=await partner('partner-links')
  assert.equal(links.clicks,1)
  assert.equal(links.campaigns[0].campaign,'campus')
  assert.equal(links.orders[0].campaign,'campus')
  const question={action:'question',id,question:'When will this be reviewed?'}
  await owner('partner-links',question,409)
  await partner('partner-links',question)
  await partner('partner-links',question,409)
  await owner('crm-success',{action:'answer',id,confirm:id,answer:'Next review is Friday.'})
  assert.equal((await partner('partner-links')).orders[0].answer,'Next review is Friday.')
  assert.equal(links.orders[0].state,'Pending')
  assert.equal((await owner('crm-finance')).invoices[0].total,result.first*100)
  const enter=(action,fields={},status=200)=>owner('crm-finance',{action,id,confirm:id,...fields},status)
  await enter('Approve commission')
  await partner('partner-links',{action:'request'})
  await partner('partner-links',{action:'request'},409)
  await call('client-refund',{id,amount:10000,reason:'Change in project',confirm:true})
  await enter('Record payout',{reference:'external1'},409)
  await enter('Refund',{note:'Returned',reference:'external2'},409)
  await enter('Approved')
  await enter('Refund',{note:'Returned',reference:'external2'})
  await enter('Refund',{note:'Returned',reference:'external2'},409)
  assert.equal((await call('client-dashboard')).business.docs[0].entries[0].amount,10000)
  await call('help-vote',{article:'ssl',helpful:true})
  await owner('crm-business',{action:'status',service:'Email',state:'Maintenance',message:'Scheduled change'})
  await owner('crm-business',{action:'story',kind:'Case study',title:'Approved example',body:'Test content',approved:true,proof:'private-proof'})
  const news=await call('public-service')
  assert.equal(news.events[0].service,'Email')
  assert.equal(news.stories[0].proof,undefined)
  assert.equal((await owner('crm-business')).votes[0].helpful,1)
  assert.equal((await call('client-dashboard')).business.incidents.length,1)
})

test('supplier refresh only imports the configured INR snapshot, without publishing it',async t=>{
  const {env,owner}=await businessFixture()
  Object.assign(env,{PAYU_MODE:'sandbox',RC_MODE:'sandbox',RC_TEST_USER_ID:'123',RC_TEST_API_KEY:'fake',
    RC_SUBRESELLER_ID:'987',RC_READS:'sandbox',RC_CURRENCY:'INR',VH_RC_PRODUCTS:JSON.stringify({'offer:0':['vps','basic']})})
  t.mock.method(globalThis,'fetch',async url=>{
    const endpoint=new URL(url)
    assert.equal(endpoint.hostname,'test.httpapi.com')
    return Response.json(endpoint.pathname.includes('reseller-cost')?{vps:{basic:'710.5'},dotcom:{addnewdomain:{1:910},renewdomain:{1:930},addtransferdomain:{1:935}}}:
      endpoint.pathname.includes('reseller-balance')?{sellingcurrencysymbol:'INR',sellingcurrencybalance:'240'}:
        {1:{transid:12345,type:'Debit',sellingamount:'17',sellingcurrencysymbol:'INR'}})
  })
  await owner('crm-business',{action:'sync'})
  const {supplier,versions}=await owner('crm-business')
  assert.equal(supplier.offers['offer:0'],710.5)
  assert.deepEqual(supplier.costs.dotcom,[910,930,935])
  assert.equal(supplier.balance,240)
  assert.equal(supplier.transactions[0].amount,17)
  assert.equal(versions.length,0)
  env.RC_CURRENCY='USD'
  await owner('crm-business',{action:'sync'},409)
})
test('failed orders with external partial payments stay on hold and resist duplicate posting',async()=>{
  const {owner,call,join}=await businessFixture()
  await join()
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''},result=cartEstimate(cartCatalog,cart,true)
  const {id}=await call('checkout',{email,name:profile.name,phone:profile.phone,billing:profile,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:'example.in',consent:true,ticket:randomBytes(32).toString('hex'),total:result.first*100,taxRate:0})
  await call('order-simulate',{id,attempt:1,outcome:'Failed'})
  const entry={action:'Partial',id,confirm:id,note:'External collection',reference:'test-bank-1',amount:30000}
  await owner('crm-finance',entry)
  await owner('crm-finance',entry,409)
  await call('order-retry',{id,attempt:1},409)
  const report=await owner('crm-finance')
  assert.equal(report.open[0].collected,30000)
  assert.equal(report.invoices.length,0)
})

async function pilotOrder(ctx,cart,referrer='',status=200,totalBook=cartCatalog){
  const result=cartEstimate(totalBook,cart,true)
  const response=await ctx.call('checkout',{email,name:profile.name,phone:profile.phone,billing:profile,edition:(await ctx.call('checkout-options')).edition,cart,summary:result.summary,context:'',
    channel:'preview',hostingDomain:cart.items.some(i=>i.key==='shared')?'example.in':'',consent:true,
    ticket:randomBytes(32).toString('hex'),total:Math.round(result.first*100),taxRate:0,referrer,industry:'education'},status)
  if(status===200)await ctx.call('order-simulate',{id:response.id,attempt:1,outcome:'Paid'})
  return response.id
}
test('v46 paid design milestones require the right actor and a current customer decision',async()=>{
  const ctx=await businessFixture(),{owner,call,join,env,partner,browser,mail}=ctx
  await join()
  const cart={items:[{key:'design',tier:1}],term:'annual',code:''}
  await call('client-cart',{action:'save',cart,reminder:true})
  assert.deepEqual((await call('client-cart')).cart.items,cart.items)
  assert.ok((await call('client-dashboard')).saved.reminder)
  const id=await pilotOrder(ctx,cart)
  assert.equal((await call('client-cart')).cart,null)
  await partner('crm-projects',{},403)
  const other=browser(),otherEmail='second@example.test'
  await other('account-code',{email:otherEmail,purpose:'join'})
  await other('client-complete',{email:otherEmail,password,purpose:'join',code:mail.at(-1).code})
  assert.equal((await other('client-projects')).projects.length,0)
  const post=(who,action,revision,status=200,link='https://preview.example.test/')=>who((who===call?'client':'crm')+'-projects',
    {id,revision,action,body:'Milestone review',link,confirm:true},status)
  await post(owner,'Submit brief',0,409)
  await post(call,'Submit brief',0)
  await post(call,'Confirm content',1)
  await post(owner,'Share design',2,400,'http://example.test')
  await post(owner,'Share design',2)
  await post(call,'Request revision',3)
  await post(call,'Approve design',3,409)
  await post(owner,'Share design',4)
  await post(call,'Approve design',5)
  await post(owner,'Start testing',6)
  await post(call,'Accept tests',7)
  await post(owner,'Request final approval',8)
  await post(call,'Approve launch',9)
  await post(owner,'Confirm launch',10)
  await post(call,'Accept handover',11)
  await post(call,'Request maintenance',12)
  assert.equal((await owner('crm-projects')).projects[0].stage,'Maintenance')
  const scope={subject:id,scope:'project'}
  const upload={...scope,action:'upload',label:'content.txt',content:btoa('Public copy')}
  await call('client-files',upload,503)
  env.VH_SCANNER={fetch:async()=>Response.json({clean:true,type:'text/plain',signatureAgeHours:105})}
  await call('client-files',upload,422)
  env.VH_SCANNER={fetch:async()=>Response.json({clean:true,type:'text/plain',signatureAgeHours:5})}
  await call('client-files',{...upload,label:'content.png'},400)
  await call('client-files',upload)
  const file=(await owner('crm-files',scope)).files[0]
  assert.ok(file&&!file.content)
  const read={...scope,id:file.id,action:'download'}
  await other('client-files',read,404)
  assert.equal((await owner('crm-files',read)).content,upload.content)
  await call('client-files',{...read,action:'remove'})
  await owner('crm-files',read,404)
  const d=await owner('crm-launch')
  assert.equal(d.industries[0].label,'education')
  assert.equal(d.work[0].lead,id)
  assert.equal(d.mrr,0)
})
test('v46 supplier comparison, partner cost, settlement check and safe ticket files',async()=>{
  const ctx=await businessFixture(),{owner,call,join,referrer,partner,env}=ctx
  await join()
  await partner('crm-suppliers',{},403)
  await partner('crm-launch',{},403)
  const quote={action:'save',sku:'shared:0',supplier:'Primary',mapping:'Basic',method:'Manual',monthly:60,annual:1000,
    renewal:1100,available:true,balance:100,warning:300,revision:0,confirm:'Primary'}
  await owner('crm-suppliers',quote)
  await owner('crm-suppliers',quote,409)
  const item={name:'Launch',monthly:199,annual:1990,renewal:1990,cost:1000,renewalCost:1100,monthlyCost:60,reward:30,
    margin:20,gateway:2,supportCost:40,infrastructure:20,enabled:true,supplier:'Primary',quote:1}
  const publish=async start=>{
    for(const [i,stage] of ['Draft','Reviewed','Published'].entries())await owner('crm-business',
      {action:'book',stage,version:start+i,sku:'shared:0',item,confirm:'shared:0'})
  }
  await publish(0)
  const cart={items:[{key:'shared',tier:0}],term:'annual',code:''}
  await pilotOrder(ctx,cart,referrer,409)
  item.reward=10
  await publish(3)
  const id=await pilotOrder(ctx,cart,referrer)
  assert.equal((await partner('partner-links')).orders[0].commission,19900)
  const d=await owner('crm-launch')
  assert.equal(d.products[0].expenses,9980)
  assert.equal(d.suppliers[0].cost,100000)
  assert.equal((await owner('crm-launch',{action:'reconcile',kind:'Payment',amount:5000,reference:'missing1'})).outcome,'No verified match')
  await owner('crm-launch',{action:'retry',kind:'hosting',id,confirm:id},409)
  assert.equal((await call('client-dashboard')).orders[0].payment,'Paid')
  const ticket=await call('client-request',{id,kind:'hosting',action:'Backup request',details:'Please review',consent:true})
  await owner('crm-ticket',{request:ticket.id,action:'Route',assignee:'',priority:'High',department:'Hosting',version:0})
  const record=(await call('client-tickets')).tickets[0]
  assert.equal(record.department,'Hosting')
  assert.equal(record.target-record.created,8*3600000)
  assert.equal((await call('client-files',{scope:'ticket',subject:ticket.id})).ready,false)
  const code=await (await app.fetch(new Request('https://shop.test/assets/main.js'),env)).text()
  assert.ok(!code.includes('"supplier":"Primary"'))
})
test('v46 guides use escaped copy, scoped redirects, canonical URLs and a current sitemap',async()=>{
  const {owner,partner,env}=await businessFixture()
  const read=path=>app.fetch(new Request('https://shop.test'+path),env)
  const entry={slug:'setup-mail',action:'draft',revision:0,title:'Email & DNS',summary:'Configure a mailbox.',body:'Check your hosting account before you configure a mailbox.',destination:'/help/'}
  await partner('crm-content',entry,403)
  await owner('crm-content',{...entry,destination:'https://example.test/'},400)
  await owner('crm-content',entry)
  assert.equal((await read('/guide-setup-mail/')).status,404)
  const action={action:'publish',slug:entry.slug,confirm:entry.slug,revision:1}
  await owner('crm-content',action)
  await owner('crm-content',action,409)
  const html=await (await read('/guide-setup-mail/')).text()
  assert.ok(html.includes('rel="canonical" href="https://www.veehoster.com/guide-setup-mail/"'))
  assert.equal((html.match(/<h1/g)||[]).length,1)
  assert.ok(html.includes('Email &#38; DNS'))
  for(const path of ['/help/','/company/blog/','/sitemap.xml'])assert.ok((await (await read(path)).text()).includes('/guide-setup-mail/'))
  await owner('crm-content',{...action,action:'redirect',revision:2})
  assert.equal((await read('/guide-setup-mail/')).headers.get('location'),'/help/')
  assert.ok(!(await (await read('/sitemap.xml')).text()).includes('/guide-setup-mail/'))
})
test('v46 partner-only promotions require an eligible referral at checkout',async()=>{
  const ctx=await businessFixture()
  await ctx.join()
  const item={code:'ALLY10',percent:10,from:Date.now()-2000,until:Date.now()+100000,enabled:true,referrals:true}
  for(const [version,stage] of ['Draft','Reviewed','Published'].entries())await ctx.owner('crm-business',
    {action:'book',sku:'promotion',stage,item,version,confirm:'promotion'})
  const catalog={...cartCatalog,promotion:item},cart={items:[{key:'shared',tier:0}],term:'annual',code:item.code}
  await pilotOrder(ctx,cart,'',409,catalog)
  await pilotOrder(ctx,cart,ctx.referrer,200,catalog)
})
test('v47 shared plans exclude private details, expire and reprice against the catalogue',async()=>{
  const {env,call,browser}=setup()
  const cart={items:[{key:'shared',tier:1,address:email}],term:'annual',code:'',sites:['private.in'],migrate:true}
  const {token}=await call('shared-plan',{action:'create',cart})
  const selection=await browser()('shared-plan',{action:'open',token})
  assert.deepEqual(selection.cart,{items:[{key:'shared',tier:1}],term:'annual',prepaid:1,code:''})
  await call('shared-plan',{action:'create',cart:{...cart,code:'ALLY'}},400)
  env.DB.prepare('UPDATE shared_plans SET expires=0').bind().run()
  await call('shared-plan',{action:'open',token},404)
})
test('v47 scoped inventory, remote snapshot verification and migration approvals',async()=>{
  const ctx=await businessFixture(),{env,call,owner,join,partner,browser,mail}=ctx
  await join()
  const cart={items:[{key:'shared',tier:1}],term:'annual',code:'',sites:['second.in'],migrate:true}
  for(const sites of [['second.in','second.in'],['example.in'],['http://example.in'],['a.in','b.in','c.in']])
    await call('checkout-options',{cart:{...cart,sites},hostingDomain:'example.in'},400)
  const lead=await pilotOrder(ctx,cart)
  await partner('crm-care',{},403)
  await browser()('client-care',{},401)
  const account=(await owner('crm-care')).customers[0].id
  const site={account,action:'site',hostname:'example.in',provider:'WHM/cPanel',project:'internal-4',price:20000,cost:10000,used:220,capacity:250,
    maintenance:'2027-01-15',renewal:'2027-09-05',status:'Online',ssl:'Valid',php:'8.3',confirm:'example.in',revision:0}
  await call('client-care',site,403)
  await owner('crm-care',site)
  await owner('crm-care',site,409)
  const sync={...site,revision:1,action:'sync'}
  await owner('crm-care',sync,503)
  env.VH_INVENTORY={fetch:async()=>Response.json({...site,hostname:'elsewhere.in'})}
  await owner('crm-care',sync,503)
  env.VH_INVENTORY={fetch:async()=>Response.json({...site,price:0,used:225})}
  await owner('crm-care',sync)
  const detail=await owner('crm-care',{account})
  assert.equal(detail.sites[0].price,20000)
  assert.equal(detail.sites[0].used,225)
  assert.equal(detail.orders[0].id,lead)
  const self=await call('client-care',{account:'another'})
  assert.deepEqual(self.moves[0].sites,cart.sites)
  assert.equal(self.moves[0].requested,true)
  for(const field of ['project','provider','price','cost','account'])assert.ok(!(field in self.sites[0]))
  const other=browser(),addr='different@example.test'
  await other('account-code',{email:addr,purpose:'join'})
  await other('client-complete',{email:addr,password,purpose:'join',code:mail.at(-1).code})
  assert.deepEqual((await other('client-care',{account})).sites,[])
  const step=(send,revision,stage,status=200,extra={})=>send(send===owner?'crm-care':'client-care',
    {account,action:'move',lead,revision,stage,details:'Reviewed with team',confirm:true,...extra},status)
  await step(other,0,'Assessment requested',409)
  await step(call,0,'Assessment requested')
  await step(call,1,'Eligible',409)
  await step(owner,1,'Eligible')
  await call('client-care',{action:'vault',lead,revision:2,confirm:true},409)
  await step(call,2,'Access arranged')
  await step(owner,3,'Scheduled',409,{slot:'2035-02-30'})
  await step(owner,3,'Scheduled',200,{slot:'2099-02-28'})
  await step(owner,4,'Backup verified')
  await step(owner,5,'Files copied')
  await step(owner,6,'Database checked')
  await step(owner,7,'Preview ready',400,{preview:'https://example.test/?token=test'})
  await step(owner,7,'Preview ready',200,{preview:'https://example.test/'})
  await step(owner,8,'DNS switched',409)
  await step(owner,8,'Approved',409)
  await step(call,8,'Approved')
  await step(call,8,'Changes requested',409)
  await step(owner,9,'DNS switched')
  await step(owner,10,'Rolled back')
  assert.equal((await call('client-dashboard')).care[0].event,'Rolled back')
  await call('client-care',{action:'renewals',confirm:true,leads:[lead]},409)
})
test('v47 page revisions remain customer scoped and preserve earlier copy',async()=>{
  const ctx=await businessFixture()
  await ctx.join()
  const id=await pilotOrder(ctx,{items:[{key:'design',tier:0}],term:'annual',code:''})
  const page={id,page:'Admissions',action:'page',body:'Visiting times',revision:0}
  await ctx.call('client-projects',page)
  await ctx.call('client-projects',page,409)
  await ctx.call('client-projects',{...page,revision:1,body:'Revised copy'})
  const {projects}=await ctx.owner('crm-projects')
  assert.deepEqual(projects[0].pages.map(p=>p.body),['Revised copy','Visiting times'])
})

test('v48 private documents, receipts and delegation enforce scope, address, expiry and revocation',async()=>{
  const ctx=await businessFixture(),{call,owner,env,browser,partner,mail}=ctx
  await ctx.join()
  const lead=await pilotOrder(ctx,{items:[{key:'shared',tier:1}],term:'annual',code:''})
  const account=(await owner('crm-care')).customers[0].id
  const doc={action:'publish',account,title:'Annual invoice',category:'Billing',body:'Payment received.\nThank you.',version:0,confirm:true}
  await partner('crm-documents',doc,403)
  await owner('crm-documents',{...doc,body:'password: x'},400)
  await owner('crm-documents',doc)
  await owner('crm-documents',doc,409)
  await owner('crm-documents',{...doc,version:1,body:'Updated receipt'})
  const desk=await call('client-team')
  assert.equal(desk.docs.length,2)
  assert.equal(desk.invoices[0].edition,'VH-48.1')
  assert.equal(JSON.parse(desk.invoices[0].summary).length,11)
  const id=desk.docs.find(d=>d.version===1).id
  const member=browser(),addr='member2@example.test'
  await member('account-code',{email:addr,purpose:'join'})
  await member('client-complete',{email:addr,password,purpose:'join',code:mail.at(-1).code})
  await member('client-team',{action:'download',id},404)
  const invite={action:'invite',email:addr,days:7}
  await call('client-team',{...invite,role:'Owner'},400)
  for(const role of desk.roles){
    const {secret}=await call('client-team',{...invite,role})
    await call('client-team',{action:'accept',secret},403)
    await member('client-team',{action:'accept',secret})
    await member('client-team',{action:'accept',secret},403)
    const grant=(await member('client-team')).shared[0].id
    const view=await member('client-team',{grant})
    assert.equal(view.role,role)
    assert.equal(view.grants,undefined)
    if(role==='Billing Manager'){
      assert.equal((await member('client-team',{grant,action:'download',id})).body,doc.body)
      await member('client-team',{grant,action:'request',lead,details:'Please review billing'})
    }else{
      assert.deepEqual(view.docs,[])
      assert.deepEqual(view.invoices,[])
      await member('client-team',{grant,action:'download',id},404)
      await member('client-team',{grant,action:'request',lead,details:'Help with domain'},role==='Technical Manager'?200:role==='Viewer'?403:404)
    }
    if(role==='Viewer')await env.DB.prepare('UPDATE team_grants SET expires=1 WHERE id=?').bind(grant).run()
    else await call('client-team',{action:'revoke',id:grant})
    await member('client-team',{grant},403)
  }
  await call('client-team',{action:'preferences',start:15,end:10,mute:true},400)
  await call('client-team',{action:'preferences',start:10,end:15,mute:true})
  assert.equal((await call('client-team')).preferences.mute_sales,1)
})
test('v48 read-only inventory and monitoring require fresh proof, consent and matching reports',async()=>{
  const ctx=await businessFixture(),{call,owner,env}=ctx
  await ctx.join()
  await pilotOrder(ctx,{items:[{key:'shared',tier:1}],term:'annual',code:''})
  const account=(await owner('crm-care')).customers[0].id,hostname='example.in'
  const site={account,action:'site',hostname,provider:'Vercel',project:'internal-4',price:20000,cost:10000,used:220,capacity:250,
    maintenance:'2027-01-15',renewal:'2027-09-05',status:'Online',ssl:'Valid',php:'8.3',confirm:hostname,revision:0}
  await owner('crm-care',site)
  const check={action:'check',account,hostname,confirm:true}
  const verify={...site,action:'verify',confirm:true,proof:'QA review'}
  await call('client-monitor',verify,403)
  await owner('crm-monitor',verify)
  await owner('crm-monitor',check,403)
  const {verified}=(await call('client-monitor')).sites[0]
  const consent={hostname,action:'enable',verified,confirm:true}
  await call('client-monitor',consent)
  await owner('crm-monitor',check,503)
  env.VH_VERCEL_READ={fetch:async(url,opt)=>opt.method==='GET'&&url==='https://inventory.internal/projects?id=internal-4'?
    Response.json({id:site.project,latestDeployments:[{readyState:'READY'}]}):Response.error()}
  const report={account,hostname,observed:Date.now()-500,status:'Online',dns:'Matched',ms:168,broken:0,ssl:null,domain:null,backup:null}
  env.VH_MONITOR={fetch:async(url,opt)=>opt.method==='GET'?Response.json(report):Response.error()}
  assert.ok((await owner('crm-monitor',check)).ok)
  const view=(await call('client-monitor')).sites[0]
  assert.equal(view.report.provider,'READY')
  assert.equal(view.report.health.ms,168)
  assert.equal(view.project,undefined)
  await owner('crm-monitor',check,429)
  await env.DB.prepare('UPDATE site_authority SET checked=1').bind().run()
  report.account='another'
  assert.ok((await owner('crm-monitor',check)).partial)
  assert.equal((await call('client-monitor')).sites[0].report.health,null)
  await call('client-monitor',{...consent,action:'disable'})
  await owner('crm-monitor',check,403)
  assert.equal((await call('client-monitor')).sites[0].report,null)
  await owner('crm-care',{...site,revision:1,project:'replacement'})
  await call('client-monitor',consent,403)
  let revision=2
  report.account=account
  for(const [provider,binding,path,source,result] of [
    ['Cloudflare Pages','PAGES','pages',{result:{name:'abc',latest_deployment:{latest_stage:{status:'success'}}}},'success'],
    ['WHM/cPanel','WHM','whm',{user:'abc',suspended:0},'Active'],
    ['ResellerClub','RC','domains',{orderid:'abc',currentstatus:'Active'},'Active'],
    ['Netlify','NETLIFY','sites',{id:'abc',published_deploy:{state:'ready'}},'ready'],
    ['Firebase','FIREBASE','hosting',{name:'projects/proj/sites/abc',defaultUrl:'https://site.test'},'Configured'],
    ['AWS Amplify','AMPLIFY','apps',{app:{appId:'abc',productionBranch:{status:'SUCCEED'}}},'SUCCEED'],
    ['VPS','VPS','instances',{id:'abc',state:'running'},'running'],
    ['Vercel','VERCEL','projects',{id:'wrong',latestDeployments:[{readyState:'READY'}]},'Read failed']
  ]){
    env['VH_'+binding+'_READ']={fetch:async(url,opt)=>opt.method==='GET'&&url==='https://inventory.internal/'+path+'?id=abc'?Response.json(source):Response.error()}
    await owner('crm-care',{...site,provider,project:'abc',revision:revision++})
    await owner('crm-monitor',{...verify,provider,project:'abc'})
    const record=(await call('client-monitor')).sites[0]
    assert.equal(record.consent,null)
    await call('client-monitor',{...consent,verified:record.verified})
    report.observed=Date.now()-500
    await owner('crm-monitor',check)
    assert.equal((await call('client-monitor')).sites[0].report.provider,result)
  }
})


test('v48 manual maintenance and SEO price revisions preserve independent renewal and monthly rates',async()=>{
  const {owner}=await businessFixture()
  const desk=await owner('crm-business')
  assert.equal(desk.checks.length,30)
  for(const i of [7,8]){
    const sku='offer:'+i,item={name:desk.groups[i],annual:6000,cost:2500,margin:10,enabled:true,renewal:6500,renewalCost:2600}
    if(i===8)Object.assign(item,{monthly:600,monthlyCost:280})
    for(const [version,stage] of ['Draft','Reviewed','Published'].entries())
      await owner('crm-business',{action:'book',sku,item,stage,version,confirm:sku})
    const entry=(await owner('crm-business')).versions.find(r=>r.sku===sku&&r.stage==='Published')
    assert.ok(entry)
    assert.equal(JSON.parse(entry.payload).renewal,item.renewal)
    assert.equal(JSON.parse(entry.payload).monthly,item.monthly)
  }
})

test('v49 tool drafts are per account, expire, exclude prices and reject stale edits',async()=>{
  const {call,browser,join,mail,env}=setup()
  await join()
  const other=browser(),second='draft@example.test'
  await other('client-draft',{tool:'domain'},401)
  await other('account-code',{email:second,purpose:'join'})
  await other('client-complete',{email:second,password,purpose:'join',code:mail.at(-1).code})
  const save={action:'save',tool:'domain',revision:0,payload:{name:'example.in',price:12}}
  const {revision}=await call('client-draft',save)
  await call('client-draft',save,409)
  await call('client-draft',{...save,revision,payload:{name:'bad name'}},400)
  assert.deepEqual(await other('client-draft',{tool:'domain'}),{revision:0})
  const again=browser()
  await again('client-login',{email,password})
  assert.deepEqual((await again('client-draft',{tool:'domain'})).payload,{name:'example.in'})
  await again('client-draft',{tool:'domain',revision,action:'forget'})
  const selection={items:[{key:'shared',tier:1}],term:'annual',code:'',privateSites:{domain:'one.in',others:['two.in'],choice:4}}
  const saved=await call('client-cart',{action:'save',cart:selection})
  assert.equal(saved.cart.additional,'two.in')
  assert.equal((await again('client-cart')).cart.choice,4)
  assert.equal((await other('client-cart')).cart,null)
  selection.privateSites.others=['one.in']
  await call('client-cart',{action:'save',cart:selection},400)
  const planner={industry:'education',name:'School',pages:[true,false],custom:'',extras:[],goal:1,tier:1,billing:0,host:1,domain:1,stage:0,step:1,focus:''}
  await call('client-draft',{...save,tool:'planner',payload:planner})
  await call('client-draft',{...save,tool:'migration',payload:{fields:[1,1,0,1,0,0]}})
  assert.equal((await again('client-dashboard')).drafts.length,2)
  env.DB.prepare('UPDATE journey_drafts SET expires=0').bind().run()
  assert.equal((await again('client-dashboard')).drafts.length,0)
})
test('v49 service changes bind scope, authorised owners, prices, backup points and decisions',async()=>{
  const ctx=await businessFixture(),{owner,call,env,partner}=ctx
  await ctx.join()
  const id=await pilotOrder(ctx,{items:[{key:'shared',tier:1}],term:'annual',code:''})
  const kind='hosting',request={id,kind,type:'Plan',sku:'shared:2:annual',action:'estimate'}
  await call('client-change',request,409)
  const future=new Date(Date.now()+75*86400000).toISOString().slice(0,10)
  env.DB.prepare("INSERT INTO client_services(lead,kind,hostname,renewal) VALUES(?,'hosting','example.in',?)").bind(id,future).run()
  const {review,details}=await call('client-change',request)
  assert.match(details,/Based on/)
  const data={...request,action:'submit',review,confirm:id,consent:true}
  await call('client-change',{...data,sku:'shared:0:annual'},409)
  const change=(await call('client-change',data)).id
  await call('client-change',data,409)
  await partner('crm-success',{},403)
  const report=await owner('crm-success')
  assert.equal(report.changes[0].request,change)
  assert.ok(report.customers[0].incomplete)
  assert.ok(report.integrations.length>=10)
  assert.ok(!JSON.stringify(report).includes(password))
  const progress=(phase,revision,status=200)=>owner('crm-success',{action:'change',id:change,confirm:change,answer:'Reviewed with customer',phase,revision},status)
  await progress('Completed',1,409)
  await progress('Approved',1)
  await progress('Approved',1,409)
  await progress('In progress',2)
  await progress('Completed',3)
  assert.equal((await call('client-change',{id,kind})).history[0].phase,'Completed')
  assert.equal((await call('client-ticket',{request:change})).posts.length,2)
  assert.equal((await owner('crm-ticket',{request:change})).posts.length,3)
  assert.match((await call('client-change',{id,kind})).history[0].response,/Completed/)
  assert.equal((await owner('crm-success')).events.length,3)
  const downgrade={...request,sku:'shared:0:annual'}
  const defer=await call('client-change',downgrade)
  assert.ok(defer.details.includes(future))
  const {id:later}=await call('client-change',{...data,sku:downgrade.sku,review:defer.review})
  const laterStep={action:'change',id:later,confirm:later,answer:'Scheduled for renewal',phase:'Approved',revision:1}
  await owner('crm-success',laterStep)
  await owner('crm-success',{...laterStep,revision:2,phase:'In progress'},409)
  const dns={...request,type:'DNS',ttl:300,record:'A',name:'www',value:'192.0.2.42'}
  await call('client-change',{...dns,value:'256.0.0.1'},400)
  await call('client-change',dns)
  const restore={...request,type:'Restore',scope:'Database',stamp:'2025-12-15'}
  await call('client-change',restore,400)
  await owner('crm-launch',{action:'backup',id,confirm:id,stamp:restore.stamp,label:'Verified snapshot'})
  await call('client-change',restore)
})
test('v49 payment is preserved during supplier shortfall and resumes through guarded recheck',async()=>{
  const ctx=await businessFixture(),{owner,env}=ctx
  await ctx.join()
  env.SERVICE_AUTOMATION='preview'
  const quote={action:'save',sku:'shared:0',supplier:'Primary',mapping:'Simulated hosting',method:'WHM',monthly:90,annual:500,
    renewal:500,available:true,balance:100,warning:300,revision:0,confirm:'Primary'}
  await owner('crm-suppliers',quote)
  const item={name:'Launch',monthly:199,annual:1990,renewal:1990,cost:500,renewalCost:500,monthlyCost:90,margin:10,enabled:true,supplier:'Primary',quote:1}
  const publish=async start=>{
    for(const [i,stage] of ['Draft','Reviewed','Published'].entries())await owner('crm-business',{action:'book',stage,version:start+i,sku:'shared:0',item,confirm:'shared:0'})
  }
  await publish(0)
  const id=await pilotOrder(ctx,{items:[{key:'shared',tier:0}],term:'annual',code:''})
  await app.scheduled({},env)
  const inspect=()=>env.DB.prepare('SELECT o.payment,j.state,j.submitted FROM shop_orders o JOIN service_jobs j ON o.id=j.id WHERE o.id=?').bind(id).first()
  assert.equal(inspect().payment,'Paid')
  assert.equal(inspect().state,'Review')
  assert.equal(inspect().submitted,null)
  await owner('crm-suppliers',{...quote,balance:5000,revision:1})
  item.quote=2
  await publish(3)
  const retry={action:'retry',kind:'hosting',id,confirm:id}
  await owner('crm-launch',retry)
  await app.scheduled({},env)
  assert.equal(inspect().state,'Completed')
  await owner('crm-launch',retry,409)
})
