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
