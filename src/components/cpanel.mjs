import { icon, e } from '../ui.mjs'
import { groups, guides } from './cpanel-tools.mjs'

const shortcuts = ['sitejet', 'social', 'wordpress', 'members', 'seo', 'monitor']
const lookup = (id) => guides.find((tool) => tool.id === id)
function openTool(id, content, style = '') {
  return `<button class="${style}" data-guide="${id}" aria-controls="cp-${id}">${content}</button>`
}
function sidebar() {
  return `<div class="cpBar"><button class="cpLogo" data-tools aria-label="cPanel tour home"><img src="assets/cpanel-white.svg" alt="cPanel" width="193" height="41"></button>
 <button id="cpMenuButton" aria-expanded="false" aria-controls="cpMenu">[i:Menu] Menu</button></div>
 <nav id="cpMenu" aria-label="cPanel main menu">
 <button data-tools aria-current="page">[i:Wrench] Tools</button>
 ${shortcuts
   .map((id) => {
     const { symbol, name } = lookup(id)
     return openTool(id, icon(symbol) + ' ' + (id === 'wordpress' ? 'WordPress Management' : name))
   })
   .join('')}
 </nav>`
}
function bar() {
  return `<div class="cpToolbar">
 <div class="cpLookup"><label>[i:Search]<input type="search" aria-label="Search cPanel guides" placeholder="Search Tools" autocomplete="off" aria-controls="cpResults" aria-keyshortcuts="/"><kbd>/</kbd></label>
 <div id="cpResults" hidden><div class="cpResultCount" role="status"></div>
 ${guides.map(({ id, title, name, category }, i) => `<button data-result="${i}"><span>${e(name)}<small>${e(title)}</small></span>[i:ChevronRight]</button>`).join('')}
 </div></div>
 ${openTool('login', '[i:BookOpen] Quick start', 'cpStart')}</div>`
}
function directory() {
  return `<div id="cpDirectory">
 <div class="cpTitle"><h3 tabindex="-1">Tools</h3><button data-expand aria-expanded="false">Expand all</button></div>
 ${groups
   .slice(0, -1)
   .map(
     ([name, symbol, tools], i) => `<details class="cpGroup" ${i < 2 ? 'open' : ''}>
 <summary>${icon(symbol)} ${name} [i:ChevronDown]</summary>
 <div class="cpTiles">${tools.map((t) => openTool(t.id, `<span class="cpGlyph">${icon(t.symbol)}</span>${e(t.name)}`, 'cpTool')).join('')}</div>
 </details>`,
   )
   .join('')}</div>`
}
function guide(t) {
  return `<article id="cp-${t.id}" data-group="${t.category}" hidden>
 <div class="cpLocation">${icon(t.symbol)} ${e(t.category)} [i:ChevronRight] ${e(t.name)}</div>
 <h3 tabindex="-1">${e(t.title)}</h3>
 <ol>${t.steps.map((step) => `<li>${e(step)}</li>`).join('')}</ol>
 <div class="cpActions">
 <a href="https://docs.cpanel.net/cpanel/${t.path}/" target="_blank" rel="noopener noreferrer">cPanel documentation [i:ExternalLink]</a>
 </div></article>`
}
function area(title, items) {
  return `<div class="cpInfo"><h4>${title}</h4>${items.map((id) => openTool(id, e(lookup(id).name) + ' [i:ChevronRight]')).join('')}</div>`
}
export function controlPanel() {
  return `<section class="block cpTour" id="tour"><div class="wrap">
 <div class="cpIntro"><h2>Interactive cPanel guide</h2><p>Choose a tool to see how it works. Your hosting settings stay unchanged.</p></div>
 <div class="cpWindow">
 <div class="cpSide">${sidebar()}</div>
 <div class="cpMain">
 ${bar()}
 <div class="cpDesk">
 <div class="cpCenter">
 ${directory()}
 <div id="cpTasks" hidden>
 <div class="cpTitle"><button data-tools>[i:ArrowLeft] All tools</button><button data-cp-copylink>[i:Link] <span>Copy link</span></button></div>
 <div class="cpStatus" role="status"></div>
 <div class="cpGuide">${guides.map(guide).join('')}

 </div></div></div>
 <div class="cpRight"><div id="cpHomeInfo">
 ${area('General Information', ['login', 'primary', 'server'])}
 ${area('Statistics', ['space', 'bandwidth', 'metrics', 'stats'])}
 </div>
 <div id="cpRelated" hidden><div class="cpInfo"><h4>Related guides</h4><div data-related></div></div></div>

 </div></div></div></div>
 <p class="cpDisclaimer">This Veehoster walkthrough covers ${guides.length} tasks. Your cPanel menu may vary by plan and enabled add-ons. <a href="https://docs.cpanel.net/cpanel/" rel="noopener noreferrer" target="_blank">Full cPanel reference [i:ExternalLink]</a></p>
 </div></section>`
}
