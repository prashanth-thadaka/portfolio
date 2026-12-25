// Each query is used for discovery and again at the atomic claim. Never queue a stale
// recipient, payment status, service date or suspension decision from a previous run.
function billingCandidates(env,channel,medium,now){
  const today=renewalDay(now),live=channel==='live'
  const warn=accessEnabled(env,channel)&&env.HOSTING_RESTORE_ONLY!=='true'
  const permission=medium==='Email'?'email_at':'whatsapp_at'
  const destination=medium==='Email'?'i.email':'s.verified_phone'
  const sql=`SELECT c.id AS customer,b.id,b.kind,b.hostname,b.total,b.due,s.renewal,hosting_access.suspend_on,
    ${destination} destination,MAX(s.billing_at,s.${permission}) permission,
    CASE
      WHEN hosting_access.state='Restored' AND b.kind='hosting'
        AND hosting_access.restored BETWEEN ? AND ?
        AND MAX(s.billing_at,s.${permission})<=hosting_access.restored
        AND p.payment='Paid' AND p.total=b.total AND p.channel=o.channel AND p.fulfillment='Completed'
        AND EXISTS(SELECT 1 FROM service_jobs j WHERE j.id=b.id AND j.source=b.lead AND j.channel=o.channel
          AND j.state='Completed' AND j.kind='hosting' AND j.host=b.hostname AND j.completed_date=s.renewal)
        AND EXISTS(SELECT 1 FROM payment_attempts t WHERE t.lead=b.id AND t.state='Paid'
          AND (o.channel='preview' OR t.provider_id IS NOT NULL)
          AND t.attempt=(SELECT MAX(attempt) FROM payment_attempts WHERE lead=b.id))
        THEN 'Reactivation'
      WHEN s.renewal=b.due AND (p.id IS NULL OR (p.payment='Failed' AND p.channel=o.channel
        AND p.total=b.total AND p.fulfillment='Awaiting payment'))
        AND NOT EXISTS(SELECT 1 FROM payment_attempts t WHERE t.lead=b.id AND t.state<>'Failed')
        THEN CASE
          WHEN ?=1 AND hosting_access.state='Scheduled' AND hosting_access.suspend_sent IS NULL
            AND hosting_access.suspend_on BETWEEN date(?,'+1 day') AND date(?,'+2 days')
            AND ${unpaidHosting} THEN 'Suspension warning'
          WHEN b.due BETWEEN date(?,'-3 days') AND date(?,'-1 day')
            AND (hosting_access.state IS NULL OR hosting_access.state IN ('Scheduled','Exempt','Suspended'))
            THEN 'Overdue payment'
        END
    END event
    ${renewalWindow}
    JOIN renewal_bills b ON b.lead=s.lead AND b.kind=s.kind AND b.hostname=s.hostname
    JOIN client_accounts c ON c.email=i.email AND c.channel=o.channel AND c.password_hash IS NOT NULL
    LEFT JOIN shop_orders p ON p.id=b.id
    LEFT JOIN hosting_access ON hosting_access.bill=b.id AND hosting_access.channel=o.channel
    WHERE o.channel=? AND o.payment='Paid' AND o.fulfillment<>'On hold'
      AND s.billing_at IS NOT NULL AND s.${permission} IS NOT NULL AND s.notice>0
      AND (s.kind='hosting' OR d.state=?)
      AND COALESCE((SELECT stage FROM crm_sales WHERE lead=o.id ORDER BY revision DESC LIMIT 1),'New')<>'Lost'
      AND COALESCE((SELECT stage FROM crm_sales WHERE lead=b.id ORDER BY revision DESC LIMIT 1),'New')<>'Lost'
      ${live?"AND i.email NOT LIKE '%.test'":''}
      ${medium==='WhatsApp'?"AND s.verified_phone IS NOT NULL":''}`
  return {sql,args:[now-2*oneDay,now,warn?1:0,today,today,today,today,channel,channel==='preview'?'Simulated':'Registered']}
}

function billingCopy(r,origin){
  const amount='INR '+payuAmount(r.total),link=origin+'/client-dashboard/?renewals=1'
  const heading='Veehoster · '+r.event+' · '+r.hostname
  const invoice=`Invoice ${r.id} · ${amount} · Due ${r.due} (IST)`
  if(r.event==='Reactivation')return {template:'reactivation',subject:heading,
    body:`Hosting for ${r.hostname} is active again. We confirmed payment for invoice ${r.id} and verified that access was restored.\nNext renewal · ${r.renewal} (IST)\nView your account and receipt at ${link}`,
    values:[r.hostname,r.id,r.renewal]}
  if(r.event==='Suspension warning')return {template:'suspension_warning',subject:heading,
    body:`Hosting for ${r.hostname} is scheduled for suspension on ${r.suspend_on} (IST) if this invoice remains unpaid. Your website and hosted email may be unavailable.\n${invoice}\nReview the invoice and pay securely at ${link}`,
    values:[r.hostname,r.id,amount,r.suspend_on]}
  return {template:'overdue',subject:heading,
    body:`Your ${r.kind} renewal for ${r.hostname} is overdue.\n${invoice}\nReview your renewal options at ${link}. If payment is unavailable or you have already paid, contact support before trying again.`,
    values:[r.kind,r.hostname,r.id,amount,r.due]}
}

