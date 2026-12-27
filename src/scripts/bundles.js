// Package choices are suggestions. Only a deliberate click changes the basket.
const packageGuide=document.createElement('details')
packageGuide.className='vhCompare'
packageGuide.innerHTML=`<summary>Find a package for my business</summary>
  <label>Business type<select id="bundleType">
    <option value="business">Small business</option><option value="education">School</option>
    <option value="healthcare">Healthcare</option><option value="real-estate">Real estate</option>
    <option value="restaurants">Restaurant</option><option value="ecommerce">Online store</option>
  </select></label>
  <label>What do you need?<select id="bundleGoal"><option>New website</option><option>Grow an existing business</option><option>Website maintenance</option><option>Hosting migration</option></select></label>
  <label>Maximum annual package budget · INR<input id="bundleBudget" type="number" min="0" placeholder="Optional"></label>
  <div id="bundleAdvice" role="status"></div><button type="button" class="link" id="chooseBundle">Use recommendation</button>
  <p>Existing plans of the same type will be replaced. Other services stay in your cart. Domain fees are separate.</p>
  <div id="recentPackages"></div>`
packageGuide.id='bundleGuide'
compare.after(packageGuide)
all('select',packageGuide).forEach(makePicker)
const recentlyViewed='vh.recent.packages'
function rememberPackage(key,tier){
  try{
    const list=JSON.parse(sessionStorage.getItem(recentlyViewed)||'[]')
    sessionStorage.setItem(recentlyViewed,JSON.stringify([{key,tier},...list.filter(i=>i.key!==key||i.tier!==tier)].slice(0,4)))
  }catch{}
}
function recommendPackage(){
  const industry=$('#bundleType').value,goal=$('#bundleGoal').selectedIndex
  const budget=Number($('#bundleBudget').value)
  const offer=goal===3?['Migration Package','Move an existing website with a reviewed DNS and email migration plan.',[{key:'shared',tier:1},{key:'web'}]]:
    goal===2?['Website Care','Request maintenance, monitoring and backup options for your current site.',[{key:'web'}]]:
    industry==='ecommerce'?['E-commerce Launch','Start with a catalogue and hosting. Payment gateway integration requires a separate review.',[{key:'design',tier:2},{key:'business',tier:1},{key:'software'}]]:
    industry==='education'?['School Digital','Combine a school website and hosting. Confirm the scope of admissions forms and galleries before ordering.',[{key:'design',tier:1},{key:'shared',tier:1}]]:
    goal===1?['Business Growth','Combine design and hosting with a separate business email and SEO review.',[{key:'design',tier:1},{key:'business',tier:0},{key:'email'},{key:'growth'}]]:
    ['Business Starter',({healthcare:'Introduce your services and appointment contact.',restaurants:'Share your menu and booking details.', 'real-estate':'Introduce your agency with a property enquiry page.'})[industry]||'Launch a single page with hosting for one website.',[{key:'design',tier:0},{key:'shared',tier:0}]]
  const [title,why,items]=offer
  const estimate=costOf({items,term:'annual',code:''})
  const over=estimate&&budget>0&&estimate.first>budget
  const advice=$('#bundleAdvice'),choose=$('#chooseBundle')
  const review=estimate?.lines.some(l=>l.price===null)
  advice.textContent=!estimate?'This package is unavailable. Choose a different goal.':title+' · '+why+' '+
    (estimate.first?(data.cart.examplePricing?'Example · ':'')+formatINR(estimate.first)+' first year · '+formatINR(estimate.recurring)+' at renewal. ':'')+
    (review?'Custom work needs a review. ':'')+(over?'Above budget. Ask for a smaller scope.':'')
  choose.disabled=!estimate||budget<0
  choose.textContent=over?'Request a smaller scope':review?'Add for review':'Add recommended plans'
  choose.onclick=()=>{
    if(over){prepare('web',title+' · Annual budget '+formatINR(budget)+' · '+why);return}
    packageGuide.open=false
    addProject(items,'annual',{industry,planner:title+' · '+why})
  }
}
packageGuide.oninput=recommendPackage
packageGuide.onchange=recommendPackage
packageGuide.ontoggle=()=>{
  if(!packageGuide.open)return
  recommendPackage()
  const recent=$('#recentPackages')
  recent.replaceChildren()
  try{
    for(const {key,tier} of JSON.parse(sessionStorage.getItem(recentlyViewed)||'[]')){
      const p=data.cart.plans[key]
      if(!p?.names?.[tier]||p.disabled?.[tier])continue
      const b=document.createElement('button')
      b.className='link';b.type='button'
      b.textContent='Recently viewed · '+p.label+' '+p.names[tier]+' · '+formatINR(p[cart.term][tier])+' '+cart.term
      b.onclick=()=>addProject([{key,tier}])
      recent.append(b)
    }
  }catch{}
}
const recoveryTools=document.createElement('details')
recoveryTools.className='vhCompare'
recoveryTools.innerHTML=`<summary>Save to my client account</summary><p>Save plans for seven days across devices. Registration, discounts and billing details are excluded.</p>
  <label><input type="checkbox"> Remind me once in my dashboard after 24 hours</label>
  <label><input type="checkbox" data-include-sites> Include existing site names and my migration choice</label>
  <button type="button" class="link">Save plans</button><p role="status"></p>`
