// Only the private Sites build can supply this platform-specific owner check.
// Standalone deployments always require the authenticated owner account.
async function hostedSalesOwner(request) {
  /*HOSTED_CRM_OWNER*/
  return false
}

// Read through to each original lead, including v25 records. No copies of contacts.
const salesBase = `
  SELECT i.id,i.name,i.email,
    CASE i.service WHEN 'host' THEN 'Hosting' WHEN 'web' THEN 'Website design'
      WHEN 'domains' THEN 'Domain services' ELSE i.service END service,
    i.brief,i.priority,i.consent_at created,
    CASE substr(i.id,1,2) WHEN 'R-' THEN 'Cart' WHEN 'O-' THEN 'Cart' WHEN 'C-' THEN 'Cart' WHEN 'P-' THEN 'Planner'
      WHEN 'W-' THEN 'Website' WHEN 'T-' THEN 'Pricing' WHEN 'E-' THEN 'Contact' ELSE 'Toolkit' END source,i.status original,'' referrer,0 amount,0 profileVersion,NULL edited
  FROM inquiries i
  UNION ALL
  SELECT l.id,l.client,l.email,l.service,l.brief,'Normal',l.submitted,'Referral',
    COALESCE(e.stage,'Submitted'),p.name,COALESCE(e.quote,0),0,NULL
  FROM leads l JOIN partners p ON l.partner=p.id
  LEFT JOIN events e ON e.lead=l.id AND e.revision=(SELECT MAX(revision) FROM events WHERE lead=l.id)
  UNION ALL
  SELECT id,name,email,service,brief,priority,consent_at,'Manual','Added','',0,profile_version,edited FROM crm_manual`
