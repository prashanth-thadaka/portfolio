// Client sessions never confer partner or CRM rights. An order ticket cannot unlock an email account.
const serviceActions={hosting:['Renew hosting','Change plan','Hosting support','Website migration','WordPress assistance','Business email setup','SSL assistance','DNS assistance','Upgrade hosting','Downgrade hosting','DNS changes','Email accounts','Backup request','Restore request','Cancel hosting','PHP version','Additional website'],domain:['Renew domain','Change nameservers','Domain support','DNS changes','Cancel renewal','Change domain lock','Update domain contact','Domain transfer','Verify ownership','Renewal preferences']}
function clientChannel(env){
  const mode=env.PAYU_MODE||'preview'
  return (env.HUB_LIVE==='true'?mode==='live':['preview','sandbox'].includes(mode))?mode:null
}
async function clientAuth(op,request,q,now,data,channel,env){
  const cookie=value=>'vhClient='+value+'; HttpOnly; SameSite=Strict; Path=/api/partner/; Max-Age='+
    (value?28800:0)+(request.url.startsWith('https:')?'; Secure':'')
  const token=await digest(request.headers.get('cookie')?.match(/(?:^|;\s*)vhClient=([a-f0-9]{64})\b/)?.[1]||'')
  if(op==='client-logout'){
    await q('DELETE FROM client_sessions WHERE token=?',token).run()
    return reply({ok:true},200,cookie(''))
  }
  if(op!=='client-login' && op!=='client-activate')
    return q(`SELECT a.id,a.email,a.revision,s.token session FROM client_sessions s JOIN client_accounts a ON s.account=a.id
      WHERE s.token=? AND s.expires>? AND s.revision=a.revision AND a.channel=? AND NOT EXISTS (SELECT 1 FROM account_security WHERE account=a.id AND locked=1)`,token,now,channel).first()
  const email=text(data.email,140).toLowerCase()
  if (!await intakeLimit(request,q,now,'client-login',10) ||
      !await intakeLimit(request,q,now,'client-login:'+email,6))return fail('Too many attempts. Try again in ten minutes.',429)
  if(typeof data.password!=='string' || data.password.length<12 || data.password.length>128)
    return fail('Use a password of 12 to 128 characters.')
  const account=await byLogin(q,channel,email)
  const activate=op==='client-activate', salt=activate?key(16):account?.salt||key(16)
  const hash=await passwordHash(data.password,salt)
  const denied=()=>fail('Check your email and credentials or request a new activation code.',401)
  if(!account)return denied()
  const security=await q('SELECT * FROM account_security WHERE account=?',account.id).first()
  if(security?.locked||activate&&productionBuild)return denied()
  if(activate){
    const proof=await digest(text(data.code,32,32).toLowerCase())
    const used=await q(`UPDATE client_accounts SET salt=?,password_hash=?,revision=revision+1,code_hash=NULL,code_expiry=NULL
      WHERE id=? AND code_hash=? AND code_expiry>? AND revision=?`,salt,hash,account.id,proof,now,account.revision).run()
    if(!used.meta.changes)return denied()
    account.revision++
  }else if(!account.password_hash || account.password_hash!==hash)return denied()
  const device=await q('SELECT * FROM client_factors WHERE account=? AND enabled=1',account.id).first()
  if(device){
    if(!data.code)return reply({challenge:true,authenticator:true})
    if(!await verifyClientFactor(env,q,account.id,device,data.code,now))return denied()
    if(data.code.length===32)await recordAccess(q,account.id,'recovery-key-used').run()
  }else if(security?.second_factor){
    if(!data.code){
      await issueCode(env,q,now,email,'login')
      return reply({challenge:true})
    }
    if(!await consumeCode(q,now,email,'login',data.code))return denied()
  }
  await recordAccess(q,account.id,'client-login').run()
  return clientSession(request,q,now,account,!!device&&data.code.length===32)
}

