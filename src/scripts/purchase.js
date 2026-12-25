// No visitor identifiers. One event per stage per tab and only after an explicit choice.
const metricsChoice='vh.metrics.choice'
const metricPreference=document.createElement('label')
metricPreference.className='requestPermission'
metricPreference.innerHTML='<input type="checkbox"> Share anonymous checkout and performance counts to help improve this site. No names or domains.'
$('#basketInfo').after(metricPreference)
const consentBox=metricPreference.firstChild
const allowMetrics=!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&location.protocol==='https:'&&!data.preview
metricPreference.hidden=!allowMetrics
try{consentBox.checked=allowMetrics&&localStorage.getItem(metricsChoice)==='yes'}catch{}
function journey(event){
  if(!allowMetrics||!consentBox.checked)return
  try{
    const key='vh.count.'+event
    const required={Checkout:'Cart',Payment:'Checkout',Paid:'Payment'}[event]
    if(required&&!sessionStorage.getItem('vh.count.'+required))return
    if(localStorage.getItem(metricsChoice)!=='yes'||sessionStorage.getItem(key))return
    sessionStorage.setItem(key,'1')
    fetch('/api/partner/journey',{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify({event,consent:true})}).catch(()=>{})
  }catch{}
}
let vitalsStarted=false,seenPlans=false
function watchPerformance(){
  if(vitalsStarted||!consentBox.checked||!window.PerformanceObserver)return
  vitalsStarted=true
  let largest=0,shift=0,peak=0,previous=-Infinity,start=0,interaction=0
  for(const type of ['largest-contentful-paint','layout-shift','event']){
    if(!PerformanceObserver.supportedEntryTypes?.includes(type))continue
    const observer=new PerformanceObserver(list=>{
      for(const e of list.getEntries()){
        if(type==='largest-contentful-paint')largest=e.startTime
        if(type==='event'&&e.interactionId)interaction=Math.max(interaction,e.duration)
        if(type==='layout-shift'&&!e.hadRecentInput){
          if(e.startTime-previous>1000||e.startTime-start>5000){start=e.startTime;shift=0}
          previous=e.startTime
          shift+=e.value
          peak=Math.max(peak,shift)
        }
      }
    })
    observer.observe({type,buffered:true,...type==='event'?{durationThreshold:16}:{}})
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return
    if(largest)journey(largest<=2500?'LCP good':'LCP slow')
    if(PerformanceObserver.supportedEntryTypes?.includes('layout-shift'))journey(peak<=0.1?'CLS good':'CLS poor')
    if(interaction)journey(interaction<=200?'Interaction good':'Interaction slow')
  })
}
if(allowMetrics&&$('.pricing')&&window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){seenPlans=true;journey('Plans');observer.disconnect()}
  })
  observer.observe($('.pricing'))
}
consentBox.onchange=()=>{
  try{localStorage.setItem(metricsChoice,consentBox.checked?'yes':'no')}catch{consentBox.checked=false}
  if(seenPlans)journey('Plans')
  if(cart.items.length)journey('Cart')
  watchPerformance()
}
watchPerformance()

function checkoutProgress(node,stage){
  let track=$('.vhTrack',node)
  if(!track){
    track=document.createElement('div')
    track.className='vhTrack'
    track.setAttribute('role','list')
    track.setAttribute('aria-label','Purchase progress')
    node.prepend(track)
  }
  track.innerHTML=['Configuration','Account','Billing','Payment'].map((name,i)=>
    `<span role="listitem" ${Math.min(3,stage)===i?'aria-current="step"':''}>${i+1} · ${name}</span>`).join('')
}
const compare=document.createElement('details')
compare.className='vhCompare'
compare.innerHTML=`<summary>Compare hosting and find a plan</summary>
  <div class="actions">${[['shared','Personal'],['wordpress','WordPress'],['business','Business'],['reseller','Agency']].map(([key,name])=>
    `<button class="link" type="button" data-fit="${key}">${name}</button>`).join('')}</div>
  <label>How many sites or client accounts?<input type="number" min="1" max="1000" value="1"></label>
  <label>Workload<select id="trafficFit"><option>Typical website</option><option>Growing traffic</option><option>Busy store or peak traffic</option></select></label>
  <label>Annual budget in INR (optional)<input id="fitBudget" type="number" min="0"></label>
  <label>Storage needed in GB<input id="fitSpace" type="number" min="0" value="0"></label>
  <label>Mailboxes needed<input id="fitMail" type="number" min="0" value="0"></label>
  <div role="status"></div>`
