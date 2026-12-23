import {head, ask, href, split, checks, btn, e, icon, picks} from '../ui.mjs'
import {extensions, sectors} from '../config.mjs'

export function nameGuide(){
 const suffixes=[
  ['Globe','General use','A familiar choice if customers could come from several countries.'],
  ['MapPin','India','A short ending that makes an Indian focus clear.'],
  ['Store','Indian businesses','Worth considering when the shorter .in name is taken.'],
  ['HeartHandshake','Communities','A familiar ending for associations and community projects.'],
  ['Network','Technology','Often used for networks, tools and technology services.']
 ]
 return `<section class="wrap suffixGuide" aria-labelledby="suffixHeading">
  <h2 id="suffixHeading">Which ending fits your name?</h2>
  <div class="suffixRow">${suffixes.map(([id,role,help],i)=>`<button data-suffix="${i}" aria-pressed="${i===0}">${icon(id)}<b>${extensions[i]}</b><span>${role}</span></button>`).join('')}</div>
  <div class="suffixTip">${suffixes.map(([,,tip],i)=>`<p ${i?'hidden':''}>${tip}</p>`).join('')}<p hidden>Choose an ending above to see when to use it.</p>${btn('#domains','[i:Search]<span>Try .com</span>','outline')}</div>
 </section>`
}

export function presets(){
 return `<section class="wrap workload">
 <div>${head('Starting configurations','Start with a workload.','Choose a starting point, then adjust your server request. Actual capacity depends on your software and traffic.')}</div>
 <div class="machines">${[['Terminal','Development','2 vCPU · 4 GB · 80 GB'],['AppWindow','Business app','4 vCPU · 8 GB · 160 GB'],['Database','Large database','8+ vCPU · 16+ GB · 320+ GB']].map(([symbol,name,detail],i)=>`<button data-preset="${i+1}" aria-pressed="false">${icon(symbol)}<b>${name}</b><span>${detail}</span>[i:CircleCheck]</button>`).join('')}</div>
 <div class="machineFoot"><p id="presetText" role="status">You can also leave the resource choices open for a recommendation.</p>${btn('#planner','[i:SlidersHorizontal] Review configuration','outline')}</div>
 </section>`
}

export function mailPreview(){
 return split(head('Business email','Put your name on every inbox.','Enter your domain to preview addresses for your team. Tell us which inboxes need more than one person to reply.')+
 `<div class="fields margin"><label class="full">Business domain<input id="mailHost" inputmode="url" autocomplete="off" maxlength="120" autocapitalize="off" spellcheck="false" aria-describedby="mailHint"></label></div><p id="mailHint" class="note" role="status">Addresses are a preview. No inbox will be created.</p>`,
 `<div class="inboxes">${[['Mail','hello','Enquiries'],['Headset','support','Support'],['Receipt','billing','Accounts']].map(([i,n,t])=>`<div>${icon(i)}<b data-inbox="${n}">${n}@</b><span>${t}</span></div>`).join('')}</div>`,'mailPreview')
}

export function softwareMap(){
 const tasks=[
  ['Inbox','New enquiry','Create a lead with a source and a named owner.','Sales adviser'],
  ['ClipboardCheck','Review','Record the request, budget and next conversation.','Account lead'],
  ['PackageCheck','Delivery','Hand over the agreed scope and flag missing inputs.','Delivery team'],
  ['Headset','Follow-up','Log questions against the original brief and agree the next step.','Client support']
 ]
 return `<section class="handover block dark"><div class="wrap">${head('Inside a customer portal','Follow one request across a team.','Select a handover to see what the next person needs.')}
  <div class="mapFlow" role="group" aria-label="Request stage">${tasks.map(([i,name],n)=>`<button data-stage="${n}" aria-pressed="${n===0}">${icon(i)}${name}</button>`).join('')}</div>
  <div class="mapResult" aria-live="polite">${tasks.map(([,,body,name],n)=>`<div ${n?'hidden':''}><h3>${name}</h3><p>${body}</p></div>`).join('')}</div>
 </div></section>`
}

