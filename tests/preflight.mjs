import {launchIssues} from '../server/preflight.mjs'
const args=process.argv.slice(2)
const sandbox=args[0]==='--sandbox',prepare=sandbox&&args[1]==='--prepare'
if(args.length>(prepare?3:sandbox?1:0)){
  console.error('Use check:launch, check:sandbox or sandbox:prepare with all, payu, domains, payu-domains or whm.')
  process.exitCode=2
}else{
  const missing=launchIssues(process.env,sandbox,prepare?(args[2]||process.env.VH_SANDBOX_SETUP||'all'):'')
  if(missing.length){
    console.error((prepare?'Sandbox preparation':sandbox?'Sandbox pilot':'Launch')+' blocked. Check these settings.')
    for(const issue of missing)console.error('- '+issue)
    process.exitCode=1
  }else console.log('Configuration checks passed. No connections were made. Provider acceptance and explicit approval are still required.')
}
