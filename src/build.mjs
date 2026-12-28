import {appPages} from './components/solutions.mjs'
import { cartCatalog } from './components/cart.mjs'
import { hub } from './pages/hub.mjs'
import { industryPages } from './pages/industry-sites.mjs'
import { sectorsByPage } from './components/industry-content.mjs'
import { websiteplanner } from './pages/website-planner.mjs'
import { advisor } from './components/advisor.mjs'
import {enrich} from './components/next.mjs'
import {collectSymbols} from './components/hero-art.mjs'
import * as guides from './pages/guides.mjs'
import {expandPage} from './components/context.mjs'
import {client} from './pages/client.mjs'
import {dashboard} from './pages/dashboard.mjs'
import fs from 'node:fs'
import path from 'node:path'
import * as icons from 'lucide'
import * as sass from 'sass'
import {mode,solo,review,shell,e} from './ui.mjs'
import {brand,routes,groups,webRedirects} from './config.mjs'
import * as products from './pages/products.mjs'
import * as services from './pages/services.mjs'
import * as sectors from './pages/sectors.mjs'
import * as company from './pages/company.mjs'
if(!['review','qa','production','offline','edu','impact'].includes(mode))throw Error('Unknown build mode')
const output=['review','qa'].includes(mode)?'dist':'build/'+mode
const site=solo?'https://'+mode+'webs.veehoster.com/':brand.url
import {extraPages} from './pages/directory.mjs'
import * as care from './pages/customer-care.mjs'
const pages={...appPages,...care,client,hub,...industryPages,websiteplanner,dashboard,...extraPages,...guides,...products,...sectors,...services,...company},web=mode!=='offline'
const keys=solo?[mode]:Object.keys(routes)
// Use the same eligibility rule for the public sitemap and production robots tags.
// Preview HTML stays blocked even when the route belongs in the release sitemap.
const excludedFromSearch=new Set(['account','client','dashboard','lost'])
const read=file=>fs.readFileSync(file,'utf8'),write=(p,data)=>{p=path.join(output,p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data)}
const target=k=>(solo?'':routes[k][0])+(web||k==='lost'?'':'index.html')
const css=sass.compile('src/styles/site.scss',{loadPaths:['node_modules'],style:'compressed',logger:sass.Logger.silent}).css
const split=['production','qa'].includes(mode)
const publicCSS=split?sass.compileString(read('src/styles/site.scss').replace(/@import '(crm|messages|workspace|setup)';/g,''),
 {loadPaths:['src/styles','node_modules'],style:'compressed',logger:sass.Logger.silent}).css:css
