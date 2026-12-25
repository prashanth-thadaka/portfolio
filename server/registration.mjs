// A new domain has its own claim, separate from a bundled hosting job.
const registrationGuard=paymentGuard('registration_jobs')

function automaticRegistrar(env,channel){
  if(!enabledFor(env,channel))return null
  const config=registrar(env,channel==='live'?'live':'test')
  if(config?.channel!==channel)return null
  if(channel!=='preview'&&(!config.ready||env[channel==='live'?'RC_LIVE_AUTO_REGISTER':'RC_TEST_AUTO_REGISTER']!=='true'))return null
  return config
}

// Resolve IDs from the authenticated Veehoster account, never from checkout fields.
// The proof binds consent to the quoted term, contact snapshot and registrar settings.
async function resolveContact(config,email,r){
  let customer='1',contact='1',label='Simulated registrant · '+email,fields=[]
  if(config.channel!=='preview'){
    const account=await rcCall(config,'customer',{username:email})
    customer=String(account?.customerid)
    if(account?.status==='ERROR'||!rcId(customer)||String(account.resellerid)!==config.user||account.customerstatus!=='Active'||
        String(account.username).toLowerCase()!==email||String(account.useremail).toLowerCase()!==email)return null
    const matches=await rcCall(config,'contacts',{'customer-id':customer,email,type:'Contact',
      'no-of-records':'10','page-no':'1','include-invalid':'false'})
    const row=matches?.['1']
    if(matches?.status==='ERROR'||!row||matches['2']||Number(matches.recsindb??matches.recsonpage)!==1||
        row['entity.currentstatus']!=='Active'||String(row['entity.customerid'])!==customer||
        row['contact.type']!=='Contact'||String(row['contact.emailaddr']).toLowerCase()!==email)return null
    contact=String(row['entity.entityid'])
    fields=['name','company','address1','address2','address3','city','state','country','zip','telnocc','telno']
      .map(k=>String(row['contact.'+k]??'').trim())
    if(!rcId(contact)||!fields[0]||!fields[2]||!fields[5]||!fields[7]||!fields[10])return null
    label=[...fields.slice(0,9),email,'+'+fields[9]+' '+fields[10]].filter(Boolean).join(' · ')
  }
  const proof=await digest(JSON.stringify(['v37',config.channel,config.user,config.ns,email,customer,contact,
    fields,r.domain,r.years,r.price,r.renewal]))
  return {customer,contact,label,proof,email}
}
async function checkoutContact(request,env,q,now,r){
  if(typeof r?.domain==='string'&&env.book?.costs['domain:'+r.domain.split('.').slice(1).join('.')]?.method==='Manual')return null
  const config=automaticRegistrar(env,r.channel)
  if(!config||!r.domain||typeof r.domain!=='string'||parseDomain(r.domain).name!==r.domain||
      ![1,2,3].includes(r.years)||!validDomainRate(r.price)||!validDomainRate(r.renewal)||
      (await checkoutSettings(request,env,q))?.channel!==r.channel)return null
  const client=await clientAuth('client-profile',request,q,now,{},r.channel)
  return client&&resolveContact(config,client.email,r)
}
async function registrantProfile(request,env,q,now,data){
  if(!await intakeLimit(request,q,now,'registrant-profile',15))return fail('Try again later.',429)
  const p=data.registration&&await checkoutContact(request,env,q,now,data.registration)
  return reply(p?{available:true,label:p.label,proof:p.proof}:{available:false})
}

async function manualRegistrationNote(q,id){
  await q(`UPDATE registration_jobs SET state='Manual',note='Owner managing registration.',updated=?
    WHERE id=? AND state='Review'`,Date.now(),id).run()
}

