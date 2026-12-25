import { industryRoutes } from './components/industry-content.mjs'
export const brand={name:'Veehoster',url:'https://www.veehoster.com/',mail:'info@veehoster.com',phone:'+91 96404 69666',whatsapp:'919640469666',social:[]}
export const features={planner:true,calculator:true}
export const extensions=['.com','.in','.co.in','.org','.net']
export const promotions={starter:{active:false,message:'Ask whether a paid domain and hosting package qualifies for free starter design. Page limits, revisions, exclusions and renewal charges need written confirmation.'}}

export const work=[
 ['Paarijat Software Solutions','Technology','Building2'],['Shine Preschool & Daycare','Education','GraduationCap'],['TechMahesh','Technology','CodeXml']
]
export const sectors=[
 ['Healthcare','Help patients find the right department.','Doctor profiles and appointment requests','Appointment routing','Local search'],
 ['Fitness and wellness','Make it easy to choose a class.','Class schedules and trainer profiles','Membership reminders','Trial campaigns'],
 ['Real estate','Match enquiries to the right property.','Filterable listings and location guides','Site visit calendar','Location campaigns'],
 ['Retail and e-commerce','Turn product questions into confident orders.','Product filters and shipping guidance','Stock synchronisation','Product campaigns'],
 ['Restaurants and cafés','Help diners plan a visit.','Mobile menus and directions','Table requests','Local business listings'],
 ['Corporate and startup','Explain a complex offer quickly.','Product tours and case studies','Sales pipeline','Search-led content'],
 ['Manufacturing','Qualify specification requests.','Technical catalogues and drawings','Dealer portal','Product search'],
 ['Interiors and architecture','Show prospective clients relevant work.','Project gallery and material guides','Project milestones','Visual storytelling'],
 ['Travel and hospitality','Make itinerary choices clearer.','Room views and itineraries','Reservation requests','Destination guides'],
 ['Events and photography','Show availability and style.','Galleries and event packages','Booking calendar','Social campaigns'],
 ['Professional services','Connect visitors with the right advisor.','Practice areas and consultation forms','Lead assignment','Expert articles']
]
export const routes={
 managed:['hosting/managed/','Managed Website Hosting','Server','Choose managed website hosting with agreed maintenance, monitoring and backup responsibilities.'],
 maintenance:['services/website-maintenance/','Website Maintenance','ShieldCheck','Plan website updates, backups, testing and recovery with a clear maintenance schedule.'],
 help:['help/','Help Centre','BookOpen','Find answers about hosting, domains, billing and site setup.'],
 status:['status/','Service Status','Activity','Check service updates and maintenance history.'],
 assurance:['why-veehoster/','Before You Order','ShieldCheck','Review service terms and support before placing an order.'],
 ...industryRoutes,
 hub:['client-acquisition-hub/','Website Toolkit','ScanLine','Audit a web page, assess hosting migration readiness and shortlist domain ideas with a personalised action plan'],
 websiteplanner:['website-planner/','Website Planner','PanelsTopLeft','Plan your website by industry, configure design and hosting, and download a personalised project brief'],
 pricing:['pricing/','Pricing','Tags','Compare monthly and yearly plans, resources and extras'],
 technology:['company/technologies/','Technologies','Layers','How we choose your website tools'],
 transfer:['domains/transfer/','Transfer a Domain','ArrowRightLeft','Keep your website and email connected'],
 account:['sign-in/','Account Access','CircleUserRound','Choose partner, admin or user access for your Veehoster account'],
 learning:['company/case-studies/learning-platform/','Learning Platform','GraduationCap','An admissions and course planning scenario'],
 workspace:['company/case-studies/operations-workspace/','Operations Workspace','ClipboardList','Organise assignments and approvals'],
 commerce:['company/case-studies/connected-commerce/','Connected Commerce','ShoppingBag','Link stock, payment and dispatch'],
 clarity:['company/blog/designing-for-clarity/','Designing for Clarity','PanelTop','Make the next action easier to find'],
 modern:['company/blog/modernisation-in-steps/','Modernisation in Steps','Workflow','Upgrade software without losing everyday work'],
 purpose:['company/blog/ai-with-purpose/','AI with Purpose','Bot','Design a useful review process for automation'],
 privacy:['policies/privacy/','Privacy','ShieldCheck','Understand how your information is used'],
 cookies:['policies/cookies/','Cookies & Storage','Cookie','Learn how the site remembers choices'],
 acceptable:['policies/acceptable-use/','Acceptable Use','ListChecks','Prepare to host your content responsibly'],
 refunds:['policies/refunds/','Refunds & Cancellation','Receipt','What to check before placing an order'],
 terms:['policies/terms/','Terms of Use','FileText','Scope, pricing and service activation'],
 cpanel:['hosting/cpanel/','cPanel Guide','PanelsTopLeft','Manage email, files, domains and backups in cPanel'],
 migrate:['hosting/migration/','Website Migration','ArrowRightLeft','Move your website, data and email in six steps'],
 home:['','Home','House','Web design, hosting and software for growing businesses'],
 domains:['domains/','Domains','Globe','Find a name and plan registrations, DNS and transfers'],
 host:['hosting/web-hosting/','Web Hosting','Server','Compare shared, WordPress, business and agency hosting'],
 vps:['hosting/vps-cloud/','VPS & Cloud','Cloud','Configure a server for your workload and management needs'],
 email:['hosting/email-security/','Email & Security','ShieldCheck','Plan business mail, SSL and website care'],
 web:['services/website-development/','Web Design','PanelsTopLeft','Static sites, editable websites, e-commerce and custom development'],
 software:['services/software-development/','Software Development','Blocks','Plan applications, portals and business workflows'],
 growth:['services/digital-marketing/','Digital Marketing','ChartNoAxesCombined','Choose SEO, paid campaigns and local marketing by goal'],
 branding:['services/branding-creative/','Branding & Creative','PenTool','Explore identity design, digital experiences and print'],
 ai:['services/ai-automation/','AI & Automation','Workflow','Map repetitive tasks, human reviews and integrations'],
 industries:['industries/','Industry Solutions','Factory','Explore websites, software and marketing by sector'],
 partners:['partners/','Refer & Earn','Handshake','Refer clients and earn 30% commission on their quotation'],
 client:['client-dashboard/','Client Dashboard','LayoutDashboard','Manage your Veehoster services, orders, payments, invoices and renewals'],
 dashboard:['partners/dashboard/','Partner dashboard','LayoutDashboard','Track your leads, commission and payment history'],
 about:['company/about/','About Us','Building2','Meet the purpose and principles behind Veehoster'],
 brands:['company/brands/','Our Brands','Shapes','Discover EduWebs and ImpactWebs'],
 portfolio:['company/portfolio/','Portfolio','GalleryHorizontalEnd','Request project walkthroughs and explore responsive design'],
 cases:['company/case-studies/','Case Studies','BookOpenCheck','Follow the decisions behind our website redesign'],
 careers:['company/careers/','Careers','BriefcaseBusiness','Introduce your skills and explore collaboration'],
 blog:['company/blog/','Insights','Newspaper','Read practical guides to planning and running websites'],
 contact:['company/contact/','Contact Us','MessagesSquare','Discuss your project or get help with existing services'],
 faq:['company/faqs/','FAQs','CircleHelp','Find answers about services, billing and renewals'],
 edu:['eduwebs/','EduWebs','GraduationCap','Website and admissions planning for educational institutions'],
 impact:['impactwebs/','ImpactWebs','HeartHandshake','Website support for nonprofits and community organisations'],
 lost:['404.html','Page not found','Map','Return to Veehoster']
}
export const groups={'Hosting':['host','vps','email'],'Services':['web','software','growth','branding','ai'],'Industries':['industries',...Object.keys(industryRoutes).slice(0,5),'edu','impact'],'Company':['about','brands','portfolio','cases','careers','blog','contact','faq']}
export const enquiries={general:'General enquiry',domains:'Domain registration or transfer',host:'Web hosting',vps:'VPS & cloud',email:'Email & security',web:'Website development',software:'Software development',growth:'Digital marketing',branding:'Branding & creative',ai:'AI & automation',edu:'EduWebs · Education',impact:'ImpactWebs · Nonprofits',partners:'Partnership',portfolio:'Project walkthrough',careers:'Career interest',registration:'New hosting account',access:'Account access help',support:'Existing customer support'}


