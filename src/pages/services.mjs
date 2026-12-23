import {sitemap,access,campaign,colours,oversight} from '../components/tools.mjs'
import {softwareMap,searchPreview,colourLab,taskTime} from '../components/experiences.mjs'
import {pricing} from '../pricing.mjs'
import {photo,intro,btn,href,ask,section,split,head,featuresGrid,checks,steps,guide,builder,common,picks,gallery} from '../ui.mjs'
import {webFormats,storeWalkthrough,designQuestions} from '../components/web-design.mjs'
export function web(){
 return intro('web','Web design for |the way you work.','Compare static websites, editable pages, online stores and custom development. Choose how visitors get in touch, book or buy.',true,btn('#types','[i:LayoutGrid] Compare site types')+btn('websiteplanner','[i:Compass] Website Planner','outline'),'creative')+
 webFormats()+storeWalkthrough()+pricing('web')+
 steps('From a sketch to a working site',[
 ['Discover','Map audiences, page goals and the information visitors need.'],
 ['Design','Review content and interactive layouts for phones and desktops.'],
 ['Develop','Build responsive pages with accessible navigation and search metadata.'],
 ['Launch and care','Test links, plan hosting and agree on maintenance after release.']
 ])+
 sitemap()+
 builder('web','Plan your website.','Share a first outline, even if your content or launch date is still undecided.',[
 ['Business category','Professional services|Retail|Education|Nonprofit|Technology|Hospitality|Other'],
 ['Website type','Static website|Dynamic website|Online store|Custom web development|Business|Corporate|Landing page|Redesign|Maintenance|Help me choose'],
 ['Page count','One page|2–5 pages|6–15 pages|16+ pages|Unsure'],['Content','I have content|I need writing|I need imagery|Help with both'],
 ['Main function','Enquiries|Bookings|Catalogue|Purchases|Member access|Other'],
 ['Hosting','Need hosting|Keep existing|Migrate to Veehoster'],['Target launch','Flexible|This month|1–3 months|Later']
 ],'Review website brief',['Editor access','Product catalogue','Online payments','Delivery tracking','Booking integration','Content migration','Maintenance and backups'])+
 common('Planning a website',[...designQuestions,['Can you redesign my current site?','Yes. Start with an inventory of useful content, existing addresses and customer actions. Agree which URLs need redirects.'],['What does a starter website include?','Ask for the page allowance, revisions, content requirements, paid extras, hosting and renewal terms before choosing a package.'],['Can I use my current host?','We’ll check the technical requirements against your existing hosting before recommending a change.']])
}
export function software(){
 return intro('software','Software that fits |how your team works.','Connect the people, tasks and information behind your everyday operations with a purpose-built application.',true,btn('#planner','Plan an application')+btn('#guide','Explore use cases','outline'),'')+
 guide('software','Where does work slow down?','Business challenge',[
 ['Sales handovers','A shared CRM','Assign enquiries, log activity and show the next person what was promised.',['Lead ownership','Follow-up queue','Pipeline views']],
 ['Stock and orders','An ERP workspace','Connect purchasing, stock and fulfilment around a single order record.',['Stock movements','Approvals','Order status']],
 ['Hiring and onboarding','A recruitment portal','Keep reviews, interviews and joining tasks visible to the right people.',['Role-based access','Interview calendar','Onboarding checklist']],
 ['Client requests','A self-service portal','Give customers a place to check status and supply missing information.',['Request history','Team routing','Notifications']]
 ],'Scope this workflow','plain')+
 section('Engineering services','How will people use it?',featuresGrid([
 ['MonitorSmartphone','Web and mobile','Plan browser tools for office teams and mobile apps for work in the field.'],
 ['Layers','SaaS and white-label','Define tenant boundaries, brand settings and administrative roles before implementing shared features.'],
 ['Plug','API integrations','Map system ownership, data formats and recovery for failed synchronisation.']
 ]),'tint')+
 softwareMap()+
 steps('From requirements to rollout',[['Map','Walk through a real task with each role.'],['Prototype','Test key decisions before development.'],['Implement','Build modules, permissions and integration tests.'],['Operate','Plan releases, hosting, backups and maintenance.']])+
 access()+
 builder('software','Sketch your application.','Describe the first useful version. Keep customer information and credentials out of your brief.',[
 ['Application','Web portal|Mobile app|ERP|CRM|SaaS|HR and recruitment|White-label|Other'],['Primary users','Staff|Customers|Partners|Multiple roles'],['Core module','Sales|Bookings|Stock|Reporting|HR|Other'],['Integration','None yet|Accounting|CRM|Existing API|Multiple systems'],['Hosting','Need advice|Existing cloud|Managed server|Self-managed'],['Current stage','New product|Improve existing|Replace a system']
 ],'Prepare project brief',['Approvals','Reporting','Notifications','Access controls'])
}
export function growth(){
 return intro('growth','Reach the people |looking for you.','Choose the customer action that matters, then connect your website, content and campaigns to it.',true,btn('#guide','Choose a marketing goal')+ask('growth','Discuss a campaign','outline'),'skyline')+
 guide('growth','What should change first?','Marketing goal',[
 ['Improve visibility','Technical SEO and useful pages','Review indexing, page structure and the questions customers actually search for. Track impressions and qualified visits.'],
 ['Generate enquiries','A campaign with a focused landing page','Match a specific offer to Google Search or Meta Ads. Track qualified conversations alongside cost per enquiry.'],
 ['Increase website traffic','A search-led editorial plan','Build a topic list around buying questions and measure engaged visits and return traffic.'],
 ['Promote a new business','A coordinated launch','Introduce the brand on social channels, test a small paid campaign and compare audience response.'],
 ['Strengthen local presence','Local listings and service pages','Review Google Business Profile information, hours and service areas. Check calls and requests for directions.']
 ],'Discuss this plan','goalBoard')+
 split(head('Organic and paid','Choose the right pace.','Useful pages can earn attention over time. Paid search and social ads let you test messages against a defined budget. Agree on a separate media budget and service fee.')+checks(['SEO and local business listings','Google Ads and Meta Ads','Social media and content planning']),photo('design','A creative workspace with design materials','Campaign planning','ChartSpline',true),'tint')+
 searchPreview()+campaign()+
 steps('Measure what customers do',[['Define','Choose a call, booking or sale as the goal.'],['Establish a baseline','Review current traffic and conversion data with permission.'],['Test','Change one audience, landing page or message at a time.'],['Review','Compare enquiry quality, costs and outcomes before increasing spend.']],'Reporting')
}
export function branding(){
 return intro('branding','A recognisable brand |in every format.','Give your audience a recognisable identity, from the first impression on a screen to the card they take home.',true,btn('#gallery','Open the studio gallery')+btn('#guide','Choose deliverables','outline'),'creative')+
 gallery()+
 guide('branding','Which design files do you need?','Creative requirement',[
 ['A new brand','Identity and logo design','Start with your audience, name and positioning. Agree on logo versions, typography, colour rules and editable files.'],
 ['Printed materials','Stationery and print','Coordinate business cards, letterheads, brochures and signs. Confirm paper size and stock, then review a proof before printing.'],
 ['A digital product','UI and UX design','Map the main journey and review responsive layouts, interaction states and reusable components.'],
 ['Campaign imagery','Photography and videography','Prepare a shot list, permissions, locations, video formats and usage rights before production.']
 ],'Request a creative brief','plain')+
 colourLab()+colours()+
 split(photo('design','Creative desk with a selection of design tools','Art direction','Palette',true),head('From concept to handoff','A design has to work at every size.','Review a mark in a browser tab, on a business card and across a wide banner. Request the final file formats and usage notes your team needs.')+href('web','Explore website design','link'),'tint')
}
export function ai(){
 const examples=[
 ['Customer enquiry','Collect the question','Suggest a category','Notify the right team','Review the draft','Follow up with permission'],
 ['Appointment','Receive a request','Identify the service','Check a calendar','Confirm with staff','Send the agreed time'],
 ['Internal task','Log a request','Check required fields','Assign an owner','Approve the change','Update the record']
 ]
 return intro('ai','Put routine tasks |in motion.','Let software organise routine work while your team makes the decisions that need context and care.',true,btn('#workflow','Explore a workflow')+ask('ai','Discuss automation','ghost'),'dark depth')+
 section('Workflow explorer','Follow a request from start to finish.',`<div class="workflows">${picks('Workflow example',examples.map(x=>x[0]),'workflow')}${examples.map(([n,...arr],i)=>`<ol class="pipeline" ${i?'hidden':''}>${arr.map((t,j)=>`<li style="--delay:${j*90}ms">[i:${['MessageSquare','ListFilter','BellRing','UserRoundCheck','Send'][j]}]${t}</li>`).join('')}</ol>`).join('')}<p>Choose a task to see where a person reviews the work before the final action.</p></div>`,'','workflow')+
 section('Automation services','Start with a task your team repeats.',featuresGrid([
 ['Bot','Assistants and chatbots','Draft replies from approved information and escalate uncertain questions to a person.'],
 ['MessagesSquare','WhatsApp and lead routing','Plan opt-in, approved templates, distribution rules and handoff to the CRM.'],
 ['Waypoints','Connected applications','Move agreed fields between systems, record failures and give staff a way to retry.']
 ]),'tint')+
 taskTime()+oversight()+
 split(head('Responsible use','Keep a person in the loop.','Choose what data a tool can see, who approves the output and how the team handles exceptions.')+ask('ai','Discuss your workflow'),checks(['Minimise sensitive information and define retention.','Test with non-sensitive examples before connecting live systems.','Review accuracy and keep a manual fallback.']))
}
