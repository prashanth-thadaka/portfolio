// Shared by the Worker, client dashboard and isolated sample workspace.
// Manual acknowledgements never grant access or authorise provider changes.
export function setupState(order,service,now){
  const p=service.progress||{}, hosting=service.kind==='hosting'
  const paid=order.payment==='Paid'
  const active=paid&&service.state==='Active'&&!!service.hostname&&
    service.renewal>=new Date(now+19800000).toISOString().slice(0,10)&&order.fulfillment!=='On hold'
  const fresh=!!p.checked&&now-p.checked<86400000
  const dns=!!(p.dnsManual||p.dns==='Matched'&&(fresh||p.launched))
  const ssl=!!(p.sslManual||p.expires>now&&(fresh||p.launched))
  const site=['WordPress','Uploaded','Migrated'].includes(p.site)
  const email=['Configured','External','Skipped'].includes(p.email)
  const ready=active&&dns&&(!hosting||ssl&&site&&email)
  const steps=[
    ['payment','Payment verified',paid],
    ['active',hosting?'Hosting account active':'Domain registered',active],
    ['dns',hosting?'Connect your domain':'Check nameservers',active&&dns],
    ...hosting?[
      ['ssl','Check your SSL certificate',active&&ssl],
      ['site','Set up your website',active&&site],
      ['email','Set up business email',active&&email]
    ]:[],
    ['launch',hosting?'Review and launch':'Finish domain setup',ready&&!!p.launched]
  ]
  const count=steps.filter(s=>s[2]).length
  return {steps,count,total:steps.length,next:steps.find(s=>!s[2])?.[0],ready,active,hosting,fresh}
}
export function setupChange(o,s,task,value,now){
  const state=setupState(o,s,now),p={...s.progress}
  if(!state.active)return null
  if(task==='launch'&&value===true&&state.ready)return {...p,launched:now}
  if(task==='launch'&&value===false)return {...p,launched:0}
  if(task==='site'&&state.hosting&&['WordPress','Uploaded','Migrated',''].includes(value))p.site=value
  else if(task==='email'&&state.hosting&&['Configured','Skipped','External',''].includes(value))p.email=value
  else if(task==='dns'&&typeof value==='boolean'&&(!value||!state.fresh||p.dns!=='Mismatch'))p.dnsManual=value
  else if(task==='ssl'&&state.hosting&&typeof value==='boolean'&&(!value||!state.fresh||p.ssl!=='Invalid'))p.sslManual=value
  else return null
  return {...p,launched:0}
}
