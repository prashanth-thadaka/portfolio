import { industries } from './website-planner.mjs'
import { e, href, icon } from '../ui.mjs'

// Reuse the website planner's identifiers so both sides of a project share a sector.
const scenarios = {
  education: ['School admissions','Give families one place to request a visit, submit forms and track their application.', 'Web portal','Admissions','Visit requested','Family picks a time','Coordinator confirms','Tour booked'],
  healthcare: ['Appointment scheduling','Let patients choose a department and a time. Give reception a shared calendar for confirmations.', 'Web portal','Bookings','New appointment','Patient selects a slot','Reception checks it','Visit confirmed'],
  fitness: ['Membership manager','Manage class capacity, waitlists and memberships from the same schedule.', 'Web portal','Bookings','Class request','Member joins the list','Coach checks capacity','Place reserved'],
  property: ['Real estate CRM','Match buyers to listings, schedule site visits and keep enquiries with the right agent.', 'CRM','Sales','Property enquiry','Buyer selects a home','Agent arranges a visit','Viewing booked'],
  retail: ['Order management','Connect your storefront to stock levels, packing lists and order tracking.', 'ERP','Stock','Online order','Store accepts the order','Warehouse packs it','Ready to ship'],
  dining: ['Table reservations','Take bookings on your website and give the front desk a live seating plan.', 'Web portal','Bookings','Table for four','Guest picks a time','Host assigns a table','Table reserved'],
  corporate: ['Sales pipeline','Route enquiries to sales reps and keep proposals and follow-ups with each account.', 'CRM','Sales','New sales lead','Lead goes to a rep','Rep prepares an offer','Proposal ready'],
  manufacturing: ['Production planning','Coordinate materials, work orders and quality checks from a single production queue.', 'ERP','Stock','Work order','Planner reserves parts','Team checks the batch','Ready for dispatch'],
  interiors: ['Design approvals','Keep room plans, revisions and sign-offs together in a shared client portal.', 'Web portal','Projects','Floor plan','Designer uploads a plan','Client reviews changes','Design approved'],
  travel: ['Itinerary manager','Build itineraries, coordinate suppliers and share booking updates with travellers.', 'Web portal','Bookings','Trip request','Traveller selects dates','Agent checks availability','Itinerary confirmed'],
  events: ['Event bookings','Keep dates, shoot schedules and assignments in one calendar for the whole crew.', 'Web portal','Bookings','Event request','Client picks a date','Studio assigns a crew','Shoot booked'],
  professional: ['Client workspace','Collect project requirements, allocate work and keep approvals in one place.', 'Web portal','Projects','New project','Client shares the brief','Team agrees the scope','Project scheduled'],
  nonprofit: ['Volunteer coordination','Match volunteers with activities and organise shift schedules across locations.', 'Web portal','Bookings','Volunteer signup','Volunteer picks a shift','Organiser checks places','Shift assigned'],
  colleges: ['Student services','Connect course selection and document checks with a clear enrolment process.', 'Web portal','Admissions','Course application','Student selects a course','Office checks documents','Enrolment complete'],
  coaching: ['Batch management','Manage trial classes, attendance and enrolment across courses and batches.', 'Web portal','Admissions','Trial request','Learner selects a batch','Tutor checks capacity','Trial booked'],
  hotels: ['Hotel reservations','Coordinate room availability, direct bookings and front desk tasks.', 'Web portal','Bookings','Room request','Guest chooses dates','Desk assigns a room','Stay confirmed'],
  clinics: ['Clinic calendar','Organise consultation requests, dentist availability and appointment changes.', 'Web portal','Bookings','Consultation','Visitor requests a time','Desk checks the calendar','Slot reserved'],
  localbusiness: ['Service scheduling','Let customers book a visit and your team assign the right person to the job.', 'Web portal','Bookings','Service request','Customer selects a time','Team assigns a technician','Visit scheduled'],
  consultants: ['Consulting CRM','Turn initial enquiries into scheduled consultations with the brief in one place.', 'CRM','Sales','Consultation','Client shares a brief','Advisor checks availability','Call scheduled'],
  other: ['Custom business portal','Choose a repeated task and connect the people, records and approvals it needs.', 'Web portal','Other','New request','Team records the details','Manager reviews the work','Request approved']
}
const examples = industries.map(({id,name})=>{
  const [title,copy,app,module,record,...steps]=scenarios[id]
  return {id,name,title,copy,app,module,record,steps}
})

export function applications(onService=false) {
  const first=examples[0]
  const plan=onService?'#planner':'~software?industry=education#planner'
  return `<section class="appShow wrap" id="applications" aria-labelledby="appsTitle">
    <div class="appCopy">
      <p class="eyebrow">Industry solutions</p>
      <h2 id="appsTitle">See how a web app could work for you.</h2>
      <label>Choose your industry<select id="appIndustry">${examples.map(p=>`<option value="${p.id}">${e(p.name)}</option>`).join('')}</select></label>
      <p id="appBenefit">${e(first.copy)}</p>
      <div class="actions"><a class="btn primary" id="appPlan" href="${plan}">Plan this app</a>
      ${href('websiteplanner?industry=education','Plan a website','link','id="appSite"')}</div>
    </div>
    <div class="appStage">
      <article class="appSample">
        <div class="appSampleHead"><span id="appGlyph" aria-hidden="true">${industries.map((p,i)=>`<span${i?' hidden':''}>${icon(p.icon)}</span>`).join('')}</span>
        <div><small>Interactive example</small><h3 id="appName">${first.title}</h3></div></div>
        <div class="appTicket"><strong id="appRecord">${first.record}</strong><span id="appStatus">New</span></div>
        <ol id="appSteps">${first.steps.map((step,i)=>`<li${i?'':' aria-current="step"'}><span>[i:Check]</span><b>${step}</b></li>`).join('')}</ol>
        <div class="sampleFoot"><button type="button" id="stepApp">Next step</button>
          <button type="button" id="previousApp" disabled>Previous</button></div>
        <p class="visually" role="status" id="appUpdate"></p>
      </article>
    </div>
    <script type="application/json" id="appData">${JSON.stringify(examples).replaceAll('<','\\u003c')}</script>
  </section>`
}
