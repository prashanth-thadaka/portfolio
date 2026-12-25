if ($('#toolkit')) {
  const choices = { domains: [], time: 0 }
  const quiz = $('#kitQuiz'), sourcePage = $('#kitSource'), moveForm = $('#kitMove')
  const reviewBox = $('#kitReview'), sendForm = $('#kitSend'), receipt = $('#kitReceipt')
  let plan, revision = 0, fileRead = 0

  function showTool() {
    const links = all('.kitNav a')
    if (location.hash && !links.some(link=>link.hash===location.hash)) return
    const active = links.find(link => link.hash === location.hash) || links[0]
    links.forEach(link => {
      if (link === active) link.setAttribute('aria-current','true')
      else link.removeAttribute('aria-current')
      $('#' + link.getAttribute('aria-controls')).hidden = link !== active
    })
  }
  window.addEventListener('hashchange', showTool)
  showTool()

  function updatePlan() {
    revision++
    const site = $('#kitSite')
    const address = $('#kitAddress')
    address.hidden = !choices.audit && !choices.move
    delete choices.site
    if (!address.hidden && site.value.trim()) {
      const parsed = parseDomain(site.value)
      if (parsed.valid) choices.site = parsed.name
    }
    const invalid = !address.hidden && site.value.trim() && !choices.site
    $('#kitSiteError').textContent = invalid ? 'Enter just the domain, such as example.in, or leave it blank.' : ''
    site.setAttribute('aria-invalid',String(!!invalid))
    $('#kitCart').disabled = $('#kitContact').disabled = $('#kitSave').disabled = !!invalid
    plan = hubPlan(choices)
    $('#status-audit').textContent = plan?.score ? plan.score+' passed' : 'Not checked'
    $('#status-migration').textContent = plan?.readiness || 'Not checked'
    const names = $('#status-names')
    names.replaceChildren()
    if (!choices.domains.length) names.textContent = 'None saved'
    choices.domains.forEach(name => {
      const btn = document.createElement('button')
      btn.textContent = name+' ×'
      btn.setAttribute('aria-label','Remove '+name)
      btn.onclick = () => toggleName(name)
      names.append(btn)
    })
    $('#kitPrompt').textContent = plan?.next || 'Complete one check or save a domain to get your next step.'
    $('#kitReady').hidden = !plan
    reviewBox.hidden = sendForm.hidden = true
    sendForm.elements.consent.checked = false
    receipt.textContent = ''
    $('#kitBrief').textContent = plan?.brief || ''
  }
  on('#kitSite','input',updatePlan)
  on('#kitTime','change',el => { choices.time = el.selectedIndex; updatePlan() })
  updatePlan()

  function result(box,heading,items,detail) {
    box.replaceChildren()
    const h = document.createElement('h3'), list = document.createElement('ol')
    h.textContent = heading
    for (const item of items) {
      const li = document.createElement('li')
      li.textContent = item
      list.append(li)
    }
    const note = document.createElement('p')
    note.textContent = detail
    const link = document.createElement('a')
    link.href = '#kitPlan'
    link.className = 'link'
    link.textContent = 'View action plan ↓'
    box.append(h,list,note,link)
    box.hidden = false
    box.focus()
  }
  function resetAudit() {
    fileRead++
    $('#kitFile [role=alert]').textContent = ''
    $('#kitAuditResult').hidden = true
    if (choices.audit) { delete choices.audit; updatePlan() }
  }
  click('.kitSwitch button',btn => {
    if (btn.getAttribute('aria-pressed') === 'true') return
    press(btn)
    quiz.hidden = btn !== btn.parentElement.firstElementChild
    $('#kitFile').hidden = !quiz.hidden
    resetAudit()
  })
  quiz.onchange = sourcePage.onchange = resetAudit
  function auditResult(kind,checks) {
    choices.audit = { kind, bits:checks.map(Number).join('') }
    updatePlan()
    const tasks = auditChecks.filter((_,i)=>!checks[i]).map(c=>c[2])
    const passed = auditChecks.filter((_,i)=>checks[i]).map(c=>c[0])
    result($('#kitAuditResult'),kind+' audit · '+plan.score+' passed',
      tasks.length ? tasks : ['Test your main journey on a phone next.'],
      (passed.length?'Passed · '+passed.join(', ')+'. ':'')+
      (kind==='HTML'?'Markup checks only. Confirm labels, layout and image descriptions by hand.':'Based on your answers.'))
  }
  quiz.onsubmit = e => {
    e.preventDefault()
    const values = new FormData(quiz)
    auditResult('Guided',auditChecks.map((_,i)=>values.get('q'+i)==='1'))
  }
  $('#kitFile').onsubmit = async e => {
    e.preventDefault()
    const file = sourcePage.files[0], error = $('#kitFile [role=alert]')
    if (!file || !/\.html?$/i.test(file.name) || !file.size || file.size > 1000000) {
      error.textContent = 'Choose a non-empty HTML file under 1 MB.'
      return
    }
    const current = ++fileRead
    try {
      const html = await file.text()
      if (fileRead !== current) return
      // The template remains inert. Never attach imported nodes or include file data in the brief.
      const template = document.createElement('template')
      template.innerHTML = html
      const page = template.content
      if (!page.querySelector('*')) throw Error()
      const labelled = el => !!(el.textContent.trim() || el.getAttribute('aria-label')?.trim())
      auditResult('HTML',[
        !!$('title',page)?.textContent.trim(),
        all('h1',page).length===1 && labelled($('h1',page)),
        all('a[href],button',page).some(labelled),
        /width\s*=\s*device-width/i.test($('meta[name="viewport" i]',page)?.content || ''),
        all('img',page).every(el=>el.hasAttribute('alt')),
        all('h2',page).some(labelled),
        !!$('meta[name="description" i]',page)?.content.trim(),
      ])
    } catch {
      if (fileRead===current) error.textContent = 'Could not read the page. Save it as HTML or try the guided review.'
    }
  }
  draftTools('migration',moveForm,()=>({fields:all('select',moveForm).map(el=>el.selectedIndex)}),p=>{
    all('select',moveForm).forEach((el,i)=>chooseValue(el,p.fields[i]))
    moveForm.requestSubmit()
  })
  moveForm.onchange = () => {
    $('#kitMoveResult').hidden = true
    if (choices.move) { delete choices.move; updatePlan() }
  }
  moveForm.onsubmit = e => {
    e.preventDefault()
    choices.move = all('select',moveForm).map(el=>el.selectedIndex+1)
    updatePlan()
    result($('#kitMoveResult'),plan.readiness,plan.actions,'Confirm timing and capacity with your provider before moving.')
  }
  function toggleName(name) {
    if (choices.domains.includes(name)) choices.domains = choices.domains.filter(n=>n!==name)
    else if (choices.domains.length<3) choices.domains.push(name)
    else return
    syncNames()
    updatePlan()
  }
  const suggestions = $('#kitSuggestions')
  function syncNames() {
    all('button',suggestions).forEach(b=>{
      const picked = choices.domains.includes(b.value)
      b.setAttribute('aria-pressed',picked)
      b.disabled = !picked && choices.domains.length>=3
      b.lastChild.textContent = picked ? 'Saved ✓' : 'Save +'
    })
  }
  $('#kitBrand').onsubmit = e => {
    e.preventDefault()
    suggestions.hidden = true
    const error = $('#kitBrand [role=alert]')
    const clean = id => $(id).value.toLowerCase().replace(/[\s-]+/g,'')
    const brand = clean('#kitName'), place = clean('#kitPlace')
    if (!/^[a-z0-9]+$/.test(brand) || !/^[a-z0-9]*$/.test(place) || brand.length+place.length>63) {
      error.textContent = 'Use a brand and optional city with English letters, digits, spaces or hyphens. Keep the combined name under 64 characters.'
      return
    }
    error.textContent = ''
    const tlds = [['in','co.in','com'],['com','in','co.in'],['store','com','in'],['org','in','com']][$('#kitMarket').selectedIndex]
    const list = $('div',suggestions)
    list.replaceChildren()
    for (const root of [brand,place?brand+place:'get'+brand]) {
      for (const tld of tlds) {
        const candidate = parseDomain(root,'.'+tld)
        if (!candidate.valid) continue
        const b = document.createElement('button')
        b.value = b.textContent = candidate.name
        b.append(document.createElement('span'))
        b.onclick = () => toggleName(candidate.name)
        list.append(b)
      }
    }
    syncNames()
    suggestions.hidden = false
    suggestions.focus()
  }
  click('#kitCart',()=>{
    if(!plan)return
    const domain=choices.site ? {domain:choices.site,choice:0} :
      choices.domains.length===1?{domain:choices.domains[0],choice:1}:{}
    const items=getCart().items.some(item=>itemService(item)===plan.service)?[]:[{key:plan.service}]
    addProject(items,null,{toolkitService:plan.service,toolkit:plan.brief,...domain})
  })
  click('#kitSave',()=>downloadLocal(plan.report,'Veehoster-action-plan.txt','text/plain'))
  click('#kitDraft',()=>prepare(plan.service,plan.brief))
  async function hubApi(op, payload = {}) {
    const response = await fetch('/api/partner/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
    const data = await response.json()
    if (!response.ok) throw Error(data.error || 'Unable to save.')
    return data
  }
  click('#kitContact',async () => {
    const version = revision
    reviewBox.hidden = false
    const mode = $('#kitMode')
    mode.textContent = 'Checking direct request options…'
    reviewBox.scrollIntoView({block:'nearest'})
    try {
      if (!/^https?:$/.test(location.protocol)) throw Error()
      const info = await hubApi('intake')
      if (version !== revision) return
      if (!['test','live'].includes(info.mode)) throw Error()
      mode.textContent = info.mode==='test' ? 'Private preview · Use a fictional name and an address like alex@example.test. Only a test record will be saved.' : 'Or send your request directly to Veehoster.'
      sendForm.hidden = false
      $('button',sendForm).textContent = info.mode==='test'?'Save test request':'Send request'
    } catch {
      mode.textContent = 'Direct requests are unavailable. Save your plan and try again later.'
    }
  })
  sendForm.onsubmit = async e => {
    e.preventDefault()
    const version = revision
    const button = $('button',sendForm)
    button.disabled = true
    receipt.textContent = 'Saving…'
    try {
      const {id} = await hubApi('inquiry',{...Object.fromEntries(new FormData(sendForm)),consent:sendForm.elements.consent.checked,choices})
      if (!id) throw Error()
      if (version === revision) {
        sendForm.hidden = true
        sendForm.reset()
        receipt.textContent = 'Request saved · '+id+'. Keep this reference for follow-up.'
      }
    } catch (err) {
      if (version === revision) receipt.textContent = err.message.includes('JSON')?'Could not confirm delivery. Check your details and try again.':err.message
    } finally { button.disabled = false }
  }
}
