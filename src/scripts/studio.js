// Keep floating hints above menus and outside card clipping boundaries.
{
  let activeHint, dismiss, owner, previous
  const hint = document.createElement('div')
  hint.id = 'studioHint'
  hint.role = 'tooltip'
  hint.hidden = true
  document.body.append(hint)
  function hideHint() {
    clearTimeout(dismiss)
    if (owner) {
      if (previous) owner.setAttribute('aria-describedby', previous)
      else owner.removeAttribute('aria-describedby')
    }
    activeHint = null
    owner = null
    hint.hidden = true
  }
  function showHint(node) {
    clearTimeout(dismiss)
    if (!node?.dataset.tip || node === owner) return
    hideHint()
    owner = node
    previous = node.getAttribute('aria-describedby')
    node.setAttribute('aria-describedby', [previous, hint.id].filter(Boolean).join(' '))
    hint.textContent = node.dataset.tip
    hint.hidden = false
    const r = node.getBoundingClientRect(),
      w = hint.offsetWidth,
      h = hint.offsetHeight
    const middle = r.left + r.width / 2
    const x = Math.max(10, Math.min(middle - w / 2, document.documentElement.clientWidth - w - 10))
    const below = r.top < h + 14
    hint.classList.toggle('under', below)
    hint.style.left = x + 'px'
    hint.style.top = (below ? r.bottom + 9 : r.top - h - 9) + 'px'
    hint.style.setProperty('--tip-x', Math.min(w - 12, Math.max(12, middle - x)) + 'px')
  }
  const target = (event) => event.target.closest('[data-tip]')
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return
    if (event.target === hint) clearTimeout(dismiss)
    else if (target(event)) showHint(target(event))
  })
  document.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'touch' || activeHint) return
    if ((target(event) === owner && owner) || event.target === hint) dismiss = setTimeout(hideHint, 150)
  })
  document.addEventListener('focusin', (event) => {
    if (target(event) && event.target.matches(':focus-visible')) showHint(target(event))
    else if (owner !== target(event)) hideHint()
  })
  document.addEventListener('focusout', (event) => {
    if (target(event) === owner) hideHint()
  })
  document.addEventListener('click', (event) => {
    const button = target(event)
    if (!button || !button.matches('.tipButton,#domainHint')) return hideHint()
    if (activeHint === button) return hideHint()
    showHint(button)
    activeHint = button
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideHint()
  })
  window.addEventListener('scroll', hideHint, { capture: true, passive: true })
  window.addEventListener('resize', hideHint)
}
{
  // Only visible decorative scenes need an animation clock.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) item.target.classList.toggle('art-away', !item.isIntersecting)
      },
      { rootMargin: '75px' },
    )
    all('.vx-scene,.vhArt,.blueprint').forEach((el) => observer.observe(el))
  }
  // Smooth native disclosure, including repeated reversals and the library's Expand all.
  const motions = new WeakMap()
  function disclose(node, open) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !node.animate) {
      node.open = open
      return
    }
    const height = node.getBoundingClientRect().height
    motions.get(node)?.cancel()
    node.open = true
    node.classList.toggle('folding', !open)
    const end = open ? node.getBoundingClientRect().height : $('summary', node).offsetHeight + 2
    const effect = node.animate([{ height: height + 'px' }, { height: end + 'px' }], {
      duration: 260,
      easing: 'cubic-bezier(.22,.75,.25,1)',
    })
    motions.set(node, effect)
    effect.onfinish = () => {
      node.open = open
      node.classList.remove('folding')
      motions.delete(node)
    }
  }
  click('.accordion details > summary', (button, event) => {
    event.preventDefault()
    const row = button.parentElement
    disclose(row, !row.open || row.classList.contains('folding'))
  })
  const expand = $('#expand')
  if (expand)
    expand.addEventListener('click', () => {
      const rows = all('.library details[data-cat]:not([hidden])')
      const state = rows.some((el) => !el.open || el.classList.contains('folding'))
      rows.forEach((el) => disclose(el, state))
    })
  click('[data-copy-list]', async (button) => {
    const box = button.closest('.essentials')
    const notes = all('label', box).map(
      (label) => ($('input', label).checked ? '✓ ' : '– ') + label.innerText.trim(),
    )
    await copy([$('h2', box).innerText, ...notes].join('\n'), $('[role=status]', box))
  })
  on('.essentials input', 'change', (el) => {
    const area = el.closest('.essentials')
    const total = all('input', area).length,
      count = all('input:checked', area).length
    $('progress', area).value = count
    $('output', area).textContent =
      count === total ? 'Ready for the next step' : count + ' of ' + total + ' ready'
    $('[role=status]', area).replaceChildren()
  })
  // Commission scenarios illustrate the agreed 30% rate, without recording a lead.
  const revenue = $('#refValue')
  if (revenue) {
    function recalc() {
      const amount = Number(revenue.value)
      $('#refQuote').textContent = money(amount)
      $('#refResult').textContent = money(amount * 0.3)
      revenue.style.setProperty('--portion', (100 * (amount - revenue.min)) / (revenue.max - revenue.min) + '%')
      $('#openEstimate').search = '?quote=' + amount
    }
    revenue.oninput = recalc
    recalc()
  }
  const proposal = Number(new URLSearchParams(location.search).get('quote'))
  if ($('#estimate') && Number.isInteger(proposal) && proposal >= 10000 && proposal <= 200000) {
    $('#estimate').elements.fee.value = proposal
  }
  on('[data-needs]', 'change', (el) => {
    const choice = el.closest('.fitScenario')
    const inputs = all('input', choice)
    const pick = inputs.map((i) => i.checked)
    const target = pick[2] ? 3 : pick[1] ? 2 : pick[0] ? 1 : 0
    circle(all('[data-outcome]', choice), target)
  })
  const termInputs = all('#domainBudget input')
  if (termInputs.length) {
    const calc = () => {
      const [first, renew, years] = termInputs.map((f) => f.valueAsNumber)
      const valid = termInputs.every((f) => f.value && f.validity.valid)
      $('#budgetTotal').textContent = valid ? money(first + renew * (years - 1)) : 'Check the amounts and years'
      $('#budgetDetail').textContent = valid
        ? 'Year one ' +
          money(first) +
          ' + ' +
          (years - 1) +
          ' renewal' +
          (years === 2 ? '' : 's') +
          ' at ' +
          money(renew)
        : 'Enter ₹0 to ₹1 crore and 2–10 whole years.'
    }
    termInputs.forEach((el) => (el.oninput = calc))
    calc()
  }
}

click('[data-milestone]', (button) => {
  press(button)
  circle(all('.stagePanels article'), Number(button.dataset.milestone))
})

const access = $('#userAccess')
if (access) {
  const panel = $('#user-access')
  const setOpen = (open) => {
    panel.hidden = !open
    access.setAttribute('aria-expanded', String(open))
    if (open) {
      panel.focus({ preventScroll: true })
      panel.scrollIntoView({ block: 'nearest' })
    }
  }
  access.onclick = () => setOpen(panel.hidden)
  panel.onkeydown = (event) => {
    if (event.key === 'Escape') {
      setOpen(false)
      access.focus()
    }
  }
  if (location.hash === '#user-access') setOpen(true)
}
