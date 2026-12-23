import assert from 'node:assert/strict'
import test from 'node:test'
import { database } from '../server/db.mjs'
import worker from '../dist/server/index.js'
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
      assert(['#join', '#login', '#recover', '#new', '#manage'].includes(u.hash), u.href)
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