$('#savedOptions').append(recoveryTools)
$('button',recoveryTools).onclick=async()=>{
  const out=$('[role=status]',recoveryTools)
  try{
    const selected={...cartSelection(),items:cart.items.filter(i=>i.key!=='domains'),code:''}
    delete selected.registration
    delete selected.sites
    delete selected.migrate
    if($('[data-include-sites]',recoveryTools).checked&&hasHosting()){
      if(![0,4].includes(cart.choice)||!parseDomain(cart.domain).valid||!validateSites())throw Error('Check your existing site names and hosting capacity.')
      selected.privateSites={domain:parseDomain(cart.domain).name,choice:cart.choice,others:extraSites()}
    }
    if(!costOf(selected))throw Error('Choose a package before saving.')
    await requestAPI('client-cart',{action:'save',cart:selected,reminder:$('input',recoveryTools).checked})
    out.textContent='Saved. Resume from your client dashboard.'
  }catch(error){out.textContent=error.message}
}
const planToken=location.hash.match(/^#package=([a-f0-9]{48})$/)?.[1]
if(planToken||new URLSearchParams(location.search).get('resume')==='1'){
  ;(planToken?requestAPI('shared-plan',{action:'open',token:planToken}):requestAPI('client-cart',{})).then(({cart:saved,summary})=>{
    if(!saved||!summary||!costOf(saved)){toast('Please review the current plans. Your saved cart has expired or changed.');return}
    const box=document.createElement('div')
    box.className='vhCompare'
    const copy=document.createElement('p')
    copy.textContent=summary+(saved.domain?' · '+saved.domain+(saved.additional?' · '+saved.additional:'')+(saved.choice===4?' · Migration requested':''):'')
    const b=document.createElement('button')
    b.className='link';b.textContent=planToken?'Use these shared packages instead':'Replace this cart with my saved plans'
    b.onclick=()=>{cart={...emptyCart(),...saved};saveCart();box.remove();showList()}
    box.append(copy,b);basket.prepend(box);showList()
  }).catch(()=>toast(planToken?'Shared plans are unavailable or expired.': 'Sign in to your client dashboard to resume.'))
}

// The names stay in this tab until the customer checks out. Sharing sends priced plan IDs only.
function configureSites(){
  let area=$('#siteOptions')
  if(!area){
    area=document.createElement('div');area.id='siteOptions';area.className='vhCompare'
    area.innerHTML=`<p data-tip></p><label>Additional websites you already own<input maxlength="900" placeholder="example.in, example.org"></label>
      <small></small><p role="alert"></p>`
    $('#basketDomain').after(area)
    $('input',area).oninput=e=>{cart.additional=e.target.value;saveCart();validateSites(false)}
  }
  const item=cart.items.find(i=>itemService(i)==='host'&&i.tier!==undefined)
  area.hidden=!item
  if(!item)return
  const plan=data.cart.plans[item.key],tier=item.tier
  const limit=Math.min(20,parseInt(plan.features[tier][0],10))
  area.dataset.limit=limit
  $('label',area).hidden=(limit<=1||cart.choice===2)&&!cart.additional
  $('input',area).value=cart.additional||''
  const guide=['Keep your registrar. Connect DNS after setup and preserve your mail records.','Check availability and add the registration to include it in payment.','Use a domain you own, search for a new one or move an existing website.','Transfer review is separate from hosting. Keep your transfer code private.','Keep your current hosting active. Submit the migration brief under Websites after payment. Migration scope and fees require separate approval.']
  $('[data-tip]',area).textContent=guide[cart.choice]
  $('small',area).textContent=(limit>1?'List up to '+(limit-1)+' extra sites for staff review. Registration is separate. ':'')+
    'Hosting only · '+formatINR(plan.monthly[tier]*12)+' over 12 monthly invoices or '+formatINR(plan.annual[tier])+' annually. Annual renewal '+formatINR(plan.renewal?.[tier]??plan.annual[tier])+'.'
  validateSites(false)
}
function validateSites(requirePrimary=true){
  if(!hasHosting())return true
  const siteList=extraSites(),area=$('#siteOptions'),primary=parseDomain(cart.domain).name
  const message=siteList.length>=Number(area.dataset.limit)?'Choose a larger plan or remove extra sites.':
    siteList.some(n=>parseDomain(n).name!==n||!parseDomain(n).valid)||new Set([...siteList,primary]).size!==siteList.length+1?'Use separate valid root domains with no duplicates.':
    requirePrimary&&(cart.choice===4||siteList.length)&&(!primary||![0,4].includes(cart.choice)&&!cart.registration)?'Add your primary domain first.':''
  $('[role=alert]',area).textContent=message
  if(message&&requirePrimary)area.scrollIntoView({block:'center'})
  return !message
}
const sharing=document.createElement('details')
sharing.className='vhCompare'
sharing.innerHTML='<summary>Share package choices</summary><p>Anyone with the link can view the selected plans at current prices for 48 hours. Domains, discounts, notes and contact details are excluded.</p><button type="button" class="link">Create link</button><input aria-label="Package link" readonly hidden><p role="status"></p>'
recoveryTools.after(sharing)
$('button',sharing).onclick=async()=>{
  const info=$('[role=status]',sharing),link=$('input',sharing)
  link.hidden=true
  try{
    const items=cart.items.filter(i=>Number.isInteger(i.tier)).map(({key,tier})=>({key,tier}))
    if(!items.length)throw Error('Choose a priced package first.')
    const {token}=await requestAPI('shared-plan',{action:'create',cart:{items,term:cart.term,prepaid:cart.prepaid||1,code:''}})
    link.value=location.origin+'/#package='+token;link.hidden=false;link.select()
    info.textContent='Copy the selected link. No message has been sent.'
  }catch(error){info.textContent=error.message}
}
