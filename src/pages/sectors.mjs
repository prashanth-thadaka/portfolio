import { industryDirectory } from './industry-sites.mjs'
import {sectorFocus,communityTool} from '../components/tools.mjs'
import {industryNav,community} from '../components/experiences.mjs'
import {sectors,work,routes} from '../config.mjs'
import {solo,href,intro,btn,ask,section,split,head,featuresGrid,guide,builder,common,brands} from '../ui.mjs'
export function industries(){
 return intro('industries','Start with your industry. |Plan around your customers.','A café needs an easy way to share its menu. A manufacturer needs the right specifications in each enquiry. Start with your sector.',true,btn('#industryWebsites','Explore websites')+btn('#industryList','All industries','outline'))+industryDirectory()+industryNav()+brands()+
 guide('general','Explore solutions for your sector.','Select an industry',sectors.map(([n,h,w,s,m])=>[n,h,'An approach for '+n.toLowerCase()+'.',['Website · '+w,'Software · '+s,'Marketing · '+m]]),'Discuss my industry')+
 sectorFocus()+
 split(head('Cross-industry services','Have a more specialised brief?','Describe a recent customer enquiry or an internal task that takes too long. We’ll help you decide if a simpler page or a dedicated application is the better fit.'),'<div class="actions">'+btn('software','Custom software')+btn('growth','Digital marketing','outline')+'</div>')
}
export {partners} from "./partners.mjs"
function specialty(id){
 const edu=id==='edu',name=routes[id][1]
 const choices=edu?[
 ['Preschool','Help parents plan a visit','Show daily routines, age groups and an easy way to arrange a tour.'],
 ['Daycare','Explain care options','Set out timings, activities and how families can speak with the centre.'],
 ['School','Guide admissions','Bring academics, calendars, notices and admissions steps together.'],
 ['College','Help students compare programmes','List departments, entry criteria and the right enquiry contact.'],
 ['University','Organise a large campus','Design department navigation, research listings and programme search.'],
 ['Training institute','Turn course interest into enquiries','Show batch dates, learning outcomes and course-specific contact options.']
 ]:[
 ['NGO','Help visitors understand your mission','Organise programmes by cause and give potential volunteers a clear next step.'],
 ['Orphanage','Protect children’s privacy','Share programme needs and routes for institutional support without publishing personal information.'],
 ['Foundation','Make your work transparent','Structure annual reports, grant programmes and partnership opportunities.'],
 ['Charitable trust','Show how support is used','Connect approved activity reports, events and sponsor contacts.'],
 ['Old age home','Help families find care information','Explain facilities, visiting arrangements and who can answer care questions.'],
 ['Social welfare group','Share local initiatives','Outline projects, schedules and the skills needed from volunteers.'],
 ['Community organisation','Bring people together','Make local events, volunteer roles and contact routes easy to find.']
 ]
 return intro(id,edu?'Help families find |the right place to learn.':'Turn interest in your cause |into action.',edu?'Make it easier for families to explore your institution, understand admissions and connect with the right person.':'Tell your story, explain the work you do and give people a clear way to volunteer or support your cause.',true,(solo?btn('#planner',edu?'Plan an education website':'Plan a nonprofit website'):href('websiteplanner?industry='+ (edu?'education':'nonprofit'),'[i:Compass] Plan your website','btn primary'))+btn('#guide','Explore solutions','outline'),edu?'learning':'mint','',name+' · A Veehoster brand')+
 guide(id,edu?'Who are your learners?':'Who do you serve?',edu?'Institution type':'Organisation type',choices,'Discuss this approach','plain')+
 section(edu?'Education services':'Social impact','What belongs on your website?',featuresGrid(edu?[
 ['BookOpen','Admissions and academics','Publish programmes, entry requirements and a simple enquiry path for prospective families.'],
 ['Images','Campus life','Present your brand, events and approved galleries. Check permissions for every image and student detail.'],
 ['MessageCircle','Communication','Plan notices, staff updates and hosting support. Discuss a parent portal or ERP connection when you need it.']
 ]:[
 ['Heart','Mission and impact','Show your priorities, activity reports and events. Use personal stories and photographs only with permission.'],
 ['Users','Volunteer and sponsor','Explain what help you need, who to contact and how organisations can sponsor a project.'],
 ['HandHeart','Donation planning','Plan disclosures, receipts and payment integration for your organisation. Decide who will manage receipts before you invite contributions.']
 ]),'tint')+
 community(id)+communityTool(edu)+
 split(edu?head('Project walkthrough','Shine Preschool &amp; Daycare','Ask our team to take you through the project and discuss your own admissions needs.'):head('Community support','Start with the essentials.','Start with mission, activities and contact information. Ask which forms of project support may be available. Any assistance depends on scope and approval.'),edu?ask('portfolio','Request walkthrough','outline','Please arrange a walkthrough of '+work[1][0]+'.'):ask(id,'Discuss support options','outline'))+
 builder(id,edu?'Plan your institution’s site.':'Plan a website for your cause.',edu?'Choose the facilities families need first.':'Identify the work you want to show and how supporters can get involved.',[[edu?'Institution type':'Organisation type',choices.map(a=>a[0]).join('|')],['Project','New website|Redesign|Existing site care'],['Content','Ready|Need support|Partly ready'],['Hosting','Need hosting|Already arranged|Migrate existing site']], 'Review requirements',edu?['Admissions','Academics','Gallery','Branding','ERP planning','Maintenance']:['Mission and impact','Events','Volunteer enquiries','Sponsorship','Donation planning','Maintenance'])+
 common(edu?'Education website questions':'Nonprofit website questions',[[edu?'Can we start before admissions open?':'Can our team update events?',edu?'Yes. Begin with approved programme information and visit requests. Add confirmed dates and application instructions when ready.':'Ask for an editor with restricted publishing permissions or agree on a maintenance plan.'],['What will renew each year?','Ask for registration, hosting, licences and any agreed maintenance to be listed separately from the initial design.']])
}
export const edu=()=>specialty('edu')
export const impact=()=>specialty('impact')
