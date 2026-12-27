import {applications} from '../components/applications.mjs'
import { industryDirectory } from './industry-sites.mjs'
import {serviceCatalogue} from '../components/catalogue.mjs'
import {launchFAQ,renewal,migration,disk,inboxRoles} from '../components/tools.mjs'
import {domainSearch as domain} from '../components/search.mjs'
import {nameGuide,presets,mailPreview} from '../components/experiences.mjs'
import {pricing} from '../pricing.mjs'
import {guides} from '../components/cpanel-tools.mjs'
import {cpanelScene} from '../components/referral-scenes.mjs'
import {intro,btn,href,summaryButton,section,split,head,featuresGrid,checks,steps,guide,builder,common} from '../ui.mjs'

// Each route keeps its state while visitors switch between tasks.
function visitorDesk(){
 const options=[
   ['Globe','Domain search','domains'],
   ['ArrowLeftRight','Move a website','relocate'],
   ['ScanLine','Website audit','checkup'],
   ['Headset','Get support','assistance']
 ]
 const compact={domains:'Domains',relocate:'Move site',checkup:'Audit',assistance:'Help'}
 const tab=([ico,title,id],i)=>`<button type="button" id="open-${id}" aria-pressed="${!i}" aria-controls="${id}" data-desk-task="${id}" aria-label="${title}">[i:${ico}] <span>${title}</span><span class="shortTask">${compact[id]}</span></button>`
 const panel=(id,title,detail,links)=>`<section id="${id}" class="deskTask" aria-labelledby="open-${id}" hidden>
   <div><h2>${title}</h2><p>${detail}</p></div><div class="actions">${links}</div></section>`
 return `<div class="visitorDesk wrap">
   <div class="taskChoices" role="group" aria-label="Website tools">${tab(options[0],0)}<a data-goal="host" href="#hosting" data-show-hosting aria-label="View hosting plans">[i:Server] <span>Hosting plans</span><span class="shortTask">Hosting</span></a>${options.slice(1).map((o,i)=>tab(o,i+1)).join('')}</div>
   ${domain(true)}
   ${panel('relocate','Keep your domain and move your website','Check what to back up and how to protect your email before switching hosts.',
      href('hub#migration','Assess my move','btn primary')+href('migrate','Migration guide','link','data-goal="migrate"'))}
   ${panel('checkup','Find improvements for your website','Review a saved page or answer a few questions about speed, accessibility and search visibility.',
      href('hub#audit','Start website audit','btn primary')+href('maintenance','Website care','link','data-goal="maintenance"'))}
   ${panel('assistance','How can we help?','Get help with your website, billing or account. Our team is available 24 hours a day.',
      href('help','Help centre','btn primary','data-goal="help"')+href('contact?service=support','Contact support','link'))}
   </div>`
}
export function home(){
 return `<section class="atrium" data-scene="home">
    <img src="assets/atrium.webp" alt="" width="1983" height="793" fetchpriority="high">
    <div class="wrap">
      <h1>Web apps &amp; websites<br><span>for every <em>industry.<svg viewBox="0 0 270 13" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 10Q123 -4 267 7"/></svg></em></span></h1>
      <p>One team for custom software, web design, domains, hosting and digital marketing. Here for you 24/7.</p>
      <div class="actions"><a class="btn primary" href="#applications">Explore web apps</a>${href('websiteplanner','Plan a website','btn outline','data-goal="websiteplanner"')}</div>
    </div>
  </section>
  ${visitorDesk()}
  ${applications()}
  ${serviceCatalogue()}
  <section class="studioStories wrap" id="portfolio">
    <img loading="lazy" width="900" height="600" alt="Designers working together in the studio" src="assets/studio-2.webp">
    <div>${head('Industry expertise','A website built around your customers.','Help parents arrange a campus visit, diners reserve a table or shoppers track an order. Choose your industry to see suggested pages, features and pricing.')}
    <div class="actions">${btn('#industryWebsites','Explore websites')}${href('portfolio','Our work','link')}</div></div>
  </section>
  ${industryDirectory(true)}
  ${pricing('home')}
  ${launchFAQ()}`
}
export function domains(){
 return intro('domains','Find a domain |for your business.','Compare domain names, connect an address you already own or add a renewal reminder to your calendar.',true,btn('#domains','Search domains')+btn('transfer','Transfer a domain','outline'),'dark depth overlap')+domain()+`<div class="wrap hubInvite">Need a name? ${href('hub#names','Explore domain ideas','link')}</div>`+nameGuide()+
 section('Registration and renewal','What goes into a domain quote?',featuresGrid([
 ['Tag','Registration','Ask for the initial term, registration fee and taxes. Registration is complete when the registrar confirms it.'],
 ['CalendarClock','Renewal','Compare the next term with today’s quote. Set reminders well before expiry and keep your contact email current.'],
 ['ArrowLeftRight','Transfer','Check eligibility, expiry and your current DNS records before moving. Request a transfer quote separately.']
 ]))+
 split(head('Domain ownership','Keep control of your name.','Use your organisation’s details for the registrant and a recovery address you can access independently of the domain.')+href('host','Find hosting for your site','link'),checks(['Nameservers tell the internet where to find your DNS records.','DNS records connect the name to your website and mail provider.','Hosting stores the application or files that visitors see.']),'tint')+
 renewal()+
 common('Planning a domain purchase',[['Can I check availability here?','Search a name to see its status. Add an available name to your cart and choose a term. We verify availability, price and your approval before registration.'],['Can I keep my current registrar?','Yes. You can usually point your existing DNS records to a new hosting provider. Check email settings before making changes.'],['Which extension should I choose?','Consider .in for an Indian audience and .com for broader recognition. Choose a name people can spell after hearing it once.']])
}
function platform(){
const panels=[
 ['Mail','Email','mail','Create a mailbox for your domain and find the settings to connect it to your phone. Keep your current MX records if another provider handles mail.'],
 ['FolderOpen','Files','files','Find the folder that serves your domain before uploading a new site. Keep a local copy of any files you replace.'],
 ['Globe','DNS','dns','Look up the records for your website and email. Check where your nameservers point before making a change.'],
 ['Database','Databases','database','Set up a database for your application, assign its own user and test the connection before launch.'],
 ['History','Backups','backups','Download a copy of your home directory and databases. Check which restore options are available on your account.'],
 ['LockKeyhole','SSL','ssl','Check that your certificate protects both the main domain and its www address before redirecting visitors to HTTPS.'],
 ['PanelsTopLeft','WordPress','wordpress','Review plugin and theme updates in WordPress Toolkit where available. Test changes on a staging copy.'],
 ['ChartColumn','Metrics','metrics','Investigate slow pages by comparing the time of a problem with the resource usage and error logs in your account.']
]
return `<section class="stackFacts"><div class="wrap">${[['2 CPU','per cPanel account'],['4 GB','RAM per account'],['50','entry processes'],['6 hours','between scheduled backups']].map(([a,b])=>`<div><strong>${a}</strong><span>${b}</span></div>`).join('')}</div><p>Premium platform specifications. Entry processes measure concurrent requests. Confirm your plan’s resource limits and backup retention before ordering.</p></section>
<section class="block tint" id="cpanel"><div class="wrap split">
<figure class="exhibit" data-active="0">${cpanelScene(panels)}</figure>
<div>${head('Explore cPanel','Your everyday website tools.')}
<div class="cpChoices" role="group" aria-label="Explore hosting tools">${panels.map(([i,t],j)=>`<button data-cp="${j}" aria-pressed="${j===0}">[i:${i}] ${t}</button>`).join('')}</div>
<div aria-live="polite" class="cpSummaries">${panels.map(([,t,key,p],j)=>`<div data-cp-copy ${j?'hidden':''}><p>${p}</p><div class="cpGuideLinks">${href('cpanel#cp-'+key,'[i:BookOpen] '+t+' guide','link')}${href('cpanel#tour','Browse all '+guides.length+' guides','link')}</div></div>`).join('')}</div>
</div></div></section>`+
 section('Platform features','What happens behind the scenes?',featuresGrid([
 ['ShieldCheck','Malware scanning','Imunify360 checks for suspicious files. Keep themes and plugins updated and act on alerts from your hosting team.'],
 ['PanelsTopLeft','WordPress Toolkit','Manage updates and review installations in one place. Test major changes on a copy before touching the live site.'],
 ['GitBranch','Developer tools','Plan your deployment with Git, Composer and SSH. Confirm access and runtime versions before moving an application.']]))
}
export function host(){
 return intro('host','Web hosting for |growing businesses.','Start with one website or manage several. Compare storage, business email and renewal costs before you choose.',true,btn('#hosting','Compare hosting plans')+btn('migrate','Move a website','outline'))+pricing('host')+platform()+
 '<!--SELECT-HOST-->'+
 section('Migration and care','Bring your existing site with you.',featuresGrid([
 ['ArchiveRestore','Plan the move','List your websites, databases and mailboxes. Agree on who takes a backup and tests the copy before DNS changes.'],
 ['PanelLeft','Your control panel','Manage files, databases and domain mappings. Check your account limits before moving.'],
 ['Headset','After the switch','Test forms, mail delivery and redirects. Share your domain and symptoms when requesting help.','contact?service=support','Contact support']
 ]),'tint','migration')+
 migration()+
 common('Hosting questions',[['Does hosting include a domain?','Registration and hosting cover different services. We’ll list each cost and renewal separately.'],['How much storage do I need?','Start with your current disk use, include email if stored together and allow room for new content.'],['Can I move to a VPS?','Yes, after reviewing application compatibility, server management and the migration plan.']])
}
export function vps(){
 return intro('vps','A server sized for |your workload.','Plan compute, storage and operational support for the applications your business depends on.',true,btn('#planner','Configure your server')+btn('#guide','Compare options','ghost'),'dark depth')+
 guide('vps','Choose a starting point.','Primary workload',[
 ['Developer environment','Linux VPS','For teams comfortable managing the OS, updates and monitoring themselves.'],
 ['Production business app','Managed VPS','Agree who handles patching, monitoring and incident response before launch.'],
 ['Variable campaign traffic','Cloud hosting','Plan capacity for traffic peaks and ask how billing changes when demand falls.'],
 ['Resource-intensive databases','Dedicated server','Discuss sustained CPU load, storage performance and physical isolation.']
 ],'Discuss workload','plain')+
 presets()+disk()+
 builder('vps','What will your server need?','Save your preferred configuration. We’ll confirm the available combinations, locations and licence fees.',[
 ['CPU','Recommend for me|2 vCPU|4 vCPU|8+ vCPU'],['RAM','Recommend for me|4 GB|8 GB|16+ GB'],['Storage','Recommend for me|80 GB|160 GB|320+ GB'],['Location preference','India|Asia Pacific|Europe|United States|Flexible'],['Operating system','Linux|Windows|Advise me'],['Management','Managed|Self-managed|Compare both'],['Control panel','No preference|cPanel|Plesk|None']
 ],'Review server request',['Off-server backups','Monitoring','Migration'])+
 common('Before provisioning',[['Managed or self-managed?','On a self-managed server your team operates the system. For managed work, agree the exact service window, patching and escalation responsibilities in writing.'],['What costs are separate?','Ask about control-panel and OS licences, backup space, data transfer, monitoring and initial migration.'],['How should we plan migration?','Outline dependencies, create a recoverable copy, test application behaviour in the new environment and schedule a cutover with a rollback option.']])
}
export function email(){
 return intro('email','Business email. |A safer website.','Give your team a business address and plan the day-to-day care of your website.',true,btn('#planner','Plan business email')+btn('#checklist','Website checklist','outline'))+
 mailPreview()+inboxRoles()+
 builder('email','Set up your team.','Plan mailbox counts, migration and domain settings. Keep the old inboxes accessible until you’ve checked the transfer.',[['Mailboxes','1 to 5|6 to 20|21 to 50|More than 50'],['Domain','Already owned|Need a domain'],['Existing email','New setup|Move mail and contacts|Keep current mail'],['Storage per user','Advise me|Up to 10 GB|10 to 50 GB|More than 50 GB']],'Review email needs')+
 split(head('Website care','Check your maintenance routine.','Mark the steps you have completed. Download a list of the checks still to do.')+summaryButton('Download checklist','primary','Maintenance review'),`<div id="care">${['Check SSL expiry and HTTPS redirects','Review administrator access','Schedule application updates','Check for malware and unusual changes','Test backup recovery'].map(t=>'<label><input type="checkbox"> '+t+'</label>').join('')}<progress max="5" value="0" aria-label="Checks complete"></progress><output>0 of 5 complete</output></div>`,'health','checklist')+
 common('Mail and maintenance',[['Will a domain alone create an inbox?','No. A mail service hosts your messages. Domain records route incoming mail to that service.'],['Does SSL cover all site security?','HTTPS protects a connection in transit. You’ll still need application updates, access management and tested recovery procedures.']])
}
