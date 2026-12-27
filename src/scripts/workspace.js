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
