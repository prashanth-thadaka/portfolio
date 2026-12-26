import assert from 'node:assert/strict'
import test from 'node:test'
import { database } from '../server/db.mjs'
import worker from '../build/test/index.mjs'
import { legacy, routes, webRedirects } from '../src/config.mjs'
function harness() {
  const env = { DB: database() }
  function profile(name) {
    const details = { name, password: crypto.randomUUID(), email: name + '@example.test' }
    let cookie = ''
    async function call(op, data = {}, status = 200) {
      const response = await worker.fetch(
        new Request('https://studio.test/api/partner/' + op, {
          method: 'POST',
          headers: { cookie, origin: 'https://studio.test', 'content-type': 'application/json' },
          body: JSON.stringify(data),
        }),
        env,
      )
      const body = await response.json()
      assert.equal(response.status, status, op + ' ' + (body.error || ''))
      if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0]
      return body
    }
    return { details, call, join: () => call('register', details) }
  }
  return { env, profile }
}
test('the admin sign-in card accepts only the assigned owner', async () => {
  const { profile, env } = harness()
  const member = profile('member'),
    owner = profile('owner')
  await member.join()
  await member.call('logout')
  const { id } = await owner.join()
  await owner.call('logout')
  env.OWNER_PARTNER_ID = id
  await member.call('login', { ...member.details, admin: true }, 403)
  assert.equal((await member.call('dashboard')).user, null)
  await owner.call('login', { ...owner.details, admin: true })
  assert.equal((await owner.call('dashboard', { manage: true })).management, true)
})
const lead = {
  client: 'Studio Client',
  email: 'client@example.test',
  service: 'Website design',
  brief: 'A site for a new business.',
  consent: true,
}
test('registration, login by ID, recovery and logout', async () => {
  const { profile } = harness(),
    p = profile('writer')
  await p.call('register', { ...p.details, email: 'user@example.com' }, 400)
  const { id, recovery } = await p.join()
  assert.match(id, /^VH-[A-F0-9]{12}$/)
  await p.call('logout')
  await p.call('submit', lead, 401)
  await p.call('login', { ...p.details, email: id })
  const again = profile('writer')
  const recovered = await again.call('recover', { ...again.details, recovery })
  assert.notEqual(recovery, recovered.recovery)
  await again.call('recover', { ...again.details, recovery }, 400)
  assert.equal((await p.call('dashboard')).user, null)
})
test('consent, partner attribution, cross-account isolation and duplicate protection', async () => {
  const { profile } = harness(),
    a = profile('first'),
    b = profile('other')
  const { id } = await a.join(),
    second = await b.join()
  assert.notEqual(second.id, id)
  await a.call('submit', { ...lead, consent: false }, 400)
  await a.call('submit', { ...lead, partner: second.id }, 201)
  await b.call('submit', lead, 409)
  const panel = await a.call('dashboard')
  assert.equal(panel.leads[0].partner, id)
  assert.equal((await b.call('dashboard', { manage: true })).leads.length, 0)
  await b.call('update', { id: panel.leads[0].id, stage: 'Paid' }, 403)
  await a.call('update', { id: panel.leads[0].id, stage: 'Approved' }, 403)
})
test('owner quotation, revision, 30% rounding, approval, external payment and activity history', async () => {
  const { env, profile } = harness(),
    owner = profile('manager'),
    p = profile('refer')
  env.OWNER_PARTNER_ID = (await owner.join()).id
  await p.join()
  const { id } = await p.call('submit', lead, 201)
  const update = (revision, stage, extra = {}, status = 200) =>
    owner.call('update', { id, revision, stage, note: 'Reviewed', ...extra }, status)
  const all = await owner.call('dashboard', { manage: true })
  assert.equal(all.leads[0].id, id)
  await update(0, 'Paid', {}, 409)
  await update(0, 'Contacted')
  await update(1, 'Quoted', { quote: -1 }, 400)
  assert.equal((await update(1, 'Quoted', { quote: 5000000 })).commission, 1500000)
  await update(1, 'Approved', {}, 409)
  assert.equal((await update(2, 'Quoted', { quote: 10005 })).commission, 3002)
  await update(3, 'Approved', { quote: 900000 })
  await update(4, 'Paid', {}, 400)
  await update(4, 'Paid', { receipt: 'TEST-1234' })
  await update(5, 'Paid', { receipt: 'TEST-1234' }, 409)
  const row = (await p.call('dashboard')).leads[0]
  assert.equal(row.stage, 'Paid')
  assert.equal(row.quote, 10005)
  assert.equal(row.trail.length, 5)
  assert.equal(row.commission, 3002)
})
test('all routes, navigation destinations and linked assets', async () => {
  const pages = new Map(),
    destinations = []
  for (const [key, [path]] of Object.entries(routes)) {
    const url = new URL('/' + path, 'https://site.test')
    const response = await worker.fetch(new Request(url), {})
    assert.equal(response.status, key === 'lost' ? 404 : 200)
    const html = await response.text()
    assert.equal((html.match(/data-scene="/g) || []).length, 1, key)
    assert(html.includes('data-scene="' + key + '"'), key)
    assert(!html.includes('class="motion"'), key)
    if (path.endsWith('/')) {
      const shortURL = 'https://site.test/' + path.slice(0, -1) + '?term=monthly'
      const result = await worker.fetch(new Request(shortURL), {})
      assert.equal(result.status, 308)
      assert.equal(result.headers.get('Location'), '/' + path + '?term=monthly')
    }
    pages.set(url.pathname, html)
    assert(html.includes('noindex'))
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, key)
    for (const [, href] of html.matchAll(/<(?:a|script|img|image|link) [^>]*?(?:href|src)="([^"]+)"/g)) {
      const u = new URL(href, url)
      if (u.origin === url.origin) destinations.push(u)
    }
  }
  const assets = new Set()
  for (const u of destinations) {
    if (!pages.has(u.pathname)) {
      assets.add(u.pathname)
      continue
    }
    if (
      u.hash &&
      u.pathname === '/' + routes.dashboard[0] &&
      !pages.get(u.pathname).includes('id="' + u.hash.slice(1) + '"')
    ) {
      assert(['#join', '#login', '#recover', '#new', '#manage', '#crm'].includes(u.hash), u.href)
      continue
    }
    if (u.hash) assert(pages.get(u.pathname).includes('id="' + u.hash.slice(1) + '"'), u.href)
  }
  for (const path of assets)
    assert.equal((await worker.fetch(new Request('https://site.test' + path), {})).status, 200, path)
})

test('old page links resolve to the matching Studio page and retain query options', async () => {
  for (const [name, key] of Object.entries(legacy)) {
    const res = await worker.fetch(new Request('https://studio.test/' + name + '.html?view=all'), {})
    const [target, section] = key.split('#')
    assert.equal(res.status, section ? 308 : 302)
    assert.equal(
      res.headers.get('Location'),
      '/' + routes[target][0] + '?view=all' + (section ? '#' + section : ''),
    )
  }
})

test('former website services open their Web Design sections', async () => {
  const url = '/' + routes.web[0]
  const html = await (await worker.fetch(new Request('https://studio.test' + url), {})).text()
  for (const [old, section] of Object.entries(webRedirects)) {
    assert(html.includes('id="' + section + '"'))
    for (const suffix of ['', '/', '/index.html']) {
      const res = await worker.fetch(new Request('https://studio.test/' + old + suffix + '?ref=design'), {})
      assert.equal(res.status, 308)
      assert.equal(res.headers.get('Location'), url + '?ref=design#' + section)
    }
  }
})

test('toolkit requests are consented, deduplicated, scored on server and owner-only', async () => {
  const {profile,env} = harness()
  const visitor = profile('visitor'), owner = profile('manager'), partner = profile('ordinary')
  await partner.join()
  env.OWNER_PARTNER_ID = (await owner.join()).id
  const choices = { audit:{kind:'Guided',bits:'1011111'}, move:[3,2,3,4,1,2], domains:['lotus.in'], time:0 }
  const request = { name:'Example',email:'lead@example.test',consent:true,choices,priority:'Low',brief:'ignored' }
  assert.equal((await visitor.call('intake')).mode,'test')
  await visitor.call('inquiry',{...request,consent:false},400)
  await visitor.call('inquiry',{...request,email:'lead@example.com'},400)
  for (const changes of [{move:[1,2]}, {time:10}, {domains:['not_a_domain']}, {audit:{kind:'HTML',bits:'bogus'}}])
    await visitor.call('inquiry',{...request,choices:{...choices,...changes}},400)
  const {id} = await visitor.call('inquiry',request)
  assert.equal((await visitor.call('inquiry',request)).id,id)
  await visitor.call('inbox',{},401)
  await partner.call('inbox',{},403)
  await partner.call('triage',{id,status:'Delete'},403)
  const {results} = await owner.call('inbox')
  assert.equal(results.length,1)
  const [row] = results
  assert.equal(row.status,'New')
  assert.equal(row.service,'host')
  assert.equal(row.priority,'High')
  assert.match(row.brief,/6\/7 passed/)
  assert.match(row.brief,/lotus.in/)
  assert.doesNotMatch(row.brief,/ignored/)
  assert.equal((await owner.call('dashboard',{manage:true})).leads.length,0)
  await owner.call('triage',{id,status:'Approved'},400)
  await owner.call('triage',{id,status:'Contacted'})
  assert.equal((await owner.call('inbox')).results[0].status,'Contacted')
  await owner.call('triage',{id,status:'Delete'})
  assert.deepEqual((await owner.call('inbox')).results,[])
  env.HUB_LIVE = 'true'
  await visitor.call('inquiry',{...request,email:'example@example.com'})
  assert.equal((await owner.call('inbox')).results[0].mode,'live')
  delete env.OWNER_PARTNER_ID
  await visitor.call('inquiry',request,503)
})
test('toolkit validates and limits direct submissions', async () => {
  const {profile} = harness()
  const visitor = profile('visitor')
  const request = { name:'Demo', email:'name@example.test', consent:true, choices:{time:1,domains:[]} }
  await visitor.call('inquiry',request,400)
  request.choices.domains.push('lotus.co.in')
  for (let i=0;i<8;i++) await visitor.call('inquiry',request)
  await visitor.call('inquiry',request,429)
})
test('recommended service, report and timing reflect only validated choices', async () => {
  const {hubPlan} = await import('../src/scripts/hub-model.mjs')
  const choices = {time:0,domains:['studio.in']}
  assert.equal(hubPlan(choices).service,'domains')
  choices.audit = {kind:'HTML',bits:'0011111'}
  assert.equal(hubPlan(choices).service,'web')
  assert.match(hubPlan(choices).report,/Give the page a specific title/)
  choices.site='example.test/path'
  assert.equal(hubPlan(choices),null)
  choices.site='example.test'
  choices.move=[2,2,2,3,2,4]
  assert.equal(hubPlan(choices).readiness,'Ready for staging')
  assert.match(hubPlan(choices).report,/WordPress files/)
  choices.move[3]=4
  assert.equal(hubPlan(choices).readiness,'Plan with a specialist')
  choices.time=2
  assert.equal(hubPlan(choices).urgency,'High')
})

const manual={name:'Lead One',email:'one@example.test',brief:'School admissions',priority:'High',service:'Website design',consent:true}
const edit={stage:'Qualified',priority:'Normal',due:'2027-02-10',task:'Call back',note:'Private note',reason:'',complete:false,value:1500050,revision:0}
test('CRM authorises every operation and keeps sales activity separate from partner events',async()=>{
  const {env,profile}=harness(), owner=profile('manager'), regular=profile('introducer'), visitor=profile('visitor')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  await regular.join()
  for (const op of ['crm','crm-create','crm-save','crm-delete','crm-history']) {
    await visitor.call(op,{},401)
    await regular.call(op,{},403)
  }
  const {id}=await regular.call('submit',lead,201)
  await owner.call('update',{id,stage:'Quoted',quote:100000,revision:0,note:'Shared quotation'})
  const intake=await visitor.call('inquiry',{name:'Test',email:'example@example.test',consent:true,choices:{time:2,domains:['example.in']}})
  const rows=(await owner.call('crm')).rows
  assert.equal(rows.length,2)
  assert.equal(rows.find(r=>r.id===id).stage,'Proposal')
  assert.equal(rows.find(r=>r.id===intake.id).priority,'High')
  await owner.call('crm-save',{id,...edit})
  await owner.call('crm-save',{id,...edit},409)
  await owner.call('crm-delete',{id,revision:1,confirm:id},400)
  const partnerView=await regular.call('dashboard')
  assert.equal(partnerView.leads[0].quote,100000)
  assert.equal(partnerView.leads[0].stage,'Quoted')
  assert(!JSON.stringify(partnerView).includes(edit.note))
  await owner.call('crm-save',{id:intake.id,...edit})
  await owner.call('crm-delete',{id:intake.id,revision:1,confirm:intake.id})
  assert.equal((await owner.call('inbox')).results.length,0)
  assert.equal((await env.DB.prepare('SELECT COUNT(*) n FROM crm_sales').bind().first()).n,1)
})
test('CRM validates lead capture, reminders, won value, lost reasons, reopening and deletion',async()=>{
  const {env,profile}=harness(),owner=profile('admin')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  await owner.call('crm-create',{...manual,consent:false},400)
  await owner.call('crm-create',{...manual,email:'test@example.com'},400)
  const {id}=await owner.call('crm-create',manual,201)
  await owner.call('crm-create',manual,409)
  const save=(data,status=200)=>owner.call('crm-save',{id,...edit,...data},status)
  for (const bad of [{stage:'Paid'},{value:-1},{value:1.1},{due:'2027-02-29'},{task:''},{complete:true},
      {stage:'Won',task:'',due:'',value:0},{stage:'Lost',due:'',task:''},{stage:'Won'}]) await save(bad,400)
  await save({})
  await save({revision:1,complete:true,task:'Share estimate',due:'2027-02-15'})
  await save({revision:2,complete:true,task:'',due:'',stage:'Won'})
  const read=async()=> (await owner.call('crm')).rows[0]
  const won=await read()
  assert.equal(won.value,1500050)
  assert(won.closed && !won.due)
  await save({revision:3,task:'',due:'',stage:'Won',note:'Updated note'})
  assert.equal((await read()).closed,won.closed)
  await save({revision:4,task:'',due:'',stage:'Lost',reason:'Budget'})
  assert.equal((await read()).reason,'Budget')
  await save({revision:5})
  assert.equal((await read()).closed,null)
  const events=(await owner.call('crm-history',{id})).results
  assert.equal(events.length,6)
  assert.match(events[4].action,/Completed Call back/)
  await owner.call('crm-delete',{id,revision:6,confirm:id})
  assert.equal((await owner.call('crm')).rows.length,0)
  await owner.call('crm-history',{id},404)
  env.HUB_LIVE='true'
  await owner.call('crm-create',{...manual,email:'example@example.com'},201)
})
test('CRM IST calendar, cohort filters, queue, conversion, win rate and pipeline totals',async()=>{
  const {salesDay,salesTasks,salesFilter,salesMetrics}=await import('../src/scripts/crm-model.mjs')
  const t=Date.parse('2026-12-23T18:30:00Z'), today=salesDay(t)
  assert.equal(today,'2026-12-24')
  assert.equal(salesDay(t-1),'2026-12-23')
  const rows=['Won','Lost','New','Qualified','Proposal','Contacted'].map((stage,i)=>({
    name:'Alex',service:'Hosting',stage,source:i?'Toolkit':'Manual',created:t-i*86400000,closed:t+2*86400000,
    due:['','','2026-12-23',today,'2026-12-25',''][i],value:(i+1)*1000}))
  const filters={days:3,source:'',service:'Hosting',query:'alex'}
  assert.equal(salesFilter(rows,filters,today).length,3)
  assert.equal(salesFilter(rows,{...filters,source:'Manual'},today).length,1)
  assert.deepEqual(Object.values(salesTasks(rows,today)).map(a=>a.length),[1,1,1,1])
  assert.deepEqual(salesMetrics(rows),{count:6,open:4,pipeline:18000,won:1,lost:1,bookings:1000,conversion:'16.7%',winRate:'50%',days:2})
  assert.equal(salesMetrics([]).conversion,'—')
})
test('contact corrections keep sales, prevent stale edits and cannot rewrite source records',async()=>{
  const {env,profile}=harness(),owner=profile('manager')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  const {id}=await owner.call('crm-create',manual,201)
  await owner.call('crm-save',{...edit,id})
  const correction={...manual,name:'Corrected',profileVersion:0,id}
  await owner.call('crm-contact',{...correction,consent:false},400)
  await owner.call('crm-contact',correction)
  await owner.call('crm-contact',correction,409)
  const [row]=(await owner.call('crm')).rows
  assert.equal(row.name,'Corrected')
  assert.equal(row.value,edit.value)
  assert.equal(row.profileVersion,1)
  await owner.call('crm-delete',{id,revision:1,confirm:id},400)
  await owner.call('crm-delete',{id,revision:1,profileVersion:1,confirm:id})
  const source=await owner.call('submit',lead,201)
  await owner.call('crm-contact',{...correction,id:source.id},409)
})

import {messageCopy, messageTime} from '../src/scripts/messages-model.mjs'
import {createHmac} from 'node:crypto'

async function messagingTest(t, live=false, channel='Email') {
  const {profile,env}=harness(),owner=profile('communications')
  const start=messageTime('2027-01-07T10:00')
  let now=start
  t.mock.method(Date,'now',()=>now)
  const requests=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    requests.push({url,...options,payload:JSON.parse(options.body)})
    return Response.json(channel==='Email'?{id:'email-1'}:{messages:[{id:'wa-1'}]})
  })
  env.OWNER_PARTNER_ID=(await owner.join()).id
  if(live) Object.assign(env,{HUB_LIVE:'true',MESSAGING_MODE:'live',RESEND_API_KEY:'test-only',
    FOLLOWUP_FROM:'studio@example.com',FOLLOWUP_ORIGIN:'https://studio.test',WA_PHONE_ID:'12345',
    WA_GRAPH_VERSION:'v23.0',WA_ACCESS_TOKEN:'mock',WA_APP_SECRET:'fixture',WA_VERIFY_TOKEN:'fixture',
    WA_TEMPLATES_APPROVED:'true'})
  const contact={...manual,email:live?'alex@example.com':'alex@example.test'}
  const {id}=await owner.call('crm-create',contact,201)
  const lead=(await owner.call('crm')).rows[0]
  const phone=live?'+442079460123':'+12025550101'
  const data={id,channel,template:'enquiry',when:'2027-01-07T10:15',mode:live?'Live':'Preview',
    permission:'Requested on the enquiry form',approved:true,consent:true,phone,
    destination:channel==='Email'?contact.email:phone,revision:0,profileVersion:0,...messageCopy(lead,channel,'enquiry')}
  const schedule=(changes={},status=201)=>owner.call('crm-schedule',{...data,...changes},status)
  const tick=async(minutes=15)=>{now=start+minutes*60000;await worker.scheduled({},env)}
  const history=async()=> (await owner.call('crm-messages',{id})).results
  return {env,profile,owner,id,data,lead,schedule,tick,history,requests}
}

