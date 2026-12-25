async function launchDesk(request,env,q,now,data,user){
  const channel=clientChannel(env),all=async(sql,...params)=>(await q(sql,...params).all()).results
  const {action,id}=data
  if(action){
    if(!await intakeLimit(request,q,now,'launch',30))return fail('Try later.',429)
    if(action==='reconcile'){
      const {kind,reference,amount}=data
      if(!['Payment','Refund'].includes(kind)||!/^[a-zA-Z0-9_-]{3,64}$/.test(reference)||!validPaise(amount))return fail('Check settlement details.')
      const match=kind==='Payment'?await q(`SELECT o.total amount FROM payment_attempts a JOIN shop_orders o ON a.lead=o.id
        WHERE o.channel=? AND a.provider_id=? AND a.state='Paid' AND o.payment='Paid'`,channel,reference).first():
        await q("SELECT amount FROM ledger_entries WHERE channel=? AND reference=? AND kind='Refund'",channel,reference).first()
      const outcome=!match?'No verified match':match.amount!==amount?'Amount differs':'Matched'
      await env.DB.batch([q('INSERT OR REPLACE INTO settlement_checks VALUES(?,?,?,?,?,?,?)',channel,reference,amount,now,kind,outcome,user.id),
        recordAccess(q,user.id,'compare-'+kind,reference)])
      return reply({outcome})
    }
    if(!/^[OR]-[A-F0-9]{12}$/.test(id)||data.confirm!==id)return fail('Confirm the order reference.')
    let stmt
    if(action==='backup'&&/^\d{4}-\d\d-\d\d$/.test(data.stamp)&&data.stamp<=renewalDay(now)&&data.label&&cleanField(data.label,90)){
      stmt=q(`INSERT OR IGNORE INTO service_backups SELECT o.id,?,?,? FROM shop_orders o JOIN client_services s ON o.id=s.lead
        WHERE s.kind='hosting' AND o.channel=? AND o.id=? AND o.payment='Paid'`,data.stamp,data.label,now,channel,id)
    }else if(action==='retry'&&['hosting','registration','renewal'].includes(data.kind)){
      const table=data.kind==='registration'?'registration_jobs':'service_jobs'
      stmt=q(`UPDATE ${table} SET state='Queued',next_check=?,updated=?,note='Recheck requested by owner'
        WHERE id=? AND channel=? AND state IN ('Review','Queued') AND submitted IS NULL
        AND id IN (SELECT id FROM shop_orders WHERE payment='Paid' AND fulfillment NOT IN ('Completed','On hold'))
        AND NOT EXISTS(SELECT 1 FROM refund_cases WHERE lead=? AND state<>'Declined')
        ${data.kind==='renewal'?"AND id<>source AND NOT EXISTS(SELECT 1 FROM hosting_access WHERE bill=service_jobs.id AND state IN ('Review','Suspending','Restoring'))":data.kind==='hosting'?"AND kind='hosting' AND id=source":"AND NOT EXISTS(SELECT 1 FROM domain_registrations d WHERE d.lead=registration_jobs.id AND (d.submission_claim IS NOT NULL OR d.order_id IS NOT NULL OR d.state<>\x27Requested\x27))"}`,now,now,id,channel,id)
    }else return fail('Check the operation.')
    const [changed]=await env.DB.batch([stmt,recordAccess(q,user.id,'launch-'+action,id)])
    return changed.meta.changes?reply({ok:true}):fail('Check the order or provider history before continuing.',409)
  }
  const today=renewalDay(now),since=now-30*oneDay
  const sale=` FROM sale_lines l JOIN shop_orders o ON l.lead=o.id WHERE o.payment='Paid' AND o.channel=?`
  const breakdown=key=>all(`SELECT l.${key} label,COUNT(DISTINCT o.id) orders,SUM(l.net) net,SUM(l.cost) cost,
    SUM(l.operations) expenses,SUM(l.commission) rewards,COUNT(*)-COUNT(l.cost) missing ${sale} GROUP BY l.${key} ORDER BY net DESC`,channel)
  const {mrr}=await q(`SELECT COALESCE(SUM(l.recurring),0) mrr FROM sale_lines l JOIN shop_orders o ON l.lead=o.id
    JOIN client_services s ON s.lead=o.id AND s.kind=CASE WHEN l.sku LIKE 'domain:%' THEN 'domain' ELSE 'hosting' END
    WHERE o.channel=? AND o.payment='Paid' AND o.fulfillment<>'On hold' AND l.sku NOT LIKE 'design:%' AND s.renewal>=?
    AND NOT EXISTS(SELECT 1 FROM refund_cases f WHERE f.lead=o.id AND f.state='Refunded')
    AND NOT EXISTS(SELECT 1 FROM hosting_access a JOIN renewal_bills b ON b.id=a.bill WHERE b.lead=o.id AND a.state IN ('Suspended','Suspending'))
    AND NOT EXISTS(SELECT 1 FROM client_requests r WHERE r.lead=o.id AND r.kind=s.kind AND r.action IN ('Cancel hosting','Cancel renewal') AND r.state='Completed')`,channel,today).first()
  const customers=await q(`SELECT COUNT(*) buyers,SUM(first>=?) recent, SUM(n>1) repeat,AVG(lifetime) lifetime FROM
    (SELECT i.email,MIN(d.issued) first,COUNT(*) n,SUM(o.total) lifetime FROM shop_orders o JOIN inquiries i ON o.id=i.id
     JOIN business_documents d ON o.id=d.lead WHERE o.channel=? AND o.payment='Paid' GROUP BY i.email)`,since,channel).first()
  const funnel=await q(`SELECT COUNT(DISTINCT i.email) leads,COUNT(DISTINCT p.email) converted FROM inquiries i LEFT JOIN
    (SELECT i.email,i.consent_at FROM shop_orders o JOIN inquiries i ON i.id=o.id WHERE o.channel=? AND o.payment='Paid') p
    ON i.email=p.email AND p.consent_at>=i.consent_at WHERE i.mode=? AND substr(i.id,1,2) NOT IN ('O-','R-')`,channel,channel==='live'?'live':'test').first()
  const metrics=await q(`SELECT SUM(CASE WHEN event='Checkout' THEN count ELSE 0 END) starts,
    SUM(CASE WHEN event='Paid' THEN count ELSE 0 END) paid FROM journey_counts WHERE day>=?`,renewalDay(since)).first()
  const forecast=await q(`SELECT SUM(b.total) amount,COUNT(*) bills FROM renewal_bills b JOIN shop_orders o ON o.id=b.lead
    JOIN client_services s ON s.lead=b.lead AND s.kind=b.kind AND s.renewal=b.due AND s.hostname=b.hostname
    LEFT JOIN shop_orders p ON p.id=b.id WHERE o.channel=? AND b.due BETWEEN ? AND ? AND COALESCE(p.payment,'')<>'Paid'`,
    channel,today,renewalDay(now+30*oneDay)).first()
  const liability=await q(`SELECT SUM(r.commission) total FROM referred_orders r JOIN shop_orders o ON o.id=r.lead
    WHERE o.channel=? AND r.state IN ('Requested','Approved') AND o.payment='Paid'`,channel).first()
  const queue=await all(`SELECT o.id,o.payment,o.fulfillment,o.updated FROM shop_orders o WHERE o.channel=? AND
    (o.payment='Review' OR (o.payment='Pending' AND o.updated<?) OR (o.payment='Paid' AND o.fulfillment<>'Completed'))
    ORDER BY o.updated LIMIT 100`,channel,now-900000)
  const work=await all(`SELECT e.lead,e.event,e.stage,e.recorded,e.deadline FROM project_events e JOIN shop_orders o ON o.id=e.lead
    WHERE o.channel=? AND e.revision=(SELECT MAX(revision) FROM project_events WHERE lead=e.lead) ORDER BY e.recorded LIMIT 80`,channel)
  const moves=await all(`SELECT m.lead,m.stage,m.slot,m.recorded FROM migration_events m JOIN shop_orders o ON o.id=m.lead
    WHERE o.channel=? AND o.payment='Paid' AND m.stage<>'Verified' AND m.revision=(SELECT MAX(revision) FROM migration_events WHERE lead=m.lead)
    ORDER BY m.recorded LIMIT 80`,channel)
  const cancellations=await all(`SELECT r.lead,r.action,r.details,r.state FROM client_requests r JOIN shop_orders o ON o.id=r.lead
    WHERE o.channel=? AND r.action IN ('Cancel hosting','Cancel renewal') ORDER BY r.created DESC LIMIT 30`,channel)
  const late=await all(`SELECT r.id,r.department,r.priority FROM client_requests r JOIN shop_orders o ON o.id=r.lead
    WHERE o.channel=? AND r.state='Open' AND r.created+3600000*CASE r.priority WHEN 'Urgent' THEN 2 WHEN 'High' THEN 8 ELSE 24 END<?
    AND NOT EXISTS(SELECT 1 FROM ticket_posts p WHERE p.request=r.id AND p.author='Team' AND p.kind='Reply') LIMIT 50`,channel,now)
  const payments=await all(`SELECT a.provider_id reference,o.id,o.total FROM shop_orders o JOIN payment_attempts a ON a.lead=o.id
    WHERE o.channel=? AND a.state='Paid' AND a.provider_id IS NOT NULL AND NOT EXISTS
      (SELECT 1 FROM settlement_checks c WHERE c.channel=o.channel AND c.kind='Payment' AND c.reference=a.provider_id AND c.outcome='Matched') LIMIT 100`,channel)
  return reply({channel,mrr,customers,funnel,metrics,forecast,liability:liability.total||0,queue,late,cancellations,work,moves,payments,
    products:await breakdown('sku'),industries:await breakdown('industry'),suppliers:await breakdown('supplier'),
    settlements:await all("SELECT * FROM settlement_checks WHERE channel=? ORDER BY outcome='Matched',recorded DESC LIMIT 100",channel),
    scanner:!!env.VH_SCANNER?.fetch})
}