async function salesRows(q, id) {
  const {results} = await q(`SELECT b.*,o.channel AS gateway,o.total,o.payment,o.fulfillment,o.phone,o.revision AS orderRevision,
      (SELECT json_group_array(json_object('txn',a.txn,'state',a.state,'reference',a.provider_id,'created',a.created,'attempt',a.attempt))
       FROM payment_attempts a WHERE a.lead=o.id) AS attempts,
      (SELECT json_group_array(json_object('status',u.status,'created',u.created,'revision',u.revision))
       FROM order_updates u WHERE u.lead=o.id) AS updates,d.domain,d.years,d.channel,d.price,d.renewal,d.state,d.order_id,s.stage,s.revision,s.priority AS updatedPriority,s.value,
      s.task,s.due,s.closed,s.reason,s.created AS updated
    FROM (${salesBase}) b LEFT JOIN crm_sales s ON b.id=s.lead
      AND s.revision=(SELECT MAX(revision) FROM crm_sales WHERE lead=b.id)
    LEFT JOIN shop_orders o ON o.id=b.id
    LEFT JOIN domain_registrations d ON d.lead=b.id
    ${id?'WHERE b.id=?':''} ORDER BY b.created DESC`,...(id?[id]:[])).all()
  const clients=new Map()
  if(results.some(r=>r.gateway)){
    const records=await q(clientSelect+(id?' WHERE o.id=?':''),...(id?[id]:[])).all()
    for(const row of records.results)clients.set(row.id,clientRecord(row))
  }
  return results.map(({gateway,total,payment,fulfillment,phone,orderRevision,attempts,updates,updatedPriority,amount,domain,years,channel,price,renewal,state,order_id,...row})=>{
    const initial = {Closed:'Lost',Contacted:'Contacted',Quoted:'Proposal',Approved:'Proposal',Paid:'Proposal'}
    return {...row, ...(gateway?{order:{client:clients.get(row.id),channel:gateway,total,payment,fulfillment,phone,revision:orderRevision,
      attempts:JSON.parse(attempts),updates:JSON.parse(updates)}}:{}), ...(domain?{registration:{domain,years,channel,price,renewal,state,order:order_id}}:{}),
      revision:row.revision || 0, priority:updatedPriority || row.priority,
      stage:row.stage || initial[row.original] || 'New', value:row.value ?? amount,
      task:row.task || '', due:row.due || '', reason:row.reason || (row.original==='Closed' && !row.revision?'Previously closed':'')}
  })
}
async function salesApi(op, data, q, now, env, hosted) {
  const live = env.HUB_LIVE==='true' && !hosted
  if (op==='crm-billing'||op==='crm-billing-history') return ownerBilling(op,data,q,now,env)
  if (op==='crm') return reply({rows:await salesRows(q),services,hosted,live,messages:await messageOverview(q,env,now)})
  if (['crm-template','crm-messages','crm-schedule','crm-cancel','crm-stop'].includes(op))
    return messageApi(op,data,q,now,env)
  if (op==='crm-create' || op==='crm-contact') {
    const name=text(data.name,90,2), addr=live ? text(data.email,140,5).toLowerCase() : email(data.email), brief=text(data.brief,800,3)
    if (!name || !/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(addr) || !brief || !services.includes(data.service) ||
      !salesPriorities.includes(data.priority) || data.consent!==true)
      return fail(live?'Check the contact information, brief and permission.':'Check the name, fictional .test email, service, brief, priority and permission.')
    if (op==='crm-contact') {
      const id=text(data.id,14)
      if (!id || !Number.isInteger(data.profileVersion)) return fail('Check the manual contact.')
      const result=await q(`UPDATE OR IGNORE crm_manual SET name=?,email=?,brief=?,service=?,
        profile_version=profile_version+1,edited=? WHERE id=? AND profile_version=?`,
        name,addr,brief,data.service,now,id,data.profileVersion).run()
      if (result.meta.changes) await cancelChanged(q,id,now)
      return result.meta.changes ? reply({id}) : fail('Duplicate contact or newer edit. Refresh and review.',409)
    }
    const id='M-'+key(6).toUpperCase()
    const saved=await q('INSERT OR IGNORE INTO crm_manual(id,name,email,service,brief,priority,consent_at) VALUES(?,?,?,?,?,?,?)',
      id,name,addr,data.service,brief,data.priority,now).run()
    return saved.meta.changes ? reply({id},201) : fail('That manual lead already exists for this service.',409)
  }
  const id=text(data.id,20)
  if (!id) return fail('Choose a lead.')
  const [before]=await salesRows(q,id)
  if (!before) return fail('Lead no longer available. Refresh the CRM.',404)
  if (op==='crm-history') {
    const {results}=await q(`SELECT revision,stage,value,priority,due,task,action,note,reason,created
      FROM crm_sales WHERE lead=? ORDER BY revision DESC`,id).all()
    return reply({results})
  }
  if (before.revision!==data.revision) return fail('This lead changed. Refresh the CRM and review the latest entry.',409)
  if (op.startsWith('crm-client-'))return ownerClient(op,data,before,q,now,env,hosted)
  if (op==='crm-order')return manageOrder(data,env,q,now,before,hosted)
  if (before.order && op==='crm-delete')return fail('Order records must be retained.',409)
  if (before.order && before.order.payment!=='Paid' &&
      (op==='crm-register' || (op==='crm-save' && data.stage==='Won')))
    return fail('Confirm payment first.',409)
  if (op==='crm-verify-domain') return verifyDomain(env,q,now,before,data,hosted)
  if (op==='crm-register') return registerDomain(env,q,now,before,data,hosted)
  if (op==='crm-delete') {
    if (before.registration && !['Requested','Simulated'].includes(before.registration.state))
      return fail('Keep the registration record for reconciliation.',409)
    if (before.source==='Referral' || data.confirm!==id || before.profileVersion!==(data.profileVersion??0)) return fail('Confirm a manual or website record.')
    const table=before.source==='Manual'?'crm_manual':'inquiries'
    const removed=await q(`DELETE FROM ${table} WHERE id=?
      AND NOT EXISTS(SELECT 1 FROM domain_registrations WHERE lead=${table}.id AND state NOT IN ('Requested','Simulated')) ${before.source==='Manual'?'AND profile_version=?':''} AND
      (SELECT COALESCE(MAX(revision),0) FROM crm_sales WHERE lead=?)=?`,id,...(before.source==='Manual'?[before.profileVersion]:[]),id,before.revision).run()
    return removed.meta.changes ? reply({ok:true}) : fail('Refresh before deleting.',409)
  }
  if (op!=='crm-save') return fail('Unknown CRM action.',404)
  const {stage,value,priority,due,task,reason,note,complete}=data
  if (!salesStages.includes(stage) || !salesPriorities.includes(priority) ||
      !Number.isSafeInteger(value) || value<0 || value>10000000000 || (stage==='Won' && !value))
    return fail('Check stage, priority and value. Won sales need a positive amount.')
  if (typeof note!=='string' || note.length>800 || typeof task!=='string' || task.length>160 ||
      typeof due!=='string' || typeof complete!=='boolean' || (complete && !before.due))
    return fail('Check your note and follow-up.')
  if (due && (!/^20\d\d-\d\d-\d\d$/.test(due) || !Number.isFinite(Date.parse(due)) ||
      new Date(due).toISOString().slice(0,10)!==due)) return fail('Enter a valid follow-up date.')
  const open=salesOpen(data)
  if (!!due!==!!task.trim() || (!open && due)) return fail('Provide both a date and a task for an open lead.')
  if (stage==='Lost' ? !salesReasons.includes(reason) : reason!=='') return fail('Select a reason for losing the deal.')
  const closed=open ? null : before.stage===stage && before.closed ? before.closed : now
  const action=[]
  if (stage!==before.stage) action.push(before.stage+' → '+stage)
  if (before.value!==value) action.push('Value updated')
  if (before.priority!==priority) action.push('Priority changed')
  if (complete) action.push('Completed '+before.task)
  if (due && (complete || due!==before.due || task!==before.task)) action.push('Scheduled '+task.trim())
  if (!due && !complete && before.due) action.push('Cancelled '+before.task)
  if (reason && before.reason!==reason) action.push('Reason updated')
  if (!action.length && !note.trim()) return fail('Change a field or add a note before saving.')
  const result=await q(`INSERT INTO crm_sales
    (lead,revision,inquiry,referral,manual,stage,value,priority,due,task,action,note,reason,closed,created)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(lead,revision) DO NOTHING`,
    id,before.revision+1,...salesKeys(before),stage,value,priority,
    due,task.trim(),action.join(' · ') || 'Note added',note.trim(),reason,closed,now).run()
  if (result.meta.changes) await cancelChanged(q,id,now)
  return result.meta.changes ? reply({id}) : fail('Lead changed. Refresh before saving.',409)
}
