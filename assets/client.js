;(() => {
  const root=document.querySelector('#portalContent'), $=s=>root.querySelector(s)
  const icons=document.querySelector('#clientIcons').content
  const ico=name=>icons.querySelector(`[data-icon="${name}"]`).innerHTML
  const links=Array.from(document.querySelector('#clientLinks').content.querySelectorAll('a'),a=>a.outerHTML)
  const esc=value=>String(value??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
  const dateKey=ms=>new Date(ms+19800000).toISOString().slice(0,10)
  const day=value=>new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
  const cash=n=>(n/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:n%100?2:0})
  const tabs={Overview:'LayoutDashboard',Orders:'ShoppingBag',Hosting:'Server',Domains:'Globe',Invoices:'ReceiptText',Payments:'Wallet',Renewals:'CalendarClock'}
  let demo=false,sampleApi,account,tab='Overview',ticket='',busy=false
  const topic=new URLSearchParams(location.search).get('help')
  const helpTopic=['start','hosting','domain','wordpress','email','ssl','billing','migration','security'].includes(topic)?topic:''
  const landing=helpTopic?'Tickets':new URLSearchParams(location.search).get('renewals')==='1'?'Renewals':'Overview'
  tab=landing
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

// Both dashboards use the same workflow. Server responses restrict actions and data to the signed-in role.
async function careView(node,send,client,id='',message='',orders=[]){
  const api=data=>send(client?'client-care':'crm-care',{...data,account:id})
  const cash=n=>(n/100).toLocaleString('en-IN',{style:'currency',currency:'INR'})
  const date=t=>new Date(t).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})
  const list=(rows,format)=>rows.map(r=>'<p>'+esc(format(r))+'</p>').join('')||'<p>No records yet.</p>'
  const box=(title,body)=>'<section class="salesBox"><h2>'+esc(title)+'</h2>'+body+'</section>'
  const field=(name,title,value='',type='text',extra='required')=>`<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
  const pick=(name,title,items,selected)=>`<label>${title}<select name="${name}">${items.map(v=>`<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
  const confirm=title=>`<label><input type="checkbox" required> ${title}</label>`
  const submit=label=>`<button class="btn outline">${label}</button><p role="alert"></p>`
  const warning=s=>s.capacity&&s.used>=s.capacity*.8?' · At least 80% of storage used':''
  node.textContent='Loading websites and services…'
  try{
    const d=await api({})
    if(!node.isConnected)return
    if(!client&&!id){
      const sites=d.inventory.filter(s=>s.status!=='Retired')
      const total=k=>sites.reduce((n,r)=>n+r[k],0)
      const today=new Date(Date.now()+19800000).toISOString().slice(0,10)
      node.innerHTML=box('Customers',`<label>Find by name, email, domain or provider<input type="search" data-find></label>
        ${d.customers.map(c=>`<button class="salesRow" data-account="${esc(c.id)}"><span>${esc(c.name||c.email)}<small>${esc(c.company||c.email)}</small></span><span>${c.sites} sites</span></button>`).join('')||'<p>No registered customers.</p>'}`)+
        box('Hosting inventory',`<p>${sites.length} sites · Monthly cost ${cash(total('cost'))} · Revenue ${cash(total('price'))} · Gross margin ${cash(total('price')-total('cost'))}</p>
        ${sites.map(s=>`<button class="salesRow" data-account="${esc(s.account)}"><span>${esc(s.hostname)}<small>${esc(s.provider)} · ${esc(s.status)}${warning(s)} · SSL ${esc(s.ssl)}</small></span><span>${s.renewal<=today?'Renewal due':'Renews'} ${esc(s.renewal)}<small>${s.maintenance<=today?'Maintenance due':'Maintenance'} ${esc(s.maintenance)}</small></span></button>`).join('')}`)
      const rows=node.querySelectorAll('[data-account]')
      rows.forEach(b=>b.onclick=()=>careView(node,send,false,b.dataset.account))
      inventoryTools(node,d.customers,sites,rows,today)
      return
    }
    const siteForm=s=>`<details><summary>${esc(s.hostname||'Add a managed website')}</summary>
      <form data-care="site" data-version="${s.revision||0}"><div class="fields">
      ${field('hostname','Root domain',s.hostname,'text',s.hostname?'readonly':'required')}
      ${pick('provider','Provider',d.providers,s.provider)}${field('project','Project reference · no credentials',s.project)}
      ${pick('status','Deployment',['Pending','Online','Maintenance','Degraded','Offline','Retired'],s.status)}
      ${pick('ssl','SSL',['Unknown','Valid','Expiring','Expired'],s.ssl)}${field('php','PHP version if applicable',s.php,'text','maxlength="18"')}
      ${field('used','Storage used · MB',s.used,'number')}${field('capacity','Limit · MB, 0 if unknown',s.capacity,'number')}
      ${['cost','price'].map(k=>field(k,k==='cost'?'Monthly cost · INR':'Monthly price · INR',(s[k]??0)/100,'number','required min="0" step="0.01"')).join('')}
      ${field('renewal','Renewal',s.renewal,'date')}${field('maintenance','Next maintenance',s.maintenance,'date')}
      ${field('confirm','Repeat domain to confirm')}</div>${submit('Save website')}
      ${s.hostname&&d.sync?'<button class="link" name="sync">Read provider status</button>':''}</form></details>`
    const summary=client?'':box(d.account.name||d.account.email,`<button type="button" class="link" data-back>All customers</button>
      <p>${esc(d.account.email)} · ${esc(d.account.company)}</p>
      <p>Collected ${cash(d.orders.filter(o=>o.payment==='Paid').reduce((n,o)=>n+o.total,0))} before refunds</p>`)+
      box('Orders and invoices',list(d.orders,o=>[o.id,o.number?'Invoice VH-'+String(o.number).padStart(6,'0'):'',o.payment,cash(o.total),o.fulfillment,o.payment==='Paid'&&o.contribution!=null?'Estimated contribution '+cash(o.contribution):''].filter(Boolean).join(' · ')))+
      box('Services',list(d.services,s=>[s.lead,s.kind,s.hostname,s.renewal].join(' · ')))+
      box('Support and projects',list(d.tickets,t=>[t.id,t.department,t.action,t.state].join(' · '))+list(d.projects,p=>[p.lead,p.event,date(p.recorded),p.deadline].join(' · ')))+
      box('Communication and account activity',list(d.messages,m=>[date(m.updated),m.channel,m.template,m.state].join(' · '))+list(d.activity,a=>date(a.recorded)+' · '+a.action))
    const inventory=box('Managed websites',d.sites.map(s=>`<div class="vhPost"><b>${esc(s.hostname)}</b><p>${esc(s.status)} · SSL ${esc(s.ssl)} ${s.php?' · PHP '+esc(s.php):''} · Updated ${date(s.updated)}</p>
      <p>Storage ${s.used} MB${s.capacity?' / '+s.capacity+' MB':''}${warning(s)} · Maintenance ${esc(s.maintenance)}</p>
      ${client?'':`<p>${esc(s.provider)} · Monthly margin ${cash(s.price-s.cost)}</p>${siteForm(s)}`}</div>`).join('')+(client?'<p>Use Hosting for cPanel, backups and changes. Contact support if a website is missing.</p>':siteForm({})))
    const domains=orders.flatMap(o=>o.payment==='Paid'?o.services.filter(s=>s.kind==='domain'&&s.renewal).map(s=>({id:o.id,label:s.hostname+' · '+s.renewal})):[])
    const bulk=!domains.length?'':box('Domain renewal review',`<form data-care="renewals">${domains.map(s=>`<label><input type="checkbox" name="domain" value="${esc(s.id)}"> ${esc(s.label)}</label>`).join('')}
      ${confirm('Request a renewal review for the selected domains. Pay individual invoices separately.') }${submit('Request review')}</form>`)
    const migration=box('Website migrations',d.moves.map((m,i)=>`<details ${m.stage!=='Start'||m.requested?'open':''}>
      <summary>${esc(m.lead)} · ${esc(m.stage==='Start'&&m.requested?'Complete migration brief':m.stage)}</summary>
      ${m.sites.length?'<p>Additional sites for setup review · '+esc(m.sites.join(', '))+'</p>':''}
      ${m.history.map(h=>`<div class="vhPost"><b>${esc(h.stage)} · ${date(h.recorded)}</b><p>${esc(h.details)} ${esc(h.slot)}</p>
      ${h.preview?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(h.preview)}">Review preview</a>`:''}</div>`).join('')}
      ${client&&m.stage==='Eligible'&&d.vault?`<button type="button" class="link" data-vault="${i}">Open secure credential handoff</button><p role="alert"></p>`:''}
      ${m.choices.length?`<form data-care="move" data-index="${i}">
      ${pick('stage','Record next step',m.choices)}
      ${m.choices.includes('Scheduled')?field('slot','Scheduled date · IST','','date'):''}
      ${m.choices.includes('Preview ready')?field('preview','HTTPS preview address','','url'):''}
      <label>${m.choices.includes('Assessment requested')?'Current host, site platform, size, database and email needs':m.choices.includes('Scheduled')?'Time window, backup and rollback plan':m.stage==='Approved'?'DNS and email records checked, TTL and recovery plan':m.stage==='DNS switched'?'Website, forms, database, SSL and email checks or rollback reason':'Details and decision'}
      <textarea name="details" minlength="5" maxlength="650" required></textarea></label>
      <p>Never enter passwords or transfer codes. Arrange temporary access through a verified private handoff. Preserve existing DNS and email until the preview is approved.</p>
      ${confirm('I confirm this step. Recording it does not change DNS or move any files.')}${submit('Record step')}</form>`:m.stage==='Verified'?'<p>Migration complete.</p>':'<p>Waiting for the next authorised update.</p>'}</details>`).join('')||'<p>Available for paid hosting orders.</p>')
    node.innerHTML='<p role="status">'+esc(message)+'</p><div class="salesColumns"><div>'+(client?inventory:summary)+'</div><div>'+(!client?inventory:bulk)+migration+'</div></div>'
    const health=document.createElement('section')
    health.className='salesBox'
    node.querySelector('.salesColumns>div:last-child').prepend(health)
    healthPanel(health,send,client,id)
    if(!client){
      const docs=document.createElement('section')
      docs.className='salesBox'
      node.querySelector('.salesColumns>div').append(docs)
      documentEditor(docs,send,id)
    }
    const back=node.querySelector('[data-back]')
    if(back)back.onclick=()=>careView(node,send,false)
    node.querySelectorAll('[data-vault]').forEach(b=>b.onclick=async()=>{
      const m=d.moves[b.dataset.vault]
      try{const {url}=await api({action:'vault',lead:m.lead,revision:m.revision,confirm:true});location.assign(url)}
      catch(e){b.nextElementSibling.textContent=e.message}
    })
    for(const f of node.querySelectorAll('[data-care]'))f.onsubmit=async e=>{
      e.preventDefault()
      const data={...Object.fromEntries(new FormData(f)),action:f.dataset.care}
      if(data.action==='site'){
        data.revision=Number(f.dataset.version)
        for(const k of ['used','capacity','cost','price'])data[k]=Math.round(Number(data[k])*(k==='cost'||k==='price'?100:1))
        if(e.submitter?.name==='sync')data.action='sync'
      }else{
        data.confirm=true
        if(data.action==='move'){
          const m=d.moves[f.dataset.index]
          data.lead=m.lead;data.revision=m.revision
          if(data.preview)try{data.preview=new URL(data.preview).href}catch{}
        }else data.leads=new FormData(f).getAll('domain')
      }
      if(e.submitter)e.submitter.disabled=true
      try{
        const result=await api(data)
        await careView(node,send,client,id,result.created==null?'Update recorded.':result.created+' new renewal requests. Check Tickets for existing requests.',orders)
      }catch(error){f.querySelector('[role=alert]').textContent=error.message;if(e.submitter)e.submitter.disabled=false}
    }
  }catch(error){node.textContent=error.message}
}

  // Shared owner, support and client controls. The server authorises each subject and action.
  async function filePanel(node,send,prefix,scope,subject){
    const apiFile=fields=>send(prefix+'files',{scope,subject,...fields})
    try{
      const {ready,files}=await apiFile({})
      if(!node.isConnected)return
      node.innerHTML=`<details><summary>Private attachments · ${files.length}</summary>
        <p>Shared with the customer and authorised staff. Remove secrets and personal information first.</p>
        ${files.map(f=>`<div class="vhPost"><b>${esc(f.label)}</b><div class="actions"><button type="button" class="link" data-get="${f.id}">Download</button>
        <button type="button" class="link" data-remove="${f.id}">Remove</button></div></div>`).join('')}
        ${ready?'<label>PNG, JPG or UTF-8 text · 512 KB maximum<input type="file" accept=".png,.jpg,.jpeg,.txt"></label><button type="button" class="btn outline" data-upload>Upload for scanning</button>':'<p>Uploads are paused until scanning is available.</p>'}
        <p role="alert"></p></details>`
      node.onclick=async e=>{
        const b=e.target.closest('button')
        if(!b)return
        e.stopPropagation()
        const notice=node.querySelector('[role=alert]')
        b.disabled=true
        try{
          if(b.dataset.get){
            const {label,content}=await apiFile({action:'download',id:b.dataset.get})
            const link=document.createElement('a')
            link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(content),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
            link.download=label;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)
            return
          }
          if(b.dataset.remove){
            if(!b.dataset.confirm){b.dataset.confirm='yes';b.textContent='Confirm permanent removal';return}
            await apiFile({action:'remove',id:b.dataset.remove})
          }else{
            const file=node.querySelector('input').files[0]
            if(!file||file.size>524288)throw Error('Choose a file up to 512 KB.')
            notice.textContent='Checking file…'
            const bytes=new Uint8Array(await file.arrayBuffer())
            let binary=''
            for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
            await apiFile({action:'upload',label:file.name,content:btoa(binary)})
          }
          await filePanel(node,send,prefix,scope,subject)
          node.querySelector('details').open=true
        }catch(error){notice.textContent=error.message}
        finally{b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }
  async function projectView(node,send,client,selected='',message=''){
    node.textContent='Loading design projects…'
    const prefix=client?'client-':'crm-'
    try{
      const {projects,stages}=await send(prefix+'projects',{})
      if(!node.isConnected)return
      const p=projects.find(p=>p.id===selected)||projects[0]
      if(!p){node.innerHTML='<section class="salesBox"><h2>Website projects</h2><p>Paid website design orders will appear here.</p>'+(client?'<a class="link" href="../website-planner/">Plan a website</a>':'')+'</section>';return}
      const tips=['Provide your business name, audience, goals and desired pages.','Confirm your final page list, text, logo and images.','Review the design before development.','Add the test site once development is ready.','Test pages, forms and mobile layouts.','Review the exact version for publication.','Record the live address only after publication.','Confirm access and receipt of the handover materials.','Request ongoing website care. Agree on fees separately.']
      node.innerHTML=`<div class="salesColumns"><div><section class="salesBox"><h2>Website projects</h2>
        ${projects.map(r=>`<button class="salesRow" data-project="${esc(r.id)}" aria-pressed="${r===p}"><span>${esc(r.name)}<small>${esc(r.id)}</small></span><span>${esc(r.stage)}</span></button>`).join('')}</section>
        <section class="salesBox"><h2>Milestones</h2>${stages.map((stage,i)=>`<p>${i+1}. ${esc(stage)} · ${i<p.index?'Completed':i===p.index?'Current':'Upcoming'}</p>`).join('')}</section></div>
        <section class="salesBox"><h2>${esc(p.stage)}</h2><p>${tips[p.index]}</p><p role="status">${esc(message)}</p>
        ${p.history.map(h=>`<div class="vhPost"><b>${esc(h.event)} · v${h.revision}</b>${h.deadline?'<p>Due '+esc(h.deadline)+'</p>':''}<small>${new Date(h.recorded).toLocaleString('en-IN')}</small><p>${esc(h.body)}</p>
        ${h.link?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(h.link)}">Open ${esc(new URL(h.link).hostname)}</a>`:''}</div>`).join('')}
        <details><summary>Page content and versions · ${p.pages?.length||0}</summary>
          ${(p.pages||[]).map((a,i)=>`<details><summary>${esc(a.page)} · v${a.revision}</summary><p>${esc(a.body)}</p>${client&&p.index<5?'<button type="button" class="link" data-copy="'+i+'">Use this version</button>':''}</details>`).join('')}
          ${client&&p.index<5?'<form data-page><label>Page title<input required maxlength="70" name="page"></label><label>Headings, text and reference links<textarea name="body" required rows="6" maxlength="2200"></textarea></label><p>Keep the same title to save a new version. Use attachments for your logo and images.</p><button class="btn outline">Save page</button><p role="alert"></p></form>':''}</details>
        <div data-files></div>${p.actions.length?`<form data-step-form>
          ${!client?'<label>Target date for next step<input type="date" name="deadline"></label>':''}
          ${client&&p.index===0?'<label>Audience and business goal<input name="goal" maxlength="160" required></label><label>Pages and brand references<input name="pages" required maxlength="300"></label>':''}
          ${client&&p.index===7?'<label><input type="checkbox" required> I received site access, final files and maintenance instructions.</label>':''}<label>Next step<select name="action">${p.actions.map(a=>'<option>'+esc(a)+'</option>').join('')}</select></label>
          ${!client&&[2,3,5,6].includes(p.index)?'<label>HTTPS preview or live address<input type="url" name="link" required></label>':''}
          <label>Instructions or feedback<textarea name="body" required maxlength="2000" minlength="3" rows="5"></textarea></label>
          <label><input type="checkbox" required> I confirm this step for ${esc(p.id)}. This records approval only and never deploys a website or starts billing.</label>
          <button class="btn primary">Save update</button><p role="alert"></p></form>`:'<p>Waiting for '+(client?'the project team':'the customer')+'.</p>'}</section></div>`
      for(const b of node.querySelectorAll('[data-project]'))b.onclick=()=>projectView(node,send,client,b.dataset.project)
      filePanel(node.querySelector('[data-files]'),send,prefix,'project',p.id)
      const page=node.querySelector('[data-page]')
      if(page){
        for(const b of node.querySelectorAll('[data-copy]'))b.onclick=()=>{
          const a=p.pages[b.dataset.copy]
          page.elements.page.value=a.page;page.elements.body.value=a.body;page.elements.body.focus()
        }
        page.onsubmit=async e=>{
          e.preventDefault()
          const title=page.elements.page.value.trim()
          try{
            await send(prefix+'projects',{id:p.id,action:'page',page:title,body:page.elements.body.value,revision:p.pages.find(x=>x.page===title)?.revision||0})
            await projectView(node,send,client,p.id,'Page saved.')
          }catch(error){page.querySelector('[role=alert]').textContent=error.message}
        }
      }
      const f=node.querySelector('[data-step-form]')
      if(f)f.onsubmit=async e=>{
        e.preventDefault()
        const b=f.querySelector('button');b.disabled=true
        try{
          const fields=Object.fromEntries(new FormData(f))
          if(fields.goal)fields.body=[fields.goal,fields.pages,fields.body].join('\n')
          await send(prefix+'projects',{id:p.id,revision:p.revision,...fields,confirm:true})
          await projectView(node,send,client,p.id,'Milestone recorded.')
        }catch(error){f.querySelector('[role=alert]').textContent=error.message;b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }

  // Shared conversation controls. Authorisation and version checks live on the Worker.
  async function ticketView(node,send,role,selected='',services=[],sync=null){
    const client=role==='Client',manager=['Owner','Admin'].includes(role)
    const prefix=client?'client-':'crm-'
    const date=ms=>new Date(ms).toLocaleString('en-IN')
    const btn=(action,label)=>`<button type="button" class="link" data-act="${action}">${label}</button>`
    const options=(values,current)=>values.map(v=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(v||'Unassigned')}</option>`).join('')
    node.innerHTML='<p role="status">Loading tickets…</p>'
    const stamp=node.firstChild
    node.onclick=null
    try{
      const {tickets,staff}=await send(prefix+'tickets',{})
      if(!stamp.isConnected)return
      const t=tickets.find(r=>r.id===selected)
      const back=()=>ticketView(node,send,role,'',services,sync)
      const serviceButtons=services.map((s,i)=>`<button class="link" data-help="${i}">${esc(s.label)}</button>`).join('')
      if(!t){
        const sorted=tickets.sort((a,b)=>Number(b.state==='Open')-Number(a.state==='Open')||
          ['Urgent','High','Normal'].indexOf(a.priority)-['Urgent','High','Normal'].indexOf(b.priority))
        const overdue=r=>r.state==='Open'&&!r.firstReply&&r.target<Date.now()
        const rated=tickets.filter(t=>t.rating>0)
        const topics=new Map()
        for(const r of tickets)topics.set(r.action,(topics.get(r.action)||0)+1)
        const summary=Array.from(topics).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>esc(k)+' · '+n).join(', ')
        node.innerHTML=`${client?`<section class="salesBox"><h2>New support ticket</h2><p>Choose a paid service, select your request and describe the issue. Never share passwords, codes or card details.</p>
          <div class="actions">${serviceButtons||'Your services will appear after payment.'}</div></section>`:''}
          <section class="salesBox"><h2>${client?'My tickets':'Support queue'} · ${tickets.filter(x=>x.state==='Open').length} open</h2>
          <div class="fields"><label>Find a ticket<input type="search" placeholder="Reference, service or status"></label>
            <label>Show<select data-filter><option>All</option><option>Open</option><option>Awaiting first reply</option><option>Overdue</option><option>Closed</option></select></label></div>
          ${client?'':`<p>First replies overdue · ${tickets.filter(overdue).length} · ${rated.length?'Satisfaction '+(rated.reduce((s,r)=>s+r.rating,0)/rated.length).toFixed(1)+'/5 ('+rated.length+' ratings)':'No ratings yet'}</p>
            <small>Frequent requests · ${summary||'None yet'}</small>${manager?btn('Export','Export filtered tickets'):''}`}
          <p data-count role="status"></p>
          ${sorted.map(r=>`<button type="button" class="salesRow" data-ticket="${esc(r.id)}"><span>${esc(r.action)} · ${esc(r.department)}<small>${esc(r.hostname||r.lead)} · ${esc(r.id)}</small></span>
          <span>${esc(r.state)}${client?'':' · '+esc(r.priority)+' · '+esc(r.assignee||'Unassigned')}<small>${date(r.created)}${r.state==='Open'&&!r.firstReply&&r.target?' · '+(overdue(r)?'Overdue':'First reply by')+' '+date(r.target):''}</small></span></button>`).join('')||'<p>No tickets yet.</p>'}</section>`
        let matches=[]
        const filter=()=>{
          const query=node.querySelector('input').value.trim().toLowerCase(),mode=node.querySelector('[data-filter]').value
          const rows=node.querySelectorAll('[data-ticket]')
          matches=sorted.filter((r,i)=>{
            const ok=(mode==='All'||mode==='Open'&&r.state==='Open'||mode==='Closed'&&r.state!=='Open'||
              mode==='Awaiting first reply'&&r.state==='Open'&&!r.firstReply||mode==='Overdue'&&overdue(r))&&rows[i].textContent.toLowerCase().includes(query)
            rows[i].hidden=!ok
            return ok
          })
          node.querySelector('[data-count]').textContent=matches.length+' matching tickets'
        }
        node.querySelector('input').oninput=node.querySelector('[data-filter]').onchange=filter
        filter()
        node.onclick=e=>{
          const b=e.target.closest('button')
          if(manager&&b?.dataset.act==='Export')orgCSV('support',[['Ticket','Department','State','Priority','First reply due','First reply'],...matches.map(r=>[r.id,r.department,r.state,r.priority,date(r.target),r.firstReply?date(r.firstReply):''])])
          if(b?.dataset.ticket)ticketView(node,send,role,b.dataset.ticket,services,sync)
          if(b?.dataset.help)services[Number(b.dataset.help)].open()
        }
        return
      }
      const {posts,version}=await send(prefix+'ticket',{request:t.id})
      if(!stamp.isConnected)return
      if(version!==t.version)return back()
      const open=t.state==='Open'
      node.innerHTML=`<section class="salesBox">${btn('Back','All tickets')}
        <h2>${esc(t.action)} · ${esc(t.state)}</h2><p>${esc(t.id)} · ${esc(t.hostname||t.lead)} · ${date(t.created)}</p>
        <div class="vhPost"><b>Customer</b><p>${esc(t.details)}</p></div>
        ${posts.map(p=>`<div class="vhPost"><b>${p.kind==='Note'?'Internal note':esc(p.author)+' · '+esc(p.kind)}</b>
          <small>${date(p.created)}</small><p>${esc(p.body)}</p>
          ${p.attachment?`<details><summary>Attached text log</summary><pre>${esc(p.attachment)}</pre></details>`:''}</div>`).join('')}
        ${!open&&t.response&&posts.at(-1)?.kind!=='Resolve'?`<p>Resolution · ${esc(t.response)}</p>`:''}
        <div data-files></div>
        ${open&&client&&t.target&&!posts.some(p=>p.author==='Team')?'<p>First reply target · '+date(t.target)+' · Escalate an urgent issue below.</p>':''}
        ${open?`<div class="fields"><label>Message<textarea name="body" rows="4" maxlength="1500"></textarea></label>
          <label>Attach a plain text log to a reply (32 KB max)<input type="file" accept=".txt,text/plain"></label></div>
          <small>Remove credentials and personal information before sharing.</small>
          <div class="actions">${btn('Reply','Send reply')}${client?'':btn('Note','Save internal note')+
          (t.action.startsWith('Renew')?'<small>Resolve renewals from Orders.</small>':btn('Resolve','Send resolution &amp; close'))}
          ${btn('Escalate','Escalate')}</div>
          ${manager?`<div class="fields"><label>Priority<select name="priority">${options(['Normal','High','Urgent'],t.priority)}</select></label>
          <label>Department<select name="department">${options(['Support','Hosting','Domains','Billing','Design'],t.department)}</select></label>
          <label>Support agent<select name="assignee">${options(['',...staff],t.assignee)}</select></label></div>${btn('Route','Update assignment')}`:''}`:
          `<div class="actions">${btn('Reopen','Reopen ticket')}${client?`<label>Support rating<select name="rating">${options(['1','2','3','4','5'],String(t.rating||5))}</select> / 5</label>${btn('Rate',t.rating?'Update rating':'Submit rating')}`:esc(t.rating?'Rating · '+t.rating+'/5':'')}</div>`}
        <p role="alert"></p></section>`
      filePanel(node.querySelector('[data-files]'),send,prefix,'ticket',t.id)
      const field=n=>node.querySelector('[name="'+n+'"]')?.value
      let busy=false
      node.onclick=async e=>{
        const action=e.target.closest('[data-act]')?.dataset.act
        if(busy||!action)return
        if(action==='Back')return back()
        busy=true
        const alert=node.querySelector('.salesBox > [role=alert]')
        try{
          const file=node.querySelector('input[accept*="text/plain"]')?.files[0]
          if(file&&action==='Reply'&&(file.size>32768||!/\.txt$/i.test(file.name)))throw Error('Choose a .txt log up to 32 KB.')
          const attachment=action==='Reply'&&file?new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()):''
          alert.textContent='Saving…'
          await send(prefix+'ticket',{request:t.id,version,action,attachment,
            body:['Note','Resolve','Reply'].includes(action)?field('body'):'',rating:Number(field('rating')),
            department:field('department'),priority:field('priority'),assignee:field('assignee')})
          if(sync)return sync(t.id)
          await ticketView(node,send,role,t.id,services,sync)
        }catch(error){alert.textContent=error.message}
        finally{busy=false}
      }
    }catch(err){if(stamp.isConnected)node.textContent=err.message}
  }

