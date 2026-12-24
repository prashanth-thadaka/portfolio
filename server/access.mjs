// Freeze the grace period at issue. Old invoices are never enrolled retroactively.
function accessEnabled(env,channel){
  return enabledFor(env,channel)&&env.HOSTING_ACCESS===channel&&
    (channel!=='live'||env.RENEWALS_ENABLED==='true'&&env.PAYU_LIVE_ENABLED==='true'&&!baseBook(env).examplePricing)&&
    (channel==='preview'||!!payuSettings(env)?.verify)
}
function accessPolicy(env,q,channel,bill,now){
  const grace=env.HOSTING_GRACE_DAYS??'7'
  if(!accessEnabled(env,channel)||env.HOSTING_RESTORE_ONLY==='true'||!/^(?:[0-9]|1[0-9]|2[0-7])$/.test(grace))return []
  return [q(`INSERT INTO hosting_access(bill,channel,suspend_on,marker,updated)
    SELECT b.id,h.channel,date(b.due,?),?,? FROM renewal_bills b
    JOIN service_jobs h ON h.id=b.lead AND h.source=h.id AND h.kind='hosting' AND h.state='Completed'
    WHERE b.id=? AND b.kind='hosting' AND h.channel=? AND b.hostname=h.host AND h.username IS NOT NULL`,
    '+'+(Number(grace)+1)+' days','Veehoster overdue '+key(12),now,bill,channel)]
}
const canStartRenewal=`NOT EXISTS(SELECT 1 FROM hosting_access WHERE bill=? AND state NOT IN ('Scheduled','Exempt','Suspended'))`
const accessSource=`FROM renewal_bills b
  JOIN client_services s ON s.lead=b.lead AND s.kind='hosting' AND s.hostname=b.hostname AND s.renewal=b.due
  JOIN shop_orders o ON o.id=s.lead AND o.payment='Paid' AND o.fulfillment='Completed'
  JOIN inquiries i ON i.id=o.id
  JOIN service_jobs h ON h.id=o.id AND h.source=h.id AND h.kind='hosting' AND h.host=s.hostname
    AND h.state='Completed' AND h.channel=o.channel
  WHERE b.kind='hosting' AND b.id=hosting_access.bill AND o.channel=hosting_access.channel
  AND COALESCE((SELECT stage FROM crm_sales WHERE lead=o.id ORDER BY revision DESC LIMIT 1),'New')<>'Lost'`
// Recheck nonpayment inside the final write claim. A pending checkout freezes suspension.
const unpaidHosting=`EXISTS(SELECT 1 ${accessSource}
  AND EXISTS(SELECT 1 FROM client_accounts c WHERE c.channel=o.channel AND c.email=i.email AND c.password_hash IS NOT NULL)
  AND NOT EXISTS(SELECT 1 FROM shop_orders p WHERE p.id=b.id AND
    (p.payment<>'Failed' OR p.channel<>o.channel OR p.total<>b.total OR p.fulfillment<>'Awaiting payment'
      OR NOT EXISTS(SELECT 1 FROM service_jobs j WHERE j.id=p.id AND j.source=b.lead AND j.channel=o.channel
        AND j.kind='hosting' AND j.host=b.hostname AND j.state='Awaiting payment')))
  AND NOT EXISTS(SELECT 1 FROM client_requests c WHERE c.lead=b.lead AND c.kind='hosting' AND c.due=b.due AND c.action='Cancel hosting' AND c.state='Completed')
  AND NOT EXISTS(SELECT 1 FROM ledger_entries l WHERE l.lead=b.id AND l.kind='Partial')
  AND NOT EXISTS(SELECT 1 FROM payment_attempts a WHERE a.lead=b.id AND a.state<>'Failed')
  AND COALESCE((SELECT stage FROM crm_sales WHERE lead=b.id ORDER BY revision DESC LIMIT 1),'New')<>'Lost')`

