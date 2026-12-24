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
