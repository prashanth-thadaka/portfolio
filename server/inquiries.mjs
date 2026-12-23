async function intakeMode(env, q) {
  if (env.HUB_LIVE !== 'true') return 'test'
  return env.OWNER_PARTNER_ID && await q('SELECT id FROM partners WHERE id=?',env.OWNER_PARTNER_ID).first()
    ? 'live' : 'disabled'
}

async function captureInquiry(request, env, q, now, data) {
  const mode = await intakeMode(env,q)
  if (mode === 'disabled') return fail('Direct requests are unavailable. Open an editable draft.',503)
  const name = text(data.name,70,2)
  const addr = text(data.email,140,5).toLowerCase()
  const plan = hubPlan(data.choices)
  if (!name || /[\x00-\x1f<>]/.test(name) || !plan || data.consent !== true)
    return fail('Check the name, action plan and permission to contact you.')
  if (mode === 'test' && !email(addr)) return fail('Use a fictional email such as alex@example.test.')
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(addr))
    return fail('Enter a valid email address.')
  const bucket = await digest(['hub',request.headers.get('cf-connecting-ip') || 'local',Math.floor(now/600000)].join('|'))
  await q('DELETE FROM attempts WHERE expires<=?',now).run()
  const rate = await q(
    'INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET counter=counter+1 RETURNING counter',
    bucket, now+600000,
  ).first()
  if (rate.counter > 8) return fail('Too many requests. Try again in ten minutes.',429)
  const row = await q(
    `INSERT INTO inquiries(id,name,email,service,priority,brief,consent_at,mode)
     VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(email,brief,mode) DO UPDATE SET id=inquiries.id RETURNING id`,
    'R-'+key(6).toUpperCase(), name, addr, plan.service, plan.urgency, plan.brief, now, mode,
  ).first()
  return reply({ id: row.id })
}
