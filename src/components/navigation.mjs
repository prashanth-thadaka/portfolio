import { routes } from '../config.mjs'

// One canonical section per page keeps the header from highlighting two menus.
const sections = {
  Websites: {
    icon:'PanelsTopLeft',
    columns:[
      ['Design & growth','web','websiteplanner','branding','growth','industries'],
      ['By industry','schools','healthcare','realestate','restaurants','ecommerce'],
    ],
    feature:['Website Planner','Choose your industry, tailor a package and see your estimate.','websiteplanner','Plan my website','PanelsTopLeft'],
  },
  Apps: {
    icon:'Blocks',
    columns:[
      ['Web applications','software','ai','technology'],
      ['By industry','schoolapp','clinicapp','propertyapp','diningapp','retailapp'],
    ],
    feature:['Try a workflow','Explore your industry and prepare a project brief.','software#applications','Explore web apps','Blocks'],
  },
  Hosting: {
    icon:'Server',
    columns:[
      ['Hosting services','host','vps','email','cpanel'],
      ['Domains & migration','domains','transfer','migrate','support'],
    ],
    feature:['Find your plan','Compare storage, mailboxes and renewal rates.','host#hosting','Compare plans','Columns3'],
  },
  Resources: {
    icon: 'BookOpen',
    columns: [
      ['Tools & guides', 'hub', 'faq', 'blog', 'cases'],
      ['Our work', 'portfolio', 'edu', 'impact'],
    ],
    feature: [
      'Ready to launch?',
      'Plan your content and help visitors take the next step.',
      'blog#launch',
      'Read launch guide',
      'ListChecks',
    ],
  },
  Company: {
    icon: 'Building2',
    columns: [
      ['Veehoster', 'about', 'brands', 'careers'],
      ['Get in touch', 'contact', 'help', 'status'],
    ],
    feature: [
      'Refer & Earn',
      'Refer a client and track eligible rewards in your dashboard.',
      'partners',
      'How it works',
      'Handshake',
    ],
  },
}
const owner = {
  schools:'Websites', healthcare:'Websites', realestate:'Websites', restaurants:'Websites', ecommerce:'Websites',
  websiteplanner: 'Websites',
  portfolio: 'Resources',
  technology: 'Apps',
  industries: 'Websites',
  learning: 'Resources',
  workspace: 'Resources',
  commerce: 'Resources',
  clarity: 'Resources',
  modern: 'Resources',
  purpose: 'Resources',
}
const hints = {
  schoolapp:'Campus tours and admissions',clinicapp:'Appointment scheduling',
  propertyapp:'Enquiries and property visits',diningapp:'Bookings and table capacity',
  retailapp:'Packing and dispatch',schools:'Programmes and visits',healthcare:'Services and care teams',
  realestate:'Listings and viewings',restaurants:'Menus and bookings',ecommerce:'Products and checkout',
  help:'Guides and support',status:'Check service updates',
  websiteplanner:'Choose pages and compare costs',
  hub: 'Audit, migration and domain ideas',
  web: 'Business sites and online stores',
  software: 'Custom apps and client portals',
  branding: 'Logos, identity and print design',
  growth: 'SEO, paid ads and social media',
  ai: 'Automate everyday workflows',
  industries: 'Find services for your sector',
  portfolio: 'Explore our website projects',
  technology: 'Explore our technology stack',
  host: 'Shared and WordPress plans',
  vps: 'Choose memory, storage and CPU',
  email: 'Business mail and site protection',
  cpanel: 'Manage files, email and backups',
  migrate: 'Move your site and mailboxes',
  domains: 'Find a name or connect yours',
  transfer: 'Move your domain to Veehoster',
  faq: 'Billing, services and renewals',
  blog: 'Practical guides for site owners',
  cases: 'See how projects take shape',
  edu: 'School and admissions websites',
  impact: 'Websites for nonprofits',
  about: 'Our approach and services',
  brands: 'Meet EduWebs and ImpactWebs',
  careers: 'Explore ways to join the team',
  contact: 'Discuss a project or get help',
}

