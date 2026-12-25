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
  /*OPERATIONS*/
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
  /*MESSAGES*/
  /*OWNER_BILLING*/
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
