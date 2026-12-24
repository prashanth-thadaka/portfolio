import {vignette} from '../components/hero-art.mjs'
import {milestones,brandsGuide,inspiration,caseTrial,workStory,diagnostic,budget,faqQuestion,rescue} from '../components/tools.mjs'
import {handoff,brandRoutes,tour,caseViews,pitch,contactShortcuts,readingPaths,faqTags} from '../components/experiences.mjs'
import {routes} from '../config.mjs'
import {drawing} from '../components/outlines.mjs'
import {intro,btn,href,ask,section,split,head,featuresGrid,checks,steps,guide,faqs,brands as showBrands,portfolio as work,contacts,quoteForm,gallery,field,e} from '../ui.mjs'
export function about(){
 return intro('about','One team for the life |of your website.','From registering your domain to fixing an email issue after launch, you can work with the same team for design, hosting and support.',true,btn('#approach','Our approach')+btn('brands','Our brands','outline'))+
 split(head('Our vision','Useful technology within reach.','We want organisations of every size to have a professional online presence they understand and can maintain.'),head('Our mission','Simpler decisions at every stage.','Our job is to explain the choices behind a website, connect it to the tools a team uses and provide a clear path to ongoing support.'),'tint')+
 section('How we work','From the first version to the next one',featuresGrid([
 ['PencilRuler','Build with customers','Start with the question a visitor needs answered. Design for small screens, readable content and keyboard navigation.'],
 ['Cloud','Host responsibly','Explain ownership, deployment, backups and renewals before moving a website.'],
 ['Sprout','Grow deliberately','Review real questions and enquiries before investing in campaigns, integrations or automation.']
 ]),'','approach')+
 milestones()+handoff()+
 split(head('Looking ahead','Specialist help for two communities','Our long-term focus includes simpler admissions experiences for educators and accessible ways for nonprofits to explain their work.')+href('brands','Meet our brands','link'),drawing('brands'),'tint')
}
export function brands(){
 return intro('brands','Two communities. |One design team.','EduWebs helps families navigate education. ImpactWebs connects communities with the causes they support. Both draw on Veehoster’s design and hosting services.',true,btn('edu','Explore EduWebs')+btn('impact','Explore ImpactWebs','outline'))+
 showBrands()+brandRoutes()+brandsGuide()+steps('Shared capabilities, different priorities',[['Build','Adapt content, branding and navigation to each audience.'],['Host','Plan domains, email and maintenance around the organisation.'],['Grow','Improve discovery and prepare future integrations.']],'One technology team')
}
const shots=()=>`<div class="screens">${[['Homepage','Desktop',1348,926],['Phone','Mobile',390,1135]].map(([file,n,w,h])=>`<button data-title="Veehoster · ${n}" class="preview" aria-label="Enlarge ${n} homepage"><img src="assets/Veehoster-${file}.jpg" alt="Veehoster homepage on ${n.toLowerCase()}" width="${w}" height="${h}"></button>`).join('')}</div>`
export function portfolio(){
 return intro('portfolio','Explore the work |behind a website.','See how a design adapts to a phone, review our earlier homepage or ask for a guided client walkthrough.',true,ask('web','Start your own project')+btn('cases','Read the case study','outline'),'creative')+
 section('Earlier edition','Our homepage on two screens',shots(),'tint')+
 tour()+
 split(head('Project directory','Choose a walkthrough.','We share client work through guided walkthroughs. Select a project to request one.')+`<div class="fields margin filters">${field('Industry','All industries|Technology|Education')}${field('Service','All services|Project walkthrough|Web design|Brand identity|Print design')}</div>`,work(true)+'<p id="workNone" hidden>No matching walkthroughs. Try another filter or explore the design studies below.</p>','','directory')+gallery()+inspiration()
}
export function cases(){
 return intro('cases','How we made hosting |easier to compare.','A closer look at how a single homepage became a place to compare services, plan a project and prepare a clear enquiry.',true,'','editorial')+
 caseViews()+
 split(head('From homepage to full site','The decisions behind the build','A plan name is only useful when you know what it covers. We put the purpose, billing period and renewal question together so customers can request a comparable quote.'),faqs([
 ['What did the design need to solve?','A broad catalogue can leave visitors unsure which product to choose. We grouped the first decisions around building a site, hosting it and finding customers.'],
 ['How did the interface change?','A compact search tool sits alongside service discovery. The hosting comparison keeps the chosen plan and billing preference together in an enquiry.'],
 ['How does the mobile layout work?','The site moves from a two-column introduction to a single reading order. Cards stack and the navigation becomes a drawer. The most important actions stay visible beside their context.'],
 ['How can someone compare choices later?','Compare the full list of features, choose a billing period and send the plan details with your enquiry. Use the cart to combine services in one enquiry.']
 ]),'tint')+
 caseTrial()+
 section('Explore by task','Three project briefs',featuresGrid([
 ['GraduationCap','Learning platform','Compare a course, check entry criteria and request a visit.','learning','Read the education brief'],
 ['ClipboardList','Operations workspace','Route a request, review a decision and close the loop.','workspace','Read the operations brief'],
 ['ShoppingBag','Connected commerce','Follow an order from the shelf to the delivery address.','commerce','Read the retail brief']]))+
 section('Client projects','Request a project walkthrough',work(true),'narrow')
}
export function careers(){
 return intro('careers','Show us what |you love to build.','Introduce yourself for future collaborations in design, development, marketing or customer support.',true,btn('#guide','Express your interest')+btn('partners','Sales partnerships','outline'))+
 split(head('Working together','Share decisions and learn from feedback.','We value clear communication with customers, careful testing and the ability to explain technical choices in plain language.'),checks(['Design for real people across devices.','Make time for review and continuous learning.','Leave clear handover notes for the next person.']))+
 guide('careers','Introduce your work.','Area of interest',[
 ['Design','Show a design decision','Describe a layout you improved and how you checked it on different screens.'],
 ['Engineering','Walk us through a build','Tell us what you built, what you owned and one trade-off you made.'],
 ['Marketing','Explain a campaign','Share its goal, your role and how you measured progress.'],
 ['Hosting and support','Describe a support case','Explain how you helped a customer without revealing private details.'],
 ['Freelance delivery','Propose a collaboration','Tell us your specialist area and availability for project work.']
 ],'Prepare introduction')+
 workStory()+pitch()+
 split(head('Expressions of interest','No current vacancies are listed.','A short introduction and a public portfolio link are enough. This is an expression of interest for future opportunities. Please omit sensitive records.'),href('partners','Explore independent sales partnerships','link'))
}
export function contact(){
 return `<section class="contact contactPage"><div class="wrap"><div class="grid"><div class="contactIntro"><div class="contactKicker">${vignette("contact","MessagesSquare")}<p class="eyebrow">Contact Veehoster</p></div><h1>How can we <span>help you?</span></h1><p class="lead">Review your enquiry before sending it directly or sharing a draft by email or WhatsApp.</p>${contacts()}<button type="button" class="link margin" data-track>[i:Search] Track an enquiry</button></div><div class="formPanel"><h2>Prepare your enquiry</h2>${contactShortcuts()}${quoteForm('contact','general')}</div></div></div></section>`+
 section('Ways to start','What do you need help with?',featuresGrid([
 ['MessageSquare','Project consultation','Tell us who the website or application is for and what they need to do.','web#planner','Plan a website'],
 ['Server','Domains and hosting','Share your current setup, traffic and preferences for migration or renewal.','host','Compare hosting'],
 ['Handshake','Partnerships','Choose an introduction, agency collaboration or white-label project.','partners','Explore partnerships']
 ]))+split(head('Account help','New here or returning?','Tell us which service you need. For an existing account, include the affected domain and use the email associated with the account. Keep passwords and verification codes private.'),
 `<div class="helpActions">${ask('registration','[i:UserRoundPlus] Request account setup','outline','I would like help setting up a hosting account.')}
 ${ask('access','[i:KeyRound] Get access help','outline','I need help accessing my existing account.')}
 ${ask('support','[i:Headset] Technical support','outline','I need help with an existing service.')}</div>`,'tint','account')+
 diagnostic()+
 split(head('Enquiry privacy','You control what you share.','Direct submission saves your reviewed request for the owner. Choosing email or WhatsApp opens a draft in that application. Press Send there to finish.'),checks(['Your cart keeps selections, project notes and domain choices in this tab.','When you take a name to hosting, this tab passes it to the plan form. Only opening ICANN Lookup shares the name with ICANN.','Contact form fields are never added to your saved cart.','Downloading a draft saves a text file on your device.']),'','privacy')
}
export const articles=[
 ['launch','Websites','What Every Small Business Needs Before Launching a Website','Decide what a visitor should be able to do before choosing a page layout.','web',[
 ['Write one measurable task','Imagine a customer visiting on a phone during a lunch break. A local repair shop might want that person to send the model number and request a visit. A consultant might prefer a booked call. Pick one primary action, then write down the questions a visitor will ask before taking it. Those questions become your first content outline.'],
 ['Build a short content inventory','Collect the exact business name, a one-sentence description of each service, areas served, approved photographs and working contact details. Assign each item to someone who can keep it current. An accurate service page is worth more than a large catalogue with outdated information.'],
 ['Decide who controls the essentials','Record who can renew the domain, access hosting and update the site. Use business-controlled accounts. Ask for a handover that includes editable files, licence details and an explanation of what happens if the person who built the site leaves.'],
 ['Rehearse the customer journey','Start from a search result or shared link on a phone. Find a service, read the next step and try every contact route. Check the receiving end too. If a form only prepares a message, make sure visitors know they still need to send it. Repeat this review after each significant change.']
 ]],
 ['renewals','Hosting and domains','Understanding Domains, Hosting and Website Renewal Costs','Separate the price of a launch from the cost of keeping a website running.','host',[
 ['Follow the services behind one address','A domain is the name people type. DNS tells a browser where to find the site. Hosting provides the space and computing resources for the site itself. A mailbox may use the same domain while living with another provider. Make a separate inventory entry for each service, even when one supplier bills them together.'],
 ['Compare the same periods','Ask each provider for the first invoice total and the next renewal total for the same term. Add mandatory licences, taxes, backup space and mailbox fees. A monthly equivalent can describe a service billed for the whole year in advance. Check both the amount payable today and the date the next payment falls due.'],
 ['Separate project fees from upkeep','Design and migration are usually scoped as project work. Changes, monitoring and technical maintenance may be separate recurring services. Ask what counts as a small content change and who restores the site if something fails. Record exclusions beside each quote.'],
 ['Keep a renewal calendar','Give each entry a renewal date, a responsible person, an account recovery route and a reminder before the deadline. Before changing a supplier, confirm that email, DNS and backups can continue independently. Keep the old service until you have checked the replacement.']
 ]],
 ['schools','Industry insights','Essential Features of a Professional School Website','Help a parent find the right programme and take the next admissions step.','edu',[
 ['Design around the family’s first visit','Parents often arrive from a shared link on a mobile phone. Put the age groups served, campus location, school hours and a clear admissions route near the start. Use familiar words for navigation. Ask a parent unfamiliar with the school to find the right class without help.'],
 ['Publish an admissions path','Group programme descriptions, eligibility, important dates and contact information together. Give each date a year and an owner. If applications have closed, replace an expired form with instructions for the next intake. At the enquiry stage, ask only for the minimum information needed to call back.'],
 ['Keep community updates useful','A small, current noticeboard can be more useful than an unmaintained news feed. Assign an editor, set an expiry date for temporary announcements and put important information in readable text as well as downloadable documents. Check permission for every photograph and keep student records out of public galleries.'],
 ['Plan for the next school year','Before term starts, confirm programme details, test the enquiry route on a phone and update staff contacts. Keep public information separate from future authenticated parent systems. Budget for domain renewals, hosting and content updates alongside the initial design.']
 ]],
 ['clarity','Web design','Designing for clarity','Check whether a visitor can choose the right service without help.','web',[
 ['Start with a real question','Ask a colleague to find out whether you serve their location, how much a visit costs and how to book it. Give them your site on a phone and listen to the words they use as they look for the answer.'],
 ['Change the words before the layout','Replace labels such as Solutions with the service name when you can. If a button opens a calendar, call it Choose a time. Put price exclusions next to the price so they are visible before the visitor commits.'],
 ['Check the result','Repeat the task with a new visitor. Record where they hesitate, which link they follow first and whether the final confirmation says what happens next.']
 ]],
 ['modernisation','Software','Modernise a working system in steps','Move one workflow at a time while keeping everyday work available.','software',[
 ['Choose a handover','Follow one order from the inbox to dispatch. Mark every time somebody copies a value between tools. Begin with a step that staff can verify, such as creating a draft packing list.'],
 ['Run a comparison','Have the team process the same small batch in both systems. Check totals, missing fields, cancelled orders and duplicates. Keep a named person responsible for the final decision while the team reviews the results.'],
 ['Retire the old step carefully','Agree on the point where you will switch back if the new process fails. Keep a readable export, document the new owner and check the first full reporting cycle before removing the old tool.']
 ]],
 ['purpose','AI & automation','Using AI with a clear purpose','Decide which parts of an enquiry can be automated and which need a person.','ai',[
 ['Name a narrow task','Start with a draft category for an incoming request. Keep the original message next to the suggestion. A request that mentions both billing and an outage should be easy for the reviewer to escalate.'],
 ['Test the exceptions','Use invented requests with typos, incomplete details and ambiguous dates. Note when the tool should ask for help. Keep pricing, refunds and customer commitments with an authorised person.'],
 ['Measure the review work','Count corrections alongside minutes saved. If a reviewer spends longer checking a generated response than writing it, keep the routing step and drop the draft reply.']
 ]]
]
const questions=[
 ['Hosting','cpanel','control-panel','Where can I create email and manage website files?','Use Email Accounts and File Manager in cPanel. Our cPanel guide also covers domains, databases, certificates and resource usage.'],
 ['Migration','migrate','migration-order','When should I update DNS during a website migration?','Test your copy before pointing traffic to it. Agree on a final data sync and make sure your email settings are preserved. Keep the previous hosting active through verification.'],
 ['Online stores','web#ecommerce','store-test','How do I test a store before taking real payments?','Use a gateway test account and run successful, declined and interrupted orders. Confirm the order, email, stock update and cancellation in each case.'],
 ['Domains','domains','status','Does a suggested domain mean it is available?','A suggestion is a name to explore. Check registration records on ICANN or send us your choices. We’ll need to confirm availability, eligibility and the price before you decide.'],
 ['Domains','domains','reminders','How do I add a domain renewal reminder?','Find the expiry date in your registrar account. Open the renewal calendar on the Domains page, choose a notice period and import the downloaded file into your calendar.'],
 ['Hosting','host','backups','What should I check about backups?','Ask what is included, how often copies are made, how long they are kept, and who can request a restore. Confirm any recovery costs.'],
 ['Email','email','inboxes','Can I move my existing business email?','Start with a list of addresses, forwarding rules, mailbox sizes and devices. Ask for a migration review before changing where new messages arrive.'],
 ['Website development','web','outline','Can I plan the pages before discussing design?','Open the sitemap builder, choose pages and continue to the planner. The page count and list will be included in your website brief.'],
 ['Support','contact','issue-report','What helps when I report a website problem?','Use the support request on Contact. Mention when it began, which public page was affected and what you expected to happen. Leave out private records and passwords.'],
 ['Domains','domains','domain-hosting','What is the difference between a domain and hosting?','A domain is the name people use to reach you. Hosting provides the resources that run your site. DNS connects the two.'],
 ['Domains','domains','existing-name','Can I use my existing domain?','Yes. Keep access to your registrar and share the domain name. We can discuss pointing the site to new hosting while keeping your mail records intact.'],
 ['Hosting','host','hosting-only','Can I get hosting without website development?','Yes. Ask for hosting alone and describe your existing platform, storage and email needs.'],
 ['Hosting','host','migration','Can I migrate my existing website?','For migration, we’ll review the platform, databases and mailboxes before agreeing on a backup, test and cutover plan.'],
 ['Website development','web','content','What information is needed to develop a website?','Start with the audience, services, desired customer action, available content and launch date. Include any domain or hosting you already use.'],
 ['Website development','web','starter','What belongs in a starter website?','Begin with what you do, who you help, a clear way to reach you and your most important customer questions. Agree on the page count, revisions, hosting and renewal costs.'],
 ['Software development','software','existing-tools','Can a new app connect to our existing tools?','Share the systems you use and which data needs to move. Available APIs and permissions determine what can be connected.'],
 ['Digital marketing','growth','ads','How do we choose between SEO and ads?','SEO develops discovery over time. Paid campaigns can test a specific offer with a controlled budget. Start with the customer action you need.'],
 ['Branding','branding','files','Can I request editable logo files?','Include required formats, print sizes and usage rights in the project brief so the final handover can cover them.'],
 ['Partners','partners','referrals','How do I become a Veehoster partner?','Create your partner ID, sign in and submit a lead with permission. Track the quotation, your 30% commission and payment status in the partner dashboard.'],
 ['Billing and renewals','host','renew','How do website renewals work?','Domain, hosting, email, software licences and maintenance can have different renewal dates. Ask for the next charge and billing cycle for each service.'],
 ['Billing and renewals','contact','pay','How do I request an itemised quote?','Select a plan and choose its enquiry button. You can also combine several services in your cart. You can ask us to separate project fees, renewals and optional services before you decide.']
]
function library(isFAQ){
 const cats=isFAQ?[...new Set(questions.map(q=>q[0]))]:[...new Set(articles.map(a=>a[1]))]
 const item=(id,cat,q,body,link,tag='')=>`<details id="${id}" data-cat="${e(cat)}"><summary><span><small>${e(cat)}${tag}</small>${e(q)}</span>[i:Plus]</summary><div>${body}<div class="actions">${!isFAQ&&["clarity","modernisation","purpose"].includes(id)?href(id==="modernisation"?"modern":id,"Open full article","link"):""}${href(link,link==='web#ecommerce'?'Explore e-commerce':'Explore '+e(routes[link][1]),'link')}<button class="link" data-copy="${id}">[i:Link] Copy link</button></div></div></details>`
 return `<section class="library wrap"><div class="tools"><div class="fields"><label>Search ${isFAQ?'answers':'articles'}<input id="search" type="search" placeholder="${isFAQ?'Try migration':'Try website'}"></label>${field('Category',['All categories',...cats].join('|'))}</div><button class="link" id="clear">[i:RotateCcw] Clear</button></div>
 ${isFAQ?faqTags():''}<div class="resultBar"><p id="count" role="status"></p>${isFAQ?'<button class="link" id="expand">Expand all</button>':''}</div><h2 class="visually">${isFAQ?'Questions':'Articles'}</h2><div class="accordion">${isFAQ?questions.map(([cat,l,id,q,a])=>item(id,cat,q,'<p>'+a+'</p>',l)).join(''):articles.map(([id,cat,q,intro,l,parts],i)=>item(id,cat,q,`<p>${intro}</p>${parts.map(([t,p])=>'<h3>'+t+'</h3><p>'+p+'</p>').join('')}<a class="link margin related" href="#${articles[(i+1)%3][0]}">Read next · ${articles[(i+1)%3][2]}</a>`,l,' · '+Math.ceil((intro+' '+parts.flat().join(' ')).split(/\s+/).length/200)+' min read')).join('')}</div><p class="empty" hidden>No matches here yet. Try another term or clear the category.</p><p id="shareStatus" role="status"></p></section>`
}
export const blog=()=>intro('blog','Guides for running |a business online.','Practical guides for planning a launch, comparing running costs and helping customers find the right information.',true,'','editorial')+readingPaths(articles)+library(false)+budget()
export const faq=()=>intro('faq','How can we help? |Find an answer.','Explore common questions about websites, technology and ongoing support.',true,btn('#search','[i:Search] Search questions'),'help')+library(true)+faqQuestion()
export const lost=()=>intro('lost','This page has |flown off course.','The address may have changed. Return home or tell us what you were looking for.',true,btn('home','Back to home')+btn('contact','Contact us','outline'),'','', 'Error 404')+rescue()

