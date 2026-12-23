import {head,field,icon,e,ask,href,split,checks,featuresGrid,section,common} from '../ui.mjs'

// Visitors can use a tool without opening the enquiry dialog.
const entry=(label,id,attrs='')=>`<label>${label}<input id="${id}" ${attrs}></label>`
const amount=(label,id)=>entry(label,id,'type="number" min="0" step="0.01" max="100000000" inputmode="decimal"')
const toggleSet=(label,values,selected=0)=>`<div class="selectSet" role="group" aria-label="${label}">${values.map(([art,title],i)=>`<button type="button" aria-pressed="${i<selected}">${icon(art)}<span>${title}</span>${icon('Check')}</button>`).join('')}</div>`
const choices=(label,values)=>`<div class="switchSet" role="group" aria-label="${label}">${values.map((title,i)=>`<button type="button" aria-pressed="${!i}">${e(title)}</button>`).join('')}</div>`
const output=(id,label='')=>`<output id="${id}" class="toolValue">${label}</output>`
const next=(where,label)=>`<a class="btn primary" href="#${where}">[i:ClipboardList] ${label}</a>`

export function launchPath(){
 const paths=[
   ['Build a website','Choose a name people can remember.','Pick a domain, outline the pages you need and compare the cost of keeping your site online.',
     [['#domains','Find a name','Globe'],['~web#siteMap','Map your pages','Network'],['#hosting','Review plans','Tags']]],
   ['Move a site','Keep email and your site connected.','List the accounts that need to move. Then check storage and plan when to switch your domain.',
     [['~host#moveList','Plan the move','ListChecks'],['~email','Review email','Mail'],['~host#guide','Choose hosting','Server']]],
   ['Get more enquiries','Make each enquiry easier to trace.','Review how your business appears in search, tag campaign links and decide who follows up.',
     [['~growth#listing','Try a search listing','Search'],['~growth#campaign','Build a link','Link'],['~software','Track requests','Workflow']]]
 ]
 return `<section class="block launch wrap" id="launch"><div class="launchBox">
  <div>${head('Your next step','Where are you starting?')}${choices('Choose a starting point',paths.map(p=>p[0]))}</div>
  <div class="journeyMap" aria-live="polite">${paths.map(([,title,intro,links],i)=>`<article ${i?'hidden':''}><h3>${title}</h3><p>${intro}</p><div>${links.map(([link,name,art])=>`<a href="${link}"><span>${icon(art)}</span>${name}</a>`).join('')}</div></article>`).join('')}</div>
 </div></section>`
}
export const launchFAQ=()=>common('Before you start',[
 ['Can I bring my own domain?','Yes. Choose “I already own a domain” in the search box to plan a connection, transfer or email setup. You can keep registration with your current provider.'],
 ['Which costs repeat?','Separate design work, hosting, domain renewal, mailboxes and maintenance. Check the full billing period and ask what the renewal covers.'],
 ['Can I see a similar project first?','Choose a project in the portfolio and tell us whether to focus on navigation, mobile layouts or the enquiry process.']
])
export const renewal=()=>split(
 head('Renewal calendar','Remember the date that matters.','Take the expiry date from your registrar account. Choose how early you want to review your options and add an all-day reminder to your own calendar.')+
 href('blog#budget','Compare running costs','link margin'),
 `<div class="toolPanel"><div class="fields">${entry('Expiry date','expiry','type="date" required')}${field('Remind me','30 days before|14 days before|7 days before|1 day before')}</div>
 ${output('remindDate','Choose an expiry date.')}<button class="btn primary" disabled id="calendarFile">[i:CalendarPlus] Download reminder</button>
 <p class="fine">Open the calendar file to add the date. Renewals still go through your registrar.</p></div>`,'mist','renewal')

export const migration=()=>split(head('Migration checklist','What needs to move?','Mark each item you want us to review. Your selections become a transfer checklist you can share with us.')+
 `<div class="toolCount" role="status"></div>${ask('host','Plan my move','primary margin')}`,
 toggleSet('Migration requirements',[['Files','Site files'],['Database','Databases'],['Mail','Mail history'],['LockKeyhole','SSL and redirects'],['Globe','DNS records'],['Archive','Backup copies']],1),'mist capture','moveList')
