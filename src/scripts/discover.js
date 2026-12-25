// A name is carried to hosting only at the visitor's request.
const carryKey='vee.domain.intent'
let carry
function useForHosting(name,owned){
 const target=$('#domainCarry')
 if(!target||!parseDomain(name).valid)return
 carry={name,owned}
 $('strong',target).textContent=name
 $('span',target).textContent=owned?'Existing domain':'Preferred domain'
 target.hidden=false
}
if($('#domainCarry')){
 try{
   const stored=JSON.parse(sessionStorage.getItem(carryKey))
   sessionStorage.removeItem(carryKey)
   if(stored&&Date.now()-stored.time<90000)useForHosting(stored.name,stored.owned===true)
 }catch{}
 click('#dropDomain',()=>{
   carry=null
   $('#domainCarry').hidden=true
   $('#planDomain select').selectedIndex=0
   $('#planDomain select').dispatchEvent(new Event('change',{bubbles:true}))
   form.elements.requestedDomain.value=''
   $('[data-period][aria-pressed=true]').focus()
 })
}
const domain=$('#domain')
if(domain){
 const results=$('#results'),options=all('[data-ending]'),opts=$('#allEndings')
 const selected=new Set(),hint=$('#domainHint'),error=$('#nameError'),status=$('#nameStatus')
 const modes=['Keep your registrar. Ask which DNS records should change and which email records should stay in place.',
   'Check renewal dates, the registrant contact and transfer eligibility first. Do not share transfer codes in a message.',
   'List the mailboxes you need and whether existing mail should move. Keep current DNS settings handy for a review.',
   'Find the expiry date in your provider account and ask for the full renewal price, taxes and billing term.']
 let own=false,choice='.com',group=0,match
 function showMore(state){
   opts.hidden=!state
   $('#extraEndings').setAttribute('aria-expanded',state)
 }
 click('#extraEndings',()=>showMore(opts.hidden))
 function mark(ext){
   choice=ext
   options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ending===ext))
   const active=options.find(b=>b.dataset.ending===ext)
   if(active&&opts.contains(active))showMore(true)
   const i=options.indexOf(active)
   if($('.suffixGuide')){
     const buttons=all('[data-suffix]')
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
     circle(all('.suffixTip p'),buttons[i]?i:buttons.length)
     $('.suffixTip a span').textContent='Try '+ext
     if(!buttons[i])$('.suffixTip a span').textContent='Return to search'
   }
 }
 let checkVersion=0
 function reset(){
   checkVersion++
   $('#addDomain').hidden=true
   results.hidden=error.hidden=true
   status.replaceChildren()
   domain.removeAttribute('aria-invalid')
   $('#eraseDomain').hidden=!domain.value
   match=null
 }
 domain.addEventListener('input',reset)
 click('#eraseDomain',()=>{domain.value='';reset();domain.focus()})
 function switchMode(state){
   own=state
   reset()
   $('#domainTitle').textContent=own?'Use your domain':'Find your domain'
   $('#domainLead').textContent=own?'Connect, transfer or renew.':'Check availability and compare names.'
   $('#ownDomain span').textContent=own?'Find a new name':'I already own a domain'
   domain.placeholder=own?'Your domain, e.g. example.in':'Business name or domain'
   $('.searchbox .btn span').textContent=own?'See options':'Search domains'
   $('.domainOpts .extensions').hidden=own
   hint.textContent=own?'Enter the domain only. Keep login details private.':'How checks work'
   showMore(!own&&options.slice(5).some(b=>b.dataset.ending===choice))
 }
 click('#ownDomain',()=>{switchMode(!own);domain.focus()})
 function ending(ext,immediate){
   if(own)switchMode(false)
   const searched=!!match
   const parsed=parseDomain(domain.value,ext)
   if(parsed.valid)domain.value=parsed.root+ext
   mark(ext)
   reset()
   if(searched&&immediate)search(false)
   if(immediate)domain.focus({preventScroll:true})
 }
 options.forEach(b=>b.addEventListener('click',()=>ending(b.dataset.ending,true)))
 click('[data-suffix]',b=>ending(options[+b.dataset.suffix].dataset.ending,false))
 click('.suffixTip a',()=>domain.focus({preventScroll:true}))
 let preferred
 function displayPreferred(name){
   const changed=name!==preferred
   preferred=name
   $('#primaryName').textContent=preferred
   $('.nameType').textContent=own?'Existing domain':selected.size?'Your first choice':'Searched name'
   $('#lookup').href='https://lookup.icann.org/en/lookup?name='+encodeURIComponent(preferred)
   if(!changed && !own && selected.size && $('#nameHelp').textContent)return
   const revision=++checkVersion
   const hint=$('#nameHelp'), add=$('#addDomain')
   add.hidden=true
   if(own || !selected.size){
     hint.textContent=own?'Review registration records or choose what needs to change.':'Select a name to check availability.'
     if(!own)preferred=''
     return
   }
   showAvailability(name,hint,add,()=>revision===checkVersion)
 }
 function updateSelected(focusIndex){
   displayPreferred(own?match.name:selected.has(preferred)?preferred:[...selected][0]||match.name)
   $('#preferredHelp').hidden=own||selected.size<2
   $('#withHosting').disabled=!own&&!selected.size
   const list=$('#pickedNames')
   list.replaceChildren()
   for(const name of selected){
     const chip=$('#nameTag').content.firstElementChild.cloneNode(true)
     const choice=$('input',chip)
     choice.checked=name===preferred
     choice.onchange=()=>{
       displayPreferred(name)
       status.textContent=name+' will be used for hosting and registration lookup.'
     }
     $('button',chip).setAttribute('aria-label','Remove '+name)
     $('span',chip).textContent=name
     $('button',chip).onclick=()=>{
       const index=Array.from(list.children).indexOf(chip)
       selected.delete(name)
       updateSelected(index)
     }
     list.append(chip)
   }
   for(const button of all('#alternatives button')){
     const chosen=selected.has(button.dataset.name)
     button.setAttribute('aria-pressed',chosen)
     button.disabled=!chosen&&selected.size>=5
   }
   $('#requestNames').disabled=!own&&!selected.size
   $('#copyNames').disabled=!selected.size
   $('#nameCount').textContent=own?'':selected.size===5?'5 selected. Remove one to add another.':selected.size+' of 5 selected'
   $('#requestNames span').textContent=own?'Discuss my domain':selected.size>1?'Check '+selected.size+' names with us':'Request a domain check'
   status.replaceChildren()
   if(focusIndex!==undefined){
     const next=list.children[focusIndex]||list.lastElementChild
     const focusTarget=next?$('button',next):$('#alternatives button')
     focusTarget?.focus()
   }
 }
 function suggestions(){
   const {root,suffix,name}=match
   const stem=root.slice(0,56).replace(/-+$/,'')
   const endings=options.map(b=>b.dataset.ending).filter(x=>x!==suffix)
   const other=endings.slice(0,5).map(s=>root+s)
   const names=[...new Set([name,...(group?['get'+stem,'my'+stem,stem+'hq',stem+'web',stem+'india'].map(x=>x+suffix):other)])]
   $('#alternatives').replaceChildren(...names.map(value=>{
     const b=$('#nameChoice').content.firstElementChild.cloneNode(true)
     b.dataset.name=value
     $('.suggestion',b).textContent=value
     b.onclick=()=>{
       if(selected.has(value))selected.delete(value)
       else if(selected.size<5)selected.add(value)
       updateSelected()
     }
     return b
   }))
   updateSelected()
 }
 click('[data-ideas]',b=>{press(b);group=+b.dataset.ideas;suggestions()})
 const task=$('#ownedName select')
 task.onchange=()=>$('#ownerHelp').textContent=modes[task.selectedIndex]
 function search(focus){
   const value=domain.value.trim()
   const raw=/^https?:\/\//i.test(value)?value.replace(/^https?:\/\//i,'').split(/[/?#]/,1)[0]:value
   const parsed=parseDomain(raw,own?'':choice)
   if(!parsed.valid){
     reset()
     error.textContent=parsed.error
     error.hidden=false
     domain.setAttribute('aria-invalid','true')
     domain.focus()
     return
   }
   const {name,suffix}=parsed
   domain.value=name
   if(!own)mark(suffix)
   $('#eraseDomain').hidden=false
   error.hidden=true
   domain.removeAttribute('aria-invalid')
   match=parsed
   selected.clear()
   selected.add(name)
   group=0
   press($('[data-ideas="0"]'))
   preferred=''
   $('#newName').hidden=own
   $('#ownedName').hidden=!own
   $('#copyNames').hidden=own
   task.onchange()
   suggestions()
   results.hidden=false
   if(focus){
     $('#primaryName').focus({preventScroll:true})
     if(results.getBoundingClientRect().bottom>innerHeight-24)results.scrollIntoView({block:'start'})
   }
 }
 draftTools('domain',$('#domainSearch'),()=>({name:parseDomain(domain.value.trim(),own?'':choice).name}),p=>{
   domain.value=p.name
   domain.dispatchEvent(new Event('input',{bubbles:true}))
   hint.textContent='Review the saved name and search again for availability.'
 })
 $('#domainSearch').onsubmit=e=>{e.preventDefault();search(true)}
 click('#copyName',()=>copy($('#primaryName').textContent,status))
 click('#copyNames',()=>copy([...selected].join('\n'),status))
 click('#requestNames',()=>{
   if(own)prepare('domains',task.value+' · '+match.name+'\nPlease confirm the next steps and costs.')
   else {
     const others=[...selected].filter(name=>name!==preferred)
     prepare('domains','Please confirm availability, first-year and renewal prices, taxes and eligibility.\nFirst choice: '+preferred+(others.length?'\nAlternatives: '+others.join(', '):''))
   }
 })
 click('#withHosting',()=>{
   const name=$('#primaryName').textContent
   if($('#domainCarry')){
     $('[data-key="shared"]').click()
     useForHosting(name,own)
     $('#hosting').scrollIntoView()
     $('#domainCarry').focus({preventScroll:true})
     return
   }
   try{
     sessionStorage.setItem(carryKey,JSON.stringify({name,owned:own,time:Date.now()}))
     location.assign($('#hostingDestination').href)
   }catch{
     prepare('host',(own?'Existing domain':'Preferred name')+' · '+name+'\nPlease help me choose hosting.')
   }
 })
}
