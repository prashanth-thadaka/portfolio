// A renewal uses the confirmed service date and its own invoice. Never repeat a first-order discount.
const renewalDay=ms=>new Date(ms+19800000).toISOString().slice(0,10)
const renewalWindow=`FROM client_services s JOIN shop_orders o ON o.id=s.lead
  JOIN inquiries i ON i.id=o.id LEFT JOIN domain_registrations d ON d.lead=s.lead`
async function issueRenewals(env,q,now,email=''){
  const channel=clientChannel(env)
  if(env.VH_SANDBOX_SETUP||!channel || channel==='live' && (baseBook(env).examplePricing || taxRate(env,channel)===null || env.RENEWALS_ENABLED!=='true'))return
  const {results}=await q(`SELECT s.*,o.cart ${renewalWindow}
    WHERE o.channel=? AND o.payment='Paid' AND s.renewal BETWEEN ? AND ?
    AND (s.kind='hosting' OR d.state=?) AND s.hostname<>''
    AND NOT EXISTS(SELECT 1 FROM client_requests c WHERE c.lead=s.lead AND c.kind=s.kind AND c.due=s.renewal
      AND c.action IN ('Cancel hosting','Cancel renewal') AND c.state='Completed')
    AND NOT EXISTS(SELECT 1 FROM renewal_bills b WHERE b.lead=s.lead AND b.kind=s.kind AND b.due=s.renewal)
    ${email?'AND i.email=?':''} ORDER BY s.renewal LIMIT 25`,
    channel,renewalDay(now),renewalDay(now+60*oneDay),channel==='preview'?'Simulated':'Registered',...(email?[email]:[])).all()
  for(const s of results){
    const cart=JSON.parse(s.cart)
    let amount,term
    if(s.kind==='hosting'){
      const item=cart.items.find(i=>cartCatalog.plans[i.key]?.service==='host')
      if(!item)continue
      const plan=baseBook(env).plans[item.key]
      amount=cart.term==='annual'?plan.renewal?.[item.tier]??plan.annual[item.tier]:plan.monthly[item.tier]
      term=cart.term==='annual'?'1 year':'1 month'
    }else{
      const config=registrar(env,channel==='live'?'live':'test')
      if(config?.channel!==channel || cart.registration?.domain!==s.hostname)continue
      amount=config.rates?.[parseDomain(s.hostname).suffix.slice(1)]?.[1]
      if(!validDomainRate(amount))continue
      term='1 year'
    }
    const total=Math.round(amount*100)
    if(!Number.isSafeInteger(total)||total<1)continue
    const bill='R-'+key(6).toUpperCase()
    await env.DB.batch([q(`INSERT INTO renewal_bills(id,lead,kind,due,hostname,term,total,issued)
      SELECT ?,lead,kind,renewal,hostname,?,?,? FROM client_services
      WHERE lead=? AND kind=? AND revision=? AND renewal=? ON CONFLICT(lead,kind,due) DO NOTHING`,
      bill,term,total,now,s.lead,s.kind,s.revision,s.renewal),
      ...accessPolicy(env,q,channel,bill,now)])
  }
}