// Shared by the Worker, client dashboard and isolated sample workspace.
// Manual acknowledgements never grant access or authorise provider changes.
function setupState(order,service,now){
  const p=service.progress||{}, hosting=service.kind==='hosting'
  const paid=order.payment==='Paid'
  const active=paid&&service.state==='Active'&&!!service.hostname&&
    service.renewal>=new Date(now+19800000).toISOString().slice(0,10)&&order.fulfillment!=='On hold'
  const fresh=!!p.checked&&now-p.checked<86400000
  const dns=!!(p.dnsManual||p.dns==='Matched'&&(fresh||p.launched))
  const ssl=!!(p.sslManual||p.expires>now&&(fresh||p.launched))
  const site=['WordPress','Uploaded','Migrated'].includes(p.site)
  const email=['Configured','External','Skipped'].includes(p.email)
  const ready=active&&dns&&(!hosting||ssl&&site&&email)
  const steps=[
    ['payment','Payment verified',paid],
    ['active',hosting?'Hosting account active':'Domain registered',active],
    ['dns',hosting?'Connect your domain':'Check nameservers',active&&dns],
    ...hosting?[
      ['ssl','Check your SSL certificate',active&&ssl],
      ['site','Set up your website',active&&site],
      ['email','Set up business email',active&&email]
    ]:[],
    ['launch',hosting?'Review and launch':'Finish domain setup',ready&&!!p.launched]
  ]
  const count=steps.filter(s=>s[2]).length
  return {steps,count,total:steps.length,next:steps.find(s=>!s[2])?.[0],ready,active,hosting,fresh}
}
function setupChange(o,s,task,value,now){
  const state=setupState(o,s,now),p={...s.progress}
  if(!state.active)return null
  if(task==='launch'&&value===true&&state.ready)return {...p,launched:now}
  if(task==='launch'&&value===false)return {...p,launched:0}
  if(task==='site'&&state.hosting&&['WordPress','Uploaded','Migrated',''].includes(value))p.site=value
  else if(task==='email'&&state.hosting&&['Configured','Skipped','External',''].includes(value))p.email=value
  else if(task==='dns'&&typeof value==='boolean'&&(!value||!state.fresh||p.dns!=='Mismatch'))p.dnsManual=value
  else if(task==='ssl'&&state.hosting&&typeof value==='boolean'&&(!value||!state.fresh||p.ssl!=='Invalid'))p.sslManual=value
  else return null
  return {...p,launched:0}
}

