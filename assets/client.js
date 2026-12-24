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
  const landing=new URLSearchParams(location.search).get('renewals')==='1'?'Renewals':'Overview'
  tab=landing
  // Isolated browser fixture. Never mix sample customers with the site's API or payment sessions.
if(new URLSearchParams(location.search).get('demo')==='1' || location.protocol==='file:'){
  demo=true
  const fixtureKey='vee.dashboard.demo.v39'
  const example=(ref,ago,total,payment,fulfillment,lines,services)=>{
    const created=Date.now()-ago*86400000, id='O-'+ref
    const paid=payment==='Paid'
    return {id,name:'Arun Kumar',email:'arun@example.test',channel:'preview',created,total,payment,fulfillment,lines,
      attempts:[{attempt:1,txn:'V'+ref,state:payment,provider:paid?'DEMO-'+ref.slice(-5):null,created,checked:created+90000}],
      invoice:paid?{number:'INV-'+ref,issued:created+90000}:null,
      requests:[],services:services.map(([kind,label,hostname,term,days])=>({kind,label,hostname,term,state:'Active',
        renewal:dateKey(Date.now()+days*86400000),notice:30,actions:kind==='hosting'?
          ['Renew hosting','Change plan','Hosting support']:['Renew domain','Change nameservers','Domain support']}))}
  }
  const records=[
    example('AB39014BC523',2,79900,'Pending','Awaiting payment',['Shared hosting · Scale · ₹799'],[]),
    example('2493BDC118FE',147,99900,'Paid','Completed',['paperlane.com · 1 year · ₹999'],
      [['domain','paperlane.com','paperlane.com','1 year',218]]),
    example('DA0070F2ABC1',345,399000,'Paid','Completed',['Shared hosting · Grow · ₹3,990'],
      [['hosting','Shared hosting · Grow','paperlane.com','annual',20]]),
    example('EB24169F1224',359,59900,'Paid','Completed',['paperlane.in · 1 year · ₹599'],
      [['domain','paperlane.in','paperlane.in','1 year',6]])]
  records[0].setup={kind:'hosting',host:'studio-example.in',state:'Awaiting payment',note:'Domain ownership verified for this example.'}
  const registration=example('1FAAA37370BC',1,99900,'Pending','Awaiting payment',['orchard-demo.com · 1 year · ₹999'],[])
  registration.registrationJob={kind:'registration',host:'orchard-demo.com',contact:registration.name+' · '+registration.email,state:'Awaiting payment',
    note:'Review the sample contact before registration.'}
  records.push(registration)
  for(const o of records)for(const s of o.services){
    s.phoneHint='0142'
    if(s.renewal>dateKey(Date.now()+60*86400000))continue
    s.bill={id:'R-'+o.id.slice(2),issued:Date.now()-oneDayDemo(s.kind==='domain'?24:10),due:s.renewal,
      hostname:s.hostname,term:'1 year',total:s.kind==='domain'?79900:399000,payment:'Due',attempt:0,alerts:[]}
    if(s.kind==='hosting')Object.assign(s.bill,{access:'Scheduled',suspendOn:dateKey(Date.parse(s.renewal)+oneDayDemo(8))})
  }
  function oneDayDemo(n){return n*86400000}
  const fixture={channel:'preview',limited:false,orders:records}
  try{const saved=JSON.parse(sessionStorage.getItem(fixtureKey));if(saved?.orders)fixture.orders=saved.orders}catch{}
  function save(response){
    try{sessionStorage.setItem(fixtureKey,JSON.stringify(fixture))}catch{}
    return response
  }
  sampleApi=async(op,data)=>{
    if(op==='client-dashboard')return fixture
    const order=fixture.orders.find(o=>o.id===data.id)
    const service=order?.services.find(s=>s.kind===data.kind)
    if(op==='demo-register'&&data.approved&&order.registrationJob?.state==='Awaiting payment'){
      const now=Date.now(),next=new Date(dateKey(now))
      next.setUTCFullYear(next.getUTCFullYear()+1)
      if(next.getUTCDate()===1&&new Date(dateKey(now)).getUTCDate()===29)next.setUTCDate(0)
      const renewal=dateKey(next.getTime()),hostname=order.registrationJob.host
      order.payment=order.attempts[0].state='Paid'
      order.attempts[0].checked=now
      order.invoice={number:'INV-'+order.id.slice(2),issued:now}
      order.fulfillment='Completed'
      Object.assign(order.registrationJob,{state:'Completed',renewal,
        note:'Simulated PayU capture, availability check and ResellerClub registration.'})
      order.services.push({kind:'domain',label:hostname,hostname,term:'1 year',state:'Active',notice:30,renewal,
        actions:['Renew domain','Change nameservers','Domain support']})
    }
    if(op==='demo-host'&&order.setup?.state==='Awaiting payment'){
      const now=Date.now(), next=new Date(dateKey(now))
      const day=next.getUTCDate()
      next.setUTCMonth(next.getUTCMonth()+2,0)
      next.setUTCDate(Math.min(day,next.getUTCDate()))
      const renewal=dateKey(next.getTime())
      order.payment=order.attempts[0].state='Paid'
      order.attempts[0].checked=now
      order.invoice={number:'INV-'+order.id.slice(2),issued:now}
      order.fulfillment='Completed'
      Object.assign(order.setup,{state:'Completed',username:'vhdemo01',renewal,
        note:'Simulated PayU capture, domain verification and WHM account creation.'})
      order.services.push({kind:'hosting',label:'Shared hosting · Scale',hostname:order.setup.host,
        term:'monthly',state:'Active',notice:30,renewal,phoneHint:'0142',actions:['Renew hosting','Change plan','Hosting support']})
    }
    function notify(event){
      if(!service.billing)return
      for(const channel of ['Email','WhatsApp']){
        if(service[channel.toLowerCase()]&&!service.bill.alerts.some(a=>a.channel===channel&&a.event===event))
          service.bill.alerts.push({event,channel,state:'Simulated',updated:Date.now()})
      }
    }
    if(op==='client-reminder'){
      Object.assign(service,{notice:data.days,email:data.email,whatsapp:data.whatsapp,billing:data.billing})
      const bill=service.bill
      if(bill&&bill.payment==='Due'&&data.days&&bill.due<=dateKey(Date.now()+oneDayDemo(data.days))){
        for(const channel of ['Email','WhatsApp'])if(data[channel.toLowerCase()]&&!bill.alerts.some(a=>a.channel===channel))
          bill.alerts.push({event:'Renewal',channel,state:'Simulated',updated:Date.now()})
      }
    }
    if(op==='demo-overdue'&&service?.bill?.access==='Scheduled'){
      notify('Overdue payment')
      notify('Suspension warning')
      service.renewal=dateKey(Date.now()-oneDayDemo(8))
      service.state='Suspended'
      Object.assign(service.bill,{access:'Suspended',suspendOn:dateKey(Date.now()),due:service.renewal,latePayment:true})
    }
    if(op==='client-renew'){
      const bill=service.bill
      let purchase=fixture.orders.find(o=>o.id===bill.id)
      if(!purchase){
        purchase={...order,id:bill.id,total:bill.total,created:Date.now(),invoice:null,attempts:[],services:[],requests:[],
          lines:[service.hostname+' · '+service.kind+' renewal · '+bill.term]}
        fixture.orders.unshift(purchase)
      }
      if(!data.outcome)purchase.attempts.unshift({attempt:++bill.attempt,txn:'V'+Date.now(),created:Date.now()})
      purchase.payment=bill.payment=purchase.attempts[0].state=data.outcome||'Pending'
      purchase.fulfillment=bill.payment==='Paid'?'Ready':'Awaiting payment'
      if(bill.payment==='Paid'){
        purchase.invoice={number:bill.id,issued:Date.now()}
        const restoring=bill.access==='Suspended'
        const next=new Date(restoring?dateKey(Date.now()):bill.due)
        service.state='Active'
        const month=next.getUTCMonth()
        next.setUTCFullYear(next.getUTCFullYear()+1)
        if(next.getUTCMonth()!==month)next.setUTCDate(0)
        service.renewal=dateKey(next.getTime())
        purchase.fulfillment='Completed'
        purchase.setup={kind:service.kind,extension:true,state:'Completed',host:service.hostname,renewal:service.renewal,
          note:restoring?'Simulated PayU capture and WHM reactivation. Existing subscription extended.':
            service.kind==='hosting'?'Simulated PayU capture and WHM account check. Existing subscription extended.':
            'Simulated PayU capture and ResellerClub expiry confirmation.'}
        if(restoring)notify('Reactivation')
        service.recent=bill.alerts.map(a=>({...a,bill:bill.id})).reverse().slice(0,8)
        delete service.bill
      }
      return save({payment:bill.payment})
    }
    if(op==='client-request'){
      if(order.requests.some(r=>r.action===data.action))throw Error('This demo request is already open.')
      order.requests.unshift({...data,id:'S-DEMO'+Date.now().toString().slice(-6),created:Date.now(),state:'Open'})
    }
    return save({ok:true})
  }
}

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
  function signIn(activate=false){
    account=null
    tab=landing
    ticket=''
    const field=(label,name,icon,attrs)=>`<div><label for="auth-${name}">${label}</label>
      <div class="authControl">${ico(icon)}<input id="auth-${name}" name="${name}" required ${attrs}></div></div>`
    root.innerHTML=`<div class="pAuth"><aside class="passPane">${document.querySelector('#clientBrand').innerHTML}
      <h2>Client Dashboard</h2><p>Manage your hosting and domains, review payments and plan renewals in one place.</p>
      ${links[3]||''}</aside><form id="authPortal">
      <h1>${activate?'Set your password':'Client sign in'}</h1>
      <p>${activate?'Ask Veehoster to verify your checkout email and issue a one-time code. It expires in 30 minutes.':'Use the email you entered at checkout.'}</p>
      <div class="authInputs fields">
      ${field('Email','email','Mail','type="email" maxlength="140" autocomplete="username"')}
      ${activate?field('One-time code','code','KeyRound','autocomplete="one-time-code" minlength="32" maxlength="32"'):''}
      ${field(activate?'New password':'Password','password','LockKeyhole',`type="password" autocomplete="${activate?'new':'current'}-password" minlength="12" maxlength="128" placeholder="At least 12 characters"`)}
      </div><div role="alert" class="portalError"></div>
      <button type="submit" class="btn primary">${activate?'Save and sign in':'Sign in'} ${ico('LogIn')}</button>
      <div class="authLink"><button type="button" class="link" id="switchAuth">${activate?'Back to sign in':'Activate account or reset password'}</button></div>
      <div class="authNotice">${ico('ShieldCheck')}<span>${links[3]?'Private preview. Use fictional details and a .test email.':'Need help with access?'} ${links[1]}</span></div>
      </form></div>`
    $('#switchAuth').onclick=()=>signIn(!activate)
    $('#authPortal').onsubmit=e=>{
      e.preventDefault()
      const body=Object.fromEntries(new FormData(e.target))
      run(async()=>{await api(activate?'client-activate':'client-login',body);await refresh()})
    }
  }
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
    if(tab==='Orders')return section('Order history',list(orders,orderRow,'No orders yet.'))
    if(tab==='Hosting'||tab==='Domains')return section(tab==='Hosting'?'Hosting plans':'Domain names',
      list(services.filter(r=>r.s.kind===(tab==='Hosting'?'hosting':'domain')),serviceRow,'No matching services yet.'))
    const due=renewals.filter(({s})=>s.bill&&s.bill.payment!=='Paid')
    if(tab==='Invoices')return (due.length?section('Renewal invoices',list(due,({o,s})=>row(o,s.kind,'ReceiptText',
      s.bill.id,s.hostname+' · '+day(s.renewal),badge(s.bill.payment,3),cash(s.bill.total)))):'')+section('Paid invoices',list(invoices,o=>row(o,'invoice','ReceiptText',
      o.invoice.number,day(o.invoice.issued)+' · '+o.id,status(o),cash(o.total)),'Invoices appear after payment is confirmed.'))
    if(tab==='Payments')return section('Payment history',list(payments,({o,a})=>row(o,'order','Wallet',a.txn,
      day(a.created)+' · Attempt '+a.attempt,badge(a.state,a.state==='Paid'?4:0),cash(o.total)),'No payment attempts yet.'))
    if(tab==='Renewals')return section('Renewal schedule',`<p>Select a service to review your invoice, pay once with PayU or choose email and WhatsApp reminders. Dates use India time.</p>`+
      list(renewals,serviceRow,'Confirmed renewal dates will appear here.'))
    const metrics=[['ShoppingBag','Orders',orders.length,orders.filter(o=>o.payment==='Pending').length+' pending payment'],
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
    return `${examples}<div class="salesMetrics">${metrics.map(([icon,title,n,hint])=>
      `<article><span>${ico(icon)} ${title}</span><strong>${n}</strong><small>${esc(hint)}</small></article>`).join('')}</div>
      <div class="salesColumns">${section('Recent orders',list(orders.slice(0,4),orderRow,'No orders yet.'),'Orders')}
      ${section('Renewal reminders',list(reminders.slice(0,4),serviceRow,'No reminders due. View all to check your schedule.'),'Renewals')}</div>
      ${section('Your services',list(services,serviceRow,'Your hosting plans and domains will appear here.'))}
      ${open?`<p>${open} open service request${open===1?'':'s'}. Select the service to track progress.</p>`:''}`
  }
  function render(message=''){
    const {limited,orders,channel}=account
    const title=demo?'Sample account · Demo':limited?'Single order':channel==='live'?'Client account':'Client account · '+esc(channel)
    root.innerHTML=`<div id="salesDesk"><div class="salesLine salesHead"><div>
      <p class="eyebrow">${ico('ShieldCheck')} ${title}</p>
      <h1>${limited?'Order overview':'Client Dashboard'}</h1><p>${demo?esc(orders[0]?.name)+' · Changes stay in this tab.':limited?'Sign in for your full history and service controls.':wrap(orders[0]?.email)}</p></div>
      <div class="actions">${button('refresh','Refresh','RefreshCw','btn outline')}${links[0]}</div></div>
      <div class="salesLine salesNav"><nav aria-label="Client dashboard">${Object.entries(tabs).map(([key,icon])=>
        `<button data-tab="${key}" aria-pressed="${key===tab}">${ico(icon)} ${key}</button>`).join('')}</nav>
        ${button('exit',demo?'Exit demo':limited?'Sign in':'Sign out',limited?'LogIn':'LogOut')}</div>
      <div id="salesNotice" role="status">${esc(message)}</div><div class="portalError" role="alert"></div>
      ${content()}<div class="actions">${links[1]}</div>
      <dialog id="salesDialog" aria-labelledby="dialogTitle"></dialog></div>`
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
    return `<h3>Veehoster · ${esc(o.invoice.number)}</h3>
      <p>${o.channel!=='live'?'Sample invoice · No live payment · ':''}${day(o.invoice.issued)} · Paid in INR</p>
      ${o.email?'<p>Billed to '+esc(o.name)+' · '+esc(o.email)+'</p>':''}<p>Order ${esc(o.id)}</p>
      <ul>${o.lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
      <h3>Total paid · ${cash(o.total)}</h3><p>Transaction ${esc(o.attempts[0].txn)}</p>`
  }
  function setupView(o){
    return [o?.registrationJob,o?.setup].filter(Boolean).map(jobView).join('')
  }
  function jobView(j){
    const hosting=j.kind==='hosting'
    return `<div class="salesDetail"><div class="salesLine"><b>${j.kind==='registration'?'ResellerClub registration':hosting?(j.extension?'Hosting renewal':'WHM / cPanel setup'):'ResellerClub renewal'}</b>
      ${badge(j.state,j.state==='Completed'?4:j.state==='Review'?5:3)}</div>
      <p>${esc(j.host)} · ${esc(j.note)}</p>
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
      ${setupView(o)}<div class="salesDetail"><b>Payment timeline</b>
      ${o.attempts.map(a=>`<p>${day(a.created)} · Attempt ${a.attempt} · ${esc(a.state)}<br>
      ${esc(a.txn)}${a.provider?' · '+esc(a.provider):''}</p>`).join('')}</div>
      <div class="actions">${o.invoice?button('invoice','View invoice','ReceiptText','btn primary'):''}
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
    }else await refresh('',o.id,s.kind,demo&&result.payment==='Paid'?'Paid · Payment confirmed. '+(s.kind==='domain'?'Domain renewed for one year.':restoring?'Hosting reactivated for one year.':'Hosting renewed for one year.'):'Preview payment · '+result.payment)
  }
  function serviceView(o,s){
    const due=s.renewal&&s.renewal<dateKey(Date.now())
    const extension=account.orders.find(p=>p.setup?.kind===s.kind&&p.setup.extension&&p.setup.host===s.hostname&&
      (p.id===s.bill?.id||p.setup.renewal===s.renewal))
    const setup=s.kind==='hosting'?{setup:o.setup&&{...o.setup,renewal:extension?'':s.renewal}}:
      {registrationJob:o.registrationJob}
    const requests=o.requests.filter(r=>r.kind===s.kind)
    const actions=s.actions.filter(a=>!(s.bill&&a.startsWith('Renew')&&(!due||s.bill.latePayment))&&!requests.some(r=>r.action===a&&r.state==='Open'))
    const access=s.kind==='hosting'?(account.panel&&s.state==='Active'&&!due?
      `<a class="link" href="${esc(account.panel)}" target="_blank" rel="noopener noreferrer">Open cPanel ${ico('ArrowUpRight')}</a>`:links[2]):''
    return `<h3>${esc(s.label)}</h3><p>${esc(s.kind==='hosting'&&s.hostname?s.hostname+' · ':'')}${esc(s.term)} · ${esc(due&&s.state==='Active'?'Renewal overdue':s.state)}</p>
      <p>${s.renewal?'Renewal date · '+day(s.renewal):'Renewal date awaiting confirmation'}</p>
      <div class="actions">${button('order','View order','ShoppingBag')}${access}</div>
      ${account.limited?'<p>Sign in to manage this service.</p>':o.payment!=='Paid'?'<p>Service controls become available after payment.</p>':`
      ${setupView(extension)}${extension&&s.kind==='domain'?'':setupView(setup)}${billView(o,s)}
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
        ${button('download','Download invoice','FileDown','btn primary')}${button('order','View order','ShoppingBag')}</div>`:orderView(o)}
      <div class="portalError" role="alert"></div></div>`
    $('#salesClose').onclick=()=>dialog.close()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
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
      else if(action==='download')download(o.invoice.number+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.invoice.number)}</title><body>${invoice(o)}</body></html>`)
      else if(action==='billDownload')download(s.bill.id+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>Veehoster · ${esc(s.bill.id)}</title><body><h2>Veehoster</h2>${billSummary(o,s)}</body></html>`)
      else if(action==='Paid'||action==='Failed')run(()=>renew(o,s,action))
      else if(action==='billVerify')run(async()=>{
        await api('client-refresh',{id:s.bill.id})
        await refresh('',o.id,s.kind,'Payment status refreshed.')
      })
      else if(action==='calendar')calendar(o,s)
      else if(action==='verify')run(async()=>{
        await api('client-refresh',{id:o.id})
        await refresh('',o.id,'order','Payment status refreshed.')
      })
      else show(o,action)
    })
    dialog.querySelectorAll('form').forEach(form=>form.onsubmit=e=>{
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
          {action:data.action,details:data.details.trim(),consent:true})})
        await refresh('',o.id,view,reminder?'Reminder saved.':demo?'Sample request saved.':'Request sent for review.')
      })
    })
  }
  async function refresh(message='',id,view,detail){
    account=await api('client-dashboard',ticket?{ticket}:{})
    if(!account.limited)ticket=''
    const visible=$('dialog[open]')
    render(message)
    const order=id&&account.orders.find(o=>o.id===id)
    if(visible&&order)show(order,view,detail)
  }
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b || b.closest('dialog') || busy)return
    if(b.dataset.tab){tab=b.dataset.tab;render();$('.salesNav [aria-pressed=true]').focus({preventScroll:true})}
    if(b.dataset.order)show(account.orders.find(o=>o.id===b.dataset.order),b.dataset.view)
    if(b.dataset.do==='refresh')run(()=>refresh('Dashboard refreshed.'))
    if(b.dataset.do==='exit')run(async()=>{
      if(demo){location.assign(location.pathname);return}
      if(!account.limited)await api('client-logout')
      try{sessionStorage.removeItem('vee.checkout.v33')}catch{}
      signIn()
    })
  }
  window.addEventListener('pageshow',e=>{if(e.persisted&&!demo)location.reload()})
  run(async()=>{
    try{await refresh()}catch(err){signIn();if(err.status!==401)throw err}
  })
})()