const sources={}
for(const k of keys){
 const [route,n,,desc]=routes[k],canonical=site+(solo?'':route)
 const noindex=review||excludedFromSearch.has(k)
 const root=k==='lost'&&web?'/':solo?'':route.split('/').slice(1).map(()=> '../').join('')
 const title=k==='home'?'Web Applications, Website Design & Hosting | Veehoster':(k==='partners'?'Referral & Agency Partner Programme':sectorsByPage[k]?.title||n)+' | '+brand.name
 const symbols=new Set()
 const body=shell(k,enrich(k,expandPage(k,pages[k]()+care.serviceFinder(k))),advisor)
 .replace(/href="~([a-z]+)([^"]*)"/g,(_,key,fragment)=>{
   if(!keys.includes(key))throw Error(k+' unknowable link '+key)
   return 'href="'+((root+target(key))||'./')+fragment+'"'
 }).replace(/\[i:(\w+)\]/g,(_,name)=>{symbols.add(name);return `<svg aria-hidden="true" class="ico"><use href="#i-${name}"/></svg>`})
 const lead=body.match(/<p class="lead">([^<]+)<\/p>/)?.[1].replaceAll('&amp;','&')
 const supporting={
   pricing:'Compare monthly and annual hosting prices, check what each plan includes and add your choice to the cart.',
   dashboard:'Sign in with a partner ID to check quotations and review your referral history.',
   privacy:'Read how Veehoster handles enquiry drafts and partner records and how to ask about your data.',
   cookies:'Check which sign-in cookies and browser preferences support the tools you use.',
   acceptable:'Review content permissions, account responsibilities and hosting requirements.',
   refunds:'Learn what to check before changing providers and how to request a review.',
   terms:'Read how to confirm the cost, service scope and referral terms before you proceed.',
   lost:'Find web hosting, domain registration, pricing and support from the homepage.',
 }[k]||lead
 const opening=/[.!?]$/.test(desc.trim())?desc.trim():desc.trim()+'.'
 const summary=opening+' '+(supporting||'Visit '+brand.name+' to learn more.')
 const description=summary.length<=164?summary:lead&&lead.length<=164?lead:[opening,supporting?.match(/^[^.!?]+[.!?]/)?.[0]].filter(Boolean).join(' ')
 collectSymbols(body,symbols)
 const sprite=[...symbols].map(n=>{if(!icons[n])throw Error(n);return `<symbol id="i-${n}" viewBox="0 0 24 24">${icons[n].map(([tag,props])=>`<${tag} ${Object.entries(props).map(([a,b])=>a+'="'+b+'"').join(' ')}/>`).join('')}</symbol>`}).join('')
 const graph=[{'@type':'Organization',name:brand.name,url:brand.url,email:brand.mail,telephone:brand.phone,logo:brand.url+'assets/veehoster.svg'},{'@type':'WebPage',name:title,url:canonical,description}]
 if(appPages[k]||sectorsByPage[k]||[...groups.Hosting,...groups.Services,'domains','managed','maintenance','migrate'].includes(k))
   graph.push({'@type':'Service',name:sectorsByPage[k]?.title||n,description:desc,url:canonical,provider:{'@type':'Organization',name:brand.name,url:brand.url}})
 if(!noindex){
   graph.push({'@type':'WebSite','@id':site+'#website',name:brand.name,url:site,inLanguage:'en-IN'})
   Object.assign(graph[1],{inLanguage:'en-IN',isPartOf:{'@id':site+'#website'}})
 }
 const verification=mode==='production'&&/^[A-Za-z0-9_-]{10,120}$/.test(process.env.VH_SEARCH_VERIFICATION||'')?
   '<meta name="google-site-verification" content="'+process.env.VH_SEARCH_VERIFICATION+'">':''
 const html=`<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">

${verification}<title>${e(title)}</title><meta name="description" content="${e(description)}"><meta name="robots" content="${noindex?'noindex,nofollow':'index,follow'}">
<link rel="canonical" href="${canonical}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${site}assets/share.jpg">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/favicon.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/manrope.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="assets/dm-sans-regular.woff2">
<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/dm-sans-semibold.woff2">
<link rel="stylesheet" href="assets/${split&&['client','dashboard'].includes(k)?'dashboard':'site'}.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>${split&&(k==='hub'||k==='websiteplanner'||sectorsByPage[k])?'<script defer src="assets/planning.js"></script>':''}<script defer src="assets/main.js"></script>${k==='dashboard'?'<script defer src="assets/partner.js"></script>':k==='client'?'<script defer src="assets/client.js"></script>':''}</head>
<body id="top" class="page-${k} ${solo?'standalone':''}"><svg class="sprite" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${sprite}</svg>${body}</body></html>`
 sources[k]=html.replace(/[ \t]+$/gm,"").replaceAll('"assets/','"'+root+'assets/').replaceAll(', assets/',', '+root+'assets/')
}
fs.rmSync(output,{recursive:true,force:true})
fs.mkdirSync(output,{recursive:true})
fs.cpSync('src/assets',output+'/assets',{recursive:true,filter:f=>path.basename(f)!=='world.webp'&&(!solo||!path.extname(f)||f.includes(mode+'webs-')||/\.(woff2|svg|png)$|share.jpg/.test(f))})
fs.cpSync('src/licenses',output+'/licenses',{recursive:true})
for(const k of keys)write(target(k)+(web&&k!=='lost'?'index.html':''),sources[k])
write('assets/site.css',publicCSS)
if(split)write('assets/dashboard.css',css)
const planning=read('src/scripts/planner-model.mjs').replace('export function','function')+'\n'+read('src/scripts/website-planner.js')+'\n'+
 read('src/scripts/industry-sites.js')+'\n'+read('src/scripts/hub-model.mjs').replace(/^export /gm,'')+'\n'+read('src/scripts/hub.js')
