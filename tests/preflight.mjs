// Run only in a secure deployment environment. Never echo configuration values.
const e=process.env,missing=[]
const need=(label,test)=>{if(!test)missing.push(label)}
need('approved catalogue enabled (owner review also required)',e.VH_APPROVED_BOOK==='true')
need('VH_ENVIRONMENT production',e.VH_ENVIRONMENT==='production')
need('HUB_LIVE',e.HUB_LIVE==='true')
need('PAYU_MODE',e.PAYU_MODE==='live')
need('production HTTPS origin',/^https:\/\/[a-z0-9.-]+$/.test(e.PAYU_PUBLIC_ORIGIN||''))
need('remove demo credentials',!e.VH_DEMO_USERS)
need('production domain mode or disabled domain integration',!e.RC_MODE||e.RC_MODE==='live')
need('approved inclusive tax rate',/^(0|[1-9]\d{0,3}|10000)$/.test(e.VH_TAX_BPS||''))
need('client authenticator key',/^[0-9a-f]{64}$/.test(e.CLIENT_FACTOR_KEY||''))
need('owner account ID',/^VH-[0-9A-F]{12}$/.test(e.OWNER_PARTNER_ID||''))
need('verification sender',/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e.AUTH_FROM||'')&&!/\.test$/i.test(e.AUTH_FROM))
for(const key of ['AUTH_RESEND_KEY','PAYU_LIVE_KEY','PAYU_LIVE_SALT'])need(key,!!e[key])
if(e.RC_MODE==='live')for(const k of ['RC_LIVE_USER_ID','RC_LIVE_API_KEY'])need(k,!!e[k])
try{
  const staff=JSON.parse(e.VH_STAFF||'{}'),secrets=new Set()
  need('owner authenticator enrollment',!!staff[e.OWNER_PARTNER_ID])
  for(const [id,{secret,role,orders}] of Object.entries(staff)){
    need('valid staff identity',/^VH-[0-9A-F]{12}$/.test(id))
    need('known staff role',id===e.OWNER_PARTNER_ID||['CRM','Admin','Support','Billing'].includes(role))
    need('unique authenticator secrets',/^[A-Z2-7]{32}$/.test(secret)&&!secrets.has(secret))
    need('support assignments',role!=='Support'||Array.isArray(orders))
    secrets.add(secret)
  }
}catch{need('valid VH_STAFF secret',false)}
if(missing.length){
  console.error('Launch blocked. Check these settings.')
  for(const issue of new Set(missing))console.error('- '+issue)
  process.exitCode=1
}else console.log('Configuration checks passed. Provider acceptance tests and an explicit launch decision are still required.')
