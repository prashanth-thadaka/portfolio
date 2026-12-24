export function cartView({field,href,solo,review}) {
  const navigation = solo ? '' : `<div class="actions cartLinks">
    ${href('pricing','Compare plans','link')}
    ${href('websiteplanner','Website Planner','link')}
    ${href('hub','Audit or migrate','link')}
  </div>`
  return `<div id="basketView" hidden>
    <p id="cartIntro"></p>
    <div id="cartBilling" class="picks" role="group" aria-label="Billing for all packages">
      <button type="button" data-cycle="monthly" aria-pressed="false">Monthly</button>
      <button type="button" data-cycle="annual" aria-pressed="true">Annual</button>
    </div>
    <ul id="basketItems"></ul>
    <div id="cartSetup">
      <details id="cartAdd"><summary>[i:Plus] Add or change services</summary>
        <div class="fields"><label class="full">Package or service<select id="cartOptions"></select></label></div>
        <button type="button" class="link" id="cartApply">[i:ShoppingBag] Add or replace selection</button>
        <small>One design and one hosting plan per project. A new selection replaces the previous plan of that type.</small>
      </details>
      <div id="basketDomain" hidden><div class="fields">${field('Domain choice','I already own a domain|I need a new domain|Help me decide')}
        <label><span id="domainCaption">Existing domain</span><input type="text" id="shortlistName" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="253" aria-describedby="domainFeedback"><span id="domainFeedback" class="invalid" role="alert"></span></label>
      </div><small>Optional. Availability and registration fees need confirmation.</small>
        <div id="domainLookup" hidden>
          <button type="button" class="link" id="checkCartDomain">[i:Search] Check availability</button>
          <p role="status" id="cartAvailability"></p>
          <button type="button" class="link" id="attachDomain" hidden>[i:ShoppingBag] Add domain to cart</button>
        </div>
        <div id="registrationTerm" hidden>
          <small>Registration term · Paid up front after approval</small>
          <div class="picks" role="group" aria-label="Registration term">
            ${[1,2,3].map(n=>`<button type="button" data-years="${n}">${n} ${n===1?'year':'years'}</button>`).join('')}
          </div>
          <small id="domainRates"></small>
        </div>
      </div>
      <details id="cartContext" hidden><summary>Project requirements</summary><p class="requestBrief"></p></details>
      ${review ? `<details id="cartPromo" hidden><summary>[i:Tag] Promotion code</summary>
        <div class="fields"><label>Preview code<input id="promoInput" maxlength="24" placeholder="PREVIEW10" autocomplete="off"></label>
        <button class="link" id="applyPromo" type="button">Apply code</button></div>
        <small>Try PREVIEW10 for 10% off the first example package invoice. Domain fees excluded. No live discount.</small>
        <p class="invalid" id="promoError" role="alert"></p></details>` : ''}
      <div id="cartBill" class="cartPanel" hidden aria-live="polite"></div>
      <small id="cartTerms"></small>
    </div>
    <div id="cartNext"><button class="btn primary" id="requestList">Continue as guest [i:ArrowRight]</button></div>
    <div class="actions">
    <button class="link" id="cartKeep">[i:Bookmark] Save for 7 days</button>
    <button class="link" id="cartForget" hidden>Forget saved cart</button>
    ${solo?'':'<button class="link" data-advisor>[i:Compass] Help me choose</button>'}</div>
    <p class="note" id="basketInfo" role="status"></p>${navigation}
    <button type="button" class="link" data-track>[i:Search] Track an enquiry</button>
  </div>`
}

export const requestViews = `<div id="requestReceipt" hidden>
  <div class="cartPanel"><strong id="receiptID"></strong><p id="receiptNote"></p></div>
  <h3>What you shared</h3><p class="requestBrief" id="receiptBrief"></p>
  <div class="actions margin"><button type="button" class="btn primary" id="saveReceipt">[i:Download] Save summary</button>
  <button type="button" class="link" data-track>[i:Search] Track this enquiry</button></div>
</div>
<div id="requestTrack" hidden><p>Use the reference from your confirmation and the same email address.</p>
  <form id="lookupForm"><div class="fields">
    <label>Enquiry reference<input required name="reference" maxlength="14" placeholder="C-…" autocomplete="off"></label>
    <label>Email address<input required type="email" maxlength="140" name="email" autocomplete="email"></label>
  </div><div class="actions"><button class="btn primary" type="submit">[i:Search] Check status</button></div>
  <p role="status" id="trackResult"></p></form>
</div>`

export const directView = `<div id="requestOrder" class="cartPanel requestBrief" hidden></div>
<div id="directReview" hidden>
  <p id="directHint"></p>
  <label class="requestPermission"><input type="checkbox" id="requestConsent"><span>I agree to Veehoster storing my name, email and reviewed enquiry to respond to this request.</span></label>
  <button type="button" id="sendDirect" class="btn primary" disabled>[i:Send] <span>Send enquiry</span></button>
  <p role="status" id="requestNotice"></p>
</div>`
