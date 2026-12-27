import { serviceIcon } from './service-icons.mjs'
import { routes } from '../config.mjs'
import { catalogue, currency } from '../pricing.mjs'
import { e, href, picks } from '../ui.mjs'

// Design and hosting use the monthly equivalent of the first annual plan.
const services = [
  {
    key: 'web',
    group: 'Build',
    price: catalogue.design.annual[0] / 12,
    unit: 'month',
    summary: 'Start with a mobile-friendly landing page and monthly edits.',
    action: 'View design plans',
    section: 'packages',
  },
  {
    key: 'host',
    group: 'Host',
    price: catalogue.shared.annual[0] / 12,
    unit: 'month',
    summary: 'Host your site with cPanel, 5 GB of storage and two mailboxes.',
    action: 'Compare plans',
    section: 'hosting',
  },
  {
    key: 'software',
    group: 'Build',
    price: 29999,
    unit: 'project',
    summary: 'Manage orders, client records and approvals in one custom app.',
    action: 'Try an example',
    section: 'applications',
  },
  {
    key: 'growth',
    group: 'Grow',
    price: 4999,
    unit: 'month',
    summary: 'Reach new customers with local SEO, search ads and social campaigns.',
    action: 'Set a goal',
    section: 'guide',
  },
  {
    key: 'branding',
    group: 'Build',
    price: 2999,
    unit: 'project',
    summary: 'Give your logo, website and print materials a consistent look.',
    action: 'Explore branding',
    section: 'gallery',
  },
  {
    key: 'ai',
    group: 'Grow',
    price: 7999,
    unit: 'workflow',
    summary: 'Route new enquiries and draft replies for your team to review.',
    action: 'See workflows',
    section: 'workflow',
  },
  {
    key: 'domains',
    group: 'Host',
    price: 899,
    unit: 'first year',
    summary: 'Find a domain, compare extensions or connect a name you already own.',
    action: 'Find a domain',
    section: 'domains',
  },
  {
    key: 'vps',
    group: 'Host',
    price: 999,
    unit: 'month',
    summary: 'Match server memory, processing power and storage to your application.',
    action: 'Size a server',
    section: 'capacity',
  },
  {
    key: 'email',
    group: 'Host',
    price: 99,
    unit: 'mailbox / month',
    summary: 'Set up email on your domain and plan mailbox migration and security.',
    action: 'Plan mailboxes',
    section: 'planner',
  },
]

function serviceCard({ key, group, price, unit, summary, action, section }, index) {
  const title = e(routes[key][1])
  const art = serviceIcon(key)
  const content = `<span>${action}</span> [i:ChevronRight]`
  return `<article data-group="${group}" class="service service-${key}" ${index > 5 ? 'hidden' : ''}>
    <div class="serviceArt" aria-hidden="true">${art}</div>
    <h3>${title}</h3>
    <p>${summary}</p>
    <div class="startingPrice">From <strong>${currency(price)}</strong> <span>/ ${unit}</span></div>
    ${href(key + '#' + section,content,'serviceAction',`aria-label="${action} · ${title}" ${key==='domains'||key==='growth'?'data-goal="'+key+'"':''}`)}
 </article>`
}

export function serviceCatalogue() {
  return `<section id="services" class="block" aria-labelledby="serviceTitle"><div class="wrap serviceIndex">
  <div class="indexRail"><p class="eyebrow">Our services</p><h2 id="serviceTitle">What can we help you with?</h2>
   ${picks('Browse services',['Featured','Apps & websites','Hosting & domains','Grow online'],'filter')}
   <button class="link" data-advisor>[i:Compass] Help me choose</button>
  </div>
  <div><div class="catalog" aria-live="polite">${services.map(serviceCard).join('')}</div>
  <p class="startingNote">[i:Info] <span>Example prices in INR. Web design and shared hosting prices reflect annual billing.</span></p>
 </div></div></section>`
}
