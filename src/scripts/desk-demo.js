  function exampleDesk(role,current){
      const now=Date.now(), stamp=offset=>now+offset*86400000, date=offset=>salesDay(stamp(offset))
      const rows=[], all=[]
      function record(slug,name,total,payment,note,kind='hosting'){
        const id='DEMO-'+String(rows.length+1).padStart(3,'0'),hostname=slug+'.example.test'
        rows.push({id,hostname,name,note,service:kind==='hosting'?'Hosting':'Domain services',created:now,stage:'Won',source:'Cart',value:total,email:slug+'@example.test',order:{payment,total,channel:'preview',fulfillment:payment==='Paid'?'Completed':'Awaiting payment',attempts:[],updates:[]}})
        return {lead:id,bill:id,hostname,kind,total,payment}
      }
      const held={...record('cedar','Cedar Academy',399900,'Unpaid','Hosting was suspended after the grace period. Reactivation requires a verified payment and confirmed restoration.'),
        due:date(-10),access:'Suspended',suspended:stamp(-2)}
      const late={...record('marigold','Marigold Cafe',199000,'Failed','The last attempt failed. The renewal is still outstanding.'),
        due:date(-3),access:'Scheduled',suspendOn:date(5)}
      const pending={...record('fern','Fern Clinic',89900,'Pending','Awaiting confirmation from the payment gateway.','domain'),due:date(-1)}
      const upcoming=[
        {...record('crest','Crest Realty',99900,'Unpaid','Annual domain renewal due in two days.','domain'),due:date(2)},
        {...record('grove','Grove Studio',349900,'Unpaid','Annual hosting renewal. The invoice has been issued.'),due:date(12)},
        {...record('bay','Bay Market',549900,'Unpaid','Annual hosting renewal. The invoice has been issued.'),due:date(24)}]
      const clients=['Maple School','Aster Books','Pine Dental','Canvas Studio','Elm Textiles','Lotus Kitchen','Pearl Homes','Olive Market','Clover Cafe','Coral Press','Arch Designs','Oak Academy']
      clients.forEach((name,i)=>{
        const renew=i%3===0
        const item=record(name.split(' ')[0].toLowerCase(),name,[399900,249900,649900,199000,349900][i%5],'Paid',
          i===0?'Payment verified. Hosting access was restored and the subscription extended.':renew?'The hosting subscription was renewed.':'The new hosting order was paid and provisioned.')
        all.push({...item,kind:renew?'Renewal':'New order',checked:stamp(-[1,3,5,9,13,18,24,28,36,49,75,106][i])})
      })
      const events=[
        [all[0],'Reactivation · Email','Simulated',-0.7],[all[0],'Hosting access','Restored',-0.8],
        [all[0],'Hosting renewal','Completed',-0.8],[late,'Overdue payment · WhatsApp','Simulated',-1],
        [held,'Hosting access','Suspended',-2],[all[1],'Hosting setup','Completed',-2.9],
        [upcoming[0],'Renewal · Email','Simulated',-3],[held,'Suspension warning · Email','Simulated',-4],
        [all[0],'Hosting access','Suspended',-6],[held,'Overdue payment · WhatsApp','Simulated',-9]
      ].map(([r,event,state,offset])=>({lead:r.lead,ref:r.bill,event,state,stamp:stamp(offset)}))
      const sum=list=>list.reduce((a,r)=>a+r.total,0)
      const sample=async(op,{days}={})=>{
        if(op==='crm-billing-history')return {channel:'preview',events,more:false}
        if(op!=='crm-billing')throw Error('Sample is read only')
        const from=date(1-days)
        const payments=all.filter(r=>salesDay(r.checked)>=from)
        const previous=all.filter(r=>salesDay(r.checked)<from&&salesDay(r.checked)>=date(1-2*days))
        return {channel:'preview',today:date(0),now,payments,overdue:[held,late],overdueTotal:held.total+late.total,
          upcoming,suspended:[held],checks:[pending],revenue:{days,from,total:sum(payments),
            renewals:sum(payments.filter(r=>r.kind==='Renewal')),previous:sum(previous)}}
      }
    const services=['Website design','Hosting','Domain services','SEO & marketing','Software development']
    const seed=['Bluebird Academy','Nova Foods','Cedar Studio','Evergreen Clinics','Lotus Homes','Pearl Textiles','Vista Labs','Elm Books','Mango Cafe','Northstar School','Urban Mart','Sage Health']
    if(role==='Partner'){
      const leads=JSON.parse(sessionStorage.getItem('vh.demo.partner')||'null')||seed.map((client,i)=>{
        const stage=['Submitted','Quoted','Paid','Approved','Contacted','Paid','Quoted'][i%7]
        const quote=['Paid','Approved','Quoted'].includes(stage)?[1800000,2450000,999000,459000,1350000][i%5]:0
        const submitted=stamp(-1-i*2)
        return {id:'L-'+(1400+i),client,email:'client'+i+'@example.test',service:services[i%5],stage,quote,
          submitted,commission:Math.round(quote*.3),brief:'Please review the requirements for '+services[i%5]+'.',
          trail:stage==='Submitted'?[]:[{stage,quote,created:submitted+3600000,note:instruction[stage]}]}
      })
      demoPartner=async(op,data)=>{
        if(op==='logout')return demoExit()
        if(op==='submit'){
          if(!data.consent||!data.email.endsWith('.test'))throw Error('Use a fictional .test email and confirm permission.')
          const id='L-'+crypto.randomUUID().slice(0,8)
          leads.unshift({...data,id,stage:'Submitted',quote:0,commission:0,submitted:Date.now(),trail:[]})
          sessionStorage.setItem('vh.demo.partner',JSON.stringify(leads))
          return {id}
        }
        if(op!=='dashboard')throw Error('Unavailable in this demo.')
        return {user:{name:'Arjun Rao',email:'partner@example.test',id:'P-410027'},leads,services}
      }
      return
    }
    const contacts=JSON.parse(sessionStorage.getItem('vh.demo.crm')||'null')||seed.map((name,i)=>{
      const stage=['New','Contacted','Qualified','Proposal','Won','Proposal','Lost'][i%7]
      const open=salesOpen({stage})
      return {name,id:'M-'+(2600+i),email:'contact'+i+'@example.test',stage,original:'New',source:'Manual',
        service:services[i%5],priority:i%3?'Normal':'High',value:[1850000,499900,129900,2490000,3799000][i%5],
        brief:'Discuss the scope, schedule and available packages for '+services[i%5]+'.',revision:0,
        created:stamp(-i*2-1),closed:open?null:stamp(-i),due:open?date(i-1):'',task:open?'Review project scope':'',
        reason:stage==='Lost'?'Timing':''}
    })
    const snapshot=()=>({role,example:true,rows:[...(role==='Billing'?[]:contacts),...(role==='CRM'?[]:rows)],services,hosted:true,live:false,messages:{entries:[]}})
    const request=async(op,data={})=>{
      if(op.startsWith('crm-billing'))return sample(op,data)
      if(op==='crm')return snapshot()
      if(op==='logout')return demoExit()
      const index=contacts.findIndex(r=>r.id===data.id), r=contacts[index]
      if(op==='crm-history')return {results:r?.history||[]}
      if(data.email&&!data.email.endsWith('.test'))throw Error('Please use fictional .test addresses.')
      let id=data.id
      if(op==='crm-create'){
        id='M-'+crypto.randomUUID().slice(0,8)
        contacts.unshift({...data,id,created:Date.now(),original:'New',stage:'New',value:0,source:'Manual',revision:0})
      }else if(r&&op==='crm-delete')contacts.splice(index,1)
      else if(r&&['crm-contact','crm-save'].includes(op)){
        Object.assign(r,data,{revision:r.revision+1})
        r.closed=salesOpen(r)?null:Date.now()
        r.history=[{created:Date.now(),action:'Updated',stage:r.stage,note:data.note,value:r.value},...r.history||[]]
      }else throw Error('This action is unavailable for sample records.')
      sessionStorage.setItem('vh.demo.crm',JSON.stringify(contacts))
      return {id}
    }
    salesDesk(snapshot(),request,current)
  }
