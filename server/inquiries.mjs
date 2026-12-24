async function intakeMode(env, q) {
  if (env.HUB_LIVE !== 'true') return 'test'
  return env.OWNER_PARTNER_ID && await q('SELECT id FROM partners WHERE id=?',env.OWNER_PARTNER_ID).first()
    ? 'live' : 'disabled'
}

async function captureInquiry(request, env, q, now, data, website=false) {
  const mode = await intakeMode(env,q)
  if (mode === 'disabled') return fail('Direct requests are unavailable. Please retry later.',503)
  const name = text(data.name,website?80:70,2)
  const addr = text(data.email,140,5).toLowerCase()
  const plan = website ? websiteRequest(data,mode,baseBook(env)) : hubPlan(data.choices)
  if (website && !plan) return fail('Check the message and current package prices. Reopen your cart if pricing has changed.')
  if (!name || /[\x00-\x1f<>]/.test(name) || !plan || data.consent !== true)
    return fail('Check the name, action plan and permission to contact you.')
  if (mode === 'test' && !email(addr)) return fail('Use a fictional email such as alex@example.test.')
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(addr))
    return fail('Enter a valid email address.')
  if (!(await intakeLimit(request,q,now,'hub'))) return fail('Too many requests. Try again in ten minutes.',429)
  const registration=website && data.source==='Cart' && data.cart.registration
  if (registration && !await currentDomain(registrar(env,mode),registration))
    return fail('This domain or price could not be confirmed. Return to the cart and check the name again.',409)
  const saveLead=q(
    `INSERT INTO inquiries(id,name,email,service,priority,brief,consent_at,mode)
     VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(email,brief,mode) DO NOTHING`,
    (website?plan.prefix:'R-')+key(6).toUpperCase(), name, addr, plan.service, plan.urgency, plan.brief, now, mode,
  )
  const match=[addr,plan.brief,mode]
  const selectLead='SELECT id FROM inquiries WHERE email=? AND brief=? AND mode=?'
  if (registration) {
    const {domain,years,price,renewal,channel}=registration
    await env.DB.batch([saveLead,q(`INSERT INTO domain_registrations(lead,domain,years,price,renewal,channel,updated)
      VALUES((${selectLead}),?,?,?,?,?,?) ON CONFLICT(lead) DO NOTHING`,...match,domain,years,price,renewal,channel,now)])
  } else await saveLead.run()
  const row=await q(selectLead,...match).first()
  return reply({ id: row.id })
}

async function intakeLimit(request,q,now,action,limit=8) {
  const bucket = await digest([action,request.headers.get('cf-connecting-ip') || 'local',Math.floor(now/600000)].join('|'))
  await q('DELETE FROM attempts WHERE expires<=?',now).run()
  const rate = await q(
    'INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET counter=counter+1 RETURNING counter',
    bucket, now+600000,
  ).first()
  return rate.counter <= limit
}

// Source codes use the original 14-character reference format. All web leads
// remain in the owner's existing inbox and do not grant messaging permission.
function websiteRequest(data,mode,catalog=cartCatalog) {
  const channels = {Cart:'C-', Planner:'P-', Pricing:'T-', Contact:'E-', Website:'W-'}
  const message = text(data.message,2200,3)
  if (mode!==data.mode || !Object.hasOwn(channels,data.source) || !Object.hasOwn(cartCatalog.topics,data.topic) ||
      !message || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(message)) return null
  let service = data.topic, order = ''
  if (data.source==='Cart') {
    if(['partners','access','support','careers'].includes(data.topic))return null
    const result = cartEstimate(catalog,data.cart,mode==='test')
    if (!result || data.summary!==result.summary) return null
    service = result.lines[0].service
    order = result.summary+'\n\n'
  } else if (data.cart || data.summary) return null
  return {
    prefix:channels[data.source],
    service:['host','web','domains'].includes(service)?service:cartCatalog.topics[service],
    urgency:'Normal',
    brief:data.source+' · '+cartCatalog.topics[service]+'\n'+order+'Customer message\n'+message,
  }
}

// Reveal only a public milestone. No contact data, prices, loss reasons or staff notes.
async function requestStatus(request,env,q,now,data) {
  if (!(await intakeLimit(request,q,now,'request-status'))) return fail('Try again in ten minutes.',429)
  const mode = await intakeMode(env,q)
  const missing = () => fail('No matching request. Check your reference and email.',404)
  const id = text(data.id,14).toUpperCase(), addr = text(data.email,140,5).toLowerCase()
  if (mode==='disabled' || !/^[RCPTWE]-[0-9A-F]{12}$/.test(id) || !addr) return missing()
  const row = await q(`SELECT COALESCE((SELECT stage FROM crm_sales WHERE lead=i.id ORDER BY revision DESC LIMIT 1),i.status) stage,
    (SELECT channel || ' · Domain · ' || state FROM domain_registrations WHERE lead=i.id) registration
    FROM inquiries i WHERE i.id=? AND i.email=? AND i.mode=?`,id,addr,mode).first()
  if (!row) return missing()
  const status = {New:'Received',Contacted:'In contact',Qualified:'Under review',Proposal:'Proposal prepared',
    Quoted:'Proposal prepared',Won:'Completed',Lost:'Closed',Closed:'Closed'}[row.stage]
  return reply({status:(status || 'Under review')+(row.registration?' · '+row.registration:'')})
}