export const disk=()=>split(head('Storage estimate','Leave room to grow.','Enter the space your site uses today and the growth you expect. This estimate covers your files and databases. Allow separately for backups and system space.')+
 `<div class="fields margin">${amount('Current storage (GB)','diskNow')}${amount('Expected growth (%)','growthRate')}</div>`,
 `<div class="storageBoard"><div class="tile">[i:HardDrive]</div><h3>Target capacity</h3>${output('diskTotal','Enter both figures')}<div class="capacity"><span></span></div><p class="fine">The blue bar shows current use as a share of the target.</p>${next('planner','Configure server')}</div>`,'','capacity')
export const inboxRoles=()=>split(head('Team inboxes','Give every email a destination.','Pick the team addresses you need. Use the same domain as your email preview. We’ll include the list in your setup enquiry.')+
 toggleSet('Team addresses',[['MessagesSquare','hello'],['ReceiptText','billing'],['Headset','support'],['BriefcaseBusiness','careers'],['ShoppingBag','orders'],['Newspaper','press']]),
 `<div class="toolPanel"><h3>Your address list</h3><ul class="lineList" aria-live="polite"></ul>${next('planner','Continue to setup')}</div>`,'mint','addresses')
export const sitemap=()=>split(head('Sitemap builder','What belongs on your website?','Start with the homepage. Choose the other pages you need, then include this outline in your website brief.')+
 toggleSet('Pages to include',[['Building','About'],['Layers','Services'],['Mail','Contact'],['Images','Gallery'],['Store','Shop'],['CalendarDays','Bookings'],['BookOpen','Blog'],['CircleHelp','FAQs']],3),
 `<div class="treeCard"><div class="treeRoot">[i:House] Home</div><ul aria-live="polite"></ul>
 <div class="treeFooter"><output></output>${next('planner','Use this outline')}</div></div>`,'mist','siteMap')
export function access(){
 const tasks=['View requests','Assign work','Approve changes','Export reports']
 return split(head('Permissions planner','Who should have access?','Sketch the permissions for a new application. Choose who needs each action and bring the outline into your project brief.')+next('planner','Use these roles'),
 `<div class="matrix"><table><caption class="visually">Proposed access by role</caption><thead><tr><th>Action</th><th>Team</th><th>Lead</th><th>Client</th></tr></thead>
 <tbody>${tasks.map((name,i)=>`<tr><th scope="row">${name}</th>${['Team','Lead','Client'].map((role,j)=>`<td><input type="checkbox" aria-label="${role} · ${name}" ${j===1||(!j&&i===0)?'checked':''}></td>`).join('')}</tr>`).join('')}</tbody></table><p class="fine" role="status"></p></div>`,'mist','permissions')
}
export function campaign(){
 return split(head('Campaign link builder','Know which link brought the visit.','Add source, medium and campaign labels to a public URL. Use the tagged link with your analytics tool. Keep personal information and private links out.')+
 `<div class="fields margin">${entry('Destination URL','destination','type="url" maxlength="800" placeholder="https://…"')}${entry('Campaign name','tagName','maxlength="70"')}${entry('Source','tagSource','maxlength="60" placeholder="newsletter"')}${entry('Medium','tagMedium','maxlength="60" placeholder="email"')}</div>`,
 `<div class="toolPanel"><div class="tile">[i:Link]</div><h3>Your campaign link</h3>${output('tagURL','Fill in all four fields.')}<button id="copyLink" class="btn primary" disabled>[i:Copy] Copy link</button><div role="status"></div></div>`,'mint','campaign')
}
export function colours(){
 return split(head('Colour pairing','Can people read your brand colours?','Try a foreground and background together. Compare the contrast ratio, reverse the colours or try a stronger text shade.')+
 `<div class="inkWells">${entry('Text','inkColour','type="color" value="#102553"')}${entry('Background','paperColour','type="color" value="#d8edff"')}<button class="btn outline" id="reverseInk">[i:Repeat2] Swap</button></div>`,
 `<div class="contrastPanel"><div><b>${icon('Type')} Your headline</b><p>Can you read this line easily?</p></div>${output('contrast')}${ask('branding','Discuss this pairing','link')}</div>`,'','contrastTest')
}
export const oversight=()=>split(head('Review rules','Where should a person step in?','Select the situations your team wants to review before a workflow takes its next step.')+
 toggleSet('Approval points',[['Send','Sending replies'],['BadgeIndianRupee','Changing prices'],['UserRound','Updating records'],['Flag','Unclear requests']],1),
 `<div class="reviewLane"><span>[i:Inbox] Incoming task</span><span>[i:Fingerprint] Human review</span><p role="status"></p>${ask('ai','Share these rules','white')}</div>`,'','humanCheck')
