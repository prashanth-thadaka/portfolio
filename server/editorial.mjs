const articleTargets=['/pricing/','/website-planner/','/hosting/web-hosting/','/domains/','/help/','/hosting/migration/','/services/website-development/']
const safeHTML=value=>String(value).replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
async function contentDesk(request,env,q,now,data,user){
  const channel=clientChannel(env)
  if(!data.action)return reply({targets:articleTargets,items:(await q('SELECT * FROM publications WHERE channel=? ORDER BY modified DESC',channel).all()).results})
  if(!await intakeLimit(request,q,now,'editorial',30))return fail('Try later.',429)
  const {slug,action,title,summary,body,destination,revision}=data
  if(!/^[a-z][a-z0-9-]{2,62}$/.test(slug)||!Number.isInteger(revision)||revision<0)return fail('Check the guide address.')
  let change
  if(action==='draft'){
    if(!cleanField(title,90)||!title||!cleanField(summary,160)||!summary||!articleTargets.includes(destination)||
        !text(body,3200,40)||/[<>\x00-\x09\x0b-\x1f]/.test(body))return fail('Provide a title, summary, related page and plain text article of 40–3,200 characters.')
    change=q(`INSERT INTO publications SELECT ?,?,?,?,?,?,0,?,?
      WHERE ?=0 OR EXISTS(SELECT 1 FROM publications WHERE channel=? AND slug=? AND revision=? AND published=0)
      ON CONFLICT(channel,slug) DO UPDATE SET title=excluded.title,summary=excluded.summary,body=excluded.body,
      destination=excluded.destination,revision=excluded.revision,modified=excluded.modified WHERE publications.revision=? AND publications.published=0`,
      channel,slug,title,summary,body.trim(),destination,revision+1,now,revision,channel,slug,revision,revision)
  }else if(['publish','withdraw','redirect'].includes(action)&&data.confirm===slug){
    change=q('UPDATE publications SET published=?,modified=?,revision=revision+1 WHERE channel=? AND slug=? AND revision=?',
      {publish:1,withdraw:0,redirect:2}[action],now,channel,slug,revision)
  }else return fail('Confirm the guide address.')
  const [save]=await env.DB.batch([change,recordAccess(q,user.id,'article-'+action,slug)])
  return save.meta.changes?reply({ok:true}):fail('Refresh the guide or withdraw the published version first.',409)
}
async function publishedPage(path,stream,env,article){
  const site='https://www.veehoster.com/'
  if(article){
    const html=await new Response(stream).text(),url=site+'guide-'+article.slug+'/'
    const h=safeHTML(article.title),s=safeHTML(article.summary)
    const schema=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:article.title,
      description:article.summary,mainEntityOfPage:url,dateModified:new Date(article.modified).toISOString(),publisher:{'@type':'Organization',name:'Veehoster'}}).replaceAll('<','\\u003c')
    return html.replace(/<title>.*?<\/title>/,()=>'<title>'+h+' | Veehoster</title>').replaceAll(site+'help/',url)
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,prefix)=>prefix+s)
      .replace(/(<meta property="og:title" content=")[^"]*/,(_,prefix)=>prefix+h)
      .replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>'<script type="application/ld+json">'+schema+'</script>')
      .replace(/<main id="main">[\s\S]*?<\/main>/,()=>`<main id="main"><article class="block wrap vhGuides">
      <p class="eyebrow">Veehoster guides</p><h1>${h}</h1><p class="lead">${s}</p>
      ${article.body.split(/\n+/).map(p=>'<p>'+safeHTML(p)+'</p>').join('')}
      <div class="actions"><a class="btn primary" href="${article.destination}">Explore this topic</a><a class="link" href="/company/blog/">All guides</a></div></article></main>`)
  }
  const guides=(await env.DB.prepare('SELECT title,slug FROM publications WHERE channel=? AND published=1 ORDER BY modified DESC').bind(clientChannel(env)).all()).results
  if(!guides.length)return stream
  const html=await new Response(stream).text()
  if(path==='/sitemap.xml')return html.replace('</urlset>',()=>guides.map(g=>'<url><loc>'+site+'guide-'+g.slug+'/</loc></url>').join('')+'</urlset>')
  return html.replace('</main>',()=>'<section class="block wrap vhGuides"><h2>Latest guides</h2>'+
    guides.map(g=>'<p><a class="link" href="/guide-'+g.slug+'/">'+safeHTML(g.title)+'</a></p>').join('')+'</section></main>')
}
