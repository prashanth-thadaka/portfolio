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
