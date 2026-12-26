(()=>{
'use strict'
const data={"cart":{"examplePricing":true,"plans":{"shared":{"label":"Shared","service":"host","names":["Launch","Grow","Scale"],"monthly":[199,399,799],"annual":[1990,3990,7990],"features":[["1 website","5 GB","2 mailboxes"],["3 websites","15 GB","10 mailboxes"],["10 websites","40 GB","30 mailboxes"]]},"wordpress":{"label":"WordPress","service":"host","names":["Launch","Grow","Scale"],"monthly":[199,349,649],"annual":[1908,3348,6228],"features":[["1 WordPress site","15 GB SSD","2 mailboxes"],["3 WordPress sites","40 GB SSD","8 mailboxes"],["10 WordPress sites","100 GB SSD","20 mailboxes"]]},"business":{"label":"Business","service":"host","names":["Launch","Grow","Scale"],"monthly":[399,699,1199],"annual":[3828,6708,11508],"features":[["2 websites","40 GB SSD","10 mailboxes"],["8 websites","80 GB SSD","25 mailboxes"],["20 websites","160 GB SSD","50 mailboxes"]]},"reseller":{"label":"Agency","service":"host","names":["Launch","Grow","Scale"],"monthly":[699,1299,2199],"annual":[6708,12468,21108],"features":[["2 cPanel accounts","50 GB SSD","Managed setup"],["5 cPanel accounts","100 GB SSD","Managed setup"],["10 cPanel accounts","200 GB SSD","Managed setup"]]},"design":{"label":"Web Design","service":"web","names":["Launch","Business","Commerce"],"monthly":[1249,2499,4299],"annual":[11988,23988,41988]}},"extras":{"host":"Web Hosting","vps":"VPS & Cloud","email":"Email & Security","web":"Web Design","software":"Software Development","growth":"Digital Marketing","branding":"Branding & Creative","ai":"AI & Automation","domains":"Domains"},"topics":{"general":"General enquiry","domains":"Domain registration or transfer","host":"Web hosting","vps":"VPS & cloud","email":"Email & security","web":"Website development","software":"Software development","growth":"Digital marketing","branding":"Branding & creative","ai":"AI & automation","edu":"EduWebs · Education","impact":"ImpactWebs · Nonprofits","partners":"Partnership","portfolio":"Project walkthrough","careers":"Career interest","registration":"New hosting account","access":"Account access help","support":"Existing customer support"}},"preview":true,"mail":"info@veehoster.com","wa":"919640469666","services":{"host":"Web Hosting","vps":"VPS & Cloud","email":"Email & Security","web":"Web Design","software":"Software Development","growth":"Digital Marketing","branding":"Branding & Creative","ai":"AI & Automation","domains":"Domains"},"advisor":{"paths":[{"title":"Build a website","icon":"PanelsTopLeft","need":"What should people do on your site?","choices":[["Enquire about one offer","web","A single page can explain the offer, show proof and lead visitors to one enquiry form."],["Explore services and book","web","Use up to six pages for services, examples and a booking or enquiry form."],["Browse products","web","Show up to 40 products with filters and product enquiries. Live checkout is scoped separately."]],"detail":"What do you already have?","details":[["Starting from scratch","Shortlist a domain and budget for registration and hosting separately."],["I own a domain","Keep your registration and confirm who can change DNS records before launch. Hosting is separate."],["I have a live website","Map old addresses to new pages and test forms and email before switching the site."]]},{"title":"Host or move a website","icon":"Server","need":"What are you hosting?","choices":[["New websites","host","Start with the capacity you need today. Check storage and mailbox limits before ordering."],["Moving from another host","host","Check the included transfer limit. Keep your old hosting active until the new site and email pass testing."],["WordPress hosting","host","Compare update coverage and storage. Confirm plugin compatibility before moving a live site."]],"detail":"How many sites need hosting?","details":[["One website","Check the size of your files, database and email together."],["2–3 websites","Check the combined storage across your sites and allow space for growth."],["4–10 websites","If clients need separate control panels, compare agency hosting too."],["More than 10","List the busiest sites and their storage needs to check capacity and account separation."]]},{"title":"Set up a domain or email","icon":"Globe","need":"What would you like to set up?","choices":[["A new domain name","domains","Compare a few short names. We’ll confirm availability, first-year cost and renewal fees with the registrar."],["A domain transfer","domains","Check the expiry date, transfer eligibility and who controls DNS before moving the registration.","transfer"],["Business email","email","Count people who need inboxes and shared addresses that only need forwarding."]],"detail":"What needs to keep working?","details":[["Nothing is live yet","Pick a recovery address outside the new domain before setup."],["An existing website","Record where the site points and test it after the DNS change."],["Existing mailboxes","Preserve mail routing records and test sending and receiving before retiring old mailboxes."]]},{"title":"Reach more customers","icon":"ChartNoAxesCombined","need":"Where do you need help?","choices":[["Local search","growth","Start with your service area, business listing and a page that makes it easy to call or book."],["Paid campaigns","growth","Test one audience and one offer on a dedicated page. Agree on ad spend separately from management fees."],["Brand identity","branding","Start with your logo and a small set of colours and type styles for the places customers see first."]],"detail":"How will you judge progress?","details":[["More calls","Give mobile visitors a visible call button and track qualified calls."],["More appointments","Use a short booking form and measure confirmed appointments."],["More orders","Follow customers from product view to completed order and check where they leave."]]},{"title":"Improve a business process","icon":"Workflow","need":"What slows your team down?","choices":[["Tracking work in spreadsheets","software","Start with one shared record, clear editing permissions and a list of pending tasks."],["Repeating manual tasks","ai","Choose a frequent, predictable task. Keep an approval step for exceptions and measure time saved."],["Running a resource-heavy app","vps","Collect peak memory, CPU and storage use before sizing the server and planning backups."]],"detail":"What will the first release involve?","details":[["One team","Choose one owner to test the first workflow with sample records."],["Several departments","Map handoffs and access rights with a representative from each team."],["Customers or partners","Define what each external user can see and test account access before rollout."]]}],"plans":{"design":[{"name":"Web Design · Launch","cost":"Example annual bill · ₹11,988","scope":"1 landing page · Responsive layout"},{"name":"Web Design · Business","cost":"Example annual bill · ₹23,988","scope":"Up to 6 pages · Responsive design"},{"name":"Web Design · Commerce","cost":"Example annual bill · ₹41,988","scope":"Up to 12 pages · Storefront design"}],"shared":[{"name":"Shared · Launch","cost":"Example annual bill · ₹1,990","scope":"1 website · 5 GB"},{"name":"Shared · Grow","cost":"Example annual bill · ₹3,990","scope":"3 websites · 15 GB"},{"name":"Shared · Scale","cost":"Example annual bill · ₹7,990","scope":"10 websites · 40 GB"}],"wordpress":[{"name":"WordPress · Launch","cost":"Example annual bill · ₹1,908","scope":"1 WordPress site · 15 GB SSD"},{"name":"WordPress · Grow","cost":"Example annual bill · ₹3,348","scope":"3 WordPress sites · 40 GB SSD"},{"name":"WordPress · Scale","cost":"Example annual bill · ₹6,228","scope":"10 WordPress sites · 100 GB SSD"}]}}}
/*PUBLIC_BOOK*/
const $=(s,d=document)=>d.querySelector(s),all=(s,d=document)=>Array.from(d.querySelectorAll(s))
const on=(s,ev,fn,d=document)=>all(s,d).forEach(el=>el.addEventListener(ev,e=>fn(el,e)))
const click=(s,fn,d)=>on(s,'click',fn,d)
const press=el=>all('button[aria-pressed]',el.parentNode).forEach(b=>b.setAttribute('aria-pressed',b===el))
const reveal=(el,show)=>{el.hidden=!show}
const circle=(arr,active)=>arr.forEach((el,i)=>reveal(el,i===active))
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2})
const optionsList=$('#cartOptions')
for(const [key,plan] of Object.entries(data.cart.plans)){
 plan.names.forEach((name,tier)=>!plan.disabled?.[tier]&&optionsList.add(new Option(plan.label+(plan.service==='host'?' hosting':'')+' · '+name,key+':'+tier)))
}
for(const [key,name] of Object.entries(data.services))optionsList.add(new Option(name+' · Discuss scope',key))
$('#basketDomain select').add(new Option('Transfer my domain','Transfer my domain'))
$('#basketDomain select').add(new Option('Migrate my website','Migrate my website'))
// Upgrade native select elements while keeping the form's value and change events.
const selects = new WeakMap()
let openList = null
let serial = 0

function makePicker(select) {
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

function revealBrief(hash){
 if(document.querySelector('.partnerExtras') && hash){
   const detail=document.getElementById(hash.slice(1))?.closest('.partnerExtras details')
   if(detail)detail.open=true
 }
 if(!['#planner','#apply'].includes(hash))return
 const box=$(hash+' .briefDrawer')
 if(box)box.open=true
}
window.addEventListener('hashchange',()=>revealBrief(location.hash))
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(a)revealBrief(a.hash)
 if(e.target.closest('#applyMatch,#attachEstimate,#addAgenda'))revealBrief('#apply')
},true)
revealBrief(location.hash)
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

