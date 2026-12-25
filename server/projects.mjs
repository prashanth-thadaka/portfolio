const projectStages=['Requirements','Content collection','Design','Development','Testing','Final approval','Launch','Handover','Maintenance']
const projectActions=[
  [['Submit brief'],[]],
  [['Confirm content'],[]],
  [[],['Share design']],
  [[],['Start testing']],
  [['Request revision','Accept tests'],[]],
  [[],['Request final approval']],
  [[],['Confirm launch']],
  [['Accept handover'],[]],
  [['Request maintenance'],['Update maintenance']]
]
function projectState(events,client){
  const last=events.at(-1),index=last?.stage||0
  const waiting=last&&['Share design','Request final approval'].includes(last.event)
  const actions=waiting?(client?['Request revision',index===2?'Approve design':'Approve launch']:[]):projectActions[index][client?0:1]
  return {actions,index,stage:projectStages[index],revision:last?.revision||0,waiting:!!waiting}
}
const projectSource=` FROM shop_orders o JOIN inquiries i ON i.id=o.id
  WHERE o.channel=? AND o.payment='Paid' AND EXISTS(SELECT 1 FROM json_each(o.cart,'$.items') entry
    WHERE json_extract(entry.value,'$.key')='design')`
async function projectDesk(request,env,q,now,data,user,client=false){
  const channel=clientChannel(env)
  const projects=(await q('SELECT o.id,i.name,o.updated'+projectSource+(client?' AND i.email=?':'')+' ORDER BY o.updated DESC',
    channel,...client?[user.email]:[]).all()).results
  const events=(await q('SELECT e.lead,e.revision,e.stage,e.event,e.body,e.link,e.recorded,e.deadline FROM project_events e JOIN shop_orders o ON e.lead=o.id JOIN inquiries i ON i.id=o.id WHERE o.channel=?'+
    (client?' AND i.email=?':'')+' ORDER BY e.revision',channel,...client?[user.email]:[]).all()).results
  const pages=(await q(`SELECT p.lead,p.page,p.body,p.recorded,p.revision FROM project_pages p JOIN shop_orders o ON o.id=p.lead
    JOIN inquiries i ON i.id=p.lead WHERE o.channel=? AND o.payment='Paid' ${client?'AND i.email=?':''} ORDER BY p.revision DESC`,
    channel,...client?[user.email]:[]).all()).results
  const list=projects.map(p=>{
    const history=events.filter(e=>e.lead===p.id)
    return {...p,pages:pages.filter(row=>row.lead===p.id),history,...projectState(history,client)}
  })
  if(!data.action)return reply({projects:list,stages:projectStages})
  const p=list.find(x=>x.id===data.id)
  if(data.action==='page'&&p&&client&&p.index<5){
    const {page,body,revision}=data
    if(!page||!careNote(page,70)||typeof body!=='string'||!body.trim()||body.length>2200||/[<>\x00-\x09]/.test(body)||
      revision!==(p.pages.find(a=>a.page===page)?.revision||0)||(!revision&&new Set(p.pages.map(a=>a.page)).size>=60))
      return fail('Refresh the page and check the title and plain text.',409)
    if(!await intakeLimit(request,q,now,'content-'+user.id,60))return fail('Try again later.',429)
    const saved=await q(`INSERT OR IGNORE INTO project_pages SELECT ?,?,?,?,?,? WHERE
      (SELECT COUNT(*) FROM project_events WHERE lead=?)=? AND EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Paid')`,
      p.id,page,revision+1,body,user.id,now,p.id,p.revision,p.id).run()
    return saved.meta.changes?reply({ok:true}):fail('Refresh the page.',409)
  }
  if(!p||p.revision!==data.revision||!p.actions.includes(data.action))return fail('Refresh the project and check the current step.',409)
  if(!await intakeLimit(request,q,now,'project-'+user.id,30))return fail('Try later.',429)
  const body=text(data.body,2000,3)
  if(!body||body!==data.body||/[<>\x00-\x08\x0b-\x1f]/.test(body))return fail('Add plain text details up to 2,000 characters.')
  let link=''
  if(['Share design','Start testing','Request final approval','Confirm launch'].includes(data.action)){
    try{
      const u=new URL(data.link)
      if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href.length>350)throw Error()
      link=u.href
    }catch{return fail('Provide a public HTTPS preview URL without credentials or query parameters.')}
  }
  if(data.confirm!==true)return fail('Confirm this milestone first.')
  const deadline=!client&&data.deadline||''
  if(deadline&&(!careDate(deadline)||deadline<renewalDay(now)))return fail('Choose a current or future deadline.')
  const next=data.action==='Request revision'?2:
    ['Share design','Request final approval','Request maintenance','Update maintenance'].includes(data.action)?p.index:p.index+1
  const [change]=await env.DB.batch([
    q(`INSERT OR IGNORE INTO project_events SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM shop_orders WHERE id=? AND payment='Paid')`,
      p.id,p.revision+1,next,data.action,body,link,user.id,now,deadline,p.id),recordAccess(q,user.id,'project-'+data.action,p.id)])
  return change.meta.changes?reply({ok:true}):fail('The project changed. Refresh to continue.',409)
}