test('messages require the owner, exact copy, specific permission, valid hours and a single pending schedule',async t=>{
  const {profile,owner,data,id,schedule,history,tick,requests}=await messagingTest(t)
  const member=profile('ordinary'), visitor=profile('anonymous')
  await member.join()
  for(const op of ['crm-schedule','crm-stop','crm-cancel','crm-messages','crm-template']){
    await member.call(op,data,403)
    await visitor.call(op,data,401)
  }
  for(const bad of [{consent:false},{approved:false},{permission:''},{destination:'other@example.test'},
    {when:'2027-01-07T18:00'},{when:'2027-01-07T08:59'},{when:'2027-02-31T10:30'},
    {when:'oops'},{when:'2027-01-07T09:30'},{when:'2027-02-11T11:00'}]) await schedule(bad,400)
  await schedule({body:'Replacement text'},409)
  await schedule({mode:'Live'},409)
  const job=await schedule()
  await schedule({},409)
  await owner.call('crm-cancel',{id,message:job.id})
  assert.equal((await history())[0].state,'Cancelled')
  await schedule()
  await tick(14)
  assert.equal((await history()).filter(r=>r.state==='Scheduled').length,1)
  await tick()
  assert((await history()).some(r=>r.state==='Simulated'))
  assert.equal(requests.length,0)
  await schedule({when:'2027-01-07T12:00'},409)
})

test('saved email templates are plain text and frozen on approval. CRM changes cancel future work',async t=>{
  const {owner,id,schedule,history,data,lead,tick,requests}=await messagingTest(t)
  const custom={template:'enquiry',subject:'A note about {service}',body:'Hello {name}, how can we help with {service}?'}
  for(const bad of [{body:'<b>{name}</b> {service}'},{body:'{name} {service} https://example.test'},{subject:'Subject\nBcc: other'}])
    await owner.call('crm-template',{...custom,...bad},400)
  await owner.call('crm-template',custom)
  await schedule({},409)
  const copy=messageCopy(lead,'Email','enquiry',custom)
  await schedule(copy)
  await owner.call('crm-template',{...custom,subject:'New copy'})
  assert.equal((await history())[0].subject,copy.subject)
  await owner.call('crm-save',{...edit,id,stage:'Lost',reason:'Timing',due:'',task:''})
  assert.equal((await history())[0].state,'Cancelled')
  await schedule({...data,revision:1},409)
  await tick()
  assert.equal(requests.length,0)
})
test('email uses a single idempotent provider request, opt-out GET is inert and POST suppresses future jobs',async t=>{
  const {env,schedule,tick,requests,history,id,owner}=await messagingTest(t,true)
  const job=await schedule()
  await Promise.all([tick(),tick()])
  assert.equal(requests.length,1)
  assert.equal(requests[0].url,'https://api.resend.com/emails')
  assert.equal(requests[0].headers['Idempotency-Key'],'veehoster-'+job.id)
  assert.equal((await history())[0].state,'Accepted')
  const url=requests[0].payload.text.split('\n').at(-1)
  assert.equal((await worker.fetch(new Request(url),env)).status,200)
  assert.equal((await owner.call('crm-messages',{id})).emailBlocked,false)
  await schedule({when:'2027-01-09T11:00'})
  for(let i=0;i<2;i++) assert.equal((await worker.fetch(new Request(url,{method:'POST'}),env)).status,200)
  assert.equal((await history())[0].state,'Cancelled')
  await schedule({when:'2027-01-10T10:30'},409)
})
test('WhatsApp sends the named template only and requires authenticated status and STOP events',async t=>{
  const {env,schedule,tick,requests,history,data}=await messagingTest(t,true,'WhatsApp')
  await schedule()
  await tick()
  assert.equal(requests.length,1)
  assert.equal(requests[0].payload.template.name,'veehoster_enquiry_v1')
  assert.equal(requests[0].payload.template.components[0].parameters.length,2)
  const event=async (payload,secret='fixture')=>{
    const body=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'12345'},...payload}}]}]})
    return worker.fetch(new Request('https://studio.test/api/whatsapp/events',{method:'POST',body,headers:{
      'X-Hub-Signature-256':'sha256='+createHmac('sha256',secret).update(body).digest('hex')}}),env)
  }
  assert.equal((await event({statuses:[{id:'wa-1',status:'delivered'}]})).status,200)
  assert.equal((await history())[0].state,'Delivered')
  const stop={messages:[{from:data.phone.slice(1),text:{body:'STOP'}}]}
  assert.equal((await event(stop,'invalid')).status,403)
  await schedule({when:'2027-01-09T10:30'})
  await event(stop)
  assert.equal((await history())[0].state,'Cancelled')
  await schedule({when:'2027-01-10T10:30'},409)
})
test('preview never becomes live. Expired sends and ambiguous failures cannot trigger automatic retries',async t=>{
  const {env,owner,schedule,tick,history,requests}=await messagingTest(t,true)
  await schedule()
  await tick(46)
  assert.equal((await history())[0].state,'Cancelled')
  await schedule({when:'2027-01-07T11:00'})
  globalThis.fetch.mock.mockImplementation(async ()=>{throw Error('timeout')})
  await tick(60);await tick(61)
  assert.equal(globalThis.fetch.mock.callCount(),1)
  assert.equal((await history())[0].state,'Unknown')
  env.MESSAGING_MODE='preview'
  await schedule({mode:'Preview',when:'2027-01-09T10:00'})
  env.MESSAGING_MODE='live'
  await tick(2880)
  await owner.call('login',owner.details)
  assert.equal((await history())[0].state,'Cancelled')
  assert.equal(requests.length,0)
})

import { cartCatalog } from '../src/components/cart.mjs'
import { cartEstimate } from '../src/scripts/cart-model.mjs'
const exampleCart={items:[{key:'design',tier:1},{key:'shared',tier:0},{key:'email'}],term:'annual',code:''}
const guest={name:'Sample Academy',email:'office@example.test',mode:'test',source:'Cart',topic:'web',
  message:'School website and hosting',cart:exampleCart,summary:cartEstimate(cartCatalog,exampleCart).summary,consent:true}

test('cart uses full invoices, excludes unpriced items and counts a first-invoice promotion once',()=>{
  const calculate=(diff={},preview=false)=>cartEstimate(cartCatalog,{...exampleCart,...diff},preview)
  assert.equal(calculate().subtotal,25978)
  assert.equal(calculate().lines[2].price,null)
  const monthly=calculate({term:'monthly',code:'PREVIEW10'},true)
  assert.equal(monthly.subtotal,2698)
  assert.equal(monthly.first,2428.2)
  assert.equal(monthly.year,32106.2)
  assert.match(monthly.summary,/₹2,428.20/)
  assert.equal(calculate({code:'PREVIEW10'}),null)
  assert.equal(calculate({code:'FAKE'},true),null)
  for(const items of [[],[{key:'shared',tier:3}],[{key:'unknown'}],[{key:'__proto__'}],
    [{key:'shared',tier:1},{key:'wordpress',tier:2}],[{key:'web'},{key:'design',tier:0}]]){
    assert.equal(calculate({items}),null)
  }
  for(const [key,plan] of Object.entries(cartCatalog.plans))for(const term of ['monthly','annual']){
    plan.names.forEach((_,tier)=>assert.equal(calculate({items:[{key,tier}],term}).first,plan[term][tier]))
  }
})
test('guest lead requires consent and current prices, deduplicates and exposes only a public milestone',async()=>{
  const {env,profile}=harness(), owner=profile('owner'), visitor=profile('visitor')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  for(const change of [{consent:false},{email:'real@example.com'},{mode:'live'},{summary:'₹0'},
    {cart:{...exampleCart,term:'monthly'}},{source:'Owner'},{source:'Contact'},{topic:'support'}]){
    await visitor.call('enquire',{...guest,...change},400)
  }
  assert.equal((await owner.call('crm')).rows.length,0)
  const {id}=await visitor.call('enquire',guest)
  assert.match(id,/^C-[A-F0-9]{12}$/)
  assert.equal((await visitor.call('enquire',guest)).id,id)
  const {rows}=await owner.call('crm')
  assert.equal(rows.length,1)
  assert.equal(rows[0].source,'Cart')
  assert.ok(rows[0].brief.includes(guest.summary))
  assert.equal(rows[0].value,0)
  assert.equal((await env.DB.prepare('SELECT COUNT(*) n FROM crm_messages').bind().first()).n,0)
  const status={id,email:guest.email}
  await visitor.call('request-status',{id,email:'another@example.test'},404)
  assert.deepEqual(await visitor.call('request-status',status),{status:'Received'})
  await owner.call('crm-save',{...edit,id})
  assert.deepEqual(await visitor.call('request-status',status),{status:'Under review'})
  await owner.call('crm-delete',{id,revision:1,confirm:id})
  await visitor.call('request-status',status,404)
})
test('planner, contact, pricing and service requests enter the CRM and respect preview and live boundaries',async()=>{
  const {env,profile}=harness(), visitor=profile('guest'),owner=profile('owner')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  const {cart,summary,...plain}=guest
  for(const source of ['Planner','Website','Contact','Pricing']){
    const {id}=await visitor.call('enquire',{...plain,source,topic:'growth'})
    const record=(await owner.call('crm')).rows.find(row=>row.id===id)
    assert.equal(record.source,source)
    assert.equal(record.service,cartCatalog.topics.growth)
    await owner.call('crm-save',{id,...edit})
  }
  const current=(await owner.call('crm')).rows[0]
  env.HUB_LIVE='true'
  await visitor.call('request-status',{id:current.id,email:current.email},404)
  await visitor.call('enquire',guest,400)
  const discounted={...exampleCart,code:'PREVIEW10'}
  await visitor.call('enquire',{...guest,mode:'live',cart:discounted,summary:cartEstimate(cartCatalog,discounted,true).summary},400)
  delete env.OWNER_PARTNER_ID
  await visitor.call('enquire',{...guest,mode:'live'},503)
})
test('status lookups are rate limited even when references are missing',async()=>{
  const {profile}=harness(), visitor=profile('guest')
  for(let i=0;i<8;i++)await visitor.call('request-status',{},404)
  await visitor.call('request-status',{},429)
})

