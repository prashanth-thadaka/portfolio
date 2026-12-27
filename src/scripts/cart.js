// The active tab holds the project. An explicit seven-day save keeps catalogue IDs only.
const basket=$('#basketView'), domainField=$('#shortlistName'), domainChoice=$('#basketDomain select')
const cartKey='vee.cart.v31', resumeKey='vee.saved.v31', legacyKey='veehoster.shortlist.v1'
const labelFor=key=>data.services[key] || key
const formatINR=cartINR
const emptyCart=()=>({items:[],term:'annual',code:'',domain:'',choice:2,planner:'',toolkit:'',guide:''})
const itemService=item=>data.cart.plans[item.key]?.service || item.key
const costOf=order=>cartEstimate(data.cart,order,data.preview)
const hasHosting=()=>cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined)
const extraSites=()=>hasHosting()?(cart.additional||'').toLowerCase().split(/[,\s]+/).filter(Boolean):[]
const cartSelection=()=>({...extraSites().length?{sites:extraSites()}:{},...cart.choice===4&&hasHosting()?{migrate:true}:{}, ...cart.prepaid>1?{prepaid:cart.prepaid}:{},items:cart.items,term:cart.term,code:cart.code,...(cart.registration?{registration:{...cart.registration}}:{})})
let cart=emptyCart(), activeCart=null, memoryOnly=false, hasBackup=false, resumed=false
const getCart=()=>cart
function readCart(){
  try {
    const session=JSON.parse(sessionStorage.getItem(cartKey)||'null')
    const backup=JSON.parse(localStorage.getItem(resumeKey)||'null')
    hasBackup=!!(backup && backup.until>Date.now() && costOf(backup))
    if(backup&&!hasBackup)localStorage.removeItem(resumeKey)
    const old=JSON.parse(sessionStorage.getItem(legacyKey)||'[]')
    const ids=Array.isArray(old)?[...new Set(old.filter(k=>typeof k==='string'&&Object.hasOwn(data.services,k)))]:[]
    const value=session || (ids.length ? {...emptyCart(),items:ids.map(key=>({key}))} : hasBackup ? backup : null)
    if(!value)return
    if(!costOf(value)){
      if(!costOf({...value,code:''}))return
      value.code=''
    }
    cart=emptyCart()
    cart.items=value.items.map(({key,tier})=>tier===undefined?{key}:{key,tier})
    cart.term=value.term
    cart.prepaid=value.prepaid||1
    resumed=value===backup
    if(!resumed){
      cart.plannerHost=value.plannerHost===true
      cart.code=value.code
      if(value.registration && value.registration.domain===value.domain && value.choice===1)
        cart.registration=value.registration
      if([0,1,2,3,4].includes(value.choice))cart.choice=value.choice
      for(const field of ['additional','industry','domain','planner','toolkit','guide','guideService','toolkitService']){
        if(typeof value[field]==='string')cart[field]=value[field].slice(0,900)
      }
    }
    if(ids.length || resumed)saveCart()
  }catch{memoryOnly=true}
}
function saveCart(){
  if(!hasHosting()){cart.additional='';if(cart.choice===4)cart.choice=2}
  if(cart.term!=='annual'||!cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined))cart.prepaid=1
  if(cart.choice!==1 || cart.registration?.domain!==cart.domain || !cart.items.some(i=>i.key==='domains'))
    delete cart.registration
  try{
    if(cart.items.length)sessionStorage.setItem(cartKey,JSON.stringify(cart))
    else sessionStorage.removeItem(cartKey)
    sessionStorage.removeItem(legacyKey)
  }catch{memoryOnly=true}
  syncCart()
}
function syncCart(){
  const badge=$('.basket span')
  if(!badge)return
  badge.hidden=!cart.items.length
  badge.textContent=cart.items.length
  badge.parentElement.setAttribute('aria-label','Open cart, '+cart.items.length+' selected')
  all('[data-add]').forEach(b=>{
    const has=cart.items.some(item=>itemService(item)===b.dataset.add)
    b.classList.toggle('saved',has)
    $('span',b).textContent=has?'View in cart':'Add to cart'
  })
}
function putItem(item){
  const service=itemService(item)
  if(item.tier!==undefined)rememberPackage(item.key,item.tier)
  const index=cart.items.findIndex(i=>itemService(i)===service)
  if(service==='host'){cart.plannerHost=false;if(item.tier===undefined)cart.prepaid=1}
  if(cart.guideService===service){cart.guide='';cart.guideService=''}
  if(index<0)cart.items.push(item)
  else cart.items[index]=item
  if(!costOf(cart))cart.code=''
  return index>=0
}
function addProject(items,term,project={}){
  if(items.some(i=>data.cart.plans[i.key]?.disabled?.[i.tier])){toast('This package is unavailable. Choose another plan.');return}
  const changed=cart.items.length && term && cart.term!==term
  let replaced=false
  for(const item of items)if(putItem(item))replaced=true
  cart.term=term||cart.term
  Object.assign(cart,project)
  resumed=false
  saveCart()
  journey('Cart')
  showList()
  $('#basketInfo').textContent=(replaced?'Updated your selection. ':'Added to your cart. ')+(changed?'All packages now use '+term+' billing.':'')
}
function resetProject(){
  cart=emptyCart()
  resumed=false
  saveCart()
  forgetBackup()
}
function forgetBackup(){
  try{localStorage.removeItem(resumeKey);hasBackup=false}catch{memoryOnly=true}
  $('#cartForget').hidden=!hasBackup
}
function row(label,price){
  const line=document.createElement('div')
  const amount=document.createElement('strong')
  amount.textContent=price
  line.append(label,amount)
  return line
}
function renderCart(){
  if(cart.code&&!costOf(cart)){cart.code='';saveCart()}
  const estimate=costOf(cart)
  const filled=!!estimate, priced=!!estimate?.subtotal
  $('#cartIntro').hidden=filled
  $('#cartIntro').textContent=filled?'':'Your cart is empty. Choose a plan to get started.'
  $('#cartBilling').hidden=!priced
  $('#termYears').hidden=cart.term!=='annual'||!cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined)
  all('[data-prepaid]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.prepaid)===(cart.prepaid||1)))
  all('[data-cycle]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cycle===cart.term))
  const list=$('#basketItems')
  list.hidden=!filled
  list.replaceChildren()
  for(const [index,line] of (estimate?.lines||[]).entries()){
    const li=document.createElement('li'), remove=document.createElement('button')
    remove.className='danger'
    remove.setAttribute('aria-label','Remove '+line.label)
    remove.append($('#removeIcon').content.cloneNode(true))
    remove.onclick=()=>{
      cart.items.splice(index,1)
      if(line.service==='domains')delete cart.registration
      if(line.service==='web'){cart.planner='';cart.plannerHost=false}
      if(line.service===cart.toolkitService)cart.toolkit=''
      if(line.service===cart.guideService)cart.guide=''
      if(!cart.items.some(i=>['web','host','domains'].includes(itemService(i)))){cart.domain='';cart.choice=2}
      if(!costOf(cart))cart.code=''
      if(!cart.items.length)resetProject()
      else saveCart()
      renderCart()
      $('#basketInfo').textContent=line.label+' removed.'
      ;(all('button',list)[index]||$('summary',$('#cartTools'))).focus()
    }
    li.append(row(line.label,line.price===null?'Confirm price':formatINR(line.price)),remove)
    const plan=data.cart.plans[cart.items[index].key], next=cart.items[index].tier+1
    if(plan&&next>1){
      const lower=document.createElement('button')
      lower.className='link'
      const tier=plan.names.map((_,n)=>n).filter(n=>n<next-1&&!plan.disabled?.[n]).pop()
      if(tier!==undefined){
        lower.type='button'
        lower.textContent='Switch to '+plan.names[tier]+' · '+formatINR(plan[cart.term][tier]*(line.service==='host'?cart.prepaid||1:1))
        lower.onclick=()=>{cart.items[index].tier=tier;cart.planner='';cart.plannerHost=false;saveCart();renderCart()}
        li.firstElementChild.append(lower)
      }
    }
    if(plan&&plan.names[next]&&!plan.disabled?.[next]){
      const upgrade=document.createElement('button')
      upgrade.className='link'
      upgrade.type='button'
      upgrade.textContent='Upgrade to '+plan.names[next]+' · '+formatINR(plan[cart.term][next]*(line.service==='host'?cart.prepaid||1:1))
      upgrade.onclick=()=>{
        cart.items[index].tier=next
        if(['host','web'].includes(line.service)){cart.planner='';cart.plannerHost=false}
        saveCart()
        renderCart()
        $('#basketInfo').textContent='Updated to '+plan.names[next]+'. Review your new total.'
      }
      li.firstElementChild.append(upgrade)
    }
    list.append(li)
  }
  const domain=cart.items.some(i=>['web','host','domains'].includes(itemService(i)))
  $('#basketDomain').hidden=!domain
  domainChoice.selectedIndex=cart.choice
  selects.get(domainChoice)?.()
  domainField.value=cart.domain
  reflectDomain()
  $('#cartKeep').textContent=hasBackup?'Update saved cart':'Save for 7 days'
  const notes=[cart.planner,cart.guide,cart.toolkit].filter(Boolean).join('\n')
  $('#cartContext').hidden=!notes
  $('#cartContext p').textContent=notes
  const bill=$('#cartBill')
  bill.hidden=!priced && !cart.registration
  bill.replaceChildren()
  if(cart.registration)bill.append(row('Registration · '+cart.registration.years+' yr',formatINR(estimate.domainTotal)))
  if(priced){
    bill.append(row('Package subtotal',formatINR(estimate.subtotal)))
    if(estimate.discount)bill.append(row('First invoice discount','−'+formatINR(estimate.discount)))
    bill.append(row((cart.prepaid>1?'Due today · '+cart.prepaid+' years hosting':'First '+(cart.term==='monthly'?'month':'year'))+(data.cart.examplePricing?' · Example':''),formatINR(estimate.first)))
    if(cart.term==='monthly')bill.append(row('Estimated first year',formatINR(estimate.year)))
    if(estimate.saving)bill.append(row('Annual saving vs monthly',formatINR(estimate.saving)))
    bill.append(row((cart.registration?'Next package ':'Next ')+(cart.term==='monthly'?'month':'year')+' at current rates',formatINR(estimate.recurring)))
  }
  if($('#cartPromo')){
    $('#cartPromo').hidden=!priced
    $('#promoInput').value=cart.code
    $('#promoError').textContent=''
    $('#applyPromo').textContent=cart.code?'Remove code':'Apply code'
  }
  configureSites()
  checkoutProgress(basket,0)
  if(compare.open)compareHosting()
  suggestExtras()
  const setupAllowed=setupSelectionAllowed(data.cart,cartSelection())
  const payable=setupAllowed&&!['Staging','Maintenance'].includes(data.cart.mode)&&filled && cart.choice!==3 && estimate.lines.every(line=>line.price!==null)
  $('#payCart').hidden=!payable || location.protocol==='file:'
  const reviewRequired=cart.choice===3||estimate?.lines.some(line=>line.price===null)
  $('#requestList').className='btn primary'
  $('#requestList').hidden=!filled||!reviewRequired
  $('#cartExplore').hidden=filled
  $('#cartTools summary').lastChild.textContent=filled?' Change services and save cart':' Find or add a service'
  $('#payCart small').textContent=payable?'Due today · '+formatINR(estimate.first):''
  $('#cartTerms').textContent=!setupAllowed?'Sandbox checkout is limited to one shared hosting plan on an approved billing term.':payable?'Includes applicable taxes. No automatic renewal.':cart.registration?
    'The full registration term is included up front. Taxes, setup and unpriced services are separate. No reservation, payment or automatic renewal.':filled?'Domain fees, setup, taxes and unpriced services are separate. We’ll confirm renewal rates. Request a review for custom pricing.':''
  if(payable&&data.cart.setupTerms)$('#cartTerms').textContent='Test checkout only. No hosting will be activated. '+data.cart.support
  else if(payable)$('#cartTerms').textContent+=' '+(data.cart.activation||'Setup starts after verified payment and domain checks. Ask support for timing before ordering.')+''
  if(cart.choice===3)$('#cartTerms').textContent='Transfer requests need a registrar review. Enter the domain and request a review to confirm transfer eligibility, price and renewal date. Keep your authorisation code private. No transfer or payment starts here.'
  $('#cartNext').hidden=!filled||($('#payCart').hidden&&!reviewRequired)
  $('#cartKeep').hidden=!filled
  $('#savedOptions').hidden=!filled
  $('#cartForget').hidden=!hasBackup
  $('#cartAdd').open=false
  if(filled&&setupAllowed&&$('#payCart').hidden&&!reviewRequired)$('#cartTerms').textContent=location.protocol==='file:'?'Open the hosted website for checkout.':'Checkout is unavailable for this selection. Your cart is saved in this tab.'
  $('#basketInfo').textContent=memoryOnly?'Storage unavailable. Keep this page open.':resumed?'Restored your saved plans. Check your domain and project details.':''
}
function showList(){
  $('#cartTools').open=false
  renderCart()
  view(basket,'Your cart')
}
async function showAvailability(name,hint,button,current){
  journey('Search')
  hint.textContent='Checking availability…'
  button.hidden=true
  try{
    const result=await requestAPI('domain-check',{domain:name})
    if(!current() || result.domain!==name)return
    const {channel,status,price,renewal}=result
    const prefix=channel==='live'?'':channel==='sandbox'?'Sandbox · Test only · ':'Simulated · '
    const messages={
      taken:'Taken. Try a different ending or name.',
      manual:'A registrar review is needed. Ask us to confirm pricing and eligibility.',
      unknown:'Availability unconfirmed. Try again or ask us to check.'
    }
    if(status!=='available'){
      hint.textContent=prefix+(messages[status]||messages.unknown)
      return
    }
    hint.textContent=prefix+'Available · '+formatINR(price)+' first year · '+formatINR(renewal)+' per year to renew. Subject to confirmation.'
    button.hidden=false
    button.onclick=()=>{
      if(!current())return
      const years=cart.registration?.domain===name?cart.registration.years:1
      addProject([{key:'domains'}],null,{domain:name,choice:1,registration:{domain:name,channel,price,renewal,years}})
    }
  }catch(error){
    if(current())hint.textContent=error.message.startsWith('Search limit')?error.message:'Availability check unavailable. Try again later or contact support.'
  }
}
let cartCheck=0
click('#checkCartDomain',()=>{
  const item=parseDomain(cart.domain,'.com')
  if(!item.valid){
    $('#domainFeedback').textContent=item.error
    domainField.setAttribute('aria-invalid','true')
    return domainField.focus()
  }
  if(cart.registration){
    delete cart.registration
    saveCart()
    renderCart()
    $('#basketInfo').textContent='Add the checked name again to confirm its price and term.'
  }
  const revision=++cartCheck
  showAvailability(item.name,$('#cartAvailability'),$('#attachDomain'),()=>cartCheck===revision)
})
click('[data-years]',button=>{
  if(!cart.registration)return
  cart.registration.years=Number(button.dataset.years)
  saveCart()
  renderCart()
  button.focus()
})
// Reuse the same selection model for keyboard, saved carts and domain searches.
domainChoice.hidden=true
domainChoice.closest('label').hidden=true
domainField.placeholder='example.in'
click('[data-route-choice]',b=>{
  const index=Number(b.dataset.routeChoice)
  domainChoice.selectedIndex=cart.choice===index?2:index
  domainChoice.dispatchEvent(new Event('change',{bubbles:true}))
  if(!domainField.closest('label').hidden)domainField.focus()
})
function reflectDomain(){
  all('[data-route-choice]').forEach(b=>{
    const index=Number(b.dataset.routeChoice)
    b.hidden=index===4&&!hasHosting()
    b.setAttribute('aria-pressed',index===cart.choice)
  })
  cartCheck++
  $('#checkCartDomain').lastChild.textContent=cart.registration?' Recheck and reset term':' Check availability'
  $('#domainLookup').hidden=cart.choice!==1
  $('#cartAvailability').textContent=''
  $('#attachDomain').hidden=true
  const r=cart.registration
  $('#registrationTerm').hidden=!r
  if(r){
    all('[data-years]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.years)===r.years))
    $('#domainRates').textContent=(r.channel==='live'?'':r.channel==='sandbox'?'Sandbox only · ':'Simulated · ')+
      formatINR(r.price)+' first year · '+formatINR(r.renewal)+' per additional year and renewal.'
  }
  domainField.closest('label').hidden=cart.choice===2
  $('#domainCaption').textContent=cart.choice===0?'Existing domain':cart.choice===3?'Domain to transfer':cart.choice===4?'Website to migrate':'Preferred name'
  domainField.removeAttribute('aria-invalid')
  const transfer=data.cart.domains?.[cart.domain.toLowerCase().split('.').slice(1).join('.')]?.transfer
  $('#domainFeedback').textContent=cart.choice===3&&transfer?'Transfer estimate · '+formatINR(transfer)+' subject to review.':''
}
domainChoice.addEventListener('change',()=>{
  cart.choice=domainChoice.selectedIndex
  if(cart.choice===2)cart.domain=domainField.value=''
  $('#siteOptions [role=alert]').textContent=''
  saveCart()
  renderCart()
})
domainField.oninput=()=>{
  cart.domain=domainField.value.trim()
  const attached=!!cart.registration
  saveCart()
  if(attached && !cart.registration){
    const pos=domainField.selectionStart
    renderCart()
    domainField.setSelectionRange(pos,pos)
    $('#basketInfo').textContent='Name changed. Check availability to add the new registration.'
  }else reflectDomain()
}
click('[data-cart]',showList)
click('#basketView a',close)
click('[data-add]',b=>{
  const key=b.dataset.add
  if(!Object.hasOwn(data.services,key))return
  if(cart.items.some(item=>itemService(item)===key))return showList()
  addProject([{key}])
})
click('#cartApply',()=>{
  const [key,tier]=optionsList.value.split(':')
  addProject([tier===undefined?{key}:{key,tier:+tier}])
})
click('[data-cycle]',b=>{
  cart.term=b.dataset.cycle
  saveCart()
  renderCart()
})
click('#applyPromo',()=>{
  const code=cart.code?'':$('#promoInput').value.trim().toUpperCase()
  if(code&&code===data.cart.promotion?.code&&data.cart.promotion.referrals&&!readReferral()){
    $('#promoError').textContent='Use an eligible partner link for this first-order discount.'
    return
  }
  if((!cart.code&&!code)||!costOf({...cart,code})){
    $('#promoError').textContent=data.preview?'Unknown code. Try PREVIEW10.':'Code unavailable for this selection.'
    return
  }
  cart.code=code
  saveCart()
  renderCart()
})
click('#cartKeep',()=>{
  try{
    const items=cart.items.map(({key,tier})=>({key,tier}))
    localStorage.setItem(resumeKey,JSON.stringify({items,prepaid:cart.prepaid,term:cart.term,code:'',until:Date.now()+604800000}))
    hasBackup=true
    $('#cartKeep').textContent='Update saved cart'
    $('#cartForget').hidden=false
    $('#basketInfo').textContent='Saved for seven days on this device. Save again after any changes. Domain names, notes and codes are excluded.'
  }catch{$('#basketInfo').textContent='This browser did not allow a saved cart.'}
})
click('#cartForget',()=>{
  forgetBackup()
  $('#cartKeep').textContent='Save for 7 days'
  $('#basketInfo').textContent=hasBackup?'Could not remove saved selections.':'Removed the saved copy. Your open cart is unchanged.'
})
click('#requestList',()=>{
  const result=costOf(cart)
  if(!result||$('#requestList').hidden)return
  let domain=''
  if(!$('#basketDomain').hidden){
    domain='Domain · '+domainChoice.value
    if(cart.choice===3&&!cart.domain){
      $('#domainFeedback').textContent='Enter your existing domain for a transfer review.'
      return domainField.focus()
    }
    if(cart.choice!==2 && cart.domain){
      const parsed=parseDomain(cart.domain,cart.choice===1?'.com':'')
      if(!parsed.valid){
        domainField.setAttribute('aria-invalid','true')
        $('#domainFeedback').textContent=parsed.error
        return domainField.focus()
      }
      domain+=' · '+parsed.name
    }
  }
  const brief=[domain,extraSites().length?'Additional sites · '+extraSites().join(', '):'',cart.planner,cart.guide,cart.toolkit].filter(Boolean).join('\n')
  prepare(result.lines[0].service,brief)
  form.elements.service.closest('.picker').hidden=true
  form.elements.details.maxLength=1750
  activeCart={cart:cartSelection(),summary:result.summary}
  activeCart.cart.items=cart.items.map(item=>({...item}))
  $('#orderReview strong').textContent=result.lines.map(l=>l.label).join(' + ')+(result.first?' · '+formatINR(result.first)+' first invoice':' · Confirm price')
  $('#orderReview').hidden=false
  title.textContent='Request a review'
})
click('#editBasket',showList)
readCart()
syncCart()
window.addEventListener('pageshow',e=>{
  if(e.persisted && !memoryOnly){
    cart=emptyCart()
    readCart()
    syncCart()
    if(panel.open)close()
  }
})
