for (const block of all('.reader')) {
  const buttons = all('[data-read]', block),
    sheets = all('.readerSheet article', block)
  function pick(index) {
    press(buttons[index])
    circle(sheets, index)
  }
  click('[data-read]', (b) => pick(Number(b.dataset.read)), block)
  click(
    '[data-next]',
    (b) => {
      const i = Number(b.dataset.next)
      pick(i)
      const h = $('h3', sheets[i])
      h.tabIndex = -1
      h.focus({ preventScroll: true })
      if (h.getBoundingClientRect().top < 86) sheets[i].scrollIntoView({ block: 'start' })
    },
    block,
  )
}
for (const box of all('[data-prep]')) {
  const key = 'vh-prep-1-' + box.dataset.prep
  const inputs = all('input', box)
  try {
    const saved = localStorage.getItem(key) || ''
    inputs.forEach((el, i) => (el.checked = saved[i] === '1'))
  } catch {}
  function update() {
    const n = inputs.filter((el) => el.checked).length
    $('output', box).textContent = n + ' of ' + inputs.length + ' complete'
    $('progress', box).value = n
    $('button', box).disabled = !n
    try {
      localStorage.setItem(key, inputs.map((el) => Number(el.checked)).join(''))
    } catch {
      $('output', box).textContent += ' · Saved for this visit only'
    }
  }
  box.addEventListener('change', update)
  $('button', box).onclick = () => {
    inputs.forEach((el) => (el.checked = false))
    update()
    inputs[0].focus()
  }
  update()
}
const serviceChoice = $('#introService')
if (serviceChoice) {
  const text = $('#introText'),
    feedback = $('.permissionDraft [role=status]:not(.noChoices)')
  function updateDraft() {
    feedback.textContent = ''
    text.textContent = `You mentioned you were looking into ${serviceChoice.value}. May I share your name, email and a short description of what you need with Veehoster? Their team can contact you directly. I may earn a referral commission if you go ahead.`
  }
  serviceChoice.addEventListener('change', updateDraft)
  click('#copyIntro', () => copy(text.textContent, feedback))
  updateDraft()
}

