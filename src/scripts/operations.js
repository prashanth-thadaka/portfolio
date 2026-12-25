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
