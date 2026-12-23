// The same renderer runs in the CRM preview and on the server.
export const messageTemplates = {
  enquiry: {
    title:'Enquiry follow-up',
    subject:'Your {service} enquiry with Veehoster',
    body:'Hi {name},\n\nThank you for asking about {service}. Which part of the project would you like to discuss first?',
    whatsapp:'Hi {name}, this is Veehoster following up on your {service} enquiry. What would you like to discuss first? Reply STOP to opt out.'
  },
  proposal: {
    title:'Proposal review',
    subject:'Questions about your {service} proposal?',
    body:'Hi {name},\n\nHave you had a chance to review the {service} proposal? Reply with any questions about the scope or timeline.',
    whatsapp:'Hi {name}, this is Veehoster. Do you have questions about the {service} proposal you requested? Reply STOP to opt out.'
  },
  reminder: {
    title:'Follow-up reminder',
    subject:'Following up on {service}',
    body:'Hi {name},\n\nAs requested, I’m checking back about {service}. Would you like to continue by email or arrange a call?',
    whatsapp:'Hi {name}, this is your requested follow-up from Veehoster about {service}. Is now a good time to continue? Reply STOP to opt out.'
  }
}
export const emailFooter = '\n\nVeehoster\nYou asked us to follow up on this enquiry. You can unsubscribe below.'
export function validEmailCopy(subject,body) {
  const safe = s => typeof s==='string' && !/[<>\u0000-\u0009\u000b-\u001f\u007f]|https?:|www\.|[\w-]+\.[a-z]{2,}\b|@/i.test(s) &&
    !/[{}]/.test(s.replace(/\{(name|service)\}/g,''))
  return safe(subject) && !subject.includes('\n') && subject.trim().length>=3 && subject.length<=110 &&
    safe(body) && body.includes('{name}') && body.includes('{service}') && body.length<=800
}
export function messageCopy(lead,channel,template,custom) {
  const preset=messageTemplates[template]
  const fields={name:lead.name.replace(/[^\p{L}\p{M} '’-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60)||'there',service:lead.service}
  const render=s=>s.replace(/\{(name|service)\}/g,(_,key)=>fields[key])
  if(channel==='WhatsApp') return {body:render(preset.whatsapp),subject:'',fields}
  const copy=custom||preset
  return {subject:render(copy.subject),body:render(copy.body)+emailFooter,fields}
}
export function messageTime(value) {
  if(typeof value!=='string'||!/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(value)) return NaN
  const t=Date.parse(value+':00+05:30')
  if(!Number.isFinite(t)||new Date(t+19800000).toISOString().slice(0,16)!==value) return NaN
  return t
}
export function contactHours(ms) {
  const hour=new Date(ms+19800000).getUTCHours()
  return hour>=9 && hour<18
}
