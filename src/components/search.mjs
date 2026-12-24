import {field} from '../ui.mjs'
import {extensions} from '../config.mjs'

const extras=['.shop','.store','.tech','.online','.design']
const ending=(ext,i)=>`<button type="button" aria-pressed="${i===0}" data-ending="${ext}">${ext}</button>`

export function domainSearch(){
 return `<section class="domain wrap" id="domains" aria-labelledby="domainTitle">
 <div class="domainRow">
  <div class="domainBrand">[i:Globe]<div>
   <h2 id="domainTitle">Find your domain</h2><p id="domainLead">Check availability and compare names.</p>
   <button type="button" class="link switchDomain" id="ownDomain">[i:Link]<span>I already own a domain</span></button>
  </div></div>
  <form id="domainSearch" role="search" aria-label="Domain search" novalidate>
   <div class="searchbox"><input name="domain" id="domain" type="text" aria-label="Domain or business name" aria-describedby="domainHint nameError" placeholder="Business name or domain" maxlength="512" autocapitalize="off" autocomplete="off" enterkeyhint="search" spellcheck="false" required>
    <button id="eraseDomain" type="button" aria-label="Clear domain search" hidden>[i:X]</button>
    <button class="btn primary" type="submit">[i:Search]<span>Search domains</span></button>
   </div>
   <p role="alert" id="nameError" hidden></p>
   <div class="domainOpts">
    <div class="extensions" role="group" aria-label="Domain endings">${extensions.map(ending).join('')}<button id="extraEndings" type="button" aria-expanded="false" aria-controls="allEndings">More [i:ChevronDown]</button></div>
    <button type="button" id="domainHint" data-tip="Search checks your preferred name with the registrar when connected. Preview results are simulated. A search never reserves a domain.">How checks work</button>
   </div>
   <div id="allEndings" class="extensions" role="group" aria-label="More endings" hidden>${extras.map(ext=>ending(ext,-1)).join('')}</div>
  </form>
 </div>
 <div id="results" hidden>
  <div class="nameHead">
    <div><span class="nameType">Your domain</span><h3 tabindex="-1" id="primaryName"></h3><p id="nameHelp" role="status"></p><button type="button" id="addDomain" class="link" hidden>[i:ShoppingBag] Add domain to cart</button></div>
    <div class="nameActions"><button class="btn outline" id="copyName">[i:Copy] Copy name</button>
    <a id="lookup" class="btn outline" target="_blank" rel="noreferrer noopener" href="https://lookup.icann.org/en" aria-label="Look up registration records on ICANN in a new tab">[i:BookOpen] ICANN lookup</a></div>
  </div>
  <div id="newName">
    <div class="nameTools">
    <h4>Compare up to five names</h4>
    <div class="nameTabs" role="group" aria-label="Choose suggestions"><button aria-pressed="true" data-ideas="0">Other endings</button><button aria-pressed="false" data-ideas="1">Name ideas</button></div>
    </div>
    <div id="alternatives"></div>
    <p id="preferredHelp" hidden>Pick the domain you want to use for hosting and registration lookup.</p>
    <div id="pickedNames" role="group" aria-label="Preferred domain"></div>
  </div>
  <div id="ownedName" hidden><div class="fields">${field('What would you like to do?','Connect a website|Transfer registration|Set up business email|Review a renewal')}</div><p id="ownerHelp"></p></div>
  <div class="nameFooter"><div class="actions">
   <button class="btn primary" id="requestNames">[i:SearchCheck]<span>Request a check</span></button>
   <button class="btn outline" id="withHosting" aria-describedby="primaryName">[i:Server] Choose hosting</button>
   <button class="link" id="copyNames">[i:Clipboard] Copy list</button>
  </div><small id="nameCount" role="status"></small></div>
  <div role="status" id="nameStatus"></div>
 </div>
 <a id="hostingDestination" hidden href="~host#hosting">Hosting plans</a>
 <template id="nameChoice"><button type="button" aria-pressed="false"><span class="nameToggle">[i:Plus][i:Check]</span><span class="suggestion"></span></button></template>
 <template id="nameTag"><div class="nameChip"><label><input type="radio" name="preferredDomain"><span></span></label><button type="button">[i:X]</button></div></template>
 </section>`
}
