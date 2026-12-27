import { catalogue, currency, examplePricing } from '../pricing.mjs'

// Each path collects a goal, a specific need and one detail that changes the advice.
const paths = [
  {
    title: 'Build a website', icon: 'PanelsTopLeft',
    need: 'What should people do on your site?',
    choices: [
      ['Enquire about one offer', 'web', 'A single page can explain the offer, show proof and lead visitors to one enquiry form.'],
      ['Explore services and book', 'web', 'Use up to six pages for services, examples and a booking or enquiry form.'],
      ['Browse products', 'web', 'Show up to 40 products with filters and product enquiries. Live checkout is scoped separately.'],
    ],
    detail: 'What do you already have?',
    details: [
      ['Starting from scratch', 'Shortlist a domain and budget for registration and hosting separately.'],
      ['I own a domain', 'Keep your registration and confirm who can change DNS records before launch. Hosting is separate.'],
      ['I have a live website', 'Map old addresses to new pages and test forms and email before switching the site.'],
    ],
  },
  {
    title: 'Host or move a website', icon: 'Server',
    need: 'What are you hosting?',
    choices: [
      ['New websites', 'host', 'Start with the capacity you need today. Check storage and mailbox limits before ordering.'],
      ['Moving from another host', 'host', 'Check the included transfer limit. Keep your old hosting active until the new site and email pass testing.'],
      ['WordPress hosting', 'host', 'Compare update coverage and storage. Confirm plugin compatibility before moving a live site.'],
    ],
    detail: 'How many sites need hosting?',
    details: [
      ['One website', 'Check the size of your files, database and email together.'],
      ['2–3 websites', 'Check the combined storage across your sites and allow space for growth.'],
      ['4–10 websites', 'If clients need separate control panels, compare agency hosting too.'],
      ['More than 10', 'List the busiest sites and their storage needs to check capacity and account separation.'],
    ],
  },
  {
    title: 'Set up a domain or email', icon: 'Globe',
    need: 'What would you like to set up?',
    choices: [
      ['A new domain name', 'domains', 'Compare a few short names. We’ll confirm availability, first-year cost and renewal fees with the registrar.'],
      ['A domain transfer', 'domains', 'Check the expiry date, transfer eligibility and who controls DNS before moving the registration.', 'transfer'],
      ['Business email', 'email', 'Count people who need inboxes and shared addresses that only need forwarding.'],
    ],
    detail: 'What needs to keep working?',
    details: [
      ['Nothing is live yet', 'Pick a recovery address outside the new domain before setup.'],
      ['An existing website', 'Record where the site points and test it after the DNS change.'],
      ['Existing mailboxes', 'Preserve mail routing records and test sending and receiving before retiring old mailboxes.'],
    ],
  },
  {
    title: 'Reach more customers', icon: 'ChartNoAxesCombined',
    need: 'Where do you need help?',
    choices: [
      ['Local search', 'growth', 'Start with your service area, business listing and a page that makes it easy to call or book.'],
      ['Paid campaigns', 'growth', 'Test one audience and one offer on a dedicated page. Agree on ad spend separately from management fees.'],
      ['Brand identity', 'branding', 'Start with your logo and a small set of colours and type styles for the places customers see first.'],
    ],
    detail: 'How will you judge progress?',
    details: [
      ['More calls', 'Give mobile visitors a visible call button and track qualified calls.'],
      ['More appointments', 'Use a short booking form and measure confirmed appointments.'],
      ['More orders', 'Follow customers from product view to completed order and check where they leave.'],
    ],
  },
  {
    title: 'Build a web app or automate work', icon: 'Workflow',
    need: 'What slows your team down?',
    choices: [
      ['Managing orders, bookings or customer records', 'software', 'Start with one shared record, clear editing permissions and a list of pending tasks.'],
      ['Repeating manual tasks', 'ai', 'Choose a frequent, predictable task. Keep an approval step for exceptions and measure time saved.'],
      ['Running a resource-heavy app', 'vps', 'Collect peak memory, CPU and storage use before sizing the server and planning backups.'],
    ],
    detail: 'What will the first release involve?',
    details: [
      ['One team', 'Choose one owner to test the first workflow with sample records.'],
      ['Several departments', 'Map handoffs and access rights with a representative from each team.'],
      ['Customers or partners', 'Define what each external user can see and test account access before rollout.'],
    ],
  },
]

function planOptions(key) {
  const group = catalogue[key]
  return group.names.map((name, index) => ({
    name: group.label + ' · ' + name,
    cost: (examplePricing ? 'Example annual bill' : 'Annual bill') + ' · ' + currency(group.annual[index]),
    scope: group.rows[0][index+1] + ' · ' + group.rows[1][index+1],
  }))
}

export const advisor = {
  paths,
  plans: Object.fromEntries(['design','shared','wordpress'].map(key => [key,planOptions(key)])),
}
