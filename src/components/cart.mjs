import { catalogue, examplePricing } from '../pricing.mjs'
import { enquiries, groups, routes } from '../config.mjs'

// One compact price book for the browser and the Worker. Never accept prices from a form.
export const cartCatalog = {
  examplePricing,
  plans: Object.fromEntries(Object.entries(catalogue).map(([key,{label,service,names,monthly,annual,rows}]) =>
    [key,{label,service,names,monthly,annual,...service==='host'?{features:names.map((_,i)=>rows.slice(0,3).map(r=>r[i+1]))}:{}}])),
  extras: Object.fromEntries([...groups.Hosting,...groups.Services,'domains'].map(k=>[k,routes[k][1]])),
  topics: {...enquiries},
}
