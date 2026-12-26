// The catalogue and the first view are generated from the same price list.
const pricingRoot = $('.pricing')
if (pricingRoot) {
  const { plans } = JSON.parse($('#planData').textContent)
  const {examplePricing}=data.cart
  if(!examplePricing){
    $('.pricingHeading .eyebrow',pricingRoot).textContent='Plans & pricing · INR'
    $('#rateNote span').textContent='Check the amount due today and renewal rates in your cart. Applicable taxes are included.'
  }
  for(const [key,group] of Object.entries(plans)){
    const active=data.cart.plans[key]
    if(active)for(const field of ['names','monthly','annual'])group[field]=active[field].slice(0,3)
  }
  const cards = all('.tier', pricingRoot)
  const feedback = $('#rateFeedback')
  const currency = (n) =>
    '₹' +
    n.toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2,
    })
  const service = () => plans[$('[data-category][aria-pressed=true]')?.dataset.key || 'design']
  const annual = () => $('[data-period="1"]').getAttribute('aria-pressed') === 'true'
  const total = (i) => (annual() ? service().annual : service().monthly)[i]
  const invoice = (i) => currency(total(i)) + (annual() ? ' billed annually' : ' billed monthly')
  let current = 1

  function expand(card, open) {
    const button = $('.allFeatures', card)
    button.setAttribute('aria-expanded', open)
    $('span', button).textContent = open ? 'Show fewer features' : 'See all features'
    $('.moreFeatures', card).hidden = !open
  }
  function select(i, manual = false) {
    // Keep a tapped card under the pointer when an earlier card collapses on a phone.
    const pin = cards[i]
    const shift =
      i > current && !$('.moreFeatures', cards[current]).hidden && matchMedia('(max-width:740px)').matches
    const before = shift ? pin.getBoundingClientRect().top : 0
    current = i
    if(manual)rememberPackage($('[data-category][aria-pressed=true]')?.dataset.key||'design',i)
    cards.forEach((card, index) => {
      const active = i === index
      card.classList.toggle('chosen', active)
      $('input', card).checked = active
      const button = $('[data-plan-enquiry]', card)
      button.classList.toggle('primary', active)
      button.classList.toggle('outline', !active)
      if (!active) expand(card, false)
    })
    if (shift) window.scrollBy({ top: pin.getBoundingClientRect().top - before, behavior: 'instant' })
    const group = service()
    $('#shareFeedback').replaceChildren()
    $('#comparison').dataset.selected = String(i)
    $('#choiceHeading').textContent = group.label + ' · ' + group.names[i] + ' · ' + invoice(i)
    $('#choiceGuide').textContent =
      group.service === 'web'
        ? 'Design subscription. Domain, hosting and provider fees are separate.'
        : 'Optional extras include website design, mailbox setup and migration assistance.'
    if (manual) feedback.textContent = service().names[i] + ' selected. ' + invoice(i) + '.'
  }
  function compare() {
    const group = service()
    const table = $('#comparison table')
    all('thead th', table)
      .slice(1)
      .forEach((th, i) => (th.textContent = group.names[i]))
    const cost = annual() ? 'Annual bill' : 'Monthly bill'
    const key=$('[data-category][aria-pressed=true]')?.dataset.key||'design'
    const prices=data.cart.plans[key]
    const rows = [[cost, ...group.names.map((_, i) => currency(total(i)))],
      ['Annual saving',...group.names.map((_,i)=>currency(group.monthly[i]*12-group.annual[i]))],
      ['Annual renewal',...group.names.map((_,i)=>prices?.disabled?.[i]?'Unavailable':currency(prices?.renewal?.[i]??group.annual[i]))],...group.rows]
    const diff = $('.diffOnly').getAttribute('aria-pressed') === 'true'
    $('tbody', table).replaceChildren(
      ...rows
        .filter((row) => !diff || new Set(row.slice(1)).size > 1)
        .map(([key, ...values]) => {
          const tr = document.createElement('tr')
          const th = document.createElement('th')
          th.scope = 'row'
          th.textContent = key
          tr.append(th)
          values.forEach((value, i) => {
            const cell = tr.insertCell()
            cell.textContent = value
            cell.dataset.plan = group.names[i]
          })
          return tr
        }),
    )
  }
  const featureHelp = {
    Security:
      'An SSL certificate lets browsers connect over HTTPS. Confirm which domains and subdomains are covered.',
    Backups:
      'The interval is the time between scheduled copies. Ask how long copies are kept and what a restore costs.',
    'Control panel': 'Use cPanel to manage files, databases, mailboxes and DNS for a hosting account.',
    'Site setup':
      'Staging is a separate copy of your website where you can test changes before publishing them.',
    'WordPress care':
      'Confirm who reviews plugin compatibility and restores a working copy after a failed update.',
    'Resource limits': 'CPU and memory are shared by the sites running in one hosting account.',
    Access: 'Separate cPanel logins let clients manage their own sites without sharing your credentials.',
    Optimisation:
      'Descriptive titles and page summaries help people decide which page to visit in search results.',
    Care: 'Agree on the size of an edit, who supplies the content and whether unused edits carry over.',
    Revisions: 'Group feedback for each design round. New functionality may require a separate estimate.',
  }
  function update() {
    const group = service()
    if ($('#domainCarry')) $('#domainCarry').hidden = !carry || group.service !== 'host'
    $('#rateGuide').textContent = group.intro
    const save = Math.min(...group.monthly.map((n, i) => 100 * (1 - group.annual[i] / (12 * n))))
    $('.yearBadge').textContent =
      'Save ' + (Math.floor(save * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 1 }) + '%'
    const design = group.service === 'web'
    cards.forEach((card, i) => {
      $('h3', card).textContent = group.names[i]
      $('.tierTag', card).textContent = group.tag[i]
      $('.cost strong', card).textContent = currency(total(i) / (annual() ? 12 : 1))
      const difference = group.monthly[i] * 12 - group.annual[i]
      const badge = $('.invoiceRow small', card)
      badge.textContent = 'Save ' + currency(difference)
      badge.hidden = !annual() || difference <= 0
      $('.invoice', card).textContent = invoice(i)
      const planKey=$('[data-category][aria-pressed=true]')?.dataset.key||'design'
      const currentPlan=data.cart.plans[planKey]
      const buy=$('[data-cart-plan]',card)
      const allowed=data.cart.setupTerms
      buy.disabled=!!currentPlan?.disabled?.[i]||!!allowed&&!allowed.includes(annual()?'annual':'monthly')
      buy.title=buy.disabled?'Temporarily unavailable':annual()?'Annual renewal · '+currency(currentPlan.renewal?.[i]??group.annual[i]):'Monthly renewal · '+currency(group.monthly[i])
      $('[data-plan-enquiry] span', card).textContent = 'Enquire about ' + group.names[i]
      $('.tierSubtitle', card).textContent = design ? 'Website scope' : 'Plan resources'
      all('.tierMain li', card).forEach((el, j) => {
        const title = group.rows[j + 2][0]
        $('em', el).textContent = title
        const hint = $('.featureHelp', el)
        hint.hidden = !featureHelp[title]
        hint.dataset.tip = featureHelp[title] || ''
        hint.setAttribute('aria-label', 'About ' + title)
        $('b', el).textContent = group.rows[j + 2][i + 1]
      })
      all('.capacityPair div', card).forEach((cell, j) => {
        $('small', cell).textContent = group.rows[j][0]
        $('b', cell).textContent = group.rows[j][i + 1]
      })
      $('.fitText', card).textContent = (
        design
          ? [
              'A single service, one clear offer and a contact route.',
              'Several service pages with recurring content changes.',
              'A catalogue with products, variants and a checkout plan.',
            ]
          : [
              'A focused site with modest content and a small team.',
              'An expanding site with more files, editors or mailboxes.',
              'Larger projects that need a workload review before launch.',
            ]
      )[i]
      $('.extraText', card).textContent = design
        ? 'Confirm copywriting, licences and new integrations separately.'
        : 'Confirm CPU, bandwidth, backup history and renewal terms before ordering.'
      all('dl div', card).forEach((el, j) => {
        $('dt', el).textContent = group.rows[8 + j][0]
        $('dd', el).textContent = group.rows[8 + j][i + 1]
      })
    })
    select(current)
    compare()
    feedback.textContent =
      group.label +
      ' · ' +
      (annual() ? 'Annual' : 'Monthly') +
      '. ' +
      group.names.map((name, i) => name + ' ' + invoice(i)).join('. ')
  }
  cards.forEach((card, i) => {
    $('.tierRepeat', card).onclick = () => $('[data-plan-enquiry]', card).click()
    const radio = $('input', card)
    radio.addEventListener('change', () => select(i, true))
    radio.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return
      event.preventDefault()
      const step = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1
      const next = (i + step + cards.length) % cards.length
      select(next, true)
      $('input', cards[next]).focus({ preventScroll: true })
      cards[next].scrollIntoView({ block: 'nearest' })
    })
    card.addEventListener('click', (event) => {
      if (event.target.closest('button,label,dl,input') || window.getSelection()?.toString()) return
      radio.focus({ preventScroll: true })
      select(i, true)
    })
    $('.allFeatures', card).addEventListener('click', (event) => {
      const open = event.currentTarget.getAttribute('aria-expanded') === 'false'
      select(i, true)
      expand(card, open)
      const rect = event.currentTarget.getBoundingClientRect()
      if (rect.top < 90 || rect.bottom > innerHeight - 40)
        event.currentTarget.scrollIntoView({ block: 'center' })
    })
    $('[data-cart-plan]',card).onclick = () => {
      select(i,true)
      const key=$('[data-category][aria-pressed=true]')?.dataset.key || 'design'
      const domain=carry && service().service==='host' ? {domain:carry.name,choice:carry.owned?0:1} : {}
      addProject([{key,tier:i}],annual()?'annual':'monthly',domain)
    }
    $('[data-plan-enquiry]', card).addEventListener('click', () => {
      select(i, true)
      const group = service()
      const type = group.service === 'host' ? group.label + ' hosting' : group.label
      const billing = annual() ? 'Annual' : 'Monthly'
      const note =
        type +
        ' · ' +
        group.names[i] +
        ' · ' +
        billing +
        '\n' +
        (examplePricing ? 'Example budget · ' : 'Budget · ') +
        invoice(i) +
        '.\nPlease confirm the features, setup cost, taxes and renewal price.'
      prepare(group.service, note, group.names[i] + ' · ' + type,'Pricing')
      if (carry && group.service === 'host') {
        chooseValue($('#planDomain select'), carry.owned ? 1 : 2)
        form.elements.requestedDomain.value = carry.name
      }
    })
  })
  click('[data-period],[data-category]', (button) => {
    if (button.getAttribute('aria-pressed') === 'true') return
    press(button)
    if (button.hasAttribute('data-category')) {
      cards.forEach((card) => expand(card, false))
      resetFit()
    }
    update()
  })
  click('[data-match]', (button) => {
    $('[data-category][data-key="' + button.dataset.match + '"]', pricingRoot)?.click()
    const i = Number(button.dataset.option)
    select(i, true)
    expand(cards[i], false)
    $('input', cards[i]).focus({ preventScroll: true })
    cards[i].scrollIntoView({ block: 'start' })
  })
  click('#compareBtn', (button) => {
    const box = $('#comparison')
    button.setAttribute('aria-expanded', box.hidden)
    box.hidden = !box.hidden
    if (!box.hidden && button.getBoundingClientRect().top > innerHeight * 0.6)
      button.scrollIntoView({ block: 'start' })
  })
  function fitQuestions(group) {
    if (group.service === 'web')
      return [
        ['Main goal', 'A single offer', 'Business profile', 'Sell products'],
        ['Site size', ...group.rows[0].slice(1)],
        ['Regular changes', ...group.rows[4].slice(1)],
      ]
    return [group.rows[0], group.rows[1], ['Peak demand', 'Steady', 'Growing', 'Busy periods']]
  }
  const fit = $('#fitPanel'),
    advice = $('.fitAnswer p'),
    choose = $('#useFit')
  let suggested
  function resetFit() {
    const questions = fitQuestions(service())
    all('.fitLine').forEach((row, i) => {
      const [title, ...labels] = questions[i]
      $('strong', row).textContent = title
      $('[role=group]', row).setAttribute('aria-label', title)
      all('button', row).forEach((b, j) => {
        b.textContent = labels[j]
        b.setAttribute('aria-pressed', 'false')
      })
    })
    choose.disabled = true
    advice.textContent = 'Choose one answer in each row.'
  }
  click('[data-fit-open]', (b) => {
    fit.hidden = !fit.hidden
    b.setAttribute('aria-expanded', !fit.hidden)
    if (!fit.hidden) fit.scrollIntoView({ block: 'nearest' })
  })
  click('[data-fit-answer]', (b) => {
    press(b)
    const answers = all('[data-fit-answer][aria-pressed=true]', fit)
    if (answers.length < 3) {
      advice.textContent = answers.length + ' of 3 answered'
      return
    }
    suggested = Math.max(...answers.map((answer) => Number(answer.dataset.fitAnswer)))
    choose.disabled = false
    const g = service()
    advice.textContent =
      'Consider ' +
      g.names[suggested] +
      ' · ' +
      g.rows[0][suggested + 1] +
      ' · ' +
      g.rows[1][suggested + 1] +
      '. ' +
      (g.service === 'host'
        ? 'Check workload limits before ordering.'
        : 'Confirm scope beyond the listed limits.')
  })
  choose.onclick = () => {
    select(suggested, true)
    $('input', cards[suggested]).focus({ preventScroll: true })
    cards[suggested].scrollIntoView({ block: 'start' })
  }
  click('.diffOnly', (b) => {
    const only = b.getAttribute('aria-pressed') !== 'true'
    b.setAttribute('aria-pressed', only)
    $('span', b).textContent = only ? 'Show all rows' : 'Show differences only'
    compare()
  })
  // Sharing preserves the plan and billing period only, never the enquiry or domain.
  const parameters = new URLSearchParams(location.search)
  const linked = parameters.get('package')
  if (Object.hasOwn(plans, linked)) {
    const tab = all('[data-category]').find((b) => b.dataset.key === linked)
    if (tab) press(tab)
    const level = parameters.get('level')
    if (['0', '1', '2'].includes(level)) current = Number(level)
    if (parameters.get('term') === 'monthly') press($('[data-period="0"]'))
  }
  $('.sharePlan').onclick = () => {
    const url = new URL(location.pathname, location.origin)
    const key = Object.keys(plans).find((k) => plans[k] === service())
    url.search = new URLSearchParams({
      package: key,
      level: String(current),
      term: annual() ? 'annual' : 'monthly',
    })
    url.hash = pricingRoot.id
    copy(url.href, $('#shareFeedback'))
  }
  resetFit()
  update()
}
