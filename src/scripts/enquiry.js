// Only a deliberate, consented submission reaches the CRM.
let lastReceipt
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
async function submitEnquiry(f,message){
  const submit=$('[type=submit]',f),out=$('[data-enquiry-status]',f)
  if(submit.disabled)return
  const revision=formRevision
  const {person,reply,service,consent}=f.elements
  const order=f===form?activeCart:null
  const payload={source:order?'Cart':f===form?requestSource:'Contact',topic:service.value,
    name:person.value.trim(),email:reply.value.trim(),message,consent:consent.checked,...order}
  const snapshot=[order?.summary,message].filter(Boolean).join('\n\n')
  submit.disabled=true
  out.textContent='Submitting your enquiry…'
  try{
    const {mode}=await requestAPI('intake',{})
    if(!['test','live'].includes(mode))throw Error('Enquiries are temporarily unavailable. Please retry later.')
    if(mode==='test'&&!/^[a-z0-9._%+-]+@[a-z0-9-]+\.test$/i.test(payload.email))throw Error('For this preview, use a fictional email such as alex@example.test.')
    payload.mode=mode
    if(new TextEncoder().encode(JSON.stringify(payload)).length>6000)throw Error('Please shorten your message.')
    const {id}=await requestAPI('enquire',payload)
    if(!id)throw Error('Could not confirm submission. Retry with the same details.')
    lastReceipt={id,email:payload.email,summary:snapshot}
    const result=mode==='test'?'Test enquiry saved. No messages were sent.':'Enquiry received. Keep this reference to check progress.'
    if(f===form&&revision!==formRevision){toast('Saved enquiry · '+id);return}
    out.textContent=result+' Reference · '+id
    consent.checked=false
    if(order&&JSON.stringify(order.cart)===JSON.stringify(cartSelection()))resetProject()
    if(f!==form)return
    if(!panel.open||$('#compose').hidden||activeCart!==order){toast('Saved enquiry · '+id);return}
    $('#receiptID').textContent='Reference · '+id
    $('#receiptNote').textContent=result
    $('#receiptBrief').textContent=snapshot
    view($('#requestReceipt'),'Enquiry received')
    activeCart=null
  }catch(err){if(f!==form||revision===formRevision)out.textContent=err.message}
  finally{submit.disabled=false}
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
