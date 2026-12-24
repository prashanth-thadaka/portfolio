// Date fields are calendar days in India. Money is stored and summed in paise.
export const salesStages = ['New','Contacted','Qualified','Proposal','Won','Lost']
export const salesPriorities = ['High','Normal','Exploring']
export const salesSources = ['Toolkit','Referral','Manual','Cart','Planner','Pricing','Website','Contact']
// The additional website channels share the existing inquiries foreign key.
export function salesKeys(row) {
  if (row.source === 'Manual') return [null,null,row.id]
  if (row.source === 'Referral') return [null,row.id,null]
  return [row.id,null,null]
}
export const salesReasons = ['Budget','Timing','No response','Chose another provider','Not a fit','Other']
export const salesDay = (ms=Date.now()) => new Date(ms+19800000).toISOString().slice(0,10)
export const salesOpen = r => !['Won','Lost'].includes(r.stage)
export function salesMetrics(rows) {
  const wins = rows.filter(r=>r.stage==='Won')
  const lost = rows.filter(r=>r.stage==='Lost').length
  const open = rows.filter(salesOpen)
  const total = set => set.reduce((sum,r)=>sum+r.value,0)
  const rate = n => n ? Math.round(1000*wins.length/n)/10+'%' : '—'
  return {count:rows.length, open:open.length, pipeline:total(open), won:wins.length,
    lost, bookings:total(wins), conversion:rate(rows.length), winRate:rate(wins.length+lost),
    days:wins.length ? Math.round(wins.reduce((sum,r)=>sum+(r.closed-r.created),0)/8640000/wins.length)/10 : null}
}
export function salesTasks(rows, today) {
  const pending = rows.filter(r=>salesOpen(r) && r.due)
    .sort((a,b)=>a.due.localeCompare(b.due) || salesPriorities.indexOf(a.priority)-salesPriorities.indexOf(b.priority))
  return {Overdue:pending.filter(r=>r.due<today),Today:pending.filter(r=>r.due===today),
    Upcoming:pending.filter(r=>r.due>today),Unscheduled:rows.filter(r=>salesOpen(r) && !r.due)}
}
export function salesFilter(rows, filters, today) {
  const start = filters.days ? new Date(Date.parse(today)-(filters.days-1)*86400000).toISOString().slice(0,10) : ''
  const query = filters.query.trim().toLowerCase()
  return rows.filter(r=>(!filters.source || r.source===filters.source) &&
    (!filters.service || r.service===filters.service) && (!start || salesDay(r.created)>=start) &&
    (!query || [r.id,r.name,r.email,r.service,r.referrer,...(r.order?.attempts||[]).flatMap(a=>[a.txn,a.reference])].join(' ').toLowerCase().includes(query)))
}
