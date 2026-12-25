import assert from 'node:assert/strict'
import { plannerData as data } from '../src/components/website-planner.mjs'
import { websiteEstimate } from '../src/scripts/planner-model.mjs'
import { catalogue } from '../src/pricing.mjs'

assert.equal(new Set(data.industries.map(p => p.id)).size,20)
for (const p of data.industries) {
  assert.equal(new Set(p.pages).size,5)
  assert.ok(data.goals[p.goal] && p.advice && p.action && p.extra)
}
let count = 0
for (const goal of [0,1,2,3])
for (const pages of [1,2,6,7,12])
for (const tier of [null,0,1,2])
for (const term of ['monthly','annual'])
for (const hosting of [0,1,2])
for (const domain of [0,1,2]) {
  const state = {goal, pages, tier, term, hosting, domain, extras:['Copywriting']}
  const r = websiteEstimate(data,state)
  const expected = Math.max(tier || 0, pages > 6 ? 2 : 0,[pages === 1 ? 0 : 1,1,2,2][goal])
  const bill = period => catalogue.design[period][expected]+(hosting ? catalogue[hosting===1?'shared':'wordpress'][period][0] : 0)
  assert.equal(r.chosen,expected)
  assert.equal(r.invoice,bill(term))
  assert.equal(r.year,bill(term)*(term==='monthly'?12:1))
  assert.equal(r.savings,bill('monthly')*12-r.year)
  assert.equal(r.separate.includes('Live checkout and payment integration'),goal===3)
  assert.equal(r.separate.some(v=>v.includes('Domain')),domain!==0)
  assert.equal(r.separate.includes('Booking integration'),goal===1 && expected===2)
  assert.ok(r.separate.includes('Copywriting'))
  count++
}
console.log('20 industry profiles and '+count+' package combinations passed.')
