async function serviceDesk(request,env,q,now,data,account){
  const channel=clientChannel(env)
  if(!['usage','panel'].includes(data.action)||!await intakeLimit(request,q,now,'client-panel',8))return fail('Check the action or try again later.',429)
  const service=(await clientOrders(q,channel,account,'')).find(o=>o.id===data.id)
  const host=service?.services.find(s=>s.kind==='hosting')
  if(!host||!setupState(service,host,now).active||service.setup?.state!=='Completed'||channel==='preview')return fail('Active provider-managed hosting is required.',409)
  const job=await q(`SELECT j.*,o.cart FROM service_jobs j JOIN shop_orders o ON o.id=j.id
    WHERE j.id=? AND j.id=j.source AND j.host=? AND j.kind='hosting' AND j.state='Completed' AND j.channel=?`,
    service.id,host.hostname,channel).first()
  const item=job&&hostItem(JSON.parse(job.cart)),config=item&&whmSettings(env,channel,item)
  if(!config||job.provider!==config.origin+'|'+config.owner||job.package!==config.plan||
    await whmAccount(config,job.username,job.host,service.email)!=='Active')return fail('Account status could not be confirmed.',409)
  if(data.action==='panel'){
    const origin=panelOrigin(env)
    const user=await q('SELECT salt,password_hash FROM client_accounts WHERE id=? AND revision=?',account.id,account.revision).first()
    if(!origin||env.CLIENT_SSO!==channel||!user||!text(data.password,128)||await passwordHash(data.password,user.salt)!==user.password_hash)
      return fail('Check your password and cPanel access.',403)
    const result=await whmCall(config,'create_user_session',{user:job.username,service:'cpaneld'})
    if(Number(result?.metadata?.result)!==1)return fail('Use the standard cPanel login.',503)
    let link
    try{link=new URL(result.data.url)}catch{return fail('Check the panel configuration.',503)}
    if(link.username||link.password||link.origin!==origin||!/^\/cpsess\d+\//.test(link.pathname))
      return fail('The configured panel address does not match.',409)
    await recordAccess(q,account.id,'cpanel-session',service.id).run()
    return reply({url:link.href})
  }
  const result=await whmCall(config,'uapi_cpanel',{'cpanel.user':job.username,'cpanel.module':'StatsBar',
    'cpanel.function':'get_stats',display:'bandwidthusage|diskusage|sqldatabases|emailaccounts'})
  const info=result?.data?.uapi?.result||result?.data?.uapi||result?.data?.result
  if(Number(result?.metadata?.result)!==1||Number(info?.status)!==1||!Array.isArray(info.data))return fail('Usage unavailable. View your cPanel statistics.',503)
  const usage=info.data.filter(r=>['diskusage','bandwidthusage','sqldatabases','emailaccounts'].includes(r?.id||r?.name)).map(r=>({
    name:r.id||r.name,value:String(r.item??r.count??'Unavailable').slice(0,70),limit:String(r.max??'').slice(0,40)}))
  return reply({usage})
}
async function publicDesk(op,request,env,q,now,data){
  const channel=clientChannel(env)
  if(!channel)return fail('Unavailable.',503)
  if(op==='public-service'){
    const events=await q('SELECT id,service,state,message,recorded FROM status_events WHERE channel=? ORDER BY id DESC LIMIT 100',channel).all()
    const stories=await q('SELECT kind,title,body FROM approved_stories WHERE channel=? AND visible=1 ORDER BY id DESC LIMIT 20',channel).all()
    return reply({services:publicServices,events:events.results,stories:stories.results})
  }
  if(!await intakeLimit(request,q,now,op,10))return fail('Try later.',429)
  if(op==='partner-click'){
    if(!/^VH-[A-F0-9]{12}$/.test(data.partner))return fail('Invalid link.')
    await env.DB.batch([q(`INSERT INTO partner_clicks SELECT id,1 FROM partners WHERE id=?
      ON CONFLICT(partner) DO UPDATE SET clicks=clicks+1`,data.partner),
      q(`INSERT INTO campaign_clicks SELECT id,?,?,1 FROM partners WHERE id=?
        ON CONFLICT(partner,channel,campaign) DO UPDATE SET clicks=clicks+1`,channel,campaignName(data.campaign),data.partner)])
    return reply({ok:true})
  }
  if(!['start','hosting','domain','wordpress','email','ssl','billing','migration','security'].includes(data.article)||typeof data.helpful!=='boolean')return fail('Check article.')
  await q(`INSERT INTO help_votes VALUES(?,?,?) ON CONFLICT(article) DO UPDATE
    SET helpful=helpful+excluded.helpful,improve=improve+excluded.improve`,data.article,Number(data.helpful),Number(!data.helpful)).run()
  return reply({ok:true})
}
