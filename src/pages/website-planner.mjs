import { common, e, href, icon } from '../ui.mjs'
import { plannerData as model } from '../components/website-planner.mjs'

const radio = (name, index, contents, selected = false) =>
  `<label class="wpOption"><input type="radio" name="${name}" value="${index}" ${selected?'checked':''}><span>${contents}</span></label>`
const choice = (name, values) => `<div class="wpSegment">${values.map((v,i)=>radio(name,i,v,i===0)).join('')}</div>`
const select = (id, name, values) =>
  `<label>${name}<select id="${id}">${values.map(v=>`<option>${e(v)}</option>`).join('')}</select></label>`
const tick = (id, label) => `<label class="wpTick"><input type="checkbox" id="${id}"><span>${e(label)}</span></label>`
const next = (step, text) => `<button type="button" class="btn primary" data-wp-step="${step}">${text} [i:ArrowRight]</button>`
const back = step => `<button type="button" class="link" data-wp-step="${step}">[i:ArrowLeft] Back</button>`

function preview() {
  return `<aside class="wpVisual" aria-label="Industry recommendation">
    <div class="wpCanvas">
      <div class="wpWindow vx-scene" data-scene="websiteplanner" aria-hidden="true">
        <div class="wpBrowser"><i></i><i></i><i></i><span></span></div>
        <div class="wpScene">
          <div><small id="wpDemoName"></small><strong id="wpDemoHeading"></strong><span id="wpDemoAction"></span></div>
          <div class="wpEmblem">${model.industries.map(p=>icon(p.icon)).join('')}<b>[i:Check]</b></div>
        </div>
        <div class="wpDemoNav"><span></span><span></span><span></span></div>
      </div>
    </div>
    <div class="wpAdvice"><div class="wpLabel">[i:Lightbulb] Recommended for you</div>
      <h3 id="wpAction"></h3><p id="wpAdvice"></p>
      <ul id="wpSuggestions"></ul>
    </div>
  </aside>`
}

function profileStep() {
  return `<div class="wpGrid" data-wp-view>
    <div class="wpCard"><h2 tabindex="-1">Tell us about your project</h2><p class="wpPreset" id="wpPreset" hidden></p>
      <div class="fields wpProfile">
        ${select('wpSector','Industry',model.industries.map(x=>x.name))}
        <label>Business name <small>(optional)</small><input id="wpName" autocomplete="organization" maxlength="70" placeholder="Your organisation"></label>
      </div>
      <fieldset><legend>What should visitors do?</legend>
        <div class="wpGoals">${model.goals.map(([art,name],i)=>radio('purpose',i,icon(art)+e(name)+icon('CircleCheck'),i===1)).join('')}</div>
      </fieldset>
      <div class="fields wpProfile">${select('wpStage','Project type',['New website','Redesign an existing site'])}
      ${select('wpWhen','Preferred launch',['Flexible','Within a month','In 1–3 months','In 3–6 months','Later this year'])}</div>
      <div class="wpFoot"><span>[i:LockKeyhole] No sign-in needed</span>${next(1,'Configure package')}</div>
    </div>${preview()}
  </div>`
}