window.addEventListener('studio-picker',e=>{if(e.target.matches('select[data-enhance]'))makePicker(e.target)})
click('[data-cp]',b=>{press(b);circle(all('[data-cp-copy]'),+b.dataset.cp);$('#cpanel figure').dataset.active=b.dataset.cp})
// Local draft preparation. Only explicit submission in enquiry.js creates a CRM request.
const panel=$('#panel'),title=$('#panelTitle'),form=$('#compose form'),zoom=$('#zoom')
let origin,formRevision=0
function view(node,heading){
 openList?.close()
 for(const el of [$('#compose'),zoom,$('#requestReceipt'),$('#requestTrack'),$('#checkoutView'),$('#paymentView'),$('#findOrder'),$('#basketView'),$('#advisor')].filter(Boolean))el.hidden=node!==el
 title.textContent=heading
 panel.classList.toggle('big',node===zoom)
 if(!panel.open){origin=document.activeElement;panel.showModal()}
 panel.scrollTop=0;title.focus({preventScroll:true})
}
function close(){panel.close()}
$('#close').onclick=close
panel.onclose=()=>{openList?.close();zoom.firstElementChild.replaceChildren();if(origin?.isConnected)origin.focus({preventScroll:true})}
panel.onclick=e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
// A topic change should guide the next edit without overwriting the visitor's message.
const topicHints = {
  support: ['What went wrong?', 'Include the affected domain, what you saw and when it started.'],
  access: ['Where are you having trouble signing in?', 'Name the service and describe the error. Leave out passwords and codes.'],
  domains: ['Domain details', 'Which name would you like to register, transfer or renew?'],
  web: ['Website goals', 'What should visitors do on your site? Include any pages or features you need.'],
  growth: ['Marketing goals', 'Which customers do you want to reach, and what counts as a good enquiry?'],
  branding: ['Design brief', 'Which brand materials do you need and where will you use them?'],
  software: ['Software requirements', 'Who will use the software and what should they be able to do?'],
  ai: ['Workflow details', 'Which task takes time, and who reviews the result?'],
  email: ['Email requirements', 'How many mailboxes do you need? Mention any mail you want to move.'],
  vps: ['Server requirements', 'Describe your application, current resource usage and expected traffic.'],
  host: ['Hosting requirements', 'Tell us about your website, traffic and any migration needs.'],
  partners: ['Your introduction', 'How would you like to work with Veehoster?'],
  careers: ['Your experience', 'Include your area of interest and a public portfolio link.'],
  registration: ['Account setup', 'Which hosting plan and domain would you like to use?'],
  portfolio: ['Project walkthrough', 'Which type of project would you like to see?'],
}
function guideEnquiry(enquiry) {
  const label = $('[data-detail-label]', enquiry)
  if (!label) return
  const [caption, hint] = topicHints[enquiry.elements.service.value] || ['Project details', 'What would you like to achieve, and when?']
  label.textContent = caption
  enquiry.elements.details.placeholder = hint
}
on('.enquiry select[name=service]', 'change', el => guideEnquiry(el.form))
let planContext,requestSource='Website'
function prepare(key,note='',planTitle='',channel='Website'){
 requestSource=channel
 formRevision++
 form.elements.consent.checked=false
 $('[data-enquiry-status]',form).textContent=''
 activeCart=null
 form.elements.details.maxLength=1100
 form.elements.service.closest('.picker').hidden=false
 $('#orderReview').hidden=true
 $('#returnGuide').hidden=true
 planContext=planTitle?{key,note,planTitle}:null
 $('#planDomain').hidden=!planTitle||key!=='host'
 form.elements.service.value=key
 if(!form.elements.service.value)form.elements.service.value='general'
 selects.get(form.elements.service)?.()
 guideEnquiry(form)
 form.elements.details.value=note
 all('[aria-invalid]',form).forEach(i=>i.removeAttribute('aria-invalid'));all('.invalid',form).forEach(i=>i.textContent='')
 view($('#compose'),planTitle||({portfolio:'Request a walkthrough',careers:'Express your interest',partners:'Introduce yourself',support:'Prepare support request',access:'Get account access help',registration:'Request account setup'})[key]||'Discuss your project')
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-ask]');if(b)prepare(b.dataset.ask,b.dataset.note)})
on('.builder','submit',(f,ev)=>{
 ev.preventDefault()
 const lines=Array.from(new FormData(f),([name,val])=>name+' · '+val)
 if(f.dataset.key==='email'&&$('#mailHost').value.trim()){
   const address=parseDomain($('#mailHost').value)
   if(!address.valid){$('#mailHost').focus();return}
   lines.push('Mail domain · '+address.name)
 }
 lines.push(...[...notes.values()].filter(Boolean))
 prepare(f.dataset.key,lines.join('\n'))
})
const preset=new URLSearchParams(location.search).get('service'),inline=$('.contactPage form')
if(inline&&[...inline.elements.service.options].some(o=>o.value===preset)){
 inline.elements.service.value=preset
 selects.get(inline.elements.service)?.()
}
if(inline)guideEnquiry(inline)
const subject=f=>f.elements.service.value==='partners'?'Partner enquiry':f.elements.service.selectedOptions[0].text
const partnerLabel=f=>f.elements.service.value==='partners'
on('.enquiry','input',(f,ev)=>{const el=ev.target;if(el.hasAttribute('aria-invalid')){el.removeAttribute('aria-invalid');el.nextElementSibling.textContent=''}})
on('.enquiry','submit',(f,ev)=>{
 ev.preventDefault()
 const {person,reply,organisation,details,service}=f.elements
 let first
 function check(el,ok,msg){
  el.nextElementSibling.textContent=ok?'':msg;el.setAttribute('aria-invalid',!ok)
  if(!ok)first??=el
 }
 check(person,person.value.trim().length>1,'Enter your name.')
 const r=reply.value.trim()
 check(reply,reply.validity.valid&&r.includes('.'),'Enter a valid email address.')
 let domainNote=''
 if(f===form&&!$('#planDomain').hidden){
   const choice=$('#planDomain select')
   const entry=f.elements.requestedDomain
   domainNote='Domain · '+choice.value
   if(choice.selectedIndex){
     const result=parseDomain(entry.value,choice.selectedIndex===2?'.com':'')
     check(entry,result.valid,'Enter a domain with its extension, without an email address or path.')
     if(result.valid)domainNote+=' · '+result.name
   }
 }
 if(first){first.focus();return}
 if(f!==form)activeCart=null
 const role=f.querySelector('[name="Partnership type"]')?.value
 const kind=f===form && activeCart?'Please review the services in my cart.':partnerLabel(f)?'I’d like to discuss '+(role?'the '+role.toLowerCase()+' role':'a partnership')+'.':'I’m getting in touch about '+subject(f)+'.'
 if(!f.elements.consent.checked){f.elements.consent.reportValidity();return}
 submitEnquiry(f,[kind,details.value.trim(),domainNote,organisation.value.trim()].filter(Boolean).join('\n'))
})
async function copy(text,out){
 try{await navigator.clipboard.writeText(text);out.textContent='Copied to clipboard.'}
 catch{out.textContent='Select and copy the text below.';const box=document.createElement('textarea');box.readOnly=true;box.className='draft';box.value=text;out.append(box);box.select()}
}
let slide=0
function showImage(index){
 const slides=all('.preview').filter(s=>!s.hidden)
 slide=(index+slides.length)%slides.length
 const b=slides[slide],el=b.querySelector('img,svg').cloneNode(true)
 if(el.matches('svg')){el.classList.remove('offstage');el.querySelectorAll('[id]').forEach(n=>{const key=n.id;n.id='zoom-'+key;el.querySelectorAll('[fill],[filter],[stroke],[clip-path],[mask],[href]').forEach(v=>{for(const a of [...v.attributes])if(a.value.includes('#'+key))v.setAttribute(a.name,a.value.replace('#'+key,'#zoom-'+key))})})}
 zoom.firstElementChild.replaceChildren(el)
 if(b.dataset.review){
 const note=document.createElement('p');note.textContent=b.dataset.review
 zoom.firstElementChild.append(note)
 }
 view(zoom,b.dataset.title)
}
click('.preview',b=>showImage(all('.preview').filter(s=>!s.hidden).indexOf(b)))
$('#prev').onclick=()=>showImage(slide-1)
$('#next').onclick=()=>showImage(slide+1)
panel.addEventListener('keydown',e=>{if(!zoom.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showImage(slide+(e.key==='ArrowRight'?1:-1))}})
// Local suggestions, never availability claims
// Pure local formatting. No network or availability assumptions.
function parseDomain(input, extension=''){
  let raw=String(input).trim().toLowerCase()
  if(!raw)return {valid:false,error:'Enter a business name or a domain.'}
  if(raw.includes('@'))return {valid:false,error:'Enter the domain only. Leave out email addresses and login details.'}
  const url=/^https?:\/\//.test(raw)
  if(url&&extension)raw=raw.replace(/^https?:\/\//,'').split(/[/?#]/,1)[0]
  else raw=raw.replace(/^https?:\/\//,'').replace(/\/$/,'')
  raw=raw.replace(/^www\./,'').replace(/[\u3002\uff0e\uff61]/g,'.')
  const parts=raw.split('.')
  const root=parts.shift().trim().replace(/\s+/g,'-')
  const suffix=parts.length?'.'+parts.join('.'):extension
  const name=root+suffix
  const bad=error=>({valid:false,error})
  if(!root||root.length>63)return bad('Use 1 to 63 characters before the first dot.')
  if(!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(root))return bad('Use English letters, digits and internal hyphens. Ask us about names in other scripts.')
  if(!suffix)return bad('Include the ending, for example .in or .com.')
  if(!/^(\.[a-z]{2,63}|\.(co|org|net|ac|gov|edu|com|firm|gen|ind|res)\.[a-z]{2})$/.test(suffix))
    return bad('Use the main domain with its ending. Remove paths, extra dots and subdomains.')
  return {root,suffix,name,valid:true}
}

on('#planDomain select','change',el=>{
  $('#planDomainLabel').hidden=!el.selectedIndex
  $('#planDomainLabel span').textContent=el.selectedIndex===1?'Existing domain':'Preferred name'
  form.elements.requestedDomain.required=!!el.selectedIndex
  form.elements.requestedDomain.removeAttribute('aria-invalid')
  $('#planDomainError').textContent=''
})
on('#compose select[name=service]','change',el=>{
  if(!planContext)return
  const {key,planTitle,note}=planContext
  const match=el.value===key
  const details=form.elements.details
  // Never clear text that the visitor has edited.
  if(!match&&details.value===note)details.value=''
  if(match&&!details.value)details.value=note
  title.textContent=match?planTitle:'Discuss your project'
  $('#planDomain').hidden=!match||key!=='host'
})
function draftTools(tool,anchor,snapshot,apply){
  if(!anchor)return
  const box=document.createElement('details')
  box.className='vhDraft'
  box.innerHTML=`<summary>Save or resume on another device</summary>
    <p>Sign in to save these choices privately for seven days. Saving replaces your previous ${tool} draft. Prices and availability are checked again.</p>
    <div class="actions"><button class="link" type="button" data-draft="save">Save draft</button>
    <button class="link" type="button" data-draft="read">Resume draft</button>
    <button class="link" type="button" data-draft="forget">Delete saved draft</button></div><p role="status"></p>`
  anchor.after(box)
  let revision
  const note=$('[role=status]',box)
  const act=async action=>{
    const buttons=all('button',box)
    buttons.forEach(b=>b.disabled=true)
    try{
      if(revision===undefined&&action!=='read'){
        const current=await requestAPI('client-draft',{tool})
        revision=current.revision
        if(current.payload){note.textContent='A draft exists. Resume it or repeat your action to confirm.';return}
      }
      const result=await requestAPI('client-draft',{tool,action,revision,payload:action==='save'?snapshot():undefined})
      revision=result.revision
      if(action==='read'&&result.payload)apply(result.payload)
      note.textContent=action==='save'?'Saved for seven days.':action==='forget'?'Draft removed.':result.payload?'Draft restored. Review your choices.':'No current draft.'
    }catch(e){note.textContent=e.message}
    finally{buttons.forEach(b=>b.disabled=false)}
  }
  click('[data-draft]',b=>act(b.dataset.draft),box)
  if(new URLSearchParams(location.search).get('resume')===tool){
    box.open=true
    act('read').then(()=>box.scrollIntoView({block:'center'}))
  }
}

// A name is carried to hosting only at the visitor's request.
const carryKey='vee.domain.intent'
let carry
function useForHosting(name,owned){
 const target=$('#domainCarry')
 if(!target||!parseDomain(name).valid)return
 carry={name,owned}
 $('strong',target).textContent=name
 $('span',target).textContent=owned?'Existing domain':'Preferred domain'
 target.hidden=false
}
if($('#domainCarry')){
 try{
   const stored=JSON.parse(sessionStorage.getItem(carryKey))
   sessionStorage.removeItem(carryKey)
   if(stored&&Date.now()-stored.time<90000)useForHosting(stored.name,stored.owned===true)
 }catch{}
 click('#dropDomain',()=>{
   carry=null
   $('#domainCarry').hidden=true
   $('#planDomain select').selectedIndex=0
   $('#planDomain select').dispatchEvent(new Event('change',{bubbles:true}))
   form.elements.requestedDomain.value=''
   $('[data-period][aria-pressed=true]').focus()
 })
}
const domain=$('#domain')
if(domain){
 const results=$('#results'),options=all('[data-ending]'),opts=$('#allEndings')
 const selected=new Set(),hint=$('#domainHint'),error=$('#nameError'),status=$('#nameStatus')
 const modes=['Keep your registrar. Ask which DNS records should change and which email records should stay in place.',
   'Check renewal dates, the registrant contact and transfer eligibility first. Do not share transfer codes in a message.',
   'List the mailboxes you need and whether existing mail should move. Keep current DNS settings handy for a review.',
   'Find the expiry date in your provider account and ask for the full renewal price, taxes and billing term.']
 let own=false,choice='.com',group=0,match
 function showMore(state){
   opts.hidden=!state
   $('#extraEndings').setAttribute('aria-expanded',state)
 }
 click('#extraEndings',()=>showMore(opts.hidden))
 function mark(ext){
   choice=ext
   options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ending===ext))
   const active=options.find(b=>b.dataset.ending===ext)
   if(active&&opts.contains(active))showMore(true)
   const i=options.indexOf(active)
   if($('.suffixGuide')){
     const buttons=all('[data-suffix]')
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
     circle(all('.suffixTip p'),buttons[i]?i:buttons.length)
     $('.suffixTip a span').textContent='Try '+ext
     if(!buttons[i])$('.suffixTip a span').textContent='Return to search'
   }
 }
 let checkVersion=0
 function reset(){
   checkVersion++
   $('#addDomain').hidden=true
   results.hidden=error.hidden=true
   status.replaceChildren()
   domain.removeAttribute('aria-invalid')
   $('#eraseDomain').hidden=!domain.value
   match=null
 }
 domain.addEventListener('input',reset)
 click('#eraseDomain',()=>{domain.value='';reset();domain.focus()})
 function switchMode(state){
   own=state
   reset()
   $('#domainTitle').textContent=own?'Use your domain':'Find your domain'
   $('#domainLead').textContent=own?'Connect, transfer or renew.':'Check availability and compare names.'
   $('#ownDomain span').textContent=own?'Find a new name':'I already own a domain'
   domain.placeholder=own?'Your domain, e.g. example.in':'Business name or domain'
   $('.searchbox .btn span').textContent=own?'See options':'Search domains'
   $('.domainOpts .extensions').hidden=own
   hint.textContent=own?'Enter the domain only. Keep login details private.':'How checks work'
   showMore(!own&&options.slice(5).some(b=>b.dataset.ending===choice))
 }
 click('#ownDomain',()=>{switchMode(!own);domain.focus()})
 function ending(ext,immediate){
   if(own)switchMode(false)
   const searched=!!match
   const parsed=parseDomain(domain.value,ext)
   if(parsed.valid)domain.value=parsed.root+ext
   mark(ext)
   reset()
   if(searched&&immediate)search(false)
   if(immediate)domain.focus({preventScroll:true})
 }
 options.forEach(b=>b.addEventListener('click',()=>ending(b.dataset.ending,true)))
 click('[data-suffix]',b=>ending(options[+b.dataset.suffix].dataset.ending,false))
 click('.suffixTip a',()=>domain.focus({preventScroll:true}))
 let preferred
 function displayPreferred(name){
   const changed=name!==preferred
   preferred=name
   $('#primaryName').textContent=preferred
   $('.nameType').textContent=own?'Existing domain':selected.size?'Your first choice':'Searched name'
   $('#lookup').href='https://lookup.icann.org/en/lookup?name='+encodeURIComponent(preferred)
   if(!changed && !own && selected.size && $('#nameHelp').textContent)return
   const revision=++checkVersion
   const hint=$('#nameHelp'), add=$('#addDomain')
   add.hidden=true
   if(own || !selected.size){
     hint.textContent=own?'Review registration records or choose what needs to change.':'Select a name to check availability.'
     if(!own)preferred=''
     return
   }
   showAvailability(name,hint,add,()=>revision===checkVersion)
 }
 function updateSelected(focusIndex){
   displayPreferred(own?match.name:selected.has(preferred)?preferred:[...selected][0]||match.name)
   $('#preferredHelp').hidden=own||selected.size<2
   $('#withHosting').disabled=!own&&!selected.size
   const list=$('#pickedNames')
   list.replaceChildren()
   for(const name of selected){
     const chip=$('#nameTag').content.firstElementChild.cloneNode(true)
     const choice=$('input',chip)
     choice.checked=name===preferred
     choice.onchange=()=>{
       displayPreferred(name)
       status.textContent=name+' will be used for hosting and registration lookup.'
     }
     $('button',chip).setAttribute('aria-label','Remove '+name)
     $('span',chip).textContent=name
     $('button',chip).onclick=()=>{
       const index=Array.from(list.children).indexOf(chip)
       selected.delete(name)
       updateSelected(index)
     }
     list.append(chip)
   }
   for(const button of all('#alternatives button')){
     const chosen=selected.has(button.dataset.name)
     button.setAttribute('aria-pressed',chosen)
     button.disabled=!chosen&&selected.size>=5
   }
   $('#requestNames').disabled=!own&&!selected.size
   $('#copyNames').disabled=!selected.size
   $('#nameCount').textContent=own?'':selected.size===5?'5 selected. Remove one to add another.':selected.size+' of 5 selected'
   $('#requestNames span').textContent=own?'Discuss my domain':selected.size>1?'Check '+selected.size+' names with us':'Request a domain check'
   status.replaceChildren()
   if(focusIndex!==undefined){
     const next=list.children[focusIndex]||list.lastElementChild
     const focusTarget=next?$('button',next):$('#alternatives button')
     focusTarget?.focus()
   }
 }
 function suggestions(){
   const {root,suffix,name}=match
   const stem=root.slice(0,56).replace(/-+$/,'')
   const endings=options.map(b=>b.dataset.ending).filter(x=>x!==suffix)
   const other=endings.slice(0,5).map(s=>root+s)
   const names=[...new Set([name,...(group?['get'+stem,'my'+stem,stem+'hq',stem+'web',stem+'india'].map(x=>x+suffix):other)])]
   $('#alternatives').replaceChildren(...names.map(value=>{
     const b=$('#nameChoice').content.firstElementChild.cloneNode(true)
     b.dataset.name=value
     $('.suggestion',b).textContent=value
     b.onclick=()=>{
       if(selected.has(value))selected.delete(value)
       else if(selected.size<5)selected.add(value)
       updateSelected()
     }
     return b
   }))
   updateSelected()
 }
 click('[data-ideas]',b=>{press(b);group=+b.dataset.ideas;suggestions()})
 const task=$('#ownedName select')
 task.onchange=()=>$('#ownerHelp').textContent=modes[task.selectedIndex]
 function search(focus){
   const value=domain.value.trim()
   const raw=/^https?:\/\//i.test(value)?value.replace(/^https?:\/\//i,'').split(/[/?#]/,1)[0]:value
   const parsed=parseDomain(raw,own?'':choice)
   if(!parsed.valid){
     reset()
     error.textContent=parsed.error
     error.hidden=false
     domain.setAttribute('aria-invalid','true')
     domain.focus()
     return
   }
   const {name,suffix}=parsed
   domain.value=name
   if(!own)mark(suffix)
   $('#eraseDomain').hidden=false
   error.hidden=true
   domain.removeAttribute('aria-invalid')
   match=parsed
   selected.clear()
   selected.add(name)
   group=0
   press($('[data-ideas="0"]'))
   preferred=''
   $('#newName').hidden=own
   $('#ownedName').hidden=!own
   $('#copyNames').hidden=own
   task.onchange()
   suggestions()
   results.hidden=false
   if(focus){
     $('#primaryName').focus({preventScroll:true})
     if(results.getBoundingClientRect().bottom>innerHeight-24)results.scrollIntoView({block:'start'})
   }
 }
 draftTools('domain',$('#domainSearch'),()=>({name:parseDomain(domain.value.trim(),own?'':choice).name}),p=>{
   domain.value=p.name
   domain.dispatchEvent(new Event('input',{bubbles:true}))
   hint.textContent='Review the saved name and search again for availability.'
 })
 $('#domainSearch').onsubmit=e=>{e.preventDefault();search(true)}
 click('#copyName',()=>copy($('#primaryName').textContent,status))
 click('#copyNames',()=>copy([...selected].join('\n'),status))
 click('#requestNames',()=>{
   if(own)prepare('domains',task.value+' · '+match.name+'\nPlease confirm the next steps and costs.')
   else {
     const others=[...selected].filter(name=>name!==preferred)
     prepare('domains','Please confirm availability, first-year and renewal prices, taxes and eligibility.\nFirst choice: '+preferred+(others.length?'\nAlternatives: '+others.join(', '):''))
   }
 })
 click('#withHosting',()=>{
   const name=$('#primaryName').textContent
   if($('#domainCarry')){
     $('[data-key="shared"]').click()
     useForHosting(name,own)
     $('#hosting').scrollIntoView()
     $('#domainCarry').focus({preventScroll:true})
     return
   }
   try{
     sessionStorage.setItem(carryKey,JSON.stringify({name,owned:own,time:Date.now()}))
     location.assign($('#hostingDestination').href)
   }catch{
     prepare('host',(own?'Existing domain':'Preferred name')+' · '+name+'\nPlease help me choose hosting.')
   }
 })
}

click('[data-filter]',b=>{
 press(b)
 const i=+b.dataset.filter
 $('.catalog').className='catalog changing'+(i?' selection'+i:'')
 all('.service').forEach((s,j)=>reveal(s,i?s.dataset.group===b.textContent:j<6))
})
// Amounts are full invoices, in INR. Only the first invoice receives a preview discount.
function cartINR(n) {
  return '₹'+n.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
}
function validDomainRate(rate) {
  return Number.isSafeInteger(rate) && rate>0 && rate<=100000
}
// Keep estimates usable for enquiries even when sandbox payment is restricted.
function setupSelectionAllowed(catalog,cart){
  return !catalog.setupTerms || (catalog.setupTerms.includes(cart?.term)&&(cart.prepaid??1)===1&&
    cart.code===''&&cart.registration===undefined&&cart.items?.length===1&&cart.items[0]?.key==='shared')
}
function cartEstimate(catalog, cart, allowPreview = false) {
  const prepaid=cart?.prepaid??1
  const promotion=cart?.code&&catalog.promotion?.code===cart.code&&catalog.promotion.until>Date.now()?catalog.promotion:null
  if (!Array.isArray(cart?.items)||![1,2,3].includes(prepaid)||prepaid>1&&(cart?.term!=='annual'||!cart.items?.some?.(i=>catalog.plans[i?.key]?.service==='host')))return null
  if (!cart || !Array.isArray(cart.items) || !cart.items.length || cart.items.length > 10 ||
      !['monthly','annual'].includes(cart.term) ||
      (cart.code !== '' && !promotion && !(allowPreview && catalog.examplePricing && cart.code === 'PREVIEW10'))) return null
  const r=cart.registration
  if (r!==undefined && (!r || !['preview','sandbox','live'].includes(r.channel) ||
      typeof r.domain!=='string' || !/^[a-z0-9][a-z0-9-]{0,62}\.(?:co\.)?[a-z]{2,12}$/.test(r.domain) ||
      !validDomainRate(r.price) || !validDomainRate(r.renewal) || ![1,2,3].includes(r.years) ||
      !cart.items.some(item=>item?.key==='domains'))) return null
  const domainTotal=r?r.price+r.renewal*(r.years-1):0
  const seen = new Set(), lines = []
  let subtotal = 0, monthly = 0, recurring=0
  for (const item of cart.items) {
    if (!item || typeof item.key !== 'string') return null
    const {key,tier} = item
    const plan = Object.hasOwn(catalog.plans,key) && catalog.plans[key]
    const service = plan ? plan.service : key
    if (seen.has(service) || !Object.hasOwn(catalog.extras,service)) return null
    seen.add(service)
    if (plan) {
      if (!Number.isInteger(tier) || tier < 0 || tier >= plan.names.length) return null
      if(plan.disabled?.[tier]||promotion&&plan.blockPromo?.[tier])return null
      const years=service==='host'?prepaid:1
      subtotal += plan[cart.term][tier]*years
      recurring+=cart.term==='annual'?plan.renewal?.[tier]??plan.annual[tier]:plan.monthly[tier]
      monthly += plan.monthly[tier]
      lines.push({service,label:plan.label+(service==='host'?' hosting':'')+' · '+plan.names[tier]+(years>1?' · '+years+' years':''), price:plan[cart.term][tier]*years})
    } else {
      if (tier !== undefined) return null
      if (r && service==='domains')
        lines.push({service,label:r.domain+' · '+r.years+(r.years===1?' year':' years')+
          (r.channel==='live'?'':' · '+r.channel),price:domainTotal})
      else lines.push({service,label:catalog.extras[key],price:null})
    }
  }
  if (!subtotal && cart.code) return null
  const discount = cart.code ? Math.round(subtotal*(promotion?.percent||10))/100 : 0
  const first = subtotal-discount+domainTotal
  const saving = cart.term==='annual' ? prepaid>1?0:monthly*12-subtotal : 0
  const year = (cart.term==='annual' ? subtotal : subtotal*12)-discount+domainTotal
  const format = cartINR
  const summary = [
    ...lines.map(l=>l.label+' · '+(l.price===null?'Confirm price':format(l.price))),
    ...(r ? [
      'Registration request · '+format(r.price)+' first year · '+format(r.renewal)+' per additional year and renewal',
      'No reservation or auto-renewal. Owner confirmation required.',
    ] : []),
    ...(subtotal ? [
      (catalog.examplePricing?'Example prices · ':'')+cart.term+' billing',
      ...(discount ? [cart.code+' · −'+format(discount)+' on first invoice'] : []),
      'First invoice · '+format(first)+(prepaid>1?' · Hosting prepaid for '+prepaid+' years':' · First year · '+format(year)),
      (r?'Next package invoice · ':'Next invoice at current rates · ')+format(recurring)+' / '+(cart.term==='annual'?'year':'month'),
    ] : []),
    lines.some(l=>l.price===null)?'Unpriced items require confirmation before ordering.':'One-time payment including applicable taxes. Renewal prices are shown at current rates.',
  ].join('\n')
  return {lines,domainTotal,subtotal,recurring,discount,first,saving,year,summary}
}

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


