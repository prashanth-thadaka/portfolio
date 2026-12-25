function draftTools(tool,anchor,snapshot,apply){
  if(!anchor)return
  const box=document.createElement('details')
  box.className='vhDraft'
  box.innerHTML=`<summary>Save or resume on another device</summary>
    <p>Sign in to save these choices privately for seven days. Saving replaces your previous ${tool} draft. Prices and availability are checked again.</p>
    <div class="actions"><button class="link" type="button" data-draft="save">Save draft</button>
    <button class="link" type="button" data-draft="read">Resume draft</button>
    <button class="link" type="button" data-draft="forget">Delete saved draft</button></div><p role="status"></p>`
  anchor.after(box)
  let revision
  const note=$('[role=status]',box)
  const act=async action=>{
    const buttons=all('button',box)
    buttons.forEach(b=>b.disabled=true)
    try{
      if(revision===undefined&&action!=='read'){
        const current=await requestAPI('client-draft',{tool})
        revision=current.revision
        if(current.payload){note.textContent='A draft exists. Resume it or repeat your action to confirm.';return}
      }
      const result=await requestAPI('client-draft',{tool,action,revision,payload:action==='save'?snapshot():undefined})
      revision=result.revision
      if(action==='read'&&result.payload)apply(result.payload)
      note.textContent=action==='save'?'Saved for seven days.':action==='forget'?'Draft removed.':result.payload?'Draft restored. Review your choices.':'No current draft.'
    }catch(e){note.textContent=e.message}
    finally{buttons.forEach(b=>b.disabled=false)}
  }
  click('[data-draft]',b=>act(b.dataset.draft),box)
  if(new URLSearchParams(location.search).get('resume')===tool){
    box.open=true
    act('read').then(()=>box.scrollIntoView({block:'center'}))
  }
}
