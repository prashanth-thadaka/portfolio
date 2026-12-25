// Hold new submissions on known balance shortfalls. Verification of previous submissions is unaffected.
async function supplierHold(env,q,channel,sku,now,units=1,renew=false){
  const product=env.book?.costs[sku]
  const quote=product?.supplier?await q('SELECT * FROM supplier_quotes WHERE channel=? AND supplier=? AND sku=?',channel,product.supplier,sku).first():null
  if(product?.supplier&&(!quote||!quote.available||quote.revision!==product.quote))return true
  const price=renew?product?.renewalCost:product?.cost
  const cost=(price||0)+(units-1)*(product?.renewalCost??price??0)
  if(quote?.balance!=null&&(quote.balance<=0||quote.balance<cost))return true
  if(!sku.startsWith('domain:'))return false
  const read=await q('SELECT * FROM provider_reads WHERE channel=?',channel).first()
  const balance=read&&JSON.parse(read.summary).balance
  return balance!=null&&(balance<=0||balance<cost||read.recorded<now-oneDay&&env.RC_DAILY_READ==='true')
}
async function successDesk(request,env,q,now,data,user){
  const channel=clientChannel(env),today=renewalDay(now)
  const list=async(sql,...args)=>(await q(sql,...args).all()).results
  if(!channel)return fail('Unavailable.',503)
  if(data.action){
    if(!await intakeLimit(request,q,now,'owner-case',50))return fail('Try later.',429)
    const {id,answer,phase,revision}=data
    if(!answer||!careNote(answer,240)||!id||data.confirm!==id)return fail('Confirm the reference and add a short, non-secret update.')
    if(data.action==='answer'){
      const [result]=await env.DB.batch([q(`UPDATE commission_cases SET answer=?,resolved=? WHERE lead=? AND resolved IS NULL
        AND lead IN (SELECT id FROM shop_orders WHERE channel=?)`,answer,now,id,channel),recordAccess(q,user.id,'commission-answer',id)])
      return result.meta.changes?reply({ok:true}):fail('Refresh case history.',409)
    }
    if(data.action!=='change'||!Number.isInteger(revision))return fail('Check request.')
    const r=await q(`SELECT c.*,r.lead,r.version FROM service_changes c JOIN client_requests r ON r.id=c.request JOIN shop_orders o ON o.id=r.lead
      WHERE c.request=? AND c.revision=? AND r.state='Open' AND o.channel=? AND o.payment='Paid' AND o.fulfillment<>'On hold'`,id,revision,channel).first()
    const next={Requested:['Approved','Declined'],Approved:['In progress','Declined'],'In progress':['Completed','Declined']}
    if(!r||!next[r.phase]?.includes(phase)||['In progress','Completed'].includes(phase)&&today<r.effective)return fail('Review the effective date and latest state.',409)
    const done=['Completed','Declined'].includes(phase),note=phase+' · '+answer
    try{
      const [saved]=await env.DB.batch([
        q(`UPDATE service_changes SET phase=?,updated=?,revision=revision+1 WHERE request=? AND revision=?
          AND EXISTS(SELECT 1 FROM client_requests WHERE id=? AND version=? AND state='Open')`,phase,now,id,revision,id,r.version),
        q(`INSERT INTO ticket_posts SELECT ?,?,'Team',?,?,?,? WHERE changes()=1`,id,r.version+1,done?'Resolve':'Reply',note,'',now),
        q(`UPDATE client_requests SET version=version+1,state=?,response=?,closed=? WHERE id=? AND version=?
          AND EXISTS(SELECT 1 FROM service_changes WHERE request=? AND revision=? AND updated=? AND phase=?)`,
          done?'Completed':'Open',done?note:null,done?now:null,id,r.version,id,revision+1,now,phase),
        recordAccess(q,user.id,'change-'+phase,id)])
      return saved.meta.changes?reply({ok:true}):fail('Refresh the request.',409)
    }catch{return fail('Refresh the request and try again.',409)}
  }
  const sites=await list(`SELECT s.account,s.hostname,s.provider,s.used,s.capacity,s.price,s.cost,s.renewal,s.status,a.email FROM managed_sites s
    JOIN client_accounts a ON a.id=s.account WHERE a.channel=? AND s.status<>'Retired' ORDER BY s.provider,s.hostname`,channel)
  const customers=await list(`WITH orders AS (SELECT o.id,o.payment,i.email FROM shop_orders o JOIN inquiries i ON i.id=o.id WHERE o.channel=?),
    issues AS (SELECT o.email,COUNT(*) tickets,SUM(r.state='Open') pending,AVG(r.rating) rating,
      AVG(CASE WHEN r.created>=? THEN r.rating END) recent,AVG(CASE WHEN r.created<? THEN r.rating END) prior
      FROM orders o JOIN client_requests r ON r.lead=o.id WHERE r.created>=? GROUP BY o.email),
    bills AS (SELECT o.email,COUNT(*) failures FROM orders o JOIN payment_attempts p ON p.lead=o.id WHERE p.state='Failed' AND p.created>=? GROUP BY o.email),
    setup AS (SELECT o.email,MIN(NULLIF(s.renewal,'')) due,SUM(CASE WHEN json_extract(w.progress,'$.launched')>0 THEN 0 ELSE 1 END) incomplete
      FROM orders o JOIN client_services s ON s.lead=o.id LEFT JOIN service_setup w ON w.lead=s.lead AND w.kind=s.kind AND w.hostname=s.hostname
      WHERE o.payment='Paid' GROUP BY o.email)
    SELECT issues.tickets,issues.pending,issues.rating,issues.recent,issues.prior,a.email address,bills.failures,setup.due,setup.incomplete FROM client_accounts a
      LEFT JOIN issues ON issues.email=a.email LEFT JOIN bills ON bills.email=a.email LEFT JOIN setup ON setup.email=a.email WHERE a.channel=?
      AND (issues.tickets>=2 OR issues.pending OR issues.rating<4 OR bills.failures>=2 OR setup.incomplete OR setup.due<=?) ORDER BY setup.due`,
      channel,now-30*oneDay,now-30*oneDay,now-60*oneDay,now-30*oneDay,channel,renewalDay(now+30*oneDay))
  const changes=await list(`SELECT c.*,r.details,r.action,r.lead FROM service_changes c JOIN client_requests r ON r.id=c.request JOIN shop_orders o ON o.id=r.lead
    WHERE o.channel=? AND r.state='Open' ORDER BY c.effective`,channel)
  const disputes=await list(`SELECT c.* FROM commission_cases c JOIN shop_orders o ON o.id=c.lead WHERE o.channel=? AND c.resolved IS NULL`,channel)
  const health=await list('SELECT * FROM operations_log')
  const checks=readiness(env,now,health)
  const errors=await list('SELECT area,recorded FROM failure_log ORDER BY id DESC LIMIT 50')
  const read=await q('SELECT * FROM provider_reads WHERE channel=?',channel).first()
  const stats=read&&JSON.parse(read.summary)
  const integrations=[]
  const add=(name,configured,stamp,status)=>integrations.push({name,configured:!!configured,stamp,status})
  const pay=await q(`SELECT MAX(a.checked) stamp,SUM(a.state='Review') review FROM payment_attempts a JOIN shop_orders o ON a.lead=o.id WHERE o.channel=?`,channel).first()
  add('PayU',checks.PayU,pay.stamp,(pay.review||0)+' payment attempts for review')
  add('ResellerClub',checks.ResellerClub,read?.recorded,'Balance INR '+(stats?.balance??'unknown')+' · '+(stats?.pricing?'Rates received':'Rates unverified'))
  for(const [name,[binding]] of Object.entries(readAdapters)){
    const records=await list(`SELECT s.checked,s.result FROM site_authority s JOIN client_accounts c ON c.id=s.account WHERE s.provider=? AND c.channel=? AND s.consent IS NOT NULL AND s.verified>?`,name,channel,now-90*oneDay)
    const ok=records.filter(r=>r.result&&JSON.parse(r.result).provider&&JSON.parse(r.result).provider!=='Read failed')
    add(name+' inventory',env[binding]?.fetch,Math.max(0,...ok.map(r=>r.checked)),ok.length+' confirmed of '+records.length+' authorised sites')
  }
  add('WHM provisioning',checks.Hosting,null,'Inspect service jobs before retrying')
  for(const name of ['Email','WhatsApp']){
    const msg=await q("SELECT MAX(updated) stamp,SUM(state IN ('Failed','Unknown')) errors FROM crm_messages WHERE channel=? AND mode=?",name,channel==='live'?'Live':'Preview').first()
    add(name,checks[name],msg.stamp,(msg.errors||0)+' unresolved or failed follow-ups')
  }
  const events=await list(`SELECT e.lead,e.task,e.state,e.recorded FROM recovery_events e JOIN shop_orders o ON o.id=e.lead
    WHERE o.channel=? ORDER BY e.id DESC LIMIT 100`,channel)
  const holds=await list(`SELECT j.id,j.kind,j.state,j.note,j.submitted,j.updated FROM service_jobs j JOIN shop_orders o ON o.id=j.id
    WHERE j.channel=? AND o.payment='Paid' AND j.state<>'Completed'
    UNION ALL SELECT j.id,'registration',j.state,j.note,j.submitted,j.updated FROM registration_jobs j JOIN shop_orders o ON o.id=j.id
    WHERE j.channel=? AND o.payment='Paid' AND j.state<>'Completed' ORDER BY 6 LIMIT 100`,channel,channel)
  return reply({sites,customers,changes,disputes,integrations,events,holds,errors})
}
