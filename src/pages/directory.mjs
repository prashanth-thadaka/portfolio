import {currents} from '../components/access-art.mjs'
import { heroArt, vignette } from '../components/hero-art.mjs'
import { routes } from '../config.mjs'
import { pricing, catalogue, currency } from '../pricing.mjs'
import { articles } from './company.mjs'
import {
  icon,
  head,
  href,
  btn,
  section,
  split,
  checks,
  featuresGrid,
  faqs,
  common,
  contacts,
} from '../ui.mjs'
import { reader, list } from '../components/context.mjs'

const mast = (
  id,
  over,
  title,
  lead,
  action = '',
) => `<section class="coverBand coverPair"><div class="wrap">
<div class="coverBody"><div><p class="eyebrow">${icon(routes[id][2])} ${over}</p><h1>${title}</h1><p class="lead">${lead}</p>${action ? `<div class="actions">${action}</div>` : ''}</div>${heroArt(id)}</div></div></section>`

const planPage = () =>
  pricing('pricing') +
  '<div class="wrap appLinks projectPaths">Custom application pricing depends on scope. '+href('software#planner','Build an application brief','link')+'</div>' +
  split(
    head(
      'Compare the whole cost',
      'Which costs come back each year?',
      'Your first invoice may include design, setup and migration. Plan separately for domain renewal, hosting, licences and ongoing updates.',
    ) + href('blog#budget', 'Estimate a two-year budget', 'link margin'),
    faqs([
      [
        'What does the monthly equivalent mean?',
        `The monthly equivalent is the annual price divided by twelve. For example, ${catalogue.shared.names[0]} shared hosting costs ${currency(catalogue.shared.annual[0])} a year, or about ${currency(catalogue.shared.annual[0] / 12)} a month. The full annual bill is due together.`,
      ],
      [
        'How are optional extras priced?',
        'Confirm which mailboxes, migrations and design changes fit the selected package. For work outside that scope, ask for a separate one-time or recurring cost before you start.',
      ],
      [
        'Can I bring my own domain?',
        'Yes. Keep your registrar if you prefer. Choose the existing domain option when discussing your hosting plan.',
      ],
      [
        'Where do I check the renewal rate?',
        'Open the cart to review the billing period, current price and next invoice. Check any separately priced items before paying.',
      ],
    ]),
    '',
    'costs',
  )

const tech = () =>
  mast(
    'technology',
    'Technology choices',
    'What should your website run on?',
    'Start with what changes, who manages it and which tools need to exchange information. Those decisions shape the technology behind the site.',
    btn('#stack', '[i:Layers] Explore the tools') + btn('web#development', 'Web development', 'outline'),
  ) +
  reader('stack', 'Technology guide', 'Choose the part you want to understand', [
    [
      'PanelsTopLeft',
      'Front end',
      'What the visitor sees',
      'HTML structures a page, CSS adapts the layout and JavaScript adds interactions such as product filtering. A brochure site can often keep most of its content in the page itself.',
      'Check that the page is readable on a slow connection and that the main action works with a keyboard.',
    ],
    [
      'SquarePen',
      'Publishing',
      'Who changes the content?',
      'A content management system such as WordPress lets your team update pages through an editor. Agree on templates, roles and the update schedule.',
      'Ask an editor to publish and then reverse a change before signing off.',
    ],
    [
      'Database',
      'Data',
      'Where are records stored?',
      'Bookings, orders and accounts need persistent storage. Decide which application owns each record and what should happen if two people edit it.',
      'Test export, duplicate prevention and a restore before relying on the service.',
    ],
    [
      'Server',
      'Hosting',
      'What keeps the site available?',
      'Match the application to supported runtimes, memory and storage. cPanel groups the day-to-day tools for files, email, databases and domain settings.',
      'Check the recovery window and who can request a restore.',
    ],
  ]) +
  split(
    head(
      'Before handover',
      'Who owns the accounts?',
      'Use business-controlled accounts for your domain, hosting, source files and paid services.',
    ) + href('cpanel', 'Open the cPanel guide', 'link margin'),
    checks([
      'List every licence and renewal date.',
      'Confirm the backup schedule and where copies are stored.',
      'Record how team access is added and removed.',
    ]),
    'tint',
  )

