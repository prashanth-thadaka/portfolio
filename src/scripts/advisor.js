// The guide only adds the recommendation and answer labels on request.
;(() => {
  const guide = $('#advisor')
  if (!guide) return
  const { paths, plans } = data.advisor
  const choices = $('#guideChoices'), result = $('#guideResult')
  const answers = []
  const back = $('#guideBack'), restart = $('#guideRestart')
  let key, brief, request, selectedPlan
  function render() {
    const [goal, need, detail] = answers
    const path = paths[goal], step = answers.length
    const done = step === 3
    const heading = ['What’s your goal?', path?.need, path?.detail, 'Your starting point'][step]
    $('#guideStep').textContent = done ? 'Recommendation' : 'Question ' + (step + 1) + ' of 3'
    $('#guideProgress').value = Math.min(step + 1, 3)
    back.hidden = step === 0
    restart.hidden = step < 2
    $('#guideHint').hidden = step !== 0
    choices.hidden = done
    result.hidden = !done
    choices.replaceChildren()
    if (done) {
      const [label, service, reason, destination] = path.choices[need]
      const [context, tip] = path.details[detail]
      key = service
      const group = key === 'web' ? 'design' : key === 'host' && detail < 3 ? (need === 2 ? 'wordpress' : 'shared') : null
      const level = key === 'web' ? need : detail
      const plan = plans[group]?.[level]
      const name = plan?.name || (key === 'host' ? 'Hosting capacity review' : labelFor(key))
      const route = plan ? 'pricing' : destination || key
      const url = new URL($('[data-route="' + route + '"]', guide).href)
      if (plan) {
        url.search = new URLSearchParams({ package: group, level, term: 'annual' })
        url.hash = 'hosting'
      }
      $('#guideLink').href = url.href
      $('#guideLink span').textContent = plan ? 'Compare plans' : 'Explore service'
      const planner = $('#guidePlanner')
      planner.hidden = key !== 'web'
      if (!planner.hidden) {
        const next = new URL(planner.href)
        next.search = new URLSearchParams({design: need, site: detail})
        planner.href = next.href
      }
      $('#guideName').textContent = name
      $('#guideRate').hidden = !plan
      $('#guideRate').textContent = plan ? plan.cost + ' · ' + plan.scope : ''
      $('#guideReason').textContent = reason
      $('#guideTip').textContent = tip
      $('#guideAnswers').textContent = label + ' · ' + context
      selectedPlan = plan ? {key:group,tier:level} : {key}
      $('#guideSave span').textContent = plan ? 'Add plan to cart' : 'Add to cart'
      request = [path.title + ' · ' + label, context, name, plan?.cost,
        'Please confirm the scope, setup costs and any recurring fees.'].filter(Boolean).join('\n')
      brief = [path.title, label, context, name, plan?.cost, plan?.scope, reason, tip].filter(Boolean).join('\n')
    } else {
      const labels = step ? (step === 1 ? path.choices : path.details).map(row => row[0]) : paths.map(p => p.title)
      labels.forEach((label, index) => {
        const button = $('#guideOption').content.firstElementChild.cloneNode(true)
        $('span', button).textContent = label
        if (!step) button.prepend($('#guideIcons').children[index].cloneNode(true))
        button.onclick = () => { answers.push(index); render() }
        choices.append(button)
      })
    }
    view(guide, heading)
  }
  restart.onclick = () => { answers.length = 0; previous = edited = null; render() }
  back.onclick = () => { answers.pop(); render() }
  click('[data-advisor]', () => render())
  $('#guideDownload').onclick = () => downloadLocal(brief, 'Veehoster-project.txt', 'text/plain')
  $('#guideSave').onclick = () => {
    addProject([selectedPlan],selectedPlan.tier===undefined?null:'annual',{guideService:key,guide:$('#guideAnswers').textContent})
  }
  let edited, previous
  $('#guideAsk').onclick = () => {
    prepare(key, request, 'Discuss your project')
    if (previous === brief) form.elements.details.value = edited
    $('#returnGuide').hidden = false
  }
  $('#returnGuide').onclick = () => {
    if (form.elements.service.value === key) {
      previous = brief
      edited = form.elements.details.value
    }
    render()
  }
  $('#guideLink').onclick = close
})()
