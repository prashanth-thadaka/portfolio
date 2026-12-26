// Separate endpoints and credentials. An incomplete live configuration never falls back to fixtures.
const sampleRates = {com:[999,1299],in:[599,799],'co.in':[499,699],net:[1199,1399],org:[1099,1299],
  shop:[999,2999],store:[1299,3999],tech:[1499,4499],online:[999,2799],design:[2499,3699]}
const rcId = value => typeof value==='string' && /^[1-9]\d{0,15}$/.test(value)
function registrar(env,mode) {
  if(env.VH_SANDBOX_SETUP&&env.RC_MODE!=='sandbox')return null
  const channel=env.RC_MODE || 'preview'
  if (mode==='test' && channel==='preview') return {channel,rates:env.book?.rates||sampleRates}
  const live=channel==='live'
  if (!(live && mode==='live' || channel==='sandbox' && mode==='test')) return null
  const prefix=live?'RC_LIVE_':'RC_TEST_'
  const user=env[prefix+'USER_ID'], secret=env[prefix+'API_KEY']
  if (!rcId(user) || !secret) return null
  let rates=sampleRates
  if (live) {
    try { rates=JSON.parse(env.RC_PRICES_INR || '{}') } catch { rates={} }
  }
  if(env.book?.rates)rates=env.book.rates
  const ns=(env[prefix+'NAMESERVERS']||'').toLowerCase().split(',').map(s=>s.trim())
  const ready=env[prefix+'REGISTER']==='true' && ns.length>=2 && ns.length<=5 &&
    new Set(ns).size===ns.length && ns.every(n=>n.length<=253 && n.includes('.') &&
      n.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))
  return {channel,rates,ns,ready,user,secret}
}

async function rcCall(config,action,fields) {
  const check=action==='available', read=action!=='register'&&action!=='renew'
  const host=config.channel==='sandbox'?'test.httpapi.com':check?'domaincheck.httpapi.com':'httpapi.com'
  const params=new URLSearchParams({'auth-userid':config.user,'api-key':config.secret,...fields})
  if (action==='details') params.append('options','StatusDetails')
  if (action==='register') for (const server of config.ns) params.append('ns',server)
  const path=action==='customer'?'customers/details':action==='contacts'?'contacts/search':'domains/'+action
  const url='https://'+host+'/api/'+path+'.json'
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),check?7000:20000)
  try {
    const response=await fetch(read?url+'?'+params:url,{
      method:read?'GET':'POST',redirect:'error',signal:controller.signal,
      ...(read?{}:{headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()})
    })
    return response.ok ? await response.json() : null
  } catch {
    // Transport errors can contain the authenticated URL. Never log or forward them.
    return null
  } finally { clearTimeout(timer) }
}

async function lookupDomain(config,domain) {
  const parsed=parseDomain(domain)
  if (!parsed.valid || parsed.name!==domain || parsed.root.startsWith('xn--')) return null
  const tld=parsed.suffix.slice(1)
  const result={domain,channel:config.channel,status:'unknown'}
  if (!Object.hasOwn(sampleRates,tld)) return {...result,status:'manual'}
  let entry
  if (config.channel==='preview') {
    const status={taken:'regthroughothers',example:'regthroughus',unknown:'unknown'}[parsed.root] || 'available'
    entry=parsed.root==='premium'?{status,costHash:{}}:{status}
  } else {
    const body=await rcCall(config,'available',{'domain-name':parsed.root,tlds:tld})
    entry=body?.[domain]
  }
  if (['regthroughus','regthroughothers','registered','unavailable'].includes(entry?.status))
    return {...result,status:'taken'}
  if (entry?.status!=='available') return result
  const rates=config.rates?.[tld]
  if (entry.costHash!=null || entry['tm-claims-key']!=null || entry.premium || entry.isPremium ||
      !Array.isArray(rates) || rates.length!==2 || !rates.every(validDomainRate))
    return {...result,status:'manual'}
  return {...result,status:'available',price:rates[0],renewal:rates[1]}
}

async function checkDomain(request,env,q,now,data) {
  if (!await intakeLimit(request,q,now,'domain-check',40)) return fail('Search limit reached. Try again in ten minutes.',429)
  const config=registrar(env,await intakeMode(env,q))
  if (!config) return fail('Domain checks are offline. Ask us to check this name.',503)
  const result=await lookupDomain(config,text(data.domain,253))
  return result ? reply(result) : fail('Enter a supported domain name.')
}
async function currentDomain(config,item) {
  if (!config || config.channel!==item.channel) return false
  const result=await lookupDomain(config,item.domain)
  return result?.status==='available' && result.price===item.price && result.renewal===item.renewal
}

