// Read-only reports behind the same owner check as the order ledger.
// Billing dates and period boundaries are calendar days in India.
async function ownerBilling(op,data,q,now,env) {
  const channel=clientChannel(env)
  if(!channel)return fail('Check the billing environment before opening this report.',503)
  if(op==='crm-billing-history')return billingHistory(q,channel,data.page??0)
  const days=data.days??30
  if(![7,30,90].includes(days))return fail('Choose a billing period.')
  const today=renewalDay(now)
  const start=Date.parse(today+'T00:00:00+05:30')-(days-1)*oneDay
  const previous=start-days*oneDay

  // A retry is never a second sale. Only the final, verified attempt counts.
  const {results:paid}=await q(`SELECT o.id lead,o.total,a.checked,
      CASE WHEN b.id IS NULL THEN 'New order' ELSE 'Renewal' END kind
    FROM shop_orders o JOIN payment_attempts a ON a.lead=o.id
    LEFT JOIN renewal_bills b ON b.id=o.id
    WHERE o.channel=? AND o.payment='Paid' AND a.state='Paid' AND a.checked BETWEEN ? AND ?
      AND (o.channel='preview' OR NULLIF(TRIM(a.provider_id),'') IS NOT NULL)
      AND a.attempt=(SELECT MAX(attempt) FROM payment_attempts WHERE lead=o.id)
      AND NOT EXISTS(SELECT 1 FROM payment_attempts prior WHERE prior.lead=o.id
        AND prior.attempt<a.attempt AND prior.state<>'Failed')
    ORDER BY a.checked DESC,o.id`,channel,previous,now).all()
  const payments=paid.filter(p=>p.checked>=start)
  const sum=list=>list.reduce((n,p)=>n+p.total,0)
  const revenue={days,from:renewalDay(start),total:sum(payments),
    previous:sum(paid.filter(p=>p.checked<start)),
    renewals:sum(payments.filter(p=>p.kind==='Renewal'))}

  // Match the active term exactly. Never issue a bill while viewing the report.
  const {results:services}=await q(`SELECT s.lead,s.kind,s.hostname,s.renewal due,
      b.id bill,b.total,h.state access,h.suspended,h.suspend_on suspendOn,
      CASE WHEN b.id IS NULL THEN 'Unbilled'
        WHEN p.id IS NULL THEN 'Unpaid'
        WHEN p.channel<>o.channel OR p.total<>b.total THEN 'Review'
        WHEN p.payment='Failed' AND (p.fulfillment<>'Awaiting payment' OR
          EXISTS(SELECT 1 FROM payment_attempts t WHERE t.lead=b.id AND t.state<>'Failed')) THEN 'Review'
        ELSE p.payment END payment
    ${renewalWindow}
    LEFT JOIN renewal_bills b ON b.lead=s.lead AND b.kind=s.kind AND b.due=s.renewal AND b.hostname=s.hostname
    LEFT JOIN shop_orders p ON p.id=b.id
    LEFT JOIN hosting_access h ON h.bill=b.id AND h.channel=o.channel AND s.kind='hosting'
    WHERE o.channel=? AND o.payment='Paid' AND s.hostname<>'' AND s.renewal<>''
      AND s.renewal<=? AND (s.kind='hosting' OR d.state=?)
    ORDER BY s.renewal,s.lead,s.kind`,channel,renewalDay(now+29*oneDay),channel==='preview'?'Simulated':'Registered').all()
  const overdue=[],upcoming=[],suspended=[],checks=[]
  for(const s of services){
    const late=s.due<today
    const outstanding=['Unpaid','Failed'].includes(s.payment)
    if(!late)upcoming.push(s)
    if(late&&outstanding)overdue.push(s)
    if(s.access==='Suspended'&&s.suspended!=null)suspended.push(s)
    if((late&&!outstanding)||['Review','Suspending','Restoring'].includes(s.access)||
      ['Review','Pending'].includes(s.payment))checks.push(s)
  }
  return reply({channel,now,today,revenue,payments,overdue,overdueTotal:sum(overdue),upcoming,suspended,checks})
}

// Preserve outcomes across renewal cycles. Only project safe display fields,
// never provider payloads, account identifiers, recipients or delivery tokens.
async function billingHistory(q,channel,page) {
  if(!Number.isSafeInteger(page)||page<0||page>1000000)return fail('Invalid history page.')
  const size=12
  const {results}=await q(`WITH access AS (
      SELECT b.lead,b.id ref,h.state,h.updated,h.suspended,h.restored FROM hosting_access h
      JOIN renewal_bills b ON b.id=h.bill WHERE h.channel=?
    ), events(lead,ref,event,state,stamp) AS (
      SELECT b.lead,b.id,a.event||' · '||a.channel,a.state,a.updated FROM invoice_alerts a
        JOIN renewal_bills b ON b.id=a.bill
      UNION ALL SELECT j.id,j.id,CASE WHEN j.kind='domain' THEN 'Domain renewal'
        WHEN j.source=j.id THEN 'Hosting setup' ELSE 'Hosting renewal' END,j.state,j.updated
        FROM service_jobs j WHERE j.channel=? AND j.state<>'Awaiting payment'
      UNION ALL SELECT id,id,'Domain registration',state,updated FROM registration_jobs
        WHERE channel=? AND state<>'Awaiting payment'
      UNION ALL SELECT lead,ref,'Hosting access','Suspended',suspended FROM access WHERE suspended IS NOT NULL
      UNION ALL SELECT lead,ref,'Hosting access','Restored',restored FROM access WHERE restored IS NOT NULL
      UNION ALL SELECT lead,ref,'Hosting access',state,updated FROM access
        WHERE state IN ('Review','Suspending','Restoring','Exempt')
    )
    SELECT e.* FROM events e JOIN shop_orders o ON o.id=e.lead
      WHERE o.channel=? ORDER BY stamp DESC,ref,event,state LIMIT ? OFFSET ?`,
    channel,channel,channel,channel,size+1,page*size).all()
  return reply({channel,events:results.slice(0,size),more:results.length>size})
}
