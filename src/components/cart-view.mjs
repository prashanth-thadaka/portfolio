export function cartView({field,href,solo,review}) {
  const navigation = solo ? '' : `<div class="actions cartLinks">
    ${href('pricing','Compare plans','link')}
    ${href('websiteplanner','Website Planner','link')}
    ${href('hub','Audit or migrate','link')}
  </div>`
  return `<div id="basketView" hidden>
    <p id="cartIntro"></p>
    <ul id="basketItems"></ul>
    <div id="cartBilling" class="picks" role="group" aria-label="Billing for all packages">
      <button type="button" data-cycle="monthly" aria-pressed="false">Monthly</button>
      <button type="button" data-cycle="annual" aria-pressed="true">Annual</button>
    </div>
    <div id="cartSetup">
      <div id="basketDomain" hidden>
        <fieldset class="domainRoutes"><legend>Which domain will you use?</legend>
          <div>
            <button type="button" data-route-choice="0">[i:Globe] Use mine</button>
            <button type="button" data-route-choice="1">[i:Search] Find new</button>
            <button type="button" data-route-choice="4">[i:Server] Move site</button>
            <button type="button" data-route-choice="3">[i:ArrowLeftRight] Transfer</button>
          </div>
        </fieldset>
        <div class="fields">${field('Domain choice','I already own a domain|I need a new domain|Choose a domain')}
        <label><span id="domainCaption">Existing domain</span><input type="text" id="shortlistName" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="253" aria-describedby="domainFeedback"><span id="domainFeedback" class="invalid" role="alert"></span></label>
      </div>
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
    <div id="cartNext"><div class="actions" id="payCart" hidden>
      <button type="button" class="btn primary" id="reviewPayment">[i:LockKeyhole] Proceed to checkout</button>
      <small>One-time payment via PayU</small>
    </div>
    <button class="link" id="requestList">Request a review [i:ArrowRight]</button></div>
    <details id="cartTools"><summary>[i:SlidersHorizontal] Change services and save cart</summary>
      <details id="cartAdd"><summary>[i:Plus] Add or change services</summary>
        <div class="fields"><label class="full">Package or service<select id="cartOptions"></select></label></div>
        <button type="button" class="link" id="cartApply">[i:ShoppingBag] Add or replace selection</button>
        <small>One design and one hosting plan per project. A new selection replaces the previous plan of that type.</small>
      </details>
    <div class="actions">
    <button class="link" id="cartKeep">[i:Bookmark] Save for 7 days</button>
    <button class="link" id="cartForget" hidden>Forget saved cart</button>
    ${solo?'':'<button class="link" data-advisor>[i:Compass] Help me choose</button>'}</div>
    <div id="savedOptions"></div>
    </details>
    <p class="note" id="basketInfo" role="status"></p><div id="cartExplore">${navigation}</div>
    <div class="actions">
    <button type="button" class="link" id="trackOrder">[i:ShoppingBag] Track an order</button></div>
  </div>`
}

export const requestViews = `<div id="checkoutView" hidden>
  <div class="cartPanel"><strong id="checkoutAmount"></strong><p class="requestBrief" id="checkoutLines"></p></div>
  <p class="note margin" id="checkoutMode" role="status"></p>
  <div id="checkoutAccount" hidden></div>
  <form id="checkoutForm" hidden>
    <div class="fields">
      <label>Full name<input required name="buyer" autocomplete="name" minlength="2" maxlength="60"></label>
      <label>Phone number<input required name="phone" type="tel" autocomplete="tel-national" maxlength="10" pattern="[0-9]{10}" placeholder="10 digits"></label>
      <label class="full">Email address<input required name="email" type="email" autocomplete="email" maxlength="140"></label>
    </div>
    <div id="billingBlock" hidden><h3>Billing details</h3><div class="fields" id="billingFields"></div>
    <label class="requestPermission"><input type="checkbox" name="saveBilling">Save these billing details to my account</label></div>
    <!--POLICIES-->
    <label class="requestPermission"><input type="checkbox" name="consent" required><span id="paymentConsent"></span></label>
    <button type="submit" class="btn primary" id="payNow">[i:LockKeyhole] <span>Continue</span></button>
    <p class="invalid" role="alert" id="checkoutError"></p>
  </form>
  <button type="button" class="link margin" data-return-cart>[i:PenLine] Edit cart</button>
</div>
<div id="paymentView" hidden>
  <div class="cartPanel"><strong id="orderRef"></strong><p class="requestBrief" id="paymentInfo"></p></div>
  <p role="status" id="paymentNote"></p>
  <div class="actions" id="simulateActions" hidden>
    <button class="btn primary" type="button" data-outcome="Paid">Simulate success</button>
    <button class="btn outline" type="button" data-outcome="Failed">Simulate failure</button>
    <button class="link" type="button" data-outcome="Pending">Keep pending</button>
  </div>
  <div class="actions margin">
    <button type="button" id="retryOrder" class="btn primary" hidden>[i:RefreshCw] Retry payment</button>
    <button type="button" class="link" id="refreshOrder">[i:RefreshCw] Refresh status</button>
    <!--CLIENT-->
    <button type="button" class="link" id="downloadOrder">[i:Download] Save order summary</button>
    <button type="button" class="link" data-return-cart>[i:ShoppingBag] Back to cart</button>
  </div>
  <p id="paymentError" role="alert" class="invalid"></p>
</div>
<div id="findOrder" hidden>
  <p>Use the order reference and the email entered at checkout.</p>
  <form id="findOrderForm">
    <div class="fields">
      <label>Order reference<input required name="reference" maxlength="14" placeholder="O-…" autocomplete="off"></label>
      <label>Email address<input required name="email" type="email" maxlength="140" autocomplete="email"></label>
    </div>
    <div class="actions"><button class="btn primary" type="submit">[i:Search] Check order</button>
    <button type="button" class="link" id="resumeOrder" hidden>View last order</button></div>
    <p class="invalid" role="alert" id="findError"></p>
  </form>
</div>
<div id="requestReceipt" hidden>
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
