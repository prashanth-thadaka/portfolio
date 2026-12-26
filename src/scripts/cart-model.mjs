// Amounts are full invoices, in INR. Only the first invoice receives a preview discount.
export function cartINR(n) {
  return '₹'+n.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
}
export function validDomainRate(rate) {
  return Number.isSafeInteger(rate) && rate>0 && rate<=100000
}
// Keep estimates usable for enquiries even when sandbox payment is restricted.
export function setupSelectionAllowed(catalog,cart){
  return !catalog.setupTerms || (catalog.setupTerms.includes(cart?.term)&&(cart.prepaid??1)===1&&
    cart.code===''&&cart.registration===undefined&&cart.items?.length===1&&cart.items[0]?.key==='shared')
}
export function cartEstimate(catalog, cart, allowPreview = false) {
  const prepaid=cart?.prepaid??1
  const promotion=cart?.code&&catalog.promotion?.code===cart.code&&catalog.promotion.until>Date.now()?catalog.promotion:null
  if (!Array.isArray(cart?.items)||![1,2,3].includes(prepaid)||prepaid>1&&(cart?.term!=='annual'||!cart.items?.some?.(i=>catalog.plans[i?.key]?.service==='host')))return null
  if (!cart || !Array.isArray(cart.items) || !cart.items.length || cart.items.length > 10 ||
      !['monthly','annual'].includes(cart.term) ||
      (cart.code !== '' && !promotion && !(allowPreview && catalog.examplePricing && cart.code === 'PREVIEW10'))) return null
  const r=cart.registration
  if (r!==undefined && (!r || !['preview','sandbox','live'].includes(r.channel) ||
      typeof r.domain!=='string' || !/^[a-z0-9][a-z0-9-]{0,62}\.(?:co\.)?[a-z]{2,12}$/.test(r.domain) ||
      !validDomainRate(r.price) || !validDomainRate(r.renewal) || ![1,2,3].includes(r.years) ||
      !cart.items.some(item=>item?.key==='domains'))) return null
  const domainTotal=r?r.price+r.renewal*(r.years-1):0
  const seen = new Set(), lines = []
  let subtotal = 0, monthly = 0, recurring=0
  for (const item of cart.items) {
    if (!item || typeof item.key !== 'string') return null
    const {key,tier} = item
    const plan = Object.hasOwn(catalog.plans,key) && catalog.plans[key]
    const service = plan ? plan.service : key
    if (seen.has(service) || !Object.hasOwn(catalog.extras,service)) return null
    seen.add(service)
    if (plan) {
      if (!Number.isInteger(tier) || tier < 0 || tier >= plan.names.length) return null
      if(plan.disabled?.[tier]||promotion&&plan.blockPromo?.[tier])return null
      const years=service==='host'?prepaid:1
      subtotal += plan[cart.term][tier]*years
      recurring+=cart.term==='annual'?plan.renewal?.[tier]??plan.annual[tier]:plan.monthly[tier]
      monthly += plan.monthly[tier]
      lines.push({service,label:plan.label+(service==='host'?' hosting':'')+' · '+plan.names[tier]+(years>1?' · '+years+' years':''), price:plan[cart.term][tier]*years})
    } else {
      if (tier !== undefined) return null
      if (r && service==='domains')
        lines.push({service,label:r.domain+' · '+r.years+(r.years===1?' year':' years')+
          (r.channel==='live'?'':' · '+r.channel),price:domainTotal})
      else lines.push({service,label:catalog.extras[key],price:null})
    }
  }
  if (!subtotal && cart.code) return null
  const discount = cart.code ? Math.round(subtotal*(promotion?.percent||10))/100 : 0
  const first = subtotal-discount+domainTotal
  const saving = cart.term==='annual' ? prepaid>1?0:monthly*12-subtotal : 0
  const year = (cart.term==='annual' ? subtotal : subtotal*12)-discount+domainTotal
  const format = cartINR
  const summary = [
    ...lines.map(l=>l.label+' · '+(l.price===null?'Confirm price':format(l.price))),
    ...(r ? [
      'Registration request · '+format(r.price)+' first year · '+format(r.renewal)+' per additional year and renewal',
      'No reservation or auto-renewal. Owner confirmation required.',
    ] : []),
    ...(subtotal ? [
      (catalog.examplePricing?'Example prices · ':'')+cart.term+' billing',
      ...(discount ? [cart.code+' · −'+format(discount)+' on first invoice'] : []),
      'First invoice · '+format(first)+(prepaid>1?' · Hosting prepaid for '+prepaid+' years':' · First year · '+format(year)),
      (r?'Next package invoice · ':'Next invoice at current rates · ')+format(recurring)+' / '+(cart.term==='annual'?'year':'month'),
    ] : []),
    lines.some(l=>l.price===null)?'Unpriced items require confirmation before ordering.':'One-time payment including applicable taxes. Renewal prices are shown at current rates.',
  ].join('\n')
  return {lines,domainTotal,subtotal,recurring,discount,first,saving,year,summary}
}
