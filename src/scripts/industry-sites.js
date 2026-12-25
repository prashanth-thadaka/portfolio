;(() => {
  const element = $('#landData')
  if (!element) return
  const info = JSON.parse(element.textContent)
  const hosting = $('#landHost')
  for(const [i,p] of info.design.entries()){
    const source=data.cart.plans.design
    Object.assign(p,{name:source.names[i],monthly:source.monthly[i],annual:source.annual[i]})
  }
  const shared=data.cart.plans.shared
  Object.assign(info.hosting[1],{monthly:shared.monthly[0],annual:shared.annual[0]})
  if(!data.cart.examplePricing)$('.landBillHead .eyebrow').textContent='Package estimate · INR'
  const link = $('#landPlan')
  let details
  function updatePackage() {
    const choice = info.options[$('[data-land-choice][aria-pressed=true]').dataset.landChoice]
    const term = $('[data-land-term][aria-pressed=true]').dataset.landTerm
    const pages = choice.single ? ['Home'] : ['Home',...info.pages]
    const state = { term, goal:choice.goal, hosting:Number(hosting.checked), pages:pages.length,
      extras:choice.extra ? [info.extra] : [], domain:0 }
    const {design, invoice, separate, year} = websiteEstimate(info,state)
    const rate = term === 'annual' ? ' / year' : ' / month'
    const amount = value => '₹'+value.toLocaleString('en-IN')+rate
    const scope = design.name+' design · '+(choice.single?'1 page':pages.length+' pages')
    const features = [info.goals[choice.goal], design.care, ...(hosting.checked ? ['Shared Launch hosting'] : [])]
    $('#landTitle').textContent = separate.length ? 'Base website cost' : choice.title
    $('#landExclusions').hidden = !separate.length
    $('#landExclusions').textContent = separate.length ? 'Priced separately · '+separate.join(', ') : ''
    $('#landTotal').textContent = amount(invoice)
    $('#landScope').textContent = scope+(term==='monthly'?' · ₹'+year.toLocaleString('en-IN')+' over 12 months':'')
    $('#landIncludes').replaceChildren(...features.map(value=>{
      const node = document.createElement('li')
      node.textContent = value
      return node
    }))
    $('#landHostPrice').textContent = amount(info.hosting[1][term])+' · '+info.hosting[1].storage
    $('#landSeparate').textContent = choice.single ? 'One page with the main action “'+choice.action+'”.' : 'Suggested pages · '+pages.join(', ')
    const url = new URL(link.href)
    url.search = new URLSearchParams({industry:info.profile,focus:choice.id,term,hosting:state.hosting})
    link.href = url.href
    $('[data-land-start]').href = url.href
    details = [choice.title,scope,choice.action,'Pages · '+pages.join(', '),...features,'Estimated base cost · '+amount(invoice)]
    if (separate.length) details.push('Please price separately · '+separate.join(', '))
  }
  click('[data-land-choice],[data-land-term]',button=>{press(button);updatePackage()})
  hosting.onchange = updatePackage
  const ready = () => all('.landPrep input:checked').map(item=>item.parentNode.textContent.trim())
  on('.landPrep input','change',()=>{
    const count=ready().length
    $('.landProgress').textContent = count ? count+' of 3 ready. Your enquiry will list the items you ticked.' : 'Tick what you have ready to include it in your enquiry.'
  })
  $('#landBrief').onclick = () => {
    const items = ready()
    prepare('web',[$('.landCategory').textContent.trim(),...details,
      items.length ? 'Ready to share · '+items.join(', ') : '', 'Please confirm costs and next steps.'].filter(Boolean).join('\n'))
  }
  updatePackage()
})()
