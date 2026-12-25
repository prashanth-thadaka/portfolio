import { industryRoutes } from './industry-content.mjs'
import { btn, faqs, href, solo } from '../ui.mjs'

// The destination and actions are specific to the reader's current task.
const essentials = {
  web: [
    'engineer',
    'Get your homepage content ready',
    'portfolio',
    'Explore the portfolio',
    'Choose one main customer action.',
    'Collect an approved logo, photos and service names.',
    'Decide who can approve the mobile layout.',
  ],
  email: [
    '',
    'Make the first mailbox useful',
    'cpanel',
    'Explore email tools',
    'Name the person who will answer each address.',
    'Choose a recovery address outside the domain.',
    'Test replies to a customer outside your organisation.',
  ],
  migrate: [
    'racks',
    'Check the move from both sides',
    'domains',
    'Review domain options',
    'Save a copy of the current DNS records.',
    'Test the new site and a form submission before switching.',
    'Keep the previous hosting available until mail and forms work.',
  ],
  transfer: [
    '',
    'Check who controls each service',
    'migrate',
    'Plan a hosting move',
    'Find the registrar that bills you for the name.',
    'Identify where your DNS zone is managed.',
    'Record the providers for your website and business mail.',
  ],
  vps: [
    'racks',
    'Prepare a server sizing brief',
    'host',
    'Compare shared hosting',
    'Record normal and peak CPU and memory use.',
    'Measure disk usage and monthly growth.',
    'Name who will manage patches and restores.',
  ],
  edu: [
    '',
    'Prepare for your next admissions cycle',
    'web',
    'Compare site options',
    'Check the year, entry criteria and campus details.',
    'Send a test enquiry to the admissions team.',
    'Replace last year’s dates and outdated downloads.',
  ],
  impact: [
    '',
    'Prepare a volunteer opportunity',
    'contact',
    'Discuss an initiative',
    'Name the coordinator and explain the time commitment.',
    'Describe any training or accessibility needs.',
    'Test the response a volunteer receives after applying.',
  ],
  pricing: [
    '',
    'Compare the cost of ownership',
    'blog#budget',
    'Plan a two-year budget',
    'Write down the full amount due at signup.',
    'Add separate domain, email and migration costs.',
    'Check the renewal amount and taxes for year two.',
  ],
  careers: [
    '',
    'Before you share a portfolio',
    'contact',
    'Contact the studio',
    'Choose work you have permission to show.',
    'Explain your own contribution and one constraint.',
    'Check all links in a signed-out browser.',
  ],
  brands: [
    '',
    'Choose a starting audience',
    'industries',
    'Browse industries',
    'Name the first group the website should help.',
    'Pick one action they should be able to complete.',
    'Assign a contact for enquiries from that group.',
  ],
  cases: [
    '',
    'Compare two designs fairly',
    'portfolio',
    'Request a walkthrough',
    'Use the same visitor task for both designs.',
    'Note the first point where a choice is unclear.',
    'Repeat the task on a phone.',
  ],
  blog: [
    '',
    'Put a guide into practice',
    'clarity',
    'Read the clarity guide',
    'Choose a page people often ask about.',
    'Make one change and save the previous version.',
    'Ask someone unfamiliar with the site to try the task.',
  ],
  contact: [
    '',
    'What helps us investigate an issue?',
    'account',
    'Find account help',
    'Note the public URL and the time of the issue.',
    'Describe what you expected and what happened.',
    'Remove personal details from any screenshots.',
  ],
  faq: [
    '',
    'Still looking for an answer?',
    'contact?service=support',
    'Contact support',
    'Identify the service and public website address.',
    'Note the last step that worked.',
    'Include the error text without passwords or private details.',
  ],
}
const questions = {
  about: [
    'Working with our team',
    'meeting',
    'contact',
    'Talk to our team',
    'Can we begin with one service?',
    'Yes. Bring the immediate task, such as moving your site or updating one key page. We can identify what you can keep before recommending changes.',
    'What will I need to approve?',
    'Agree on the pages, responsibilities, cost and delivery milestones. Choose one decision maker so that feedback reaches the team together.',
  ],
  account: [
    'Getting back into your account',
    '',
    'contact?service=support',
    'Ask for access help',
    'Can my partner ID open cPanel?',
    'Your partner ID is for referrals. Your hosting welcome message identifies the separate control panel address and username.',
    'What if the welcome email is missing?',
    'Search the inbox used when ordering. If you still need help, give support the domain and order reference. Keep passwords private.',
  ],
  client: [
    'Managing your account',
    '',
    'contact?service=access',
    'Get account support',
    'How do I activate my account?',
    'Choose Create an account and verify your email. Already registered? Select Forgot password to request a single-use code. Your hosting and mailbox passwords stay separate.',
    'When will I see a renewal reminder?',
    'Once your service date is confirmed, the dashboard shows reminders 30 days in advance. Open Renewals to view the invoice, select email or verified WhatsApp reminders, add a calendar alert or turn reminders off.',
  ],
  dashboard: [
    'Using your partner ID',
    '',
    'partners#permission',
    'Prepare a client introduction',
    'What do I need before submitting?',
    'Get the client’s permission, confirm their contact email and choose the service they want to discuss.',
    'Where can I find a payment?',
    'Open Payments after signing in. A quoted amount is an estimate. Approved balances and payment references are shown separately.',
  ],
  growth: [
    'Choosing what to measure',
    '',
    'web',
    'Review landing pages',
    'Which enquiries came from a campaign?',
    'Use a consistent campaign name and a tagged link. Compare completed enquiries with the source, leaving personal information out of URLs.',
    'What if a page gets visits but few enquiries?',
    'Check whether the headline matches the offer. Test the form on a phone and confirm a real submission reaches the right inbox.',
  ],
  ai: [
    'Where automation should stop',
    'engineer',
    'software',
    'Plan a review workflow',
    'What can we test without customer data?',
    'Build a small set of fictional requests covering routine questions, vague wording and unusual cases. Compare every result with a human answer.',
    'When should a person take over?',
    'Decide which actions need approval. For example, a tool can draft a reply while a team member confirms a refund or price change.',
  ],
  branding: [
    'Using the identity in daily work',
    '',
    'web',
    'Plan your website design',
    'Which logo files should we request?',
    'Ask for scalable artwork, a transparent export, one-colour versions and a small icon. Confirm rights to any typefaces and imagery.',
    'How should we check small sizes?',
    'Look at the mark in a browser tab and the full name on a phone. Check both against light and dark backgrounds.',
  ],
  software: [
    'Moving from a spreadsheet to an app',
    'engineer',
    'web#development',
    'Plan integrations',
    'Can we keep the spreadsheet during rollout?',
    'Choose one source for edits and compare a small set of records in both systems. Agree when to stop entering new information in the old one.',
    'What if two people edit the same record?',
    'Decide whether to lock records or show a conflict. Test what happens to unsaved edits before onboarding the team.',
  ],
  industries: [
    'Starting with your customer',
    '',
    'web',
    'Explore web design',
    'What if my industry is missing?',
    'Describe a common request and who handles it today. Booking, catalogue and enquiry patterns often apply across several sectors.',
    'Can we serve two audiences on one site?',
    'Yes. Give each group a clear starting point, then test whether they can reach their own information without reading the other group’s instructions.',
  ],
  portfolio: [
    'Getting more from a walkthrough',
    'meeting',
    'cases',
    'Read the design decisions',
    'What can I ask to see?',
    'Choose a project and the task you want to understand, such as a parent finding admissions details. We’ll confirm what can be shown with permission.',
    'Can we use a similar layout?',
    'Describe which parts help your audience. We can discuss an original layout around your content and brand.',
  ],
  technology: [
    'Selecting a platform',
    '',
    'web#development',
    'Plan a technical handover',
    'How do we compare two tools?',
    'Ask the same person to complete one frequent task in both. Compare editing time, recurring fees and how easily your data can move.',
    'What should be in the handover?',
    'Request a list of accounts, owners, renewal dates and export steps. Test a routine update before signing off.',
  ],
  clarity: [
    'Test a call to action',
    '',
    'web',
    'Review web design',
    'What should a visitor understand first?',
    'After a short glance, ask what the page offers and what they would do next. Avoid giving them the words you expect.',
    'What should we change first?',
    'Rewrite the label to name the outcome, such as Compare hosting plans. Keep its position unchanged while you test the wording.',
  ],
  modern: [
    'Deciding when to switch',
    '',
    'software',
    'Explore modernisation',
    'Which step should move first?',
    'Choose a frequent, reversible task with a clear owner. Start with a read-only report before changing how records are written.',
    'What is a useful rollback test?',
    'Run a test record through the earlier process and confirm that nobody has to enter the same change twice.',
  ],
  purpose: [
    'Testing an AI-assisted task',
    '',
    'ai',
    'Explore automation',
    'How many examples should we review?',
    'Cover the kinds of requests your team actually sees, especially incomplete and conflicting instructions. Add examples when a new failure appears.',
    'What should we record?',
    'Track review time, corrections and cases returned to a person. Compare those with the original manual process.',
  ],
  learning: [
    'Planning a campus visit',
    '',
    'edu',
    'Explore EduWebs',
    'What should parents see before enquiring?',
    'Show age groups, term dates, campus location and a contact for admissions. Keep private student documents outside the first enquiry.',
    'How can the team prevent missed visits?',
    'Assign each request to one person. Confirm the date, entrance and rescheduling contact in the same message.',
  ],
  workspace: [
    'Making a shift change easier',
    '',
    'software',
    'Explore operations software',
    'What belongs in a handover?',
    'Keep the request ID, current owner, last verified action and next deadline together. Make the outstanding decision visible.',
    'How do we handle an overdue item?',
    'Agree who receives an escalation, when it should happen and how the next person can acknowledge it.',
  ],
  commerce: [
    'Keeping orders and inventory in sync',
    '',
    'web#ecommerce',
    'Explore store design',
    'When should stock be reserved?',
    'Choose the point in checkout where items are held, then specify how long to wait for payment and how a failed payment releases the hold.',
    'What should a customer see during a delay?',
    'Keep the order reference visible, state whether payment is pending and explain how to ask for help without ordering again.',
  ],
  privacy: [
    'Questions about your information',
    '',
    'contact',
    'Contact Veehoster',
    'How can I ask about a record?',
    'Send the account or referral reference and describe what you want reviewed. Leave out passwords and identity documents.',
    'Where can I check a draft?',
    'Check your details and submit the form. Use the reference to track your enquiry.',
  ],
  acceptable: [
    'Before uploading content',
    '',
    'contact',
    'Ask about hosting requirements',
    'Can I use material supplied by a client?',
    'Confirm the rights for website use, including photography, fonts and third-party artwork. Keep the permission with the project records.',
    'How do I report a problem?',
    'Share the affected public URL, the time observed and a short explanation. Do not include private account information.',
  ],
  cookies: [
    'Browser choices',
    '',
    'privacy',
    'Review privacy information',
    'Will my cart follow me to another device?',
    'Save your plans and billing cycle on this device for seven days. Sign in on another device to track an order or retry a confirmed failed payment.',
    'What happens if I clear browser storage?',
    'Saved checklist progress and local preferences may disappear. You may need to sign into the partner dashboard again.',
  ],
  terms: [
    'Clarifying a project scope',
    '',
    'pricing',
    'Compare example plans',
    'What should I check before agreeing?',
    'Review deliverables, excluded items, dependencies, payment dates and renewal charges in the written scope.',
    'What if the requirements change?',
    'Ask for a written revision showing what changes, the additional cost and the effect on the agreed schedule.',
  ],
  refunds: [
    'Preparing a billing question',
    '',
    'contact',
    'Contact us about billing',
    'What reference should I provide?',
    'Share the invoice or order number, the service and the charge date. Keep bank and card information out of your message.',
    'What should I do before moving a site?',
    'Export the website and email you need, verify the copy and confirm the date access will end.',
  ],
  lost: [
    'Finding a missing page',
    '',
    'faq',
    'Search common questions',
    'Is there a faster way to find a service?',
    'Use the search icon in the header. Try a task such as migration, renewal or email instead of a full page title.',
    'How do I report a broken link?',
    'Send the public page address and where you found the link. Remove any personal query details first.',
  ],
}
function photoPanel(file) {
  return `<div class="sessionImage"><img src="assets/${file}.webp" width="640" height="420" loading="lazy" decoding="async" alt=""></div>`
}
function pageHelp(key) {
  const [title, file, dest, label, q1, a1, q2, a2] = questions[key]
  const category = ['purpose', 'modern', 'clarity', 'learning', 'workspace', 'commerce'].includes(key)
    ? 'Put it into practice'
    : 'Questions &amp; answers'
  return `<section class="block fineFaq ${file ? 'illustrated' : ''}"><div class="wrap split"><div>${file ? photoPanel(file) : ''}<p class="eyebrow">${category}</p><h2>${title}</h2>${href(dest, label, 'link margin')}</div><div>${faqs(
    [
      [q1, a1],
      [q2, a2],
    ],
  )}</div></div></section>`
}
function checklist(key) {
  const [file, title, dest, label, ...steps] = essentials[key]
  return `<section class="essentials"><div class="wrap essentialGrid ${file ? 'withPhoto' : ''}">${file ? photoPanel(file) : ''}
 <div><p class="eyebrow">Quick checklist</p><h2>${title}</h2>${href(dest, label, 'link margin')}</div>
 <div class="essentialTasks"><div><output aria-live="polite">0 of ${steps.length} ready</output><progress max="${steps.length}" value="0" aria-label="Steps completed"></progress></div>${steps.map((t) => `<label><input type="checkbox"><span>${t}</span></label>`).join('')}
 <button class="link" type="button" data-copy-list>[i:Copy] Copy checklist</button><div role="status"></div></div></div></section>`
}

