import {intro,section,btn,href,featuresGrid} from '../ui.mjs'

const articles=[
  ['start','Getting started','How do I launch my first website?',
    'Open Client Dashboard → Setup. Check the payment and hosting status for the correct domain. Prepare a backup before replacing any files.',
    'Upload the website or install WordPress. Connect DNS, verify HTTPS, then test pages and forms on mobile before confirming launch.'],
  ['hosting','Hosting','How do I open cPanel?',
    'Choose Hosting and open your plan. Check that the service is active and the renewal is current. Choose Open cPanel or the secure session option if available.',
    'Use your provider login or reset it on the trusted panel page. Never send a password, one-time code or session URL to support.'],
  ['domain','Domains','How do I change nameservers?',
    'Copy the existing DNS zone, including mail and verification records. Prepare matching records at the new DNS provider before switching.',
    'Find the target nameservers in Setup. Update the delegation with the registrar or request Change nameservers. Use Check now to compare resolver results.'],
  ['wordpress','WordPress','How do I install WordPress or investigate an error?',
    'In cPanel, verify the document root and check whether an installation already exists. Use WordPress Manager if provided. Choose HTTPS and the correct directory.',
    'If a page fails, record the error time and affected URL. Check the error log and test changes on a staging copy. Back up before changing plugins.'],
  ['email','Business email','How do I connect a mailbox to my phone?',
    'In cPanel, open Email Accounts → Connect Devices. Use the secure incoming and outgoing server names and ports shown for your mailbox.',
    'Enter the full email address as the username. Send a test message in both directions. If email is hosted elsewhere, preserve your existing MX records.'],
  ['ssl','SSL','Why is HTTPS showing a warning?',
    'Check the domain spelling and DNS target. Open SSL/TLS Status in cPanel and confirm the certificate covers the exact hostname and is in date.',
    'Run AutoSSL if enabled. Test the live site again. If a warning persists, share the hostname and warning text with support. Never bypass a browser warning.'],
  ['billing','Billing','How do I renew a service and download an invoice?',
    'Open Renewals, check the service, amount and due date, then pay through PayU. For a pending payment, use Check payment before attempting another payment.',
    'Open Invoices for the paid record and choose Download PDF. Request a billing review from the order if the amount looks wrong.'],
  ['migration','Migration','How do I move a website without losing mail?',
    'Keep the old host active. Back up files, databases, mail and DNS records. Open Websites in the client dashboard and agree on a final content-sync window.',
    'Test the new copy, HTTPS, email and forms before changing DNS. Keep the old copy available until DNS changes have settled and backups are confirmed.'],
  ['security','Security','How do I protect my account?',
    'In Profile, enable the authenticator if available. Enter the setup key in your authenticator app and verify the six-digit code. Store the recovery key privately.',
    'Review active sessions and sign out unfamiliar devices. If you suspect misuse, change the password and contact support through a trusted channel.']
]
export function help(){
  return intro('help','Find answers. |Keep moving.','Search setup, billing and troubleshooting guides. Each guide links to support for your own service.',true,
    btn('client','Client Dashboard')+btn('status','Service status','outline'))+
    section('Help centre','What do you need help with?',`<div class="vhGuides"><label>Search articles<input type="search" id="helpQuery" placeholder="Try DNS, WordPress or invoices"></label>
    <p role="status" id="helpCount"></p>
    ${articles.map(([id,category,title,first,second],i)=>`<details id="guide-${id}" data-guide="${id}"><summary><small>${category}</small>${title}</summary>
      <p>${first}</p><p>${second}</p><div class="actions">${href('client?help='+id,'Open a support ticket','link')}
        <a href="#guide-${articles[(i+1)%articles.length][0]}" class="link">Next · ${articles[(i+1)%articles.length][1]}</a></div>
      <div class="actions">Was this helpful? <button class="link" data-vote="yes">Yes</button><button class="link" data-vote="no">No</button><span role="status"></span></div></details>`).join('')}
    </div>`)
}
export function status(){
  return intro('status','Service |status.','Operator updates on hosting, domains, payments, email and scheduled maintenance. Check the update time before making changes.',true,
    btn('help','Troubleshooting guides')+btn('client?help=start','Contact support','outline'))+
    section('Service reports','Latest updates','<div class="vhGuides" id="serviceStatus" role="status">Checking for published updates…</div>')+
    section('Incident history','Maintenance and resolutions','<div class="vhGuides" id="serviceHistory"></div>')
}
export function assurance(){
  return intro('assurance','Before you |order.','Check what is included, what renews and where to find help after purchase.',true,
    btn('pricing','Compare prices')+btn('status','Service status','outline'))+
    section('Buying guide','From payment to launch',featuresGrid([
      ['ReceiptText','Check the full invoice','Compare the amount due today with the next hosting invoice. Domain registration and renewal have separate terms.','pricing','Compare plans'],
      ['ShieldCheck','Pay through PayU','Enter payment credentials only on the payment provider’s page. Check a pending order before retrying.','refunds','Refund process'],
      ['Server','Confirm activation','Hosting starts after payment and account checks. A domain you already own may need a DNS verification record.','help#guide-start','Setup guide'],
      ['ArrowRightLeft','Plan a migration','Keep existing hosting and mail active until the new copy has been checked. Agree on a switch time with support.','migrate','Migration steps']
    ]))+
    section('Service information','Support and customer experience','<div class="vhGuides" id="verifiedStories" role="status">Checking published service information…</div>'+
      '<p class="center">'+href('about#approach','How Veehoster plans, builds and supports your website','link')+'</p>')+
    section('Catalogue','Additional services','<div class="vhGuides" id="publishedOffers"></div>')
}

