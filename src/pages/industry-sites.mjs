import {appLink} from '../components/solutions.mjs'
import { sectorsByPage } from '../components/industry-content.mjs'
import { sectorArt } from '../components/industry-art.mjs'
import { industries, plannerData } from '../components/website-planner.mjs'
import { websiteEstimate } from '../scripts/planner-model.mjs'
import { currency } from '../pricing.mjs'
import { common, href, e, icon } from '../ui.mjs'

export function industryDirectory(compact=false) {
  const cards=Object.entries(sectorsByPage).map(([key,p])=>href(key,
    `${icon(p.icon)}<span>${p.name}</span>[i:ArrowUpRight]`, 'landDirectoryItem')).join('')
  return `<section class="landDirectory wrap" id="industryWebsites">
    <div><h2>Websites by industry</h2>${compact?href('industries','All industries','link'):''}</div>
    <nav aria-label="Industry websites">${cards}</nav></section>`
}

function hero(key,p,url) {
  const [label,action,glyph,caption]=p.art
  return `<section class="landHero"><div class="wrap">
    <div class="landIntro">
      ${href('industries#industryWebsites','[i:ArrowLeft] All industries','landBack')}
      <p class="landCategory">${icon(p.icon)} ${p.name} · Website design</p>
      <h1>${p.headline[0]} <span>${p.headline[1]}</span></h1>
      <p class="lead">${p.lead}</p>
      <div class="actions">${href(url,'[i:Compass] '+p.cta,'btn primary','data-land-start')}
        <a class="btn outline" href="#site-packages">View packages [i:ArrowDown]</a></div>
      ${href(appLink(p.profile),"Explore the web application [i:ArrowRight]","link margin")}
    </div>
    <div class="landArt" aria-hidden="true">
      <div class="landWindow">
        <div class="landBar"><i></i><i></i><i></i><span></span>[i:Ellipsis]</div>
        <div class="landScreen">${sectorArt(key)}</div>
        <div class="landBase">${icon(p.icon)} ${label}<b></b><b></b></div>
      </div>
      <div class="landBubble">${icon(glyph)} ${action}</div>
      <div class="landBubble landBadge">[i:CircleCheck] ${caption}</div>
    </div>
  </div></section>`
}

function packages(p,industry,url) {
  const first=p.packages[p.default]
  const estimate=websiteEstimate(plannerData,{goal:first.goal,pages:first.single?1:6,term:'annual',domain:0,hosting:0,extras:first.extra?[industry.extra]:[]})
  const data={profile:industry.id,options:p.packages,design:plannerData.design,hosting:plannerData.hosting,
    pages:industry.pages,extra:industry.extra,goals:plannerData.goals.map(goal=>goal[2])}
  return `<section class="landPackages" id="site-packages"><div class="wrap">
    <div class="landChooser">
      <p class="eyebrow">Website packages</p><h2>What do you need at launch?</h2>
      <div class="landOptions" role="group" aria-label="Website package">
      ${p.packages.map((option,i)=>`<button type="button" data-land-choice="${i}" aria-pressed="${i===p.default}">
        ${icon(['PanelTop','PanelsTopLeft',p.profile==='retail'?'ShoppingCart':'Blocks'][i])}
        <span><strong>${e(option.title)}</strong><small>${e(option.detail)}</small></span>[i:CircleCheck]</button>`).join('')}
      </div>
    </div>
    <aside class="landBill">
      <div class="landBillHead"><p class="eyebrow">${plannerData.examplePricing?'Example estimate':'Package estimate'} · INR</p>
        <div role="group" aria-label="Billing frequency"><button data-land-term="annual" aria-pressed="true">Annual</button><button data-land-term="monthly" aria-pressed="false">Monthly</button></div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h3 id="landTitle">${e(first.title)}</h3>
        <p id="landTotal">${currency(estimate.invoice)} / year</p>
        <p id="landScope"></p>
        <p id="landExclusions" hidden></p>
      </div>
      <ul id="landIncludes"></ul>
      <label class="landHosting"><input type="checkbox" id="landHost"><span>Add Shared Launch hosting<small id="landHostPrice"></small></span></label>
      <p id="landSeparate"></p>
      ${href(url,'Customise in planner [i:ArrowRight]','btn primary','id="landPlan"')}
      <small class="landNote">Domain fees and taxes are separate. Confirm final scope, setup and renewal charges with us.</small>
    </aside>
    <script id="landData" type="application/json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
  </div></section>`
}

function landing(key,p) {
  const industry=industries.find(x=>x.id===p.profile)
  const url='websiteplanner?industry='+p.profile+'&amp;focus='+p.packages[p.default].id
  return `<div class="landPage land-${key}">
    ${hero(key,p,url)}
    <section class="landJourney wrap"><h2>${p.journey}</h2>
      <div>${p.steps.map(([glyph,label,detail])=>`<article>${icon(glyph)}<h3>${label}</h3><p>${detail}</p></article>`).join('')}</div>
    </section>
    ${packages(p,industry,url)}
    <section class="landPrep wrap">
      <div><p class="eyebrow">Before you start</p><h2>What to bring to your first call</h2>
      <button type="button" class="link" id="landBrief">[i:Download] Download checklist</button></div>
      <div>${p.prepare.map(label=>`<label><input type="checkbox">${e(label)}</label>`).join('')}
      <p class="landProgress" role="status">Tick the items you already have. Save the list with your package details.</p></div>
    </section>
    ${common(p.name+' website questions',p.faq)}
    ${industryDirectory(true)}
  </div>`
}

export const industryPages=Object.fromEntries(Object.entries(sectorsByPage).map(([key,p])=>[key,()=>landing(key,p)]))