export const sectorFocus=()=>split(head('Project priorities','Build around a single customer goal.','Choose a sector above. Select what you want to plan first and send us the relevant part of the brief.')+
 `<div class="prioritySector"></div>${href('websiteplanner','Open Website Planner','link','id="sectorPlanner"')}${choices('Priority',['Website','Workflow','Marketing'])}`,
 `<article class="toolPanel"><p class="eyebrow"></p><h3></h3><p></p>${ask('general','Discuss this priority')}</article>`,'mist','priority')
export function partnerChoice(){
 return `<section class="block partnerFit" id="roleMatch"><div class="wrap split"><div>
 ${head('Partner guide','Who will work with the client?','Choose the arrangement closest to how you work today. You can change your choice when you introduce yourself.')}
 <div class="fields margin">${field('What do you want to contribute?','Introduce a business|Coordinate a sale|Bring a project for delivery')}
 <div id="frontOffice" class="full" hidden>${field('Who should the client see?','Both teams|Only my brand')}</div></div></div>
 <article class="fitResult"><div class="fitBadge">[i:Handshake] Suggested role</div><div aria-live="polite"><h3></h3><p></p></div>
 <div class="actions"><button class="btn primary" id="chooseMatch">[i:ListChecks] Explore this role</button><button class="link" id="applyMatch">[i:MessageCircle] Introduce myself</button></div>
 </article></div></section>`
}
export const firstMeeting=()=>split(head('Your first conversation','Set the agenda together.','Select the decisions you want to discuss. Add them to your introduction without including any client details.')+
 `<button id="addAgenda" class="btn primary margin">[i:ClipboardPlus] Add to introduction</button><p class="fine" role="status"></p>`,
 toggleSet('Meeting topics',[['Users','Client contact'],['FileCheck2','Scope approval'],['Wallet','Fee terms'],['Palette','Brand guidelines'],['CalendarDays','Handover dates'],['Headset','Ongoing support']],2),'','agenda')

export const milestones=()=>split(head('Working with us','What will you review?','Choose a milestone to see what you can check and what to bring to the conversation.')+
 choices('Milestone',['Planning','First build','Launch','After launch']),
 `<div class="milestones" aria-live="polite">${[
  ['NotepadText','A brief in plain language','Identify the visitor and the one thing they need to do.','Bring your priorities and a list of decisions that still need an owner.'],
  ['PanelsTopLeft','A complete visitor journey','Read the main page on your phone and try the most important action.','Share feedback in one list with a person responsible for approval.'],
  ['Rocket','A launch decision','Check forms, contact details, domain access and backup arrangements.','Agree who can authorise a switch and who will confirm it worked.'],
  ['ChartNoAxesCombined','A follow-up review','Compare real customer questions with the information on the site.','Prioritise one improvement and set a date to review it.']
 ].map(([i,h,a,b],n)=>`<article ${n?'hidden':''}><div class="tile">${icon(i)}</div><h3>${h}</h3>${checks([a,b])}</article>`).join('')}</div>`,'mist','milestones')
export const brandsGuide=()=>section('Choose a starting point','What will visitors do first?',featuresGrid([
 ['School','Compare programmes','Help a family find age groups, teaching information and the next visit.','edu#planner','Plan an education site'],
 ['HeartHandshake','Join a cause','Help someone understand the work and choose a way to get involved.','impact#planner','Plan a nonprofit site'],
 ['PanelsTopLeft','Book a service','Explore a business site for enquiries, bookings or a service catalogue.','web#siteMap','Plan a business site']
]),'mist','audiences')
export const inspiration=()=>split(head('Design brief','What caught your eye?','Pick the details you want to discuss for your own website. Add your brand or references when you review the message.')+
 `<div class="toolCount" role="status"></div>${ask('web','Start a design brief','primary margin')}`,
 toggleSet('Design preferences',[['Smartphone','Phone layouts'],['Type','Typography'],['Image','Photography'],['Palette','Brand colours'],['MousePointerClick','Click feedback'],['Menu','Navigation']]),'capture','designNotes')
