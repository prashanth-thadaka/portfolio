// Ledger records are evidence of external activity. No ledger write captures PayU funds or provisions a service.
async function clientBusiness(q,account,channel){
  const docs=await q(`SELECT d.lead,d.number,d.merchant,d.issued,f.amount,f.state,
    (SELECT json_group_array(json_object('number',l.number,'amount',l.amount,'kind',l.kind,'recorded',l.recorded))
     FROM ledger_entries l WHERE l.lead=d.lead AND l.kind IN ('Credit','Refund')) entries
    FROM business_documents d JOIN shop_orders o ON o.id=d.lead JOIN inquiries i ON i.id=o.id
    LEFT JOIN refund_cases f ON f.lead=d.lead WHERE o.channel=? AND i.email=? AND o.payment='Paid'`,channel,account.email).all()
  const incidents=await q(`SELECT id,service,state,message,recorded FROM status_events WHERE channel=? ORDER BY id DESC LIMIT 12`,channel).all()
  return {docs:docs.results.map(r=>({...r,merchant:JSON.parse(r.merchant),entries:JSON.parse(r.entries)})),incidents:incidents.results}
}
const validPaise=n=>Number.isSafeInteger(n)&&n>0&&n<=10000000000
async function refundRequest(request,env,q,now,data,account){
  if(!validPaise(data.amount)||!cleanField(data.reason,320)||data.reason.length<5||data.confirm!==true)return fail('Check the amount, reason and consent.')
  if(!await intakeLimit(request,q,now,'refund',5))return fail('Try later.',429)
  const result=await q(`INSERT OR IGNORE INTO refund_cases(lead,amount,reason,recorded)
    SELECT o.id,?,?,? FROM shop_orders o JOIN inquiries i ON o.id=i.id
    WHERE o.id=? AND i.email=? AND o.channel=? AND o.payment='Paid'
    AND o.total>=?+COALESCE((SELECT SUM(amount) FROM ledger_entries WHERE lead=o.id AND kind='Credit'),0)`,
    data.amount,data.reason,now,text(data.id,14),account.email,clientChannel(env),data.amount).run()
  return result.meta.changes?reply({ok:true}):fail('Check the invoice or existing request.',409)
}
async function partnerLinks(request,env,q,now,data,viewer){
  const channel=clientChannel(env),minimum=(env.book?.merchant.minimum||500)*100
  if(data.action==='question'){
    if(!await intakeLimit(request,q,now,'commission-question',8))return fail('Try later.',429)
    if(!data.question||!careNote(data.question,240))return fail('Add a question without credentials.')
    const result=await q(`INSERT OR IGNORE INTO commission_cases(lead,question,opened)
      SELECT r.lead,?,? FROM referred_orders r JOIN shop_orders o ON o.id=r.lead WHERE r.partner=? AND o.channel=? AND o.payment='Paid' AND r.lead=?`,
      data.question,now,viewer.id,channel,text(data.id,20)).run()
    return result.meta.changes?reply({ok:true}):fail('Check the order or existing question.',409)
  }
  if(data.action==='request'){
    if(!await intakeLimit(request,q,now,'payout',5))return fail('Try later.',429)
    const result=await q(`UPDATE referred_orders SET state='Requested',recorded=? WHERE partner=? AND state='Approved'
      AND lead IN (SELECT id FROM shop_orders WHERE payment='Paid' AND channel=?)
      AND NOT EXISTS(SELECT 1 FROM ledger_entries WHERE lead=referred_orders.lead AND kind='Credit')
      AND NOT EXISTS(SELECT 1 FROM refund_cases WHERE lead=referred_orders.lead AND state<>'Declined')
      AND (SELECT SUM(r.commission) FROM referred_orders r JOIN shop_orders o ON o.id=r.lead
        WHERE r.partner=? AND o.payment='Paid' AND o.channel=? AND r.state='Approved' AND NOT EXISTS(SELECT 1 FROM ledger_entries WHERE lead=r.lead AND kind='Credit')
        AND NOT EXISTS(SELECT 1 FROM refund_cases f WHERE f.lead=r.lead AND f.state<>'Declined'))>=?`,
      now,viewer.id,channel,viewer.id,channel,minimum).run()
    return result.meta.changes?reply({ok:true}):fail('No eligible balance above the withdrawal minimum.',409)
  }
  const clicks=(await q('SELECT clicks FROM partner_clicks WHERE partner=?',viewer.id).first())?.clicks||0
  const orders=(await q(`SELECT r.commission,r.recorded,r.lead,
    COALESCE((SELECT campaign FROM campaign_sales WHERE lead=r.lead),'direct') campaign,
    (SELECT question FROM commission_cases WHERE lead=r.lead) question,(SELECT answer FROM commission_cases WHERE lead=r.lead) answer,
    CASE WHEN r.state<>'Paid' AND (o.payment<>'Paid' OR EXISTS(SELECT 1 FROM ledger_entries WHERE lead=r.lead AND kind='Credit') OR EXISTS(SELECT 1 FROM refund_cases f WHERE f.lead=r.lead AND f.state<>'Declined')) THEN 'On hold' ELSE r.state END state
    FROM referred_orders r JOIN shop_orders o ON o.id=r.lead WHERE partner=? AND o.channel=? AND o.payment='Paid'
    ORDER BY r.recorded DESC`,viewer.id,channel).all()).results
  const campaigns=(await q('SELECT campaign,clicks FROM campaign_clicks WHERE partner=? AND channel=?',viewer.id,channel).all()).results
  return reply({clicks,orders,minimum,campaigns})
}
async function financeDesk(request,env,q,now,data,viewer){
  const channel=clientChannel(env),{action,id,amount}=data
  const all=async(sql,...args)=>(await q(sql,...args).all()).results
  if(!action){
    const month=data.month||renewalDay(now).slice(0,7)
    if(!/^[0-9]{4}-(0[1-9]|1[012])$/.test(month))return fail('Check reporting month.')
    const start=Date.parse(month+'-01T00:00:00Z'),end=new Date(start)
    end.setUTCMonth(end.getUTCMonth()+1)
    const range=[channel,start-19800000,end.getTime()-19800000]
    const payouts=await q(`SELECT COALESCE(SUM(r.commission),0) total FROM referred_orders r JOIN shop_orders o ON o.id=r.lead
      WHERE o.channel=? AND r.state='Paid' AND r.recorded>=? AND r.recorded<?`,...range).first()
    return reply({month,channel,payouts:payouts.total,entries:await all('SELECT * FROM ledger_entries WHERE channel=? AND recorded>=? AND recorded<? ORDER BY number DESC',...range),
      invoices:await all(`SELECT o.id,o.total,c.paise cost,(SELECT COALESCE(SUM(operations),0) FROM sale_lines WHERE lead=o.id) operating,json_extract(b.prices,'$.net') net,d.number,d.issued
        FROM business_documents d JOIN shop_orders o ON o.id=d.lead LEFT JOIN order_costs c ON c.lead=o.id
        LEFT JOIN order_billing b ON b.lead=o.id WHERE o.channel=? AND d.issued>=? AND d.issued<? AND o.payment='Paid'`,...range),
      open:await all(`SELECT o.id,o.total,o.payment,COALESCE(SUM(l.amount),0) collected FROM shop_orders o
        LEFT JOIN ledger_entries l ON o.id=l.lead AND l.kind='Partial'
        WHERE o.channel=? AND o.payment<>'Paid' GROUP BY o.id ORDER BY o.updated DESC LIMIT 150`,channel),
      refunds:await all(`SELECT f.*,o.total FROM refund_cases f JOIN shop_orders o ON o.id=f.lead WHERE o.channel=? ORDER BY recorded DESC`,channel),
      referrals:await all(`SELECT r.lead,r.partner,r.commission,r.recorded,r.state,r.receipt,o.total FROM referred_orders r JOIN shop_orders o ON o.id=r.lead
        WHERE o.payment='Paid' AND o.channel=? ORDER BY r.recorded DESC`,channel),
      overdue:await all(`SELECT b.id,b.due,b.total FROM renewal_bills b JOIN shop_orders o ON o.id=b.lead
        LEFT JOIN shop_orders p ON p.id=b.id WHERE o.channel=? AND COALESCE(p.payment,'Unpaid')<>'Paid' ORDER BY b.due LIMIT 200`,channel)})
  }
  if(!await intakeLimit(request,q,now,'finance',40))return fail('Try later.',429)
  if(action!=='Expense'&&!/^[OR]-[A-F0-9]{12}$/.test(id))return fail('Check order reference.')
  if(data.confirm!==(action==='Expense'?'Expense':id))return fail('Confirm this action first.')
  const ref=text(data.reference,64)
  const receipt=/^[a-zA-Z0-9_-]{3,64}$/.test(ref)
  let stmt,extra=[]
  if(['Approved','Declined'].includes(action)){
    stmt=q(`UPDATE refund_cases SET state=?,recorded=? WHERE lead=? AND state='Requested'
      AND EXISTS(SELECT 1 FROM shop_orders o WHERE o.id=lead AND channel=? AND payment='Paid')`,action,now,id,channel)
  }else if(['Approve commission','Reject commission','Record payout'].includes(action)){
    const paid=action==='Record payout'
    if(paid&&!receipt)return fail('Enter a unique settlement reference.')
    const state=paid?'Paid':action==='Approve commission'?'Approved':'Rejected'
    stmt=q(`UPDATE OR IGNORE referred_orders SET state=?,receipt=?,recorded=? WHERE lead=? AND state=?
      AND EXISTS(SELECT 1 FROM shop_orders o WHERE o.id=lead AND channel=? AND payment='Paid')
      AND (?='Rejected' OR (NOT EXISTS(SELECT 1 FROM refund_cases WHERE lead=? AND state<>'Declined')
        AND NOT EXISTS(SELECT 1 FROM ledger_entries WHERE lead=? AND kind='Credit')))`,
      state,paid?ref:null,now,id,paid?'Requested':'Pending',channel,state,id,id)
  }else if(['Expense','Credit','Partial','Refund','Adjustment'].includes(action)&&receipt&&cleanField(data.note,180)&&data.note){
    const insert='INSERT OR IGNORE INTO ledger_entries(channel,lead,kind,amount,reference,note,actor,recorded) '
    if(action==='Refund'){
      stmt=q(insert+`SELECT ?,o.id,'Refund',f.amount,?,?,?,? FROM shop_orders o JOIN refund_cases f ON o.id=f.lead
        WHERE o.channel=? AND o.id=? AND o.payment='Paid' AND f.state='Approved'
        AND NOT EXISTS(SELECT 1 FROM ledger_entries WHERE lead=o.id AND kind='Refund')`,channel,ref,data.note,viewer.id,now,channel,id)
      extra.push(q(`UPDATE refund_cases SET state='Refunded',recorded=? WHERE lead=? AND state='Approved'
        AND EXISTS(SELECT 1 FROM ledger_entries WHERE lead=? AND kind='Refund' AND reference=?)`,now,id,id,ref))
    }else{
      if(!validPaise(amount))return fail('Enter a positive value.')
      const args=[channel,action==='Expense'?null:id,action,amount,ref,data.note,viewer.id,now]
      stmt=action==='Expense'?q(insert+'VALUES(?,?,?,?,?,?,?,?)',...args):
        q(insert+`SELECT ?,?,?,?,?,?,?,? FROM shop_orders o WHERE o.id=? AND o.channel=? AND
          ${action==='Partial'?"o.payment='Failed'":"o.payment='Paid'"} AND o.total>=?+COALESCE(
          (SELECT SUM(amount) FROM ledger_entries WHERE lead=o.id AND kind=?),0)
          AND NOT EXISTS(SELECT 1 FROM refund_cases f WHERE f.lead=o.id AND f.state<>'Declined')`,...args,id,channel,amount,action)
    }
  }else return fail('Check amount, note and external reference.')
  const [result]=await env.DB.batch([stmt,...extra,recordAccess(q,viewer.id,'finance-'+action,id||ref)])
  return result.meta.changes?reply({ok:true}):fail('Duplicate, ineligible or stale entry. Check the original record.',409)
}