// Uploaded bytes only go to a private, operator-provided scanner binding. No public URLs or inline rendering.
async function privateFile(request,env,q,now,data,user){
  const {scope,subject,action}=data,client=user.role==='Client',channel=clientChannel(env)
  if(!channel||!['ticket','project'].includes(scope)||typeof subject!=='string')return fail('Check the attachment.')
  const project=scope==='project'
  const row=project?await q('SELECT i.email'+projectSource+' AND o.id=?',channel,subject).first():
    await q(`SELECT i.email,r.assignee,r.lead,r.state FROM client_requests r JOIN shop_orders o ON r.lead=o.id
      JOIN inquiries i ON i.id=o.id WHERE o.channel=? AND r.id=?`,channel,subject).first()
  if(!row||(client?row.email!==user.email:project?user.role!=='Owner':
      !['Owner','Admin'].includes(user.role)&&!(row.assignee===user.id||!row.assignee&&user.orders?.includes(row.lead))))
    return fail('Attachment unavailable.',404)
  const ready=!!env.VH_SCANNER?.fetch
  if(!action)return reply({ready,files:(await q('SELECT id,label,media,recorded FROM private_files WHERE scope=? AND subject=? ORDER BY recorded DESC',scope,subject).all()).results})
  if(!await intakeLimit(request,q,now,'attachment-'+user.id,30))return fail('Try later.',429)
  if(action==='download'||action==='remove'){
    const file=await q('SELECT * FROM private_files WHERE scope=? AND subject=? AND id=?',scope,subject,text(data.id,32)).first()
    if(!file)return fail('Attachment unavailable.',404)
    if(action==='remove'){
      if(user.id!==file.actor&&user.role!=='Owner')return fail('Only the uploader or owner can remove a file.',403)
      await env.DB.batch([q('DELETE FROM private_files WHERE id=?',file.id),recordAccess(q,user.id,'file-remove',subject)])
      return reply({ok:true})
    }
    await recordAccess(q,user.id,'file-read',subject).run()
    return reply({label:file.label,content:file.content})
  }
  if(action!=='upload'||!ready)return fail('File scanning is unavailable. Send a text update instead.',503)
  if(!project&&row.state!=='Open')return fail('Reopen this ticket before uploading.',409)
  const {label,content}=data
  if(typeof label!=='string'||!/^[a-zA-Z0-9 _-]{1,72}\.(png|jpe?g|txt)$/i.test(label)||typeof content!=='string'||!content||content.length>699052||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(content)||content.length%4)return fail('Use a JPG, PNG or text file up to 512 KB with a simple filename.')
  const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0))
  const media=/\.txt$/i.test(label)?'text/plain':/\.png$/i.test(label)?'image/png':'image/jpeg'
  if(bytes.length>524288||media==='image/jpeg'&&hex(bytes.slice(0,3))!=='ffd8ff'||media==='image/png'&&hex(bytes.slice(0,8))!=='89504e470d0a1a0a')return fail('File contents do not match the image type.')
  if(media==='text/plain'){
    try{if(/[\x00-\x08\x0b-\x1f]/.test(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))throw Error()}
    catch{return fail('Use a UTF-8 text file.')}
  }
  try{
    const result=await env.VH_SCANNER.fetch('https://scanner.internal/scan',{method:'POST',headers:{'Content-Type':media},
      body:bytes,redirect:'error',signal:AbortSignal.timeout(15000)})
    const scan=result.ok&&await result.json()
    if(scan?.clean!==true||scan?.type!==media||!Number.isFinite(scan.signatureAgeHours)||scan.signatureAgeHours<0||scan.signatureAgeHours>72)
      return fail('File did not pass the scanner checks.',422)
  }catch{return fail('Scanner unavailable. Upload was not saved.',503)}
  const [saved]=await env.DB.batch([q(`INSERT INTO private_files SELECT ?,?,?,?,?,?,?,?
    WHERE (SELECT COUNT(*) FROM private_files WHERE scope=? AND subject=?)<20`,key(16),scope,subject,label,media,content,user.id,now,scope,subject),
    recordAccess(q,user.id,'file-upload',subject)])
  return saved.meta.changes?reply({ok:true}):fail('Remove an older attachment first.',409)
}

async function savedBasket(request,env,q,now,data,user){
  if(!await intakeLimit(request,q,now,'basket-'+user.id,35))return fail('Try later.',429)
  if(data.action==='forget'){
    await q('DELETE FROM recovery_carts WHERE account=?',user.id).run()
    return reply({ok:true})
  }
  if(data.action==='save'){
    const value=data.cart
    if(!cartEstimate(baseBook(env),value,false)||value.registration||value.code)return fail('Save a package without a registration or discount.')
    const extras={}
    if(value.privateSites){
      const {domain,choice,others}=value.privateSites
      if(!domain||typeof domain!=='string'||cartHost({},domain)!==domain||![0,4].includes(choice)||!Array.isArray(others)||
        !validSiteList(baseBook(env),{items:value.items,sites:others,migrate:choice===4},domain)||others.join(', ').length>900)return fail('Review the existing sites.')
      Object.assign(extras,{domain,choice,additional:others.join(', ')})
    }
    const selection=JSON.stringify({...extras,items:value.items.map(({key,tier})=>({key,tier})),prepaid:value.prepaid||1,term:value.term,code:''})
    await q('INSERT OR REPLACE INTO recovery_carts VALUES(?,?,?,?,?)',user.id,selection,now+7*oneDay,data.reminder===true?now+oneDay:0,now).run()
  }
  const row=await q('SELECT * FROM recovery_carts WHERE account=? AND expires>?',user.id,now).first()
  const cart=row&&JSON.parse(row.selection)
  return reply({cart:cart||null,summary:cart&&cartEstimate(baseBook(env),cart,false)?.summary,reminder:row?.reminder||0,expires:row?.expires||0})
}
