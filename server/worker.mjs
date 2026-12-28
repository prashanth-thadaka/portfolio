function runtimeReady(env){
  if(env.VH_ENVIRONMENT&&env.VH_ENVIRONMENT!==(productionBuild?'production':fixtureBuild?'fixture':'preview'))return false
  // Setup is an opt-in review profile. Refuse mixed credentials or any provider automation.
  if(env.VH_SANDBOX_SETUP){
    if(productionBuild||launchIssues(env,true,env.VH_SANDBOX_SETUP).length)return false
  }
  if(fixtureBuild)return true
  if(!productionBuild)return env.HUB_LIVE!=='true'&&env.PAYU_MODE!=='live'&&env.RC_MODE!=='live'&&
    env.SERVICE_AUTOMATION!=='live'&&env.MESSAGING_MODE!=='live'&&env.HOSTING_ACCESS!=='live'
  return env.HUB_LIVE==='true'&&env.PAYU_MODE==='live'&&!env.VH_DEMO_USERS&&(!env.RC_MODE||env.RC_MODE==='live')&&
    /^https:\/\/[a-z0-9.-]+$/.test(env.PAYU_PUBLIC_ORIGIN||'')
}
const redirects = /*ALIASES*/ {}
export default {
  async scheduled(event,env) {
    const now=Date.now()
    if(!runtimeReady(env)||env.VH_SANDBOX_SETUP)return
    env=await loadBusiness(env,now)
    // Resolve captures and service transitions before deciding which billing messages are current.
    try{
      await Promise.all([processMessages(env,now),reconcilePayments(env,now)
        .then(()=>processServices(env,now)).then(()=>processRenewals(env,Date.now()))])
      if(productionBuild){
        await operationSignal(env,'Scheduler',true)
        await reviewDueSites(env,now)
        if(env.RC_DAILY_READ==='true'&&env.RC_READS==='live'&&new Date(now).toISOString().slice(11,16)==='01:00'){
          try{
            const snapshot=await supplierRead(env,messageQuery(env),now,'live')
            await operationSignal(env,'Supplier snapshot',snapshot.ok)
          }catch{await operationSignal(env,'Supplier snapshot',false)}
        }
        if(new Date(now).getUTCMinutes()===0)
          await env.DB.prepare('DELETE FROM failure_log WHERE recorded<?').bind(now-30*oneDay).run()
        if(new Date(now).getUTCMinutes()===0)
          await env.DB.prepare('DELETE FROM journey_drafts WHERE expires<=?').bind(now).run()
        if(new Date(now).getUTCMinutes()===0)
          await env.DB.prepare('DELETE FROM shared_plans WHERE expires<=?').bind(now).run()
        if(new Date(now).getUTCMinutes()===0)
          await env.DB.prepare('DELETE FROM recovery_carts WHERE expires<=?').bind(now).run()
        if(new Date(now).getUTCMinutes()===0)
          await env.DB.prepare('DELETE FROM journey_counts WHERE day<?').bind(renewalDay(now-90*86400000)).run()
      }
    }catch(error){
      await operationSignal(env,'Scheduler',false)
      throw error
    }
  },
  async fetch(request, env, ctx) {
    try {
      let path = new URL(request.url).pathname
      if((path.startsWith('/api/')||path.startsWith('/follow-up/'))&&
        (!runtimeReady(env)||productionBuild&&new URL(request.url).origin!==env.PAYU_PUBLIC_ORIGIN))
        return fail('Service unavailable. Contact support.',503)
      if(env.DB&&(path==='/assets/main.js'||path.startsWith('/api/partner/')))env=await loadBusiness(env,Date.now())
      if (path==='/api/payu/return' || path==='/api/payu/webhook')
        return await payuCallback(request,env,path.endsWith('/webhook'))
      if (path.startsWith('/follow-up/unsubscribe/')) return await emailStop(request,env)
      if (path==='/api/whatsapp/events') return await whatsappEvents(request,env)
      if (path.startsWith('/api/partner/')) return await handle(request, env, ctx)
      if (Object.hasOwn(redirects, path)) {
        const [dest, section] = redirects[path].split('#')
        return new Response(null, {
          status: section ? 308 : 302,
          headers: {
            Location: dest + new URL(request.url).search + (section ? '#' + section : ''),
            'Cache-Control': 'private, no-store',
          },
        })
      }
      let article
      const guide=path.match(/^\/guide-([a-z][a-z0-9-]{2,62})\/$/)
      if(guide&&env.DB){
        article=await env.DB.prepare('SELECT * FROM publications WHERE channel=? AND slug=? AND published<>0').bind(clientChannel(env),guide[1]).first()
        if(article?.published===2)return new Response(null,{status:302,headers:{Location:article.destination,'Cache-Control':'no-store'}})
        if(article)path='/help/'
      }
      if (path.endsWith('/')) path += 'index.html'
      else if (Object.hasOwn(files, path + '/index.html')) {
        // Directory pages use relative URLs for assets and navigation.
        return new Response(null, {
          status: 308,
          headers: { Location: path + '/' + new URL(request.url).search },
        })
      }
      const found = Object.hasOwn(files, path)
      const [type, data] = files[found ? path : '/404.html']
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
      let stream = new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
      if(found&&env.DB&&['/company/blog/index.html','/help/index.html','/sitemap.xml'].includes(path))stream=await publishedPage(path,stream,env,article)
      if(path==='/assets/main.js'&&env.book?.revision){
        const code=await new Response(stream).text()
        stream=code.replace('/*PUBLIC_BOOK*/',()=> 'Object.assign(data.cart,'+JSON.stringify(env.book.public)+');')
      }
      return new Response(request.method === 'HEAD' ? null : stream, {
        status: found && path !== '/404.html' ? 200 : 404,
        headers: {
          'Content-Type': type,
          'Cache-Control': productionBuild&&path.startsWith('/assets/')&&/\.(webp|avif|woff2|png|jpg|svg)$/.test(path)?
            'public, max-age=86400, stale-while-revalidate=604800':'private, no-cache',
          'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
          'X-Frame-Options':'SAMEORIGIN',
          'Referrer-Policy': 'same-origin',
          'X-Content-Type-Options': 'nosniff',
          ...(productionBuild&&found&&!['/sign-in/index.html','/partners/dashboard/index.html','/client-dashboard/index.html','/404.html'].includes(path)?{}:{'X-Robots-Tag':'noindex'}),
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; object-src 'none'; form-action 'self'" +
            (payuSettings(env)?.action?' '+new URL(payuSettings(env).action).origin:'') + "; frame-ancestors 'self'",
        },
      })
    } catch {
      const path=new URL(request.url).pathname
      const area=path.startsWith('/api/payu/')?'Payment callback':path.startsWith('/api/whatsapp/')?'Message callback':
        path.startsWith('/api/partner/client-')?'Client request':path.startsWith('/api/partner/crm-')?'Staff request':'Request errors'
      await operationSignal(env,area,false)
      return fail('Please try again. If the problem continues, contact Veehoster.', 500)
    }
  },
}
