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

