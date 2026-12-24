// No draft or contact details leave this page until a visitor explicitly submits.
const direct=$('#directReview'), consent=$('#requestConsent'), submitRequest=$('#sendDirect')
let reviewRevision=0, directMode='', submitting=false, lastReceipt
async function requestAPI(op,body){
  if(!['http:','https:'].includes(location.protocol))throw Error('Direct requests require the hosted website.')
  const response=await fetch('/api/partner/'+op,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  })
  if(response.status===429 && op==='domain-check')throw Error('Search limit reached. Try again in ten minutes.')
  const result=await response.json().catch(()=>null)
  if(!response.ok || !result)throw Error(result?.error || 'Could not confirm this request. Please try again.')
  return result
}
function resetPermission(){
  consent.checked=false
  submitRequest.disabled=true
  $('#requestNotice').textContent=''
}
function readyToSend(){
  submitRequest.disabled=submitting || !directMode || !consent.checked || draft.value.trim().length<3
}
consent.onchange=readyToSend
function reviewedMessage(){
  return [activeCart?.summary,draft.value.trim()].filter(Boolean).join('\n\n')
}
async function reviewDirect(){
  const rev=++reviewRevision
  resetPermission()
  directMode=''
  direct.hidden=true
  $('#requestOrder').hidden=!activeCart
  $('#requestOrder').textContent=activeCart?.summary||''
  const {service,person,reply}=source.elements
  if(!Object.hasOwn(data.cart.topics,service.value))return
  const note=$('#statusNote')
  note.textContent='Review your message before sharing it.'
  if(!reply.value.includes('@') || person.value.trim().length<2){
    note.textContent='For direct submission, edit your details to include a name and email. You can also send the draft through an app.'
    return
  }
  try{
    const {mode}=await requestAPI('intake',{})
    if(rev!==reviewRevision)return
    if(!['live','test'].includes(mode))throw Error()
    directMode=mode
    if(mode==='test'&&!/^[a-z0-9._+-]+@[a-z0-9-]+\.test$/i.test(reply.value.trim())){
      directMode=''
      direct.hidden=true
      note.textContent='For a test enquiry, edit your details and use a fictional email such as alex@example.test. You can also keep this draft.'
      return
    }
    direct.hidden=false
    $('#directHint').textContent=mode==='test'?'Private preview · Use fictional details and a .test email. No message or payment will be sent.':'Send to Veehoster for review. No payment or subscription.'
    $('#sendDirect span').textContent=mode==='test'?'Save test enquiry':'Send enquiry'
    $('#statusNote').textContent='Review your enquiry for '+reply.value.trim()+'. You can also send the draft through your own app.'
  }catch{
    if(rev===reviewRevision)note.textContent='Direct submission is unavailable. Your draft is ready to copy, download or send through an app.'
  }
}
submitRequest.onclick=async()=>{
  if(submitRequest.disabled || !consent.checked || submitting)return
  const rev=reviewRevision, order=activeCart
  const {service,person,reply}=source.elements
  const channel=order?'Cart':source===inline?'Contact':requestSource
  const payload={source:channel,topic:service.value,name:person.value.trim(),email:reply.value.trim(),
    message:draft.value.trim(),mode:directMode,consent:true,...order}
  const snapshot=reviewedMessage()
  if(new TextEncoder().encode(JSON.stringify(payload)).length>6000){
    $('#requestNotice').textContent='Shorten your message before submitting. You can still download the full draft.'
    return
  }
  submitting=true
  submitRequest.disabled=draft.readOnly=consent.disabled=$('#edit').disabled=true
  $('#requestNotice').textContent='Saving your enquiry…'
  try{
    const {id}=await requestAPI('enquire',payload)
    if(!id)throw Error('Could not confirm submission. Retry with the same details.')
    lastReceipt={id,email:payload.email,summary:snapshot}
    if(order && JSON.stringify(order.cart)===JSON.stringify(cartSelection()))resetProject()
    if(rev!==reviewRevision || summary.hidden || !panel.open){
      toast('Saved enquiry · '+id)
      return
    }
    $('#receiptID').textContent='Reference · '+id
    $('#receiptNote').textContent=payload.mode==='test'?'Test enquiry saved in the owner CRM. No message was sent. Keep this reference to check its status.':'Your enquiry is with Veehoster for review. Keep the reference and use your email to check progress. No order has been placed.'
    $('#receiptBrief').textContent=snapshot
    view($('#requestReceipt'),payload.mode==='test'?'Test enquiry saved':'Enquiry received')
    if(order)activeCart=null
    resetPermission()
  }catch(err){
    if(rev===reviewRevision)$('#requestNotice').textContent=err.message
  }finally{
    submitting=draft.readOnly=consent.disabled=$('#edit').disabled=false
    readyToSend()
  }
}
click('#saveReceipt',()=>downloadLocal('Veehoster · '+lastReceipt.id+'\n\n'+lastReceipt.summary,'Veehoster-'+lastReceipt.id+'.txt','text/plain'))
const lookup=$('#lookupForm')
click('[data-track]',()=>{
  lookup.elements.reference.value=lastReceipt?.id||''
  lookup.elements.email.value=lastReceipt?.email||''
  $('#trackResult').textContent=''
  view($('#requestTrack'),'Track your enquiry')
})
lookup.oninput=()=>{$('#trackResult').textContent=''}
lookup.onsubmit=async ev=>{
  ev.preventDefault()
  const button=$('button',lookup), result=$('#trackResult')
  button.disabled=true
  result.textContent='Checking…'
  const id=lookup.elements.reference.value.trim(),email=lookup.elements.email.value.trim()
  try{
    const info=await requestAPI('request-status',{id,email})
    if(id!==lookup.elements.reference.value.trim()||email!==lookup.elements.email.value.trim())return
    result.textContent=info.status?id.toUpperCase()+' · '+info.status:'Unable to check this request.'
  }catch(err){result.textContent=err.message}
  finally{button.disabled=false}
}