// Re-use the original PayU verification, webhook, transaction ledger and owner order queue.
// Only the account holder can initiate a one-time hosted payment.
async function payRenewal(request,env,q,now,data,order,service){
  if(env.VH_SANDBOX_SETUP)return fail('Renewals are paused during sandbox setup.',409)
  const b=service.bill
  const config=await checkoutSettings(request,env,q)
  if(!config||config.channel!==order.channel||config.channel==='live'&&env.RENEWALS_ENABLED!=='true')
    return fail('Renewal checkout is unavailable. Contact support.',503)
  if(b&&await q(`SELECT 1 FROM client_requests WHERE lead=? AND kind=? AND due=?
    AND action IN ('Cancel hosting','Cancel renewal') AND state='Completed'`,order.id,service.kind,b.due).first())
    return fail('Contact support before renewing this cancelled service.',409)
  if(!b || data.bill!==b.id || data.total!==b.total || data.confirm!==true ||
      (b.due<renewalDay(now)&&!b.latePayment) || !service.eligible || service.hostname!==b.hostname)
    return fail('Refresh the dashboard and review the current invoice.',409)
  if(b.access&&!['Scheduled','Suspended','Exempt'].includes(b.access))
    return fail('Refresh the hosting status or contact support before paying.',409)
  if(!await intakeLimit(request,q,now,'renewal-pay',10))return fail('Please try again later.',429)
  const id=b.id, txn=txnId()
  const current=await lastOrder(q,id)
  if(current){
    if(data.attempt!==current.attempt || current.channel!==order.channel || current.total!==b.total)
      return fail('Refresh to see the latest attempt.',409)
    if(config.channel==='preview' && current.payment==='Pending' && ['Paid','Failed'].includes(data.outcome)){
      await applyPayment(env,q,current,{state:data.outcome})
      return orderResponse(config,await lastOrder(q,id))
    }
    if(await q("SELECT 1 FROM ledger_entries WHERE lead=? AND kind='Partial'",id).first())
      return fail('A partial payment is on record. Contact billing before paying.',409)
    if(current.payment!=='Failed'||current.attempt>=4)return fail('Check your existing payment before trying again.',409)
    const [claim]=await env.DB.batch([
      q(`INSERT OR IGNORE INTO payment_attempts(txn,lead,attempt,created)
        SELECT ?,id,?,? FROM shop_orders WHERE id=? AND payment='Failed'
        AND (SELECT MAX(attempt) FROM payment_attempts WHERE lead=?)=?
        AND EXISTS(SELECT 1 FROM client_services WHERE lead=? AND kind=? AND renewal=? AND hostname=?) AND ${canStartRenewal}`,
        txn,current.attempt+1,now,id,id,current.attempt,order.id,service.kind,b.due,b.hostname,b.id),
      q(`UPDATE shop_orders SET payment='Pending',updated=? WHERE id=? AND payment='Failed'
        AND EXISTS(SELECT 1 FROM payment_attempts WHERE txn=?)`,now,id,txn)
    ])
    if(!claim.meta.changes)return fail('Refresh the renewal invoice.',409)
  }else{
    if(data.attempt!==0 || data.outcome)return fail('Start a new payment from your invoice.',409)
    const line=service.kind+' renewal · '+b.hostname+' · '+b.term+' · '+cartINR(b.total/100)
    const {name,address,gst,tax}=env.book?.merchant||{}
    const snapshot=JSON.stringify({merchant:{name,address,gst,tax},items:[],invoiceLines:[line],renewalOf:order.id,due:b.due,kind:service.kind})
    try{
      await env.DB.batch([
        q(`INSERT INTO inquiries(id,name,email,service,priority,brief,consent_at,mode)
           SELECT ?,i.name,i.email,?,'Normal',?,?,i.mode ${renewalWindow}
           WHERE o.id=? AND o.payment='Paid' AND s.kind=? AND s.renewal=? AND s.hostname=? AND ${canStartRenewal}`,
          id,service.kind==='hosting'?'host':'domains',id+' · '+line+' · '+order.id+' · Due '+b.due,now,
          order.id,service.kind,b.due,b.hostname,b.id),
        q(`INSERT INTO shop_orders(id,ticket_hash,fingerprint,channel,phone,cart,total,updated)
           SELECT ?,?,?,channel,phone,?,?,? FROM shop_orders WHERE id=?`,
          id,await digest(key()),await digest(snapshot),snapshot,b.total,now,order.id),
        q('INSERT INTO payment_attempts(txn,lead,attempt,created) VALUES(?,?,1,?)',txn,id,now),
        q(`INSERT INTO order_billing(lead,account,billing,prices,created)
          SELECT ?,account,billing,?,? FROM order_billing WHERE lead=?`,
          id,JSON.stringify(breakdown({first:b.total/100,recurring:b.total/100},taxRate(env,order.channel)??0,{term:b.term})),now,order.id),
        ...extensionJob(env,q,b,order,service.kind,now)
      ])
    }catch{return fail('Refresh your invoice before starting another payment.',409)}
  }
  return orderResponse(config,await lastOrder(q,id),true)
}

