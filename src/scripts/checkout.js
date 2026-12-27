// Store only opaque references locally. Verified clients can also resume from another device.
const checkoutForm=$('#checkoutForm'), orderFinder=$('#findOrderForm')
const orderKey='vee.checkout.v33'
const sessionOrder=()=>{
  try {return JSON.parse(sessionStorage.getItem(orderKey))||{}} catch {return {}}
}
const rememberOrder=record=>sessionStorage.setItem(orderKey,JSON.stringify(record))
const randomTicket=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
async function cartStamp(){
  const snapshot=[cartSelection(),cart.domain,cart.choice,cart.planner,cart.toolkit,cart.guide]
  const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(snapshot)))
  return Array.from(new Uint8Array(buffer)).join('-')
}
let checkoutDraft, openOrder, orderAccess, checkoutBusy=false, viewNumber=0
click('[data-return-cart]',()=>{leavePayment();showList()})
const draftFields=new Map()
function keepBilling(){
  if(!checkoutDraft||checkoutForm.hidden)return
  const values={}
  for(const field of checkoutForm.querySelectorAll('input:not([type=checkbox])'))if(field.name)values[field.name]=field.value
  draftFields.set(checkoutDraft.authenticated?checkoutForm.elements.email.value:'guest',values)
}
const summary=$('#checkoutAmount')
summary.classList.add('vhAmount')
$('#checkoutView').prepend(summary)
const reviewStep=document.createElement('button')
reviewStep.type='button'
reviewStep.className='btn outline'
reviewStep.textContent='Review order'
const reviewContact=document.createElement('p')
reviewContact.className='requestBrief'
const editContact=document.createElement('button')
editContact.type='button'
editContact.className='link'
editContact.textContent='Edit billing details'
checkoutForm.prepend(reviewContact,editContact)
const consentLine=checkoutForm.elements.consent.closest('label')
consentLine.before(reviewStep)
function billingStage(review){
  checkoutProgress($('#checkoutView'),review?3:2)
  const fields=checkoutForm.elements
  checkoutForm.querySelector('.fields').hidden=review
  $('#billingBlock').hidden=review||!checkoutDraft?.authenticated
  reviewStep.hidden=review
  consentLine.hidden=$('#payNow').hidden=!review
  fields.consent.required=review
  fields.consent.checked=false
  editContact.hidden=reviewContact.hidden=!review
  if(review){
    const billing=Array.from($('#billingFields').querySelectorAll('input')).map(i=>i.value.trim()).filter(Boolean)
    reviewContact.textContent=[fields.buyer.value,fields.email.value,fields.phone.value,...billing].join(' · ')
    panel.scrollTop=0
    editContact.focus({preventScroll:true})
  }
}
reviewStep.onclick=()=>{if(checkoutForm.reportValidity())billingStage(true)}
editContact.onclick=()=>{billingStage(false);checkoutForm.elements.buyer.focus()}
click('#reviewPayment',async()=>{
  const result=costOf(cart)
  if(cart.choice===3||!result || result.lines.some(line=>line.price===null))return
  if(hasHosting()&&!cart.registration&&(![0,4].includes(cart.choice)||!cart.domain)){
    $('#domainFeedback').textContent=cart.choice===1?'Check the name and add it to your cart first.':'Choose an existing domain or register a new one first.'
    if(cart.choice===2)$('#siteOptions [role=alert]').textContent=$('#domainFeedback').textContent
    const field=cart.choice===2?$('.picker [role=combobox]',$('#basketDomain'))||domainChoice:domainField
    field.focus()
    field.scrollIntoView({block:'center'})
    return
  }
  if(!validateSites())return
  keepBilling()
  journey('Cart')
  journey('Checkout')
  const context=[extraSites().length?'Additional sites for setup review · '+extraSites().join(', '):'',cart.planner,cart.toolkit,cart.guide]
  if(cart.domain && cart.choice!==2 && !cart.registration){
    const parsed=parseDomain(cart.domain,cart.choice===1?'.com':'')
    if(!parsed.valid){$('#domainFeedback').textContent=parsed.error;domainField.focus();return}
    context.unshift((cart.choice===4?'Migration assessment · ':cart.choice===0?'Existing domain · ':'Preferred name only, registration excluded · ')+parsed.name)
  }
  const note=context.filter(Boolean).join('\n').trim()
  const rev=++viewNumber
  checkoutDraft=null
  checkoutForm.hidden=true
  checkoutForm.reset()
  const gate=$('#checkoutAccount')
  gate.hidden=true
  gate.replaceChildren()
  $('#billingFields').replaceChildren()
  $('#billingBlock').hidden=true
  checkoutForm.elements.email.readOnly=false
  $('#registrationChoice')?.remove()
  $('#checkoutError').textContent=''
  $('#checkoutAmount').textContent='One-time total · '+formatINR(result.first)
  const lines=result.lines.map(line=>line.label+' · '+formatINR(line.price))
  if(result.discount)lines.push('Package discount · −'+formatINR(result.discount))
  if(result.subtotal)lines.push('Next package invoice · '+formatINR(result.recurring)+(cart.term==='annual'?' per year':' per month'))
  if(cart.registration)lines.push('Domain renewal · '+formatINR(cart.registration.renewal)+' per year after this term')
  lines.push('One-time payment. We verify payment and service details before setup.')
  if(note)lines.push('','Project notes',note)
  $('#checkoutLines').textContent=lines.join('\n')
  const mode=$('#checkoutMode')
  mode.textContent='Checking payment options…'
  checkoutProgress($('#checkoutView'),1)
  view($('#checkoutView'),'Review checkout')
  try {
    const hostingDomain=[0,4].includes(cart.choice) && cart.domain && result.lines.some(line=>line.service==='host')?parseDomain(cart.domain).name:''
    const {channel,requireLogin,profile:client,prices,resume,edition,terms}=await requestAPI('checkout-options',{cart:cartSelection(),hostingDomain})
    if(rev!==viewNumber || !panel.open || $('#checkoutView').hidden)return
    if(!['preview','sandbox','live'].includes(channel))throw Error()
    const stamp=await cartStamp(), saved=sessionOrder()
    if(prices?.total!==Math.round(result.first*100))throw Error()
    const info=data.cart.setupTerms?['Sandbox only · Tax treatment pending',data.cart.support]:['Services before tax · '+formatINR(prices.net/100),'Included tax ('+prices.rate/100+'%) · '+formatINR(prices.tax/100),'Setup fee · '+formatINR(0)]
    lines.splice(result.lines.length+(result.discount?1:0),0,...info)
    $('#checkoutLines').textContent=lines.join('\n')
    if((requireLogin||!data.preview)&&result.lines.some(l=>l.service==='host')&&!cart.registration&&!hostingDomain){
      mode.textContent='Choose an existing domain or check and add a new domain before buying hosting.'
      return
    }
    if((requireLogin||!data.preview)&&!client){
      mode.textContent='Sign in or create your account to continue. Your cart will stay here.'
      gate.hidden=false
      identityForm(gate,requestAPI,async()=>{
        if(panel.open&&!$('#checkoutView').hidden&&rev===viewNumber)$('#reviewPayment').click()
      },data.preview)
      return
    }
    if(resume){
      rememberOrder({id:resume,stamp})
      await readOrder({id:resume,authenticated:true},true)
      return
    }
    if(!client && saved.stamp===stamp && saved.id && saved.ticket){
      await readOrder({id:saved.id,ticket:saved.ticket})
      return
    }
    if(cart.registration && cart.registration.channel!==channel || cart.code && channel!=='preview'&&cart.code!==data.cart.promotion?.code){
      mode.textContent='Check the domain again or remove the preview discount before continuing.'
      return
    }
    $('#policyReview')?.remove()
    if(edition&&terms){
      const policy=document.createElement('details')
      policy.id='policyReview'
      const label=document.createElement('summary')
      label.textContent='Service terms · '+edition
      policy.append(label)
      for(const [topic,body] of terms){
        const line=document.createElement('p')
        line.textContent=topic+' · '+body
        policy.append(line)
      }
      consentLine.before(policy)
    }
    const simulation=channel==='preview'
    mode.textContent=simulation?'Simulation only. Use a fictional name, ten digits and a .test email. No money moves.':
      channel==='sandbox'?'PayU sandbox. Use test details, a .test email and PayU test instruments only.':
      'Enter your contact details here. Enter payment details only on PayU. Hosting setup requires verified payment and domain ownership.'
    $('#paymentConsent').textContent=simulation?'Save my fictional order in the private preview.':
      'I agree to Veehoster saving this order and sharing my contact details and payment amount with PayU for this transaction.'
    if(edition)$('#paymentConsent').textContent+=' I accept the service terms ('+edition+').'
    $('#payNow span').textContent=simulation?'Start payment simulation':'Continue to PayU · '+formatINR(result.first)
    if(client){
      const f=checkoutForm.elements
      f.email.value=client.email
      f.email.readOnly=true
      f.buyer.value=client.name||''
      f.phone.value=client.phone||''
      billingInputs($('#billingFields'),client,false)
      const billingBox=$('#billingFields'),company=f.company,tax=f.tax_id
      const kind=document.createElement('label')
      kind.innerHTML='<span>Billing profile</span><select aria-label="Billing profile"><option>Individual</option><option>Business</option></select>'
      billingBox.prepend(kind)
      const select=kind.querySelector('select')
      select.selectedIndex=client.company||client.tax_id?1:0
      const toggle=()=>{
        company.required=select.selectedIndex===1
        company.parentElement.hidden=tax.parentElement.hidden=!company.required
        if(!company.required){company.value='';tax.value=''}
      }
      select.onchange=toggle
      toggle()
      $('#billingBlock').hidden=false
    }
    let profile
    if(cart.registration){
      const registration=cart.registration
      profile=await requestAPI('registrant-profile',{registration}).catch(()=>null)
      if(rev!==viewNumber||!panel.open||$('#checkoutView').hidden||stamp!==await cartStamp())return
      const choice=document.createElement(profile?.available?'label':'p')
      choice.id='registrationChoice'
      if(profile?.available){
        choice.className='requestPermission'
        const checkbox=document.createElement('input'),copy=document.createElement('span')
        checkbox.type='checkbox'
        checkbox.name='approveRegistration'
        copy.textContent=(simulation?'Simulate registration of ':'I authorise ResellerClub to register ')+
          registration.domain+' for '+registration.years+(registration.years===1?' year':' years')+
          ' after verified payment. Use this contact for all roles · '+profile.label+
          '. Leave unchecked for manual review.'
        choice.append(checkbox,copy)
      }else{
        choice.className='note'
        choice.textContent='We’ll confirm registrant details with you before registration. Automatic registration requires a signed-in account with one matching ResellerClub contact.'
      }
      checkoutForm.querySelector('.requestPermission').before(choice)
    }
    checkoutDraft={stamp,channel,edition,authenticated:!!client,revision:client?.revision,taxRate:prices.rate,total:prices.total,proof:profile?.proof,cart:cartSelection(),summary:result.summary,context:note,hostingDomain}
    const previous=draftFields.get(client?.email||'guest')
    if(previous)for(const [name,value] of Object.entries(previous)){
      const field=checkoutForm.elements.namedItem(name)
      if(field&&!field.readOnly)field.value=value
    }
    if(client&&previous&&(previous.company||previous.tax_id)){
      const kind=$('#billingFields select')
      kind.selectedIndex=1;kind.onchange()
    }
    checkoutForm.hidden=false
    billingStage(false)
  }catch{mode.textContent='Checkout could not be confirmed. Check your orders before trying again.'}
})
checkoutForm.onsubmit=async event=>{
  event.preventDefault()
  if(checkoutBusy || !checkoutDraft)return
  if(!reviewStep.hidden)return reviewStep.click()
  const f=checkoutForm.elements, submit=$('#payNow'), error=$('#checkoutError')
  const draft=checkoutDraft
  checkoutBusy=submit.disabled=true
  error.textContent='Preparing your order…'
  try {
    if(await cartStamp()!==draft.stamp)throw Error('Your cart changed. Review it again.')
    const previous=sessionOrder()
    const ticket=previous.stamp===draft.stamp && !previous.id && previous.ticket || randomTicket()
    rememberOrder({ticket,stamp:draft.stamp})
    const {stamp,proof,revision,...order}=draft
    if(draft.authenticated){
      order.billing=Object.fromEntries(Array.from($('#billingFields').querySelectorAll('input'),input=>[input.name,input.value.trim()]))
      order.billing.name=f.buyer.value.trim()
      order.billing.phone=f.phone.value.trim()
      if(f.saveBilling.checked){
        const saved=await requestAPI('client-save-profile',{...order.billing,revision})
        draft.revision=saved.revision
        f.saveBilling.checked=false
      }
    }
    if(f.approveRegistration?.checked)order.registrationApproval={approved:true,proof}
    journey('Payment')
    const response=await requestAPI('checkout',{...order,ticket,industry:cart.industry,referrer:readReferral(),campaign:readCampaign(),name:f.buyer.value.trim(),email:f.email.value.trim(),
      phone:f.phone.value.trim(),consent:f.consent.checked})
    draftFields.clear()
    rememberOrder({ticket,stamp,id:response.id})
    if(draft===checkoutDraft){checkoutForm.reset();checkoutDraft=null}
    if(!panel.open || $('#checkoutView').hidden||checkoutDraft){toast('Order saved · '+response.id);return}
    await presentOrder(response,{id:response.id,ticket,authenticated:draft.authenticated})
  }catch(err){error.textContent=err.message||'Unable to start checkout. Check your order before retrying.'}
  finally{checkoutBusy=submit.disabled=false}
}
function handOff(gateway,channel){
  const target={sandbox:'https://test.payu.in/_payment',live:'https://secure.payu.in/_payment'}[channel]
  if(!target || gateway.action!==target)throw Error('Payment destination unavailable.')
  const form=document.createElement('form')
  form.method='post'
  form.action=target
  for(const [name,value] of Object.entries(gateway.fields)){
    const input=document.createElement('input')
    input.type='hidden';input.name=name;input.value=value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
  form.remove()
}
async function presentOrder(info,credentials){
  const {id,channel,payment,fulfillment,total,attempt}=info
  const label={preview:'Simulation',sandbox:'PayU sandbox',live:'PayU'}[channel]
  openOrder=info
  orderAccess=credentials
  $('#orderRef').textContent='Order '+id
  $('#paymentInfo').textContent=[label+' · '+formatINR(total),'Payment · '+payment,
    'Fulfilment · '+fulfillment,'Attempt '+attempt,...(info.items||[])].join('\n')
  const preview=channel==='preview'
  if($('#simulateActions'))$('#simulateActions').hidden=!(preview && payment==='Pending' && credentials.ticket)
  $('#retryOrder').hidden=!((credentials.ticket||credentials.authenticated) && payment==='Failed' && attempt<4)
  $('#paymentNote').textContent=(channel==='live'?'':'Test order only. No money was collected. ')+({
    Paid:fulfillment==='Completed'?'Your order is complete.':'Payment confirmed. Open Client Dashboard to check setup and domain verification.',
    Pending:preview?'Choose a simulated result.':'Awaiting verification. Check the status before trying another payment.',
    Failed:attempt<4 && (credentials.ticket||credentials.authenticated)?'Payment failed. You can retry this order.':'Payment failed. Contact us with your reference.',
    Review:'Payment needs review. Keep this reference and contact us before paying again.'
  }[payment])
  $('#paymentError').textContent=''
  paymentResult(info)
  const saved=sessionOrder()
  if(payment==='Paid' && saved.id===id && saved.stamp===await cartStamp()){
    resetProject()
    rememberOrder({ticket:saved.ticket,id})
  }
  if(info.gateway){
    $('#paymentNote').textContent='Opening PayU… Keep this order reference for tracking.'
    handOff(info.gateway,channel)
    delete info.gateway
  }
}
async function readOrder(credentials,refresh=false){
  const rev=++viewNumber
  const info=await requestAPI('order-status',{...credentials,refresh})
  if(rev===viewNumber && panel.open)await presentOrder(info,credentials)
}
async function paymentAction(button,op){
  if(checkoutBusy || !openOrder)return
  checkoutBusy=button.disabled=true
  $('#paymentError').textContent='Checking your order…'
  const target=openOrder
  try{
    const info=await requestAPI(op,{...orderAccess,attempt:target.attempt,refresh:true,outcome:button.dataset.outcome})
    if(openOrder===target && panel.open && !$('#paymentView').hidden)await presentOrder(info,orderAccess)
  }catch(err){$('#paymentError').textContent=err.message}
  finally{button.disabled=checkoutBusy=false}
}
click('[data-outcome]',button=>paymentAction(button,'order-simulate'))
click('#retryOrder',button=>paymentAction(button,'order-retry'))
click('#refreshOrder',button=>paymentAction(button,'order-status'))
click('#downloadOrder',()=>downloadLocal('Veehoster · '+$('#orderRef').textContent+'\n'+$('#paymentInfo').textContent+
  '\n'+$('#paymentNote').textContent+'\nStatus as of '+new Date(openOrder.updated).toISOString(),
  'Veehoster-'+openOrder.id+'.txt','text/plain'))
function findOrder(id=''){
  const saved=sessionOrder()
  orderFinder.reset()
  orderFinder.elements.reference.value=id||saved.id||''
  $('#resumeOrder').hidden=!saved.id || !!id && id!==saved.id
  $('#findError').textContent=''
  view($('#findOrder'),'Track your order')
}
click('#trackOrder',()=>findOrder())
click('#resumeOrder',async()=>{
  const {id,ticket}=sessionOrder()
  try{await readOrder({id,ticket,authenticated:!ticket},true)}catch(err){$('#findError').textContent=err.message}
})
orderFinder.onsubmit=async event=>{
  event.preventDefault()
  const f=orderFinder.elements
  try{await readOrder({id:f.reference.value.trim().toUpperCase(),email:f.email.value.trim()})}
  catch(err){$('#findError').textContent=err.message}
}
if(/^#payment\/(paid|failed|pending|review)$/.test(location.hash)){
  findOrder()
  if(sessionOrder().id)$('#resumeOrder').click()
}else if(/^#order=O-[A-F0-9]{12}$/.test(location.hash)){
  const returned=location.hash.slice(7)
  history.replaceState(null,'',location.pathname+location.search)
  findOrder(returned)
  if(sessionOrder().id===returned)$('#resumeOrder').click()
  else readOrder({id:returned,authenticated:true},true).catch(()=>{$('#findError').textContent='Sign in to your client dashboard or check your order below.'})
}