// Use the same checkout panel and native buttons as the existing catalogue.
$('#cartBilling').insertAdjacentHTML('afterend',`<div id="termYears" hidden><small>Hosting term · prepaid, then renewed annually</small>
  <div class="picks" role="group" aria-label="Hosting years">${[1,2,3].map(n=>`<button type="button" data-prepaid="${n}">${n} year${n>1?'s':''}</button>`).join('')}</div></div>`)
click('[data-prepaid]',b=>{
  cart.prepaid=Number(b.dataset.prepaid)
  saveCart()
  renderCart()
})
if(data.cart.promotion&&!$('#cartPromo'))$('#cartBill').insertAdjacentHTML('beforebegin',
  '<details id="cartPromo"><summary>Promotion code</summary><div class="fields"><label>Code<input id="promoInput" maxlength="20"></label><button class="link" id="applyPromo" type="button">Apply code</button></div><p role="alert" id="promoError"></p></details>')
if(!data.cart.examplePricing&&$('.startingNote span')){
  $('.startingNote span').textContent='Web design and hosting use annual pricing. Confirm other service estimates before ordering.'
  for(const [type,sku] of [['web','design'],['host','shared']]){
    const plan=data.cart.plans[sku],prices=plan.annual.filter((n,i)=>!plan.disabled?.[i])
    const price=$('.service-'+type+' .startingPrice strong')
    if(price)price.textContent=prices.length?cartINR(Math.min(...prices)):'Ask for availability'
  }
}
const resource=$('#foot-faq')
if(resource){
  const root=resource.querySelector('a[href*="client-dashboard"]')?.getAttribute('href')?.split('client-dashboard')[0]??'/'
  for(const [path,title] of [['help','Help centre'],['status','Service status'],['why-veehoster','Before you order']]){
    const a=document.createElement('a')
    a.href=root+path+'/'+(location.protocol==='file:'?'index.html':'')
    a.textContent=title
    resource.append(a)
  }
}
const referralSlot='vee.partner.link'
function readCampaign(){try{return sessionStorage.getItem(referralSlot+'.campaign')||''}catch{return ''}}
function readReferral(){
  try{return sessionStorage.getItem(referralSlot)||''}catch{return ''}
}
const refCode=new URLSearchParams(location.search).get('ref')
if(/^VH-[0-9A-F]{12}$/.test(refCode||'')&&!readReferral()){
  try{
    sessionStorage.setItem(referralSlot,refCode)
    const campaign=new URLSearchParams(location.search).get('campaign')||''
    sessionStorage.setItem(referralSlot+'.campaign',/^[a-z0-9][a-z0-9_-]{0,29}$/.test(campaign)?campaign:'direct')
    requestAPI('partner-click',{partner:refCode,campaign:readCampaign()}).catch(()=>{})
  }catch{}
}
if(readReferral()){
  const message=document.createElement('p')
  message.className='note'
  message.textContent='Referred by '+readReferral()+' · Eligible purchases may earn a partner commission. '
  const remove=document.createElement('button')
  remove.className='link'
  remove.textContent='Remove attribution'
  remove.onclick=()=>{
    sessionStorage.removeItem(referralSlot)
    sessionStorage.removeItem(referralSlot+'.campaign')
    if(data.cart.promotion?.referrals&&cart.code===data.cart.promotion.code){cart.code='';saveCart();renderCart()}
    const url=new URL(location.href)
    url.searchParams.delete('ref')
    url.searchParams.delete('campaign')
    history.replaceState(null,'',url)
    message.remove()
  }
  message.append(remove)
  $('#cartNext').before(message)
}
if(data.cart.mode==='Maintenance'||data.cart.mode==='Staging'){
  const info=document.createElement('p')
  info.className='wrap note'
  info.textContent='Checkout is paused. Existing services, support and order status remain available.'
  $('main')?.prepend(info)
}
const helpQuery=$('#helpQuery')
if(helpQuery){
  const guides=all('[data-guide]')
  helpQuery.oninput=()=>{
    for(const el of guides)el.hidden=!el.textContent.toLowerCase().includes(helpQuery.value.trim().toLowerCase())
    const count=guides.filter(el=>!el.hidden).length
    $('#helpCount').textContent=count?count+' matching articles':'No matches. Try a shorter search or open a support ticket.'
  }
  const openGuide=()=>{
    const guide=guides.find(e=>'#'+e.id===location.hash)
    if(guide){helpQuery.value='';helpQuery.oninput();guide.open=true;guide.scrollIntoView();$('summary',guide).focus({preventScroll:true})}
  }
  helpQuery.oninput()
  openGuide()
  window.addEventListener('hashchange',openGuide)
  click('[data-vote]',async b=>{
    const area=b.parentElement,out=$('[role=status]',area)
    for(const v of all('button',area))v.disabled=true
    try{await requestAPI('help-vote',{article:b.closest('details').dataset.guide,helpful:b.dataset.vote==='yes'});out.textContent='Thanks for your feedback.'}
    catch{out.textContent='Feedback unavailable.';for(const v of all('button',area))v.disabled=false}
  })
}
const statusList=$('#serviceStatus'),proofList=$('#verifiedStories')
if(statusList||proofList){
  const add=(target,title,text)=>{
    const row=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p')
    h.textContent=title;p.textContent=text;row.append(h,p);target.append(row);return row
  }
  if(proofList){
    const target=$('#publishedOffers')
    for(const x of data.cart.offers||[]){
      const title=x.group+' · '+x.name
      const price=(x.monthly?cartINR(x.monthly)+' / month · ':'')+cartINR(x.annual)+' / year'+(x.renewal?' · Renewal '+cartINR(x.renewal)+' / year':'')
      const row=add(target,title,price+' · Confirm availability before ordering.')
      const ask=document.createElement('button')
      ask.className='link'
      ask.type='button'
      ask.textContent='Check availability'
      ask.setAttribute('aria-label','Check availability for '+title)
      ask.onclick=()=>prepare(({'Website maintenance':'web','SEO':'growth','Business email':'email','SSL':'email','Google Workspace':'email','Reseller hosting':'host'})[x.group]||'vps',
        title+' · '+price+'\nPlease confirm availability, service limits, setup and renewal charges.')
      row.append(ask)
    }
    for(const [key,d] of Object.entries(data.cart.domains||{}))add(target,'.'+key,'Register '+cartINR(d.first)+' · Renew '+cartINR(d.renewal)+' · Transfer '+cartINR(d.transfer)+' subject to eligibility')
    if(!target.children.length)target.textContent='Contact us to confirm product availability and current domain rates.'
  }
  requestAPI('public-service',{}).then(({services,events,stories})=>{
    if(statusList){
      statusList.replaceChildren()
      for(const name of services){
        const r=events.find(e=>e.service===name)
        add(statusList,name+' · '+(r?.state||'Unconfirmed'),r?r.message+' · '+new Date(r.recorded).toLocaleString('en-IN'):'No operator update has been published.')
      }
      for(const r of events)add($('#serviceHistory'),r.service+' · '+r.state,new Date(r.recorded).toLocaleString('en-IN')+' · '+r.message)
      if(!events.length)$('#serviceHistory').textContent='No reports have been published.'
    }else{
      proofList.replaceChildren()
      if(data.cart.support)add(proofList,'Support availability',data.cart.support)
      if(data.cart.activation)add(proofList,'Activation timing',data.cart.activation)
      for(const s of stories)add(proofList,s.kind+' · '+s.title,s.body)
      if(!proofList.children.length)proofList.textContent='Ask support to confirm current service hours, infrastructure and activation timing before placing an order.'
    }
  }).catch(()=>{(proofList||statusList).textContent='Updates are unavailable. Contact support for confirmation.'})
}

// Remember only a public route key. Never restore arbitrary URLs or form contents.
if($('#recentGoal'))try{
  const prior=sessionStorage.getItem('vee.service.goal'),out=$('#recentGoal')
  const match=all('[data-goal]').find(link=>link.dataset.goal===prior)
  if(match&&match.pathname!==location.pathname){
    const resume=document.createElement('a')
    resume.className='link'
    resume.href=match.href
    resume.textContent='Continue · '+match.textContent.trim()
    out.append(resume)
    out.hidden=false
  }
  click('[data-goal]',link=>{try{sessionStorage.setItem('vee.service.goal',link.dataset.goal)}catch{}})
}catch{}

// No visitor identifiers. One event per stage per tab and only after an explicit choice.
const metricsChoice='vh.metrics.choice'
const metricPreference=document.createElement('label')
metricPreference.className='requestPermission'
metricPreference.innerHTML='<input type="checkbox"> Share anonymous checkout and performance counts to help improve this site. No names or domains.'
$('#basketInfo').after(metricPreference)
const consentBox=metricPreference.firstChild
const allowMetrics=!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&location.protocol==='https:'&&!data.preview
metricPreference.hidden=!allowMetrics
try{consentBox.checked=allowMetrics&&localStorage.getItem(metricsChoice)==='yes'}catch{}
function journey(event){
  if(!allowMetrics||!consentBox.checked)return
  try{
    const key='vh.count.'+event
    const required={Checkout:'Cart',Payment:'Checkout',Paid:'Payment'}[event]
    if(required&&!sessionStorage.getItem('vh.count.'+required))return
    if(localStorage.getItem(metricsChoice)!=='yes'||sessionStorage.getItem(key))return
    sessionStorage.setItem(key,'1')
    fetch('/api/partner/journey',{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify({event,consent:true})}).catch(()=>{})
  }catch{}
}
let vitalsStarted=false,seenPlans=false
function watchPerformance(){
  if(vitalsStarted||!consentBox.checked||!window.PerformanceObserver)return
  vitalsStarted=true
  let largest=0,shift=0,peak=0,previous=-Infinity,start=0,interaction=0
  for(const type of ['largest-contentful-paint','layout-shift','event']){
    if(!PerformanceObserver.supportedEntryTypes?.includes(type))continue
    const observer=new PerformanceObserver(list=>{
      for(const e of list.getEntries()){
        if(type==='largest-contentful-paint')largest=e.startTime
        if(type==='event'&&e.interactionId)interaction=Math.max(interaction,e.duration)
        if(type==='layout-shift'&&!e.hadRecentInput){
          if(e.startTime-previous>1000||e.startTime-start>5000){start=e.startTime;shift=0}
          previous=e.startTime
          shift+=e.value
          peak=Math.max(peak,shift)
        }
      }
    })
    observer.observe({type,buffered:true,...type==='event'?{durationThreshold:16}:{}})
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return
    if(largest)journey(largest<=2500?'LCP good':'LCP slow')
    if(PerformanceObserver.supportedEntryTypes?.includes('layout-shift'))journey(peak<=0.1?'CLS good':'CLS poor')
    if(interaction)journey(interaction<=200?'Interaction good':'Interaction slow')
  })
}
if(allowMetrics&&$('.pricing')&&window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){seenPlans=true;journey('Plans');observer.disconnect()}
  })
  observer.observe($('.pricing'))
}
consentBox.onchange=()=>{
  try{localStorage.setItem(metricsChoice,consentBox.checked?'yes':'no')}catch{consentBox.checked=false}
  if(seenPlans)journey('Plans')
  if(cart.items.length)journey('Cart')
  watchPerformance()
}
watchPerformance()

function checkoutProgress(node,stage){
  let track=$('.vhTrack',node)
  if(!track){
    track=document.createElement('div')
    track.className='vhTrack'
    track.setAttribute('role','list')
    track.setAttribute('aria-label','Purchase progress')
    node.prepend(track)
  }
  track.innerHTML=['Configuration','Account','Billing','Payment'].map((name,i)=>
    `<span role="listitem" ${Math.min(3,stage)===i?'aria-current="step"':''}>${i+1} · ${name}</span>`).join('')
}
const compare=document.createElement('details')
compare.className='vhCompare'
compare.innerHTML=`<summary>Compare hosting and find a plan</summary>
  <div class="actions">${[['shared','Personal'],['wordpress','WordPress'],['business','Business'],['reseller','Agency']].map(([key,name])=>
    `<button class="link" type="button" data-fit="${key}">${name}</button>`).join('')}</div>
  <label>How many sites or client accounts?<input type="number" min="1" max="1000" value="1"></label>
  <label>Workload<select id="trafficFit"><option>Typical website</option><option>Growing traffic</option><option>Busy store or peak traffic</option></select></label>
  <label>Annual budget in INR (optional)<input id="fitBudget" type="number" min="0"></label>
  <label>Storage needed in GB<input id="fitSpace" type="number" min="0" value="0"></label>
  <label>Mailboxes needed<input id="fitMail" type="number" min="0" value="0"></label>
  <div role="status"></div>`
