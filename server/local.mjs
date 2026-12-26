import { createServer } from 'node:http'
import { database } from './db.mjs'
import app from '../dist/server/index.js'
import { localRoles } from '../scripts/local-roles.mjs'
const isolated=process.argv.includes('--demo')
if(!isolated&&process.env.VH_SANDBOX_SETUP)throw Error('Use sandbox:prepare for configuration checks or sandbox:pilot for offline tests. This HTTP server cannot receive HTTPS payment callbacks.')
if(isolated&&!process.stdout.isTTY)throw Error('Use a private interactive terminal for sample access.')
const demo=isolated?localRoles():null
const env=demo?{...demo.bindings,DB:database()}:{ VH_DEMO_USERS: process.env.VH_DEMO_USERS, CLIENT_CPANEL_ORIGIN: process.env.CLIENT_CPANEL_ORIGIN, DB: database('test.sqlite'), HUB_LIVE: process.env.HUB_LIVE, OWNER_PARTNER_ID: process.env.OWNER_PARTNER_ID }
if(demo){
  globalThis.fetch=async()=>{throw Error('No outbound requests from the sample workspace')}
}else{
  for (const name of ['RC_READS','RC_CURRENCY','RC_SUBRESELLER_ID','VH_RC_PRODUCTS','CLIENT_FACTOR_KEY','VH_ANALYTICS','CLIENT_NAMESERVERS','CLIENT_HOSTING_IPV4','RC_TEST_USER_ID','RC_TEST_API_KEY','RC_TEST_NAMESERVERS','RC_TEST_REGISTER'])
    env[name]=process.env[name]
  if (process.env.RC_MODE==='sandbox') env.RC_MODE='sandbox'
  if(process.env.PAYU_MODE==='sandbox'){
    for(const name of ['PAYU_MODE','PAYU_TEST_KEY','PAYU_TEST_SALT','PAYU_PUBLIC_ORIGIN'])env[name]=process.env[name]
  }
  // Optional local simulation. Never schedule real provider writes on the development server.
  if(process.env.SERVICE_AUTOMATION==='preview' && !env.PAYU_MODE && env.HUB_LIVE!=='true'){
    env.SERVICE_AUTOMATION='preview'
    if(process.env.HOSTING_ACCESS==='preview'){
      env.HOSTING_ACCESS='preview'
      env.HOSTING_GRACE_DAYS=process.env.HOSTING_GRACE_DAYS
    }
    setInterval(()=>app.scheduled({},env).catch(()=>console.error('Preview schedule failed')),60000).unref()
  }
}
const port = process.argv.indexOf('--port')
createServer(async (req, res) => {
  try {
    if(demo&&req.headers.host!=='127.0.0.1:'+req.socket.localPort){
      res.writeHead(403).end()
      return
    }
    const request = new Request('http://' + req.headers.host + req.url, {
      method: req.method,
      headers: req.headers,
      ...(req.method === 'POST' ? { body: req, duplex: 'half' } : {}),
    })
    const result = await app.fetch(request, env)
    res.writeHead(result.status, Object.fromEntries(result.headers))
    res.end(Buffer.from(await result.arrayBuffer()))
  } catch {
    res.writeHead(500).end()
  }
}).listen(port >= 0 ? Number(process.argv[port + 1]) : 4173, '127.0.0.1',function(){
  if(!demo)return
  console.log('Local samples only. Stop this process to discard all accounts and sessions.')
  console.log('http://127.0.0.1:'+this.address().port+'/partners/dashboard/?demo=workspace')
  console.table(demo.logins)
  demo.logins.length=0
})
