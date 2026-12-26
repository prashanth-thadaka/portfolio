// This entry point is packaged with the review Worker only. No scheduled handler.
import review from '../dist/server/index.js'
import {launchIssues} from '../server/preflight.mjs'

const sandboxOrigin='https://sandbox.veehoster.com'
const sandboxPublicPosts=new Set(['/api/payu/webhook','/api/payu/return'])
const sandboxHeaders={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}
const sandboxStop=(status,headers={})=>new Response(null,{status,headers:{...sandboxHeaders,...headers}})

async function sandboxAuthorized(request,password){
  const supplied=request.headers.get('Authorization')||''
  if(!supplied.startsWith('Basic ')||supplied.length>512)return false
  const hash=async value=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))
  const [provided,expected]=await Promise.all([hash(supplied),hash('Basic '+btoa('sandbox:'+password))])
  let different=0
  for(let i=0;i<expected.length;i++)different|=provided[i]^expected[i]
  return different===0
}

export default {
  async fetch(request,bindings,ctx){
    const url=new URL(request.url)
    if(url.origin!==sandboxOrigin)return sandboxStop(404)
    const callback=request.method==='POST'&&sandboxPublicPosts.has(url.pathname)
    const password=bindings.VH_SANDBOX_PASSWORD
    if(typeof password!=='string'||!/^[-_a-zA-Z0-9]{32,128}$/.test(password))return sandboxStop(503)
    if(!callback&&!await sandboxAuthorized(request,password))
      return sandboxStop(401,{'WWW-Authenticate':'Basic realm="Veehoster sandbox"'})
    const fixed={VH_SANDBOX_SETUP:'payu-domains',VH_ENVIRONMENT:'preview',
      PAYU_MODE:'sandbox',PAYU_PUBLIC_ORIGIN:sandboxOrigin,RC_MODE:'sandbox',HUB_LIVE:'false',
      MESSAGING_MODE:'preview',SERVICE_AUTOMATION:'off',HOSTING_ACCESS:'off',RC_READS:'off',
      RC_TEST_REGISTER:'false',RC_TEST_AUTO_REGISTER:'false',RC_TEST_RENEW:'false'}
    const conflicts=Object.entries(fixed).some(([key,value])=>bindings[key]!==undefined&&bindings[key]!==value)
    const issues=launchIssues({...bindings,...fixed},true,'payu-domains')
    if(conflicts)issues.push('Remove conflicting mode or origin settings')
    if(!bindings.DB?.prepare)issues.push('Bind the sandbox D1 database as DB')
    if(!issues.length){
      try{
        const row=await bindings.DB.prepare('SELECT origin FROM vh_sandbox_identity WHERE id=1').bind().first()
        if(row?.origin!==sandboxOrigin)throw Error()
      }catch{issues.push('Check the isolated sandbox schema')}
    }
    if(!callback&&url.pathname==='/_sandbox/status'&&request.method==='GET')
      return Response.json({configured:!issues.length,issues,providerConnections:'untested',automation:'off'},
        {status:issues.length?503:200,headers:sandboxHeaders})
    if(issues.length)return sandboxStop(503)
    // Pass through only the sandbox bindings. Never forward the tester password.
    const {DB,PAYU_TEST_KEY,PAYU_TEST_SALT,RC_TEST_USER_ID,RC_TEST_API_KEY}=bindings
    const env={...fixed,DB,PAYU_TEST_KEY,PAYU_TEST_SALT,RC_TEST_USER_ID,RC_TEST_API_KEY}
    const headers=new Headers(request.headers)
    headers.delete('Authorization')
    const response=await review.fetch(new Request(request,{headers}),env,ctx)
    const out=new Response(response.body,response)
    for(const [k,v] of Object.entries(sandboxHeaders))out.headers.set(k,v)
    return out
  }
}