$('#cartAdd').before(compare)
const fitCount=$('input',compare)
let fitKey=''
function compareHosting(){
  const host=cart.items.find(i=>itemService(i)==='host')
  const key=fitKey||(host?.tier!==undefined?host.key:'shared'),plan=data.cart.plans[key]
  const target=$('[role=status]',compare)
  for(const button of all('[data-fit]',compare))button.setAttribute('aria-pressed',button.dataset.fit===key)
  fitCount.parentElement.firstChild.textContent=key==='reseller'?'Separate client accounts':'Number of websites'
  const n=Number(fitCount.value)
  if(!Number.isInteger(n)||n<1||n>1000){target.textContent='Enter a whole number between 1 and 1,000.';return}
  const load=$('#trafficFit').selectedIndex
  const [budget,space,mail]=['fitBudget','fitSpace','fitMail'].map(k=>Number($('#'+k).value))
  if([budget,space,mail].some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(mail)){target.textContent='Check your budget and resource requirements.';return}
  const meets=f=>parseInt(f[0],10)>=n&&(!space||parseFloat(f[1])>=space)&&(!mail||parseInt(f[2],10)>=mail)
  const viable=plan.features.map((_,i)=>i).filter(i=>i>=load&&!plan.disabled?.[i]&&meets(plan.features[i]))
  const index=viable.filter(i=>!budget||plan.annual[i]<=budget).sort((a,b)=>plan.annual[a]-plan.annual[b])[0]??-1
  target.replaceChildren()
  if(index<0&&viable.length)target.textContent='No matching package fits this budget. Review your requirements before ordering.'
  else if(index<0)target.textContent='Ask us to size a custom package for this workload.'
  else if(load)target.textContent='Use this as a starting point. Verify CPU, memory and peak traffic with support before ordering.'
  if(index>=0)target.append(' Best annual fit for '+n+' '+(key==='reseller'?'accounts':'sites')+', '+$('#trafficFit').selectedOptions[0].textContent.toLowerCase()+
    (space?', at least '+space+' GB':'')+(mail?', '+mail+' mailboxes':'')+(budget?' within '+formatINR(budget):'')+'.')
  for(const [tier,name] of plan.names.entries()){
    if(plan.disabled?.[tier])continue
    const item=document.createElement('div'),b=document.createElement('button')
    item.className='vhChoice'
    const details=plan.features[tier]
    item.textContent=(tier===index?'Recommended for this capacity · ':'')+name+' · '+details.join(' · ')+
      ' · '+formatINR(plan.monthly[tier])+'/month or '+formatINR(plan.annual[tier])+'/year · Annual saving '+formatINR(plan.monthly[tier]*12-plan.annual[tier])+
      ' · Renewal '+formatINR(plan.renewal?.[tier]??plan.annual[tier])+'/year'
    b.className='link'
    b.type='button'
    b.disabled=!meets(details)||tier<load||host?.key===key&&host.tier===tier
    b.textContent=!meets(details)||tier<load?'Below required capacity':b.disabled?'Selected':
      (host?'Switch to ':'Choose ')+name+' · '+formatINR(plan[cart.term][tier])+' '+cart.term
    b.onclick=()=>{
      cart.planner=''
      addProject([{key,tier}])
      compare.open=false
      compare.querySelector('summary').focus()
    }
    item.append(b)
    target.append(item)
  }
}
compare.ontoggle=()=>{if(compare.open){journey('Plans');compareHosting()}}
for(const i of all('input',compare))i.oninput=compareHosting
$('#trafficFit').onchange=compareHosting
click('[data-fit]',b=>{fitKey=b.dataset.fit;compareHosting()})
const extras=document.createElement('details')
extras.className='vhCompare'
$('#basketDomain').after(extras)
function suggestExtras(){
  const have=cart.items.map(itemService)
  const choices=have.includes('host')?['email','growth']:have.includes('web')?['host','branding']:have.includes('domains')?['host','email']:[]
  const useful=choices.filter(k=>!have.includes(k))
  extras.hidden=!useful.length&&!have.includes('host')
  extras.innerHTML='<summary>Optional services for this project</summary><p>Unpriced services require an enquiry. Remove them to continue to payment.</p>'
  for(const key of useful){
    const b=document.createElement('button')
    b.className='link'
    b.textContent=key==='host'?'Compare hosting plans':'Discuss '+data.cart.extras[key]
    b.onclick=()=>{
      if(key==='host'){compare.open=true;compare.querySelector('summary').focus()}
      else addProject([{key}])
    }
    const p=document.createElement('p')
    p.append(b)
    extras.append(p)
  }
  if(have.includes('host')){
    const options=document.createElement('button')
    options.className='link'
    options.textContent='Ask about backups, SSL or maintenance'
    options.onclick=()=>{
      const hosting=costOf(cart)?.lines.find(l=>l.service==='host')
      prepare('host','Please confirm backup frequency, SSL coverage and optional maintenance costs for '+(hosting?.label||'my hosting plan')+'.')
    }
    extras.append(options)
  }
}
const paymentTitle=document.title
function paymentResult(info){
  const headings={Pending:'Payment pending',Paid:'Payment successful',Failed:'Payment failed',Review:'Payment under review'}
  const caption=headings[info.payment]||'Check your order'
  view($('#paymentView'),caption)
  checkoutProgress($('#paymentView'),info.payment==='Paid'?4:3)
  $('#paymentView').classList.add('vhStatus')
  $('#paymentView').dataset.result=info.payment
  document.title=caption+' | Veehoster'
  if(sessionOrder().id===info.id)history.replaceState(null,'','#payment/'+info.payment.toLowerCase())
  if(info.payment==='Paid')journey('Paid')
}
function leavePayment(){
  if(/^#payment\/(paid|failed|pending|review)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)
  document.title=paymentTitle
}
panel.addEventListener('close',leavePayment)

// The active tab holds the project. An explicit seven-day save keeps catalogue IDs only.
const basket=$('#basketView'), domainField=$('#shortlistName'), domainChoice=$('#basketDomain select')
const cartKey='vee.cart.v31', resumeKey='vee.saved.v31', legacyKey='veehoster.shortlist.v1'
const labelFor=key=>data.services[key] || key
const formatINR=cartINR
const emptyCart=()=>({items:[],term:'annual',code:'',domain:'',choice:2,planner:'',toolkit:'',guide:''})
const itemService=item=>data.cart.plans[item.key]?.service || item.key
const costOf=order=>cartEstimate(data.cart,order,data.preview)
const hasHosting=()=>cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined)
const extraSites=()=>hasHosting()?(cart.additional||'').toLowerCase().split(/[,\s]+/).filter(Boolean):[]
const cartSelection=()=>({...extraSites().length?{sites:extraSites()}:{},...cart.choice===4&&hasHosting()?{migrate:true}:{}, ...cart.prepaid>1?{prepaid:cart.prepaid}:{},items:cart.items,term:cart.term,code:cart.code,...(cart.registration?{registration:{...cart.registration}}:{})})
let cart=emptyCart(), activeCart=null, memoryOnly=false, hasBackup=false, resumed=false
const getCart=()=>cart
function readCart(){
  try {
    const session=JSON.parse(sessionStorage.getItem(cartKey)||'null')
    const backup=JSON.parse(localStorage.getItem(resumeKey)||'null')
    hasBackup=!!(backup && backup.until>Date.now() && costOf(backup))
    if(backup&&!hasBackup)localStorage.removeItem(resumeKey)
    const old=JSON.parse(sessionStorage.getItem(legacyKey)||'[]')
    const ids=Array.isArray(old)?[...new Set(old.filter(k=>typeof k==='string'&&Object.hasOwn(data.services,k)))]:[]
    const value=session || (ids.length ? {...emptyCart(),items:ids.map(key=>({key}))} : hasBackup ? backup : null)
    if(!value)return
    if(!costOf(value)){
      if(!costOf({...value,code:''}))return
      value.code=''
    }
    cart=emptyCart()
    cart.items=value.items.map(({key,tier})=>tier===undefined?{key}:{key,tier})
    cart.term=value.term
    cart.prepaid=value.prepaid||1
    resumed=value===backup
    if(!resumed){
      cart.plannerHost=value.plannerHost===true
      cart.code=value.code
      if(value.registration && value.registration.domain===value.domain && value.choice===1)
        cart.registration=value.registration
      if([0,1,2,3,4].includes(value.choice))cart.choice=value.choice
      for(const field of ['additional','industry','domain','planner','toolkit','guide','guideService','toolkitService']){
        if(typeof value[field]==='string')cart[field]=value[field].slice(0,900)
      }
    }
    if(ids.length || resumed)saveCart()
  }catch{memoryOnly=true}
}
function saveCart(){
  if(!hasHosting()){cart.additional='';if(cart.choice===4)cart.choice=2}
  if(cart.term!=='annual'||!cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined))cart.prepaid=1
  if(cart.choice!==1 || cart.registration?.domain!==cart.domain || !cart.items.some(i=>i.key==='domains'))
    delete cart.registration
  try{
    if(cart.items.length)sessionStorage.setItem(cartKey,JSON.stringify(cart))
    else sessionStorage.removeItem(cartKey)
    sessionStorage.removeItem(legacyKey)
  }catch{memoryOnly=true}
  syncCart()
}
function syncCart(){
  const badge=$('.basket span')
  if(!badge)return
  badge.hidden=!cart.items.length
  badge.textContent=cart.items.length
  badge.parentElement.setAttribute('aria-label','Open cart, '+cart.items.length+' selected')
  all('[data-add]').forEach(b=>{
    const has=cart.items.some(item=>itemService(item)===b.dataset.add)
    b.classList.toggle('saved',has)
    $('span',b).textContent=has?'View in cart':'Add to cart'
  })
}
function putItem(item){
  const service=itemService(item)
  if(item.tier!==undefined)rememberPackage(item.key,item.tier)
  const index=cart.items.findIndex(i=>itemService(i)===service)
  if(service==='host'){cart.plannerHost=false;if(item.tier===undefined)cart.prepaid=1}
  if(cart.guideService===service){cart.guide='';cart.guideService=''}
  if(index<0)cart.items.push(item)
  else cart.items[index]=item
  if(!costOf(cart))cart.code=''
  return index>=0
}
function addProject(items,term,project={}){
  if(items.some(i=>data.cart.plans[i.key]?.disabled?.[i.tier])){toast('This package is unavailable. Choose another plan.');return}
  const changed=cart.items.length && term && cart.term!==term
  let replaced=false
  for(const item of items)if(putItem(item))replaced=true
  cart.term=term||cart.term
  Object.assign(cart,project)
  resumed=false
  saveCart()
  journey('Cart')
  showList()
  $('#basketInfo').textContent=(replaced?'Updated your selection. ':'Added to your cart. ')+(changed?'All packages now use '+term+' billing.':'')
}
function resetProject(){
  cart=emptyCart()
  resumed=false
  saveCart()
  forgetBackup()
}
function forgetBackup(){
  try{localStorage.removeItem(resumeKey);hasBackup=false}catch{memoryOnly=true}
  $('#cartForget').hidden=!hasBackup
}
function row(label,price){
  const line=document.createElement('div')
  const amount=document.createElement('strong')
  amount.textContent=price
  line.append(label,amount)
  return line
}
function renderCart(){
  if(cart.code&&!costOf(cart)){cart.code='';saveCart()}
  const estimate=costOf(cart)
  const filled=!!estimate, priced=!!estimate?.subtotal
  $('#cartIntro').textContent=filled?'Review your services and choose how to continue.':'Start with a plan or add a service. You can ask for advice before choosing a package.'
  $('#cartBilling').hidden=!priced
  $('#termYears').hidden=cart.term!=='annual'||!cart.items.some(i=>itemService(i)==='host'&&i.tier!==undefined)
  all('[data-prepaid]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.prepaid)===(cart.prepaid||1)))
  all('[data-cycle]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cycle===cart.term))
  const list=$('#basketItems')
  list.hidden=!filled
  list.replaceChildren()
  for(const [index,line] of (estimate?.lines||[]).entries()){
    const li=document.createElement('li'), remove=document.createElement('button')
    remove.className='danger'
    remove.setAttribute('aria-label','Remove '+line.label)
    remove.append($('#removeIcon').content.cloneNode(true))
    remove.onclick=()=>{
      cart.items.splice(index,1)
      if(line.service==='domains')delete cart.registration
      if(line.service==='web'){cart.planner='';cart.plannerHost=false}
      if(line.service===cart.toolkitService)cart.toolkit=''
      if(line.service===cart.guideService)cart.guide=''
      if(!cart.items.some(i=>['web','host','domains'].includes(itemService(i)))){cart.domain='';cart.choice=2}
      if(!costOf(cart))cart.code=''
      if(!cart.items.length)resetProject()
      else saveCart()
      renderCart()
      $('#basketInfo').textContent=line.label+' removed.'
      ;(all('button',list)[index]||$('summary',$('#cartAdd'))).focus()
    }
    li.append(row(line.label,line.price===null?'Confirm price':formatINR(line.price)),remove)
    const plan=data.cart.plans[cart.items[index].key], next=cart.items[index].tier+1
    if(plan&&next>1){
      const lower=document.createElement('button')
      lower.className='link'
      const tier=plan.names.map((_,n)=>n).filter(n=>n<next-1&&!plan.disabled?.[n]).pop()
      if(tier!==undefined){
        lower.type='button'
        lower.textContent='Switch to '+plan.names[tier]+' · '+formatINR(plan[cart.term][tier]*(line.service==='host'?cart.prepaid||1:1))
        lower.onclick=()=>{cart.items[index].tier=tier;cart.planner='';cart.plannerHost=false;saveCart();renderCart()}
        li.firstElementChild.append(lower)
      }
    }
    if(plan&&plan.names[next]&&!plan.disabled?.[next]){
      const upgrade=document.createElement('button')
      upgrade.className='link'
      upgrade.type='button'
      upgrade.textContent='Upgrade to '+plan.names[next]+' · '+formatINR(plan[cart.term][next]*(line.service==='host'?cart.prepaid||1:1))
      upgrade.onclick=()=>{
        cart.items[index].tier=next
        if(['host','web'].includes(line.service)){cart.planner='';cart.plannerHost=false}
        saveCart()
        renderCart()
        $('#basketInfo').textContent='Updated to '+plan.names[next]+'. Review your new total.'
      }
      li.firstElementChild.append(upgrade)
    }
    list.append(li)
  }
  const domain=cart.items.some(i=>['web','host','domains'].includes(itemService(i)))
  $('#basketDomain').hidden=!domain
  domainChoice.selectedIndex=cart.choice
  selects.get(domainChoice)?.()
  domainField.value=cart.domain
  reflectDomain()
  $('#cartKeep').textContent=hasBackup?'Update saved cart':'Save for 7 days'
  const notes=[cart.planner,cart.guide,cart.toolkit].filter(Boolean).join('\n')
  $('#cartContext').hidden=!notes
  $('#cartContext p').textContent=notes
  const bill=$('#cartBill')
  bill.hidden=!priced && !cart.registration
  bill.replaceChildren()
  if(cart.registration)bill.append(row('Registration · '+cart.registration.years+' yr',formatINR(estimate.domainTotal)))
  if(priced){
    bill.append(row('Package subtotal',formatINR(estimate.subtotal)))
    if(estimate.discount)bill.append(row('First invoice discount','−'+formatINR(estimate.discount)))
    bill.append(row((cart.prepaid>1?'Due today · '+cart.prepaid+' years hosting':'First '+(cart.term==='monthly'?'month':'year'))+(data.cart.examplePricing?' · Example':''),formatINR(estimate.first)))
    if(cart.term==='monthly')bill.append(row('Estimated first year',formatINR(estimate.year)))
    if(estimate.saving)bill.append(row('Annual saving vs monthly',formatINR(estimate.saving)))
    bill.append(row((cart.registration?'Next package ':'Next ')+(cart.term==='monthly'?'month':'year')+' at current rates',formatINR(estimate.recurring)))
  }
  if($('#cartPromo')){
    $('#cartPromo').hidden=!priced
    $('#promoInput').value=cart.code
    $('#promoError').textContent=''
    $('#applyPromo').textContent=cart.code?'Remove code':'Apply code'
  }
  configureSites()
  checkoutProgress(basket,0)
  if(compare.open)compareHosting()
  suggestExtras()
  const setupAllowed=setupSelectionAllowed(data.cart,cartSelection())
  const payable=setupAllowed&&!['Staging','Maintenance'].includes(data.cart.mode)&&filled && cart.choice!==3 && estimate.lines.every(line=>line.price!==null)
  $('#payCart').hidden=!payable || location.protocol==='file:'
  $('#requestList').className=$('#payCart').hidden?'btn primary':'link'
  $('#payCart small').textContent=payable?'Due today · '+formatINR(estimate.first):''
  $('#cartTerms').textContent=!setupAllowed?'Sandbox checkout is limited to one shared hosting plan on an approved billing term.':payable?'One-time payment. The total includes applicable taxes and the selected domain term. No automatic charges.':cart.registration?
    'The full registration term is included up front. Taxes, setup and unpriced services are separate. No reservation, payment or automatic renewal.':filled?'Domain fees, setup, taxes and unpriced services are separate. We’ll confirm renewal rates. Request confirmation for unpriced items.':''
  if(payable&&data.cart.setupTerms)$('#cartTerms').textContent='Test checkout only. No hosting will be activated. '+data.cart.support
  else if(payable)$('#cartTerms').textContent+=' '+(data.cart.activation||'Setup starts after verified payment and domain checks. Ask support for timing before ordering.')+' Request plan changes in your dashboard.'
  if(cart.choice===3)$('#cartTerms').textContent='Transfer requests need a registrar review. Enter the domain and send an enquiry to confirm transfer eligibility, price and renewal date. Keep your authorisation code private. No transfer or payment starts here.'
  $('#cartNext').hidden=$('#requestList').hidden=$('#cartKeep').hidden=!filled
  $('#cartForget').hidden=!hasBackup
  $('#cartAdd').open=!filled
  $('#basketInfo').textContent=memoryOnly?'Storage unavailable. Keep this page open.':resumed?'Restored saved selections. Add your project details before requesting a review.':'This tab keeps your selections. A seven-day save keeps only services, plans and billing on this device.'
}
function showList(){
  renderCart()
  view(basket,'Your cart')
}
async function showAvailability(name,hint,button,current){
  journey('Search')
  hint.textContent='Checking availability…'
  button.hidden=true
  try{
    const result=await requestAPI('domain-check',{domain:name})
    if(!current() || result.domain!==name)return
    const {channel,status,price,renewal}=result
    const prefix=channel==='live'?'':channel==='sandbox'?'Sandbox · Test only · ':'Simulated · '
    const messages={
      taken:'Taken. Try a different ending or name.',
      manual:'A registrar review is needed. Ask us to confirm pricing and eligibility.',
      unknown:'Availability unconfirmed. Try again or ask us to check.'
    }
    if(status!=='available'){
      hint.textContent=prefix+(messages[status]||messages.unknown)
      return
    }
    hint.textContent=prefix+'Available · '+formatINR(price)+' first year · '+formatINR(renewal)+' per year to renew. Subject to confirmation.'
    button.hidden=false
    button.onclick=()=>{
      if(!current())return
      const years=cart.registration?.domain===name?cart.registration.years:1
      addProject([{key:'domains'}],null,{domain:name,choice:1,registration:{domain:name,channel,price,renewal,years}})
    }
  }catch(error){
    if(current())hint.textContent=error.message.startsWith('Search limit')?error.message:'Availability check unavailable. You can still request a manual check.'
  }
}
let cartCheck=0
click('#checkCartDomain',()=>{
  const item=parseDomain(cart.domain,'.com')
  if(!item.valid){
    $('#domainFeedback').textContent=item.error
    domainField.setAttribute('aria-invalid','true')
    return domainField.focus()
  }
  if(cart.registration){
    delete cart.registration
    saveCart()
    renderCart()
    $('#basketInfo').textContent='Add the checked name again to confirm its price and term.'
  }
  const revision=++cartCheck
  showAvailability(item.name,$('#cartAvailability'),$('#attachDomain'),()=>cartCheck===revision)
})
click('[data-years]',button=>{
  if(!cart.registration)return
  cart.registration.years=Number(button.dataset.years)
  saveCart()
  renderCart()
  button.focus()
})
function reflectDomain(){
  cartCheck++
  $('#checkCartDomain').lastChild.textContent=cart.registration?' Recheck and reset term':' Check availability'
  $('#domainLookup').hidden=cart.choice!==1
  $('#cartAvailability').textContent=''
  $('#attachDomain').hidden=true
  const r=cart.registration
  $('#registrationTerm').hidden=!r
  if(r){
    all('[data-years]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.years)===r.years))
    $('#domainRates').textContent=(r.channel==='live'?'':r.channel==='sandbox'?'Sandbox only · ':'Simulated · ')+
      formatINR(r.price)+' first year · '+formatINR(r.renewal)+' per additional year and renewal.'
  }
  domainField.closest('label').hidden=cart.choice===2
  $('#domainCaption').textContent=cart.choice===0?'Existing domain':cart.choice===3?'Domain to transfer':cart.choice===4?'Website to migrate':'Preferred name'
  domainField.removeAttribute('aria-invalid')
  const transfer=data.cart.domains?.[cart.domain.toLowerCase().split('.').slice(1).join('.')]?.transfer
  $('#domainFeedback').textContent=cart.choice===3&&transfer?'Transfer estimate · '+formatINR(transfer)+' subject to review.':''
}
domainChoice.addEventListener('change',()=>{
  cart.choice=domainChoice.selectedIndex
  if(cart.choice===2)cart.domain=domainField.value=''
  saveCart()
  renderCart()
})
domainField.oninput=()=>{
  cart.domain=domainField.value.trim()
  const attached=!!cart.registration
  saveCart()
  if(attached && !cart.registration){
    const pos=domainField.selectionStart
    renderCart()
    domainField.setSelectionRange(pos,pos)
    $('#basketInfo').textContent='Name changed. Check availability to add the new registration.'
  }else reflectDomain()
}
click('[data-cart]',showList)
click('#basketView a',close)
click('[data-add]',b=>{
  const key=b.dataset.add
  if(!Object.hasOwn(data.services,key))return
  if(cart.items.some(item=>itemService(item)===key))return showList()
  addProject([{key}])
})
click('#cartApply',()=>{
  const [key,tier]=optionsList.value.split(':')
  addProject([tier===undefined?{key}:{key,tier:+tier}])
})
click('[data-cycle]',b=>{
  cart.term=b.dataset.cycle
  saveCart()
  renderCart()
})
click('#applyPromo',()=>{
  const code=cart.code?'':$('#promoInput').value.trim().toUpperCase()
  if(code&&code===data.cart.promotion?.code&&data.cart.promotion.referrals&&!readReferral()){
    $('#promoError').textContent='Use an eligible partner link for this first-order discount.'
    return
  }
  if((!cart.code&&!code)||!costOf({...cart,code})){
    $('#promoError').textContent=data.preview?'Unknown code. Try PREVIEW10.':'Code unavailable for this selection.'
    return
  }
  cart.code=code
  saveCart()
  renderCart()
})
click('#cartKeep',()=>{
  try{
    const items=cart.items.map(({key,tier})=>({key,tier}))
    localStorage.setItem(resumeKey,JSON.stringify({items,prepaid:cart.prepaid,term:cart.term,code:'',until:Date.now()+604800000}))
    hasBackup=true
    $('#cartKeep').textContent='Update saved cart'
    $('#cartForget').hidden=false
    $('#basketInfo').textContent='Saved for seven days on this device. Save again after any changes. Domain names, notes and codes are excluded.'
  }catch{$('#basketInfo').textContent='This browser did not allow a saved cart.'}
})
click('#cartForget',()=>{
  forgetBackup()
  $('#cartKeep').textContent='Save for 7 days'
  $('#basketInfo').textContent=hasBackup?'Could not remove saved selections.':'Removed the saved copy. Your open cart is unchanged.'
})
click('#requestList',()=>{
  const result=costOf(cart)
  if(!result)return
  let domain=''
  if(!$('#basketDomain').hidden){
    domain='Domain · '+domainChoice.value
    if(cart.choice===3&&!cart.domain){
      $('#domainFeedback').textContent='Enter your existing domain for a transfer review.'
      return domainField.focus()
    }
    if(cart.choice!==2 && cart.domain){
      const parsed=parseDomain(cart.domain,cart.choice===1?'.com':'')
      if(!parsed.valid){
        domainField.setAttribute('aria-invalid','true')
        $('#domainFeedback').textContent=parsed.error
        return domainField.focus()
      }
      domain+=' · '+parsed.name
    }
  }
  const brief=[domain,extraSites().length?'Additional sites · '+extraSites().join(', '):'',cart.planner,cart.guide,cart.toolkit].filter(Boolean).join('\n')
  prepare(result.lines[0].service,brief)
  form.elements.service.closest('.picker').hidden=true
  form.elements.details.maxLength=1750
  activeCart={cart:cartSelection(),summary:result.summary}
  activeCart.cart.items=cart.items.map(item=>({...item}))
  $('#orderReview strong').textContent=result.lines.map(l=>l.label).join(' + ')+(result.first?' · '+formatINR(result.first)+' first invoice':' · Confirm price')
  $('#orderReview').hidden=false
  title.textContent='Guest enquiry'
})
click('#editBasket',showList)
readCart()
syncCart()
window.addEventListener('pageshow',e=>{
  if(e.persisted && !memoryOnly){
    cart=emptyCart()
    readCart()
    syncCart()
    if(panel.open)close()
  }
})

// Package choices are suggestions. Only a deliberate click changes the basket.
const packageGuide=document.createElement('details')
packageGuide.className='vhCompare'
packageGuide.innerHTML=`<summary>Find a package for my business</summary>
  <label>Business type<select id="bundleType">
    <option value="business">Small business</option><option value="education">School</option>
    <option value="healthcare">Healthcare</option><option value="real-estate">Real estate</option>
    <option value="restaurants">Restaurant</option><option value="ecommerce">Online store</option>
  </select></label>
  <label>What do you need?<select id="bundleGoal"><option>New website</option><option>Grow an existing business</option><option>Website maintenance</option><option>Hosting migration</option></select></label>
  <label>Maximum annual package budget · INR<input id="bundleBudget" type="number" min="0" placeholder="Optional"></label>
  <div id="bundleAdvice" role="status"></div><button type="button" class="link" id="chooseBundle">Use recommendation</button>
  <p>Existing plans of the same type will be replaced. Other services stay in your cart. Domain fees are separate.</p>
  <div id="recentPackages"></div>`
packageGuide.id='bundleGuide'
compare.after(packageGuide)
const recentlyViewed='vh.recent.packages'
function rememberPackage(key,tier){
  try{
    const list=JSON.parse(sessionStorage.getItem(recentlyViewed)||'[]')
    sessionStorage.setItem(recentlyViewed,JSON.stringify([{key,tier},...list.filter(i=>i.key!==key||i.tier!==tier)].slice(0,4)))
  }catch{}
}
function recommendPackage(){
  const industry=$('#bundleType').value,goal=$('#bundleGoal').selectedIndex
  const budget=Number($('#bundleBudget').value)
  const offer=goal===3?['Migration Package','Move an existing website with a reviewed DNS and email migration plan.',[{key:'shared',tier:1},{key:'web'}]]:
    goal===2?['Website Care','Request maintenance, monitoring and backup options for your current site.',[{key:'web'}]]:
    industry==='ecommerce'?['E-commerce Launch','Start with a catalogue and hosting. Payment gateway integration requires a separate review.',[{key:'design',tier:2},{key:'business',tier:1},{key:'software'}]]:
    industry==='education'?['School Digital','Combine a school website and hosting. Confirm the scope of admissions forms and galleries before ordering.',[{key:'design',tier:1},{key:'shared',tier:1}]]:
    goal===1?['Business Growth','Combine design and hosting with a separate business email and SEO review.',[{key:'design',tier:1},{key:'business',tier:0},{key:'email'},{key:'growth'}]]:
    ['Business Starter',({healthcare:'Introduce your services and appointment contact.',restaurants:'Share your menu and booking details.', 'real-estate':'Introduce your agency with a property enquiry page.'})[industry]||'Launch a single page with hosting for one website.',[{key:'design',tier:0},{key:'shared',tier:0}]]
  const [title,why,items]=offer
  const estimate=costOf({items,term:'annual',code:''})
  const over=estimate&&budget>0&&estimate.first>budget
  const advice=$('#bundleAdvice'),choose=$('#chooseBundle')
  const review=estimate?.lines.some(l=>l.price===null)
  advice.textContent=!estimate?'This package is unavailable. Choose a different goal.':title+' · '+why+' '+
    (estimate.first?(data.cart.examplePricing?'Example · ':'')+formatINR(estimate.first)+' first year · '+formatINR(estimate.recurring)+' at renewal. ':'')+
    (review?'Custom work needs an enquiry. ':'')+(over?'Above budget. Ask for a smaller scope.':'')
  choose.disabled=!estimate||budget<0
  choose.textContent=over?'Request a smaller scope':review?'Prepare package enquiry':'Add recommended plans'
  choose.onclick=()=>{
    if(over){prepare('web',title+' · Annual budget '+formatINR(budget)+' · '+why);return}
    packageGuide.open=false
    addProject(items,'annual',{industry,planner:title+' · '+why})
  }
}
packageGuide.oninput=recommendPackage
packageGuide.onchange=recommendPackage
packageGuide.ontoggle=()=>{
  if(!packageGuide.open)return
  recommendPackage()
  const recent=$('#recentPackages')
  recent.replaceChildren()
  try{
    for(const {key,tier} of JSON.parse(sessionStorage.getItem(recentlyViewed)||'[]')){
      const p=data.cart.plans[key]
      if(!p?.names?.[tier]||p.disabled?.[tier])continue
      const b=document.createElement('button')
      b.className='link';b.type='button'
      b.textContent='Recently viewed · '+p.label+' '+p.names[tier]+' · '+formatINR(p[cart.term][tier])+' '+cart.term
      b.onclick=()=>addProject([{key,tier}])
      recent.append(b)
    }
  }catch{}
}
const recoveryTools=document.createElement('details')
recoveryTools.className='vhCompare'
recoveryTools.innerHTML=`<summary>Save to my client account</summary><p>Save plans for seven days across devices. Registration, discounts and billing details are excluded.</p>
  <label><input type="checkbox"> Remind me once in my dashboard after 24 hours</label>
  <label><input type="checkbox" data-include-sites> Include existing site names and my migration choice</label>
  <button type="button" class="link">Save plans</button><p role="status"></p>`
$('#basketInfo').before(recoveryTools)
$('button',recoveryTools).onclick=async()=>{
  const out=$('[role=status]',recoveryTools)
  try{
    const selected={...cartSelection(),items:cart.items.filter(i=>i.key!=='domains'),code:''}
    delete selected.registration
    delete selected.sites
    delete selected.migrate
    if($('[data-include-sites]',recoveryTools).checked&&hasHosting()){
      if(![0,4].includes(cart.choice)||!parseDomain(cart.domain).valid||!validateSites())throw Error('Check your existing site names and hosting capacity.')
      selected.privateSites={domain:parseDomain(cart.domain).name,choice:cart.choice,others:extraSites()}
    }
    if(!costOf(selected))throw Error('Choose a package before saving.')
    await requestAPI('client-cart',{action:'save',cart:selected,reminder:$('input',recoveryTools).checked})
    out.textContent='Saved. Resume from your client dashboard.'
  }catch(error){out.textContent=error.message}
}
const planToken=location.hash.match(/^#package=([a-f0-9]{48})$/)?.[1]
if(planToken||new URLSearchParams(location.search).get('resume')==='1'){
  ;(planToken?requestAPI('shared-plan',{action:'open',token:planToken}):requestAPI('client-cart',{})).then(({cart:saved,summary})=>{
    if(!saved||!summary||!costOf(saved)){toast('Please review the current plans. Your saved cart has expired or changed.');return}
    const box=document.createElement('div')
    box.className='vhCompare'
    const copy=document.createElement('p')
    copy.textContent=summary+(saved.domain?' · '+saved.domain+(saved.additional?' · '+saved.additional:'')+(saved.choice===4?' · Migration requested':''):'')
    const b=document.createElement('button')
    b.className='link';b.textContent=planToken?'Use these shared packages instead':'Replace this cart with my saved plans'
    b.onclick=()=>{cart={...emptyCart(),...saved};saveCart();box.remove();showList()}
    box.append(copy,b);basket.prepend(box);showList()
  }).catch(()=>toast(planToken?'Shared plans are unavailable or expired.': 'Sign in to your client dashboard to resume.'))
}

// The names stay in this tab until the customer checks out. Sharing sends priced plan IDs only.
function configureSites(){
  let area=$('#siteOptions')
  if(!area){
    area=document.createElement('div');area.id='siteOptions';area.className='vhCompare'
    area.innerHTML=`<p data-tip></p><label>Additional websites you already own<input maxlength="900" placeholder="example.in, example.org"></label>
      <small></small><p role="alert"></p>`
    $('#basketDomain').after(area)
    $('input',area).oninput=e=>{cart.additional=e.target.value;saveCart();validateSites(false)}
  }
  const item=cart.items.find(i=>itemService(i)==='host'&&i.tier!==undefined)
  area.hidden=!item
  if(!item)return
  const plan=data.cart.plans[item.key],tier=item.tier
  const limit=Math.min(20,parseInt(plan.features[tier][0],10))
  area.dataset.limit=limit
  $('label',area).hidden=limit<=1&&!cart.additional
  $('input',area).value=cart.additional||''
  const guide=['Keep your registrar. Connect DNS after setup and preserve your mail records.','Check availability and add the registration to include it in payment.','Choose a domain route now or ask for help before checkout.','Transfer review is separate from hosting. Keep your transfer code private.','Keep your current hosting active. Submit the migration brief under Websites after payment. Migration scope and fees require separate approval.']
  $('[data-tip]',area).textContent=guide[cart.choice]
  $('small',area).textContent=(limit>1?'List up to '+(limit-1)+' extra sites for staff review. Registration is separate. ':'')+
    'Hosting only · '+formatINR(plan.monthly[tier]*12)+' over 12 monthly invoices or '+formatINR(plan.annual[tier])+' annually. Annual renewal '+formatINR(plan.renewal?.[tier]??plan.annual[tier])+'.'
  validateSites(false)
}
function validateSites(requirePrimary=true){
  if(!hasHosting())return true
  const siteList=extraSites(),area=$('#siteOptions'),primary=parseDomain(cart.domain).name
  const message=siteList.length>=Number(area.dataset.limit)?'Choose a larger plan or remove extra sites.':
    siteList.some(n=>parseDomain(n).name!==n||!parseDomain(n).valid)||new Set([...siteList,primary]).size!==siteList.length+1?'Use separate valid root domains with no duplicates.':
    requirePrimary&&(cart.choice===4||siteList.length)&&(!primary||![0,4].includes(cart.choice)&&!cart.registration)?'Add your primary domain first.':''
  $('[role=alert]',area).textContent=message
  if(message&&requirePrimary)area.scrollIntoView({block:'center'})
  return !message
}
const sharing=document.createElement('details')
sharing.className='vhCompare'
sharing.innerHTML='<summary>Share package choices</summary><p>Anyone with the link can view the selected plans at current prices for 48 hours. Domains, discounts, notes and contact details are excluded.</p><button type="button" class="link">Create link</button><input aria-label="Package link" readonly hidden><p role="status"></p>'
recoveryTools.after(sharing)
$('button',sharing).onclick=async()=>{
  const info=$('[role=status]',sharing),link=$('input',sharing)
  link.hidden=true
  try{
    const items=cart.items.filter(i=>Number.isInteger(i.tier)).map(({key,tier})=>({key,tier}))
    if(!items.length)throw Error('Choose a priced package first.')
    const {token}=await requestAPI('shared-plan',{action:'create',cart:{items,term:cart.term,prepaid:cart.prepaid||1,code:''}})
    link.value=location.origin+'/#package='+token;link.hidden=false;link.select()
    info.textContent='Copy the selected link. No message has been sent.'
  }catch(error){info.textContent=error.message}
}

// Only a deliberate, consented submission reaches the CRM.
let lastReceipt
async function requestAPI(op,body){
  if(!['http:','https:'].includes(location.protocol))throw Error('Direct requests require the hosted website.')
  const response=await fetch('/api/partner/'+op,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  })
  if(response.status===429 && op==='domain-check')throw Error('Search limit reached. Try again in ten minutes.')
  const result=await response.json().catch(()=>null)
  if(!response.ok || !result)throw Error(result?.error || 'Could not confirm this request. Please try again.')
  return result
}
async function submitEnquiry(f,message){
  const submit=$('[type=submit]',f),out=$('[data-enquiry-status]',f)
  if(submit.disabled)return
  const revision=formRevision
  const {person,reply,service,consent}=f.elements
  const order=f===form?activeCart:null
  const payload={source:order?'Cart':f===form?requestSource:'Contact',topic:service.value,
    name:person.value.trim(),email:reply.value.trim(),message,consent:consent.checked,...order}
  const snapshot=[order?.summary,message].filter(Boolean).join('\n\n')
  submit.disabled=true
  out.textContent='Submitting your enquiry…'
  try{
    const {mode}=await requestAPI('intake',{})
    if(!['test','live'].includes(mode))throw Error('Enquiries are temporarily unavailable. Please retry later.')
    if(mode==='test'&&!/^[a-z0-9._%+-]+@[a-z0-9-]+\.test$/i.test(payload.email))throw Error('For this preview, use a fictional email such as alex@example.test.')
    payload.mode=mode
    if(new TextEncoder().encode(JSON.stringify(payload)).length>6000)throw Error('Please shorten your message.')
    const {id}=await requestAPI('enquire',payload)
    if(!id)throw Error('Could not confirm submission. Retry with the same details.')
    lastReceipt={id,email:payload.email,summary:snapshot}
    const result=mode==='test'?'Test enquiry saved. No messages were sent.':'Enquiry received. Keep this reference to check progress.'
    if(f===form&&revision!==formRevision){toast('Saved enquiry · '+id);return}
    out.textContent=result+' Reference · '+id
    consent.checked=false
    if(order&&JSON.stringify(order.cart)===JSON.stringify(cartSelection()))resetProject()
    if(f!==form)return
    if(!panel.open||$('#compose').hidden||activeCart!==order){toast('Saved enquiry · '+id);return}
    $('#receiptID').textContent='Reference · '+id
    $('#receiptNote').textContent=result
    $('#receiptBrief').textContent=snapshot
    view($('#requestReceipt'),'Enquiry received')
    activeCart=null
  }catch(err){if(f!==form||revision===formRevision)out.textContent=err.message}
  finally{submit.disabled=false}
}
click('#saveReceipt',()=>downloadLocal('Veehoster · '+lastReceipt.id+'\n\n'+lastReceipt.summary,'Veehoster-'+lastReceipt.id+'.txt','text/plain'))
const lookup=$('#lookupForm')
click('[data-track]',()=>{
  lookup.elements.reference.value=lastReceipt?.id||''
  lookup.elements.email.value=lastReceipt?.email||''
  $('#trackResult').textContent=''
  view($('#requestTrack'),'Track your enquiry')
})
lookup.oninput=()=>{$('#trackResult').textContent=''}
lookup.onsubmit=async ev=>{
  ev.preventDefault()
  const button=$('button',lookup), result=$('#trackResult')
  button.disabled=true
  result.textContent='Checking…'
  const id=lookup.elements.reference.value.trim(),email=lookup.elements.email.value.trim()
  try{
    const info=await requestAPI('request-status',{id,email})
    if(id!==lookup.elements.reference.value.trim()||email!==lookup.elements.email.value.trim())return
    result.textContent=info.status?id.toUpperCase()+' · '+info.status:'Unable to check this request.'
  }catch(err){result.textContent=err.message}
  finally{button.disabled=false}
}

// The checkout and the client portal share the same verification steps.
// Only the email survives between steps, in this closure, never in local storage.
function identityForm(node,request,done,preview,start='login',message='',resetToken='',glyph=null){
  let authenticator=false,address='',phase=resetToken?'complete':start,purpose=resetToken?'reset':'',pending=false
  const display=()=>{
    const sending=phase==='join'||phase==='reset'
    const proof=['complete','activate','challenge'].includes(phase)
    const title={login:'Client sign in',join:'Create an account',reset:'Reset password',
      complete:purpose==='join'?'Verify your email':'Set a new password',activate:'Use an access code',challenge:'Verify your sign-in'}[phase]
    const input=(label,key,type,attributes)=>{
      const field=`<input id="${glyph?'auth':'checkout'}-${key}" name="${key}" type="${type}" required ${attributes}>`
      return glyph?`<div><label for="auth-${key}">${label}</label><div class="authControl">${glyph({email:'Mail',code:'KeyRound',password:'LockKeyhole'}[key])}${field}</div></div>`:
        `<label class="full">${label}${field}</label>`
    }
    const link=(action,caption)=>`<button type="button" data-phase="${action}" class="link">${caption}</button>`
    node.innerHTML=`<form id="${glyph?'authPortal':'checkoutIdentity'}">
      <h1>${title}</h1>
      <p>${phase==='challenge'&&authenticator?'Use your six-digit authenticator code or one-time recovery key.':sending?'Enter your email to request a single-use verification code.':proof&&phase!=='activate'?'If eligible, you’ll receive a code by email. Enter it within 15 minutes.':'Use your verified email to manage your services.'}</p>
      <div class="fields authInputs">
      ${input('Email','email','email','maxlength="140" autocomplete="username" autocapitalize="none"')}
      ${proof?input('One-time code','code','text',phase==='challenge'&&authenticator?'autocomplete="one-time-code" minlength="6" maxlength="32" autocapitalize="none"':'autocomplete="one-time-code" minlength="32" maxlength="32" autocapitalize="none"'):''}
      ${sending?'':input(phase==='login'||phase==='challenge'?'Password':'New password','password','password',
        'autocomplete="'+(phase==='login'||phase==='challenge'?'current':'new')+'-password" minlength="12" maxlength="128" placeholder="At least 12 characters"')}
      </div>
      <p class="portalError" role="alert"></p><p role="status"></p>
      <button class="btn primary" type="submit">${sending?'Email verification code':phase==='complete'&&purpose==='reset'?'Save password':proof?'Verify and sign in':'Sign in'}</button>
      <div class="authLink actions">${phase==='login'?link('join','Create an account')+link('reset','Forgot password?')+(preview?link('activate','Use owner code'):''):
        link('login','Back to sign in')+(phase==='complete'?link(purpose,'Request another code'):'')}</div>
      ${preview?'<p class="note">Private preview · Use fictional .test details only. No live email is sent.</p>':''}</form>`
    const f=node.querySelector('form'), error=f.querySelector('[role=alert]'),status=f.querySelector('[role=status]')
    f.elements.email.value=address
    if(resetToken){f.elements.code.value=resetToken;resetToken=""}
    status.textContent=message
    message=''
    f.onclick=e=>{
      const step=e.target.closest('[data-phase]')
      if(step&&!pending){address=f.elements.email.value;phase=step.dataset.phase;display()}
    }
    f.onsubmit=async e=>{
      e.preventDefault()
      if(pending)return
      pending=true
      const body=Object.fromEntries(new FormData(f))
      address=body.email.trim()
      const submit=f.querySelector('[type=submit]')
      submit.disabled=true
      error.textContent=''
      status.textContent=sending?'Requesting your code…':'Checking your details…'
      try{
        if(sending){
          purpose=phase
          await request('account-code',{email:address,purpose})
          phase='complete'
          display()
          node.querySelector('[name=code]').focus()
          return
        }
        const result=await request(phase==='complete'?'client-complete':phase==='activate'?'client-activate':'client-login',{...body,purpose})
        if(result.challenge){
          authenticator=!!result.authenticator
          phase='challenge'
          display()
          const next=node.querySelector('form')
          next.elements.password.value=body.password
          next.elements.code.focus()
          return
        }
        if(result.signIn){message='Your password was updated. Sign in to continue.';phase='login';display();return}
        f.reset()
        await done()
      }catch(err){error.textContent=err.message;status.textContent=''}
      finally{pending=false;submit.disabled=false}
    }
  }
  display()
}

function billingInputs(container,profile={},includeContact=true){
  const fields=[['name','Full name','name',60],['phone','Phone number','tel-national',10],
    ['company',includeContact?'Company (optional)':'Company name','organization',90],['tax_id','GSTIN or tax ID (optional)','off',24],
    ['address','Street address','street-address',180],['city','City','address-level2',60],
    ['region','State or region','address-level1',60],['postal','Postal code','postal-code',16],['country','Country','country-name',60]]
  container.innerHTML=fields.slice(includeContact?0:2).map(([key,label,auto,max])=>
    `<label ${key==='address'?'class="full"':''}>${label}<input name="${key}" autocomplete="${auto}" maxlength="${max}"
      ${key==='phone'?'type="tel" pattern="[0-9]{10}"':''} ${['company','tax_id'].includes(key)?'':'required'}></label>`).join('')
  for(const input of container.querySelectorAll('input'))input.value=profile[input.name]||''
}

// Store only opaque references locally. Verified clients can also resume from another device.
const checkoutForm=$('#checkoutForm'), orderFinder=$('#findOrderForm')
const orderKey='vee.checkout.v33'
const sessionOrder=()=>{
  try {return JSON.parse(sessionStorage.getItem(orderKey))||{}} catch {return {}}
}
const rememberOrder=record=>sessionStorage.setItem(orderKey,JSON.stringify(record))
const randomTicket=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
async function cartStamp(){
  const snapshot=[cartSelection(),cart.domain,cart.choice,cart.planner,cart.toolkit,cart.guide]
  const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(snapshot)))
  return Array.from(new Uint8Array(buffer)).join('-')
}
let checkoutDraft, openOrder, orderAccess, checkoutBusy=false, viewNumber=0
click('[data-return-cart]',()=>{leavePayment();showList()})
const draftFields=new Map()
function keepBilling(){
  if(!checkoutDraft||checkoutForm.hidden)return
  const values={}
  for(const field of checkoutForm.querySelectorAll('input:not([type=checkbox])'))if(field.name)values[field.name]=field.value
  draftFields.set(checkoutDraft.authenticated?checkoutForm.elements.email.value:'guest',values)
}
const summary=$('#checkoutAmount')
summary.classList.add('vhAmount')
$('#checkoutView').prepend(summary)
const reviewStep=document.createElement('button')
reviewStep.type='button'
reviewStep.className='btn outline'
reviewStep.textContent='Review order'
const reviewContact=document.createElement('p')
reviewContact.className='requestBrief'
const editContact=document.createElement('button')
editContact.type='button'
editContact.className='link'
editContact.textContent='Edit billing details'
checkoutForm.prepend(reviewContact,editContact)
const consentLine=checkoutForm.elements.consent.closest('label')
consentLine.before(reviewStep)
function billingStage(review){
  checkoutProgress($('#checkoutView'),review?3:2)
  const fields=checkoutForm.elements
  checkoutForm.querySelector('.fields').hidden=review
  $('#billingBlock').hidden=review||!checkoutDraft?.authenticated
  reviewStep.hidden=review
  consentLine.hidden=$('#payNow').hidden=!review
  fields.consent.required=review
  fields.consent.checked=false
  editContact.hidden=reviewContact.hidden=!review
  if(review){
    const billing=Array.from($('#billingFields').querySelectorAll('input')).map(i=>i.value.trim()).filter(Boolean)
    reviewContact.textContent=[fields.buyer.value,fields.email.value,fields.phone.value,...billing].join(' · ')
    panel.scrollTop=0
    editContact.focus({preventScroll:true})
  }
}
reviewStep.onclick=()=>{if(checkoutForm.reportValidity())billingStage(true)}
editContact.onclick=()=>{billingStage(false);checkoutForm.elements.buyer.focus()}
click('#reviewPayment',async()=>{
  const result=costOf(cart)
  if(cart.choice===3||!result || result.lines.some(line=>line.price===null))return
  if(!validateSites())return
  keepBilling()
  journey('Cart')
  journey('Checkout')
  const context=[extraSites().length?'Additional sites for setup review · '+extraSites().join(', '):'',cart.planner,cart.toolkit,cart.guide]
  if(cart.domain && cart.choice!==2 && !cart.registration){
    const parsed=parseDomain(cart.domain,cart.choice===1?'.com':'')
    if(!parsed.valid){$('#domainFeedback').textContent=parsed.error;domainField.focus();return}
    context.unshift((cart.choice===4?'Migration assessment · ':cart.choice===0?'Existing domain · ':'Preferred name only, registration excluded · ')+parsed.name)
  }
  const note=context.filter(Boolean).join('\n').trim()
  const rev=++viewNumber
  checkoutDraft=null
  checkoutForm.hidden=true
  checkoutForm.reset()
  const gate=$('#checkoutAccount')
  gate.hidden=true
  gate.replaceChildren()
  $('#billingFields').replaceChildren()
  $('#billingBlock').hidden=true
  checkoutForm.elements.email.readOnly=false
  $('#registrationChoice')?.remove()
  $('#checkoutError').textContent=''
  $('#checkoutAmount').textContent='One-time total · '+formatINR(result.first)
  const lines=result.lines.map(line=>line.label+' · '+formatINR(line.price))
  if(result.discount)lines.push('Package discount · −'+formatINR(result.discount))
  if(result.subtotal)lines.push('Next package invoice · '+formatINR(result.recurring)+(cart.term==='annual'?' per year':' per month'))
  if(cart.registration)lines.push('Domain renewal · '+formatINR(cart.registration.renewal)+' per year after this term')
  lines.push('One-time payment. We verify payment and service details before setup.')
  if(note)lines.push('','Project notes',note)
  $('#checkoutLines').textContent=lines.join('\n')
  const mode=$('#checkoutMode')
  mode.textContent='Checking payment options…'
  checkoutProgress($('#checkoutView'),1)
  view($('#checkoutView'),'Review checkout')
  try {
    const hostingDomain=[0,4].includes(cart.choice) && cart.domain && result.lines.some(line=>line.service==='host')?parseDomain(cart.domain).name:''
    const {channel,requireLogin,profile:client,prices,resume,edition,terms}=await requestAPI('checkout-options',{cart:cartSelection(),hostingDomain})
    if(rev!==viewNumber || !panel.open || $('#checkoutView').hidden)return
    if(!['preview','sandbox','live'].includes(channel))throw Error()
    const stamp=await cartStamp(), saved=sessionOrder()
    if(prices?.total!==Math.round(result.first*100))throw Error()
    const info=data.cart.setupTerms?['Sandbox only · Tax treatment pending',data.cart.support]:['Services before tax · '+formatINR(prices.net/100),'Included tax ('+prices.rate/100+'%) · '+formatINR(prices.tax/100),'Setup fee · '+formatINR(0)]
    lines.splice(result.lines.length+(result.discount?1:0),0,...info)
    $('#checkoutLines').textContent=lines.join('\n')
    if((requireLogin||!data.preview)&&result.lines.some(l=>l.service==='host')&&!cart.registration&&!hostingDomain){
      mode.textContent='Choose an existing domain or check and add a new domain before buying hosting.'
      return
    }
    if((requireLogin||!data.preview)&&!client){
      mode.textContent='Sign in or create your account to continue. Your cart will stay here.'
      gate.hidden=false
      identityForm(gate,requestAPI,async()=>{
        if(panel.open&&!$('#checkoutView').hidden&&rev===viewNumber)$('#reviewPayment').click()
      },data.preview)
      return
    }
    if(resume){
      rememberOrder({id:resume,stamp})
      await readOrder({id:resume,authenticated:true},true)
      return
    }
    if(!client && saved.stamp===stamp && saved.id && saved.ticket){
      await readOrder({id:saved.id,ticket:saved.ticket})
      return
    }
    if(cart.registration && cart.registration.channel!==channel || cart.code && channel!=='preview'&&cart.code!==data.cart.promotion?.code){
      mode.textContent='Check the domain again or remove the preview discount before continuing.'
      return
    }
    $('#policyReview')?.remove()
    if(edition&&terms){
      const policy=document.createElement('details')
      policy.id='policyReview'
      const label=document.createElement('summary')
      label.textContent='Service terms · '+edition
      policy.append(label)
      for(const [topic,body] of terms){
        const line=document.createElement('p')
        line.textContent=topic+' · '+body
        policy.append(line)
      }
      consentLine.before(policy)
    }
    const simulation=channel==='preview'
    mode.textContent=simulation?'Simulation only. Use a fictional name, ten digits and a .test email. No money moves.':
      channel==='sandbox'?'PayU sandbox. Use test details, a .test email and PayU test instruments only.':
      'Enter your contact details here. Enter payment details only on PayU. Hosting setup requires verified payment and domain ownership.'
    $('#paymentConsent').textContent=simulation?'Save my fictional order in the private preview.':
      'I agree to Veehoster saving this order and sharing my contact details and payment amount with PayU for this transaction.'
    if(edition)$('#paymentConsent').textContent+=' I accept the service terms ('+edition+').'
    $('#payNow span').textContent=simulation?'Start payment simulation':'Continue to PayU · '+formatINR(result.first)
    if(client){
      const f=checkoutForm.elements
      f.email.value=client.email
      f.email.readOnly=true
      f.buyer.value=client.name||''
      f.phone.value=client.phone||''
      billingInputs($('#billingFields'),client,false)
      const billingBox=$('#billingFields'),company=f.company,tax=f.tax_id
      const kind=document.createElement('label')
      kind.innerHTML='<span>Billing profile</span><select aria-label="Billing profile"><option>Individual</option><option>Business</option></select>'
      billingBox.prepend(kind)
      const select=kind.querySelector('select')
      select.selectedIndex=client.company||client.tax_id?1:0
      const toggle=()=>{
        company.required=select.selectedIndex===1
        company.parentElement.hidden=tax.parentElement.hidden=!company.required
        if(!company.required){company.value='';tax.value=''}
      }
      select.onchange=toggle
      toggle()
      $('#billingBlock').hidden=false
    }
    let profile
    if(cart.registration){
      const registration=cart.registration
      profile=await requestAPI('registrant-profile',{registration}).catch(()=>null)
      if(rev!==viewNumber||!panel.open||$('#checkoutView').hidden||stamp!==await cartStamp())return
      const choice=document.createElement(profile?.available?'label':'p')
      choice.id='registrationChoice'
      if(profile?.available){
        choice.className='requestPermission'
        const checkbox=document.createElement('input'),copy=document.createElement('span')
        checkbox.type='checkbox'
        checkbox.name='approveRegistration'
        copy.textContent=(simulation?'Simulate registration of ':'I authorise ResellerClub to register ')+
          registration.domain+' for '+registration.years+(registration.years===1?' year':' years')+
          ' after verified payment. Use this contact for all roles · '+profile.label+
          '. Leave unchecked for manual review.'
        choice.append(checkbox,copy)
      }else{
        choice.className='note'
        choice.textContent='We’ll confirm registrant details with you before registration. Automatic registration requires a signed-in account with one matching ResellerClub contact.'
      }
      checkoutForm.querySelector('.requestPermission').before(choice)
    }
    checkoutDraft={stamp,channel,edition,authenticated:!!client,revision:client?.revision,taxRate:prices.rate,total:prices.total,proof:profile?.proof,cart:cartSelection(),summary:result.summary,context:note,hostingDomain}
    const previous=draftFields.get(client?.email||'guest')
    if(previous)for(const [name,value] of Object.entries(previous)){
      const field=checkoutForm.elements.namedItem(name)
      if(field&&!field.readOnly)field.value=value
    }
    if(client&&previous&&(previous.company||previous.tax_id)){
      const kind=$('#billingFields select')
      kind.selectedIndex=1;kind.onchange()
    }
    checkoutForm.hidden=false
    billingStage(false)
  }catch{mode.textContent='Checkout could not be confirmed. Check your orders or return to the cart to send an enquiry.'}
})
checkoutForm.onsubmit=async event=>{
  event.preventDefault()
  if(checkoutBusy || !checkoutDraft)return
  if(!reviewStep.hidden)return reviewStep.click()
  const f=checkoutForm.elements, submit=$('#payNow'), error=$('#checkoutError')
  const draft=checkoutDraft
  checkoutBusy=submit.disabled=true
  error.textContent='Preparing your order…'
  try {
    if(await cartStamp()!==draft.stamp)throw Error('Your cart changed. Review it again.')
    const previous=sessionOrder()
    const ticket=previous.stamp===draft.stamp && !previous.id && previous.ticket || randomTicket()
    rememberOrder({ticket,stamp:draft.stamp})
    const {stamp,proof,revision,...order}=draft
    if(draft.authenticated){
      order.billing=Object.fromEntries(Array.from($('#billingFields').querySelectorAll('input'),input=>[input.name,input.value.trim()]))
      order.billing.name=f.buyer.value.trim()
      order.billing.phone=f.phone.value.trim()
      if(f.saveBilling.checked){
        const saved=await requestAPI('client-save-profile',{...order.billing,revision})
        draft.revision=saved.revision
        f.saveBilling.checked=false
      }
    }
    if(f.approveRegistration?.checked)order.registrationApproval={approved:true,proof}
    journey('Payment')
    const response=await requestAPI('checkout',{...order,ticket,industry:cart.industry,referrer:readReferral(),campaign:readCampaign(),name:f.buyer.value.trim(),email:f.email.value.trim(),
      phone:f.phone.value.trim(),consent:f.consent.checked})
    draftFields.clear()
    rememberOrder({ticket,stamp,id:response.id})
    if(draft===checkoutDraft){checkoutForm.reset();checkoutDraft=null}
    if(!panel.open || $('#checkoutView').hidden||checkoutDraft){toast('Order saved · '+response.id);return}
    await presentOrder(response,{id:response.id,ticket,authenticated:draft.authenticated})
  }catch(err){error.textContent=err.message||'Unable to start checkout. Check your order before retrying.'}
  finally{checkoutBusy=submit.disabled=false}
}
function handOff(gateway,channel){
  const target={sandbox:'https://test.payu.in/_payment',live:'https://secure.payu.in/_payment'}[channel]
  if(!target || gateway.action!==target)throw Error('Payment destination unavailable.')
  const form=document.createElement('form')
  form.method='post'
  form.action=target
  for(const [name,value] of Object.entries(gateway.fields)){
    const input=document.createElement('input')
    input.type='hidden';input.name=name;input.value=value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
  form.remove()
}
async function presentOrder(info,credentials){
  const {id,channel,payment,fulfillment,total,attempt}=info
  const label={preview:'Simulation',sandbox:'PayU sandbox',live:'PayU'}[channel]
  openOrder=info
  orderAccess=credentials
  $('#orderRef').textContent='Order '+id
  $('#paymentInfo').textContent=[label+' · '+formatINR(total),'Payment · '+payment,
    'Fulfilment · '+fulfillment,'Attempt '+attempt,...(info.items||[])].join('\n')
  const preview=channel==='preview'
  if($('#simulateActions'))$('#simulateActions').hidden=!(preview && payment==='Pending' && credentials.ticket)
  $('#retryOrder').hidden=!((credentials.ticket||credentials.authenticated) && payment==='Failed' && attempt<4)
  $('#paymentNote').textContent=(channel==='live'?'':'Test order only. No money was collected. ')+({
    Paid:fulfillment==='Completed'?'Your order is complete.':'Payment confirmed. Open Client Dashboard to check setup and domain verification.',
    Pending:preview?'Choose a simulated result.':'Awaiting verification. Check the status before trying another payment.',
    Failed:attempt<4 && (credentials.ticket||credentials.authenticated)?'Payment failed. You can retry this order.':'Payment failed. Contact us with your reference.',
    Review:'Payment needs review. Keep this reference and contact us before paying again.'
  }[payment])
  $('#paymentError').textContent=''
  paymentResult(info)
  const saved=sessionOrder()
  if(payment==='Paid' && saved.id===id && saved.stamp===await cartStamp()){
    resetProject()
    rememberOrder({ticket:saved.ticket,id})
  }
  if(info.gateway){
    $('#paymentNote').textContent='Opening PayU… Keep this order reference for tracking.'
    handOff(info.gateway,channel)
    delete info.gateway
  }
}
async function readOrder(credentials,refresh=false){
  const rev=++viewNumber
  const info=await requestAPI('order-status',{...credentials,refresh})
  if(rev===viewNumber && panel.open)await presentOrder(info,credentials)
}
async function paymentAction(button,op){
  if(checkoutBusy || !openOrder)return
  checkoutBusy=button.disabled=true
  $('#paymentError').textContent='Checking your order…'
  const target=openOrder
  try{
    const info=await requestAPI(op,{...orderAccess,attempt:target.attempt,refresh:true,outcome:button.dataset.outcome})
    if(openOrder===target && panel.open && !$('#paymentView').hidden)await presentOrder(info,orderAccess)
  }catch(err){$('#paymentError').textContent=err.message}
  finally{button.disabled=checkoutBusy=false}
}
click('[data-outcome]',button=>paymentAction(button,'order-simulate'))
click('#retryOrder',button=>paymentAction(button,'order-retry'))
click('#refreshOrder',button=>paymentAction(button,'order-status'))
click('#downloadOrder',()=>downloadLocal('Veehoster · '+$('#orderRef').textContent+'\n'+$('#paymentInfo').textContent+
  '\n'+$('#paymentNote').textContent+'\nStatus as of '+new Date(openOrder.updated).toISOString(),
  'Veehoster-'+openOrder.id+'.txt','text/plain'))
function findOrder(id=''){
  const saved=sessionOrder()
  orderFinder.reset()
  orderFinder.elements.reference.value=id||saved.id||''
  $('#resumeOrder').hidden=!saved.id || !!id && id!==saved.id
  $('#findError').textContent=''
  view($('#findOrder'),'Track your order')
}
click('#trackOrder',()=>findOrder())
click('#resumeOrder',async()=>{
  const {id,ticket}=sessionOrder()
  try{await readOrder({id,ticket,authenticated:!ticket},true)}catch(err){$('#findError').textContent=err.message}
})
orderFinder.onsubmit=async event=>{
  event.preventDefault()
  const f=orderFinder.elements
  try{await readOrder({id:f.reference.value.trim().toUpperCase(),email:f.email.value.trim()})}
  catch(err){$('#findError').textContent=err.message}
}
if(/^#payment\/(paid|failed|pending|review)$/.test(location.hash)){
  findOrder()
  if(sessionOrder().id)$('#resumeOrder').click()
}else if(/^#order=O-[A-F0-9]{12}$/.test(location.hash)){
  const returned=location.hash.slice(7)
  history.replaceState(null,'',location.pathname+location.search)
  findOrder(returned)
  if(sessionOrder().id===returned)$('#resumeOrder').click()
  else readOrder({id:returned,authenticated:true},true).catch(()=>{$('#findError').textContent='Sign in to your client dashboard or check your order below.'})
}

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



// Always compute from full invoice amounts, never rounded monthly equivalents.
function websiteEstimate(data, state) {
  const { goal, pages, tier, term, hosting, domain, extras } = state
  const minimum = goal >= 2 || pages > 6 ? 2 : goal === 1 || pages > 1 ? 1 : 0
  const chosen = Math.max(minimum, tier ?? minimum)
  const design = data.design[chosen]
  const host = data.hosting[hosting]
  const invoice = design[term] + (host?.[term] ?? 0)
  const year = invoice * (term === 'annual' ? 1 : 12)
  const savings = (design.monthly + (host?.monthly ?? 0)) * 12 - year
  const separate = [...extras]
  if (goal === 3) separate.push('Live checkout and payment integration')
  if (goal === 1 && chosen === 2) separate.push('Booking integration')
  if (domain !== 0) separate.push(domain === 1 ? 'Domain registration and renewal' : 'Domain choice and fees')
  return { minimum, chosen, design, host, invoice, year, savings, separate }
}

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

;(() => {
  const element = $('#landData')
  if (!element) return
  const info = JSON.parse(element.textContent)
  const hosting = $('#landHost')
  for(const [i,p] of info.design.entries()){
    const source=data.cart.plans.design
    Object.assign(p,{name:source.names[i],monthly:source.monthly[i],annual:source.annual[i]})
  }
  const shared=data.cart.plans.shared
  Object.assign(info.hosting[1],{monthly:shared.monthly[0],annual:shared.annual[0]})
  if(!data.cart.examplePricing)$('.landBillHead .eyebrow').textContent='Package estimate · INR'
  const link = $('#landPlan')
  let details
  function updatePackage() {
    const choice = info.options[$('[data-land-choice][aria-pressed=true]').dataset.landChoice]
    const term = $('[data-land-term][aria-pressed=true]').dataset.landTerm
    const pages = choice.single ? ['Home'] : ['Home',...info.pages]
    const state = { term, goal:choice.goal, hosting:Number(hosting.checked), pages:pages.length,
      extras:choice.extra ? [info.extra] : [], domain:0 }
    const {design, invoice, separate, year} = websiteEstimate(info,state)
    const rate = term === 'annual' ? ' / year' : ' / month'
    const amount = value => '₹'+value.toLocaleString('en-IN')+rate
    const scope = design.name+' design · '+(choice.single?'1 page':pages.length+' pages')
    const features = [info.goals[choice.goal], design.care, ...(hosting.checked ? ['Shared Launch hosting'] : [])]
    $('#landTitle').textContent = separate.length ? 'Base website cost' : choice.title
    $('#landExclusions').hidden = !separate.length
    $('#landExclusions').textContent = separate.length ? 'Priced separately · '+separate.join(', ') : ''
    $('#landTotal').textContent = amount(invoice)
    $('#landScope').textContent = scope+(term==='monthly'?' · ₹'+year.toLocaleString('en-IN')+' over 12 months':'')
    $('#landIncludes').replaceChildren(...features.map(value=>{
      const node = document.createElement('li')
      node.textContent = value
      return node
    }))
    $('#landHostPrice').textContent = amount(info.hosting[1][term])+' · '+info.hosting[1].storage
    $('#landSeparate').textContent = choice.single ? 'One page with the main action “'+choice.action+'”.' : 'Suggested pages · '+pages.join(', ')
    const url = new URL(link.href)
    url.search = new URLSearchParams({industry:info.profile,focus:choice.id,term,hosting:state.hosting})
    link.href = url.href
    $('[data-land-start]').href = url.href
    details = [choice.title,scope,choice.action,'Pages · '+pages.join(', '),...features,'Estimated base cost · '+amount(invoice)]
    if (separate.length) details.push('Please price separately · '+separate.join(', '))
  }
  click('[data-land-choice],[data-land-term]',button=>{press(button);updatePackage()})
  hosting.onchange = updatePackage
  const ready = () => all('.landPrep input:checked').map(item=>item.parentNode.textContent.trim())
  on('.landPrep input','change',()=>{
    const count=ready().length
    $('.landProgress').textContent = count ? count+' of 3 ready. Your enquiry will list the items you ticked.' : 'Tick what you have ready to include it in your enquiry.'
  })
  $('#landBrief').onclick = () => {
    const items = ready()
    prepare('web',[$('.landCategory').textContent.trim(),...details,
      items.length ? 'Ready to share · '+items.join(', ') : '', 'Please confirm costs and next steps.'].filter(Boolean).join('\n'))
  }
  updatePackage()
})()

// These rules run in the browser and again in the Worker. Never trust a client-supplied score.
const auditChecks = [
  ['Page title', 'Does the browser tab describe this page?', 'Give the page a specific title with your service and name.'],
  ['Main heading', 'Is there one clear main heading?', 'Use one H1 to explain what visitors can do here.'],
  ['Next step', 'Is there a visible link or button with a clear label?', 'Label the next action clearly, such as “Book a visit”.'],
  ['Mobile layout', 'Can you read the page on a phone without zooming?', 'Set a mobile viewport and test the layout on a phone.'],
  ['Image alternatives', 'Do meaningful images have text alternatives?', 'Describe informative images and give decorative images empty alt text.'],
  ['Section headings', 'Can you scan the page by its section headings?', 'Add descriptive H2 headings to break up the page.'],
  ['Search description', 'Does the page have a search description?', 'Write a short meta description specific to this page.'],
]
const moveFields = [
  ['Website type', 'Static website', 'WordPress', 'Online store', 'Custom application'],
  ['Hosting access', 'Not sure', 'cPanel', 'Other control panel', 'Provider assistance needed'],
  ['Site and database size', 'Not sure', 'Under 5 GB', '5–25 GB', 'Over 25 GB'],
  ['Email', 'Not sure', 'No mailboxes', 'Hosted separately', 'Move mailboxes too'],
  ['Restorable backup', 'Not verified', 'Tested copy available', 'No backup'],
  ['Current hosting expires', 'Not sure', 'Within 7 days', 'In 8–30 days', 'In over 30 days'],
]
const timelines = ['Exploring options', 'Within a month', 'Within a week']
function hubPlan(input) {
  if (!input || typeof input !== 'object') return null
  const { audit, move, domains, time } = input
  if (!Number.isInteger(time) || !timelines[time] || !Array.isArray(domains) || domains.length > 3 ||
      new Set(domains).size !== domains.length || domains.some(n => typeof n !== 'string' ||
        n.length > 69 || !/^[a-z0-9]{1,63}\.(in|com|co\.in|store|org)$/.test(n))) return null
  if (!audit && !move && !domains.length) return null
  const lines = [], actions = [], fixes = []
  if (input.site !== undefined) {
    if (!(audit || move) || typeof input.site !== 'string' || input.site.length>100 ||
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:[a-z]{2,63}|[a-z]{2,4}\.[a-z]{2})$/.test(input.site)) return null
    lines.push('Website · '+input.site)
  }
  let service = 'domains', next = 'Check registration and renewal prices for your shortlist.'
  let urgency = time === 2 ? 'High' : time === 1 ? 'Normal' : 'Exploring'
  let score, readiness
  if (audit) {
    if (!['Guided','HTML'].includes(audit.kind) || typeof audit.bits !== 'string' ||
        audit.bits.length !== auditChecks.length || /[^01]/.test(audit.bits)) return null
    const missing = auditChecks.filter((_,i) => audit.bits[i] === '0')
    fixes.push(...missing.map(c=>c[2]))
    score = (auditChecks.length - missing.length) + '/' + auditChecks.length
    lines.push(audit.kind+' audit · '+score+' passed'+(missing.length?'\nReview '+missing.map(c=>c[0].toLowerCase()).join(', ')+'.':''))
    if (missing.length || !domains.length) {
      service = 'web'
      next = missing[0]?.[2] || 'Test your main enquiry journey on a phone before launch.'
    }
  }
  if (move) {
    if (!Array.isArray(move) || move.length !== moveFields.length ||
        move.some((n,i) => !Number.isInteger(n) || n < 1 || n >= moveFields[i].length)) return null
    const [type, access, size, mail, backup, expiry] = move
    const urgent = expiry === 2
    if (urgent) urgency = 'High'
    if (urgent || expiry === 1) actions.push('Confirm the renewal date and keep the old service active through testing.')
    if (access === 1 || access === 4) actions.push('Ask your provider about export access and control of DNS.')
    if (backup !== 2) actions.push('Make a fresh backup and verify a restore before scheduling the switch.')
    if (size === 1 || size === 4) actions.push('Measure disk use and agree on storage and a transfer window.')
    actions.push([
      '', 'Copy files and test form delivery and redirects.',
      'Copy WordPress files and the database. Test plugins and permalinks on staging.',
      'Plan a final order and inventory sync. Test checkout before reopening.',
      'Match runtime versions, environment settings and scheduled jobs on staging.',
    ][type])
    if (mail !== 2) actions.push(['','Identify your mail provider and record current mail settings.','',
      'Keep existing MX and mail authentication records intact.',
      'Create destination mailboxes, sync messages and test sending and receiving.'][mail])
    actions.push('Test the copy and SSL, then update DNS. Keep a rollback option until traffic settles.')
    readiness = urgent || backup !== 2 || access === 4 ? 'Resolve blockers' :
      type >= 3 || size === 4 || mail === 4 || move.slice(1).includes(1) ? 'Plan with a specialist' : 'Ready for staging'
    lines.push('Hosting move · '+readiness+'\n'+move.map((v,i)=>moveFields[i][0]+' — '+moveFields[i][v]).join('\n'))
    service = 'host'
    next = actions[0]
  }
  if (domains.length) lines.push('Domain shortlist · '+domains.join(', '))
  lines.push('Timing · '+timelines[time], 'Next step · '+next)
  const report = [...lines]
  if (fixes.length) report.push('Page improvements\n'+fixes.map(f=>'• '+f).join('\n'))
  if (actions.length) report.push('Migration checklist\n'+actions.map((a,i)=>(i+1)+'. '+a).join('\n'))
  if (domains.length) report.push('Ask a registrar to confirm availability and renewal costs before purchase.')
  return { report:report.join('\n\n'), score, readiness, actions, service, next, urgency, brief: lines.join('\n\n') }
}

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

// Page-specific behaviour uses shared form and picker events.
function chooseValue(select,index){
  select.selectedIndex=index
  select.dispatchEvent(new Event('change',{bubbles:true}))
}

if($('.machines')){
  const fields=all('.builder select').slice(0,3)
  function updatePreset(){
    const match=all('[data-preset]').find(b=>fields.every(f=>f.selectedIndex===+b.dataset.preset))
    all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b===match))
    $('#presetText').textContent=match?$('b',match).textContent+' configuration applied. You can still adjust every choice.':'Choose resources individually or ask for a recommendation.'
  }
  click('[data-preset]',el=>fields.forEach(f=>chooseValue(f,+el.dataset.preset)))
  fields.forEach(f=>f.addEventListener('change',updatePreset))
}
on('#mailHost','input',field=>{
  const {name,valid}=parseDomain(field.value)
  all('[data-inbox]').forEach(b=>b.textContent=b.dataset.inbox+'@'+(valid?name:''))
  const invalid=!!field.value.trim()&&!valid
  field.setAttribute('aria-invalid',invalid)
  $('#mailHint').textContent=invalid?'Include a domain extension and leave out the email address.':'Addresses are a preview. No inbox will be created.'
})
click('[data-stage]',button=>{
  press(button)
  circle(all('.mapResult>div'),+button.dataset.stage)
})
on('.searchPreview input,.searchPreview textarea','input',()=>{
  const title=$('#seoTitle').value.trim(),desc=$('#seoCopy').value.trim()
  $('.snippet h3').textContent=title||'Start with your service and location'
  $('.snippet p').textContent=desc||'Describe what makes your service useful and give visitors a reason to learn more.'
  $('#searchCount').textContent=title.length+' title characters · '+desc.length+' description characters'
  $('.searchPreview [data-ask]').dataset.note=['I’d like to discuss search visibility.',title,desc].filter(Boolean).join('\n')
})
function showBrand(){
  const name=$('#brandName').value.trim()
  const active=$('[data-colour][aria-pressed=true]')
  $('.brandBoard').className='brandBoard tone'+active.dataset.colour
  $('.businessCard strong').textContent=name||'Your business'
  $('.businessCard span').textContent=active.textContent
  $('.colourLab [data-ask]').dataset.note='I like the '+active.textContent+' palette'+(name?' for '+name:'')+'.'
}
on('#brandName','input',showBrand)
click('[data-colour]',b=>{press(b);showBrand()})
on('.taskTime input','input',()=>{
  const a=$('#volume'),b=$('#duration'),out=$('#timeTotal'),action=$('.timeFace [data-ask]')
  const valid=a.value&&b.value&&a.validity.valid&&b.validity.valid
  action.dataset.note=''
  if(valid){
    const minutes=a.valueAsNumber*b.valueAsNumber
    out.textContent=Math.floor(minutes/60).toLocaleString('en-IN')+' hr '+minutes%60+' min'
    action.dataset.note='I’d like to review a task performed '+a.value+' times a week, taking about '+b.value+' minutes each time.'
  }else out.textContent=!a.validity.valid?'Use 1 to 1,00,000 whole tasks':!b.validity.valid?'Use 1 to 1,440 whole minutes':'Enter both values'
})
click('[data-sector-index]',el=>chooseValue($('.guide select'),+el.dataset.sectorIndex))
click('#startNote',el=>{
  const box=$('#noteDraft')
  box.hidden=!box.hidden
  el.setAttribute('aria-expanded',!box.hidden)
})
click('#addNote',()=>{
  const field=partnerForm.elements.details
  const note=$('#noteDraft p:not([hidden])').textContent
  if(!field.value.includes(note)){
    const draft=[field.value.trim(),note].filter(Boolean).join('\n')
    if(draft.length>field.maxLength){toast('Please shorten your introduction to make room.');return}
    field.value=draft
  }
  $('#noteDraft').hidden=true
  $('#startNote').setAttribute('aria-expanded','false')
  field.focus()
})
click('#downloadHandoff',()=>{
  const points=all('.handoff li').map(el=>'[ ] '+el.textContent.trim())
  const content=['Veehoster website handover','',...points,'',data.mail].join('\n')
  downloadLocal(content,'Veehoster-handover.txt','text/plain')
  toast('Your handover checklist is ready.')
})
if($('.tour')){
 const items=all('#directory .project')
 const notes=items.map(b=>b.dataset.note)
 const setTour=el=>{
   press(el)
   items.forEach((button,i)=>button.dataset.note=notes[i]+' Please focus on '+el.textContent.toLowerCase()+'.')
 }
 click('[data-tour]',setTour)
 setTour($('[data-tour]'))
}
click('[data-device]',button=>{
  press(button)
  const mobile=button.dataset.device==='1'
  const image=$('#caseCapture')
  image.src=image.src.replace(/Veehoster-(Phone|Homepage)\.jpg$/,'Veehoster-'+(mobile?'Phone':'Homepage')+'.jpg')
  image.alt='Veehoster '+button.textContent.toLowerCase()+' homepage'
  image.width=mobile?390:1348
  image.height=mobile?1135:926
  image.classList.toggle('isPhone',mobile)
})
click('#pitchNow',()=>{
  const url=$('#workURL')
  let valid=!url.value
  if(url.value){
    try{valid=['http:','https:'].includes(new URL(url.value).protocol)}catch{valid=false}
  }
  url.setAttribute('aria-invalid',!valid)
  $('#workError').textContent=valid?'':'Enter a full website URL beginning with https:// or http://.'
  if(!valid){url.focus();return}
  prepare('careers',[$('.guide select').value,url.value,$('#contribution').value.trim()].filter(Boolean).join('\n'))
})
if(inline){
 const field=inline.elements.service
 const syncTopic=()=>all('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===field.value))
 click('[data-topic]',el=>{field.value=el.dataset.topic;field.dispatchEvent(new Event('change',{bubbles:true}))})
 field.addEventListener('change',syncTopic)
 syncTopic()
}
click('[data-find]',el=>{
 const search=$('#search')
 $('#clear').click()
 search.value=el.dataset.find
 search.dispatchEvent(new Event('input'))
 search.focus()
})

on('.guide select','change',s=>{
 circle(all('.choice article',s.closest('.guide')),s.selectedIndex)
 const paired=$('.builder select');if(paired&&paired.options[s.selectedIndex]?.text===s.value){paired.selectedIndex=s.selectedIndex;selects.get(paired)?.()}
})
// Tools collect only the selections used in a brief. All editing stays in the page.
const selection=wrap=>all('.selectSet [aria-pressed="true"] span',wrap).map(el=>el.textContent)
const notes=new Map()
function multi(id,label,update){
 const box=$(id)
 if(!box)return
 function render(changed){
   const values=selection(box)
   update?.(box,values,changed)
   if(label&&changed)notes.set(id,values.length?label+' · '+values.join(', '):'')
 }
 click('.selectSet button',b=>{
   b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
   render(true)
 },box)
 click('.btn[href="#planner"]',()=>render(true),box)
 render(false)
 return render
}
function switcher(id,draw){
 const box=$(id)
 if(!box)return
 const buttons=all('.switchSet button',box)
 const update=()=>draw(box,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
 click('.switchSet button',b=>{press(b);update()},box)
 update()
 return update
}
function paintList(ul,values){
 ul.replaceChildren(...values.map(v=>{
   const li=document.createElement('li')
   li.textContent=v
   return li
 }))
}
function appendNote(field,note,out){
 if(!field.value.includes(note)){
   const combined=[field.value.trim(),note].filter(Boolean).join('\n')
   if(combined.length>field.maxLength){out.textContent='Shorten your existing text to make room for this note.';return}
   field.value=combined
 }
 out.textContent='Included in your introduction.'
 field.focus()
}
switcher('#launch',(box,i)=>circle(all('.journeyMap article',box),i))
switcher('#milestones',(box,i)=>circle(all('.milestones article',box),i))
for(const [id,label] of [['#moveList','I would like to move'],['#designNotes','Design details to discuss']]){
 multi(id,'',(box,values)=>{
   $('.toolCount',box).textContent=values.length?values.length+' selected':'Choose one or more items for a tailored enquiry.'
   $('[data-ask]',box).dataset.note=values.length?label+' · '+values.join(', '):label+'. Please help me start a checklist.'
 })
}
if($('#renewal')){
 const day=$('#expiry'),lead=$('#renewal select'),save=$('#calendarFile'),dateOut=$('#remindDate')
 const iso=d=>d.toISOString().slice(0,10)
 const stamp=d=>iso(d).replaceAll('-','')
 const today=()=>{
   const now=new Date()
   return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))
 }
 day.min=iso(today())
 day.max='9999-12-31'
 function dateValue(){
   save.disabled=true
   const d=day.valueAsDate
   if(!d||!day.validity.valid||d<today()){
     dateOut.textContent=day.value?'Choose an upcoming date.':'Choose an expiry date.'
     return
   }
   d.setUTCDate(d.getUTCDate()-parseInt(lead.value,10))
   if(d<today()){
     dateOut.textContent='That reminder date has passed. Choose a shorter notice period or contact your provider today.'
     return
   }
   dateOut.textContent=d.toLocaleDateString('en-IN',{dateStyle:'long',timeZone:'UTC'})
   save.disabled=false
   return d
 }
 day.oninput=lead.onchange=dateValue
 save.onclick=()=>{
   const d=dateValue()
   if(!d)return
   const start=stamp(d)
   d.setUTCDate(d.getUTCDate()+1)
   const created=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
   const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veehoster//Renewals//EN','BEGIN:VEVENT','UID:'+start+'-'+Date.now()+'@veehoster.com','DTSTAMP:'+created,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+stamp(d),'SUMMARY:Review domain renewal','DESCRIPTION:Check your registrar. Expiry date '+day.value+'.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
   downloadLocal(body,'Veehoster-renewal.ics','text/calendar')
   toast('Open the downloaded file to add your reminder.')
 }
}
if($('#capacity')){
 const use=$('#diskNow'),growth=$('#growthRate')
 function measureDisk(){
   const ok=use.value&&growth.value&&use.validity.valid&&growth.validity.valid
   const limit=Math.ceil(use.valueAsNumber*(1+growth.valueAsNumber/100)-1e-8)
   const valid=ok&&use.valueAsNumber>0&&growth.valueAsNumber<=1000
   const result=valid?limit.toLocaleString('en-IN')+' GB':!use.value||!growth.value?'Enter both figures':'Use positive storage and growth between 0 and 1,000%.'
   $('#diskTotal').textContent=result
   $('.capacity span').style.width=valid?Math.min(100,use.valueAsNumber/limit*100)+'%':'0'
   notes.set('disk',valid?'Target disk capacity · '+result:'')
 }
 use.oninput=growth.oninput=measureDisk
}
const paintInbox=multi('#addresses','Team addresses',(box,values)=>{
 const name=parseDomain($('#mailHost').value).name
 paintList($('.lineList',box),values.length?values.map(v=>v+(name?'@'+name:'')):['Choose an address to start.'])
})
on('#mailHost','input',()=>paintInbox?.(false))
multi('#siteMap','',(box,values,changed)=>{
 const count=values.length+1
 paintList($('ul',box),values)
 $('output',box).textContent=count+(count===1?' page':' pages')
 if(changed){
   const size=$('.builder select[name="Page count"]')
   if(size)chooseValue(size,count===1?0:count<=5?1:2)
   notes.set('sitemap','Pages · '+['Home',...values].join(', '))
 }
})
if($('#permissions')){
 const controls=all('.matrix input')
 function accessPlan(changed){
   const active=controls.filter(b=>b.checked)
   $('.matrix .fine').textContent=active.length?active.length+' permissions in this outline.':'No roles selected yet.'
   if(changed)notes.set('matrix',active.length?'Proposed access\n'+active.map(b=>b.getAttribute('aria-label')).join('\n'):'')
 }
 controls.forEach(b=>b.onchange=()=>accessPlan(true))
 accessPlan(false)
}
on('#campaign input','input',()=>{
 const link=$('#tagURL'),button=$('#copyLink')
 button.disabled=true
 $('#campaign [role=status]').replaceChildren()
 const [url,campaign,src,medium]=all('#campaign input').map(e=>e.value.trim())
 if(![url,campaign,src,medium].every(Boolean)){link.textContent='Fill in all four fields.';return}
 try{
   const dest=new URL(url)
   if(!/^https?:$/.test(dest.protocol)||dest.username||dest.password)throw Error()
   for(const [key,value] of Object.entries({source:src,medium,campaign})){
     dest.searchParams.set('utm_'+key,value.replace(/\s+/g,'-').toLowerCase())
   }
   link.textContent=dest.href
   button.disabled=false
 }catch{link.textContent='Use a full public URL starting with https:// or http://.'}
})
click('#copyLink',()=>copy($('#tagURL').textContent,$('#campaign [role=status]')))
if($('#contrastTest')){
 const textColour=$('#inkColour'),back=$('#paperColour')
 function luminance(col){
   const channels=col.slice(1).match(/../g).map(hex=>{
     const c=parseInt(hex,16)/255
     return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
   })
   return channels.reduce((y,x,i)=>y+x*[.2126,.7152,.0722][i],0)
 }
 function pair(){
   const sample=$('.contrastPanel>div')
   const a=textColour.value,b=back.value
   sample.style.background=b
   sample.style.color=a
   const [low,high]=[luminance(a),luminance(b)].sort((a,b)=>a-b)
   const ratio=(high+.05)/(low+.05)
   $('#contrast').textContent=(Math.floor(ratio*100)/100).toFixed(2)+':1 · '+(ratio>=4.5?'Good contrast for body text':'Try a stronger contrast')
   $('.contrastPanel [data-ask]').dataset.note='Please review these colours for my brand. Text '+a+' on '+b+'.'
 }
 on('.inkWells input','input',pair)
 click('#reverseInk',()=>{const a=back.value;back.value=textColour.value;textColour.value=a;pair()})
 pair()
}
multi('#humanCheck','',(box,values)=>{
 $('.reviewLane p',box).textContent=values.length?values.join(' · '):'Choose the actions that should wait for approval.'
 $('.reviewLane [data-ask]',box).dataset.note=values.length?'I want a review step for '+values.join(', ').toLowerCase()+'.':'Help me choose human approval points.'
})
const priority=switcher('#priority',(box,index)=>{
 const sector=$('.guide select').value
 const outline=all('.guide article:not([hidden]) .benefits li span')[index].textContent
 const [area,focus]=outline.split(' · ')
 $('.prioritySector',box).textContent=sector
 const planner=$('#sectorPlanner')
 const link=new URL(planner.href)
 link.search=new URLSearchParams({sector})
 planner.href=link.href
 planner.hidden=index!==0
 $('article .eyebrow',box).textContent=area
 $('article h3',box).textContent=focus
 $('article h3+p',box).textContent=['What information should a visitor see before they get in touch?','Who should receive the request and what would count as a completed task?','Which customer action should the campaign encourage?'][index]
 $('[data-ask]',box).dataset.note=[sector,area,focus].join(' · ')
})
if(priority)on('.guide select','change',priority)

