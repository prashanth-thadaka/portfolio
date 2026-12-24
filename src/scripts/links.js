  async function partnerTools(node,user){
    try{
      const {clicks,orders,minimum}=await api('partner-links')
      const url=new URL('/',location.origin)
      url.searchParams.set('ref',user.id)
      const approved=orders.filter(r=>r.state==='Approved').reduce((n,r)=>n+r.commission,0)
      node.innerHTML=`<section class="salesBox"><h2>Referral link</h2><p>${clicks} clicks · ${orders.length} paid orders · ${clicks?(orders.length*100/clicks).toFixed(1)+'% conversion':'No clicks yet'}</p>
        <label>Share only with permission and disclose your commission<input readonly value="${esc(url.href)}"></label>
        <div class="actions"><button class="link" data-copy>Copy link</button><a class="link" download="Veehoster-referral.txt">Download referral kit</a></div>
        <p>Eligible · ${money(approved)} · Minimum ${money(minimum)}</p>
        <button class="btn outline" ${approved<minimum?'disabled':''} data-request>Request payout</button>
        <p role="status"></p><details><summary>Link commission history</summary>${orders.map(r=>'<p>'+date(r.recorded)+' · '+esc(r.state)+' · '+money(r.commission)+'</p>').join('')||'<p>No paid referrals yet.</p>'}</details></section>`
      const out=node.querySelector('[role=status]')
      node.querySelector('a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(
        'Veehoster partner guide\nShare individually with permission. Never send bulk messages. Use current published rates only.\n\nExplore hosting, domain registration and website design with Veehoster. I may receive a commission if you purchase through this link.\n'+url.href)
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