function packageStep() {
  return `<div class="wpGrid" data-wp-view hidden>
    <div class="wpCard">
      <h2 tabindex="-1">Configure your package</h2>
      <fieldset><legend>Website pages</legend><p id="wpPageHint"></p>
        <div id="wpPages" class="wpTicks">${tick('wpHome','Home')}${[0,1,2,3,4].map(i=>tick('wpPage'+i,'')).join('')}</div>
        <div class="wpPageTools"><button type="button" class="link" id="wpSingle">One page only</button>
        <button type="button" class="link" id="wpRestore">[i:RotateCcw] Suggested pages</button></div>
        <details class="wpCustom"><summary>[i:Plus] Add other pages</summary>
          <div class="fields"><label class="full">Page names, separated by commas
            <input id="wpCustomNames" type="text" maxlength="150" placeholder="Careers, News, Testimonials" aria-describedby="wpCustomHint wpCustomError">
          </label></div>
          <small id="wpCustomHint">Add up to six more pages. Projects over six pages need Commerce.</small>
          <p id="wpCustomError" role="alert"></p>
        </details>
      </fieldset>
      <fieldset><legend>Design plan</legend>
        <p id="wpWhy"></p><div class="wpTiers">${model.design.map((p,i)=>radio('designTier',i,
        `<strong>${p.name}</strong><small>${p.scope}</small><b></b><em></em>`)).join('')}</div>
        <p id="wpCare"></p>
      </fieldset>
      <div class="fields wpProfile">
        ${select('wpHost','Hosting',['Arrange my own',...model.hosting.slice(1).map(h=>h.name+' · '+h.storage)])}
        ${select('wpDomain','Domain name',['I own a domain','I need a new domain','Help me decide'])}
      </div>
      <fieldset><legend>Additional services</legend><p>We’ll price these separately after reviewing your requirements.</p>
        <div class="wpTicks" id="wpExtras">${tick('wpExtra','')}${tick('wpCopy','Copywriting')}${tick('wpMigrate','Content migration')}${tick('wpIdentity','Logo design')}</div>
      </fieldset>
      <div class="wpFoot">${back(0)}${next(2,'Review project')}</div>
    </div>
    <aside class="wpBill wpCard">
      <div class="wpLabel">[i:ReceiptText] Package estimate</div>
      <h3 id="wpBillTitle"></h3>
      <fieldset><legend class="visually">Billing cycle</legend>${choice('billing',['Annual','Monthly'])}</fieldset>
      <dl id="wpBillLines"></dl>
      <div class="wpTotal" aria-live="polite"><span id="wpTerm"></span><strong id="wpAmount"></strong><p id="wpYear"></p></div>
      <div id="wpSeparate"></div>
      <p class="wpNote">${model.examplePricing?'Example prices in INR. ':''}Confirm taxes, setup charges and renewals before ordering.</p>
      ${next(2,'Review project')}
    </aside>
  </div>`
}

function reviewStep() {
  return `<div data-wp-view hidden class="wpReview wpCard">
    <div class="wpReviewTitle"><div><div class="wpLabel">[i:FileCheck2] Veehoster · Website plan</div>
    <h2 tabindex="-1" id="wpProject"></h2></div><button type="button" class="link" data-wp-step="0">[i:PenLine] Edit project</button></div>
    <div class="wpReviewGrid">
      <div><h3>Project brief</h3><dl id="wpBrief"></dl>
        <h3>Suggested next step</h3><p id="wpNext"></p></div>
      <div class="wpQuote"><h3>Package summary</h3><dl id="wpCosts"></dl>
        <p id="wpDisclaimer"></p><button type="button" class="link" data-wp-step="1">[i:SlidersHorizontal] Edit package</button></div>
    </div>
    <div class="wpFoot">
      <div class="wpFiles"><button type="button" class="link" id="wpDownload">[i:Download] Download brief</button>
      <button type="button" class="link" id="wpPrint">[i:Printer] Print or save PDF</button></div>
      <button type="button" class="btn primary" id="wpCart">[i:ShoppingBag] Add to cart</button>
    </div>
    <p class="wpNote">Review your package and requirements in the cart before checkout.</p>
  </div>`
}

export function websiteplanner() {
  return `<section id="websitePlanner"><div class="wrap">
    <div class="wpIntro"><div><h1>Website <span>Planner</span></h1>
      <p class="lead">Choose a goal, compare costs and download your personalised website brief.</p></div>
      <nav aria-label="Website planner steps">${['Project','Package','Summary'].map((label,i)=>
        `<button type="button" data-wp-step="${i}"><span>${i+1}</span>${label}</button>`).join('')}</nav>
    </div>
    <nav class="appLinks projectPaths" aria-label="Other projects">${href('software#planner','Plan a web app','link','id="matchingApp"')}${href('host#hosting','Hosting only','link')}${href('hub#migration','Move a site','link')}${href('hub#audit','Audit a site','link')}</nav>
    <noscript>${href('pricing','Compare plans','link')}</noscript>
    ${profileStep()}${packageStep()}${reviewStep()}
    <script type="application/json" id="wpData">${JSON.stringify(model).replaceAll('<','\\u003c')}</script>
  </div></section>` + common('Planning your website',[
    ['What does the estimate include?', 'The total includes the selected design plan and any Veehoster hosting you add. Domain fees, custom integrations, taxes and additional services need a separate estimate.'],
    ['Can I use my current domain and hosting?', 'Yes. Choose “I own a domain” and “Arrange my own” under hosting. For a redesign, check the current server requirements and plan any redirects before launch.'],
    ['How do I keep a copy?', 'Download the text brief or use Print or save PDF on the summary screen. Sign in and choose Save draft to resume on another device for seven days.'],
  ])
}
