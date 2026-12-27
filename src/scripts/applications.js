// Local illustration only. Read a profile from the fixed catalogue, never from user-entered markup.
;(() => {
  const picker = $('#appIndustry')
  if (!picker) return
  const examples = JSON.parse($('#appData').textContent)
  const form = $('.builder[data-key="software"]')
  const plan = $('#appPlan')
  const site = $('#appSite')
  const steps = all('#appSteps li')
  const next = $('#stepApp')
  const previous = $('#previousApp')
  const fromURL = new URLSearchParams(location.search).get('industry')
  let profile, position

  function stage(index) {
    position = index
    const last = index === steps.length - 1
    steps.forEach((el,i) => {
      if (i===index) el.setAttribute('aria-current','step')
      else el.removeAttribute('aria-current')
      el.classList.toggle('passed',i<index || last)
    })
    $('#appStatus').textContent = ['New','In review','Complete'][index]
    $('.appSample').classList.toggle('complete',last)
    previous.disabled=index===0
    next.textContent = last ? 'Restart' : 'Next step'
    $('#appUpdate').textContent = profile.title + '. Step '+(index+1)+' of '+steps.length+'. '+profile.steps[index]
  }
  function apply() {
    profile = examples[picker.selectedIndex]
    $('#appName').textContent = profile.title
    $('#appBenefit').textContent = profile.copy
    $('#appRecord').textContent = profile.record
    circle(all('#appGlyph > span'),picker.selectedIndex)
    steps.forEach((el,i)=>$('b',el).textContent=profile.steps[i])
    stage(0)
    for (const link of [site,plan]) {
      const url = new URL(link.href)
      url.searchParams.set('industry',profile.id)
      if (form && link===plan) link.href='#planner'
      else link.href=url.href
    }
    if(form) {
      for(const [name,value] of [['Application',profile.app],['Core module',profile.module],['Primary users','Multiple roles']]){
        const field = form.elements.namedItem(name)
        field.value = value
        selects.get(field)?.()
      }
      form.elements.namedItem('Industry').value=profile.name
      form.elements.namedItem('Workflow').value=profile.steps.join(' → ')
      $('#appContext').textContent=profile.title
    }
  }
  if(form){
    const context = document.createElement('p')
    context.id='appContext'
    $('.briefDrawer h2').after(context)
    for(const name of ['Industry','Workflow']){
      const field=document.createElement('input')
      field.type='hidden'
      field.name=name
      form.append(field)
    }
  }
  const valid=examples.some(p=>p.id===fromURL)
  if(form || valid) {
    picker.value=valid ? fromURL : 'other'
    selects.get(picker)?.()
  }
  apply()
  if(form)$('#appContext').insertAdjacentHTML('afterend','<a class="link" href="#applications">Change industry</a>')
  picker.addEventListener('change',()=>{
    apply()
    const sample=$('.appSample')
    sample.classList.remove('changing')
    requestAnimationFrame(()=>sample.classList.add('changing'))
    const url=new URL(location.href)
    url.searchParams.set('industry',profile.id)
    if(location.protocol==='https:' || location.protocol==='http:') history.replaceState(history.state,'',url)
  })
  next.addEventListener('click',()=>stage((position+1)%steps.length))
  previous.addEventListener('click',()=>stage(Math.max(0,position-1)))
})()
