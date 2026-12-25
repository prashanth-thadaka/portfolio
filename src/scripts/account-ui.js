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
