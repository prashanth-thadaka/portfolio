import { vignette } from './components/hero-art.mjs'
import { e, icon } from './ui.mjs'

// Both amounts are full INR invoice totals. Keep sample status until the complete offer is signed off.
export const examplePricing = true
const starter = ['Launch', 'Grow', 'Scale']
const hosting = {
  shared: [
    'Shared',
    [199, 399, 799],
    [1990, 3990, 7990],
    ['Personal sites and portfolios', 'Growing company websites', 'Multiple sites in one place'],
    ['1 website', '3 websites', '10 websites'],
    ['5 GB', '15 GB', '40 GB'],
    ['2 mailboxes', '10 mailboxes', '30 mailboxes'],
  ],
  wordpress: [
    'WordPress',
    [199, 349, 649],
    [1908, 3348, 6228],
    ['A new WordPress blog', 'An active publication', 'A busy online shop'],
    ['1 WordPress site', '3 WordPress sites', '10 WordPress sites'],
    ['15 GB SSD', '40 GB SSD', '100 GB SSD'],
    ['2 mailboxes', '8 mailboxes', '20 mailboxes'],
  ],
  business: [
    'Business',
    [399, 699, 1199],
    [3828, 6708, 11508],
    ['A service business', 'A growing catalogue', 'A high-traffic storefront'],
    ['2 websites', '8 websites', '20 websites'],
    ['40 GB SSD', '80 GB SSD', '160 GB SSD'],
    ['10 mailboxes', '25 mailboxes', '50 mailboxes'],
  ],
  reseller: [
    'Agency',
    [699, 1299, 2199],
    [6708, 12468, 21108],
    ['Your first hosting clients', 'An independent web studio', 'A growing client portfolio'],
    ['2 cPanel accounts', '5 cPanel accounts', '10 cPanel accounts'],
    ['50 GB SSD', '100 GB SSD', '200 GB SSD'],
    ['Managed setup', 'Managed setup', 'Managed setup'],
  ],
}

const catalogue = Object.fromEntries(
  Object.entries(hosting).map(([key, [label, monthly, annual, tag, sites, space, mail]]) => {
    const reseller = key === 'reseller'
    const extra = {
      shared: ['Site setup', 'One-click installer', 'Installer + staging', 'Installer + staging'],
      wordpress: ['WordPress care', 'Core updates', 'Core + plugin updates', 'Updates + staging'],
      business: ['Resource limits', '2 CPU · 4 GB RAM', '2 CPU · 4 GB RAM', '2 CPU · 4 GB RAM'],
      reseller: ['Access', 'Separate logins', 'Separate logins', 'Separate logins'],
    }[key]
    return [
      key,
      {
        label,
        service: 'host',
        names: starter,
        tag,
        monthly,
        annual,
        intro: reseller
          ? 'Give clients separate cPanel accounts. Veehoster manages provisioning, subject to capacity.'
          : 'Compare site capacity, storage and ongoing care. Domain registration is separate.',
        rows: [
          [reseller ? 'Accounts' : 'Websites', ...sites],
          ['Storage', ...space],
          [reseller ? 'Management' : 'Email', ...mail],
          ['Security', 'SSL certificate', 'SSL certificates', 'SSL certificates'],
          ['Backups', 'Backups every 6 hours', 'Backups every 6 hours', 'Backups every 6 hours'],
          ['Control panel', 'cPanel', 'cPanel', 'cPanel'],
          extra,
          ['Databases', '5 databases', '20 databases', '50 databases'],
          ['Migration', '1 site transfer', '3 site transfers', '5 site transfers'],
          ['Restores', 'JetBackup', 'JetBackup', 'JetBackup'],
          ['Malware scanning', 'Imunify360', 'Imunify360', 'Imunify360'],
          ['Email routing', 'Forwarders', 'Forwarders + aliases', 'Forwarders + aliases'],
          ['DNS tools', 'Zone editor', 'Zone editor', 'Zone editor'],
          ['Site management', 'File Manager', 'File Manager + Git', 'File Manager + Git'],
          ['Domain name', 'Separate fee', 'Separate fee', 'Separate fee'],
          ['Support', 'Email', 'Email and chat', 'Email, chat and phone'],
        ],
      },
    ]
  }),
)
catalogue.design = {
  label: 'Web Design',
  service: 'web',
  names: ['Launch', 'Business', 'Commerce'],
  monthly: [1249, 2499, 4299],
  annual: [11988, 23988, 41988],
  tag: ['One focused landing page', 'A company website', 'A product catalogue'],
  intro: 'Design and ongoing care are included. Hosting, domain registration, live checkout and custom integrations are scoped separately.',
  rows: [
    ['Site scope', '1 landing page', 'Up to 6 pages', 'Up to 12 pages'],
    ['Layout', 'Responsive layout', 'Responsive design', 'Storefront design'],
    ['Enquiries', 'Contact form', 'Enquiry + booking', 'Product enquiries'],
    ['Optimisation', 'Titles and metadata', 'On-page SEO setup', 'Product SEO setup'],
    ['Care', '1 edit per month', '3 edits per month', '6 edits per month'],
    ['Revisions', '1 design revision', '2 design revisions', '3 design revisions'],
    ['Content', 'Client-supplied copy', 'Copy formatting', 'Catalogue formatting'],
    ['Products', 'No catalogue', 'Service listings', 'Up to 40 products'],
    ['Handover', 'Launch checklist', 'Editor walkthrough', 'Catalogue walkthrough'],
    ['Design files', 'Web assets', 'Brand toolkit', 'Store assets'],
    ['Navigation', 'One-page menu', 'Multi-page menu', 'Product filters'],
    ['Mobile review', 'Phone', 'Phone + tablet', 'Checkout testing'],
    ['Analytics', 'Setup guidance', 'Enquiry events', 'Order events'],
    ['Integrations', 'Email links', 'Calendar links', 'Payment planning'],
    ['Hosting', 'Separate fee', 'Separate fee', 'Separate fee'],
    ['Reporting', 'On request', 'Quarterly review', 'Monthly review'],
  ],
}
export { catalogue }