const domainRequest=(registration,mode='test')=>{
  const cart={...exampleCart,items:[{key:'domains'},...exampleCart.items],registration}
  return {...guest,mode,email:mode==='live'?'alex@example.com':guest.email,cart,summary:cartEstimate(cartCatalog,cart)?.summary}
}
const previewDomain={domain:'blue-oak.co.in',channel:'preview',price:499,renewal:699,years:3}
const approval={confirm:previewDomain.domain,channel:'preview',years:3,approved:true,revision:0}
test('preview domain states, authority, independent term, repeat submission and tracking',async t=>{
  const {env,profile}=harness(), owner=profile('owner'), visitor=profile('visitor')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected external call')})
  for (const [domain,status] of [['taken.in','taken'],['example.com','taken'],['premium.shop','manual'],
      ['unknown.net','unknown'],['brand.io','manual'],['blue-oak.co.in','available']]){
    const check=await visitor.call('domain-check',{domain})
    assert.equal(check.status,status)
    assert.equal(check.channel,'preview')
    if(status!=='available')assert.equal(check.price,undefined)
  }
  for (const domain of ['http://a.in','x@a.in','a..in','xn--studio.in','sub.domain.com'])
    await visitor.call('domain-check',{domain},400)
  const order=domainRequest(previewDomain)
  const totals=cartEstimate(cartCatalog,{...order.cart,term:'monthly',code:'PREVIEW10'},true)
  assert.equal(totals.first,2428.2+1897)
  assert.equal(totals.year,32106.2+1897)
  assert.equal(cartEstimate(cartCatalog,{...exampleCart,registration:previewDomain}),null)
  for (const change of [{years:4},{years:0},{years:'2'},{domain:'bad name.in'}])
    await visitor.call('enquire',domainRequest({...previewDomain,...change}),400)
  for (const change of [{price:1},{renewal:1},{domain:'taken.co.in'},{channel:'live'}])
    await visitor.call('enquire',domainRequest({...previewDomain,...change}),409)
  const {id}=await visitor.call('enquire',order)
  assert.equal((await visitor.call('enquire',order)).id,id)
  const rows=(await owner.call('crm')).rows
  assert.equal(rows.length,1)
  assert.equal(rows[0].registration.state,'Requested')
  const action={id,...approval}
  await visitor.call('crm-register',action,401)
  await visitor.join()
  await visitor.call('crm-register',action,403)
  await owner.call('crm-register',{...action,approved:false},400)
  await owner.call('crm-register',{...action,confirm:'other.in'},400)
  assert.equal((await owner.call('crm-register',action)).state,'Simulated')
  await owner.call('crm-register',action,409)
  const lookup=await visitor.call('request-status',{id,email:guest.email})
  assert.match(lookup.status,/Simulated/)
  await owner.call('crm-delete',{id,revision:0,confirm:id})
  assert.equal(network.mock.callCount(),0)
})

test('ResellerClub sandbox encodes IDs, nameservers and term once, with no secret in replies',async t=>{
  const {env,profile}=harness(), owner=profile('owner'), visitor=profile('visitor')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  env.RC_MODE='sandbox'
  await visitor.call('domain-check',{domain:'blue-oak.co.in'},503)
  Object.assign(env,{RC_TEST_USER_ID:'111',RC_TEST_API_KEY:'test+&key',RC_TEST_NAMESERVERS:'ns1.example.org,ns2.example.org'})
  const calls=[]
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    calls.push({url,options})
    return Response.json(options.method==='GET'?{[previewDomain.domain]:{status:'available'}}:
      {entityid:456,description:previewDomain.domain,actionstatus:'Success'})
  })
  const check=await visitor.call('domain-check',{domain:previewDomain.domain})
  assert.equal(check.channel,'sandbox')
  assert.equal(JSON.stringify(check).includes('key'),false)
  const {id}=await visitor.call('enquire',domainRequest({...previewDomain,channel:'sandbox'}))
  const action={id,...approval,channel:'sandbox',customer:'100',contact:'200'}
  await owner.call('crm-register',action,503)
  env.RC_TEST_REGISTER='true'
  await owner.call('crm-register',{...action,customer:'abc'},400)
  const result=await owner.call('crm-register',action)
  assert.deepEqual(result,{state:'Registered',order:'456'})
  await owner.call('crm-register',action,409)
  await owner.call('crm-delete',{id,revision:0,confirm:id},409)
  assert.equal(calls.length,4)
  const lookup=new URL(calls[0].url)
  assert.equal(lookup.origin,'https://test.httpapi.com')
  assert.equal(lookup.searchParams.get('domain-name'),'blue-oak')
  assert.equal(lookup.searchParams.get('tlds'),'co.in')
  assert.equal(calls[3].url,'https://test.httpapi.com/api/domains/register.json')
  const post=new URLSearchParams(calls[3].options.body)
  assert.deepEqual(post.getAll('ns'),['ns1.example.org','ns2.example.org'])
  for(const [name,value] of Object.entries({'domain-name':previewDomain.domain,years:'3','auth-userid':'111',
    'api-key':env.RC_TEST_API_KEY,'auto-renew':'false','customer-id':'100','reg-contact-id':'200',
    'admin-contact-id':'200','tech-contact-id':'200','billing-contact-id':'200','invoice-option':'NoInvoice'}))
    assert.equal(post.get(name),value)
})

test('mock live checks block stale quotes, unsupported registry fees and duplicate orders after a timeout',async t=>{
  const {env,profile}=harness(), owner=profile('owner'), visitor=profile('visitor')
  const domain='blue-oak.in'
  Object.assign(env,{OWNER_PARTNER_ID:(await owner.join()).id,HUB_LIVE:'true',RC_MODE:'live',
    RC_LIVE_USER_ID:'111',RC_LIVE_API_KEY:'fictional',RC_LIVE_NAMESERVERS:'ns1.example.org,ns2.example.org',
    RC_LIVE_REGISTER:'true'})
  let answer={status:'available'}
  const calls=[]
  let details={entityid:987,domainname:domain,customerid:123,currentstatus:'InActive',domsecret:'private'}
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    calls.push({url,options})
    if(url.includes('/details.json'))return Response.json(details)
    if(options.method==='POST')throw Error('ambiguous response')
    return Response.json({[domain]:answer})
  })
  const lookup=()=>visitor.call('domain-check',{domain})
  assert.equal((await lookup()).status,'manual')
  env.RC_PRICES_INR='{"in":[650,850]}'
  for(const extra of [{'tm-claims-key':'abc'},{costHash:{create:9999}}]){
    answer={status:'available',...extra}
    assert.equal((await lookup()).status,'manual')
  }
  answer={status:'available'}
  const item={...await lookup(),years:2}
  assert.equal(item.price,650)
  assert.equal(new URL(calls[0].url).origin,'https://domaincheck.httpapi.com')
  const order=domainRequest(item,'live')
  const {id}=await visitor.call('enquire',order)
  const other=await visitor.call('enquire',{...order,message:'Another request'})
  const action={id,...approval,confirm:domain,years:2,channel:'live',customer:'123',contact:'456'}
  env.RC_PRICES_INR='{"in":[660,850]}'
  await owner.call('crm-register',action,409)
  env.RC_PRICES_INR='{"in":[650,850]}'
  answer={status:'regthroughothers'}
  await owner.call('crm-register',action,409)
  answer={status:'available'}
  assert.equal((await owner.call('crm-register',action)).state,'Review')
  await owner.call('crm-register',{...action,id:other.id},409)
  await owner.call('crm-register',action,409)
  const verify={id,revision:0,order:'987'}
  await visitor.call('crm-verify-domain',verify,401)
  await owner.call('crm-verify-domain',verify,409)
  details.currentstatus='Active'
  details.customerid=888
  await owner.call('crm-verify-domain',verify,409)
  details.customerid=123
  assert.deepEqual(await owner.call('crm-verify-domain',verify),{state:'Registered',order:'987'})
  const query=new URL(calls.at(-1).url)
  assert.equal(query.searchParams.get('order-id'),'987')
  assert.deepEqual(query.searchParams.getAll('options'),['OrderDetails','StatusDetails'])
  assert.equal(JSON.stringify(await owner.call('crm')).includes('private'),false)
  const posts=calls.filter(c=>c.options.method==='POST')
  assert.equal(posts.length,1)
  assert.equal(posts[0].url,'https://httpapi.com/api/domains/register.json')
})
test('domain lookup has its own rate limit',async()=>{
  const visitor=harness().profile('visitor')
  for(let i=0;i<41;i++)await visitor.call('domain-check',{domain:'taken.in'},i===40?429:200)
})

import {createHash,randomBytes} from 'node:crypto'
const sha512=value=>createHash('sha512').update(value).digest('hex')
const buyCart={items:[{key:'shared',tier:0}],term:'annual',code:''}
function checkoutInput(channel='preview',cart=buyCart){
  return {channel,cart,ticket:randomBytes(32).toString('hex'),consent:true,
    name:'QA Customer',email:'test@example.test',phone:'1234567890',context:'',
    summary:cartEstimate(cartCatalog,cart,channel==='preview')?.summary}
}
async function shop(){
  const {profile,env}=harness(),owner=profile('owner'),visitor=profile('guest')
  env.OWNER_PARTNER_ID=(await owner.join()).id
  return {owner,visitor,env}
}
test('one order for concurrent submissions, minimal public receipt, safe retry and owner-only fulfilment',async t=>{
  const {env,owner,visitor}=await shop()
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected')})
  const body=checkoutInput()
  const responses=await Promise.all([1,2,3].map(()=>visitor.call('checkout',body)))
  const {id,attempt,total}=responses[0]
  assert.equal(total,199000)
  assert.equal(new Set(responses.map(x=>x.id)).size,1)
  assert.equal((await owner.call('crm')).rows.length,1)
  await visitor.call('checkout',{...body,name:'Someone else'},409)
  await visitor.call('order-status',{id,email:'no@example.test'},404)
  const status=await visitor.call('order-status',{id,email:body.email})
  assert.deepEqual(Object.keys(status).sort(),['attempt','channel','fulfillment','id','payment','total','updated'])
  const auth={id,ticket:body.ticket,attempt}
  const action={id,action:'In progress',revision:0,orderRevision:0}
  await visitor.call('crm-order',action,401)
  await owner.call('crm-order',action,409)
  await visitor.call('order-simulate',{...auth,ticket:'x',outcome:'Paid'},404)
  await visitor.call('order-retry',auth,409)
  assert.equal((await visitor.call('order-simulate',{...auth,outcome:'Failed'})).payment,'Failed')
  assert.equal((await visitor.call('order-retry',auth)).attempt,2)
  await visitor.call('order-retry',auth,409)
  await visitor.call('order-simulate',{...auth,outcome:'Paid'},409)
  const paid=await visitor.call('order-simulate',{...auth,attempt:2,outcome:'Paid'})
  assert.equal(paid.fulfillment,'Ready')
  await visitor.call('order-retry',{...auth,attempt:2},409)
  await owner.call('crm-order',action)
  await owner.call('crm-order',action,409)
  await owner.call('crm-order',{...action,orderRevision:1,action:'On hold'})
  await owner.call('crm-order',{...action,orderRevision:2})
  await owner.call('crm-order',{...action,orderRevision:3,action:'Completed'})
  const row=(await owner.call('crm')).rows[0]
  assert.equal(row.order.fulfillment,'Completed')
  assert.equal(row.order.updates.length,4)
  assert.equal(row.order.attempts.length,2)
  assert.equal(row.order.channel,'preview')
  assert.equal(row.source,'Cart')
  assert.equal(JSON.stringify(row).includes(body.ticket),false)
  await owner.call('crm-delete',{id,revision:0,confirm:id},409)
  await owner.call('triage',{id,status:'Delete'},404)
  assert.equal(network.mock.callCount(),0)
  assert.equal((await env.DB.prepare('SELECT COUNT(*) n FROM crm_messages').bind().first()).n,0)
})

test('checkout rejects quote-only items, altered prices, invalid contacts, preview discounts outside preview and unapproved live prices',async()=>{
  const {env,visitor}=await shop()
  const body=checkoutInput()
  for(const change of [{name:'a|b'},{email:'real@example.com'},{consent:false},{phone:'12'}])
    await visitor.call('checkout',{...body,...change},400)
  await visitor.call('checkout',{...body,summary:'₹1'},409)
  await visitor.call('checkout',checkoutInput('preview',exampleCart),409)
  await visitor.call('checkout',{...body,channel:'live'},503)
  Object.assign(env,{PAYU_MODE:'live',PAYU_LIVE_KEY:'merchant',PAYU_LIVE_SALT:'fixture',
    PAYU_PUBLIC_ORIGIN:'https://studio.test',HUB_LIVE:'true',PAYU_LIVE_ENABLED:'true'})
  assert.equal((await visitor.call('checkout-options')).channel,'disabled')
  await visitor.call('checkout',checkoutInput('live'),503)
  Object.assign(env,{HUB_LIVE:'false',PAYU_MODE:'sandbox',PAYU_TEST_KEY:'merchant',PAYU_TEST_SALT:'fixture'})
  await visitor.call('checkout',checkoutInput('sandbox',{...buyCart,code:'PREVIEW10'}),409)
})

test('a combined checkout blocks registration until paid and delivery until registered',async()=>{
  const {owner,visitor}=await shop()
  const input=checkoutInput('preview',{...buyCart,items:[...buyCart.items,{key:'domains'}],registration:previewDomain})
  const {id,total}=await visitor.call('checkout',input)
  assert.equal(total,388700)
  await owner.call('crm-register',{...approval,id},409)
  await visitor.call('order-simulate',{id,ticket:input.ticket,attempt:1,outcome:'Paid'})
  const start={id,action:'In progress',revision:0,orderRevision:0}
  await owner.call('crm-order',start)
  const finish={...start,action:'Completed',orderRevision:1}
  await owner.call('crm-order',finish,409)
  assert.equal((await owner.call('crm-register',{...approval,id})).state,'Simulated')
  await owner.call('crm-order',finish)
})

async function gatewayFixture(t,options={}){
  const {env,owner,visitor}=await shop()
  const salt='fake-salt-only-for-tests'
  Object.assign(env,{PAYU_MODE:'sandbox',PAYU_TEST_KEY:'testkey',PAYU_TEST_SALT:salt,PAYU_PUBLIC_ORIGIN:'https://studio.test'})
  Object.assign(env,options.env)
  const calls=[]
  let verified={status:'success',unmappedstatus:'captured'}
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const params=new URLSearchParams(options.body), txnid=params.get('var1')
    if(!url.startsWith('https://test.payu.in/')&&external)return external(url,options)
    calls.push({url,params,options})
    if(!verified)throw Error('timeout')
    return Response.json({status:1,transaction_details:{[txnid]:{
      txnid,transaction_amount:'1990.00',amt:'1990',mihpayid:'7001',...verified}}})
  })
  const external=options.external
  const body=options.body||checkoutInput('sandbox')
  const order=await visitor.call('checkout',body)
  const fields=order.gateway.fields
  function callback(fields,changes={},route='webhook'){
    const {amount,firstname,email,productinfo,txnid,key}=fields
    const hash=sha512([salt,'success',...Array(10).fill(''),email,firstname,productinfo,amount,txnid,key].join('|'))
    const record={amount,firstname,email,productinfo,txnid,key,hash,status:'success',mihpayid:'7001',...changes}
    return worker.fetch(new Request('https://studio.test/api/payu/'+route,{method:'POST',
      headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(record)}),env)
  }
  const status=()=>visitor.call('order-status',{id:order.id,email:body.email})
  return {env,order,fields,owner,visitor,body,callback,calls,status,salt,set:v=>{verified=v}}
}
test('PayU form and callback hashes, independent verification, webhook replay and clean browser return',async t=>{
  const {order,fields:f,visitor,body,callback,calls,status,salt}=await gatewayFixture(t)
  assert.equal(order.gateway.action,'https://test.payu.in/_payment')
  assert.equal(f.hash,sha512([f.key,f.txnid,'1990.00',f.productinfo,f.firstname,f.email].join('|')+'|||||||||||'+salt))
  assert.equal(f.surl,'https://studio.test/api/payu/return')
  assert.equal(JSON.stringify(order).includes(salt),false)
  assert.equal((await visitor.call('checkout',body)).gateway,undefined)
  await visitor.call('order-simulate',{id:order.id,attempt:1,ticket:body.ticket,outcome:'Paid'},409)
  for(const change of [{key:'wrong'},{amount:'1.00'},{hash:'invalid'},{email:'another@example.test'},{status:'failure'}])
    assert.equal((await callback(f,change)).status,403)
  assert.equal(calls.length,0)
  assert.equal((await status()).payment,'Pending')
  assert.equal((await callback(f)).status,200)
  const {url,params,options}=calls[0]
  assert.equal(url,'https://test.payu.in/merchant/postservice?form=2')
  assert.equal(options.method,'POST')
  assert.equal(params.get('hash'),sha512([f.key,'verify_payment',f.txnid,salt].join('|')))
  assert.equal((await status()).payment,'Paid')
  assert.equal((await callback(f)).status,200)
  const redirect=await callback(f,{},'return')
  assert.equal(redirect.status,303)
  assert.equal(redirect.headers.get('location'),'https://studio.test/#order='+order.id)
  assert.equal(calls.length,1)
})
test('a signed success alone cannot release the order after timeout, authorisation or mismatched amount',async t=>{
  const {order,fields,owner,callback,status,set}=await gatewayFixture(t)
  set(null)
  assert.equal((await callback(fields)).status,503)
  set({status:'success',unmappedstatus:'auth'})
  await callback(fields)
  assert.equal((await status()).payment,'Pending')
  set({status:'success',unmappedstatus:'captured',transaction_amount:'0.01'})
  await callback(fields)
  assert.equal((await status()).payment,'Review')
  await owner.call('crm-order',{id:order.id,revision:0,orderRevision:0,action:'In progress'},409)
})
test('owner verification recovers a missing callback and late captures go to review',async t=>{
  const {order,fields,owner,visitor,body,callback,status,set}=await gatewayFixture(t)
  set({status:'failure',unmappedstatus:'failed'})
  const verify={id:order.id,revision:0,action:'verify'}
  assert.equal((await owner.call('crm-order',verify)).payment,'Failed')
  const next=await visitor.call('order-retry',{id:order.id,attempt:1,ticket:body.ticket})
  assert.notEqual(next.gateway.fields.txnid,fields.txnid)
  set({status:'success',unmappedstatus:'captured'})
  await callback(fields)
  assert.equal((await status()).payment,'Review')
})

