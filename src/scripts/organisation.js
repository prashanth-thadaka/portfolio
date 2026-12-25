const orgDate=v=>new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})
const orgList=(items,render)=>items.map(render).join('')||'<p>No records yet.</p>'
const orgOptions=items=>items.map(x=>'<option>'+esc(x)+'</option>').join('')
const orgSubmit=caption=>'<button class="btn outline">'+caption+'</button><p role="alert"></p>'
function orgFile(title,body,type='text/plain'){
  const a=document.createElement('a')
  a.download=title.replace(/[^\w.-]/g,'-')
  a.href=URL.createObjectURL(new Blob([body],{type}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function orgCSV(title,rows){
  const cell=x=>'"'+(/^[\s]*[=+@-]/.test(String(x))?"'":'')+String(x??'').replaceAll('"','""')+'"'
  orgFile(title+'.csv',rows.map(row=>row.map(cell).join(',')).join('\r\n'),'text/csv')
}
async function memberView(node,send,grant='',note=''){
  const ask=data=>send('client-team',{grant,...data})
  node.textContent='Loading access and documents…'
  try{
    const d=await ask({})
    if(!node.isConnected)return
    const p=d.preferences
    node.innerHTML=`<p role="status">${esc(note)}</p><div class="salesColumns"><div><section class="salesBox"><h2>${esc(d.role)}</h2>
    ${grant?`<button class="link" data-workspace="">My account</button>
      ${orgList(d.sites,s=>`<p>${esc(s.hostname)} · ${esc(s.status)} · SSL ${esc(s.ssl)}</p>`)}
      ${d.orders.length?`<form data-action="request"><label>Order<select name="lead">${orgOptions(d.orders.map(o=>o.id))}</select></label>
      <label>Request a staff review<textarea required minlength="5" maxlength="400" name="details"></textarea></label><p>No passwords or payment details. Changes require staff verification.</p>${orgSubmit('Submit request')}</form>`:''}`:
      `<details><summary>Invite a team member</summary>
      <p>Managers can request changes within their role. Viewers see managed website status only. Invitations last 24 hours.</p>
      <form data-action="invite"><label>Verified account email<input type="email" required name="email"></label>
      <label>Access<select name="role">${orgOptions(d.roles)}</select></label>
      <label>Days from invitation<select name="days">${orgOptions([1,7,30,90])}</select></label>${orgSubmit('Create invitation code')}</form></details>
      ${d.grants.map(g=>`<form data-action="revoke"><input type="hidden" value="${esc(g.id)}" name="id">
        <p>${esc(g.address)} · ${esc(g.role)} · ${g.accepted?'Active until':Date.now()>g.invited+86400000?'Invitation expired':'Invite until'} ${orgDate(g.accepted?g.expires:g.invited+86400000)}</p>
        <label><input type="checkbox" required> Confirm removal</label>${orgSubmit('Revoke access')}</form>`).join('')}
      <details><summary>Accept an invitation</summary><form data-action="accept"><label>Single-use code<input required autocomplete="off" name="secret" maxlength="48"></label>${orgSubmit('Accept invitation')}</form></details>
      ${d.shared.map(g=>`<button class="link" data-workspace="${esc(g.id)}">${esc(g.email)} · ${esc(g.role)}</button>`).join('')}
      <details><summary>Delivery preferences</summary><p>Choose permitted hours in IST. Individual billing subscriptions and opt-outs still apply. Sign-in codes are separate.</p>
      <form data-action="preferences"><label>Start hour<input type="number" name="start" min="9" max="17" required value="${p?.start_hour??9}"></label>
      <label>End hour<input type="number" name="end" min="10" max="18" required value="${p?.end_hour??18}"></label>
      <label><input type="checkbox" name="mute" ${p?.mute_sales?'checked':''}> Pause sales follow-ups</label>${orgSubmit('Save preferences')}</form></details>
      <details><summary>Access history</summary>${orgList(d.history,h=>'<p>'+esc(h.action)+' · '+orgDate(h.recorded)+'</p>')}</details>`}
    </section></div><div><section class="salesBox"><h2>Document centre</h2>
      ${orgList(d.docs,r=>`<div class="vhPost"><b>${esc(r.title)} · v${r.version}</b><p>${esc(r.category)} · ${orgDate(r.recorded)}</p>
        <button class="link" data-document="${esc(r.id)}">Download copy</button></div>`)}
      <p role="alert" data-doc-error></p>
      ${grant?'':'<div class="actions"><button class="link" data-tab="Projects">Design files and approvals</button><button class="link" data-tab="Invoices">Invoice PDFs</button></div>'}
      ${d.invoices.length?'<h3>Invoices and service terms</h3>'+d.invoices.map((r,i)=>`<div class="vhPost"><p>${esc(r.lead)} · ${esc(r.payment)} · ₹${r.total/100}</p>
        <button class="link" data-record="${i}">Download order record</button>
        ${r.edition?`<details><summary>Accepted ${esc(r.edition)} · ${orgDate(r.created)}</summary>${JSON.parse(r.summary).map(([k,v])=>'<p>'+esc(k)+' · '+esc(v)+'</p>').join('')}</details>`:''}</div>`).join(''):''}
    </section></div></div>`
    node.querySelectorAll('[data-workspace]').forEach(b=>b.onclick=()=>memberView(node,send,b.dataset.workspace))
    node.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>{
      const r=d.invoices[b.dataset.record]
      orgFile(r.lead+'.txt',['Veehoster order record',r.lead,orgDate(r.created),r.payment,'INR '+r.total/100,r.number?'Invoice VH-'+String(r.number).padStart(6,'0'):'',r.edition,...JSON.parse(r.summary||'[]').map(a=>a.join(' · '))].join('\n'))
    })
    node.querySelectorAll('[data-document]').forEach(b=>b.onclick=async()=>{
      try{const r=await ask({action:'download',id:b.dataset.document});orgFile(r.title+'-v'+r.version+'.txt',r.body)}
      catch(err){node.querySelector('[data-doc-error]').textContent=err.message}
    })
    for(const f of node.querySelectorAll('form'))f.onsubmit=async e=>{
      e.preventDefault()
      const fields=Object.fromEntries(new FormData(f)),button=f.querySelector('button')
      button.disabled=true
      try{
        const result=await ask({...fields,action:f.dataset.action,mute:!!fields.mute,start:+fields.start,end:+fields.end,days:+fields.days})
        await memberView(node,send,grant,result.secret?'Share privately with the intended recipient. This code is shown once. '+result.secret:result.ref?'Request created · '+result.ref:'Changes saved.')
      }catch(error){button.disabled=false;f.querySelector('[role=alert]').textContent=error.message}
    }
  }catch(error){node.textContent=error.message}
}
async function documentEditor(node,send,account){
  try{
    const {documents,categories}=await send('crm-documents',{account})
    node.innerHTML=`<details><summary>Publish account documents</summary>
    <p>Publish approved plain text only. Use the same title and category for a new version. Existing copies remain available.</p>
    ${orgList(documents,r=>'<p>'+esc(r.category)+' · '+esc(r.title)+' · v'+r.version+'</p>')}
    <form><label>Title<input name="title" required maxlength="90"></label><label>Category<select name="category">${orgOptions(categories)}</select></label>
    <label>Document text<textarea name="body" required maxlength="3200" rows="8"></textarea></label>
    <label><input type="checkbox" required> Approved for this customer and their authorised managers</label>${orgSubmit('Publish version')}</form></details>`
    const f=node.querySelector('form')
    f.onsubmit=async e=>{
      e.preventDefault()
      const data=Object.fromEntries(new FormData(f))
      const version=Math.max(0,...documents.filter(r=>r.title===data.title).map(r=>r.version))
      try{await send('crm-documents',{account,action:'publish',...data,version,confirm:true});await documentEditor(node,send,account);node.querySelector('details').open=true}
      catch(err){f.querySelector('[role=alert]').textContent=err.message}
    }
  }catch(error){node.textContent=error.message}
}
async function healthPanel(node,send,client,account,message=''){
  const api=data=>send(client?'client-monitor':'crm-monitor',{account,...data})
  try{
    const {sites}=await api({})
    const until=new Date(Date.now()+30*86400000).toISOString().slice(0,10)
    node.innerHTML=`<h2>Website health</h2><p role="status">${esc(message)}</p>${orgList(sites,(s,i)=>{
      const h=s.report?.health
      const stale=!h||Date.now()-h.observed>3600000
      const attention=h&&(h.status!=='Online'||h.dns!=='Matched'||h.broken||h.ms>2500||!h.domain||!h.ssl||h.domain<=until||h.ssl<=until||!h.backup||Date.parse(h.backup)<Date.now()-7*86400000)
      return `<details><summary>${esc(s.hostname)} · ${!s.current?'Verification required':!s.consent?'Monitoring off':stale?'No recent report':attention||s.capacity&&s.used>=s.capacity*.8?'Attention':'Healthy'}</summary>
      <p>Provider · ${esc(s.report?.provider||'No deployment data')} · Last check ${s.checked?orgDate(s.checked):'pending'}</p>
      ${h?`<p>${esc(h.status)} · ${h.ms} ms · DNS ${esc(h.dns)} · ${h.broken} broken internal links</p>
      <p>SSL expiry ${h.ssl||'unknown'} · Domain expiry ${h.domain||'unknown'} · Last backup ${h.backup||'unknown'} · Reported ${orgDate(h.observed)}</p>`:''}
      ${client&&!s.current?'<p>Ask support to verify this domain first.</p>':
      `<form data-site="${i}">${!client&&!s.current?'<label>Private ownership check reference<input required name="proof" maxlength="80"></label>':''}
      <label><input type="checkbox" required> ${client?s.consent?'Stop checks and clear the report':'Allow hourly read-only checks on this website':!s.current?'I verified the domain, provider and project':s.consent?'Read the authorised report only':'Awaiting customer consent'}</label>
      ${!client&&s.current&&!s.consent?'':orgSubmit(client?s.consent?'Stop monitoring':'Enable monitoring':s.current?'Check connection and refresh':'Record verification')}</form>`}</details>`
    })}`
    for(const f of node.querySelectorAll('form'))f.onsubmit=async e=>{
      e.preventDefault()
      const s=sites[f.dataset.site]
      try{
        const result=await api({hostname:s.hostname,verified:s.verified,provider:s.provider,project:s.project,confirm:true,proof:f.elements.proof?.value,
          action:client?s.consent?'disable':'enable':s.current?'check':'verify'})
        await healthPanel(node,send,client,account,result.partial?'Partial or unavailable report. Review connections.':'Updated '+s.hostname)
      }catch(error){f.querySelector('[role=alert]').textContent=error.message}
    }
  }catch(error){node.textContent=error.message}
}
function inventoryTools(node,customers,sites,rows,today){
  const search=node.querySelector('[data-find]')
  search.parentNode.insertAdjacentHTML('afterend',`<div class="actions"><label>Inventory<select data-filter>${orgOptions(['All','Renewals due','Maintenance due','Low capacity','Offline'])}</select></label>
    <label>Sort by<select data-sort>${orgOptions(['Renewal','Hostname','Margin'])}</select></label>
    <button type="button" class="link" data-export>Export filtered CSV</button></div><p role="status" data-count></p>
    <div class="actions"><button class="link" data-prev>Previous</button><button class="link" data-next>Next</button></div>`)
  const filter=node.querySelector('[data-filter]'),sort=node.querySelector('[data-sort]')
  const prev=node.querySelector('[data-prev]'),next=node.querySelector('[data-next]')
  let page=0,filtered=[]
  try{const saved=JSON.parse(sessionStorage.getItem('vh.inventory.view'));if(saved){filter.selectedIndex=saved[0];sort.selectedIndex=saved[1]}}catch{}
  const render=()=>{
    const query=search.value.trim().toLowerCase()
    const match=r=>[r.email,r.name,r.company,r.hostname,r.provider].join(' ').toLowerCase().includes(query)
    const clients=new Set(customers.filter(match).map(c=>c.id))
    const index=filter.selectedIndex
    filtered=sites.filter(s=>(clients.has(s.account)||match(s))&&[true,s.renewal<=today,s.maintenance<=today,s.capacity&&s.used>=s.capacity*.8,s.status==='Offline'][index])
    filtered.sort((a,b)=>sort.selectedIndex===2?(b.price-b.cost)-(a.price-a.cost):sort.selectedIndex===1?a.hostname.localeCompare(b.hostname):a.renewal.localeCompare(b.renewal))
    const owners=new Set(filtered.map(s=>s.account))
    const selected=customers.filter(c=>owners.has(c.id)||!index&&clients.has(c.id))
    const max=Math.max(1,Math.ceil(Math.max(filtered.length,selected.length)/10))
    page=Math.min(page,max-1)
    for(const b of rows)b.hidden=true
    for(const c of selected.slice(page*10,page*10+10))rows[customers.indexOf(c)].hidden=false
    for(const s of filtered.slice(page*10,page*10+10)){
      const b=rows[customers.length+sites.indexOf(s)]
      b.hidden=false;b.parentNode.append(b)
    }
    node.querySelector('[data-count]').textContent=selected.length+' customers · '+filtered.length+' websites · Page '+(page+1)+' of '+max
    prev.disabled=!page;next.disabled=page+1>=max
    try{sessionStorage.setItem('vh.inventory.view',JSON.stringify([index,sort.selectedIndex]))}catch{}
  }
  search.oninput=filter.onchange=sort.onchange=()=>{page=0;render()}
  prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()}
  node.querySelector('[data-export]').onclick=()=>orgCSV('website-inventory',[['Domain','Provider','Status','Renewal','Monthly cost INR','Monthly price INR'],...filtered.map(s=>[s.hostname,s.provider,s.status,s.renewal,s.cost/100,s.price/100])])
  render()
}
