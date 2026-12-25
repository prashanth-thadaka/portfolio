// All money is stored in paise. Only an owner can post a quotation or record an external payout.
const enc = (s) => new TextEncoder().encode(s)
const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('')
const key = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)))
const digest = async (s) => hex(await crypto.subtle.digest('SHA-256', enc(s)))
async function passwordHash(text, salt) {
  const secret = await crypto.subtle.importKey('raw', enc(text), 'PBKDF2', false, ['deriveBits'])
  return hex(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: enc(salt), iterations: 100000 },
      secret,
      256,
    ),
  )
}
const commission = (paise) => Math.floor((paise * 30 + 50) / 100)
const stages = {
  Submitted: ['Contacted', 'Quoted', 'Closed'],
  Contacted: ['Quoted', 'Closed'],
  Quoted: ['Quoted', 'Approved', 'Closed'],
  Approved: ['Paid'],
  Paid: [],
  Closed: [],
}
const services = [
  'Website design',
  'Hosting',
  'Domain services',
  'Software development',
  'SEO & marketing',
  'Branding',
  'AI & automation',
  'Email & security',
  'Other',
]
const reply = (payload, status = 200, cookie) =>
  Response.json(payload, {
    status,
    headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) },
  })
const fail = (error, status = 400) => reply({ error }, status)
const text = (v, max, min = 1) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max ? v.trim() : ''
const email = (v) => {
  const addr = text(v, 140).toLowerCase()
  return /^[a-z0-9._+-]+@[a-z0-9-]+\.test$/.test(addr) ? addr : ''
}
function decorate(row) {
  const trail = JSON.parse(row.history).sort((a, b) => b.revision - a.revision)
  const current = trail[0] || { stage: 'Submitted', revision: 0, quote: 0, created: row.submitted }
  delete row.history
  return { ...row, ...current, commission: commission(current.quote), trail }
}
export async function handle(request, env, ctx) {
  const url = new URL(request.url),
    op = url.pathname.split('/').at(-1)
  if (
    request.method !== 'POST' ||
    !request.headers.get('content-type')?.startsWith('application/json') ||
    (request.headers.get('origin') && request.headers.get('origin') !== url.origin) ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return fail('Invalid request.', 403)
  const maxBody=['client-files','crm-files'].includes(op)?720000:['client-ticket','crm-ticket'].includes(op)?48000:6000
  if (+request.headers.get('content-length') > maxBody) return fail('Shorten the message.')
  const reader=request.body?.getReader(),decoder=new TextDecoder()
  let raw='',size=0,data
  while(reader){
    const {done,value}=await reader.read()
    if(done)break
    size+=value.length
    if(size>maxBody){await reader.cancel();return fail('Shorten the message.')}
    raw+=decoder.decode(value,{stream:true})
  }
  try{data=JSON.parse(raw+decoder.decode())}catch{return fail('Check the form.')}
  if (!data || typeof data !== 'object') return fail('Check the form.')
  const db = env.DB,
    q = (sql, ...args) => db.prepare(sql).bind(...args),
    now = Date.now()
  if(['public-service','partner-click','help-vote'].includes(op))return publicDesk(op,request,env,q,now,data)
  if(op==='shared-plan')return sharedPlan(request,env,q,now,data)
  if(op==='journey')return journeyCount(request,env,q,now,data)
  if(op.startsWith('demo-'))return productionBuild?fail('Unknown action.',404):demoSession(op,request,data,env,q,now)
  if(op==='account-code')return requestCode(request,env,q,now,data,ctx)
  if (op==='registrant-profile')return registrantProfile(request,env,q,now,data)
  if (op.startsWith('client-'))return clientApi(op,request,env,q,now,data)
  if (op==='checkout-options') return checkoutOptions(request,env,q,now,data)
  if (['checkout','order-status','order-simulate','order-retry'].includes(op))
    return customerOrders(op,request,env,q,now,data)
  if (op === 'domain-check') return checkDomain(request,env,q,now,data)
  if (op === 'intake') return reply({mode:await intakeMode(env,q),registrar:env.RC_MODE||'preview'})
  if (op === 'request-status') return requestStatus(request,env,q,now,data)
  if (op === 'enquire') return captureInquiry(request,env,q,now,data,true)
  if (op === 'inquiry') return captureInquiry(request,env,q,now,data)
  const token = await digest(
    request.headers.get('cookie')?.match(/(?:^|;\s*)vhPartner=([a-f0-9]{64})\b/)?.[1] || '',
  )
  const cookie = (v) =>
    `vhPartner=${v}; Path=/; Max-Age=${v ? 43200 : 0}; SameSite=Lax; HttpOnly${url.protocol === 'https:' ? '; Secure' : ''}`
  let viewer = await q(
    'SELECT id,name,email,created FROM partners JOIN sessions ON id=partner WHERE expires>? AND token=?',
    now,
    token,
  ).first()
  const live=env.HUB_LIVE==='true'
  const grant=viewer&&staffGrant(env,viewer.id)
  if(grant&&(productionBuild||env.VH_STAFF)){
    const bound=await q('SELECT binding,password_hash FROM staff_sessions JOIN partners ON partners.id=? WHERE token=?',viewer.id,token).first()
    if(!bound||bound.binding!==await staffBinding(bound,grant))viewer=null
  }
  if (['register', 'login', 'recover'].includes(op)) {
    if(!await intakeLimit(request,q,now,'partner-auth',30))return fail('Too many attempts. Try again later.',429)
    const loginId =
      op === 'login' && /^VH-[A-Fa-f0-9]{12}$/i.test(data.email) ? data.email.toUpperCase() : null
    const addr = loginId || identityEmail(data.email,clientChannel(env))
    if (!addr) return fail(live?'Check your email address.':'Use a fictional address such as alex@example.test.')
    if (typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 128)
      return fail('Use a password of 12 to 128 characters.')
    const slot = Math.floor(now / 600000)
    const bucket = await digest([request.headers.get('cf-connecting-ip') || 'local', addr, slot].join('|'))
    const rate = await q(
      'INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET counter=counter+1 RETURNING counter',
      bucket,
      now + 600000,
    ).first()
    if (rate.counter > 12) return fail('Too many attempts. Try again in ten minutes.', 429)
    const member = await q(
      loginId ? 'SELECT * FROM partners WHERE id=?' : 'SELECT * FROM partners WHERE email=?',
      addr,
    ).first()
    const id = member?.id || 'VH-' + key(6).toUpperCase()
    const pw = await passwordHash(data.password, id)
    const access=staffGrant(env,id)
    const protectedStaff=access&&(productionBuild||env.VH_STAFF)
    if(productionBuild&&op!=='login'&&!await consumeCode(q,now,addr,op==='register'?'partner':'recover',data.recovery))
      return fail('Check your verification code or request a new one.',401)
    let recovery
    if (op === 'login') {
      if (data.admin === true && (!member || !access || member.password_hash !== pw))
        return fail('Check your owner ID and password. Admin access is restricted to the site owner.', 403)
      if (!member || member.password_hash !== pw) return fail('Check your email and password.', 401)
      if(protectedStaff&&!await staffFactor(q,id,access.secret,data.otp,now))
        return fail('Enter a current authenticator code on the admin sign-in page.',401)
    } else {
      recovery = key(16)
      const proof = await digest(recovery)
      if (op === 'register') {
        if (!text(data.name, 64, 2)) return fail('Enter your name.')
        if (member) return fail('This address is registered. Please sign in.', 409)
        const result = await q(
          'INSERT OR IGNORE INTO partners VALUES(?,?,?,?,?,?)',
          id,
          data.name.trim(),
          addr,
          pw,
          proof,
          now,
        ).run()
        if (!result.meta.changes) return fail('That account could not be created. Try signing in.', 409)
      } else {
        const old = productionBuild?member?.recovery_hash:await digest(text(data.recovery, 32, 32))
        if (!member || old !== member.recovery_hash) return fail('Check the email and recovery key.')
        const updated = await q(
          'UPDATE partners SET password_hash=?,recovery_hash=? WHERE id=? AND recovery_hash=?',
          pw,
          proof,
          id,
          old,
        ).run()
        if (!updated.meta.changes) return fail('Recovery key has already been used.')
        await q('DELETE FROM sessions WHERE partner=?', id).run()
      }
    }
    if((productionBuild||protectedStaff)&&op!=='login')return reply({id,signIn:true})
    const sid = key(), sessionToken=await digest(sid)
    await db.batch([
      q('DELETE FROM sessions WHERE expires<=? OR token=?', now, token),
      q('DELETE FROM attempts WHERE expires<=?', now),
      q('INSERT INTO sessions VALUES(?,?,?)',sessionToken,id,now+(protectedStaff?28800000:43200000)),
      ...protectedStaff?[q('INSERT INTO staff_sessions VALUES(?,?)',sessionToken,await staffBinding(member,access)),recordAccess(q,id,'staff-login')]:[],
    ])
    return reply({ id, recovery }, 200, cookie(sid))
  }
  if (op === 'logout') {
    await q('DELETE FROM sessions WHERE token=?', token).run()
    return reply({}, 200, cookie(''))
  }
  if (op==='crm' || op.startsWith('crm-')) {
    if(viewer&&grant&&['Owner','Admin','Support'].includes(grant.role)&&['crm-ticket','crm-tickets'].includes(op))
      return ticketDesk(op,request,env,q,now,data,{...grant,id:viewer.id})
    if(viewer&&grant&&['Owner','Admin','Support'].includes(grant.role)&&op==='crm-files')return privateFile(request,env,q,now,data,{...grant,id:viewer.id})
    if(viewer&&grant?.role==='Owner'){
      if(op==='crm-success')return successDesk(request,env,q,now,data,viewer)
      if(op==='crm-documents')return ownerDocuments(env,q,now,data,viewer)
      if(op==='crm-monitor')return monitorAction(env,q,now,data,viewer,false)
      if(op==='crm-care')return careDesk(request,env,q,now,data,viewer,false)
      if(op==='crm-projects')return projectDesk(request,env,q,now,data,viewer)
      if(op==='crm-launch')return launchDesk(request,env,q,now,data,viewer)
      if(op==='crm-content')return contentDesk(request,env,q,now,data,viewer)
      if(op==='crm-suppliers')return supplierDesk(request,env,q,now,data,viewer)
    }
    if(viewer&&grant?.role==='Owner'&&op==='crm-business')return businessDesk(request,env,q,now,data,viewer)
    if(viewer&&grant?.role==='Owner'&&op==='crm-finance')return financeDesk(request,env,q,now,data,viewer)
    if(viewer&&grant?.role==='Owner'&&op==='crm-operations')return operations(request,env,q,now,data,viewer)
    if(viewer&&grant&&grant.role!=='Owner')return staffDesk(op,data,q,now,env,viewer,grant)
    const hosted = !productionBuild && !viewer && !env.OWNER_PARTNER_ID && await hostedSalesOwner(request)
    if (!hosted && (!viewer || viewer.id!==env.OWNER_PARTNER_ID))
      return fail('Owner access required.',viewer?403:401)
    const result=await salesApi(op,data,q,now,env,hosted)
    if(result.ok&&viewer&&op!=='crm'&&!['crm-billing','crm-history','crm-billing-history'].includes(op))
      await recordAccess(q,viewer.id,op,/^[A-Z]-[A-F0-9]{12}$/.test(data.id)?data.id:'').run()
    return result
  }
  if (!viewer)
    return op === 'dashboard' ? reply({ user: null }) : fail('Your session ended. Sign in again.', 401)
  if(op==='partner-links')return partnerLinks(request,env,q,now,data,viewer)
  const owner = viewer.id === env.OWNER_PARTNER_ID
  if (op === 'inbox' || op === 'triage') {
    if (!owner) return fail('Owner access required.',403)
    if (op === 'inbox') {
      const {results} = await q(`SELECT * FROM inquiries ORDER BY
        CASE status WHEN 'New' THEN 0 WHEN 'Contacted' THEN 1 ELSE 2 END,
        CASE priority WHEN 'High' THEN 0 WHEN 'Normal' THEN 1 ELSE 2 END, consent_at DESC`).all()
      return reply({results})
    }
    const {id,status} = data
    if (!text(id,14) || !['New','Contacted','Closed','Delete'].includes(status))
      return fail('Check the request and status.')
    const change = status === 'Delete'
      ? await q('DELETE FROM inquiries WHERE id=? AND NOT EXISTS(SELECT 1 FROM shop_orders WHERE shop_orders.id=inquiries.id)',id).run()
      : await q('UPDATE inquiries SET status=? WHERE id=?',status,id).run()
    return change.meta.changes ? reply({ok:true}) : fail('Request not found.',404)
  }
  if (op === 'dashboard') {
    const management = owner && data.manage === true
    const sql = `SELECT leads.*,partners.name AS referrer,
 (SELECT json_group_array(json_object('stage',stage,'revision',revision,'quote',quote,'created',created,'note',note,'receipt',receipt)) FROM events WHERE lead=leads.id) AS history
 FROM leads JOIN partners ON leads.partner=partners.id ${management ? '' : 'WHERE partner=?'} ORDER BY submitted DESC`
    const { results } = await q(sql, ...(management ? [] : [viewer.id])).all()
    return reply({ live,user: { ...viewer, owner }, leads: results.map(decorate), services, management })
  }
  if (op === 'submit') {
    const client = text(data.client, 90, 2),
      brief = text(data.brief, 800, 10),
      addr = identityEmail(data.email,clientChannel(env))
    if (
      !client ||
      !brief ||
      !services.includes(data.service) ||
      !addr ||
      addr === viewer.email ||
      data.consent !== true
    )
      return fail('Check the client name, separate email address, service, project details and permission.')
    const id = 'L-' + key(5).toUpperCase()
    const added = await q(
      'INSERT OR IGNORE INTO leads VALUES(?,?,?,?,?,?,?)',
      id,
      viewer.id,
      client,
      addr,
      data.service,
      brief,
      now,
    ).run()
    if (!added.meta.changes)
      return fail('That client and service have already been referred. Contact support for help.', 409)
    return reply({ id }, 201)
  }
  if (op !== 'update' || !owner) return fail('Owner access required.', 403)
  const lead = await q('SELECT id FROM leads WHERE id=?', text(data.id, 20)).first()
  if (!lead) return fail('Lead not found.', 404)
  const before = (await q(
    'SELECT revision,stage,quote FROM events WHERE lead=? ORDER BY revision DESC LIMIT 1',
    lead.id,
  ).first()) || { revision: 0, stage: 'Submitted', quote: 0 }
  const stage = data.stage
  if (before.revision !== data.revision || !stages[before.stage].includes(stage))
    return fail('This lead changed or the transition is unavailable. Refresh and review.', 409)
  const amount = stage === 'Quoted' ? data.quote : before.quote
  if (stage === 'Quoted' && (!Number.isSafeInteger(amount) || amount < 100 || amount > 10000000000))
    return fail('Enter a valid quotation in INR.')
  const note = text(data.note, 280)
  if (!note) return fail('Add a short update for the partner.')
  const receipt = stage === 'Paid' ? text(data.receipt, 64, 3).toUpperCase() : null
  if (stage === 'Paid' && (!receipt || !/^[-A-Z0-9_/]+$/.test(receipt)))
    return fail('Add a payment reference using letters, digits, dashes or slashes.')
  const change = await q(
    'INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?,?,?)',
    lead.id,
    before.revision + 1,
    stage,
    amount,
    note,
    receipt,
    viewer.id,
    now,
  ).run()
  if (!change.meta.changes) return fail('Check the payment reference or refresh to see newer changes.', 409)
  return reply({ stage, commission: commission(amount) })
}