// Decorative line drawings share a palette and adapt to each panel.
const scenes = {
  Websites: `<rect x="22" y="14" width="125" height="81" rx="9"/><path d="M22 32h125M32 23h1m7 0h1m7 0h1M36 49h38m-38 9h27M36 76h23"/>
 <path class="wash" d="M87 43h45v38H87z"/><path d="m87 71 13-14 11 10 6-5 15 13"/><circle cx="118" cy="52" r="3"/>
 <rect x="128" y="46" width="35" height="61" rx="7"/><path d="M140 53h11m-8 47h6"/>
 <path class="solid" d="m72 70 24 13-11 3-5 11Z"/>`,
  Hosting: `<g transform="translate(0 -1)">
 <path class="wash" d="M35 36 59 13h68l20 23v54H35Z"/>
 ${[31, 55, 79].map((y) => `<g transform="translate(34 ${y})"><rect width="114" height="22" rx="6"/><path d="M12 11h29m32 0h.5m9 0h.5m9 0h.5" stroke-width="3"/></g>`).join('')}
 <path class="wash" d="M137 54q10 8 25 9c0 24-6 34-25 43-18-9-24-19-24-43q14-1 24-9Z"/><path d="m127 79 7 7 14-16" stroke-width="3.5"/></g>`,
  Domains: `<circle cx="90" cy="58" r="45"/><ellipse cx="90" cy="58" rx="22" ry="45"/>
 <path d="M45 58h90M54 31q36 20 72 0M54 84q36-18 72 0"/>
 <rect x="20" y="46" width="140" height="27" rx="13.5"/>
 <circle cx="37" cy="59" r="6"/><path d="m42 64 4 4M56 60h48"/><rect class="solid" x="122" y="52" width="31" height="15" rx="7.5"/>`,
  Resources: `<path class="wash" d="M21 26h138v70H98l-8 7-8-7H21Z"/>
 <path fill="white" d="M90 94Q70 79 29 86V17q41-7 61 8 20-15 61-8v69q-41-7-61 8Z"/>
 <path d="M90 26v68M43 35q16-2 33 4M43 48q16-2 33 4M43 61q14-2 24 2M103 51q16-5 32-4M103 65q15-5 28-4"/>
 <path class="solid" d="M117 16v23l8-6 8 6V13Z"/>`,
  Company: `<path stroke-dasharray="4 5" d="M43 67V41Q43 22 68 22h44q25 0 25 19v26"/>
 <circle cx="45" cy="62" r="14"/><circle cx="135" cy="62" r="14"/>
 <path fill="white" d="M19 97q26-39 52 0Zm90 0q26-39 52 0Z"/>
 <rect x="67" y="8" width="46" height="42" rx="12"/><path d="m79 29 7 7 14-15" stroke-width="3"/>
 <circle class="wash" cx="90" cy="79" r="23"/><path d="M82 67h17m-17 6h17m-11-6q15 12-5 13l12 11"/>`,
}
function featureCard(group, feature, href) {
  const [title, copy, url, label, icon] = feature
  return href(
    url,
    `<svg viewBox="0 0 180 116" aria-hidden="true" class="navScene" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${scenes[group]||scenes.Websites}</svg>
    <strong>${title}</strong><small>${copy}</small><span>[i:${icon}] ${label}</span>`,
    'navFeature',
  )
}
export function navigation(k, logo, target, { solo, href, ask, e }) {
  const current = (page) => (page === k ? 'aria-current="page"' : '')
  const item = (id) =>
    id === 'support'
      ? href(
          'contact?service=support',
          '<span class="navGlyph">[i:Headset]</span><span>Hosting Support<small>Get help with an existing site</small></span>',
          'navItem',
        )
      : href(
          id,
          `<span class="navGlyph">[i:${routes[id][2]}]</span><span>${e(routes[id][1])}<small>${e(hints[id])}</small></span>`,
          'navItem',
          current(id),
        )
  function menu([name, { columns, feature, icon }]) {
    const active = owner[k] ? owner[k] === name : columns.some(([, ...ids]) => ids.includes(k))
    const groups = columns
      .map(
        ([heading, ...ids]) =>
          `<div class="navColumn" role="group" aria-label="${e(heading)}"><strong>${e(heading)}</strong>${ids.map(item).join('')}</div>`,
      )
      .join('')
    return `<div class="navGroup">
      <button type="button" class="navbtn${active ? ' active' : ''}" aria-expanded="false" aria-controls="menu${name}"><span class="navSymbol">[i:${icon}]</span><span class="navLabel">${name==="Apps"?"Web Apps":name==="Hosting"?'Hosting<span class="domainLabel"> &amp; Domains</span>':name}</span> [i:ChevronDown]</button>
      <div class="flyout${columns.length === 2 ? ' wide' : ''}" id="menu${name}" hidden>${groups}${featureCard(name, feature, href)}</div>
    </div>`
  }
  const earn = (cls) =>
    href(
      'partners',
      '<span class="navSymbol">[i:Handshake]</span><span class="navLabel">Refer &amp; Earn</span><span class="navCommission" title="30% commission">30%</span>',
      cls + (k === 'dashboard' ? ' active' : ''),
      current('partners') + ' aria-label="Refer &amp; Earn 30% commission"',
    )
  const shortcuts =
    href(
      'pricing',
      '<span class="navSymbol">[i:Tags]</span><span class="navLabel">Pricing</span>',
      'navbtn',
      current('pricing'),
    ) + earn('navbtn partnerLink')
  const help =
    href('contact?service=support', '[i:Headset] Support') + href('contact', '[i:MessagesSquare] Contact us')
  const nav = solo
    ? '<a class="navbtn" href="#guide"><span class="navLabel">Solutions</span></a><a class="navbtn" href="#planner"><span class="navLabel">Plan a website</span></a><a class="navbtn" href="#questions"><span class="navLabel">FAQs</span></a>'
    : `${Object.entries(sections).map(menu).join('')}${shortcuts}<div class="mobileLinks">${help}</div>`
  const signIn = solo
    ? ask(target, 'Contact us', 'primary quote')
    : href('account', '[i:UserRound] Sign in', 'btn quote', current('account'))
  return `<a class="skip" href="#main">Skip to content</a>
    <header class="bar"><div class="wrap navrow">${logo}
      <nav id="navigation" aria-label="Main">${nav}</nav>
      <div class="navActions">${solo ? '' : earn('mobileEarn') + '<button type="button" class="basket" data-cart aria-label="Open cart" data-tip="Review your cart.">[i:ShoppingBag]<span hidden></span></button>'}
        ${signIn}<button type="button" class="burger" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navigation">[i:Menu][i:X]</button>
      </div>
    </div></header>`
}
