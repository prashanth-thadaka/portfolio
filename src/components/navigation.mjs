import { routes } from '../config.mjs'

// One canonical section per page keeps the header from highlighting two menus.
const sections = {
  Services: {
    icon:'LayoutGrid',
    columns:[
      ['Build & grow','web','maintenance','branding','growth','ai'],
      ['Hosting & domains','host','domains','email','vps','migrate'],
    ],
    feature:['Planning a website?','Choose an industry and see a tailored package with an estimate.','websiteplanner','Website planner','PanelsTopLeft'],
  },
  Industries: {
    icon:'Building2',
    columns:[
      ['Education & health','schools','colleges','coaching','healthcare','clinics'],
      ['Commerce & services','ecommerce','restaurants','hotels','realestate','consultants'],
    ],
    feature:['Industry solutions','Find features and website packages for your type of business.','industries','All industries','Building2'],
  },
  Resources: {
    icon:'BookOpen',
    columns:[
      ['Support & tools','help','hub','cpanel','status','contact'],
      ['About Veehoster','about','portfolio','cases','blog','careers'],
    ],
    feature:['Already online?','Check your current site and prepare for a move.','hub#migration','Migration assessment','ArrowLeftRight'],
  }
}
const owner={
  websiteplanner:'Services',industries:'Industries',localbusiness:'Industries',transfer:'Services',managed:'Services',maintenance:'Services',
  learning:'Resources',workspace:'Resources',commerce:'Resources',clarity:'Resources',modern:'Resources',purpose:'Resources'
}
const hints = {
  schools:'Admissions and school visits', colleges:'Courses and applications',coaching:'Batches and trial classes',
  healthcare:'Services and appointments',clinics:'Patient visits and enquiries', ecommerce:'Catalogues and online sales',
  restaurants:'Menus and bookings',hotels:'Rooms and reservations',realestate:'Properties and site visits',consultants:'Expertise and consultations',
  managed: 'Hosting with ongoing website care',
  maintenance: 'Updates, fixes and backups',
  status: 'Check service availability',
  help: 'Setup, domains and billing',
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

function featureCard(group,feature,href){
  const [title,copy,url,label,icon]=feature
  return href(url,`<span class="menuPhoto photo${group}" aria-hidden="true"></span><strong>${title}</strong><small>${copy}</small><span>[i:${icon}] ${label}</span>`,'navFeature')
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
      <button type="button" class="navbtn${active ? ' active' : ''}" aria-expanded="false" aria-controls="menu${name}"><span class="navSymbol">[i:${icon}]</span><span class="navLabel">${name}</span> [i:ChevronDown]</button>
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
  const apps = href('software','<span class="navSymbol">[i:Blocks]</span><span class="navLabel">Web Apps</span>','navbtn appsNav',current('software'))
  const rates =
    href(
      'pricing',
      '<span class="navSymbol">[i:Tags]</span><span class="navLabel">Pricing</span>',
      'navbtn',
      current('pricing'),
    )
  const help =
    href('contact?service=support', '[i:Headset] Support') + href('contact', '[i:MessagesSquare] Contact us')
  const nav = solo
    ? '<a class="navbtn" href="#guide"><span class="navLabel">Solutions</span></a><a class="navbtn" href="#planner"><span class="navLabel">Plan a website</span></a><a class="navbtn" href="#questions"><span class="navLabel">FAQs</span></a>'
    : `${apps}${Object.entries(sections).map(pair=>menu(pair)+(pair[0]==='Industries'?rates:'')).join('')}${earn('navbtn partnerLink')}<div class="mobileLinks">${help}</div>`
  const signIn = solo
    ? ask(target, 'Contact us', 'primary quote')
    : href('account', '[i:UserRound] Sign in', 'btn outline quote', current('account'))
  return `<a class="skip" href="#main">Skip to content</a>
    <header class="bar"><div class="wrap navrow">${logo}
      <nav id="navigation" aria-label="Main">${nav}</nav>
      <div class="navActions">${solo ? '' : earn('mobileEarn') + '<button type="button" class="basket" data-cart aria-label="Open cart" data-tip="Review your cart.">[i:ShoppingBag]<span hidden></span></button>'}
        ${signIn}<button type="button" class="burger" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navigation">[i:Menu][i:X]</button>
      </div>
    </div></header>`
}
