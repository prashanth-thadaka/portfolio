// Page-specific behaviour uses shared form and picker events.
function chooseValue(select,index){
  select.selectedIndex=index
  select.dispatchEvent(new Event('change',{bubbles:true}))
}

if($('.machines')){
  const fields=all('.builder select').slice(0,3)
  function updatePreset(){
    const match=all('[data-preset]').find(b=>fields.every(f=>f.selectedIndex===+b.dataset.preset))
    all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b===match))
    $('#presetText').textContent=match?$('b',match).textContent+' configuration applied. You can still adjust every choice.':'Choose resources individually or ask for a recommendation.'
  }
  click('[data-preset]',el=>fields.forEach(f=>chooseValue(f,+el.dataset.preset)))
  fields.forEach(f=>f.addEventListener('change',updatePreset))
}
on('#mailHost','input',field=>{
  const {name,valid}=parseDomain(field.value)
  all('[data-inbox]').forEach(b=>b.textContent=b.dataset.inbox+'@'+(valid?name:''))
  const invalid=!!field.value.trim()&&!valid
  field.setAttribute('aria-invalid',invalid)
  $('#mailHint').textContent=invalid?'Include a domain extension and leave out the email address.':'Addresses are a preview. No inbox will be created.'
})
click('[data-stage]',button=>{
  press(button)
  circle(all('.mapResult>div'),+button.dataset.stage)
})
on('.searchPreview input,.searchPreview textarea','input',()=>{
  const title=$('#seoTitle').value.trim(),desc=$('#seoCopy').value.trim()
  $('.snippet h3').textContent=title||'Start with your service and location'
  $('.snippet p').textContent=desc||'Describe what makes your service useful and give visitors a reason to learn more.'
  $('#searchCount').textContent=title.length+' title characters · '+desc.length+' description characters'
  $('.searchPreview [data-ask]').dataset.note=['I’d like to discuss search visibility.',title,desc].filter(Boolean).join('\n')
})
function showBrand(){
  const name=$('#brandName').value.trim()
  const active=$('[data-colour][aria-pressed=true]')
  $('.brandBoard').className='brandBoard tone'+active.dataset.colour
  $('.businessCard strong').textContent=name||'Your business'
  $('.businessCard span').textContent=active.textContent
  $('.colourLab [data-ask]').dataset.note='I like the '+active.textContent+' palette'+(name?' for '+name:'')+'.'
}
on('#brandName','input',showBrand)
click('[data-colour]',b=>{press(b);showBrand()})
on('.taskTime input','input',()=>{
  const a=$('#volume'),b=$('#duration'),out=$('#timeTotal'),action=$('.timeFace [data-ask]')
  const valid=a.value&&b.value&&a.validity.valid&&b.validity.valid
  action.dataset.note=''
  if(valid){
    const minutes=a.valueAsNumber*b.valueAsNumber
    out.textContent=Math.floor(minutes/60).toLocaleString('en-IN')+' hr '+minutes%60+' min'
    action.dataset.note='I’d like to review a task performed '+a.value+' times a week, taking about '+b.value+' minutes each time.'
  }else out.textContent=!a.validity.valid?'Use 1 to 1,00,000 whole tasks':!b.validity.valid?'Use 1 to 1,440 whole minutes':'Enter both values'
})
click('[data-sector-index]',el=>chooseValue($('.guide select'),+el.dataset.sectorIndex))
click('#startNote',el=>{
  const box=$('#noteDraft')
  box.hidden=!box.hidden
  el.setAttribute('aria-expanded',!box.hidden)
})
click('#addNote',()=>{
  const field=partnerForm.elements.details
  const note=$('#noteDraft p:not([hidden])').textContent
  if(!field.value.includes(note)){
    const draft=[field.value.trim(),note].filter(Boolean).join('\n')
    if(draft.length>field.maxLength){toast('Please shorten your introduction to make room.');return}
    field.value=draft
  }
  $('#noteDraft').hidden=true
  $('#startNote').setAttribute('aria-expanded','false')
  field.focus()
})
click('#downloadHandoff',()=>{
  const points=all('.handoff li').map(el=>'[ ] '+el.textContent.trim())
  const content=['Veehoster website handover','',...points,'',data.mail].join('\n')
  downloadLocal(content,'Veehoster-handover.txt','text/plain')
  toast('Your handover checklist is ready.')
})
if($('.tour')){
 const items=all('#directory .project')
 const notes=items.map(b=>b.dataset.note)
 const setTour=el=>{
   press(el)
   items.forEach((button,i)=>button.dataset.note=notes[i]+' Please focus on '+el.textContent.toLowerCase()+'.')
 }
 click('[data-tour]',setTour)
 setTour($('[data-tour]'))
}
click('[data-device]',button=>{
  press(button)
  const mobile=button.dataset.device==='1'
  const image=$('#caseCapture')
  image.src=image.src.replace(/Veehoster-(Phone|Homepage)\.jpg$/,'Veehoster-'+(mobile?'Phone':'Homepage')+'.jpg')
  image.alt='Veehoster '+button.textContent.toLowerCase()+' homepage'
  image.width=mobile?390:1348
  image.height=mobile?1135:926
  image.classList.toggle('isPhone',mobile)
})
click('#pitchNow',()=>{
  const url=$('#workURL')
  let valid=!url.value
  if(url.value){
    try{valid=['http:','https:'].includes(new URL(url.value).protocol)}catch{valid=false}
  }
  url.setAttribute('aria-invalid',!valid)
  $('#workError').textContent=valid?'':'Enter a full website URL beginning with https:// or http://.'
  if(!valid){url.focus();return}
  prepare('careers',[$('.guide select').value,url.value,$('#contribution').value.trim()].filter(Boolean).join('\n'))
})
if(inline){
 const field=inline.elements.service
 const syncTopic=()=>all('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===field.value))
 click('[data-topic]',el=>{field.value=el.dataset.topic;field.dispatchEvent(new Event('change',{bubbles:true}))})
 field.addEventListener('change',syncTopic)
 syncTopic()
}
click('[data-find]',el=>{
 const search=$('#search')
 $('#clear').click()
 search.value=el.dataset.find
 search.dispatchEvent(new Event('input'))
 search.focus()
})