function clientServices(row,cart,records) {
  const services=[],bills=JSON.parse(row.bills)
  for(const kind of ['hosting','domain']){
    const domain=kind==='domain'
    const index=cart.items.findIndex(i=>domain?i.key==='domains':cartCatalog.plans[i.key]?.service==='host')
    if(index<0 || (domain && !cart.registration))continue
    const stored=records.find(s=>s.kind===kind)
    const label=domain?cart.registration.domain:cart.invoiceLines[index].split(' · ₹')[0]
    const term=domain?cart.registration.years+(cart.registration.years===1?' year':' years'):cart.term
    const registered=['Registered','Simulated'].includes(row.domain_state)
    const eligible=row.payment==='Paid' && (!domain || registered)
    const renewal=eligible && stored?.renewal || ''
    let state=row.payment!=='Paid'?'Payment '+row.payment.toLowerCase():
      domain && !registered?row.domain_state||'Registration requested':renewal?'Active':domain?'Registered':'Setup pending'
    const bill=eligible&&bills.find(b=>b.kind===kind&&b.due===renewal&&b.hostname===stored?.hostname)
    if(!domain&&bill?.access&&['Suspending','Suspended','Restoring','Review'].includes(bill.access))
      state=bill.access==='Review'?'Under review':bill.access
    if(typeof bill?.alerts==='string')bill.alerts=JSON.parse(bill.alerts)
    const recent=bills.filter(b=>b.kind===kind&&b.hostname===stored?.hostname&&b.id!==bill?.id)
      .flatMap(b=>(typeof b.alerts==='string'?JSON.parse(b.alerts):b.alerts).map(a=>({...a,bill:b.id})))
      .sort((a,b)=>b.updated-a.updated).slice(0,8)
    services.push({progress:stored?.progress?JSON.parse(stored.progress):{},setupVersion:stored?.setupVersion||0,recent,billing:!!stored?.billing,kind,label,term,state,renewal,eligible,bill,email:!!stored?.email,whatsapp:!!stored?.whatsapp,
      phoneHint:stored?.hint||'',notice:stored?.notice??30,revision:stored?.revision||0,
      hostname:domain?label:stored?.hostname||'',actions:serviceActions[kind]})
  }
  return services
}
const clientSelect=`SELECT o.id,o.cart,o.total,o.channel,o.payment,o.fulfillment,i.name,i.email,i.consent_at created,
    d.state domain_state,
    (SELECT json_object('kind','registration','host',d.domain,'state',j.state,'note',j.note,'updated',j.updated,
      'renewal',j.completed_date) FROM registration_jobs j WHERE j.id=o.id) registration_job,
    (SELECT json_object('kind',j.kind,'host',j.host,'state',j.state,'note',j.note,'updated',j.updated,
      'extension',j.id<>j.source,'challenge',CASE WHEN j.state IN ('Queued','Checking') AND j.channel<>'preview' THEN j.challenge END,
      'username',CASE WHEN j.state='Completed' THEN j.username END,'renewal',j.completed_date)
      FROM service_jobs j WHERE j.id=o.id) setup,
    (SELECT json_group_array(json_object('id',b.id,'kind',b.kind,'hostname',b.hostname,'term',b.term,
        'access',ha.state,'suspendOn',ha.suspend_on,'accessNote',ha.note,'suspendedAt',ha.suspended,
        'total',b.total,'issued',b.issued,'due',b.due,'payment',COALESCE(p.payment,'Due'),
        'attempt',COALESCE((SELECT MAX(attempt) FROM payment_attempts WHERE lead=b.id),0),
        'alerts',(SELECT json_group_array(json_object('event',a.event,'channel',a.channel,'state',a.state,'updated',a.updated))
          FROM invoice_alerts a WHERE a.bill=b.id)))
      FROM renewal_bills b LEFT JOIN shop_orders p ON p.id=b.id LEFT JOIN hosting_access ha ON ha.bill=b.id WHERE b.lead=o.id) bills,
    (SELECT json_group_array(json_object('kind',s.kind,'hostname',s.hostname,'renewal',s.renewal,'notice',s.notice,'revision',s.revision,
      'progress',w.progress,'setupVersion',w.revision,'billing',s.billing_at,'email',s.email_at,'whatsapp',s.whatsapp_at,'hint',substr(s.verified_phone,-4)))
      FROM client_services s LEFT JOIN service_setup w ON w.lead=s.lead AND w.kind=s.kind AND w.hostname=s.hostname
      WHERE s.lead=o.id) AS services,
    (SELECT json_group_array(json_object('id',r.id,'kind',r.kind,'action',r.action,'details',r.details,'created',r.created,
      'state',r.state,'response',r.response,'closed',r.closed,'rating',r.rating,
      'replied',(SELECT MAX(created) FROM ticket_posts p WHERE p.request=r.id AND p.kind='Reply' AND p.author='Team'))) FROM client_requests r WHERE r.lead=o.id) AS requests
  FROM shop_orders o JOIN inquiries i ON o.id=i.id LEFT JOIN domain_registrations d ON d.lead=o.id`