async function whmAccount(whm,user,host,email){
  const result=await whmCall(whm,'accountsummary',{user})
  const accounts=result?.data?.acct
  if(Number(result?.metadata?.result)!==1||!Array.isArray(accounts)||!accounts.length)return 'Unknown'
  const a=accounts[0]
  if(accounts.length!==1||!a||a.user!==user||user===whm.owner||a.domain!==host||a.plan!==whm.plan||
      a.owner!==whm.owner||String(a.email??a.contactemail).toLowerCase()!==email)return 'Mismatch'
  return String(a.suspended)==='0'?'Active':String(a.suspended)==='1'?'Suspended':'Unknown'
}
// A locked, replaced or unrelated suspension is never ours to lift.
async function suspensionRecord(whm,user,marker,expectedTime){
  const r=await whmCall(whm,'listsuspended',{})
  if(Number(r?.metadata?.result)!==1||!Array.isArray(r.data?.account))return null
  const rows=r.data.account.filter(row=>row?.user===user)
  if(!rows.length)return null
  const a=rows[0],time=Number(a.unixtime)
  if(rows.length!==1||a.owner!==whm.owner||String(a.is_locked)!=='0'||a.reason!==marker||
      !Number.isSafeInteger(time)||time<=0||expectedTime!=null&&time!==expectedTime)return false
  return time
}
async function checkSuspension(q,channel,now,row){
  const {bill,username,hostname,email,marker,whm}=row,preview=channel==='preview'
  const setReview=note=>q(`UPDATE hosting_access SET state='Review',updated=?,note=?
    WHERE bill=? AND state=? AND next_check=?`,now,note,bill,row.state,now+120000).run()
  const pending=()=>row.checks>=12?setReview('WHM status is unconfirmed. Contact support for review.'):
    q(`UPDATE hosting_access SET next_check=?,updated=?,note='Waiting for WHM confirmation.'
      WHERE bill=? AND state=? AND next_check=?`,now+300000,now,bill,row.state,now+120000).run()
  if(!whm||!username||!['monthly','annual'].includes(row.period)||row.provider!==(preview?'preview':whm.origin+'|'+whm.owner)||row.package!==whm.plan||
     row.host!==hostname||row.term!==(row.period==='monthly'?'1 month':'1 year'))
    return setReview('Hosting configuration needs owner review.')
  const read=()=>whmAccount(whm,username,hostname,email)
  if(row.state==='Scheduled'){
    const state=preview?'Active':await read()
    if(state==='Unknown')return pending()
    if(state!=='Active')return setReview('Check the existing hosting account and any separate suspension.')
    if(!preview){
      // Verify the reseller can inspect holds before suspending an account.
      const list=await whmCall(whm,'listsuspended',{})
      if(Number(list?.metadata?.result)!==1)return setReview('WHM suspension records are unavailable. Contact support.')
      const records=list.data?.account??[]
      if(!Array.isArray(records)||records.some(a=>a?.user===username))
        return setReview('Check the existing WHM restrictions before continuing.')
    }
    const lock=await q(`UPDATE hosting_access SET state='Suspending',suspend_sent=?,checks=0,updated=?,
      note='Confirming hosting suspension.' WHERE bill=? AND state='Scheduled' AND next_check=?
      AND suspend_sent IS NULL AND ${unpaidHosting}`,now,now,bill,now+120000).run()
    if(!lock.meta.changes)return
    row.state='Suspending'
    row.checks=0
    if(!preview){
      const r=await whmCall(whm,'suspendacct',{user:username,reason:marker,disallowun:'0','leave-ftp-accts-enabled':'0'})
      if(r?.metadata&&Number(r.metadata.result)!==1)return setReview('WHM declined suspension. Check account status.')
    }
  }
  // After an interrupted write only read WHM. Repeating a write could override a later owner action.
  const status=preview?'Suspended':await read()
  if(status==='Mismatch')return setReview('Hosting account details changed. Contact support.')
  if(status!=='Suspended')return pending()
  const time=preview?Math.floor(now/1000):await suspensionRecord(whm,username,marker)
  if(time===false)return setReview('A separate hosting restriction needs owner review.')
  if(!time)return pending()
  await q(`UPDATE hosting_access SET state='Suspended',provider_time=?,suspended=?,updated=?,
    note='Hosting suspended for this unpaid invoice.' WHERE bill=? AND state='Suspending' AND next_check=?`,
    time,now,now,bill,now+120000).run()
}
async function processOverdue(env,q,channel,now){
  if(!accessEnabled(env,channel))return
  const due=`channel=? AND next_check<=? AND (state='Suspending' OR
    (state='Scheduled' AND ?=1 AND suspend_on<=? AND ${unpaidHosting}))`
  const args=[channel,now,checkoutPaused(env)||env.HOSTING_RESTORE_ONLY==='true'?0:1,renewalDay(now)]
  const {results}=await q(`SELECT bill FROM hosting_access WHERE ${due}
    ORDER BY state DESC,next_check,suspend_on LIMIT 3`,...args).all()
  for(const {bill} of results){
    const lease=await q(`UPDATE hosting_access SET next_check=?,checks=checks+1
      WHERE bill=? AND ${due}`,now+120000,bill,...args).run()
    if(!lease.meta.changes)continue
    const row=await q(`SELECT a.*,b.hostname,b.term,o.cart,i.email,h.provider,h.package,h.username,h.host
      FROM hosting_access a JOIN renewal_bills b ON b.id=a.bill JOIN shop_orders o ON o.id=b.lead
      JOIN inquiries i ON i.id=o.id JOIN service_jobs h ON h.id=o.id WHERE a.bill=?`,bill).first()
    const cart=JSON.parse(row.cart),item=hostItem(cart)
    row.period=cart.term
    row.whm=item&&whmSettings(env,channel,item)
    await checkSuspension(q,channel,now,row)
  }
}

// Only the paid hosting renewal job may restore an account.
async function restoreHosting(q,j,whm,now){
  const preview=j.channel==='preview'
  const read=()=>whmAccount(whm,j.account,j.host,j.email)
  if(j.access==='Suspended'){
    if(!preview){
      const status=await read()
      if(status==='Unknown')return 'Wait'
      if(status!=='Suspended')return 'Review'
      const match=await suspensionRecord(whm,j.account,j.marker,j.provider_time)
      if(match===null)return 'Wait'
      if(!match)return 'Review'
    }
    const locked=await q(`UPDATE hosting_access SET state='Restoring',restore_sent=?,updated=?,
      note='Payment confirmed. Checking reactivation.'
      WHERE bill=? AND state='Suspended' AND restore_sent IS NULL AND suspended IS NOT NULL AND marker=?
      AND EXISTS(SELECT 1 ${accessSource}) AND EXISTS(SELECT 1 FROM service_jobs WHERE id=? AND state='Verifying'
        AND ${serviceGuard} AND ${serviceScope})`,now,now,j.id,j.marker,j.id).run()
    if(!locked.meta.changes)return 'Wait'
    if(!preview){
      const result=await whmCall(whm,'unsuspendacct',{user:j.account})
      if(result?.metadata&&Number(result.metadata.result)!==1)return 'Review'
    }
  }
  const status=preview?'Active':await read()
  return status==='Active'?'Active':status==='Mismatch'?'Review':'Wait'
}