export function searchPreview(){
 return split(head('Search preview','Would you open this result?','Write a title that names the service. Add a short description that explains who you help. Search engines may display different wording.')+
 `<div class="fields margin">
 <label class="full">Page title<input id="seoTitle" maxlength="110" autocomplete="off"></label>
 <label class="full">Description<textarea rows="3" id="seoCopy" maxlength="240"></textarea></label>
 </div>`,`<div class="snippet"><div>[i:Globe] <b>Your website</b></div><h3>${e('Start with your service and location')}</h3><p>Describe what makes your service useful and give visitors a reason to learn more.</p></div><p class="note" id="searchCount">0 title characters · 0 description characters</p>${ask('growth','Discuss this search result','outline margin')}`,'searchPreview','listing')
}

export function colourLab(){
 return split(head('Brand colours','Find a palette for your name.','Try a name on a digital business card. Pick a colour direction and include it in your brief.')+
 `<div class="fields margin"><label class="full">Business name<input id="brandName" maxlength="38" autocomplete="organization"></label></div>
 <div class="swatches" role="group" aria-label="Colour palette">${['Ocean','Forest','Plum','Sunset'].map((name,i)=>`<button class="tone${i}" data-colour="${i}" aria-pressed="${!i}"><span></span>${name}</button>`).join('')}</div>
 ${ask('branding','Discuss this direction','outline margin','I like the Ocean palette.')}`,
 `<div class="brandBoard tone0"><div class="businessCard">[i:Layers]<strong>Your business</strong><span>Ocean</span></div><div class="brandColours"><i></i><i></i><i></i></div></div>`,'colourLab')
}

export function taskTime(){
 return split(head('Workload calculator','What does a repeat task cost in time?','Use your own estimates for one task. This measures time spent today. It doesn’t predict how much automation will save.')+
 `<div class="fields margin"><label>Tasks per week<input type="number" id="volume" min="1" max="100000" step="1" inputmode="numeric"></label><label>Minutes per task<input type="number" id="duration" min="1" max="1440" step="1" inputmode="numeric"></label></div>`,
 `<div class="timeFace">[i:Timer]<output for="volume duration" id="timeTotal">Enter both values</output><p>Current weekly workload</p>${ask('ai','Review this task','white margin')}</div>`,'taskTime')
}

export function industryNav(){
 return `<div class="wrap industriesNav" id="industryList"><div class="sectorNav">${head('Industry directory','Start with your sector.','Jump to a website, workflow and marketing idea for your business.')}
 <nav aria-label="Choose an industry">${sectors.map(([name],i)=>`<a href="#guide" data-sector-index="${i}">${icon(['Stethoscope','Dumbbell','House','ShoppingBag','Coffee','Building2','Factory','Armchair','Plane','Camera','BriefcaseBusiness'][i])}${name}</a>`).join('')}</nav>
 </div></div>`
}

export function introNotes(){
 const notes=[
 'I know a business looking for website help. Before making an introduction, I’d like to understand your referral terms and the best way to get permission.',
 'I’d like to help develop new business. Could we discuss who handles discovery, prepares proposals and follows up with customers?',
 'I run an agency and need support for a client project. Could we review delivery responsibilities, file handover and how feedback will be managed?',
 'I’d like to explore delivery under my brand. Could we agree on communication, confidentiality, file ownership and the review process?']
 return `<div class="starterNote"><button class="link" id="startNote" type="button" aria-expanded="false" aria-controls="noteDraft">[i:PenLine] Help me start my introduction</button>
 <div id="noteDraft" hidden>${notes.map((note,i)=>`<p ${i?'hidden':''}>${note}</p>`).join('')}<button type="button" id="addNote" class="link">[i:Plus] Add to introduction</button></div></div>`
}

export function handoff(){
 return `<section class="wrap handoff block"><div>${head('Working with us','Prepare for the handover.','Agree on ownership at the start, then use this list when you review the finished site.')}
 <button id="downloadHandoff" class="btn outline margin">[i:Download] Download checklist</button></div>
 ${checks(['Domain registration, renewal dates and account owner','Hosting access and a tested recovery process','Editable design files, licences and image rights','Instructions for content updates and enquiry routing','Agreed maintenance scope and support contacts'])}</section>`
}

export function brandRoutes(){
 return `<section class="block wrap brandRoutes"><div>${head('Choose a starting point','What should visitors be able to do?')}</div>
 <div>${[['Visit a school','edu','CalendarDays'],['Compare programmes','edu','BookOpen'],['Join a volunteer team','impact','Users'],['Support a community project','impact','HeartHandshake']].map(([name,k,i])=>href(k+'#planner',icon(i)+name+'<span>'+(k==='edu'?'EduWebs':'ImpactWebs')+'</span>','routeLink')).join('')}</div></section>`
}

