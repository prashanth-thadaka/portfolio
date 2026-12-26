// Pure configuration checks shared by the operator CLI and the Open transition.
// Return only fixed labels. Do not echo identities, credentials or parsed values.
export function launchIssues(e, sandbox=false, prepare='') {
  const missing=new Set()
  const need=(label,ok)=>{if(!ok)missing.add(label)}
  const present=k=>typeof e[k]==='string'&&e[k].trim().length>0
  const keys=(...names)=>names.forEach(k=>need(k,present(k)))
  const hostname=s=>typeof s==='string'&&s.length<=253&&/^[a-z0-9.-]+\.[a-z]{2,}$/.test(s)&&
    !/\.(test|example|invalid|localhost|local)$/.test(s)&&
    s.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))
  const sender=s=>typeof s==='string'&&s.length<=140&&/^[a-z0-9._%+-]+@[^@]+$/i.test(s)&&hostname(s.toLowerCase().split('@')[1])
  const mode=sandbox?'sandbox':'live', suffix=sandbox?'TEST_':'LIVE_'
  if(!prepare)need('disable setup profile before activation',!e.VH_SANDBOX_SETUP)
  if(prepare&&(!sandbox||!['all','payu','domains','payu-domains','whm'].includes(prepare)))return ['invalid sandbox preparation scope']
  const selected=name=>!prepare||prepare==='all'||prepare.split('-').includes(name)
  need('remove demo credentials',!e.VH_DEMO_USERS)
  if(selected('payu')){
    need('HTTPS callback origin',e.PAYU_PUBLIC_ORIGIN?.startsWith('https://')&&hostname(e.PAYU_PUBLIC_ORIGIN.slice(8)))
    need('PAYU_MODE',e.PAYU_MODE===mode)
    keys('PAYU_'+suffix+'KEY','PAYU_'+suffix+'SALT')
  }
  if(sandbox){
    if(prepare){
      need('VH_SANDBOX_SETUP matching the selected provider',e.VH_SANDBOX_SETUP===prepare)
      if(!selected('whm'))need('leave WHM disconnected',!present('WHM_TEST_TOKEN')&&!present('WHM_TEST_ORIGIN'))
      if(!selected('domains'))need('leave registrar unset',!e.RC_MODE)
      if(prepare==='domains'||prepare==='whm')need('keep external checkout disabled',!e.PAYU_MODE||e.PAYU_MODE==='preview')
      for(const k of ['RC_TEST_REGISTER','RC_TEST_AUTO_REGISTER','RC_TEST_RENEW','RC_LIVE_REGISTER',
        'RC_LIVE_AUTO_REGISTER','RC_LIVE_RENEW','RENEWALS_ENABLED','BILLING_ALERTS_ENABLED','RC_DAILY_READ','VH_APPROVED_BOOK']){
        need('keep '+k+' off',!e[k]||e[k]==='false')
      }
      for(const k of ['SERVICE_AUTOMATION','HOSTING_ACCESS','CLIENT_SSO','RC_READS'])
        need('keep '+k+' off',!e[k]||e[k]==='off')
      need('preview messaging only',!e.MESSAGING_MODE||e.MESSAGING_MODE==='preview')
    }
    need('isolated preview only',(!e.VH_ENVIRONMENT||e.VH_ENVIRONMENT==='preview')&&
      e.PAYU_MODE!=='live'&&e.RC_MODE!=='live'&&e.SERVICE_AUTOMATION!=='live'&&
      e.HUB_LIVE!=='true'&&e.PAYU_LIVE_ENABLED!=='true'&&e.MESSAGING_MODE!=='live'&&
      e.HOSTING_ACCESS!=='live'&&e.RC_READS!=='live')
    need('remove live provider credentials from sandbox',!Object.keys(e).some(k=>
      /^(?:(?:PAYU|RC|WHM)_LIVE_(?:USER|USER_ID|TOKEN|KEY|SALT|API_KEY)|AUTH_RESEND_KEY|RESEND_API_KEY|WA_ACCESS_TOKEN|WA_APP_SECRET|WA_VERIFY_TOKEN)$/.test(k)&&present(k)))
  }else{
    for(const key of ['VH_APPROVED_BOOK','HUB_LIVE','PAYU_LIVE_ENABLED'])need(key,e[key]==='true')
    need('VH_ENVIRONMENT production',e.VH_ENVIRONMENT==='production')
    need('approved inclusive tax rate',/^(0|[1-9]\d{0,3}|10000)$/.test(e.VH_TAX_BPS||''))
    need('verification sender',sender(e.AUTH_FROM))
    keys('AUTH_RESEND_KEY')
    for(const issue of staffIssues(e))missing.add(issue)
    need('MESSAGING_MODE',['preview','live'].includes(e.MESSAGING_MODE||'preview'))
    if(e.MESSAGING_MODE==='live'){
      keys('RESEND_API_KEY')
      need('transactional email address',sender(e.FOLLOWUP_FROM)&&/^[a-z0-9._+-]+@/i.test(e.FOLLOWUP_FROM||''))
      need('matching email and checkout origins',e.FOLLOWUP_ORIGIN===e.PAYU_PUBLIC_ORIGIN)
      const wa=e.WA_TEMPLATES_APPROVED==='true'
      if(wa){
        keys('WA_ACCESS_TOKEN','WA_APP_SECRET','WA_VERIFY_TOKEN')
        need('WhatsApp phone ID and API version',/^\d+$/.test(e.WA_PHONE_ID||'')&&/^v\d+\.0$/.test(e.WA_GRAPH_VERSION||''))
      }
      need('WhatsApp templates for enabled notices',wa||e.WA_RENEWAL_APPROVED!=='true'&&e.WA_BILLING_APPROVED!=='true')
    }
    if(e.BILLING_ALERTS_ENABLED==='true')need('billing alerts require renewals and messaging',e.RENEWALS_ENABLED==='true'&&e.MESSAGING_MODE==='live')
  }
  const rc='RC_'+suffix,whm='WHM_'+suffix
  const register=e[rc+'REGISTER']==='true',auto=e[rc+'AUTO_REGISTER']==='true',renew=e[rc+'RENEW']==='true'
  if(e.RC_READS&&e.RC_READS!=='off'){
    need('matching registrar read channel and INR currency',e.RC_READS===mode&&e.RC_CURRENCY==='INR')
  }
  if(selected('domains')&&(sandbox||e.RC_MODE||register||auto||renew||e.RC_READS===mode)){
    need('RC_MODE',e.RC_MODE===mode)
    keys(rc+'API_KEY')
    need(rc+'USER_ID',/^[1-9]\d{0,15}$/.test(e[rc+'USER_ID']||''))
    if((sandbox&&!prepare)||register||auto||present(rc+'NAMESERVERS')){
      if(!prepare)need(rc+'REGISTER',register)
      const ns=(e[rc+'NAMESERVERS']||'').toLowerCase().split(',').map(s=>s.trim())
      need('two to five distinct registrar nameservers',ns.length>=2&&ns.length<=5&&new Set(ns).size===ns.length&&ns.every(hostname))
    }
    if(sandbox&&!prepare){need(rc+'RENEW',renew);need(rc+'AUTO_REGISTER',auto)}
    if(renew&&!sandbox)need('renewal invoices enabled',e.RENEWALS_ENABLED==='true')
  }
  const automation=e.SERVICE_AUTOMATION&&e.SERVICE_AUTOMATION!=='off'
  const access=e.HOSTING_ACCESS&&e.HOSTING_ACCESS!=='off'
  if(selected('whm')&&(sandbox||auto||renew||automation||access)){
    if(!prepare)need('SERVICE_AUTOMATION',e.SERVICE_AUTOMATION===mode)
    if(sandbox)need('dedicated disposable WHM confirmed',e.WHM_TEST_DISPOSABLE==='true'&&e.WHM_TEST_ORIGIN!==e.WHM_LIVE_ORIGIN)
    const origin=e[whm+'ORIGIN']||'',user=e[whm+'USER']||''
    need(whm+'ORIGIN',origin.startsWith('https://')&&origin.endsWith(':2087')&&hostname(origin.slice(8,-5)))
    need('non-root reseller account',/^[a-z][a-z0-9]{0,15}$/.test(user)&&user!=='root')
    keys(whm+'TOKEN')
    let plans
    try{plans=JSON.parse(e[whm+'PLANS']).shared}catch{}
    // The owner gate also checks every enabled product against its approved mapping.
    const tiers=sandbox?[0,1,2]:[0]
    need('WHM shared plan mappings',typeof plans==='object'&&tiers.every(i=>typeof plans?.[i]==='string'&&/^[-a-zA-Z0-9_ .]{1,100}$/.test(plans[i])&&plans[i].trim()))
    if(sandbox&&plans&&typeof plans==='object')need('distinct shared WHM packages',new Set(tiers.map(i=>String(plans[i]).trim())).size===tiers.length)
    if(access){
      need('matching hosting access mode',e.HOSTING_ACCESS===mode)
      need('hosting grace period',/^(?:[0-9]|1[0-9]|2[0-7])$/.test(e.HOSTING_GRACE_DAYS??'7'))
      if(!sandbox)need('renewal invoices enabled',e.RENEWALS_ENABLED==='true')
    }
  }
  return [...missing]
}