if($('#roleMatch')){
 const [task,identity]=all('#roleMatch select')
 function matchRole(){
   $('#frontOffice').hidden=task.selectedIndex!==2
   const index=task.selectedIndex===2?2+identity.selectedIndex:task.selectedIndex
   $('.fitResult h3').textContent=$('b',roles[index]).textContent
   $('.fitResult p').textContent=$('h3+p',all('.role')[index]).textContent
   return index
 }
 task.onchange=identity.onchange=matchRole
 matchRole()
 click('#chooseMatch',()=>{
   const i=matchRole()
   chooseRole(i)
   roles[i].focus({preventScroll:true})
   $('#guide').scrollIntoView()
 })
 click('#applyMatch',()=>{
   chooseRole(matchRole())
   $('#apply').scrollIntoView()
   partnerForm.elements.person.focus({preventScroll:true})
 })
 multi('#agenda','',(_,values)=>$('#addAgenda').disabled=!values.length)
 click('#addAgenda',()=>appendNote(partnerForm.elements.details,'Topics to discuss · '+selection($('#agenda')).join(', '),$('#agenda [role=status]')))
}
click('#addStory',()=>{
 const out=$('#workStory [role=status]')
 const text=all('.storyBox input').map(el=>el.value.trim()).filter(Boolean)
 if(!text.length){out.textContent='Write one point to get started.';$('.storyBox input').focus();return}
 appendNote($('#contribution'),text.join('\n'),out)
})
on('#budget input','input',()=>{
 const fields=all('#budget input')
 const valid=fields.every(el=>el.validity.valid&&el.value!=='')
 const [setup,first,renew,care]=fields.map(el=>el.valueAsNumber)
 const start=setup+first+12*care,next=renew+12*care
 const totals=[start,next,start+next]
 all('.sumBoard dd').forEach((el,i)=>el.textContent=valid?money(totals[i]):'—')
 $('.sumBoard [role=status]').textContent=valid?'Monthly care is included for both years.':'Enter four non-negative amounts up to ₹10,00,00,000 each.'
 $('.sumBoard [data-ask]').dataset.note=valid?'My estimated budget is '+money(start)+' for year one and '+money(next)+' for year two. Please help me compare costs.':'I need help estimating total website costs.'
})
click('#diagnostic .switchSet button',press)
click('#reportIssue',()=>{
 const issue=$('#issue'),out=$('#diagnostic [role=alert]')
 if(!issue.value.trim()){out.textContent='Tell us what happened first.';issue.focus();return}
 out.textContent=''
 prepare('support',[$('#diagnostic [aria-pressed=true]').textContent,$('#issuePage').value.trim(),$('#issueTime').value.trim(),issue.value.trim()].filter(Boolean).join('\n'))
})
click('#sendQuestion',()=>{
 const field=$('#personalQuestion'),out=$('#ownQuestion [role=alert]')
 if(!field.value.trim()){out.textContent='Write a question first.';field.focus();return}
 out.textContent=''
 prepare('general',field.value.trim())
})
multi('#visitorPlan','Information for visitors')
function downloadLocal(body,name,type){
 const url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
 const a=document.createElement('a')
 a.download=name
 a.href=url
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}