function sendRegistration(config,r,customer,contact){
  return rcCall(config,'register',{
    'domain-name':r.domain,years:String(r.years),'customer-id':customer,
    'reg-contact-id':contact,'admin-contact-id':contact,'tech-contact-id':contact,'billing-contact-id':contact,
    'invoice-option':'NoInvoice','auto-renew':'false'
  })
}

// Explicit owner confirmation only. Once claimed, even an ambiguous network failure
// stays locked for reconciliation, so a retry can never place another paid order.
async function registerDomain(env,q,now,before,data,hosted) {
  const {id,registration:r}=before
  const mode=await intakeMode(env,q)
  const config=registrar(env,mode)
  if (!r || r.state!=='Requested' || before.stage==='Lost' || !config ||
      r.channel!==config.channel || (hosted && r.channel!=='preview'))
    return fail('Registration unavailable. Refresh the CRM and review the request.',409)
  const preview=r.channel==='preview'
  if (!preview && !config.ready) return fail('Configure nameservers and enable registration first.',503)
  if (data.confirm!==r.domain || data.channel!==r.channel || data.years!==r.years ||
      data.approved!==true || (!preview && (!rcId(data.customer) || !rcId(data.contact))))
    return fail('Confirm the exact domain, term, customer, consent and payment.')
  if (!await currentDomain(config,r)) return fail('Availability or pricing changed. Check again before proceeding.',409)
  const customerHash=preview?null:await digest(id+'|'+data.customer)
  const claim=await q(`UPDATE OR IGNORE domain_registrations SET state='Processing',updated=?,customer_hash=?
    WHERE lead=? AND state='Requested' AND channel=? AND domain=?
    AND NOT EXISTS(SELECT 1 FROM registration_jobs WHERE id=domain_registrations.lead
      AND (state NOT IN ('Review','Manual') OR submitted IS NOT NULL))
    AND EXISTS(SELECT 1 FROM inquiries WHERE id=? AND mode=?)
    AND NOT EXISTS(SELECT 1 FROM shop_orders WHERE id=domain_registrations.lead AND payment!='Paid')
    AND (SELECT COALESCE(MAX(revision),0) FROM crm_sales WHERE lead=?)=?`,
    now,customerHash,id,r.channel,r.domain,id,mode,id,before.revision).run()
  if (!claim.meta.changes) return fail('Already submitted or lead changed. Refresh and review.',409)
  let state='Simulated', order=''
  if (!preview) {
    const response=await sendRegistration(config,r,data.customer,data.contact)
    state='Review'
    if (rcId(String(response?.entityid)) && typeof response.description==='string' &&
        response.description.toLowerCase()===r.domain && response.status!=='ERROR') {
      order=String(response.entityid)
      if (response.actionstatus==='Success') state='Registered'
      if (response.actionstatus==='Pending') state='Pending'
    }
  }
  await q("UPDATE domain_registrations SET state=?,order_id=?,updated=? WHERE lead=? AND state='Processing'",
    state,order,Date.now(),id).run()
  await manualRegistrationNote(q,id)
  return reply({state,order})
}

// Reconcile only an already submitted record. No second purchase, even after a timeout.
// OrderDetails may include private fields. Use only matching identifiers and active status.
async function verifyDomain(env,q,now,{id,registration:r},data,hosted) {
  const config=registrar(env,await intakeMode(env,q))
  if (hosted || !r || !config || r.channel!==config.channel || r.channel==='preview' ||
      !['Processing','Pending','Review'].includes(r.state) || !rcId(data.order) ||
      (r.order && data.order!==r.order)) return fail('Check the order reference and reload the registration.',409)
  const row=await q('SELECT customer_hash FROM domain_registrations WHERE lead=?',id).first()
  const result=await rcCall(config,'details',{'order-id':data.order,options:'OrderDetails'})
  if (!row?.customer_hash || result?.currentstatus!=='Active' || result.status==='ERROR' ||
      typeof result.domainname!=='string' || result.domainname.toLowerCase()!==r.domain ||
      String(result.orderid??result.entityid)!==data.order || !rcId(String(result.customerid)) ||
      await digest(id+'|'+result.customerid)!==row.customer_hash)
    return fail('Could not verify an active order for this domain and customer. Review the provider panel.',409)
  const saved=await q(`UPDATE domain_registrations SET state='Registered',order_id=?,updated=?
    WHERE lead=? AND state=? AND customer_hash=? AND NOT EXISTS(SELECT 1 FROM registration_jobs WHERE id=domain_registrations.lead AND state='Verifying')`,data.order,now,id,r.state,row.customer_hash).run()
  if(saved.meta.changes)await manualRegistrationNote(q,id)
  return saved.meta.changes ? reply({state:'Registered',order:data.order}) : fail('Registration changed. Refresh and review.',409)
}