function staffIssues(e){
  const missing=new Set()
  const need=(label,ok)=>{if(!ok)missing.add(label)}
  need('client authenticator key',/^[0-9a-f]{64}$/.test(e.CLIENT_FACTOR_KEY||''))
  const identity=id=>/^VH-[0-9A-F]{12}$/.test(id)
  need('owner account ID',identity(e.OWNER_PARTNER_ID))
  try{
    const staff=JSON.parse(e.VH_STAFF||'{}'),secrets=new Set()
    need('owner authenticator enrollment',identity(e.OWNER_PARTNER_ID)&&Object.hasOwn(staff,e.OWNER_PARTNER_ID))
    for(const [id,{secret,role,orders}] of Object.entries(staff)){
      need('valid staff identity',identity(id))
      need('known staff role',id===e.OWNER_PARTNER_ID?(!role||role==='Owner'):['CRM','Admin','Support','Billing'].includes(role))
      need('unique authenticator secrets',typeof secret==='string'&&/^[A-Z2-7]{32}$/.test(secret)&&!secrets.has(secret))
      need('support assignments',role!=='Support'||Array.isArray(orders)&&orders.every(x=>typeof x==='string'&&x.trim()))
      secrets.add(secret)
    }
  }catch{need('valid VH_STAFF secret',false)}
  return [...missing]
}
