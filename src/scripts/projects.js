  // Shared owner, support and client controls. The server authorises each subject and action.
  async function filePanel(node,send,prefix,scope,subject){
    const apiFile=fields=>send(prefix+'files',{scope,subject,...fields})
    try{
      const {ready,files}=await apiFile({})
      if(!node.isConnected)return
      node.innerHTML=`<details><summary>Private attachments · ${files.length}</summary>
        <p>Shared with the customer and authorised staff. Remove secrets and personal information first.</p>
        ${files.map(f=>`<div class="vhPost"><b>${esc(f.label)}</b><div class="actions"><button type="button" class="link" data-get="${f.id}">Download</button>
        <button type="button" class="link" data-remove="${f.id}">Remove</button></div></div>`).join('')}
        ${ready?'<label>PNG, JPG or UTF-8 text · 512 KB maximum<input type="file" accept=".png,.jpg,.jpeg,.txt"></label><button type="button" class="btn outline" data-upload>Upload for scanning</button>':'<p>Uploads are paused until scanning is available.</p>'}
        <p role="alert"></p></details>`
      node.onclick=async e=>{
        const b=e.target.closest('button')
        if(!b)return
        e.stopPropagation()
        const notice=node.querySelector('[role=alert]')
        b.disabled=true
        try{
          if(b.dataset.get){
            const {label,content}=await apiFile({action:'download',id:b.dataset.get})
            const link=document.createElement('a')
            link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(content),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
            link.download=label;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)
            return
          }
          if(b.dataset.remove){
            if(!b.dataset.confirm){b.dataset.confirm='yes';b.textContent='Confirm permanent removal';return}
            await apiFile({action:'remove',id:b.dataset.remove})
          }else{
            const file=node.querySelector('input').files[0]
            if(!file||file.size>524288)throw Error('Choose a file up to 512 KB.')
            notice.textContent='Checking file…'
            const bytes=new Uint8Array(await file.arrayBuffer())
            let binary=''
            for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
            await apiFile({action:'upload',label:file.name,content:btoa(binary)})
          }
          await filePanel(node,send,prefix,scope,subject)
          node.querySelector('details').open=true
        }catch(error){notice.textContent=error.message}
        finally{b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }
  async function projectView(node,send,client,selected='',message=''){
    node.textContent='Loading design projects…'
    const prefix=client?'client-':'crm-'
    try{
      const {projects,stages}=await send(prefix+'projects',{})
      if(!node.isConnected)return
      const p=projects.find(p=>p.id===selected)||projects[0]
      if(!p){node.innerHTML='<section class="salesBox"><h2>Website projects</h2><p>Paid website design orders will appear here.</p>'+(client?'<a class="link" href="../website-planner/">Plan a website</a>':'')+'</section>';return}
      const tips=['Provide your business name, audience, goals and desired pages.','Confirm your final page list, text, logo and images.','Review the design before development.','Add the test site once development is ready.','Test pages, forms and mobile layouts.','Review the exact version for publication.','Record the live address only after publication.','Confirm access and receipt of the handover materials.','Request ongoing website care. Agree on fees separately.']
      node.innerHTML=`<div class="salesColumns"><div><section class="salesBox"><h2>Website projects</h2>
        ${projects.map(r=>`<button class="salesRow" data-project="${esc(r.id)}" aria-pressed="${r===p}"><span>${esc(r.name)}<small>${esc(r.id)}</small></span><span>${esc(r.stage)}</span></button>`).join('')}</section>
        <section class="salesBox"><h2>Milestones</h2>${stages.map((stage,i)=>`<p>${i+1}. ${esc(stage)} · ${i<p.index?'Completed':i===p.index?'Current':'Upcoming'}</p>`).join('')}</section></div>
        <section class="salesBox"><h2>${esc(p.stage)}</h2><p>${tips[p.index]}</p><p role="status">${esc(message)}</p>
        ${p.history.map(h=>`<div class="vhPost"><b>${esc(h.event)} · v${h.revision}</b>${h.deadline?'<p>Due '+esc(h.deadline)+'</p>':''}<small>${new Date(h.recorded).toLocaleString('en-IN')}</small><p>${esc(h.body)}</p>
        ${h.link?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(h.link)}">Open ${esc(new URL(h.link).hostname)}</a>`:''}</div>`).join('')}
        <details><summary>Page content and versions · ${p.pages?.length||0}</summary>
          ${(p.pages||[]).map((a,i)=>`<details><summary>${esc(a.page)} · v${a.revision}</summary><p>${esc(a.body)}</p>${client&&p.index<5?'<button type="button" class="link" data-copy="'+i+'">Use this version</button>':''}</details>`).join('')}
          ${client&&p.index<5?'<form data-page><label>Page title<input required maxlength="70" name="page"></label><label>Headings, text and reference links<textarea name="body" required rows="6" maxlength="2200"></textarea></label><p>Keep the same title to save a new version. Use attachments for your logo and images.</p><button class="btn outline">Save page</button><p role="alert"></p></form>':''}</details>
        <div data-files></div>${p.actions.length?`<form data-step-form>
          ${!client?'<label>Target date for next step<input type="date" name="deadline"></label>':''}
          ${client&&p.index===0?'<label>Audience and business goal<input name="goal" maxlength="160" required></label><label>Pages and brand references<input name="pages" required maxlength="300"></label>':''}
          ${client&&p.index===7?'<label><input type="checkbox" required> I received site access, final files and maintenance instructions.</label>':''}<label>Next step<select name="action">${p.actions.map(a=>'<option>'+esc(a)+'</option>').join('')}</select></label>
          ${!client&&[2,3,5,6].includes(p.index)?'<label>HTTPS preview or live address<input type="url" name="link" required></label>':''}
          <label>Instructions or feedback<textarea name="body" required maxlength="2000" minlength="3" rows="5"></textarea></label>
          <label><input type="checkbox" required> I confirm this step for ${esc(p.id)}. This records approval only and never deploys a website or starts billing.</label>
          <button class="btn primary">Save update</button><p role="alert"></p></form>`:'<p>Waiting for '+(client?'the project team':'the customer')+'.</p>'}</section></div>`
      for(const b of node.querySelectorAll('[data-project]'))b.onclick=()=>projectView(node,send,client,b.dataset.project)
      filePanel(node.querySelector('[data-files]'),send,prefix,'project',p.id)
      const page=node.querySelector('[data-page]')
      if(page){
        for(const b of node.querySelectorAll('[data-copy]'))b.onclick=()=>{
          const a=p.pages[b.dataset.copy]
          page.elements.page.value=a.page;page.elements.body.value=a.body;page.elements.body.focus()
        }
        page.onsubmit=async e=>{
          e.preventDefault()
          const title=page.elements.page.value.trim()
          try{
            await send(prefix+'projects',{id:p.id,action:'page',page:title,body:page.elements.body.value,revision:p.pages.find(x=>x.page===title)?.revision||0})
            await projectView(node,send,client,p.id,'Page saved.')
          }catch(error){page.querySelector('[role=alert]').textContent=error.message}
        }
      }
      const f=node.querySelector('[data-step-form]')
      if(f)f.onsubmit=async e=>{
        e.preventDefault()
        const b=f.querySelector('button');b.disabled=true
        try{
          const fields=Object.fromEntries(new FormData(f))
          if(fields.goal)fields.body=[fields.goal,fields.pages,fields.body].join('\n')
          await send(prefix+'projects',{id:p.id,revision:p.revision,...fields,confirm:true})
          await projectView(node,send,client,p.id,'Milestone recorded.')
        }catch(error){f.querySelector('[role=alert]').textContent=error.message;b.disabled=false}
      }
    }catch(error){node.textContent=error.message}
  }
