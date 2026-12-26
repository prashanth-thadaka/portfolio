// Ephemeral credentials for loopback review only. No production or hosted bindings.
import {randomBytes,pbkdf2Sync} from 'node:crypto'
export function localRoles(){
  const logins=[],users={}
  for(const role of ['Owner','CRM','Billing','Client','Partner']){
    const id=role.toLowerCase()+'.demo',password=randomBytes(18).toString('base64url')
    const salt=randomBytes(16).toString('hex')
    const hash=pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')
    users[id]={role,salt,hash}
    logins.push({role,id,password})
  }
  return {logins,bindings:{VH_ENVIRONMENT:'preview',VH_DEMO_USERS:JSON.stringify(users)}}
}
