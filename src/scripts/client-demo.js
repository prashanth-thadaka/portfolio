// Isolated browser fixture. Never mix sample customers with the site's API or payment sessions.
if(demoRoute || new URLSearchParams(location.search).get('demo')==='1' || location.protocol==='file:'){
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
          ['Renew hosting','Change plan','Hosting support','Website migration','WordPress assistance','Business email setup','SSL assistance','DNS assistance']:['Renew domain','Change nameservers','Domain support']}))}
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
  const fixture={targets:{ns:['ns1.example.test','ns2.example.test']},channel:'preview',limited:false,orders:records}
  try{const saved=JSON.parse(sessionStorage.getItem(fixtureKey));if(saved?.orders)fixture.orders=saved.orders}catch{}
  function save(response){
    try{sessionStorage.setItem(fixtureKey,JSON.stringify(fixture))}catch{}
    return response
  }
  sampleApi=async(op,data)=>{
    if(op==='client-dashboard'){
      for(const o of fixture.orders)for(const s of o.services)if(s.kind==='hosting')
        s.actions=[...new Set([...s.actions,'Website migration','WordPress assistance','Business email setup','SSL assistance','DNS assistance'])]
      return fixture
    }
    if(op==='client-inbox'){
      fixture.inbox={...fixture.inbox,...data}
      return save({ok:true})
    }
    if(op==='client-tickets'||op==='client-ticket'){
      const tickets=fixture.orders.flatMap(o=>o.requests.map(t=>({...t,lead:o.id,version:t.version||0})))
      if(op==='client-tickets')return {tickets,staff:[]}
      const t=fixture.orders.flatMap(o=>o.requests).find(t=>t.id===data.request)
      if(!data.action)return {posts:t.posts||[],version:t.version||0}
      if(data.action==='Reply'&&!data.body.trim())throw Error('Write your reply.')
      t.version=(t.version||0)+1
      ;(t.posts||=[]).push({author:'Customer',kind:data.action,body:data.body,attachment:data.attachment,created:Date.now()})
      if(data.action==='Rate')t.rating=data.rating
      if(data.action==='Reopen')t.state='Open'
      return save({ok:true})
    }
    const order=fixture.orders.find(o=>o.id===data.id)
    const service=order?.services.find(s=>s.kind===data.kind)
    if(op==='client-setup'&&service){
      const now=Date.now()
      const result=data.task==='check'?{...service.progress,checked:now,dns:'Matched',ssl:'Installed',expires:now+90*86400000,
        google:['ns1.example.test','ns2.example.test'],cloudflare:['ns1.example.test','ns2.example.test'],type:2}:setupChange(order,service,data.task,data.value,now)
      if(!result||!setupState(order,service,now).active)throw Error('Check your setup steps.')
      service.progress=result
      service.setupVersion=(service.setupVersion||0)+1
      return save({ok:true})
    }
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
        term:'monthly',state:'Active',notice:30,renewal,phoneHint:'0142',actions:['Renew hosting','Change plan','Hosting support','Website migration','WordPress assistance','Business email setup','SSL assistance','DNS assistance']})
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
