// Isolated browser fixture. Never mix sample customers with the site's API or payment sessions.
if(new URLSearchParams(location.search).get('demo')==='1' || location.protocol==='file:'){
  demo=true
  const fixtureKey='vee.dashboard.demo.v34'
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
  const fixture={channel:'preview',limited:false,orders:records}
  try{const saved=JSON.parse(sessionStorage.getItem(fixtureKey));if(saved?.orders)fixture.orders=saved.orders}catch{}
  sampleApi=async(op,data)=>{
    if(op==='client-dashboard')return fixture
    const order=fixture.orders.find(o=>o.id===data.id)
    const service=order?.services.find(s=>s.kind===data.kind)
    if(op==='client-reminder')service.notice=data.days
    if(op==='client-request'){
      if(order.requests.some(r=>r.action===data.action))throw Error('This demo request is already open.')
      order.requests.unshift({...data,id:'S-DEMO'+Date.now().toString().slice(-6),created:Date.now(),state:'Open'})
    }
    try{sessionStorage.setItem(fixtureKey,JSON.stringify(fixture))}catch{}
    return {ok:true}
  }
}
