const paymentGuard=table=>`EXISTS(SELECT 1 FROM shop_orders o JOIN payment_attempts a ON a.lead=o.id
    WHERE o.id=${table}.id AND o.payment='Paid' AND o.channel=${table}.channel AND o.fulfillment='Ready'
    AND a.state='Paid' AND (o.channel='preview' OR a.provider_id IS NOT NULL)
    AND a.attempt=(SELECT MAX(attempt) FROM payment_attempts WHERE lead=o.id))
  AND COALESCE((SELECT stage FROM crm_sales WHERE lead=${table}.id ORDER BY revision DESC LIMIT 1),'New')<>'Lost'`
const serviceGuard=paymentGuard('service_jobs')+`
  AND EXISTS(SELECT 1 FROM shop_orders p WHERE p.id=service_jobs.source AND p.payment='Paid' AND p.channel=service_jobs.channel)`
const serviceScope=`((kind='hosting' AND id=source AND NOT EXISTS(SELECT 1 FROM client_services s WHERE s.lead=service_jobs.source
    AND s.kind='hosting' AND s.renewal<>''))
  OR (id<>source AND EXISTS(SELECT 1 FROM client_services s JOIN renewal_bills b ON b.lead=s.lead AND b.kind=s.kind
    WHERE b.id=service_jobs.id AND s.kind=service_jobs.kind AND s.lead=service_jobs.source AND s.renewal=b.due
    AND s.hostname=b.hostname AND s.hostname=service_jobs.host)))`
