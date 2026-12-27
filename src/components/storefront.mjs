import {href} from '../ui.mjs'
import {catalogue,currency} from '../pricing.mjs'
import {lab} from './solutions.mjs'

// This is editorial artwork, separate from the account's actual site metrics.
const portrait=`<div class="studioPortrait" aria-hidden="true">
  <svg class="orbitArt" viewBox="0 0 620 534" fill="none">
   <defs>
    <linearGradient id="orb" x2=".75" y2="1"><stop stop-color="#69d9ff"/><stop offset=".5" stop-color="#488cff"/><stop offset="1" stop-color="#2b42e5"/></linearGradient>
    <linearGradient id="track"><stop stop-color="#94dfff" stop-opacity="0"/><stop offset=".45" stop-color="#b4eaff"/><stop offset="1" stop-color="#86cfff" stop-opacity="0"/></linearGradient>
   </defs>
   <circle cx="341" cy="340" r="248" fill="url(#orb)"/>
   <g stroke="url(#track)" opacity=".55">
    <circle cx="341" cy="340" r="275"/><circle cx="341" cy="340" r="301" opacity=".5"/>
    <ellipse cx="340" cy="326" rx="413" ry="153" transform="rotate(-24 340 326)"/>
   </g>
  </svg>
  <img width="1024" height="1024" src="assets/founder.webp" fetchpriority="high" alt="">
  <div class="floatCode">[i:CodeXml]</div>
  <div class="floatMetric">
    <div>[i:ChartNoAxesCombined] Site traffic</div>
    <svg viewBox="0 0 168 58" fill="none">
     <defs><linearGradient id="analyticsArea" x2="0" y2="1"><stop stop-color="#357aff" stop-opacity=".32"/><stop offset="1" stop-color="#357aff" stop-opacity=".01"/></linearGradient>
      <path id="analyticsCurve" d="M4 48 C19 48 21 30 34 34 S49 46 62 32 S76 16 88 22 S101 33 115 19 S136 27 151 10 Q155 6 162 5"/>
     </defs>
     <path stroke="#dce5f9" stroke-dasharray="3 4" d="M4 12H163M4 30H163M4 48H163"/>
     <path fill="url(#analyticsArea)" d="M4 48 C19 48 21 30 34 34 S49 46 62 32 S76 16 88 22 S101 33 115 19 S136 27 151 10 Q155 6 162 5 V58H4Z"/>
     <use href="#analyticsCurve" stroke="#205fff" stroke-width="3" stroke-linecap="round"/>
     <circle cx="162" cy="5" r="4.6" fill="#205fff" stroke="white" stroke-width="2"/>
    </svg>
  </div>
  <div class="floatSecure"><span>[i:ShieldCheck]</span> SSL secured</div>
</div>`

export function storefrontHero(){
 return `<section class="frontHero" data-scene="home"><div class="wrap heroLayout">
  <div class="frontCopy">
   <h1>Websites &amp; apps<br><span>built for business.</span></h1>
   <p class="lead">One team for website design, custom web applications and reliable hosting, with support around the clock.</p>
   <div class="actions">
    ${href('websiteplanner','Plan my website','btn startSite','data-goal="websiteplanner"')}
    ${href('software#applications','Explore web apps','btn startApp')}
   </div>
   <div class="studioRates">
    ${href('host#hosting','[i:Server] Hosting from <strong>'+currency(catalogue.shared.monthly[0])+'/mo</strong>','introLink','data-goal="host"')}
    ${href('migrate','Move my website','introLink','data-goal="migrate"')}
   </div>
  </div>
  ${portrait}
 </div></section>`
}

export function appShowcase(){
 return `<section class="sampleBand"><div class="wrap appSplit">
   <div><p class="eyebrow">Industry solutions</p>
    <h2>See what a web app can do for your team.</h2>
    <p class="lead">Follow a school visit from request to confirmation, reserve a restaurant table or take a store order through to dispatch. Choose an example to try it.</p>
    <div class="actions">${href('software#applications','[i:Blocks] Explore all applications','btn primary')}</div>
   </div>
   ${lab('home')}
 </div></section>`
}