$('#cartAdd').before(compare)
const fitCount=$('input',compare)
let fitKey=''
function compareHosting(){
  const host=cart.items.find(i=>itemService(i)==='host')
  const key=fitKey||(host?.tier!==undefined?host.key:'shared'),plan=data.cart.plans[key]
  const target=$('[role=status]',compare)
  for(const button of all('[data-fit]',compare))button.setAttribute('aria-pressed',button.dataset.fit===key)
  fitCount.parentElement.firstChild.textContent=key==='reseller'?'Separate client accounts':'Number of websites'
  const n=Number(fitCount.value)
  if(!Number.isInteger(n)||n<1||n>1000){target.textContent='Enter a whole number between 1 and 1,000.';return}
  const load=$('#trafficFit').selectedIndex
  const [budget,space,mail]=['fitBudget','fitSpace','fitMail'].map(k=>Number($('#'+k).value))
  if([budget,space,mail].some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(mail)){target.textContent='Check your budget and resource requirements.';return}
  const meets=f=>parseInt(f[0],10)>=n&&(!space||parseFloat(f[1])>=space)&&(!mail||parseInt(f[2],10)>=mail)
  const viable=plan.features.map((_,i)=>i).filter(i=>i>=load&&!plan.disabled?.[i]&&meets(plan.features[i]))
  const index=viable.filter(i=>!budget||plan.annual[i]<=budget).sort((a,b)=>plan.annual[a]-plan.annual[b])[0]??-1
  target.replaceChildren()
  if(index<0&&viable.length)target.textContent='No matching package fits this budget. Review your requirements before ordering.'
  else if(index<0)target.textContent='Ask us to size a custom package for this workload.'
  else if(load)target.textContent='Use this as a starting point. Verify CPU, memory and peak traffic with support before ordering.'
  if(index>=0)target.append(' Best annual fit for '+n+' '+(key==='reseller'?'accounts':'sites')+', '+$('#trafficFit').selectedOptions[0].textContent.toLowerCase()+
    (space?', at least '+space+' GB':'')+(mail?', '+mail+' mailboxes':'')+(budget?' within '+formatINR(budget):'')+'.')
  for(const [tier,name] of plan.names.entries()){
    if(plan.disabled?.[tier])continue
    const item=document.createElement('div'),b=document.createElement('button')
    item.className='vhChoice'
    const details=plan.features[tier]
    item.textContent=(tier===index?'Recommended for this capacity · ':'')+name+' · '+details.join(' · ')+
      ' · '+formatINR(plan.monthly[tier])+'/month or '+formatINR(plan.annual[tier])+'/year · Annual saving '+formatINR(plan.monthly[tier]*12-plan.annual[tier])+
      ' · Renewal '+formatINR(plan.renewal?.[tier]??plan.annual[tier])+'/year'
    b.className='link'
    b.type='button'
    b.disabled=!meets(details)||tier<load||host?.key===key&&host.tier===tier
    b.textContent=!meets(details)||tier<load?'Below required capacity':b.disabled?'Selected':
      (host?'Switch to ':'Choose ')+name+' · '+formatINR(plan[cart.term][tier])+' '+cart.term
    b.onclick=()=>{
      cart.planner=''
      addProject([{key,tier}])
      compare.open=false
      compare.querySelector('summary').focus()
    }
    item.append(b)
    target.append(item)
  }
}
compare.ontoggle=()=>{if(compare.open){journey('Plans');compareHosting()}}
for(const i of all('input',compare))i.oninput=compareHosting
$('#trafficFit').onchange=compareHosting
click('[data-fit]',b=>{fitKey=b.dataset.fit;compareHosting()})
const extras=document.createElement('details')
extras.className='vhCompare'
$('#basketDomain').after(extras)
function suggestExtras(){
  const have=cart.items.map(itemService)
  const choices=have.includes('host')?['email','growth']:have.includes('web')?['host','branding']:have.includes('domains')?['host','email']:[]
  const useful=choices.filter(k=>!have.includes(k))
  extras.hidden=!useful.length&&!have.includes('host')
  extras.innerHTML='<summary>Optional services for this project</summary><p>Unpriced services require an enquiry. Remove them to continue to payment.</p>'
  for(const key of useful){
    const b=document.createElement('button')
    b.className='link'
    b.textContent=key==='host'?'Compare hosting plans':'Discuss '+data.cart.extras[key]
    b.onclick=()=>{
      if(key==='host'){compare.open=true;compare.querySelector('summary').focus()}
      else addProject([{key}])
    }
    const p=document.createElement('p')
    p.append(b)
    extras.append(p)
  }
  if(have.includes('host')){
    const options=document.createElement('button')
    options.className='link'
    options.textContent='Ask about backups, SSL or maintenance'
    options.onclick=()=>{
      const hosting=costOf(cart)?.lines.find(l=>l.service==='host')
      prepare('host','Please confirm backup frequency, SSL coverage and optional maintenance costs for '+(hosting?.label||'my hosting plan')+'.')
    }
    extras.append(options)
  }
}
const paymentTitle=document.title
function paymentResult(info){
  const headings={Pending:'Payment pending',Paid:'Payment successful',Failed:'Payment failed',Review:'Payment under review'}
  const caption=headings[info.payment]||'Check your order'
  view($('#paymentView'),caption)
  checkoutProgress($('#paymentView'),info.payment==='Paid'?4:3)
  $('#paymentView').classList.add('vhStatus')
  $('#paymentView').dataset.result=info.payment
  document.title=caption+' | Veehoster'
  if(sessionOrder().id===info.id)history.replaceState(null,'','#payment/'+info.payment.toLowerCase())
  if(info.payment==='Paid')journey('Paid')
}
function leavePayment(){
  if(/^#payment\/(paid|failed|pending|review)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)
  document.title=paymentTitle
}
panel.addEventListener('close',leavePayment)
