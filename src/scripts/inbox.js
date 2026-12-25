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
