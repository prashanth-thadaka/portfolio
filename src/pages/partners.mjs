import { partnerChoice, firstMeeting } from '../components/tools.mjs'
import { introNotes } from '../components/experiences.mjs'
import { currents } from '../components/access-art.mjs'
import { btn, href, head, icon, common, checks, quoteForm } from '../ui.mjs'

const paths = [
  {
    name: 'Referral partner',
    symbol: 'ContactRound',
    tag: 'I know a business that needs a website',
    heading: 'Make a warm introduction.',
    description:
      'A business owner asks you where to start. With their permission, you introduce us and let our team take the technical conversation from there.',
    yours: [
      'Ask the owner if they’d like an introduction.',
      'Describe the need without sharing private details.',
    ],
    ours: [
      'Clarify the project and explain the options.',
      'Agree who will update you as the project progresses.',
    ],
    prompt: 'Tell us which kind of business you have in mind. Please leave out client contact details.',
  },
  {
    name: 'Freelance sales',
    symbol: 'Presentation',
    tag: 'I want to develop new opportunities',
    heading: 'Stay involved from first call to handover.',
    description:
      'If you enjoy meeting business owners and understanding their needs, help shape the brief and stay involved as it becomes a proposal.',
    yours: [
      'Identify a need and arrange a discovery call.',
      'Keep in touch with the prospect and coordinate decisions.',
    ],
    ours: [
      'Help answer technical questions and scope the work.',
      'Agree on a proposal and a handover process with you.',
    ],
    prompt: 'Which industries do you serve, and what part of a sale would you like to manage?',
  },
  {
    name: 'Agency partner',
    symbol: 'Building2',
    tag: 'My agency needs technical delivery',
    heading: 'Bring a specialist into your project.',
    description:
      'Keep the relationship with your client and choose the parts you want help delivering. Start with one defined piece of work.',
    yours: [
      'Bring the client goals, timeline and creative direction.',
      'Choose who owns feedback and sign-off.',
    ],
    ours: [
      'Assess the design, development or hosting work.',
      'Identify dependencies and agree on a delivery plan.',
    ],
    prompt: 'What does your agency deliver today? Tell us where you would like technical support.',
  },
  {
    name: 'White-label partner',
    symbol: 'PanelsTopLeft',
    tag: 'I want delivery under my own brand',
    heading: 'Keep your brand in front of the client.',
    description:
      'Plan a delivery arrangement that fits how your team already works. Decide on file ownership, confidentiality and client communication up front.',
    yours: [
      'Define brand standards and acceptance criteria.',
      'Manage the customer conversation and approvals.',
    ],
    ours: [
      'Confirm how reviews and handovers will work.',
      'Agree on branding, documentation and access boundaries.',
    ],
    prompt: 'Describe the work, the handover you need and how you prefer to keep in touch.',
  },
]

function pathsSection() {
  const options = paths
    .map(
      (p, i) => `<button data-path="${i}" aria-pressed="${i === 0}" aria-controls="roles">
    ${icon(p.symbol)}<span><b>${p.name}</b><small>${p.tag}</small></span>[i:CircleCheck]</button>`,
    )
    .join('')
  const profiles = paths
    .map(
      (p, i) => `<article class="role enter" ${i ? 'hidden' : ''}>
    <p class="eyebrow">${p.name}</p><h3>${p.heading}</h3><p>${p.description}</p>
    <div class="responsibilities"><div><h4>You bring</h4>${checks(p.yours)}</div><div><h4>We bring</h4>${checks(p.ours)}</div></div>
    ${i === 0 ? btn('dashboard#new', '[i:UserPlus] Refer a client') : btn('#apply', '[i:Handshake] Choose ' + p.name.toLowerCase())}
    </article>`,
    )
    .join('')
  return `<section class="block wrap" id="guide"><div class="center">${head('Partnerships', 'How would you like to work together?', 'Compare responsibilities for a simple referral, a sales role or an agency project.')}</div>
   <div class="roleGrid"><div class="roleList" role="group" aria-label="Partnership type">${options}</div>
   <div id="roles" aria-live="polite">${profiles}</div></div></section>`
}

function estimator() {
  return `<form id="estimate" novalidate>
  <div class="calcHeading"><h2 id="calculator">[i:Calculator] Commission calculator</h2><button type="reset" aria-label="Reset calculator" data-tip="Reset calculator">[i:RotateCcw]</button></div>
  <div class="commissionFields">
   <div><label for="quotation">Quotation per project</label>
   <div class="amountInput">[i:IndianRupee]<input type="number" id="quotation" name="fee" value="50000" min="1" max="100000000" step="0.01" inputmode="decimal" aria-label="Quotation per project in rupees" required></div></div>
   <div><label for="projectCount">Projects</label><div class="countInput"><button type="button" data-adjust="-1" aria-label="Remove one project">[i:Minus]</button>
   <input id="projectCount" type="number" name="count" min="1" max="10000" value="1" inputmode="numeric" required>
   <button type="button" data-adjust="1" aria-label="Add one project">[i:Plus]</button></div></div>
  </div>
  <input type="hidden" name="rate" value="30">
  <div class="quoteAmounts" role="group" aria-label="Example quotations">${[10000, 25000, 50000, 100000].map((value) => `<button type="button" data-amount="${value}" aria-pressed="${value === 50000}">₹${value.toLocaleString('en-IN')}</button>`).join('')}</div>
  <output for="projectCount quotation" aria-live="polite" aria-atomic="true"><span>Estimated commission</span><strong>₹15,000</strong><small>30% of ₹50,000</small></output>
  <div class="calcEnd"><span>Subject to approval</span><button type="button" class="link" id="attachEstimate" disabled>[i:Paperclip] Include in enquiry</button></div>
 </form>`
}