const transfer = () =>
  mast(
    'transfer',
    'Domain transfer',
    'Keep your name when you change providers.',
    'A registrar transfer changes who manages registration. Website files and mailboxes stay where they are until you decide to move them.',
    btn('#transferprep', '[i:ListChecks] Check readiness') + btn('migrate', 'Move site files', 'outline'),
  ) +
  list(
    'transferprep',
    'Before you start',
    [
      'I can sign in with the current registrar.',
      'I can receive messages at the registrant email address.',
      'I checked the expiry date and any transfer restrictions.',
      'I have a copy of the nameservers and DNS records.',
      'I know where the website and email are hosted.',
      'I have confirmed the transfer price and next renewal date.',
    ],
    'contact?service=domains',
    'Discuss my transfer',
  ) +
  common('During the transfer', [
    [
      'Where do I enter the authorisation code?',
      'Use the receiving registrar’s secure transfer process if your extension requires a code. Keep codes and passwords out of messages and enquiry forms.',
    ],
    [
      'Will my email change?',
      'Confirm whether DNS service continues after the transfer. If it ends, prepare the full zone with the new DNS provider before switching nameservers.',
    ],
    [
      'How do I know it is complete?',
      'Look for the receiving registrar’s confirmation. Verify the domain in your account, then check registration contacts, expiry, nameservers, website and email.',
    ],
  ])

const account = () => {
  const options = [
    ['Handshake','Partner','Refer clients, review their quotations and track your commission.','dashboard#login','Partner sign in'],
    ['ShieldCheck','Admin','Access your assigned sales, billing or support workspace.','dashboard#crm','Admin sign in'],
    ['CircleUserRound','Client','Manage your hosting, domains, invoices and renewals.','client','Client sign in'],
  ]
  return `<section class="accessHub"><div class="wrap">
    <div class="accessTitle"><h1>Sign in to Veehoster</h1><p>Choose the account you’d like to access.</p></div>
    <div class="accessGrid">${options.map(([i,h,p,key,label],n)=>`<article>
    ${n===0?currents('account'):''}
    <div class="roleBadge">${icon(i)}</div>
    <h2>${h}</h2><p>${p}</p>
    ${btn(key,label,n===0?'white':'outline')}
    </article>`).join('')}</div>
    <div class="accessInfo" id="user-access" tabindex="-1" hidden>
      <div><h2>[i:Server] Hosting control panel</h2><p>Open the cPanel link in your hosting welcome email. Use the hosting username in that message and your cPanel password.</p>${href('cpanel#tour', 'Explore the cPanel guide', 'link')}</div>
      <div><h2>[i:Mail] Business email</h2><p>Use the webmail address from your mailbox setup message and sign in with your full email address and mailbox password.</p>${href('contact?service=access', 'Request access help', 'link')}</div>
    </div>
    <div class="accessHelp"><button class="link" id="userAccess" aria-expanded="false" aria-controls="user-access">Hosting &amp; email access [i:ChevronDown]</button>${href('client?action=register', '[i:UserPlus] Create a client account', 'link')}${href('dashboard#join', '[i:UserPlus] Create a partner ID', 'link')}${href('dashboard#recover', '[i:KeyRound] Recover partner account', 'link')}${href('contact?service=access', 'Get access help', 'link')}</div>
  </div></section>`
}