export function tour(){
 return `<section class="tour wrap"><div>${head('Guided tour','What would you like to see?','Choose a focus, then request a walkthrough of a project below.')}</div>${picks('Tour focus',['Navigation','Mobile design','Enquiry flow'],'tour')}</section>`
}

export function caseViews(){
 return `<section class="caseView wrap"><div class="viewIntro">${head('Responsive design','One homepage, two ways to explore.','Switch screens to see how the message, actions and domain search stay within reach.')}${picks('Device',['Desktop','Phone'],'device')}</div>
 <div class="viewWindow"><img id="caseCapture" src="assets/Veehoster-Homepage.jpg" alt="Veehoster desktop homepage" width="1348" height="926" loading="lazy"></div></section>`
}

export function pitch(){
 return `<section class="pitch wrap"><div>${head('Portfolio introduction','Share your work.','Describe the part you owned, a decision you made and how you checked the work. Use a shareable link and leave out confidential details.')}</div>
 <div class="fields"><label class="full">Public portfolio URL (optional)<input type="url" id="workURL" maxlength="250" inputmode="url" aria-describedby="workError"><span class="invalid" id="workError" role="alert"></span></label>
 <label class="full">Your contribution<textarea id="contribution" rows="3" maxlength="500"></textarea></label>
 <button type="button" class="btn primary full" id="pitchNow">[i:Send] Prepare my introduction</button></div></section>`
}

export function contactShortcuts(){
 return `<div class="quickTopics"><p>Choose a topic to get started</p><div>${[['web','Website','PanelsTopLeft'],['host','Hosting','Server'],['support','Support','Headset'],['partners','Partners','Handshake']].map(([k,n,i])=>`<button data-topic="${k}" aria-pressed="false">${icon(i)}${n}</button>`).join('')}</div></div>`
}

export function readingPaths(entries){
 return `<nav class="readingPaths wrap" aria-label="Reading paths">${entries.map(([id,cat,q],i)=>`<a href="${({clarity:"~clarity",modernisation:"~modern",purpose:"~purpose"})[id] || "#"+id}"><span>${icon(['Rocket','CalendarDays','GraduationCap','PanelsTopLeft','Workflow','Bot'][i])} ${cat}</span><strong>${['Plan your launch','Prepare for renewals','Open admissions','Simplify a page','Upgrade in stages','Review AI tasks'][i]}</strong><small>Read the guide ${icon('BookOpen')}</small></a>`).join('')}</nav>`
}

export function faqTags(){
 return `<div class="faqTags" role="group" aria-label="Common searches"><strong>Quick searches</strong>${['Migration','Partners','Renewals','Existing domain'].map(q=>`<button data-find="${e(q)}">[i:Search]${e(q)}</button>`).join('')}</div>`
}

export function community(k){
 const edu=k==='edu'
 const tasks=edu?[
  ['Find a programme','List the age group, timings, learning approach and admission requirements in one place.'],
  ['Plan a campus visit','Show directions, visiting hours and a way to ask for a suitable time.'],
  ['Apply for admission','Publish a current document list, deadlines and the contact for admissions questions.']
 ]:[
  ['Volunteer','Explain the role, time commitment, location and who will coordinate the first visit.'],
  ['Sponsor a project','Publish the project goal, budget categories and how updates will be shared.'],
  ['Offer materials','List current needs and arrange a collection or drop-off before accepting items.']
 ]
 return `<section class="block community wrap"><div>${head(edu?'Admissions journey':'Community involvement',edu?'Walk through a parent’s first visit.':'Give supporters a practical way to help.',edu?'Explore the steps a family takes before applying.':'Choose a contribution to see what your website should explain.')}</div>
 <div class="journeySteps">${tasks.map(([name,detail],i)=>`<details ${!i?'open':''} name="journey"><summary>${icon((edu?['BookOpen','MapPin','GraduationCap']:['Users','Heart','Package'])[i])}${name}[i:Plus]</summary><p>${detail}</p>${ask(k,edu?'Discuss admissions':'Discuss this contribution','link',name+' · '+detail)}</details>`).join('')}</div></section>`
}
