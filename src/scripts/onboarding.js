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
