;(() => {
  const root=document.querySelector('#portalContent'), $=s=>root.querySelector(s)
  const icons=document.querySelector('#clientIcons').content
  const ico=name=>icons.querySelector(`[data-icon="${name}"]`).innerHTML
  const links=Array.from(document.querySelector('#clientLinks').content.querySelectorAll('a'),a=>a.outerHTML)
  const esc=value=>String(value??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
  const dateKey=ms=>new Date(ms+19800000).toISOString().slice(0,10)
  const day=value=>new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
  const cash=n=>(n/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:n%100?2:0})
  const tabs={Overview:'LayoutDashboard',Orders:'ShoppingBag',Hosting:'Server',Domains:'Globe',Invoices:'ReceiptText',Payments:'Wallet',Renewals:'CalendarClock'}
  let demo=false,sampleApi,account,tab='Overview',ticket='',busy=false
  const topic=new URLSearchParams(location.search).get('help')
  const helpTopic=['start','hosting','domain','wordpress','email','ssl','billing','migration','security'].includes(topic)?topic:''
  const landing=helpTopic?'Tickets':new URLSearchParams(location.search).get('renewals')==='1'?'Renewals':'Overview'
  tab=landing
  /*WORKSPACE*/
  /*DEMO*/
  if(!demo && new URLSearchParams(location.search).get('recent')==='1'){
    try{ticket=JSON.parse(sessionStorage.getItem('vee.checkout.v33'))?.ticket||''}catch{}
  }
  async function api(op,data={}){
    if(demo)return sampleApi(op,data)
    const res=await fetch('/api/partner/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    const body=await res.json().catch(()=>({}))
    if(!res.ok || !Object.keys(body).length)throw Object.assign(Error(body.error||'Dashboard unavailable. Please try again.'),{status:res.status})
    return body
  }
  async function run(task){
    if(busy)return
    busy=true
    try{await task()}catch(err){
      if(err.status===401 && account)signIn()
      const notice=$('dialog[open] [role=alert]')||$('[role=alert]')||$('[role=status]')
      if(notice)notice.textContent=err.message
    }finally{busy=false}
  }
  function signIn(resetToken=''){
    account=null
    setupKey=expandedTask=''
    tab=landing
    ticket=''
    root.innerHTML=`<div class="pAuth"><aside class="passPane">${document.querySelector('#clientBrand').innerHTML}
      <h2>Client Dashboard</h2><p>Manage your hosting and domains, review payments and plan renewals in one place.</p>
      ${links[3]||''} ${links[1]}</aside><div id="identityMount"></div></div>`
    identityForm($('#identityMount'),api,()=>refresh(),!!links[3],(new URLSearchParams(location.search).get('action')==='register'||location.hash==='#register')?'join':location.hash==='#reset'?'reset':'login','',resetToken,ico)
  }
  /*ACCOUNT*/
  const wrap=value=>esc(value).replace(/([a-zA-Z0-9._@-]{13})/g,'$1<wbr>')
  const badge=(label,tone=0)=>`<span class="salesBadge tone${tone}">${esc(label)}</span>`
  const status=o=>badge(o.payment,{Paid:4,Failed:5,Pending:3}[o.payment]||0)
  const button=(action,text,icon,cls='link')=>`<button type="button" class="${cls}" data-do="${action}">${ico(icon)} ${text}</button>`
  const empty=msg=>`<p class="salesEmpty">${msg}</p>`
  const section=(title,content,target)=>`<section class="salesBox"><div class="salesLine"><h2>${title}</h2>
    ${target?`<button class="link" data-tab="${target}">View all ${ico('ArrowRight')}</button>`:''}</div>${content}</section>`
  function row(o,view,icon,title,caption,tag,value=''){
    return `<button class="salesRow" data-order="${esc(o.id)}" data-view="${view}"><span class="salesAvatar">${ico(icon)}</span>
      <span><b>${wrap(title)}</b><small>${wrap(caption)}</small></span>${tag}<b>${esc(value)}</b>${ico('ChevronRight')}</button>`
  }
  function orderRow(o){
    return row(o,'order','ShoppingBag',o.id,day(o.created)+' · '+o.fulfillment,status(o),cash(o.total))
  }
  function serviceRow({o,s,days}){
    const dated=days!==null, soon=s.notice && dated && days<=s.notice
    const when=days===0?'Due today':days<0?'Past due':days===1?'Tomorrow':days+' days'
    return row(o,s.kind,s.kind==='hosting'?'Server':'Globe',s.hostname||s.label,
      (s.kind==='hosting'?'Hosting':'Domain')+' · '+(tab==='Renewals'&&s.bill?day(s.renewal):s.term),
      s.kind==='hosting'&&s.bill?.access&&s.state!=='Active'?badge(s.state,s.state==='Restoring'?3:5):
      s.bill&&['Pending','Review','Paid'].includes(s.bill.payment)?badge(s.bill.payment,s.bill.payment==='Paid'?4:3):dated && (soon||days<=0)?badge(when,days<=0?5:3):badge(s.state,s.state==='Active'?4:0),
      s.bill&&tab==='Renewals'?cash(s.bill.total):dated?day(s.renewal):'')
  }
  function content(){
    const orders=account.orders, invoices=orders.filter(o=>o.invoice)
    const services=orders.flatMap(o=>o.services.map(s=>({o,s,days:s.renewal?
      (Date.parse(s.renewal)-Date.parse(dateKey(Date.now())))/86400000:null})))
      .sort((a,b)=>(a.days??Infinity)-(b.days??Infinity))
    const renewals=services.filter(r=>r.days!==null)
    const reminders=renewals.filter(r=>r.s.bill?.payment!=='Paid' && r.s.notice && r.days<=r.s.notice)
    const payments=orders.flatMap(o=>o.attempts.map(a=>({o,a}))).sort((a,b)=>b.a.created-a.a.created)
    const open=orders.reduce((n,o)=>n+o.requests.filter(r=>r.state==='Open').length,0)
    const list=(rows,render,msg)=>rows.map(render).join('')||empty(msg)
    if(tab==='Tickets'&&!account.limited)return '<div id="ticketList" class="vhTools" aria-live="polite"></div>'
    if(tab==='Team'&&!account.limited)return '<div class="vhTools" id="teamDesk" aria-live="polite"></div>'
    if(tab==='Websites'&&!account.limited)return '<div class="vhTools" id="mySites" aria-live="polite"></div>'
    if(tab==='Projects'&&!account.limited)return '<div class="vhTools" id="myProjects" aria-live="polite"></div>'
    if(tab==='Inbox'&&!account.limited)return inboxPage()
    if(tab==='Setup')return setupPage()
    if(tab==='Profile'&&account.profile)return accountSettings()
    if(tab==='Orders')return section('Order history',(account.business?'<button class="link" id="statement">Download service statement</button>':'')+list(orders,orderRow,'No orders yet.'))
    if(tab==='Hosting'||tab==='Domains')return (account.business?section(tab==='Hosting'?'Manage websites':'Domain management',
      (tab==='Hosting'?'<p>Review site health and migration progress. Open your plan below for cPanel, email and backups.</p>':'<p>Select a domain to view DNS and transfer requests. Use Websites to request several renewal reviews together.</p>')+
      '<button class="link" data-tab="Websites">Websites and renewal requests</button>'):'')+section(tab==='Hosting'?'Hosting plans':'Domain names',
      list(services.filter(r=>r.s.kind===(tab==='Hosting'?'hosting':'domain')),serviceRow,'No matching services yet.'))
    const due=renewals.filter(({s})=>s.bill&&s.bill.payment!=='Paid')
    if(tab==='Invoices')return (due.length?section('Renewal invoices',list(due,({o,s})=>row(o,s.kind,'ReceiptText',
      s.bill.id,s.hostname+' · '+day(s.renewal),badge(s.bill.payment,3),cash(s.bill.total)))):'')+section('Paid invoices',list(invoices,o=>row(o,'invoice','ReceiptText',
      docNumber(o),day(o.invoice.issued)+' · '+o.id,status(o),cash(o.total)),'Invoices appear after payment is confirmed.'))
    if(tab==='Payments')return section('Payment history',list(payments,({o,a})=>row(o,'order','Wallet',a.txn,
      day(a.created)+' · Attempt '+a.attempt,badge(a.state,a.state==='Paid'?4:0),cash(o.total)),'No payment attempts yet.'))
    if(tab==='Renewals')return section('Renewal schedule',`<p>Select a service to review your invoice, pay once with PayU or choose email and WhatsApp reminders. Dates use India time.</p>`+
      list(renewals,serviceRow,'Confirmed renewal dates will appear here.'))
    const metrics=[['ShoppingBag','Orders',orders.length,orders.filter(o=>o.payment==='Pending').length+' awaiting payment'],
      ['Server','Services',services.filter(r=>r.s.state==='Active'&&r.days>=0).length,'Active plans & domains'],
      ['Bell','Reminders',reminders.length,'Renewals to review'],['ReceiptText','Invoices',invoices.length,'Paid orders']]
    const hosting=orders.find(o=>o.setup?.kind==='hosting'&&!o.setup.extension)
    const registration=orders.find(o=>o.registrationJob)
    const subscription=services.find(({s})=>s.kind==='hosting'&&s.term==='annual')
    const domain=services.find(r=>r.s.kind==='domain'&&r.s.bill)||services.find(r=>r.s.kind==='domain'&&orders.some(p=>p.setup?.host===r.s.hostname))
    const examples=demo&&hosting&&domain&&subscription&&registration?section('Automatic fulfilment',`<p>Try a simulated PayU payment. No provider accounts or domains will change.</p>
      <div class="actions"><button class="btn primary" data-example="register" data-order="${registration.id}" data-view="order">${ico('Globe')} ${registration.payment==='Paid'?'View registered domain':'Try domain registration'}</button>
      <button class="btn outline" data-example="extend" data-order="${subscription.o.id}" data-view="hosting">${ico('Server')} ${subscription.s.bill?'Try hosting renewal':'View renewed hosting'}</button></div>
      <div class="actions"><button class="btn outline" data-example="setup" data-order="${hosting.id}" data-view="order">${ico('Server')} ${hosting.payment==='Paid'?'View cPanel setup':'Try hosting setup'}</button>
      <button class="btn outline" data-order="${domain.o.id}" data-view="domain">${ico('Globe')} ${domain.s.bill?'Try domain renewal':'View renewed domain'}</button></div>`):''
    const next=due.find(r=>!['Paid','Pending','Review'].includes(r.s.bill.payment))
    const action=next?`<button class="btn white" data-order="${next.o.id}" data-view="${next.s.kind}">Review invoice ${ico('ArrowRight')}</button>`:links[0]
    return `<div class="salesMetrics">${metrics.map(([icon,title,n,hint])=>
      `<article><span>${ico(icon)} ${title}</span><strong>${n}</strong><small>${esc(hint)}</small></article>`).join('')}</div>
      ${account.business&&orders.some(o=>o.migrate&&o.payment==='Paid'&&!(account.care||[]).some(e=>e.lead===o.id))?section('Start your migration','<p>Tell us about your existing host before you change DNS.</p><button class="link" data-tab="Websites">Complete migration brief</button>'):''}
      ${setupOverview()}
      ${account.business?section('Account access and documents',`<p>${account.inbox?.enrolled?'Authenticator enabled':'Review sign-in protection under Profile.'}</p><div class="actions"><button class="link" data-tab="Team">Team and documents</button><button class="link" data-tab="Websites">Website health</button><button class="link" data-tab="Tickets">Support · ${open} open</button></div>`):''}
      <section class="deskSpot"><div><span>${ico('CalendarClock')} ${next?'Next renewal':'Services'}</span>
        <h2>${next?wrap(next.s.hostname):'Explore new services'}</h2>
        <p>${next?(next.s.kind==='domain'?'Domain':'Hosting')+' · '+cash(next.s.bill.total)+' · Due '+day(next.s.renewal):'Add hosting or register a domain.'}</p></div>${action}</section>
      <div class="salesColumns">${section('Recent orders',list(orders.slice(0,4),orderRow,'No orders yet.'),'Orders')}
      ${section('Renewal reminders',list(reminders.slice(0,4),serviceRow,'No reminders due. View all to check your schedule.'),'Renewals')}</div>
      ${section('Your services',list(services,serviceRow,'Your hosting plans and domains will appear here.'))}
      ${examples}${open?`<p>${open} open service request${open===1?'':'s'}. Select the service to track progress.</p>`:''}`
  }
  function render(message=''){
    const {limited,orders,channel}=account
    const name=account.profile?.name||orders[0]?.name||'Client'
    const menu=limited?tabs:{Overview:tabs.Overview,Setup:'CircleCheck',...tabs,...account.business?{Team:'Shield',Websites:'Globe',Projects:'CircleCheck'}:{},Tickets:'Headset',Inbox:'Bell',...(account.profile?{Profile:'Shield'}:{})}
    const nav=Object.entries(menu).map(([key,icon])=>
      `<button data-tab="${key}" aria-pressed="${key===tab}">${ico(icon)} ${key}</button>`).join('')
    if(account.inbox?.recovered)message='Recovery key used. Open Profile and set up your authenticator again before signing out.'
    root.innerHTML=workspace({role:limited?'Guest':'Client',name,nav,demo:demo||channel!=='live',
      title:limited?'Order overview':tab==='Overview'?'Welcome, '+name.split(' ')[0]:tab,
      subtitle:limited?'Sign in for your full history and service controls.':tab==='Overview'?'Here’s what’s happening with your services.':'Manage your account · '+(orders[0]?.email||name),
      actions:button('refresh','Refresh','RefreshCw','btn outline')+links[0],
      exit:button('exit',demo?'Exit demo':limited?'Sign in':'Sign out',limited?'LogIn':'LogOut'),
      links:links[1],content:`<div id="salesNotice" role="status">${esc(message)}</div><div class="portalError" role="alert"></div>
      ${account.drafts?.length&&tab==='Overview'?section('Saved drafts',account.drafts.map(d=>{
        const path={planner:'website-planner',migration:'client-acquisition-hub',domain:'domains'}[d.tool]
        return `<p><a class="link" href="../${path}/?resume=${d.tool}${d.tool==='migration'?'#migration':''}">Continue ${esc(d.tool)}</a> · saved until ${day(d.expires)}</p>`
      }).join('')):''}
      ${account.saved&&tab==='Overview'?'<section class="salesBox"><h2>Continue your purchase</h2><p>Saved until '+day(account.saved.expires)+'. Prices and availability will be checked again.</p><a class="link" href="../pricing/?resume=1">Review saved cart</a> <button class="link" id="forgetBasket">Remove saved cart</button></section>':''}
      ${content()}<dialog id="salesDialog" aria-labelledby="dialogTitle"></dialog>`})
    if(tab==='Team'&&!limited)memberView($('#teamDesk'),api)
    if(tab==='Websites'&&!limited)careView($('#mySites'),api,true,'','',account.orders)
    if(tab==='Projects'&&!limited)projectView($('#myProjects'),api,true)
    if(tab==='Profile'&&account.profile)setupAccount()
    if(tab==='Tickets'&&!limited)clientTickets()
    if(tab==='Inbox'&&!limited)bindInbox()
    if($('#statement'))$('#statement').onclick=statement
    if($('#forgetBasket'))$('#forgetBasket').onclick=()=>run(async()=>{await api('client-cart',{action:'forget'});await refresh()})
    const serviceRecords=orders.flatMap(o=>o.services.map(s=>[s.hostname||s.label,s.kind+' · '+o.id,()=>show(o,s.kind)]))
    const notices=orders.flatMap(o=>o.services.filter(s=>s.bill&&s.bill.payment!=='Paid').map(s=>
      [s.hostname,'Renewal · '+day(s.renewal),()=>show(o,s.kind)]))
    for(const item of setups())if(item.state.next)notices.push([item.title,'Continue setup',()=>openSetup(item.key)])
    if(!limited){
      const unread=inboxItems().filter(i=>!i.read)
      notices.splice(0,notices.length,...unread.map(i=>[i.label,i.group,()=>{tab='Inbox';render()}]))
    }
    bindWorkspace(notices,[...serviceRecords,...orders.map(o=>[o.id,(o.invoice?.number||'Order')+' · '+o.payment,()=>show(o,'order')])])
  }

  function download(name,type,content){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([content],{type}))
    a.download=name
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),6000)
  }
  function calendar(o,s){
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veehoster//Renewals//EN','BEGIN:VEVENT',
      'UID:'+o.id+'-'+s.kind+'@veehoster.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+s.renewal.replaceAll('-',''),
      'SUMMARY:'+(demo?'Demo ':'')+'Veehoster '+s.kind+' renewal '+o.id]
    if(s.notice)lines.push('BEGIN:VALARM','TRIGGER:-P'+s.notice+'D','ACTION:DISPLAY','DESCRIPTION:Review your renewal','END:VALARM')
    lines.push('END:VEVENT','END:VCALENDAR','')
    download(o.id+'-'+s.kind+'.ics','text/calendar;charset=utf-8',lines.join('\r\n'))
  }
  function invoice(o){
    return `<h3>Veehoster · ${esc(docNumber(o))}</h3>${docDetails(o)}
      <p>${o.channel!=='live'?'Sample invoice · No live payment · ':''}${day(o.invoice.issued)} · Paid in INR</p>
      ${o.email?'<p>Billed to '+esc(o.name)+' · '+esc(o.email)+'</p>':''}<p>Order ${esc(o.id)}</p>
      <ul>${o.lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
      ${invoiceContact(o)}<h3>Total paid · ${cash(o.total)}</h3><p>Transaction ${esc(o.attempts[0].txn)}</p>`
  }
  function setupView(o){
    return [o?.registrationJob,o?.setup].filter(Boolean).map(jobView).join('')
  }
  function jobView(j){
    const hosting=j.kind==='hosting'
    return `<div class="salesDetail"><div class="salesLine"><b>${j.kind==='registration'?'ResellerClub registration':hosting?(j.extension?'Hosting renewal':'WHM / cPanel setup'):'ResellerClub renewal'}</b>
      ${badge(j.state,j.state==='Completed'?4:j.state==='Review'?5:3)}</div>
      <p>${esc(j.host)} · ${esc(j.note)}</p>
      ${j.state==='Review'?'<p>Keep your payment reference. Ask support to review this order before any further payment or registration.</p>':
        ['Checking','Queued','Verifying'].includes(j.state)?'<p>We are checking activation. Refresh the order to see updates. No further payment is needed.</p>':''}
      ${j.challenge?`<p>Add this TXT record with your DNS provider. We check it automatically. Leave nameservers unchanged.</p>
        <p><b>Name</b> _veehoster.${esc(j.host)}<br><b>Value</b> ${esc(j.challenge)}</p>`:''}
      ${j.renewal?`<p>${hosting?'Next renewal':'New expiry'} · ${day(j.renewal)}</p>`:''}
      ${j.username?`<p>cPanel username · <b>${esc(j.username)}</b></p>
        <p>${demo?'Sample account only.':'Use the password reset option on your cPanel sign-in page or contact support for first access.'}</p>`:''}
      ${demo&&j.kind==='registration'&&j.state==='Awaiting payment'?`<form id="demoRegistration">
        <label class="salesCheck"><input type="checkbox" required>Approve one year for the sample registrant ${esc(j.contact)}</label>
        <button class="btn primary">${ico('Wallet')} Simulate PayU success</button></form>`:''}
      ${demo&&hosting&&!j.extension&&j.state==='Awaiting payment'?`<div class="actions">${button('demoHost','Simulate PayU success','Wallet','btn primary')}</div>`:''}
      </div>`
  }
  function orderView(o){
    return `<div class="salesLine"><h3>${cash(o.total)}</h3>${status(o)}</div>
      <p>${day(o.created)} · ${esc(o.fulfillment)}</p>
      <ul>${o.lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
      ${invoiceContact(o)}
      <p>${({Pending:'Awaiting confirmation. Check the status before paying again.',Review:'Your payment needs review. Contact support with the order reference.',
        Paid:o.fulfillment==='Completed'?'Service setup completed.':'Payment confirmed. Follow the service setup details below.',
        Failed:'Payment failed. A retry keeps the same order reference.'})[o.payment]||''}</p>
      ${orderProgress(o)}${refundView(o)}${setupView(o)}<div class="salesDetail"><b>Payment timeline</b>
      ${o.attempts.map(a=>`<p>${day(a.created)} · Attempt ${a.attempt} · ${esc(a.state)}<br>
      ${esc(a.txn)}${a.provider?' · '+esc(a.provider):''}</p>`).join('')}</div>
      <div class="actions">${o.invoice?button('invoice','View invoice','ReceiptText','btn primary'):''}
      ${!demo&&!account.limited&&o.id.startsWith('O-')&&o.payment==='Failed'&&o.attempts[0]?.attempt<4?
        button('retry','Retry payment · '+cash(o.total),'Wallet','btn primary'):''}
      ${o.payment==='Pending'&&!account.limited?button('verify','Check payment','RefreshCw','btn outline'):''}
      ${o.services.map(s=>button(s.kind,s.kind==='domain'?'Domain':'Hosting',s.kind==='domain'?'Globe':'Server')).join('')}</div>`
  }
  function billSummary(o,s){
    const b=s.bill
    return `<h3>Renewal invoice · ${esc(b.id)}</h3>
      <p>${o.channel==='live'?'':'Sample invoice · '}Issued ${day(b.issued)} · Due ${day(b.due)}</p>
      <p>${esc(o.name)} · ${esc(o.email)}</p><p>${esc(b.hostname)} · ${esc(s.kind)} · ${esc(b.term)}</p>
      <h3>${cash(b.total)} · ${esc(b.payment)}</h3>`
  }
  function billView(o,s){
    const b=s.bill
    if(!b)return s.renewal?'<p>Invoices appear up to 60 days before renewal. Contact support if a due invoice is missing.</p>':''
    const expired=b.due<dateKey(Date.now())
    const blocked=['Suspending','Restoring','Review'].includes(b.access)
    const pay=['Due','Failed'].includes(b.payment)&&(!expired||b.latePayment)&&!blocked&&b.attempt<4
    const suspended=b.access==='Suspended'
    const notice=b.access==='Scheduled'&&b.suspendOn&&b.payment!=='Paid'?
      'Unpaid hosting is scheduled for suspension on '+day(b.suspendOn)+' (IST).':
      suspended&&b.payment==='Paid'?'Payment confirmed. Reactivation is awaiting verification.':
      suspended?'Hosting is suspended. After payment, your new term starts when access is restored.':
      blocked?b.accessNote||'Check the hosting status with support.':''
    const preview=o.channel==='preview'
    return `<div class="salesDetail">${billSummary(o,s)}
      ${notice?`<p><b>${esc(notice)}</b></p>`:''}
      <p>${b.payment==='Paid'?'Payment confirmed. Your next service date will appear after the extension is verified.':
        b.payment==='Pending'?'Payment pending. Check the status before making another payment.':
        pay?'One-time payment. We verify the service extension separately.':
        'Contact support to review the renewal before paying.'}</p>
      <div class="actions">${button('billDownload','Download invoice','FileDown')}</div>
      ${demo&&b.access==='Scheduled'&&pay?`<div class="actions">${button('demoOverdue','Simulate overdue suspension','CalendarClock')}</div>`:''}
      ${pay?`<form id="renewPay"><label class="salesCheck"><input type="checkbox" required>${preview?'Simulate a one-time PayU payment':'Approve a one-time payment'} of ${cash(b.total)}</label>
        <button class="btn primary">${ico('Wallet')} ${preview?'Try PayU checkout':o.channel==='sandbox'?'PayU sandbox':'Pay with PayU'}</button></form>`:''}
      ${b.payment==='Pending'?`<div class="actions">${preview?button('Paid','Simulate success','Check','btn primary')+button('Failed','Simulate failure','X'):button('billVerify','Check payment','RefreshCw')}</div>`:''}
      ${b.alerts.map(a=>`<p>${esc(a.event||'Renewal')} · ${esc(a.channel)} · ${esc(a.state)} · ${day(a.updated)}</p>`).join('')}</div>`
  }
  function channelOptions(s){
    if(!s.renewal)return ''
    return `<p>Send one renewal reminder per selected channel. Choose Off to stop all messages for this service. ${account.channel==='live'?'':'Preview only. No messages will be sent.'}</p>
      <label class="salesCheck"><input type="checkbox" name="email" ${s.email?'checked':''}>Email my account address</label>
      <label class="salesCheck"><input type="checkbox" name="whatsapp" ${s.whatsapp?'checked':''} ${s.phoneHint?'':'disabled'}>
      WhatsApp ${s.phoneHint?'· ending in '+esc(s.phoneHint):'· contact support to verify your mobile number'}</label>
      <label class="salesCheck"><input type="checkbox" name="billing" ${s.billing?'checked':''}>
        Also send ${s.kind==='hosting'?'overdue payment reminders, suspension warnings and reactivation confirmations':'overdue payment reminders'} on the selected channels.</label>`
  }
  async function renew(o,s,outcome){
    const b=s.bill,restoring=b.access==='Suspended'
    const result=await api('client-renew',{id:o.id,kind:s.kind,bill:b.id,total:b.total,attempt:b.attempt,confirm:true,outcome})
    if(result.gateway)return launchPayment(result)
    else await refresh('',o.id,s.kind,demo&&result.payment==='Paid'?'Paid · Payment confirmed. '+(s.kind==='domain'?'Domain renewed for one year.':restoring?'Hosting reactivated for one year.':'Hosting renewed for one year.'):'Preview payment · '+result.payment)
  }
  function launchPayment(result){
    if(result.gateway){
      const target={sandbox:'https://test.payu.in/_payment',live:'https://secure.payu.in/_payment'}[account.channel]
      if(!target||result.gateway.action!==target||demo)throw Error('Check the payment destination.')
      const form=document.createElement('form')
      form.method='post'
      form.action=target
      for(const [name,value] of Object.entries(result.gateway.fields)){
        const input=document.createElement('input')
        input.type='hidden'
        input.name=name
        input.value=value
        form.append(input)
      }
      document.body.append(form)
      form.submit()
      form.remove()
    }
  }
  function serviceView(o,s){
    const due=s.renewal&&s.renewal<dateKey(Date.now())
    const extension=account.orders.find(p=>p.setup?.kind===s.kind&&p.setup.extension&&p.setup.host===s.hostname&&
      (p.id===s.bill?.id||p.setup.renewal===s.renewal))
    const setup=s.kind==='hosting'?{setup:o.setup&&{...o.setup,renewal:extension?'':s.renewal}}:
      {registrationJob:o.registrationJob}
    const requests=o.requests.filter(r=>r.kind===s.kind)
    const actions=s.actions.filter(a=>!(s.bill&&a.startsWith('Renew')&&(!due||s.bill.latePayment))&&!requests.some(r=>r.action===a&&r.state==='Open'))
    const access=s.kind==='hosting'?(!account.limited&&account.channel!=='preview'&&account.panel&&setupState(o,s,Date.now()).active?
      `<a class="link" href="${esc(account.panel)}" target="_blank" rel="noopener noreferrer">Open cPanel ${ico('ArrowUpRight')}</a>`:links[2]):''
    return `<h3>${esc(s.label)}</h3><p>${esc(s.kind==='hosting'&&s.hostname?s.hostname+' · ':'')}${esc(s.term)} · ${esc(due&&s.state==='Active'?'Renewal overdue':s.state)}</p>
      <p>${s.renewal?'Renewal date · '+day(s.renewal):'Renewal date awaiting confirmation'}</p>
      <div class="actions">${button('order','View order','ShoppingBag')}${access}${!account.limited&&o.payment==='Paid'&&o.id.startsWith('O-')?setupButton(o.id+'-'+s.kind,'Setup guide'):''}</div>
      ${account.limited?'<p>Sign in to manage this service.</p>':o.payment!=='Paid'?'<p>Service controls become available after payment.</p>':`
      ${!demo&&account.business?`<details data-changes><summary>${s.kind==='hosting'?'Plan, resources, DNS and recovery':'Nameservers and DNS'} · Review changes</summary><div></div></details>`:''}
      ${serviceHealth(o,s)}${setupView(extension)}${extension&&s.kind==='domain'?'':setupView(setup)}${billView(o,s)}
      <form id="remind"><div class="fields"><label>Reminder timing<select name="days">
      ${[0,1,7,14,30,60].map(n=>`<option value="${n}" ${n===s.notice?'selected':''}>${n?n+' day'+(n===1?'':'s')+' before':'Off'}</option>`).join('')}
      </select></label></div>${channelOptions(s)}<div class="actions"><button class="btn outline">${ico('Bell')} Save reminder</button>
      ${s.renewal?button('calendar','Add to calendar','CalendarPlus'):''}</div></form>
      ${s.recent?.length?`<details class="salesDetail"><summary>Previous invoice messages</summary>
        ${s.recent.map(a=>`<p>${esc(a.event)} · ${esc(a.channel)} · ${esc(a.state)}<br>${esc(a.bill)} · ${day(a.updated)}</p>`).join('')}</details>`:''}
      ${requests.length?`<div class="salesHistory"><h3>Request history</h3><ol>${requests.map(r=>
        `<li><b>${esc(r.action)} · ${esc(r.state)}</b><small>${esc(r.id)} · ${day(r.created)}</small>
        <p>${esc(r.details)}</p>${r.response?`<p>Veehoster · ${esc(r.response)}</p>`:''}</li>`).join('')}</ol></div>`:''}
      ${actions.length?`<form id="serviceRequest"><div class="fields"><label>Service request<select name="action">
        ${actions.map(a=>`<option>${esc(a)}</option>`).join('')}</select></label>
        <a class="link" data-help-link href="../help/#guide-${s.kind}">Check common issues first</a>
        <p data-request-tip role="status"></p><label hidden data-check-order>Repeat the order ID ${esc(o.id)}<input name="confirm" autocomplete="off"></label>
        <label>Details<input name="details" maxlength="400" placeholder="Describe your request"></label></div>
        <p>Leave out passwords and payment details. Requests require review and never charge your card automatically.</p>
        <label class="salesCheck"><input type="checkbox" required>${demo?'Save a sample request in this tab':'Send this request to Veehoster for review'}</label>
        <button class="btn primary">${ico('Headset')} ${demo?'Save sample request':'Submit request'}</button></form>`:''}`}`
  }
  function show(o,view,message=''){
    const dialog=$('#salesDialog'), s=o.services.find(s=>s.kind===view)
    const title=view==='invoice'?'Invoice':s?s.kind==='hosting'?'Hosting details':'Domain details':o.id
    dialog.innerHTML=`<div class="dialogHead"><h2 id="dialogTitle">${esc(title)}</h2>
      <button id="salesClose" aria-label="Close">${ico('X')}</button></div><div id="salesForm">
      <p role="status">${esc(message)}</p>
      ${s?serviceView(o,s):view==='invoice'?invoice(o)+`<div class="actions">
        <button type="button" class="btn outline" data-pdf>Download PDF</button>${button('download','Download invoice','FileDown','btn primary')}${button('order','View order','ShoppingBag')}</div>`:orderView(o)}
      <div class="portalError" role="alert"></div></div>`
    $('#salesClose').onclick=()=>dialog.close()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    bindService(dialog,o)
    if(s&&!demo&&!account.limited)serviceCentre(dialog,o,s)
    const requestForm=dialog.querySelector('#serviceRequest')
    if(requestForm){
      const choice=requestForm.elements.action
      choice.onchange=()=>{
        const value=choice.value
        const tips={
          'Change nameservers':'List the new nameservers. Save the current DNS zone and email records before a change.',
          'DNS changes':'Include record type, hostname, current value, replacement and TTL. Keep private keys out of the request.',
          'Domain transfer':'Confirm the transfer direction and current registrar. Support will verify eligibility and arrange a private handoff.',
          'Change domain lock':'Specify lock or unlock, the reason and the required window. We verify ownership first.',
          'Update domain contact':'Specify which contact role needs updating. Do not attach identity documents.',
          'Verify ownership':'Ask for a DNS verification challenge. Do not send passwords.',
          'Renewal preferences':'Describe the desired renewal term. No automatic charge will be made.',
          'PHP version':'Include current and target versions. Confirm application compatibility and backups.',
          'Additional website':'List an existing domain covered by your hosting plan.',
          'Email accounts':'Specify mailbox names and storage needs. Create passwords only in cPanel.',
          'Restore request':'Include the backup date and the files or database to restore.',
          'Website migration':'Use Websites to submit your brief and approve previews.'
        }
        requestForm.querySelector('[data-request-tip]').textContent=tips[value]||''
        const verify=['Change domain lock','Update domain contact','Domain transfer','Verify ownership','Renewal preferences','PHP version','Additional website'].includes(value)
        requestForm.elements.confirm.required=verify
        requestForm.querySelector('[data-check-order]').hidden=!verify
        requestForm.elements.confirm.value=''
        const topic=/Renew|plan|Cancel|Upgrade|Downgrade/.test(value)?'billing':/DNS|domain|nameserver/.test(value)?'domain':/email/i.test(value)?'email':/migration/.test(value)?'migration':/SSL/.test(value)?'ssl':/WordPress/.test(value)?'wordpress':s.kind
        requestForm.querySelector('[data-help-link]').href='../help/#guide-'+topic
      }
      choice.onchange()
    }
    dialog.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{
      const action=b.dataset.do
      if(action==='demoOverdue'&&demo)run(async()=>{
        await api('demo-overdue',{id:o.id,kind:s.kind})
        await refresh('',o.id,s.kind,'Grace period ended. Sample hosting suspended.')
      })
      else if(action==='demoHost'&&demo)run(async()=>{
        await api('demo-host',{id:o.id})
        await refresh('',o.id,'order','Payment confirmed. Your sample cPanel account is ready.')
      })
      else if(action==='download')download(docNumber(o)+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(docNumber(o))}</title><body>${invoice(o)}</body></html>`)
      else if(action==='billDownload')download(s.bill.id+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>Veehoster · ${esc(s.bill.id)}</title><body><h2>Veehoster</h2>${billSummary(o,s)}</body></html>`)
      else if(action==='Paid'||action==='Failed')run(()=>renew(o,s,action))
      else if(action==='billVerify')run(async()=>{
        await api('client-refresh',{id:s.bill.id})
        await refresh('',o.id,s.kind,'Payment status refreshed.')
      })
      else if(action==='calendar')calendar(o,s)
      else if(action==='retry')run(async()=>{
        const result=await api('order-retry',{id:o.id,attempt:o.attempts[0].attempt})
        if(result.gateway)return launchPayment(result)
        await refresh('Payment attempt created.',o.id,'order')
      })
      else if(action==='verify')run(async()=>{
        await api('client-refresh',{id:o.id})
        await refresh('',o.id,'order','Payment status refreshed.')
      })
      else show(o,action)
    })
    dialog.querySelectorAll('form:not([data-service])').forEach(form=>form.onsubmit=e=>{
      e.preventDefault()
      if(form.id==='demoRegistration'&&demo)return run(async()=>{
        await api('demo-register',{id:o.id,approved:true})
        await refresh('',o.id,'order','Payment confirmed. Your sample domain is active.')
      })
      if(form.id==='renewPay')return run(()=>renew(o,s))
      const data=Object.fromEntries(new FormData(form)), reminder=form.id==='remind'
      run(async()=>{
        if(reminder&&Number(data.days)&&data.billing&&!data.email&&!data.whatsapp)
          throw Error('Choose email or verified WhatsApp for billing updates.')
        if(!reminder && !data.action.startsWith('Renew') && data.details.trim().length<3)throw Error('Add a short description of your request.')
        await api(reminder?'client-reminder':'client-request',{id:o.id,kind:s.kind,...(reminder?{days:Number(data.days),email:!!Number(data.days)&&!!data.email,
            whatsapp:!!Number(data.days)&&!!data.whatsapp,billing:!!Number(data.days)&&!!data.billing,consent:!!(data.email||data.whatsapp)}:
          {action:data.action,details:data.details.trim(),confirm:data.confirm,consent:true})})
        await refresh('',o.id,view,reminder?'Reminder saved.':demo?'Sample request saved.':'Request sent for review.')
      })
    })
  }
  async function refresh(message='',id,view,detail){
    account=await api('client-dashboard',ticket?{ticket}:{})
    if(!account.limited){
      ticket=''
      if(!demo&&!setupKey&&tab==='Overview'&&new URLSearchParams(location.search).get('recent')==='1'){
        let latest
        try{latest=JSON.parse(sessionStorage.getItem('vee.checkout.v33'))?.id}catch{}
        const match=setups().find(item=>item.o.id===latest)
        if(match){tab='Setup';setupKey=match.key}
      }
    }
    const visible=$('dialog[open]')
    render(message)
    const order=id&&account.orders.find(o=>o.id===id)
    if(visible&&order)show(order,view,detail)
  }
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||busy)return
    if(b.dataset.setup){$('dialog[open]')?.close();return openSetup(b.dataset.setup)}
    if(b.closest('dialog'))return
    if(b.dataset.step||b.dataset.assist)return setupAction(b)
    if(b.dataset.tab){expandedTask='';tab=b.dataset.tab;render();$('.salesNav [aria-pressed=true]').focus({preventScroll:true})}
    if(b.dataset.order)show(account.orders.find(o=>o.id===b.dataset.order),b.dataset.view)
    if(b.dataset.do==='refresh')run(()=>refresh('Dashboard refreshed.'))
    if(b.dataset.do==='exit')run(async()=>{
      if(demoRoute)return demoExit()
      if(demo){location.assign(location.pathname);return}
      if(!account.limited)await api('client-logout')
      try{sessionStorage.removeItem('vee.checkout.v33')}catch{}
      signIn()
    })
  }
  window.addEventListener('pageshow',e=>{if(e.persisted&&!demo)location.reload()})
  run(async()=>{
    if(!demo&&/^#reset=[a-f0-9]{32}$/.test(location.hash)){
      const token=location.hash.slice(7)
      history.replaceState(null,'',location.pathname)
      return signIn(token)
    }
    if(demoRoute&&await demoAccess()!=='Client')return
    try{await refresh()}catch(err){signIn();if(err.status!==401)throw err}
  })
})()
