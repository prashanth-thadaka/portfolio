  const pendingMessage=m=>['Scheduled','Sending'].includes(m.state)
  const templateSelect=()=>`<label>Message template<select name="template" data-enhance>
    ${Object.entries(messageTemplates).map(([k,v])=>`<option value="${k}">${v.title}</option>`).join('')}</select></label>`
  function communications(list) {
    const leads=new Map(list.map(r=>[r.id,r]))
    const items=messages.entries.filter(m=>leads.has(m.lead))
    const upcoming=items.filter(pendingMessage).reverse()
    const completed=items.filter(m=>!pendingMessage(m)).sort((a,b)=>b.updated-a.updated)
    const row=m=>`<button class="messageRow" data-conversation="${m.lead}">
      ${ico(m.channel==='Email'?'Mail':'MessageCircle')}
      <span><b>${esc(leads.get(m.lead).name)}</b><small>${m.channel} · ${messageTemplates[m.template].title}</small></span>
      <span class="messageStatus ${m.state}">${m.mode==='Preview'&&m.state==='Scheduled'?'Preview · ':''}${m.state}</span>
      <small>${localTime(pendingMessage(m)?m.scheduled:m.updated)}</small>${ico('ChevronRight')}</button>`
    return `<div class="salesLine"><h2>Communications</h2>
      <button id="manageCopy" class="btn outline">${ico('ClipboardList')} Templates</button></div>
      <div class="messageModes">${Object.entries(messages.modes).map(([k,v])=>`<span>${ico(k==='Email'?'Mail':'MessageCircle')} ${k} · ${v}</span>`).join('')}</div>
      <p>${Object.values(messages.modes).includes('Preview')?'Preview mode simulates due messages when you refresh the CRM. No messages leave the site.':'Only live channels can send. Paused channels need provider setup.'} Select one lead to review permission and schedule a follow-up.</p>
      <div class="salesColumns">
        <div><section class="salesBox"><h3>Scheduled · ${upcoming.length}</h3>
          ${upcoming.map(row).join('')||blank('No follow-ups scheduled.')}</section>
        <section class="salesBox"><h3>History · ${completed.length}</h3>
          ${completed.map(row).join('')||blank('Completed and cancelled messages will appear here.')}</section></div>
        <section class="salesBox"><h3>Choose a lead</h3>
          ${list.map(r=>`<button class="messageRow contactChoice" data-conversation="${r.id}">
            <span><b>${esc(r.name)}</b><small>${esc(r.service)}</small></span>${pill(r)}${ico('ChevronRight')}</button>`).join('')||blank('Add a lead or clear the filters.')}</section>
      </div>`
  }
  function messageDialog(title,body) {
    const modal=$('#salesDialog')
    if(modal.open) modal.close()
    modal.innerHTML=`<div class="dialogHead"><h2 id="salesTitle">${esc(title)}</h2>
      <button aria-label="Close messages" id="salesClose">${ico('X')}</button></div>
      <div id="messageBody">${body}</div>`
    $('#salesClose').onclick=()=>modal.close()
    enhance()
    modal.showModal()
    modal.scrollTop=0
    return $('#messageBody')
  }
  async function changeMessage(op,body,button,success) {
    const modal=$('#salesDialog'), box=$('#messageBody')
    const alert=box.querySelector('[role=alert]')
    alert.textContent=''
    button.disabled=true
    try {
      await request(op,body)
      if(current!==version) return
      if(box.isConnected) modal.close()
      await reload(success)
    } catch(err) {
      if([401,403].includes(err.status) && current===version) return render()
      alert.textContent=err.message
      button.disabled=false
    }
  }
  function templatesEditor() {
    const box=messageDialog('Message templates',`<form id="copyForm">
      <div class="fields">${templateSelect()}</div>
      <h3>Email</h3><p>Include {name} and {service} in the body. Use plain text without links. The unsubscribe footer is added automatically.</p>
      <label class="formLabel">Subject<input required name="subject" maxlength="110"></label>
      <label class="formLabel">Message<textarea class="draft" name="body" required maxlength="800" rows="5"></textarea></label>
      <div class="actions"><button class="btn primary">Save email template</button>
        <button type="button" class="link" id="defaultCopy">Restore default text</button></div>
      <div role="alert" class="portalError"></div>
      <h3>WhatsApp</h3><p>The wording must match the template approved in Meta. Only the name and service change.</p>
      <div class="messageText"></div>
      <small>Changes apply to future schedules. Previously approved messages keep their original text.</small></form>`)
    const form=$('#copyForm'),f=form.elements
    function show(original=false) {
      const key=f.template.value
      const v=messageTemplates[key], copy=original?v:messages.copies[key]||v
      f.subject.value=copy.subject
      f.body.value=copy.body
      box.querySelector('.messageText').textContent=v.whatsapp
    }
    f.template.onchange=()=>show()
    $('#defaultCopy').onclick=()=>show(true)
    form.onsubmit=e=>{
      e.preventDefault()
      changeMessage('crm-template',Object.fromEntries(new FormData(form)),form.querySelector('button'),'Email template saved.')
    }
    show()
  }
  function messageHistory(m) {
    return `<article class="messageEvent"><div class="salesLine"><b>${m.channel} · ${esc(m.destination)}</b>
      <span class="messageStatus ${m.state}">${m.state}</span></div>
      <p>${messageTemplates[m.template].title} · ${m.mode}</p>
      <p>Scheduled for ${localTime(m.scheduled)} IST</p>
      <details><summary>View message and permission</summary>
        <div class="messageText">${esc((m.subject?m.subject+'\n\n':'')+m.body)}</div>
        <small>Approved ${localTime(m.created)} · ${esc(m.permission)}</small>
        ${m.provider_id?`<small>Provider reference · ${esc(m.provider_id)}</small>`:''}</details>
      <p>${esc(m.detail)} ${m.detail?'· ':''}${localTime(m.updated)}</p>
      <div class="actions">
        ${m.state==='Scheduled'?`<button data-cancel="${m.id}" class="link">Cancel schedule</button>`:''}
        ${m.stopped?'<b>Opted out</b>':`<button class="link late" data-stop="${m.id}">Record opt-out</button>`}
      </div></article>`
  }
  async function conversation(lead) {
    if(!lead) return
    const box=messageDialog(lead.name,`<p role="status">Loading communication history…</p>`)
    let history
    try {history=await request('crm-messages',{id:lead.id})}
    catch(err) { if(box.isConnected) box.textContent=err.message; return }
    if(!box.isConnected || current!==version) return
    const active=history.results.some(pendingMessage)
    const slot=salesOpen(lead)&&!active
    const date=lead.due && messageTime(lead.due+'T10:00')>Date.now()?lead.due:salesDay(Date.now()+86400000)
    box.innerHTML=`<div class="salesLine">${pill(lead)} <small>${esc(lead.service)} · ${lead.id}</small></div>
      <div role="alert" class="portalError"></div>
      ${slot?`<form id="sendLater">
        <h3>Schedule a follow-up</h3>
        <div class="salesSwitch">${['Email','WhatsApp'].map(c=>`<button type="button" data-channel="${c}" aria-pressed="${c==='Email'}">
          ${ico(c==='Email'?'Mail':'MessageCircle')} ${c}</button>`).join('')}</div>
        <p id="deliveryMode"></p>
        <div class="fields">
          ${templateSelect()}
          <label>Recipient<input name="destination" maxlength="16" autocomplete="off"></label>
          <label>Date and time (IST)<input type="datetime-local" name="when" required value="${date}T10:00"></label>
          <label>Permission source and date<input name="permission" required minlength="5" maxlength="160" placeholder="e.g. Enquiry form, 23 Dec"></label>
        </div>
        <small>09:00–17:59 IST · Up to 30 days ahead · One pending message per lead or destination.</small>
        <div class="messageText" aria-live="polite"></div>
        <label class="salesCheck"><input type="checkbox" name="consent" required> This recipient explicitly requested follow-ups from Veehoster on this channel.</label>
        <label class="salesCheck"><input type="checkbox" name="approved" required> I approve this one message, recipient and time.</label>
        <div role="alert" class="portalError" id="scheduleError"></div>
        <button class="btn primary" id="scheduleButton"></button>
      </form>`:blank(active?'A follow-up is pending. Cancel it before scheduling another.':'This lead is closed. You can still review its history.')}
      <section class="conversationLog"><h3>Communication history · ${history.results.length}</h3>
        ${history.results.map(messageHistory).join('')||blank('No previous messages for this lead.')}</section>`
    enhance()
    box.querySelectorAll('[data-cancel],[data-stop]').forEach(b=>b.onclick=()=>{
      const stop=b.dataset.stop
      if(!confirm(stop?'Block this destination across all leads and cancel its pending follow-ups?':'Cancel this scheduled follow-up?'))return
      changeMessage(stop?'crm-stop':'crm-cancel',{id:lead.id,message:stop||b.dataset.cancel},b,stop?'Opt-out recorded.':'Schedule cancelled.')
    })
    if(!slot) return
    const form=$('#sendLater'),f=form.elements,button=$('#scheduleButton')
    let channel='Email', copy
    function previewCopy(){
      const mode=messages.modes[channel]
      const blocked=channel==='Email'&&history.emailBlocked
      const template=f.template.value
      copy=messageCopy(lead,channel,template,messages.copies[template])
      form.querySelector('.messageText').textContent=(copy.subject?copy.subject+'\n\n':'')+copy.body+(copy.subject?'\n[Personal unsubscribe link]':'')
      $('#deliveryMode').textContent=blocked?'This address opted out of email.':mode==='Preview'?
        'Preview only. No external delivery.'+(channel==='WhatsApp'?' Use +12025550100 to +12025550199.':''):
        mode==='Paused'?'Provider configuration is incomplete.':'Live delivery. Check the recipient carefully.'
      button.disabled=blocked||mode==='Paused'
      button.textContent=mode==='Preview'?'Schedule simulation':'Schedule '+channel
      f.approved.checked=false
    }
    function setChannel(next){
      channel=next
      form.querySelectorAll('[data-channel]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.channel===channel))
      f.destination.readOnly=channel==='Email'
      f.destination.required=channel==='WhatsApp'
      f.destination.type=channel==='Email'?'email':'tel'
      f.destination.value=channel==='Email'?lead.email:''
      f.destination.placeholder=messages.modes[channel]==='Preview'?'+12025550100':'+ country code and number'
      f.permission.value=''
      f.consent.checked=false
      previewCopy()
    }
    form.querySelectorAll('[data-channel]').forEach(b=>b.onclick=()=>setChannel(b.dataset.channel))
    f.template.onchange=previewCopy
    form.oninput=e=>{
      if(e.target!==f.approved) f.approved.checked=false
      if(e.target===f.destination) f.consent.checked=false
    }
    setChannel('Email')
    form.onsubmit=e=>{
      e.preventDefault()
      const when=messageTime(f.when.value)
      if(!contactHours(when)||when<=Date.now()||when>Date.now()+30*86400000){
        $('#scheduleError').textContent='Choose a future time from 09:00 to 17:59 IST within 30 days.'
        return
      }
      $('#scheduleError').textContent=''
      changeMessage('crm-schedule',{id:lead.id,revision:lead.revision,profileVersion:lead.profileVersion,
        channel,mode:messages.modes[channel],destination:f.destination.value,phone:f.destination.value,
        template:f.template.value,subject:copy.subject,body:copy.body,when:f.when.value,
        consent:f.consent.checked,approved:f.approved.checked,permission:f.permission.value},button,
        messages.modes[channel]==='Preview'?'Simulation scheduled. No external delivery.':'Follow-up scheduled.')
    }
  }