export const currency = (n) =>
  '₹' +
  n.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })
const modes = {
  pricing: ['shared', 'design', 'wordpress', 'business', 'reseller'],
  home: ['shared', 'design'],
  host: ['shared', 'wordpress', 'business', 'reseller'],
  web: ['design'],
}
const tierIcons = ['Sprout', 'Layers', 'Rocket']

function tier(group, i) {
  const selected = i === 1
  const name = group.names[i]
  const total = group.annual[i]
  return `<article class="tier${selected ? ' chosen' : ''}" data-tier="${i}">
  <div class="tierHeading"><div class="tierTop">
   <span class="tierIcon">${icon(tierIcons[i])}</span>
   <h3 id="tierName${i}">${name}</h3>
   <span class="chosenNote">Selected</span><label class="tierSwitch">
    <input type="radio" name="activePlan" aria-labelledby="tierName${i}" ${selected ? 'checked' : ''}>
    <span class="radioMark">[i:Check]</span>
   </label>
  </div>
  <p class="tierTag">${group.tag[i]}</p>
  <div class="cost"><strong>${currency(total / 12)}</strong><span>/month</span><button type="button" class="tipButton rateHelp" aria-label="How billing works" data-tip="Annual plans show a monthly equivalent. The full yearly amount is due together. Monthly plans are billed one month at a time.">[i:CircleHelp]</button></div>
  <div class="invoiceRow"><p class="invoice">${currency(total)} billed annually</p><small>Save ${currency(group.monthly[i] * 12 - total)}</small></div>
  <button class="btn ${selected ? 'primary' : 'outline'}" data-plan-enquiry>[i:MessageSquareText]<span>Enquire about ${name}</span></button>
  <button type="button" class="link cartPlan" data-cart-plan>[i:ShoppingBag] Add to cart</button>
  </div>
  <div class="tierBody"><h4 class="tierSubtitle">${group.service === 'host' ? 'Plan resources' : 'Website scope'}</h4>
  <div class="capacityPair">${group.rows
    .slice(0, 2)
    .map((row, j) => `<div><small>${row[0]}</small><b>${row[i + 1]}</b></div>`)
    .join('')}</div>
  <h4 class="tierSubtitle">What’s included</h4>
  <ul class="tierMain">${group.rows
    .slice(2, 8)
    .map((row) => `<li><span>[i:Check]<em>${row[0]}</em><button class="tipButton featureHelp" aria-label="About ${e(row[0])}" type="button">[i:Info]</button></span><b>${e(row[i + 1])}</b></li>`)
    .join('')}</ul>
  <button class="allFeatures" aria-expanded="false" aria-controls="details${i}" aria-describedby="tierName${i}"><span>See all features</span>[i:ChevronDown]</button>
  <div class="moreFeatures" id="details${i}" hidden><h4>How this plan fits</h4><p class="fitText"></p>
  <dl>${group.rows
    .slice(8)
    .map((row) => `<div><dt>${e(row[0])}</dt><dd>${e(row[i + 1])}</dd></div>`)
    .join('')}</dl>
  <p class="extraText"></p><button class="link tierRepeat" type="button">[i:MessageSquareText] Discuss this plan</button></div></div>
 </article>`
}

