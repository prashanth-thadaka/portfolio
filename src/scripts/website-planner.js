;(() => {
  const root = $('#websitePlanner')
  if (!root) return
  const model = JSON.parse($('#wpData').textContent)
  model.examplePricing=data.cart.examplePricing
  if(!model.examplePricing&&$('.wpNote'))$('.wpNote').textContent='Check taxes, setup charges and renewal rates before ordering.'
  for(const [i,p] of model.design.entries()){
    const source=data.cart.plans.design
    Object.assign(p,{name:source.names[i],monthly:source.monthly[i],annual:source.annual[i]})
  }
  for(const i of [1,2]){
    const source=data.cart.plans[i===1?'shared':'wordpress']
    if(model.hosting[i])Object.assign(model.hosting[i],{name:source.label+' '+source.names[0],monthly:source.monthly[0],annual:source.annual[0]})
  }
  const sector = $('#wpSector'), org = $('#wpName')
  const views = all('[data-wp-view]',root), steps = all('.wpIntro button',root)
  const pageInputs = all('#wpPages input').slice(1)
  const custom = $('#wpCustomNames')
  const tiers = all('[name=designTier]',root)
  const checked = name => +$('input[name="'+name+'"]:checked',root).value
  const text = (id, value) => { $('#wp'+id).textContent = value }
  const list = (node, labels) => node.replaceChildren(...labels.map(label => {
    const item = document.createElement('li')
    item.textContent = label
    return item
  }))
  function rows(node, pairs) {
    node.replaceChildren()
    for (const [label, value] of pairs) {
      const term = document.createElement('dt'), detail = document.createElement('dd')
      term.textContent = label
      detail.textContent = value
      if (label === 'Package total') detail.className = 'wpGrandTotal'
      node.append(term,detail)
    }
  }
  const inr = n => '₹' + n.toLocaleString('en-IN')
  const profile = () => model.industries[sector.selectedIndex]
  let cartProject, startingPackage, manualTier, message, download, step = 0, reached = 0
  function selectIndustry() {
    startingPackage = null
    const p = profile()
    all('[name=purpose]',root)[p.goal].checked = true
    custom.value = ''
    pageInputs.forEach((input,i) => {
      input.nextElementSibling.textContent = p.pages[i]
      input.checked = true
    })
    $('#wpExtra').nextElementSibling.textContent = p.extra
    $('#wpExtra').checked = false
    manualTier = null
  }
  function refresh() {
    const p = profile()
    const name = org.value.trim() || p.name
    const goal = checked('purpose')
    const [,purpose,feature,fallback] = model.goals[goal]
    const action = startingPackage?.action || (goal === p.goal ? p.action : fallback)
    const pages = ['Home', ...pageInputs.filter(el=>el.checked).map(el=>el.nextElementSibling.textContent)]
    const extraPages = custom.value.split(',').map(v=>v.trim()).filter(Boolean)
    const unique = new Set(pages.map(page=>page.toLowerCase()))
    for (const page of extraPages) {
      if (!unique.has(page.toLowerCase())) pages.push(page)
      unique.add(page.toLowerCase())
    }
    const invalid = extraPages.length > 6
    text('CustomError',invalid ? 'Enter up to six additional page names to continue.' : '')
    custom.setAttribute('aria-invalid',String(invalid))
    all('[data-wp-step="2"]',root).forEach(el => {
      el.disabled = invalid || (steps.includes(el) && reached < 2)
    })
    const term = checked('billing') === 0 ? 'annual' : 'monthly'
    const extras = all('#wpExtras input:checked').map(el=>el.nextElementSibling.textContent)
    const state = { goal, pages: pages.length, tier: manualTier, term, extras,
      hosting: $('#wpHost').selectedIndex, domain: $('#wpDomain').selectedIndex }
    const { minimum,chosen,design,host,invoice,year,savings,separate } = websiteEstimate(model,state)
    if (manualTier != null && manualTier < minimum) manualTier = null
    const cycle = term === 'annual' ? 'year' : 'month'
    const amount = n => inr(n)+' / '+cycle
    const pageLabel = pages.length === 1 ? 'One landing page' : pages.length + ' pages'
    const note = (model.examplePricing ? 'Example prices in INR. ' : '') + 'Confirm scope, taxes, setup charges and renewals before ordering.'
    const originLabel = startingPackage?.title
    $('#wpPreset').hidden = !originLabel
    if (originLabel) {
      const hostingText = host ? ' with '+host.name+' hosting' : ''
      const additions = separate.filter(item=>!item.startsWith('Domain'))
      const extraNote = additions.length ? ' Priced separately · '+additions.join(', ')+'.' : ''
      text('Preset',originLabel+' · '+design.name+' design'+hostingText+' · '+amount(invoice)+'.'+extraNote)
    }
    text('DemoName',name)
    text('DemoHeading',p.pages[0]+' & '+p.pages[1].toLowerCase())
    text('DemoAction',action)
    all('.wpEmblem > .ico').forEach((glyph, i) => glyph.toggleAttribute('hidden', i !== sector.selectedIndex))
    text('Action',action)
    text('Advice',p.advice)
    list($('#wpSuggestions'),pages.slice(1,4))
    text('PageHint',pageLabel+' · '+feature+'. Home is always included.')
    const reason = pages.length > 6 ? 'Commerce covers up to 12 pages. Custom integrations are separate.' : goal >= 2 ? 'A catalogue needs Commerce, which includes up to 40 products.' :
      goal === 1 ? 'Business includes a booking request form. Live availability is separate.' :
      pages.length > 1 ? 'Business covers up to six pages and an enquiry form.' :
      'Launch covers a single landing page and an enquiry form.'
    text('Why',reason)
    tiers.forEach((input,i) => {
      input.checked = chosen === i
      input.disabled = i < minimum
      $('b',input.parentNode).textContent = amount(model.design[i][term])
      $('em',input.parentNode).textContent = i < minimum ? 'Outside scope' : i === minimum ? 'Best fit' : i === chosen ? 'Selected' : ''
    })
    text('Care',design.name+' includes '+design.care.toLowerCase()+'.')
    text('BillTitle',design.name+' · '+pageLabel)
    const charges = [['Design · '+design.name,amount(design[term])],host ? [host.name+' hosting',amount(host[term])] : ['Hosting','Arranged separately']]
    rows($('#wpBillLines'),charges)
    text('Term',term === 'annual' ? 'Annual bill' : 'Monthly bill')
    text('Amount',inr(invoice))
    const yearNote = term === 'annual' ? 'Save '+inr(savings)+' compared with 12 monthly bills.' : inr(year)+' over 12 months.'
    text('Year',yearNote)
    const pending = $('#wpSeparate')
    pending.hidden = !separate.length
    pending.textContent = separate.length ? 'Priced separately · '+separate.join(', ') : ''
    text('Project',name)
    const stage = $('#wpStage').value
    const brief = [
      ['Industry',p.name],['Project',stage],['Preferred launch',$('#wpWhen').value],
      ['Goal',purpose+' · '+action],['Pages',pages.join(', ')],['Domain',$('#wpDomain').value],
    ]
    if (originLabel) brief.splice(1,0,['Starting package',originLabel])
    const items=[{key:'design',tier:chosen}]
    if(host)items.push({key:state.hosting===1?'shared':'wordpress',tier:0})
    const requirements=brief.filter(([label])=>label!=='Domain').map(([label,value])=>label+' · '+value)
    const options=separate.filter(label=>!label.startsWith('Domain'))
    if(options.length)requirements.push('Additional scope · '+options.join(', '))
    cartProject={items,term,planner:requirements.join('\n'),choice:state.domain}
    const costs = [...charges,['Included',(goal === 1 && chosen === 2 ? 'Product enquiries' : feature)+' · '+design.care],
      ['Package total',amount(invoice)]]
    if (term === 'monthly') costs.push(['12-month cost',inr(year)])
    if (savings) costs.push(['Annual saving',inr(savings)])
    if (separate.length) costs.push(['Priced separately',separate.join(', ')])
    const tip = p.advice + ($('#wpStage').selectedIndex ? ' List old page addresses that need redirects before launch.' : '')
    rows($('#wpBrief'),brief)
    rows($('#wpCosts'),costs)
    text('Next',tip)
    text('Disclaimer',note)
    const lines = [...brief,...costs].map(([key,value])=>key+' · '+value)
    message = [...lines,note,'Please confirm the scope and costs.'].join('\n')
    download = ['Veehoster · Website Planner',name,...lines,note,'','Launch notes',tip,data.mail].join('\n')
  }
  function show(index, moveFocus = true) {
    step = index
    reached = Math.max(step,reached)
    circle(views,step)
    steps.forEach((button,i) => {
      button.disabled = i > reached
      button.classList.toggle('wpDone',i < step)
      if (i===step) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    })
    refresh()
    if (moveFocus) {
      $('h2',views[step]).focus({preventScroll:true})
      root.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  $('#wpHome').checked = true
  $('#wpHome').disabled = true
  click('[data-wp-step]',b=>show(+b.dataset.wpStep),root)
  root.addEventListener('change',event=>{
    const field = event.target
    if (field === sector) selectIndustry()
    if (field.name === 'purpose') {
      manualTier = null
      startingPackage = null
    }
    if (field.name === 'designTier') manualTier = +field.value
    refresh()
  })
  org.addEventListener('input',refresh)
  custom.addEventListener('input',refresh)
  for (const [id,enabled] of [['#wpSingle',false],['#wpRestore',true]]) {
    $(id).onclick = () => {
      custom.value = ''
      pageInputs.forEach(input=>input.checked=enabled)
      manualTier = null
      refresh()
    }
  }
  $('#wpDownload').onclick = () => downloadLocal(download,'Veehoster-website-plan.txt','text/plain')
  $('#wpPrint').onclick = () => window.print()
  $('#wpCart').onclick=()=>{
    refresh()
    const {items,term,planner,choice}=cartProject
    form.elements.organisation.value=org.value.trim()
    // Respect “Arrange my own” even after a previous planner configuration.
    if(items.length===1 && getCart().plannerHost)getCart().items=getCart().items.filter(item=>itemService(item)!=='host')
    addProject(items,term,{industry:profile().id,planner,plannerHost:items.length>1,choice,domain:choice===2?'':getCart().domain})
  }
  $('#wpEnquire').onclick = () => {
    prepare('web',message,'Discuss your website','Planner')
    form.elements.organisation.value = org.value.trim()
  }
  // Only public catalogue choices may be passed from an industry or guide link.
  const params = new URLSearchParams(location.search)
  const preset = model.industries.findIndex(industry=>industry.id===params.get('industry') || industry.name===params.get('sector'))
  if (preset >= 0) {
    sector.selectedIndex = preset
    selects.get(sector)?.()
  }
  selectIndustry()
  chooseValue($('#wpDomain'),2)
  const options = preset < 0 ? [] : model.recommendations[profile().id] || []
  startingPackage = options.find(option => option.id === params.get('focus'))
  if (startingPackage) {
    all('[name=purpose]',root)[startingPackage.goal].checked = true
    pageInputs.forEach(input=>input.checked=!startingPackage.single)
    $('#wpExtra').checked = startingPackage.extra
    all('[name=billing]',root)[params.get('term')==='monthly'?1:0].checked = true
    chooseValue($('#wpHost'),params.get('hosting')==='1'?1:0)
  } else if (['0','1','2'].includes(params.get('design'))) {
    const level = Number(params.get('design'))
    all('[name=purpose]',root)[level].checked = true
    if (!level) pageInputs.forEach(input=>input.checked=false)
    if (params.get('site')==='2') chooseValue($('#wpStage'),1)
    if (['0','1','2'].includes(params.get('site'))) chooseValue($('#wpDomain'),params.get('site')==='0'?1:0)
  }
  show(0,false)
  draftTools('planner',$('.wpIntro',root),()=>({
    industry:profile().id,name:org.value.trim(),pages:pageInputs.map(x=>x.checked),custom:custom.value.trim(),
    extras:all('#wpExtras input').map(x=>x.checked),goal:checked('purpose'),tier:checked('designTier'),billing:checked('billing'),
    host:$('#wpHost').selectedIndex,domain:$('#wpDomain').selectedIndex,stage:$('#wpStage').selectedIndex,step,focus:startingPackage?.id||''
  }),p=>{
    const i=model.industries.findIndex(x=>x.id===p.industry)
    if(i<0)throw Error('Select an industry to restart this plan.')
    sector.selectedIndex=i
    selects.get(sector)?.()
    selectIndustry()
    startingPackage=(model.recommendations[p.industry]||[]).find(x=>x.id===p.focus)
    org.value=p.name
    custom.value=p.custom
    pageInputs.forEach((x,i)=>x.checked=!!p.pages[i])
    all('#wpExtras input').forEach((x,i)=>x.checked=!!p.extras[i])
    all('[name=purpose]',root)[p.goal].checked=true
    all('[name=billing]',root)[p.billing].checked=true
    manualTier=p.tier
    for(const k of ['Host','Domain','Stage'])chooseValue($('#wp'+k),p[k.toLowerCase()])
    show(p.step,false)
  })
})()