const dependencies='draftTools,$,all,on,click,press,circle,data,selects,chooseValue,parseDomain,downloadLocal,addProject,itemService'
if(split)write('assets/planning.js',`'use strict'\nwindow.vhPlanning=({${dependencies},getCart})=>{\n${planning}\n}`)
const servicesMap=Object.fromEntries([...groups.Hosting,...groups.Services,'domains'].map(k=>[k,routes[k][1]]))
const config={appIllustrations:['qa','review'].includes(mode)?[29999,59999,99999]:undefined,cart:mode==='production'?{...cartCatalog,mode:'Staging'}:cartCatalog,preview:review,mail:brand.mail,wa:brand.whatsapp,services:servicesMap,advisor:solo?undefined:advisor}
const app=read('src/scripts/app.js').replace('/*READERS*/',()=>read('src/scripts/readers.js')) .replace('/*STUDIO*/',()=>read('src/scripts/studio.js')).replace('/*DATA*/',JSON.stringify(config))
  .replace('/*NAVIGATION*/',()=>read('src/scripts/navigation.js')+'\n'+read('src/scripts/solutions.js'))
  .replace('/*DOMAIN_NAME*/',()=>read('src/scripts/domain-name.mjs').replace('export function','function'))
  .replace('/*DISCOVER*/',()=>read('src/scripts/drafts.js')+'\n'+read('src/scripts/discover.js'))
  .replace('/*TOOLS*/',()=>read('src/scripts/tools.js')+'\n'+read('src/scripts/formats.js'))
  .replace('/*PICKERS*/',()=>read('src/scripts/dropdowns.js'))
  .replace('/*EXPERIENCES*/',()=>read('src/scripts/experiences.js'))
  .replace('/*PRICING*/',()=>read('src/scripts/pricing.js'))
  .replace('/*JOURNEYS*/',()=>read('src/scripts/cart-model.mjs').replace(/^export /gm,'')+'\n'+read('src/scripts/journeys.js')+'\n'+read('src/scripts/storefront.js')+'\n'+read('src/scripts/purchase.js')+'\n'+read('src/scripts/cart.js')+'\n'+read('src/scripts/bundles.js')+'\n'+read('src/scripts/enquiry.js')+'\n'+read('src/scripts/account-ui.js')+'\n'+read('src/scripts/checkout.js'))
  .replace('/*HUB*/',()=>solo?'':split?`if(typeof window.vhPlanning==='function'){window.vhPlanning({${dependencies},getCart});delete window.vhPlanning}`:planning)
  .replace('/*INDUSTRY_SITES*/','').replace('/*WEBSITE_PLANNER*/','')
  .replace('/*ADVISOR*/',()=>solo?'':read('src/scripts/advisor.js'))
write('assets/main.js',app)
const setupModel=read('src/scripts/setup-model.mjs').replace(/^export /gm,'')
const workspace=read('src/scripts/organisation.js')+'\n'+read('src/scripts/care.js')+'\n'+read('src/scripts/projects.js')+'\n'+read('src/scripts/tickets.js')+'\n'+setupModel+'\nconst reviewBuild='+review+'\n'+read('src/scripts/workspace.js')+'\n'+(review?read('src/scripts/demo-entry.js'):'')
if(!solo)write('assets/client.js',read('src/scripts/client.js').replace('/*ACCOUNT*/',()=>read('src/scripts/account-ui.js')+'\n'+read('src/scripts/client-business.js')+'\n'+read('src/scripts/inbox.js')+'\n'+read('src/scripts/profile.js')+'\n'+read('src/scripts/onboarding.js')).replace('/*WORKSPACE*/',()=>workspace).replace('/*DEMO*/',()=>review?read('src/scripts/client-demo.js'):''))
write('assets/partner.js',read('src/scripts/partner.js').replace('/*LINKS*/',()=>read('src/scripts/links.js')).replace('/*WORKSPACE*/',()=>workspace+'\n'+(review?read('src/scripts/desk-demo.js'):'' )).replace('/*CRM*/',()=>
  read('src/scripts/crm-model.mjs').replace(/^export /gm,'')+'\n'+read('src/scripts/messages-model.mjs').replace(/^export /gm,'')+'\n'+
  read('src/scripts/crm.js').replace('/*OPERATIONS*/',()=>read('src/scripts/operations.js')+'\n'+read('src/scripts/business.js')+'\n'+read('src/scripts/finance.js')+'\n'+read('src/scripts/launch.js')).replace('/*OWNER_BILLING*/',()=>read('src/scripts/owner-billing.js')).replace('/*MESSAGES*/',()=>read('src/scripts/messages.js'))))
write('robots.txt',review?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+keys.filter(k=>!excludedFromSearch.has(k)).map(k=>'<url><loc>'+site+(solo?'':routes[k][0])+'</loc></url>').join('')+'</urlset>')
if(mode==='production')write('.htaccess','DirectoryIndex index.html\nErrorDocument 404 /404.html\nRewriteEngine On\n'+Object.entries(webRedirects).map(([from,id])=>'RewriteRule ^'+from+'(?:/index[.]html|/)?$ /'+routes.web[0]+'#'+id+' [R=301,NE,L]').join('\n')+'\n')
if(mode==='qa'){
 write('qa.html',read('tests/qa.html'))
 write('qa.js',read('tests/qa.js').replace('/*ROUTES*/',JSON.stringify(Object.fromEntries(keys.map(k=>[k,target(k)||'./'])))))
 const scanner=process.env.AXE_FILE
 if(scanner&&fs.existsSync(scanner))fs.copyFileSync(scanner,output+'/axe.min.js')
}
console.log(mode,keys.length,'pages →',output)
