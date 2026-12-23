import {navigation} from './components/navigation.mjs'
import {heroArt} from './components/hero-art.mjs'
import {drawing} from './components/outlines.mjs'
import {routes,brand,groups,enquiries,work,features,journeys} from './config.mjs'


export const e=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const mode=process.argv[2]||'review'
export const solo=['edu','impact'].includes(mode)
export const review=['review','offline','qa'].includes(mode)
export const phone=brand.phone.replaceAll(' ','')
export const chat='https://wa.me/'+brand.whatsapp
export const icon=k=>'[i:'+k+']'
// Explicit artwork belongs to the action. Use direction only when the next step is navigation.
const actionIcons = {
  account: 'UserRound', 'dashboard#login':'LogIn', 'dashboard#join':'UserPlus',
  'dashboard#crm':'ShieldCheck', 'dashboard#manage':'ShieldCheck', 'dashboard#new':'UserPlus', 'dashboard#recover':'KeyRound',
  dashboard:'LayoutDashboard', contact:'Mail', 'contact?service=access':'Headset',
  'host#hosting':'Columns3', 'web#packages':'Tags', migrate:'ArrowRightLeft',
  '#checklist':'ListChecks', '#search':'Search', '#planner':'SlidersHorizontal',
  '#hosting':'Columns3', '#domains':'Search', '#directory':'BookOpen', '#gallery':'Images',
  '#guide':'Compass', '#industryList':'Building2', '#brands':'Shapes', '#packages':'Tags',
  '#workflow':'Workflow', '#apply':'Handshake', '#services':'LayoutGrid'
}
function actionLabel(label, target, button) {
  if(label.includes('[i:')) return label
  const pictogram=actionIcons[target]
  if(pictogram) return icon(pictogram)+' '+label
  if(!button && !target.startsWith('#')) return label+' '+icon('ChevronRight')
  return label+' '+icon(target.startsWith('#')?'ArrowDown':'ArrowRight')
}
export const href=(key,label,cls='',more='')=>{
 const text=label||e(routes[key.split(/[?#]/)[0]][1])
 const content=/(^| )(link|btn)( |$)/.test(cls)?actionLabel(text,key,cls.split(' ').includes('btn')):text
 return `<a href="~${key}" class="${cls}" ${more}>${content}</a>`
}
export const btn=(id,label,cls='primary')=>{
 const target=id.startsWith('#')?id:'~'+id
 return `<a href="${target}" class="btn ${cls}">${actionLabel(label,id,true)}</a>`
}
export const ask=(key,label='Get a quote',cls='primary',note='')=>
 `<button type="button" class="${cls==='link'?'':'btn '}${cls}" data-ask="${key}" data-note="${e(note)}">${label.replace(/\[i:\w+\]/g,'').trim()} [i:MessageCircle]</button>`
export const photo=(file,alt,tag='',ico='Images',lazy=false)=>`<div class="photo"><img src="assets/${file}.webp" alt="${e(alt)}" width="623" height="623" ${lazy?'loading="lazy"':'fetchpriority="high"'}>${tag?`<span>${icon(ico)}${tag}</span>`:''}</div>`
export const options=arr=>arr.map(i=>`<option>${e(i)}</option>`).join('')
export const field=(title,values)=>`<label>${e(title)}<select name="${e(title)}">${options(values.split('|'))}</select></label>`
export const picks=(label,values,action='pick')=>`<div class="picks" role="group" aria-label="${label}">${values.map((v,i)=>`<button type="button" data-${action}="${i}" aria-pressed="${!i}">${e(v)}</button>`).join('')}</div>`
export const head=(k,title,p='')=>`<p class="eyebrow">${k}</p><h2>${title}</h2>${p?'<p>'+p+'</p>':''}`
export const section=(k,title,body,cls='',id='',p='')=>`<section class="block ${cls}" ${id?'id="'+id+'"':''}><div class="wrap"><div class="center">${head(k,title,p)}</div>${body}</div></section>`
export const split=(copy,body,cls='',id='')=>`<section class="block ${cls}" ${id?'id="'+id+'"':''}><div class="wrap split"><div>${copy}</div><div>${body}</div></div></section>`
export const canvas=(img,caption='')=>`<figure class="exhibit">${img}${caption?'<figcaption>'+caption+'</figcaption>':''}</figure>`

export function intro(k,title,p,img,buttons='',theme='',caption='',over=''){
 const [a,b]=title.split('|')
 if(img===true)img=heroArt(k)
  const service=[...groups.Hosting,...groups.Services].includes(k)
 return `<section class="mast vx-banner ${theme} ${img?'':'short'}"><div class="wrap">
 <div class="mastGrid"><div class="mastCopy"><p class="eyebrow">${icon(routes[k][2])} ${over||e(routes[k][1])}</p>
 <h1>${a}${b?'<span>'+b+'</span>':''}</h1><p class="lead">${p}</p>
 ${buttons?'<div class="actions">'+buttons+'</div>':''}
 ${service&&!solo?shortlist(k):''}</div>${img?canvas(img,caption):''}</div></div></section>`
}
export const shortlist=(key,label='Save to shortlist')=>`<button type="button" class="link saveItem" data-add="${key}">[i:Bookmark]<span>${label}</span></button>`
export const featuresGrid=(items,cls='')=>`<div class="featureList ${cls}">${items.map(([i,h,p,url,label])=>`<article><div class="tile">${icon(i)}</div><h3>${h}</h3><p>${p}</p>${url?href(url,label||'Learn more','link'):''}</article>`).join('')}</div>`
export const checks=list=>`<ul class="benefits">${list.map(t=>`<li>[i:CircleCheck]<span>${t}</span></li>`).join('')}</ul>`
export const steps=(heading,arr,k='How it works')=>section(k,heading,`<ol class="steps">${arr.map(([t,d],i)=>`<li>${icon(['ScanSearch','PenTool','Blocks','Rocket','ClipboardCheck','Banknote'][i])}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`,'process')
export const faqs=arr=>`<div class="accordion">${arr.map(([q,a])=>`<details><summary>${q}[i:Plus]</summary><div><p>${a}</p></div></details>`).join('')}</div>`
export const common=(title,arr)=>split(head('Frequently asked questions',title)+(solo?'':href('faq','Browse all answers','link margin')),faqs(arr),'questions','questions')
export function guide(id,title,label,items,cta='Discuss this option',cls='tint',anchor='guide'){
 const outcomes=items.map(([name,h,p,list,jump],i)=>`<article ${i?'hidden':''} class="enter"><p class="eyebrow">${icon(routes[id]?.[2]||'Compass')} ${name}</p><h3>${h}</h3><p>${p}</p>${list?checks(list):''}${jump?`<div class="actions">${jump}${ask(id,cta,'link',name+' · '+h)}</div>`:ask(id,cta,'primary',name+' · '+h)}</article>`)
 return split(head('Find your fit',title)+`<div class="fields margin">${field(label,items.map(a=>a[0]).join('|'))}</div>`,`<div class="choice" aria-live="polite">${outcomes.join('')}</div>`,'guide '+cls,anchor)
}
export function builder(id,title,p,fields,cta='Prepare requirements',ticks=[],anchor='planner'){
 if(!features.planner)return split(head('Plan your project',title,p),ask(id),'',anchor)
 const extras=ticks.length?`<fieldset class="full ticksBox"><legend>Features to discuss</legend>${ticks.map(t=>`<label><input name="Feature" value="${t}" type="checkbox"> ${t}</label>`).join('')}</fieldset>`:''
 const panel=`<form class="builder formPanel" method="dialog" data-key="${id}"><div class="fields">${fields.map(([t,v])=>field(t,v)).join('')}${extras}</div><button class="btn primary margin">[i:ClipboardList] ${cta}</button></form>`
 if(id==='vps')return split(head('Server configuration',title,p),panel,'planner',anchor)
 return `<section class="optional wrap" id="${anchor}"><details class="briefDrawer"><summary>[i:ClipboardList]<span><strong>${title}</strong><small>Optional project planner</small></span>[i:ChevronDown]</summary><div class="split"><div><h2>What should we include?</h2><p>${p}</p><p>You can review your brief before sharing it by email or WhatsApp.</p></div>${panel}</div></details></section>`
}
export const portfolio=(full=false)=>`<div class="projects">${work.map(([n,s,i])=>`<button class="project" data-sector="${s}" data-ask="portfolio" data-note="Please arrange a walkthrough of ${e(n)}.">${icon(i)}<b>${e(n)}${full?'<small>'+s+'</small>':''}</b><span>Request walkthrough</span>[i:MessagesSquare]</button>`).join('')}</div>`
export const brands=()=>section('Specialist services','Built for the people you serve',`<div class="brandPair grid">${['edu','impact'].map((k,i)=>`<article class="${k} sector"><div class="sectCopy"><h3>${icon(routes[k][2])}${routes[k][1]}</h3><p>${i?'Help supporters understand your work and find a way to volunteer.':'Help families compare courses, check admissions and plan a visit.'}</p>${href(k,'Explore '+routes[k][1],'link')}</div><img src="assets/${k}webs-640.webp" alt="${i?'Volunteers planting a sapling':'A teacher working with students'}" width="640" height="280" loading="lazy"></article>`).join('')}</div><div class="compare">${href('industries#guide','Find your industry','link')}</div>`,'','brands')
export function gallery(){
 const reviewNotes={
  web:'At phone width, can someone read the headline and reach the main action without zooming? Check the page with the longest approved headline.',
  identity:'Check the name, contact details and logo on the smallest item first. Confirm all text is editable before handing the files to your team.',
  branding:'Test a single-colour version at the size of a browser icon. Keep enough space around the mark so it stays recognisable next to text.',
  print:'Ask the printer to confirm trim and bleed dimensions. Keep the contact details inside the safe margin and check the final proof at actual size.'
 }
 const pieces=[['web','Website layout'],['identity','Business stationery'],['branding','Logo construction'],['print','Print layout']]
 return section('Inside the studio','What to review before sign-off',`<div class="gallery">${pieces.map(([id,t])=>`<button class="preview" aria-label="Enlarge ${t}" data-title="${t}" data-review="${reviewNotes[id]}">${drawing(id)}<span>${t} [i:Expand]</span></button>`).join('')}</div>`,'tint','gallery','Open a drawing to check how the same design decisions carry from a website to a printed page.')
}
export const contacts=()=>`<div class="contacts"><a href="mailto:${brand.mail}">[i:Mail]<span><small>Email us</small>${brand.mail}</span>[i:ArrowUpRight]</a><a href="tel:${phone}">[i:Phone]<span><small>Call us</small>${brand.phone}</span>[i:ArrowUpRight]</a><a href="${chat}" target="_blank" rel="noopener noreferrer">[i:MessageCircle]<span><small>WhatsApp</small>Start a conversation</span>[i:ArrowUpRight]</a></div>`

export function quoteForm(id,service,roles){
 const select=roles?
  `<input type="hidden" name="service" value="partners"><div class="full">${field('Partnership type',roles.map(p=>p.name).join('|'))}</div>`:
  `<label class="full">What do you need?<select name="service">${Object.entries(enquiries).map(([k,t])=>`<option value="${k}" ${k===service?'selected':''}>${e(t)}</option>`).join('')}</select></label>`
 return `<form class="enquiry" method="dialog" novalidate><div class="fields">${select}
 ${id==='modal'?`<div class="full" id="planDomain" hidden><div class="fields">${field('Domain choice','I need help deciding|I already own a domain|I need a new domain')}<label id="planDomainLabel" hidden><span>Domain name</span><input name="requestedDomain" type="text" maxlength="253" autocapitalize="off" inputmode="url" spellcheck="false" aria-describedby="planDomainError"><span class="invalid" id="planDomainError" role="alert"></span></label></div></div>`:''}
 <label>Your name<input name="person" autocomplete="name" maxlength="80" required aria-describedby="${id}person"><span class="invalid" id="${id}person"></span></label>
 <label>Email or phone<input name="reply" maxlength="100" required aria-describedby="${id}reply"><span class="invalid" id="${id}reply"></span></label>
 <label class="full">Business or organisation (optional)<input name="organisation" autocomplete="organization" maxlength="90"></label>
 <label class="full">${roles?'Your introduction':'<span data-detail-label>Project details</span>'}<textarea rows="3" maxlength="1100" name="details" ${roles?'aria-describedby="roleTip"':''}></textarea>${roles?`<small id="roleTip" data-prompts="${e(roles.map(p=>p.prompt).join('|'))}">${roles[0].prompt}</small>`:''}</label></div>
 <small>Fields marked * are required. Leave out passwords, payment details and private records.</small><div class="actions"><button class="btn primary" type="submit">[i:ClipboardCheck] ${roles?'Review introduction':'Review enquiry'}</button></div>
 <small>Choose email or WhatsApp after reviewing your message.</small></form>`
}

function footer(k,logo){
 const cols={'Hosting & domains':['pricing','host','cpanel','migrate','email','vps','domains','transfer'],Websites:['web','websiteplanner','branding','software','growth','ai'],Industries:groups.Industries,Company:['about','technology','brands','portfolio','cases','careers','contact'],Resources:['faq','hub','blog','account','partners','dashboard']}
 const columns=solo?'':Object.entries(cols).map(([title,arr])=>`<div><h3><span>${title}</span><button type="button" hidden aria-controls="foot-${arr[0]}" aria-expanded="false">${title} [i:ChevronDown]</button></h3><div id="foot-${arr[0]}">${arr.map(j=>href(j)).join('')}</div></div>`).join('')
 return `<footer class="dark" id="company"><div class="wrap"><div class="footWrap"><div class="footerIntro">${logo}
 <strong>${solo?'A Veehoster brand':'Build. Host. Grow.'}</strong><p>${solo?routes[k][3]+'.':'Design, hosting and software for growing businesses.'}</p>
 ${solo?'':'<button data-advisor>[i:Compass] Plan my project</button>'}
 <button data-ask="support">[i:Headset] Contact support</button></div><div class="footerNav">${columns}</div></div>
 <div class="reach"><a href="mailto:${brand.mail}">[i:Mail]<span><small>Email us</small>${brand.mail}</span></a><a href="tel:${phone}">[i:Phone]<span><small>Call us</small>${brand.phone}</span></a>
 <a href="${chat}">[i:MessageCircle]<span><small>WhatsApp</small>Start a chat</span></a>${brand.social.map(([url,t])=>`<a href="${e(url)}">${e(t)}</a>`).join('')}
 <a href="#top">Back to top [i:ChevronsUp]</a></div><div class="legal"><span>© 2026 ${brand.name}. All rights reserved.</span>
 ${solo?'':['privacy','cookies','terms','acceptable','refunds'].map(j=>href(j)).join('')}</div></div></footer>`
}
function closing(k,target){
 if(!journeys[k]||['contact','partners','careers','faq','domains','web','software','email','vps','edu','impact','home','host'].includes(k))return ''
 const [heading,cta]=journeys[k]
 const action=k==='domains'?'Please help me plan a domain transfer.':''
 return `<section class="closing"><div class="wrap"><div><p class="eyebrow">Talk to Veehoster</p><h2>${heading}</h2></div>
  <div class="actions">${ask(k==='portfolio'?'web':target,cta,'white',action)}<a href="${chat}" class="btn ghost">[i:MessageCircle] WhatsApp</a></div></div></section>`
}
function projectGuide(guide){
 if(solo)return ''
 const destinations=new Set(['pricing',...guide.paths.flatMap(p=>p.choices.map(([,service,,to])=>to||service))])
 return `<div id="advisor" hidden>
 <div hidden id="guideIcons">${guide.paths.map(p=>icon(p.icon)).join('')}</div>
 <div hidden>${[...destinations].map(k=>href(k,'','','data-route="'+k+'"')).join('')}</div>
 <template id="guideOption"><button type="button"><span></span>[i:ChevronRight]</button></template>
 <div class="guideStatus"><span id="guideStep"></span><progress id="guideProgress" max="3" aria-label="Project guide progress"></progress></div>
 <p id="guideHint">Get a recommendation in three questions. No contact details needed.</p>
 <div id="guideChoices"></div>
 <div id="guideResult" hidden>
   <p id="guideAnswers"></p>
   <div class="guideCard"><h3 id="guideName"></h3><strong id="guideRate"></strong><p id="guideReason"></p></div>
   <div class="guideTip">[i:Lightbulb]<p id="guideTip"></p></div>
   <div class="guideActions"><button class="btn primary" id="guideAsk">[i:MessageCircle] Prepare enquiry</button><a class="btn outline" id="guideLink"><span></span>[i:ArrowRight]</a></div>
   <div class="guideTools">${href('websiteplanner','[i:PanelsTopLeft] Customise website','', 'id="guidePlanner" hidden')}<button id="guideSave">[i:Bookmark]<span>Save service</span></button><button id="guideDownload">[i:Download] Download brief</button></div>
 </div>
 <div class="guideControls"><button id="guideBack">[i:ArrowLeft] Back</button><button id="guideRestart">[i:RotateCcw] Start over</button></div>
 </div>`
}
function dialogs(target,guide){
 return `<dialog id="panel" aria-labelledby="panelTitle"><div class="dialogHead"><h2 id="panelTitle" tabindex="-1">Your enquiry</h2><button id="close" aria-label="Close dialog">[i:X]</button></div>
 <div id="panelBody">${projectGuide(guide)}<div id="compose">${quoteForm('modal',target)}<button class="link" id="returnGuide" hidden>[i:ArrowLeft] Back to recommendation</button></div>
 <div id="summary" hidden><p id="statusNote"></p><label class="formLabel">Your message<textarea class="draft" maxlength="1600"></textarea></label>
 <div class="actions"><a class="btn primary" id="mail">[i:Mail] Email</a><a target="_blank" rel="noopener noreferrer" class="btn outline" id="chat">[i:MessageCircle] WhatsApp</a>
 <button class="btn outline" id="copy">[i:Copy] Copy</button></div>
 <div class="actions"><button class="link" id="edit">[i:PenLine] Edit details</button><button class="link" id="save">[i:Download] Save draft</button></div>
 <p role="status" id="copied"></p><button class="link margin" id="finish" hidden>[i:CheckCheck] I’ve sent my introduction</button></div>
 <div id="thanks" hidden><div class="tile">[i:MailCheck]</div><h3>Thanks for introducing yourself.</h3>
 <p>Look for our reply by email or WhatsApp. We’ll discuss how you’d like to work and agree on any terms before you share client information.</p>
 <p>If you need to follow up, reply in the same conversation or contact ${brand.mail}.</p><button class="btn primary" id="done">[i:Check] Done</button></div>
 <div id="zoom" hidden><div></div><div class="actions"><button class="btn outline" id="prev">[i:ChevronLeft] Previous</button><button class="btn outline" id="next">Next [i:ChevronRight]</button></div></div>
 <div id="basketView" hidden><p>Save the services you’re considering and discuss them in one enquiry.</p><ul id="basketItems"></ul>
 <div id="basketDomain" hidden><div class="fields">${field('Domain for hosting','I already own a domain|I need a new domain|I need help deciding')}<label class="full"><span id="domainCaption">Existing domain (optional)</span><input type="text" id="shortlistName" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="253" aria-describedby="domainFeedback"><span id="domainFeedback" class="invalid" role="alert"></span></label></div></div>
 <div class="actions margin"><button class="btn primary" id="requestList">[i:FileText] Request a quote</button>
 ${solo?'':btn('home#services','Browse services','outline')+'<button class="link" data-advisor>[i:Compass] Help me choose a service</button>'}</div><p class="note" id="basketInfo" role="status"></p></div></div></dialog>
 <template id="removeIcon">[i:Trash2]</template><div id="toast" role="status"></div>`
}
export function shell(k,body,guide){
 const logo=dark=>href(solo?mode:'home',solo?icon(routes[k][2])+routes[k][1]:`<img class="brandMark" src="assets/mark.svg" alt="" width="52" height="48"><img class="brandType" alt="Veehoster" width="187" height="48" src="assets/wordmark${dark?'-light':''}.svg">`,'brand')
 const target=enquiries[k]?k:({migrate:'host',cpanel:'support'}[k]||'general')
 return navigation(k,logo(false),target,{solo,href,ask,e})+`<main id="main"><noscript><div class="wrap">Enable JavaScript to use the planners or contact us at ${brand.mail}.</div></noscript>${body}${closing(k,target)}</main>`+footer(k,logo(true))+dialogs(target,guide)
}
