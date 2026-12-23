// Tools collect only the selections used in a brief. All editing stays in the page.
const selection=wrap=>all('.selectSet [aria-pressed="true"] span',wrap).map(el=>el.textContent)
const notes=new Map()
function multi(id,label,update){
 const box=$(id)
 if(!box)return
 function render(changed){
   const values=selection(box)
   update?.(box,values,changed)
   if(label&&changed)notes.set(id,values.length?label+' · '+values.join(', '):'')
 }
 click('.selectSet button',b=>{
   b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
   render(true)
 },box)
 click('.btn[href="#planner"]',()=>render(true),box)
 render(false)
 return render
}
function switcher(id,draw){
 const box=$(id)
 if(!box)return
 const buttons=all('.switchSet button',box)
 const update=()=>draw(box,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
 click('.switchSet button',b=>{press(b);update()},box)
 update()
 return update
}
function paintList(ul,values){
 ul.replaceChildren(...values.map(v=>{
   const li=document.createElement('li')
   li.textContent=v
   return li
 }))
}
function appendNote(field,note,out){
 if(!field.value.includes(note)){
   const combined=[field.value.trim(),note].filter(Boolean).join('\n')
   if(combined.length>field.maxLength){out.textContent='Shorten your existing text to make room for this note.';return}
   field.value=combined
 }
 out.textContent='Included in your introduction.'
 field.focus()
}
switcher('#launch',(box,i)=>circle(all('.journeyMap article',box),i))
switcher('#milestones',(box,i)=>circle(all('.milestones article',box),i))
for(const [id,label] of [['#moveList','I would like to move'],['#designNotes','Design details to discuss']]){
 multi(id,'',(box,values)=>{
   $('.toolCount',box).textContent=values.length?values.length+' selected':'Choose one or more items for a tailored enquiry.'
   $('[data-ask]',box).dataset.note=values.length?label+' · '+values.join(', '):label+'. Please help me start a checklist.'
 })
}
if($('#renewal')){
 const day=$('#expiry'),lead=$('#renewal select'),save=$('#calendarFile'),dateOut=$('#remindDate')
 const iso=d=>d.toISOString().slice(0,10)
 const stamp=d=>iso(d).replaceAll('-','')
 const today=()=>{
   const now=new Date()
   return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))
 }
 day.min=iso(today())
 day.max='9999-12-31'
 function dateValue(){
   save.disabled=true
   const d=day.valueAsDate
   if(!d||!day.validity.valid||d<today()){
     dateOut.textContent=day.value?'Choose an upcoming date.':'Choose an expiry date.'
     return
   }
   d.setUTCDate(d.getUTCDate()-parseInt(lead.value,10))
   if(d<today()){
     dateOut.textContent='That reminder date has passed. Choose a shorter notice period or contact your provider today.'
     return
   }
   dateOut.textContent=d.toLocaleDateString('en-IN',{dateStyle:'long',timeZone:'UTC'})
   save.disabled=false
   return d
 }
 day.oninput=lead.onchange=dateValue
 save.onclick=()=>{
   const d=dateValue()
   if(!d)return
   const start=stamp(d)
   d.setUTCDate(d.getUTCDate()+1)
   const created=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
   const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veehoster//Renewals//EN','BEGIN:VEVENT','UID:'+start+'-'+Date.now()+'@veehoster.com','DTSTAMP:'+created,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+stamp(d),'SUMMARY:Review domain renewal','DESCRIPTION:Check your registrar. Expiry date '+day.value+'.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
   downloadLocal(body,'Veehoster-renewal.ics','text/calendar')
   toast('Open the downloaded file to add your reminder.')
 }
}
if($('#capacity')){
 const use=$('#diskNow'),growth=$('#growthRate')
 function measureDisk(){
   const ok=use.value&&growth.value&&use.validity.valid&&growth.validity.valid
   const limit=Math.ceil(use.valueAsNumber*(1+growth.valueAsNumber/100)-1e-8)
   const valid=ok&&use.valueAsNumber>0&&growth.valueAsNumber<=1000
   const result=valid?limit.toLocaleString('en-IN')+' GB':!use.value||!growth.value?'Enter both figures':'Use positive storage and growth between 0 and 1,000%.'
   $('#diskTotal').textContent=result
   $('.capacity span').style.width=valid?Math.min(100,use.valueAsNumber/limit*100)+'%':'0'
   notes.set('disk',valid?'Target disk capacity · '+result:'')
 }
 use.oninput=growth.oninput=measureDisk
}
const paintInbox=multi('#addresses','Team addresses',(box,values)=>{
 const name=parseDomain($('#mailHost').value).name
 paintList($('.lineList',box),values.length?values.map(v=>v+(name?'@'+name:'')):['Choose an address to start.'])
})
on('#mailHost','input',()=>paintInbox?.(false))
multi('#siteMap','',(box,values,changed)=>{
 const count=values.length+1
 paintList($('ul',box),values)
 $('output',box).textContent=count+(count===1?' page':' pages')
 if(changed){
   const size=$('.builder select[name="Page count"]')
   if(size)chooseValue(size,count===1?0:count<=5?1:2)
   notes.set('sitemap','Pages · '+['Home',...values].join(', '))
 }
})
if($('#permissions')){
 const controls=all('.matrix input')
 function accessPlan(changed){
   const active=controls.filter(b=>b.checked)
   $('.matrix .fine').textContent=active.length?active.length+' permissions in this outline.':'No roles selected yet.'
   if(changed)notes.set('matrix',active.length?'Proposed access\n'+active.map(b=>b.getAttribute('aria-label')).join('\n'):'')
 }
 controls.forEach(b=>b.onchange=()=>accessPlan(true))
 accessPlan(false)
}
on('#campaign input','input',()=>{
 const link=$('#tagURL'),button=$('#copyLink')
 button.disabled=true
 $('#campaign [role=status]').replaceChildren()
 const [url,campaign,src,medium]=all('#campaign input').map(e=>e.value.trim())
 if(![url,campaign,src,medium].every(Boolean)){link.textContent='Fill in all four fields.';return}
 try{
   const dest=new URL(url)
   if(!/^https?:$/.test(dest.protocol)||dest.username||dest.password)throw Error()
   for(const [key,value] of Object.entries({source:src,medium,campaign})){
     dest.searchParams.set('utm_'+key,value.replace(/\s+/g,'-').toLowerCase())
   }
   link.textContent=dest.href
   button.disabled=false
 }catch{link.textContent='Use a full public URL starting with https:// or http://.'}
})
click('#copyLink',()=>copy($('#tagURL').textContent,$('#campaign [role=status]')))
if($('#contrastTest')){
 const textColour=$('#inkColour'),back=$('#paperColour')
 function luminance(col){
   const channels=col.slice(1).match(/../g).map(hex=>{
     const c=parseInt(hex,16)/255
     return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
   })
   return channels.reduce((y,x,i)=>y+x*[.2126,.7152,.0722][i],0)
 }
 function pair(){
   const sample=$('.contrastPanel>div')
   const a=textColour.value,b=back.value
   sample.style.background=b
   sample.style.color=a
   const [low,high]=[luminance(a),luminance(b)].sort((a,b)=>a-b)
   const ratio=(high+.05)/(low+.05)
   $('#contrast').textContent=(Math.floor(ratio*100)/100).toFixed(2)+':1 · '+(ratio>=4.5?'Good contrast for body text':'Try a stronger contrast')
   $('.contrastPanel [data-ask]').dataset.note='Please review these colours for my brand. Text '+a+' on '+b+'.'
 }
 on('.inkWells input','input',pair)
 click('#reverseInk',()=>{const a=back.value;back.value=textColour.value;textColour.value=a;pair()})
 pair()
}
multi('#humanCheck','',(box,values)=>{
 $('.reviewLane p',box).textContent=values.length?values.join(' · '):'Choose the actions that should wait for approval.'
 $('.reviewLane [data-ask]',box).dataset.note=values.length?'I want a review step for '+values.join(', ').toLowerCase()+'.':'Help me choose human approval points.'
})
const priority=switcher('#priority',(box,index)=>{
 const sector=$('.guide select').value
 const outline=all('.guide article:not([hidden]) .benefits li span')[index].textContent
 const [area,focus]=outline.split(' · ')
 $('.prioritySector',box).textContent=sector
 const planner=$('#sectorPlanner')
 const link=new URL(planner.href)
 link.search=new URLSearchParams({sector})
 planner.href=link.href
 planner.hidden=index!==0
 $('article .eyebrow',box).textContent=area
 $('article h3',box).textContent=focus
 $('article h3+p',box).textContent=['What information should a visitor see before they get in touch?','Who should receive the request and what would count as a completed task?','Which customer action should the campaign encourage?'][index]
 $('[data-ask]',box).dataset.note=[sector,area,focus].join(' · ')
})
if(priority)on('.guide select','change',priority)

