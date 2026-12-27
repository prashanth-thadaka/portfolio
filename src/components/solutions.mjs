import { industries } from './website-planner.mjs'
import { e, href, icon, faqs } from '../ui.mjs'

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

import { appIds,appRoutes } from './app-routes.mjs'
import { hostingScene } from './hosting-scene.mjs'

const details={
  education:['Campus tour · Friday, 10 am','Choose Friday','Confirm visit','Parents choose a programme and an open slot.','Admissions staff check capacity and assign a guide.','A visit appears on the school calendar.','Which programmes, campuses and visiting hours should families see?'],
  healthcare:['General practice · 11 am','Select 11 am','Confirm slot','Visitors choose a department and an available time.','Reception checks the calendar for conflicts.','The appointment occupies one slot in the clinic diary.','Who manages availability, cancellations and access to appointment details?'],
  property:['Two-bedroom flat · Saturday','Request viewing','Book viewing','A buyer selects a listing and a preferred day.','The assigned agent checks access with the owner.','A viewing and next follow-up appear against the listing.','Do you assign enquiries by area, property or agent availability?'],
  dining:['Four guests · 7 pm','Request a table','Assign table 6','Guests select a time and party size.','The host checks table capacity for that sitting.','The party joins the evening seating plan.','How long should a table stay reserved and how do you handle walk-ins?'],
  retail:['Order 024 · Two items','Accept order','Mark packed','The store checks available stock before accepting the order.','The warehouse picks both items and checks the packing list.','A packed order joins the dispatch queue.','Which stock locations, sales channels and delivery partners do you use?']
}
export const appLink=id=>appIds[id]||'software?industry='+id+'#applications'
export function lab(mode='directory'){
 const home=mode==='home',single=!!appIds[mode]
 const list=single?examples.filter(x=>x.id===mode):home?Object.keys(appIds).map(id=>examples.find(x=>x.id===id)):examples
 const first=list[0]
 const model=list.map(x=>({...x,sample:details[x.id]?.[0]||x.record,actions:details[x.id]?.slice(1,3)||['Start review','Complete step']}))
 return `<div class="studioLab" data-lab="${mode}" data-examples="${e(JSON.stringify(model))}">
  ${home?`<div class="labTabs" role="group" aria-label="Explore solutions">${['Schools','Clinics','Property','Dining','Retail','Hosting'].map((name,i)=>`<button type="button" aria-pressed="${i===0}" data-example="${i}">${name}</button>`).join('')}</div>`:''}
  ${mode==='directory'?`<label>Explore by industry<select id="appSector">${list.map(x=>`<option value="${x.id}">${e(x.name)}</option>`).join('')}</select></label>`:''}
  <div class="labWindow">
    <div class="labBar">[i:PanelsTopLeft] Interactive sample <span>01 / 03</span></div>
    <div class="labBody">
     <h2>${e(first.title)}</h2><p class="labRecord">${e(model[0].sample)}</p>
     <ol aria-live="polite">${first.steps.map((step,i)=>`<li${i?'':' aria-current="step"'}><span>${i+1}</span>${e(step)}</li>`).join('')}</ol>
     <div class="labActions"><button type="button" class="btn primary" data-advance>${e(model[0].actions[0])}</button>
      ${home?list.map((x,i)=>href(appIds[x.id],'See details [i:ArrowRight]','link','data-detail="'+i+'"'+(i?' hidden':''))).join(''):single?href('software?industry='+mode+'#planner','Plan this app','link'):'<a href="#planner" class="link">Plan this app</a>'}</div>
    </div>
  </div>
  ${home?`<div class="labHosting" hidden>${hostingScene()}</div>`:''}
 </div>`
}
export function applicationDirectory(){
 return `<section class="wrap appSplit" id="applications"><div><p class="eyebrow">Industry applications</p>
 <h2>See how a task moves through your team.</h2><p id="appStory">${e(examples[0].copy)}</p>
 <nav aria-label="Application guides" class="appLinks">${Object.values(appIds).map(key=>href(key,appRoutes[key][1]+' [i:ArrowUpRight]','link')).join('')}</nav></div>${lab()}</section>`
}
const questions={
 education:['Can parents book a visit before applying?','Yes. A visit can be a separate first step. Decide which details the coordinator needs before collecting a full application.'],
 healthcare:['Can each department manage its own slots?','Yes. Set separate hours for each department and decide who can confirm or reschedule a booking. Leave clinical information out of the planning brief.'],
 property:['What happens when a property is taken off the market?','You can pause new viewing requests and give the assigned agent a list of visits to review.'],
 dining:['How do we handle a fully booked sitting?','Choose whether to offer another time or start a waitlist. Staff can confirm availability before accepting another party.'],
 retail:['Can the order queue use our existing stock system?','Include the name of your inventory system in the scope discussion. We check its integration options and agree how to handle out-of-stock items.']
}
function applicationPage(id){
 const x=examples.find(item=>item.id===id),key=appIds[id],info=details[id]
 return `<section class="appIntro" data-scene="${key}"><div class="wrap appSplit"><div><p class="eyebrow">${icon(appRoutes[key][2])} ${e(x.name)}</p>
 <h1>${e(x.title)}</h1><p class="lead">${e(x.copy)}</p>
 <div class="actions">${href('software?industry='+id+'#planner','Plan this application','btn primary')}${href('websiteplanner?industry='+id,'Plan a website','link')}</div></div>${lab(id)}</div></section>
 <section class="wrap appScope"><h2>How it works</h2><div>${x.steps.map((step,i)=>`<article><h3>${e(step)}</h3><p>${e(info[i+3])}</p></article>`).join('')}</div>
 <h2>Before development</h2><p>${e(info[6])} Your brief can include user roles, integrations and hosting. We agree costs and timing after reviewing the scope.</p>
 ${faqs([questions[id],['Does this sample make a real booking or order?','No. It runs on this page using sample data. Choose Plan this application to save a brief for your team.']])}
 ${href('software#applications','Explore more applications [i:ArrowRight]','link')}</section>`
}
export const appPages=Object.fromEntries(Object.entries(appIds).map(([id,key])=>[key,()=>applicationPage(id)]))
