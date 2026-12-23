// Partner selection and the introduction use the same role.
const partnerForm = $('#partnerForm form')
const roles = all('[data-path]')
const attached = $('#attachEstimate')
function chooseRole(index) {
  const select=$('#partnerForm select')
  select.selectedIndex=index
  selects.get(select)?.()
  roles.forEach((el,i)=>el.setAttribute('aria-pressed',index===i))
  circle(all('.role'),index)
  circle(all('#noteDraft p'),index)
  const tip=$('#roleTip')
  tip.textContent=tip.dataset.prompts.split('|')[index]
}
if(partnerForm){ estimate()
  click('[data-path]',b=>{
    chooseRole(+b.dataset.path)
    if(matchMedia('(max-width:800px)').matches)$('#roles').scrollIntoView({block:'nearest'})
  })
  on('#partnerForm select','change',s=>chooseRole(s.selectedIndex))
  click('#attachEstimate',()=>{
    const {fee,count,rate}=$('#estimate').elements
    const line='Referral estimate to discuss · '+money(+fee.value)+' × '+count.value+' at '+rate.value+'%.'
    const field=partnerForm.elements.details
    const intro=field.value.replace(/^Referral estimate to discuss .*$/gm,'').trim()
    if(intro.length+line.length>1098){
      toast('Please shorten your introduction to include this estimate.')
      return
    }
    field.value=[intro,line].filter(Boolean).join('\n')
    chooseRole(0)
    $('#apply').scrollIntoView()
    field.focus({preventScroll:true})
    toast('Estimate added to your referral introduction.')
  })
}

let toastTimer
function toast(label){
  const el=$('#toast')
  el.textContent=label
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>el.textContent='',3200)
}

// A quote shortlist stores only catalogue identifiers. No contact or domain input is saved.
const basket=$('#basketView')
click('#basketView a',close)
const serviceKeys=Object.keys(data.services)
const authorised=new Set(serviceKeys)
const basketKey='veehoster.shortlist.v1'
const labelFor=value=>data.services[value]||value
let saved=[]
let memoryOnly=false
function loadList(){
  try{
    const raw=JSON.parse(sessionStorage.getItem(basketKey)||'[]')
    if(Array.isArray(raw))saved=[...new Set(raw.filter(x=>authorised.has(x)))].slice(0,10)
  }catch{memoryOnly=true}
}
function saveList(){
  try{sessionStorage.setItem(basketKey,JSON.stringify(saved))}catch{memoryOnly=true}
  syncList()
}
function syncList(){
  const badge=$('.basket span')
  if(!badge)return
  badge.textContent=saved.length
  badge.hidden=!saved.length
  badge.parentElement.setAttribute('aria-label','Open service shortlist, '+saved.length+' saved')
  all('[data-add]').forEach(el=>{
    const on=saved.includes(el.dataset.add)
    el.classList.toggle('saved',on)
    $('span',el).textContent=on?'View saved item':'Save to shortlist'
  })
}
function showList(){
  const items=$('#basketItems')
  items.replaceChildren()
  for(const entry of saved){
    const li=document.createElement('li'),b=document.createElement('button')
    const name=labelFor(entry)
    b.className='danger'
    b.setAttribute('aria-label','Remove '+name)
    b.append($('#removeIcon').content.cloneNode(true))
    b.onclick=()=>{
      saved=saved.filter(s=>s!==entry)
      saveList()
      showList()
      $('#basketInfo').textContent='Removed '+name+'.'
    }
    li.append(name,b)
    items.append(li)
  }
  if(!saved.length){
    const li=document.createElement('li')
    li.textContent='Your shortlist is empty. Save a service as you browse.'
    items.append(li)
  }
  $('#basketDomain').hidden=!saved.includes('host')
  $('#requestList').hidden=saved.length===0
  const guideButton=$('[data-advisor]',basket)
  if(guideButton)guideButton.hidden=!!saved.length
  $('#basketInfo').textContent=memoryOnly?'This list clears when you leave.':'Services stay in this tab. You can review your message before sending.'
  view(basket,'Your shortlist')
}
click('[data-cart]',showList)
click('[data-add]',b=>{
  const value=b.dataset.add
  if(!authorised.has(value))return
  if(saved.includes(value))return showList()
  if(saved.length>=10){showList();$('#basketInfo').textContent='Remove an item to add another. You can save ten choices.';return}
  saved.push(value)
  saveList()
  toast(labelFor(value)+' saved to your shortlist.')
})
const domainField=$('#shortlistName')
function clearDomainError(){
  domainField.removeAttribute('aria-invalid')
  $('#domainFeedback').textContent=''
}
domainField.addEventListener('input',clearDomainError)
on('#basketDomain select','change',el=>{
  clearDomainError()
  domainField.closest('label').hidden=el.selectedIndex===2
  $('#domainCaption').textContent=el.selectedIndex?'Preferred name (optional)':'Existing domain (optional)'
})
click('#requestList',()=>{
  const name=saved.length===1?(serviceKeys.includes(saved[0])?saved[0]:'host'):'general'
  const selection=$('#basketDomain select')
  let domainChoice=$('#basketDomain').hidden?'':'Domain · '+selection.value
  if(domainChoice && selection.selectedIndex!==2 && domainField.value.trim()){
    const requested=parseDomain(domainField.value,selection.selectedIndex?'.com':'')
    if(!requested.valid){
      domainField.setAttribute('aria-invalid','true')
      $('#domainFeedback').textContent='Enter a domain including its extension. Leave out paths and email addresses.'
      domainField.focus()
      return
    }
    domainChoice+=' · '+requested.name
  }
  prepare(name,['Please itemise the setup and recurring costs for',...saved.map(labelFor),domainChoice].filter(Boolean).join('\n'))
})
loadList()
syncList()
window.addEventListener('pageshow',()=>{loadList();syncList()})

// Make long project briefs easier to review before opening the enquiry form.
const spec=$('.page-vps .builder')
if(spec){
  const summary=document.createElement('div')
  summary.className='serverSummary'
  summary.setAttribute('role','status')
  const draw=()=>{
    summary.replaceChildren()
    const title=document.createElement('b')
    title.textContent='Your configuration'
    summary.append(title)
    for(const [key,value] of new FormData(spec)){
      const tag=document.createElement('span')
      tag.textContent=(key==='Feature'?'':key+' · ')+value
      summary.append(tag)
    }
  }
  $('.planner .split>div:first-child').append(summary)
  spec.addEventListener('change',draw)
  draw()
}