test('scheduled verification recovers an abandoned browser return without initiating payment',async t=>{
  const {order,env,calls,status,body,visitor}=await gatewayFixture(t)
  const now=Date.now()
  await worker.scheduled({},env)
  assert.equal(calls.length,0)
  t.mock.method(Date,'now',()=>now+180000)
  await worker.scheduled({},env)
  await worker.scheduled({},env)
  assert.equal((await status()).payment,'Paid')
  assert.equal(calls.length,1)
  assert.equal(calls[0].params.get('command'),'verify_payment')
  const details=await visitor.call('order-status',{id:order.id,ticket:body.ticket})
  assert.match(details.items[0],/Shared hosting/)
  assert.equal((await status()).items,undefined)
})

test('client accounts require owner-issued single-use access and isolate channels, tickets and customers',async()=>{
  const {env,owner,visitor}=await shop(),input=checkoutInput()
  const {id}=await visitor.call('checkout',input)
  const second=await visitor.call('checkout',checkoutInput())
  const other=await visitor.call('checkout',{...checkoutInput(),email:'other@example.test'})
  const access={id,revision:0,confirm:input.email}
  await visitor.call('client-dashboard',{email:input.email},401)
  await visitor.call('crm-client-access',access,401)
  await owner.call('client-dashboard',{},401)
  const guest=await visitor.call('client-dashboard',{ticket:input.ticket})
  assert.equal(guest.limited,true)
  assert.deepEqual(guest.orders.map(o=>o.id),[id])
  assert.equal(guest.orders[0].invoice,null)
  assert.equal(guest.orders[0].email,undefined)
  await visitor.call('client-request',{id,ticket:input.ticket},403)
  await owner.call('crm-client-access',{...access,confirm:'other@example.test'},400)
  const {code}=await owner.call('crm-client-access',access)
  const login={email:input.email,password:crypto.randomUUID()}
  await visitor.call('client-activate',{...login,code})
  await visitor.call('client-activate',{...login,code},401)
  await visitor.call('crm',{},401)
  const panel=await visitor.call('client-dashboard')
  assert.deepEqual(panel.orders.map(o=>o.id).sort(),[id,second.id].sort())
  await visitor.call('client-refresh',{id:other.id},404)
  await visitor.call('client-request',{id,kind:'hosting'},409)
  env.PAYU_MODE='sandbox'
  await visitor.call('client-dashboard',{},401)
  delete env.PAYU_MODE
  await visitor.call('client-logout')
  await visitor.call('client-dashboard',{},401)
  await visitor.call('client-login',login)
  await owner.call('crm-client-access',{...access,revoke:true})
  await visitor.call('client-dashboard',{},401)
  await visitor.call('client-login',login,401)
})
test('paid service lifecycle, invoice, reminders and manual renewals never initiate external actions',async t=>{
  const {owner,visitor}=await shop()
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('external call')})
  const input=checkoutInput('preview',{...buyCart,items:[...buyCart.items,{key:'domains'}],registration:previewDomain})
  const {id,total}=await visitor.call('checkout',input)
  await visitor.call('order-simulate',{id,ticket:input.ticket,attempt:1,outcome:'Paid'})
  const {code}=await owner.call('crm-client-access',{id,revision:0,confirm:input.email})
  await visitor.call('client-activate',{email:input.email,code,password:crypto.randomUUID()})
  const get=async()=>(await visitor.call('client-dashboard')).orders[0]
  const order=await get()
  assert.equal(order.total,total)
  assert.equal(order.invoice.number,'INV-'+id.slice(2))
  assert.equal(order.attempts[0].state,'Paid')
  assert.deepEqual(order.services.map(s=>s.kind),['hosting','domain'])
  assert.ok(order.services.every(s=>!s.renewal))
  const service={id,revision:0,kind:'domain',renewal:'2027-03-01',serviceRevision:0}
  await owner.call('crm-client-service',service,400)
  await owner.call('crm-register',{...approval,id})
  await owner.call('crm-client-service',{...service,renewal:'2027-02-29'},400)
  await owner.call('crm-client-service',service)
  await owner.call('crm-client-service',service,409)
  await owner.call('crm-client-service',{...service,kind:'hosting',hostname:'blue-oak.co.in'})
  await visitor.call('client-reminder',{id,kind:'domain',days:2},400)
  await visitor.call('client-reminder',{id,kind:'domain',days:7})
  const updated=await get()
  assert.equal(updated.services[0].state,'Active')
  assert.equal(updated.services[1].notice,7)
  const req={id,kind:'domain',action:'Renew domain',details:'',consent:true}
  await visitor.call('client-request',{...req,action:'Renew hosting'},400)
  await visitor.call('client-request',{...req,consent:false},400)
  const result=await visitor.call('client-request',req)
  await visitor.call('client-request',req,409)
  assert.equal((await owner.call('crm')).rows[0].order.client.requests[0].id,result.id)
  const reply={id,revision:0,kind:'domain',request:result.id,response:'Renewed for one year',state:'Completed'}
  await visitor.call('crm-client-resolve',reply,401)
  await owner.call('crm-client-resolve',reply,409)
  await owner.call('crm-client-service',{...service,serviceRevision:1,renewal:'2028-03-01'})
  await owner.call('crm-client-resolve',reply)
  await owner.call('crm-client-resolve',reply,409)
  assert.equal((await get()).requests[0].response,reply.response)
  assert.equal((await get()).services[1].notice,7)
  assert.equal(network.mock.calls.length,0)
})

async function activateRenewals(shop,body,id,due='2027-01-10',kind='hosting',verifyPhone=false){
  const {owner,visitor}=shop
  const access={id,revision:0,confirm:body.email}
  const {code}=await owner.call('crm-client-access',access)
  await visitor.call('client-activate',{email:body.email,code,password:crypto.randomUUID()})
  const service={id,revision:0,kind,renewal:due,hostname:'blue-oak.co.in',serviceRevision:0,verifyPhone}
  await owner.call('crm-client-service',service)
  const get=async()=>(await visitor.call('client-dashboard')).orders.find(o=>o.id===id).services.find(s=>s.kind===kind)
  const b=(await get()).bill
  return {service,get,pay:{id,kind,bill:b?.id,total:b?.total,confirm:true,attempt:0}}
}

test('renewal invoices use real term prices, require opt-in, enforce suppression and never auto-charge',async t=>{
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected provider call')})
  let now=Date.parse('2027-01-03T02:00Z')
  t.mock.method(Date,'now',()=>now)
  const setup=await shop(),{owner,visitor,env}=setup
  const body={...checkoutInput('preview',{...buyCart,code:'PREVIEW10',items:[...buyCart.items,{key:'domains'}],registration:previewDomain}),phone:'9000000001'}
  const {id}=await visitor.call('checkout',body)
  await visitor.call('order-simulate',{id,ticket:body.ticket,attempt:1,outcome:'Paid'})
  await owner.call('crm-register',{...approval,id})
  const {get,pay,service}=await activateRenewals(setup,body,id,'2027-01-10','hosting',true)
  assert.equal(pay.total,199000)
  const {get:domain,pay:domainPay}=await activateRenewals(setup,body,id,'2027-01-10','domain')
  assert.equal(domainPay.total,69900)
  assert.equal((await domain()).bill.term,'1 year')
  const tick=()=>worker.scheduled({},env)
  await tick()
  assert.deepEqual((await get()).bill.alerts,[])
  const prefs={id,kind:'hosting',days:7,whatsapp:true,email:true,consent:true}
  await visitor.call('client-reminder',{...prefs,consent:false},400)
  await visitor.call('client-reminder',{...prefs,kind:'domain'},400)
  await visitor.call('client-reminder',prefs)
  now=Date.parse('2027-01-03T03:00Z')
  await tick()
  assert.deepEqual((await get()).bill.alerts,[])
  now=Date.parse('2027-01-03T05:00Z')
  await Promise.all([tick(),tick()])
  await tick()
  const alerts=(await get()).bill.alerts
  assert.deepEqual(alerts.map(a=>a.channel).sort(),['Email','WhatsApp'])
  assert.ok(alerts.every(a=>a.state==='Simulated'))
  assert.equal((await get()).bill.attempt,0)
  await visitor.call('client-renew',{...pay,total:1},409)
  await visitor.call('client-renew',{...pay,confirm:false},409)
  await owner.call('client-renew',pay,401)
  const pending=await visitor.call('client-renew',pay)
  assert.equal(pending.payment,'Pending')
  await visitor.call('client-renew',pay,409)
  await owner.call('crm-client-service',{...service,serviceRevision:1,renewal:'2028-01-10'},409)
  await visitor.call('client-renew',{...pay,attempt:1,outcome:'Failed'})
  await visitor.call('client-renew',{...pay,attempt:1})
  await visitor.call('client-renew',{...pay,attempt:2,outcome:'Paid'})
  await visitor.call('client-renew',{...pay,attempt:2},409)
  assert.equal((await get()).bill.payment,'Paid')
  assert.equal((await get()).renewal,service.renewal)
  const update={id:pay.bill,revision:0,action:'In progress',orderRevision:0}
  await owner.call('crm-order',update)
  const done={...update,action:'Completed',orderRevision:1}
  await owner.call('crm-order',done,409)
  await owner.call('crm-client-service',{...service,serviceRevision:1,renewal:'2028-01-10'})
  await owner.call('crm-order',done)
  assert.equal((await get()).bill,undefined)
  assert.equal(network.mock.calls.length,0)
})

test('PayU renewal requires account, matching invoice and independent capture before paid receipt',async t=>{
  t.mock.method(Date,'now',()=>Date.parse('2027-01-03T05:00Z'))
  const setup=await gatewayFixture(t)
  const {visitor,fields,callback,body,order,set}=setup
  await callback(fields)
  const {pay,get}=await activateRenewals(setup,body,order.id)
  const next=await visitor.call('client-renew',pay)
  assert.equal(next.gateway.fields.amount,'1990.00')
  assert.equal(next.gateway.fields.productinfo,'Veehoster '+pay.bill)
  await visitor.call('client-renew',{...pay,attempt:1,outcome:'Paid'},409)
  set(null)
  assert.equal((await callback(next.gateway.fields,{mihpayid:'7002'})).status,503)
  assert.equal((await get()).bill.payment,'Pending')
  set({status:'success',unmappedstatus:'captured',mihpayid:'7002'})
  const result=await callback(next.gateway.fields,{mihpayid:'7002'},'return')
  assert.equal(result.headers.get('location'),'https://studio.test/client-dashboard/?renewals=1')
  assert.equal((await get()).bill.payment,'Paid')
  assert.equal((await visitor.call('client-dashboard')).orders.find(o=>o.id===pay.bill).invoice.number,pay.bill)
  await visitor.call('client-renew',pay,409)
})

test('renewal preferences honour unsubscribe, WhatsApp STOP, overdue dates and reminder cancellation',async t=>{
  let now=Date.parse('2027-01-03T05:00Z')
  t.mock.method(Date,'now',()=>now)
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected provider call')})
  const setup=await shop(),{env,owner,visitor}=setup
  const body={...checkoutInput(),phone:'9000000001'}
  const {id}=await visitor.call('checkout',body)
  await visitor.call('order-simulate',{id,ticket:body.ticket,attempt:1,outcome:'Paid'})
  const {get,pay,service}=await activateRenewals(setup,body,id,'2027-01-10','hosting',true)
  const prefs={id,kind:'hosting',days:7,email:true,whatsapp:true,consent:true}
  const tick=()=>worker.scheduled({},env)
  await visitor.call('client-reminder',{...prefs,days:1})
  await tick()
  assert.equal((await get()).bill.alerts.length,0)
  await visitor.call('client-reminder',{...prefs,days:0,email:false,whatsapp:false})
  await tick()
  assert.equal((await get()).bill.alerts.length,0)
  await visitor.call('client-reminder',prefs)
  await tick()
  const token=randomBytes(32).toString('hex')
  await env.DB.prepare("UPDATE renewal_alerts SET stop_hash=? WHERE channel='Email'").bind(createHash('sha256').update(token).digest('hex')).run()
  const unsubscribe='https://studio.test/follow-up/unsubscribe/'+token
  assert.equal((await worker.fetch(new Request(unsubscribe,{method:'POST'}),env)).status,200)
  await visitor.call('client-reminder',prefs,409)
  Object.assign(env,{WA_APP_SECRET:'fixture',WA_PHONE_ID:'12345'})
  const payload=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'12345'},messages:[{from:'91'+body.phone,text:{body:'STOP'}}]}}]}]})
  const response=await worker.fetch(new Request('https://studio.test/api/whatsapp/events',{method:'POST',body:payload,headers:{
    'X-Hub-Signature-256':'sha256='+createHmac('sha256','fixture').update(payload).digest('hex')}}),env)
  assert.equal(response.status,200)
  await visitor.call('client-reminder',{...prefs,email:false},409)
  await owner.call('crm-client-service',{...service,serviceRevision:1,renewal:'2027-01-09'})
  await tick()
  assert.deepEqual((await get()).bill.alerts.map(a=>a.state),['Unsubscribed','Unsubscribed'])
  await visitor.call('client-renew',pay,409)
  const b=(await get()).bill
  now=Date.parse('2027-01-11T05:00Z')
  await owner.call('login',{...owner.details,admin:true})
  const {code}=await owner.call('crm-client-access',{id,revision:0,confirm:body.email})
  await visitor.call('client-activate',{email:body.email,code,password:crypto.randomUUID()})
  await visitor.call('client-renew',{...pay,bill:b.id},409)
  assert.equal(network.mock.calls.length,0)
})