const projects = {
  learning: [
    'Education',
    'From comparing courses to planning a visit',
    'A family wants to understand the difference between two courses, check eligibility and speak to the right office.',
    'eduwebs-1120',
    'edu',
    [
      [
        'Compare the same details',
        'Use a common structure for age criteria, timings, fees and the next intake. Keep essential details on the page so a parent can compare courses on a phone.',
      ],
      [
        'Keep the course selected',
        'Carry the chosen course into the visit request. Explain whether a time is confirmed or waiting for a reply.',
      ],
      [
        'Check the next term',
        'Ask the admissions team to change an intake date and verify that every course list and detail page reflects the new date.',
      ],
    ],
  ],
  workspace: [
    'Business software',
    'A request that survives a shift change',
    'One person logs a request, another reviews it and a third completes the work. The next person needs to know exactly what is waiting.',
    'teamwork',
    'software',
    [
      [
        'Assign one owner',
        'Give every request a reference, a current owner and a due date. Surface incomplete requests separately so missing details are easy to spot.',
      ],
      [
        'Show the decision',
        'Keep the original request, changes and reason for approval together. A rejected item goes back to its owner with one clear action.',
      ],
      [
        'Try a handover',
        'Give a colleague an unfinished item with no verbal context. Can they explain the previous decision and identify the next task?',
      ],
    ],
  ],
  commerce: [
    'Retail',
    'What happens when the last item sells?',
    'A shopper is checking out online while someone else buys the last unit in the shop. A connected store needs a predictable response.',
    'shop',
    'web#ecommerce',
    [
      [
        'Use one inventory record',
        'Give each product variant a stable identifier. Choose a single stock record that both sales channels update.',
      ],
      [
        'Confirm the order once',
        'Reserve stock for an agreed period and reconcile payment status before retrying. Explain when an item becomes unavailable.',
      ],
      [
        'Rehearse a return',
        'Cancel a test order, update the stock and check that the payment status matches. Make sure staff can find both changes under one order number.',
      ],
    ],
  ],
}
function project(id) {
  const [over, h, p, image, next, steps] = projects[id]
  return (
    mast(id, over + ' · Planning scenario', h, p, btn(next, next==='web#ecommerce'?'Explore e-commerce':'Explore ' + routes[next][1])) +
    `<section class="wrap narrative block"><aside><h2>Design decisions</h2>${href('cases', 'All case studies', 'link margin')}</aside><div>${steps.map(([t, d]) => `<article><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>`
  )
}
function read(id) {
  const exercise = {
    clarity: [
      'Try the five-second test',
      'Show a first-time visitor the top of your page for five seconds. Close it and ask what the business does, who it serves and what they would click next. Rewrite the first line if the answers surprise you.',
    ],
    modern: [
      'Rehearse a small release',
      'Choose a page with a contact form. Send a test request, record its destination and save the existing page. After the update, repeat the request on a phone. If it goes missing, restore the saved page before changing another section.',
    ],
    purpose: [
      'Set a boundary for the first trial',
      'Give the tool three fictional enquiries. Ask it to separate new sales from support and flag anything unclear. Include a refund request in the set. Check that it reaches a person without promising a payment.',
    ],
  }[id]
  const [, cat, t, p, service, sections] = articles.find(
    (a) => a[0] === (id === 'modern' ? 'modernisation' : id),
  )
  const parts = [...sections, exercise]
  return (
    mast(id, 'Insights · ' + cat, t, p) +
    `<section class="wrap narrative block"><aside><h2>In this guide</h2>${parts.map(([name], j) => `<a href="#part${j}">${name}</a>`).join('')}</aside><div>${parts.map(([name, d], j) => `<article id="part${j}"><h2>${name}</h2><p>${d}</p></article>`).join('')}${btn(service, 'Explore ' + routes[service][1])}${href('blog', 'All insights', 'link')}</div></section>`
  )
}

const policies = {
  privacy: [
    [
      'Enquiries',
      'Check your enquiry before submitting. Direct submission saves your name, email, message and selected package summary for owner follow-up. It does not authorise automated messages. Keep your reference to check progress with the same email or request deletion.',
    ],
    [
      'Client Dashboard',
      'Client sign-in uses a separate session cookie. We use email codes for verification and recovery, and keep a record of account security changes. Verified clients can see their orders, download invoices and manage renewal reminders. For automatic setup we check domain ownership using public DNS or registrar records and share the domain, hosting plan and contact email with the hosting provider. We send domain renewal instructions to the registrar after payment verification. If you opt in, we use your account email or verified WhatsApp number to send renewal notices. You can change your preferences in Renewals, unsubscribe by email or reply STOP on WhatsApp. We retain the service details, dates, requests and responses needed to support your account. Never share a password or activation code in a request.',
    ],
    [
      'Checkout and orders',
      'Checkout stores the selected services, order reference, name, phone, email and transaction status for payment verification and fulfilment. PayU collects payment credentials on its own page. We never request card PINs or bank verification codes. Billing details are saved with each order and can be saved separately for future checkout. The current browser tab retains a private order reference for status checks.',
    ],
    [
      'Domain checks',
      'When connected, a search sends the preferred domain to ResellerClub to check availability. A direct registration request saves the name, term, quoted rates and status with your enquiry. We verify registrant details and approval separately before placing a real order. Keep passwords and identity documents out of enquiries.',
    ],
    [
      'Website Toolkit',
      'Page files stay on your device. Sending a direct request stores your name, email, selected results and timing for owner follow-up. Use the request reference to ask for deletion.',
    ],
    [
      'Partner records',
      'The owner CRM stores contact details, sales stages, deal values, reminders, communication history, channel permissions and private notes. Automated follow-ups require separate permission. You can unsubscribe from email or reply STOP on WhatsApp. We retain a fingerprint of blocked destinations to prevent further automated messages. The partner dashboard stores account information, referrals, status changes and payment references on the server. Never submit passwords or payment credentials in a project description.',
    ],
    [
      'Account and service records',
      'Your client account stores billing information, security activity, support conversations and any text logs you attach. Remove private details from logs. A service check sends the relevant hostname to Google and Cloudflare DNS.',
    ],
    [
      'Questions about your data',
      'Contact Veehoster with the relevant account or lead ID to ask about access, corrections or removal. Do not include sensitive documents.',
    ],
  ],
  cookies: [
    [
      'Partner sign-in',
      'A session cookie keeps your partner account signed in. Use Sign out when you finish on a shared computer.',
    ],
    [
      'Local preferences',
      'This tab keeps your cart, domain choice and project notes. An optional seven-day copy saves only services, plan levels and billing on this device. Use Forget saved cart to remove that copy. Clearing site data removes local progress and checklists.',
    ],
    [
      'Optional usage counts',
      'The cart lets you opt into anonymous counts for shopping steps and page performance. Your preference stays on this device. Clear the checkbox in the cart to stop future counts. Counts exclude names, domains and payment details. Daily totals are kept for up to 91 days.',
    ],
    [
      'Domain selection',
      'When you choose to carry a domain to a hosting plan, temporary browser storage passes that choice to the next page. This does not reserve or purchase the domain.',
    ],
  ],
  acceptable: [
    [
      'Content and permission',
      'Only submit material you are authorised to share. Ask a client for permission before making an introduction.',
    ],
    [
      'Account activity',
      'Keep account credentials private. Do not use the service to distribute malware, send unsolicited bulk messages or interfere with another account.',
    ],
    [
      'Hosting requirements',
      'Discuss bulk mail, unusual traffic and resource-intensive workloads before ordering. Confirm provider restrictions for your specific application in writing.',
    ],
  ],
  refunds: [
    [
      'Before you order',
      'Ask for the cancellation window, refund eligibility, exclusions and any third-party charges in writing. Displayed examples do not create a right to a refund.',
    ],
    [
      'If you are moving',
      'Download a current copy of your files and data. Verify the new service before you request closure of the old account.',
    ],
    [
      'Request a review',
      'Share your service name, invoice reference and preferred end date with support. Ask how cancellation affects future renewals and existing data. Leave card and bank details out of messages.',
    ],
  ],
  terms: [
    [
      'Using the site',
      'Use comparisons and checklists to prepare a request. They do not open a hosting account, register a domain or charge a payment method.',
    ],
    [
      'Prices and scope',
      'Displayed prices are examples in INR. Confirm taxes, renewal costs, included work, delivery dates and support responsibilities before accepting an offer.',
    ],
    [
      'Partner estimates',
      'The calculator shows 30% of the quotation. An estimate is separate from approval and payment. Check the lead history for the approved balance and any recorded payment.',
    ],
  ],
}
function policy(id) {
  return `<section class="wrap narrative block"><aside><h2>Site information</h2>${Object.keys(
    policies,
  )
    .map((k) => href(k, null, '', k === id ? 'aria-current="page"' : ''))
    .join(
      '',
    )}</aside><div><div class="vx-policy"><h1>${routes[id][1]}</h1>${vignette(id, routes[id][2])}</div>${policies[id].map(([t, p]) => `<article><h2>${t}</h2><p>${p}</p></article>`).join('')}${contacts()}</div></section>`
}
const pages = (keys, render) => Object.fromEntries(keys.map((k) => [k, () => render(k)]))
export const extraPages = {
  pricing: planPage,
  account,
  technology: tech,
  transfer,
  ...pages(Object.keys(projects), project),
  ...pages(Object.keys(policies), policy),
  ...pages(['modern', 'clarity', 'purpose'], read),
}
