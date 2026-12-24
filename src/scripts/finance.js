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