if($('#roleMatch')){
 const [task,identity]=all('#roleMatch select')
 function matchRole(){
   $('#frontOffice').hidden=task.selectedIndex!==2
   const index=task.selectedIndex===2?2+identity.selectedIndex:task.selectedIndex
   $('.fitResult h3').textContent=$('b',roles[index]).textContent
   $('.fitResult p').textContent=$('h3+p',all('.role')[index]).textContent
   return index
 }
 task.onchange=identity.onchange=matchRole
 matchRole()
 click('#chooseMatch',()=>{
   const i=matchRole()
   chooseRole(i)
   roles[i].focus({preventScroll:true})
   $('#guide').scrollIntoView()
 })
 click('#applyMatch',()=>{
   chooseRole(matchRole())
   $('#apply').scrollIntoView()
   partnerForm.elements.person.focus({preventScroll:true})
 })
 multi('#agenda','',(_,values)=>$('#addAgenda').disabled=!values.length)
 click('#addAgenda',()=>appendNote(partnerForm.elements.details,'Topics to discuss · '+selection($('#agenda')).join(', '),$('#agenda [role=status]')))
}
click('#addStory',()=>{
 const out=$('#workStory [role=status]')
 const text=all('.storyBox input').map(el=>el.value.trim()).filter(Boolean)
 if(!text.length){out.textContent='Write one point to get started.';$('.storyBox input').focus();return}
 appendNote($('#contribution'),text.join('\n'),out)
})
on('#budget input','input',()=>{
 const fields=all('#budget input')
 const valid=fields.every(el=>el.validity.valid&&el.value!=='')
 const [setup,first,renew,care]=fields.map(el=>el.valueAsNumber)
 const start=setup+first+12*care,next=renew+12*care
 const totals=[start,next,start+next]
 all('.sumBoard dd').forEach((el,i)=>el.textContent=valid?money(totals[i]):'—')
 $('.sumBoard [role=status]').textContent=valid?'Monthly care is included for both years.':'Enter four non-negative amounts up to ₹10,00,00,000 each.'
 $('.sumBoard [data-ask]').dataset.note=valid?'My estimated budget is '+money(start)+' for year one and '+money(next)+' for year two. Please help me compare costs.':'I need help estimating total website costs.'
})
click('#diagnostic .switchSet button',press)
click('#reportIssue',()=>{
 const issue=$('#issue'),out=$('#diagnostic [role=alert]')
 if(!issue.value.trim()){out.textContent='Tell us what happened first.';issue.focus();return}
 out.textContent=''
 prepare('support',[$('#diagnostic [aria-pressed=true]').textContent,$('#issuePage').value.trim(),$('#issueTime').value.trim(),issue.value.trim()].filter(Boolean).join('\n'))
})
click('#sendQuestion',()=>{
 const field=$('#personalQuestion'),out=$('#ownQuestion [role=alert]')
 if(!field.value.trim()){out.textContent='Write a question first.';field.focus();return}
 out.textContent=''
 prepare('general',field.value.trim())
})
multi('#visitorPlan','Information for visitors')
function downloadLocal(body,name,type){
 const url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
 const a=document.createElement('a')
 a.download=name
 a.href=url
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
