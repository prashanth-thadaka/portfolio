// No demo credentials are shipped in either bundle. Only a non-live, explicitly configured
// review Worker can issue these short-lived sessions. They never grant CRM or account access.
async function demoSession(op,request,data,env,q,now){
  if(env.HUB_LIVE==='true'||clientChannel(env)!=='preview'||!env.VH_DEMO_USERS)return fail('Demo is unavailable.',404)
  const token=await digest(text(data.token,64,64)||'')
  if(op==='demo-end'){
    await q('DELETE FROM demo_sessions WHERE token=?',token).run()
    return reply({})
  }
  if(op==='demo-session'){
    const row=await q('SELECT role FROM demo_sessions WHERE token=? AND expires>?',token,now).first()
    return row?reply({role:row.role}):fail('Sign in to the demo.',401)
  }
  if(op!=='demo-login')return fail('Unknown request.',404)
  if(!await intakeLimit(request,q,now,'demo-login',24))return fail('Please try again in ten minutes.',429)
  const id=text(data.id,40).toLowerCase()
  const users=JSON.parse(env.VH_DEMO_USERS)
  const user=Object.hasOwn(users,id)?users[id]:null
  const hash=await passwordHash(text(data.password,128)||'',user?.salt||'unknown-demo-login')
  if(!user||hash!==user.hash||!['Owner','CRM','Billing','Client','Partner'].includes(user.role))
    return fail('Check the demo ID and password.',401)
  const value=key()
  await env.DB.batch([q('DELETE FROM demo_sessions WHERE expires<=? OR token=?',now,token),
    q('INSERT INTO demo_sessions VALUES(?,?,?)',await digest(value),user.role,now+3600000)])
  return reply({role:user.role,token:value})
}
