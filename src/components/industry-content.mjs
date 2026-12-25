import { additions } from './extended.mjs'
// Paths are stable public identifiers. Package IDs are scoped to their industry.
const pack = (id, title, goal, action, detail, extra = false) =>
  ({ id, title, goal, action, detail, extra, single: goal === 0 })

export const sectorsByPage = {
  schools: {
    profile: 'education', name: 'Schools', icon: 'GraduationCap', slug: 'schools',
    title: 'School Website Design & Admissions',
    description: 'Plan school websites with programme pages, admissions information and campus visit requests for parents',
    headline: ['From first questions', 'to campus visits.'],
    lead: 'Give families a clear way to compare programmes, check admission dates and plan a visit to your school.',
    cta: 'Plan my school site', default: 1, art: ['Admissions', 'Campus visit', 'CalendarDays', 'Parent enquiries'],
    journey: 'What parents need before a visit',
    steps: [
      ['BookOpen','Find the right class','List age groups, school hours and the differences between programmes. Give each class a short introduction.'],
      ['ClipboardList','Check admissions','Keep dates, eligibility and the application checklist together. Give parents a contact for questions.'],
      ['MapPin','See the campus','Show the entrance on a map, explain visiting hours and let a parent suggest a tour date.'],
    ],
    packages: [
      pack('admissions','Admissions page',0,'Ask about admissions','A one-page introduction with age groups, important dates and a parent enquiry form.'),
      pack('campus','School website',1,'Book a campus visit','A full school site with programme pages, parent FAQs and a form for campus visit requests.'),
      pack('portal','Admissions portal',1,'Book a campus visit','Add a private application workflow to the school website. We’ll scope accounts, document handling and access with your staff.',true),
    ],
    prepare: ['Approved school photographs','Age groups and programme timings','Admission dates and visit contact'],
    faq: [
      ['Can we start with just a preschool admissions page?', 'Yes. Choose Admissions page for a single page with programmes, dates and an enquiry form. Choose School website for separate pages and visit requests.'],
      ['How do parents arrange a visit?', 'A parent can suggest a date and leave a contact method. Your admissions team confirms the visit directly.'],
      ['Where should student documents go?', 'Keep them out of public enquiry forms. Use the portal option to discuss a separate private process for applications and documents.'],
    ],
  },
  healthcare: {
    profile: 'healthcare', name: 'Healthcare', icon: 'Stethoscope', slug: 'healthcare',
    title: 'Healthcare & Clinic Website Design',
    description: 'Plan a clinic website with departments, doctor profiles, directions and appointment requests',
    headline: ['Help patients find', 'the right clinic.'],
    lead: 'Bring departments, doctor profiles, opening hours and directions together so patients can request a visit from their phone.',
    cta: 'Plan my clinic site', default: 1, art: ['Clinic hours', 'Visit request', 'CalendarCheck', 'Departments'],
    journey: 'Make a visit easier to arrange',
    steps: [
      ['Hospital','Find a department','Use familiar service names and link each one to the doctors and locations that offer it.'],
      ['Clock3','Check opening hours','Show consultation hours by location, directions to the entrance and the reception number together.'],
      ['CalendarDays','Request a visit','Ask for a department, preferred time and callback details. Leave medical history and reports out of the form.'],
    ],
    packages: [
      pack('practice','Practice page',0,'Contact reception','One page for a single practice with services, opening hours, directions and a callback form.'),
      pack('clinic','Clinic website',1,'Request a visit','Help patients browse departments and doctors, then request a visit for reception to confirm.'),
      pack('calendar','Connected calendar',1,'Request a visit','Plan a connection to your clinic’s existing schedule. We’ll confirm software compatibility and the appointment workflow first.',true),
    ],
    prepare: ['Approved practitioner details','Consultation hours by location','Reception and appointment contacts'],
    faq: [
      ['Does a request confirm an appointment?', 'A standard request goes to reception for confirmation. Live availability depends on a separate calendar connection.'],
      ['Can we show doctors at multiple locations?', 'Yes. List each doctor’s consultation times and addresses. If several branches need their own pages, add those names in the planner.'],
      ['Can we connect our existing scheduling software?', 'Choose Connected calendar and tell us which system you use. We’ll check the available integrations and costs before starting.'],
    ],
  },
  realestate: {
    profile: 'property', name: 'Real Estate', icon: 'House', slug: 'real-estate',
    title: 'Real Estate Website Design & Property Listings',
    description: 'Plan a property website with listings, floor plans, neighbourhood information and viewing requests',
    headline: ['Turn property views', 'into site visits.'],
    lead: 'Help buyers compare homes by location, layout and price, then request a viewing for the exact property they like.',
    cta: 'Plan my property site', default: 1, art: ['Featured home', 'Viewing request', 'MapPinned', 'Floor plans'],
    journey: 'Keep the property in the conversation',
    steps: [
      ['Map','Explore the area','Pair each location with a map, nearby landmarks and a short guide to the neighbourhood.'],
      ['Ruler','Compare layouts','Show floor plans, dimensions, current asking prices and the date that availability was checked.'],
      ['CalendarCheck','Arrange a viewing','Include the listing reference and preferred time in the request so the agent can follow up on the right home.'],
    ],
    packages: [
      pack('listing','Single property',0,'Ask about this property','A focused page for one project with images, key specifications, a map and an enquiry form.'),
      pack('viewings','Property portfolio',1,'Arrange a viewing','Organise property highlights, neighbourhoods and floor plans with a request form for site visits.'),
      pack('feed','Live property feed',1,'Arrange a viewing','Connect your listing source to the portfolio. We’ll map fields, update intervals and the handling of sold properties.',true),
    ],
    prepare: ['Current listings and property IDs','Approved photographs and floor plans','Agent contacts and viewing hours'],
    faq: [
      ['Can visitors ask about a specific property?', 'Yes. Include the listing reference in the enquiry so your team can identify the property without another round of questions.'],
      ['Will listings update automatically?', 'The portfolio starts with manually maintained content. Choose Live property feed to discuss synchronising availability and prices from your source.'],
      ['Can a builder promote a single project?', 'The Single property package works for one development or campaign. Use it to present floor plans, location details and an enquiry form.'],
    ],
  },
  restaurants: {
    profile: 'dining', name: 'Restaurants', icon: 'Utensils', slug: 'restaurants',
    title: 'Restaurant & Café Website Design',
    description: 'Build a restaurant website around mobile menus, opening hours, directions and table requests',
    headline: ['From menu to', 'table booking.'],
    lead: 'Let guests read your menu without downloading a file, check today’s hours and request a table in a few taps.',
    cta: 'Plan my restaurant site', default: 1, art: ['Today’s menu', 'Table request', 'UsersRound', 'Open for dinner'],
    journey: 'A dinner plan in three decisions',
    steps: [
      ['BookOpen','What’s on the menu?','Group dishes by course with prices and short descriptions. Use readable text that works on a phone.'],
      ['Navigation','When can we visit?','Show opening hours, the last order time and directions for each location, including holiday changes.'],
      ['Utensils','Can we get a table?','Collect party size, preferred time and a contact number. Tell guests how the restaurant will confirm.'],
    ],
    packages: [
      pack('menu','Mobile menu',0,'Contact the restaurant','A single page with dishes, prices, opening hours and directions. Link to it from a printed QR code.'),
      pack('tables','Restaurant website',1,'Request a table','Give the menu, events and directions their own pages and take table requests for your team to confirm.'),
      pack('reservations','Live reservations',1,'Request a table','Discuss connecting your reservation provider so guests can check open tables. Availability depends on the provider.',true),
    ],
    prepare: ['Menu sections and current prices','Opening hours and last orders','Reservation contact or provider'],
    faq: [
      ['Can we keep our printed menu QR code?', 'If you control the address it points to, you can keep that address or redirect it to the new menu. Test the printed code before launch.'],
      ['Can guests reserve a table instantly?', 'The restaurant website takes requests. Instant confirmation needs a compatible reservation system and a separately scoped integration.'],
      ['What about takeaway and delivery?', 'A menu can link to an existing ordering service. For your own cart and payments, compare the E-commerce packages.'],
    ],
  },
  ecommerce: {
    profile: 'retail', name: 'E-commerce', icon: 'ShoppingBag', slug: 'e-commerce',
    title: 'E-commerce Website Design & Online Stores',
    description: 'Plan a product catalogue or online store with product filters, shipping information and checkout integration',
    headline: ['From first look', 'to online order.'],
    lead: 'Show shoppers the details they need to choose a product. Start with enquiries or plan a store with checkout and delivery.',
    cta: 'Plan my store', default: 2, art: ['New collection', 'Product details', 'PackageCheck', 'Delivery options'],
    journey: 'Answer the questions behind a purchase',
    steps: [
      ['LayoutGrid','Find a product','Organise the collection by category. Choose filters your shoppers use, such as size, colour or material.'],
      ['PackageOpen','Choose a variant','Show the selected item’s image, price and stock status with delivery and return details nearby.'],
      ['ShoppingCart','Enquire or order','Start with product enquiries or plan a checkout. Confirm how orders, payment updates and returns reach your team.'],
    ],
    packages: [
      pack('spotlight','Product spotlight',0,'Ask about this product','Show one product or collection with photographs, specifications and a direct enquiry form.'),
      pack('catalogue','Product catalogue',2,'Browse products','Organise up to 40 products with filters and an enquiry route. Take orders through your existing sales process.'),
      pack('store','Online store',3,'Shop the collection','Plan a catalogue of up to 40 products with live checkout. We’ll scope payment integration and shipping rules separately.'),
    ],
    prepare: ['Product names, images and variants','Delivery zones and return terms','Order handling and payment provider'],
    faq: [
      ['Can we launch without accepting online payments?', 'Yes. Choose Product catalogue to let visitors browse products and enquire before buying. You can plan checkout later.'],
      ['Does the displayed price include a payment gateway?', 'Live checkout, gateway integration and payment provider charges are separate. We’ll confirm the checkout work before you commit.'],
      ['What if we have more than 40 products?', 'Include your product count and variant structure in the editable enquiry. We’ll review import, search and inventory requirements separately.'],
    ],
  },
}

for(const p of additions){
  const [first,second]=p.pages.split('|')
  sectorsByPage[p.key]={...p,slug:p.key==='localbusiness'?'local-business':p.key,
    profile:p.key,title:p.name+' Website Design',description:p.lead,
    cta:'Plan my website',default:1,art:[first,p.action,p.icon,second],
    journey:'How visitors decide what to do next',
    packages:[pack('intro',first+' overview',0,'Get in touch','A single page with key information and contact details.'),
      pack('full',p.name+' website',1,p.action,p.pages.split('|').join(', ')+' and a request form.'),
      pack('extended',p.extra,1,p.action,'The full website with a separate estimate for '+p.extra.toLowerCase()+'.',true)]}
}

export const industryRoutes = Object.fromEntries(Object.entries(sectorsByPage).map(([key,p]) =>
  [key,['industries/'+p.slug+'/',p.name,p.icon,p.description]]))

export const recommendations = Object.fromEntries(Object.values(sectorsByPage).map(p =>
  [p.profile,p.packages.map(({detail,...option})=>option)]))