// Website formats share the planner, store walkthrough and pricing comparison.
const formatButtons = all('[data-format]')
if (formatButtons.length) {
  const panels = all('.formatPanel'),
    storeGuide = $('#storeGuide')
  const type = $('.builder select[name="Website type"]')
  let manualType = false,
    settingType = false
  type?.addEventListener('change', () => {
    if (!settingType) manualType = true
  })
  function showFormat(index) {
    const selected = formatButtons[index]
    press(selected)
    circle(panels, index)
    if (type && !manualType) {
      settingType = true
      chooseValue(type, index)
      settingType = false
    }
  }
  function selectFromLink() {
    const hash = location.hash.slice(1)
    const i = formatButtons.findIndex((b) => b.id === hash)
    if (i >= 0) showFormat(i)
    if (['order', 'ready', 'storeGuide'].includes(hash)) {
      showFormat(2)
      storeGuide.open = true
    }
  }
  click('[data-format]', (b) => {
    showFormat(+b.dataset.format)
    if (location.protocol !== 'file:') history.replaceState(history.state, '', '#' + b.id)
  })
  window.addEventListener('hashchange', selectFromLink)
  selectFromLink()
}

on('#care input','change',()=>{
 const left=all('#care input:not(:checked)').map(b=>b.parentElement.textContent.trim())
 $('#care progress').value=5-left.length
 $('#care output').textContent=(5-left.length)+' of 5 complete'
 $('.health [data-ask]').dataset.note='Website care · '+(left.length?'Please review '+left.join(', '):'Review my completed checklist.')
})
click('[data-workflow]',b=>{press(b);circle(all('.pipeline'),+b.dataset.workflow)})
function estimate(){
 const f=$('#estimate'),{fee,rate,count}=f.elements,out=$('output',f)
 const number=count.valueAsNumber
 const format=value=>value.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
 all('[data-amount]',f).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.amount)===fee.valueAsNumber))
 all('[data-adjust]',f).forEach(b=>b.disabled=Number(b.dataset.adjust)<0?number<=1:number>=10000)
 attached.disabled=!f.checkValidity()
 out.classList.toggle('calcError',attached.disabled)
 fee.setAttribute('aria-invalid',String(!fee.validity.valid))
 count.setAttribute('aria-invalid',String(!count.validity.valid))
 if(attached.disabled){
   out.textContent=!fee.validity.valid?'Enter a quotation from ₹1 to ₹10,00,00,000 with up to two decimal places.':'Enter a whole number from 1 to 10,000 for projects.'
   return
 }
 // Match the dashboard by rounding each individual quotation to the nearest paisa.
 const perProject=Math.round(fee.valueAsNumber*Number(rate.value)+1e-7)/100
 const breakdown=number===1?'30% of '+format(fee.valueAsNumber):format(perProject)+' × '+number.toLocaleString('en-IN')+' projects'
 out.innerHTML=`<span>Estimated commission</span><strong>${format(perProject*number)}</strong><small>${breakdown}</small>`
}
click('[data-adjust]',b=>{
 const count=$('#projectCount')
 count.value=Math.max(1,Math.min(10000,(Math.trunc(count.valueAsNumber)||0)+Number(b.dataset.adjust)))
 estimate()
})
on('#estimate','submit',(f,e)=>{e.preventDefault();estimate()})
on('#estimate','input',estimate)
click('[data-amount]',b=>{ $('#estimate').elements.fee.value=b.dataset.amount;estimate() })
on('#estimate','reset',()=>requestAnimationFrame(estimate))
on('.filters select','change',s=>{
 let [a,b]=all('.filters select').map(t=>t.selectedIndex)
 all('#directory .project').forEach(el=>reveal(el,(!a||el.dataset.sector===$('.filters select').value)&&b<2))
 reveal($('#workNone'),!$('#directory .project:not([hidden])'))
 all('.gallery button').forEach((el,i)=>reveal(el,!a&&(!b||[2,3,3,4][i]===b)))
 reveal($('#gallery'),!!$('.gallery button:not([hidden])'))
 $('#workNone').textContent='No matching walkthroughs. Try another service or industry.'
})
const lib=$('.library')
if(lib){
 const search=$('#search'),cat=$('select',lib),entries=all('[data-cat]'),expand=$('#expand')
 function update(){
  const term=search.value.trim().toLowerCase()
  entries.forEach(t=>reveal(t,(!cat.selectedIndex||t.dataset.cat===cat.value)&&t.textContent.toLowerCase().includes(term)))
  const count=entries.filter(t=>!t.hidden).length
  $('#count').textContent=count+' '+(count===1?'result':'results')
  $('.empty').hidden=!!count
  if(expand){expand.disabled=!count;expand.textContent=count&&entries.every(t=>t.hidden||t.open)?'Collapse all':'Expand all'}
 }
 function clear(){cat.selectedIndex=0;selects.get(cat)?.();search.value='';update()}
 search.oninput=cat.onchange=update
 $('#clear').onclick=()=>{clear();search.focus()}
 entries.forEach(t=>t.ontoggle=update)
 let feedbackTimer
 click('[data-copy]',async el=>{
   const out=$('#shareStatus')
   clearTimeout(feedbackTimer)
   await copy(location.href.split('#')[0]+'#'+el.dataset.copy,out)
   if(!out.querySelector('textarea'))feedbackTimer=setTimeout(()=>out.replaceChildren(),3000)
 })
 function deepLink(){
  const target=entries.find(t=>'#'+t.id===location.hash)
  if(target){clear();target.open=true;$('summary',target).focus({preventScroll:true});target.scrollIntoView()}
 }
 window.addEventListener('hashchange',deepLink)
 update();deepLink()
}
})()
