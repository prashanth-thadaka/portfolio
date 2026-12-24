;(() => {
  const root = document.querySelector('#portalContent')
  const $ = (s) => root.querySelector(s)
  const icons = document.querySelector('#portalIcons').content
  const ico = (name) => icons.querySelector(`[data-symbol="${name}"]`).innerHTML
  const esc = (v) => String(v ?? '').replace(/[<>"'&]/g, (c) => '&#' + c.charCodeAt(0) + ';')
  const date = (v) =>
    new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const money = (n) =>
    (n / 100).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: n % 100 ? 2 : 0,
    })
  const alert = '<div role="alert" class="portalError"></div>'
  const submit = (caption, icon) =>
    alert + `<button class="btn primary" type="submit">${caption} ${ico(icon)}</button>`
  const input = (label, key, extra = '') => `<label>${label}<input name="${key}" required ${extra}></label>`
  const opts = (values) => values.map((v) => `<option>${esc(v)}</option>`).join('')
  const preview =
    'Private preview · Use invented names, .test emails and fictional project details. No real payouts.'
  let state,
    notice = '',
    destination = location.hash === '#new' ? 'new' : 'overview'
  const routes = {
    overview: ['Overview', 'LayoutDashboard'],
    new: ['Refer a client', 'UserPlus'],
    leads: ['Leads', 'ClipboardList'],
    commissions: ['Commissions', 'BadgeIndianRupee'],
    payments: ['Payments', 'Wallet'],
    manage: ['Owner review', 'ShieldCheck'],
  }
  const actions = {
    Submitted: ['Contacted', 'Quoted', 'Closed'],
    Contacted: ['Quoted', 'Closed'],
    Quoted: ['Quoted', 'Approved', 'Closed'],
    Approved: ['Paid'],
  }
  const instruction = {
    Submitted: 'Waiting for Veehoster to review your introduction.',
    Contacted: 'Veehoster has contacted the client.',
    Quoted: 'The commission is an estimate until it is approved.',
    Approved: 'Approved for payment. Watch for a payment reference.',
    Paid: 'Payment recorded. Check the reference below.',
    Closed: 'Closed without commission.',
  }
  async function api(op, body = {}) {
    const response = await fetch('/api/partner/' + op, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    if (!response.ok) throw Object.assign(Error(data.error || 'Try again.'),{status:response.status})
    return data
  }
  function goto(view) {
    if (location.hash === '#' + view) render()
    else location.hash = view
  }
  function auth(view) {
    const join = view === 'join',
      reset = view === 'recover'
    const admin = view === 'manage' || view === 'crm'
    const [title, subtitle, action] = admin
      ? ['Admin sign in', 'Use your authorised owner account.', 'Admin sign in']
      : join
        ? ['Create a partner ID', 'Register once to keep all your referrals together.', 'Create partner ID']
        : reset
          ? ['Recover your account', 'Use the recovery key you saved when you registered.', 'Reset password']
          : [
              'Partner sign in',
              view === 'new' ? 'Sign in to add a new referral.' : 'Welcome back. Sign in to your dashboard.',
              'Sign in',
            ]
    const accountField = (label, key, glyph, extra) => `<div><label for="auth-${key}">${label}</label>
       <div class="authControl">${ico(glyph)}<input required id="auth-${key}" name="${key}" ${extra}>
       ${key === 'password' ? `<button type="button" class="showPassword" aria-label="Show password" aria-pressed="false">${ico('Eye')}</button>` : ''}</div></div>`
    root.innerHTML = `<div class="pAuth"><aside class="passPane">
      ${admin ? '<div class="passBrand">' + ico('ShieldCheck') + ' Veehoster Admin</div>' : ''}
      ${document.querySelector('#portalWelcome').innerHTML}
      <h2>${admin ? 'Lead management' : 'One ID for every referral.'}</h2>
      <p>${admin ? 'Manage your sales pipeline, follow-ups, conversions and referral commissions.' : 'Track each introduction from the first quotation to your commission payment.'}</p>
      ${admin ? '' : '<a href="/partners/">Explore Refer &amp; Earn</a>'}
    </aside>
    <form id="authPortal">
    <h1>${title}</h1><p>${subtitle}</p>
    <div class="authInputs fields">
    ${join ? accountField('Your name', 'name', 'UserRound', 'minlength="2" maxlength="64" autocomplete="name" placeholder="Full name"') : ''}
    ${accountField(join || reset ? 'Test email' : admin ? 'Owner ID or test email' : 'Partner ID or test email', 'email', join || reset ? 'Mail' : 'UserRound', `maxlength="140" autocomplete="${join || reset ? 'email' : 'username'}" placeholder="${join || reset ? 'alex@example.test' : 'ID or alex@example.test'}" autocapitalize="none" spellcheck="false" ${join || reset ? 'type="email"' : ''}`)}
    ${reset ? accountField('Recovery key', 'recovery', 'KeyRound', 'autocomplete="off" spellcheck="false"') : ''}
    ${accountField(reset ? 'New test password' : 'Test password', 'password', 'LockKeyhole', `type="password" minlength="12" maxlength="128" autocomplete="${join || reset ? 'new' : 'current'}-password" placeholder="${join || reset ? 'At least 12 characters' : 'Enter your password'}"`)}
    </div>
    ${!admin && !join && !reset ? '<a class="recoverLink" href="#recover">Forgot password?</a>' : ''}
    ${submit(action, join ? 'UserPlus' : reset ? 'KeyRound' : 'LogIn')}
    <div class="authLink">${admin ? '<a href="/sign-in/">Choose another account</a>' : join || reset ? '<a href="#login">Back to partner sign in</a>' : 'New to Veehoster? <a href="#join">Create a partner ID</a>'}</div>
    <div class="authNotice">${ico('Info')}<span>Private preview. Use fictional details and a .test email. No real payouts.</span></div>
    </form></div>`
    const toggle = $('.showPassword')
    toggle.onclick = () => {
      const password = $('#auth-password')
      const show = password.type === 'password'
      password.type = show ? 'text' : 'password'
      toggle.setAttribute('aria-pressed', String(show))
      toggle.innerHTML = ico(show ? 'EyeOff' : 'Eye')
    }
    $('#authPortal').onsubmit = (event) =>
      run(event, async (data) => {
        const result = await api(
          join ? 'register' : reset ? 'recover' : 'login',
          admin ? { ...data, admin: true } : data,
        )
        if (!result.recovery) return goto(admin ? view : destination)
        root.innerHTML = `<div class="pCard keyBox"><h1>${join ? 'Partner ID created' : 'Password updated'}</h1><p>Partner ID</p><strong>${esc(result.id)}</strong><p>Save this recovery key in a safe place. It is shown only once. You need it to reset your test password.</p><code>${esc(result.recovery)}</code><button type="button" class="btn primary">${ico('CircleCheck')} I saved my key</button></div>`
        $('.keyBox button').onclick = () => goto(destination)
      })
  }
  async function run(event, action) {
    event.preventDefault()
    const form = event.currentTarget,
      btn = form.querySelector('[type=submit]'),
      err = form.querySelector('[role=alert]')
    const data = Object.fromEntries(new FormData(form))
    btn.disabled = true
    btn.setAttribute('aria-busy', 'true')
    err.textContent = ''
    try {
      await action(data)
    } catch (error) {
      err.textContent = error.message
    } finally {
      btn.disabled = false
      btn.removeAttribute('aria-busy')
    }
  }
  function newLead() {
    return `<form id="newClient" class="pCard"><h2>Client introduction</h2><p>Tell us what the client wants to achieve. Leave passwords, documents and financial details out.</p>
 <div class="fields">${input('Client or business name', 'client', 'minlength="2" maxlength="90"')}
 ${input('Client test email', 'email', 'type="email" placeholder="client@example.test" maxlength="140"')}
 <label class="full">Service<select name="service" data-enhance>${opts(state.services)}</select></label>
 <label class="full">Project brief<textarea name="brief" rows="4" required minlength="10" maxlength="800" placeholder="What do they need, and when would they like to start?"></textarea></label></div>
 <label class="permission"><input type="checkbox" name="consent" required>I have permission to make this introduction and share these details with Veehoster.</label>
 ${submit('Submit referral', 'Send')}</form>`
  }
  const total = (stage) => state.leads.reduce((sum, l) => sum + (l.stage === stage ? l.commission : 0), 0)
  function stats() {
    return `<div class="pStats">${[
      ['Leads', state.leads.length, 'ClipboardList'],
      ['Quoted · 30%', money(total('Quoted')), 'Clock'],
      ['Awaiting payment', money(total('Approved')), 'Wallet'],
      ['Paid', money(total('Paid')), 'CircleCheck'],
    ]
      .map(([label, value, i]) => `<div>${ico(i)}<span>${label}</span><b>${value}</b></div>`)
      .join('')}</div>`
  }
  function review(l) {
    if (!actions[l.stage]) return ''
    return `<form class="changeLead" data-id="${l.id}"><h3>Update referral</h3><div class="fields">
 <label>Next stage<select name="stage" data-enhance>${opts(actions[l.stage])}</select></label>
 <label data-amount>Quotation in INR<input type="number" min="1" max="100000000" step=".01" name="amount" value="${l.quote / 100 || ''}"></label>
 <label data-receipt>Payment reference<input maxlength="64" minlength="3" name="receipt"></label>
 <label class="full">Partner-visible update<input required maxlength="280" name="note"></label></div>
 <p data-rule></p>${submit('Save update', 'CircleCheck')}</form>`
  }
  function entry(l) {
    return `<details class="leadRow"><summary><span><b>${esc(l.client)}</b><small>${esc(l.service)} · ${l.id}</small></span><span class="badgeStage ${l.stage}">${l.stage}</span><span>${l.quote && l.stage !== 'Closed' ? money(l.commission) : '—'}</span>${ico('ChevronDown')}</summary>
 <div class="leadInfo"><h3>${esc(l.client)}</h3><p>${esc(l.email)} · ${date(l.submitted)}${state.management ? ' · ' + esc(l.referrer) + ' · ' + l.partner : ''}</p><p>${esc(l.brief)}</p>
 <div class="pNote">${l.quote && l.stage !== 'Closed' ? `${money(l.quote)} × 30% = <b>${money(l.commission)}</b><br>` : ''}${instruction[l.stage]}</div>
 <ol class="history">${l.trail.map((e) => `<li><b>${esc(e.stage)} ${e.stage === 'Quoted' ? money(e.quote) : ''}</b> · ${date(e.created)}<br>${esc(e.note)} ${e.receipt ? ' · Reference ' + esc(e.receipt) : ''}</li>`).join('')}<li>Submitted · ${date(l.submitted)}</li></ol>
 ${state.management ? review(l) : `<a href="mailto:info@veehoster.com?subject=Referral%20${l.id}">Ask about this lead</a>`}</div></details>`
  }
  function ledger(view) {
    const rows = state.leads.filter((l) =>
      view === 'payments'
        ? ['Approved', 'Paid'].includes(l.stage)
        : view === 'commissions'
          ? ['Quoted', 'Approved', 'Paid'].includes(l.stage)
          : true,
    )
    const over = view === 'overview'
    $('.ledger').innerHTML =
      `<div class="pLine"><h2>${over ? 'Recent leads' : routes[view][0]}</h2>${over ? '<a href="#leads">View all leads</a>' : rows.length ? `<button class="link" id="csv">${ico('FileDown')} Export CSV</button>` : ''}</div>
 <p>${view === 'payments' ? 'Approved amounts are outstanding. Open a paid lead to see its payment reference.' : view === 'commissions' ? 'Estimates use 30% of the latest quotation. Approval is recorded separately.' : 'Open a lead to see its brief, quotation and activity history.'}</p>
 ${!over && rows.length ? `<div class="fields"><label>Find a lead<input id="keyword" type="search" placeholder="Name, service or ID"></label><label>Status<select data-enhance id="stageFilter">${opts(['All stages', ...new Set(rows.map((l) => l.stage))])}</select></label></div>` : ''}
 <div id="leadList"></div>`
    let visible
    function filter() {
      const stage = $('#stageFilter')?.value || 'All stages',
        query = ($('#keyword')?.value || '').trim().toLowerCase()
      visible = over
        ? rows.slice(0, 5)
        : rows.filter(
            (l) =>
              (stage === 'All stages' || l.stage === stage) &&
              [l.client, l.service, l.id, l.partner].join(' ').toLowerCase().includes(query),
          )
      $('#leadList').innerHTML = visible.length
        ? `<div class="leadLabels"><span>Client</span><span>Status</span><span>Commission</span></div>` +
          visible.map(entry).join('')
        : `<div class="emptyLedger">${ico('ClipboardList')}<h3>${rows.length ? 'No matching leads' : view === 'payments' ? 'No approved payments yet' : view === 'commissions' ? 'No quotations yet' : 'Your first referral starts here'}</h3><p>${rows.length ? 'Change the search or status filter.' : 'New records will appear here as your referrals progress.'}</p>${!rows.length ? '<a href="#new">Refer a client</a>' : ''}</div>`
      root.querySelectorAll('.changeLead').forEach((form) => {
        const l = visible.find((item) => item.id === form.dataset.id)
        const change = () => {
          const stage = form.elements.stage.value
          for (const [key, enabled] of [
            ['amount', stage === 'Quoted'],
            ['receipt', stage === 'Paid'],
          ]) {
            const field = form.elements[key]
            field.required = enabled
            field.disabled = !enabled
            field.closest('label').hidden = !enabled
          }
          form.querySelector('[data-rule]').textContent =
            stage === 'Paid'
              ? 'Only record a completed external payment. This action never sends money.'
              : stage === 'Approved'
                ? 'Approval locks the quotation and makes the commission payable.'
                : ''
        }
        form.elements.stage.onchange = change
        change()
        form.onsubmit = (e) =>
          run(e, async (data) => {
            await api('update', {
              ...data,
              quote: Math.round(Number(data.amount) * 100),
              id: l.id,
              revision: l.revision,
            })
            notice = 'Updated ' + l.id
            await render()
          })
      })
      enhance()
    }
    if ($('#keyword')) $('#keyword').oninput = $('#stageFilter').onchange = filter
    filter()
    if ($('#csv'))
      $('#csv').onclick = () => {
        const csv = [
          ['Lead', 'Partner', 'Service', 'Stage', 'Quotation INR', 'Commission INR', 'Payment reference'],
          ...visible.map((l) => [
            l.id,
            l.partner,
            l.service,
            l.stage,
            l.quote / 100,
            l.stage === 'Closed' ? 0 : l.commission / 100,
            l.receipt || '',
          ]),
        ]
          .map((row) =>
            row
              .map(
                (value) =>
                  '"' +
                  String(value)
                    .replace(/^[-+=@]/, "'$&")
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(','),
          )
          .join('\r\n')
        const a = document.createElement('a')
        a.download = 'Veehoster-' + view + '.csv'
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      }
  }
  function enhance() {
    root
      .querySelectorAll('select[data-enhance]:not([hidden])')
      .forEach((s) => s.dispatchEvent(new Event('studio-picker', { bubbles: true })))
  }
  // Date fields are calendar days in India. Money is stored and summed in paise.
const salesStages = ['New','Contacted','Qualified','Proposal','Won','Lost']
const salesPriorities = ['High','Normal','Exploring']
const salesSources = ['Toolkit','Referral','Manual','Cart','Planner','Pricing','Website','Contact']
// The additional website channels share the existing inquiries foreign key.
function salesKeys(row) {
  if (row.source === 'Manual') return [null,null,row.id]
  if (row.source === 'Referral') return [null,row.id,null]
  return [row.id,null,null]
}
const salesReasons = ['Budget','Timing','No response','Chose another provider','Not a fit','Other']
const salesDay = (ms=Date.now()) => new Date(ms+19800000).toISOString().slice(0,10)
const salesOpen = r => !['Won','Lost'].includes(r.stage)
function salesMetrics(rows) {
  const wins = rows.filter(r=>r.stage==='Won')
  const lost = rows.filter(r=>r.stage==='Lost').length
  const open = rows.filter(salesOpen)
  const total = set => set.reduce((sum,r)=>sum+r.value,0)
  const rate = n => n ? Math.round(1000*wins.length/n)/10+'%' : '—'
  return {count:rows.length, open:open.length, pipeline:total(open), won:wins.length,
    lost, bookings:total(wins), conversion:rate(rows.length), winRate:rate(wins.length+lost),
    days:wins.length ? Math.round(wins.reduce((sum,r)=>sum+(r.closed-r.created),0)/8640000/wins.length)/10 : null}
}
function salesTasks(rows, today) {
  const pending = rows.filter(r=>salesOpen(r) && r.due)
    .sort((a,b)=>a.due.localeCompare(b.due) || salesPriorities.indexOf(a.priority)-salesPriorities.indexOf(b.priority))
  return {Overdue:pending.filter(r=>r.due<today),Today:pending.filter(r=>r.due===today),
    Upcoming:pending.filter(r=>r.due>today),Unscheduled:rows.filter(r=>salesOpen(r) && !r.due)}
}
function salesFilter(rows, filters, today) {
  const start = filters.days ? new Date(Date.parse(today)-(filters.days-1)*86400000).toISOString().slice(0,10) : ''
  const query = filters.query.trim().toLowerCase()
  return rows.filter(r=>(!filters.source || r.source===filters.source) &&
    (!filters.service || r.service===filters.service) && (!start || salesDay(r.created)>=start) &&
    (!query || [r.id,r.name,r.email,r.service,r.referrer,...(r.order?.attempts||[]).flatMap(a=>[a.txn,a.reference])].join(' ').toLowerCase().includes(query)))
}

// The same renderer runs in the CRM preview and on the server.
const messageTemplates = {
  enquiry: {
    title:'Enquiry follow-up',
    subject:'Your {service} enquiry with Veehoster',
    body:'Hi {name},\n\nThank you for asking about {service}. Which part of the project would you like to discuss first?',
    whatsapp:'Hi {name}, this is Veehoster following up on your {service} enquiry. What would you like to discuss first? Reply STOP to opt out.'
  },
  proposal: {
    title:'Proposal review',
    subject:'Questions about your {service} proposal?',
    body:'Hi {name},\n\nHave you had a chance to review the {service} proposal? Reply with any questions about the scope or timeline.',
    whatsapp:'Hi {name}, this is Veehoster. Do you have questions about the {service} proposal you requested? Reply STOP to opt out.'
  },
  reminder: {
    title:'Follow-up reminder',
    subject:'Following up on {service}',
    body:'Hi {name},\n\nAs requested, I’m checking back about {service}. Would you like to continue by email or arrange a call?',
    whatsapp:'Hi {name}, this is your requested follow-up from Veehoster about {service}. Is now a good time to continue? Reply STOP to opt out.'
  }
}
const emailFooter = '\n\nVeehoster\nYou asked us to follow up on this enquiry. You can unsubscribe below.'
function validEmailCopy(subject,body) {
  const safe = s => typeof s==='string' && !/[<>\u0000-\u0009\u000b-\u001f\u007f]|https?:|www\.|[\w-]+\.[a-z]{2,}\b|@/i.test(s) &&
    !/[{}]/.test(s.replace(/\{(name|service)\}/g,''))
  return safe(subject) && !subject.includes('\n') && subject.trim().length>=3 && subject.length<=110 &&
    safe(body) && body.includes('{name}') && body.includes('{service}') && body.length<=800
}
function messageCopy(lead,channel,template,custom) {
  const preset=messageTemplates[template]
  const fields={name:lead.name.replace(/[^\p{L}\p{M} '’-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60)||'there',service:lead.service}
  const render=s=>s.replace(/\{(name|service)\}/g,(_,key)=>fields[key])
  if(channel==='WhatsApp') return {body:render(preset.whatsapp),subject:'',fields}
  const copy=custom||preset
  return {subject:render(copy.subject),body:render(copy.body)+emailFooter,fields}
}
function messageTime(value) {
  if(typeof value!=='string'||!/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(value)) return NaN
  const t=Date.parse(value+':00+05:30')
  if(!Number.isFinite(t)||new Date(t+19800000).toISOString().slice(0,16)!==value) return NaN
  return t
}
function contactHours(ms) {
  const hour=new Date(ms+19800000).getUTCHours()
  return hour>=9 && hour<18
}

// Included only on the dashboard. The Worker authorises every read and write.
function salesDesk(snapshot, request, current) {
  let {rows,services,hosted,live,messages} = snapshot
  let tab = 'Overview', board = true, stage = '', focusDay = salesDay()
  const tabs = {Overview:'LayoutDashboard',Pipeline:'Columns3',Orders:'Wallet',Billing:'BadgeIndianRupee','Follow-ups':'CalendarClock',Messages:'MessageCircle',Analytics:'ChartColumn'}
  const filters = {query:'',days:0,service:'',source:''}
  const pick = (title,name,list,selected,any) => `<label>${title}<select data-enhance name="${name}">
    ${any?`<option value="">${any}</option>`:''}
    ${list.map(s=>`<option value="${esc(s)}" ${s===selected?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`
  const cash = paise=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',
    minimumFractionDigits:paise%100?2:0,maximumFractionDigits:2}).format(paise/100)
  const day = input => new Date(typeof input==='string'?input+'T00:00:00Z':input)
    .toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})
  const localTime = ms => day(ms)+' · '+new Date(ms).toLocaleTimeString('en-IN',
    {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
  const step = r=>salesStages.indexOf(r.stage)
  const pill = r=>`<span class="salesBadge tone${step(r)}">${esc(r.stage)}</span>`
  const source = r=>esc(r.source)+(r.referrer?' · '+esc(r.referrer):'')
  const blank = text=>`<p class="salesEmpty">${text}</p>`
  const jump = (title,label)=>`<button class="link" data-tab="${title}">${label} ${ico('ArrowRight')}</button>`
  const metric = (title,value,icon,hint)=>`<article><span>${ico(icon)} ${title}</span><strong>${value}</strong><small>${hint}</small></article>`
  const dueText = r=>r.due?`<span class="salesWhen ${r.due<focusDay?'late':''}">${ico('CalendarClock')} ${r.due===focusDay?'Today':day(r.due)}</span>`:''
  const leadRow = (r,reminder=false)=>`<button class="salesRow" data-lead="${r.id}">
    <span class="salesAvatar" aria-hidden="true">${esc(r.name[0].toUpperCase())}</span>
    <span><b>${esc(r.name)}</b><small>${reminder?esc(r.task||r.service):esc(r.service)+' · '+source(r)}</small></span>
    <span>${reminder?dueText(r)||'Schedule':pill(r)}</span>
    <b>${cash(r.value)}</b>${ico('ChevronRight')}</button>`
  const bar = (label,n,total,detail,tone=0)=>`<div class="salesBar tone${tone}">
    <div><span>${esc(label)}</span><b>${detail}</b></div>
    <div aria-hidden="true"><i style="width:${total?Math.min(100,n*100/total):0}%"></i></div></div>`
  const stageBars = list=>salesStages.map((label,i)=>{
    const group=list.filter(r=>r.stage===label)
    return bar(label,group.length,list.length,group.length+' · '+cash(group.reduce((a,r)=>a+r.value,0)),i)
  }).join('')
  function overview(list,m) {
    const tasks=salesTasks(list,focusDay)
    const due=[...tasks.Overdue,...tasks.Today]
    return `<div class="salesMetrics">
      ${metric('Open leads',m.open,'UserRound',m.count+' total leads')}
      ${metric('Pipeline value',cash(m.pipeline),'IndianRupee','Open opportunities')}
      ${metric('Due by today',due.length,'CalendarClock',tasks.Overdue.length+' overdue')}
      ${metric('Won value',cash(m.bookings),'CircleCheck',m.won+' won · '+m.conversion+' conversion')}
      </div>
      <div class="salesColumns">
        <section class="salesBox"><div class="salesLine"><h2>Follow-up queue</h2>${jump('Follow-ups','View all')}</div>
          ${due.length?due.slice(0,5).map(r=>leadRow(r,true)).join(''):blank('You’re caught up for today.')}
          ${tasks.Upcoming.length?`<h3>Coming up</h3>${tasks.Upcoming.slice(0,2).map(r=>leadRow(r,true)).join('')}`:''}
          ${tasks.Unscheduled.length?jump('Follow-ups',tasks.Unscheduled.length+' without a reminder'):''}
        </section>
        <section class="salesBox"><div class="salesLine"><h2>Pipeline snapshot</h2>${jump('Pipeline','Open board')}</div>
          ${stageBars(list)}</section>
      </div>
      <section class="salesBox"><div class="salesLine"><h2>Latest leads</h2>${jump('Pipeline','All leads')}</div>
        ${list.slice(0,5).map(r=>leadRow(r)).join('')||blank('Add a lead or receive your first website enquiry.')}</section>`
  }
  function pipeline(list) {
    const options=['All stages',...salesStages]
    const visible=stage?list.filter(r=>r.stage===stage):list
    return `<div class="salesLine"><h2>Sales pipeline</h2><div class="salesSwitch">
      <button data-mode="board" aria-pressed="${board}">${ico('Columns3')} Board</button>
      <button data-mode="list" aria-pressed="${!board}">${ico('ListChecks')} List</button></div></div>
      <div class="salesStages">${options.map((name,i)=>`<button data-stage="${i?name:''}" aria-pressed="${i?stage===name:!stage}">${name} · ${i?list.filter(r=>r.stage===name).length:list.length}</button>`).join('')}</div>
      ${board?`<div class="salesBoard">${salesStages.map((name,i)=>{
        if (stage && name!==stage) return ''
        const group=visible.filter(r=>r.stage===name)
        return `<section class="tone${i}"><h3>${name} <span>${group.length}</span></h3>
          <small>${cash(group.reduce((sum,r)=>sum+r.value,0))}</small>
          ${group.map(r=>`<button class="salesTile" data-lead="${r.id}">
            <small>${source(r)}${r.priority==='High'?' · High priority':''}</small>
            <b>${esc(r.name)}</b><span>${esc(r.service)}</span><strong>${cash(r.value)}</strong>
            ${dueText(r)||(!salesOpen(r)?esc(r.reason||'Converted'):'')}</button>`).join('')||blank('No leads')}</section>`
      }).join('')}</div>`:`<section class="salesBox">${visible.map(r=>leadRow(r)).join('')||blank('No leads in this selection.')}</section>`}`
  }
  function clientPanel(r){
    const client=r.order?.client
    if(!client)return ''
    const act=(op,title,kind='',key='')=>`<button type="button" class="link" data-client="${op}" data-kind="${kind}" data-key="${key}">${title}</button>`
    return `<details class="salesDetail"><summary>Client access &amp; services · ${openRequests(r)} open requests</summary>
      <p>Verify control of ${esc(r.email)} first. The one-time code grants access to every ${esc(r.order.channel)} order for this email.</p>
      <div class="actions">${act('issue','Issue access code')}${act('revoke','Revoke client access')}</div>
      <p id="rcCode" role="status"></p>
      ${client.services.filter(s=>s.eligible).map(s=>`<h3>${esc(s.label)}</h3>
        <div class="fields"><label>Hostname<input id="rcHost${s.kind}" maxlength="253" value="${esc(s.hostname)}" ${s.kind==='domain'?'readonly':''}></label>
        <label>Confirmed renewal date<input id="rcDate${s.kind}" type="date" value="${esc(s.renewal)}"></label></div>
        ${s.bill?`<p>Renewal ${esc(s.bill.id)} · ${cash(s.bill.total)} · ${esc(s.bill.payment)}</p>
        ${s.bill.access?`<p>Hosting · ${esc(s.state)}${s.bill.access==='Scheduled'&&s.bill.payment!=='Paid'?' · Suspension scheduled for '+day(s.bill.suspendOn):''}
          ${s.bill.suspendedAt?' · Suspended '+localTime(s.bill.suspendedAt):''}${s.bill.accessNote?' · '+esc(s.bill.accessNote):''}</p>
          ${s.bill.access==='Scheduled'&&s.bill.payment!=='Paid'?act('exempt','Waive suspension for this invoice',s.kind,s.bill.id):''}`:''}
        ${s.bill.alerts.map(a=>`<p>${esc(a.event||'Renewal')} · ${esc(a.channel)} · ${esc(a.state)} · ${localTime(a.updated)}</p>`).join('')}`:''}
        ${s.billing?`<p>Billing updates enabled · ${[s.email&&'Email',s.whatsapp&&'WhatsApp'].filter(Boolean).join(' and ')}</p>`:''}
        ${s.recent?.length?`<details><summary>Previous invoice messages</summary>
          ${s.recent.map(a=>`<p>${esc(a.event)} · ${esc(a.channel)} · ${esc(a.state)}<br>${esc(a.bill)} · ${localTime(a.updated)}</p>`).join('')}</details>`:''}
        <label class="salesCheck"><input id="rcPhone${s.kind}" type="checkbox" ${s.phoneHint?'checked':''}>I verified the client controls +91 ${esc(r.order.phone)} for WhatsApp. The client must opt in separately.</label>
        ${act('service','Confirm '+s.kind+' details',s.kind)}`).join('')}
      ${client.requests.map(req=>`<h3>${esc(req.action)} · ${esc(req.state)}</h3>
        <p>${esc(req.id)} · ${day(req.created)} · ${esc(req.details)}</p>
        ${req.state==='Open'?`<div class="fields"><label>Response to client<input id="rcReply${req.id}" maxlength="300"></label></div>
        <div class="actions">${act('Completed','Complete request',req.kind,req.id)}${act('Declined','Decline request',req.kind,req.id)}</div>`:`<p>${esc(req.response)}</p>`}`).join('')}
      <p id="rcClientNotice" role="alert"></p></details>`
  }
  function clientEvents(form,r,dirty,modal){
    form.querySelectorAll('[data-client]').forEach(button=>button.onclick=async()=>{
      const notice=$('#rcClientNotice'),{client:action,kind,key}=button.dataset
      if(dirty()){notice.textContent='Save the lead and reopen the order first.';return}
      const body={id:r.id,revision:r.revision,kind}
      let op='resolve'
      if(action==='issue'||action==='revoke'){
        if(!confirm((action==='issue'?'I verified ownership of this email and will deliver the code only to that address. ':'Revoke all client sessions and credentials for ')+r.email+'?'))return
        op='access'
        Object.assign(body,{confirm:r.email,revoke:action==='revoke'})
        $('#rcCode').textContent=''
      }else if(action==='exempt'){
        if(!confirm('Waive automatic hosting suspension for '+key+'? The invoice will remain payable.'))return
        op='exempt'
        Object.assign(body,{bill:key,confirm:true})
      }else if(action==='service'){
        op='service'
        Object.assign(body,{verifyPhone:$('#rcPhone'+kind).checked,hostname:$('#rcHost'+kind).value,renewal:$('#rcDate'+kind).value,
          serviceRevision:r.order.client.services.find(s=>s.kind===kind).revision})
      }else Object.assign(body,{request:key,state:action,response:$('#rcReply'+key).value})
      notice.textContent='Saving…'
      button.disabled=true
      try{
        const result=await request('crm-client-'+op,body)
        if(current!==version||!form.isConnected)return
        notice.textContent=''
        if(op==='access'){
          $('#rcCode').textContent=result.code?'One-time code (30 minutes) · '+result.code:'Access revoked.'
          return
        }
        modal.close()
        await reload('Client record updated.',r.id)
      }catch(err){notice.textContent=err.message}
      finally{button.disabled=false}
    })
  }
  const openRequests=r=>r.order.client?.requests.filter(req=>req.state==='Open').length||0
  function orders(list){
    const access=o=>o.client?.services?.find(s=>s.kind==='hosting'&&
      ['Review','Suspended','Suspending','Restoring'].includes(s.bill?.access))?.state
    const matches=(r,state)=>state==='Access'?!!access(r.order):state==='Setup'?!!(r.order.client?.setup||r.order.client?.registrationJob):state==='Requests'?openRequests(r)>0:!state||r.order.payment===state
    const group=list.filter(r=>r.order)
    const shown=group.filter(r=>matches(r,stage))
    const captured=group.filter(r=>r.order.channel==='live' && r.order.payment==='Paid')
    return `<div class="salesLine"><h2>Orders</h2><b>Live payments · ${cash(captured.reduce((sum,r)=>sum+r.order.total,0))}</b></div>
      <p>Open an order to review payment attempts and manage fulfilment. Live totals exclude simulations and sandbox orders.</p>
      <div class="salesStages">${['','Pending','Paid','Failed','Review','Requests','Setup','Access'].map(state=>
        `<button data-stage="${state}" aria-pressed="${stage===state}">${state||'All orders'} · ${group.filter(r=>matches(r,state)).length}</button>`).join('')}</div>
      <section class="salesBox">${shown.map(({id,name,order:o})=>`<button class="salesRow" data-lead="${id}">
        <span class="salesAvatar">${ico('Wallet')}</span>
        <span><b>${esc(name)} · ${id}</b><small>${esc(o.channel)} · ${esc(o.fulfillment)}${access(o)?' · Hosting '+esc(access(o)):''}${o.client?.setup||o.client?.registrationJob?' · Setup '+esc((o.client.setup||o.client.registrationJob).state):''}${openRequests({order:o})?' · Open request':''}</small></span>
        <span class="salesBadge tone${o.payment==='Paid'?4:o.payment==='Pending'?1:5}">${esc(o.payment)}</span>
        <b>${cash(o.total)}</b>${ico('ChevronRight')}</button>`).join('')||blank('No matching orders.')}</section>`
  }
  function orderDetails(o){
    if(!o)return ''
    const steps={'Ready':['In progress','On hold'],'In progress':['Completed','On hold'],'On hold':['In progress']}
    const jobs=[o.client?.registrationJob,o.client?.setup].filter(Boolean)
    const actions=o.payment==='Paid'?(jobs.some(j=>['Verifying','Checking'].includes(j.state))?[]:steps[o.fulfillment]||[]):
      o.channel!=='preview' && ['Pending','Failed'].includes(o.payment)?['verify']:[]
    return `<details open><summary>${esc(o.channel)} · ${cash(o.total)} · ${esc(o.payment)}</summary>
      <p>Fulfilment · ${esc(o.fulfillment)} · Phone ${esc(o.phone)}</p>
      ${jobs.map(j=>`<p><b>${j.kind==='registration'?'Domain registration':j.kind==='hosting'?(j.extension?'Hosting renewal':'WHM setup'):'Domain renewal'} · ${esc(j.state)}</b><br>
        ${esc(j.host)} · ${esc(j.note)}<br>${localTime(j.updated)}
        ${j.username?' · cPanel '+esc(j.username):''}${j.renewal?' · Next renewal '+day(j.renewal):''}</p>
        ${j.state==='Queued'?'<p>Starting manual work or placing the order on hold stops automatic fulfilment.</p>':''}
        ${j.state==='Review'?'<p>Check the provider record before taking over. Do not repeat the transaction.</p>':''}`).join('')}
      ${o.attempts.sort((a,b)=>b.attempt-a.attempt).map(a=>`<p>Attempt ${a.attempt} · ${esc(a.state)} · ${localTime(a.created)}<br>${esc(a.txn)}${a.reference?' · PayU '+esc(a.reference):''}</p>`).join('')}
      ${o.updates.sort((a,b)=>a.revision-b.revision).map(u=>`<p>${localTime(u.created)} · ${esc(u.status)}</p>`).join('')}
      ${o.payment==='Review'?'<p>Check the transaction in PayU. Fulfilment is blocked until reconciliation.</p>':''}
      <div class="actions">${actions.map(a=>`<button type="button" class="link" data-order-action="${a}">${a==='verify'?'Verify with PayU':a==='Completed'?'Mark completed':a==='On hold'?'Put on hold':'Start work'}</button>`).join('')}</div>
      <p id="orderNotice" role="status"></p></details>`
  }
  function reminders(list) {
    const tasks=salesTasks(list,focusDay)
    return `<h2>Follow-ups</h2><p>Open a lead to complete or reschedule a task. Dates use India time. Reminders appear here when you visit.</p>
      <div class="salesTasks">${Object.entries(tasks).map(([label,group])=>`<section class="salesBox">
        <h3 class="${label==='Overdue'?'late':''}">${label} · ${group.length}</h3>
        ${group.map(r=>leadRow(r,true)).join('')||blank('No leads in this group.')}</section>`).join('')}</div>`
  }
  function analytics(list,m) {
    const breakdown=(label,field,values)=>`<section class="salesBox"><h2>${label}</h2>
      <p>Wins / leads · Conversion · Won value</p>
      ${values.map(value=>{
        const a=salesMetrics(list.filter(r=>r[field]===value))
        return bar(value,a.won,a.count,a.won+'/'+a.count+' · '+a.conversion+' · '+cash(a.bookings),4)
      }).join('')}</section>`
    return `<div class="salesLine"><h2>Conversion analytics</h2>
      <button class="btn outline" id="salesExport" ${list.length?'':'disabled'}>${ico('FileDown')} Export metrics</button></div>
      <p>Leads are grouped by creation date. Won value reflects current deals, independent of invoices and commissions.</p>
      <div class="salesMetrics">
        ${metric('Lead conversion',m.conversion,'ChartColumn',m.won+' won / '+m.count+' leads')}
        ${metric('Win rate',m.winRate,'CircleCheck',m.won+' won / '+(m.won+m.lost)+' closed')}
        ${metric('Average win',m.won?cash(Math.round(m.bookings/m.won)):'—','IndianRupee',cash(m.bookings)+' won')}
        ${metric('Time to win',m.days===null?'—':m.days+' days','Clock','Mean time from creation')}
      </div>
      <div class="salesTasks">
        ${breakdown('By source','source',salesSources)}
        ${breakdown('By service','service',[...new Set(list.map(r=>r.service))])}
        <section class="salesBox"><h2>Lost opportunities</h2>
          ${[...new Set(list.filter(r=>r.stage==='Lost').map(r=>r.reason))].map(reason=>{
            const n=list.filter(r=>r.stage==='Lost'&&r.reason===reason).length
            return bar(reason,n,m.lost,n+' of '+m.lost,5)
          }).join('')||blank('No losses recorded.')}</section>
        <section class="salesBox"><h2>Lead cohorts</h2><p>Created each month · Wins / leads · Won value</p>
          ${[...new Set(list.map(r=>salesDay(r.created).slice(0,7)))].map(month=>{
            const a=salesMetrics(list.filter(r=>salesDay(r.created).startsWith(month)))
            return bar(month,a.won,a.count,a.won+'/'+a.count+' · '+cash(a.bookings),1)
          }).join('')||blank('No lead history yet.')}</section>
      </div>`
  }
  function calendar(r) {
    // Keep contact names, email addresses and notes out of shared calendars.
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z')
    const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veehoster//CRM//EN','BEGIN:VEVENT',
      'UID:'+r.id+'@veehoster.com','SEQUENCE:'+r.revision,'DTSTAMP:'+stamp,
      'DTSTART;VALUE=DATE:'+r.due.replaceAll('-',''),'SUMMARY:Veehoster follow-up '+r.id,
      'END:VEVENT','END:VCALENDAR',''].join('\r\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}))
    a.download='Veehoster-'+r.id+'.ics'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function exportMetrics(list) {
    const csv=['Source,Stage,Leads,Value INR']
    for (const source of salesSources) for (const stage of salesStages) {
      const group=list.filter(r=>r.source===source && r.stage===stage)
      csv.push([source,stage,group.length,(group.reduce((sum,r)=>sum+r.value,0)/100).toFixed(2)].join(','))
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([csv.join('\r\n')],{type:'text/csv'}))
    a.download='Veehoster-sales-'+focusDay+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
    const pendingMessage=m=>['Scheduled','Sending'].includes(m.state)
  const templateSelect=()=>`<label>Message template<select name="template" data-enhance>
    ${Object.entries(messageTemplates).map(([k,v])=>`<option value="${k}">${v.title}</option>`).join('')}</select></label>`
  function communications(list) {
    const leads=new Map(list.map(r=>[r.id,r]))
    const items=messages.entries.filter(m=>leads.has(m.lead))
    const upcoming=items.filter(pendingMessage).reverse()
    const completed=items.filter(m=>!pendingMessage(m)).sort((a,b)=>b.updated-a.updated)
    const row=m=>`<button class="messageRow" data-conversation="${m.lead}">
      ${ico(m.channel==='Email'?'Mail':'MessageCircle')}
      <span><b>${esc(leads.get(m.lead).name)}</b><small>${m.channel} · ${messageTemplates[m.template].title}</small></span>
      <span class="messageStatus ${m.state}">${m.mode==='Preview'&&m.state==='Scheduled'?'Preview · ':''}${m.state}</span>
      <small>${localTime(pendingMessage(m)?m.scheduled:m.updated)}</small>${ico('ChevronRight')}</button>`
    return `<div class="salesLine"><h2>Communications</h2>
      <button id="manageCopy" class="btn outline">${ico('ClipboardList')} Templates</button></div>
      <div class="messageModes">${Object.entries(messages.modes).map(([k,v])=>`<span>${ico(k==='Email'?'Mail':'MessageCircle')} ${k} · ${v}</span>`).join('')}</div>
      <p>${Object.values(messages.modes).includes('Preview')?'Preview mode simulates due messages when you refresh the CRM. No messages leave the site.':'Only live channels can send. Paused channels need provider setup.'} Select one lead to review permission and schedule a follow-up.</p>
      <div class="salesColumns">
        <div><section class="salesBox"><h3>Scheduled · ${upcoming.length}</h3>
          ${upcoming.map(row).join('')||blank('No follow-ups scheduled.')}</section>
        <section class="salesBox"><h3>History · ${completed.length}</h3>
          ${completed.map(row).join('')||blank('Completed and cancelled messages will appear here.')}</section></div>
        <section class="salesBox"><h3>Choose a lead</h3>
          ${list.map(r=>`<button class="messageRow contactChoice" data-conversation="${r.id}">
            <span><b>${esc(r.name)}</b><small>${esc(r.service)}</small></span>${pill(r)}${ico('ChevronRight')}</button>`).join('')||blank('Add a lead or clear the filters.')}</section>
      </div>`
  }
  function messageDialog(title,body) {
    const modal=$('#salesDialog')
    if(modal.open) modal.close()
    modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${esc(title)}</h2>
      <button aria-label="Close messages" id="salesClose">${ico('X')}</button></div>
      <div id="messageBody">${body}</div>`
    $('#salesClose').onclick=()=>modal.close()
    enhance()
    modal.showModal()
    modal.scrollTop=0
    return $('#messageBody')
  }
  async function changeMessage(op,body,button,success) {
    const modal=$('#salesDialog'), box=$('#messageBody')
    const alert=box.querySelector('[role=alert]')
    alert.textContent=''
    button.disabled=true
    try {
      await request(op,body)
      if(current!==version) return
      if(box.isConnected) modal.close()
      await reload(success)
    } catch(err) {
      if([401,403].includes(err.status) && current===version) return render()
      alert.textContent=err.message
      button.disabled=false
    }
  }
  function templatesEditor() {
    const box=messageDialog('Message templates',`<form id="copyForm">
      <div class="fields">${templateSelect()}</div>
      <h3>Email</h3><p>Include {name} and {service} in the body. Use plain text without links. The unsubscribe footer is added automatically.</p>
      <label class="formLabel">Subject<input required name="subject" maxlength="110"></label>
      <label class="formLabel">Message<textarea class="draft" name="body" required maxlength="800" rows="5"></textarea></label>
      <div class="actions"><button class="btn primary">Save email template</button>
        <button type="button" class="link" id="defaultCopy">Restore default text</button></div>
      <div role="alert" class="portalError"></div>
      <h3>WhatsApp</h3><p>The wording must match the template approved in Meta. Only the name and service change.</p>
      <div class="messageText"></div>
      <small>Changes apply to future schedules. Previously approved messages keep their original text.</small></form>`)
    const form=$('#copyForm'),f=form.elements
    function show(original=false) {
      const key=f.template.value
      const v=messageTemplates[key], copy=original?v:messages.copies[key]||v
      f.subject.value=copy.subject
      f.body.value=copy.body
      box.querySelector('.messageText').textContent=v.whatsapp
    }
    f.template.onchange=()=>show()
    $('#defaultCopy').onclick=()=>show(true)
    form.onsubmit=e=>{
      e.preventDefault()
      changeMessage('crm-template',Object.fromEntries(new FormData(form)),form.querySelector('button'),'Email template saved.')
    }
    show()
  }
  function messageHistory(m) {
    return `<article class="messageEvent"><div class="salesLine"><b>${m.channel} · ${esc(m.destination)}</b>
      <span class="messageStatus ${m.state}">${m.state}</span></div>
      <p>${messageTemplates[m.template].title} · ${m.mode}</p>
      <p>Scheduled for ${localTime(m.scheduled)} IST</p>
      <details><summary>View message and permission</summary>
        <div class="messageText">${esc((m.subject?m.subject+'\n\n':'')+m.body)}</div>
        <small>Approved ${localTime(m.created)} · ${esc(m.permission)}</small>
        ${m.provider_id?`<small>Provider reference · ${esc(m.provider_id)}</small>`:''}</details>
      <p>${esc(m.detail)} ${m.detail?'· ':''}${localTime(m.updated)}</p>
      <div class="actions">
        ${m.state==='Scheduled'?`<button data-cancel="${m.id}" class="link">Cancel schedule</button>`:''}
        ${m.stopped?'<b>Opted out</b>':`<button class="link late" data-stop="${m.id}">Record opt-out</button>`}
      </div></article>`
  }
  async function conversation(lead) {
    if(!lead) return
    const box=messageDialog(lead.name,`<p role="status">Loading communication history…</p>`)
    let history
    try {history=await request('crm-messages',{id:lead.id})}
    catch(err) { if(box.isConnected) box.textContent=err.message; return }
    if(!box.isConnected || current!==version) return
    const active=history.results.some(pendingMessage)
    const slot=salesOpen(lead)&&!active
    const date=lead.due && messageTime(lead.due+'T10:00')>Date.now()?lead.due:salesDay(Date.now()+86400000)
    box.innerHTML=`<div class="salesLine">${pill(lead)} <small>${esc(lead.service)} · ${lead.id}</small></div>
      <div role="alert" class="portalError"></div>
      ${slot?`<form id="sendLater">
        <h3>Schedule a follow-up</h3>
        <div class="salesSwitch">${['Email','WhatsApp'].map(c=>`<button type="button" data-channel="${c}" aria-pressed="${c==='Email'}">
          ${ico(c==='Email'?'Mail':'MessageCircle')} ${c}</button>`).join('')}</div>
        <p id="deliveryMode"></p>
        <div class="fields">
          ${templateSelect()}
          <label>Recipient<input name="destination" maxlength="16" autocomplete="off"></label>
          <label>Date and time (IST)<input type="datetime-local" name="when" required value="${date}T10:00"></label>
          <label>Permission source and date<input name="permission" required minlength="5" maxlength="160" placeholder="e.g. Enquiry form, 23 Dec"></label>
        </div>
        <small>09:00–17:59 IST · Up to 30 days ahead · One pending message per lead or destination.</small>
        <div class="messageText" aria-live="polite"></div>
        <label class="salesCheck"><input type="checkbox" name="consent" required> This recipient explicitly requested follow-ups from Veehoster on this channel.</label>
        <label class="salesCheck"><input type="checkbox" name="approved" required> I approve this one message, recipient and time.</label>
        <div role="alert" class="portalError" id="scheduleError"></div>
        <button class="btn primary" id="scheduleButton"></button>
      </form>`:blank(active?'A follow-up is pending. Cancel it before scheduling another.':'This lead is closed. You can still review its history.')}
      <section class="conversationLog"><h3>Communication history · ${history.results.length}</h3>
        ${history.results.map(messageHistory).join('')||blank('No previous messages for this lead.')}</section>`
    enhance()
    box.querySelectorAll('[data-cancel],[data-stop]').forEach(b=>b.onclick=()=>{
      const stop=b.dataset.stop
      if(!confirm(stop?'Block this destination across all leads and cancel its pending follow-ups?':'Cancel this scheduled follow-up?'))return
      changeMessage(stop?'crm-stop':'crm-cancel',{id:lead.id,message:stop||b.dataset.cancel},b,stop?'Opt-out recorded.':'Schedule cancelled.')
    })
    if(!slot) return
    const form=$('#sendLater'),f=form.elements,button=$('#scheduleButton')
    let channel='Email', copy
    function previewCopy(){
      const mode=messages.modes[channel]
      const blocked=channel==='Email'&&history.emailBlocked
      const template=f.template.value
      copy=messageCopy(lead,channel,template,messages.copies[template])
      form.querySelector('.messageText').textContent=(copy.subject?copy.subject+'\n\n':'')+copy.body+(copy.subject?'\n[Personal unsubscribe link]':'')
      $('#deliveryMode').textContent=blocked?'This address opted out of email.':mode==='Preview'?
        'Preview only. No external delivery.'+(channel==='WhatsApp'?' Use +12025550100 to +12025550199.':''):
        mode==='Paused'?'Provider configuration is incomplete.':'Live delivery. Check the recipient carefully.'
      button.disabled=blocked||mode==='Paused'
      button.textContent=mode==='Preview'?'Schedule simulation':'Schedule '+channel
      f.approved.checked=false
    }
    function setChannel(next){
      channel=next
      form.querySelectorAll('[data-channel]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.channel===channel))
      f.destination.readOnly=channel==='Email'
      f.destination.required=channel==='WhatsApp'
      f.destination.type=channel==='Email'?'email':'tel'
      f.destination.value=channel==='Email'?lead.email:''
      f.destination.placeholder=messages.modes[channel]==='Preview'?'+12025550100':'+ country code and number'
      f.permission.value=''
      f.consent.checked=false
      previewCopy()
    }
    form.querySelectorAll('[data-channel]').forEach(b=>b.onclick=()=>setChannel(b.dataset.channel))
    f.template.onchange=previewCopy
    form.oninput=e=>{
      if(e.target!==f.approved) f.approved.checked=false
      if(e.target===f.destination) f.consent.checked=false
    }
    setChannel('Email')
    form.onsubmit=e=>{
      e.preventDefault()
      const when=messageTime(f.when.value)
      if(!contactHours(when)||when<=Date.now()||when>Date.now()+30*86400000){
        $('#scheduleError').textContent='Choose a future time from 09:00 to 17:59 IST within 30 days.'
        return
      }
      $('#scheduleError').textContent=''
      changeMessage('crm-schedule',{id:lead.id,revision:lead.revision,profileVersion:lead.profileVersion,
        channel,mode:messages.modes[channel],destination:f.destination.value,phone:f.destination.value,
        template:f.template.value,subject:copy.subject,body:copy.body,when:f.when.value,
        consent:f.consent.checked,approved:f.approved.checked,permission:f.permission.value},button,
        messages.modes[channel]==='Preview'?'Simulation scheduled. No external delivery.':'Follow-up scheduled.')
    }
  }

    // This view has its own date range. Lead creation filters must never hide debt.
  let period=30, queue='overdue', page=0
  const queues={overdue:'Overdue',upcoming:'Renewals',suspended:'Suspended',
    checks:'Check status',payments:'Payments',history:'Automation history'}
  const billingPageSize=12
  function billingReport(report){
    const {channel,now,today,revenue,overdue,overdueTotal,upcoming,suspended,payments}=report
    const {total,previous,renewals,from}=revenue
    const real=channel==='live'
    const comparison=previous?new Intl.NumberFormat('en-IN',{style:'percent',signDisplay:'exceptZero',
      maximumFractionDigits:1}).format((total-previous)/previous)+' vs previous period':'No prior collections'
    const peak=Math.max(total,previous)
    const amount=n=>cash(n).replaceAll(',',',<wbr>')
    const count=(n,label)=>n+' '+label+(n===1?'':'s')
    return `<div class="salesLine"><div><h2>Owner billing</h2>
        <p>${real?'Live · PayU':channel==='sandbox'?'Sandbox · Test payments only':'Preview · Simulated payments only'} · ${localTime(now)} IST</p></div>
        <div class="salesSwitch" role="group" aria-label="Collection period">${[7,30,90].map(n=>
          `<button data-period="${n}" aria-pressed="${period===n}">${n} days</button>`).join('')}</div></div>
      <div class="salesMetrics">
        ${metric(real?'Gross collected':'Test payments',amount(total),'IndianRupee',count(payments.length,'payment')+' · '+period+' days')}
        ${metric('Overdue',amount(overdueTotal),'Wallet',count(overdue.length,'unpaid invoice'))}
        ${metric('Renewals',upcoming.length,'CalendarClock','Next 30 days including today')}
        ${metric('Suspended',suspended.length,'Ban','Confirmed hosting suspensions')}
      </div>
      <div class="salesColumns">
        <section class="salesBox"><h3>${real?'Revenue comparison':'Test payment comparison'}</h3>
          <p>${day(from)} – ${day(today)} · ${comparison}</p>
          ${bar('Last '+period+' days',total,peak,cash(total),0)}
          ${bar('Previous '+period+' days',previous,peak,cash(previous),2)}
        </section>
        <section class="salesBox"><h3>Payment breakdown</h3>
          <p>${payments.length?'Average payment · '+cash(Math.round(total/payments.length)):'No payments in this period.'}</p>
          ${bar('New orders',total-renewals,total,cash(total-renewals),0)}
          ${bar('Renewals',renewals,total,cash(renewals),4)}
        </section>
      </div>
      <div class="salesStages" role="group" aria-label="Billing records">${Object.entries(queues).map(([key,label])=>
        `<button data-queue="${key}" aria-pressed="${key===queue}">${label}${key==='history'?'':' · '+report[key].length}</button>`).join('')}</div>
      <section class="salesBox" id="billingRecords" aria-live="polite"></section>`
  }

  function billingRow(item,order,today){
    const {lead,kind,bill,hostname,due,access,payment}=item
    const history=queue==='history', paid=queue==='payments'
    const state=history?item.state:paid?kind:queue==='suspended'?'Suspended':payment
    const tone=['Completed','Paid','Restored','Delivered','Sent'].includes(state)?4:
      ['Review','Failed','Suspended','Unpaid'].includes(state)?5:1
    const wrap=value=>String(value).split(/(\S{16})/u).map(esc).join('<wbr>')
    const title=history?item.event:paid?order?.name||lead:hostname
    const age=due&&due<today?Math.round((Date.parse(today)-Date.parse(due))/86400000):0
    const detail=history?[order?.name,item.ref,localTime(item.stamp)]:
      paid?[lead,localTime(item.checked)]:
      [order?.name,kind==='hosting'?'Hosting':'Domain',bill||lead,'Due '+day(due),
        age===1?'1 day past due':age?age+' days past due':'',queue==='suspended'?payment:'',
        access==='Scheduled'?'Scheduled suspension '+day(item.suspendOn):
        access==='Suspended'?'Suspended since '+localTime(item.suspended):access]
    const icon=history?'History':paid?'Wallet':queue==='suspended'?'Ban':'CalendarClock'
    return `<button class="salesRow" ${order?'data-lead="'+esc(lead)+'"':'data-refresh-order'}>
      <span class="salesAvatar">${ico(icon)}</span>
      <span><b>${wrap(title)}</b><small>${detail.filter(Boolean).map(wrap).join(' · ')}</small></span>
      <span class="salesBadge tone${tone}">${esc(state)}</span>
      <b>${history?'':item.total==null?'—':cash(item.total)}</b>${ico('ChevronRight')}</button>`
  }

  async function showBilling(){
    const host=document.createElement('div')
    $('#salesMain').replaceChildren(host)
    const active=()=>current===version && host.isConnected
    const retry=(box,error)=>{
      if(!active()||!box.isConnected)return
      if([401,403].includes(error.status))return render()
      box.innerHTML=`<div role="alert">Billing records are unavailable. <button class="link" data-retry>Try again</button></div>`
      box.querySelector('[data-retry]').onclick=showBilling
    }
    host.innerHTML='<p role="status">Loading billing records…</p>'
    let report
    try { report=await request('crm-billing',{days:period}) }
    catch(error){return retry(host,error)}
    if(!active())return
    const ordersById=new Map(rows.filter(r=>r.order).map(r=>[r.id,r]))
    host.innerHTML=billingReport(report)
    const help={
      overdue:'Unpaid renewal invoices, oldest first. Pending payments are under Check status.',
      upcoming:'Hosting and domain dates in the next 30 days. Unbilled services have no invoice amount yet.',
      suspended:'Confirmed suspensions only. Open an order to check payment and access details.',
      checks:'Pending payments, access changes, reviews and past dates awaiting an invoice or service update.',
      payments:'Gross payments by confirmation time in IST, before fees or refunds.',
      history:'Latest job and message outcomes, plus confirmed hosting access changes. All times in IST.'}
    async function records(){
      const box=host.querySelector('#billingRecords')
      host.querySelectorAll('[data-queue]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.queue===queue))
      let items,more
      if(queue==='history'){
        box.innerHTML='<p role="status">Loading history…</p>'
        const marker=box.firstChild
        try {
          const result=await request('crm-billing-history',{page})
          if(!active()||!marker.isConnected)return
          if(result.channel!==report.channel)return retry(box,new Error())
          items=result.events
          more=result.more
        } catch(error){if(marker.isConnected)retry(box,error);return}
      }else{
        const list=report[queue]
        page=Math.min(page,Math.max(0,Math.ceil(list.length/billingPageSize)-1))
        const start=page*billingPageSize
        items=list.slice(start,start+billingPageSize)
        more=list.length>start+billingPageSize
      }
      box.innerHTML=`<h2>${queues[queue]}</h2><p>${help[queue]}</p>
        ${items.map(item=>billingRow(item,ordersById.get(item.lead),report.today)).join('')||blank('No records in this view.')}
        ${page||more?`<div class="salesLine">
          <button class="link" data-page="-1" ${page?'':'disabled'}>Previous</button>
          <span>Page ${page+1}</span><button class="link" data-page="1" ${more?'':'disabled'}>Next</button></div>`:''}`
    }
    host.onclick=e=>{
      const btn=e.target.closest('button')
      if(!btn)return
      const d=btn.dataset
      if(d.period){period=Number(d.period);page=0;showBilling()}
      if(d.queue){queue=d.queue;page=0;records()}
      if(d.page){page+=Number(d.page);records();host.querySelector('.salesStages').scrollIntoView()}
      if('refreshOrder' in d)reload('Orders refreshed. Open the billing record again.')
    }
    records()
  }

  function frame() {
    root.innerHTML=`<div id="salesDesk">
      <div class="salesLine salesHead"><div><p class="eyebrow">${ico('ShieldCheck')} Owner dashboard</p>
        <h1>Lead management</h1><p>${day(focusDay)} · India time${live?'':' · Private preview'}</p></div>
        <div class="actions"><button class="btn outline" id="salesRefresh">${ico('RefreshCw')} Refresh</button>
        <button class="btn primary" id="salesAdd">${ico('Plus')} Add lead</button></div></div>
      <div class="salesLine salesNav"><nav aria-label="Lead management">${Object.entries(tabs).map(([key,glyph])=>
        `<button data-tab="${key}">${ico(glyph)} ${key}</button>`).join('')}</nav>
        ${hosted?'<a class="link" href="../../sign-in/">Account access</a>':'<a class="link" href="#manage">Referral review</a><button class="link" id="salesLogout">Sign out</button>'}</div>
      <button id="salesFilterToggle" aria-controls="salesFilters" aria-expanded="false">${ico('Search')} Search &amp; filters <span></span>${ico('ChevronDown')}</button>
      <div class="fields" id="salesFilters">
        <label>Find a lead<input type="search" name="query" placeholder="Name, email or lead ID" value="${esc(filters.query)}"></label>
        ${pick('Source','source',salesSources,filters.source,'All sources')}
        ${pick('Service','service',[...new Set([...services,...rows.map(r=>r.service)])],filters.service,'All services')}
        <label>Created<select data-enhance name="days">${[0,7,30,90].map(n=>`<option value="${n}" ${filters.days===n?'selected':''}>${n?'Last '+n+' days':'All time'}</option>`).join('')}</select></label>
        <button id="salesClear" class="link">Clear</button>
      </div>
      <div id="salesNotice" role="status"></div><div id="salesMain"></div>
      <dialog id="salesDialog" aria-labelledby="salesTitle"></dialog></div>`
    enhance()
    $('#salesAdd').onclick=()=>editor()
    $('#salesRefresh').onclick=()=>reload('CRM refreshed.')
    if ($('#salesLogout')) $('#salesLogout').onclick=async()=>{
      try { await request('logout');goto('login') } catch { render() }
    }
    $('#salesClear').onclick=()=>{
      Object.assign(filters,{query:'',source:'',service:'',days:0})
      stage=''
      frame()
    }
    const controls=$('#salesFilters')
    const filterToggle=$('#salesFilterToggle')
    filterToggle.onclick=()=>filterToggle.setAttribute('aria-expanded',String(filterToggle.getAttribute('aria-expanded')!=='true'))
    controls.oninput=e=>{
      if (e.target.name==='query') { filters.query=e.target.value; paint() }
    }
    controls.onchange=e=>{
      const name=e.target.name
      if (['source','service','days'].includes(name)) {
        filters[name]=name==='days'?Number(e.target.value):e.target.value
        paint()
      }
    }
    $('#salesDesk').onclick=e=>{
      const btn=e.target.closest('button')
      if (!btn) return
      const d=btn.dataset
      if (d.tab) { tab=d.tab;stage='';paint();$('#salesDesk').scrollIntoView() }
      if (d.mode) { board=d.mode==='board';paint() }
      if ('stage' in d) { stage=d.stage;paint() }
      if(d.conversation) conversation(rows.find(r=>r.id===d.conversation))
      if (d.lead) editor(rows.find(r=>r.id===d.lead))
    }
    paint()
  }
  function paint() {
    focusDay=salesDay()
    const list=salesFilter(rows,filters,focusDay)
    $('#salesFilterToggle span').textContent=Object.values(filters).some(Boolean)?list.length+' of '+rows.length:''
    const count=list.filter(r=>salesOpen(r)&&r.due&&r.due<=focusDay).length
    const nav=$('.salesNav nav')
    nav.querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed',b.dataset.tab===tab)
      if (b.dataset.tab==='Follow-ups') {
        b.querySelector('b')?.remove()
        if (count) b.insertAdjacentHTML('beforeend',`<b>${count}</b>`)
      }
    })
    for(const selector of ['#salesFilterToggle','#salesFilters','#salesAdd'])$(selector).hidden=tab==='Billing'
    if(tab==='Billing')return showBilling()
    $('#salesMain').innerHTML=({Overview:overview,Pipeline:pipeline,Orders:orders,'Follow-ups':reminders,Messages:communications,Analytics:analytics})[tab](list,salesMetrics(list))
    if ($('#manageCopy')) $('#manageCopy').onclick=templatesEditor
    if ($('#salesExport')) $('#salesExport').onclick=()=>exportMetrics(list)
  }
  async function reload(message,openId) {
    try {
      const updated=await request('crm')
      if (current!==version) return
      rows=updated.rows
      messages=updated.messages
      if (openId) {
        Object.assign(filters,{query:'',source:'',service:'',days:0})
        stage=''
        frame()
        const fresh=rows.find(r=>r.id===openId)
        if (fresh) editor(fresh)
      } else paint()
      $('#salesNotice').textContent=message
    } catch (error) {
      if (current===version) render()
    }
  }
  function registrationPanel(r) {
    const d=r.registration
    if (!d) return ''
    const job=r.order?.client?.registrationJob
    if(job&&['Queued','Checking','Verifying'].includes(job.state))return ''
    const preview=d.channel==='preview'
    const total=cash((d.price+d.renewal*(d.years-1))*100)
    return `<details><summary>Domain registration · ${esc(d.channel)} · ${esc(d.state)}</summary>
      <p>${esc(d.domain)} · ${d.years} yr · ${total} · Renewal ${cash(d.renewal*100)}/yr</p>
      ${d.order?`<p>ResellerClub order ${esc(d.order)}</p>`:''}
      ${['Processing','Pending','Review'].includes(d.state) && !preview?`
        <p>Check the existing order in ResellerClub. Repeat purchases are blocked.</p>
        ${d.order?'':'<label>Existing order ID<input id="rcOrder" inputmode="numeric" autocomplete="off" maxlength="16"></label>'}
        <button type="button" class="btn outline" id="verifyDomain">Verify existing order</button>
        <p role="alert" id="rcNotice"></p>`:''}
      ${d.state==='Requested' && r.stage!=='Lost' && (!r.order || r.order.payment==='Paid')?`
        ${preview?'<p>Simulation only. No domain will be purchased.</p>':`<p>Verify the customer and one authorised contact for all four roles in ResellerClub. Check nameservers, registry eligibility and costs there first.</p>
        <div class="fields"><label>Customer ID<input id="rcCustomer" inputmode="numeric" autocomplete="off" maxlength="16"></label>
        <label>Contact ID<input id="rcContact" inputmode="numeric" autocomplete="off" maxlength="16"></label></div>`}
        <label class="salesCheck"><input type="checkbox" id="rcApproved">${preview?'Confirm simulation':'I verified the registrant, consent, DNS and payment for this term.'}</label>
        <button type="button" class="btn outline" id="registerDomain">${preview?'Simulate registration':d.channel==='sandbox'?'Register in sandbox':'Register live domain'}</button>
        <p role="alert" id="rcNotice"></p>`:''}
      </details>`
  }
  function editFields(r) {
    return `<div class="salesDetail"><div class="salesLine">${pill(r)} <small>${source(r)} · ${r.id}</small></div>
      <p>${esc(r.service)} · <a class="link" href="mailto:${encodeURIComponent(r.email)}">${esc(r.email)}</a></p>
      ${r.source==='Manual'?'<button type="button" id="salesEdit" class="link">Edit contact &amp; brief</button>':''}
      <div><button class="link" type="button" id="openMessages">${ico('MessageCircle')} Messages &amp; schedules</button></div>
      ${messages.entries.some(m=>m.lead===r.id&&pendingMessage(m))?'<small class="late">Saving lead changes will cancel the pending follow-up for review.</small>':''}
      ${orderDetails(r.order)}${clientPanel(r)}
      ${registrationPanel(r)}
      <details><summary>Project brief · ${esc(r.original)}</summary><p class="requestBrief">${esc(r.brief)}</p></details>
      ${r.source==='Referral'?'<small>CRM updates are private. Manage partner quotes and payments in Referral review.</small>':''}</div>
      <div class="fields">
        ${pick('Sales stage','stage',salesStages,r.stage)}
        ${pick('Priority','priority',salesPriorities,r.priority)}
        <label>Deal value (₹)<input type="number" name="amount" min="0" max="100000000" step="0.01" required value="${r.value/100}"></label>
        <div id="salesReason">${pick('Loss reason','reason',salesReasons,r.reason,'Choose reason')}</div>
      </div>
      ${r.closed?`<p>Closed on ${day(r.closed)}. Choose an open stage to reopen.</p>`:''}
      ${r.due?`<button type="button" class="link" id="salesCalendar">${ico('CalendarClock')} Add saved follow-up to calendar</button><label class="salesCheck"><input type="checkbox" name="complete">Complete “${esc(r.task)}” · ${day(r.due)}</label>`:''}
      <div id="salesNext"><div class="fields">
        <label>Next follow-up<input type="date" name="due" min="2000-01-01" max="2099-12-31" value="${r.due}"></label>
        <label>Next action<input name="task" maxlength="160" value="${esc(r.task)}" placeholder="Call about hosting"></label>
      </div><div class="salesStages">${['Today','Tomorrow','In 7 days','Clear'].map((label,i)=>`<button type="button" data-offset="${[0,1,7,-1][i]}">${label}</button>`).join('')}</div></div>
      <label class="formLabel">Private activity note<textarea class="draft" name="note" maxlength="800" rows="2" placeholder="What did you agree on?"></textarea></label>`
  }
  function newFields(contact) {
    return `<p>${live?'Enter only the details needed for follow-up.':'Use a fictional name and .test email during private review.'}</p>
      <div class="fields">${input('Name','name','maxlength="90" minlength="2"')}
        ${input('Email','email','type="email" maxlength="140" placeholder="alex@example.test"')}
        ${pick('Service','service',services,contact?.service||services[0])}
        ${contact?'':pick('Priority','priority',salesPriorities,'Normal')}
        <label class="full">Project brief<textarea required name="brief" rows="3" minlength="3" maxlength="800"></textarea></label>
      </div><label class="salesCheck"><input required type="checkbox" name="consent">I have permission to store this lead and contact them.</label>`
  }
  async function historyFor(r) {
    const box=$('#salesHistory')
    try {
      const {results}=await request('crm-history',{id:r.id})
      if (!box.isConnected) return
      box.innerHTML=(r.edited?`<li><small>${localTime(r.edited)}</small>Latest contact edit</li>`:'')+results.map(item=>`<li><small>${localTime(item.created)} · ${esc(item.stage)} · ${cash(item.value)}</small>
        <b>${esc(item.action)}</b>${item.due?' · '+day(item.due):''}
        ${item.reason?' · '+esc(item.reason):''}<p>${esc(item.note)}</p></li>`).join('')+
        `<li><small>${localTime(r.created)}</small><b>Lead received · ${source(r)}</b></li>`
    } catch { box.textContent='History unavailable. Refresh and try again.' }
  }
  function editor(r,contact) {
    const modal=$('#salesDialog')
    modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${r?esc(r.name):contact?'Edit contact':'Add lead'}</h2>
      <button aria-label="Close lead" id="salesClose">${ico('X')}</button></div>
      <form id="salesForm">${r?editFields(r):newFields(contact)}
        <div role="alert" class="portalError"></div>
        <div class="actions"><button type="submit" class="btn primary">${ico(r?'CircleCheck':'Plus')} ${r?'Save changes':contact?'Update contact':'Add and review'}</button>
        ${r && !r.order && r.source!=='Referral'?'<button type="button" class="link late" id="salesDelete">Delete lead</button>':''}</div>
      </form>${r?'<section class="salesHistory"><h3>Activity history</h3><ol id="salesHistory">Loading…</ol></section>':''}`
    enhance()
    const form=$('#salesForm'), f=form.elements
    $('#salesClose').onclick=()=>modal.close()
    if (contact) {
      for(const key of ['name','email','brief']) f.namedItem(key).value=contact[key]
    }
    if (r) {
      historyFor(r)
      let dirty=false
      form.oninput=form.onchange=e=>{if(!e.target.id.startsWith('rc'))dirty=true}
      clientEvents(form,r,()=>dirty,modal)
      form.querySelectorAll('[data-order-action]').forEach(button=>button.onclick=async()=>{
        const notice=$('#orderNotice'),action=button.dataset.orderAction
        if(dirty){notice.textContent='Save your lead changes and reopen the order first.';return}
        if(action==='Completed' && !confirm('Confirm all services for '+r.id+' have been delivered?'))return
        button.disabled=true
        notice.textContent='Checking order…'
        try{
          await request('crm-order',{id:r.id,revision:r.revision,orderRevision:r.order.revision,action})
          if(current!==version || !form.isConnected)return
          modal.close()
          await reload('Order refreshed.',r.id)
        }catch(err){notice.textContent=err.message}
        finally{button.disabled=false}
      })
      const verify=$('#verifyDomain'), register=verify || $('#registerDomain')
      if (register) register.onclick=async()=>{
        const d=r.registration, notice=$('#rcNotice')
        const order=d.order || $('#rcOrder')?.value.trim()
        if (dirty) { notice.textContent='Save your lead changes and reopen before registration.';return }
        if (!verify && !$('#rcApproved').checked) { notice.textContent='Review the details and confirm first.';return }
        const warning=d.channel==='live'?'This will spend reseller funds.':'Test only.'
        if (!verify && !confirm(warning+' Register '+d.domain+' for '+d.years+' year(s) using '+d.channel+' mode?')) return
        register.disabled=true
        notice.textContent=verify?'Verifying the existing order…':'Checking availability and submitting once…'
        try {
          const answer=verify?await request('crm-verify-domain',{id:r.id,revision:r.revision,order}):
            await request('crm-register',{id:r.id,revision:r.revision,confirm:d.domain,channel:d.channel,
            years:d.years,approved:true,customer:$('#rcCustomer')?.value.trim(),contact:$('#rcContact')?.value.trim()})
          if (current!==version || !form.isConnected)return
          modal.close()
          await reload('Registration · '+answer.state,r.id)
        } catch (err) {
          notice.textContent=err.message+' Refresh the CRM to check the latest status.'
          register.disabled=false
        }
      }
      $('#openMessages').onclick=()=>{
        if (!dirty || confirm('Discard unsaved lead changes and open messages?')) conversation(r)
      }
      if ($('#salesEdit')) $('#salesEdit').onclick=()=>{
        if (dirty && !confirm('Discard the unsaved sales changes and edit the contact?')) return
        modal.close()
        editor(null,r)
      }
      if (r.due) $('#salesCalendar').onclick=()=>calendar(r)
      const stageChanged=()=>{
        $('#salesReason').hidden=f.stage.value!=='Lost'
        $('#salesNext').hidden=['Won','Lost'].includes(f.stage.value)
        f.amount.min=f.stage.value==='Won'?'0.01':'0'
      }
      f.stage.onchange=stageChanged
      stageChanged()
      if (f.complete) f.complete.onchange=()=>{
        f.due.value=f.complete.checked?'':r.due
        f.task.value=f.complete.checked?'':r.task
      }
      form.querySelectorAll('[data-offset]').forEach(btn=>btn.onclick=()=>{
        const offset=Number(btn.dataset.offset)
        f.due.value=offset<0?'':salesDay(Date.now()+offset*86400000)
        if (offset<0) f.task.value=''
        else f.task.focus()
      })
      if ($('#salesDelete')) $('#salesDelete').onclick=()=>{
        if (confirm('Permanently delete this lead, original request and CRM history?')) save('crm-delete',{id:r.id,revision:r.revision,profileVersion:r.profileVersion,confirm:r.id})
      }
    }
    let saving=false
    async function save(op,body) {
      if (saving) return
      saving=true
      const submit=form.querySelector('[type=submit]')
      submit.disabled=true
      try {
        const answer=await request(op,body)
        if (current!==version) return
        if (form.isConnected) modal.close()
        await reload(op==='crm-delete'?'Lead deleted.':r?'Lead updated.':contact?'Contact updated.':'Lead added.',r?null:answer.id)
      } catch (err) {
        form.querySelector('.portalError').textContent=err.message
        if ([401,403].includes(err.status) && current===version) render()
      } finally { saving=false;submit.disabled=false }
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const data=Object.fromEntries(new FormData(form))
      if (contact) return save('crm-contact',{...data,consent:f.consent.checked,id:contact.id,priority:contact.priority,profileVersion:contact.profileVersion})
      if (!r) return save('crm-create',{...data,consent:f.consent.checked})
      const open=salesOpen(data)
      save('crm-save',{id:r.id,revision:r.revision,stage:data.stage,priority:data.priority,
        value:Math.round(Number(data.amount)*100),reason:data.stage==='Lost'?data.reason:'',
        due:open?data.due:'',task:open?data.task:'',note:data.note,complete:!!f.complete?.checked})
    }
    modal.showModal()
    modal.scrollTop=0
  }
  frame()
  const timer=setInterval(()=>{
    if (current!==version) clearInterval(timer)
    else if (salesDay()!==focusDay) paint()
  },60000)
}

  function dashboard(view) {
    const { user } = state
    root.innerHTML = `<div class="pLine userInfo"><div><small>${esc(user.name)} · ${esc(user.email)}</small><h1>Partner dashboard</h1></div>
 <div class="actions"><button id="copyId" class="btn outline">${ico('Copy')} ${user.id}</button><button id="logOff" class="link">${ico('LogOut')} Sign out</button></div></div>
 <nav class="pTabs" aria-label="Partner workspace">${Object.entries(routes)
   .filter(([k]) => k !== 'manage' || user.owner)
   .map(
     ([k, [label, i]]) => `<a href="#${k}" ${view === k ? 'aria-current="page"' : ''}>${ico(i)} ${label}</a>`,
   )
   .join('')}</nav>
 <div class="pLine hint"><small>${preview}</small><button id="refresh">${ico('RefreshCw')} Refresh</button></div><div role="status" class="pStatus">${esc(notice)}</div>
 ${user.owner ? '<a class="btn primary" href="#crm">Lead management CRM</a>' : ''}
 ${view === 'new' ? newLead() : stats() + '<div class="pCard ledger"></div>'}`
    notice = ''
    $('#refresh').onclick = render
    $('#logOff').onclick = async () => {
      try {
        await api('logout')
        destination = 'overview'
        goto('login')
      } catch (error) {
        $('.pStatus').textContent = error.message
      }
    }
    $('#copyId').onclick = async () => {
      try {
        await navigator.clipboard.writeText(user.id)
        $('.pStatus').textContent = 'Partner ID copied.'
      } catch {
        $('.pStatus').textContent = 'Your partner ID is ' + user.id
      }
    }
    if (view !== 'new') ledger(view)
    else {
      enhance()
      $('#newClient').onsubmit = (e) =>
        run(e, async (data) => {
          const { id } = await api('submit', { ...data, consent: data.consent === 'on' })
          notice = 'Referral received · ' + id + '. Open your lead below to follow progress.'
          goto('leads')
        })
    }
  }
  let version = 0
  async function render() {
    const current = ++version
    let view = location.hash.slice(1)
    try {
      if (view==='crm') {
        root.innerHTML='<h1>Lead management</h1><p role="status">Opening the owner dashboard…</p>'
        try {
          const snapshot=await api('crm')
          if (current===version) { salesDesk(snapshot,api,current);window.scrollTo(0,0) }
          return
        } catch (error) {
          if (current!==version) return
          if (error.status===401) return auth('crm')
          if (error.status!==403) throw error
          view='manage'
        }
      }
      const result = await api('dashboard', { manage: location.hash === '#manage' })
      if (current !== version) return
      state = result
      if (!state.user) {
        if (view === 'new') destination = 'new'
        auth(view)
      } else if (view === 'manage' && !state.management) {
        root.innerHTML = `<div class="pCard keyBox"><h1>Owner access required</h1><p>This partner account has no administrative permissions.</p><a class="btn outline" href="#overview">Partner dashboard</a> <button id="switchOwner" class="btn primary">Sign out to switch accounts ${ico('LogOut')}</button>${alert}</div>`
        $('#switchOwner').onclick = async () => {
          try {
            await api('logout')
            render()
          } catch (error) {
            $('.portalError').textContent = error.message
          }
        }
      } else
        dashboard(Object.hasOwn(routes, view) && (view !== 'manage' || state.management) ? view : 'overview')
      window.scrollTo(0, 0)
    } catch (err) {
      if (current!==version) return
      root.innerHTML = `<h1>Partner dashboard</h1><p>${esc(err.message)}</p><button class="btn outline">Try again</button>`
      $('button').onclick = render
    }
  }
  // In-page navigation must leave an in-progress referral intact.
  for (const link of document.querySelectorAll('a[href="#main"], a[href="#top"]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const section = document.querySelector(link.hash)
      section.tabIndex = -1
      section.focus({ preventScroll: true })
      section.scrollIntoView({ block: 'start' })
    })
  }
  window.addEventListener('hashchange', render)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) render()
  })
  render()
})()
