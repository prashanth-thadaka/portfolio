// Use the same checkout panel and native buttons as the existing catalogue.
$('#cartBilling').insertAdjacentHTML('afterend',`<div id="termYears" hidden><small>Hosting term · prepaid, then renewed annually</small>
  <div class="picks" role="group" aria-label="Hosting years">${[1,2,3].map(n=>`<button type="button" data-prepaid="${n}">${n} year${n>1?'s':''}</button>`).join('')}</div></div>`)
click('[data-prepaid]',b=>{
  cart.prepaid=Number(b.dataset.prepaid)
  saveCart()
  renderCart()
})
if(data.cart.promotion&&!$('#cartPromo'))$('#cartBill').insertAdjacentHTML('beforebegin',
  '<details id="cartPromo"><summary>Promotion code</summary><div class="fields"><label>Code<input id="promoInput" maxlength="20"></label><button class="link" id="applyPromo" type="button">Apply code</button></div><p role="alert" id="promoError"></p></details>')
if(!data.cart.examplePricing&&$('.startingNote span')){
  $('.startingNote span').textContent='Web design and hosting use annual pricing. Confirm other service estimates before ordering.'
  for(const [type,sku] of [['web','design'],['host','shared']]){
    const plan=data.cart.plans[sku],prices=plan.annual.filter((n,i)=>!plan.disabled?.[i])
    const price=$('.service-'+type+' .startingPrice strong')
    if(price){
      price.textContent=prices.length?cartINR(Math.min(...prices)/12):'Unavailable'
      price.nextElementSibling.hidden=!prices.length
    }
  }
}
const resource=$('#foot-faq')
if(resource){
  const root=resource.querySelector('a[href*="client-dashboard"]')?.getAttribute('href')?.split('client-dashboard')[0]??'/'
  for(const [path,title] of [['help','Help centre'],['status','Service status'],['why-veehoster','Before you order']]){
    const a=document.createElement('a')
    a.href=root+path+'/'+(location.protocol==='file:'?'index.html':'')
    a.textContent=title
    resource.append(a)
  }
}
const referralSlot='vee.partner.link'
function readCampaign(){try{return sessionStorage.getItem(referralSlot+'.campaign')||''}catch{return ''}}
function readReferral(){
  try{return sessionStorage.getItem(referralSlot)||''}catch{return ''}
}
const refCode=new URLSearchParams(location.search).get('ref')
if(/^VH-[0-9A-F]{12}$/.test(refCode||'')&&!readReferral()){
  try{
    sessionStorage.setItem(referralSlot,refCode)
    const campaign=new URLSearchParams(location.search).get('campaign')||''
    sessionStorage.setItem(referralSlot+'.campaign',/^[a-z0-9][a-z0-9_-]{0,29}$/.test(campaign)?campaign:'direct')
    requestAPI('partner-click',{partner:refCode,campaign:readCampaign()}).catch(()=>{})
  }catch{}
}
if(readReferral()){
  const message=document.createElement('p')
  message.className='note'
  message.textContent='Referred by '+readReferral()+' · Eligible purchases may earn a partner commission. '
  const remove=document.createElement('button')
  remove.className='link'
  remove.textContent='Remove attribution'
  remove.onclick=()=>{
    sessionStorage.removeItem(referralSlot)
    sessionStorage.removeItem(referralSlot+'.campaign')
    if(data.cart.promotion?.referrals&&cart.code===data.cart.promotion.code){cart.code='';saveCart();renderCart()}
    const url=new URL(location.href)
    url.searchParams.delete('ref')
    url.searchParams.delete('campaign')
    history.replaceState(null,'',url)
    message.remove()
  }
  message.append(remove)
  $('#cartNext').before(message)
}
if(data.cart.mode==='Maintenance'||data.cart.mode==='Staging'){
  const info=document.createElement('p')
  info.className='wrap note'
  info.textContent='Checkout is paused. Existing services, support and order status remain available.'
  $('main')?.prepend(info)
}
const helpQuery=$('#helpQuery')
if(helpQuery){
  const guides=all('[data-guide]')
  helpQuery.oninput=()=>{
    for(const el of guides)el.hidden=!el.textContent.toLowerCase().includes(helpQuery.value.trim().toLowerCase())
    const count=guides.filter(el=>!el.hidden).length
    $('#helpCount').textContent=count?count+' matching articles':'No matches. Try a shorter search or open a support ticket.'
  }
  const openGuide=()=>{
    const guide=guides.find(e=>'#'+e.id===location.hash)
    if(guide){helpQuery.value='';helpQuery.oninput();guide.open=true;guide.scrollIntoView();$('summary',guide).focus({preventScroll:true})}
  }
  helpQuery.oninput()
  openGuide()
  window.addEventListener('hashchange',openGuide)
  click('[data-vote]',async b=>{
    const area=b.parentElement,out=$('[role=status]',area)
    for(const v of all('button',area))v.disabled=true
    try{await requestAPI('help-vote',{article:b.closest('details').dataset.guide,helpful:b.dataset.vote==='yes'});out.textContent='Thanks for your feedback.'}
    catch{out.textContent='Feedback unavailable.';for(const v of all('button',area))v.disabled=false}
  })
}
const statusList=$('#serviceStatus'),proofList=$('#verifiedStories')
if(statusList||proofList){
  const add=(target,title,text)=>{
    const row=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p')
    h.textContent=title;p.textContent=text;row.append(h,p);target.append(row);return row
  }
  if(proofList){
    const target=$('#publishedOffers')
    for(const x of data.cart.offers||[]){
      const title=x.group+' · '+x.name
      const price=(x.monthly?cartINR(x.monthly)+' / month · ':'')+cartINR(x.annual)+' / year'+(x.renewal?' · Renewal '+cartINR(x.renewal)+' / year':'')
      const row=add(target,title,price+' · Confirm availability before ordering.')
      const ask=document.createElement('button')
      ask.className='link'
      ask.type='button'
      ask.textContent='Check availability'
      ask.setAttribute('aria-label','Check availability for '+title)
      ask.onclick=()=>prepare(({'Website maintenance':'web','SEO':'growth','Business email':'email','SSL':'email','Google Workspace':'email','Reseller hosting':'host'})[x.group]||'vps',
        title+' · '+price+'\nPlease confirm availability, service limits, setup and renewal charges.')
      row.append(ask)
    }
    for(const [key,d] of Object.entries(data.cart.domains||{}))add(target,'.'+key,'Register '+cartINR(d.first)+' · Renew '+cartINR(d.renewal)+' · Transfer '+cartINR(d.transfer)+' subject to eligibility')
    if(!target.children.length)target.textContent='Contact us to confirm product availability and current domain rates.'
  }
  requestAPI('public-service',{}).then(({services,events,stories})=>{
    if(statusList){
      statusList.replaceChildren()
      for(const name of services){
        const r=events.find(e=>e.service===name)
        add(statusList,name+' · '+(r?.state||'Unconfirmed'),r?r.message+' · '+new Date(r.recorded).toLocaleString('en-IN'):'No operator update has been published.')
      }
      for(const r of events)add($('#serviceHistory'),r.service+' · '+r.state,new Date(r.recorded).toLocaleString('en-IN')+' · '+r.message)
      if(!events.length)$('#serviceHistory').textContent='No reports have been published.'
    }else{
      proofList.replaceChildren()
      if(data.cart.support)add(proofList,'Support availability',data.cart.support)
      if(data.cart.activation)add(proofList,'Activation timing',data.cart.activation)
      for(const s of stories)add(proofList,s.kind+' · '+s.title,s.body)
      if(!proofList.children.length)proofList.textContent='Ask support to confirm current service hours, infrastructure and activation timing before placing an order.'
    }
  }).catch(()=>{(proofList||statusList).textContent='Updates are unavailable. Contact support for confirmation.'})
}

// Remember only a public route key. Never restore arbitrary URLs or form contents.
if($('#recentGoal'))try{
  const prior=sessionStorage.getItem('vee.service.goal'),out=$('#recentGoal')
  const match=all('[data-goal]').find(link=>link.dataset.goal===prior)
  if(match&&(match.pathname!==location.pathname||match.hash)){
    const resume=document.createElement('a')
    resume.className='link'
    resume.href=match.href
    if(match.hasAttribute('data-show-hosting'))resume.onclick=event=>{event.preventDefault();match.click()}
    resume.textContent='Continue · '+match.textContent.trim()
    out.append(resume)
    out.hidden=false
  }
  click('[data-goal]',link=>{try{sessionStorage.setItem('vee.service.goal',link.dataset.goal)}catch{}})
}catch{}
