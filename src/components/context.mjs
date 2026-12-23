import { head, href, icon, split, faqs, solo } from '../ui.mjs'

export function reader(id, over, title, entries, style = '') {
  const sequence = id === 'move'
  const rail = entries
    .map(
      ([i, t], j) =>
        `<button type="button" data-read="${j}" aria-controls="${id}-${j}" aria-pressed="${j === 0}"><span class="railGlyph">${sequence ? String(j + 1).padStart(2, '0') : icon(i)}</span>${t}[i:ChevronRight]</button>`,
    )
    .join('')
  const steps = entries
    .map(([i, t, h, p, n], j) => {
      const last = j === entries.length - 1
      return `<article id="${id}-${j}" ${j ? 'hidden' : ''}>
   <div class="readProgress"><span>${icon(i)}${t}</span><span>${sequence ? 'Stage' : 'Guide'} ${j + 1} of ${entries.length}</span></div>
   <progress value="${j + 1}" max="${entries.length}" aria-label="${over}"></progress>
   <h3>${h}</h3><p>${p}</p>
   <p class="nextNote">[i:CircleCheck]<span>${n}</span></p>
   <div class="readButtons">${j ? `<button class="link" type="button" data-next="${j - 1}">[i:ArrowLeft] Back</button>` : ''}
   <button type="button" class="btn outline" data-next="${(j + 1) % entries.length}">${last ? 'Start again' : entries[j + 1][1]} ${icon(last ? 'RotateCcw' : 'ArrowRight')}</button></div>
  </article>`
    })
    .join('')
  return `<section class="block reader ${style}" id="${id}"><div class="wrap">${head(over, title)}
 <div class="readerGrid"><div class="readerRail" role="group" aria-label="${over}">${rail}</div><div aria-live="polite" class="readerSheet">${steps}</div></div></div></section>`
}
export function list(id, title, items, dest, label) {
  return split(
    head('Launch preparation', title, 'Tick off each check as you go. Progress stays in this browser.') +
      href(dest, label, 'link margin'),
    `<div class="prep" data-prep="${id}"><output aria-live="polite"></output><progress aria-label="Checklist progress" max="${items.length}" value="0"></progress>${items.map((item) => `<label><input type="checkbox"><span>${item}</span></label>`).join('')}<button type="button" class="link">[i:RotateCcw] Reset checklist</button></div>`,
    '',
    id,
  )
}