async function completeRegistration(env,q,j,date,order,onlyDomain){
  const now=Date.now(),preview=j.channel==='preview'
  // Every write in the batch depends on the same winning lease and payment.
  const results=await env.DB.batch([
    q(`UPDATE registration_jobs SET state='Completed',completed_date=?,updated=?,next_check=0,note=?
      WHERE id=? AND claim=? AND state='Verifying' AND ${registrationGuard}
      AND EXISTS(SELECT 1 FROM domain_registrations WHERE lead=? AND state='Processing' AND domain=?)
      AND NOT EXISTS(SELECT 1 FROM client_services WHERE lead=? AND kind='domain')`,
      date,now,preview?'Simulated registration. No provider changes.':'ResellerClub confirmed the active domain.',
      j.id,j.claim,j.id,j.domain,j.id),
    q(`UPDATE domain_registrations SET state=?,order_id=?,updated=? WHERE lead=? AND state='Processing'
      AND EXISTS(SELECT 1 FROM registration_jobs WHERE id=? AND claim=? AND state='Completed')`,
      preview?'Simulated':'Registered',order,now,j.id,j.id,j.claim),
    q(`INSERT INTO client_services(lead,kind,hostname,renewal,revision)
      SELECT id,'domain',?,completed_date,1 FROM registration_jobs WHERE id=? AND claim=? AND state='Completed'`,
      j.domain,j.id,j.claim),
    q(`UPDATE shop_orders SET fulfillment='Completed',revision=revision+1,updated=? WHERE id=? AND ?=1
      AND EXISTS(SELECT 1 FROM registration_jobs WHERE id=? AND claim=? AND state='Completed')`,
      now,j.id,onlyDomain?1:0,j.id,j.claim),
    q(`INSERT INTO order_updates(lead,revision,status,created)
      SELECT id,revision,fulfillment,updated FROM shop_orders WHERE id=? AND fulfillment='Completed'
      AND EXISTS(SELECT 1 FROM registration_jobs WHERE id=? AND claim=? AND state='Completed')`,j.id,j.id,j.claim)
  ])
  return results[0].meta.changes
}
async function runRegistration(env,q,now,config,j){
  const cart=JSON.parse(j.cart),r=cart.registration,preview=j.channel==='preview'
  const review=note=>q(`UPDATE registration_jobs SET state='Review',note=?,updated=?
    WHERE id=? AND claim=? AND state IN ('Checking','Verifying')`,note,now,j.id,j.claim).run()
  const wait=()=>j.attempts>=12?review('Check the domain with the registrar. Do not submit again.'):
    q(`UPDATE registration_jobs SET note='Waiting for registry confirmation.',next_check=?
      WHERE id=? AND claim=? AND state='Verifying'`,now+300000,j.id,j.claim).run()
  if(!r||j.domain!==r.domain||j.years!==r.years||j.channel!==r.channel||
      r.price!==j.price||r.renewal!==j.renewal||config.channel!==j.domain_channel)
    return review('Check the original domain order.')
  if(!j.submitted){
    if(await supplierHold(env,q,j.channel,'domain:'+r.domain.split('.').slice(1).join('.'),now,r.years))return review('Check supplier funds and mapping before registration.')
    if(!j.active||j.domain_state!=='Requested')return review('Check the registrant and domain request.')
    const p=await resolveContact(config,j.email,r)
    if(!p||p.proof!==j.proof)return review('Review the registrant details and approval before proceeding.')
    if(!await currentDomain(config,r))return review('Recheck domain availability and pricing.')
    j.customer_hash=await digest(j.id+'|'+p.customer)
    // Commit the irreversible submission marker BEFORE calling the registrar.
    // The partial domain index also blocks a second paid cart for the same name.
    const [,lock]=await env.DB.batch([
      q(`UPDATE OR IGNORE domain_registrations SET state='Processing',customer_hash=?,updated=?,submission_claim=?
        WHERE lead=? AND state='Requested' AND EXISTS(SELECT 1 FROM registration_jobs
          WHERE id=? AND claim=? AND state='Checking' AND submitted IS NULL AND ${registrationGuard}
          AND EXISTS(SELECT 1 FROM client_accounts a WHERE a.channel=registration_jobs.channel
            AND a.email=? AND a.password_hash IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_security WHERE account=a.id AND locked=1)))`,
        j.customer_hash,now,j.claim,j.id,j.id,j.claim,j.email),
      q(`UPDATE registration_jobs SET state='Verifying',submitted=?,updated=?,next_check=?,note='Confirming registration.'
        WHERE id=? AND claim=? AND state='Checking' AND submitted IS NULL
        AND EXISTS(SELECT 1 FROM domain_registrations WHERE lead=? AND state='Processing' AND customer_hash=? AND submission_claim=registration_jobs.claim)`,
        now,now,now+120000,j.id,j.claim,j.id,j.customer_hash)
    ])
    if(!lock.meta.changes)return review('Check the payment and any existing registration for this name.')
    j.submitted=now
    if(!preview){
      const result=await sendRegistration(config,r,p.customer,p.contact)
      if(result?.status==='ERROR'||result?.actionstatus==='Failed'||
          result?.description!=null&&String(result.description).toLowerCase()!==r.domain)
        return review('The registrar response needs owner review. Do not submit again.')
      if(rcId(String(result?.entityid))){
        j.order_id=String(result.entityid)
        await q(`UPDATE domain_registrations SET order_id=? WHERE lead=? AND state='Processing' AND order_id IS NULL`,
          j.order_id,j.id).run()
      }else return wait()
    }
  }
  let date=nextTerm(renewalDay(j.submitted),r.years*12)
  if(!preview){
    // An unknown outcome permits read-only reconciliation, never a second registration.
    const order=j.order_id||String(await rcCall(config,'orderid',{'domain-name':r.domain}))
    if(!rcId(order))return wait()
    const d=await registrationDetails(config,{source:j.id,host:r.domain,order_id:order,customer_hash:j.customer_hash})
    if(!d)return wait()
    if(Math.abs(Number(d.endtime)*1000-Date.parse(date))>3*oneDay)
      return review('Check the registration term and expiry at the registrar.')
    date=renewalDay(Number(d.endtime)*1000)
    j.order_id=order
  }
  if(!await completeRegistration(env,q,j,date,j.order_id||'',cart.items.length===1))
    await review('Payment or service changed. Check the registry before continuing.')
}

