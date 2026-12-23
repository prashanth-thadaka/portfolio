import { icon, head, btn, href } from '../ui.mjs'
import { reader, list } from './context.mjs'

const formats = [
  {
    id: 'static',
    label: 'Static websites',
    icon: 'PanelTop',
    hint: 'Present your services',
    prep: 'Bring your logo, photos, service list and contact details. Keep a copy of the published files and record who handles edits.',
    cta: 'View Launch plan',
    title: 'A clear home for your business.',
    lead: 'Introduce what you do, show your work and make it easy to get in touch. Static pages suit a business whose services and prices stay fairly consistent.',
    img: 'design',
    rows: [
      [
        'House',
        'Home',
        'State the service, location and reason to choose you. Show one way to get in touch above the fold.',
      ],
      [
        'GalleryHorizontalEnd',
        'Work and services',
        'Group approved photos by service. Explain what customers receive and which details you need to estimate the work.',
      ],
      [
        'MapPin',
        'Contact',
        'Keep hours, service area, phone and directions together. Test the phone and map links on an actual handset.',
      ],
    ],
  },
  {
    id: 'dynamic',
    label: 'Dynamic websites',
    icon: 'PanelsTopLeft',
    hint: 'Publish regular updates',
    prep: 'List your editors and existing articles. Include publishing permissions, expiry dates, training, updates and backup recovery in the handover.',
    cta: 'View Business plan',
    title: 'Publish updates on your schedule.',
    lead: 'Give staff a place to create articles, organise services and keep dates current. Choose who can edit a draft and who can publish it.',
    img: 'teamwork',
    rows: [
      [
        'SquarePen',
        'Draft',
        'Choose a content type, fill in its required fields and add an image description. A course page can hold dates, eligibility and fees.',
      ],
      [
        'Eye',
        'Preview',
        'Check long titles and small screens before approval. Let a reviewer request changes without publishing the draft.',
      ],
      [
        'CalendarCheck',
        'Publish and revisit',
        'Release approved updates, keep a revision history and schedule a review date for temporary information.',
      ],
    ],
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    icon: 'ShoppingBag',
    hint: 'Sell products online',
    prep: 'Start with a sample catalogue. The Commerce plan covers product enquiries. Live payments, stock sync and courier connections need a separate scope.',
    cta: 'View Commerce plan',
    title: 'Turn a product search into an order.',
    lead: 'Let shoppers compare options, see delivery costs and check out on a phone. Decide how your team will handle stock, payments and dispatch.',
    img: 'shop',
    rows: [
      [
        'Boxes',
        'Catalogue and inventory',
        'Assign each variant a stock code. If you sell in a shop too, choose which system records the last available item.',
      ],
      [
        'CreditCard',
        'Payments',
        'Confirm gateway access and currencies. Test successful, cancelled and delayed payments before accepting orders.',
      ],
      [
        'Truck',
        'Delivery and returns',
        'Map service areas, pickup options, delivery fees and dispatch times. Include bulky products and exchanges.',
      ],
    ],
  },
  {
    id: 'development',
    label: 'Web development',
    icon: 'CodeXml',
    hint: 'Connect your systems',
    prep: 'Keep account ownership, deployment instructions, third-party renewals and a rollback plan together. Agree who monitors the first transactions.',
    cta: 'Plan an integration',
    title: 'Connect the website to the work behind it.',
    lead: 'Plan the moment an enquiry becomes a booking, an order or a task for your team. Define how each service responds when the next step fails.',
    img: 'collaborate',
    rows: [
      [
        'Workflow',
        'Map the handover',
        'Choose one source for prices, inventory or appointments. Decide where updates begin and who resolves discrepancies.',
      ],
      [
        'Plug',
        'Connect the services',
        'Agree on required fields, account access and test environments. Decide how to handle missing details, timeouts and duplicate submissions.',
      ],
      [
        'ListChecks',
        'Test the outcome',
        'Run a successful request and an interrupted one. Check the confirmation, the receiving system and the staff view before release.',
      ],
    ],
  },
]
export function webFormats() {
  return `<section class="block siteFormats" id="types"><div class="wrap">
 <div class="formatTitle">${head('Website options', 'What does your website need to do?')}</div>
 <div class="formatChoices" role="group" aria-label="Website types">${formats.map((item, i) => `<button id="${item.id}" aria-controls="format-${item.id}" data-format="${i}" aria-pressed="${!i}">${icon(item.icon)}<span>${item.label}<small>${item.hint}</small></span></button>`).join('')}</div>
 <div class="formatPanels" aria-live="polite">${formats
   .map(
     (item, i) => `<article class="formatPanel" id="format-${item.id}" ${i ? 'hidden' : ''}>
 <div class="formatStory">
 <img loading="lazy" src="assets/${item.img}.webp" width="640" height="420" alt="">
 <h3>${item.title}</h3><p>${item.lead}</p>
 <div class="actions">${i === 3 ? btn('#planner', '[i:ClipboardList] ' + item.cta) : `<button class="btn primary" data-match="design" data-option="${i}">[i:Tags] ${item.cta}</button>`}
 ${i === 2 ? '<a class="link" href="#order">Follow an order [i:ArrowDown]</a>' : i === 3 ? href('technology', 'View technologies', 'link') : '<a href="#siteMap" class="link">[i:Network] Map my pages</a>'}</div>
 </div>
 <div class="formatWork">${item.rows.map(([i, title, desc]) => `<div class="formatRow">${icon(i)}<div><h4>${title}</h4><p>${desc}</p></div></div>`).join('')}
 <p class="formatTip"><strong>What to prepare</strong> ${item.prep}</p></div>
 </article>`,
   )
   .join('')}</div></div></section>`
}
export function storeWalkthrough() {
  return (
    `<details class="shopGuide" id="storeGuide"><summary class="wrap">[i:ShoppingBag]<span><strong>Planning an online store?</strong>Explore checkout, dispatch and returns, then check your launch list.</span>[i:ChevronDown]</summary>` +
    reader('order', 'E-commerce', 'Follow an order through your store', [
      [
        'Search',
        'Find a product',
        'Make the catalogue easy to browse',
        'Group items by the way customers ask for them. Add filters for the differences that matter, such as size, colour or compatibility.',
        'Try a search with no exact match. Offer a related category and a way to clear filters.',
      ],
      [
        'ShoppingBag',
        'Choose options',
        'Show exactly what is available',
        'Pair each variant with an image, price and stock level. Put the size guide and delivery estimate close to the purchase button.',
        'When a size sells out, keep alternatives visible and explain which choices are still available.',
      ],
      [
        'ShoppingCart',
        'Check out',
        'Show the total before payment',
        'Let the customer adjust quantities and check delivery to their postcode. Show fees and the final amount before leaving for payment.',
        'If a payment is interrupted, check its status before offering another attempt. Keep the basket available.',
      ],
      [
        'Package',
        'Dispatch',
        'Keep customers informed',
        'Record the confirmed order, reserve the right stock and send the reference to the buyer. Give staff a packing list with variant and quantity.',
        'Show the dispatch status, tracking link and an easy route to request help with the order.',
      ],
      [
        'ArrowRightLeft',
        'Returns',
        'Handle an exchange',
        'Tell customers how to request a return, which items are eligible and when they can expect a response.',
        'Let staff match the request with the original order and record the stock and payment adjustments separately.',
      ],
    ]) +
    list(
      'ready',
      'Ready to take your first order?',
      [
        'Product photos, prices and variations are approved.',
        'Stock and delivery rules match the selling regions.',
        'Payment success, failure and retry have been tested.',
        'A phone order reaches the customer and store inboxes.',
        'Staff can dispatch, cancel and refund a test order.',
        'Returns, privacy and support information is easy to find.',
      ],
      'web#packages',
      'Compare design plans',
    ) +
    '</details>'
  )
}
export const designQuestions = [
  [
    'How do I decide between static and dynamic pages?',
    'For occasional changes to a small service site, agree on an edit process and turnaround. For weekly news, vacancies or events, choose a content dashboard and decide who can approve and reverse changes.',
  ],
  [
    'Can a static site have a contact form?',
    'Yes. Choose where the form should send enquiries and how delivery will be tested. A static page still needs a service to handle submissions.',
  ],
  [
    'Can I move existing articles to a new site?',
    'List the posts, authors, images and current URLs. Migrate one article first and check headings, links and images. Map changed addresses to redirects before launch.',
  ],

  [
    'Can I start with a catalogue?',
    'Yes. Launch with product pages and an enquiry route. Preserve the product URLs when you add online payments.',
  ],
  [
    'What should I prepare for an estimate?',
    'Share product and variant counts, sales regions, shipping rules, and the tools you use for stock or accounts. A short sample catalogue is enough for a first discussion.',
  ],
  [
    'Are payment and courier fees included?',
    'Ask for platform, hosting, gateway and courier charges separately. Providers set their own fees and account requirements.',
  ],

  [
    'Can we keep our current booking or stock system?',
    'Check its export options, API access and limits. Identify which system owns each record, then test normal, incomplete and duplicate submissions and make sure staff can recover a failed request.',
  ],
  [
    'What should the development handover include?',
    'Ask for code ownership details, a release checklist, deployment instructions and renewal dates. Identify who can restore the last tested backup and who receives alerts.',
  ],
]
