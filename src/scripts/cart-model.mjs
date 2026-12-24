// Amounts are full invoices, in INR. Only the first invoice receives a preview discount.
export function cartINR(n) {
  return '₹'+n.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
}
export function cartEstimate(catalog, cart, allowPreview = false) {
  if (!cart || !Array.isArray(cart.items) || !cart.items.length || cart.items.length > 10 ||
      !['monthly','annual'].includes(cart.term) ||
      (cart.code !== '' && !(allowPreview && catalog.examplePricing && cart.code === 'PREVIEW10'))) return null
  const seen = new Set(), lines = []
  let subtotal = 0, monthly = 0
  for (const item of cart.items) {
    if (!item || typeof item.key !== 'string') return null
    const {key,tier} = item
    const plan = Object.hasOwn(catalog.plans,key) && catalog.plans[key]
    const service = plan ? plan.service : key
    if (seen.has(service) || !Object.hasOwn(catalog.extras,service)) return null
    seen.add(service)
    if (plan) {
      if (!Number.isInteger(tier) || tier < 0 || tier >= plan.names.length) return null
      subtotal += plan[cart.term][tier]
      monthly += plan.monthly[tier]
      lines.push({service,label:plan.label+(service==='host'?' hosting':'')+' · '+plan.names[tier], price:plan[cart.term][tier]})
    } else {
      if (tier !== undefined) return null
      lines.push({service,label:catalog.extras[key],price:null})
    }
  }
  if (!subtotal && cart.code) return null
  const discount = cart.code ? Math.round(subtotal*10)/100 : 0
  const first = subtotal-discount
  const saving = cart.term==='annual' ? monthly*12-subtotal : 0
  const year = (cart.term==='annual' ? subtotal : subtotal*12)-discount
  const format = cartINR
  const summary = [
    ...lines.map(l=>l.label+' · '+(l.price===null?'Confirm price':format(l.price))),
    ...(subtotal ? [
      (catalog.examplePricing?'Example prices · ':'')+cart.term+' billing',
      ...(discount ? [cart.code+' · −'+format(discount)+' on first invoice'] : []),
      'First invoice · '+format(first)+' · First year · '+format(year),
      'Next invoice at current rates · '+format(subtotal)+' / '+(cart.term==='annual'?'year':'month'),
    ] : []),
    'Confirm separate fees, taxes and renewal rates before ordering.',
  ].join('\n')
  return {lines,subtotal,discount,first,saving,year,summary}
}
