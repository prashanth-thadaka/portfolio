import {launchIssues} from '../server/preflight.mjs'
const sandbox=process.argv[2]==='--sandbox'
const missing=launchIssues(process.env,sandbox)
if(missing.length){
  console.error((sandbox?'Sandbox pilot':'Launch')+' blocked. Check these settings.')
  for(const issue of missing)console.error('- '+issue)
  process.exitCode=1
}else console.log('Configuration checks passed. Provider acceptance tests and explicit approval are still required.')
