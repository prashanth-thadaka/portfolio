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
  const orgDate=v=>new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})
const orgList=(items,render)=>items.map(render).join('')||'<p>No records yet.</p>'
const orgOptions=items=>items.map(x=>'<option>'+esc(x)+'</option>').join('')
const orgSubmit=caption=>'<button class="btn outline">'+caption+'</button><p role="alert"></p>'
function orgFile(title,body,type='text/plain'){
  const a=document.createElement('a')
  a.download=title.replace(/[^\w.-]/g,'-')
  a.href=URL.createObjectURL(new Blob([body],{type}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function orgCSV(title,rows){
  const cell=x=>'"'+(/^[\s]*[=+@-]/.test(String(x))?"'":'')+String(x??'').replaceAll('"','""')+'"'
  orgFile(title+'.csv',rows.map(row=>row.map(cell).join(',')).join('\r\n'),'text/csv')
}
async function memberView(node,send,grant='',note=''){
  const ask=data=>send('client-team',{grant,...data})
  node.textContent='Loading access and documents…'
  try{
    const d=await ask({})
    if(!node.isConnected)return
    const p=d.preferences
    node.innerHTML=`<p role="status">${esc(note)}</p><div class="salesColumns"><div><section class="salesBox"><h2>${esc(d.role)}</h2>
    ${grant?`<button class="link" data-workspace="">My account</button>
      ${orgList(d.sites,s=>`<p>${esc(s.hostname)} · ${esc(s.status)} · SSL ${esc(s.ssl)}</p>`)}
      ${d.orders.length?`<form data-action="request"><label>Order<select name="lead">${orgOptions(d.orders.map(o=>o.id))}</select></label>
      <label>Request a staff review<textarea required minlength="5" maxlength="400" name="details"></textarea></label><p>No passwords or payment details. Changes require staff verification.</p>${orgSubmit('Submit request')}</form>`:''}`:
      `<details><summary>Invite a team member</summary>
      <p>Managers can request changes within their role. Viewers see managed website status only. Invitations last 24 hours.</p>
      <form data-action="invite"><label>Verified account email<input type="email" required name="email"></label>
      <label>Access<select name="role">${orgOptions(d.roles)}</select></label>
      <label>Days from invitation<select name="days">${orgOptions([1,7,30,90])}</select></label>${orgSubmit('Create invitation code')}</form></details>
      ${d.grants.map(g=>`<form data-action="revoke"><input type="hidden" value="${esc(g.id)}" name="id">
        <p>${esc(g.address)} · ${esc(g.role)} · ${g.accepted?'Active until':Date.now()>g.invited+86400000?'Invitation expired':'Invite until'} ${orgDate(g.accepted?g.expires:g.invited+86400000)}</p>
        <label><input type="checkbox" required> Confirm removal</label>${orgSubmit('Revoke access')}</form>`).join('')}
      <details><summary>Accept an invitation</summary><form data-action="accept"><label>Single-use code<input required autocomplete="off" name="secret" maxlength="48"></label>${orgSubmit('Accept invitation')}</form></details>
      ${d.shared.map(g=>`<button class="link" data-workspace="${esc(g.id)}">${esc(g.email)} · ${esc(g.role)}</button>`).join('')}
      <details><summary>Delivery preferences</summary><p>Choose permitted hours in IST. Individual billing subscriptions and opt-outs still apply. Sign-in codes are separate.</p>
      <form data-action="preferences"><label>Start hour<input type="number" name="start" min="9" max="17" required value="${p?.start_hour??9}"></label>
      <label>End hour<input type="number" name="end" min="10" max="18" required value="${p?.end_hour??18}"></label>
      <label><input type="checkbox" name="mute" ${p?.mute_sales?'checked':''}> Pause sales follow-ups</label>${orgSubmit('Save preferences')}</form></details>
      <details><summary>Access history</summary>${orgList(d.history,h=>'<p>'+esc(h.action)+' · '+orgDate(h.recorded)+'</p>')}</details>`}
    </section></div><div><section class="salesBox"><h2>Document centre</h2>
      ${orgList(d.docs,r=>`<div class="vhPost"><b>${esc(r.title)} · v${r.version}</b><p>${esc(r.category)} · ${orgDate(r.recorded)}</p>
        <button class="link" data-document="${esc(r.id)}">Download copy</button></div>`)}
      <p role="alert" data-doc-error></p>
      ${grant?'':'<div class="actions"><button class="link" data-tab="Projects">Design files and approvals</button><button class="link" data-tab="Invoices">Invoice PDFs</button></div>'}
      ${d.invoices.length?'<h3>Invoices and service terms</h3>'+d.invoices.map((r,i)=>`<div class="vhPost"><p>${esc(r.lead)} · ${esc(r.payment)} · ₹${r.total/100}</p>
        <button class="link" data-record="${i}">Download order record</button>
        ${r.edition?`<details><summary>Accepted ${esc(r.edition)} · ${orgDate(r.created)}</summary>${JSON.parse(r.summary).map(([k,v])=>'<p>'+esc(k)+' · '+esc(v)+'</p>').join('')}</details>`:''}</div>`).join(''):''}
    </section></div></div>`
    node.querySelectorAll('[data-workspace]').forEach(b=>b.onclick=()=>memberView(node,send,b.dataset.workspace))
    node.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>{
      const r=d.invoices[b.dataset.record]
      orgFile(r.lead+'.txt',['Veehoster order record',r.lead,orgDate(r.created),r.payment,'INR '+r.total/100,r.number?'Invoice VH-'+String(r.number).padStart(6,'0'):'',r.edition,...JSON.parse(r.summary||'[]').map(a=>a.join(' · '))].join('\n'))
    })
    node.querySelectorAll('[data-document]').forEach(b=>b.onclick=async()=>{
      try{const r=await ask({action:'download',id:b.dataset.document});orgFile(r.title+'-v'+r.version+'.txt',r.body)}
      catch(err){node.querySelector('[data-doc-error]').textContent=err.message}
    })
    for(const f of node.querySelectorAll('form'))f.onsubmit=async e=>{
      e.preventDefault()
      const fields=Object.fromEntries(new FormData(f)),button=f.querySelector('button')
      button.disabled=true
      try{
        const result=await ask({...fields,action:f.dataset.action,mute:!!fields.mute,start:+fields.start,end:+fields.end,days:+fields.days})
        await memberView(node,send,grant,result.secret?'Share privately with the intended recipient. This code is shown once. '+result.secret:result.ref?'Request created · '+result.ref:'Changes saved.')
      }catch(error){button.disabled=false;f.querySelector('[role=alert]').textContent=error.message}
    }
  }catch(error){node.textContent=error.message}
}
async function documentEditor(node,send,account){
  try{
    const {documents,categories}=await send('crm-documents',{account})
    node.innerHTML=`<details><summary>Publish account documents</summary>
    <p>Publish approved plain text only. Use the same title and category for a new version. Existing copies remain available.</p>
    ${orgList(documents,r=>'<p>'+esc(r.category)+' · '+esc(r.title)+' · v'+r.version+'</p>')}
    <form><label>Title<input name="title" required maxlength="90"></label><label>Category<select name="category">${orgOptions(categories)}</select></label>
    <label>Document text<textarea name="body" required maxlength="3200" rows="8"></textarea></label>
    <label><input type="checkbox" required> Approved for this customer and their authorised managers</label>${orgSubmit('Publish version')}</form></details>`
    const f=node.querySelector('form')
    f.onsubmit=async e=>{
      e.preventDefault()
      const data=Object.fromEntries(new FormData(f))
      const version=Math.max(0,...documents.filter(r=>r.title===data.title).map(r=>r.version))
      try{await send('crm-documents',{account,action:'publish',...data,version,confirm:true});await documentEditor(node,send,account);node.querySelector('details').open=true}
      catch(err){f.querySelector('[role=alert]').textContent=err.message}
    }
  }catch(error){node.textContent=error.message}
}
async function healthPanel(node,send,client,account,message=''){
  const api=data=>send(client?'client-monitor':'crm-monitor',{account,...data})
  try{
    const {sites}=await api({})
    const until=new Date(Date.now()+30*86400000).toISOString().slice(0,10)
    node.innerHTML=`<h2>Website health</h2><p role="status">${esc(message)}</p>${orgList(sites,(s,i)=>{
      const h=s.report?.health
      const stale=!h||Date.now()-h.observed>3600000
      const attention=h&&(h.status!=='Online'||h.dns!=='Matched'||h.broken||h.ms>2500||!h.domain||!h.ssl||h.domain<=until||h.ssl<=until||!h.backup||Date.parse(h.backup)<Date.now()-7*86400000)
      return `<details><summary>${esc(s.hostname)} · ${!s.current?'Verification required':!s.consent?'Monitoring off':stale?'No recent report':attention||s.capacity&&s.used>=s.capacity*.8?'Attention':'Healthy'}</summary>
      <p>Provider · ${esc(s.report?.provider||'No deployment data')} · Last check ${s.checked?orgDate(s.checked):'pending'}</p>
      ${h?`<p>${esc(h.status)} · ${h.ms} ms · DNS ${esc(h.dns)} · ${h.broken} broken internal links</p>
      <p>SSL expiry ${h.ssl||'unknown'} · Domain expiry ${h.domain||'unknown'} · Last backup ${h.backup||'unknown'} · Reported ${orgDate(h.observed)}</p>`:''}
      ${client&&!s.current?'<p>Ask support to verify this domain first.</p>':
      `<form data-site="${i}">${!client&&!s.current?'<label>Private ownership check reference<input required name="proof" maxlength="80"></label>':''}
      <label><input type="checkbox" required> ${client?s.consent?'Stop checks and clear the report':'Allow hourly read-only checks on this website':!s.current?'I verified the domain, provider and project':s.consent?'Read the authorised report only':'Awaiting customer consent'}</label>
      ${!client&&s.current&&!s.consent?'':orgSubmit(client?s.consent?'Stop monitoring':'Enable monitoring':s.current?'Check connection and refresh':'Record verification')}</form>`}</details>`
    })}`
    for(const f of node.querySelectorAll('form'))f.onsubmit=async e=>{
      e.preventDefault()
      const s=sites[f.dataset.site]
      try{
        const result=await api({hostname:s.hostname,verified:s.verified,provider:s.provider,project:s.project,confirm:true,proof:f.elements.proof?.value,
          action:client?s.consent?'disable':'enable':s.current?'check':'verify'})
        await healthPanel(node,send,client,account,result.partial?'Partial or unavailable report. Review connections.':'Updated '+s.hostname)
      }catch(error){f.querySelector('[role=alert]').textContent=error.message}
    }
  }catch(error){node.textContent=error.message}
}
function inventoryTools(node,customers,sites,rows,today){
  const search=node.querySelector('[data-find]')
  search.parentNode.insertAdjacentHTML('afterend',`<div class="actions"><label>Inventory<select data-filter>${orgOptions(['All','Renewals due','Maintenance due','Low capacity','Offline'])}</select></label>
    <label>Sort by<select data-sort>${orgOptions(['Renewal','Hostname','Margin'])}</select></label>
    <button type="button" class="link" data-export>Export filtered CSV</button></div><p role="status" data-count></p>
    <div class="actions"><button class="link" data-prev>Previous</button><button class="link" data-next>Next</button></div>`)
  const filter=node.querySelector('[data-filter]'),sort=node.querySelector('[data-sort]')
  const prev=node.querySelector('[data-prev]'),next=node.querySelector('[data-next]')
  let page=0,filtered=[]
  try{const saved=JSON.parse(sessionStorage.getItem('vh.inventory.view'));if(saved){filter.selectedIndex=saved[0];sort.selectedIndex=saved[1]}}catch{}
  const render=()=>{
    const query=search.value.trim().toLowerCase()
    const match=r=>[r.email,r.name,r.company,r.hostname,r.provider].join(' ').toLowerCase().includes(query)
    const clients=new Set(customers.filter(match).map(c=>c.id))
    const index=filter.selectedIndex
    filtered=sites.filter(s=>(clients.has(s.account)||match(s))&&[true,s.renewal<=today,s.maintenance<=today,s.capacity&&s.used>=s.capacity*.8,s.status==='Offline'][index])
    filtered.sort((a,b)=>sort.selectedIndex===2?(b.price-b.cost)-(a.price-a.cost):sort.selectedIndex===1?a.hostname.localeCompare(b.hostname):a.renewal.localeCompare(b.renewal))
    const owners=new Set(filtered.map(s=>s.account))
    const selected=customers.filter(c=>owners.has(c.id)||!index&&clients.has(c.id))
    const max=Math.max(1,Math.ceil(Math.max(filtered.length,selected.length)/10))
    page=Math.min(page,max-1)
    for(const b of rows)b.hidden=true
    for(const c of selected.slice(page*10,page*10+10))rows[customers.indexOf(c)].hidden=false
    for(const s of filtered.slice(page*10,page*10+10)){
      const b=rows[customers.length+sites.indexOf(s)]
      b.hidden=false;b.parentNode.append(b)
    }
    node.querySelector('[data-count]').textContent=selected.length+' customers · '+filtered.length+' websites · Page '+(page+1)+' of '+max
    prev.disabled=!page;next.disabled=page+1>=max
    try{sessionStorage.setItem('vh.inventory.view',JSON.stringify([index,sort.selectedIndex]))}catch{}
  }
  search.oninput=filter.onchange=sort.onchange=()=>{page=0;render()}
  prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()}
  node.querySelector('[data-export]').onclick=()=>orgCSV('website-inventory',[['Domain','Provider','Status','Renewal','Monthly cost INR','Monthly price INR'],...filtered.map(s=>[s.hostname,s.provider,s.status,s.renewal,s.cost/100,s.price/100])])
  render()
}

// Both dashboards use the same workflow. Server responses restrict actions and data to the signed-in role.
async function careView(node,send,client,id='',message='',orders=[]){
  const api=data=>send(client?'client-care':'crm-care',{...data,account:id})
  const cash=n=>(n/100).toLocaleString('en-IN',{style:'currency',currency:'INR'})
  const date=t=>new Date(t).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})
  const list=(rows,format)=>rows.map(r=>'<p>'+esc(format(r))+'</p>').join('')||'<p>No records yet.</p>'
  const box=(title,body)=>'<section class="salesBox"><h2>'+esc(title)+'</h2>'+body+'</section>'
  const field=(name,title,value='',type='text',extra='required')=>`<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
  const pick=(name,title,items,selected)=>`<label>${title}<select name="${name}">${items.map(v=>`<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
  const confirm=title=>`<label><input type="checkbox" required> ${title}</label>`
  const submit=label=>`<button class="btn outline">${label}</button><p role="alert"></p>`
  const warning=s=>s.capacity&&s.used>=s.capacity*.8?' · At least 80% of storage used':''
  node.textContent='Loading websites and services…'
  try{
    const d=await api({})
    if(!node.isConnected)return
    if(!client&&!id){
      const sites=d.inventory.filter(s=>s.status!=='Retired')
      const total=k=>sites.reduce((n,r)=>n+r[k],0)
      const today=new Date(Date.now()+19800000).toISOString().slice(0,10)
      node.innerHTML=box('Customers',`<label>Find by name, email, domain or provider<input type="search" data-find></label>
        ${d.customers.map(c=>`<button class="salesRow" data-account="${esc(c.id)}"><span>${esc(c.name||c.email)}<small>${esc(c.company||c.email)}</small></span><span>${c.sites} sites</span></button>`).join('')||'<p>No registered customers.</p>'}`)+
        box('Hosting inventory',`<p>${sites.length} sites · Monthly cost ${cash(total('cost'))} · Revenue ${cash(total('price'))} · Gross margin ${cash(total('price')-total('cost'))}</p>
        ${sites.map(s=>`<button class="salesRow" data-account="${esc(s.account)}"><span>${esc(s.hostname)}<small>${esc(s.provider)} · ${esc(s.status)}${warning(s)} · SSL ${esc(s.ssl)}</small></span><span>${s.renewal<=today?'Renewal due':'Renews'} ${esc(s.renewal)}<small>${s.maintenance<=today?'Maintenance due':'Maintenance'} ${esc(s.maintenance)}</small></span></button>`).join('')}`)
      const rows=node.querySelectorAll('[data-account]')
      rows.forEach(b=>b.onclick=()=>careView(node,send,false,b.dataset.account))
      inventoryTools(node,d.customers,sites,rows,today)
      return
    }
    const siteForm=s=>`<details><summary>${esc(s.hostname||'Add a managed website')}</summary>
      <form data-care="site" data-version="${s.revision||0}"><div class="fields">
      ${field('hostname','Root domain',s.hostname,'text',s.hostname?'readonly':'required')}
      ${pick('provider','Provider',d.providers,s.provider)}${field('project','Project reference · no credentials',s.project)}
      ${pick('status','Deployment',['Pending','Online','Maintenance','Degraded','Offline','Retired'],s.status)}
      ${pick('ssl','SSL',['Unknown','Valid','Expiring','Expired'],s.ssl)}${field('php','PHP version if applicable',s.php,'text','maxlength="18"')}
      ${field('used','Storage used · MB',s.used,'number')}${field('capacity','Limit · MB, 0 if unknown',s.capacity,'number')}
      ${['cost','price'].map(k=>field(k,k==='cost'?'Monthly cost · INR':'Monthly price · INR',(s[k]??0)/100,'number','required min="0" step="0.01"')).join('')}
      ${field('renewal','Renewal',s.renewal,'date')}${field('maintenance','Next maintenance',s.maintenance,'date')}
      ${field('confirm','Repeat domain to confirm')}</div>${submit('Save website')}
      ${s.hostname&&d.sync?'<button class="link" name="sync">Read provider status</button>':''}</form></details>`
    const summary=client?'':box(d.account.name||d.account.email,`<button type="button" class="link" data-back>All customers</button>
      <p>${esc(d.account.email)} · ${esc(d.account.company)}</p>
      <p>Collected ${cash(d.orders.filter(o=>o.payment==='Paid').reduce((n,o)=>n+o.total,0))} before refunds</p>`)+
      box('Orders and invoices',list(d.orders,o=>[o.id,o.number?'Invoice VH-'+String(o.number).padStart(6,'0'):'',o.payment,cash(o.total),o.fulfillment,o.payment==='Paid'&&o.contribution!=null?'Estimated contribution '+cash(o.contribution):''].filter(Boolean).join(' · ')))+
      box('Services',list(d.services,s=>[s.lead,s.kind,s.hostname,s.renewal].join(' · ')))+
      box('Support and projects',list(d.tickets,t=>[t.id,t.department,t.action,t.state].join(' · '))+list(d.projects,p=>[p.lead,p.event,date(p.recorded),p.deadline].join(' · ')))+
      box('Communication and account activity',list(d.messages,m=>[date(m.updated),m.channel,m.template,m.state].join(' · '))+list(d.activity,a=>date(a.recorded)+' · '+a.action))
    const inventory=box('Managed websites',d.sites.map(s=>`<div class="vhPost"><b>${esc(s.hostname)}</b><p>${esc(s.status)} · SSL ${esc(s.ssl)} ${s.php?' · PHP '+esc(s.php):''} · Updated ${date(s.updated)}</p>
      <p>Storage ${s.used} MB${s.capacity?' / '+s.capacity+' MB':''}${warning(s)} · Maintenance ${esc(s.maintenance)}</p>
      ${client?'':`<p>${esc(s.provider)} · Monthly margin ${cash(s.price-s.cost)}</p>${siteForm(s)}`}</div>`).join('')+(client?'<p>Use Hosting for cPanel, backups and changes. Contact support if a website is missing.</p>':siteForm({})))
    const domains=orders.flatMap(o=>o.payment==='Paid'?o.services.filter(s=>s.kind==='domain'&&s.renewal).map(s=>({id:o.id,label:s.hostname+' · '+s.renewal})):[])
    const bulk=!domains.length?'':box('Domain renewal review',`<form data-care="renewals">${domains.map(s=>`<label><input type="checkbox" name="domain" value="${esc(s.id)}"> ${esc(s.label)}</label>`).join('')}
      ${confirm('Request a renewal review for the selected domains. Pay individual invoices separately.') }${submit('Request review')}</form>`)
    const migration=box('Website migrations',d.moves.map((m,i)=>`<details ${m.stage!=='Start'||m.requested?'open':''}>
      <summary>${esc(m.lead)} · ${esc(m.stage==='Start'&&m.requested?'Complete migration brief':m.stage)}</summary>
      ${m.sites.length?'<p>Additional sites for setup review · '+esc(m.sites.join(', '))+'</p>':''}
      ${m.history.map(h=>`<div class="vhPost"><b>${esc(h.stage)} · ${date(h.recorded)}</b><p>${esc(h.details)} ${esc(h.slot)}</p>
      ${h.preview?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(h.preview)}">Review preview</a>`:''}</div>`).join('')}
      ${client&&m.stage==='Eligible'&&d.vault?`<button type="button" class="link" data-vault="${i}">Open secure credential handoff</button><p role="alert"></p>`:''}
      ${m.choices.length?`<form data-care="move" data-index="${i}">
      ${pick('stage','Record next step',m.choices)}
      ${m.choices.includes('Scheduled')?field('slot','Scheduled date · IST','','date'):''}
      ${m.choices.includes('Preview ready')?field('preview','HTTPS preview address','','url'):''}
      <label>${m.choices.includes('Assessment requested')?'Current host, site platform, size, database and email needs':m.choices.includes('Scheduled')?'Time window, backup and rollback plan':m.stage==='Approved'?'DNS and email records checked, TTL and recovery plan':m.stage==='DNS switched'?'Website, forms, database, SSL and email checks or rollback reason':'Details and decision'}
      <textarea name="details" minlength="5" maxlength="650" required></textarea></label>
      <p>Never enter passwords or transfer codes. Arrange temporary access through a verified private handoff. Preserve existing DNS and email until the preview is approved.</p>
      ${confirm('I confirm this step. Recording it does not change DNS or move any files.')}${submit('Record step')}</form>`:m.stage==='Verified'?'<p>Migration complete.</p>':'<p>Waiting for the next authorised update.</p>'}</details>`).join('')||'<p>Available for paid hosting orders.</p>')
    node.innerHTML='<p role="status">'+esc(message)+'</p><div class="salesColumns"><div>'+(client?inventory:summary)+'</div><div>'+(!client?inventory:bulk)+migration+'</div></div>'
    const health=document.createElement('section')
    health.className='salesBox'
    node.querySelector('.salesColumns>div:last-child').prepend(health)
    healthPanel(health,send,client,id)
    if(!client){
      const docs=document.createElement('section')
      docs.className='salesBox'
      node.querySelector('.salesColumns>div').append(docs)
      documentEditor(docs,send,id)
    }
    const back=node.querySelector('[data-back]')
    if(back)back.onclick=()=>careView(node,send,false)
    node.querySelectorAll('[data-vault]').forEach(b=>b.onclick=async()=>{
      const m=d.moves[b.dataset.vault]
      try{const {url}=await api({action:'vault',lead:m.lead,revision:m.revision,confirm:true});location.assign(url)}
      catch(e){b.nextElementSibling.textContent=e.message}
    })
    for(const f of node.querySelectorAll('[data-care]'))f.onsubmit=async e=>{
      e.preventDefault()
      const data={...Object.fromEntries(new FormData(f)),action:f.dataset.care}
      if(data.action==='site'){
        data.revision=Number(f.dataset.version)
        for(const k of ['used','capacity','cost','price'])data[k]=Math.round(Number(data[k])*(k==='cost'||k==='price'?100:1))
        if(e.submitter?.name==='sync')data.action='sync'
      }else{
        data.confirm=true
        if(data.action==='move'){
          const m=d.moves[f.dataset.index]
          data.lead=m.lead;data.revision=m.revision
          if(data.preview)try{data.preview=new URL(data.preview).href}catch{}
        }else data.leads=new FormData(f).getAll('domain')
      }
      if(e.submitter)e.submitter.disabled=true
      try{
        const result=await api(data)
        await careView(node,send,client,id,result.created==null?'Update recorded.':result.created+' new renewal requests. Check Tickets for existing requests.',orders)
      }catch(error){f.querySelector('[role=alert]').textContent=error.message;if(e.submitter)e.submitter.disabled=false}
    }
  }catch(error){node.textContent=error.message}
}

  // Shared owner, support and client controls. The server authorises each subject and action.
  async function filePanel(node,send,prefix,scope,subject){
    const apiFile=fields=>send(prefix+'files',{scope,subject,...fields})
    try{
      const {ready,files}=await apiFile({})
      if(!node.isConnected)return
      node.innerHTML=`<details><summary>Private attachments · ${files.length}</summary>
        <p>Shared with the customer and authorised staff. Remove secrets and personal information first.</p>
        ${files.map(f=>`<div class="vhPost"><b>${esc(f.label)}</b><div class="actions"><button type="button" class="link" data-get="${f.id}">Download</button>
        <button type="button" class="link" data-remove="${f.id}">Remove</button></div></div>`).join('')}
        ${ready?'<label>PNG, JPG or UTF-8 text · 512 KB maximum<input type="file" accept=".png,.jpg,.jpeg,.txt"></label><button type="button" class="btn outline" data-upload>Upload for scanning</button>':'<p>Uploads are paused until scanning is available.</p>'}
        <p role="alert"></p></details>`
      node.onclick=async e=>{
        const b=e.target.closest('button')
        if(!b)return
        e.stopPropagation()
        const notice=node.querySelector('[role=alert]')
        b.disabled=true
        try{
          if(b.dataset.get){
            const {label,content}=await apiFile({action:'download',id:b.dataset.get})
            const link=document.createElement('a')
            link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(content),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
            link.download=label;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)
            return
          }
          if(b.dataset.remove){
            if(!b.dataset.confirm){b.dataset.confirm='yes';b.textContent='Confirm permanent removal';return}
            await apiFile({action:'remove',id:b.dataset.remove})
          }else{
            const file=node.querySelector('input').files[0]
            if(!file||file.size>524288)throw Error('Choose a file up to 512 KB.')
            notice.textContent='Checking file…'
            const bytes=new Uint8Array(await file.arrayBuffer())
            let binary=''
            for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
            await apiFile({action:'upload',label:file.name,content:btoa(binary)})
          }
          await filePanel(node,send,prefix,scope,subject)
          node.querySelector('details').open=true
        }catch(error){notice.textContent=error.message}
        finally{b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }
  async function projectView(node,send,client,selected='',message=''){
    node.textContent='Loading design projects…'
    const prefix=client?'client-':'crm-'
    try{
      const {projects,stages}=await send(prefix+'projects',{})
      if(!node.isConnected)return
      const p=projects.find(p=>p.id===selected)||projects[0]
      if(!p){node.innerHTML='<section class="salesBox"><h2>Website projects</h2><p>Paid website design orders will appear here.</p>'+(client?'<a class="link" href="../website-planner/">Plan a website</a>':'')+'</section>';return}
      const tips=['Provide your business name, audience, goals and desired pages.','Confirm your final page list, text, logo and images.','Review the design before development.','Add the test site once development is ready.','Test pages, forms and mobile layouts.','Review the exact version for publication.','Record the live address only after publication.','Confirm access and receipt of the handover materials.','Request ongoing website care. Agree on fees separately.']
      node.innerHTML=`<div class="salesColumns"><div><section class="salesBox"><h2>Website projects</h2>
        ${projects.map(r=>`<button class="salesRow" data-project="${esc(r.id)}" aria-pressed="${r===p}"><span>${esc(r.name)}<small>${esc(r.id)}</small></span><span>${esc(r.stage)}</span></button>`).join('')}</section>
        <section class="salesBox"><h2>Milestones</h2>${stages.map((stage,i)=>`<p>${i+1}. ${esc(stage)} · ${i<p.index?'Completed':i===p.index?'Current':'Upcoming'}</p>`).join('')}</section></div>
        <section class="salesBox"><h2>${esc(p.stage)}</h2><p>${tips[p.index]}</p><p role="status">${esc(message)}</p>
        ${p.history.map(h=>`<div class="vhPost"><b>${esc(h.event)} · v${h.revision}</b>${h.deadline?'<p>Due '+esc(h.deadline)+'</p>':''}<small>${new Date(h.recorded).toLocaleString('en-IN')}</small><p>${esc(h.body)}</p>
        ${h.link?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(h.link)}">Open ${esc(new URL(h.link).hostname)}</a>`:''}</div>`).join('')}
        <details><summary>Page content and versions · ${p.pages?.length||0}</summary>
          ${(p.pages||[]).map((a,i)=>`<details><summary>${esc(a.page)} · v${a.revision}</summary><p>${esc(a.body)}</p>${client&&p.index<5?'<button type="button" class="link" data-copy="'+i+'">Use this version</button>':''}</details>`).join('')}
          ${client&&p.index<5?'<form data-page><label>Page title<input required maxlength="70" name="page"></label><label>Headings, text and reference links<textarea name="body" required rows="6" maxlength="2200"></textarea></label><p>Keep the same title to save a new version. Use attachments for your logo and images.</p><button class="btn outline">Save page</button><p role="alert"></p></form>':''}</details>
        <div data-files></div>${p.actions.length?`<form data-step-form>
          ${!client?'<label>Target date for next step<input type="date" name="deadline"></label>':''}
          ${client&&p.index===0?'<label>Audience and business goal<input name="goal" maxlength="160" required></label><label>Pages and brand references<input name="pages" required maxlength="300"></label>':''}
          ${client&&p.index===7?'<label><input type="checkbox" required> I received site access, final files and maintenance instructions.</label>':''}<label>Next step<select name="action">${p.actions.map(a=>'<option>'+esc(a)+'</option>').join('')}</select></label>
          ${!client&&[2,3,5,6].includes(p.index)?'<label>HTTPS preview or live address<input type="url" name="link" required></label>':''}
          <label>Instructions or feedback<textarea name="body" required maxlength="2000" minlength="3" rows="5"></textarea></label>
          <label><input type="checkbox" required> I confirm this step for ${esc(p.id)}. This records approval only and never deploys a website or starts billing.</label>
          <button class="btn primary">Save update</button><p role="alert"></p></form>`:'<p>Waiting for '+(client?'the project team':'the customer')+'.</p>'}</section></div>`
      for(const b of node.querySelectorAll('[data-project]'))b.onclick=()=>projectView(node,send,client,b.dataset.project)
      filePanel(node.querySelector('[data-files]'),send,prefix,'project',p.id)
      const page=node.querySelector('[data-page]')
      if(page){
        for(const b of node.querySelectorAll('[data-copy]'))b.onclick=()=>{
          const a=p.pages[b.dataset.copy]
          page.elements.page.value=a.page;page.elements.body.value=a.body;page.elements.body.focus()
        }
        page.onsubmit=async e=>{
          e.preventDefault()
          const title=page.elements.page.value.trim()
          try{
            await send(prefix+'projects',{id:p.id,action:'page',page:title,body:page.elements.body.value,revision:p.pages.find(x=>x.page===title)?.revision||0})
            await projectView(node,send,client,p.id,'Page saved.')
          }catch(error){page.querySelector('[role=alert]').textContent=error.message}
        }
      }
      const f=node.querySelector('[data-step-form]')
      if(f)f.onsubmit=async e=>{
        e.preventDefault()
        const b=f.querySelector('button');b.disabled=true
        try{
          const fields=Object.fromEntries(new FormData(f))
          if(fields.goal)fields.body=[fields.goal,fields.pages,fields.body].join('\n')
          await send(prefix+'projects',{id:p.id,revision:p.revision,...fields,confirm:true})
          await projectView(node,send,client,p.id,'Milestone recorded.')
        }catch(error){f.querySelector('[role=alert]').textContent=error.message;b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }

  // Shared conversation controls. Authorisation and version checks live on the Worker.
  async function ticketView(node,send,role,selected='',services=[],sync=null){
    const client=role==='Client',manager=['Owner','Admin'].includes(role)
    const prefix=client?'client-':'crm-'
    const date=ms=>new Date(ms).toLocaleString('en-IN')
    const btn=(action,label)=>`<button type="button" class="link" data-act="${action}">${label}</button>`
    const options=(values,current)=>values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(v||'Unassigned')}</option>`).join('')
    node.innerHTML='<p role="status">Loading tickets…</p>'
    const stamp=node.firstChild
    node.onclick=null
    try{
      const {tickets,staff}=await send(prefix+'tickets',{})
      if(!stamp.isConnected)return
      const t=tickets.find(r=>r.id===selected)
      const back=()=>ticketView(node,send,role,'',services,sync)
      const serviceButtons=services.map((s,i)=>`<button class="link" data-help="${i}">${esc(s.label)}</button>`).join('')
      if(!t){
        const sorted=tickets.sort((a,b)=>Number(b.state==='Open')-Number(a.state==='Open')||
          ['Urgent','High','Normal'].indexOf(a.priority)-['Urgent','High','Normal'].indexOf(b.priority))
        const overdue=r=>r.state==='Open'&&!r.firstReply&&r.target<Date.now()
        const rated=tickets.filter(t=>t.rating>0)
        const topics=new Map()
        for(const r of tickets)topics.set(r.action,(topics.get(r.action)||0)+1)
        const summary=Array.from(topics).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>esc(k)+' · '+n).join(', ')
        node.innerHTML=`${client?`<section class="salesBox"><h2>New support ticket</h2><p>Choose a paid service, select your request and describe the issue. Never share passwords, codes or card details.</p>
          <div class="actions">${serviceButtons||'Your services will appear after payment.'}</div></section>`:''}
          <section class="salesBox"><h2>${client?'My tickets':'Support queue'} · ${tickets.filter(x=>x.state==='Open').length} open</h2>
          <div class="fields"><label>Find a ticket<input type="search" placeholder="Reference, service or status"></label>
            <label>Show<select data-filter><option>All</option><option>Open</option><option>Awaiting first reply</option><option>Overdue</option><option>Closed</option></select></label></div>
          ${client?'':`<p>First replies overdue · ${tickets.filter(overdue).length} · ${rated.length?'Satisfaction '+(rated.reduce((s,r)=>s+r.rating,0)/rated.length).toFixed(1)+'/5 ('+rated.length+' ratings)':'No ratings yet'}</p>
            <small>Frequent requests · ${summary||'None yet'}</small>${manager?btn('Export','Export filtered tickets'):''}`}
          <p data-count role="status"></p>
          ${sorted.map(r=>`<button type="button" class="salesRow" data-ticket="${esc(r.id)}"><span>${esc(r.action)} · ${esc(r.department)}<small>${esc(r.hostname||r.lead)} · ${esc(r.id)}</small></span>
          <span>${esc(r.state)}${client?'':' · '+esc(r.priority)+' · '+esc(r.assignee||'Unassigned')}<small>${date(r.created)}${r.state==='Open'&&!r.firstReply&&r.target?' · '+(overdue(r)?'Overdue':'First reply by')+' '+date(r.target):''}</small></span></button>`).join('')||'<p>No tickets yet.</p>'}</section>`
        let matches=[]
        const filter=()=>{
          const query=node.querySelector('input').value.trim().toLowerCase(),mode=node.querySelector('[data-filter]').value
          const rows=node.querySelectorAll('[data-ticket]')
          matches=sorted.filter((r,i)=>{
            const ok=(mode==='All'||mode==='Open'&&r.state==='Open'||mode==='Closed'&&r.state!=='Open'||
              mode==='Awaiting first reply'&&r.state==='Open'&&!r.firstReply||mode==='Overdue'&&overdue(r))&&rows[i].textContent.toLowerCase().includes(query)
            rows[i].hidden=!ok
            return ok
          })
          node.querySelector('[data-count]').textContent=matches.length+' matching tickets'
        }
        node.querySelector('input').oninput=node.querySelector('[data-filter]').onchange=filter
        filter()
        node.onclick=e=>{
          const b=e.target.closest('button')
          if(manager&&b?.dataset.act==='Export')orgCSV('support',[['Ticket','Department','State','Priority','First reply due','First reply'],...matches.map(r=>[r.id,r.department,r.state,r.priority,date(r.target),r.firstReply?date(r.firstReply):''])])
          if(b?.dataset.ticket)ticketView(node,send,role,b.dataset.ticket,services,sync)
          if(b?.dataset.help)services[Number(b.dataset.help)].open()
        }
        return
      }
      const {posts,version}=await send(prefix+'ticket',{request:t.id})
      if(!stamp.isConnected)return
      if(version!==t.version)return back()
      const open=t.state==='Open'
      node.innerHTML=`<section class="salesBox">${btn('Back','All tickets')}
        <h2>${esc(t.action)} · ${esc(t.state)}</h2><p>${esc(t.id)} · ${esc(t.hostname||t.lead)} · ${date(t.created)}</p>
        <div class="vhPost"><b>Customer</b><p>${esc(t.details)}</p></div>
        ${posts.map(p=>`<div class="vhPost"><b>${p.kind==='Note'?'Internal note':esc(p.author)+' · '+esc(p.kind)}</b>
          <small>${date(p.created)}</small><p>${esc(p.body)}</p>
          ${p.attachment?`<details><summary>Attached text log</summary><pre>${esc(p.attachment)}</pre></details>`:''}</div>`).join('')}
        ${!open&&t.response&&posts.at(-1)?.kind!=='Resolve'?`<p>Resolution · ${esc(t.response)}</p>`:''}
        <div data-files></div>
        ${open&&client&&t.target&&!posts.some(p=>p.author==='Team')?'<p>First reply target · '+date(t.target)+' · Escalate an urgent issue below.</p>':''}
        ${open?`<div class="fields"><label>Message<textarea name="body" rows="4" maxlength="1500"></textarea></label>
          <label>Attach a plain text log to a reply (32 KB max)<input type="file" accept=".txt,text/plain"></label></div>
          <small>Remove credentials and personal information before sharing.</small>
          <div class="actions">${btn('Reply','Send reply')}${client?'':btn('Note','Save internal note')+
          (t.action.startsWith('Renew')?'<small>Resolve renewals from Orders.</small>':btn('Resolve','Send resolution &amp; close'))}
          ${btn('Escalate','Escalate')}</div>
          ${manager?`<div class="fields"><label>Priority<select name="priority">${options(['Normal','High','Urgent'],t.priority)}</select></label>
          <label>Department<select name="department">${options(['Support','Hosting','Domains','Billing','Design'],t.department)}</select></label>
          <label>Support agent<select name="assignee">${options(['',...staff],t.assignee)}</select></label></div>${btn('Route','Update assignment')}`:''}`:
          `<div class="actions">${btn('Reopen','Reopen ticket')}${client?`<label>Support rating<select name="rating">${options(['1','2','3','4','5'],String(t.rating||5))}</select> / 5</label>${btn('Rate',t.rating?'Update rating':'Submit rating')}`:esc(t.rating?'Rating · '+t.rating+'/5':'')}</div>`}
        <p role="alert"></p></section>`
      filePanel(node.querySelector('[data-files]'),send,prefix,'ticket',t.id)
      const field=n=>node.querySelector('[name="'+n+'"]')?.value
      let busy=false
      node.onclick=async e=>{
        const action=e.target.closest('[data-act]')?.dataset.act
        if(busy||!action)return
        if(action==='Back')return back()
        busy=true
        const alert=node.querySelector('.salesBox > [role=alert]')
        try{
          const file=node.querySelector('input[accept*="text/plain"]')?.files[0]
          if(file&&action==='Reply'&&(file.size>32768||!/\.txt$/i.test(file.name)))throw Error('Choose a .txt log up to 32 KB.')
          const attachment=action==='Reply'&&file?new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()):''
          alert.textContent='Saving…'
          await send(prefix+'ticket',{request:t.id,version,action,attachment,
            body:['Note','Resolve','Reply'].includes(action)?field('body'):'',rating:Number(field('rating')),
            department:field('department'),priority:field('priority'),assignee:field('assignee')})
          if(sync)return sync(t.id)
          await ticketView(node,send,role,t.id,services,sync)
        }catch(error){alert.textContent=error.message}
        finally{busy=false}
      }
    }catch(err){if(stamp.isConnected)node.textContent=err.message}
  }

