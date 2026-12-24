import { common, href } from '../ui.mjs'
import { vignette } from '../components/hero-art.mjs'
import { auditChecks, moveFields, timelines } from '../scripts/hub-model.mjs'

const picker = (label, id, options) => `<label>${label}<select id="${id}">${options.map(x=>`<option>${x}</option>`).join('')}</select></label>`
const tools = [
  ['audit','ScanLine','Website audit','Find page improvements'],
  ['migration','ArrowLeftRight','Hosting migration','Check your readiness'],
  ['names','Globe','Domain ideas','Shortlist a name'],
]
export function hub() {
  return `<section id="toolkit"><div class="wrap">
    <div class="kitIntro"><div><p class="eyebrow">Website Toolkit</p>
      <h1>What does your <span>website need?</span></h1>
      <p class="lead">Check a page, plan a hosting move or find a domain. Pick any tool to start your action plan.</p>
    </div>${vignette('hub','ScanLine')}</div>
    <nav aria-label="Website tools" class="kitNav">${tools.map(([id,icon,title,subtitle],i)=>`
      <a id="${id}" href="#${id}" aria-controls="kit-${id}" ${i?'':'aria-current="true"'}><span>[i:${icon}]</span><strong>${title}</strong><small>${subtitle}</small></a>`).join('')}</nav>
    <div class="kitGrid">
      <div class="kitCard">
        <div id="kit-audit" class="kitPanel">
          <h2>How well does your page work?</h2>
          <p>Choose a guided review or check the HTML of a page you own.</p>
          <div class="kitSwitch"><button aria-pressed="true">[i:ListChecks] Guided review</button><button aria-pressed="false">[i:FileCode] HTML file</button></div>
          <form id="kitQuiz">
            <p>Choose Yes if you’re sure, or Review if the answer is no or you need to check.</p>
            ${auditChecks.map(([,q],i)=>`<fieldset><legend>${q}</legend>${['Yes','Review'].map((label,n)=>`<label><input type="radio" name="q${i}" value="${1-n}" required><span>${label}</span></label>`).join('')}</fieldset>`).join('')}
            <button class="btn primary">[i:ScanLine] See audit results</button>
          </form>
          <form id="kitFile" hidden>
            <label>Saved page (.html or .htm, up to 1 MB)<input id="kitSource" required type="file" accept=".html,.htm,text/html"></label>
            <p>The file stays in your browser. This checks markup without running scripts or visiting the website.</p>
            <button class="btn primary">[i:ScanLine] Check HTML</button>
            <p role="alert"></p>
          </form>
          <div id="kitAuditResult" class="kitResult" tabindex="-1" hidden></div>
          ${href('websiteplanner','Plan a new website','link')}
        </div>
        <div id="kit-migration" class="kitPanel" hidden>
          <h2>Can you move your hosting?</h2>
          <p>Tell us about your setup. Leave passwords and account details out.</p>
          <form id="kitMove">
            <div class="fields">${moveFields.map(([label,...options],i)=>picker(label,'moveField'+i,options)).join('')}</div>
            <button class="btn primary">[i:ListChecks] Assess my move</button>
          </form>
          <div id="kitMoveResult" class="kitResult" tabindex="-1" hidden></div>
          ${href('migrate','Read the migration guide','link')}
        </div>
        <div id="kit-names" class="kitPanel" hidden>
          <h2>Find a name people remember</h2>
          <p>Start with your brand. Add a city or speciality to find more specific names.</p>
          <form id="kitBrand">
            <div class="fields"><label>Brand name<input required maxlength="50" placeholder="Lotus Studio" id="kitName"></label>
            <label>City or speciality (optional)<input maxlength="24" placeholder="Hyderabad" id="kitPlace"></label>
            ${picker('Audience','kitMarket',['India','Global','Online store','Organisation'])}</div>
            <button class="btn primary">[i:Sparkles] Suggest names</button>
            <p role="alert"></p>
          </form>
          <div id="kitSuggestions" class="kitResult" tabindex="-1" hidden>
            <h3>Save up to three ideas</h3><p>Suggestions only. Confirm availability and prices with a registrar.</p>
            <div></div>
          </div>
          ${href('domains','Explore domain services','link')}
        </div>
      </div>
      <aside class="kitCard" aria-label="Personal action plan" id="kitPlan">
        <h2>[i:ClipboardList] Your action plan</h2>
        <div aria-live="polite">${tools.map(([id,icon,title])=>`<div class="kitLine"><span>[i:${icon}] ${title}</span><strong id="status-${id}"></strong></div>`).join('')}</div>
        <p id="kitPrompt">Complete one check or save a domain to get your next step.</p>
        <div id="kitReady" hidden>
          <label class="formLabel" id="kitAddress" hidden>Current website (optional)<input id="kitSite" type="text" inputmode="url" maxlength="100" placeholder="example.in" autocomplete="off" aria-describedby="kitSiteError"></label>
          <p role="alert" id="kitSiteError"></p>
          <div class="fields">${picker('When do you need help?','kitTime',timelines)}</div>
          <button class="btn primary" id="kitContact">[i:MessageCircle] Review enquiry</button>
          <button class="link" id="kitCart" type="button">[i:ShoppingBag] Add to cart</button>
          <button class="link" id="kitSave">[i:Download] Download plan</button>
          <div id="kitReview" hidden>
            <h3>Details to share</h3><p id="kitBrief"></p>
            <button id="kitDraft" class="btn outline">[i:Mail] Open editable draft</button>
            <p id="kitMode" role="status"></p>
            <form id="kitSend" hidden>
              <label class="formLabel">Name<input name="name" minlength="2" maxlength="70" required></label>
              <label class="formLabel">Email<input name="email" type="email" maxlength="140" required></label>
              <label class="kitConsent"><input name="consent" type="checkbox" required> I agree to Veehoster storing these details and contacting me about this request.</label>
              <button class="btn primary">[i:Send] Send request</button>
              ${href('privacy','Privacy policy','link')}
            </form>
            <p role="status" id="kitReceipt"></p>
          </div>
        </div>
        <small>[i:LockKeyhole] Results stay here until you choose to share them. Download before leaving.</small>
      </aside>
    </div></div></section>` + common('Using your results',[
      ['What does the audit score mean?', 'Each of seven checks is worth one point. A guided score reflects your answers. A file check looks for markup in a saved page. Neither measures speed, search rankings or full accessibility.'],
      ['Will this move my website?', 'No. The assessment creates a checklist. Agree on the scope, timing, testing and rollback plan with your provider before making changes.'],
      ['Can I reserve a suggested domain?', 'Saving a name adds it to your plan for this visit. Registration needs a live availability check and confirmation from a registrar.'],
      ['What reaches Veehoster?', 'Review the summary first. A direct request shares your contact details and plan with the owner. A draft lets you edit the message before sending it yourself. Your page file is never included.'],
    ])
}
