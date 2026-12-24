(()=>{
'use strict'
const data=/*DATA*/
const $=(s,d=document)=>d.querySelector(s),all=(s,d=document)=>Array.from(d.querySelectorAll(s))
const on=(s,ev,fn,d=document)=>all(s,d).forEach(el=>el.addEventListener(ev,e=>fn(el,e)))
const click=(s,fn,d)=>on(s,'click',fn,d)
const press=el=>all('button[aria-pressed]',el.parentNode).forEach(b=>b.setAttribute('aria-pressed',b===el))
const reveal=(el,show)=>{el.hidden=!show}
const circle=(arr,active)=>arr.forEach((el,i)=>reveal(el,i===active))
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2})
const optionsList=$('#cartOptions')
for(const [key,plan] of Object.entries(data.cart.plans)){
 plan.names.forEach((name,tier)=>optionsList.add(new Option(plan.label+(plan.service==='host'?' hosting':'')+' · '+name,key+':'+tier)))
}
for(const [key,name] of Object.entries(data.services))optionsList.add(new Option(name+' · Discuss scope',key))
/*PICKERS*/
function revealBrief(hash){
 if(document.querySelector('.partnerExtras') && hash){
   const detail=document.getElementById(hash.slice(1))?.closest('.partnerExtras details')
   if(detail)detail.open=true
 }
 if(!['#planner','#apply'].includes(hash))return
 const box=$(hash+' .briefDrawer')
 if(box)box.open=true
}
window.addEventListener('hashchange',()=>revealBrief(location.hash))
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(a)revealBrief(a.hash)
 if(e.target.closest('#applyMatch,#attachEstimate,#addAgenda'))revealBrief('#apply')
},true)
revealBrief(location.hash)
/*STUDIO*/
/*READERS*/
/*NAVIGATION*/
window.addEventListener('studio-picker',e=>{if(e.target.matches('select[data-enhance]'))makePicker(e.target)})
click('[data-cp]',b=>{press(b);circle(all('[data-cp-copy]'),+b.dataset.cp);$('#cpanel figure').dataset.active=b.dataset.cp})
// Local draft preparation. Only explicit submission in enquiry.js creates a CRM request.
const panel=$('#panel'),title=$('#panelTitle'),form=$('#compose form'),draft=$('.draft'),summary=$('#summary'),zoom=$('#zoom')
let origin,source=form
function view(node,heading){
 openList?.close()
 for(const el of [$('#compose'),summary,zoom,$('#requestReceipt'),$('#requestTrack'),$('#checkoutView'),$('#paymentView'),$('#findOrder'),$('#basketView'),$('#thanks'),$('#advisor')].filter(Boolean))el.hidden=node!==el
 title.textContent=heading
 panel.classList.toggle('big',node===zoom)
 if(!panel.open){origin=document.activeElement;panel.showModal()}
 panel.scrollTop=0;title.focus({preventScroll:true})
}
function close(){panel.close()}
$('#close').onclick=close
panel.onclose=()=>{openList?.close();zoom.firstElementChild.replaceChildren();if(origin?.isConnected)origin.focus({preventScroll:true})}
panel.onclick=e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
// A topic change should guide the next edit without overwriting the visitor's message.
const topicHints = {
  support: ['What went wrong?', 'Include the affected domain, what you saw and when it started.'],
  access: ['Where are you having trouble signing in?', 'Name the service and describe the error. Leave out passwords and codes.'],
  domains: ['Domain details', 'Which name would you like to register, transfer or renew?'],
  web: ['Website goals', 'What should visitors do on your site? Include any pages or features you need.'],
  growth: ['Marketing goals', 'Which customers do you want to reach, and what counts as a good enquiry?'],
  branding: ['Design brief', 'Which brand materials do you need and where will you use them?'],
  software: ['Software requirements', 'Who will use the software and what should they be able to do?'],
  ai: ['Workflow details', 'Which task takes time, and who reviews the result?'],
  email: ['Email requirements', 'How many mailboxes do you need? Mention any mail you want to move.'],
  vps: ['Server requirements', 'Describe your application, current resource usage and expected traffic.'],
  host: ['Hosting requirements', 'Tell us about your website, traffic and any migration needs.'],
  partners: ['Your introduction', 'How would you like to work with Veehoster?'],
  careers: ['Your experience', 'Include your area of interest and a public portfolio link.'],
  registration: ['Account setup', 'Which hosting plan and domain would you like to use?'],
  portfolio: ['Project walkthrough', 'Which type of project would you like to see?'],
}
function guideEnquiry(enquiry) {
  const label = $('[data-detail-label]', enquiry)
  if (!label) return
  const [caption, hint] = topicHints[enquiry.elements.service.value] || ['Project details', 'What would you like to achieve, and when?']
  label.textContent = caption
  enquiry.elements.details.placeholder = hint
}
on('.enquiry select[name=service]', 'change', el => guideEnquiry(el.form))
let planContext,requestSource='Website'
function prepare(key,note='',planTitle='',channel='Website'){
 requestSource=channel
 source=form
 activeCart=null
 form.elements.details.maxLength=1100
 form.elements.service.closest('.picker').hidden=false
 $('#orderReview').hidden=true
 $('#returnGuide').hidden=true
 planContext=planTitle?{key,note,planTitle}:null
 $('#planDomain').hidden=!planTitle||key!=='host'
 form.elements.service.value=key
 if(!form.elements.service.value)form.elements.service.value='general'
 selects.get(form.elements.service)?.()
 guideEnquiry(form)
 form.elements.details.value=note
 all('[aria-invalid]',form).forEach(i=>i.removeAttribute('aria-invalid'));all('.invalid',form).forEach(i=>i.textContent='')
 view($('#compose'),planTitle||({portfolio:'Request a walkthrough',careers:'Express your interest',partners:'Introduce yourself',support:'Prepare support request',access:'Get account access help',registration:'Request account setup'})[key]||'Discuss your project')
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-ask]');if(b)prepare(b.dataset.ask,b.dataset.note)})
on('.builder','submit',(f,ev)=>{
 ev.preventDefault()
 const lines=Array.from(new FormData(f),([name,val])=>name+' · '+val)
 if(f.dataset.key==='email'&&$('#mailHost').value.trim()){
   const address=parseDomain($('#mailHost').value)
   if(!address.valid){$('#mailHost').focus();return}
   lines.push('Mail domain · '+address.name)
 }
 lines.push(...[...notes.values()].filter(Boolean))
 prepare(f.dataset.key,lines.join('\n'))
})
const preset=new URLSearchParams(location.search).get('service'),inline=$('.contactPage form')
if(inline&&[...inline.elements.service.options].some(o=>o.value===preset)){
 inline.elements.service.value=preset
 selects.get(inline.elements.service)?.()
}
if(inline)guideEnquiry(inline)
const subject=f=>f.elements.service.value==='partners'?'Partner enquiry':f.elements.service.selectedOptions[0].text
const partnerLabel=f=>f.elements.service.value==='partners'
$('#finish').onclick=()=>view($('#thanks'),'Your next step')
$('#done').onclick=close
for(const link of [$('#mail'),$('#chat')])link.addEventListener('click',e=>{
 if(!draft.value.trim()){e.preventDefault();$('#copied').textContent='Write a message before sharing.';draft.focus();return}
 $('#copied').textContent='Press Send in your app to finish. If it did not open, copy the message and send it to '+data.mail+'.'
 $('#finish').hidden=!partnerLabel(source)
})

