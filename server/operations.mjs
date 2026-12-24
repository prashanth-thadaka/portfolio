// Anonymous, opt-in daily totals only. Never accept page URLs, names or arbitrary event labels.
const journeyEvents=['Plans','Search','Cart','Checkout','Payment','Paid','LCP good','LCP slow','CLS good','CLS poor','Interaction good','Interaction slow']
async function journeyCount(request,env,q,now,data){
  if(env.VH_ANALYTICS!=='true'||data.consent!==true||!journeyEvents.includes(data.event)||
    request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return reply({recorded:false})
  if(!await intakeLimit(request,q,now,'journey',120))return fail('Try later.',429)
  await q('INSERT INTO journey_counts VALUES(?,?,1) ON CONFLICT(day,event) DO UPDATE SET count=count+1',
    renewalDay(now),data.event).run()
  return reply({recorded:true})
}
async function operationSignal(env,area,ok){
  try{
    await env.DB.prepare(`INSERT INTO operations_log VALUES(?,?,?,?) ON CONFLICT(area) DO UPDATE SET
      ok=excluded.ok,recorded=excluded.recorded,failures=operations_log.failures+excluded.failures`)
      .bind(area,Number(ok),Date.now(),Number(!ok)).run()
  }catch{console.error('Health record unavailable',area)}
}
function readiness(env,now,health){
  const recent=health.some(r=>r.area==='Scheduler'&&r.ok&&r.recorded>now-600000)
  return {
    Pricing:!baseBook(env).examplePricing&&taxRate(env,'live')!==null,
    PayU:payuSettings(env)?.channel==='live',
    ResellerClub:env.RC_MODE==='live'&&!!(env.RC_LIVE_USER_ID&&env.RC_LIVE_API_KEY&&(env.book?.rates?Object.keys(env.book.rates).length:env.RC_PRICES_INR)),
    Hosting:env.SERVICE_AUTOMATION==='live'&&!!whmSettings(env,'live',{key:'shared',tier:0}),
    Email:!!env.AUTH_RESEND_KEY&&!!identityEmail(env.AUTH_FROM,'live'),
    WhatsApp:env.MESSAGING_MODE==='live'&&env.WA_TEMPLATES_APPROVED==='true',
    Database:!!env.DB,Security:!!env.OWNER_PARTNER_ID&&!!env.VH_STAFF&&/^[0-9a-f]{64}$/.test(env.CLIENT_FACTOR_KEY||''),
    Policies:null,Deployment:productionBuild&&runtimeReady(env)&&recent
  }
}
async function operations(request,env,q,now,data,viewer){
  const channel=clientChannel(env)
  if(!channel)return fail('Check environment settings.',503)
  const all=async(sql,...args)=>(await q(sql,...args).all()).results
  const health=await all('SELECT * FROM operations_log')
  const checks=readiness(env,now,health)
  if(data.action){
    if(!await intakeLimit(request,q,now,'owner-settings',40))return fail('Try again later.',429)
    let stmt,ref
    if(data.action==='cost'){
      const cost=data.paise
      if(!Number.isSafeInteger(cost)||cost<0||cost>1e10||!/^([OR])-[A-F0-9]{12}$/.test(data.id))return fail('Enter provider cost in INR.')
      ref=data.id
      stmt=q(`INSERT INTO order_costs SELECT id,?,? FROM shop_orders WHERE id=? AND channel=? AND payment='Paid'
        ON CONFLICT(lead) DO UPDATE SET paise=excluded.paise,updated=excluded.updated`,cost,now,ref,channel)
    }else if(data.action==='review'&&Object.hasOwn(checks,data.item)){
      ref=data.item
      const evidence=text(data.evidence,96,3)
      if(data.clear!==true&&(!evidence||checks[ref]===false||/[<>\r\n]/.test(evidence)))return fail('Complete configuration and enter a test reference.')
      stmt=data.clear===true?q('DELETE FROM launch_reviews WHERE item=?',ref):
        q('INSERT OR REPLACE INTO launch_reviews VALUES(?,?,?,?)',ref,viewer.id,now,evidence)
    }else return fail('Unknown operation.')
    const [result]=await env.DB.batch([stmt,recordAccess(q,viewer.id,'operations-'+data.action,ref)])
    return result.meta.changes?reply({ok:true}):fail('Refresh this record.',409)
  }
  const since=now-30*86400000
  const costs=await all(`SELECT o.id,o.total,c.paise,json_extract(b.prices,'$.net') net FROM shop_orders o
    LEFT JOIN order_costs c ON c.lead=o.id LEFT JOIN order_billing b ON b.lead=o.id
    WHERE o.channel=? AND o.payment='Paid' ORDER BY o.updated DESC LIMIT 100`,channel)
  const jobs=await all(`SELECT id,kind,state,updated FROM service_jobs WHERE channel=? AND state IN ('Review','Verifying','Checking')
    UNION ALL SELECT id,'registration',state,updated FROM registration_jobs WHERE channel=? AND state IN ('Review','Verifying','Checking')
    ORDER BY updated LIMIT 100`,channel,channel)
  const tickets=await q(`SELECT COUNT(*) tickets, SUM(r.state='Open') open, ROUND(AVG(r.rating),1) satisfaction,
    COUNT(r.rating) ratings, ROUND(AVG((COALESCE((SELECT MIN(p.created) FROM ticket_posts p WHERE p.request=r.id
    AND p.kind='Reply' AND p.author='Team'),r.closed)-r.created)/60000)) response,
    ROUND(AVG((r.closed-r.created)/60000)) resolution FROM client_requests r JOIN shop_orders o ON o.id=r.lead
    WHERE o.channel=? AND r.created>=?`,channel,since).first()
  const customers=await q(`SELECT COUNT(*) customers,SUM(n>1) returningCount FROM
    (SELECT i.email,COUNT(*) n FROM shop_orders o JOIN inquiries i ON i.id=o.id
    WHERE o.channel=? AND o.payment='Paid' GROUP BY i.email)`,channel).first()
  const renewals=await q(`SELECT COUNT(*) due,SUM(p.payment='Paid') paid FROM renewal_bills b
    JOIN shop_orders o ON o.id=b.lead LEFT JOIN shop_orders p ON p.id=b.id
    WHERE o.channel=? AND b.due BETWEEN ? AND ?`,channel,renewalDay(since),renewalDay(now)).first()
  const events=await all('SELECT event,SUM(count) count FROM journey_counts WHERE day>=? GROUP BY event',renewalDay(now-29*86400000))
  const audit=await all('SELECT action,reference,recorded,substr(actor,-5) actor FROM access_events ORDER BY recorded DESC LIMIT 30')
  return reply({channel,checks,health,costs,jobs,tickets,customers,renewals,audit,events,
    analytics:env.VH_ANALYTICS==='true',reviews:await all('SELECT item,evidence,recorded FROM launch_reviews'),
    paymentsEnabled:!!(productionBuild&&env.book?.mode==='Open'&&env.PAYU_LIVE_ENABLED==='true'&&checks.Pricing&&checks.PayU&&await intakeMode(env,q)==='live')})
}