export function pricing(context) {
  const keys = modes[context]
  const plans = Object.fromEntries(keys.map((key) => [key, catalogue[key]]))
  const initial = plans[keys[0]]
  const heading = {
    pricing: 'Compare plans and pricing',
    home: 'Choose the right plan for your website',
    host: 'Find your hosting plan',
    web: 'Choose a website design plan',
  }[context]
  const tabs = keys
    .map((key, i) => {
      const label = ['pricing', 'home'].includes(context) && !i ? 'Web Hosting' : plans[key].label
      const art = {
        shared: 'Server',
        design: 'PanelsTopLeft',
        wordpress: 'Newspaper',
        business: 'BriefcaseBusiness',
        reseller: 'Network',
      }
      return `<button type="button" aria-pressed="${!i}" data-category="${i}" data-key="${key}">${icon(art[key])}${label}</button>`
    })
    .join('')
  const filters =
    keys.length > 1
      ? `<div class="productTabs" role="group" aria-label="${context === 'host' ? 'Hosting type' : 'Service'}">${tabs}</div>`
      : ''
  const detail = examplePricing
    ? 'Example prices and features in INR. Confirm the final scope, taxes and renewal price with us.'
    : 'Prices in INR. Ask about taxes and renewal terms before ordering.'
  return `<section class="pricing block" id="${context === 'web' ? 'packages' : 'hosting'}" aria-labelledby="pricingTitle">
  <div class="wrap">
    <div class="pricingHeading">${context === 'pricing' ? vignette('pricing') : ''}<p class="eyebrow">${examplePricing ? 'Example pricing · INR' : 'Plans &amp; pricing'}</p><${context === 'pricing' ? 'h1' : 'h2'} id="pricingTitle">${heading}</${context === 'pricing' ? 'h1' : 'h2'}>${context === 'pricing' ? '<button class="link guideEntry" data-advisor>[i:Compass] Help me choose a service</button>' : ''}</div>
    <div class="rateControls">${filters}
      <div class="cycle" role="group" aria-label="Billing cycle"><button data-period="0" aria-pressed="false">Monthly</button><button data-period="1" aria-pressed="true">Annual <span class="yearBadge">Save 16.7%</span></button></div>
    </div>
    <div class="priceIntro"><p id="rateGuide">${initial.intro}</p></div>
    ${context === 'web' ? '' : '<div id="domainCarry" tabindex="-1" hidden>[i:Globe] <span></span><strong></strong><button id="dropDomain" class="link">[i:X] Remove</button></div>'}
    ${context==='pricing'?'<h2 class="visually">Compare packages and renewal terms</h2>':''}
    <div id="plans" role="group" aria-label="Select a plan">${initial.names.map((n, i) => tier(initial, i)).join('')}</div>
    <div class="planSummary"><div><strong id="choiceHeading"></strong><p id="choiceGuide"></p></div><button type="button" class="link" data-fit-open aria-expanded="false" aria-controls="fitPanel">[i:Compass] Help me choose a plan</button><button class="link sharePlan" type="button">[i:Link] Copy plan link</button></div><div id="shareFeedback" role="status"></div>
    <div id="fitPanel" hidden>
      <p class="eyebrow">Find your starting point</p>
      ${[0, 1, 2].map((i) => `<div class="fitLine"><strong></strong><div role="group">${[0, 1, 2].map((j) => `<button type="button" data-fit-answer="${j}" aria-pressed="false"></button>`).join('')}</div></div>`).join('')}
      <div class="fitAnswer"><p role="status">Choose one answer in each row.</p><button class="btn primary" type="button" id="useFit" disabled>[i:Check] Select suggestion</button></div>
    </div>
    <p id="rateNote">[i:Info]<span>${detail}</span></p>
    <p class="visually" id="rateFeedback" role="status"></p>
    <div class="compare"><button class="link" id="compareBtn" aria-expanded="false" aria-controls="comparison">[i:TableProperties] Compare all plans [i:ChevronDown]</button></div>
    <div id="comparison" hidden><button class="link diffOnly" type="button" aria-pressed="false">[i:ListFilter] <span>Show differences only</span></button><table><caption class="visually">Prices and features by plan</caption><thead><tr><th scope="col">Plan</th>${initial.names.map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
    <script type="application/json" id="planData">${JSON.stringify({ plans, examplePricing }).replaceAll('<', '\\u003c')}</script>
  </div>
 </section>`
}