const reviewBuild=true
  // Shared by the client, partner and owner portals. The sidebar uses their native routes.
  const demoRoute=typeof demoAccess==='function'&&new URLSearchParams(location.search).get('demo')==='workspace'
  const partnerPage=!!document.getElementById('portalIcons')
  const basePath=partnerPage?'../../':'../'
  const workspaceLogo=()=>`<a class="deskLogo" href="${basePath}"><img src="${basePath}assets/mark.svg" alt=""><img src="${basePath}assets/wordmark.svg" alt="Veehoster"></a>`
  function workspace({role,name,nav,title,subtitle,actions,exit,content,demo=false,links=''}) {
    const initials=name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()
    return `<div class="deskLayout" id="salesDesk">
      <aside class="deskRail" id="deskRail">${workspaceLogo()}
        <div class="deskLabel">${esc(role)} workspace</div>
        <div class="salesNav"><nav aria-label="${esc(role)} navigation">${nav}</nav></div>
        <div class="railBottom">${links}<a href="${basePath}help/">${ico('BookOpen')} Help centre</a><a href="${basePath}">${ico('ArrowUpRight')} Visit website</a>${exit}</div>
      </aside>
      <button class="deskShade" aria-label="Close navigation" hidden></button>
      <div class="deskPanel">
        <div class="deskTop">
          <button class="deskMenu" aria-expanded="false" aria-controls="deskRail" aria-label="Toggle sidebar">${ico('PanelLeft')}</button>
          <button class="deskFind" aria-label="Search workspace">${ico('Search')}<span>Search workspace</span><kbd>Ctrl K</kbd></button>
          <div class="deskUser">${demo?'<span class="deskDemo">Demo</span>':''}
          <button class="deskAlerts" aria-label="Review notifications">${ico('Bell')}</button>
          <span class="deskInitials">${esc(initials)}</span>
          <span><b>${esc(name)}</b><small>${esc(role)}</small></span></div>
        </div>
        <div class="deskBody">
          <div class="salesLine salesHead"><div><h1 id="deskTitle">${esc(title)}</h1><p id="deskSub">${esc(subtitle)}</p></div>
            <div class="actions">${actions}</div></div>
          ${content}
        </div>
      </div>
      <dialog class="deskFinder" aria-labelledby="findTitle"></dialog>
    </div>`
  }
  function bindWorkspace(notices=[],records=[]){
    const shell=$('.deskLayout'), rail=$('.deskRail'),menu=$('.deskMenu'),shade=$('.deskShade')
    const mobile=()=>matchMedia('(max-width: 980px)').matches
    function toggle(open){
      shell.classList.toggle('showRail',open)
      shade.hidden=!open
      menu.setAttribute('aria-expanded',String(open))
      if(open)rail.querySelector('nav button,nav a')?.focus()
    }
    menu.onclick=()=>{
      if(mobile())return toggle(!shell.classList.contains('showRail'))
      const compact=shell.classList.toggle('compact')
      menu.setAttribute('aria-expanded',String(!compact))
      try{localStorage.setItem('vh.compact',compact?'1':'0')}catch{}
    }
    try{if(localStorage.getItem('vh.compact')==='1')shell.classList.add('compact')}catch{}
    menu.setAttribute('aria-expanded',String(!mobile()&&!shell.classList.contains('compact')))
    shade.onclick=()=>{toggle(false);menu.focus()}
    rail.onclick=e=>{if(mobile()&&e.target.closest('a,button'))toggle(false)}
    const finder=$('.deskFinder')
    const alerts=$('.deskAlerts')
    alerts.querySelector('i')?.remove()
    if(notices.length)alerts.insertAdjacentHTML('beforeend','<i></i>')
    function open(alertsOnly){
      const choices=alertsOnly?notices:[...Array.from(rail.querySelectorAll('nav [data-tab],nav a'),el=>[el.textContent.trim(),'Go to section',()=>el.click()]),...records]
      finder.innerHTML=`<div class="salesLine"><h2 id="findTitle">${alertsOnly?'Notifications':'Search workspace'}</h2>
        <button aria-label="Close">${ico('X')}</button></div>${alertsOnly?'':'<input type="search" placeholder="Find a section or record" aria-label="Search sections and records">'}<div class="deskResults"></div>`
      finder.querySelector('button').onclick=()=>finder.close()
      const list=finder.querySelector('.deskResults')
      const input=finder.querySelector('input')
      function results(){
        const q=input?.value.trim().toLowerCase()||''
        const matches=choices.filter(([name,note])=>(name+' '+note).toLowerCase().includes(q)).slice(0,30)
        list.innerHTML=matches.map(([name,note])=>`<button><span>${esc(name)}<small>${esc(note)}</small></span>${ico('ChevronRight')}</button>`).join('')||
          `<p>${alertsOnly?'You’re all caught up.':'No matching results.'}</p>`
        list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{finder.close();matches[i][2]()})
      }
      if(input)input.oninput=results
      results()
      finder.showModal()
      input?.focus()
    }
    $('.deskFind').onclick=()=>open(false)
    alerts.onclick=()=>open(true)
  }
  document.addEventListener('keydown',e=>{
    if(!$('.deskLayout')||$('dialog[open]'))return
    if(e.key==='Escape'&&$('.showRail'))$('.deskShade').click()
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('.deskFind').click()}
  })

  // All buckets are calendar days in IST. Plot only recorded values.
  function trend(title,values,days,now,format){
    const n=days===7?7:days===30?10:9
    const key=ms=>new Date(ms+19800000).toISOString().slice(0,10)
    const start=Date.parse(key(now))-(days-1)*86400000
    const points=Array(n).fill(0),labels=[]
    for(const [time,amount] of values){
      const i=Math.floor((Date.parse(key(time))-start)/86400000*n/days)
      if(i>=0&&i<n)points[i]+=amount
    }
    const max=Math.max(...points,1),x=i=>i*600/(n-1),y=i=>150-136*points[i]/max
    const line=points.map((v,i)=>`${i?'L':'M'}${x(i)},${y(i)}`).join(' ')
    for(let i=0;i<n;i++){
      const d=new Date(start+((i+1)*days/n-1)*86400000)
      labels.push(d.toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'}))
    }
    return `<section class="salesBox deskChart">
      <div class="salesLine"><h2>${title}</h2><small>${days/n===1?'Daily':days/n+'-day totals'} · IST</small></div>
      <strong>${format(points.reduce((a,b)=>a+b,0))}</strong>
      <div class="plot"><svg viewBox="-8 0 616 158" preserveAspectRatio="none" role="img" aria-label="${esc(points.map((v,i)=>labels[i]+' '+format(v)).join(', '))}">
        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2566e8" stop-opacity=".22"/><stop offset="1" stop-color="#2566e8" stop-opacity=".015"/></linearGradient></defs>
        ${[15,60,105,150].map(v=>`<path d="M0 ${v}H600" stroke="#e3e9f2" stroke-dasharray="5 4"/>`).join('')}
        <path d="${line} L600,150 L0,150Z" fill="url(#chartFill)"/>
        <path d="${line}" stroke="#1962db" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-width="3" fill="none"/>
        </svg>${points.map((v,i)=>`<span tabindex="0" aria-label="${labels[i]} · ${format(v)}" style="left:${(x(i)+8)/6.16}%;top:${y(i)/1.58}%"></span>`).join('')}</div>
        <div class="salesLine"><small>${labels[0]}</small><small>${labels[Math.floor(n/2)]}</small><small>${labels[n-1]}</small></div>
      </section>`
  }
  function distribution(title,groups){
    const palette=['#175cdb','#10ac96','#eba338','#a285f1','#e47778','#87a6cd']
    const total=groups.reduce((n,[,v])=>n+v,0)
    let offset=0
    const colors=groups.map(([,n],i)=>{
      const start=offset
      offset+=100*n/(total||1)
      return palette[i]+' '+start+'% '+offset+'%'
    })
    return `<section class="salesBox deskMix"><h2>${esc(title)}</h2><div>
      <div class="deskRing" style="background:conic-gradient(${total?colors.join(','):'#e8edf6'})"><strong>${total}<small>Total</small></strong></div>
      <ul>${groups.map(([label,v],i)=>`<li><i style="background:${palette[i]}"></i>${esc(label)}<b>${v}</b></li>`).join('')}</ul>
    </div></section>`
  }

  // The review site has a dedicated, per-tab login for fictional workspaces.
  const demoKey='vh.demo.session.v41'
  async function demoAPI(op,body={}){
    const res=await fetch('/api/partner/demo-'+op,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,token:sessionStorage.getItem(demoKey)||''})})
    const result=await res.json()
    if(!res.ok)throw Error(result.error||'Demo unavailable.')
    return result
  }
  async function demoExit(){
    try{await demoAPI('end')}finally{
      for(const key of [demoKey,'vee.dashboard.demo.v39','vh.demo.crm','vh.demo.partner'])sessionStorage.removeItem(key)
      location.replace(basePath+'partners/dashboard/?demo=workspace')
    }
  }
  async function demoAccess(){
    const login=basePath+'partners/dashboard/?demo=workspace'
    if(sessionStorage.getItem(demoKey)){
      try{
        const {role}=await demoAPI('session')
        if((role==='Client')===partnerPage){
          location.replace(partnerPage?basePath+'client-dashboard/?demo=workspace':login)
          return
        }
        return role
      }catch{sessionStorage.removeItem(demoKey)}
    }
    if(!partnerPage){location.replace(login);return}
    root.innerHTML=`<div class="demoGate">
      <aside>${workspaceLogo()}<div><p>VEEHOSTER  /  STUDIO</p><h1>Your workspace,<br>in one place.</h1>
      <p>Explore orders, revenue and client services using sample records.</p></div>
      <span>${ico('ShieldCheck')} Private demonstration</span></aside>
      <form id="demoLogin"><span class="deskDemo">Demo access</span><h2>Sign in to Veehoster</h2>
      <p>Use the demo ID and password for your role.</p>
      <label>Demo ID<input name="id" autocomplete="username" autocapitalize="none" placeholder="Enter your demo ID" required maxlength="40"></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="128" placeholder="Enter your password"></label>
      <p role="alert" class="portalError"></p>
      <button type="submit" class="btn primary">Sign in ${ico('ArrowRight')}</button>
      <small>Fictional data only. Sessions last one hour.</small></form></div>`
    const form=$('#demoLogin')
    form.onsubmit=async e=>{
      e.preventDefault()
      const btn=form.querySelector('button')
      btn.disabled=true
      try{
        const {token,role}=await demoAPI('login',Object.fromEntries(new FormData(form)))
        sessionStorage.setItem(demoKey,token)
        const target=new URL(role==='Client'?basePath+'client-dashboard/?demo=workspace':login+'&view='+role.toLowerCase(),location.href)
        if(target.href===location.href)location.reload()
        else location.replace(target.href)
      }catch(error){$('.portalError').textContent=error.message;btn.disabled=false}
    }
  }
  if(demoRoute)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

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

  if(!demo && new URLSearchParams(location.search).get('recent')==='1'){
    try{ticket=JSON.parse(sessionStorage.getItem('vee.checkout.v33'))?.ticket||''}catch{}
  }
  async function api(op,data={}){
    if(demo)return sampleApi(op,data)
    const res=await fetch('/api/partner/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    const body=await res.json().catch(()=>({}))
    if(!res.ok || !Object.keys(body).length)throw Object.assign(Error(body.error||'Dashboard unavailable. Please try again.'),{status:res.status})
    return body
  }
  async function run(task){
    if(busy)return
    busy=true
    try{await task()}catch(err){
      if(err.status===401 && account)signIn()
      const notice=$('dialog[open] [role=alert]')||$('[role=alert]')||$('[role=status]')
      if(notice)notice.textContent=err.message
    }finally{busy=false}
  }
  function signIn(resetToken=''){
    account=null
    setupKey=expandedTask=''
    tab=landing
    ticket=''
    root.innerHTML=`<div class="pAuth"><aside class="passPane">${document.querySelector('#clientBrand').innerHTML}
      <h2>Client Dashboard</h2><p>Manage your hosting and domains, review payments and plan renewals in one place.</p>
      ${links[3]||''} ${links[1]}</aside><div id="identityMount"></div></div>`
    identityForm($('#identityMount'),api,()=>refresh(),!!links[3],(new URLSearchParams(location.search).get('action')==='register'||location.hash==='#register')?'join':location.hash==='#reset'?'reset':'login','',resetToken,ico)
  }
  // The checkout and the client portal share the same verification steps.
// Only the email survives between steps, in this closure, never in local storage.
function identityForm(node,request,done,preview,start='login',message='',resetToken='',glyph=null){
  let authenticator=false,address='',phase=resetToken?'complete':start,purpose=resetToken?'reset':'',pending=false
  const display=()=>{
    const sending=phase==='join'||phase==='reset'
    const proof=['complete','activate','challenge'].includes(phase)
    const title={login:'Client sign in',join:'Create an account',reset:'Reset password',
      complete:purpose==='join'?'Verify your email':'Set a new password',activate:'Use an access code',challenge:'Verify your sign-in'}[phase]
    const input=(label,key,type,attributes)=>{
      const field=`<input id="${glyph?'auth':'checkout'}-${key}" name="${key}" type="${type}" required ${attributes}>`
      return glyph?`<div><label for="auth-${key}">${label}</label><div class="authControl">${glyph({email:'Mail',code:'KeyRound',password:'LockKeyhole'}[key])}${field}</div></div>`:
        `<label class="full">${label}${field}</label>`
    }
    const link=(action,caption)=>`<button type="button" data-phase="${action}" class="link">${caption}</button>`
    node.innerHTML=`<form id="${glyph?'authPortal':'checkoutIdentity'}">
      <h1>${title}</h1>
      <p>${phase==='challenge'&&authenticator?'Use your six-digit authenticator code or one-time recovery key.':sending?'Enter your email to request a single-use verification code.':proof&&phase!=='activate'?'If eligible, you’ll receive a code by email. Enter it within 15 minutes.':'Use your verified email to manage your services.'}</p>
      <div class="fields authInputs">
      ${input('Email','email','email','maxlength="140" autocomplete="username" autocapitalize="none"')}
      ${proof?input('One-time code','code','text',phase==='challenge'&&authenticator?'autocomplete="one-time-code" minlength="6" maxlength="32" autocapitalize="none"':'autocomplete="one-time-code" minlength="32" maxlength="32" autocapitalize="none"'):''}
      ${sending?'':input(phase==='login'||phase==='challenge'?'Password':'New password','password','password',
        'autocomplete="'+(phase==='login'||phase==='challenge'?'current':'new')+'-password" minlength="12" maxlength="128" placeholder="At least 12 characters"')}
      </div>
      <p class="portalError" role="alert"></p><p role="status"></p>
      <button class="btn primary" type="submit">${sending?'Email verification code':phase==='complete'&&purpose==='reset'?'Save password':proof?'Verify and sign in':'Sign in'}</button>
      <div class="authLink actions">${phase==='login'?link('join','Create an account')+link('reset','Forgot password?')+(preview?link('activate','Use owner code'):''):
        link('login','Back to sign in')+(phase==='complete'?link(purpose,'Request another code'):'')}</div>
      ${preview?'<p class="note">Private preview · Use fictional .test details only. No live email is sent.</p>':''}</form>`
    const f=node.querySelector('form'), error=f.querySelector('[role=alert]'),status=f.querySelector('[role=status]')
    f.elements.email.value=address
    if(resetToken){f.elements.code.value=resetToken;resetToken=""}
    status.textContent=message
    message=''
    f.onclick=e=>{
      const step=e.target.closest('[data-phase]')
      if(step&&!pending){address=f.elements.email.value;phase=step.dataset.phase;display()}
    }
    f.onsubmit=async e=>{
      e.preventDefault()
      if(pending)return
      pending=true
      const body=Object.fromEntries(new FormData(f))
      address=body.email.trim()
      const submit=f.querySelector('[type=submit]')
      submit.disabled=true
      error.textContent=''
      status.textContent=sending?'Requesting your code…':'Checking your details…'
      try{
        if(sending){
          purpose=phase
          await request('account-code',{email:address,purpose})
          phase='complete'
          display()
          node.querySelector('[name=code]').focus()
          return
        }
        const result=await request(phase==='complete'?'client-complete':phase==='activate'?'client-activate':'client-login',{...body,purpose})
        if(result.challenge){
          authenticator=!!result.authenticator
          phase='challenge'
          display()
          const next=node.querySelector('form')
          next.elements.password.value=body.password
          next.elements.code.focus()
          return
        }
        if(result.signIn){message='Your password was updated. Sign in to continue.';phase='login';display();return}
        f.reset()
        await done()
      }catch(err){error.textContent=err.message;status.textContent=''}
      finally{pending=false;submit.disabled=false}
    }
  }
  display()
}

function billingInputs(container,profile={},includeContact=true){
  const fields=[['name','Full name','name',60],['phone','Phone number','tel-national',10],
    ['company',includeContact?'Company (optional)':'Company name','organization',90],['tax_id','GSTIN or tax ID (optional)','off',24],
    ['address','Street address','street-address',180],['city','City','address-level2',60],
    ['region','State or region','address-level1',60],['postal','Postal code','postal-code',16],['country','Country','country-name',60]]
  container.innerHTML=fields.slice(includeContact?0:2).map(([key,label,auto,max])=>
    `<label ${key==='address'?'class="full"':''}>${label}<input name="${key}" autocomplete="${auto}" maxlength="${max}"
      ${key==='phone'?'type="tel" pattern="[0-9]{10}"':''} ${['company','tax_id'].includes(key)?'':'required'}></label>`).join('')
  for(const input of container.querySelectorAll('input'))input.value=profile[input.name]||''
}

  const businessDoc=o=>account.business?.docs.find(d=>d.lead===o.id)
  const docNumber=o=>businessDoc(o)?'VH-'+String(businessDoc(o).number).padStart(6,'0'):o.invoice.number
  function docDetails(o){
    const doc=businessDoc(o)
    if(!doc)return ''
    const m=doc.merchant
    return `<p>${esc([m.name,m.address,m.gst?'GSTIN '+m.gst:''].filter(Boolean).join(' · '))}</p>
      <p>Payment receipt ${esc(o.invoice.number)} · ${day(doc.issued)}</p>
      ${doc.entries.map(e=>'<p>'+esc(e.kind)+' #'+e.number+' · '+cash(e.amount)+' · '+day(e.recorded)+'</p>').join('')}`
  }
  function refundView(o){
    const doc=businessDoc(o)
    if(!doc)return ''
    if(doc.state)return '<p>Refund · '+cash(doc.amount)+' · '+esc(doc.state)+'</p>'
    const balance=o.total-doc.entries.reduce((n,e)=>n+e.amount,0)
    return balance>0?`<details><summary>Request a refund</summary><form data-service="refund">
      <div class="fields"><label>Amount · INR<input required name="amount" type="number" min="0.01" step="0.01" max="${balance/100}"></label>
      <label>Reason<textarea required name="reason" minlength="5" maxlength="320"></textarea></label></div>
      <label><input type="checkbox" required> I understand this request requires review. It does not cancel the service.</label>
      <button class="btn outline">Submit for review</button></form></details>`:''
  }
  function serviceHealth(o,s){
    if(!account.business)return ''
    const days=Math.round((Date.parse(s.renewal)-Date.parse(dateKey(Date.now())))/86400000)
    const managed=s.kind==='hosting'&&account.channel!=='preview'&&setupState(o,s,Date.now()).active&&o.setup?.state==='Completed'
    const backups=(account.backups||[]).filter(b=>b.lead===o.id)
    return `<div class="vhStatus">${s.kind==='hosting'?`<details><summary>Backup history and restore</summary>
      ${backups.map(b=>'<p>'+esc(b.stamp)+' · '+esc(b.label)+'</p>').join('')||'<p>No verified backup records. Request a backup below.</p>'}
      <p>For a restore, open Review changes and select a recorded restore point. Staff will confirm the scope before replacing files.</p></details>
      <p>SSL · ${s.progress?.expires?('Recorded expiry '+day(s.progress.expires)):'Check in Setup'} · DNS · ${esc(s.progress?.dns||'Awaiting check')}</p>`:''}<p>${Number.isFinite(days)?days<0?'Overdue by '+(-days)+' days'+(s.kind==='domain'?'. Ask support to verify expiry, redemption status and restoration fees before paying.':''):days+' days until renewal':'Renewal timing unconfirmed'}</p>
      <p>Use the setup guide to check DNS and SSL. ${s.kind==='hosting'?'Manage email and backups in cPanel.':'Request DNS or nameserver changes below.'}</p>
      <div class="actions"><a class="link" href="../help/#guide-${s.kind}">Troubleshooting</a><a class="link" href="../status/">Service updates</a></div>
      ${managed?`<button type="button" class="link" data-usage>Check storage, bandwidth, databases and email</button><p role="status" data-stats></p>
      ${account.business.sso?`<details><summary>Sign in to cPanel</summary><form data-service="panel"><label>Confirm your Veehoster password<input type="password" name="password" autocomplete="current-password" required></label>
      <button class="btn outline">Continue to cPanel</button></form></details>`:''}`:''}</div>`
  }
  function bindService(dialog,o){
    const stats=dialog.querySelector('[data-usage]'),pdf=dialog.querySelector('[data-pdf]')
    if(stats)stats.onclick=()=>run(async()=>{
      const {usage}=await api('client-service',{id:o.id,action:'usage'})
      const labels={diskusage:'Storage',bandwidthusage:'Bandwidth',sqldatabases:'Databases',emailaccounts:'Email accounts'}
      dialog.querySelector('[data-stats]').textContent=Object.entries(labels).map(([key,label])=>{
        const r=usage.find(x=>x.name===key)
        if(!r)return label+' · Not reported'
        const units=x=>String(x).replace(/[0-9.,\s]/g,'').toLowerCase()
        const high=units(r.value)===units(r.limit)&&parseFloat(r.limit)>0&&parseFloat(r.value)>=.8*parseFloat(r.limit)
        return label+' · '+r.value+(r.limit?' / '+r.limit:'')+(high?' · At least 80% used. Review upgrades.':'')
      }).join(' · ')
    })
    if(pdf)pdf.onclick=()=>run(()=>downloadInvoice(o))
    for(const f of dialog.querySelectorAll('[data-service]'))f.onsubmit=e=>{
      e.preventDefault()
      run(async()=>{
        if(f.dataset.service==='panel'){
          const password=f.elements.password.value
          f.reset()
          const {url}=await api('client-service',{id:o.id,action:'panel',password})
          location.assign(url)
          return
        }
        await api('client-refund',{id:o.id,amount:Math.round(Number(f.elements.amount.value)*100),reason:f.elements.reason.value.trim(),confirm:true})
        await refresh('',o.id,'order','Refund request received for review.')
      })
    }
  }

  // Render local currency and Unicode names with the site's own font, without a remote print service.
  async function downloadInvoice(o){
    await document.fonts.ready
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    canvas.width=1240;canvas.height=1754
    const family=getComputedStyle(root).fontFamily
    const blocks=document.createElement('template')
    blocks.innerHTML=invoice(o)
    const pages=[]
    let y
    function nextPage(){
      ctx.fillStyle='#fff';ctx.fillRect(0,0,1240,1754)
      ctx.fillStyle='#084cc1';ctx.fillRect(0,0,1240,16)
      ctx.font='700 49px '+family;ctx.fillText('Veehoster',92,128)
      ctx.font='27px '+family;ctx.fillText('Invoice and receipt',865,125)
      ctx.fillStyle='#233451';ctx.font='23px '+family
      ctx.fillText(docNumber(o)+'   /   '+(pages.length+1),92,1675)
      y=220
    }
    const save=()=>pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.95).split(',')[1]),c=>c.charCodeAt(0)))
    nextPage()
    for(const el of blocks.content.querySelectorAll('h3,p,li')){
      const heading=el.tagName==='H3'
      const line=text=>{
        if(y>1580){save();nextPage()}
        ctx.fillStyle=heading?'#084cc1':'#172943';ctx.font=(heading?'700 35px ':'29px ')+family
        if(text)ctx.fillText(text,92,y,1056)
        y+=text?48:0
      }
      line('')
      let row=''
      for(const part of el.textContent.trim().split(/\s+/)){
        if(ctx.measureText(row+' '+part).width>1056){line(row);row=''}
        row+=(row?' ':'')+part
      }
      line(row);y+=17
    }
    save()
    const chunks=[],offsets=[0],encoder=new TextEncoder()
    let pos=0
    const write=value=>{const bytes=typeof value==='string'?encoder.encode(value):value;chunks.push(bytes);pos+=bytes.length}
    const object=(id,desc,bytes)=>{
      offsets[id]=pos
      write(id+' 0 obj\n<< '+desc+(bytes?' /Length '+bytes.length:'')+' >>\n')
      if(bytes){write('stream\n');write(bytes);write('\nendstream\n')}
      write('endobj\n')
    }
    write('%PDF-1.4\n')
    object(1,'/Type /Catalog /Pages 2 0 R')
    object(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+']')
    pages.forEach((bytes,i)=>{
      const id=3+i*3
      object(id,`/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I ${id+1} 0 R >> >> /Contents ${id+2} 0 R`)
      object(id+1,'/Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
      object(id+2,'',encoder.encode('q 595 0 0 842 0 0 cm /I Do Q'))
    })
    const start=pos
    write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
    for(const n of offsets.slice(1))write(String(n).padStart(10,'0')+' 00000 n \n')
    write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
    download(docNumber(o)+'.pdf','application/pdf',new Blob(chunks))
  }
  function orderProgress(o){
    if(!account.business)return ''
    const lines=[['Order received',day(o.created)],['Payment verification',o.payment]]
    for(const s of o.services){
      lines.push([s.kind==='hosting'?'Hosting activation':'Domain registration',s.state])
      if(s.kind==='hosting'){
        const state=setupState(o,s,Date.now())
        lines.push(['SSL check',s.progress?.expires>Date.now()?'Verified at last check':s.progress?.sslManual?'Confirmed by you':'Check in Setup'],
          ['Website ready',state.ready?'Setup checklist complete':'Setup incomplete'])
      }
    }
    lines.push(['Fulfilment',o.fulfillment])
    return '<details open><summary>Order progress</summary>'+lines.map(([label,value])=>'<p>'+label+' · '+esc(value)+'</p>').join('')+'</details>'
  }
  function statement(){
    const records=account.orders.flatMap(o=>[o.id+' · '+o.payment+' · '+cash(o.total)+' · '+day(o.created),
      ...o.services.map(s=>(s.hostname||s.label)+' · '+s.state+' · '+(s.renewal?'Renewal '+day(s.renewal):'Date pending')),
      ...(businessDoc(o)?.entries||[]).map(r=>r.kind+' · '+cash(r.amount)+' · '+day(r.recorded)),''])
    download('Veehoster-statement.txt','text/plain;charset=utf-8',['Veehoster · '+account.channel+' · '+day(Date.now()),...records].join('\n'))
  }

  function serviceCentre(dialog,o,s){
    const box=dialog.querySelector('[data-changes]')
    if(!box)return
    const send=body=>api('client-change',{id:o.id,kind:s.kind,...body})
    const pick=(key,title,options)=>`<label>${title}<select name="${key}">${options.map(x=>typeof x==='string'?'<option>'+esc(x)+'</option>':
      '<option value="'+esc(x.sku)+'">'+esc(x.label)+' · '+cash(x.price*100)+'</option>').join('')}</select></label>`
    const input=(name,title,more='')=>`<label>${title}<input required name="${name}" maxlength="180" ${more}></label>`
    box.ontoggle=async()=>{
      if(!box.open||box.dataset.ready)return
      const target=box.querySelector('div')
      target.textContent='Checking service records…'
      try{
        const {history,active,choices}=await send({})
        box.dataset.ready='yes'
        const points=(account.backups||[]).filter(b=>b.lead===o.id)
        const types=s.kind==='domain'?['Nameservers','DNS']:['Plan','Storage','Sites','DNS',...points.length?['Restore']:[]]
        target.innerHTML=history.map(h=>`<p>${esc(h.action)} · ${esc(h.phase)} · ${day(h.updated)}<br>${esc(h.details)} · ${esc(h.id)}</p>`).join('')
        if(!active){target.insertAdjacentHTML('beforeend','<p>Changes require an active service. Check setup or billing first.</p>');return}
        target.insertAdjacentHTML('beforeend',`<p>Review the scope first. Staff confirm compatibility, charges and timing before changes. No automatic payment.</p>
          <form data-change><div class="fields">${pick('type','Change',types)}<div data-fields></div></div>
          <button class="link">Review request</button><div data-decision></div><p role="status"></p></form>`)
        const form=target.querySelector('form'),fields=form.querySelector('[data-fields]'),reply=form.querySelector('[data-decision]'),status=form.querySelector('[role=status]')
        let review
        const reset=()=>{review=null;reply.replaceChildren();status.textContent=''}
        const render=()=>{
          reset()
          const k=form.elements.type.value
          fields.innerHTML=k==='Plan'?pick('sku','New package and billing period',choices)+'<small>Upgrades use a 30 or 365 day list-price estimate. Other changes start at renewal.</small>':
            k==='DNS'?pick('record','Record',['A','CNAME','TXT'])+input('name','Relative host (e.g. www or @)')+input('value','Replacement value')+pick('ttl','TTL in seconds',['300','1800','3600','86400']):
            k==='Nameservers'?input('ns1','Primary nameserver')+input('ns2','Secondary nameserver'):
            k==='Restore'?pick('stamp','Restore point',points.map(r=>r.stamp))+pick('scope','Overwrite',['Files','Database','Files and database']):
            input('units',k==='Storage'?'Additional GB':'Additional websites','type="number" min="1" max="100"')
        }
        form.elements.type.onchange=render
        fields.oninput=reset
        fields.onchange=reset
        render()
        form.onsubmit=async e=>{
          e.preventDefault()
          const b=form.querySelector('button')
          b.disabled=true
          try{
            const data=Object.fromEntries(new FormData(form))
            if(data.units)data.units=Number(data.units)
            if(data.ttl)data.ttl=Number(data.ttl)
            const version=JSON.stringify(data)
            const result=await send({...data,action:review?'submit':'estimate',review,consent:!!data.consent})
            if(result.id)return refresh('',o.id,s.kind,'Request '+result.id+' recorded. Follow progress in Tickets.')
            if(JSON.stringify(Object.fromEntries(new FormData(form)),(k,v)=>['units','ttl'].includes(k)?Number(v):v)!==version)return
            review=result.review
            reply.innerHTML=`<p>${esc(result.details)}</p>${input('confirm','Repeat order ID '+o.id)}
              <label><input type="checkbox" required name="consent"> I approve this request for staff review.</label>`
            b.textContent='Submit confirmed request'
          }catch(err){status.textContent=err.message}
          finally{b.disabled=false}
        }
        form.addEventListener('change',()=>{if(!review)form.querySelector('button').textContent='Review request'})
      }catch(err){target.textContent=err.message}
    }
  }

  let ticketKey=''
  function clientTickets(){
    const services=account.orders.filter(o=>o.payment==='Paid'&&o.id.startsWith('O-')).flatMap(o=>o.services.map(s=>({
      label:(s.hostname||s.label)+' · '+s.kind+' · '+o.id,
      open:()=>{
        show(o,s.kind)
        const f=$('#serviceRequest')
        if(f){
          const a=f.elements.action
          if(Array.from(a.options).some(x=>x.value===s.actions[2]))a.value=s.actions[2]
          a.onchange?.()
          if(helpTopic&&!f.elements.details.value)f.elements.details.value='Help with '+helpTopic+' · '
          f.elements.details.focus()
        }
      }
    })))
    ticketView($('#ticketList'),api,'Client',ticketKey,services,async id=>{
      ticketKey=id
      try{await refresh('Ticket updated.')}finally{ticketKey=''}
    })
  }
  function inboxItems(){
    const items=[],{muted=[],read=[],events=[]}=account.inbox||{}
    const add=(group,key,when,label,order='',view='order')=>{
      if(!muted.includes(group))items.push({group,key,when,label,order,view,read:read.includes(key)})
    }
    if(account.business&&!account.orders.length)add('Services','welcome',events.at(-1)?.recorded||Date.now(),'Welcome. Complete your billing profile and review your saved package.')
    for(const o of account.orders){
      add('Payments',o.id+':'+o.payment+':'+o.attempts.length,o.attempts[0]?.checked||o.created,(o.payment==='Failed'?'Payment failed · Review and retry':o.payment==='Paid'?'Payment verified · View receipt':'Payment · '+o.payment)+' · '+o.id,o.id)
      for(const r of o.requests){
        const when=r.closed||r.replied||r.created
        add('Support',r.id+':'+when,when,r.action+' · '+(r.replied&&!r.closed?'Team replied':r.state),r.id)
      }
      for(const s of o.services){
        if(o.payment!=='Paid')continue
        const label=s.hostname||s.label,key=o.id+':'+s.kind
        const job=s.kind==='hosting'?o.setup:o.registrationJob
        add('Services',key+':'+s.state.replace(/ /g,'_'),job?.updated||o.created,label+' · '+s.kind+' · '+s.state,o.id,s.kind)
        if(s.progress?.checked)add('Services',key+':'+s.progress.checked,s.progress.checked,
          label+' · DNS '+s.progress.dns+(s.kind==='hosting'?' · SSL '+s.progress.ssl:''),o.id,s.kind)
        if(s.renewal&&s.notice&&s.bill?.payment!=='Paid'&&s.renewal<=dateKey(Date.now()+s.notice*86400000))
          add('Renewals',key+':'+s.renewal,s.bill?.issued||Date.parse(s.renewal)-s.notice*86400000,
            label+' · Renewal due '+day(s.renewal),o.id,s.kind)
      }
    }
    for(const event of account.care||[]){
      if(event.kind==='project'&&event.deadline&&event.deadline<=dateKey(Date.now()+86400000)&&['Share design','Request final approval','Start testing','Confirm launch'].includes(event.event)){
        add('Services','care:due:'+event.lead+':'+event.recorded,Math.max(event.recorded,Date.parse(event.deadline)-106200000),'Review due · '+event.deadline+' · '+event.lead,event.lead)
        continue
      }
      const waiting=['Share design','Request final approval','Preview ready','Eligible'].includes(event.event)
      add('Services','care:'+event.lead+':'+event.recorded,event.recorded,(waiting?'Action required · ':'')+event.event+' · '+event.lead+(event.deadline?' · '+event.deadline:''),event.lead)
    }
    for(const o of account.orders)for(const r of o.requests)if(r.closed&&!r.rating)
      add('Support','rate:'+r.id,r.closed,'Rate your support experience · '+r.id,r.id)
    if(account.saved?.reminder&&account.saved.reminder<=Date.now())add('Services','saved:'+account.saved.saved,account.saved.reminder,'Your saved package is available in Overview until '+day(account.saved.expires))
    for(const r of account.business?.incidents||[])add('Services','status:'+r.id,r.recorded,r.service+' · '+r.state+' · '+r.message)
    for(const {action,recorded} of events)add('Security',action+':'+recorded,recorded,
      action==='client-login'?'Account sign-in':action.replace(/^client-/,'').replaceAll('-',' '))
    return items.sort((a,b)=>b.when-a.when).slice(0,200)
  }
  function inboxPage(){
    const items=inboxItems(),muted=account.inbox?.muted||[]
    return section('Notifications · '+items.filter(i=>!i.read).length+' unread',`<button class="link" data-read="all">Mark all as read</button>
      ${items.map((i,n)=>`<div class="vhPost"><small>${i.read?'Read':'Unread'} · ${i.group} · ${esc(new Date(i.when).toLocaleString('en-IN'))}</small>
        <p>${esc(i.label)}</p><div class="actions">
        <button class="link" data-read="${n}">Mark ${i.read?'unread':'read'}</button>
        ${i.key.startsWith('care:')?`<button class="link" data-tab="${account.care.find(a=>a.lead===i.order)?.kind==='migration'?'Websites':'Projects'}">Review progress</button>`:i.key==='welcome'?'<button class="link" data-tab="Profile">Billing profile</button>':i.group==='Support'?'<button class="link" data-tab="Tickets">Open tickets</button>':i.order?`<button class="link" data-order="${esc(i.order)}" data-view="${i.view}">View details</button>`:''}</div></div>`).join('')||empty('You’re up to date.') }`)+
      section('In-dashboard updates',`<form id="inboxEdit">${['Payments','Services','Support','Renewals'].map(k=>
        `<label class="salesCheck"><input name="${k}" type="checkbox" ${muted.includes(k)?'':'checked'}>${k}</label>`).join('')}
        <p>Security events always appear here. Manage email and WhatsApp reminders separately under each service. Delivery hours and sales preferences are under Team.</p>
        <button class="btn outline">Save preferences</button></form>`)
  }
  function bindInbox(){
    $('#inboxEdit').onsubmit=e=>{
      e.preventDefault()
      const muted=Array.from(e.target.querySelectorAll('input:not(:checked)'),i=>i.name)
      run(async()=>{await api('client-inbox',{muted});await refresh('Preferences saved.')})
    }
    for(const b of root.querySelectorAll('[data-read]'))b.onclick=()=>run(async()=>{
      const items=inboxItems(),n=b.dataset.read
      const read=items.filter((i,j)=>n==='all'||(j===Number(n)?!i.read:i.read)).map(i=>i.key)
      await api('client-inbox',{read})
      await refresh('Notifications updated.')
    })
  }
  function factorForm(){
    if(!account.inbox?.available)return ''
    const {enrolled:enabled,recovered}=account.inbox
    return section('Authenticator app',`<form id="factorSettings"><p>${recovered?'You used your recovery key. Disable and set up your authenticator again before signing out.':enabled?'Enabled. Use the current code to turn it off.':'Add a time-based authenticator for sign-in. This takes precedence over an email challenge.'}</p>
      <div class="fields"><label>Current password<input type="password" name="current" required autocomplete="current-password" maxlength="128"></label></div>
      <div id="factorPrompt">${enabled&&!recovered?factorInput:''}</div><p role="status"></p>
      <button class="btn outline">${enabled?'Disable authenticator':'Set up authenticator'}</button></form></section>`)
  }
  const factorInput='<label>Authenticator code or recovery key<input name="code" type="text" required minlength="6" maxlength="32" autocomplete="one-time-code"></label>'
  function bindFactor(){
    const form=$('#factorSettings')
    if(!form)return
    let action=account.inbox.enrolled?'disable':'begin'
    form.onsubmit=e=>{
      e.preventDefault()
      run(async()=>{
        const result=await api('client-factor',{action,...Object.fromEntries(new FormData(form))})
        if(result.seed){
          action='enable'
          $('#factorPrompt').innerHTML=`<p>Enter this manual key in your authenticator app for Veehoster. Choose time-based, 6 digits, 30 seconds. Confirm within ten minutes.</p>
            <code>${esc(result.seed)}</code>${factorInput}`
          form.querySelector('button').textContent='Enable authenticator'
          form.elements.code.focus()
        }else{
          form.reset()
          if(result.recovery){
            account.inbox.enrolled=true
            form.innerHTML=`<p role="status">Authenticator enabled. Save this one-time recovery key securely now. It will not appear again.</p><code>${esc(result.recovery)}</code>
              <p><button type="button" class="link">I saved the key</button></p>`
            form.querySelector('button').onclick=()=>run(()=>refresh('Authenticator enabled.'))
            form.scrollIntoView({block:'center'})
            return
          }
          await refresh('Authenticator disabled.')
        }
      })
    }
  }

  function accountSettings(){
    const p=account.profile
    return section('Billing profile',`<p>Verified account · ${esc(p.email)}</p>
      <form id="profileEdit"><div class="fields"></div>
      <button class="btn primary">Save billing details</button></form>`)+
      section('Sign-in security',`<p>Sign-in email · ${esc(p.login)}</p>
        <details><summary>Change sign-in email</summary><p>Verify both addresses. Your order, renewal and domain contacts stay the same.</p>
        <form id="changeEmail"><div class="fields"><label>New sign-in email<input name="email" type="email" autocomplete="email" maxlength="140" required></label>
        <label>Current password<input name="current" type="password" autocomplete="current-password" required maxlength="128"></label></div>
        <div class="fields" id="emailCodes"></div><button class="btn outline">Send codes to both addresses</button></form></details>
        <form id="passwordEdit">
        <div class="fields"><label>Current password<input type="password" name="current" required maxlength="128" autocomplete="current-password"></label>
        <label>New password<input type="password" name="password" minlength="12" required maxlength="128" autocomplete="new-password"></label></div>
        <button class="btn outline">Change password</button></form>
        <form id="verificationEdit">
        <label class="salesCheck"><input type="checkbox" name="extra" ${p.extra?'checked':''}>Require an email code when signing in</label>
        <div class="fields"><label>Confirm password<input type="password" name="current" maxlength="128" required autocomplete="current-password"></label></div>
        <button class="btn outline">Update sign-in security</button></form>
        <p>Changing your password or security settings signs out other devices.</p>`)+
      factorForm()+section('Active sessions','<div id="sessionList" role="status">Checking sessions…</div>')
  }
  function setupAccount(){
    bindFactor()
    billingInputs($('#profileEdit .fields'),account.profile)
    for(const [form,op,label] of [['#profileEdit','client-save-profile','Billing details saved.'],['#passwordEdit','client-password','Password changed.'],
      ['#verificationEdit','client-security','Sign-in preference saved.']]){
      $(form).onsubmit=e=>{
        e.preventDefault()
        const body=Object.fromEntries(new FormData(e.target))
        run(async()=>{
          await api(op,{...body,revision:account.profile.revision,extra:!!body.extra})
          await refresh(label)
        })
      }
    }
    $('#changeEmail').onsubmit=e=>{
      e.preventDefault()
      const f=e.target
      run(async()=>{
        const result=await api('client-change-email',Object.fromEntries(new FormData(f)))
        if(!result.challenge)return refresh('Sign-in email updated.')
        f.elements.email.readOnly=true
        $('#emailCodes').innerHTML=['old','new'].map(k=>`<label>Code sent to ${k} address<input required name="${k}Code" minlength="32" maxlength="32"></label>`).join('')
        f.querySelector('button').textContent='Confirm sign-in email'
      })
    }
    const list=$('#sessionList')
    api('client-sessions').then(({sessions})=>{
      list.innerHTML=sessions.map(s=>`<div class="salesLine"><span>${s.current?'This device':'Other session'} · Expires ${esc(new Date(s.expires).toLocaleString())}</span>
        ${s.current?'':`<button class="link" data-remove="${esc(s.id)}">Sign out session</button>`}</div>`).join('')
      list.onclick=e=>{
        const id=e.target.dataset.remove
        if(id)run(async()=>{await api('client-remove-session',{id});await refresh('Session signed out.')})
      }
    }).catch(()=>{list.textContent='Could not load sessions. Refresh to try again.'})
  }
  function invoiceContact(o){
    const b=o.billing,p=o.prices
    if(!b||!p)return ''
    const parts=[b.company,b.address,b.city,b.region,b.postal,b.country].filter(Boolean)
    return `<p>${esc(parts.join(', '))}${b.tax_id?' · Tax ID '+esc(b.tax_id):''}</p>
      <p>Before tax · ${cash(p.net)} · Included tax (${p.rate/100}%) · ${cash(p.tax)} · Setup · ${cash(p.setup)}</p>`
  }

  let setupKey='',expandedTask=''
  function setups(){
    if(!account||account.limited)return []
    const items=[]
    for(const o of account.orders){
      if(o.payment!=='Paid'||!o.id.startsWith('O-'))continue
      for(const s of o.services){
        const state=setupState(o,s,Date.now())
        items.push({o,s,state,key:o.id+'-'+s.kind,title:s.hostname||o.setup?.host||s.label})
      }
    }
    return items.sort((a,b)=>Number(!a.state.next)-Number(!b.state.next)||Number(b.state.hosting)-Number(a.state.hosting))
  }
  const setupButton=(key,text)=>`<button type="button" class="link" data-setup="${esc(key)}">${esc(text)} ${ico('ArrowRight')}</button>`
  const setupMeter=({state})=>`<div class="vhMeter"><progress aria-label="Setup progress" value="${state.count}" max="${state.total}"></progress><b>${state.count} of ${state.total}</b></div>`
  function setupOverview(){
    const item=setups().find(x=>x.state.next)
    if(!item)return ''
    const next=item.state.steps.find(t=>!t[2])
    return `<section class="salesBox vhQuick"><div><small>${item.state.hosting?'Hosting':'Domain'} setup · ${wrap(item.title)}</small>
      <h2>${next[0]==='active'?'Review service status':esc(next[1])}</h2></div>
      ${setupMeter(item)}${setupButton(item.key,'Continue setup')}</section>`
  }
  function setupPage(){
    const items=setups()
    if(!items.length)return section('Service setup',`<p>Paid hosting plans and domain registrations will appear here. Check your order to review payment status.</p>
      <div class="actions"><button class="btn outline" data-tab="Orders">View orders</button>${links[0]}</div>`)
    const item=items.find(x=>x.key===setupKey)||items[0]
    const {o,s,title,state,key}=item
    setupKey=key
    const p=s.progress||{},ns=account.targets?.ns||[],ip=account.targets?.ip
    const sample=demo||account.channel==='preview'
    const others=items.map(x=>`<button type="button" class="vhSite" data-setup="${esc(x.key)}" aria-pressed="${x.key===key}">
      ${ico(x.state.hosting?'Server':'Globe')}<span>${wrap(x.title)}<small>${x.state.hosting?'Hosting':'Domain'} · ${x.state.count}/${x.state.total}</small></span></button>`).join('')
    const save=(task,value,caption,cls='outline')=>`<button class="btn ${cls}" data-step="${task}" data-value="${value}">${esc(caption)}</button>`
    const undo=(task)=>save(task,['site','email'].includes(task)?'':'false','Undo')
    const details=`<button class="link" data-order="${esc(o.id)}" data-view="${s.kind}">Service details ${ico('ChevronRight')}</button>`
    const help=action=>{
      const pending=o.requests.find(r=>r.kind===s.kind&&r.action===action&&r.state==='Open')
      return `<button class="link" data-assist="${esc(action)}">${ico('Headset')} ${pending?'Track '+esc(pending.id):esc(action)}</button>`
    }
    const panel=state.active&&state.hosting&&account.panel&&!sample?
      `<a class="btn outline" href="${esc(account.panel)}" target="_blank" rel="noopener noreferrer">Open cPanel ${ico('ArrowUpRight')}</a>`:links[2]
    const siteLink=!sample&&state.active&&/^[a-z0-9.-]+\.[a-z]{2,}$/.test(s.hostname)?
      `<a class="link" href="https://${esc(s.hostname)}/" target="_blank" rel="noopener noreferrer">View website ${ico('ArrowUpRight')}</a>`:''
    const verify=save('check','','Check now','primary')
    const manage=`<div class="actions">${details}<button class="link" data-order="${esc(o.id)}" data-view="order">View order</button></div>`
    const dnsTarget=state.hosting&&ip?`<p>Point the root A record to <b>${esc(ip)}</b>. Check the www record with your DNS provider.</p>`:
      ns.length?`<p>Use these nameservers if Veehoster manages DNS.</p>${ns.map(n=>`<code>${esc(n)}</code>`).join('')}`:
      '<p>Confirm the DNS settings with your host before editing records.</p>'
    const checkTime=p.checked?`<small>${sample?'Simulation':'Last check'} · ${esc(new Date(p.checked).toLocaleString('en-IN'))}${state.fresh?'':' · Check again for current results'}</small>`:''
    const records=Array.isArray(p.google)||Array.isArray(p.cloudflare)?
      ['google','cloudflare'].map(k=>`<p>${k==='google'?'Google':'Cloudflare'} · ${p.type===1?'A':'NS'} · ${esc(p[k]?.join(', ')||'No answer')}</p>`).join(''):''
    function body(task,done){
      if(task==='payment')return `<p>${esc(o.id)} · ${cash(o.total)} · ${day(o.created)}</p>${manage}`
      if(task==='active'){
        const job=state.hosting?o.setup:o.registrationJob
        const status=s.state==='Active'&&s.renewal<dateKey(Date.now())?'Renewal overdue':s.state
        return `<p>${esc(s.label)} · ${esc(status)}${s.renewal?' · Renewal '+day(s.renewal):''}</p>
          ${o.fulfillment==='On hold'?'<p>This order is on hold. Contact support before making changes.</p>':''}
          ${job?jobView({...job,renewal:s.renewal||job.renewal}):''}${manage}${done?'':help(state.hosting?'Hosting support':'Domain support')}`
      }
      if(!state.active)return `<p>Review your activation and renewal status before continuing.</p>${manage}`
      if(task==='dns')return `<p>Keep a copy of existing DNS, including MX and TXT records for email. For a migration, test the new site before switching traffic.</p>
        ${dnsTarget}<p>${esc(p.dns||'Unchecked')}${p.dnsManual?' · Confirmed by you':''}</p>${records}${checkTime}
        <small>${sample?'This preview uses simulated results.':'Check now sends this domain to Google and Cloudflare DNS. Results can differ while records update.'}</small>
        <div class="actions">${verify}${p.dnsManual?undo(task):!done&&(!state.fresh||p.dns!=='Mismatch')?save(task,'true','I verified my DNS externally'):''}
        ${help(state.hosting?'DNS assistance':'Change nameservers')}</div>`
      if(task==='ssl')return `<p>${sample?'This preview uses simulated results.':'Check now also queries Google and Cloudflare DNS for this domain.'}</p><p>In cPanel, open SSL/TLS Status and check your domain. Use Run AutoSSL if available. Verify HTTPS in your browser before launch.</p>
        <p>${esc(p.ssl||'Unchecked')}${p.expires?' · Certificate expires '+day(p.expires):''}${p.sslManual?' · Confirmed by you':''}</p>${checkTime}
        <div class="actions">${verify}${siteLink}${p.sslManual?undo(task):!done&&(!state.fresh||p.ssl!=='Invalid')?save(task,'true','I verified HTTPS'):''}${help('SSL assistance')}</div>`
      if(task==='site')return `<p>${done?'Confirmed by you · '+esc(p.site):'Choose the path that fits your site. Confirm only after testing your pages.'}</p>
        ${done?undo(task):`<div class="vhChoices">
          <div><b>WordPress</b><p>Open WordPress Manager in cPanel if available. Select this domain, use HTTPS and leave the directory empty for the root site. Avoid overwriting an existing installation.</p>
          <div class="actions">${save(task,'WordPress','Installed WordPress')}${help('WordPress assistance')}</div></div>
          <div><b>Upload files</b><p>Check the document root under Domains. Back it up, then use File Manager to upload the website and check the index page.</p>${save(task,'Uploaded','Uploaded and tested')}</div>
          <div><b>Move an existing website</b><p>Share the current host, platform and preferred time. Keep the old hosting active until you have checked the site and mail.</p>
          <div class="actions">${help('Website migration')}${save(task,'Migrated','Migration tested')}</div></div></div>`}`
      if(task==='email')return `<p>${done?'Your choice · '+esc(p.email):'In cPanel, open Email Accounts and choose Create. Use Connect Devices to set up your mail app. Test sending and receiving. Keep your existing MX records if another provider handles email.'}</p>
        <div class="actions">${done?undo(task):save(task,'Configured','Mailbox tested')+save(task,'External','Using another provider')+save(task,'Skipped','Skip for now')}${help('Business email setup')}</div>`
      return `<p>${done?'Completed on '+day(p.launched)+'.':state.hosting?'Check the mobile layout, HTTPS, forms and links. Confirm your backups and test the live address.':'Verify the domain spelling, renewal date and DNS settings.'}
        This records your review. It makes no changes to your website or DNS.</p>
        <div class="actions">${siteLink}${done?save(task,'false','Reopen checklist'):state.ready?save(task,'true',state.hosting?'Confirm website is live':'Finish setup','primary'):'<small>Complete the earlier steps first.</small>'}</div>`
    }
    const evidence=`<details><summary>Launch verification</summary>${state.steps.map(([id,label,done])=>{
      const manual=id==='dns'&&p.dnsManual||id==='ssl'&&p.sslManual
      const proof=['dns','ssl'].includes(id)
      const status=!done?'Pending':manual?'Confirmed manually':proof?sample?'Simulated':state.fresh?'Checked in the last day':'Recheck before publishing':
        ['site','email','launch'].includes(id)?'Customer confirmed':'Recorded'
      return '<p>'+esc(label)+' · '+status+'</p>'
    }).join('')}<p>Before publishing, test the public address, mobile layout, forms and email. Completing setup records your review only.</p></details>`
    const selected=expandedTask||state.next||'launch'
    const steps=state.steps.map(([id,label,done],i)=>`<details class="vhStep" data-task="${id}" ${selected===id?'open':''}>
      <summary><span class="vhNumber ${done?'isDone':''}">${done?ico('Check'):i+1}</span>${esc(label)}
        ${badge(done?'Done':id===state.next?'Next':'Pending',done?4:id===state.next?1:0)}</summary>
      <div>${body(id,done)}${done?'':`<p><a class="link" href="../help/#guide-${({payment:'billing',active:state.hosting?'hosting':'domain',dns:'domain',site:'wordpress',launch:'start'})[id]||id}">Read step-by-step instructions</a></p>`}</div></details>`).join('')
    const requests=o.requests.filter(r=>r.kind===s.kind)
    return `<div class="salesColumns vhSetup"><div class="salesBox">
      <div class="vhHead"><small>${state.hosting?'Hosting':'Domain'} · ${esc(o.id)}</small><h2>${wrap(title)}</h2>
      ${setupMeter(item)}</div>${evidence}${steps}</div>
      <aside><section class="salesBox"><h2>My services</h2>${others}</section>
      <section class="salesBox"><h2>Service management</h2>${manage}
      ${state.hosting?`<div class="actions">${panel}${help('Change plan')}</div>`:''}
      <div class="actions">${help(state.hosting?'Hosting support':'Domain support')}</div>
      ${requests.slice(0,4).map(r=>`<p>${esc(r.action)} · ${esc(r.state)}<small>${esc(r.response||r.id)}</small></p>`).join('')}</section></aside></div>`
  }
  function openSetup(key){
    setupKey=key
    expandedTask=''
    tab='Setup'
    render()
    window.scrollTo(0,0)
    $('.vhSetup h2')?.setAttribute('tabindex','-1')
    $('.vhSetup h2')?.focus({preventScroll:true})
  }
  function setupAction(b){
    const item=setups().find(i=>i.key===setupKey)
    if(!item)return
    const {o,s}=item
    if(b.dataset.assist){
      show(o,s.kind)
      const select=$('#serviceRequest select')
      if(select&&Array.from(select.options).some(opt=>opt.value===b.dataset.assist)){
        select.value=b.dataset.assist;select.onchange?.()
        $('#serviceRequest input[name=details]').focus()
      }else $('#salesDialog .salesHistory')?.scrollIntoView({block:'nearest'})
      return
    }
    const task=b.dataset.step,raw=b.dataset.value,value=raw==='true'?true:raw==='false'?false:raw
    run(async()=>{
      b.disabled=true
      $('#salesNotice').textContent=task==='check'?'Checking service settings…':'Saving…'
      try{
        await api('client-setup',{id:o.id,kind:s.kind,hostname:s.hostname,version:s.setupVersion||0,task,value})
        expandedTask=task==='check'?(b.closest('details').dataset.task):''
        await refresh(task==='check'?'Check complete. Review the results below.':'Setup progress saved.')
        const next=$('.vhStep[open] summary')
        next?.focus({preventScroll:true})
        next?.scrollIntoView({block:'nearest'})
      }catch(error){b.disabled=false;$('#salesNotice').textContent='';throw error}
    })
  }

  const wrap=value=>esc(value).replace(/([a-zA-Z0-9._@-]{13})/g,'$1<wbr>')
  const badge=(label,tone=0)=>`<span class="salesBadge tone${tone}">${esc(label)}</span>`
  const status=o=>badge(o.payment,{Paid:4,Failed:5,Pending:3}[o.payment]||0)
  const button=(action,text,icon,cls='link')=>`<button type="button" class="${cls}" data-do="${action}">${ico(icon)} ${text}</button>`
  const empty=msg=>`<p class="salesEmpty">${msg}</p>`
  const section=(title,content,target)=>`<section class="salesBox"><div class="salesLine"><h2>${title}</h2>
    ${target?`<button class="link" data-tab="${target}">View all ${ico('ArrowRight')}</button>`:''}</div>${content}</section>`
  function row(o,view,icon,title,caption,tag,value=''){
    return `<button class="salesRow" data-order="${esc(o.id)}" data-view="${view}"><span class="salesAvatar">${ico(icon)}</span>
      <span><b>${wrap(title)}</b><small>${wrap(caption)}</small></span>${tag}<b>${esc(value)}</b>${ico('ChevronRight')}</button>`
  }
  function orderRow(o){
    return row(o,'order','ShoppingBag',o.id,day(o.created)+' · '+o.fulfillment,status(o),cash(o.total))
  }
  function serviceRow({o,s,days}){
    const dated=days!==null, soon=s.notice && dated && days<=s.notice
    const when=days===0?'Due today':days<0?'Past due':days===1?'Tomorrow':days+' days'
    return row(o,s.kind,s.kind==='hosting'?'Server':'Globe',s.hostname||s.label,
      (s.kind==='hosting'?'Hosting':'Domain')+' · '+(tab==='Renewals'&&s.bill?day(s.renewal):s.term),
      s.kind==='hosting'&&s.bill?.access&&s.state!=='Active'?badge(s.state,s.state==='Restoring'?3:5):
      s.bill&&['Pending','Review','Paid'].includes(s.bill.payment)?badge(s.bill.payment,s.bill.payment==='Paid'?4:3):dated && (soon||days<=0)?badge(when,days<=0?5:3):badge(s.state,s.state==='Active'?4:0),
      s.bill&&tab==='Renewals'?cash(s.bill.total):dated?day(s.renewal):'')
  }
  function content(){
    const orders=account.orders, invoices=orders.filter(o=>o.invoice)
    const services=orders.flatMap(o=>o.services.map(s=>({o,s,days:s.renewal?
      (Date.parse(s.renewal)-Date.parse(dateKey(Date.now())))/86400000:null})))
      .sort((a,b)=>(a.days??Infinity)-(b.days??Infinity))
    const renewals=services.filter(r=>r.days!==null)
    const reminders=renewals.filter(r=>r.s.bill?.payment!=='Paid' && r.s.notice && r.days<=r.s.notice)
    const payments=orders.flatMap(o=>o.attempts.map(a=>({o,a}))).sort((a,b)=>b.a.created-a.a.created)
    const open=orders.reduce((n,o)=>n+o.requests.filter(r=>r.state==='Open').length,0)
    const list=(rows,render,msg)=>rows.map(render).join('')||empty(msg)
    if(tab==='Tickets'&&!account.limited)return '<div id="ticketList" class="vhTools" aria-live="polite"></div>'
    if(tab==='Team'&&!account.limited)return '<div class="vhTools" id="teamDesk" aria-live="polite"></div>'
    if(tab==='Websites'&&!account.limited)return '<div class="vhTools" id="mySites" aria-live="polite"></div>'
    if(tab==='Projects'&&!account.limited)return '<div class="vhTools" id="myProjects" aria-live="polite"></div>'
    if(tab==='Inbox'&&!account.limited)return inboxPage()
    if(tab==='Setup')return setupPage()
    if(tab==='Profile'&&account.profile)return accountSettings()
    if(tab==='Orders')return section('Order history',(account.business?'<button class="link" id="statement">Download service statement</button>':'')+list(orders,orderRow,'No orders yet.'))
    if(tab==='Hosting'||tab==='Domains')return (account.business?section(tab==='Hosting'?'Manage websites':'Domain management',
      (tab==='Hosting'?'<p>Review site health and migration progress. Open your plan below for cPanel, email and backups.</p>':'<p>Select a domain to view DNS and transfer requests. Use Websites to request several renewal reviews together.</p>')+
      '<button class="link" data-tab="Websites">Websites and renewal requests</button>'):'')+section(tab==='Hosting'?'Hosting plans':'Domain names',
      list(services.filter(r=>r.s.kind===(tab==='Hosting'?'hosting':'domain')),serviceRow,'No matching services yet.'))
    const due=renewals.filter(({s})=>s.bill&&s.bill.payment!=='Paid')
    if(tab==='Invoices')return (due.length?section('Renewal invoices',list(due,({o,s})=>row(o,s.kind,'ReceiptText',
      s.bill.id,s.hostname+' · '+day(s.renewal),badge(s.bill.payment,3),cash(s.bill.total)))):'')+section('Paid invoices',list(invoices,o=>row(o,'invoice','ReceiptText',
      docNumber(o),day(o.invoice.issued)+' · '+o.id,status(o),cash(o.total)),'Invoices appear after payment is confirmed.'))
    if(tab==='Payments')return section('Payment history',list(payments,({o,a})=>row(o,'order','Wallet',a.txn,
      day(a.created)+' · Attempt '+a.attempt,badge(a.state,a.state==='Paid'?4:0),cash(o.total)),'No payment attempts yet.'))
    if(tab==='Renewals')return section('Renewal schedule',`<p>Select a service to review your invoice, pay once with PayU or choose email and WhatsApp reminders. Dates use India time.</p>`+
      list(renewals,serviceRow,'Confirmed renewal dates will appear here.'))
    const metrics=[['ShoppingBag','Orders',orders.length,orders.filter(o=>o.payment==='Pending').length+' awaiting payment'],
      ['Server','Services',services.filter(r=>r.s.state==='Active'&&r.days>=0).length,'Active plans & domains'],
      ['Bell','Reminders',reminders.length,'Renewals to review'],['ReceiptText','Invoices',invoices.length,'Paid orders']]
    const hosting=orders.find(o=>o.setup?.kind==='hosting'&&!o.setup.extension)
    const registration=orders.find(o=>o.registrationJob)
    const subscription=services.find(({s})=>s.kind==='hosting'&&s.term==='annual')
    const domain=services.find(r=>r.s.kind==='domain'&&r.s.bill)||services.find(r=>r.s.kind==='domain'&&orders.some(p=>p.setup?.host===r.s.hostname))
    const examples=demo&&hosting&&domain&&subscription&&registration?section('Automatic fulfilment',`<p>Try a simulated PayU payment. No provider accounts or domains will change.</p>
      <div class="actions"><button class="btn primary" data-example="register" data-order="${registration.id}" data-view="order">${ico('Globe')} ${registration.payment==='Paid'?'View registered domain':'Try domain registration'}</button>
      <button class="btn outline" data-example="extend" data-order="${subscription.o.id}" data-view="hosting">${ico('Server')} ${subscription.s.bill?'Try hosting renewal':'View renewed hosting'}</button></div>
      <div class="actions"><button class="btn outline" data-example="setup" data-order="${hosting.id}" data-view="order">${ico('Server')} ${hosting.payment==='Paid'?'View cPanel setup':'Try hosting setup'}</button>
      <button class="btn outline" data-order="${domain.o.id}" data-view="domain">${ico('Globe')} ${domain.s.bill?'Try domain renewal':'View renewed domain'}</button></div>`):''
    const next=due.find(r=>!['Paid','Pending','Review'].includes(r.s.bill.payment))
    const action=next?`<button class="btn white" data-order="${next.o.id}" data-view="${next.s.kind}">Review invoice ${ico('ArrowRight')}</button>`:links[0]
    return `<div class="salesMetrics">${metrics.map(([icon,title,n,hint])=>
      `<article><span>${ico(icon)} ${title}</span><strong>${n}</strong><small>${esc(hint)}</small></article>`).join('')}</div>
      ${account.business&&orders.some(o=>o.migrate&&o.payment==='Paid'&&!(account.care||[]).some(e=>e.lead===o.id))?section('Start your migration','<p>Tell us about your existing host before you change DNS.</p><button class="link" data-tab="Websites">Complete migration brief</button>'):''}
      ${setupOverview()}
      ${account.business?section('Account access and documents',`<p>${account.inbox?.enrolled?'Authenticator enabled':'Review sign-in protection under Profile.'}</p><div class="actions"><button class="link" data-tab="Team">Team and documents</button><button class="link" data-tab="Websites">Website health</button><button class="link" data-tab="Tickets">Support · ${open} open</button></div>`):''}
      <section class="deskSpot"><div><span>${ico('CalendarClock')} ${next?'Next renewal':'Services'}</span>
        <h2>${next?wrap(next.s.hostname):'Explore new services'}</h2>
        <p>${next?(next.s.kind==='domain'?'Domain':'Hosting')+' · '+cash(next.s.bill.total)+' · Due '+day(next.s.renewal):'Add hosting or register a domain.'}</p></div>${action}</section>
      <div class="salesColumns">${section('Recent orders',list(orders.slice(0,4),orderRow,'No orders yet.'),'Orders')}
      ${section('Renewal reminders',list(reminders.slice(0,4),serviceRow,'No reminders due. View all to check your schedule.'),'Renewals')}</div>
      ${section('Your services',list(services,serviceRow,'Your hosting plans and domains will appear here.'))}
      ${examples}${open?`<p>${open} open service request${open===1?'':'s'}. Select the service to track progress.</p>`:''}`
  }
  function render(message=''){
    const {limited,orders,channel}=account
    const name=account.profile?.name||orders[0]?.name||'Client'
    const menu=limited?tabs:{Overview:tabs.Overview,Setup:'CircleCheck',...tabs,...account.business?{Team:'Shield',Websites:'Globe',Projects:'CircleCheck'}:{},Tickets:'Headset',Inbox:'Bell',...(account.profile?{Profile:'Shield'}:{})}
    const nav=Object.entries(menu).map(([key,icon])=>
      `<button data-tab="${key}" aria-pressed="${key===tab}">${ico(icon)} ${key}</button>`).join('')
    if(account.inbox?.recovered)message='Recovery key used. Open Profile and set up your authenticator again before signing out.'
    root.innerHTML=workspace({role:limited?'Guest':'Client',name,nav,demo:demo||channel!=='live',
      title:limited?'Order overview':tab==='Overview'?'Welcome, '+name.split(' ')[0]:tab,
      subtitle:limited?'Sign in for your full history and service controls.':tab==='Overview'?'Here’s what’s happening with your services.':'Manage your account · '+(orders[0]?.email||name),
      actions:button('refresh','Refresh','RefreshCw','btn outline')+links[0],
      exit:button('exit',demo?'Exit demo':limited?'Sign in':'Sign out',limited?'LogIn':'LogOut'),
      links:links[1],content:`<div id="salesNotice" role="status">${esc(message)}</div><div class="portalError" role="alert"></div>
      ${account.drafts?.length&&tab==='Overview'?section('Saved drafts',account.drafts.map(d=>{
        const path={planner:'website-planner',migration:'client-acquisition-hub',domain:'domains'}[d.tool]
        return `<p><a class="link" href="../${path}/?resume=${d.tool}${d.tool==='migration'?'#migration':''}">Continue ${esc(d.tool)}</a> · saved until ${day(d.expires)}</p>`
      }).join('')):''}
      ${account.saved&&tab==='Overview'?'<section class="salesBox"><h2>Continue your purchase</h2><p>Saved until '+day(account.saved.expires)+'. Prices and availability will be checked again.</p><a class="link" href="../pricing/?resume=1">Review saved cart</a> <button class="link" id="forgetBasket">Remove saved cart</button></section>':''}
      ${content()}<dialog id="salesDialog" aria-labelledby="dialogTitle"></dialog>`})
    if(tab==='Team'&&!limited)memberView($('#teamDesk'),api)
    if(tab==='Websites'&&!limited)careView($('#mySites'),api,true,'','',account.orders)
    if(tab==='Projects'&&!limited)projectView($('#myProjects'),api,true)
    if(tab==='Profile'&&account.profile)setupAccount()
    if(tab==='Tickets'&&!limited)clientTickets()
    if(tab==='Inbox'&&!limited)bindInbox()
    if($('#statement'))$('#statement').onclick=statement
    if($('#forgetBasket'))$('#forgetBasket').onclick=()=>run(async()=>{await api('client-cart',{action:'forget'});await refresh()})
    const serviceRecords=orders.flatMap(o=>o.services.map(s=>[s.hostname||s.label,s.kind+' · '+o.id,()=>show(o,s.kind)]))
    const notices=orders.flatMap(o=>o.services.filter(s=>s.bill&&s.bill.payment!=='Paid').map(s=>
      [s.hostname,'Renewal · '+day(s.renewal),()=>show(o,s.kind)]))
    for(const item of setups())if(item.state.next)notices.push([item.title,'Continue setup',()=>openSetup(item.key)])
    if(!limited){
      const unread=inboxItems().filter(i=>!i.read)
      notices.splice(0,notices.length,...unread.map(i=>[i.label,i.group,()=>{tab='Inbox';render()}]))
    }
    bindWorkspace(notices,[...serviceRecords,...orders.map(o=>[o.id,(o.invoice?.number||'Order')+' · '+o.payment,()=>show(o,'order')])])
  }

  function download(name,type,content){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([content],{type}))
    a.download=name
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),6000)
  }
  function calendar(o,s){
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veehoster//Renewals//EN','BEGIN:VEVENT',
      'UID:'+o.id+'-'+s.kind+'@veehoster.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+s.renewal.replaceAll('-',''),
      'SUMMARY:'+(demo?'Demo ':'')+'Veehoster '+s.kind+' renewal '+o.id]
    if(s.notice)lines.push('BEGIN:VALARM','TRIGGER:-P'+s.notice+'D','ACTION:DISPLAY','DESCRIPTION:Review your renewal','END:VALARM')
    lines.push('END:VEVENT','END:VCALENDAR','')
    download(o.id+'-'+s.kind+'.ics','text/calendar;charset=utf-8',lines.join('\r\n'))
  }
  function invoice(o){
    return `<h3>Veehoster · ${esc(docNumber(o))}</h3>${docDetails(o)}
      <p>${o.channel!=='live'?'Sample invoice · No live payment · ':''}${day(o.invoice.issued)} · Paid in INR</p>
      ${o.email?'<p>Billed to '+esc(o.name)+' · '+esc(o.email)+'</p>':''}<p>Order ${esc(o.id)}</p>
      <ul>${o.lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
      ${invoiceContact(o)}<h3>Total paid · ${cash(o.total)}</h3><p>Transaction ${esc(o.attempts[0].txn)}</p>`
  }
  function setupView(o){
    return [o?.registrationJob,o?.setup].filter(Boolean).map(jobView).join('')
  }
  function jobView(j){
    const hosting=j.kind==='hosting'
    return `<div class="salesDetail"><div class="salesLine"><b>${j.kind==='registration'?'ResellerClub registration':hosting?(j.extension?'Hosting renewal':'WHM / cPanel setup'):'ResellerClub renewal'}</b>
      ${badge(j.state,j.state==='Completed'?4:j.state==='Review'?5:3)}</div>
      <p>${esc(j.host)} · ${esc(j.note)}</p>
      ${j.state==='Review'?'<p>Keep your payment reference. Ask support to review this order before any further payment or registration.</p>':
        ['Checking','Queued','Verifying'].includes(j.state)?'<p>We are checking activation. Refresh the order to see updates. No further payment is needed.</p>':''}
      ${j.challenge?`<p>Add this TXT record with your DNS provider. We check it automatically. Leave nameservers unchanged.</p>
        <p><b>Name</b> _veehoster.${esc(j.host)}<br><b>Value</b> ${esc(j.challenge)}</p>`:''}
      ${j.renewal?`<p>${hosting?'Next renewal':'New expiry'} · ${day(j.renewal)}</p>`:''}
      ${j.username?`<p>cPanel username · <b>${esc(j.username)}</b></p>
        <p>${demo?'Sample account only.':'Use the password reset option on your cPanel sign-in page or contact support for first access.'}</p>`:''}
      ${demo&&j.kind==='registration'&&j.state==='Awaiting payment'?`<form id="demoRegistration">
        <label class="salesCheck"><input type="checkbox" required>Approve one year for the sample registrant ${esc(j.contact)}</label>
        <button class="btn primary">${ico('Wallet')} Simulate PayU success</button></form>`:''}
      ${demo&&hosting&&!j.extension&&j.state==='Awaiting payment'?`<div class="actions">${button('demoHost','Simulate PayU success','Wallet','btn primary')}</div>`:''}
      </div>`
  }
  function orderView(o){
    return `<div class="salesLine"><h3>${cash(o.total)}</h3>${status(o)}</div>
      <p>${day(o.created)} · ${esc(o.fulfillment)}</p>
      <ul>${o.lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
      ${invoiceContact(o)}
      <p>${({Pending:'Awaiting confirmation. Check the status before paying again.',Review:'Your payment needs review. Contact support with the order reference.',
        Paid:o.fulfillment==='Completed'?'Service setup completed.':'Payment confirmed. Follow the service setup details below.',
        Failed:'Payment failed. A retry keeps the same order reference.'})[o.payment]||''}</p>
      ${orderProgress(o)}${refundView(o)}${setupView(o)}<div class="salesDetail"><b>Payment timeline</b>
      ${o.attempts.map(a=>`<p>${day(a.created)} · Attempt ${a.attempt} · ${esc(a.state)}<br>
      ${esc(a.txn)}${a.provider?' · '+esc(a.provider):''}</p>`).join('')}</div>
      <div class="actions">${o.invoice?button('invoice','View invoice','ReceiptText','btn primary'):''}
      ${!demo&&!account.limited&&o.id.startsWith('O-')&&o.payment==='Failed'&&o.attempts[0]?.attempt<4?
        button('retry','Retry payment · '+cash(o.total),'Wallet','btn primary'):''}
      ${o.payment==='Pending'&&!account.limited?button('verify','Check payment','RefreshCw','btn outline'):''}
      ${o.services.map(s=>button(s.kind,s.kind==='domain'?'Domain':'Hosting',s.kind==='domain'?'Globe':'Server')).join('')}</div>`
  }
  function billSummary(o,s){
    const b=s.bill
    return `<h3>Renewal invoice · ${esc(b.id)}</h3>
      <p>${o.channel==='live'?'':'Sample invoice · '}Issued ${day(b.issued)} · Due ${day(b.due)}</p>
      <p>${esc(o.name)} · ${esc(o.email)}</p><p>${esc(b.hostname)} · ${esc(s.kind)} · ${esc(b.term)}</p>
      <h3>${cash(b.total)} · ${esc(b.payment)}</h3>`
  }
  function billView(o,s){
    const b=s.bill
    if(!b)return s.renewal?'<p>Invoices appear up to 60 days before renewal. Contact support if a due invoice is missing.</p>':''
    const expired=b.due<dateKey(Date.now())
    const blocked=['Suspending','Restoring','Review'].includes(b.access)
    const pay=['Due','Failed'].includes(b.payment)&&(!expired||b.latePayment)&&!blocked&&b.attempt<4
    const suspended=b.access==='Suspended'
    const notice=b.access==='Scheduled'&&b.suspendOn&&b.payment!=='Paid'?
      'Unpaid hosting is scheduled for suspension on '+day(b.suspendOn)+' (IST).':
      suspended&&b.payment==='Paid'?'Payment confirmed. Reactivation is awaiting verification.':
      suspended?'Hosting is suspended. After payment, your new term starts when access is restored.':
      blocked?b.accessNote||'Check the hosting status with support.':''
    const preview=o.channel==='preview'
    return `<div class="salesDetail">${billSummary(o,s)}
      ${notice?`<p><b>${esc(notice)}</b></p>`:''}
      <p>${b.payment==='Paid'?'Payment confirmed. Your next service date will appear after the extension is verified.':
        b.payment==='Pending'?'Payment pending. Check the status before making another payment.':
        pay?'One-time payment. We verify the service extension separately.':
        'Contact support to review the renewal before paying.'}</p>
      <div class="actions">${button('billDownload','Download invoice','FileDown')}</div>
      ${demo&&b.access==='Scheduled'&&pay?`<div class="actions">${button('demoOverdue','Simulate overdue suspension','CalendarClock')}</div>`:''}
      ${pay?`<form id="renewPay"><label class="salesCheck"><input type="checkbox" required>${preview?'Simulate a one-time PayU payment':'Approve a one-time payment'} of ${cash(b.total)}</label>
        <button class="btn primary">${ico('Wallet')} ${preview?'Try PayU checkout':o.channel==='sandbox'?'PayU sandbox':'Pay with PayU'}</button></form>`:''}
      ${b.payment==='Pending'?`<div class="actions">${preview?button('Paid','Simulate success','Check','btn primary')+button('Failed','Simulate failure','X'):button('billVerify','Check payment','RefreshCw')}</div>`:''}
      ${b.alerts.map(a=>`<p>${esc(a.event||'Renewal')} · ${esc(a.channel)} · ${esc(a.state)} · ${day(a.updated)}</p>`).join('')}</div>`
  }
  function channelOptions(s){
    if(!s.renewal)return ''
    return `<p>Send one renewal reminder per selected channel. Choose Off to stop all messages for this service. ${account.channel==='live'?'':'Preview only. No messages will be sent.'}</p>
      <label class="salesCheck"><input type="checkbox" name="email" ${s.email?'checked':''}>Email my account address</label>
      <label class="salesCheck"><input type="checkbox" name="whatsapp" ${s.whatsapp?'checked':''} ${s.phoneHint?'':'disabled'}>
      WhatsApp ${s.phoneHint?'· ending in '+esc(s.phoneHint):'· contact support to verify your mobile number'}</label>
      <label class="salesCheck"><input type="checkbox" name="billing" ${s.billing?'checked':''}>
        Also send ${s.kind==='hosting'?'overdue payment reminders, suspension warnings and reactivation confirmations':'overdue payment reminders'} on the selected channels.</label>`
  }
  async function renew(o,s,outcome){
    const b=s.bill,restoring=b.access==='Suspended'
    const result=await api('client-renew',{id:o.id,kind:s.kind,bill:b.id,total:b.total,attempt:b.attempt,confirm:true,outcome})
    if(result.gateway)return launchPayment(result)
    else await refresh('',o.id,s.kind,demo&&result.payment==='Paid'?'Paid · Payment confirmed. '+(s.kind==='domain'?'Domain renewed for one year.':restoring?'Hosting reactivated for one year.':'Hosting renewed for one year.'):'Preview payment · '+result.payment)
  }
  function launchPayment(result){
    if(result.gateway){
      const target={sandbox:'https://test.payu.in/_payment',live:'https://secure.payu.in/_payment'}[account.channel]
      if(!target||result.gateway.action!==target||demo)throw Error('Check the payment destination.')
      const form=document.createElement('form')
      form.method='post'
      form.action=target
      for(const [name,value] of Object.entries(result.gateway.fields)){
        const input=document.createElement('input')
        input.type='hidden'
        input.name=name
        input.value=value
        form.append(input)
      }
      document.body.append(form)
      form.submit()
      form.remove()
    }
  }
  function serviceView(o,s){
    const due=s.renewal&&s.renewal<dateKey(Date.now())
    const extension=account.orders.find(p=>p.setup?.kind===s.kind&&p.setup.extension&&p.setup.host===s.hostname&&
      (p.id===s.bill?.id||p.setup.renewal===s.renewal))
    const setup=s.kind==='hosting'?{setup:o.setup&&{...o.setup,renewal:extension?'':s.renewal}}:
      {registrationJob:o.registrationJob}
    const requests=o.requests.filter(r=>r.kind===s.kind)
    const actions=s.actions.filter(a=>!(s.bill&&a.startsWith('Renew')&&(!due||s.bill.latePayment))&&!requests.some(r=>r.action===a&&r.state==='Open'))
    const access=s.kind==='hosting'?(!account.limited&&account.channel!=='preview'&&account.panel&&setupState(o,s,Date.now()).active?
      `<a class="link" href="${esc(account.panel)}" target="_blank" rel="noopener noreferrer">Open cPanel ${ico('ArrowUpRight')}</a>`:links[2]):''
    return `<h3>${esc(s.label)}</h3><p>${esc(s.kind==='hosting'&&s.hostname?s.hostname+' · ':'')}${esc(s.term)} · ${esc(due&&s.state==='Active'?'Renewal overdue':s.state)}</p>
      <p>${s.renewal?'Renewal date · '+day(s.renewal):'Renewal date awaiting confirmation'}</p>
      <div class="actions">${button('order','View order','ShoppingBag')}${access}${!account.limited&&o.payment==='Paid'&&o.id.startsWith('O-')?setupButton(o.id+'-'+s.kind,'Setup guide'):''}</div>
      ${account.limited?'<p>Sign in to manage this service.</p>':o.payment!=='Paid'?'<p>Service controls become available after payment.</p>':`
      ${!demo&&account.business?`<details data-changes><summary>${s.kind==='hosting'?'Plan, resources, DNS and recovery':'Nameservers and DNS'} · Review changes</summary><div></div></details>`:''}
      ${serviceHealth(o,s)}${setupView(extension)}${extension&&s.kind==='domain'?'':setupView(setup)}${billView(o,s)}
      <form id="remind"><div class="fields"><label>Reminder timing<select name="days">
      ${[0,1,7,14,30,60].map(n=>`<option value="${n}" ${n===s.notice?'selected':''}>${n?n+' day'+(n===1?'':'s')+' before':'Off'}</option>`).join('')}
      </select></label></div>${channelOptions(s)}<div class="actions"><button class="btn outline">${ico('Bell')} Save reminder</button>
      ${s.renewal?button('calendar','Add to calendar','CalendarPlus'):''}</div></form>
      ${s.recent?.length?`<details class="salesDetail"><summary>Previous invoice messages</summary>
        ${s.recent.map(a=>`<p>${esc(a.event)} · ${esc(a.channel)} · ${esc(a.state)}<br>${esc(a.bill)} · ${day(a.updated)}</p>`).join('')}</details>`:''}
      ${requests.length?`<div class="salesHistory"><h3>Request history</h3><ol>${requests.map(r=>
        `<li><b>${esc(r.action)} · ${esc(r.state)}</b><small>${esc(r.id)} · ${day(r.created)}</small>
        <p>${esc(r.details)}</p>${r.response?`<p>Veehoster · ${esc(r.response)}</p>`:''}</li>`).join('')}</ol></div>`:''}
      ${actions.length?`<form id="serviceRequest"><div class="fields"><label>Service request<select name="action">
        ${actions.map(a=>`<option>${esc(a)}</option>`).join('')}</select></label>
        <a class="link" data-help-link href="../help/#guide-${s.kind}">Check common issues first</a>
        <p data-request-tip role="status"></p><label hidden data-check-order>Repeat the order ID ${esc(o.id)}<input name="confirm" autocomplete="off"></label>
        <label>Details<input name="details" maxlength="400" placeholder="Describe your request"></label></div>
        <p>Leave out passwords and payment details. Requests require review and never charge your card automatically.</p>
        <label class="salesCheck"><input type="checkbox" required>${demo?'Save a sample request in this tab':'Send this request to Veehoster for review'}</label>
        <button class="btn primary">${ico('Headset')} ${demo?'Save sample request':'Submit request'}</button></form>`:''}`}`
  }
  function show(o,view,message=''){
    const dialog=$('#salesDialog'), s=o.services.find(s=>s.kind===view)
    const title=view==='invoice'?'Invoice':s?s.kind==='hosting'?'Hosting details':'Domain details':o.id
    dialog.innerHTML=`<div class="dialogHead"><h2 id="dialogTitle">${esc(title)}</h2>
      <button id="salesClose" aria-label="Close">${ico('X')}</button></div><div id="salesForm">
      <p role="status">${esc(message)}</p>
      ${s?serviceView(o,s):view==='invoice'?invoice(o)+`<div class="actions">
        <button type="button" class="btn outline" data-pdf>Download PDF</button>${button('download','Download invoice','FileDown','btn primary')}${button('order','View order','ShoppingBag')}</div>`:orderView(o)}
      <div class="portalError" role="alert"></div></div>`
    $('#salesClose').onclick=()=>dialog.close()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    bindService(dialog,o)
    if(s&&!demo&&!account.limited)serviceCentre(dialog,o,s)
    const requestForm=dialog.querySelector('#serviceRequest')
    if(requestForm){
      const choice=requestForm.elements.action
      choice.onchange=()=>{
        const value=choice.value
        const tips={
          'Change nameservers':'List the new nameservers. Save the current DNS zone and email records before a change.',
          'DNS changes':'Include record type, hostname, current value, replacement and TTL. Keep private keys out of the request.',
          'Domain transfer':'Confirm the transfer direction and current registrar. Support will verify eligibility and arrange a private handoff.',
          'Change domain lock':'Specify lock or unlock, the reason and the required window. We verify ownership first.',
          'Update domain contact':'Specify which contact role needs updating. Do not attach identity documents.',
          'Verify ownership':'Ask for a DNS verification challenge. Do not send passwords.',
          'Renewal preferences':'Describe the desired renewal term. No automatic charge will be made.',
          'PHP version':'Include current and target versions. Confirm application compatibility and backups.',
          'Additional website':'List an existing domain covered by your hosting plan.',
          'Email accounts':'Specify mailbox names and storage needs. Create passwords only in cPanel.',
          'Restore request':'Include the backup date and the files or database to restore.',
          'Website migration':'Use Websites to submit your brief and approve previews.'
        }
        requestForm.querySelector('[data-request-tip]').textContent=tips[value]||''
        const verify=['Change domain lock','Update domain contact','Domain transfer','Verify ownership','Renewal preferences','PHP version','Additional website'].includes(value)
        requestForm.elements.confirm.required=verify
        requestForm.querySelector('[data-check-order]').hidden=!verify
        requestForm.elements.confirm.value=''
        const topic=/Renew|plan|Cancel|Upgrade|Downgrade/.test(value)?'billing':/DNS|domain|nameserver/.test(value)?'domain':/email/i.test(value)?'email':/migration/.test(value)?'migration':/SSL/.test(value)?'ssl':/WordPress/.test(value)?'wordpress':s.kind
        requestForm.querySelector('[data-help-link]').href='../help/#guide-'+topic
      }
      choice.onchange()
    }
    dialog.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{
      const action=b.dataset.do
      if(action==='demoOverdue'&&demo)run(async()=>{
        await api('demo-overdue',{id:o.id,kind:s.kind})
        await refresh('',o.id,s.kind,'Grace period ended. Sample hosting suspended.')
      })
      else if(action==='demoHost'&&demo)run(async()=>{
        await api('demo-host',{id:o.id})
        await refresh('',o.id,'order','Payment confirmed. Your sample cPanel account is ready.')
      })
      else if(action==='download')download(docNumber(o)+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(docNumber(o))}</title><body>${invoice(o)}</body></html>`)
      else if(action==='billDownload')download(s.bill.id+'.html','text/html;charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>Veehoster · ${esc(s.bill.id)}</title><body><h2>Veehoster</h2>${billSummary(o,s)}</body></html>`)
      else if(action==='Paid'||action==='Failed')run(()=>renew(o,s,action))
      else if(action==='billVerify')run(async()=>{
        await api('client-refresh',{id:s.bill.id})
        await refresh('',o.id,s.kind,'Payment status refreshed.')
      })
      else if(action==='calendar')calendar(o,s)
      else if(action==='retry')run(async()=>{
        const result=await api('order-retry',{id:o.id,attempt:o.attempts[0].attempt})
        if(result.gateway)return launchPayment(result)
        await refresh('Payment attempt created.',o.id,'order')
      })
      else if(action==='verify')run(async()=>{
        await api('client-refresh',{id:o.id})
        await refresh('',o.id,'order','Payment status refreshed.')
      })
      else show(o,action)
    })
    dialog.querySelectorAll('form:not([data-service])').forEach(form=>form.onsubmit=e=>{
      e.preventDefault()
      if(form.id==='demoRegistration'&&demo)return run(async()=>{
        await api('demo-register',{id:o.id,approved:true})
        await refresh('',o.id,'order','Payment confirmed. Your sample domain is active.')
      })
      if(form.id==='renewPay')return run(()=>renew(o,s))
      const data=Object.fromEntries(new FormData(form)), reminder=form.id==='remind'
      run(async()=>{
        if(reminder&&Number(data.days)&&data.billing&&!data.email&&!data.whatsapp)
          throw Error('Choose email or verified WhatsApp for billing updates.')
        if(!reminder && !data.action.startsWith('Renew') && data.details.trim().length<3)throw Error('Add a short description of your request.')
        await api(reminder?'client-reminder':'client-request',{id:o.id,kind:s.kind,...(reminder?{days:Number(data.days),email:!!Number(data.days)&&!!data.email,
            whatsapp:!!Number(data.days)&&!!data.whatsapp,billing:!!Number(data.days)&&!!data.billing,consent:!!(data.email||data.whatsapp)}:
          {action:data.action,details:data.details.trim(),confirm:data.confirm,consent:true})})
        await refresh('',o.id,view,reminder?'Reminder saved.':demo?'Sample request saved.':'Request sent for review.')
      })
    })
  }
  async function refresh(message='',id,view,detail){
    account=await api('client-dashboard',ticket?{ticket}:{})
    if(!account.limited){
      ticket=''
      if(!demo&&!setupKey&&tab==='Overview'&&new URLSearchParams(location.search).get('recent')==='1'){
        let latest
        try{latest=JSON.parse(sessionStorage.getItem('vee.checkout.v33'))?.id}catch{}
        const match=setups().find(item=>item.o.id===latest)
        if(match){tab='Setup';setupKey=match.key}
      }
    }
    const visible=$('dialog[open]')
    render(message)
    const order=id&&account.orders.find(o=>o.id===id)
    if(visible&&order)show(order,view,detail)
  }
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||busy)return
    if(b.dataset.setup){$('dialog[open]')?.close();return openSetup(b.dataset.setup)}
    if(b.closest('dialog'))return
    if(b.dataset.step||b.dataset.assist)return setupAction(b)
    if(b.dataset.tab){expandedTask='';tab=b.dataset.tab;render();$('.salesNav [aria-pressed=true]').focus({preventScroll:true})}
    if(b.dataset.order)show(account.orders.find(o=>o.id===b.dataset.order),b.dataset.view)
    if(b.dataset.do==='refresh')run(()=>refresh('Dashboard refreshed.'))
    if(b.dataset.do==='exit')run(async()=>{
      if(demoRoute)return demoExit()
      if(demo){location.assign(location.pathname);return}
      if(!account.limited)await api('client-logout')
      try{sessionStorage.removeItem('vee.checkout.v33')}catch{}
      signIn()
    })
  }
  window.addEventListener('pageshow',e=>{if(e.persisted&&!demo)location.reload()})
  run(async()=>{
    if(!demo&&/^#reset=[a-f0-9]{32}$/.test(location.hash)){
      const token=location.hash.slice(7)
      history.replaceState(null,'',location.pathname)
      return signIn(token)
    }
    if(demoRoute&&await demoAccess()!=='Client')return
    try{await refresh()}catch(err){signIn();if(err.status!==401)throw err}
  })
})()
