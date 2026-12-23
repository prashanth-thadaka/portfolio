// Always compute from full invoice amounts, never rounded monthly equivalents.
export function websiteEstimate(data, state) {
  const { goal, pages, tier, term, hosting, domain, extras } = state
  const minimum = goal >= 2 || pages > 6 ? 2 : goal === 1 || pages > 1 ? 1 : 0
  const chosen = Math.max(minimum, tier ?? minimum)
  const design = data.design[chosen]
  const host = data.hosting[hosting]
  const invoice = design[term] + (host?.[term] ?? 0)
  const year = invoice * (term === 'annual' ? 1 : 12)
  const savings = (design.monthly + (host?.monthly ?? 0)) * 12 - year
  const separate = [...extras]
  if (goal === 3) separate.push('Live checkout and payment integration')
  if (goal === 1 && chosen === 2) separate.push('Booking integration')
  if (domain !== 0) separate.push(domain === 1 ? 'Domain registration and renewal' : 'Domain choice and fees')
  return { minimum, chosen, design, host, invoice, year, savings, separate }
}