function clientRecord(row){
  const cart=JSON.parse(row.cart)
  const services=clientServices(row,cart,JSON.parse(row.services))
  return {services,registrationJob:row.registration_job?JSON.parse(row.registration_job):null,setup:row.setup?JSON.parse(row.setup):null,requests:JSON.parse(row.requests).sort((a,b)=>b.created-a.created)}
}
async function clientOrders(q,channel,account,proof) {
  const {results}=await q(clientSelect.replace('FROM shop_orders o',`,
    (SELECT billing FROM order_billing WHERE lead=o.id) billingProfile,
    (SELECT prices FROM order_billing WHERE lead=o.id) priceSummary,
    (SELECT json_group_array(json_object('attempt',a.attempt,'txn',a.txn,'state',a.state,'provider',a.provider_id,
      'created',a.created,'checked',a.checked)) FROM payment_attempts a WHERE a.lead=o.id) AS attempts
    FROM shop_orders o`)+
    ' WHERE o.channel=? AND '+(account?'i.email=?':'o.ticket_hash=?')+' ORDER BY i.consent_at DESC',
    channel,account?account.email:proof).all()
  return results.map(row=>{
    const {id,created,total,payment,fulfillment,name,email}=row
    const cart=JSON.parse(row.cart)
    const attempts=JSON.parse(row.attempts).sort((a,b)=>b.attempt-a.attempt)
    const invoice=payment==='Paid'?{number:id.startsWith('R-')?id:'INV-'+id.slice(2),issued:attempts[0].checked||created}:null
    return {id,created,total,payment,fulfillment,name,email,channel,attempts,invoice,...account&&cart.migrate?{migrate:true}:{},
      ...account&&row.billingProfile?{billing:JSON.parse(row.billingProfile),prices:JSON.parse(row.priceSummary)}:{},
      lines:cart.invoiceLines,...clientRecord(row)}
  })
}
function panelOrigin(env){
  const origin=env.CLIENT_CPANEL_ORIGIN
  return typeof origin==='string' && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::2083)?$/.test(origin)?origin:''
}
async function clientApi(op,request,env,q,now,data){
  const channel=clientChannel(env)
  if(!channel && op!=='client-logout')return fail('Client access is unavailable.',503)
  if(op==='client-complete')return completeClient(request,env,q,now,data,channel)
  const account=await clientAuth(op,request,q,now,data,channel,env)
  if(account instanceof Response)return account
  const proof=!account && typeof data.ticket==='string' && /^[a-f0-9]{64}$/.test(data.ticket)?await digest(data.ticket):''
  if(!account && (!proof||productionBuild))return fail('Sign in to see your orders.',401)
  if(account&&op==='client-draft')return journeyDraft(request,q,now,data,account)
  if(account&&op==='client-team')return teamDesk(request,env,q,now,data,account)
  if(account&&op==='client-monitor')return monitorAction(env,q,now,data,account,true)
  if(account&&op==='client-care')return careDesk(request,env,q,now,data,account,true)
  if(account&&op==='client-projects')return projectDesk(request,env,q,now,data,account,true)
  if(account&&op==='client-files')return privateFile(request,env,q,now,data,{...account,role:'Client'})
  if(account&&op==='client-cart')return savedBasket(request,env,q,now,data,account)
  if(account&&op==='client-refund')return refundRequest(request,env,q,now,data,account)
  if(account&&op==='client-service')return serviceDesk(request,env,q,now,data,account)
  if(account&&op==='client-factor')return factorSettings(request,env,q,now,account,data)
  if(account&&op==='client-inbox')return inboxSettings(request,q,now,account,data)
  if(account&&['client-ticket','client-tickets'].includes(op))
    return ticketDesk(op,request,env,q,now,data,{...account,role:'Client'})
  if(account&&['client-profile','client-save-profile','client-password','client-security','client-change-email','client-sessions','client-remove-session'].includes(op))
    return accountTools(op,request,env,q,now,account,data)
  if(account && op==='client-dashboard')await issueRenewals(env,q,now,account.email)
  const orders=await clientOrders(q,channel,account,proof)
  if(account)for(const order of orders)for(const s of order.services){
    const b=s.bill
    if(s.kind!=='hosting'||!b?.access)continue
    b.latePayment=accessEnabled(env,channel)&&['Scheduled','Suspended','Exempt'].includes(b.access)&&
      (b.access==='Suspended'||nextTerm(b.due,b.term==='1 month'?1:12)>renewalDay(now))
    if(env.HOSTING_RESTORE_ONLY==='true'||!accessEnabled(env,channel))delete b.suspendOn
  }
  if(!account && !orders.length)return fail('This checkout session is unavailable.',401)
  if(!account)for(const order of orders){
    order.requests=[]
    for(const s of order.services){
      delete s.progress
      delete s.setupVersion
      delete s.bill
      delete s.billing
      delete s.recent
      delete s.phoneHint
      delete s.email
      delete s.whatsapp
    }
    delete order.name
    delete order.email
    if(order.setup)delete order.setup.username
    for(const a of order.attempts)delete a.provider
  }
  if(op==='client-dashboard')return reply({orders,channel,...account?{care:await careNotices(q,{...account,channel}),backups:(await q(`SELECT b.* FROM service_backups b JOIN inquiries i ON i.id=b.lead JOIN shop_orders o ON o.id=i.id WHERE i.email=? AND o.channel=? AND o.payment='Paid' ORDER BY stamp DESC`,account.email,channel).all()).results,
    drafts:(await q('SELECT tool,expires FROM journey_drafts WHERE account=? AND expires>?',account.id,now).all()).results,
    saved:(await q('SELECT expires,reminder,saved FROM recovery_carts WHERE account=? AND expires>?',account.id,now).first())||null}:{}, ...account?{business:{...await clientBusiness(q,account,channel),sso:env.CLIENT_SSO===channel&&!!panelOrigin(env)}}:{},...account?{profile:await profileFor(q,account),inbox:await inboxState(q,account,env),targets:setupTargets(env,channel)}:{},limited:!account,panel:account?panelOrigin(env):''})
  if(!account)return fail('Sign in to manage your services.',403)
  const order=orders.find(o=>o.id===data.id)
  if(!order)return fail('Order unavailable.',404)
  if(op==='client-refresh'){
    if(!await intakeLimit(request,q,now,'client-verify',12))return fail('Please try again later.',429)
    const config=payuSettings(env), o=await lastOrder(q,order.id)
    if(config?.verify && config.channel===channel && o.payment==='Pending' && (!o.checked || now-o.checked>10000))
      await applyPayment(env,q,o,await verifiedPayment(config,o))
    return reply({ok:true})
  }
  const service=order.services.find(s=>s.kind===data.kind)
  if(!service || order.payment!=='Paid')return fail('Choose a paid service.',409)
  if(op==='client-change')return serviceChange(request,env,q,now,data,account,order,service)
  if(op==='client-setup')return saveSetup(request,env,q,now,order,service,data)
  if(op==='client-renew')return payRenewal(request,env,q,now,data,order,service)
  if(op==='client-reminder'){
    if(!service.renewal&&data.billing===true)return fail('Confirm the service before enabling billing updates.')
    if(service.renewal)return renewalPreferences(q,now,data,order,service)
    if(![0,1,7,14,30,60].includes(data.days))return fail('Choose a reminder period.')
    await q(`INSERT INTO client_services(lead,kind,notice) VALUES(?,?,?)
      ON CONFLICT(lead,kind) DO UPDATE SET notice=excluded.notice`,order.id,service.kind,data.days).run()
    return reply({ok:true})
  }
  if(op==='client-request'){
    const details=text(data.details,400,0)
    if(['Change domain lock','Update domain contact','Domain transfer','Verify ownership','Renewal preferences','PHP version','Additional website'].includes(data.action)&&
      (data.confirm!==order.id||!careNote(details,400)))return fail('Confirm the order reference and remove credentials.')
    if(!service.actions.includes(data.action) || details!==data.details || /[<>\x00-\x1f]/.test(details) ||
      (!data.action.startsWith('Renew') && details.length<3) || data.consent!==true)
      return fail('Check the action, details and permission to submit.')
    if(!await intakeLimit(request,q,now,'client-request',12))return fail('Too many requests. Try again later.',429)
    const id='S-'+key(6).toUpperCase()
    const department=/Renew|Cancel|Upgrade|Downgrade/.test(data.action)?'Billing':service.kind==='domain'||data.action.includes('DNS')?'Domains':'Hosting'
    const saved=await q(`INSERT OR IGNORE INTO client_requests(id,lead,kind,action,details,due,created,department)
      VALUES(?,?,?,?,?,?,?,?)`,id,order.id,service.kind,data.action,details,service.renewal,now,department).run()
    return saved.meta.changes?reply({id}):fail('This request is already open.',409)
  }
  return fail('Unknown action.',404)
}

