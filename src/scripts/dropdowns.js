// Upgrade native select elements while keeping the form's value and change events.
const selects = new WeakMap()
let openList = null
let serial = 0

function makePicker(select) {
  if (select.closest('#basketDomain')) return
  const label = select.closest('label')
  const name = label.firstChild.textContent.trim()
  const id = 'choice-' + ++serial
  const container = document.createElement('div')
  const searchable = select.options.length > 7
  container.className = 'picker' + (label.classList.contains('full') ? ' full' : '')
  label.before(container)
  container.innerHTML = `<label for="${id}" id="${id}-name"></label>
    <div class="pickFace">
      <input id="${id}" role="combobox" type="text" autocomplete="off" spellcheck="false"
       aria-controls="${id}-list" aria-expanded="false" aria-haspopup="listbox"
       aria-autocomplete="${searchable ? 'list' : 'none'}" readonly>
      <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
    </div>
    <div class="pickPop" hidden>
      <ul role="listbox" aria-labelledby="${id}-name" id="${id}-list"></ul>
      <div role="status" class="noChoices" hidden>No matches. Try another word.</div>
    </div>`
  $('label', container).textContent = name
  const input = $('input', container),
    pop = $('.pickPop', container),
    list = $('ul', pop)
  const message = $('.noChoices', pop)
  select.hidden = true
  select.setAttribute('aria-label', name)
  container.append(select)
  label.remove()
  let cursor = select.selectedIndex
  const items = Array.from(select.options, (o, i) => {
    const el = document.createElement('li')
    el.textContent = o.text
    el.id = id + '-item-' + i
    el.setAttribute('role', 'option')
    el.addEventListener('pointerdown', (event) => event.preventDefault())
    el.onclick = () => choose(i)
    list.append(el)
    return el
  })
  function reflect() {
    input.value = select.selectedOptions[0]?.text || ''
    items.forEach((item, i) => item.setAttribute('aria-selected', i === select.selectedIndex))
  }
  function move(i) {
    cursor = i
    items.forEach((item, index) => item.classList.toggle('marked', index === i))
    if (i < 0) {
      input.removeAttribute('aria-activedescendant')
      return
    }
    input.setAttribute('aria-activedescendant', items[i].id)
    const top = items[i].offsetTop
    if (top < list.scrollTop) list.scrollTop = top
    if (top + items[i].offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + items[i].offsetHeight - list.clientHeight
  }
  function place() {
    const rect = input.getBoundingClientRect()
    const scope = input.closest('dialog')?.getBoundingClientRect()
    const bottom = Math.min(window.visualViewport?.height || innerHeight, scope?.bottom || innerHeight)
    const top = Math.max(scope ? scope.top + 78 : 78, 0)
    let below = bottom - rect.bottom,
      above = rect.top - top
    const flip = below < 240 && above > below
    pop.classList.toggle('above', flip)
    if (flip) pop.style.setProperty('--pick-offset', rect.top - container.getBoundingClientRect().top - 6 + 'px')
    list.style.maxHeight = Math.max(104, Math.min(260, (flip ? above : below) - 22)) + 'px'
  }
  function open() {
    if (openList) openList.close()
    openList = { close, place, container }
    container.classList.add('choosing')
    pop.hidden = false
    input.setAttribute('aria-expanded', 'true')
    items.forEach((item) => (item.hidden = false))
    message.hidden = true
    place()
    move(select.selectedIndex)
    if (searchable) {
      input.readOnly = false
      input.placeholder = 'Search ' + select.options.length + ' options'
      input.value = ''
    }
  }
  function close() {
    pop.hidden = true
    input.readOnly = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    container.classList.remove('choosing')
    openList = null
    reflect()
  }
  function choose(i) {
    if (i < 0 || items[i]?.hidden) return
    select.selectedIndex = i
    close()
    input.focus({ preventScroll: true })
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
  input.addEventListener('click', () => (pop.hidden ? open() : !searchable && close()))
  input.addEventListener('blur', () => {
    if (!pop.hidden) close()
  })
  input.addEventListener('input', () => {
    const value = input.value.trim().toLowerCase()
    items.forEach((el) => (el.hidden = !el.textContent.toLowerCase().includes(value)))
    const index = items.findIndex((el) => !el.hidden)
    message.hidden = index !== -1
    move(index)
  })
  input.addEventListener('keydown', (event) => {
    const k = event.key
    if (k === 'Tab') {
      if (!pop.hidden) close()
      return
    }
    if (k === 'ArrowUp' && event.altKey && !pop.hidden) {
      event.preventDefault()
      close()
      return
    }
    if (k === 'Escape' && !pop.hidden) {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (k === 'Enter' || (k === ' ' && (!searchable || pop.hidden))) {
      event.preventDefault()
      if (pop.hidden) open()
      else choose(cursor)
      return
    }
    if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(k)) {
      event.preventDefault()
      if (pop.hidden) open()
      const visible = items.map((el, i) => (el.hidden ? -1 : i)).filter((i) => i !== -1)
      const spot = visible.indexOf(cursor)
      if (visible.length)
        move(
          visible[
            k === 'Home'
              ? 0
              : k === 'End'
                ? visible.length - 1
                : Math.max(0, Math.min(visible.length - 1, spot + (k === 'ArrowDown' ? 1 : -1)))
          ],
        )
    } else if (k.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (pop.hidden) open()
      if (!searchable) {
        const index = items.findIndex((item) => item.textContent.toLowerCase().startsWith(k.toLowerCase()))
        if (index >= 0) move(index)
      }
    }
  })
  selects.set(select, reflect)
  select.addEventListener('change', reflect)
  reflect()
}

document.addEventListener('pointerdown', (e) => {
  if (openList && !openList.container.contains(e.target)) openList.close()
})
window.visualViewport?.addEventListener('resize', () => openList?.place())
window.addEventListener('resize', () => openList?.place())
all('select').forEach(makePicker)