async function processRegistrations(env,q,channel,now){
  const config=automaticRegistrar(env,channel)
  if(!config)return
  const eligible=`state IN ('Queued','Checking','Verifying') AND next_check<=? AND ${registrationGuard}`
  const {results}=await q(`SELECT id FROM registration_jobs WHERE channel=? AND ${eligible}
    ORDER BY next_check,updated LIMIT 2`,channel,now).all()
  for(const {id} of results){
    const claim=key(16)
    const won=await q(`UPDATE registration_jobs SET claim=?,attempts=attempts+1,updated=?,next_check=?,
      state=CASE WHEN submitted IS NULL THEN 'Checking' ELSE 'Verifying' END WHERE id=? AND ${eligible}`,
      claim,now,now+120000,id,now).run()
    if(!won.meta.changes)continue
    const j=await q(`SELECT j.*,o.cart,i.email,d.domain,d.years,d.price,d.renewal,d.channel domain_channel,
      d.state domain_state,d.customer_hash,d.order_id,a.password_hash IS NOT NULL AND NOT EXISTS(SELECT 1 FROM account_security WHERE account=a.id AND locked=1) active
      FROM registration_jobs j JOIN shop_orders o ON o.id=j.id JOIN inquiries i ON i.id=j.id
      JOIN domain_registrations d ON d.lead=j.id LEFT JOIN client_accounts a ON a.channel=j.channel AND a.email=i.email
      WHERE j.id=? AND j.claim=?`,id,claim).first()
    if(j)await runRegistration(env,q,now,config,j)
  }
}
