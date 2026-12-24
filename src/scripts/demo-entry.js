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