function updateLinks(){
 const blank=!draft.value.trim()
 $('#save').disabled=blank
 $('#copy').disabled=blank
 $('#finish').hidden=true
 $('#mail').href='mailto:'+data.mail+'?subject='+encodeURIComponent('Veehoster enquiry · '+subject(source))+'&body='+encodeURIComponent(reviewedMessage())
 $('#chat').href='https://wa.me/'+data.wa+'?text='+encodeURIComponent(reviewedMessage())
 $('#copied').textContent=''
}
draft.oninput=()=>{updateLinks();resetPermission()}
on('.enquiry','input',(f,ev)=>{const el=ev.target;if(el.hasAttribute('aria-invalid')){el.removeAttribute('aria-invalid');el.nextElementSibling.textContent=''}})
on('.enquiry','submit',(f,ev)=>{
 ev.preventDefault()
 const {person,reply,organisation,details,service}=f.elements
 let first
 function check(el,ok,msg){
  el.nextElementSibling.textContent=ok?'':msg;el.setAttribute('aria-invalid',!ok)
  if(!ok)first??=el
 }
 check(person,person.value.trim().length>0,'Enter your name.')
 const r=reply.value.trim()
 check(reply,/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r)||/^\+?\d{7,15}$/.test(r.replace(/[- ()]/g,'')),'Enter an email address or a phone number with 7 to 15 digits.')
 let domainNote=''
 if(f===form&&!$('#planDomain').hidden){
   const choice=$('#planDomain select')
   const entry=f.elements.requestedDomain
   domainNote='Domain · '+choice.value
   if(choice.selectedIndex){
     const result=parseDomain(entry.value,choice.selectedIndex===2?'.com':'')
     check(entry,result.valid,'Enter a domain with its extension, without an email address or path.')
     if(result.valid)domainNote+=' · '+result.name
   }
 }
 if(first){first.focus();return}
 if(f!==form)activeCart=null
 source=f
 const role=f.querySelector('[name="Partnership type"]')?.value
 const kind=f===form && activeCart?'Please review the services in my cart.':partnerLabel(f)?'I’d like to discuss '+(role?'the '+role.toLowerCase()+' role':'a partnership')+'.':'I’m getting in touch about '+subject(f)+'.'
 draft.value=['Hello Veehoster,',kind,details.value.trim(),domainNote,person.value.trim(),organisation.value.trim(),r].filter(Boolean).join('\n')
 $('#statusNote').textContent=partnerLabel(f)?'Your introduction is ready. Send it by email or WhatsApp to start the conversation.':'Your enquiry is ready. Check your message, then choose an app to send it.'
 $('#finish').hidden=true
 updateLinks()
 reviewDirect()
 view(summary,partnerLabel(f)?'Your introduction':'Review your enquiry')
})
$('#edit').onclick=()=>{if(source===form)view($('#compose'),'Edit your enquiry');else{origin=source.elements.details;panel.close();origin.focus()}}
async function copy(text,out){
 try{await navigator.clipboard.writeText(text);out.textContent='Copied to clipboard.'}
 catch{out.textContent='Select and copy the text below.';const box=document.createElement('textarea');box.readOnly=true;box.className='draft';box.value=text;out.append(box);box.select()}
}
$('#copy').onclick=async e=>{
 const b=e.currentTarget
 b.disabled=true;b.setAttribute('aria-busy','true')
 await copy(reviewedMessage(),$('#copied'))
 b.disabled=!draft.value.trim();b.removeAttribute('aria-busy')
 if(draft.value.trim()&&partnerLabel(source))$('#finish').hidden=false
}
$('#save').onclick=()=>{
 downloadLocal(reviewedMessage(),'Veehoster-enquiry.txt','text/plain')
 $('#copied').textContent='Draft prepared for download.'
}
let slide=0
function showImage(index){
 const slides=all('.preview').filter(s=>!s.hidden)
 slide=(index+slides.length)%slides.length
 const b=slides[slide],el=b.querySelector('img,svg').cloneNode(true)
 if(el.matches('svg')){el.classList.remove('offstage');el.querySelectorAll('[id]').forEach(n=>{const key=n.id;n.id='zoom-'+key;el.querySelectorAll('[fill],[filter],[stroke],[clip-path],[mask],[href]').forEach(v=>{for(const a of [...v.attributes])if(a.value.includes('#'+key))v.setAttribute(a.name,a.value.replace('#'+key,'#zoom-'+key))})})}
 zoom.firstElementChild.replaceChildren(el)
 if(b.dataset.review){
 const note=document.createElement('p');note.textContent=b.dataset.review
 zoom.firstElementChild.append(note)
 }
 view(zoom,b.dataset.title)
}
click('.preview',b=>showImage(all('.preview').filter(s=>!s.hidden).indexOf(b)))
$('#prev').onclick=()=>showImage(slide-1)
$('#next').onclick=()=>showImage(slide+1)
panel.addEventListener('keydown',e=>{if(!zoom.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showImage(slide+(e.key==='ArrowRight'?1:-1))}})
// Local suggestions, never availability claims
/*DOMAIN_NAME*/
on('#planDomain select','change',el=>{
  $('#planDomainLabel').hidden=!el.selectedIndex
  $('#planDomainLabel span').textContent=el.selectedIndex===1?'Existing domain':'Preferred name'
  form.elements.requestedDomain.required=!!el.selectedIndex
  form.elements.requestedDomain.removeAttribute('aria-invalid')
  $('#planDomainError').textContent=''
})
on('#compose select[name=service]','change',el=>{
  if(!planContext)return
  const {key,planTitle,note}=planContext
  const match=el.value===key
  const details=form.elements.details
  // Never clear text that the visitor has edited.
  if(!match&&details.value===note)details.value=''
  if(match&&!details.value)details.value=note
  title.textContent=match?planTitle:'Discuss your project'
  $('#planDomain').hidden=!match||key!=='host'
})
/*DISCOVER*/
click('[data-filter]',b=>{
 press(b)
 const i=+b.dataset.filter
 $('.catalog').className='catalog changing'+(i?' selection'+i:'')
 all('.service').forEach((s,j)=>reveal(s,i?s.dataset.group===b.textContent:j<6))
})
/*JOURNEYS*/
/*ADVISOR*/
/*WEBSITE_PLANNER*/
/*INDUSTRY_SITES*/
/*HUB*/
/*PRICING*/
/*EXPERIENCES*/
on('.guide select','change',s=>{
 circle(all('.choice article',s.closest('.guide')),s.selectedIndex)
 const paired=$('.builder select');if(paired&&paired.options[s.selectedIndex]?.text===s.value){paired.selectedIndex=s.selectedIndex;selects.get(paired)?.()}
})
/*TOOLS*/
on('#care input','change',()=>{
 const left=all('#care input:not(:checked)').map(b=>b.parentElement.textContent.trim())
 $('#care progress').value=5-left.length
 $('#care output').textContent=(5-left.length)+' of 5 complete'
 $('.health [data-ask]').dataset.note='Website care · '+(left.length?'Please review '+left.join(', '):'Review my completed checklist.')
})
click('[data-workflow]',b=>{press(b);circle(all('.pipeline'),+b.dataset.workflow)})
function estimate(){
 const f=$('#estimate'),{fee,rate,count}=f.elements,out=$('output',f)
 const number=count.valueAsNumber
 const format=value=>value.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
 all('[data-amount]',f).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.amount)===fee.valueAsNumber))
 all('[data-adjust]',f).forEach(b=>b.disabled=Number(b.dataset.adjust)<0?number<=1:number>=10000)
 attached.disabled=!f.checkValidity()
 out.classList.toggle('calcError',attached.disabled)
 fee.setAttribute('aria-invalid',String(!fee.validity.valid))
 count.setAttribute('aria-invalid',String(!count.validity.valid))
 if(attached.disabled){
   out.textContent=!fee.validity.valid?'Enter a quotation from ₹1 to ₹10,00,00,000 with up to two decimal places.':'Enter a whole number from 1 to 10,000 for projects.'
   return
 }
 // Match the dashboard by rounding each individual quotation to the nearest paisa.
 const perProject=Math.round(fee.valueAsNumber*Number(rate.value)+1e-7)/100
 const breakdown=number===1?'30% of '+format(fee.valueAsNumber):format(perProject)+' × '+number.toLocaleString('en-IN')+' projects'
 out.innerHTML=`<span>Estimated commission</span><strong>${format(perProject*number)}</strong><small>${breakdown}</small>`
}
click('[data-adjust]',b=>{
 const count=$('#projectCount')
 count.value=Math.max(1,Math.min(10000,(Math.trunc(count.valueAsNumber)||0)+Number(b.dataset.adjust)))
 estimate()
})
on('#estimate','submit',(f,e)=>{e.preventDefault();estimate()})
on('#estimate','input',estimate)
click('[data-amount]',b=>{ $('#estimate').elements.fee.value=b.dataset.amount;estimate() })
on('#estimate','reset',()=>requestAnimationFrame(estimate))
on('.filters select','change',s=>{
 let [a,b]=all('.filters select').map(t=>t.selectedIndex)
 all('#directory .project').forEach(el=>reveal(el,(!a||el.dataset.sector===$('.filters select').value)&&b<2))
 reveal($('#workNone'),!$('#directory .project:not([hidden])'))
 all('.gallery button').forEach((el,i)=>reveal(el,!a&&(!b||[2,3,3,4][i]===b)))
 reveal($('#gallery'),!!$('.gallery button:not([hidden])'))
 $('#workNone').textContent='No matching walkthroughs. Try another service or industry.'
})
const lib=$('.library')
if(lib){
 const search=$('#search'),cat=$('select',lib),entries=all('[data-cat]'),expand=$('#expand')
 function update(){
  const term=search.value.trim().toLowerCase()
  entries.forEach(t=>reveal(t,(!cat.selectedIndex||t.dataset.cat===cat.value)&&t.textContent.toLowerCase().includes(term)))
  const count=entries.filter(t=>!t.hidden).length
  $('#count').textContent=count+' '+(count===1?'result':'results')
  $('.empty').hidden=!!count
  if(expand){expand.disabled=!count;expand.textContent=count&&entries.every(t=>t.hidden||t.open)?'Collapse all':'Expand all'}
 }
 function clear(){cat.selectedIndex=0;selects.get(cat)?.();search.value='';update()}
 search.oninput=cat.onchange=update
 $('#clear').onclick=()=>{clear();search.focus()}
 entries.forEach(t=>t.ontoggle=update)
 let feedbackTimer
 click('[data-copy]',async el=>{
   const out=$('#shareStatus')
   clearTimeout(feedbackTimer)
   await copy(location.href.split('#')[0]+'#'+el.dataset.copy,out)
   if(!out.querySelector('textarea'))feedbackTimer=setTimeout(()=>out.replaceChildren(),3000)
 })
 function deepLink(){
  const target=entries.find(t=>'#'+t.id===location.hash)
  if(target){clear();target.open=true;$('summary',target).focus({preventScroll:true});target.scrollIntoView()}
 }
 window.addEventListener('hashchange',deepLink)
 update();deepLink()
}
})()