const whmEnv={SERVICE_AUTOMATION:'sandbox',WHM_TEST_DISPOSABLE:'true',WHM_TEST_ORIGIN:'https://panel.example.test:2087',
  WHM_TEST_TOKEN:'fixture-only',WHM_TEST_USER:'reseller',WHM_TEST_PLANS:JSON.stringify({shared:['reseller_Launch']})}
test('WHM setup requires capture and DNS proof, reconciles ambiguous creation once, and keeps secrets out of the portal',async t=>{
  let now=Date.parse('2027-01-31T05:00Z')
  t.mock.method(Date,'now',()=>now)
  let dns='unrelated',account,ready=false,changed=false
  const sends=[]
  const external=async(url,options)=>{
    if(url.includes('name=blue-oak.co.in&type=A')){
      const ip=changed&&url.includes('cloudflare')?'192.0.2.2':'192.0.2.1'
      return Response.json({Status:0,Answer:[{name:'blue-oak.co.in.',type:1,data:ip}]})
    }
    if(url.includes('/uapi_cpanel?')){
      const params=Object.fromEntries(new URLSearchParams(options.body))
      const certificate={domains:['blue-oak.co.in'],is_self_signed:0,not_before:now/1000-86400,not_after:now/1000+(changed?-1:86400)}
      if(params['cpanel.user']!==account.user||params['cpanel.module']!=='SSL'||params['cpanel.function']!=='installed_hosts')throw Error('Unexpected UAPI request')
      return Response.json({metadata:{result:1},data:{uapi:{status:1,data:[{servername:'blue-oak.co.in',certificate}]}}})
    }
    if(url.startsWith('https://dns.google/'))return Response.json({Status:0,Answer:[
      {name:'_veehoster.blue-oak.co.in.',type:16,data:'"'+dns+'"'}]})
    const params=Object.fromEntries(new URLSearchParams(options.body))
    sends.push({url,options,params})
    if(url.includes('createacct')){
      account={user:params.username,domain:params.domain,owner:'reseller',plan:params.plan,suspended:0,email:params.contactemail}
      throw Error('response lost')
    }
    return Response.json({metadata:{result:1},data:{acct:ready?[account]:[]}})
  }
  const input=checkoutInput('sandbox',{...buyCart,term:'monthly'})
  input.hostingDomain='blue-oak.co.in'
  const f=await gatewayFixture(t,{env:whmEnv,body:input,external})
  const tick=()=>worker.scheduled({},f.env)
  const view=async()=>(await f.visitor.call('client-dashboard',{ticket:input.ticket})).orders[0]
  await tick()
  assert.equal(sends.length,0)
  assert.equal((await view()).setup.state,'Awaiting payment')
  f.set({status:'success',unmappedstatus:'captured',amt:'199',transaction_amount:'199.00'})
  await f.callback(f.fields)
  await tick()
  assert.equal(sends.length,0)
  dns=(await view()).setup.challenge
  assert.match(dns,/^[a-f0-9]{32}$/)
  now+=310000
  await Promise.all([tick(),tick()])
  assert.equal((await view()).setup.state,'Verifying')
  assert.equal(sends[0].url,'https://panel.example.test:2087/json-api/createacct?api.version=1')
  assert.equal(sends[0].options.headers.Authorization,'whm reseller:fixture-only')
  assert.equal(sends[0].params.plan,'reseller_Launch')
  assert.equal(sends[0].params.domain,input.hostingDomain)
  assert.equal(sends[0].params.reseller,'0')
  assert.equal(sends[0].options.method,'POST')
  assert.equal(sends[0].options.redirect,'error')
  assert.ok(sends[0].params.password.length>=24)
  await f.owner.call('crm-order',{id:f.order.id,revision:0,orderRevision:0,action:'In progress'},409)
  ready=true
  now+=310000
  await f.callback(f.fields)
  await tick()
  await tick()
  const result=await view()
  assert.equal(result.setup.state,'Completed')
  assert.equal(result.fulfillment,'Completed')
  assert.equal(result.services[0].renewal,'2027-02-28')
  assert.equal(result.setup.username,undefined)
  const crm=await f.owner.call('crm')
  assert.equal(crm.rows[0].order.client.setup.username,account.user)
  assert.ok(!JSON.stringify([result,crm]).includes(sends[0].params.password))
  assert.equal(sends.filter(x=>x.url.includes('createacct')).length,1)
  assert.equal(result.services[0].progress,undefined)
  const check={id:f.order.id,kind:'hosting',hostname:input.hostingDomain,task:'check',version:0}
  await f.visitor.call('client-setup',{...check,ticket:input.ticket},403)
  const {code}=await f.owner.call('crm-client-access',{id:f.order.id,revision:0,confirm:input.email})
  await f.visitor.call('client-activate',{email:input.email,code,password:crypto.randomUUID()})
  Object.assign(f.env,{CLIENT_SSL_CHECK:'true',CLIENT_HOSTING_IPV4:'192.0.2.1'})
  await f.visitor.call('client-setup',check)
  const progress=async()=>(await view()).services[0].progress
  assert.equal((await progress()).dns,'Matched')
  assert.equal((await progress()).ssl,'Installed')
  changed=true
  now+=61000
  await f.visitor.call('client-setup',{...check,version:1})
  assert.equal((await progress()).dns,'Updating')
  assert.equal((await progress()).ssl,'Invalid')
  assert.equal((await f.owner.call('crm')).rows[0].order.client.services[0].progress.ssl,'Invalid')
  assert.equal(sends.filter(x=>x.url.includes('createacct')).length,1)
})
test('failed payment, invalid domain, missing provider credentials and manual takeover prevent setup',async t=>{
  const input={...checkoutInput('sandbox'),hostingDomain:'blue-oak.co.in'}
  const f=await gatewayFixture(t,{body:input,env:{SERVICE_AUTOMATION:'sandbox'}})
  await f.visitor.call('checkout',{...input,hostingDomain:'https://example.test/path'},400)
  f.set({status:'failure',unmappedstatus:'failed'})
  await f.callback(f.fields)
  const tick=()=>worker.scheduled({},f.env)
  await tick()
  assert.equal((await f.owner.call('crm')).rows[0].order.client.setup.state,'Awaiting payment')
  f.set({status:'success',unmappedstatus:'captured'})
  await f.callback(f.fields)
  await tick()
  assert.equal((await f.owner.call('crm')).rows[0].order.client.setup.state,'Queued')
  await f.owner.call('crm-order',{id:f.order.id,revision:0,orderRevision:0,action:'In progress'})
  assert.equal((await f.owner.call('crm')).rows[0].order.client.setup.state,'Manual')
})
async function registrarRenewal(t){
  let now=Date.parse('2027-01-03T05:00Z'),expiry=Date.parse('2027-01-10T04:00Z')/1000,customer=100
  t.mock.method(Date,'now',()=>now)
  const registration={...previewDomain,years:1,channel:'sandbox'}
  const body=checkoutInput('sandbox',{items:[{key:'domains'}],term:'annual',code:'',registration})
  const writes=[]
  const external=async(url,options)=>{
    if(url.includes('available.json'))return Response.json({[registration.domain]:{status:'available'}})
    if(url.includes('/details.json'))return Response.json({currentstatus:'Active',endtime:expiry,orderid:456,
      domainname:registration.domain,customerid:customer})
    if(url.endsWith('renew.json')){
      writes.push({url,method:options.method,form:Object.fromEntries(new URLSearchParams(options.body))})
      throw Error('lost response')
    }
    return Response.json({entityid:456,description:registration.domain,actionstatus:'Success'})
  }
  const f=await gatewayFixture(t,{external,body,env:{SERVICE_AUTOMATION:'sandbox',RC_MODE:'sandbox',RC_TEST_USER_ID:'111',
    RC_TEST_API_KEY:'mock',RC_TEST_REGISTER:'true',RC_TEST_RENEW:'true',RC_TEST_NAMESERVERS:'ns1.example.org,ns2.example.org'}})
  f.set({status:'success',unmappedstatus:'captured',amt:'499',transaction_amount:'499.00'})
  await f.callback(f.fields)
  await f.owner.call('crm-register',{...approval,id:f.order.id,channel:'sandbox',years:1,customer:'100',contact:'200'})
  const {pay,get}=await activateRenewals(f,body,f.order.id,'2027-01-10','domain')
  const invoice=await f.visitor.call('client-renew',pay)
  const tick=()=>worker.scheduled({},f.env)
  await tick()
  assert.equal(writes.length,0)
  f.set({status:'success',unmappedstatus:'captured',amt:'699',transaction_amount:'699.00',mihpayid:'7002'})
  const capture=()=>f.callback(invoice.gateway.fields,{mihpayid:'7002'})
  await capture()
  return {owner:f.owner,get,tick,writes,capture,advance:()=>{now+=310000},expiry:value=>{expiry=value},customer:value=>{customer=value},
    job:async()=>(await f.owner.call('crm')).rows.find(r=>r.id===pay.bill).order.client.setup}
}
test('ResellerClub uses matching expiry, submits once and waits for a confirmed one-year extension',async t=>{
  const f=await registrarRenewal(t)
  await Promise.all([f.tick(),f.tick()])
  assert.equal((await f.job()).state,'Verifying')
  assert.equal((await f.get()).renewal,'2027-01-10')
  assert.equal(f.writes[0].url,'https://test.httpapi.com/api/domains/renew.json')
  assert.equal(f.writes[0].method,'POST')
  assert.deepEqual(f.writes[0].form,{'auth-userid':'111','api-key':'mock','order-id':'456',years:'1',
    'invoice-option':'NoInvoice','exp-date':String(Date.parse('2027-01-10T04:00Z')/1000)})
  await f.capture()
  f.advance()
  f.expiry(Date.parse('2028-01-10T04:00Z')/1000)
  await f.tick()
  assert.equal((await f.job()).state,'Completed')
  assert.equal((await f.get()).renewal,'2028-01-10')
  assert.equal(f.writes.length,1)
})
test('wrong registrar customer and stale registry expiry prevent renewal',async t=>{
  const f=await registrarRenewal(t)
  f.customer(999)
  await f.tick()
  assert.equal((await f.job()).state,'Queued')
  f.customer(100)
  f.expiry(Date.parse('2028-01-10T04:00Z')/1000)
  f.advance()
  await f.tick()
  assert.equal((await f.job()).state,'Review')
  assert.equal(f.writes.length,0)
})

test('preview simulates a bundled registration and hosting, blocks duplicate hosting and never calls external services',async t=>{
  const calls=t.mock.method(globalThis,'fetch',()=>{throw Error('provider called')})
  let now=Date.parse('2027-01-03T05:00Z')
  t.mock.method(Date,'now',()=>now)
  const setup=await shop(),{env,owner,visitor}=setup
  env.SERVICE_AUTOMATION='preview'
  const tick=()=>worker.scheduled({},env)
  const body=checkoutInput('preview',{...buyCart,items:[...buyCart.items,{key:'domains'}],registration:previewDomain})
  const {id}=await visitor.call('checkout',body)
  await visitor.call('order-simulate',{id,ticket:body.ticket,attempt:1,outcome:'Paid'})
  const read=async()=>(await visitor.call('client-dashboard',{ticket:body.ticket})).orders[0]
  await tick()
  assert.equal((await read()).setup.state,'Queued')
  await owner.call('crm-register',{...approval,id})
  now+=310000
  await tick()
  const result=await read()
  assert.equal(result.fulfillment,'Completed')
  assert.equal(result.services[0].hostname,previewDomain.domain)
  const other={...checkoutInput(),hostingDomain:previewDomain.domain}
  const duplicate=await visitor.call('checkout',other)
  await visitor.call('order-simulate',{id:duplicate.id,ticket:other.ticket,attempt:1,outcome:'Paid'})
  await tick()
  const held=(await visitor.call('client-dashboard',{ticket:other.ticket})).orders[0]
  assert.equal(held.setup.state,'Review')
  assert.equal(held.services[0].renewal,'')
  const {pay,get}=await activateRenewals(setup,body,id,'2027-01-10','domain')
  await visitor.call('client-renew',pay)
  await visitor.call('client-renew',{...pay,attempt:1,outcome:'Paid'})
  await tick()
  assert.equal((await get()).renewal,'2028-01-10')
  assert.equal(calls.mock.calls.length,0)
})
test('ambiguous PayU amount and channel mismatch never reach DNS, WHM or the registrar',async t=>{
  const external=t.mock.fn(()=>{throw Error('unexpected request')})
  const f=await gatewayFixture(t,{body:{...checkoutInput('sandbox'),hostingDomain:'blue-oak.co.in'},env:whmEnv,external})
  f.set({status:'success',unmappedstatus:'captured',amt:'0.01'})
  await f.callback(f.fields)
  await worker.scheduled({},f.env)
  assert.equal((await f.owner.call('crm')).rows[0].order.client.setup.state,'Review')
  f.env.SERVICE_AUTOMATION='live'
  await worker.scheduled({},f.env)
  assert.equal(external.mock.calls.length,0)
})

async function activateShopper({visitor,owner,order,body}){
  const {code}=await owner.call('crm-client-access',{id:order.id,revision:0,confirm:body.email})
  await visitor.call('client-activate',{email:body.email,code,password:crypto.randomUUID()})
}

