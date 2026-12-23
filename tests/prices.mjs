import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { catalogue, examplePricing } from '../src/pricing.mjs'

const amount = (n) =>
  '₹' +
  n.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })
const tableRow = (cells) => '| ' + cells.join(' | ') + ' |'
const report = [
  '# Plan review',
  '',
  examplePricing
    ? 'These are example prices and features for review. Confirm scope, billing, renewal terms and taxes before a public release.'
    : 'Confirm scope, billing, renewal terms and taxes against the offer approved for publication.',
  '',
  'Update the catalogue in src/pricing.mjs, then run `node tests/prices.mjs` from the source directory to validate every group and refresh this sheet. Eight rows are visible and eight more expand inline.',
  '',
  'All amounts are in Indian rupees. Annual savings compare twelve monthly bills with one annual bill. The annual equivalent is rounded to two decimal places for display. Each enquiry carries the full invoice amount for the selected period.',
  '',
]
let count = 0
for (const [key, group] of Object.entries(catalogue)) {
  const { label, monthly, annual, tag, names, rows } = group
  const title = group.service === 'host' ? label + ' hosting' : label
  for (const values of [monthly, annual, tag, names]) assert.equal(values.length, 3, key)
  assert.equal(new Set(names).size, 3, key)
  assert.equal(rows.length, 16, key)
  assert.equal(new Set(rows.map((row) => row[0])).size, 16, key)
  for (const row of rows) {
    assert.equal(row.length, 4, key)
    assert.ok(
      row.every((s) => typeof s === 'string' && s.trim().length > 0),
      key,
    )
  }
  for (const n of [...monthly, ...annual]) assert.ok(Number.isFinite(n) && n > 0, key)
  const savings = annual.map((a, i) => 12 * monthly[i] - a)
  assert.ok(
    savings.every((n) => n >= 0),
    key + ' annual rate exceeds twelve months',
  )
  report.push(
    '## ' + title,
    '',
    group.intro,
    '',
    tableRow(['Item', ...names]),
    '| --- | --- | --- | --- |',
    tableRow(['Use case', ...tag]),
    tableRow(['Monthly bill', ...monthly.map(amount)]),
    tableRow(['Annual bill', ...annual.map(amount)]),
    tableRow(['Monthly equivalent', ...annual.map((n) => amount(n / 12))]),
    tableRow(['Annual savings', ...savings.map(amount)]),
    ...rows.map(tableRow),
    '',
  )
  count += names.length
}
writeFileSync('docs/Pricing.md', report.join('\n'))
console.log(
  count + ' plans, ' + count * 2 + ' invoice amounts and ' + count * 16 + ' feature values checked.',
)