export const caseTrial=()=>section('Try the journey','Follow a decision from name to plan.',featuresGrid([
 ['Globe','Start with a name','Compare endings for the same business. Copy your favourites for later.','domains#domains','Try domain search'],
 ['Tags','Look past the monthly figure','Switch billing periods and check the total due for an annual plan.','home#hosting','Compare plans'],
 ['ClipboardList','Read the handover','Pick a hosting plan and open its enquiry to see which details carry over.','host#guide','Find a plan']
]),'','tryJourney')
export const workStory=()=>split(head('Portfolio preparation','Tell the story of one decision.','Use a few words for each part. You can add the outline to your work introduction and edit it before sharing.')+
 `<p class="fine">Only describe work you have permission to discuss.</p>`,
 `<div class="storyBox">${['What was difficult for the customer?','What did you personally change?','How did you check the result?'].map((s,i)=>entry(s,'story'+i,'maxlength="150"')).join('')}
 <button class="btn outline" id="addStory">[i:FilePlus2] Add to my introduction</button><p role="status" class="fine"></p></div>`,'mist','workStory')
export const budget=()=>split(head('Website budget','What will it cost next year?','Use your own figures in rupees. Include every recurring fee for one year, using the same tax basis. Enter zero for anything that does not apply.')+
 `<div class="fields margin">${amount('One-time work','once')}${amount('First year of services','firstBill')}${amount('Annual renewals','renewBill')}${amount('Monthly care','monthlyBill')}</div>`,
 `<div class="sumBoard"><span>[i:Calculator] Your estimate</span>
 <dl><div><dt>First year</dt><dd>—</dd></div><div><dt>Following year</dt><dd>—</dd></div><div><dt>Two years</dt><dd>—</dd></div></dl>
 <p class="fine" role="status">Complete the four fields to see your totals.</p>${ask('general','Discuss my budget','white margin')}</div>`,'mist','budget')
export const diagnostic=()=>split(head('Support request','Help us reproduce the problem.','Include the public page or domain, what you expected and what happened. Leave out passwords and customer information.')+
 choices('Affected service',['Website','Email','Domain','Account']),
 `<div class="toolPanel"><div class="fields">${entry('Public address (optional)','issuePage','maxlength="130"')}${entry('When did it start?','issueTime','maxlength="60"')}
 <label class="full">What happened?<textarea rows="3" id="issue" maxlength="450"></textarea></label></div>
 <p role="alert" class="fine"></p><button class="btn primary margin" id="reportIssue">[i:Headset] Prepare support request</button></div>`,'','diagnostic')
export const faqQuestion=()=>split(head('Still searching?','Ask about your situation.','Start with the question you couldn’t find. Review your wording and choose email or WhatsApp to send it.'),
 `<div class="fields"><label class="full">Your question<textarea id="personalQuestion" rows="3" maxlength="400"></textarea></label></div>
 <button class="btn primary margin" id="sendQuestion">[i:MessageCircle] Prepare my question</button><p class="fine" role="alert"></p>`,'mist','ownQuestion')
export const communityTool=edu=>split(edu?
 head('Campus visit','What should families know before visiting?','Build a checklist for your visit page. Include it in the website plan below.'):
 head('Volunteer information','Turn interest into a first shift.','Choose the details volunteers need before they offer their time. Your website plan will include the selected items.'),
 `<div class="communityList">${toggleSet(edu?'Visit information':'Volunteer information',edu?
 [['CalendarDays','Visit times'],['MapPin','Directions'],['Users','Who to meet'],['Accessibility','Access needs'],['Files','What to bring'],['MessageCircle','Booking contact']]:
 [['CalendarDays','Time commitment'],['MapPin','Locations'],['Users','Team contact'],['GraduationCap','Training'],['BriefcaseBusiness','Roles'],['ClipboardList','How to apply']],2)}
 ${next('planner',edu?'Plan the visit page':'Plan volunteer information')}</div>`,edu?'mist':'mint','visitorPlan')
export const rescue=()=>section('Popular destinations','Where would you like to go?',featuresGrid([
 ['Tags','Pricing','Compare web design and hosting plans.','home#hosting','View options'],
 ['Globe','Domains','Explore names or plan a transfer.','domains#domains','Search names'],
 ['Headset','Support','Find help with an existing service.','contact#diagnostic','Get help']
]),'mist','recover')