async function registrationFixture(t,{timeout=false,bundle=false}={}){
  let now=Date.parse('2027-01-03T05:00Z')
  t.mock.method(Date,'now',()=>now)
  const r={...previewDomain,years:2,channel:'sandbox'}
  const input=checkoutInput('sandbox',{...buyCart,items:[...(bundle?buyCart.items:[]),{key:'domains'}],registration:r})
  const contact={'contact.type':'Contact','entity.entityid':'19877','entity.customerid':'49901','entity.currentstatus':'Active',
    'contact.name':'QA Customer','contact.address1':'Sample Lane','contact.city':'Hyderabad',
    'contact.country':'IN','contact.emailaddr':input.email,'contact.telno':'1234567890','contact.telnocc':'91'}
  const writes=[],checks=[]
  let account
  const state={count:1,available:true,customer:49901}
  const external=async(url,options)=>{
    const path=new URL(url).pathname
    checks.push(path)
    if(path.endsWith('available.json'))return Response.json({[r.domain]:{status:state.available?'available':'regthroughothers'}})
    if(path.endsWith('customers/details.json'))return Response.json({customerid:49901,username:input.email,
      useremail:input.email,resellerid:'111',customerstatus:'Active'})
    if(path.endsWith('contacts/search.json'))return Response.json({recsonpage:state.count,1:contact})
    if(path.endsWith('register.json')){
      writes.push({url,method:options.method,fields:new URLSearchParams(options.body)})
      if(timeout)throw Error('lost acknowledgement')
      return Response.json({entityid:856,description:r.domain,actionstatus:'Success'})
    }
    if(path.endsWith('orderid.json'))return Response.json(856)
    if(path.endsWith('domains/details.json'))return Response.json({currentstatus:'Active',orderid:856,
      domainname:r.domain,customerid:state.customer,endtime:Date.parse('2029-01-03T05:00Z')/1000})
    if(path.endsWith('createacct')){
      const p=Object.fromEntries(new URLSearchParams(options.body))
      account={user:p.username,domain:p.domain,owner:'reseller',plan:p.plan,suspended:0,email:p.contactemail}
      return Response.json({metadata:{result:1}})
    }
    if(path.endsWith('accountsummary'))return Response.json({metadata:{result:1},data:{acct:[account]}})
    throw Error('unexpected request')
  }
  const f=await gatewayFixture(t,{external,env:{...whmEnv,RC_MODE:'sandbox',RC_TEST_USER_ID:'111',
    RC_TEST_API_KEY:'fixture',RC_TEST_REGISTER:'true',RC_TEST_AUTO_REGISTER:'true',
    RC_TEST_NAMESERVERS:'ns1.example.org,ns2.example.org'}})
  await f.callback(f.fields)
  const profile=()=>f.visitor.call('registrant-profile',{registration:r})
  assert.deepEqual(await profile(),{available:false})
  await activateShopper(f)
  state.count=2
  assert.deepEqual(await profile(),{available:false})
  state.count=1
  const choice=await profile()
  assert.equal(choice.available,true)
  assert.ok(!JSON.stringify(choice).includes('19877'))
  input.registrationApproval={proof:choice.proof,approved:true}
  await f.visitor.call('checkout',{...input,email:'other@example.test'},409)
  await f.visitor.call('checkout',{...input,registrationApproval:{approved:true,proof:'wrong'}},409)
  const purchase=await f.visitor.call('checkout',input)
  const view=async()=>(await f.visitor.call('client-dashboard')).orders.find(o=>o.id===purchase.id)
  const capture=async(success=true)=>{
    const amt=purchase.gateway.fields.amount
    f.set({status:success?'success':'failure',unmappedstatus:success?'captured':'failed',mihpayid:'7002',amt,transaction_amount:amt})
    await f.callback(purchase.gateway.fields,{mihpayid:'7002'})
  }
  return {f,input,contact,state,writes,checks,view,capture,tick:()=>worker.scheduled({},f.env),advance:()=>{now+=310000}}
}

test('new domain requires authenticated contact approval and capture, then registers once before WHM setup',async t=>{
  const {view,tick,writes,checks,capture}=await registrationFixture(t,{bundle:true})
  await tick()
  await capture(false)
  await tick()
  assert.equal(writes.length,0)
  assert.equal((await view()).registrationJob.state,'Awaiting payment')
  await capture()
  assert.equal(writes.length,0)
  await Promise.all([tick(),tick()])
  await capture()
  await tick()
  const o=await view()
  assert.equal(o.registrationJob.state,'Completed')
  assert.equal(o.setup.state,'Completed')
  assert.equal(o.fulfillment,'Completed')
  assert.equal(o.services.find(s=>s.kind==='domain').renewal,'2029-01-03')
  assert.equal(writes.length,1)
  assert.equal(writes[0].url,'https://test.httpapi.com/api/domains/register.json')
  assert.equal(writes[0].method,'POST')
  const params=writes[0].fields
  assert.deepEqual(params.getAll('ns'),['ns1.example.org','ns2.example.org'])
  assert.equal(params.get('years'),'2')
  assert.equal(params.get('customer-id'),'49901')
  assert.equal(params.get('invoice-option'),'NoInvoice')
  assert.equal(params.get('auto-renew'),'false')
  for(const role of ['reg','billing','admin','tech'])assert.equal(params.get(role+'-contact-id'),'19877')
  assert.ok(checks.indexOf('/api/domains/details.json')<checks.indexOf('/json-api/createacct'))
  assert.ok(!/Sample Lane|19877|49901|customer_hash|proof/.test(JSON.stringify(o)))
})
test('a lost acknowledgement uses read-only recovery and checks customer identity before activation',async t=>{
  const {view,tick,writes,capture,advance,state,checks}=await registrationFixture(t,{timeout:true})
  await capture()
  await tick()
  assert.equal((await view()).registrationJob.state,'Verifying')
  state.customer=123
  advance()
  await tick()
  assert.equal((await view()).services[0].renewal,'')
  state.customer=49901
  advance()
  await tick()
  assert.equal((await view()).fulfillment,'Completed')
  assert.ok(checks.includes('/api/domains/orderid.json'))
  assert.equal(writes.length,1)
})
for(const reason of ['contact','unavailable','manual'])test('registration stops before spend on '+reason,async t=>{
  const {view,tick,writes,capture,contact,state,f}=await registrationFixture(t)
  await capture()
  if(reason==='contact')contact['contact.address1']='Changed Lane'
  if(reason==='unavailable')state.available=false
  if(reason==='manual')await f.owner.call('crm-order',{id:(await view()).id,revision:0,orderRevision:0,action:'On hold'})
  await tick()
  assert.equal((await view()).registrationJob.state,reason==='manual'?'Manual':'Review')
  assert.equal(writes.length,0)
})

for(const scenario of ['monthly','annual','suspended','wrong owner'])test('hosting extension · '+scenario,async t=>{
  let now=Date.parse('2027-01-21T05:00Z'),account,creates=0
  t.mock.method(Date,'now',()=>now)
  const term=scenario==='annual'?'annual':'monthly'
  const body={...checkoutInput('sandbox',{...buyCart,term}),hostingDomain:'blue-oak.co.in'}
  const due='2027-01-31'
  const external=async(url,options)=>{
    const p=Object.fromEntries(new URLSearchParams(options.body))
    if(url.includes('createacct')){
      creates++
      account={user:p.username,domain:p.domain,owner:'reseller',plan:p.plan,suspended:0,email:p.contactemail}
      return Response.json({metadata:{result:1}})
    }
    if(url.includes('accountsummary'))return Response.json({metadata:{result:1},data:{acct:[account]}})
    return Response.json({Status:0,Answer:[{name:'_veehoster.blue-oak.co.in.',type:16,data:'"'+challenge+'"'}]})
  }
  const f=await gatewayFixture(t,{env:whmEnv,body,external})
  const amt=f.fields.amount
  f.set({status:'success',unmappedstatus:'captured',amt,transaction_amount:amt})
  await f.callback(f.fields)
  await activateShopper(f)
  const original=async()=>(await f.visitor.call('client-dashboard')).orders.find(o=>o.id===f.order.id)
  const challenge=(await original()).setup.challenge
  const tick=()=>worker.scheduled({},f.env)
  await tick()
  assert.equal((await original()).setup.state,'Completed')
  await f.owner.call('crm-client-service',{id:f.order.id,revision:0,kind:'hosting',hostname:body.hostingDomain,
    renewal:due,serviceRevision:1})
  const b=(await original()).services[0].bill
  const invoice=await f.visitor.call('client-renew',{id:f.order.id,kind:'hosting',bill:b.id,total:b.total,confirm:true,attempt:0})
  await tick()
  assert.equal((await original()).services[0].renewal,due)
  if(scenario==='suspended')account.suspended=1
  if(scenario==='wrong owner')account.owner='other'
  f.set({status:'success',unmappedstatus:'captured',amt,transaction_amount:amt,mihpayid:'7712'})
  const pay=()=>f.callback(invoice.gateway.fields,{mihpayid:'7712'})
  await pay()
  await Promise.all([tick(),tick()])
  await pay()
  await tick()
  const renewal=(await f.visitor.call('client-dashboard')).orders.find(o=>o.id===b.id)
  const success=scenario===term
  assert.equal(renewal.setup.state,success?'Completed':'Review')
  assert.equal((await original()).services[0].renewal,!success?due:term==='monthly'?'2027-02-28':'2028-01-31')
  assert.equal(creates,1)
})

test('two captured carts for one domain share a single registrar claim',async t=>{
  const {f,input,tick,capture,writes,view}=await registrationFixture(t)
  // Two distinct checkouts are already in flight when the first payment settles.
  await f.visitor.call('checkout',{...input,ticket:randomBytes(32).toString('hex')},409)
  const other=await f.visitor.call('checkout',{...checkoutInput('sandbox',{...input.cart,term:'monthly'}),registrationApproval:input.registrationApproval})
  await capture()
  await f.visitor.call('checkout',{...input,ticket:randomBytes(32).toString('hex')},409)
  const amt=other.gateway.fields.amount
  f.set({status:'success',unmappedstatus:'captured',amt,transaction_amount:amt,mihpayid:'7003'})
  await f.callback(other.gateway.fields,{mihpayid:'7003'})
  await Promise.all([tick(),tick()])
  await tick()
  const second=(await f.visitor.call('client-dashboard')).orders.find(o=>o.id===other.id)
  assert.deepEqual([(await view()).registrationJob.state,second.registrationJob.state].sort(),['Completed','Review'])
  assert.equal(writes.length,1)
})

test('revoking access or pausing the registrar prevents automatic registration',async t=>{
  const {f,input,tick,capture,writes,view}=await registrationFixture(t)
  await capture()
  f.env.RC_TEST_AUTO_REGISTER='false'
  await tick()
  assert.equal((await view()).registrationJob.state,'Queued')
  await f.owner.call('crm-client-access',{id:f.order.id,revision:0,confirm:input.email,revoke:true})
  f.env.RC_TEST_AUTO_REGISTER='true'
  await tick()
  assert.equal(writes.length,0)
  const order=(await f.visitor.call('client-dashboard',{ticket:input.ticket})).orders[0]
  assert.equal(order.registrationJob.state,'Review')
})

async function overdueFixture(t,flags={}){
  let now=Date.parse('2027-01-21T05:00Z'),challenge
  t.mock.method(Date,'now',()=>now)
  const body={...checkoutInput('sandbox'),phone:'9000000001',hostingDomain:'blue-oak.co.in'}
  const calls=[],account={},hold={},mode={visible:true},due='2027-01-31'
  const external=async(url,options)=>{
    const p=Object.fromEntries(new URLSearchParams(options.body))
    if(url.startsWith('https://dns.google/'))return Response.json({Status:0,Answer:[
      {name:'_veehoster.blue-oak.co.in.',type:16,data:'"'+challenge+'"'}]})
    const op=new URL(url).pathname.split('/').pop()
    calls.push({op,p,url,options})
    const success=data=>Response.json({metadata:{result:1},data})
    if(op==='createacct'){
      Object.assign(account,{user:p.username,domain:p.domain,owner:'reseller',plan:p.plan,suspended:0,email:p.contactemail})
      return success({})
    }
    if(op==='accountsummary'){
      if(mode.beforeRead){const f=mode.beforeRead;delete mode.beforeRead;await f()}
      return success({acct:mode.visible?[account]:[]})
    }
    if(op==='suspendacct'){
      if(mode.refuse)return Response.json({metadata:{result:0}})
      Object.assign(hold,{reason:p.reason,owner:account.owner,user:p.user,unixtime:Math.floor(now/1000),is_locked:0})
      account.suspended=1
      if(mode.onSuspend)await mode.onSuspend()
      if(mode.timeout){mode.visible=false;throw Error('acknowledgement lost')}
      return success({})
    }
    if(op==='listsuspended')return mode.noList?Response.json({metadata:{result:0}}):success({account:account.suspended?[hold]:[]})
    if(op==='unsuspendacct'){
      account.suspended=0
      if(mode.timeout){mode.visible=false;throw Error('acknowledgement lost')}
      return success({})
    }
    throw Error('Unexpected API call')
  }
  const f=await gatewayFixture(t,{body,env:{...whmEnv,HOSTING_ACCESS:'sandbox',...flags},external})
  await f.callback(f.fields)
  const login=()=>activateShopper(f)
  await login()
  const original=async()=>(await f.visitor.call('client-dashboard')).orders.find(o=>o.id===f.order.id)
  const service=async()=>(await original()).services[0]
  challenge=(await original()).setup.challenge
  const tick=()=>worker.scheduled({},f.env)
  await tick()
  assert.equal((await original()).setup.state,'Completed')
  const change={id:f.order.id,revision:0,kind:'hosting',hostname:body.hostingDomain,renewal:due,serviceRevision:1,verifyPhone:true}
  await f.owner.call('crm-client-service',change)
  const b=(await service()).bill
  const pay={id:f.order.id,kind:'hosting',bill:b.id,total:b.total,confirm:true,attempt:0}
  const start=(attempt=0,status=200)=>f.visitor.call('client-renew',{...pay,attempt},status)
  const capture=async(invoice,status='success',id='7712',amt=invoice.gateway.fields.amount)=>{
    f.set({status,unmappedstatus:status==='success'?'captured':'failed',amt,transaction_amount:amt,mihpayid:id})
    await f.callback(invoice.gateway.fields,{mihpayid:id})
  }
  const count=op=>calls.filter(c=>c.op===op).length
  const travel=async(date='2027-02-07T18:30Z')=>{
    now=Date.parse(date)
    await f.owner.call('login',{...f.owner.details,admin:true})
    await login()
  }
  const access=()=>f.env.DB.prepare('SELECT * FROM hosting_access WHERE bill=?').bind(b.id).first()
  return {f,b,account,hold,mode,calls,count,change,pay,service,tick,start,capture,travel,access,advance:ms=>{now+=ms}}
}

test('overdue access uses IST grace, checks WHM, restores once after capture and starts a fresh term',async t=>{
  const x=await overdueFixture(t)
  assert.equal(x.b.suspendOn,'2027-02-08')
  await x.travel('2027-02-07T18:29:59Z')
  await x.tick()
  assert.equal(x.count('suspendacct'),0)
  x.advance(1000)
  await Promise.all([x.tick(),x.tick()])
  await x.tick()
  assert.equal(x.count('suspendacct'),1)
  const call=x.calls.find(c=>c.op==='suspendacct')
  assert.equal(call.options.method,'POST')
  assert.equal(call.options.redirect,'error')
  assert.equal(call.url,'https://panel.example.test:2087/json-api/suspendacct?api.version=1')
  assert.equal(call.p.user,x.account.user)
  assert.equal(call.p.reason,x.hold.reason)
  assert.equal((await x.service()).state,'Suspended')
  assert.ok(!JSON.stringify(await x.service()).includes(x.hold.reason))
  await x.f.owner.call('crm-client-service',{...x.change,serviceRevision:2,renewal:'2028-01-31'},409)
  const failed=await x.start()
  await x.capture(failed,'failure')
  await x.tick()
  assert.equal(x.count('unsuspendacct'),0)
  const payment=await x.start(1)
  await x.capture(payment,'success','7713')
  assert.equal(x.count('unsuspendacct'),0)
  await Promise.all([x.tick(),x.tick()])
  await x.capture(payment,'success','7713')
  await x.tick()
  assert.equal(x.count('unsuspendacct'),1)
  assert.deepEqual(x.calls.find(c=>c.op==='unsuspendacct').p,{user:x.account.user})
  assert.equal(x.count('createacct'),1)
  assert.equal((await x.access()).state,'Restored')
  assert.equal((await x.service()).renewal,'2028-02-08')
  assert.equal((await x.service()).state,'Active')
})

