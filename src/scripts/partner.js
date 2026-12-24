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
  let demoPartner
  async function api(op, body = {}) {
    if(demoPartner)return demoPartner(op,body)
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
      ? ['Admin sign in', 'Use your authorised staff account.', 'Admin sign in']
      : join
        ? ['Create a partner ID', 'Register once to keep all your referrals together.', 'Create partner ID']
        : reset
          ? ['Recover your account', 'Enter your email and verification code.', 'Reset password']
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
    ${accountField(join || reset ? 'Email' : admin ? 'Staff ID or email' : 'Partner ID or email', 'email', join || reset ? 'Mail' : 'UserRound', `maxlength="140" autocomplete="${join || reset ? 'email' : 'username'}" placeholder="${join || reset ? 'Your email' : 'ID or email'}" autocapitalize="none" spellcheck="false" ${join || reset ? 'type="email"' : ''}`)}
    ${admin&&!reviewBuild?accountField('Authenticator code','otp','KeyRound','inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code"'):''}
    ${(join||reset)&&!reviewBuild?'<button type="button" class="link" id="partnerVerify">Email verification code</button><span role="status"></span>':''}
    ${(reset||join&&!reviewBuild) ? accountField(reviewBuild?'Recovery key':'Email code', 'recovery', 'KeyRound', 'autocomplete="off" spellcheck="false"') : ''}
    ${accountField(reset ? 'New password' : 'Password', 'password', 'LockKeyhole', `type="password" minlength="12" maxlength="128" autocomplete="${join || reset ? 'new' : 'current'}-password" placeholder="${join || reset ? 'At least 12 characters' : 'Enter your password'}"`)}
    </div>
    ${!admin && !join && !reset ? '<a class="recoverLink" href="#recover">Forgot password?</a>' : ''}
    ${submit(action, join ? 'UserPlus' : reset ? 'KeyRound' : 'LogIn')}
    <div class="authLink">${admin ? '<a href="/sign-in/">Choose another account</a>' : join || reset ? '<a href="#login">Back to partner sign in</a>' : 'New to Veehoster? <a href="#join">Create a partner ID</a>'}</div>
    <div class="authNotice">${ico('Info')}<span>${reviewBuild?'Private preview. Use fictional details and a .test email. No real payouts.':'Use only the email associated with your account.'}</span></div>
    </form></div>`
    if($('#partnerVerify'))$('#partnerVerify').onclick=async e=>{
      const send=e.currentTarget
      send.disabled=true
      const status=$('[role=status]')
      status.textContent='Requesting code…'
      try{
        await api('account-code',{email:$('#auth-email').value,purpose:join?'partner':'recover'})
        status.textContent='If eligible, check your email. The code expires in 15 minutes.'
      }catch(err){status.textContent=err.message}finally{send.disabled=false}
    }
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
        if(result.signIn){auth('login');$('#auth-email').value=result.id;$('#authPortal p').textContent='Your account is ready. Sign in with your ID or email.';return}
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
 ${input('Client email', 'email', 'type="email" placeholder="Client email" maxlength="140"')}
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
 ${state.management ? review(l) : ''}</div></details>`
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
  /*WORKSPACE*/
  /*CRM*/
  /*LINKS*/
  function dashboard(view) {
    const { user } = state
    const nav=Object.entries(routes).filter(([k])=>k!=='manage'||user.owner)
      .map(([k,[label,i]])=>`<a href="#${k}" ${view===k?'aria-current="page"':''}>${ico(i)} ${label}</a>`).join('')
    const breakdown=['Submitted','Contacted','Quoted','Approved','Paid','Closed'].map(k=>[k,state.leads.filter(l=>l.stage===k).length])
    const summary=view==='overview'?`<div class="salesColumns">${trend('Referral activity',state.leads.map(l=>[l.submitted,1]),30,Date.now(),String)}
      ${distribution('Referral status',breakdown)}</div>`:''
    root.innerHTML=workspace({role:state.management?'Owner':'Partner',name:user.name,nav,demo:demoRoute||!state.live,
      title:view==='overview'?'Partner overview':routes[view][0],subtitle:user.email+' · '+user.id,
      links:user.owner?`<a href="#crm">${ico('LayoutDashboard')} Owner dashboard</a>`:'',
      actions:`<button id="copyId" class="btn outline">${ico('Copy')} Copy ID</button>
        ${view!=='new'?`<a href="#new" class="btn primary">${ico('Plus')} Refer a client</a>`:''}`,
      exit:`<button id="logOff">${ico('LogOut')} Sign out</button>`,
      content:`<div class="pLine hint"><small>${demoRoute?'Sample referrals · Changes stay in this tab.':state.live?'Only refer clients who gave permission.':preview}</small><button class="link" id="refresh">${ico('RefreshCw')} Refresh</button></div>
        <div role="status" class="pStatus">${esc(notice)}</div>
        ${view==='new'?newLead():stats()+summary+(view==='overview'&&!demoRoute&&!state.hosted?'<div id="linkTools" class="vhTools"></div>':'')+'<div class="pCard ledger"></div>'}`})
    if($('#linkTools'))partnerTools($('#linkTools'),user)
    bindWorkspace(state.leads.filter(l=>l.stage==='Approved').map(l=>[l.client,'Commission approved · '+money(l.commission),()=>goto('payments')]),
      state.leads.map(l=>[l.client,l.id+' · '+l.service,()=>{notice='Showing referral '+l.id;partnerSearch=l.id;if(view==='leads')render();else goto('leads')}]))
    notice = ''
    $('#refresh').onclick = render
    $('#logOff').onclick = async () => {
      try {
        if(demoRoute)return demoExit()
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
    if (view !== 'new') {
      ledger(view)
      if(view==='leads'&&partnerSearch){
        $('#keyword').value=partnerSearch
        $('#keyword').dispatchEvent(new Event('input'))
        partnerSearch=''
      }
    }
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
  let version = 0, partnerSearch=''
  async function render() {
    const current = ++version
    let view = location.hash.slice(1)
    if(typeof demoAccess==='function'&&new URLSearchParams(location.search).get('demo')==='billing'){
      location.replace('?demo=workspace')
      return
    }
    if(demoRoute){
      const role=await demoAccess()
      if(!role||current!==version)return
      exampleDesk(role,current)
      if(role!=='Partner')return
      if(!['overview','new','leads','commissions','payments'].includes(view))view='overview'
    }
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
      const result = await api('dashboard', { manage: view==='manage' })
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