const paths=[
  ['websiteplanner','Plan a new website','PanelsTopLeft'],['host','Host my website','Server'],
  ['domains','Find a domain','Globe'],['migrate','Move my website','ArrowRightLeft'],
  ['maintenance','Maintain my site','ShieldCheck'],['growth','Reach more customers','ChartNoAxesCombined'],
  ['help','Get support','Headset']
]
export function serviceFinder(k){
  if(k==='home')return `<nav class="serviceLinks wrap" aria-label="More services">
    ${paths.slice(2).filter(([key])=>key!=='migrate').map(([key,label,icon])=>href(key,'[i:'+icon+'] '+label,'link','data-goal="'+key+'"')).join('')}
    ${href('hub','[i:ScanLine] Website audit','link')}<p id="recentGoal" hidden></p></nav>`
  if(!['home','assurance','migrate','host','help'].includes(k))return ''
  const links=['home','assurance'].includes(k)?paths:[
    ['managed','Explore managed hosting','Server'],['maintenance','Choose website care','ShieldCheck'],
    k==='migrate'?['hub','Check migration readiness','ArrowRightLeft']:['migrate','Plan a migration','ArrowRightLeft']]
  return `<section class="landDirectory wrap"><div><h2>What would you like to do?</h2>
    ${href('assurance#publishedOffers','Service catalogue','link')}</div>
    <nav aria-label="Service goals">${links.map(([key,label,icon])=>href(key,'[i:'+icon+']<span>'+label+'</span>[i:ArrowUpRight]','landDirectoryItem','data-goal="'+key+'"')).join('')}</nav>
    <p id="recentGoal" hidden></p></section>`
}
export function managed(){
  return intro('managed','Managed hosting |for your website.','Choose hosting resources first. Agree who will handle updates, backups and technical issues before adding managed support.',true,
    btn('pricing','Compare plans')+btn('migrate','Move an existing site','outline'))+
    section('Service scope','Who looks after what?',featuresGrid([
      ['Server','Hosting resources','Count sites and mailboxes, measure storage and confirm application requirements before selecting a plan.','host','Check hosting options'],
      ['ShieldCheck','Monitoring with permission','A site needs ownership review and your consent before connected monitoring can start. Check the latest report time in Websites.','client','View my websites'],
      ['CircleCheck','Updates and recovery','Agree on the update window, backup retention, restore responsibilities and costs separately.','maintenance','Review maintenance'],
      ['MessagesSquare','Confirm the service','Send your site count, support needs and migration deadline. Leave out passwords and private keys.','contact','Discuss managed hosting']
    ]))
}
export function maintenance(){
  return intro('maintenance','Website maintenance |with a recovery plan.','Agree on update frequency, responsibilities and a rollback plan before changing a working site.',true,
    btn('contact','Discuss website care')+btn('assurance#publishedOffers','Check service options','outline'))+
    section('Website care','Before, during and after an update',featuresGrid([
      ['BookOpen','Set the scope','List the pages, forms and integrations to check. Confirm which content edits and software licences are covered.','assurance','Review service terms'],
      ['ShieldCheck','Prepare a restore point','Confirm the most recent recoverable copy and test it separately before the maintenance window.','help','Read the guides'],
      ['CircleCheck','Test the changes','Check mobile navigation, HTTPS, enquiry forms and checkout using test records. Agree when to roll back.','status','Check service status'],
      ['MessagesSquare','Review the handover','Review the maintenance record and report issues against the affected service from your dashboard.','client','Open my account']
    ]))
}