// Each journey ends with the next question a visitor is likely to have.
export const journeys={
 cpanel:['Need help with cPanel?','Contact hosting support'],
 migrate:['Ready to plan your migration?','Discuss my transfer'],
 home:['Have a project in mind?','Discuss your project'],
 domains:['Already own a domain?','Plan a transfer'],
 host:['Need help choosing a plan?','Ask about hosting'],
 vps:['Planning a server move?','Discuss your workload'],
 email:['Ready to set up business email?','Plan your mailboxes'],
 web:['What should your visitors do first?','Discuss a website'],
 software:['Where is your team losing time?','Describe your workflow'],
 growth:['Which customers do you want to reach?','Talk about marketing'],
 branding:['What should people remember?','Share a creative brief'],
 ai:['Which task would you automate first?','Discuss a workflow'],
 industries:['Tell us about your industry.','Plan a project'],
 about:['Let’s talk about your goals.','Introduce your business'],
 brands:['Looking for specialist support?','Discuss your organisation'],
 portfolio:['What would you like us to design?','Start a project'],
 cases:['What challenge are you working on?','Share your brief'],
 careers:['Show us how you work.','Introduce yourself'],
 blog:['Have a question about your next step?','Ask our team'],
 faq:['Still looking for an answer?','Ask a question'],
 edu:['Ready to plan for admissions?','Discuss your institution'],
 impact:['How can people support your cause?','Discuss your mission']
}

// Original HTML bookmarks resolve to their corresponding Studio routes.
export const webRedirects={
 'websites/static':'static',
 'websites/dynamic':'dynamic',
 'services/ecommerce':'ecommerce',
 'websites/development':'development'
}
export const legacy = {
  "about-technologies": "technology",
  "about": "about",
  "acceptable-use": "acceptable",
  "case-studies-connected-commerce": "commerce",
  "case-studies-learning-platform": "learning",
  "case-studies-operations-workspace": "workspace",
  "case-studies": "cases",
  "contact": "contact",
  "cookies": "cookies",
  "cpanel-features": "cpanel",
  "domains": "domains",
  "faq": "faq",
  "hosting-migration": "migrate",
  "insights-ai-with-purpose": "purpose",
  "insights-designing-for-clarity": "clarity",
  "insights-modernisation-in-steps": "modern",
  "insights": "blog",
  "it-software-solutions": "software",
  "login": "account",
  "portfolio": "portfolio",
  "pricing": "pricing",
  "privacy": "privacy",
  "refund-cancellation": "refunds",
  "seo-digital-marketing": "growth",
  "terms": "terms",
  "web-design-dynamic-website-design": "web#dynamic",
  "web-design-ecommerce-website-design": "web#ecommerce",
  "web-design-static-website-design": "web#static",
  "web-design": "web",
  "web-development": "web#development",
  "web-hosting": "host"
}
