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
    (review?'Custom work needs an enquiry. ':'')+(over?'Above budget. Ask for a smaller scope.':'')
  choose.disabled=!estimate||budget<0
  choose.textContent=over?'Request a smaller scope':review?'Prepare package enquiry':'Add recommended plans'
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
recoveryTools.innerHTML=`<summary>Save to my client account</summary><p>Save plans for seven days across devices. Domains, discounts and personal details are excluded.</p>
  <label><input type="checkbox"> Remind me once in my dashboard after 24 hours</label>
  <button type="button" class="link">Save plans</button><p role="status"></p>`
$('#basketInfo').before(recoveryTools)
$('button',recoveryTools).onclick=async()=>{
  const out=$('[role=status]',recoveryTools)
  try{
    const selected={...cartSelection(),items:cart.items.filter(i=>i.key!=='domains'),code:''}
    delete selected.registration
    if(!costOf(selected))throw Error('Choose a package before saving.')
    await requestAPI('client-cart',{action:'save',cart:selected,reminder:$('input',recoveryTools).checked})
    out.textContent='Saved. Resume from your client dashboard.'
  }catch(error){out.textContent=error.message}
}
if(new URLSearchParams(location.search).get('resume')==='1'){
  requestAPI('client-cart',{}).then(({cart:saved,summary})=>{
    if(!saved||!summary||!costOf(saved)){toast('Please review the current plans. Your saved cart has expired or changed.');return}
    const box=document.createElement('div')
    box.className='vhCompare'
    const copy=document.createElement('p')
    copy.textContent=summary
    const b=document.createElement('button')
    b.className='link';b.textContent='Replace this cart with my saved plans'
    b.onclick=()=>{cart={...emptyCart(),...saved};saveCart();box.remove();showList()}
    box.append(copy,b);basket.prepend(box);showList()
  }).catch(()=>toast('Sign in to your client dashboard to resume.'))
}