// Shared by the Worker, client dashboard and isolated sample workspace.
// Manual acknowledgements never grant access or authorise provider changes.
function setupState(order,service,now){
  const p=service.progress||{}, hosting=service.kind==='hosting'
  const paid=order.payment==='Paid'
  const active=paid&&service.state==='Active'&&!!service.hostname&&
    service.renewal>=new Date(now+19800000).toISOString().slice(0,10)&&order.fulfillment!=='On hold'
  const fresh=!!p.checked&&now-p.checked<86400000
  const dns=!!(p.dnsManual||p.dns==='Matched'&&(fresh||p.launched))
  const ssl=!!(p.sslManual||p.expires>now&&(fresh||p.launched))
  const site=['WordPress','Uploaded','Migrated'].includes(p.site)
  const email=['Configured','External','Skipped'].includes(p.email)
  const ready=active&&dns&&(!hosting||ssl&&site&&email)
  const steps=[
    ['payment','Payment verified',paid],
    ['active',hosting?'Hosting account active':'Domain registered',active],
    ['dns',hosting?'Connect your domain':'Check nameservers',active&&dns],
    ...hosting?[
      ['ssl','Check your SSL certificate',active&&ssl],
      ['site','Set up your website',active&&site],
      ['email','Set up business email',active&&email]
    ]:[],
    ['launch',hosting?'Review and launch':'Finish domain setup',ready&&!!p.launched]
  ]
  const count=steps.filter(s=>s[2]).length
  return {steps,count,total:steps.length,next:steps.find(s=>!s[2])?.[0],ready,active,hosting,fresh}
}
function setupChange(o,s,task,value,now){
  const state=setupState(o,s,now),p={...s.progress}
  if(!state.active)return null
  if(task==='launch'&&value===true&&state.ready)return {...p,launched:now}
  if(task==='launch'&&value===false)return {...p,launched:0}
  if(task==='site'&&state.hosting&&['WordPress','Uploaded','Migrated',''].includes(value))p.site=value
  else if(task==='email'&&state.hosting&&['Configured','Skipped','External',''].includes(value))p.email=value
  else if(task==='dns'&&typeof value==='boolean'&&(!value||!state.fresh||p.dns!=='Mismatch'))p.dnsManual=value
  else if(task==='ssl'&&state.hosting&&typeof value==='boolean'&&(!value||!state.fresh||p.ssl!=='Invalid'))p.sslManual=value
  else return null
  return {...p,launched:0}
}

