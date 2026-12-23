// These rules run in the browser and again in the Worker. Never trust a client-supplied score.
export const auditChecks = [
  ['Page title', 'Does the browser tab describe this page?', 'Give the page a specific title with your service and name.'],
  ['Main heading', 'Is there one clear main heading?', 'Use one H1 to explain what visitors can do here.'],
  ['Next step', 'Is there a visible link or button with a clear label?', 'Label the next action clearly, such as “Book a visit”.'],
  ['Mobile layout', 'Can you read the page on a phone without zooming?', 'Set a mobile viewport and test the layout on a phone.'],
  ['Image alternatives', 'Do meaningful images have text alternatives?', 'Describe informative images and give decorative images empty alt text.'],
  ['Section headings', 'Can you scan the page by its section headings?', 'Add descriptive H2 headings to break up the page.'],
  ['Search description', 'Does the page have a search description?', 'Write a short meta description specific to this page.'],
]
export const moveFields = [
  ['Website type', 'Static website', 'WordPress', 'Online store', 'Custom application'],
  ['Hosting access', 'Not sure', 'cPanel', 'Other control panel', 'Provider assistance needed'],
  ['Site and database size', 'Not sure', 'Under 5 GB', '5–25 GB', 'Over 25 GB'],
  ['Email', 'Not sure', 'No mailboxes', 'Hosted separately', 'Move mailboxes too'],
  ['Restorable backup', 'Not verified', 'Tested copy available', 'No backup'],
  ['Current hosting expires', 'Not sure', 'Within 7 days', 'In 8–30 days', 'In over 30 days'],
]
export const timelines = ['Exploring options', 'Within a month', 'Within a week']
export function hubPlan(input) {
  if (!input || typeof input !== 'object') return null
  const { audit, move, domains, time } = input
  if (!Number.isInteger(time) || !timelines[time] || !Array.isArray(domains) || domains.length > 3 ||
      new Set(domains).size !== domains.length || domains.some(n => typeof n !== 'string' ||
        n.length > 69 || !/^[a-z0-9]{1,63}\.(in|com|co\.in|store|org)$/.test(n))) return null
  if (!audit && !move && !domains.length) return null
  const lines = [], actions = [], fixes = []
  if (input.site !== undefined) {
    if (!(audit || move) || typeof input.site !== 'string' || input.site.length>100 ||
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:[a-z]{2,63}|[a-z]{2,4}\.[a-z]{2})$/.test(input.site)) return null
    lines.push('Website · '+input.site)
  }
  let service = 'domains', next = 'Check registration and renewal prices for your shortlist.'
  let urgency = time === 2 ? 'High' : time === 1 ? 'Normal' : 'Exploring'
  let score, readiness
  if (audit) {
    if (!['Guided','HTML'].includes(audit.kind) || typeof audit.bits !== 'string' ||
        audit.bits.length !== auditChecks.length || /[^01]/.test(audit.bits)) return null
    const missing = auditChecks.filter((_,i) => audit.bits[i] === '0')
    fixes.push(...missing.map(c=>c[2]))
    score = (auditChecks.length - missing.length) + '/' + auditChecks.length
    lines.push(audit.kind+' audit · '+score+' passed'+(missing.length?'\nReview '+missing.map(c=>c[0].toLowerCase()).join(', ')+'.':''))
    if (missing.length || !domains.length) {
      service = 'web'
      next = missing[0]?.[2] || 'Test your main enquiry journey on a phone before launch.'
    }
  }
  if (move) {
    if (!Array.isArray(move) || move.length !== moveFields.length ||
        move.some((n,i) => !Number.isInteger(n) || n < 1 || n >= moveFields[i].length)) return null
    const [type, access, size, mail, backup, expiry] = move
    const urgent = expiry === 2
    if (urgent) urgency = 'High'
    if (urgent || expiry === 1) actions.push('Confirm the renewal date and keep the old service active through testing.')
    if (access === 1 || access === 4) actions.push('Ask your provider about export access and control of DNS.')
    if (backup !== 2) actions.push('Make a fresh backup and verify a restore before scheduling the switch.')
    if (size === 1 || size === 4) actions.push('Measure disk use and agree on storage and a transfer window.')
    actions.push([
      '', 'Copy files and test form delivery and redirects.',
      'Copy WordPress files and the database. Test plugins and permalinks on staging.',
      'Plan a final order and inventory sync. Test checkout before reopening.',
      'Match runtime versions, environment settings and scheduled jobs on staging.',
    ][type])
    if (mail !== 2) actions.push(['','Identify your mail provider and record current mail settings.','',
      'Keep existing MX and mail authentication records intact.',
      'Create destination mailboxes, sync messages and test sending and receiving.'][mail])
    actions.push('Test the copy and SSL, then update DNS. Keep a rollback option until traffic settles.')
    readiness = urgent || backup !== 2 || access === 4 ? 'Resolve blockers' :
      type >= 3 || size === 4 || mail === 4 || move.slice(1).includes(1) ? 'Plan with a specialist' : 'Ready for staging'
    lines.push('Hosting move · '+readiness+'\n'+move.map((v,i)=>moveFields[i][0]+' — '+moveFields[i][v]).join('\n'))
    service = 'host'
    next = actions[0]
  }
  if (domains.length) lines.push('Domain shortlist · '+domains.join(', '))
  lines.push('Timing · '+timelines[time], 'Next step · '+next)
  const report = [...lines]
  if (fixes.length) report.push('Page improvements\n'+fixes.map(f=>'• '+f).join('\n'))
  if (actions.length) report.push('Migration checklist\n'+actions.map((a,i)=>(i+1)+'. '+a).join('\n'))
  if (domains.length) report.push('Ask a registrar to confirm availability and renewal costs before purchase.')
  return { report:report.join('\n\n'), score, readiness, actions, service, next, urgency, brief: lines.join('\n\n') }
}
