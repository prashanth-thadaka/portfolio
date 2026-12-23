// Disclosure navigation. Hover is optional, click and keyboard work independently.
;(() => {
  const header = $('.bar')
  const nav = $('#navigation')
  const toggle = $('.burger')
  const narrow = matchMedia('(max-width: 1080px)')
  const canHover = matchMedia('(hover: hover) and (pointer: fine)')
  const triggers = all('button.navbtn', nav)
  const topLevel = all('.navbtn', nav)
  let timer, active, preview
  const drawerOpen = () => toggle.getAttribute('aria-expanded') === 'true'
  const clear = () => clearTimeout(timer)
  // Centre the panel on its trigger while keeping it inside the header margins.
  function alignPanel() {
    if (!active || narrow.matches) return
    const panel = active.nextElementSibling
    const row = panel.offsetParent.getBoundingClientRect()
    const button = active.getBoundingClientRect()
    const center = button.left - row.left + button.width / 2
    const left = Math.max(0, Math.min(center - panel.offsetWidth / 2, row.width - panel.offsetWidth))
    panel.style.left = Math.round(left) + 'px'
  }
  window.addEventListener('resize', alignPanel)
  document.fonts.ready.then(alignPanel)
  function display(trigger = null, hovering = false) {
    clear()
    active = trigger
    preview = hovering
    for (const button of triggers) {
      const shown = button === trigger
      button.setAttribute('aria-expanded', String(shown))
      button.nextElementSibling.hidden = !shown
    }
    alignPanel()
  }
  function drawer(open) {
    display()
    toggle.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('visible', open)
    if (open) {
      nav.scrollTop = 0
      topLevel[0].focus({ preventScroll: true })
    }
  }
  function close() {
    if (drawerOpen()) drawer(false)
    else display()
  }
  toggle.addEventListener('click', () => drawer(!drawerOpen()))
  narrow.addEventListener('change', close)
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) close()
  })
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) close()
  })
  document.addEventListener('focusin', (event) => {
    if (!header.contains(event.target)) close()
    else if (active && !active.parentElement.contains(event.target)) display()
  })
  for (const trigger of triggers) {
    const pane = trigger.nextElementSibling
    trigger.addEventListener('click', () => {
      const open = trigger !== active || preview
      display(open ? trigger : null)
      if (open && narrow.matches) {
        const offset = trigger.getBoundingClientRect().top - nav.getBoundingClientRect().top
        if (offset < 0 || offset > nav.clientHeight * 0.38) nav.scrollTop += offset - 10
      }
    })
    trigger.addEventListener('pointerenter', (event) => {
      if (narrow.matches || !canHover.matches || event.pointerType !== 'mouse') return
      clear()
      if (active === trigger || active?.nextElementSibling.contains(document.activeElement)) return
      timer = setTimeout(() => display(trigger, true), active ? 135 : 115)
    })
    trigger.addEventListener('pointerleave', () => {
      clear()
      if (preview) timer = setTimeout(() => display(), 235)
    })
    pane.addEventListener('pointerenter', clear)
    pane.addEventListener('pointerleave', () => {
      if (preview) timer = setTimeout(() => display(), 220)
    })
    pane.addEventListener('focusin', () => {
      clear()
      preview = false
    })
  }
  for (const link of topLevel.filter((item) => item.matches('a'))) {
    link.addEventListener('pointerenter', () => {
      if (active && !active.nextElementSibling.contains(document.activeElement)) display()
    })
  }
  function cycle(items, item, direction) {
    return items[(items.indexOf(item) + direction + items.length) % items.length]
  }
  document.addEventListener('keydown', (event) => {
    const { key, target } = event
    if (key === 'Escape' && (active || drawerOpen())) {
      event.preventDefault()
      const restore = active || toggle
      const shouldFocus = !preview || nav.contains(document.activeElement)
      if (active) display()
      else drawer(false)
      if (shouldFocus) restore.focus({ preventScroll: true })
      return
    }
    if (key === 'Tab' && drawerOpen()) {
      const last = all('a,button', nav)
        .filter((el) => el.getClientRects().length)
        .at(-1)
      if (
        target === toggle ||
        (event.shiftKey && target === topLevel[0]) ||
        (!event.shiftKey && target === last)
      ) {
        event.preventDefault()
        ;(target === toggle ? (event.shiftKey ? last : topLevel[0]) : toggle).focus()
      }
      return
    }
    if (!nav.contains(target) || event.altKey || event.metaKey || event.ctrlKey) return
    const pane = target.closest('.flyout')
    const horizontal = key === 'ArrowRight' || key === 'ArrowLeft'
    if (horizontal && !narrow.matches && (pane || topLevel.includes(target))) {
      event.preventDefault()
      const next = cycle(topLevel, pane ? active : target, key === 'ArrowRight' ? 1 : -1)
      const keepOpen = !!active
      next.focus()
      if (keepOpen && triggers.includes(next)) display(next)
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return
    const up = key === 'ArrowUp'
    event.preventDefault()
    if (pane) {
      const links = all('a', pane)
      const next =
        key === 'Home' ? links[0] : key === 'End' ? links.at(-1) : cycle(links, target, up ? -1 : 1)
      next.focus()
    } else if (key === 'Home' || key === 'End') {
      const visible = topLevel.filter((item) => item.getClientRects().length)
      visible.at(key === 'Home' ? 0 : -1)?.focus()
    } else if (triggers.includes(target)) {
      display(target)
      const links = all('a', target.nextElementSibling)
      links[up ? links.length - 1 : 0].focus()
    }
  })
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 40), {
    passive: true,
  })
})()

// Keep all links available without scripting and collapse long lists on phones.
;(() => {
  const compact = matchMedia('(max-width: 680px)')
  const headings = all('.footerNav h3 button')
  function change(button, expanded) {
    button.setAttribute('aria-expanded', String(expanded))
    document.getElementById(button.getAttribute('aria-controls')).hidden = !expanded
  }
  function layout() {
    for (const button of headings) {
      button.hidden = !compact.matches
      button.previousElementSibling.hidden = compact.matches
      const list = document.getElementById(button.getAttribute('aria-controls'))
      change(button, !compact.matches || list.contains(document.activeElement))
    }
  }
  headings.forEach(button => button.onclick = () => change(button, button.getAttribute('aria-expanded') !== 'true'))
  compact.addEventListener('change', layout)
  layout()
})()