test('an overdue payment during grace freezes suspension and preserves the original billing cycle',async t=>{
  const x=await overdueFixture(t)
  await x.travel('2027-02-07T18:28Z')
  const invoice=await x.start()
  x.f.set({status:'pending',unmappedstatus:'pending',mihpayid:'7712'})
  x.advance(120000)
  await x.tick()
  assert.equal(x.count('suspendacct'),0)
  await x.capture(invoice)
  await x.tick()
  assert.equal((await x.service()).renewal,'2028-01-31')
  assert.equal((await x.access()).state,'Renewed')
  assert.equal(x.count('unsuspendacct'),0)
})

test('an ambiguous payment remains under review and cannot release a suspended account',async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  await x.tick()
  const payment=await x.start()
  await x.capture(payment,'success','7712','1.00')
  await x.tick()
  assert.equal((await x.service()).bill.payment,'Review')
  assert.equal(x.count('unsuspendacct'),0)
  assert.equal(x.account.suspended,1)
})

for(const condition of ['locked','different reason','replaced','owner changed'])test('no reactivation after '+condition,async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  await x.tick()
  await x.capture(await x.start())
  if(condition==='locked')x.hold.is_locked=1
  if(condition==='different reason')x.hold.reason='Security hold'
  if(condition==='replaced')x.hold.unixtime++
  if(condition==='owner changed')x.account.owner='other'
  await x.tick()
  assert.equal(x.count('unsuspendacct'),0)
  assert.equal((await x.access()).state,'Review')
  assert.equal((await x.service()).renewal,x.b.due)
})

test('unknown WHM outcomes are checked read-only, including across duplicate scheduler calls',async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  x.mode.timeout=true
  await x.tick()
  assert.equal((await x.access()).state,'Suspending')
  await x.start(0,409)
  x.mode.visible=true
  x.advance(310000)
  await Promise.all([x.tick(),x.tick()])
  assert.equal((await x.access()).state,'Suspended')
  await x.capture(await x.start())
  await x.tick()
  assert.equal((await x.access()).state,'Restoring')
  assert.equal((await x.service()).renewal,x.b.due)
  x.advance(310000)
  x.mode.visible=true
  await Promise.all([x.tick(),x.tick()])
  assert.equal((await x.access()).state,'Restored')
  assert.equal(x.count('suspendacct'),1)
  assert.equal(x.count('unsuspendacct'),1)
})

test('checkout racing the suspension preflight wins before the provider write',async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  let payment
  x.mode.beforeRead=async()=>{payment=await x.start()}
  await x.tick()
  assert.equal(x.count('suspendacct'),0)
  await x.capture(payment)
  await x.tick()
  assert.equal((await x.service()).state,'Active')
  assert.equal((await x.access()).state,'Renewed')
})

test('an owner can exempt a single bill and a client cannot waive suspension',async t=>{
  const x=await overdueFixture(t)
  const data={...x.pay,revision:0}
  await x.f.visitor.call('crm-client-exempt',data,401)
  await x.f.owner.call('crm-client-exempt',data)
  await x.travel()
  await x.tick()
  assert.equal((await x.access()).state,'Exempt')
  assert.equal(x.count('suspendacct'),0)
})

for(const scenario of ['disabled at issue','invalid grace','restore only','existing hold','wrong plan','missing WHM access','revoked access'])
  test('no suspension for '+scenario,async t=>{
    const x=await overdueFixture(t,scenario==='disabled at issue'?{HOSTING_ACCESS:'off'}:
      scenario==='invalid grace'?{HOSTING_GRACE_DAYS:'-1'}:{})
    await x.travel()
    x.f.env.HOSTING_ACCESS='sandbox'
    if(scenario==='missing WHM access')x.mode.noList=true
    if(scenario==='existing hold')x.account.suspended=1
    if(scenario==='wrong plan')x.account.plan='other'
    if(scenario==='restore only')x.f.env.HOSTING_RESTORE_ONLY='true'
    if(scenario==='revoked access')await x.f.owner.call('crm-client-access',{id:x.f.order.id,revision:0,confirm:x.f.body.email,revoke:true})
    await x.tick()
    assert.equal(x.count('suspendacct'),0)
    assert.equal(x.count('unsuspendacct'),0)
  })

test('a reused PayU reference cannot restore hosting or break scheduled processing',async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  await x.tick()
  await x.capture(await x.start(),'success','7001')
  await x.tick()
  assert.equal((await x.service()).bill.payment,'Review')
  assert.equal(x.count('unsuspendacct'),0)
})
test('a late capture during suspension is reconciled after WHM confirmation',async t=>{
  const x=await overdueFixture(t,{HOSTING_GRACE_DAYS:'0'})
  assert.equal(x.b.suspendOn,'2027-02-01')
  await x.travel('2027-01-31T18:29Z')
  const payment=await x.start()
  await x.capture(payment,'failure')
  x.mode.onSuspend=()=>x.capture(payment)
  x.advance(60000)
  await x.tick()
  await x.tick()
  assert.equal(x.count('suspendacct'),1)
  assert.equal(x.count('unsuspendacct'),1)
  assert.equal((await x.access()).state,'Restored')
})
test('restore-only mode permits payment recovery for an existing suspension',async t=>{
  const x=await overdueFixture(t)
  await x.travel()
  await x.tick()
  x.f.env.HOSTING_RESTORE_ONLY='true'
  await x.capture(await x.start())
  await x.tick()
  assert.equal((await x.access()).state,'Restored')
  assert.equal(x.count('unsuspendacct'),1)
})

async function alertsFixture(t,flags={}){
  const x=await overdueFixture(t,flags)
  const {env,visitor,owner,order}=x.f
  const opt=(changes={},status=200)=>visitor.call('client-reminder',{id:order.id,kind:'hosting',
    days:7,email:true,whatsapp:true,billing:true,consent:true,...changes},status)
  const entries=async()=>env.DB.prepare('SELECT * FROM billing_alerts WHERE bill=? ORDER BY updated,event,channel')
    .bind(x.b.id).all().results
  const events=async()=> (await entries()).map(a=>[a.event,a.channel,a.state].join(' · '))
  const crm=async()=>(await owner.call('crm')).rows.find(r=>r.id===order.id).order.client.services[0]
  return {...x,opt,entries,events,crm}
}
test('billing notices run once per opted-in channel with a verified restoration and retained history',async t=>{
  const x=await alertsFixture(t)
  await x.opt()
  await x.travel('2027-02-01T03:29Z')
  await x.tick()
  assert.deepEqual(await x.events(),[])
  x.advance(60000)
  await Promise.all([x.tick(),x.tick()])
  const pair=name=>['Email','WhatsApp'].map(c=>name+' · '+c+' · Simulated')
  assert.deepEqual(await x.events(),pair('Overdue payment'))
  await x.travel('2027-02-05T05:00Z')
  await x.tick()
  assert.equal((await x.entries()).length,2)
  await x.travel('2027-02-06T05:00Z')
  await Promise.all([x.tick(),x.tick()])
  const before=[...pair('Overdue payment'),...pair('Suspension warning')]
  assert.deepEqual(await x.events(),before)
  assert.equal((await x.service()).bill.alerts.length,4)
  await x.travel('2027-02-08T05:00Z')
  await x.tick()
  assert.equal((await x.service()).state,'Suspended')
  const payment=await x.start()
  x.mode.timeout=true
  await x.capture(payment)
  await x.tick()
  assert.equal((await x.service()).state,'Restoring')
  assert.deepEqual(await x.events(),before)
  x.mode.visible=true
  x.advance(310000)
  await Promise.all([x.tick(),x.tick()])
  await x.tick()
  assert.deepEqual(await x.events(),[...before,...pair('Reactivation')])
  const s=await x.service()
  assert.equal(s.recent.length,6)
  assert.equal(s.recent[0].event,'Reactivation')
  assert.equal(s.recent[0].bill,x.b.id)
  assert.deepEqual((await x.crm()).recent,s.recent)
  assert.ok(!JSON.stringify(s).match(/stop_hash|provider_id|recipient|9000000001/))
  assert.equal(x.calls.filter(c=>/resend|facebook/.test(c.url)).length,0)
})

test('billing opt-in is separate from the existing renewal reminder and requires a channel',async t=>{
  const x=await alertsFixture(t)
  await x.opt({email:false,whatsapp:false},400)
  await x.opt({consent:false},400)
  await x.opt({billing:undefined})
  await x.travel('2027-02-01T05:00Z')
  await x.tick()
  assert.deepEqual(await x.events(),[])
  await x.opt({whatsapp:false})
  await x.tick()
  assert.deepEqual(await x.events(),['Overdue payment · Email · Simulated'])
  await x.opt({email:false,whatsapp:false,billing:false,days:0})
  await x.travel('2027-02-06T05:00Z')
  await x.tick()
  assert.equal((await x.entries()).length,1)
})
test('billing reminders defer after a recent renewal reminder and skip stale notices',async t=>{
  const x=await alertsFixture(t)
  await x.opt()
  await x.travel('2027-01-31T12:15Z')
  await x.tick()
  assert.equal((await x.service()).bill.alerts.length,2)
  await x.travel('2027-02-01T04:00Z')
  await x.tick()
  assert.ok((await x.events()).every(s=>s.endsWith('Deferred')))
  assert.equal((await x.entries()).length,2)
  await x.travel('2027-02-01T12:15Z')
  await x.tick()
  assert.ok((await x.events()).every(s=>s.endsWith('Simulated')))
  await x.travel('2027-02-09T05:00Z')
  await x.tick()
  assert.equal((await x.entries()).length,2)
})
test('billing warnings take precedence over an overlapping reminder with a short grace period',async t=>{
  const x=await alertsFixture(t,{HOSTING_GRACE_DAYS:'0'})
  await x.opt()
  await x.travel('2027-01-31T05:00Z')
  await x.tick()
  const alerts=(await x.service()).bill.alerts
  assert.equal(alerts.length,2)
  assert.ok(alerts.every(a=>a.event==='Suspension warning'))
})
for(const reason of ['exempt','restore only','revoked','pending','disputed','paid','changed date'])
  test('billing warning suppressed for '+reason,async t=>{
    const x=await alertsFixture(t)
    await x.opt()
    await x.travel('2027-02-06T05:00Z')
    if(reason==='exempt')await x.f.owner.call('crm-client-exempt',{...x.pay,revision:0})
    if(reason==='restore only')x.f.env.HOSTING_RESTORE_ONLY='true'
    if(reason==='revoked')await x.f.owner.call('crm-client-access',{id:x.f.order.id,revision:0,confirm:x.f.body.email,revoke:true})
    if(reason==='pending')await x.start()
    if(reason==='disputed')await x.capture(await x.start(),'success','7712','1.00')
    if(reason==='paid')await x.capture(await x.start())
    if(reason==='changed date')await x.f.owner.call('crm-client-service',{...x.change,serviceRevision:2,renewal:'2027-03-25'})
    await x.tick()
    assert.deepEqual(await x.events(),[])
  })
test('billing history honours signed delivery receipts, email unsubscribe and WhatsApp STOP',async t=>{
  const x=await alertsFixture(t)
  await x.opt()
  await x.travel('2027-02-01T05:00Z')
  await x.tick()
  const {env}=x.f
  const token=randomBytes(32).toString('hex')
  await env.DB.prepare("UPDATE billing_alerts SET stop_hash=? WHERE channel='Email'").bind(createHash('sha256').update(token).digest('hex')).run()
  assert.equal((await worker.fetch(new Request('https://studio.test/follow-up/unsubscribe/'+token,{method:'POST'}),env)).status,200)
  await env.DB.prepare("UPDATE billing_alerts SET provider_id='mock-39',state='Accepted' WHERE channel='WhatsApp'").bind().run()
  Object.assign(env,{WA_APP_SECRET:'fixture',WA_PHONE_ID:'12345'})
  const data=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'12345'},
    messages:[{from:'91'+x.f.body.phone,text:{body:'STOP'}}],statuses:[{id:'mock-39',status:'delivered'}]}}]}]})
  const event=secret=>worker.fetch(new Request('https://studio.test/api/whatsapp/events',{method:'POST',body:data,headers:{
    'X-Hub-Signature-256':'sha256='+createHmac('sha256',secret).update(data).digest('hex')}}),env)
  assert.equal((await event('bad')).status,403)
  assert.equal((await x.entries())[1].state,'Accepted')
  assert.equal((await event('fixture')).status,200)
  assert.equal((await x.entries())[1].state,'Delivered')
  await x.travel('2027-02-06T05:00Z')
  await x.tick()
  assert.deepEqual((await x.entries()).slice(2).map(r=>r.state),['Unsubscribed','Unsubscribed'])
})
test('billing notices cannot confirm a separate security hold or an ambiguous delivery',async t=>{
  const x=await alertsFixture(t)
  await x.opt()
  await x.travel('2027-02-01T05:00Z')
  await x.tick()
  await x.f.env.DB.prepare("UPDATE billing_alerts SET state='Sending'").bind().run()
  x.advance(901000)
  await x.tick()
  assert.deepEqual((await x.entries()).map(a=>a.state),['Unknown','Unknown'])
  await x.travel('2027-02-08T05:00Z')
  await x.tick()
  x.hold.is_locked=1
  await x.capture(await x.start())
  await x.tick()
  assert.equal((await x.access()).state,'Review')
  assert.equal((await x.entries()).length,2)
})

test('deferred billing messages are cancelled when payment starts or opt-in is withdrawn',async t=>{
  const x=await alertsFixture(t)
  await x.opt()
  await x.travel('2027-01-31T11:00Z')
  await x.tick()
  await x.travel('2027-02-01T05:00Z')
  await x.tick()
  assert.deepEqual((await x.entries()).map(a=>a.state),['Deferred','Deferred'])
  await x.opt({whatsapp:false})
  await x.tick()
  assert.deepEqual((await x.entries()).map(a=>a.state),['Deferred','Cancelled'])
  await x.start()
  await x.tick()
  assert.deepEqual((await x.entries()).map(a=>a.state),['Cancelled','Cancelled'])
})

test('overdue domain invoices only get a payment reminder, never a hosting warning',async t=>{
  let now=Date.parse('2027-01-03T05:00Z')
  t.mock.method(Date,'now',()=>now)
  const mock=t.mock.method(globalThis,'fetch',()=>{throw Error('no external delivery')})
  const setup=await shop(),{owner,visitor,env}=setup
  const body=checkoutInput('preview',{items:[{key:'domains'}],term:'annual',code:'',registration:previewDomain})
  const {id}=await visitor.call('checkout',body)
  await visitor.call('order-simulate',{id,ticket:body.ticket,attempt:1,outcome:'Paid'})
  await owner.call('crm-register',{...approval,id})
  await activateRenewals(setup,body,id,'2027-01-10','domain')
  await visitor.call('client-reminder',{id,kind:'domain',days:1,email:true,billing:true,consent:true})
  for(const day of [11,12,16]){
    now=Date.parse('2027-01-'+day+'T05:00Z')
    await worker.scheduled({},env)
  }
  assert.deepEqual(env.DB.prepare('SELECT event,channel,state FROM billing_alerts').bind().all().results.map(r=>[r.event,r.channel,r.state]),
    [['Overdue payment','Email','Simulated']])
  assert.equal(mock.mock.calls.length,0)
})