const reviewBuild=true
  // Shared by the client, partner and owner portals. The sidebar uses their native routes.
  const demoRoute=typeof demoAccess==='function'&&new URLSearchParams(location.search).get('demo')==='workspace'
  const partnerPage=!!document.getElementById('portalIcons')
  const basePath=partnerPage?'../../':'../'
  const workspaceLogo=()=>`<a class="deskLogo" href="${basePath}"><img src="${basePath}assets/mark.svg" alt=""><img src="${basePath}assets/wordmark.svg" alt="Veehoster"></a>`
  function workspace({role,name,nav,title,subtitle,actions,exit,content,demo=false,links=''}) {
    const initials=name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()
    return `<div class="deskLayout" id="salesDesk">
      <aside class="deskRail" id="deskRail">${workspaceLogo()}
        <div class="deskLabel">${esc(role)} workspace</div>
        <div class="salesNav"><nav aria-label="${esc(role)} navigation">${nav}</nav></div>
        <div class="railBottom">${links}<a href="${basePath}help/">${ico('BookOpen')} Help centre</a><a href="${basePath}">${ico('ArrowUpRight')} Visit website</a>${exit}</div>
      </aside>
      <button class="deskShade" aria-label="Close navigation" hidden></button>
      <div class="deskPanel">
        <div class="deskTop">
          <button class="deskMenu" aria-expanded="false" aria-controls="deskRail" aria-label="Toggle sidebar">${ico('PanelLeft')}</button>
          <button class="deskFind" aria-label="Search workspace">${ico('Search')}<span>Search workspace</span><kbd>Ctrl K</kbd></button>
          <div class="deskUser">${demo?'<span class="deskDemo">Demo</span>':''}
          <button class="deskAlerts" aria-label="Review notifications">${ico('Bell')}</button>
          <span class="deskInitials">${esc(initials)}</span>
          <span><b>${esc(name)}</b><small>${esc(role)}</small></span></div>
        </div>
        <div class="deskBody">
          <div class="salesLine salesHead"><div><h1 id="deskTitle">${esc(title)}</h1><p id="deskSub">${esc(subtitle)}</p></div>
            <div class="actions">${actions}</div></div>
          ${content}
        </div>
      </div>
      <dialog class="deskFinder" aria-labelledby="findTitle"></dialog>
    </div>`
  }
  function bindWorkspace(notices=[],records=[]){
    const shell=$('.deskLayout'), rail=$('.deskRail'),menu=$('.deskMenu'),shade=$('.deskShade')
    const mobile=()=>matchMedia('(max-width: 980px)').matches
    function toggle(open){
      shell.classList.toggle('showRail',open)
      shade.hidden=!open
      menu.setAttribute('aria-expanded',String(open))
      if(open)rail.querySelector('nav button,nav a')?.focus()
    }
    menu.onclick=()=>{
      if(mobile())return toggle(!shell.classList.contains('showRail'))
      const compact=shell.classList.toggle('compact')
      menu.setAttribute('aria-expanded',String(!compact))
      try{localStorage.setItem('vh.compact',compact?'1':'0')}catch{}
    }
    try{if(localStorage.getItem('vh.compact')==='1')shell.classList.add('compact')}catch{}
    menu.setAttribute('aria-expanded',String(!mobile()&&!shell.classList.contains('compact')))
    shade.onclick=()=>{toggle(false);menu.focus()}
    rail.onclick=e=>{if(mobile()&&e.target.closest('a,button'))toggle(false)}
    const finder=$('.deskFinder')
    const alerts=$('.deskAlerts')
    alerts.querySelector('i')?.remove()
    if(notices.length)alerts.insertAdjacentHTML('beforeend','<i></i>')
    function open(alertsOnly){
      const choices=alertsOnly?notices:[...Array.from(rail.querySelectorAll('nav [data-tab],nav a'),el=>[el.textContent.trim(),'Go to section',()=>el.click()]),...records]
      finder.innerHTML=`<div class="salesLine"><h2 id="findTitle">${alertsOnly?'Notifications':'Search workspace'}</h2>
        <button aria-label="Close">${ico('X')}</button></div>${alertsOnly?'':'<input type="search" placeholder="Find a section or record" aria-label="Search sections and records">'}<div class="deskResults"></div>`
      finder.querySelector('button').onclick=()=>finder.close()
      const list=finder.querySelector('.deskResults')
      const input=finder.querySelector('input')
      function results(){
        const q=input?.value.trim().toLowerCase()||''
        const matches=choices.filter(([name,note])=>(name+' '+note).toLowerCase().includes(q)).slice(0,30)
        list.innerHTML=matches.map(([name,note])=>`<button><span>${esc(name)}<small>${esc(note)}</small></span>${ico('ChevronRight')}</button>`).join('')||
          `<p>${alertsOnly?'You’re all caught up.':'No matching results.'}</p>`
        list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{finder.close();matches[i][2]()})
      }
      if(input)input.oninput=results
      results()
      finder.showModal()
      input?.focus()
    }
    $('.deskFind').onclick=()=>open(false)
    alerts.onclick=()=>open(true)
  }
  document.addEventListener('keydown',e=>{
    if(!$('.deskLayout')||$('dialog[open]'))return
    if(e.key==='Escape'&&$('.showRail'))$('.deskShade').click()
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('.deskFind').click()}
  })

  // All buckets are calendar days in IST. Plot only recorded values.
  function trend(title,values,days,now,format){
    const n=days===7?7:days===30?10:9
    const key=ms=>new Date(ms+19800000).toISOString().slice(0,10)
    const start=Date.parse(key(now))-(days-1)*86400000
    const points=Array(n).fill(0),labels=[]
    for(const [time,amount] of values){
      const i=Math.floor((Date.parse(key(time))-start)/86400000*n/days)
      if(i>=0&&i<n)points[i]+=amount
    }
    const max=Math.max(...points,1),x=i=>i*600/(n-1),y=i=>150-136*points[i]/max
    const line=points.map((v,i)=>`${i?'L':'M'}${x(i)},${y(i)}`).join(' ')
    for(let i=0;i<n;i++){
      const d=new Date(start+((i+1)*days/n-1)*86400000)
      labels.push(d.toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'}))
    }
    return `<section class="salesBox deskChart">
      <div class="salesLine"><h2>${title}</h2><small>${days/n===1?'Daily':days/n+'-day totals'} · IST</small></div>
      <strong>${format(points.reduce((a,b)=>a+b,0))}</strong>
      <div class="plot"><svg viewBox="-8 0 616 158" preserveAspectRatio="none" role="img" aria-label="${esc(points.map((v,i)=>labels[i]+' '+format(v)).join(', '))}">
        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2566e8" stop-opacity=".22"/><stop offset="1" stop-color="#2566e8" stop-opacity=".015"/></linearGradient></defs>
        ${[15,60,105,150].map(v=>`<path d="M0 ${v}H600" stroke="#e3e9f2" stroke-dasharray="5 4"/>`).join('')}
        <path d="${line} L600,150 L0,150Z" fill="url(#chartFill)"/>
        <path d="${line}" stroke="#1962db" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-width="3" fill="none"/>
        </svg>${points.map((v,i)=>`<span tabindex="0" aria-label="${labels[i]} · ${format(v)}" style="left:${(x(i)+8)/6.16}%;top:${y(i)/1.58}%"></span>`).join('')}</div>
        <div class="salesLine"><small>${labels[0]}</small><small>${labels[Math.floor(n/2)]}</small><small>${labels[n-1]}</small></div>
      </section>`
  }
  function distribution(title,groups){
    const palette=['#175cdb','#10ac96','#eba338','#a285f1','#e47778','#87a6cd']
    const total=groups.reduce((n,[,v])=>n+v,0)
    let offset=0
    const colors=groups.map(([,n],i)=>{
      const start=offset
      offset+=100*n/(total||1)
      return palette[i]+' '+start+'% '+offset+'%'
    })
    return `<section class="salesBox deskMix"><h2>${esc(title)}</h2><div>
      <div class="deskRing" style="background:conic-gradient(${total?colors.join(','):'#e8edf6'})"><strong>${total}<small>Total</small></strong></div>
      <ul>${groups.map(([label,v],i)=>`<li><i style="background:${palette[i]}"></i>${esc(label)}<b>${v}</b></li>`).join('')}</ul>
    </div></section>`
  }

  // The review site has a dedicated, per-tab login for fictional workspaces.
  const demoKey='vh.demo.session.v41'
  async function demoAPI(op,body={}){
    const res=await fetch('/api/partner/demo-'+op,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,token:sessionStorage.getItem(demoKey)||''})})
    const result=await res.json()
    if(!res.ok)throw Error(result.error||'Demo unavailable.')
    return result
  }
  async function demoExit(){
    try{await demoAPI('end')}finally{
      for(const key of [demoKey,'vee.dashboard.demo.v39','vh.demo.crm','vh.demo.partner'])sessionStorage.removeItem(key)
      location.replace(basePath+'partners/dashboard/?demo=workspace')
    }
  }
  async function demoAccess(){
    const login=basePath+'partners/dashboard/?demo=workspace'
    if(sessionStorage.getItem(demoKey)){
      try{
        const {role}=await demoAPI('session')
        if((role==='Client')===partnerPage){
          location.replace(partnerPage?basePath+'client-dashboard/?demo=workspace':login)
          return
        }
        return role
      }catch{sessionStorage.removeItem(demoKey)}
    }
    if(!partnerPage){location.replace(login);return}
    root.innerHTML=`<div class="demoGate">
      <aside>${workspaceLogo()}<div><p>VEEHOSTER  /  STUDIO</p><h1>Your workspace,<br>in one place.</h1>
      <p>Explore orders, revenue and client services using sample records.</p></div>
      <span>${ico('ShieldCheck')} Private demonstration</span></aside>
      <form id="demoLogin"><span class="deskDemo">Demo access</span><h2>Sign in to Veehoster</h2>
      <p>Use the demo ID and password for your role.</p>
      <label>Demo ID<input name="id" autocomplete="username" autocapitalize="none" placeholder="Enter your demo ID" required maxlength="40"></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="128" placeholder="Enter your password"></label>
      <p role="alert" class="portalError"></p>
      <button type="submit" class="btn primary">Sign in ${ico('ArrowRight')}</button>
      <small>Fictional data only. Sessions last one hour.</small></form></div>`
    const form=$('#demoLogin')
    form.onsubmit=async e=>{
      e.preventDefault()
      const btn=form.querySelector('button')
      btn.disabled=true
      try{
        const {token,role}=await demoAPI('login',Object.fromEntries(new FormData(form)))
        sessionStorage.setItem(demoKey,token)
        const target=new URL(role==='Client'?basePath+'client-dashboard/?demo=workspace':login+'&view='+role.toLowerCase(),location.href)
        if(target.href===location.href)location.reload()
        else location.replace(target.href)
      }catch(error){$('.portalError').textContent=error.message;btn.disabled=false}
    }
  }
  if(demoRoute)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

  function exampleDesk(role,current){
      const now=Date.now(), stamp=offset=>now+offset*86400000, date=offset=>salesDay(stamp(offset))
      const rows=[], all=[]
      function record(slug,name,total,payment,note,kind='hosting'){
        const id='DEMO-'+String(rows.length+1).padStart(3,'0'),hostname=slug+'.example.test'
        rows.push({id,hostname,name,note,service:kind==='hosting'?'Hosting':'Domain services',created:now,stage:'Won',source:'Cart',value:total,email:slug+'@example.test',order:{payment,total,channel:'preview',fulfillment:payment==='Paid'?'Completed':'Awaiting payment',attempts:[],updates:[]}})
        return {lead:id,bill:id,hostname,kind,total,payment}
      }
      const held={...record('cedar','Cedar Academy',399900,'Unpaid','Hosting was suspended after the grace period. Reactivation requires a verified payment and confirmed restoration.'),
        due:date(-10),access:'Suspended',suspended:stamp(-2)}
      const late={...record('marigold','Marigold Cafe',199000,'Failed','The last attempt failed. The renewal is still outstanding.'),
        due:date(-3),access:'Scheduled',suspendOn:date(5)}
      const pending={...record('fern','Fern Clinic',89900,'Pending','Awaiting confirmation from the payment gateway.','domain'),due:date(-1)}
      const upcoming=[
        {...record('crest','Crest Realty',99900,'Unpaid','Annual domain renewal due in two days.','domain'),due:date(2)},
        {...record('grove','Grove Studio',349900,'Unpaid','Annual hosting renewal. The invoice has been issued.'),due:date(12)},
        {...record('bay','Bay Market',549900,'Unpaid','Annual hosting renewal. The invoice has been issued.'),due:date(24)}]
      const clients=['Maple School','Aster Books','Pine Dental','Canvas Studio','Elm Textiles','Lotus Kitchen','Pearl Homes','Olive Market','Clover Cafe','Coral Press','Arch Designs','Oak Academy']
      clients.forEach((name,i)=>{
        const renew=i%3===0
        const item=record(name.split(' ')[0].toLowerCase(),name,[399900,249900,649900,199000,349900][i%5],'Paid',
          i===0?'Payment verified. Hosting access was restored and the subscription extended.':renew?'The hosting subscription was renewed.':'The new hosting order was paid and provisioned.')
        all.push({...item,kind:renew?'Renewal':'New order',checked:stamp(-[1,3,5,9,13,18,24,28,36,49,75,106][i])})
      })
      const events=[
        [all[0],'Reactivation · Email','Simulated',-0.7],[all[0],'Hosting access','Restored',-0.8],
        [all[0],'Hosting renewal','Completed',-0.8],[late,'Overdue payment · WhatsApp','Simulated',-1],
        [held,'Hosting access','Suspended',-2],[all[1],'Hosting setup','Completed',-2.9],
        [upcoming[0],'Renewal · Email','Simulated',-3],[held,'Suspension warning · Email','Simulated',-4],
        [all[0],'Hosting access','Suspended',-6],[held,'Overdue payment · WhatsApp','Simulated',-9]
      ].map(([r,event,state,offset])=>({lead:r.lead,ref:r.bill,event,state,stamp:stamp(offset)}))
      const sum=list=>list.reduce((a,r)=>a+r.total,0)
      const sample=async(op,{days}={})=>{
        if(op==='crm-billing-history')return {channel:'preview',events,more:false}
        if(op!=='crm-billing')throw Error('Sample is read only')
        const from=date(1-days)
        const payments=all.filter(r=>salesDay(r.checked)>=from)
        const previous=all.filter(r=>salesDay(r.checked)<from&&salesDay(r.checked)>=date(1-2*days))
        return {channel:'preview',today:date(0),now,payments,overdue:[held,late],overdueTotal:held.total+late.total,
          upcoming,suspended:[held],checks:[pending],revenue:{days,from,total:sum(payments),
            renewals:sum(payments.filter(r=>r.kind==='Renewal')),previous:sum(previous)}}
      }
    const services=['Website design','Hosting','Domain services','SEO & marketing','Software development']
    const seed=['Bluebird Academy','Nova Foods','Cedar Studio','Evergreen Clinics','Lotus Homes','Pearl Textiles','Vista Labs','Elm Books','Mango Cafe','Northstar School','Urban Mart','Sage Health']
    if(role==='Partner'){
      const leads=JSON.parse(sessionStorage.getItem('vh.demo.partner')||'null')||seed.map((client,i)=>{
        const stage=['Submitted','Quoted','Paid','Approved','Contacted','Paid','Quoted'][i%7]
        const quote=['Paid','Approved','Quoted'].includes(stage)?[1800000,2450000,999000,459000,1350000][i%5]:0
        const submitted=stamp(-1-i*2)
        return {id:'L-'+(1400+i),client,email:'client'+i+'@example.test',service:services[i%5],stage,quote,
          submitted,commission:Math.round(quote*.3),brief:'Please review the requirements for '+services[i%5]+'.',
          trail:stage==='Submitted'?[]:[{stage,quote,created:submitted+3600000,note:instruction[stage]}]}
      })
      demoPartner=async(op,data)=>{
        if(op==='logout')return demoExit()
        if(op==='submit'){
          if(!data.consent||!data.email.endsWith('.test'))throw Error('Use a fictional .test email and confirm permission.')
          const id='L-'+crypto.randomUUID().slice(0,8)
          leads.unshift({...data,id,stage:'Submitted',quote:0,commission:0,submitted:Date.now(),trail:[]})
          sessionStorage.setItem('vh.demo.partner',JSON.stringify(leads))
          return {id}
        }
        if(op!=='dashboard')throw Error('Unavailable in this demo.')
        return {user:{name:'Arjun Rao',email:'partner@example.test',id:'P-410027'},leads,services}
      }
      return
    }
    const contacts=JSON.parse(sessionStorage.getItem('vh.demo.crm')||'null')||seed.map((name,i)=>{
      const stage=['New','Contacted','Qualified','Proposal','Won','Proposal','Lost'][i%7]
      const open=salesOpen({stage})
      return {name,id:'M-'+(2600+i),email:'contact'+i+'@example.test',stage,original:'New',source:'Manual',
        service:services[i%5],priority:i%3?'Normal':'High',value:[1850000,499900,129900,2490000,3799000][i%5],
        brief:'Discuss the scope, schedule and available packages for '+services[i%5]+'.',revision:0,
        created:stamp(-i*2-1),closed:open?null:stamp(-i),due:open?date(i-1):'',task:open?'Review project scope':'',
        reason:stage==='Lost'?'Timing':''}
    })
    const snapshot=()=>({role,example:true,rows:[...(role==='Billing'?[]:contacts),...(role==='CRM'?[]:rows)],services,hosted:true,live:false,messages:{entries:[]}})
    const request=async(op,data={})=>{
      if(op.startsWith('crm-billing'))return sample(op,data)
      if(op==='crm')return snapshot()
      if(op==='logout')return demoExit()
      const index=contacts.findIndex(r=>r.id===data.id), r=contacts[index]
      if(op==='crm-history')return {results:r?.history||[]}
      if(data.email&&!data.email.endsWith('.test'))throw Error('Please use fictional .test addresses.')
      let id=data.id
      if(op==='crm-create'){
        id='M-'+crypto.randomUUID().slice(0,8)
        contacts.unshift({...data,id,created:Date.now(),original:'New',stage:'New',value:0,source:'Manual',revision:0})
      }else if(r&&op==='crm-delete')contacts.splice(index,1)
      else if(r&&['crm-contact','crm-save'].includes(op)){
        Object.assign(r,data,{revision:r.revision+1})
        r.closed=salesOpen(r)?null:Date.now()
        r.history=[{created:Date.now(),action:'Updated',stage:r.stage,note:data.note,value:r.value},...r.history||[]]
      }else throw Error('This action is unavailable for sample records.')
      sessionStorage.setItem('vh.demo.crm',JSON.stringify(contacts))
      return {id}
    }
    salesDesk(snapshot(),request,current)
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
  const role=snapshot.role||'Owner', limitedStaff=role!=='Owner'&&!snapshot.example
  const canSell=['Owner','CRM','Admin'].includes(role)
  let tab = role==='Support'?'Orders':role==='Admin'||role==='CRM'?'Overview':role==='Billing'?'Billing':'Home', board = true, stage = '', focusDay = salesDay()
  const tabs = {Home:'LayoutDashboard',Overview:'UsersRound',Pipeline:'Columns3',Orders:'Wallet',Billing:'BadgeIndianRupee','Follow-ups':'CalendarClock',Messages:'MessageCircle',Analytics:'ChartColumn'}
  const headings={Home:'Business overview',Overview:'Lead management',Billing:'Billing overview',Orders:'Order management',
    Pipeline:'Sales pipeline',Analytics:'Sales analytics',Messages:'Communications','Follow-ups':'Follow-ups'}
  if(!hosted&&!snapshot.example&&['Owner','Admin','Support'].includes(role)){
    tabs.Tickets='MessageCircle'
    headings.Tickets='Support tickets'
    if(role==='Owner'){
      for(const [k,title] of Object.entries({Customers:'Customer 360° and inventory',Today:'Daily actions and insights',Projects:'Website projects',Suppliers:'Supplier comparison',Guides:'Guide publishing'})){
        tabs[k]=k==='Projects'?'Columns3':'ChartColumn';headings[k]=title
      }
      tabs.Business='ChartColumn'
      headings.Business='Business settings'
      tabs.Finance='BadgeIndianRupee'
      headings.Finance='Finance'
      tabs.Operations='ChartColumn'
      headings.Operations='Operations & launch'
    }
  }
    async function operationsView(node,notice=''){
    node.innerHTML='<p role="status">Checking order and service records…</p>'
    try{
      const [op,billing]=await Promise.all([request('crm-operations',{}),request('crm-billing',{days:30})])
      if(!node.isConnected)return
      const {checks,reviews,health,costs,jobs,tickets,events,customers,renewals}=op
      const box=(name,body)=>`<section class="salesBox"><h2>${name}</h2>${body}</section>`
      const line=(a,b)=>`<div class="salesLine"><span>${esc(a)}</span><b>${esc(b)}</b></div>`
      const pct=(a,b)=>b?Math.round(100*a/b)+'%':'—'
      const sale=rows.filter(r=>r.order&&r.order.channel===op.channel)
      const pending=sale.filter(r=>['Review','Pending'].includes(r.order.payment))
      const waiting=sale.filter(r=>r.order.payment==='Paid'&&r.order.fulfillment!=='Completed')
      const orders=(title,list)=>`<details><summary>${title} · ${list.length}</summary>${list.map(r=>
        `<p><button class="link" data-lead="${esc(r.id)}">${esc(r.id)} · ${esc(r.order.payment)} · ${esc(r.order.fulfillment)}</button></p>`).join('')}</details>`
      const tasks=orders('Check payment status',pending)+orders('Awaiting fulfilment',waiting)+
        line('Open tickets in the last 30 days',tickets.open||0)+line('Upcoming renewals',billing.upcoming.length)+
        line('Overdue invoices',billing.overdue.length)+line('Suspended hosting',billing.suspended.length)+
        `<div class="actions">${jump('Tickets','Support queue')}${jump('Billing','Billing and recovery')}</div>`
      const review=Object.entries(checks).map(([name,configured])=>{
        const row=reviews.find(r=>r.item===name)
        const state=configured===false?'Configuration missing':row?'Reviewed · '+day(row.recorded):'Awaiting acceptance test'
        return `<details><summary>${name} · ${state}</summary><form data-item="${name}">
        ${row?`<p>${esc(row.evidence)}</p><button class="link">Clear review</button>`:configured===false?'Check deployment settings before recording a review.':
          '<label>Test or approval reference, no secrets<input name="evidence" maxlength="96" minlength="3" required></label><button class="link">Record review</button>'}</form></details>`
      }).join('')
      const priced=costs.filter(c=>c.paise!==null&&c.net!==null)
      const net=priced.reduce((n,c)=>n+c.net,0),cost=priced.reduce((n,c)=>n+c.paise,0)
      const margin=line('Orders with net price and cost',priced.length+' / '+costs.length)+line('Sales before tax',cash(net))+
        line('Provider cost',cash(cost))+line('Gross profit',cash(net-cost)+' · '+pct(net-cost,net))+
        `<details><summary>Record costs in INR</summary><p>Latest 100 paid orders. Use costs before tax. Orders missing a tax breakdown or cost are excluded from profit.</p>
        ${costs.map(c=>`<form class="salesLine" data-cost="${esc(c.id)}"><label>${esc(c.id)} · ${cash(c.total)}
          <input type="number" required name="amount" step="0.01" min="0" max="100000000" value="${c.paise===null?'':c.paise/100}"></label>
          <button class="link">Save cost</button></form>`).join('')}</details>`
      const stats=Object.fromEntries(events.map(e=>[e.event,e.count]))
      const performance=(tickets.response==null?'—':tickets.response+' min')
      const metrics=line('First reply',performance)+line('Resolution',tickets.resolution==null?'—':tickets.resolution+' min')+
        line('Support rating',tickets.ratings?tickets.satisfaction+' / 5 · '+tickets.ratings+' ratings':'No ratings')+
        line('Renewal invoices paid',pct(renewals.paid,renewals.due))+line('Repeat buyers · all time',pct(customers.returningCount,customers.customers))
      node.innerHTML=`<p role="status">${esc(notice)}</p><div class="salesColumns"><div>${box('Today’s priorities',tasks+'<details data-success><summary>Integrations, recovery and customer reviews</summary><div></div></details>')}
        ${box('Automation and recovery',`<p>Check provider records before any retry. Open the order to review the next step.</p>${jobs.map(j=>
          `<p><button class="link" data-lead="${esc(j.id)}">${esc(j.id)} · ${esc(j.kind)} · ${esc(j.state)}</button></p>`).join('')||'<p>No pending checks or reviews.</p>'}
          ${health.map(h=>line(h.area,(h.ok?'OK':'Last failure')+' · '+new Date(h.recorded).toLocaleString('en-IN')+' · '+h.failures+' errors')).join('')||'<p>No scheduler data recorded yet.</p>'}`)}
        ${box('Order profitability',margin)}
        ${box('Recent activity',`<details><summary>View latest actions</summary>${op.audit.map(a=>line('…'+a.actor+' · '+a.action,a.reference+' · '+new Date(a.recorded).toLocaleString('en-IN'))).join('')}</details>`)}
        </div><div>${box('Launch readiness',`<p>${op.paymentsEnabled?'Live payment switch on':'Live payments disabled'} · ${esc(op.channel)}</p>
        <p>Review each service before use. This checklist never enables providers or initiates transactions.</p>${review}`)}
        ${box('Service metrics · 30 days',metrics)}
        ${box('Customer journey · 30 days',op.analytics?`<p>Opted-in browser sessions. Returning visits and unfinished payments can affect these estimates.</p>
          ${['Plans','Search','Cart','Checkout','Payment','Paid'].map(k=>line(k,stats[k]||0)).join('')}
          ${line('Checkout drop-off',pct(Math.max(0,(stats.Checkout||0)-(stats.Paid||0)),stats.Checkout))}
          ${line('Cart to checkout',pct(stats.Checkout||0,stats.Cart))}${line('Payment success',pct(stats.Paid||0,stats.Payment))}
          ${events.filter(e=>e.event.includes(' ')).map(e=>line(e.event,e.count)).join('')}`:'<p>Optional journey metrics are disabled.</p>')}
        </div></div>`
      bindSuccess(node)
      node.onsubmit=async e=>{
        e.preventDefault()
        const f=e.target,button=f.querySelector('button')
        button.disabled=true
        try{
          await request('crm-operations',f.dataset.cost?{action:'cost',id:f.dataset.cost,paise:Math.round(Number(f.elements.amount.value)*100)}:
            {action:'review',item:f.dataset.item,evidence:f.elements.evidence?.value,clear:!f.elements.evidence})
          await operationsView(node,'Saved.')
        }catch(err){node.querySelector('[role=status]').textContent=err.message;button.disabled=false}
      }
    }catch(err){node.textContent=err.message}
  }

  // Load owner-only detail on demand, keeping the existing Operations layout.
  function bindSuccess(node){
    const section=node.querySelector('[data-success]')
    section.ontoggle=async()=>{
      if(!section.open||section.dataset.loaded)return
      const out=section.querySelector('div')
      out.textContent='Loading operating records…'
      try{
        const d=await request('crm-success')
        const detail=(name,content)=>`<details><summary>${esc(name)}</summary>${content}</details>`
        const rows=(items,format)=>items.map(x=>'<p>'+esc(format(x))+'</p>').join('')||'<p>No records yet.</p>'
        const date=stamp=>stamp?new Date(stamp).toLocaleString('en-IN'):'No observation'
        const actions=(r,type,id)=>`<form data-review="${type}" data-ref="${esc(id)}" data-version="${r.revision||0}">
          <p>${esc(id)} · ${esc(r.question||r.details)} ${esc(r.phase)}</p>
          ${type==='change'?bizPick('phase','Record decision',({Requested:['Approved','Declined'],Approved:['In progress','Declined'],'In progress':['Completed','Declined']})[r.phase]):''}
          ${bizField('answer','Customer-visible response','','text','required maxlength="240"')}
          ${bizField('confirm','Repeat reference')}${bizSubmit('Record decision')}</form>`
        out.innerHTML=detail('Integrations','<p>Configuration and last recorded evidence. A configured binding alone does not confirm connectivity.</p>'+
          rows(d.integrations,r=>[r.name,r.configured?'Configured':'Unconfigured',r.status,date(r.stamp)].join(' · ')))+
          detail('Service changes · '+d.changes.length,'<p>Confirm scope, payment and recovery options separately. Only record completion after verifying the external result.</p>'+
            d.changes.map(r=>actions(r,'change',r.request)).join(''))+
          detail('Commission questions · '+d.disputes.length,d.disputes.map(r=>actions(r,'answer',r.lead)).join(''))+
          detail('Recovery queue · '+d.holds.length,rows(d.holds,r=>r.id+' · '+r.kind+' · '+r.state+' · '+r.note+' · '+
            (r.submitted?'Verify the provider result. Do not resubmit.':'Check payments and supplier status before using Today to recheck.')))+
          detail('Error history',rows(d.errors||[],e=>date(e.recorded)+' · '+e.area))+
          detail('Recovery history',rows(d.events,e=>[date(e.recorded),e.lead,e.task,e.state].join(' · ')))+
          detail('Customers needing attention · '+d.customers.length,'<p>Review the last 60 days of support and 30 days of payment failures before contacting anyone. Respect communication preferences.</p>'+
            rows(d.customers,r=>[r.address,r.due&&'Next renewal '+r.due,r.incomplete&&r.incomplete+' incomplete setups',r.failures&&r.failures+' failed attempts',
              r.tickets&&r.tickets+' tickets, '+r.pending+' open',r.rating&&'Rating '+r.rating.toFixed(1),r.recent&&r.prior&&'30 day change '+(r.recent-r.prior).toFixed(1)].filter(Boolean).join(' · ')))+
          detail('Hosting profit and migration calculator',`<p>Monthly inventory estimates in INR. Add only overhead excluded from recorded site costs.</p>
            <div class="fields">${bizPick('provider','Provider',['All',...new Set(d.sites.map(s=>s.provider))])}
            ${[['overhead','Shared monthly expense'],['margin','Target margin %'],['alternative','Alternative monthly cost for selection'],['move','One-time migration expense']].map(([k,v])=>bizField(k,v,k==='margin'?20:0,'number','min="0" step=".01"')).join('')}</div>
            <div data-profit role="status"></div>`)
        section.dataset.loaded='yes'
        for(const f of out.querySelectorAll('form'))f.onsubmit=async e=>{
          e.stopPropagation()
          e.preventDefault()
          f.querySelector('button').disabled=true
          try{
            await request('crm-success',{...Object.fromEntries(new FormData(f)),action:f.dataset.review,id:f.dataset.ref,revision:+f.dataset.version})
            f.replaceWith(document.createTextNode('Saved. Reload Operations to refresh the queue.'))
          }catch(err){f.querySelector('[role=alert]').textContent=err.message;f.querySelector('button').disabled=false}
        }
        const profit=out.querySelector('[data-profit]')
        function update(){
          const value=k=>out.querySelector('[name="'+k+'"]').value
          const sites=d.sites.filter(s=>value('provider')==='All'||s.provider===value('provider'))
          const [overhead,margin,alternative,move]=['overhead','margin','alternative','move'].map(k=>Math.round(100*Number(value(k))))
          if(!sites.length||[overhead,margin,alternative,move].some(n=>!Number.isSafeInteger(n)||n<0)||margin>10000){
            profit.textContent=sites.length?'Check your costs and target margin.':'No active inventory.'
            return
          }
          const lines=sites.map((s,i)=>({...s,expense:s.cost+Math.floor(overhead/sites.length)+(i<overhead%sites.length?1:0)}))
          const totals=items=>items.reduce((t,s)=>({price:t.price+s.price,expense:t.expense+s.expense}),{price:0,expense:0})
          const describe=s=>[cash(s.price)+' revenue',cash(s.expense)+' cost',cash(s.price-s.expense)+' gross profit',
            s.price?(100*(s.price-s.expense)/s.price).toFixed(1)+'%':'No revenue',(!s.price||10000*(s.price-s.expense)<margin*s.price)?'Review margin':''].filter(Boolean).join(' · ')
          const group=k=>rows([...new Set(lines.map(s=>s[k]))],v=>v+' · '+describe(totals(lines.filter(s=>s[k]===v))))
          const t=totals(lines),saving=t.expense-alternative
          profit.innerHTML=`<p>${describe(t)} · Annual revenue at this rate ${cash(t.price*12)}</p>
            ${alternative?'<p>First year migration difference '+cash(12*saving-move)+' · '+(saving>0?Math.ceil(move/saving)+' months to recover moving costs':'No monthly savings')+'</p>':''}`+
            detail('By provider',group('provider'))+detail('By customer',group('email'))+
            detail('By website',rows(lines,s=>s.hostname+' · '+describe(s)+(s.capacity&&s.used<.2*s.capacity?' · Under 20% of storage used':'')))
        }
        for(const field of out.querySelectorAll('input[type=number],select[name=provider]'))field.oninput=field.onchange=update
        update()
      }catch(e){out.textContent=e.message}
    }
  }

  // All business controls use the authenticated owner API and the existing workspace components.
  const bizBox=(title,body)=>`<section class="salesBox"><h2>${esc(title)}</h2>${body}</section>`
  const bizField=(key,label,value='',type='text',attr='')=>`<label>${esc(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${attr}></label>`
  const bizPick=(key,label,values,value)=>`<label>${esc(label)}<select name="${key}">${values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
  const bizSubmit=(name)=>`<button type="submit" class="btn outline">${esc(name)}</button><p role="alert"></p>`
  const bizForm=(action,body,button)=>`<form data-op="${action}"><div class="fields">${body}</div>${bizSubmit(button)}</form>`
  const bizHidden=(name,value)=>`<input type="hidden" name="${name}" value="${esc(value)}">`
  let selectedSku='business',businessMonth=''
  function bindBiz(node,apiName,refreshView){
    node.onsubmit=async e=>{
      e.preventDefault()
      const f=e.target,out=f.querySelector('[role=alert]'),b=f.querySelector('button[type=submit]')
      if(b.disabled)return
      b.disabled=true
      const fields=Object.fromEntries(new FormData(f))
      const action=f.dataset.op
      let data={action,...fields}
      if(action==='book'){
        const {stage,version,confirm,...item}=fields
        for(const input of f.querySelectorAll('input[type=number]'))item[input.name]=Number(input.value)
        for(const k of ['from','until'])if(item[k])item[k]=Date.parse(item[k]+'+05:30')
        item.enabled=!!item.enabled
        item.referrals=!!item.referrals
        data={action,sku:selectedSku,stage,version:Number(version),confirm,item}
      }
      if(apiName==='crm-suppliers'){
        for(const key of ['monthly','annual','renewal','warning','revision'])data[key]=Number(data[key])
        data.balance=data.balance===''?null:Number(data.balance)
        data.available=!!fields.available
      }
      if(apiName==='crm-content')data.revision=Number(data.revision)
      if(action==='story')data.approved=!!fields.approved
      if(action==='withdraw')data.id=Number(data.id)
      if(fields.amount)data.amount=Math.round(Number(fields.amount)*100)
      out.textContent='Saving…'
      try{
        const result=await request(apiName,data)
        if(node.isConnected)await refreshView(node,result.outcome||'Saved. Review the updated record.')
      }catch(error){out.textContent=error.message;b.disabled=false}
    }
  }
  async function businessView(node,notice=''){
    node.innerHTML='<p role="status">Loading business settings…</p>'
    try{
      const [data,source]=await Promise.all([request('crm-business',{}),request('crm-suppliers',{})])
      if(!node.isConnected)return
      const {products,versions,domains,groups,supplier}=data
      const defaults={business:{name:'Veehoster',tax:0,minimum:500,warning:1000},promotion:{percent:10}}
      if(data.setupMerchant)defaults.business={...defaults.business,...data.setupMerchant,tax:''}
      for(const x of products)defaults[x.sku]=x
      for(const [suffix,[annual,renewal]] of Object.entries(domains))defaults['domain:'+suffix]={name:'.'+suffix,annual,renewal,transfer:renewal}
      groups.forEach((name,i)=>defaults['offer:'+i]={name})
      for(const family of ['shared','business','wordpress','reseller']){
        const tiers=versions.filter(v=>v.sku.startsWith(family+':')&&v.stage==='Published').map(v=>Number(v.sku.split(':')[1]))
        for(let n=3;n<=Math.min(15,Math.max(2,...tiers)+1);n++)defaults[family+':'+n]={name:family+' '+(n+1),capacity:1}
      }
      const recent=sku=>versions.find(v=>v.sku===sku)
      const entries=Object.keys(defaults)
      if(!entries.includes(selectedSku))selectedSku='business'
      const supplierInfo=supplier?`<p>Checked ${esc(new Date(supplier.recorded).toLocaleString('en-IN'))}</p>
        <p>Sub-reseller balance · ${supplier.balance===null?'Unavailable':cash(Math.round(supplier.balance*100))+(supplier.balance<(JSON.parse(versions.find(v=>v.sku==='business'&&v.stage==='Published')?.payload||'{}').warning||1000)?' · Low funds':'')}</p>
        <details><summary>Latest provider transactions</summary>${supplier.transactions.map(t=>`<p>${esc(t.id)} · ${esc(t.type)} · ${esc(t.currency)} ${esc(t.amount)}</p>`).join('')||'No confirmed transactions.'}</details>
        <details><summary>Supplier catalogue and wholesale rates</summary>
          ${Object.entries(supplier.costs).map(([key,values])=>`<p>${esc(key)} · ${esc(values.join(' / '))} INR · register / renew / transfer</p>`).join('')}
          ${Object.entries(supplier.offers).map(([key,v])=>`<p>${esc(key)} · ${v?esc(v)+' INR · Confirm availability':'Rate unavailable'}</p>`).join('')}</details>`:'<p>No provider snapshot yet.</p>'
      node.innerHTML=`<p role="status">${esc(notice)}</p><div class="salesColumns"><div>
        ${bizBox('Product and pricing management',`<p>${esc(data.channel)} · ${data.complete?'Catalogue approved':'Approval pending'} · Prices in INR</p>
          ${data.setupMerchant?`<p>Sandbox · Read only · ${esc(data.setupMerchant.name)} · Trading name ${esc(data.setupMerchant.tradingName)} · ${esc(data.setupMerchant.support)}</p>`:''}
          <label>Product or setting<select id="bookSelection">${entries.map(k=>`<option value="${esc(k)}" ${k===selectedSku?'selected':''}>${esc(k)} · ${esc(defaults[k].name||'Coupon')} · ${esc(recent(k)?.stage||'Unpublished')}</option>`).join('')}</select></label>
          <div id="bookEditor"></div>`)}
        ${bizBox('ResellerClub',supplierInfo+'<p>Read pricing, recent transactions and configured balance. Review any changes before publication.</p>'+bizForm('sync','','Refresh provider data'))}
        ${bizBox('Customer trust',bizForm('story',bizPick('kind','Type',['Case study','Testimonial','Infrastructure','Support commitment'])+
          bizField('title','Public heading')+'<label>Public content<textarea name="body" maxlength="1000" required></textarea></label>'+
          bizField('proof','Private verification reference')+'<label><input type="checkbox" name="approved" required> Verified and approved for public use</label>','Publish')+
          data.stories.filter(s=>s.visible).map(s=>bizForm('withdraw',bizHidden('id',s.id)+esc(s.title),'Unpublish')).join(''))}
        </div><div>
        ${bizBox('Launch control',`<p>Current mode · ${esc(data.launch)}</p><p>Opening checkout requires a production deployment and recent acceptance records for every item after the last publication. Maintenance pauses checkout and preserves access to support and existing orders.</p>
          <p>${data.checks.filter(item=>data.reviews.some(r=>r.item===item&&r.tested>=Date.now()-(item==='Fresh malware scan'?3:30)*86400000&&!versions.some(v=>v.stage==='Published'&&v.recorded>r.tested))).length} of ${data.checks.length} checks current. Record open issues in Operations and clear the affected approval until resolved.</p>
          ${data.checks.map(item=>{
            const r=data.reviews.find(t=>t.item===item)
            const stale=r&&(r.tested<Date.now()-(item==='Fresh malware scan'?3:30)*86400000||versions.some(v=>v.stage==='Published'&&v.recorded>r.tested))
            return `<details><summary>${esc(item)} · ${r&&!stale?'Reviewed':'Pending'}</summary>${r?'<p>Last verified '+esc(new Date(r.tested).toLocaleString('en-IN'))+' · '+esc(r.actor)+'</p>':''}
              ${bizForm('review',bizHidden('item',item)+bizField('proof','Approval reference · clear to revoke',r?.proof||''),'Save review')}</details>`
          }).join('')}
          ${bizForm('mode',bizPick('mode','Change mode',['Staging','Maintenance','Open'],data.launch)+bizField('confirm','Type the new mode to confirm'),'Apply mode')}`)}
        ${bizBox('Public service status',bizForm('status',bizPick('service','Service',data.services)+bizPick('state','Status',['Maintenance','Degraded','Outage','Operational'])+
          '<label>Verified update and timing<textarea name="message" required maxlength="320"></textarea></label>','Publish update')+
          data.incidents.slice(0,6).map(r=>`<p>${esc(r.service)} · ${esc(r.state)} · ${esc(r.message)}</p>`).join(''))}
        ${bizBox('Help feedback',data.votes.map(v=>`<p>${esc(v.article)} · ${v.helpful} helpful · ${v.improve} to improve</p>`).join('')||'No feedback yet.')}
        </div></div>`
      function edit(){
        const key=selectedSku,r=recent(key),x=r?JSON.parse(r.payload):defaults[key],version=r?.version||0
        const input=(field,label)=>bizField(field,label,x[field]??'')
        const num=(field,label,value=x[field]??0)=>bizField(field,label,value,'number','min="0" step="0.01" required')
        const domain=key.startsWith('domain:'),offer=key.startsWith('offer:')
        const stage=(name,markup)=>bizForm('book',bizHidden('stage',name)+bizHidden('version',version)+markup,
          {Draft:'Save draft',Reviewed:'Approve for publication',Published:'Publish reviewed version'}[name])
        const enabled=`<label><input type="checkbox" name="enabled" ${x.enabled?'checked':''}>Available for purchase or enquiry</label>`
        const time=(field,label)=>bizField(field,label,x[field]?new Date(x[field]+19800000).toISOString().slice(0,16):'','datetime-local','required')
        let fields=''
        if(key==='business')fields=input('name','Business name')+input('address','Billing address')+input('gst','GSTIN')+
          num('tax','Inclusive tax · basis points (1800 = 18%)')+num('minimum','Minimum withdrawal')+num('warning','Low balance threshold')+
          input('support','Support hours and response expectations')+input('activation','Activation estimate')
        else if(key==='promotion')fields=input('code','Coupon code')+num('percent','Discount %')+time('from','Start · IST')+time('until','End · IST')+enabled+
          '<label><input type="checkbox" name="referrals" '+(x.referrals?'checked':'')+'> First paid order with an eligible partner link only</label>'
        else fields=input('name','Display name')+(domain?input('product','Provider product key'):'')+
          (domain?'':num('monthly','Monthly retail')+num('monthlyCost','Monthly cost'))+
          num('annual',domain?'Registration retail':'Annual retail')+num('cost',domain?'Registration cost':'Annual cost')+
          (num('renewal','Annual renewal')+num('renewalCost','Renewal cost',x.renewalCost??x.cost??0))+(domain?num('transfer','Transfer price')+num('transferCost','Transfer cost'):'')+
          (Number(key.split(':')[1])>=3&&!offer?num('capacity','Websites or accounts')+input('space','Storage')+input('mail','Email or management'):'')+
          num('margin','Minimum margin %')+enabled
        const candidates=source.quotes.filter(v=>v.sku===key&&v.available)
        if(!['business','promotion'].includes(key))fields+=num('gateway','Payment fee %',x.gateway||0)+num('reward','Referral commission %',x.reward??30)+
          num('infrastructure','Infrastructure per term',x.infrastructure||0)+num('supportCost','Support per term',x.supportCost||0)+
          bizPick('supplier','Supplier · blank uses existing settings',['',...new Set([...candidates.map(v=>v.supplier),x.supplier].filter(Boolean))],x.supplier)+
          bizField('quote','Supplier revision',x.quote||0,'number','readonly')
        const editor=$('#bookEditor')
        editor.innerHTML=`<p>${esc(key)} · revision ${version}. ${data.setupMerchant?'Read only during sandbox setup.':'Review saved values before approving. Changes in the form only take effect after saving a new draft.'}</p>
          ${stage('Draft',fields)}<p id="priceHint"></p>
          ${domain||offer?'<button class="link" type="button" id="applyCost">Copy provider costs into draft</button>':''}
          ${r?.stage==='Draft'?stage('Reviewed',''):r?.stage==='Reviewed'?stage('Published',bizField('confirm','Confirm product code · '+key)):''}
          <details><summary>Version history</summary>${versions.filter(v=>v.sku===key).map(v=>`<p>${esc(v.stage)} · v${v.version} · ${day(v.recorded)}</p>
          <small>${esc(Object.entries(JSON.parse(v.payload)).map(([k,a])=>k+' '+a).join(' · '))}</small>`).join('')}</details>`
        if(data.setupMerchant){
          for(const control of node.querySelectorAll('form input,form select,form textarea,button'))control.disabled=true
          return
        }
        const f=editor.querySelector('form'),hint=$('#priceHint')
        if(f.elements.supplier)f.elements.supplier.onchange=()=>{
          const v=candidates.find(r=>r.supplier===f.elements.supplier.value)
          f.elements.quote.value=v?.revision||0
          if(v){
            f.elements.cost.value=v.annual
            if(f.elements.monthlyCost)f.elements.monthlyCost.value=v.monthly
            if(f.elements.renewalCost)f.elements.renewalCost.value=v.renewal
          }
          f.oninput()
        }
        f.oninput=()=>{
          if(!f.elements.annual)return
          const gross=Number(f.elements.annual.value),cost=Number(f.elements.cost.value)
          const tax=JSON.parse(versions.find(v=>v.sku==='business'&&v.stage==='Published')?.payload||'{}').tax||0
          const net=gross*10000/(10000+tax)
          const overhead=Number(f.elements.infrastructure.value)+Number(f.elements.supportCost.value)
          const contribution=net*(1-Number(f.elements.reward.value)/100)-gross*Number(f.elements.gateway.value)/100-overhead-cost
          const recurring=Number(f.elements.renewal?.value||gross)
          const renewed=recurring*10000/(10000+tax)-recurring*Number(f.elements.gateway.value)/100-overhead-Number(f.elements.renewalCost?.value||cost)
          hint.textContent=net&&cost?('Referred contribution '+cash(Math.round(contribution*100))+' · Renewal before referral '+cash(Math.round(renewed*100))+' · ')+'First-term margin after tax · '+((net-cost)/net*100).toFixed(1)+'% · Markup '+((gross-cost)/cost*100).toFixed(1)+'%':'Enter costs and prices to calculate margin.'
        }
        f.oninput()
        if($('#applyCost'))$('#applyCost').onclick=()=>{
          const values=offer?[supplier?.offers[key]]:supplier?.costs[f.elements.product.value]
          if(!Array.isArray(values)||values.some(n=>!(n>0))){hint.textContent='No complete verified rates. Check the product key or supplier feed.';return}
          values.forEach((n,i)=>f.elements[['cost','renewalCost','transferCost'][i]].value=Math.ceil(n*100)/100)
          f.oninput()
        }
      }
      $('#bookSelection').onchange=e=>{selectedSku=e.target.value;edit()}
      edit()
      if(!data.setupMerchant)bindBiz(node,'crm-business',businessView)
    }catch(err){node.textContent=err.message}
  }

  async function financeView(node,notice=''){
    node.innerHTML='<p role="status">Loading accounts…</p>'
    try{
      const {month,channel,invoices,entries,open,overdue,refunds,referrals,payouts}=await request('crm-finance',{month:businessMonth})
      if(!node.isConnected)return
      const sum=(arr,key)=>arr.reduce((n,r)=>n+Number(r[key]),0)
      const ledger=kind=>sum(entries.filter(e=>e.kind===kind),'amount')
      const total=sum(invoices,'total'),cost=sum(invoices,'cost'),net=sum(invoices,'net')
      const missing=invoices.filter(i=>i.cost==null||i.net==null).length
      const operating=sum(invoices,'operating')
      const profit=net-cost-operating-ledger('Expense')-ledger('Credit')-ledger('Refund')-ledger('Adjustment')-payouts
      const confirm=id=>bizHidden('id',id)+bizField('confirm','Type '+id+' to confirm')
      const reference=bizField('reference','Unique external reference')
      const note=bizField('note','Reason or evidence reference')
      const decide=(kind,id)=>bizForm(kind,confirm(id)+(kind==='Record payout'?reference:kind==='Refund'?reference+note:''),kind==='Refund'?'Record completed refund':kind)
      const row=(title,text)=>'<details><summary>'+esc(title)+'</summary>'+text+'</details>'
      const lines=arr=>arr.join('')||'<p>No records.</p>'
      node.innerHTML=`<p role="status">${esc(notice)}</p>
        <p>${esc(channel)} · Entries record transactions completed elsewhere. They never move funds or activate services.</p>
        <div class="salesColumns"><div>
        ${bizBox('Monthly report',`<label>Month · IST<input type="month" id="ledgerMonth" value="${month}"></label>
          <p>${invoices.length} invoices · ${cash(total)} paid · ${cash(cost)} known costs</p>
          <p>Estimated service and gateway costs ${cash(operating)} · Expenses ${cash(ledger('Expense'))} · Payouts ${cash(payouts)} · Credits ${cash(ledger('Credit'))} · Refunds ${cash(ledger('Refund'))} · Deductions ${cash(ledger('Adjustment'))}</p>
          <p>${missing?missing+' invoices missing costs or tax breakdown. Profit unavailable.':'Estimated contribution after reported costs and deductions · '+cash(profit)}</p>
          <button id="exportLedger" class="btn outline">Download CSV</button>
          ${lines(invoices.map(i=>'<p>VH-'+String(i.number).padStart(6,'0')+' · '+esc(i.id)+' · '+cash(i.total)+'</p>'))}
          ${lines(entries.map(e=>row(e.kind+' #'+e.number+' · '+(e.lead||'')+' · '+cash(e.amount),'<p>'+esc(e.reference)+' · '+esc(e.note)+'</p>')))}`)}
        ${bizBox('Record an entry',`<p>Partial payments apply to failed checkouts and stop online retries. Reconcile them manually. Credits and adjustments reduce reported earnings.</p>
          ${bizForm('Expense',bizField('amount','Expense amount · INR','','number','min="0.01" step="0.01" required')+reference+note+bizField('confirm','Type Expense to confirm'),'Record expense')}
          ${['Partial','Credit','Adjustment'].map(kind=>row(kind,bizForm(kind,bizField('id','Order ID')+bizField('amount','Amount · INR','','number','min="0.01" step="0.01" required')+reference+note+bizField('confirm','Repeat order ID'),'Record '+kind.toLowerCase()))).join('')}`)}
        </div><div>
        ${bizBox('Refund requests',lines(refunds.map(r=>row(r.lead+' · '+r.state+' · '+cash(r.amount),'<p>'+esc(r.reason)+'</p>'+
          (r.state==='Requested'?decide('Approved',r.lead)+decide('Declined',r.lead):r.state==='Approved'?decide('Refund',r.lead):'')))))}
        ${bizBox('Partner commissions','<p>Check identity, duplicate referrals, margins and eligibility before approving.</p>'+lines(referrals.map(r=>row(r.partner+' · '+r.state+' · '+cash(r.commission),
          '<p>'+esc(r.lead)+' · '+cash(r.total)+' · '+esc(r.receipt||'')+'</p>'+(r.state==='Pending'?decide('Approve commission',r.lead)+decide('Reject commission',r.lead):r.state==='Requested'?decide('Record payout',r.lead):'')))))}
        ${bizBox('Unsettled orders',lines(open.map(o=>'<p>'+esc(o.id)+' · '+esc(o.payment)+' · '+cash(o.total-o.collected)+' remaining</p>')))}
        ${bizBox('Renewals awaiting payment',lines(overdue.map(b=>'<p>'+esc(b.id)+' · Due '+esc(b.due)+' · '+cash(b.total)+'</p>')))}
        </div></div>`
      node.querySelector('#ledgerMonth').onchange=e=>{businessMonth=e.target.value;financeView(node)}
      node.querySelector('#exportLedger').onclick=()=>{
        const csv=[['Record','Number','Order','Date UTC','Amount INR','Cost INR','Excluding tax INR'],
          ...invoices.map(i=>['Invoice',i.number,i.id,new Date(i.issued).toISOString(),i.total/100,i.cost==null?'':i.cost/100,i.net==null?'':i.net/100]),
          ...entries.map(e=>[e.kind,e.number,e.lead,new Date(e.recorded).toISOString(),e.amount/100,'','']),
          ['Partner payouts','','','',payouts/100,'',''],['Estimated service and gateway costs','','','',operating/100,'','']]
        const link=document.createElement('a')
        link.href=URL.createObjectURL(new Blob([csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}))
        link.download='Veehoster-'+month+'.csv'
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),6000)
      }
      bindBiz(node,'crm-finance',financeView)
    }catch(error){node.textContent=error.message}
  }

  const reportLines=(items,format)=>items.map(x=>'<p>'+esc(format(x))+'</p>').join('')||'<p>No records.</p>'
  const reportDetail=(title,contents)=>'<details><summary>'+esc(title)+'</summary>'+contents+'</details>'
  async function dailyView(node,message=''){
    node.textContent='Checking sales and operations…'
    try{
      const [d,s,op]=await Promise.all([request('crm-launch'),request('crm-suppliers'),request('crm-operations')])
      if(!node.isConnected)return
      const {customers:c,funnel:f,forecast,metrics}=d
      const rate=(a,b)=>b?Math.round(100*(a||0)/b)+'%':'No data'
      const stats=items=>reportLines(items,([k,v])=>k+' · '+v)
      const margin=rows=>reportLines(rows,r=>(r.label||'Direct')+' · '+r.orders+' orders · net sales '+cash(r.net)+' · '+
        (r.missing?'Missing costs for '+r.missing+' items':'cost '+cash(r.cost)+' · contribution '+cash(r.net-r.cost-r.expenses-r.rewards)))
      const order=bizField('id','Order reference')+bizField('confirm','Repeat reference')
      node.innerHTML=`<p role="status">${esc(message)}</p><div class="salesColumns"><div>
        ${bizBox('Daily actions · '+d.channel,
          reportDetail('Orders to check · '+d.queue.length,reportLines(d.queue,r=>r.id+' · '+r.payment+' · '+r.fulfillment))+
          reportDetail('Overdue first replies · '+d.late.length,reportLines(d.late,r=>r.department+' · '+r.id+' · '+r.priority))+
          reportDetail('Project updates',reportLines(d.work,r=>r.lead+' · '+r.event+' · '+day(r.recorded)+(r.deadline?' · due '+r.deadline:'')))+
          reportDetail('Open migrations',reportLines(d.moves||[],r=>r.lead+' · '+r.stage+' · '+(r.slot||day(r.recorded))))+
          reportDetail('Cancellations',reportLines(d.cancellations,r=>r.lead+' · '+r.state+' · '+r.details))+
          reportDetail('Low balances and unavailable products',reportLines(s.quotes.filter(x=>!x.available||x.balance!==null&&x.balance<x.warning),
            x=>x.supplier+' · '+x.sku+' · '+(!x.available?'Unavailable':'Low balance'))) +
          reportDetail('Failures and stalled jobs',reportLines(op.health.filter(h=>!h.ok),h=>h.area+' · '+day(h.recorded))+reportLines(op.jobs,j=>j.id+' · '+j.kind+' · '+j.state))+
          '<p>Private upload scanner · '+(d.scanner?'Bound, check sample results':'Disabled')+'</p>')}
        ${bizBox('Settlement checks','<p>Compare one INR statement entry against verified provider records. This does not change payment or refund status.</p>'+
          bizForm('reconcile',bizPick('kind','Entry',['Payment','Refund'])+bizField('reference','PayU ID or external refund reference')+
            bizField('amount','Statement amount · INR','','number','min="0.01" step="0.01" required'),'Compare')+
          reportDetail('Awaiting comparison',reportLines(d.payments,x=>x.id+' · '+x.reference+' · '+cash(x.total)))+
          reportDetail('Recorded comparisons',reportLines(d.settlements,x=>x.kind+' · '+x.reference+' · '+cash(x.amount)+' · '+x.outcome)))}
        ${bizBox('Service follow-up',reportDetail('Record a verified hosting backup',bizForm('backup',order+bizField('stamp','Backup date','','date')+bizField('label','Client-visible description'),'Record backup'))+
          reportDetail('Recheck an unsubmitted job','<p>Check the provider first. Only paid new orders without a prior submission qualify. The scheduler handles the next check.</p>'+
            bizForm('retry',order+bizPick('kind','Service',['hosting','registration','renewal']),'Queue recheck')))}
        </div><div>
        ${bizBox('Recurring revenue estimate',stats([['Monthly',cash(d.mrr)],['Annual',cash(d.mrr*12)],['Issued renewals due in 30 days',cash(forecast.amount||0)],['Approved and requested commissions',cash(d.liability)]])+
          '<p>Based on active hosting and domain renewal prices at sale. Actual renewal collections may differ.</p>')}
        ${bizBox('Customers',stats([['Paying customers',c.buyers],['First purchase in 30 days',c.recent||0],['Repeat purchase rate',rate(c.repeat,c.buyers)],
          ['Average lifetime collections',cash(Math.round(c.lifetime||0))],['Enquiry emails later purchasing',rate(f.converted,f.leads)],
          ['Renewal retention · 30 days',rate(op.renewals.paid,op.renewals.due)],['Checkout drop-off · opted in',rate(Math.max(0,metrics.starts-metrics.paid),metrics.starts)]]))}
        ${bizBox('Contribution at sale','<p>Paid initial orders since v46. Excludes tax and deducts quoted supply, service costs, fees and estimated partner commission. See Finance for refunds, credits and actual costs.</p>'+
          reportDetail('By product',margin(d.products))+reportDetail('By industry',margin(d.industries))+reportDetail('By supplier',margin(d.suppliers)))}
        </div></div>`
      bindBiz(node,'crm-launch',dailyView)
    }catch(e){node.textContent=e.message}
  }
  async function supplierView(node,message=''){
    node.textContent='Loading suppliers…'
    try{
      const {keys,quotes,active,tax}=await request('crm-suppliers')
      if(!node.isConnected)return
      const num=(key,label,x)=>bizField(key,label,x,'number','min="0" step="0.01"')
      const names=[...new Set([...keys,...active.map(x=>x.sku)])]
      node.innerHTML=`<p role="status">${esc(message)}</p><div class="salesColumns"><section class="salesBox"><h2>Supplier quotes</h2>
        <p>Use INR costs before tax. Keep credentials in the deployment secret store. Updating a mapped quote pauses active checkout until reviewed.</p>
        ${bizPick('product','Compare a product',names)}<div id="offers"></div><div id="quoteForm"></div></section>
        ${bizBox('Margin calculator','<p>Use an invoice amount including tax. Commission applies to revenue excluding tax. Calculations are estimates only.</p>'+
          '<div class="fields" id="calculator">'+num('gross','Retail',0)+num('wholesale','Supplier cost',0)+num('tax','Tax %',tax/100)+
          num('gateway','Gateway %',0)+num('reward','Commission %',30)+num('supportCost','Support',0)+num('infrastructure','Infrastructure',0)+num('discount','Discount %',0)+num('floor','Minimum margin %',0)+num('volume','New annual orders per month',1)+
          num('renew','Renewal retail',0)+num('nextCost','Renewal supplier cost',0)+
          '</div><p id="scenario" role="status"></p>')+
          bizBox('Products needing review',reportLines(active.filter(x=>x.enabled&&(x.annual*(1-x.gateway/100)-(x.cost+x.supportCost+x.infrastructure)-
            x.annual*(tax/100+x.reward+x.margin)/(100+tax/100)<0||x.supplier&&!quotes.some(q=>q.sku===x.sku&&q.supplier===x.supplier&&q.revision===x.quote&&q.available))),
            x=>x.sku+' · '+x.name+' · Check referred margin or supplier revision'))}
        </div>`
      const calc=node.querySelector('#calculator')
      const scenario=()=>{
        const v=Object.fromEntries([...calc.querySelectorAll('input')].map(i=>[i.name,Number(i.value)]))
        const gross=v.gross*(1-v.discount/100),net=gross/(1+v.tax/100)
        const result=net*(1-v.reward/100)-gross*v.gateway/100-v.wholesale-v.supportCost-v.infrastructure
        const target=floor=>{
          const keep=(1-v.discount/100)*((1-v.reward/100-floor/100)/(1+v.tax/100)-v.gateway/100)
          return keep>0?cash(Math.ceil((v.wholesale+v.supportCost+v.infrastructure)/keep)*100):'Unreachable'
        }
        const renewal=v.renew/(1+v.tax/100)-v.renew*v.gateway/100-v.nextCost-v.supportCost-v.infrastructure
        const report=node.querySelector('#scenario')
        if(!Number.isInteger(v.volume)||Object.values(v).some(n=>!Number.isFinite(n)||n<0)||[v.reward,v.gateway,v.discount,v.floor].some(n=>n>100)){
          report.textContent='Review quantities and percentages.';return
        }
        report.textContent=net>0?'Contribution '+cash(Math.round(result*100))+' · '+(100*result/net).toFixed(2)+'% · '+(result*100<net*v.floor?'Below minimum':'Within target'):'Enter a positive retail price.'
        if(net>0)report.textContent+=' · Break-even list price '+target(0)+' · Minimum list price '+target(v.floor)+
          ' · Monthly contribution '+cash(Math.round(result*v.volume*100))+' · Annual contribution '+cash(Math.round(result*v.volume*1200))+
          (v.renew?' · Renewal contribution per order '+cash(Math.round(renewal*100)):'')
      }
      calc.oninput=scenario
      const picker=node.querySelector('[name=product]')
      function display(row={}){
        const sku=picker.value,live=active.find(x=>x.sku===sku),items=quotes.filter(x=>x.sku===sku)
        for(const [name,value] of Object.entries({renew:live?.renewal,nextCost:row.renewal||live?.renewalCost,gross:live?.annual,wholesale:row.annual||live?.cost,gateway:live?.gateway,reward:live?.reward??30,
          infrastructure:live?.infrastructure,supportCost:live?.supportCost,floor:live?.margin}))calc.querySelector('[name='+name+']').value=value||0
        scenario()
        node.querySelector('#offers').innerHTML=items.map((q,i)=>`<p>${esc(q.supplier)} · ${esc(q.method)} · ${q.available?'Available':'Unavailable'} · ${day(q.checked)}
          <br>Annual ${cash(q.annual*100)} · Renewal ${cash(q.renewal*100)} · Balance ${q.balance===null?'Unknown':cash(q.balance*100)}
          ${live?.supplier===q.supplier&&live.quote!==q.revision?' · Reapproval required':''}
          <button class="link" data-compare="${i}">Compare or update</button></p>`).join('')+'<button type="button" class="link" id="newQuote">Add supplier</button>'
        node.querySelector('#quoteForm').innerHTML=bizForm('save',bizHidden('sku',sku)+bizHidden('revision',row.revision||0)+bizField('supplier','Supplier name',row.supplier)+
          bizField('mapping','Provider plan or product code',row.mapping)+bizPick('method','Fulfilment',sku.startsWith('domain:')?['Manual','ResellerClub']:/^(shared|wordpress|business):/.test(sku)?['Manual','WHM']:['Manual'],row.method)+
          num('monthly','Monthly cost',row.monthly||0)+num('annual','First year',row.annual||0)+num('renewal','Renewal cost',row.renewal||0)+num('balance','Balance if known',row.balance??'')+num('warning','Low balance alert',row.warning||0)+
          '<label><input type="checkbox" name="available" '+(row.available?'checked':'')+'> Availability confirmed</label>'+bizField('confirm','Repeat supplier name'),'Save quote')
        for(const b of node.querySelectorAll('[data-compare]'))b.onclick=()=>display(items[b.dataset.compare])
        node.querySelector('#newQuote').onclick=()=>display()
      }
      picker.onchange=()=>display()
      display()
      bindBiz(node,'crm-suppliers',supplierView)
    }catch(e){node.textContent=e.message}
  }
  async function guideView(node,message=''){
    node.textContent='Loading guides…'
    try{
      const {items,targets}=await request('crm-content')
      if(!node.isConnected)return
      node.innerHTML=`<p role="status">${esc(message)}</p><div class="salesColumns">${bizBox('Customer guides',
        '<p>Choose a draft, publish a reviewed article or redirect an old guide address to its related page.</p><button class="link" id="createGuide">New guide</button>'+
        items.map((r,i)=>`<p><button class="link" data-guide-edit="${i}">${esc(r.title)} · ${['Draft','Published','Redirect'][r.published]}</button></p>`).join(''))}
        <section class="salesBox" id="guideEditor"></section></div>`
      function edit(r={}){
        const base=bizHidden('revision',r.revision||0)
        const action=k=>bizForm(k,base+bizHidden('slug',r.slug)+bizField('confirm','Type '+r.slug+' to confirm'),k==='withdraw'?'Return to draft':k==='publish'?'Publish guide':'Redirect to related page')
        node.querySelector('#guideEditor').innerHTML='<h2>'+esc(r.title||'New guide')+'</h2>'+
          (r.published?'':bizForm('draft',base+bizField('slug','Address suffix · lowercase letters, digits and hyphens',r.slug)+bizField('title','Title',r.title)+
            bizField('summary','Search description',r.summary)+'<label>Content<textarea rows="9" name="body" maxlength="3200">'+esc(r.body)+'</textarea></label>'+
            bizPick('destination','Related page',targets,r.destination),'Save draft'))+
          (r.slug?`<p>/guide-${esc(r.slug)}/ · ${esc(r.destination)}</p><p>${esc(r.summary)}</p><p>${esc(r.body)}</p>`+
            (r.published===1?'<a class="link" href="/guide-'+r.slug+'/">Open published guide</a>':action('publish'))+
            (r.published?action('withdraw'):'')+(r.published===2?'':action('redirect')):'')
      }
      node.querySelector('#createGuide').onclick=()=>edit()
      for(const b of node.querySelectorAll('[data-guide-edit]'))b.onclick=()=>edit(items[b.dataset.guideEdit])
      edit()
      bindBiz(node,'crm-content',guideView)
    }catch(e){node.textContent=e.message}
  }

  const labels={Home:'Overview',Overview:'CRM',Billing:'Billing',Analytics:'Analytics'}
  const allowed=key=>limitedStaff?({CRM:['Overview','Pipeline','Follow-ups','Analytics'],Billing:['Billing','Orders'],Admin:['Overview','Pipeline','Orders','Billing','Follow-ups','Analytics','Tickets'],Support:['Orders','Tickets']}[role]||[]).includes(key):!snapshot.example||(key!=='Messages'&&(role==='Owner'||(role==='CRM'?!['Home','Billing','Orders'].includes(key):['Billing','Orders'].includes(key))))
  function navTo(key){$('.salesNav [data-tab="'+key+'"]')?.click()}
  function bindSales(report){
    const tasks=role==='Billing'?[]:rows.filter(r=>salesOpen(r)&&r.due&&r.due<=focusDay).map(r=>[r.name,'Follow-up · '+day(r.due),()=>editor(r)])
    const orders=rows.filter(r=>role!=='Billing'||r.order)
    const records=orders.map(r=>[r.name,r.id+' · '+r.service,()=>editor(r)])
    if(report)for(const item of [...report.overdue,...report.checks]){
      tasks.push([item.hostname,item.payment+' · '+item.bill,()=>{queue=report.overdue.includes(item)?'overdue':'checks';page=0;navTo('Billing')}])
    }
    bindWorkspace(tasks,records)
  }
  async function home(){
    const main=$('#salesMain'),anchor=document.createElement('div')
    main.replaceChildren(anchor)
    anchor.innerHTML='<p role="status">Loading your overview…</p>'
    let report
    try{report=await request('crm-billing',{days:30})}
    catch(error){
      if(!anchor.isConnected)return
      if([401,403].includes(error.status))return render()
      anchor.innerHTML='<p role="alert">Could not load billing. Refresh or open CRM to continue.</p>'
      return
    }
    if(!anchor.isConnected)return
    bindSales(report)
    const {revenue,payments,overdue,overdueTotal,upcoming,suspended,channel,now}=report
    const contacts=rows.filter(r=>!r.order)
    const m=salesMetrics(contacts)
    const groups=salesStages.map(stage=>[stage,contacts.filter(r=>r.stage===stage).length])
    const actions=[['overdue','Overdue invoices',overdue.length,'Wallet'],['upcoming','Upcoming renewals',upcoming.length,'CalendarClock'],
      ['suspended','Suspended accounts',suspended.length,'Ban'],['history','Automation history','','History']]
    anchor.innerHTML=`<div class="salesMetrics">
      ${metric(channel==='live'?'Gross collected':'Test collections',cash(revenue.total),'IndianRupee','Last 30 days')}
      ${metric('Open leads',m.open,'UsersRound',cash(m.pipeline)+' in pipeline')}
      ${metric('Overdue',cash(overdueTotal),'Wallet',overdue.length+' unpaid invoices')}
      ${metric('Renewals',upcoming.length,'CalendarClock','Next 30 days')}</div>
      <div class="salesColumns">${trend('Payment activity',payments.map(p=>[p.checked,p.total]),30,now,cash)}
        ${distribution('Lead status',groups)}</div>
      <div class="salesColumns">
        <section class="salesBox"><div class="salesLine"><h2>Recent payments</h2>${jump('Orders','All orders')}</div>
        ${payments.slice(0,4).map(p=>billingRow(p,rows.find(r=>r.id===p.lead),report.today,'payments')).join('')||blank('No payments in the last 30 days.')}</section>
        <section class="salesBox"><h2>Billing activity</h2>${actions.map(([key,label,n,icon])=>`<button class="deskAction" data-open-queue="${key}">${ico(icon)} ${label}<b>${n}</b>${ico('ChevronRight')}</button>`).join('')}</section>
      </div>`
  }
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
      <div class="salesColumns">${trend('New enquiries',list.map(r=>[r.created,1]),30,Date.now(),String)}
        ${distribution('Pipeline stages',salesStages.map(k=>[k,list.filter(r=>r.stage===k).length]))}</div>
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
  function setupSummary(r,s){
    const state=setupState(r.order,s,Date.now())
    return `<p>Client setup · ${state.count} of ${state.total} · ${esc(state.steps.find(t=>!t[2])?.[1]||'Complete')}</p>`
  }
  function clientPanel(r){
    const client=r.order?.client
    if(!client)return ''
    const act=(op,title,kind='',key='')=>`<button type="button" class="link" data-client="${op}" data-kind="${kind}" data-key="${key}">${title}</button>`
    return `<details class="salesDetail"><summary>Client access &amp; services · ${openRequests(r)} open requests</summary>
      <p>${reviewBuild?'Issue a code only after verifying ownership of the preview address.':'Changes affect every order linked to this email.'} ${esc(r.email)}</p>
      <div class="actions">${act('issue',reviewBuild?'Issue access code':'Restore account access')}${act('revoke','Revoke client access')}</div>
      <p id="rcCode" role="status"></p>
      ${client.services.filter(s=>s.eligible).map(s=>`<h3>${esc(s.label)}</h3>
        <div class="fields"><label>Hostname<input id="rcHost${s.kind}" maxlength="253" value="${esc(s.hostname)}" ${s.kind==='domain'?'readonly':''}></label>
        <label>Confirmed renewal date<input id="rcDate${s.kind}" type="date" value="${esc(s.renewal)}"></label></div>
        ${r.order.payment==='Paid'&&s.progress?setupSummary(r,s):''}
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
        if(!confirm((action==='issue'?'Confirm account access for ':'Revoke all client sessions and credentials for ')+r.email+'?'))return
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
          $('#rcCode').textContent=result.code?'One-time code (30 minutes) · '+result.code:result.restored?'Access restored.':'Access revoked.'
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
    return `<div class="salesLine"><div>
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
        ${trend(real?'Collections':'Test payment activity',payments.map(p=>[p.checked,p.total]),period,now,cash)}
        <section class="salesBox"><h3>Payment breakdown</h3>
          <p>${day(from)} – ${day(today)} · ${comparison}</p>
          ${bar('Previous period',previous,peak,cash(previous),2)}
          <p>${payments.length?'Average payment · '+cash(Math.round(total/payments.length)):'No payments in this period.'}</p>
          ${bar('New orders',total-renewals,total,cash(total-renewals),0)}
          ${bar('Renewals',renewals,total,cash(renewals),4)}
        </section>
      </div>
      <div class="salesStages" role="group" aria-label="Billing records">${Object.entries(queues).map(([key,label])=>
        `<button data-queue="${key}" aria-pressed="${key===queue}">${label}${key==='history'?'':' · '+report[key].length}</button>`).join('')}</div>
      <section class="salesBox" id="billingRecords" aria-live="polite"></section>`
  }

  function billingRow(item,order,today,view=queue){
    const {lead,kind,bill,hostname,due,access,payment}=item
    const history=view==='history', paid=view==='payments'
    const state=history?item.state:paid?kind:view==='suspended'?'Suspended':payment
    const tone=['Completed','Paid','Restored','Delivered','Sent'].includes(state)?4:
      ['Review','Failed','Suspended','Unpaid'].includes(state)?5:1
    const wrap=value=>String(value).split(/(\S{16})/u).map(esc).join('<wbr>')
    const title=history?item.event:paid?order?.name||lead:hostname
    const age=due&&due<today?Math.round((Date.parse(today)-Date.parse(due))/86400000):0
    const detail=history?[order?.name,item.ref,localTime(item.stamp)]:
      paid?[lead,localTime(item.checked)]:
      [order?.name,kind==='hosting'?'Hosting':'Domain',bill||lead,'Due '+day(due),
        age===1?'1 day past due':age?age+' days past due':'',view==='suspended'?payment:'',
        access==='Scheduled'?'Scheduled suspension '+day(item.suspendOn):
        access==='Suspended'?'Suspended since '+localTime(item.suspended):access]
    const icon=history?'History':paid?'Wallet':view==='suspended'?'Ban':'CalendarClock'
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
    bindSales(report)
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
    const nav=Object.entries(tabs).filter(([key])=>allowed(key)).map(([key,glyph])=>
      `<button data-tab="${key}">${ico(glyph)} ${labels[key]||key}</button>`).join('')
    root.innerHTML=workspace({role,name:snapshot.example?({Owner:'Prashanth',CRM:'Sales team',Billing:'Billing team'})[role]:role,
      title:headings[tab],subtitle:'',nav,demo:!live,
      actions:`<button class="btn outline" id="salesRefresh">${ico('RefreshCw')} Refresh</button>
        <button class="btn primary" id="salesAdd">${ico('Plus')} Add lead</button>`,
      links:hosted||limitedStaff?'':`<a href="#manage">${ico('Handshake')} Referral review</a>`,
      exit:hosted&&!snapshot.example?`<a href="../../sign-in/">${ico('LogOut')} Account access</a>`:`<button id="salesLogout">${ico('LogOut')} Sign out</button>`,
      content:`
      <button id="salesFilterToggle" aria-controls="salesFilters" aria-expanded="false">${ico('Search')} Search &amp; filters <span></span>${ico('ChevronDown')}</button>
      <div class="fields" id="salesFilters">
        <label>Find a lead<input type="search" name="query" placeholder="Name, email or lead ID" value="${esc(filters.query)}"></label>
        ${pick('Source','source',salesSources,filters.source,'All sources')}
        ${pick('Service','service',[...new Set([...services,...rows.map(r=>r.service)])],filters.service,'All services')}
        <label>Created<select data-enhance name="days">${[0,7,30,90].map(n=>`<option value="${n}" ${filters.days===n?'selected':''}>${n?'Last '+n+' days':'All time'}</option>`).join('')}</select></label>
        <button id="salesClear" class="link">Clear</button>
      </div>
      <div id="salesNotice" role="status"></div><div id="salesMain"></div>
      <dialog id="salesDialog" aria-labelledby="salesTitle"></dialog>`})
    enhance()
    bindSales()
    $('#salesAdd').onclick=()=>editor()
    $('#salesRefresh').onclick=()=>reload('CRM refreshed.')
    if ($('#salesLogout')) $('#salesLogout').onclick=async()=>{
      if(snapshot.example)return request('logout')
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
      if(d.openQueue){queue=d.openQueue;page=0;navTo('Billing');return}
      if('refreshOrder' in d&&tab==='Home')return reload('Orders refreshed.')
      if (d.tab&&Object.hasOwn(tabs,d.tab)&&allowed(d.tab)) { tab=d.tab;stage='';paint();window.scrollTo(0,0) }
      if (d.mode) { board=d.mode==='board';paint() }
      if ('stage' in d) { stage=d.stage;paint() }
      if(d.conversation) conversation(rows.find(r=>r.id===d.conversation))
      if (d.lead) editor(rows.find(r=>r.id===d.lead))
    }
    paint()
  }
  function paint() {
    focusDay=salesDay()
    const list=salesFilter(tab==='Orders'?rows:rows.filter(r=>!r.order),filters,focusDay)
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
    $('#deskTitle').textContent=headings[tab]
    $('#deskSub').textContent=day(focusDay)+' · India time'+(snapshot.example?' · Sample data':live?'':' · Private preview')
    for(const selector of ['#salesFilterToggle','#salesFilters'])$(selector).hidden=['Home','Billing','Tickets','Operations','Business','Finance','Today','Customers','Suppliers','Projects','Guides'].includes(tab)||role==='Billing'
    $('#salesAdd').hidden=['Billing','Operations','Tickets','Business','Finance','Today','Customers','Suppliers','Projects','Guides'].includes(tab)||!canSell
    bindSales()
    if(['Tickets','Operations','Business','Finance','Today','Customers','Suppliers','Projects','Guides'].includes(tab)){
      $('#salesMain').innerHTML='<div id="deskTools" class="vhTools" aria-live="polite"></div>'
      const node=$('#deskTools')
      if(tab==='Customers')return careView(node,request,false)
      if(tab==='Projects')return projectView(node,request,false)
      if(tab==='Suppliers')return supplierView(node)
      if(tab==='Guides')return guideView(node)
      if(tab==='Today')return dailyView(node)
      if(tab==='Business')return businessView(node)
      if(tab==='Finance')return financeView(node)
      return tab==='Tickets'?ticketView(node,request,role):operationsView(node)
    }
    if(role==='Support'){
      $('#salesMain').innerHTML='<section class="salesBox"><h2>Assigned service requests</h2>'+rows.map(r=>`<button class="salesRow" data-lead="${esc(r.id)}"><b>${esc(r.name)}</b><span>${esc(r.id)}</span><span>${r.order.client.requests.length} open</span></button>`).join('')+(rows.length?'':blank('No assigned requests.'))+'</section>'
      return
    }
    if(tab==='Home')return home()
    if(tab==='Billing')return showBilling()
    $('#salesMain').innerHTML=({Overview:overview,Pipeline:pipeline,Orders:orders,'Follow-ups':reminders,Messages:communications,Analytics:analytics})[tab](list,salesMetrics(list))
    if ($('#manageCopy')) $('#manageCopy').onclick=templatesEditor
    if ($('#salesExport')) $('#salesExport').onclick=()=>exportMetrics(list)
  }
  async function reload(message,openId) {
    try {
      const updated=await request('crm')
      if (current!==version) return
      if((updated.role||'Owner')!==role)return render()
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
        ${input('Email','email','type="email" maxlength="140" placeholder="Email address"')}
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
    if(limitedStaff&&r?.order){
      const o=r.order
      modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${esc(r.name)}</h2><button aria-label="Close" id="salesClose">${ico('X')}</button></div>
        <div class="salesDetail"><p>${esc(r.id)} · ${esc(o.fulfillment)}</p>
        ${role==='Support'?'':`<h3>${cash(o.total)} · ${esc(o.payment)}</h3>
        ${o.attempts.map(a=>`<p>${esc(a.txn)} · ${esc(a.state)} · ${localTime(a.created)}</p>`).join('')}`}
        ${o.client.requests.map(t=>`<form data-request="${esc(t.id)}"><h3>${esc(t.action)}</h3><p>${esc(t.details)}</p>
        <div class="fields"><label>Resolution<select name="state"><option>Completed</option><option>Declined</option></select></label>
        <label>Response to client<input name="response" minlength="3" maxlength="300" required></label></div>
        <button class="btn primary">Resolve request</button><p role="alert"></p></form>`).join('')}</div>`
      $('#salesClose').onclick=()=>modal.close()
      modal.onsubmit=async e=>{
        e.preventDefault()
        const f=e.target, t=o.client.requests.find(t=>t.id===f.dataset.request)
        if(!t)return
        try{
          await request('crm-client-resolve',{id:r.id,request:t.id,kind:t.kind,...Object.fromEntries(new FormData(f))})
          modal.close()
          await reload('Response saved.')
        }catch(err){f.querySelector('[role=alert]').textContent=err.message}
      }
      modal.showModal()
      return
    }
    modal.onsubmit=null
    if(snapshot.example&&r?.order){
      modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${esc(r.name)}</h2><button aria-label="Close" id="salesClose">${ico('X')}</button></div>
        <div class="salesDetail"><p>${esc(r.id)} · ${esc(r.hostname)}</p><h3>${cash(r.order.total)} · ${esc(r.order.payment)}</h3>
        <p>${esc(r.note)}</p><small>Sample order · Read only</small></div>`
      $('#salesClose').onclick=()=>modal.close()
      modal.showModal()
      return
    }
    modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${r?esc(r.name):contact?'Edit contact':'Add lead'}</h2>
      <button aria-label="Close lead" id="salesClose">${ico('X')}</button></div>
      <form id="salesForm">${r?editFields(r):newFields(contact)}
        <div role="alert" class="portalError"></div>
        <div class="actions"><button type="submit" class="btn primary">${ico(r?'CircleCheck':'Plus')} ${r?'Save changes':contact?'Update contact':'Add and review'}</button>
        ${!limitedStaff && r && !r.order && r.source!=='Referral'?'<button type="button" class="link late" id="salesDelete">Delete lead</button>':''}</div>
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
      $('#openMessages').hidden=!!snapshot.example||limitedStaff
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

    async function partnerTools(node,user){
    try{
      const {clicks,orders,minimum,campaigns=[]}=await api('partner-links')
      const url=new URL('/',location.origin)
      url.searchParams.set('ref',user.id)
      const approved=orders.filter(r=>r.state==='Approved').reduce((n,r)=>n+r.commission,0)
      node.innerHTML=`<section class="salesBox"><h2>Referral link</h2><p>${clicks} clicks · ${orders.length} paid orders · ${clicks?(orders.length*100/clicks).toFixed(1)+'% conversion':'No clicks yet'}</p>
        <label>Share only with permission and disclose your commission<input readonly value="${esc(url.href)}"></label>
        <label>Campaign (optional)<input data-campaign maxlength="30" placeholder="school-launch"></label>
        <div class="actions"><button class="link" data-copy>Copy link</button><a class="link" download="Veehoster-referral.txt">Download referral kit</a></div>
        <details><summary>Campaigns and commissions</summary>
          <p>Commission applies to eligible first paid purchases. Refunds and credits can place earnings on hold. Approved balances count toward withdrawals.</p>
          ${campaigns.map(c=>{const n=orders.filter(r=>r.campaign===c.campaign).length
            return `<p>${esc(c.campaign)} · ${c.clicks} clicks · ${n} orders · ${(100*n/c.clicks).toFixed(1)}%</p>`}).join('')}
          ${['Pending','On hold','Approved','Requested','Paid','Rejected'].map(s=>'<p>'+s+' · '+money(orders.filter(o=>o.state===s).reduce((a,r)=>a+r.commission,0))+'</p>').join('')}
          <button class="link" data-statement>Download commission statement</button>
          ${orders.map((r,i)=>`<details><summary>${esc(r.lead)} · ${esc(r.state)} · ${money(r.commission)}</summary>
            ${r.question?'<p>'+esc(r.question)+'</p><p>'+esc(r.answer||'Awaiting review')+'</p>':
            `<form data-question="${i}"><label>Ask about this commission<input name="question" maxlength="240" required></label><button class="link">Submit for review</button></form>`}</details>`).join('')}
        </details>
        <p>Eligible · ${money(approved)} · Minimum ${money(minimum)}</p>
        <button class="btn outline" ${approved<minimum?'disabled':''} data-request>Request payout</button>
        <p role="status"></p><details><summary>Link commission history</summary>${orders.map(r=>'<p>'+date(r.recorded)+' · '+esc(r.state)+' · '+money(r.commission)+'</p>').join('')||'<p>No paid referrals yet.</p>'}</details></section>`
      const out=node.querySelector('[role=status]')
      node.querySelector('[data-statement]').onclick=()=>orgCSV('commissions',[['Order','Campaign','Date','Status','Commission INR'],...orders.map(r=>[r.lead,r.campaign,date(r.recorded),r.state,r.commission/100])])
      for(const f of node.querySelectorAll('[data-question]'))f.onsubmit=async e=>{
        e.preventDefault()
        try{await api('partner-links',{action:'question',id:orders[f.dataset.question].lead,question:f.elements.question.value.trim()});await partnerTools(node,user)}
        catch(err){out.textContent=err.message}
      }
      const updateKit=()=>{node.querySelector('a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(
        'Veehoster partner guide\nShare individually with permission. Never send bulk messages. Use current published rates only.\n\nExplore hosting, domain registration and website design with Veehoster. I may receive a commission if you purchase through this link.\n'+url.href)
      }
      updateKit()
      node.querySelector('[data-campaign]').oninput=e=>{
        const campaign=e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g,'').replace(/^[-_]+/,'')
        e.target.value=campaign
        if(campaign)url.searchParams.set('campaign',campaign)
        else url.searchParams.delete('campaign')
        node.querySelector('input[readonly]').value=url.href
        updateKit()
      }
      node.querySelector('[data-copy]').onclick=async()=>{
        try{await navigator.clipboard.writeText(url.href);out.textContent='Copied.'}
        catch{node.querySelector('input').select();out.textContent='Copy the selected link.'}
      }
      node.querySelector('[data-request]').onclick=async e=>{
        e.currentTarget.disabled=true
        try{await api('partner-links',{action:'request'});await partnerTools(node,user)}
        catch(error){out.textContent=error.message}
      }
    }catch(error){node.textContent=error.message}
  }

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
