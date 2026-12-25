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