function referrals() {
  return `<section class="refInvite" id="partners"><div class="wrap"><div class="refStory">
 <p class="eyebrow">[i:Handshake] Refer &amp; Earn</p><h2>Know a business that needs a website?</h2><p>Make the introduction with their permission. We’ll handle the quotation. Track your 30% commission from estimate to payment.</p>
 <div class="actions">${btn('partners', '[i:UserPlus] Become a partner', 'white')}${btn('dashboard', '[i:LayoutDashboard] Dashboard', 'ghost')}</div></div>
 <div class="refSlider"><label for="refValue">Example quotation <strong id="refQuote" aria-hidden="true">₹50,000.00</strong></label>
 <input id="refValue" type="range" min="10000" max="200000" step="5000" value="50000">
 <div class="rangeEnds"><span>₹10,000</span><span>₹2,00,000</span></div>
 <div class="refPay"><div><span>Estimated commission</span><output for="refValue" id="refResult">₹15,000.00</output></div><span class="earnBadge">30% of quote</span></div>
 ${href('partners#calculator', '[i:Calculator] Calculate for more projects', 'link', 'id="openEstimate"')}</div></div></section>`
}
function hostChoice() {
  const paths = [
    [
      'Shared hosting',
      'Start with a shared plan, then compare site count, disk space and mailboxes.',
      'shared',
    ],
    [
      'WordPress hosting',
      'Check staging and plugin care before publishing changes to your site.',
      'wordpress',
    ],
    [
      'Business hosting',
      'Plan for checkout peaks, database demand and backup needs. Review capacity before launch.',
      'business',
    ],
    [
      'Agency hosting',
      'Look for separate cPanel access and a clear storage allowance per client.',
      'reseller',
    ],
  ]
  return `<section id="guide" class="fitScenario block"><div class="wrap split"><div><p class="eyebrow">Hosting selector</p><h2>What needs to run on your hosting?</h2>
 <p>Select everything that applies. We’ll suggest a starting point.</p>
 ${['I use WordPress', 'My website takes orders or bookings', 'I manage separate sites for clients'].map((t) => `<label><input type="checkbox" data-needs>${t}</label>`).join('')}</div>
 <div class="fitResult" aria-live="polite">${photoPanel('racks')}${paths.map(([name, desc, key], i) => `<article data-outcome ${i ? 'hidden' : ''}><h3>${name}</h3><p>${desc}</p><button class="btn primary" type="button" data-match="${key}" data-option="${[0, 1, 2, 1][i]}">[i:Columns3] Compare ${name.toLowerCase()}</button></article>`).join('')}</div></div></section>`
}
function domainCost() {
  return `<section class="block domainCost"><div class="wrap split"><div><p class="eyebrow">Renewal calculator</p><h2>What will your domain cost over time?</h2><p>Replace the example amounts with your registrar’s prices. This estimate assumes a constant annual renewal rate and excludes taxes and extras.</p>${href('transfer', 'Consider a transfer', 'link margin')}</div>
 <div id="domainBudget"><div class="fields"><label>First year (₹)<input type="number" min="0" max="10000000" step=".01" value="899" required></label>
 <label>Renewal per year (₹)<input type="number" min="0" max="10000000" step=".01" value="1299" required></label>
 <label class="full">Years to compare<input type="number" min="2" max="10" value="3" step="1" required></label></div>
 <div role="status"><span>Estimated total</span><strong id="budgetTotal">₹3,497.00</strong><p id="budgetDetail">Year one ₹899.00 + 2 renewals at ₹1,299.00</p></div></div></div></section>`
}
function stages() {
  const records = [
    [
      'Sent',
      'Referral received',
      'Your introduction has a lead ID. Use this ID in any follow-up so your partner account stays connected to the conversation.',
    ],
    [
      'Quoted',
      'Commission estimated',
      'For a ₹50,000 quotation the estimate is ₹15,000. A revised quotation changes this figure before approval.',
    ],
    [
      'Approved',
      'Payment outstanding',
      'Approval confirms the commission amount. You can see the balance under Payments while the transfer is pending.',
    ],
    [
      'Paid',
      'Payment recorded',
      'Review the payment reference against the transfer you received. If anything differs, share the lead ID and reference with our team.',
    ],
  ]
  return `<section id="statuses" class="block stages"><div class="wrap split"><div>${photoPanel('meeting')}</div><div><p class="eyebrow">Inside the partner dashboard</p><h2>What does each status mean?</h2>
 <div class="stagePicks" role="group" aria-label="Referral status">${records.map(([name], i) => `<button type="button" data-milestone="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
 <div class="stagePanels" aria-live="polite">${records.map(([, title, desc], i) => `<article ${i ? 'hidden' : ''}><h3>${title}</h3><p>${desc}</p></article>`).join('')}</div>${href('dashboard', 'Open my dashboard', 'link margin')}</div></div></section>`
}

export function enrich(key, body) {
  if (solo || ['help','status','assurance','managed','maintenance'].includes(key) || Object.hasOwn(industryRoutes,key) || key === 'hub' || key === 'websiteplanner' || key === 'cpanel') return body
  if (key === 'home') return body.replace('<!--REFERRAL-->', referrals())
  if (key === 'host') return body.replace('<!--SELECT-HOST-->', hostChoice())
  if (key === 'partners') return body.replace('<!--LEAD-STAGES-->', stages())
  const extra = key === 'domains' ? domainCost() : essentials[key] ? checklist(key) : pageHelp(key)
  const index = body.search(/<section class="block questions|<section class="optional wrap"/)
  return index < 0 ? body + extra : body.slice(0, index) + extra + body.slice(index)
}