export function expandPage(key, body) {
  if (solo) return body
  const guide = details[key]
  if (!guide) return body
  const [tag, title, intro, rows, dest, label] = guide
  const steps = ['software', 'impact', 'edu', 'email', 'industries'].includes(key)
  const compare = ['growth', 'vps', 'about', 'ai', 'branding'].includes(key)
  const table = `<div class="decisionList">${rows.map(([t, d]) => `<article><span>[i:CircleCheck]</span><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div>`
  const content = steps
    ? split(head(tag, title, intro) + href(dest, label, 'link margin'), table, 'fieldGuide')
    : compare
      ? `<section class="block fieldGuide"><div class="wrap">${head(tag, title, intro)}${table}${href(dest, label, 'link margin')}</div></section>`
      : split(head(tag, title, intro) + href(dest, label, 'link margin'), faqs(rows), 'fieldGuide')
  const start = body.search(
    /<section class="block questions|<section class="block apply|<section class="block planner|<section class="optional wrap"/,
  )
  return start < 0 ? body + content : body.slice(0, start) + content + body.slice(start)
}
// A short decision guide accompanies each specialist tool.
const details = {
  domains: [
    'Existing domains',
    'Connect, transfer or move?',
    'These are three separate changes. Pick the one that matches what you want to keep.',
    [
      [
        'Keep my registrar and connect a website',
        'Ask the new host for the web records. Update the root domain and www at the current DNS provider. Keep a copy of the previous values and leave email records alone.',
      ],
      [
        'Move the registration to a different provider',
        'Check the expiry date, transfer eligibility and contact inbox. Ask the receiving registrar about the transfer fee and renewal term. Use its secure process for any authorisation code.',
      ],
      [
        'Move the website and its files',
        'Make a copy of the site and its databases. Test the copy before changing DNS. Decide separately whether mailboxes should move.',
      ],
    ],
    'migrate',
    'See the migration sequence',
  ],
  vps: [
    'Server responsibilities',
    'Who looks after the server?',
    'Before comparing hardware, decide who will be available when something needs attention.',
    [
      [
        'Software updates',
        'List the operating system, control panel and site software separately. Assign each to a named person and agree how to schedule a restart.',
      ],
      [
        'Monitoring and recovery',
        'Decide which services need alerts, who receives them and how to recover if the server is unavailable. Ask for a restore test before launch.',
      ],
      [
        'Room to grow',
        'Take a reading during a busy period. Compare CPU, memory and disk usage over time and ask what resizing involves before a campaign.',
      ],
    ],
    'host',
    'Compare with shared hosting',
  ],
  email: [
    'Email continuity',
    'Changing the website, keeping email',
    'Your website and email can use different providers. Start by identifying where new messages arrive.',
    [
      [
        'Before changing DNS',
        'Record the MX, SPF, DKIM and DMARC values and any verification records. Check who manages the DNS zone and who can restore a previous value.',
      ],
      [
        'If mailboxes are moving',
        'List aliases, forwards and shared inboxes alongside individual accounts. Agree how to copy historical mail, contacts and calendars.',
      ],
      [
        'After the switch',
        'Send a test from an unrelated address, reply from the business mailbox and check your website’s contact form. Verify mobile devices and forwarding rules too.',
      ],
    ],
    'cpanel#tour',
    'Find the email tools',
  ],
  software: [
    'Operations workspace',
    'Follow one request through your team.',
    'For a useful first release, choose a task your team already completes and look for a handover that regularly takes too long.',
    [
      [
        'When a request arrives',
        'Assign a reference, check for duplicates and name the person responsible. Give that person a queue with due dates and missing information.',
      ],
      [
        'When someone needs approval',
        'Show what changed, who requested it and the decision required. Keep the original version so a reviewer can explain a rejection.',
      ],
      [
        'When the task is complete',
        'Send the outcome to the right person and retain a searchable history. Review cases that waited the longest before adding more automation.',
      ],
    ],
    'blog#modernisation',
    'Read the phased upgrade guide',
  ],
  growth: [
    'Campaign planning',
    'What happens after a click?',
    'Work backwards from a valuable customer action to decide where to invest your time.',
    [
      [
        'Local enquiries',
        'Start with a service area, working hours and directions. Link the business listing to a relevant page and track calls separately from route requests.',
      ],
      [
        'Qualified leads',
        'Offer the information that helps a buyer decide, including scope and exclusions. Ask your sales team which sources led to a useful conversation.',
      ],
      [
        'Online orders',
        'Match the ad with an in-stock product and a visible delivery cost. Review failed checkouts and cancellations as well as completed purchases.',
      ],
    ],
    'web#order',
    'Review the shopping journey',
  ],
  branding: [
    'Brand handover',
    'What should be in your design files?',
    'Agree on formats and usage before sign-off so your website, social profiles and stationery stay consistent.',
    [
      [
        'For web and mobile',
        'Request a scalable logo, a simplified small mark and colour values for text, buttons and backgrounds. Check the mark in a browser tab.',
      ],
      [
        'For social media',
        'Preview the profile image inside a circular crop. Keep editable templates with a safe area for a longer headline.',
      ],
      [
        'For your printer',
        'Confirm finished dimensions, bleed and colour profile with the printer. Approve a proof before committing to a large run.',
      ],
    ],
    'portfolio#directory',
    'Request a project walkthrough',
  ],
  ai: [
    'Human review',
    'Decide where automation stops.',
    'A simple approval rule can keep a customer conversation moving while your team stays in control.',
    [
      [
        'A routine request',
        'Collect the category, date and request reference. Let the team check the proposed assignment before enabling automatic routing.',
      ],
      [
        'Missing details',
        'Flag the missing field and prepare one follow-up question. Preserve the original request so a person can resolve ambiguous wording.',
      ],
      [
        'A sensitive decision',
        'Escalate exceptions, refunds, pricing commitments and account changes. Record the decision and the person who approved it.',
      ],
    ],
    'blog#purpose',
    'Read the AI guide',
  ],
  industries: [
    'Project scope',
    'What does a useful first visit look like?',
    'Choose the customer outcome before choosing a platform.',
    [
      [
        'Book a visit',
        'Publish opening hours, a map, available services and what to bring. Tell the visitor whether the request needs a separate confirmation.',
      ],
      [
        'Compare a technical product',
        'Group products by application and keep dimensions and specifications in consistent units. Include the model number when someone asks a question.',
      ],
      [
        'Apply for a programme',
        'Show eligibility, dates, costs and the next intake. Keep private documents out of public enquiry forms.',
      ],
    ],
    'web#siteMap',
    'Outline the pages',
  ],
  edu: [
    'Admissions calendar',
    'Keep the next intake easy to find.',
    'A parent should be able to plan a visit without downloading a prospectus.',
    [
      [
        'Before admissions open',
        'Publish age criteria, programme options and the date applications open. Name the office that can answer questions.',
      ],
      [
        'While applications are open',
        'Keep the deadline, visit schedule and application instructions together. Provide a separate secure process for student documents.',
      ],
      [
        'After closing',
        'Remove expired banners. Explain waiting lists and show the next opportunity to apply. Assign someone to review dates each term.',
      ],
    ],
    'blog#schools',
    'Read the school website guide',
  ],
  impact: [
    'Community participation',
    'From interest to a first volunteer shift',
    'Make it easy for someone new to understand the work and decide how to join.',
    [
      [
        'Explain the role',
        'Share the location, time commitment, responsibilities and any screening steps. Describe accessible alternatives where available.',
      ],
      [
        'Confirm the next step',
        'Let people know who will respond and how to change their availability. Keep sensitive records out of the public signup route.',
      ],
      [
        'Show what changed',
        'Report the activity, location and period. Ask permission before sharing personal stories and explain how any figures were counted.',
      ],
    ],
    'web#siteMap',
    'Plan your programme pages',
  ],
  brands: [
    'Choosing a starting point',
    'What if you run a school and a trust?',
    'Separate what families need from what supporters need, even when one team manages both.',
    [
      [
        'One site with clear routes',
        'Use one domain if the name, team and identity are shared. Give admissions and community programmes distinct navigation labels.',
      ],
      [
        'Two connected sites',
        'Separate the sites when each organisation publishes independently. Cross-link them clearly and explain the relationship.',
      ],
    ],
    'domains',
    'Plan your domains',
  ],
  about: [
    'Technology decisions',
    'Choose tools your team can maintain.',
    'Before deciding on a platform, we look at who edits the content and where the data needs to go.',
    [
      [
        'Public pages',
        'For stable content, focus on readable pages and fast loading. For frequent updates, agree who can draft, review and publish.',
      ],
      [
        'Business applications',
        'Identify the source of each record. Map roles, exports and integration failures alongside the everyday tasks.',
      ],
      [
        'Hosting and support',
        'Check runtime versions, backups and the recovery process. Record which services renew and who manages access after launch.',
      ],
    ],
    'software',
    'Explore software planning',
  ],
  careers: [
    'Your introduction',
    'Choose one example of your work.',
    'A short explanation helps us see your contribution even when a full client project is confidential.',
    [
      [
        'Design and development',
        'Explain one decision you made for mobile visitors and how you verified it. Share a public link or a redacted example you have permission to show.',
      ],
      [
        'Support and operations',
        'Walk through an issue from the first report to the final check. Remove customer details and credentials.',
      ],
      [
        'Marketing and partnerships',
        'Describe the audience, the action you aimed for and the evidence that informed your next decision.',
      ],
    ],
    'partners',
    'Explore the referral programme',
  ],
  contact: [
    'Where to start',
    'Need help with an existing service?',
    'Keep the domain or reference number handy. Never share credentials in an enquiry.',
    [
      [
        'Website or mailbox problem',
        'Include the affected address, when the problem began and what changed recently. Remove personal details from screenshots.',
      ],
      [
        'Domain renewal',
        'Confirm the exact name and expiry date using your registrar account. If the date is close, contact your current registrar directly.',
      ],
      [
        'Referral payment',
        'Find the lead ID and latest payment reference in your dashboard. Include those references in your question and leave out bank details.',
      ],
    ],
    'dashboard',
    'Open the partner dashboard',
  ],
}
