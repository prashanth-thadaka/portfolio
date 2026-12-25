// In-process, read-only journeys on the actual preview Worker, with an isolated database.
import assert from 'node:assert/strict'
import {database} from '../server/db.mjs'
import app from '../dist/server/index.js'
import {routes} from '../src/config.mjs'
const base='https://review.test'
const env={DB:database(),VH_ENVIRONMENT:'preview'}
const before=globalThis.fetch
const measurements=[]
let unexpected=0
globalThis.fetch=async()=>{unexpected++;throw Error('Outbound network disabled')}
try{
  const users=Array.from({length:100},(_,i)=>i)
  const paths=Object.values(routes).map(([path])=>path)
  const visit=async(path,id,body)=>{
    const start=performance.now()
    const res=await app.fetch(new Request(base+'/'+path,body?{
      method:'POST',headers:{origin:base,'content-type':'application/json','CF-Connecting-IP':'192.0.2.'+(id+1)},body:JSON.stringify(body)
    }:{}),env)
    assert.equal(res.status,200,path)
    if(body){
      const x=await res.json()
      assert.equal(x.channel,'preview')
      assert.equal(x.profile,undefined)
      assert.ok(x.prices.total>0)
    }else assert.match(await res.text(),/<h1[ >]/)
    measurements.push(performance.now()-start)
  }
  assert.equal(paths.length,60)
  await Promise.all(users.map(async i=>{
    await visit('',i)
    await visit(['pricing/','website-planner/','domains/','hosting/web-hosting/'][i%4],i)
    await visit('api/partner/checkout-options',i,{hostingDomain:'sample'+i+'.in',cart:{items:[{key:'shared',tier:i%3}],term:i%2?'monthly':'annual',code:''}})
  }))
  assert.equal(unexpected,0)
  assert.equal(env.DB.prepare('SELECT COUNT(*) n FROM shop_orders').bind().first().n,0)
  measurements.sort((a,b)=>a-b)
  console.log('100 concurrent simulated journeys, '+measurements.length+' responses, local p95 '+Math.ceil(measurements[284])+' ms')
}finally{globalThis.fetch=before}