async function finishService(env,q,j,date,complete){
  const now=Date.now(),note=j.channel==='preview'?'Simulated successfully. No provider changes.':
    j.restore?'WHM confirmed reactivation and hosting renewal.':j.kind==='domain'?'ResellerClub confirmed the new expiry.':j.id!==j.source?'Hosting renewed on the existing cPanel account.':'WHM confirmed the active cPanel account.'
  // Use a unique receipt so a stale worker cannot repeat local completion.
  const claim=key(12)
  const results=await env.DB.batch([
    q(`UPDATE service_jobs SET state='Completed',completed_date=?,note=?,updated=?,next_check=0,receipt=?
       WHERE id=? AND state='Verifying' AND ${serviceGuard} AND ${serviceScope}`,date,note,now,claim,j.id),
    q(`UPDATE hosting_access SET state=CASE WHEN state='Restoring' THEN 'Restored' ELSE 'Renewed' END,
      restored=CASE WHEN state='Restoring' THEN ? END,updated=?,note=?
      WHERE bill=? AND EXISTS(SELECT 1 FROM service_jobs WHERE id=? AND receipt=?)`,now,now,note,j.id,j.id,claim),
    q(`INSERT INTO client_services(lead,kind,hostname,renewal,revision)
      SELECT source,kind,host,completed_date,1 FROM service_jobs WHERE id=? AND receipt=?
      ON CONFLICT(lead,kind) DO UPDATE SET hostname=excluded.hostname,renewal=excluded.renewal,revision=revision+1`,j.id,claim),
    q(`UPDATE shop_orders SET fulfillment='Completed',updated=?,revision=revision+1
      WHERE id=? AND ?=1 AND EXISTS(SELECT 1 FROM service_jobs WHERE id=? AND receipt=?)`,
      now,j.id,complete?1:0,j.id,claim),
    q(`INSERT INTO order_updates(lead,revision,status,created)
      SELECT id,revision,fulfillment,updated FROM shop_orders WHERE id=? AND fulfillment='Completed'
      AND EXISTS(SELECT 1 FROM service_jobs WHERE id=? AND receipt=?)`,j.id,j.id,claim)
  ])
  return !!results[0].meta.changes
}
async function runServiceJob(env,q,j,now){
  const preview=j.channel==='preview',hosting=j.kind==='hosting',cart=JSON.parse(j.cart)
  const retry=(note,delay=300000)=>q(`UPDATE service_jobs SET state=?,note=?,updated=?,next_check=?
    WHERE id=? AND state IN ('Checking','Verifying')`,j.attempts>=12&&j.submitted?'Review':j.submitted?'Verifying':'Queued',
    note,now,now+delay,j.id).run()
  const review=note=>q(`UPDATE service_jobs SET state='Review',note=?,updated=? WHERE id=? AND state IN ('Checking','Verifying')`,
    note,now,j.id).run()
  const registered=preview?'Simulated':'Registered'
  const rc=registrar(env,j.channel==='live'?'live':'test')
  let whm,expiry,term
  const extension=hosting&&j.id!==j.source
  if(hosting){
    const original=extension?JSON.parse(j.original):cart
    const item=hostItem(original)
    const source=item&&env.book?.costs[item.key+':'+item.tier]
    if(!j.submitted&&!extension&&item&&await supplierHold(env,q,j.channel,item.key+':'+item.tier,now,cart.prepaid||1))return review('Check supplier funds and plan before setup.')
    if(!j.submitted&&(source?.method==='Manual'||source?.method==='WHM'&&whmSettings(env,j.channel,item)?.plan!==source.mapping))
      return review('Review the current supplier plan before provisioning.')
    if(!item||!['monthly','annual'].includes(original.term))return review('Check the hosting plan.')
    term=original.term==='monthly'?1:12*(extension?1:original.prepaid||1)
    if(extension){
      j.restore=['Suspended','Restoring'].includes(j.access)
      if(j.access==='Suspending')return retry('Waiting for hosting status.',60000)
      if(j.access==='Review')return review('Contact support to confirm the hosting status.')
      if(j.restore&&!accessEnabled(env,j.channel))return retry('Hosting reactivation is paused.')
      const late=j.due<renewalDay(now)&&!j.submitted
      if(!j.due||cart.due!==j.due||cart.renewalOf!==j.source||cart.kind!=='hosting'||
          j.term!==(term===1?'1 month':'1 year')||j.invoice_total!==j.total||j.email!==j.original_email||
          late&&!j.restore&&(!['Scheduled','Exempt'].includes(j.access)||nextTerm(j.due,term)<=renewalDay(now)))
        return review('Check the hosting invoice, owner and current subscription date.')
      if(!preview&&(j.setup_state!=='Completed'||j.original_host!==j.host||!j.account||
          j.original_channel!==j.channel))
        return review('Verify the original hosting account before extending this subscription.')
    }
    whm=whmSettings(env,j.channel,item)
    if(!whm)return retry('Awaiting hosting configuration.')
    if(extension&&!preview&&(j.original_provider!==whm.origin+'|'+whm.owner||j.original_plan!==whm.plan))
      return review('The original WHM server or package changed.')
    if(!extension&&!j.submitted){
      if(cart.registration){
        if(j.registration!==registered || j.domain!==j.host || j.domain_channel!==j.channel)
          return retry('Waiting for the domain registration.')
        if(!preview && (rc?.channel!==j.channel || !await registrationDetails(rc,j)))
          return retry('Waiting for registrar confirmation.')
      }else if(!preview && (!j.challenge||!await dnsProof(j)))
        return retry('Waiting for DNS ownership verification.')
    }
  }else{
    if(!j.due||j.term!=='1 year'||j.registration!==registered||j.domain!==j.host||
        j.domain_channel!==j.channel||cart.renewalOf!==j.source||cart.kind!=='domain'||j.total!==j.invoice_total)
      return review('Review the linked renewal invoice and registration.')
    if(!preview && (rc?.channel!==j.channel || env[j.channel==='live'?'RC_LIVE_RENEW':'RC_TEST_RENEW']!=='true'))
      return retry('Awaiting registrar configuration.')
    if(!j.submitted){
      if(await supplierHold(env,q,j.channel,'domain:'+j.host.split('.').slice(1).join('.'),now,1,true))return review('Check supplier funds before renewal.')
      if(j.due<renewalDay(now))return review('The renewal date has passed. Check the registrar.')
      if(!preview){
        const d=await registrationDetails(rc,j)
        if(!d)return retry('Waiting for matching registrar details.')
        expiry=Number(d.endtime)
        if(renewalDay(expiry*1000)!==j.due || expiry*1000<=now ||
            [d.autorenew,d.ispremium,d.isprivacyprotected,d.premiumdnsenabled].some(x=>['true','1'].includes(String(x).toLowerCase())))
          return review('Check the expiry, add-ons and automatic renewal at the registrar.')
      }
    }
  }
  const provider=hosting?(preview?'preview':whm.origin+'|'+whm.owner):j.order_id||j.source
  if(!j.submitted){
    const locked=await q(`UPDATE OR IGNORE service_jobs SET state='Verifying',submitted=?,updated=?,provider=?,package=?,
      previous=?,attempts=0,next_check=?,note='Waiting for provider confirmation.'
      WHERE id=? AND state='Checking' AND submitted IS NULL AND ${serviceGuard} AND ${serviceScope}`,
      now,now,provider,whm?.plan||null,expiry||null,now+120000,j.id).run()
    if(!locked.meta.changes)return review('Order changed or another setup already exists. Check before continuing.')
    j.submitted=now
    j.previous=expiry
    j.attempts=0
    if(!preview&&!extension){
      if(hosting){
        const created=await whmCall(whm,'createacct',{domain:j.host,username:j.username,plan:whm.plan,contactemail:j.email,
          password:'Va7!'+key(24),reseller:'0',forcedns:'0',showpass:'n'})
        if(created?.metadata && Number(created.metadata.result)!==1)return review('WHM declined setup. Check the account in WHM.')
      }else{
        const response=await rcCall(rc,'renew',{'order-id':j.order_id,years:'1','exp-date':String(expiry),'invoice-option':'NoInvoice'})
        if(response && (response.status==='ERROR'||response.entityid!=null&&String(response.entityid)!==j.order_id||
            response.description!=null&&String(response.description).toLowerCase()!==j.host))
          return review('Check the registrar response before proceeding.')
      }
    }
  }else if(j.provider!==provider||hosting&&j.package!==whm.plan)
    return review('Provider settings changed. Check the original account.')
  let date
  if(hosting){
    if(j.restore){
      const status=await restoreHosting(q,j,whm,now)
      if(status==='Review'||status==='Wait'&&j.attempts>=12){
        await q(`UPDATE hosting_access SET state='Review',updated=?,note='Check hosting restrictions with support.'
          WHERE bill=? AND state IN ('Restoring','Suspended')`,now,j.id).run()
        return review('Verify the WHM suspension and payment before taking any action.')
      }
      if(status==='Wait')return retry('Waiting for WHM reactivation confirmation.')
    }else if(!preview){
      const status=await whmAccount(whm,extension?j.account:j.username,j.host,j.email)
      if(status==='Unknown')return retry('Waiting for WHM account confirmation.')
      if(status!=='Active')return review('WHM account details need owner review.')
    }
    date=nextTerm(j.restore?renewalDay(now):extension?j.due:renewalDay(j.submitted),term)
  }else if(preview)date=nextTerm(j.due,12)
  else{
    const confirmed=await registrationDetails(rc,j)
    if(!confirmed||Number(confirmed.endtime)<=j.previous)return retry('Waiting for the updated registry expiry.')
    const days=(Number(confirmed.endtime)-j.previous)/86400
    if(days<364||days>367)return review('Unexpected extension period. Check the registrar.')
    date=renewalDay(Number(confirmed.endtime)*1000)
  }
  const complete=extension||!hosting||cart.items.every(i=>i.key===hostItem(cart).key||i.key==='domains')
  if(!await finishService(env,q,j,date,complete))await review('Payment or service changed. Reconcile the provider result.')
}
async function processServices(env,now){
  const channel=clientChannel(env)
  if(!channel||!enabledFor(env,channel))return
  const q=messageQuery(env)
  if(channel!=='preview'&&!payuSettings(env)?.verify)return
  if(channel==='live'&&(env.PAYU_LIVE_ENABLED!=='true'||baseBook(env).examplePricing||await intakeMode(env,q)!=='live'))return
  await processOverdue(env,q,channel,now)
  await processRegistrations(env,q,channel,now)
  const {results}=await q(`SELECT id FROM service_jobs WHERE channel=? AND next_check<=?
    AND state IN ('Queued','Checking','Verifying') AND ${serviceGuard}
    AND NOT EXISTS(SELECT 1 FROM hosting_access a WHERE a.bill=service_jobs.id AND a.state='Suspending')
    AND NOT EXISTS(SELECT 1 FROM registration_jobs r WHERE r.id=service_jobs.id
      AND r.state IN ('Queued','Checking','Verifying'))
    ORDER BY next_check,updated LIMIT 3`,channel,now).all()
  for(const {id} of results){
    const claim=await q(`UPDATE service_jobs SET state=CASE WHEN submitted IS NULL THEN 'Checking' ELSE 'Verifying' END,
      next_check=?,updated=?,attempts=attempts+1 WHERE id=? AND next_check<=? AND state IN ('Queued','Checking','Verifying')
      AND ${serviceGuard}`,now+120000,now,id,now).run()
    if(!claim.meta.changes)continue
    const job=await q(`SELECT j.*,o.cart,o.total,i.email,b.term,b.due,b.total invoice_total,
        ha.state access,ha.marker,ha.provider_time,
        p.cart original,owner.email original_email,h.username account,h.provider original_provider,h.package original_plan,
        h.state setup_state,h.host original_host,h.channel original_channel,
        d.order_id,d.customer_hash,d.state registration,d.domain,d.channel domain_channel
      FROM service_jobs j JOIN shop_orders o ON o.id=j.id JOIN inquiries i ON i.id=o.id
      JOIN shop_orders p ON p.id=j.source JOIN inquiries owner ON owner.id=p.id
      LEFT JOIN service_jobs h ON h.id=j.source AND h.kind='hosting' AND h.source=h.id
      LEFT JOIN domain_registrations d ON d.lead=j.source
      LEFT JOIN hosting_access ha ON ha.bill=j.id
      LEFT JOIN renewal_bills b ON b.id=j.id WHERE j.id=?`,id).first()
    if(job.id!==job.source&&channel==='live'&&env.RENEWALS_ENABLED!=='true'){
      await q("UPDATE service_jobs SET state='Review',note='Renewal processing paused.' WHERE id=?",id).run()
      continue
    }
    await runServiceJob(env,q,job,now)
  }
}