// The owner manages accounts. Assigned support staff may only resolve service requests.
async function ownerClient(op,data,before,q,now,env,hosted,agent=''){
  const {id,order,email}=before
  if(!order || order.channel!==clientChannel(env) || hosted && order.channel!=='preview')return fail('Order unavailable.',403)
  if(op==='crm-client-access'){
    if(data.confirm!==email)return fail('Confirm the verified account email.')
    if(productionBuild){
      const updated=await q(`INSERT INTO account_security(account,locked) SELECT id,? FROM client_accounts WHERE email=? AND channel=?
        ON CONFLICT(account) DO UPDATE SET locked=excluded.locked`,data.revoke?1:0,email,order.channel).run()
      if(!updated.meta.changes)return fail('No registered account for this order.',404)
      await q('UPDATE client_accounts SET revision=revision+1 WHERE email=? AND channel=?',email,order.channel).run()
      return reply({revoked:!!data.revoke,restored:!data.revoke})
    }
    if(data.revoke===true){
      await env.DB.batch([
        q(`UPDATE client_accounts SET revision=revision+1,password_hash=NULL,salt=NULL,code_hash=NULL,code_expiry=NULL
          WHERE email=? AND channel=?`,email,order.channel),
        q(`UPDATE client_services SET whatsapp_at=NULL,email_at=NULL,billing_at=NULL,verified_phone=NULL,revision=revision+1
          WHERE lead IN (SELECT o.id FROM shop_orders o JOIN inquiries i ON i.id=o.id WHERE i.email=? AND o.channel=?)`,email,order.channel)
      ])
      return reply({revoked:true})
    }
    const code=key(16)
    await q(`INSERT INTO client_accounts(id,channel,email,code_hash,code_expiry) VALUES(?,?,?,?,?)
      ON CONFLICT(channel,email) DO UPDATE SET code_hash=excluded.code_hash,code_expiry=excluded.code_expiry`,
      key(16),order.channel,email,await digest(code),now+1800000).run()
    return reply({code})
  }
  const service=order.client.services.find(s=>s.kind===data.kind)
  if(!service || order.payment!=='Paid')return fail('Select a paid service.',409)
  if(op==='crm-client-exempt'){
    if(data.kind!=='hosting'||!service.bill||data.bill!==service.bill.id||data.confirm!==true)
      return fail('Select the current hosting invoice.',409)
    const saved=await q(`UPDATE hosting_access SET state='Exempt',updated=?,note='Owner waived suspension for this invoice.'
      WHERE bill=? AND state='Scheduled' AND suspend_sent IS NULL AND EXISTS(SELECT 1 FROM renewal_bills b
        JOIN client_services s ON b.lead=s.lead AND s.kind=b.kind AND s.renewal=b.due AND s.hostname=b.hostname
        WHERE b.id=hosting_access.bill AND b.lead=? AND b.kind='hosting')`,now,data.bill,id).run()
    return saved.meta.changes?reply({ok:true}):fail('Refresh the invoice and check the hosting status.',409)
  }
  if(op==='crm-client-service'){
    const hostname=service.kind==='domain'?service.label:text(data.hostname,253).toLowerCase()
    const renewal=text(data.renewal,10)
    if(!service.eligible || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(hostname) ||
      hostname.split('.').some(part=>!part || part.length>63 || part.startsWith('-') || part.endsWith('-')) ||
      !/^20\d\d-\d\d-\d\d$/.test(renewal) || !Number.isFinite(Date.parse(renewal)) ||
      new Date(renewal).toISOString().slice(0,10)!==renewal)return fail('Confirm service activation, hostname and renewal date.')
    if(data.serviceRevision!==service.revision)return fail('Refresh before updating this service.',409)
    const phone=data.verifyPhone===true && /^[6-9]\d{9}$/.test(order.phone)?'+91'+order.phone:null
    if(data.verifyPhone===true&&!phone)return fail('Verify the Indian mobile number before enabling WhatsApp.')
    const saved=await q(`INSERT INTO client_services(lead,kind,hostname,renewal,revision,verified_phone) VALUES(?,?,?,?,1,?)
      ON CONFLICT(lead,kind) DO UPDATE SET
        whatsapp_at=CASE WHEN excluded.verified_phone=verified_phone AND hostname=excluded.hostname THEN whatsapp_at END,
        email_at=CASE WHEN hostname=excluded.hostname THEN email_at END,
        billing_at=CASE WHEN hostname=excluded.hostname AND (email_at IS NOT NULL OR
          (whatsapp_at IS NOT NULL AND verified_phone=excluded.verified_phone)) THEN billing_at END,
        verified_phone=excluded.verified_phone,hostname=excluded.hostname,renewal=excluded.renewal,revision=revision+1
      WHERE revision=? AND NOT EXISTS(SELECT 1 FROM hosting_access a JOIN renewal_bills b ON b.id=a.bill
        WHERE b.lead=client_services.lead AND b.kind=client_services.kind AND b.due=client_services.renewal
        AND a.state IN ('Suspending','Suspended','Restoring'))
      AND NOT EXISTS(SELECT 1 FROM service_jobs j WHERE j.source=client_services.lead
        AND j.kind=client_services.kind AND j.state IN ('Queued','Checking','Verifying'))
        AND NOT EXISTS(SELECT 1 FROM renewal_bills b JOIN shop_orders p ON b.id=p.id
        WHERE b.lead=client_services.lead AND b.kind=client_services.kind AND b.due=client_services.renewal
          AND (p.payment IN ('Pending','Review') OR (p.payment='Paid' AND excluded.renewal<=b.due)))`,
        id,service.kind,hostname,renewal,phone,data.serviceRevision).run()
    return saved.meta.changes?reply({ok:true}):fail('Refresh the service. Resolve pending payments and advance paid renewal dates first.',409)
  }
  if(op==='crm-client-resolve'){
    const note=text(data.response,300,3)
    if(!note || /[<>\x00-\x1f]/.test(note) || !['Completed','Declined'].includes(data.state))
      return fail('Write a customer-facing resolution.')
    const closed=await q(`UPDATE client_requests SET response=?,state=?,closed=?,version=version+1 WHERE id=? AND lead=? AND kind=?
      AND state='Open' AND NOT EXISTS(SELECT 1 FROM service_changes c WHERE c.request=client_requests.id) AND (?='' OR assignee='' OR assignee=?) AND (?='Declined' OR action NOT LIKE 'Renew%' OR due<?)`,
      note,data.state,now,text(data.request,14),id,service.kind,agent,agent,data.state,service.renewal).run()
    return closed.meta.changes?reply({ok:true}):fail('Refresh the request. A completed renewal needs a later confirmed date.',409)
  }
  return fail('Unknown client action.',404)
}