function referralSteps() {
  const steps = [
    [
      'MessagesSquare',
      'Ask for permission',
      'Check that your client is happy for Veehoster to get in touch. Start with a short message tailored to the service they need.',
      '<a class="link" href="#permission">[i:Copy] Prepare a message</a>',
    ],
    [
      'ContactRound',
      'Introduce your client',
      'Sign in with your partner ID and share the brief. You’ll get a lead ID to use whenever you follow up.',
      href('dashboard#new', '[i:UserPlus] Refer a client', 'link'),
    ],
    [
      'Wallet',
      'Track your commission',
      'See 30% of the current quotation as an estimate. Check the approved balance and payment reference in your dashboard.',
      '<a class="link" href="#statuses">[i:ListChecks] Understand statuses</a>',
    ],
  ]
  return `<section class="block wrap earnFlow" id="how"><div class="center">${head('How it works', 'From introduction to payment')}</div>
  <ol>${steps.map(([glyph, title, copy, cta]) => `<li><div class="roleBadge">${icon(glyph)}</div><h3>${title}</h3><p>${copy}</p>${cta}</li>`).join('')}</ol></section>`
}

export function partners() {
  return (
    `<section class="refHero">${currents('partners')}<div class="wrap">
    <div class="refLayout"><div class="refPitch">
    <h1>Refer a client.<br>Earn <span>30%</span>.</h1>
    <p class="lead">With their permission, introduce a client who needs a website, hosting or software. Your commission is 30% of our quotation, subject to approval.</p>
    <div class="actions">${btn('dashboard#join', '[i:UserPlus] Get my partner ID', 'white')}${btn('dashboard#login', '[i:LogIn] Partner login', 'ghost')}</div>
    <a href="#how">[i:CircleHelp] How referrals work</a></div>
    ${estimator()}</div></div></section>` +
    referralSteps() +
    `<section id="permission" class="permissionDraft block"><div class="wrap split"><div>${head('Client introduction', 'Start with a message', 'Pick a service, then copy and personalise the message. Wait for permission before sharing any contact details.')}<div class="fields margin"><label>Client interest<select id="introService"><option>a new website</option><option>an online store</option><option>moving your website</option><option>web hosting</option><option>business software</option><option>digital marketing</option></select></label></div></div>
    <div class="letter"><h3>[i:MessageSquareText] Suggested message</h3><p id="introText" aria-live="polite"></p><button type="button" class="btn outline" id="copyIntro">[i:Copy] Copy message</button><div role="status"></div></div></div></section>
    <!--LEAD-STAGES-->` +
    pathsSection() +
    `<div class="wrap partnerExtras">
    <details><summary>[i:Compass] Help me choose a role [i:ChevronDown]</summary>${partnerChoice()}</details>
    <details><summary>[i:ClipboardList] Plan a partnership meeting [i:ChevronDown]</summary>${firstMeeting()}</details>
    </div>` +
    `<section class="optional wrap" id="apply"><details class="briefDrawer"><summary>[i:Handshake]<span><strong>Have a partnership question?</strong><small>Talk about agency, sales or white-label work</small></span>[i:ChevronDown]</summary><div class="split"><div>${head('Partner enquiry', 'Start a conversation', 'Choose your role and share a little about your work. Review your introduction, then send it by email or WhatsApp.')}
  <div class="followUp">[i:MailCheck]<div><h3>What happens next?</h3><p>We’ll use the details you provide to discuss the fit, delivery process and commercial terms with you. Use the dashboard to register a lead. This form only prepares a message.</p></div></div></div>
  <div class="formPanel" id="partnerForm">${introNotes()}${quoteForm('partner', 'partners', paths)}</div>
 </div></details></section>` +
    common('Before your first introduction', [
      [
        'Do I need to have a client ready?',
        'No. Start with the kind of work you do and what help you need. We can agree on a process before a customer is involved.',
      ],
      [
        'When is a referral eligible?',
        'Use the dashboard to submit a client who has agreed to contact. The same client email and service can only be recorded once. A quoted amount becomes payable when approved.',
      ],
      [
        'How do I check a payment?',
        'Open Payments in your dashboard to see approved balances and recorded payments. For questions, share your lead ID with our team.',
      ],
      [
        'Can I keep my client relationship?',
        'Yes. Select the agency or white-label path and specify who will communicate with your client. Confirm confidentiality and ownership before sharing any files.',
      ],
      [
        'Can I change the way we work together?',
        'Tell us which responsibilities you want to change. Review any new scope, branding or commercial terms together before the next project.',
      ],
    ]) +
    `<section class="referBar"><div class="wrap"><div><h2>Ready to introduce a client?</h2><p>Use your partner ID to keep the referral linked to you.</p></div>${btn('dashboard#new', '[i:UserPlus] Refer a client', 'white')}</div></section>`
  )
}
