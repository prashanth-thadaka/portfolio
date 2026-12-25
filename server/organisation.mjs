// Operator-reviewed service summary. Change the edition whenever the customer-facing text changes.
const policyEdition='VH-48.1'
const serviceTerms=[
  ['Order scope','Review the services, term, total and renewal price. Activation follows payment verification and applicable ownership checks.'],
  ['Privacy','We use the submitted details for account, fulfilment, payment and support. Optional communications can be managed separately.'],
  ['Cancellation and refunds','Request a review from the order before cancelling a service. A request alone does not reverse a payment.'],
  ['Acceptable use','Use only content and software you are authorised to host. Spam and malicious activity are prohibited.'],
  ['Hosting limits','The selected package sets the site, storage and mailbox limits. Confirm additional requirements before purchasing.'],
  ['Web development','Confirm scope, pages and revisions in Projects. Publication requires customer approval.'],
  ['Domains','Availability may change before registration. Review the expiry date and pay renewals on time. Restoration may require separate review.'],
  ['Migration','Keep the source site, email and backups available until the new installation is approved and verified.'],
  ['Backups','Keep a separate copy. Confirm the restore point and what will be replaced before requesting restoration.'],
  ['Support','Response targets depend on priority and service hours. They are estimates for a first reply.'],
  ['Referrals','Only eligible orders qualify. Commissions depend on the approved product and order status.']
]
const memberRoles=['Technical Manager','Billing Manager','Content Manager','Viewer']
const documentGroups=['Agreement','Billing','Website requirements','Design approval','Delivery','Maintenance','Handover']
// Apply before the dispatch batch limit so paused clients cannot block other reminders.
const localHour=now=>new Date(now+19800000).getUTCHours()
function windowFilter(now,accountColumn){
  const hour=localHour(now)
  return `NOT EXISTS(SELECT 1 FROM delivery_choices dc WHERE dc.account=${accountColumn}
    AND (dc.start_hour>${hour} OR dc.end_hour<=${hour}))`
}
async function salesAllowed(q,channel,address,now){
  if(!address||!channel)return true
  const pref=await q(`SELECT d.* FROM delivery_choices d JOIN client_accounts a ON a.id=d.account
    WHERE a.channel=? AND a.email=?`,channel,address).first()
  const hour=localHour(now)
  return !pref||!pref.mute_sales&&hour>=pref.start_hour&&hour<pref.end_hour
}
async function ownerDocuments(env,q,now,data,user){
  const a=await q('SELECT id FROM client_accounts WHERE id=? AND channel=?',text(data.account,80),clientChannel(env)).first()
  if(!a)return fail('Account unavailable.',404)
  const {title,category,body,version}=data
  if(!data.action)return reply({categories:documentGroups,documents:(await q('SELECT title,category,version,recorded FROM customer_documents WHERE account=? ORDER BY recorded DESC',a.id).all()).results})
  if(data.action!=='publish'||!documentGroups.includes(category)||!title||!careNote(title,90)||!body||typeof body!=='string'||body.length>3200||!careNote(body.replace(/\r?\n/g,' '),3200)||
    !Number.isSafeInteger(version)||version<0||data.confirm!==true)return fail('Check the document and approval.')
  const [saved]=await env.DB.batch([q(`INSERT OR IGNORE INTO customer_documents
    SELECT ?,?,?,?,?,?,?,? WHERE ?=(SELECT COALESCE(MAX(version),0) FROM customer_documents WHERE account=? AND title=?)
    AND NOT EXISTS(SELECT 1 FROM customer_documents WHERE account=? AND title=? AND category<>?)`,
    key(16),a.id,title,category,version+1,body,now,user.id,version,a.id,title,a.id,title,category),recordAccess(q,user.id,'document-publish',a.id)])
  return saved.meta.changes?reply({ok:true}):fail('The document changed. Refresh the history.',409)
}
async function teamDesk(request,env,q,now,data,user){
  const channel=clientChannel(env),action=data.action||'list',self=user.id
  const all=async(sql,...args)=>(await q(sql,...args).all()).results
  if(!await intakeLimit(request,q,now,'team-'+(action==='accept'?'accept-':'')+self,action==='accept'?8:75))return fail('Try again later.',429)
  if(action==='invite'){
    const address=identityEmail(data.email,channel)
    if(!address||address===user.email||!memberRoles.includes(data.role)||![1,7,30,90].includes(data.days))return fail('Check member address, role and duration.')
    const id=key(16),secret=key(24)
    const [,saved]=await env.DB.batch([q('UPDATE team_grants SET revoked=? WHERE account=? AND revoked IS NULL AND expires<=?',now,self,now),
      q(`INSERT OR IGNORE INTO team_grants(id,account,address,role,proof,invited,expires)
        VALUES(?,?,?,?,?,?,?)`,id,self,address,data.role,await digest(secret),now,now+data.days*oneDay),
      recordAccess(q,self,'team-invite',id)])
    return saved.meta.changes?reply({secret}):fail('Revoke the current invitation first.',409)
  }
  if(action==='accept'){
    if(!/^[a-f0-9]{48}$/.test(data.secret)||typeof data.secret!=='string')return fail('Invalid invitation.',403)
    const accepted=await q(`UPDATE team_grants SET member=?,accepted=?,proof='' WHERE address=? AND proof=?
      AND expires>? AND invited>? AND revoked IS NULL AND member IS NULL AND account<>?
      AND account IN(SELECT id FROM client_accounts WHERE channel=?) RETURNING id`,
      self,now,user.email,await digest(data.secret),now,now-oneDay,self,channel).first()
    if(!accepted)return fail('Check the invitation and verified address.',403)
    await recordAccess(q,self,'team-accept',accepted.id).run()
    return reply({ok:true})
  }
  if(action==='revoke'){
    const r=await q("UPDATE team_grants SET revoked=?,proof='' WHERE id=? AND account=? AND revoked IS NULL",now,text(data.id,32),self).run()
    if(!r.meta.changes)return fail('Member unavailable.',404)
    await recordAccess(q,self,'team-revoke',data.id).run()
    return reply({ok:true})
  }
  if(action==='preferences'){
    const {start,end,mute}=data
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<9||end>18||start>=end||typeof mute!=='boolean')return fail('Select a delivery window within 09:00–18:00 IST.')
    await env.DB.batch([q('INSERT OR REPLACE INTO delivery_choices VALUES(?,?,?,?,?)',self,start,end,+mute,now),recordAccess(q,self,'delivery-preferences')])
    return reply({ok:true})
  }
  const grant=data.grant?await q(`SELECT g.account,g.role FROM team_grants g JOIN client_accounts a ON a.id=g.account
    WHERE g.id=? AND a.channel=? AND g.member=? AND g.expires>? AND g.revoked IS NULL AND
    NOT EXISTS(SELECT 1 FROM account_security s WHERE s.account=a.id AND s.locked=1)`,text(data.grant,32),channel,self,now).first():null
  if(data.grant&&!grant)return fail('This access is no longer available.',403)
  const id=grant?.account||self,role=grant?.role||'Account Owner'
  const owner=!grant,finance=owner||role==='Billing Manager',technical=owner||role==='Technical Manager',content=owner||role==='Content Manager'
  const allowed=c=>owner||(finance&&c==='Billing')||(technical&&['Maintenance','Handover'].includes(c))||(content&&['Design approval','Delivery','Website requirements'].includes(c))
  if(action==='download'){
    const doc=await q('SELECT * FROM customer_documents WHERE account=? AND id=?',id,text(data.id,32)).first()
    if(!doc||!allowed(doc.category))return fail('Document unavailable.',404)
    await recordAccess(q,self,'document-download',doc.id).run()
    return reply({body:doc.body,title:doc.title,version:doc.version})
  }
  if(action==='request'){
    const kind=content?'design':technical?'hosting':finance?'billing':''
    if(owner||!kind||!data.details||!careNote(data.details,400)||data.details.length<5)return fail('This request is unavailable.',403)
    const lead=text(data.lead,24)
    const valid=await q(`SELECT o.cart FROM shop_orders o JOIN inquiries i ON i.id=o.id JOIN client_accounts a ON a.email=i.email AND o.channel=a.channel
      WHERE o.id=? AND o.payment='Paid' AND a.id=?`,lead,id).first()
    if(!valid||kind==='design'&&!JSON.parse(valid.cart).items.some(i=>i.key==='design')||technical&&!JSON.parse(valid.cart).items.some(i=>cartCatalog.plans[i.key]?.service==='host'))return fail('Order unavailable.',404)
    const ref='S-'+key(6).toUpperCase()
    const r=await q(`INSERT OR IGNORE INTO client_requests(id,lead,kind,action,details,due,created,department)
      SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM team_grants WHERE id=? AND member=? AND revoked IS NULL AND expires>?)`,
      ref,lead,kind,role+' request',data.details,'',now,content?'Design':technical?'Hosting':'Billing',data.grant,self,now).run()
    if(!r.meta.changes)return fail('Check for an existing request or expired access.',409)
    await recordAccess(q,self,'delegated-request',ref).run()
    return reply({ref})
  }
  if(action!=='list')return fail('Unknown action.')
  const docs=(await all('SELECT id,title,version,category,recorded FROM customer_documents WHERE account=? ORDER BY recorded DESC',id)).filter(d=>allowed(d.category))
  const invoices=finance?await all(`SELECT b.lead,d.number,o.total,o.payment,b.created,p.edition,p.summary FROM order_billing b
    JOIN shop_orders o ON o.id=b.lead LEFT JOIN business_documents d ON d.lead=o.id LEFT JOIN policy_receipts p ON p.lead=o.id
    WHERE b.account=? AND o.channel=? ORDER BY b.created DESC`,id,channel):[]
  const sites=await all(`SELECT hostname,status,ssl,updated FROM managed_sites WHERE account=? AND status<>'Retired'`,id)
  const tasks=grant&&role!=='Viewer'?await all(`SELECT o.id,o.cart,o.fulfillment FROM shop_orders o JOIN inquiries i ON i.id=o.id
    JOIN client_accounts a ON a.email=i.email AND a.channel=o.channel WHERE a.id=? AND o.payment='Paid' AND o.id LIKE 'O-%'`,id):[]
  const orders=tasks.filter(r=>finance||JSON.parse(r.cart).items.some(i=>content?i.key==='design':cartCatalog.plans[i.key]?.service==='host')).map(({id,fulfillment})=>({id,fulfillment}))
  if(grant)await recordAccess(q,self,'team-view',data.grant).run()
  return reply({role,docs,invoices,sites,orders,...owner?{
    preferences:await q('SELECT * FROM delivery_choices WHERE account=?',id).first(),
    roles:memberRoles,grants:await all(`SELECT id,address,role,expires,accepted,invited FROM team_grants WHERE account=? AND revoked IS NULL AND expires>?`,self,now),
    shared:await all(`SELECT g.id,a.email,g.role,g.expires FROM team_grants g JOIN client_accounts a ON a.id=g.account WHERE g.member=? AND g.revoked IS NULL AND g.expires>? AND a.channel=?`,self,now,channel),
    history:await all(`SELECT e.action,e.recorded FROM access_events e WHERE e.reference IN(SELECT id FROM team_grants WHERE account=?
      UNION SELECT id FROM customer_documents WHERE account=?) ORDER BY e.recorded DESC LIMIT 40`,self,self)
  }:{}})
}
