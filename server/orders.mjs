// The first invoice is a one-time INR payment. No quote-only lines or sample rates in live mode.
async function payableCart(input,env,channel) {
  if(!setupSelectionAllowed(baseBook(env),input))return null
  const result=cartEstimate(baseBook(env),input,channel==='preview')
  if (!result || result.lines.some(line=>line.price===null) || result.first<=0) return null
  const r=input.registration
  if (r && (r.channel!==channel || !await currentDomain(registrar(env,channel==='live'?'live':'test'),r)))return null
  return result
}
async function orderResponse(config,o,launch=false,privateAccess=true) {
  const details=publicOrder(o)
  if(privateAccess)details.items=JSON.parse(o.cart).invoiceLines
  if (launch && o.payment==='Pending' && o.channel!=='preview') details.gateway=await hostedPayment(config,o)
  return reply(details)
}
async function startOrder(request,env,q,now,data,ticketHash) {
  const config=await checkoutSettings(request,env,q)
  if (!config || config.channel!==data.channel)return fail('Checkout is unavailable. You can still send an enquiry.',503)
  const {channel}=config
  const name=text(data.name,60,2), addr=text(data.email,140,5).toLowerCase(), phone=text(data.phone,10,10)
  if (!/^[\p{L}][\p{L}\p{M} .'-]+$/u.test(name) || !/^\d{10}$/.test(phone) ||
      !/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(addr) ||
      (channel!=='live' && !email(addr)) || data.consent!==true)
    return fail('Review your name, email, ten-digit phone and checkout consent.')
  const context=text(data.context,1600,0)
  if (context!==data.context || /[\x00-\x09\x0b-\x1f]/.test(context))return fail('Review your project details.')
  const cart=data.cart
  const host=cartHost(cart,data.hostingDomain)
  if(host===null)return fail('Check your hosting domain.')
  if(!validSiteList(baseBook(env),cart,host))return fail('Check website names and plan capacity.')
  const required=channel==='live'||env.VH_REQUIRE_ACCOUNT==='true'
  const account=await clientAuth('client-profile',request,q,now,{},channel)
  if((required||data.authenticated)&&!account)return fail('Sign in again before paying.',401)
  if(account&&addr!==account.email)return fail('Use the verified email for this account.',409)
  const billing=account&&billingFields({...data.billing,name,phone})
  if(required&&!billing)return fail('Complete your billing details before payment.')
  const fingerprint=await digest(JSON.stringify([channel,name,addr,phone,billing||null,cart,context,data.summary,...(data.hostingDomain?[host]:[]),...(data.registrationApproval?[data.registrationApproval]:[])]))
  const id='O-'+ticketHash.slice(0,12).toUpperCase()
  const existing=await lastOrder(q,id)
  if (existing) {
    if(existing.ticket_hash!==ticketHash || existing.fingerprint!==fingerprint)
      return fail('The checkout changed. Check your existing order before starting again.',409)
    return orderResponse(config,existing)
  }
  if((channel==='live'||data.edition!==undefined)&&data.edition!==policyEdition)return fail('Please reopen checkout to review the latest service terms.',409)
  const estimate=await payableCart(cart,env,channel)
  if(estimate&&account&&await overlap(q,channel,addr,cart,host))return fail('This site already has a paid order. Review your service before purchasing again.',409)
  if (!estimate || data.summary!==estimate.summary)
    return fail('Review your selection, prices and domain availability before paying.',409)
  if(required&&estimate.lines.some(l=>l.service==='host')&&!host)return fail('Add a domain or enter your existing domain first.')
  const prices=breakdown(estimate,taxRate(env,channel),cart)
  if(required&&(data.total!==prices.total||data.taxRate!==prices.rate))
    return fail('The total or tax rate changed. Review your cart again.',409)
  const total=prices.total
  const eligible=typeof data.referrer==='string'&&/^VH-[A-F0-9]{12}$/.test(data.referrer)&&await q(
    `SELECT id FROM partners WHERE id=? AND lower(email)<>? AND NOT EXISTS
    (SELECT 1 FROM shop_orders o JOIN inquiries i ON i.id=o.id WHERE i.email=? AND o.channel=? AND o.payment='Paid')`,
    data.referrer,addr,addr,channel).first()
  if(cart.code&&cart.code===env.book?.public.promotion?.code&&env.book.public.promotion.referrals&&!eligible)
    return fail('This promotion needs an eligible first purchase through a partner link.',409)
  const industry=typeof data.industry==='string'&&/^[a-z][a-z0-9-]{0,30}$/.test(data.industry)?data.industry:'other'
  const sales=saleSnapshot(env,cart,estimate,!!eligible,channel,industry)
  if(sales.some(s=>s.below))return fail('This combination requires pricing review. Your cart is saved. Please contact support.',409)
  const rewards=sales.reduce((n,s)=>n+s.commission,0)
  const items=estimate.lines.map(line=>line.label+' · '+cartINR(line.price))
  if (estimate.discount)items.push('Package discount · −'+cartINR(estimate.discount))
  const service=estimate.lines[0].service
  const brief=['Checkout · '+id,estimate.summary,context].filter(Boolean).join('\n\n')
  // Keep only recognised fields, never an arbitrary browser-supplied object.
  const snapshot={invoiceLines:items,items:cart.items.map(({key,tier})=>({key,tier})),term:cart.term,code:cart.code}
  if(cart.registration){
    const {domain,channel,price,renewal,years}=cart.registration
    snapshot.registration={domain,channel,price,renewal,years}
  }
  if(host&&hostItem(cart))snapshot.hostingDomain=host
  if(cart.sites?.length)snapshot.sites=cart.sites
  if(cart.migrate)snapshot.migrate=true
  if(cart.prepaid)snapshot.prepaid=cart.prepaid
  if(env.book?.merchant){
    const {name,address,gst,tax}=env.book.merchant
    snapshot.merchant=env.VH_SANDBOX_SETUP?env.book.merchant:{name,address,gst,tax}
  }
  const statements=[
    q(`INSERT INTO inquiries(id,name,email,service,priority,brief,consent_at,mode)
      VALUES(?,?,?,?,'Normal',?,?,?)`,id,name,addr,service,brief,now,channel==='live'?'live':'test'),
    q(`INSERT INTO shop_orders(id,ticket_hash,fingerprint,channel,phone,cart,total,updated)
      VALUES(?,?,?,?,?,?,?,?)`,id,ticketHash,fingerprint,channel,phone,JSON.stringify(snapshot),total,now),
    q('INSERT INTO payment_attempts(txn,lead,attempt,created) VALUES(?,?,1,?)',txnId(),id,now),
    ...hostingJob(env,q,id,channel,cart,host,now)
  ]
  if(account&&data.edition===policyEdition)statements.push(q('INSERT INTO policy_receipts VALUES(?,?,?,?,?)',id,account.id,policyEdition,JSON.stringify(serviceTerms),now))
  for(const line of sales)statements.push(q('INSERT INTO sale_lines VALUES(?,?,?,?,?,?,?,?,?)',id,line.sku,line.industry,line.net,
    line.cost,line.operations,eligible?line.commission:0,line.recurring,line.supplier))
  if(sales.every(line=>line.cost!==null))
    statements.push(q('INSERT INTO order_costs VALUES(?,?,?)',id,sales.reduce((n,line)=>n+line.cost,0),now))
  if(eligible&&rewards>0){
    statements.push(q(`INSERT OR IGNORE INTO referred_orders(lead,partner,buyer,commission,recorded)
      SELECT ?,id,?,?,? FROM partners WHERE id=? AND lower(email)<>? AND NOT EXISTS
      (SELECT 1 FROM shop_orders o JOIN inquiries i ON i.id=o.id WHERE i.email=? AND o.channel=? AND o.payment='Paid')`,
      id,await digest(channel+':'+addr),rewards,now,data.referrer,addr,addr,channel))
    statements.push(q('INSERT INTO campaign_sales SELECT lead,? FROM referred_orders WHERE lead=?',campaignName(data.campaign),id))
  }
  if(account){
    statements.push(q(`INSERT INTO order_billing(lead,account,billing,prices,created,selection)
      VALUES(?,?,?,?,?,?)`,id,account.id,JSON.stringify(billing||{name,phone}),JSON.stringify(prices),now,await selectionKey(cart,host)))
  }
  if(cart.registration){
    const r=cart.registration
    statements.push(q(`INSERT INTO domain_registrations(lead,domain,years,price,renewal,channel,updated)
      VALUES(?,?,?,?,?,?,?)`,id,r.domain,r.years,r.price,r.renewal,r.channel,now))
  }
  if(data.registrationApproval){
    const r=snapshot.registration
    if(r&&env.book?.costs['domain:'+r.domain.split('.').slice(1).join('.')]?.method==='Manual')
      return fail('This registration requires manual assistance.',409)
    const profile=r&&await checkoutContact(request,env,q,now,r)
    if(!profile||profile.email!==addr||data.registrationApproval.approved!==true||
        data.registrationApproval.proof!==profile.proof)
      return fail('Sign in and review the current registrant and checkout email again.',409)
    statements.push(q(`INSERT INTO registration_jobs(id,channel,proof,consent_at,updated)
      VALUES(?,?,?,?,?)`,id,channel,profile.proof,now,now))
  }
  try {await env.DB.batch(statements)}
  catch {
    const concurrent=await lastOrder(q,id)
    if(concurrent?.ticket_hash===ticketHash && concurrent.fingerprint===fingerprint)
      return orderResponse(config,concurrent)
    return fail('Order could not be saved. Refresh the order status before retrying.',409)
  }
  return orderResponse(config,await lastOrder(q,id),true)
}

async function customerOrders(op,request,env,q,now,data) {
  if(!await intakeLimit(request,q,now,op,['order-status','order-simulate'].includes(op)?30:10))
    return fail('Too many attempts. Try again in ten minutes.',429)
  const ticketHash=typeof data.ticket==='string' && /^[0-9a-f]{64}$/.test(data.ticket)?await digest(data.ticket):''
  if(op==='checkout' && ticketHash)return startOrder(request,env,q,now,data,ticketHash)
  const id=text(data.id,14).toUpperCase()
  const o=/^O-[A-F0-9]{12}$/.test(id)?await lastOrder(q,id):null
  const account=o&&await clientAuth('client-profile',request,q,now,{},o.channel)
  const authorized=account&&o.email===account.email
  const privateAccess=o && (authorized||(!productionBuild&&ticketHash===o.ticket_hash))
  if(o&&o.channel!==clientChannel(env))return fail('Order not available.',404)
  if(!o || (!privateAccess && (op!=='order-status' || o.email!==text(data.email,140).toLowerCase())))
    return fail('No matching order. Check your reference and email.',404)
  const config=payuSettings(env)
  if (op==='order-status') {
    if(privateAccess && data.refresh===true && o.payment==='Pending' && o.channel!=='preview' &&
       o.channel===config?.channel && (!o.checked || now-o.checked>=10000)){
      await applyPayment(env,q,o,await verifiedPayment(config,o))
      return orderResponse(config,await lastOrder(q,id))
    }
    return orderResponse(config,o,false,privateAccess)
  }
  if(o.channel!==config?.channel || data.attempt!==o.attempt) return fail('Order changed. Refresh to continue.',409)
  if(op==='order-simulate' && o.channel==='preview' && o.payment==='Pending' &&
     ['Paid','Failed','Pending'].includes(data.outcome)){
    await applyPayment(env,q,o,{state:data.outcome})
    return orderResponse(config,await lastOrder(q,id))
  }
  if(op==='order-retry' && (o.channel!=='live'||authorized) && o.payment==='Failed' && o.attempt<4 && await checkoutSettings(request,env,q)){
    if(await q("SELECT 1 FROM ledger_entries WHERE lead=? AND kind='Partial'",o.id).first())return fail('A partial payment is on record. Contact billing before paying.',409)
    const estimate=await payableCart(JSON.parse(o.cart),env,o.channel)
    if(o.channel==='live'){
      const billing=await q('SELECT prices FROM order_billing WHERE lead=?',o.id).first()
      if(!billing||JSON.parse(billing.prices).rate!==taxRate(env,o.channel))
        return fail('The invoice needs review before retrying. Contact support with the order reference.',409)
    }
    if(!estimate || Math.round(estimate.first*100)!==o.total)
      return fail('Price or availability changed. Request a fresh review.',409)
    const txn=txnId()
    const [insert]=await env.DB.batch([
      q(`INSERT OR IGNORE INTO payment_attempts(txn,lead,attempt,created)
         SELECT ?,id,?,? FROM shop_orders WHERE id=? AND payment='Failed'
         AND (SELECT MAX(attempt) FROM payment_attempts WHERE lead=?)=?`,txn,o.attempt+1,now,id,id,o.attempt),
      q(`UPDATE shop_orders SET payment='Pending',updated=? WHERE id=? AND payment='Failed'
         AND EXISTS(SELECT 1 FROM payment_attempts WHERE txn=?)`,now,id,txn)
    ])
    if(insert.meta.changes)return orderResponse(config,await lastOrder(q,id),true)
  }
  return fail('Refresh this order before taking another action.',409)
}

const orderTransitions={'Ready':['In progress','On hold'],'In progress':['Completed','On hold'],'On hold':['In progress']}
async function manageOrder(data,env,q,now,before,hosted) {
  const {id}=before
  const o=await lastOrder(q,id)
  if(!o || hosted && o.channel!=='preview')return fail('Order unavailable.',403)
  if(data.action==='verify'){
    const config=payuSettings(env)
    if(config?.channel!==o.channel || o.channel==='preview' || !['Pending','Failed'].includes(o.payment))
      return fail('Check the order and payment configuration.',409)
    const result=await verifiedPayment(config,o)
    if(!result)return fail('PayU has not confirmed this transaction. Check again later.',503)
    await applyPayment(env,q,o,result)
    return reply(publicOrder(await lastOrder(q,id)))
  }
  if (o.payment!=='Paid' || data.orderRevision!==o.revision ||
      !orderTransitions[o.fulfillment]?.includes(data.action))return fail('Payment or order status changed. Refresh first.',409)
  if(data.action==='Completed' && before.registration &&
     before.registration.state!==(o.channel==='preview'?'Simulated':'Registered'))
    return fail('Confirm domain registration before completing this order.',409)
  if(data.action==='Completed' && id.startsWith('R-')){
    const confirmed=await q(`SELECT 1 FROM renewal_bills b JOIN client_services s ON s.lead=b.lead AND s.kind=b.kind
      WHERE b.id=? AND s.renewal>b.due AND s.hostname=b.hostname`,id).first()
    if(!confirmed)return fail('Confirm the new renewal date on the original service first.',409)
  }
  const [updated]=await env.DB.batch([
    q(`UPDATE shop_orders SET fulfillment=?,revision=revision+1,updated=?
      WHERE id=? AND payment='Paid' AND revision=?
      AND NOT EXISTS(SELECT 1 FROM registration_jobs WHERE id=shop_orders.id AND state IN ('Checking','Verifying'))
      AND NOT EXISTS(SELECT 1 FROM service_jobs WHERE id=? AND state IN ('Checking','Verifying'))`,
      data.action,now,id,o.revision,id),
    q(`INSERT OR IGNORE INTO order_updates(lead,revision,status,created)
       SELECT id,revision,fulfillment,updated FROM shop_orders WHERE id=? AND revision=?`,id,o.revision+1),
    q(`UPDATE registration_jobs SET state='Manual',note='Owner managing registration.',updated=?
       WHERE id=? AND state IN ('Queued','Review') AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND fulfillment<>'Ready')`,now,id,id),
    q(`UPDATE service_jobs SET state='Manual',note='Owner managing fulfilment.',updated=?
       WHERE id=? AND state IN ('Queued','Review') AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND fulfillment<>'Ready')`,now,id,id)
  ])
  return updated.meta.changes?reply({id}):fail('Refresh and review the current order.',409)
}

// The catalogue contains invoice totals. A separately approved inclusive tax rate
// splits that amount in paise without adding an extra charge at the gateway.
function taxRate(env,channel){
  if(channel!=='live')return 0
  if(!/^(0|[1-9]\d{0,3}|10000)$/.test(env.VH_TAX_BPS||''))return null
  const rate=Number(env.VH_TAX_BPS)
  return env.book?.approved&&rate!==env.book.merchant.tax?null:rate
}
function breakdown(estimate,rate,cart){
  const total=Math.round(estimate.first*100)
  const net=Math.round(total*10000/(10000+rate))
  return {total,net,rate,tax:total-net,setup:0,term:cart.term,renewal:estimate.recurring*100,
    domainRenewal:(cart.registration?.renewal||0)*100}
}
function cartHost(cart,host){
  const name=cart?.registration?.domain || host || ''
  if(!name)return ''
  const parsed=typeof name==='string'&&parseDomain(name)
  return parsed?.valid&&parsed.name===name&&!name.startsWith('xn--')&&(!host||host===name)?name:null
}
async function selectionKey(cart,host){
  return digest(JSON.stringify([cart.term,cart.items.map(i=>[i.key,i.tier]).sort(),host,cart.registration?.years,...cart.prepaid>1?[cart.prepaid]:[],...cart.sites?.length?[cart.sites.slice().sort()]:[],...cart.migrate?['migrate']:[]]))
}
async function checkoutOptions(request,env,q,now,data){
  const config=await checkoutSettings(request,env,q)
  if(!config)return reply({channel:'disabled'})
  const {channel}=config
  const account=await clientAuth('client-profile',request,q,now,{},channel)
  const result={channel,edition:policyEdition,terms:serviceTerms,requireLogin:channel==='live'||env.VH_REQUIRE_ACCOUNT==='true'}
  if(account)result.profile=await profileFor(q,account)
  if(!data.cart)return reply(result)
  if(!setupSelectionAllowed(baseBook(env),data.cart))return reply({channel:'disabled'})
  const estimate=cartEstimate(baseBook(env),data.cart,channel==='preview')
  const host=cartHost(data.cart,data.hostingDomain)
  if(!estimate||estimate.lines.some(l=>l.price===null)||host===null||!validSiteList(baseBook(env),data.cart,host))return fail('Review your cart first.')
  if(account&&await overlap(q,channel,account.email,data.cart,host))return fail('Already purchased for this site. Open your account to manage or renew it.',409)
  result.prices=breakdown(estimate,taxRate(env,channel),data.cart)
  if(account){
    const row=await q(`SELECT lead FROM order_billing b JOIN shop_orders o ON o.id=b.lead
      WHERE b.account=? AND b.selection=? AND o.channel=? AND o.payment IN ('Pending','Review','Failed')
      ORDER BY b.created DESC LIMIT 1`,account.id,await selectionKey(data.cart,host),channel).first()
    if(row)result.resume=row.lead
  }
  return reply(result)
}
