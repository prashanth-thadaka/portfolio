// All examples run on the page. Only a visitor's explicit save writes local preferences.
;(()=>{
 const lab=$('.studioLab')
 if(!lab)return
 const examples=JSON.parse(lab.dataset.examples), sector=$('#appSector')
 const screen=$('.labWindow',lab), hosting=$('.labHosting',lab), next=$('[data-advance]',lab)
 const form=$('.builder[data-key="software"]')
 const field=name=>form.elements.namedItem(name)
 let index=0,step=0
 function advance(){
  const example=examples[index]
  $('.labBar span',lab).textContent='0'+(step+1)+' / 03'
  all('li',screen).forEach((el,i)=>{
   if(i===step)el.setAttribute('aria-current','step')
   else el.removeAttribute('aria-current')
   el.classList.toggle('done',i<step)
   el.lastChild.textContent=example.steps[i]
  })
  next.textContent=example.actions[step]||'Try again'
 }
 next.onclick=()=>{step=(step+1)%3;advance()}
 function display(i,apply=true){
  if(hosting){
   hosting.hidden=i!==examples.length
   screen.hidden=!hosting.hidden
   if(screen.hidden)return
  }
  index=i;step=0
  const x=examples[i]
  $('h2',screen).textContent=x.title
  $('.labRecord',screen).textContent=x.sample
  circle(all('[data-detail]',lab),i)
  advance()
  if(!sector)return
  sector.value=x.id
  selects.get(sector)?.()
  $('#appStory').textContent=x.copy
  if(!form)return
  if(apply)for(const [name,value] of [['Industry',x.name],['Application',x.app],['Core module',x.module]]){
   const el=field(name)
   el.value=value
   selects.get(el)?.()
  }
  summary()
 }
 click('[data-example]',b=>{press(b);display(Number(b.dataset.example))},lab)
 if(!sector)return
 sector.onchange=()=>display(sector.selectedIndex)
 const requested=new URLSearchParams(location.search).get('industry')
 display(Math.max(0,examples.findIndex(x=>x.id===requested)))
 if(!form)return
 function summary(){
  const x=examples[index], link=$('#matchingSite'),url=new URL(link.href)
  url.searchParams.set('industry',x.id)
  link.href=url.href
  const lines=['Industry','Project','Application','Core module','Primary users','Scope'].map(key=>field(key).value)
  lines.push(...all('input[type=checkbox]:checked',form).map(el=>el.value))
  $('#briefSummary').textContent=lines.join(' · ')
  // Review builds supply illustrative application figures, separate from the billing catalogue.
  if(data.appIllustrations){
   const price=data.appIllustrations[field('Scope').selectedIndex]
   $('#briefSummary').textContent+=' — Illustrative estimate for the application only · '+'₹'+price.toLocaleString('en-IN')+'. Final pricing requires a review.'
  }
 }
 form.addEventListener('change',event=>{
  if(event.target===field('Industry'))display(event.target.selectedIndex)
  else summary()
  $('#briefStatus').textContent=''
 })
 const key='vh:appBrief:v1',status=$('#briefStatus')
 const inputs=all('select,input[type=checkbox]',form)
 function saved(yes){
  $('#restoreApp').hidden=$('#forgetApp').hidden=!yes
 }
 function storage(action){
  try {action()}catch{status.textContent='Device storage unavailable. Download a copy instead.'}
 }
 storage(()=>saved(!!localStorage.getItem(key)))
 $('#saveApp').onclick=()=>storage(()=>{
  localStorage.setItem(key,JSON.stringify(inputs.map(el=>el.type==='checkbox'?el.checked:el.value)))
  saved(true)
  status.textContent='Brief saved on this device.'
 })
 $('#restoreApp').onclick=()=>storage(()=>{
  let values
  try{values=JSON.parse(localStorage.getItem(key))}catch{}
  if(!Array.isArray(values)||values.length!==inputs.length||inputs.some((el,i)=>el.type==='checkbox'?
   typeof values[i]!=='boolean':!Array.from(el.options).some(opt=>opt.value===values[i]))){
   status.textContent='Saved choices are unavailable. Save a fresh copy.'
   return
  }
  inputs.forEach((el,i)=>{
   if(el.type==='checkbox')el.checked=values[i]
   else {el.value=values[i];selects.get(el)?.()}
  })
  display(field('Industry').selectedIndex,false)
  status.textContent='Saved brief restored.'
 })
 $('#forgetApp').onclick=()=>storage(()=>{
  localStorage.removeItem(key)
  saved(false)
  status.textContent='Saved copy deleted.'
 })
})()