async function dispatchBilling(env,q,channel,medium,now){
  const live=channel==='live',mail=medium==='Email'
  if(live&&(env.BILLING_ALERTS_ENABLED!=='true'||messagingMode(env,medium)!=='Live'||
    !mail&&env.WA_BILLING_APPROVED!=='true'))return
  const {sql,args}=billingCandidates(env,channel,medium,now)
  // A frequency-limited notice loses eligibility when the service, consent or payment changes.
  await q(`UPDATE billing_alerts SET state='Cancelled',updated=?
    WHERE channel=? AND state='Deferred'
    AND EXISTS(SELECT 1 FROM renewal_bills b JOIN shop_orders o ON b.lead=o.id
      WHERE b.id=billing_alerts.bill AND o.channel=?)
    AND (EXISTS(SELECT 1 FROM crm_suppression c WHERE c.recipient=billing_alerts.recipient)
      OR NOT EXISTS(SELECT 1 FROM (${sql}) x WHERE x.id=billing_alerts.bill AND x.event=billing_alerts.event
        AND x.permission=billing_alerts.permission))`,now,medium,channel,...args).run()
  const {results}=await q(`SELECT * FROM (${sql}) x WHERE x.event IS NOT NULL
    AND ${windowFilter(now,'x.customer')}
    AND NOT EXISTS(SELECT 1 FROM billing_alerts a WHERE a.bill=x.id AND a.channel=? AND a.event=x.event
      AND (a.state<>'Deferred' OR a.updated>?))
    ORDER BY CASE x.event WHEN 'Reactivation' THEN 0 WHEN 'Suspension warning' THEN 1 ELSE 2 END,x.due,x.id
    LIMIT 5`,...args,medium,now-3600000).all()
  for(const r of results){
    if(!contactHours(Date.now()))break
    if(!r.destination||!mail&&!/^\+91[6-9]\d{9}$/.test(r.destination))continue
    const recipient=await contactKey(medium,r.destination),token=key()
    const claim=await q(`INSERT INTO billing_alerts(bill,event,channel,recipient,permission,state,updated,stop_hash)
      SELECT id,event,?,?,permission,CASE
        WHEN EXISTS(SELECT 1 FROM crm_suppression WHERE recipient=?) THEN 'Unsubscribed'
        WHEN event<>'Reactivation' AND EXISTS(SELECT 1 FROM invoice_alerts
          WHERE recipient=? AND updated>? AND event<>'Reactivation'
          AND state IN ('Sending','Accepted','Delivered','Unknown','Simulated')) THEN 'Deferred'
        ELSE 'Sending' END,?,?
      FROM (${sql}) x WHERE id=? AND event=? AND destination=? AND permission=?
      ON CONFLICT(bill,event,channel) DO UPDATE SET state=excluded.state,updated=excluded.updated,
        stop_hash=excluded.stop_hash,permission=excluded.permission,recipient=excluded.recipient
        WHERE billing_alerts.state='Deferred' AND billing_alerts.updated<=?`,
      medium,recipient,recipient,recipient,now-oneDay,now,mail?await digest(token):null,
      ...args,r.id,r.event,r.destination,r.permission,now-3600000).run()
    if(!claim.meta.changes)continue
    const slot=await q(`SELECT state FROM billing_alerts WHERE bill=? AND event=? AND channel=?
      AND state='Sending' AND NOT EXISTS(SELECT 1 FROM crm_suppression WHERE recipient=?)
      AND EXISTS(SELECT 1 FROM (${sql}) x WHERE x.id=? AND x.event=? AND x.destination=? AND x.permission=?)`,
      r.id,r.event,medium,recipient,...args,r.id,r.event,r.destination,r.permission).first()
    if(!slot){
      await q(`UPDATE billing_alerts SET state='Cancelled',updated=?
        WHERE bill=? AND event=? AND channel=? AND state='Sending' AND updated=?`,now,r.id,r.event,medium,now).run()
      continue
    }
    let result={state:'Simulated'}
    if(live){
      const copy=billingCopy(r,env.FOLLOWUP_ORIGIN)
      const row={channel:medium,destination:r.destination,id:r.id+'-'+copy.template,template:copy.template,
        subject:copy.subject,body:copy.body+'\n\nUnsubscribe from automated emails below.'}
      try{result=await providerRequest(env,row,{renewal:copy.values},token)}
      catch{result={state:'Unknown'}}
    }
    await q(`UPDATE billing_alerts SET state=?,provider_id=?,updated=?
      WHERE bill=? AND event=? AND channel=? AND state='Sending'`,
      result.state,result.providerId||null,now,r.id,r.event,medium).run()
  }
}