async function renewalPreferences(q,now,data,order,s){
  const email=data.email===true,whatsapp=data.whatsapp===true,billing=data.billing===true
  if(billing&&!(email||whatsapp))return fail('Choose email or verified WhatsApp for billing updates.')
  if(!s.renewal || ![0,1,7,14,30,60].includes(data.days) ||
      ((email||whatsapp) && (!data.days||data.consent!==true)) || (whatsapp&&!s.phoneHint))
    return fail('Check the reminder period, consent and verified channels.')
  const stored=await q(`SELECT email_at,whatsapp_at,billing_at,verified_phone FROM client_services WHERE lead=? AND kind=?`,order.id,s.kind).first()
  for(const [channel,dest] of [['Email',email&&order.email],['WhatsApp',whatsapp&&stored.verified_phone]]){
    if(dest && await q('SELECT 1 FROM crm_suppression WHERE recipient=?',await contactKey(channel,dest)).first())
      return fail(channel+' is unsubscribed. Turn that channel off to save.',409)
  }
  const result=await q(`UPDATE client_services SET notice=?,email_at=?,whatsapp_at=?,billing_at=?
    WHERE lead=? AND kind=? AND revision=?`,data.days,email?stored.email_at||now:null,whatsapp?stored.whatsapp_at||now:null,
    billing?stored.billing_at||now:null,order.id,s.kind,s.revision).run()
  return result.meta.changes?reply({ok:true}):fail('Please review the current service details.',409)
}