test('reactivation notices wait for contact hours and cannot be requested retroactively',async t=>{
  const x=await alertsFixture(t)
  await x.opt({whatsapp:false})
  await x.travel('2027-02-08T01:30Z')
  await x.tick()
  await x.capture(await x.start())
  await x.tick()
  assert.equal((await x.access()).state,'Restored')
  assert.deepEqual(await x.events(),[])
  x.advance(60000)
  await x.opt()
  x.advance(2*3600000)
  await x.tick()
  assert.deepEqual(await x.events(),['Reactivation · Email · Simulated'])
})

test('owner billing restricts both reports to the owner and validates periods and pagination',async()=>{
  const {owner,visitor,env}=await shop()
  for(const op of ['crm-billing','crm-billing-history'])await visitor.call(op,{},401)
  await visitor.join()
  for(const op of ['crm-billing','crm-billing-history'])await visitor.call(op,{},403)
  await owner.call('crm-billing',{days:365},400)
  await owner.call('crm-billing-history',{page:-1},400)
  const empty=await owner.call('crm-billing',{channel:'live'})
  assert.equal(empty.channel,'preview')
  assert.equal(empty.revenue.total,0)
  assert.deepEqual(empty.overdue,[])
  env.HUB_LIVE='true'
  await owner.call('crm-billing',{},503)
})

test('owner billing counts verified live captures once at IST midnight and isolates test orders',async t=>{
  const now=Date.parse('2027-01-07T19:10Z'),start=Date.parse('2027-01-01T18:30Z')
  t.mock.method(Date,'now',()=>now)
  const {env,owner}=await shop()
  Object.assign(env,{HUB_LIVE:'true',PAYU_MODE:'live'})
  const run=(sql,...args)=>env.DB.prepare(sql).bind(...args).run()
  const seed=(id,checked,channel='live',payment='Paid',ref=id)=>{
    run("INSERT INTO inquiries VALUES(?, 'Test','buyer@example.test','Hosting','Normal',?,?,'live','New')",id,id,checked)
    run("INSERT INTO shop_orders VALUES(?,?,?,?,'','{}',10001,?,'Ready',0,?)",id,id,id,channel,payment,checked)
    run("INSERT INTO payment_attempts VALUES(?,?,1,'Paid',?,?,?)",id,id,ref,checked,checked)
  }
  seed('first',start)
  seed('last',now)
  seed('previous',start-1)
  seed('future',now+1)
  seed('old',start-7*86400000-1)
  seed('fake',now,'preview')
  seed('test',now,'sandbox')
  seed('dispute',now,'live','Review')
  seed('unverified',now,'live','Paid',null)
  seed('older',now)
  run("INSERT INTO payment_attempts VALUES('next','older',2,'Pending',NULL,?,NULL)",now)
  const r=await owner.call('crm-billing',{days:7,channel:'preview'})
  assert.equal(r.channel,'live')
  assert.deepEqual(r.revenue,{days:7,from:'2027-01-02',total:20002,previous:10001,renewals:0})
  assert.deepEqual(r.payments.map(p=>p.lead),['last','first'])
  assert.equal((await owner.call('crm-billing',{days:90})).revenue.total,40004)
})

test('owner billing reads the current service window without creating invoices or exposing stale terms',async t=>{
  const x=await overdueFixture(t)
  const {owner,order,env}=x.f
  const snapshot=()=>owner.call('crm-billing')
  const run=(sql,...args)=>env.DB.prepare(sql).bind(...args).run()
  assert.equal((await snapshot()).upcoming[0].bill,x.b.id)
  const change=date=>run("UPDATE client_services SET renewal=? WHERE lead=?",date,order.id)
  change('2027-02-20')
  assert.equal((await snapshot()).upcoming.length,0)
  change('2027-02-19')
  const report=await snapshot()
  assert.equal(report.upcoming[0].payment,'Unbilled')
  assert.equal(report.upcoming[0].bill,null)
  assert.equal(env.DB.prepare('SELECT count(*) n FROM renewal_bills').bind().first().n,1)
  change(x.b.due)
  await x.travel('2027-01-31T18:29:59Z')
  assert.equal((await snapshot()).upcoming.length,1)
  x.advance(1000)
  assert.equal((await snapshot()).overdueTotal,x.b.total)
  run("UPDATE client_services SET hostname='changed.example.test' WHERE lead=?",order.id)
  assert.equal((await snapshot()).overdueTotal,0)
  assert.equal((await snapshot()).checks[0].payment,'Unbilled')
})

test('owner billing follows reminders, verified suspension, payment retries and reactivation across cycles',async t=>{
  const x=await alertsFixture(t)
  const {owner,order,env}=x.f
  const snapshot=()=>owner.call('crm-billing')
  const history=page=>owner.call('crm-billing-history',{page})
  await x.opt()
  for(const d of ['01','06','08']){
    await x.travel('2027-02-'+d+'T05:00Z')
    await x.tick()
  }
  const r=await snapshot()
  assert.equal(r.channel,'sandbox')
  assert.equal(r.suspended[0].lead,order.id)
  assert.equal(r.overdueTotal,x.b.total)
  const failed=await x.start()
  assert.equal((await snapshot()).overdueTotal,0)
  assert.equal((await snapshot()).checks[0].payment,'Pending')
  await x.capture(failed,'failure')
  assert.equal((await snapshot()).overdueTotal,x.b.total)
  const retry=await x.start(1)
  await x.capture(retry,'success','7713')
  await x.capture(retry,'success','7713')
  const paid=await snapshot()
  assert.equal(paid.revenue.total,order.total+x.b.total)
  assert.equal(paid.revenue.renewals,x.b.total)
  assert.equal(paid.suspended.length,1)
  assert.equal(paid.overdueTotal,0)
  await x.tick()
  await x.tick()
  const done=await snapshot()
  assert.equal(done.suspended.length+done.overdue.length+done.checks.length,0)
  const page=await history(0)
  for(const state of ['Suspended','Restored'])assert.ok(page.events.some(e=>e.event==='Hosting access'&&e.state===state))
  for(const event of ['Hosting setup','Hosting renewal','Overdue payment · Email','Suspension warning · WhatsApp','Reactivation · Email'])
    assert.ok(page.events.some(e=>e.event===event),event)
  assert.ok(page.events.every((e,i)=>!i||e.stamp<=page.events[i-1].stamp))
  assert.ok(!JSON.stringify([r,page]).match(/recipient|provider_id|marker|challenge|stop_hash|9000000001|@/))
  for(let i=0;i<5;i++){
    const bill='past-'+i
    env.DB.prepare("INSERT INTO renewal_bills VALUES(?,?,'hosting',?,'old.example.test','1 year',100,?)")
      .bind(bill,order.id,'2026-01-0'+(i+1),i+1).run()
    env.DB.prepare("INSERT INTO renewal_alerts VALUES(?,'Email','never@example.test',1,'Simulated',?,NULL,NULL)").bind(bill,i+1).run()
  }
  const first=await history(0),next=await history(1)
  assert.equal(first.more,true)
  assert.equal(next.more,false)
  assert.equal(first.events.length+next.events.length,page.events.length+5)
  assert.equal(next.events.at(-1).ref,'past-0')
  assert.equal(x.count('unsuspendacct'),1)
})

test('owner billing tracks the registered domain until its new expiry is confirmed',async t=>{
  const f=await registrarRenewal(t)
  const bills=()=>f.owner.call('crm-billing')
  const report=await bills()
  assert.equal(report.upcoming.length,1)
  assert.equal(report.upcoming[0].kind,'domain')
  assert.equal(report.upcoming[0].payment,'Paid')
  assert.equal(report.revenue.renewals,69900)
  assert.equal(report.overdueTotal,0)
  assert.equal(f.writes.length,0)
  await f.tick()
  f.advance()
  f.expiry(Date.parse('2028-01-10T04:00Z')/1000)
  await f.tick()
  assert.equal((await bills()).upcoming.length,0)
  const history=await f.owner.call('crm-billing-history')
  assert.ok(history.events.some(e=>e.event==='Domain renewal'&&e.state==='Completed'))
})

test('owner billing records both completed jobs from a single domain and hosting purchase',async t=>{
  const {f,tick,capture}=await registrationFixture(t,{bundle:true})
  await capture()
  await tick()
  await tick()
  const {events}=await f.owner.call('crm-billing-history')
  const registration=events.find(e=>e.event==='Domain registration')
  assert.equal(registration.state,'Completed')
  assert.ok(events.some(e=>e.event==='Hosting setup'&&e.ref===registration.ref))
  const {payments}=await f.owner.call('crm-billing')
  assert.equal(payments.filter(p=>p.lead===registration.ref).length,1)
})

test('v41 private demo sessions expire and cannot open customer or owner APIs',async t=>{
  const {pbkdf2Sync}=await import('node:crypto')
  let now=Date.now()
  t.mock.method(Date,'now',()=>now)
  const {env,visitor,owner}=await shop()
  const users={}
  await visitor.call('demo-login',{},404)
  for(const role of ['Owner','Client','Partner','CRM','Billing']){
    const id=role.toLowerCase()+'.demo',password=crypto.randomUUID(),salt=crypto.randomUUID()
    users[id]={role,salt,hash:pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')}
    env.VH_DEMO_USERS=JSON.stringify(users)
    await visitor.call('demo-login',{id,password:'wrong'},401)
    const answer=await visitor.call('demo-login',{id,password,role:'Owner'})
    assert.equal(answer.role,role)
    const {token}=answer
    assert.equal((await visitor.call('demo-session',{token})).role,role)
    for(const op of ['crm','crm-billing','client-dashboard'])await visitor.call(op,{token},401)
    assert.equal((await visitor.call('dashboard',{token})).user,null)
    await visitor.call('demo-end',{token})
    await visitor.call('demo-session',{token},401)
    const session=await visitor.call('demo-login',{id,password})
    now+=3600001
    await visitor.call('demo-session',{token:session.token},401)
  }
  env.HUB_LIVE='true'
  await owner.call('demo-login',{},404)
})

test('v41 direct enquiries cover contact and partner topics without outbound delivery',async t=>{
  const {owner,visitor}=await shop()
  t.mock.method(globalThis,'fetch',()=>{throw Error('Unexpected delivery')})
  for(const topic of ['support','partners','careers','access']){
    const body={name:'Sample applicant',source:'Contact',email:'hello@example.test',topic,mode:'test',message:'Please help with '+topic}
    await visitor.call('enquire',body,400)
    const {id}=await visitor.call('enquire',{...body,consent:true})
    assert.match(id,/^E-/)
  }
  const snapshot=await owner.call('crm')
  assert.equal(snapshot.rows.length,4)
  assert.equal(snapshot.messages.entries.length,0)
})

test('v49 explicit email rate rejection permits only one delayed attempt and rechecks consent',async t=>{
  const {schedule,tick,history,owner,id,requests}=await messagingTest(t,true)
  globalThis.fetch.mock.mockImplementation(async()=>new Response('',{status:429}))
  await schedule()
  await tick(15)
  assert.equal((await history())[0].state,'Scheduled')
  await tick(19)
  assert.equal(globalThis.fetch.mock.callCount(),1)
  await tick(20)
  await tick(26)
  assert.equal(globalThis.fetch.mock.callCount(),2)
  assert.equal((await history())[0].state,'Failed')
  await schedule({when:'2027-01-09T10:00'})
  await tick(2880)
  await owner.call('login',owner.details)
  const message=(await history())[0]
  await owner.call('crm-cancel',{id,message:message.id})
  await tick(2886)
  assert.equal((await history())[0].state,'Cancelled')
  assert.equal(globalThis.fetch.mock.callCount(),3)
  assert.equal(requests.length,0)
})

test('v49 nameserver and DNS review cannot initiate registrar writes',async t=>{
  const {f,view,tick,capture,writes}=await registrationFixture(t)
  await capture()
  await tick()
  const order=await view()
  const ns={id:order.id,kind:'domain',type:'Nameservers',action:'estimate',ns1:'ns1.sample.in',ns2:'ns2.sample.in'}
  const send=(body,status=200)=>f.visitor.call('client-change',body,status)
  await send({...ns,ns2:ns.ns1},400)
  await send({...ns,ns2:'https://ns2.sample.in'},400)
  const {review}=await send(ns)
  const submit={...ns,action:'submit',confirm:order.id,review,consent:true}
  await send({...submit,ns2:'ns3.sample.in'},409)
  await send(submit)
  const dns={...ns,type:'DNS',record:'CNAME',name:'www',value:'origin.sample.in',ttl:300}
  await send({...dns,name:'@'},400)
  await send(dns)
  assert.equal((await send({id:order.id,kind:'domain'})).history[0].phase,'Requested')
  assert.equal(writes.length,1)
})

for(const [term,amounts,label,next] of [
  ['annual',[199000,399000,799000],'1 year','2028-01-10'],
  ['monthly',[19900,39900,79900],'1 month','2027-02-10']
])
test('all three '+term+' shared plans keep their price through checkout, failed renewal and recovery',async t=>{
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected provider call')})
  t.mock.method(Date,'now',()=>Date.parse('2027-01-03T05:00Z'))
  for(const [tier,expected] of amounts.entries()){
    const setup=await shop(),{visitor,owner}=setup
    const body=checkoutInput('preview',{...buyCart,term,items:[{key:'shared',tier}]})
    const {id,attempt,total}=await visitor.call('checkout',body)
    assert.equal(total,expected)
    await visitor.call('order-simulate',{id,ticket:body.ticket,attempt,outcome:'Paid'})
    const {pay,get,service}=await activateRenewals(setup,body,id)
    assert.equal(pay.total,expected)
    assert.equal((await get()).bill.term,label)
    await visitor.call('client-renew',pay)
    await visitor.call('client-renew',{...pay,attempt:1,outcome:'Failed'})
    await visitor.call('client-renew',{...pay,attempt:1})
    await visitor.call('client-renew',{...pay,attempt:2,outcome:'Paid'})
    await visitor.call('client-renew',{...pay,attempt:2,outcome:'Paid'},409)
    assert.equal((await get()).bill.payment,'Paid')
    await owner.call('crm-order',{id:pay.bill,revision:0,action:'In progress',orderRevision:0})
    await owner.call('crm-client-service',{...service,serviceRevision:1,renewal:next})
    await owner.call('crm-order',{id:pay.bill,revision:0,action:'Completed',orderRevision:1})
    const renewed=await get()
    assert.equal(renewed.renewal,next)
    // The next month falls within the existing 60-day invoice window.
    if(term==='monthly'){
      assert.notEqual(renewed.bill.id,pay.bill)
      assert.equal(renewed.bill.due,next)
      assert.equal(renewed.bill.total,expected)
      assert.equal(renewed.bill.attempt,0)
      assert.equal(renewed.bill.payment,'Due')
      assert.equal((await get()).bill.id,renewed.bill.id)
    }else assert.equal(renewed.bill,undefined)
  }
  assert.equal(network.mock.calls.length,0)
})
