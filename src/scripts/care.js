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