// Dispatch only from the scheduler. Additional billing events have separate opt-in and delivery slots.
async function processRenewals(env,now){
  const q=messageQuery(env),channel=clientChannel(env),live=channel==='live'
  if(!channel)return
  await issueRenewals(env,q,now)
  await q("UPDATE renewal_alerts SET state='Unknown',updated=? WHERE state='Sending' AND updated<?",now,now-900000).run()
  await q("UPDATE billing_alerts SET state='Unknown',updated=? WHERE state='Sending' AND updated<?",now,now-900000).run()
  if(checkoutPaused(env)||!contactHours(now))return
  if(live && (env.RENEWALS_ENABLED!=='true'||!env.OWNER_PARTNER_ID||baseBook(env).examplePricing||
    env.PAYU_LIVE_ENABLED!=='true'||payuSettings(env)?.origin!==env.FOLLOWUP_ORIGIN||
    !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.FOLLOWUP_ORIGIN||'')||
    !await q('SELECT 1 FROM partners WHERE id=?',env.OWNER_PARTNER_ID).first()))return
  const today=renewalDay(now)
  for(const medium of ['Email','WhatsApp']){
    await dispatchBilling(env,q,channel,medium,now)
    const mail=medium==='Email', permission=mail?'email_at':'whatsapp_at'
    if(live && (messagingMode(env,medium)!=='Live'||!mail&&env.WA_RENEWAL_APPROVED!=='true'))continue
    const {results}=await q(`SELECT b.*,i.email,s.verified_phone,s.${permission} consent
      ${renewalWindow} JOIN renewal_bills b ON b.lead=s.lead AND b.kind=s.kind AND s.renewal=b.due AND b.hostname=s.hostname
      JOIN client_accounts c ON c.email=i.email AND c.channel=o.channel
      LEFT JOIN shop_orders p ON p.id=b.id
      WHERE o.channel=? AND o.payment='Paid' AND c.password_hash IS NOT NULL AND ${windowFilter(now,'c.id')}
        ${live?"AND i.email NOT LIKE '%.test'":''} AND s.${permission} IS NOT NULL
        AND s.notice>0 AND b.due BETWEEN ? AND date(?, '+' || s.notice || ' days')
        AND (s.kind='hosting' OR d.state=?) AND (p.id IS NULL OR p.payment='Failed')
        AND NOT EXISTS(SELECT 1 FROM billing_alerts WHERE bill=b.id AND channel=? AND event='Suspension warning'
          AND state IN ('Sending','Accepted','Delivered','Unknown','Simulated'))
        AND NOT EXISTS(SELECT 1 FROM renewal_alerts WHERE bill=b.id AND channel=? AND (state<>'Deferred' OR updated>?))
      ORDER BY b.due,b.id LIMIT 5`,channel,today,today,channel==='preview'?'Simulated':'Registered',medium,medium,now-3600000).all()
    for(const r of results){
      const destination=mail?r.email:r.verified_phone
      if(!destination||(!mail&&!/^\+91[6-9]\d{9}$/.test(destination))||live&&r.email.endsWith('.test'))continue
      const recipient=await contactKey(medium,destination), token=key()
      const stop=mail?await digest(token):null
      const claim=await q(`INSERT OR IGNORE INTO renewal_alerts(bill,channel,recipient,permission,state,updated,stop_hash)
        SELECT ?,?,?,?,CASE WHEN EXISTS(SELECT 1 FROM crm_suppression WHERE recipient=?) THEN 'Unsubscribed'
        WHEN EXISTS(SELECT 1 FROM invoice_alerts WHERE recipient=? AND event<>'Reactivation' AND updated>? AND state IN ('Sending','Accepted','Delivered','Unknown','Simulated'))
          THEN 'Deferred' ELSE 'Sending' END,?,?
        FROM client_services s JOIN shop_orders o ON s.lead=o.id
        WHERE s.lead=? AND s.kind=? AND s.renewal=? AND s.hostname=? AND s.${permission}=? AND o.payment='Paid'
        AND s.notice>0 AND date(?, '+' || s.notice || ' days')>=s.renewal
        AND NOT EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment<>'Failed')
        ON CONFLICT(bill,channel) DO UPDATE SET state=excluded.state,updated=excluded.updated,
          stop_hash=excluded.stop_hash,permission=excluded.permission,recipient=excluded.recipient
          WHERE renewal_alerts.state='Deferred' AND renewal_alerts.updated<=?`,
        r.id,medium,recipient,r.consent,recipient,recipient,now-oneDay,now,stop,
        r.lead,r.kind,r.due,r.hostname,r.consent,today,r.id,now-3600000).run()
      if(!claim.meta.changes)continue
      const slot=await q('SELECT state FROM renewal_alerts WHERE bill=? AND channel=?',r.id,medium).first()
      if(slot.state!=='Sending')continue
      let result={state:'Simulated'}
      if(live){
        const amount='INR '+payuAmount(r.total)
        const row={channel:medium,id:r.id,template:'renewal',destination,subject:'Veehoster '+r.kind+' renewal · '+r.due,
          body:`Your ${r.kind} service for ${r.hostname} is due on ${r.due} (IST).\nInvoice ${r.id} · ${amount} for ${r.term}.\nReview and pay in your dashboard: ${env.FOLLOWUP_ORIGIN}/client-dashboard/?renewals=1\nNo automatic charge. Unsubscribe below.`}
        try{
          result=await providerRequest(env,row,{renewal:[r.kind,r.hostname,r.due,r.id,amount]},token)
        }catch{result={state:'Unknown'}}
      }
      await q(`UPDATE renewal_alerts SET state=?,provider_id=?,updated=? WHERE bill=? AND channel=? AND state='Sending'`,
        result.state,result.providerId||null,now,r.id,medium).run()
    }
  }
}
