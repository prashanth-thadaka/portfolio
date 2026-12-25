  async function partnerTools(node,user){
    try{
      const {clicks,orders,minimum,campaigns=[]}=await api('partner-links')
      const url=new URL('/',location.origin)
      url.searchParams.set('ref',user.id)
      const approved=orders.filter(r=>r.state==='Approved').reduce((n,r)=>n+r.commission,0)
      node.innerHTML=`<section class="salesBox"><h2>Referral link</h2><p>${clicks} clicks · ${orders.length} paid orders · ${clicks?(orders.length*100/clicks).toFixed(1)+'% conversion':'No clicks yet'}</p>
        <label>Share only with permission and disclose your commission<input readonly value="${esc(url.href)}"></label>
        <label>Campaign (optional)<input data-campaign maxlength="30" placeholder="school-launch"></label>
        <div class="actions"><button class="link" data-copy>Copy link</button><a class="link" download="Veehoster-referral.txt">Download referral kit</a></div>
        <details><summary>Campaigns and commissions</summary>
          <p>Commission applies to eligible first paid purchases. Refunds and credits can place earnings on hold. Approved balances count toward withdrawals.</p>
          ${campaigns.map(c=>{const n=orders.filter(r=>r.campaign===c.campaign).length
            return `<p>${esc(c.campaign)} · ${c.clicks} clicks · ${n} orders · ${(100*n/c.clicks).toFixed(1)}%</p>`}).join('')}
          ${['Pending','On hold','Approved','Requested','Paid','Rejected'].map(s=>'<p>'+s+' · '+money(orders.filter(o=>o.state===s).reduce((a,r)=>a+r.commission,0))+'</p>').join('')}
          <button class="link" data-statement>Download commission statement</button>
          ${orders.map((r,i)=>`<details><summary>${esc(r.lead)} · ${esc(r.state)} · ${money(r.commission)}</summary>
            ${r.question?'<p>'+esc(r.question)+'</p><p>'+esc(r.answer||'Awaiting review')+'</p>':
            `<form data-question="${i}"><label>Ask about this commission<input name="question" maxlength="240" required></label><button class="link">Submit for review</button></form>`}</details>`).join('')}
        </details>
        <p>Eligible · ${money(approved)} · Minimum ${money(minimum)}</p>
        <button class="btn outline" ${approved<minimum?'disabled':''} data-request>Request payout</button>
        <p role="status"></p><details><summary>Link commission history</summary>${orders.map(r=>'<p>'+date(r.recorded)+' · '+esc(r.state)+' · '+money(r.commission)+'</p>').join('')||'<p>No paid referrals yet.</p>'}</details></section>`
      const out=node.querySelector('[role=status]')
      node.querySelector('[data-statement]').onclick=()=>orgCSV('commissions',[['Order','Campaign','Date','Status','Commission INR'],...orders.map(r=>[r.lead,r.campaign,date(r.recorded),r.state,r.commission/100])])
      for(const f of node.querySelectorAll('[data-question]'))f.onsubmit=async e=>{
        e.preventDefault()
        try{await api('partner-links',{action:'question',id:orders[f.dataset.question].lead,question:f.elements.question.value.trim()});await partnerTools(node,user)}
        catch(err){out.textContent=err.message}
      }
      const updateKit=()=>{node.querySelector('a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(
        'Veehoster partner guide\nShare individually with permission. Never send bulk messages. Use current published rates only.\n\nExplore hosting, domain registration and website design with Veehoster. I may receive a commission if you purchase through this link.\n'+url.href)
      }
      updateKit()
      node.querySelector('[data-campaign]').oninput=e=>{
        const campaign=e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g,'').replace(/^[-_]+/,'')
        e.target.value=campaign
        if(campaign)url.searchParams.set('campaign',campaign)
        else url.searchParams.delete('campaign')
        node.querySelector('input[readonly]').value=url.href
        updateKit()
      }
      node.querySelector('[data-copy]').onclick=async()=>{
        try{await navigator.clipboard.writeText(url.href);out.textContent='Copied.'}
        catch{node.querySelector('input').select();out.textContent='Copy the selected link.'}
      }
      node.querySelector('[data-request]').onclick=async e=>{
        e.currentTarget.disabled=true
        try{await api('partner-links',{action:'request'});await partnerTools(node,user)}
        catch(error){out.textContent=error.message}
      }
    }catch(error){node.textContent=error.message}
  }
