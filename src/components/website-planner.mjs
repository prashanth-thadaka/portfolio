import { additions } from './extended.mjs'
import { recommendations } from './industry-content.mjs'
import { sectors } from '../config.mjs'
import { catalogue, examplePricing } from '../pricing.mjs'

// Each profile has a suggested action, editable navigation and a launch check.
const profile = (id, name, icon, goal, action, pages, advice, extra) =>
  ({ id, name, icon, goal, action, pages: [...pages.split('|'), 'Contact'], advice, extra })

export const industries = [
  profile('education', 'Schools & education', 'GraduationCap', 1, 'Book a campus visit',
    'Programmes|Admissions|Campus life|Parent FAQs',
    'Put age groups and admission dates together. Offer families a visit request without asking for student records.', 'Admissions portal'),
  profile('healthcare', sectors[0][0], 'Stethoscope', 1, 'Request a visit',
    'Departments|Doctors|Visiting hours|Directions',
    'Let visitors choose a department and a preferred time. Keep medical records out of a public enquiry form.', 'Clinic calendar integration'),
  profile('fitness', sectors[1][0], 'Dumbbell', 1, 'Try a class',
    'Classes|Timetable|Trainers|Memberships',
    'Show class level, location and start time before asking someone to request a trial.', 'Membership management'),
  profile('property', sectors[2][0], 'House', 1, 'Arrange a viewing',
    'Properties|Locations|Floor plans|Site visits',
    'Carry the property name and location into each visit request so the agent knows which listing to discuss.', 'Live property feed'),
  profile('retail', sectors[3][0], 'ShoppingBag', 3, 'Shop the collection',
    'Collections|Products|Shipping|Returns',
    'Show size, availability and delivery terms beside each item. Agree on stock updates and refunds before accepting orders.', 'Inventory synchronisation'),
  profile('dining', sectors[4][0], 'Utensils', 1, 'Request a table',
    'Menu|Opening hours|Events|Directions',
    'Use a readable mobile menu with prices. Show the location and opening hours before a table request.', 'Live table availability'),
  profile('corporate', sectors[5][0], 'Building2', 0, 'Talk to sales',
    'Solutions|About us|Case studies|FAQs',
    'Pair each service with an example and ask which problem the visitor wants to solve.', 'CRM integration'),
  profile('manufacturing', sectors[6][0], 'Factory', 2, 'Request specifications',
    'Products|Specifications|Capabilities|Certifications',
    'Group parts by use and show dimensions and materials. Include the product code in each enquiry.', 'Dealer portal'),
  profile('interiors', sectors[7][0], 'Armchair', 0, 'Discuss a space',
    'Projects|Services|Our process|Studio',
    'Group projects by space and style. Ask about the room, location and preferred completion date.', 'Interactive project gallery'),
  profile('travel', sectors[8][0], 'Plane', 1, 'Request dates',
    'Stays|Itineraries|Getting here|Travel FAQs',
    'Show what each stay includes. Collect dates and party size before confirming availability.', 'Reservation system connection'),
  profile('events', sectors[9][0], 'Camera', 1, 'Check a date',
    'Portfolio|Packages|Availability|About',
    'Show complete galleries by event type. Ask for the date and venue before discussing a package.', 'Private client galleries'),
  profile('professional', sectors[10][0], 'BriefcaseBusiness', 0, 'Talk to an adviser',
    'Services|Team|Client stories|FAQs',
    'Explain each service in plain language. Let visitors choose a topic so the right adviser can respond.', 'Client portal'),
  profile('nonprofit', 'Nonprofits & community', 'HeartHandshake', 0, 'Get involved',
    'Our mission|Programmes|Impact|Volunteer',
    'Show what each programme achieves and give volunteers a clear first task. Use only approved stories and images.', 'Donation integration'),
  ...additions.map(p=>profile(p.key,p.name,p.icon,1,p.action,p.pages,p.lead,p.extra)),
  profile('other', 'Other industry', 'Sparkles', 0, 'Get in touch',
    'About|Services|Our work|FAQs',
    'Lead with the problem you solve, show a recent example and give visitors one clear next step.', 'Custom integration'),
]

export const goals = [
  ['MessagesSquare','Get enquiries','Enquiry form','Ask a question'],
  ['CalendarDays','Take bookings','Booking requests','Request a booking'],
  ['LayoutGrid','Show a catalogue','Product enquiries','Browse products'],
  ['ShoppingBag','Sell online','Product catalogue','Shop now'],
]

const prices = key => {
  const { names, monthly, annual, rows } = catalogue[key]
  return names.map((name, i) => ({ name, monthly: monthly[i], annual: annual[i], scope: rows[0][i+1], care: rows[4][i+1] }))
}
export const plannerData = {
  recommendations, industries, goals, examplePricing, design: prices('design'),
  hosting: [null, ...['shared','wordpress'].map(key => ({
    ...prices(key)[0], name: catalogue[key].label + ' Launch', storage: catalogue[key].rows[1][1],
  }))],
}