const tour = $('#tour.cpTour')
if (tour) {
  const pages = all('.cpGuide article', tour)
  const lookup = $('.cpLookup', tour),
    input = $('input', lookup),
    list = $('#cpResults', lookup)
  const status = $('.cpStatus', tour),
    menu = $('#cpMenu', tour),
    toggle = $('#cpMenuButton', tour)
  const groups = all('.cpGroup', tour),
    expand = $('[data-expand]', tour)
  const index = all('[data-result]', list).map((button, i) => {
    const page = pages[i]
    return {
      button,
      name: [button.querySelector('span').firstChild.textContent, page.id.slice(3)].join(' ').toLowerCase(),
      title: $('h3', page).textContent.toLowerCase(),
      body: page.textContent.toLowerCase(),
    }
  })
  let active = -1
  function showMenu(open) {
    toggle.setAttribute('aria-expanded', open)
    menu.classList.toggle('cpOpen', open)
  }
  toggle.onclick = () => showMenu(toggle.getAttribute('aria-expanded') === 'false')
  menu.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && toggle.offsetWidth) {
      showMenu(false)
      toggle.focus()
    }
  })
  function setExpand() {
    const open = groups.every((g) => g.open)
    expand.textContent = open ? 'Collapse all' : 'Expand all'
    expand.setAttribute('aria-expanded', open)
  }
  for (const group of groups) group.addEventListener('toggle', setExpand)
  expand.onclick = () => {
    const state = !groups.every((g) => g.open)
    for (const g of groups) g.open = state
    setExpand()
  }
  function choose(i, move = true) {
    const page = pages[i]
    active = i
    $('[data-cp-copylink] span', tour).textContent = 'Copy link'
    showMenu(false)
    list.hidden = true
    input.value = ''
    status.textContent = ''
    $('#cpDirectory', tour).hidden = !!page
    $('#cpTasks', tour).hidden = !page
    $('#cpHomeInfo', tour).hidden = !!page
    $('#cpRelated', tour).hidden = !page
    circle(pages, i)
    const match = all('[data-guide]', menu).find((b) => page?.id === 'cp-' + b.dataset.guide)
    for (const b of all('button', menu)) b.removeAttribute('aria-current')
    ;(match || $('[data-tools]', menu)).setAttribute('aria-current', 'page')
    if (page) {
      const related = $('[data-related]', tour)
      related.replaceChildren()
      pages.forEach((other, n) => {
        if (other === page || other.dataset.group !== page.dataset.group) return
        const button = document.createElement('button')
        button.textContent = $('h3', other).textContent
        button.onclick = () => choose(n)
        related.append(button)
      })
    }
    if (move) {
      const heading = page ? $('h3', page) : $('#cpDirectory h3', tour)
      heading.focus({ preventScroll: true })
      const frame = $('.cpWindow', tour)
      if (frame.getBoundingClientRect().top < 80 || frame.getBoundingClientRect().top > 155)
        frame.scrollIntoView({ block: 'start' })
      try {
        history.replaceState(history.state, '', page ? '#' + page.id : '#tour')
      } catch {}
    }
  }
  function follow() {
    const i = pages.findIndex((p) => '#' + p.id === location.hash)
    if (i >= 0) choose(i)
    else if (location.hash === '#tour' && active !== -1) choose(-1, false)
  }
  click('[data-guide]', (b) => choose(pages.findIndex((p) => p.id === 'cp-' + b.dataset.guide)), tour)
  click('[data-tools]', () => choose(-1), tour)
  let resetCopy
  click(
    '[data-cp-copylink]',
    async (b) => {
      const current = active
      await copy(location.href.split('#')[0] + '#' + pages[current].id, status)
      if (active !== current) {
        status.textContent = ''
        return
      }
      if ($('textarea', status)) return
      const label = $('span', b)
      label.textContent = 'Copied'
      clearTimeout(resetCopy)
      resetCopy = setTimeout(() => {
        label.textContent = 'Copy link'
      }, 2200)
    },
    tour,
  )
  function search() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let count = 0
    const ranked = index.map(({ button, name, title, body }) => {
      const scores = words.map((w) => (name.includes(w) ? 5 : title.includes(w) ? 3 : body.includes(w) ? 1 : 0))
      button.hidden = scores.includes(0)
      if (!button.hidden) count++
      return { button, score: scores.reduce((n, s) => n + s, 0) }
    })
    ranked.sort((a, b) => b.score - a.score)
    list.append(...ranked.map((x) => x.button))
    list.scrollTop = 0
    $('.cpResultCount', list).textContent = count
      ? count + (count === 1 ? ' guide' : ' guides')
      : 'No matching tools. Try “mail”, “DNS” or “backup”.'
    list.hidden = false
  }
  for (const ev of ['focus', 'click', 'input']) input.addEventListener(ev, search)
  click('[data-result]', (b) => choose(+b.dataset.result), list)
  lookup.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault()
      ev.stopPropagation()
      input.focus()
      list.hidden = true
    } else if (['ArrowDown', 'ArrowUp'].includes(ev.key)) {
      ev.preventDefault()
      if (list.hidden) search()
      const options = all('[data-result]:not([hidden])', list)
      const next = options.indexOf(ev.target) + (ev.key === 'ArrowDown' ? 1 : -1)
      if (next < 0) input.focus()
      else options[next]?.focus()
    } else if (ev.key === 'Enter' && ev.target === input) {
      ev.preventDefault()
      if (list.hidden) search()
      else $('[data-result]:not([hidden])', list)?.click()
    }
  })
  lookup.addEventListener('focusout', (ev) => {
    if (!lookup.contains(ev.relatedTarget)) list.hidden = true
  })
  document.addEventListener('click', (ev) => {
    if (!lookup.contains(ev.target)) list.hidden = true
  })
  document.addEventListener('keydown', (ev) => {
    if (
      ev.key !== '/' ||
      ev.altKey ||
      ev.ctrlKey ||
      ev.metaKey ||
      ev.target.closest('input,textarea,select,[contenteditable]') ||
      $('dialog[open]')
    )
      return
    const bounds = tour.getBoundingClientRect()
    if (bounds.top < innerHeight / 2 && bounds.bottom > innerHeight / 2) {
      ev.preventDefault()
      input.focus()
    }
  })
  window.addEventListener('hashchange', follow)
  follow()
}
