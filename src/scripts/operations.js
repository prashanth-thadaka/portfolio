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
      node.innerHTML=`<p role="status">${esc(notice)}</p><div class="salesColumns"><div>${box('Today’s priorities',tasks)}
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
