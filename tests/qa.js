const paths = Object.values(/*ROUTES*/)
const log = document.getElementById('log')
const frame = document.querySelector('iframe')
async function run() {
  const homeOnly = review.has('services') || review.has('navigation')
  const widths = homeOnly
    ? [320, 360, 375, 390, 399, 411, 430, 510, 511, 620, 650, 651, 680, 681, 768, 820, 1024, 1080, 1081, 1110, 1150, 1180, 1240, 1241, 1280, 1348, 1440, 1600]
    : [320, 360, 375, 390, 768, 820, 1110, 1280, 1440]
  for (const w of widths) {
    for (const path of homeOnly ? ['./'] : paths) {
      frame.width = w
      await new Promise((resolve) => {
        frame.onload = () => resolve(true)
        frame.src = path || '/'
      })
      let d = frame.contentDocument
      await d.fonts.ready
      let errors = []
      const signIn = d.querySelector('header .quote')
      if (
        !signIn?.offsetWidth ||
        signIn.textContent.trim() !== 'Sign in' ||
        !signIn.href.endsWith('/sign-in/')
      )
        errors.push('header login')
      if (
        d.querySelector('[aria-label="Breadcrumb"]') ||
        d.querySelector('header').textContent.includes('Partner login')
      )
        errors.push('old navigation')
      if (d.querySelector('#userAccess')) {
        const toggle = d.querySelector('#userAccess')
        toggle.click()
        if (d.querySelector('#user-access').hidden || d.querySelectorAll('.accessGrid article').length !== 3)
          errors.push('account choices')
        toggle.click()
      }
      for (const card of d.querySelectorAll('.service[data-group]')) {
        if (!card.querySelector('.startingPrice strong')?.textContent.includes('₹'))
          errors.push('starting price')
      }
      for (const glyph of d.querySelectorAll('.railGlyph .ico')) {
        const bounds = glyph.parentElement.getBoundingClientRect(),
          svg = glyph.getBoundingClientRect()
        if (Math.abs(bounds.left + bounds.width / 2 - svg.left - svg.width / 2) > 2) errors.push('guide icon')
      }
      for (const el of d.querySelectorAll('.briefDrawer')) {
        if (el.open) errors.push('brief open')
        el.open = true
      }
      const many = (s) => Array.from(d.querySelectorAll(s))
      if (d.querySelector('[data-find-site],#finder,.openSearch')) errors.push('retired site search')
      if (d.querySelector('#estimate')) {
        const form = d.querySelector('#estimate'),
          result = form.querySelector('output')
        form.querySelector('[data-amount="25000"]').click()
        form.querySelector('[data-adjust="1"]').click()
        if (!result.textContent.includes('15,000') || !result.textContent.includes('7,500'))
          errors.push('estimate total')
        form.elements.fee.value = '0'
        form.elements.fee.dispatchEvent(new frame.contentWindow.Event('input', { bubbles: true }))
        if (!form.querySelector('#attachEstimate').disabled || !result.classList.contains('calcError'))
          errors.push('estimate validation')
        form.querySelector('[data-amount="100000"]').click()
        if (!result.textContent.includes('60,000') || form.querySelector('#attachEstimate').disabled)
          errors.push('estimate recovery')
        for (const el of many('.partnerExtras details')) el.open = true
        for (const role of many('[data-path]')) {
          role.click()
          if (many('.role:not([hidden])').length !== 1) errors.push('partner roles')
        }
      }
      if (d.body.innerText.includes('undefined')) errors.push('undefined')
      if (many('select:not([hidden])').length) errors.push('picker failed')
      if (d.querySelector('.chapter') && d.querySelector('.chapter').getBoundingClientRect().height > 38)
        errors.push('kicker')
      if (d.querySelector('.bar').scrollWidth > w) errors.push('bar')
      if (many('[id]').length !== new Set(many('[id]').map((x) => x.id)).size) errors.push('duplicate id')
      if (!d.fonts.check('600 24px "DM Sans"')) errors.push('font')
      if (d.querySelector('#appIndustry')) {
        const picker=d.querySelector('#appIndustry')
        const original=picker.value
        const form=d.querySelector('.builder[data-key="software"]')
        const profiles=JSON.parse(d.querySelector('#appData').textContent)
        if(profiles.length!==20 || picker.options.length!==profiles.length)errors.push('app industry count')
        for(const profile of profiles){
          picker.value=profile.id
          picker.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}))
          const site=new URL(d.querySelector('#appSite').href)
          const plan=new URL(d.querySelector('#appPlan').href)
          if(d.querySelector('#appName').textContent!==profile.title || site.searchParams.get('industry')!==profile.id ||
            plan.searchParams.get('industry')!==profile.id || plan.hash!=='#planner')errors.push('app destination '+profile.id)
          if(form && (form.elements['Industry'].value!==profile.name || form.elements['Application'].value!==profile.app ||
            form.elements['Core module'].value!==profile.module || !form.elements['Workflow'].value.includes(profile.steps[2])))errors.push('app brief '+profile.id)
          for(let i=0;i<3;i++){
            if(d.querySelector('#appSteps [aria-current] b')?.textContent!==profile.steps[i])errors.push('example step')
            if(i!==2)d.querySelector('#stepApp').click()
          }
          if(!d.querySelector('.appSample.complete'))errors.push('app example end')
          for(const x of many('.appStage,.appSample,#appSteps li,.sampleFoot,.appShow,.taskChoices>*'))if(x.scrollWidth>x.clientWidth+2)errors.push('app width '+profile.id+' '+x.className+' '+x.scrollWidth+'/'+x.clientWidth)
          d.querySelector('#previousApp').click()
          if(d.querySelector('#appStatus').textContent!=='In review')errors.push('app previous')
          d.querySelector('#stepApp').click()
          d.querySelector('#stepApp').click()
          if(d.querySelector('#appStatus').textContent!=='New')errors.push('app restart')
        }
        picker.value=original
        picker.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}))
      }
      if(d.querySelector('.visitorDesk')){
        const tasks=many('[data-desk-task]')
        if(tasks.length!==4)errors.push('task count')
        for(const tab of [...tasks,tasks[0]]){
          tab.click()
          const destination=d.getElementById(tab.getAttribute('aria-controls'))
          if(destination.hidden||tab.getAttribute('aria-pressed')!=='true'||many('[data-desk-task][aria-pressed=true]').length!==1)errors.push('task selection')
          if(destination.scrollWidth>destination.clientWidth+2)errors.push('task overflow '+tab.dataset.deskTask)
        }
      }
      const serviceTitle = d.querySelector('#serviceTitle')
      if (serviceTitle && w <= 680) {
        const heading = serviceTitle.getBoundingClientRect()
        const filters = d.querySelector('#services .picks').getBoundingClientRect()
        if (filters.top - heading.bottom < 14) errors.push('service filter spacing')
      }
      for (const tab of many('[data-filter]')) {
        if (tab.offsetHeight < 44) errors.push('filter touch target')
        tab.click()
        const items = many('.service:not([hidden])')
        if (items.length !== [6, 3, 4, 2][+tab.dataset.filter]) errors.push('service count')
        const baselines = new Map()
        for (const item of items) {
          const art = item.querySelector('.serviceArt svg[fill="none"]')
          if (!art || !item.querySelector('.serviceAction[href]')) {
            errors.push('service layout')
            continue
          }
          const card = item.getBoundingClientRect()
          const image = art.getBoundingClientRect()
          if (image.right > card.right + 1 || image.bottom > card.bottom + 1) errors.push('cropped service image')
          const action = item.querySelector('.serviceAction').getBoundingClientRect()
          if (image.left < action.right && image.right > action.left &&
              image.bottom > action.top && image.top < action.bottom) errors.push('service button overlap')
          const row = Math.round(card.top)
          const price = item.querySelector('.startingPrice strong').getBoundingClientRect().top
          if (baselines.has(row) && Math.abs(baselines.get(row) - price) > 1)
            errors.push('service price alignment')
          baselines.set(row, price)
          if (item.scrollWidth > item.clientWidth + 2) errors.push('overflow in service')
        }
      }
      if (many('[data-format]').length) {
        for (const button of many('[data-format]')) {
          button.click()
          const panel = d.getElementById(button.getAttribute('aria-controls'))
          if (panel.hidden || many('.formatPanel:not([hidden])').length !== 1) errors.push('format selection')
          if (panel.scrollWidth > panel.offsetWidth + 2 || button.scrollWidth > button.clientWidth + 2)
            errors.push('format width ' + button.id)
          if (!d.querySelector('#planner a[href*="website-planner"]')) errors.push('missing website planner')
          const plan = panel.querySelector('[data-match]')
          if (plan) {
            plan.click()
            if (!many('.tier input')[+plan.dataset.option].checked) errors.push('format plan')
          }
        }
        d.querySelector('#storeGuide summary').click()
        if (!d.querySelector('#order').offsetWidth || !d.querySelector('#ready').offsetWidth)
          errors.push('store guide')
      }
      if (many('#cpDirectory').length) {
        const allTools = d.querySelector('[data-expand]')
        allTools.click()
        if (many('.cpGroup[open]').length !== 10) errors.push('tool groups')
        const pageSet = new Set()
        for (const button of many('[data-guide]')) {
          button.click()
          const current = d.getElementById(button.getAttribute('aria-controls'))
          if (current.hidden || !current.offsetWidth || current.querySelectorAll('li').length !== 3)
            errors.push('guide selection')
          if (current.scrollWidth > current.clientWidth + 1) errors.push('guide width ' + current.id)
          pageSet.add(current.id)
          d.querySelector('#cpTasks [data-tools]').click()
        }
        if (pageSet.size !== 56) errors.push('guide coverage')
        if (many('.cpTool').some((t) => t.scrollWidth > t.clientWidth + 1)) errors.push('tool overflow')
        const input = d.querySelector('.cpLookup input')
        input.value = 'dns'
        input.dispatchEvent(new frame.contentWindow.Event('input'))
        d.querySelector('[data-result]:not([hidden])')?.click()
        if (d.querySelector('#cp-dns').hidden) errors.push('cpanel search')
        if (many('.cpPaging,.cpProgress,[data-complete],.cpTour progress').length)
          errors.push('retired guide controls')
        d.querySelector('[data-related] button').click()
        if (d.querySelector('#cp-domain').hidden) errors.push('related guide')
        d.querySelector('#cpTasks [data-tools]').click()
      }
      if (many('[data-cp]').length) {
        if (many('[data-cp]').length !== 8) errors.push('hosting tool count')
        for (const tab of many('[data-cp]')) {
          tab.click()
          if (
            many('[data-cp-copy]')[+tab.dataset.cp].hidden ||
            !d.querySelector('#cpanel figure .cp' + tab.dataset.cp)
          )
            errors.push('hosting tool')
        }
      }
      for (const reader of many('[data-read]')) {
        reader.click()
        if (d.getElementById(reader.getAttribute('aria-controls')).hidden) errors.push('guide selection')
      }
      if (!d.querySelector('.page-managed,.page-maintenance,.page-help,.page-status,.page-assurance,.page-contact') && !many('.accordion details').length) errors.push('missing questions')
      if (d.querySelector('#jumpButton,#jumpList,.pageIndex')) errors.push('retired section menu')
      if (many('.essentials').length) {
        const row = d.querySelector('.essentials input')
        row.click()
        if (d.querySelector('.essentials progress').value !== 1) errors.push('next steps')
        row.click()
      }
      if (many('.tipButton').length) {
        const tip = d.querySelector('.tipButton')
        tip.click()
        if (d.querySelector('#studioHint')?.hidden) errors.push('tooltip')
        tip.click()
      }
      for (const [selector, area] of [
        ['[data-needs]', '.fitResult'],
        ['[data-milestone]', '.stagePanels'],
      ]) {
        const panel = d.querySelector(area)
        if (!panel) continue
        const height = panel.offsetHeight
        const controls = many(selector)
        for (const button of controls) {
          button.click()
          if (panel.offsetHeight !== height) errors.push('unstable ' + area)
          if (panel.querySelectorAll('article:not([hidden])').length !== 1) errors.push('answer ' + area)
        }
        if (area === '.fitResult') for (const button of controls.reverse()) button.click()
      }
      const art = d.querySelector('.vx-scene,.cloudArt>svg')
      if (
        art &&
        d.defaultView.matchMedia('(prefers-reduced-motion:no-preference)').matches &&
        !art.getAnimations({ subtree: true }).some((a) => a.effect.getTiming().iterations === Infinity)
      )
        errors.push('no loop')
      if (d.querySelector('.refHero, .accessHub') && !d.querySelector('.vx-scene.currents g path'))
        errors.push('background illustration')
      if (many('.motion').length) errors.push('animation controls')
      if (!many('.vx-scene').length && !d.querySelector('#clientBrand')?.content.querySelector('.vx-scene') && !d.querySelector('#portalWelcome,.atrium img[src],.businessIntro[data-scene] .officeShot,.page-pricing,.page-contact')) errors.push('art')
      for (const el of many('.vx-scene use'))
        if (!d.getElementById(el.getAttribute('href').slice(1))) errors.push('symbol')
      for (const b of many('[data-period],[data-category]')) {
        b.click()
        if (
          w > 1000 &&
          new Set(many('.tierHeading .cartPlan').map((c) => Math.round(c.getBoundingClientRect().left))).size > 1
        )
          errors.push('alignment-' + b.innerText)
        if (many('.tier').some((c) => !c.querySelector('.cost strong').innerText.includes('₹')))
          errors.push('cost')
        if (b.getAttribute('aria-pressed') !== 'true') errors.push('billing')
      }
      if (d.querySelector('#landPlan')) {
        const baseLabel = d.querySelector('.landBase')
        const text = d.createRange()
        text.selectNodeContents(baseLabel.childNodes[1])
        if (text.getBoundingClientRect().bottom>d.querySelector('.landBadge').getBoundingClientRect().top)
          errors.push('hero label overlap')
        const choices = many('[data-land-choice]')
        if (choices.length!==3) errors.push('industry packages')
        const urls = new Set()
        for (const choice of choices) {
          choice.click()
          urls.add(d.querySelector('#landPlan').href)
          if (choice.getAttribute('aria-pressed')!=='true' || d.documentElement.scrollWidth>w) errors.push('package width')
        }
        if (urls.size!==3) errors.push('package destinations')
        if (d.querySelector('.landOptions').scrollWidth>d.querySelector('.landOptions').clientWidth+1) errors.push('package card overflow')
      }
      if (d.querySelector('#websitePlanner')) {
        const wp = selector => d.querySelector(selector)
        const go = step => wp('[data-wp-view]:not([hidden]) [data-wp-step="'+step+'"]').click()
        const select = (id,index) => {
          const input = wp(id)
          input.selectedIndex = index
          input.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}))
        }
        const widthCheck = stage => {
          if (d.documentElement.scrollWidth > w || many('#websitePlanner .wpCard:not([hidden]),#websitePlanner .wpOption > span,#websitePlanner .btn').some(n=>n.offsetWidth && n.scrollWidth>n.clientWidth+2)) errors.push('planner width '+stage)
        }
        const org = wp('#wpName')
        org.value = 'Green Valley School'
        const advice = new Set()
        for (let i=0;i<wp('#wpSector').options.length;i++) {
          select('#wpSector',i)
          advice.add(wp('#wpAdvice').textContent)
          if (many('.wpEmblem > .ico:not([hidden])').length !== 1) errors.push('sector icon')
          widthCheck(i)
        }
        if (advice.size !== 20) errors.push('industry coverage')
        select('#wpSector',4)
        go(1)
        if (!wp('#wpSeparate').textContent.includes('checkout') || wp('#wpAmount').textContent!=='₹41,988') errors.push('retail package')
        select('#wpSector',0)
        wp('#wpSingle').click()
        wp('[name=purpose][value="0"]').click()
        if (wp('#wpAmount').textContent!=='₹11,988') errors.push('single page')
        wp('#wpRestore').click()
        const custom = wp('#wpCustomNames')
        for (const [names,blocked] of [['News, Careers',false],['A,B,C,D,E,F,G',true],['',false]]) {
          custom.value = names
          custom.dispatchEvent(new frame.contentWindow.Event('input'))
          if (wp('.wpBill .btn').disabled !== blocked || (names && !blocked && wp('#wpAmount').textContent!=='₹41,988')) errors.push('custom website pages')
        }
        select('#wpHost',1); select('#wpDomain',1)
        wp('#wpExtra').click()
        if (wp('#wpAmount').textContent!=='₹25,978') errors.push('annual package')
        wp('[name=billing][value="1"]').click()
        if (wp('#wpAmount').textContent!=='₹2,698') errors.push('monthly package')
        widthCheck('package')
        go(2)
        const review = wp('.wpReview').innerText
        for(const token of ['Green Valley School','Admissions portal','₹32,376','Business','Shared Launch','Domain registration']) if(!review.includes(token)) errors.push('summary '+token)
        widthCheck('summary')
        wp('#wpCart').click()
        if (!wp('#cartContext').textContent.includes('Admissions portal') || !wp('#cartBill').textContent.includes('2,698')) errors.push('planner cart')
        wp('#close').click()
        go(1)
        if (!wp('#wpExtra').checked || wp('#wpHost').selectedIndex!==1) errors.push('package editing')
        go(0)
      }
      if (d.querySelector('#domainSearch')) {
        // The layout sweep repeatedly searches the same name. Keep it offline.
        const originalFetch = d.defaultView.fetch
        d.defaultView.fetch = (url,opts)=>url==='/api/partner/domain-check'
          ? Promise.resolve(Response.json({domain:JSON.parse(opts.body).domain,channel:'preview',status:'unknown'}))
          : originalFetch.call(d.defaultView,url,opts)
        const field = d.querySelector('#domain')
        field.value = 'blue oak'
        d.querySelector('#domainSearch button[type=submit]').click()
        const other = many('#alternatives button')[1]
        const style = d.defaultView.getComputedStyle(other)
        if (style.color === style.backgroundColor) errors.push('unreadable domain')
        other.click()
        const options = many('#pickedNames input')
        options[1].click()
        if (d.querySelector('#primaryName').textContent !== options[1].nextElementSibling.textContent)
          errors.push('preference')
        if (d.querySelector('dialog[open],#requestNames')) errors.push('unexpected domain request')
        if (d.querySelector('#domainCarry')) {
          d.querySelector('#withHosting').click()
          if (
            d.querySelector('#domainCarry strong').textContent !== d.querySelector('#primaryName').textContent
          )
            errors.push('hosting domain')
        }
      }
      if (many('.allFeatures').length) {
        for (const b of many('.allFeatures')) {
          b.click()
          if (!b.closest('.chosen') || many('.allFeatures[aria-expanded=true]').length !== 1)
            errors.push('plan toggle')
        }
      }
      if (d.querySelector('#fitPanel')) {
        d.querySelector('[data-fit-open]').click()
        for (const [idx, el] of many('.fitLine').entries()) el.querySelectorAll('button')[idx].click()
        if (d.querySelector('#useFit').disabled) errors.push('adviser')
        d.querySelector('#useFit').click()
        if (!many('.tier input')[2].checked) errors.push('suggestion')
        d.querySelector('#compareBtn').click()
        d.querySelector('.diffOnly').click()
      }
      if (d.querySelector('.prep')) {
        const row = d.querySelector('.prep input')
        row.click()
        if (+d.querySelector('.prep progress').value !== many('.prep input:checked').length)
          errors.push('checklist')
        row.click()
      }
      if (
        d.querySelector('#introService') &&
        !d.querySelector('#introText').textContent.includes('a new website')
      )
        errors.push('referral copy')
      const contact = d.querySelector('.contactPage form')
      if (contact) {
        const message = contact.elements.details
        message.value = 'Keep my draft'
        for (const topic of ['support', 'host', 'partners', 'web']) {
          contact.elements.service.value=topic
          contact.elements.service.dispatchEvent(new d.defaultView.Event('change',{bubbles:true}))
          if (contact.elements.service.value !== topic || message.value !== 'Keep my draft' || !message.placeholder)
            errors.push('enquiry topic ' + topic)
        }
      }
      if (d.querySelector('.refOverline')) errors.push('retired partner eyebrow')
      for (const button of many('.footerNav h3 button')) {
        const group = d.getElementById(button.getAttribute('aria-controls'))
        if (w <= 680) {
          if (!button.offsetWidth || group.offsetWidth) errors.push('compact footer')
          button.click()
          if (!group.offsetWidth || button.getAttribute('aria-expanded') !== 'true') errors.push('footer links')
          button.click()
        } else if (!group.offsetWidth || button.offsetWidth) errors.push('wide footer')
      }
      if (!d.querySelector('.footerIntro [data-advisor]')) errors.push('missing project guide')
      if (d.querySelector('.page-home .footerIntro [data-advisor]') && !homeOnly) {
        const hit = sel => d.querySelector(sel).click()
        const choose = i => hit('#guideChoices button:nth-child(' + (i+1) + ')')
        hit('.page-home .footerIntro [data-advisor]')
        const goals = many('#guideChoices button').length
        if (goals !== 5) errors.push('guide goals')
        for (let g=0; g<goals; g++) {
          for (let n=0; n<3; n++) {
            for (let a=0; a<(g===1?4:3); a++) {
              choose(g); choose(n); choose(a)
              const link = new URL(d.querySelector('#guideLink').href)
              const plan = g===0 || (g===1 && a<3)
              if (link.searchParams.has('package') !== plan || (plan && link.searchParams.get('level') !== String(g===0?n:a))) errors.push('guide plan')
              const panel = d.querySelector('#panel')
              if (panel.scrollWidth>panel.clientWidth+1 || !d.querySelector('#guideResult').offsetWidth || !d.querySelector('#guideName').textContent) errors.push('guide result')
              if (d.querySelector('#guideAsk') || !d.querySelector('#guideSave').offsetWidth) errors.push('unexpected guide action')
              hit('#guideBack'); hit('#guideRestart')
            }
          }
        }
        choose(0); choose(2); choose(1)
        hit('#guideSave')
        if (!d.querySelector('#basketItems').textContent.includes('Commerce') || !d.querySelector('#requestList').hidden) errors.push('guide checkout')
        hit('#close')
      }
      const toggle = d.querySelector('.burger')
      if (toggle.offsetWidth) toggle.click()
      if (many('#navigation .navbtn.active').length > 1) errors.push('ambiguous nav')
      const referralLinks = many('.bar .navCommission')
      if (referralLinks.length && referralLinks.filter((badge) => badge.offsetWidth).length !== 1)
        errors.push('referral badge count')
      const nav = d.querySelector('#navigation')
      if (!toggle.offsetWidth && nav.getBoundingClientRect().right > d.querySelector('.navActions').getBoundingClientRect().left)
        errors.push('header overlap')
      for (const b of many('.navbtn[aria-controls]')) {
        b.click()
        const menu = b.nextElementSibling
        if (!menu.offsetWidth || menu.scrollWidth > menu.clientWidth + 1 || !menu.querySelector('.navItem'))
          errors.push('nav ' + b.textContent)
        const rect = menu.getBoundingClientRect()
        const feature = menu.querySelector('.navFeature')
        const column = menu.querySelector('.navColumn:last-of-type')
        if (!toggle.offsetWidth && (!feature || feature.getBoundingClientRect().left < column.getBoundingClientRect().right))
          errors.push('feature card position ' + b.textContent)
        if (!d.defaultView.getComputedStyle(d.querySelector('.bar'), '::before').backdropFilter.includes('blur'))
          errors.push('missing menu blur')
        if (rect.left < -1 || rect.right > w + 1) errors.push('menu outside screen')
        if (many('.navbtn[aria-expanded="true"]').length !== 1) errors.push('open menu count')
        b.click()
        if (!menu.hidden || b.getAttribute('aria-expanded') !== 'false') errors.push('menu did not close')
      }
      if (toggle.offsetWidth) toggle.click()
      if (d.documentElement.scrollWidth > w) errors.push('overflow ' + d.documentElement.scrollWidth)
      if (d.querySelectorAll('h1').length !== 1) errors.push('h1')
      if ([...d.images].some((x) => x.complete && !x.naturalWidth)) errors.push('image')
      for (let node of d.querySelectorAll('.btn,h1,h2:not(.visually),h3,.navrow,.pAuth'))
        if (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 3)
          errors.push(node.className + ' overflow ' + node.textContent.slice(0, 20))
      if (errors.length) log.innerText += w + path + errors.join(' ') + '\n'
    }
    log.innerText += w + ' done\n'
  }
}
// Exercise real destination URLs rather than only checking the generated query strings.
async function industryJourneys() {
  const load = url => new Promise(resolve => {
    frame.onload = () => resolve(frame.contentDocument)
    frame.src = url
  })
  const pages = paths.filter(path=>/^industries\/.+\/$/.test(path))
  if (pages.length !== 11) throw Error('Expected eleven industry websites')
  for (const path of pages) {
    const checks = []
    frame.width = 375
    const source = await load(path)
    const data = JSON.parse(source.querySelector('#landData').textContent)
    const hit = s => source.querySelector(s).click()
    for (const [i,option] of data.options.entries()) {
      hit('[data-land-choice="'+i+'"]')
      for (const term of ['annual','monthly']) {
        hit('[data-land-term="'+term+'"]')
        for (const hosted of [false,true]) {
          if (source.querySelector('#landHost').checked!==hosted) hit('#landHost')
          const url = source.querySelector('#landPlan').href
          const query = new URL(url).searchParams
          if (query.get('industry')!==data.profile || query.get('focus')!==option.id ||
            query.get('term')!==term || query.get('hosting')!==String(+hosted) ||
            source.querySelector('[data-land-start]').href!==url) throw Error('Package link '+path)
          const total = source.querySelector('#landTotal').textContent
          const expected = data.design[option.goal===0?0:option.goal===1?1:2][term]+(hosted?data.hosting[1][term]:0)
          if (!total.startsWith('₹'+expected.toLocaleString('en-IN')+' /')) throw Error('Package price '+path)
          checks.push({url,option,total,hosted,term})
        }
      }
    }
    hit('.landPrep input')
    if (!source.querySelector('.landProgress').textContent.includes('1 of 3') || !source.querySelector('#landBrief').textContent.includes('Download')) throw Error('Checklist '+path)
    for (const {url,option,total,hosted,term} of checks) {
      frame.width = term==='annual' ? 1280 : 375
      const d = await load(url)
      const get = s=>d.querySelector(s)
      const profiles = JSON.parse(get('#wpData').textContent).industries
      if (profiles[get('#wpSector').selectedIndex].id!==data.profile ||
          +get('[name=purpose]:checked').value!==option.goal ||
          !get('#wpPreset').textContent.includes(option.title) ||
          get('#wpExtra').checked!==option.extra ||
          get('#wpHost').selectedIndex!==Number(hosted) ||
          d.querySelectorAll('#wpPages input:checked').length!==(option.single?1:6)) throw Error('Planner preset '+url)
      get('.wpFoot [data-wp-step="1"]').click()
      get('.wpBill [data-wp-step="2"]').click()
      const message=get('.wpReview').innerText
      if (![option.title,option.action,total].every(t=>message.includes(t)) ||
          message.includes(data.extra)!==option.extra ||
          message.includes('Live checkout')!==(option.goal===3)) throw Error('Summary '+url)
      get('#wpCart').click()
      if(!get('#cartContext').textContent.includes(option.title))throw Error('Cart '+url)
      get('#close').click()
    }
    log.innerText += path+' · '+checks.length+' passed\n'
  }
  log.innerText += '132 industry journeys passed\n'
}
async function kitJourneys() {
  for (const w of [320,375,768,920,1100,1440]) {
    frame.width = w
    await new Promise(resolve=>{
      frame.onload=resolve
      frame.src='client-acquisition-hub/'
    })
    const d = frame.contentDocument, win = frame.contentWindow
    const get = s=>d.querySelector(s), hit = s=>get(s).click()
    const assert = (ok,msg)=>{if(!ok)throw Error(w+' '+msg)}
    const fits = () => assert(d.documentElement.scrollWidth<=w,'overflow '+win.location.hash)
    const change = (selector,index) => {
      get(selector).selectedIndex=index
      get(selector).dispatchEvent(new win.Event('change',{bubbles:true}))
    }
    const tool = async id => {
      await new Promise(resolve=>{
        win.addEventListener('hashchange',resolve,{once:true})
        hit('#'+id)
      })
      assert(!get('#kit-'+id).hidden,id)
      fits()
    }
    await d.fonts.ready
    for (const el of d.querySelectorAll('#kitQuiz [value="1"]')) el.click()
    hit('#kitQuiz button')
    assert(get('#status-audit').textContent.includes('7/7'),'quiz')
    hit('.kitSwitch button:last-child')
    const files = new win.DataTransfer()
    const html = '<title>Private title</title><h1>Heading</h1><h2>About</h2><button>Contact</button><img><script>document.title="Imported"</script>'
    files.items.add(new win.File([html],'page.html',{type:'text/html'}))
    get('#kitSource').files = files.files
    hit('#kitFile button')
    for (let i=0;get('#kitAuditResult').hidden && i<50;i++) await new Promise(r=>setTimeout(r,20))
    assert(get('#status-audit').textContent.includes('4/7') && d.title!=='Imported','local checks')
    await tool('migration')
    change('#moveField0',2)
    change('#moveField5',1)
    hit('#kitMove button.btn')
    assert(get('#kitMoveResult').textContent.includes('inventory') && get('#status-migration').textContent==='Resolve blockers','move')
    fits()
    change('#moveField5',3)
    assert(get('#kitMoveResult').hidden,'stale move')
    hit('#kitMove button.btn')
    await tool('names')
    get('#kitName').value='Lotus Studio'
    change('#kitMarket',2)
    hit('#kitBrand button.btn')
    for (const b of [...d.querySelectorAll('#kitSuggestions button')].slice(0,4)) b.click()
    assert(d.querySelectorAll('#status-names button').length===3,'shortlist')
    hit('#status-names button:last-child')
    get('#kitSite').value='https://example.test/private'
    change('#kitTime',1)
    assert(get('#kitCart').disabled && get('#kitSave').disabled,'path rejected')
    get('#kitSite').value='https://example.test'
    change('#kitTime',2)
    hit('#kitReview summary')
    assert(!get('#kitSend,#kitContact'),'duplicate contact form')
    fits()
    hit('#kitCart')
    const brief=get('#cartContext p').textContent
    assert(['example.test','lotusstudio.store','4/7','Within a week','Online store'].every(t=>brief.includes(t)) &&
      !brief.includes('Private title'),'draft '+brief)
    log.innerText += w+' hub journey passed\n'
  }
}
// Use only on an isolated QA origin. Never create a request or contact a provider.
async function cartJourneys(){
  const key='vee.cart.v31',backup='vee.saved.v31'
  if(localStorage.getItem(backup)||sessionStorage.getItem(key)||sessionStorage.getItem('veehoster.shortlist.v1'))
    throw Error('Open the cart check in a clean test session.')
  try {
    for(const width of [320,375,768,1080,1440]){
      frame.width=width
      const open=async path=>{
        await new Promise(resolve=>{frame.onload=resolve;frame.src=path})
        await frame.contentDocument.fonts.ready
      }
      const get=s=>frame.contentDocument.querySelector(s)
      const hit=s=>get(s).click()
      const change=(s,value,type='change')=>{
        get(s).value=value
        get(s).dispatchEvent(new frame.contentWindow.Event(type,{bubbles:true}))
      }
      const assert=(ok,label)=>{if(!ok)throw Error(width+' '+label)}
      const fits=()=>assert(get('#panel').scrollWidth<=get('#panel').clientWidth+1,'dialog width')
      if(review.has('checkout')){
        const options=await (await fetch('/api/partner/checkout-options',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json()
        assert(options.channel==='preview' && ['localhost','127.0.0.1'].includes(location.hostname),'isolated checkout preview required')
        const until=async predicate=>{
          for(let i=0;i<140;i++){
            if(predicate())return
            await new Promise(done=>setTimeout(done,50))
          }
          throw Error(width+' payment timeout '+['#checkoutMode','#checkoutError','#paymentError','#findError','#paymentInfo'].map(s=>get(s).textContent).join(' '))
        }
        await open('pricing/')
        hit('.tier.chosen [data-cart-plan]')
        assert(!get('#payCart').hidden,'checkout missing')
        if(!get('#termYears').hidden){
          hit('[data-prepaid="2"]')
          assert(get('#cartBill').textContent.includes('2 years hosting'),'hosting term')
          hit('[data-prepaid="1"]')
        }
        hit('#cartTools summary')
        hit('#bundleGuide summary')
        change('#bundleType','education')
        change('#bundleBudget','500','input')
        assert(get('#bundleAdvice').textContent.includes('School Digital')&&get('#bundleAdvice').textContent.includes('Above budget'),'recommendation')
        fits()
        hit('#bundleGuide summary')
        hit('#hostingComparison summary')
        hit('[data-fit=wordpress]')
        change('#hostingComparison input[type=number]','3','input')
        assert(get('#hostingComparison').textContent.includes('Recommended for this capacity · Grow'),'capacity recommendation')
        change('#fitBudget','2000','input')
        assert(get('#hostingComparison').textContent.includes('No matching package'),'budget mismatch')
        change('#fitBudget','10000','input')
        change('#fitSpace','60','input')
        assert(get('#hostingComparison').textContent.includes('Recommended for this capacity · Scale'),'storage fit')
        fits()
        hit('#hostingComparison summary')
        const choice=get('#basketDomain select')
        hit('[data-route-choice="4"]')
        assert(choice.selectedIndex===4&&get('[data-route-choice="4"]').getAttribute('aria-pressed')==='true','migration selection')
        if(!get('#siteOptions').hidden){
          assert(get('#siteOptions').textContent.includes('migration brief'),'migration instructions')
          fits()
        }
        hit('[data-route-choice="3"]')
        assert(get('#payCart').hidden&&get('#cartTerms').textContent.includes('Transfer'),'transfer must be reviewed')
        hit('[data-route-choice="3"]')
        assert(choice.selectedIndex===2,'clear domain selection')
        hit('#reviewPayment')
        assert(get('#siteOptions [role=alert]').textContent&&!get('#basketView').hidden,'domain required')
        choice.selectedIndex=0
        choice.dispatchEvent(new frame.contentWindow.Event('change'))
        change('#shortlistName','sample-school.in','input')
        hit('#reviewPayment')
        await until(()=>!get('#checkoutForm').hidden)
        fits()
        change('#checkoutForm [name=buyer]','Preview Buyer','input')
        change('#checkoutForm [name=email]','preview@example.test','input')
        change('#checkoutForm [name=phone]','1234567890','input')
        hit('#checkoutForm button.btn.outline')
        assert(!get('#payNow').hidden,'missing payment review')
        hit('#checkoutForm [name=consent]')
        hit('#payNow')
        await until(()=>!get('#paymentView').hidden && !get('[data-outcome="Failed"]').disabled)
        assert(!sessionStorage.getItem('vee.checkout.v33').includes('example.test'),'saved personal data')
        const ref=get('#orderRef').textContent
        fits()
        if(width===320){
          hit('[data-outcome="Failed"]')
          await until(()=>!get('#retryOrder').hidden)
          hit('#retryOrder')
          await until(()=>get('#paymentInfo').textContent.includes('Attempt 2'))
          assert(get('#orderRef').textContent===ref,'retry changed order')
        }
        await open('./#order='+ref.split(' ')[1])
        await until(()=>!get('#paymentView').hidden && get('#orderRef').textContent===ref)
        hit('[data-outcome="Paid"]')
        await until(()=>get('#paymentInfo').textContent.includes('Paid') && !sessionStorage.getItem(key))
        assert(get('#retryOrder').hidden,'duplicate charge action')
        hit('#close')
        await open('./')
        hit('[data-cart]')
        hit('#trackOrder')
        hit('#resumeOrder')
        await until(()=>!get('#paymentView').hidden)
        assert(get('#orderRef').textContent===ref && get('#paymentInfo').textContent.includes('Paid'),'lost order')
        fits()
        hit('#close')
        sessionStorage.removeItem('vee.checkout.v33')
        log.innerText+=width+' payment journey passed\n'
        continue
      }
      if(review.has('registration')){
        const intake=await (await fetch('/api/partner/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json()
        assert(intake.mode==='test' && intake.registrar==='preview','requires the local simulation')
        const until=async predicate=>{
          for(let i=0;i<100;i++){
            if(predicate())return
            await new Promise(done=>setTimeout(done,50))
          }
          throw Error(width+' lookup timed out '+get('#nameHelp').textContent+' '+get('#cartAvailability').textContent)
        }
        await open('domains/')
        change('#domain','taken.in','input')
        hit('#domainSearch [type=submit]')
        await until(()=>get('#nameHelp').textContent.includes('Taken'))
        assert(get('#addDomain').hidden,'taken should not be sold')
        change('#domain','blue-oak.co.in','input')
        hit('#domainSearch [type=submit]')
        await until(()=>!get('#addDomain').hidden)
        assert(get('#nameHelp').textContent.includes('Simulated'),'wrong mode')
        assert(frame.contentDocument.documentElement.scrollWidth<=width,'domain results overflow')
        hit('#addDomain')
        hit('[data-years="3"]')
        fits()
        assert(get('#cartBill').textContent.includes('1,897'),'registration total')
        hit('#close')
        await open('pricing/')
        hit('.tier.chosen [data-cart-plan]')
        fits()
        assert(get('#basketItems').children.length===2 && get('#cartBill').textContent.includes('1,897'),'combined cart')
        change('#shortlistName','second.in','input')
        assert(get('#registrationTerm').hidden && !get('#cartBill').textContent.includes('1,897'),'stale price')
        hit('#checkCartDomain')
        await until(()=>!get('#attachDomain').hidden)
        hit('#attachDomain')
        hit('[data-years="2"]')
        fits()
        assert(get('#cartBill').textContent.includes('1,398'),'new name rechecked')
        assert(get('#requestList').hidden&&!get('#payCart').hidden,'registration goes to checkout')
        hit('#close')
        sessionStorage.removeItem(key)
        log.innerText+=width+' registration journey passed\n'
        continue
      }
      await open('website-planner/')
      hit('[data-wp-view]:not([hidden]) [data-wp-step="1"]')
      for(const s of ['#wpHost','#wpDomain']){
        get(s).selectedIndex=1
        change(s,get(s).value)
      }
      hit('#wpExtra')
      hit('[data-wp-view]:not([hidden]) [data-wp-step="2"]')
      hit('#wpCart')
      fits()
      assert(get('#cartBill').textContent.includes('25,978'),'planner price')
      assert(get('#cartContext p').textContent.includes('Admissions portal'),'missing planner extras')
      change('#shortlistName','sample-school.in','input')
      hit('[data-cycle="monthly"]')
      change('#promoInput','NOPE')
      hit('#applyPromo')
      assert(get('#promoError').textContent,'bad promotion')
      change('#promoInput','PREVIEW10')
      hit('#applyPromo')
      assert(get('#cartBill').textContent.includes('2,428.20'),'discount')
      hit('#cartKeep')
      assert(!/school|Admissions|PREVIEW10/i.test(localStorage.getItem(backup)),'saved private data')
      await open('pricing/')
      hit('[data-cart]')
      assert(get('#shortlistName').value==='sample-school.in','domain handoff')
      assert(get('#requestList').hidden,'priced cart uses checkout')
      const route=get('#basketDomain select')
      route.selectedIndex=3
      route.dispatchEvent(new frame.contentWindow.Event('change'))
      assert(!get('#requestList').hidden,'review a domain transfer')
      hit('#requestList')
      assert(get('#compose textarea').value.includes('Admissions portal'),'requirements lost')
      change('#compose [name=person]','Sample contact','input')
      change('#compose [name=reply]','qa@example.test','input')
      hit('#compose [type=submit]')
      fits()
      assert(!get('#compose').hidden&&!get('#summary'),'single step enquiry')
      assert(!get('#compose [name=consent]').checked,'no automatic consent')
      assert(!sessionStorage.getItem(key).includes('qa@example.test'),'stored contact')
      hit('#editBasket')
      hit('#close')
      sessionStorage.removeItem(key)
      await open('pricing/')
      hit('[data-cart]')
      assert(!get('#shortlistName').value&&get('#cartBill').textContent.includes('2,698'),'resume')
      hit('#cartForget')
      hit('#close')
      hit('.tier.chosen [data-cart-plan]')
      assert(get('#basketItems').children.length===2 && get('#basketItems').textContent.includes('Grow'),'replace')
      hit('#basketItems .danger')
      hit('#basketItems .danger')
      assert(get('#requestList').hidden&&!sessionStorage.getItem(key),'empty')
      log.innerText+=width+' cart journey passed\n'
    }
  } finally {
    localStorage.removeItem(backup)
    sessionStorage.removeItem(key)
  }
}
// A browser-only owner UI fixture. Server tests independently enforce real authorisation.
async function orderDeskJourney(){
  if(!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Use isolated QA')
  for(const width of [320,768,1440]){
    frame.width=width
    await new Promise(resolve=>{frame.onload=resolve;frame.src='partners/dashboard/'})
    const win=frame.contentWindow, d=frame.contentDocument
    const get=s=>d.querySelector(s)
    const row={id:'O-0123456789AB',name:'Sample Buyer',source:'Cart',stage:'New',service:'Hosting',priority:'Normal',
      email:'sample@example.test',created:Date.now(),original:'New',brief:'Shared hosting',value:0,revision:0,reason:'',task:'',due:'',
      order:{channel:'preview',payment:'Paid',fulfillment:'Ready',total:199000,phone:'1234567890',revision:0,
        updates:[],attempts:[{txn:'V0000000000000000000',attempt:1,state:'Paid',created:Date.now()}]}}
    const billingNow=Date.parse('2027-02-10T05:00Z')
    win.fetch=async(url,options)=>{
      if(url==='/api/partner/crm')return Response.json({rows:[row],hosted:false,live:false,services:['Hosting'],messages:{entries:[]}})
      if(url==='/api/partner/crm-success')return Response.json({sites:[{hostname:'test.in',email:'qa@example.test',price:12000,cost:6000,used:1,capacity:10,provider:'VPS'}],
        customers:[],integrations:[],holds:[],events:[],changes:[],disputes:[]})
      if(url==='/api/partner/crm-operations')return Response.json({checks:{Pricing:false,Policies:null},channel:'preview',
        reviews:[],health:[],jobs:[],costs:[{id:row.id,total:199000,net:199000,paise:50000}],events:[],audit:[],customers:{},renewals:{},tickets:{open:1}})
      if(url==='/api/partner/crm-tickets')return Response.json({staff:[],tickets:[{id:'S-0123456789AB',version:0,state:'Open',lead:row.id,
        action:'Hosting support',details:'Check DNS',priority:'Normal',created:billingNow}]})
      if(url==='/api/partner/crm-ticket')return Response.json({version:0,posts:[]})
      if(url==='/api/partner/crm-monitor')return Response.json({sites:[]})
      if(url==='/api/partner/crm-documents')return Response.json({documents:[],categories:['Agreement']})
      if(url==='/api/partner/crm-care'){
        const member={id:'member',name:row.name,email:row.email,sites:1}
        const site={hostname:'customer.example',provider:'WHM/cPanel',project:'project-123',capacity:100,used:92,
          renewal:'2027-03-30',maintenance:'2027-01-29',price:4000,cost:1200,status:'Online',ssl:'Valid',account:member.id}
        return Response.json(JSON.parse(options.body).account?{account:member,providers:[site.provider],orders:[],sites:[site],
          moves:[{stage:'Access arranged',history:[],lead:row.id,choices:['Scheduled'],sites:[]}],activity:[],services:[],tickets:[],projects:[],messages:[]}:
          {customers:[member],inventory:[site]})
      }
      if(url==='/api/partner/crm-suppliers')return Response.json({keys:['shared:0'],quotes:[],active:[],tax:0})
      if(url==='/api/partner/crm-launch')return Response.json({channel:'preview',customers:{},funnel:{},forecast:{},metrics:{},queue:[],late:[],cancellations:[],work:[],payments:[],settlements:[],products:[],industries:[],suppliers:[]})
      if(url==='/api/partner/crm-content')return Response.json({items:[],targets:['/help/']})
      if(url==='/api/partner/crm-projects')return Response.json({projects:[{id:row.id,name:row.name,stage:'Design',actions:['Share design'],index:2,history:[]}],stages:['Brief','Content','Design']})
      if(url==='/api/partner/crm-files')return Response.json({ready:false,files:[]})
      if(url==='/api/partner/crm-business')return Response.json({channel:'preview',products:[],versions:[],domains:{},groups:[],checks:[],stories:[],services:['Hosting'],votes:[],incidents:[]})
      if(url==='/api/partner/crm-billing'){
        const days=JSON.parse(options.body).days
        const service={lead:row.id,hostname:'sample.example.test',kind:'hosting',bill:'R-0123456789AB',
          total:199000,due:'2027-02-01',payment:'Unpaid',access:'Suspended',suspended:billingNow}
        return Response.json({now:billingNow,channel:'preview',today:'2027-02-10',
          revenue:{days,from:new Date(billingNow-(days-1)*86400000).toISOString().slice(0,10),total:199000,renewals:0,previous:100000},
          payments:[{lead:row.id,kind:'New order',total:199000,checked:billingNow}],
          overdue:[service],overdueTotal:service.total,suspended:[service],
          upcoming:[{...service,due:'2027-02-20',bill:null,total:null,payment:'Unbilled',access:null}],checks:[]})
      }
      if(url==='/api/partner/crm-billing-history'){
        const page=JSON.parse(options.body).page
        return Response.json({channel:'preview',events:[{lead:row.id,ref:'R-0123456789AB',stamp:billingNow,
          event:page?'Hosting setup':'Suspension warning · WhatsApp',state:'Simulated'}],more:!page})
      }
      if(url==='/api/partner/crm-history')return Response.json({results:[]})
      if(url==='/api/partner/crm-order'){
        const data=JSON.parse(options.body)
        if(data.id!==row.id || data.action!=='In progress')throw Error('invalid order action')
        row.order.fulfillment=data.action
        row.order.revision++
        return Response.json({id:row.id})
      }
      throw Error('Unexpected fixture request')
    }
    const until=async fn=>{
      for(let i=0;i<80;i++){
        if(fn())return
        await new Promise(done=>setTimeout(done,40))
      }
      throw Error(width+' CRM order UI failed '+get('#portalContent').textContent.slice(-180))
    }
    win.location.hash='crm'
    await until(()=>get('[data-tab="Orders"]'))
    for(const [label,selector] of Object.entries({Customers:'[data-account]',Today:'[data-op="backup"]',Projects:'[data-project]',Suppliers:'#scenario',Guides:'#guideEditor',Business:'#bookEditor'})){
      get('[data-tab="'+label+'"]').click()
      await until(()=>get(selector))
      if(label==='Customers'){
        get('[data-account]').click()
        await until(()=>get('[data-care="site"]'))
        get('[data-care="site"]').closest('details').open=true
        if(!get('[data-care="move"] input[name="slot"]'))throw Error('Missing migration schedule')
      }
      if(d.documentElement.scrollWidth>width+1)throw Error(label+' overflow '+width)
    }
    get('[data-tab="Operations"]').click()
    await until(()=>get('[data-cost]'))
    get('[data-success]').open=true
    await until(()=>get('[data-profit]'))
    get('[data-profit]').closest('details').open=true
    get('[name=overhead]').value='10'
    get('[name=overhead]').dispatchEvent(new win.Event('input'))
    if(!get('[data-profit]').textContent.includes('50 gross profit'))throw Error('Shared hosting allocation')
    if(d.documentElement.scrollWidth>width+1)throw Error('Operations overflow '+width)
    get('[data-tab="Tickets"]').click()
    await until(()=>get('[data-ticket]'))
    get('[data-ticket]').click()
    await until(()=>get('[data-act="Note"]'))
    if(d.documentElement.scrollWidth>width+1)throw Error('Ticket overflow '+width)
    get('[data-tab="Billing"]').click()
    await until(()=>get('#billingRecords'))
    if(!get('#salesFilters').hidden||!get('#salesMain').textContent.includes('Simulated payments only'))throw Error('Billing context')
    get('[data-period="7"]').click()
    await until(()=>get('[data-period="7"][aria-pressed=true]'))
    for(const [key,label] of Object.entries({overdue:'9 days past due',upcoming:'Unbilled',suspended:'Suspended since',
      checks:'No records',payments:'New order',history:'Suspension warning · WhatsApp'})){
      get('[data-queue="'+key+'"]').click()
      await until(()=>get('#billingRecords').textContent.includes(label))
      if(d.documentElement.scrollWidth>width+1)throw Error('Billing overflow '+width+' '+key)
    }
    get('[data-page="1"]').click()
    await until(()=>get('#billingRecords').textContent.includes('Hosting setup'))
    get('#billingRecords [data-lead]').click()
    await until(()=>get('[data-order-action]'))
    get('#salesClose').click()
    log.innerText+=width+' owner billing journey passed\n'
    get('[data-tab="Orders"]').click()
    if(get('#salesFilters').hidden)throw Error('Filters missing')
    get('[data-stage="Paid"]').click()
    get('.salesRow[data-lead]').click()
    await until(()=>get('[data-order-action]'))
    const dialog=get('#salesDialog')
    if(dialog.scrollWidth>dialog.clientWidth+2 || d.documentElement.scrollWidth>width)throw Error('Orders overflow '+width)
    get('[data-order-action="In progress"]').click()
    await until(()=>get('[data-order-action="Completed"]'))
    get('#salesClose').click()
    get('[data-tab="Billing"]').click()
    await until(()=>get('#billingRecords'))
    log.innerText+=width+' owner order journey passed\n'
  }
}
async function clientJourney(){
  for(const width of [320,375,768,1080,1440]){
    frame.width=width
    sessionStorage.removeItem('vee.dashboard.demo.v39')
    await new Promise(resolve=>{frame.onload=resolve;frame.src='client-dashboard/?demo=1&renewals=1'})
    const d=frame.contentDocument, get=s=>d.querySelector(s)
    const until=async fn=>{
      for(let i=0;i<90;i++){
        if(fn())return
        await new Promise(done=>setTimeout(done,40))
      }
      throw Error(width+' client UI failed '+get('#portalContent').textContent.slice(-230))
    }
    await until(()=>get('#salesDesk'))
    get('.salesNav [data-tab="Setup"]').click()
    if(!get('.vhSetup')||d.documentElement.scrollWidth>width+1)throw Error('Setup overflow '+width)
    get('[data-assist="Website migration"]').click()
    if(get('#serviceRequest select').value!=='Website migration')throw Error('Wrong service request')
    get('#salesClose').click()
    for(const [task,value] of [['check',''],['site','WordPress'],['email','Configured'],['launch','true']]){
      const action=get('[data-step="'+task+'"][data-value="'+value+'"]')
      if(!action)throw Error('Missing setup action '+task)
      action.click()
      await until(()=>!action.isConnected)
      if(d.documentElement.scrollWidth>width+1)throw Error('Setup overflow '+width+' '+task)
    }
    if(get('.vhMeter progress').value!==7)throw Error('Hosting setup incomplete')
    get('.vhSite[aria-pressed=false]').click()
    if(get('.vhMeter progress').max!==4||get('[data-step=site]'))throw Error('Domain setup mixed with hosting')
    for(const tab of ['Overview','Orders','Hosting','Domains','Invoices','Payments','Renewals']){
      get('.salesNav [data-tab="'+tab+'"]').click()
      if(d.documentElement.scrollWidth>width+1)throw Error('Page overflow '+width+' '+tab)
      if(tab==='Overview'){
        get('[data-example=register]').click()
        get('#demoRegistration input').checked=true
        get('#demoRegistration').requestSubmit()
        await until(()=>get('#salesForm')?.textContent.includes('New expiry'))
        if(get('#demoRegistration')||!get('[data-do=invoice]'))throw Error('Registration incomplete')
        get('#salesClose').click()
        get('[data-example=extend]').click()
        if(get('#remind [name=billing]').checked)throw Error('Unexpected billing consent')
        for(const name of ['email','whatsapp','billing'])get('#remind [name='+name+']').checked=true
        get('#remind').requestSubmit()
        await until(()=>get('dialog [role=status]')?.textContent==='Reminder saved.')
        if(!get('#remind [name=billing]').checked)throw Error('Billing consent lost')
        get('[data-do=demoOverdue]').click()
        await until(()=>get('#salesForm')?.textContent.includes('Hosting is suspended'))
        for(const event of ['Overdue payment','Suspension warning'])for(const medium of ['Email','WhatsApp']){
          if(!get('#salesForm').textContent.includes(event+' · '+medium+' · Simulated'))throw Error('Missing billing event '+event)
        }
        get('#renewPay input').checked=true
        get('#renewPay').requestSubmit()
        await until(()=>get('[data-do=Failed]'))
        get('[data-do=Failed]').click()
        await until(()=>get('#renewPay')&&get('#salesForm').textContent.includes('Hosting is suspended'))
        get('#renewPay input').checked=true
        get('#renewPay').requestSubmit()
        await until(()=>get('[data-do=Paid]'))
        get('[data-do=Paid]').click()
        await until(()=>get('#salesForm')?.textContent.includes('Existing subscription extended'))
        if(get('#renewPay')||!get('#salesForm').textContent.includes('WHM reactivation'))throw Error('Reactivation failed')
        get('#salesClose').click()
        get('[data-example=extend]').click()
        for(const medium of ['Email','WhatsApp']){
          if(!get('#salesForm').textContent.includes('Reactivation · '+medium+' · Simulated'))throw Error('Missing reactivation')
        }
        get('#salesClose').click()
        get('[data-example=setup]').click()
        get('[data-do=demoHost]').click()
        await until(()=>get('#salesForm')?.textContent.includes('vhdemo01'))
        get('#salesClose').click()
      }
      get('.salesRow').click()
      const modal=get('#salesDialog')
      if(!modal.open || modal.scrollWidth>modal.clientWidth+2)throw Error('Dialog '+width+' '+tab)
      if(tab==='Invoices'&&!get('[data-do=billDownload]'))throw Error('Invoice download missing')
      if(tab==='Renewals'){
        get('#remind select').value='7'
        get('#remind [name=email]').checked=true
        get('#remind [name=whatsapp]').checked=true
        get('#remind').requestSubmit()
        await until(()=>get('dialog [role=status]')?.textContent==='Reminder saved.')
        if(get('#remind select').value!=='7')throw Error('Reminder lost')
        if(width===320&&get('#serviceRequest')){
          get('#serviceRequest [name=details]').value='Test support question'
          get('#serviceRequest input[type=checkbox]').checked=true
          get('#serviceRequest').requestSubmit()
          await until(()=>get('.salesHistory')?.textContent.includes('Open'))
        }
        for(const medium of ['Email','WhatsApp'])if(!get('#salesForm').textContent.includes(medium+' · Simulated'))throw Error('Missing reminder '+medium)
        for(const result of ['Failed','Paid']){
          get('#renewPay input').checked=true
          get('#renewPay').requestSubmit()
          await until(()=>get('[data-do=Paid]'))
          get('[data-do='+result+']').click()
          await until(()=>get('dialog [role=status]')?.textContent.includes(result))
        }
        if(get('#renewPay')||!get('#salesForm').textContent.includes('New expiry')||!get('#salesForm').textContent.includes('Payment confirmed'))throw Error('Paid renewal offered again')
      }
      get('#salesClose').click()
    }
    get('[data-tab="Inbox"]').click()
    get('[data-read="all"]').click()
    await until(()=>get('#salesNotice').textContent.includes('Notifications updated'))
    if(d.documentElement.scrollWidth>width+1)throw Error('Inbox overflow '+width)
    get('[data-tab="Tickets"]').click()
    await until(()=>get('[data-help]'))
    if(width===320){
      get('[data-ticket]').click()
      await until(()=>get('[data-act="Reply"]'))
      get('[name=body]').value='A support update'
      get('[data-act="Reply"]').click()
      await until(()=>get('#ticketList')?.textContent.includes('A support update'))
    }
    if(d.documentElement.scrollWidth>width+1)throw Error('Ticket overflow '+width)
    log.innerText+=width+' client journey passed\n'
  }
}
const review = new URLSearchParams(location.search)
if (paths.includes(review.get('page'))) {
  frame.width = Math.max(320, Math.min(1920, Number(review.get('w')) || 390))
  frame.src = review.get('page')
} else (review.has("pilot") ? pilotPages() : review.has("clients") ? clientJourney() : review.has("orderDesk") ? orderDeskJourney() : review.has("cart") || review.has("registration") || review.has("checkout") ? cartJourneys() : review.has("hub") ? kitJourneys() : review.has("industry") ? industryJourneys() : run()).catch((e) => (log.innerText += e.message + e.stack))
async function pilotPages(){
  for(const width of [320,390,768,1024,1440,1920]){
    const errors=[]
    for(const path of paths){
      frame.width=width
      await new Promise(done=>{frame.onload=done;frame.src=path||'/'})
      const d=frame.contentDocument
      await d.fonts.ready
      if(d.documentElement.scrollWidth>width+1)errors.push(path+' overflow')
      if(d.querySelectorAll('h1').length!==1||!d.querySelector('main')||!d.querySelector('a[href="#main"]'))errors.push(path+' structure')
      if(!d.querySelector('.basket')||!d.querySelector('#bundleGuide'))errors.push(path+' cart')
      if(d.querySelector('img:not([alt])'))errors.push(path+' image')
    }
    log.innerText+=width+'px · '+paths.length+' pages · '+(errors.join(', ')||'passed')+'\n'
  }
}
