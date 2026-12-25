  const businessDoc=o=>account.business?.docs.find(d=>d.lead===o.id)
  const docNumber=o=>businessDoc(o)?'VH-'+String(businessDoc(o).number).padStart(6,'0'):o.invoice.number
  function docDetails(o){
    const doc=businessDoc(o)
    if(!doc)return ''
    const m=doc.merchant
    return `<p>${esc([m.name,m.address,m.gst?'GSTIN '+m.gst:''].filter(Boolean).join(' · '))}</p>
      <p>Payment receipt ${esc(o.invoice.number)} · ${day(doc.issued)}</p>
      ${doc.entries.map(e=>'<p>'+esc(e.kind)+' #'+e.number+' · '+cash(e.amount)+' · '+day(e.recorded)+'</p>').join('')}`
  }
  function refundView(o){
    const doc=businessDoc(o)
    if(!doc)return ''
    if(doc.state)return '<p>Refund · '+cash(doc.amount)+' · '+esc(doc.state)+'</p>'
    const balance=o.total-doc.entries.reduce((n,e)=>n+e.amount,0)
    return balance>0?`<details><summary>Request a refund</summary><form data-service="refund">
      <div class="fields"><label>Amount · INR<input required name="amount" type="number" min="0.01" step="0.01" max="${balance/100}"></label>
      <label>Reason<textarea required name="reason" minlength="5" maxlength="320"></textarea></label></div>
      <label><input type="checkbox" required> I understand this request requires review. It does not cancel the service.</label>
      <button class="btn outline">Submit for review</button></form></details>`:''
  }
  function serviceHealth(o,s){
    if(!account.business)return ''
    const days=Math.round((Date.parse(s.renewal)-Date.parse(dateKey(Date.now())))/86400000)
    const managed=s.kind==='hosting'&&account.channel!=='preview'&&setupState(o,s,Date.now()).active&&o.setup?.state==='Completed'
    const backups=(account.backups||[]).filter(b=>b.lead===o.id)
    return `<div class="vhStatus">${s.kind==='hosting'?`<details><summary>Backup history and restore</summary>
      ${backups.map(b=>'<p>'+esc(b.stamp)+' · '+esc(b.label)+'</p>').join('')||'<p>No verified backup records. Request a backup below.</p>'}
      <p>For a restore, select Restore request and specify a recorded date. Staff will confirm the scope before replacing files.</p></details>
      <p>SSL · ${s.progress?.expires?('Recorded expiry '+day(s.progress.expires)):'Check in Setup'} · DNS · ${esc(s.progress?.dns||'Awaiting check')}</p>`:''}<p>${Number.isFinite(days)?days<0?'Overdue by '+(-days)+' days'+(s.kind==='domain'?'. Ask support to verify expiry, redemption status and restoration fees before paying.':''):days+' days until renewal':'Renewal timing unconfirmed'}</p>
      <p>Use the setup guide to check DNS and SSL. ${s.kind==='hosting'?'Manage email and backups in cPanel.':'Request DNS or nameserver changes below.'}</p>
      <div class="actions"><a class="link" href="../help/#guide-${s.kind}">Troubleshooting</a><a class="link" href="../status/">Service updates</a></div>
      ${managed?`<button type="button" class="link" data-usage>Check disk and bandwidth usage</button><p role="status" data-stats></p>
      ${account.business.sso?`<details><summary>Sign in to cPanel</summary><form data-service="panel"><label>Confirm your Veehoster password<input type="password" name="password" autocomplete="current-password" required></label>
      <button class="btn outline">Continue to cPanel</button></form></details>`:''}`:''}</div>`
  }
  function bindService(dialog,o){
    const stats=dialog.querySelector('[data-usage]'),pdf=dialog.querySelector('[data-pdf]')
    if(stats)stats.onclick=()=>run(async()=>{
      const {usage}=await api('client-service',{id:o.id,action:'usage'})
      dialog.querySelector('[data-stats]').textContent=usage.map(r=>r.name+' · '+r.value+(r.limit?' / '+r.limit:'')).join(' · ')||'Usage unavailable.'
    })
    if(pdf)pdf.onclick=()=>run(()=>downloadInvoice(o))
    for(const f of dialog.querySelectorAll('[data-service]'))f.onsubmit=e=>{
      e.preventDefault()
      run(async()=>{
        if(f.dataset.service==='panel'){
          const password=f.elements.password.value
          f.reset()
          const {url}=await api('client-service',{id:o.id,action:'panel',password})
          location.assign(url)
          return
        }
        await api('client-refund',{id:o.id,amount:Math.round(Number(f.elements.amount.value)*100),reason:f.elements.reason.value.trim(),confirm:true})
        await refresh('',o.id,'order','Refund request received for review.')
      })
    }
  }

  // Render local currency and Unicode names with the site's own font, without a remote print service.
  async function downloadInvoice(o){
    await document.fonts.ready
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    canvas.width=1240;canvas.height=1754
    const family=getComputedStyle(root).fontFamily
    const blocks=document.createElement('template')
    blocks.innerHTML=invoice(o)
    const pages=[]
    let y
    function nextPage(){
      ctx.fillStyle='#fff';ctx.fillRect(0,0,1240,1754)
      ctx.fillStyle='#084cc1';ctx.fillRect(0,0,1240,16)
      ctx.font='700 49px '+family;ctx.fillText('Veehoster',92,128)
      ctx.font='27px '+family;ctx.fillText('Invoice and receipt',865,125)
      ctx.fillStyle='#233451';ctx.font='23px '+family
      ctx.fillText(docNumber(o)+'   /   '+(pages.length+1),92,1675)
      y=220
    }
    const save=()=>pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.95).split(',')[1]),c=>c.charCodeAt(0)))
    nextPage()
    for(const el of blocks.content.querySelectorAll('h3,p,li')){
      const heading=el.tagName==='H3'
      const line=text=>{
        if(y>1580){save();nextPage()}
        ctx.fillStyle=heading?'#084cc1':'#172943';ctx.font=(heading?'700 35px ':'29px ')+family
        if(text)ctx.fillText(text,92,y,1056)
        y+=text?48:0
      }
      line('')
      let row=''
      for(const part of el.textContent.trim().split(/\s+/)){
        if(ctx.measureText(row+' '+part).width>1056){line(row);row=''}
        row+=(row?' ':'')+part
      }
      line(row);y+=17
    }
    save()
    const chunks=[],offsets=[0],encoder=new TextEncoder()
    let pos=0
    const write=value=>{const bytes=typeof value==='string'?encoder.encode(value):value;chunks.push(bytes);pos+=bytes.length}
    const object=(id,desc,bytes)=>{
      offsets[id]=pos
      write(id+' 0 obj\n<< '+desc+(bytes?' /Length '+bytes.length:'')+' >>\n')
      if(bytes){write('stream\n');write(bytes);write('\nendstream\n')}
      write('endobj\n')
    }
    write('%PDF-1.4\n')
    object(1,'/Type /Catalog /Pages 2 0 R')
    object(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+']')
    pages.forEach((bytes,i)=>{
      const id=3+i*3
      object(id,`/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I ${id+1} 0 R >> >> /Contents ${id+2} 0 R`)
      object(id+1,'/Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
      object(id+2,'',encoder.encode('q 595 0 0 842 0 0 cm /I Do Q'))
    })
    const start=pos
    write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
    for(const n of offsets.slice(1))write(String(n).padStart(10,'0')+' 00000 n \n')
    write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
    download(docNumber(o)+'.pdf','application/pdf',new Blob(chunks))
  }
  function orderProgress(o){
    if(!account.business)return ''
    const lines=[['Order received',day(o.created)],['Payment verification',o.payment]]
    for(const s of o.services){
      lines.push([s.kind==='hosting'?'Hosting activation':'Domain registration',s.state])
      if(s.kind==='hosting'){
        const state=setupState(o,s,Date.now())
        lines.push(['SSL check',s.progress?.expires>Date.now()?'Verified at last check':s.progress?.sslManual?'Confirmed by you':'Check in Setup'],
          ['Website ready',state.ready?'Setup checklist complete':'Setup incomplete'])
      }
    }
    lines.push(['Fulfilment',o.fulfillment])
    return '<details open><summary>Order progress</summary>'+lines.map(([label,value])=>'<p>'+label+' · '+esc(value)+'</p>').join('')+'</details>'
  }
  function statement(){
    const records=account.orders.flatMap(o=>[o.id+' · '+o.payment+' · '+cash(o.total)+' · '+day(o.created),
      ...o.services.map(s=>(s.hostname||s.label)+' · '+s.state+' · '+(s.renewal?'Renewal '+day(s.renewal):'Date pending')),
      ...(businessDoc(o)?.entries||[]).map(r=>r.kind+' · '+cash(r.amount)+' · '+day(r.recorded)),''])
    download('Veehoster-statement.txt','text/plain;charset=utf-8',['Veehoster · '+account.channel+' · '+day(Date.now()),...records].join('\n'))
  }
