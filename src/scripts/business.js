  // All business controls use the authenticated owner API and the existing workspace components.
  const bizBox=(title,body)=>`<section class="salesBox"><h2>${esc(title)}</h2>${body}</section>`
  const bizField=(key,label,value='',type='text',attr='')=>`<label>${esc(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${attr}></label>`
  const bizPick=(key,label,values,value)=>`<label>${esc(label)}<select name="${key}">${values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
  const bizSubmit=(name)=>`<button type="submit" class="btn outline">${esc(name)}</button><p role="alert"></p>`
  const bizForm=(action,body,button)=>`<form data-op="${action}"><div class="fields">${body}</div>${bizSubmit(button)}</form>`
  const bizHidden=(name,value)=>`<input type="hidden" name="${name}" value="${esc(value)}">`
  let selectedSku='business',businessMonth=''
  function bindBiz(node,apiName,refreshView){
    node.onsubmit=async e=>{
      e.preventDefault()
      const f=e.target,out=f.querySelector('[role=alert]'),b=f.querySelector('button[type=submit]')
      if(b.disabled)return
      b.disabled=true
      const fields=Object.fromEntries(new FormData(f))
      const action=f.dataset.op
      let data={action,...fields}
      if(action==='book'){
        const {stage,version,confirm,...item}=fields
        for(const input of f.querySelectorAll('input[type=number]'))item[input.name]=Number(input.value)
        for(const k of ['from','until'])if(item[k])item[k]=Date.parse(item[k]+'+05:30')
        item.enabled=!!item.enabled
        item.referrals=!!item.referrals
        data={action,sku:selectedSku,stage,version:Number(version),confirm,item}
      }
      if(apiName==='crm-suppliers'){
        for(const key of ['monthly','annual','renewal','warning','revision'])data[key]=Number(data[key])
        data.balance=data.balance===''?null:Number(data.balance)
        data.available=!!fields.available
      }
      if(apiName==='crm-content')data.revision=Number(data.revision)
      if(action==='story')data.approved=!!fields.approved
      if(action==='withdraw')data.id=Number(data.id)
      if(fields.amount)data.amount=Math.round(Number(fields.amount)*100)
      out.textContent='Saving…'
      try{
        const result=await request(apiName,data)
        if(node.isConnected)await refreshView(node,result.outcome||'Saved. Review the updated record.')
      }catch(error){out.textContent=error.message;b.disabled=false}
    }
  }
  async function businessView(node,notice=''){
    node.innerHTML='<p role="status">Loading business settings…</p>'
    try{
      const [data,source]=await Promise.all([request('crm-business',{}),request('crm-suppliers',{})])
      if(!node.isConnected)return
      const {products,versions,domains,groups,supplier}=data
      const defaults={business:{name:'Veehoster',tax:0,minimum:500,warning:1000},promotion:{percent:10}}
      if(data.setupMerchant)defaults.business={...defaults.business,...data.setupMerchant,tax:''}
      for(const x of products)defaults[x.sku]=x
      for(const [suffix,[annual,renewal]] of Object.entries(domains))defaults['domain:'+suffix]={name:'.'+suffix,annual,renewal,transfer:renewal}
      groups.forEach((name,i)=>defaults['offer:'+i]={name})
      for(const family of ['shared','business','wordpress','reseller']){
        const tiers=versions.filter(v=>v.sku.startsWith(family+':')&&v.stage==='Published').map(v=>Number(v.sku.split(':')[1]))
        for(let n=3;n<=Math.min(15,Math.max(2,...tiers)+1);n++)defaults[family+':'+n]={name:family+' '+(n+1),capacity:1}
      }
      const recent=sku=>versions.find(v=>v.sku===sku)
      const entries=Object.keys(defaults)
      if(!entries.includes(selectedSku))selectedSku='business'
      const supplierInfo=supplier?`<p>Checked ${esc(new Date(supplier.recorded).toLocaleString('en-IN'))}</p>
        <p>Sub-reseller balance · ${supplier.balance===null?'Unavailable':cash(Math.round(supplier.balance*100))+(supplier.balance<(JSON.parse(versions.find(v=>v.sku==='business'&&v.stage==='Published')?.payload||'{}').warning||1000)?' · Low funds':'')}</p>
        <details><summary>Latest provider transactions</summary>${supplier.transactions.map(t=>`<p>${esc(t.id)} · ${esc(t.type)} · ${esc(t.currency)} ${esc(t.amount)}</p>`).join('')||'No confirmed transactions.'}</details>
        <details><summary>Supplier catalogue and wholesale rates</summary>
          ${Object.entries(supplier.costs).map(([key,values])=>`<p>${esc(key)} · ${esc(values.join(' / '))} INR · register / renew / transfer</p>`).join('')}
          ${Object.entries(supplier.offers).map(([key,v])=>`<p>${esc(key)} · ${v?esc(v)+' INR · Confirm availability':'Rate unavailable'}</p>`).join('')}</details>`:'<p>No provider snapshot yet.</p>'
      node.innerHTML=`<p role="status">${esc(notice)}</p><div class="salesColumns"><div>
        ${bizBox('Product and pricing management',`<p>${esc(data.channel)} · ${data.complete?'Catalogue approved':'Approval pending'} · Prices in INR</p>
          ${data.setupMerchant?`<p>Sandbox · Read only · ${esc(data.setupMerchant.name)} · Trading name ${esc(data.setupMerchant.tradingName)} · ${esc(data.setupMerchant.support)}</p>`:''}
          <label>Product or setting<select id="bookSelection">${entries.map(k=>`<option value="${esc(k)}" ${k===selectedSku?'selected':''}>${esc(k)} · ${esc(defaults[k].name||'Coupon')} · ${esc(recent(k)?.stage||'Unpublished')}</option>`).join('')}</select></label>
          <div id="bookEditor"></div>`)}
        ${bizBox('ResellerClub',supplierInfo+'<p>Read pricing, recent transactions and configured balance. Review any changes before publication.</p>'+bizForm('sync','','Refresh provider data'))}
        ${bizBox('Customer trust',bizForm('story',bizPick('kind','Type',['Case study','Testimonial','Infrastructure','Support commitment'])+
          bizField('title','Public heading')+'<label>Public content<textarea name="body" maxlength="1000" required></textarea></label>'+
          bizField('proof','Private verification reference')+'<label><input type="checkbox" name="approved" required> Verified and approved for public use</label>','Publish')+
          data.stories.filter(s=>s.visible).map(s=>bizForm('withdraw',bizHidden('id',s.id)+esc(s.title),'Unpublish')).join(''))}
        </div><div>
        ${bizBox('Launch control',`<p>Current mode · ${esc(data.launch)}</p><p>Opening checkout requires a production deployment and recent acceptance records for every item after the last publication. Maintenance pauses checkout and preserves access to support and existing orders.</p>
          <p>${data.checks.filter(item=>data.reviews.some(r=>r.item===item&&r.tested>=Date.now()-(item==='Fresh malware scan'?3:30)*86400000&&!versions.some(v=>v.stage==='Published'&&v.recorded>r.tested))).length} of ${data.checks.length} checks current. Record open issues in Operations and clear the affected approval until resolved.</p>
          ${data.checks.map(item=>{
            const r=data.reviews.find(t=>t.item===item)
            const stale=r&&(r.tested<Date.now()-(item==='Fresh malware scan'?3:30)*86400000||versions.some(v=>v.stage==='Published'&&v.recorded>r.tested))
            return `<details><summary>${esc(item)} · ${r&&!stale?'Reviewed':'Pending'}</summary>${r?'<p>Last verified '+esc(new Date(r.tested).toLocaleString('en-IN'))+' · '+esc(r.actor)+'</p>':''}
              ${bizForm('review',bizHidden('item',item)+bizField('proof','Approval reference · clear to revoke',r?.proof||''),'Save review')}</details>`
          }).join('')}
          ${bizForm('mode',bizPick('mode','Change mode',['Staging','Maintenance','Open'],data.launch)+bizField('confirm','Type the new mode to confirm'),'Apply mode')}`)}
        ${bizBox('Public service status',bizForm('status',bizPick('service','Service',data.services)+bizPick('state','Status',['Maintenance','Degraded','Outage','Operational'])+
          '<label>Verified update and timing<textarea name="message" required maxlength="320"></textarea></label>','Publish update')+
          data.incidents.slice(0,6).map(r=>`<p>${esc(r.service)} · ${esc(r.state)} · ${esc(r.message)}</p>`).join(''))}
        ${bizBox('Help feedback',data.votes.map(v=>`<p>${esc(v.article)} · ${v.helpful} helpful · ${v.improve} to improve</p>`).join('')||'No feedback yet.')}
        </div></div>`
      function edit(){
        const key=selectedSku,r=recent(key),x=r?JSON.parse(r.payload):defaults[key],version=r?.version||0
        const input=(field,label)=>bizField(field,label,x[field]??'')
        const num=(field,label,value=x[field]??0)=>bizField(field,label,value,'number','min="0" step="0.01" required')
        const domain=key.startsWith('domain:'),offer=key.startsWith('offer:')
        const stage=(name,markup)=>bizForm('book',bizHidden('stage',name)+bizHidden('version',version)+markup,
          {Draft:'Save draft',Reviewed:'Approve for publication',Published:'Publish reviewed version'}[name])
        const enabled=`<label><input type="checkbox" name="enabled" ${x.enabled?'checked':''}>Available for purchase or enquiry</label>`
        const time=(field,label)=>bizField(field,label,x[field]?new Date(x[field]+19800000).toISOString().slice(0,16):'','datetime-local','required')
        let fields=''
        if(key==='business')fields=input('name','Business name')+input('address','Billing address')+input('gst','GSTIN')+
          num('tax','Inclusive tax · basis points (1800 = 18%)')+num('minimum','Minimum withdrawal')+num('warning','Low balance threshold')+
          input('support','Support hours and response expectations')+input('activation','Activation estimate')
        else if(key==='promotion')fields=input('code','Coupon code')+num('percent','Discount %')+time('from','Start · IST')+time('until','End · IST')+enabled+
          '<label><input type="checkbox" name="referrals" '+(x.referrals?'checked':'')+'> First paid order with an eligible partner link only</label>'
        else fields=input('name','Display name')+(domain?input('product','Provider product key'):'')+
          (domain?'':num('monthly','Monthly retail')+num('monthlyCost','Monthly cost'))+
          num('annual',domain?'Registration retail':'Annual retail')+num('cost',domain?'Registration cost':'Annual cost')+
          (num('renewal','Annual renewal')+num('renewalCost','Renewal cost',x.renewalCost??x.cost??0))+(domain?num('transfer','Transfer price')+num('transferCost','Transfer cost'):'')+
          (Number(key.split(':')[1])>=3&&!offer?num('capacity','Websites or accounts')+input('space','Storage')+input('mail','Email or management'):'')+
          num('margin','Minimum margin %')+enabled
        const candidates=source.quotes.filter(v=>v.sku===key&&v.available)
        if(!['business','promotion'].includes(key))fields+=num('gateway','Payment fee %',x.gateway||0)+num('reward','Referral commission %',x.reward??30)+
          num('infrastructure','Infrastructure per term',x.infrastructure||0)+num('supportCost','Support per term',x.supportCost||0)+
          bizPick('supplier','Supplier · blank uses existing settings',['',...new Set([...candidates.map(v=>v.supplier),x.supplier].filter(Boolean))],x.supplier)+
          bizField('quote','Supplier revision',x.quote||0,'number','readonly')
        const editor=$('#bookEditor')
        editor.innerHTML=`<p>${esc(key)} · revision ${version}. ${data.setupMerchant?'Read only during sandbox setup.':'Review saved values before approving. Changes in the form only take effect after saving a new draft.'}</p>
          ${stage('Draft',fields)}<p id="priceHint"></p>
          ${domain||offer?'<button class="link" type="button" id="applyCost">Copy provider costs into draft</button>':''}
          ${r?.stage==='Draft'?stage('Reviewed',''):r?.stage==='Reviewed'?stage('Published',bizField('confirm','Confirm product code · '+key)):''}
          <details><summary>Version history</summary>${versions.filter(v=>v.sku===key).map(v=>`<p>${esc(v.stage)} · v${v.version} · ${day(v.recorded)}</p>
          <small>${esc(Object.entries(JSON.parse(v.payload)).map(([k,a])=>k+' '+a).join(' · '))}</small>`).join('')}</details>`
        if(data.setupMerchant){
          for(const control of node.querySelectorAll('form input,form select,form textarea,button'))control.disabled=true
          return
        }
        const f=editor.querySelector('form'),hint=$('#priceHint')
        if(f.elements.supplier)f.elements.supplier.onchange=()=>{
          const v=candidates.find(r=>r.supplier===f.elements.supplier.value)
          f.elements.quote.value=v?.revision||0
          if(v){
            f.elements.cost.value=v.annual
            if(f.elements.monthlyCost)f.elements.monthlyCost.value=v.monthly
            if(f.elements.renewalCost)f.elements.renewalCost.value=v.renewal
          }
          f.oninput()
        }
        f.oninput=()=>{
          if(!f.elements.annual)return
          const gross=Number(f.elements.annual.value),cost=Number(f.elements.cost.value)
          const tax=JSON.parse(versions.find(v=>v.sku==='business'&&v.stage==='Published')?.payload||'{}').tax||0
          const net=gross*10000/(10000+tax)
          const overhead=Number(f.elements.infrastructure.value)+Number(f.elements.supportCost.value)
          const contribution=net*(1-Number(f.elements.reward.value)/100)-gross*Number(f.elements.gateway.value)/100-overhead-cost
          const recurring=Number(f.elements.renewal?.value||gross)
          const renewed=recurring*10000/(10000+tax)-recurring*Number(f.elements.gateway.value)/100-overhead-Number(f.elements.renewalCost?.value||cost)
          hint.textContent=net&&cost?('Referred contribution '+cash(Math.round(contribution*100))+' · Renewal before referral '+cash(Math.round(renewed*100))+' · ')+'First-term margin after tax · '+((net-cost)/net*100).toFixed(1)+'% · Markup '+((gross-cost)/cost*100).toFixed(1)+'%':'Enter costs and prices to calculate margin.'
        }
        f.oninput()
        if($('#applyCost'))$('#applyCost').onclick=()=>{
          const values=offer?[supplier?.offers[key]]:supplier?.costs[f.elements.product.value]
          if(!Array.isArray(values)||values.some(n=>!(n>0))){hint.textContent='No complete verified rates. Check the product key or supplier feed.';return}
          values.forEach((n,i)=>f.elements[['cost','renewalCost','transferCost'][i]].value=Math.ceil(n*100)/100)
          f.oninput()
        }
      }
      $('#bookSelection').onchange=e=>{selectedSku=e.target.value;edit()}
      edit()
      if(!data.setupMerchant)bindBiz(node,'crm-business',businessView)
    }catch(err){node.textContent=err.message}
  }
