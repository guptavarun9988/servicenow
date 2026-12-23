import {fields,replay} from './model.js'
export async function load(number){
 if(!/^INC\d{1,15}$/.test(number))throw Error('Enter an incident number such as INC0000060.')
 let now
 async function read(table,query,columns,limit=201,display=false){
   const params=new URLSearchParams({sysparm_query:query,sysparm_fields:columns,sysparm_limit:String(limit),sysparm_exclude_reference_link:'true',sysparm_display_value:String(display)})
   const r=await fetch('/api/now/table/'+table+'?'+params,{headers:{Accept:'application/json','X-UserToken':globalThis.__CSRF_TOKEN__||window.g_ck||''},cache:'no-store',signal:AbortSignal.timeout(18000)})
   if(!r.ok)throw Error('Cannot read '+table+' (HTTP '+r.status+'). Check your session and access.')
   if(!now)now=Date.parse(r.headers.get('Date'))||Date.now()
   const rows=(await r.json()).result
   if(!Array.isArray(rows))throw Error('Unexpected response for '+table+'.')
   if(rows.length>=limit||Number(r.headers.get('X-Total-Count'))>rows.length)throw Error('Incomplete '+table+' history. Check permissions or record limits.')
   return rows
 }
 const [ticket]=await read('incident','number='+number,'sys_id,sys_created_on,sys_mod_count,closed_at,resolved_at,reassignment_count,short_description,number,'+fields.join(','),2)
 if(!ticket||!/^\w{32}$/.test(ticket.sys_id))throw Error('Incident not found or unavailable to this account.')
 const notices=[]
 const optional=(promise,message)=>promise.catch(()=>{notices.push(message);return []})
 const [rows,slas,names,choices]=await Promise.all([
 read('sys_audit','documentkey='+ticket.sys_id+'^tablename=incident^fieldnameIN'+fields.join(',')+'^ORDERBYsys_created_on^ORDERBYrecord_checkpoint','fieldname,sys_created_on,oldvalue,newvalue,record_checkpoint',1001),
 optional(read('task_sla','task='+ticket.sys_id+'^ORDERBYstart_time','sys_id,start_time,end_time,stage',101),'SLA details unavailable.'),
 optional(read('task_sla','task='+ticket.sys_id,'sys_id,sla,stage',101,true),'SLA names unavailable.'),
 optional(read('sys_choice','nameINincident,task^elementINpriority,state^language=en^inactive=false','name,element,value,label'),'Using numeric state and priority codes.')
 ])
 for(let i=0;i<slas.length;i++){ const s=slas[i]
   const n=names.find(x=>x.sys_id===s.sys_id)
   const title=n?.sla||'SLA '+(i+1)
   s.name=names.filter(x=>x.sla===title).length>1?title+' · '+s.sys_id.slice(0,6):title
   s.status=n?.stage||s.stage||'Unknown'
 }
 const labels=new Map()
 for(const c of choices.sort((a,b)=>Number(a.name==='incident')-Number(b.name==='incident')))labels.set(c.element+c.value,c.label)
 await Promise.all(['assignment_group','assigned_to'].map(async key=>{
  const ids=[...new Set([ticket[key],...rows.filter(r=>r.fieldname===key).flatMap(r=>[r.oldvalue,r.newvalue])].filter(x=>/^[0-9a-f]{32}$/.test(x)))]
  for(let i=0;i<ids.length;i+=50){
   const refs=await optional(read(key==='assignment_group'?'sys_user_group':'sys_user','sys_idIN'+ids.slice(i,i+50).join(','),'sys_id,name',51),'Some names are unavailable.')
   for(const ref of refs)if(ref.name)labels.set(key+ref.sys_id,ref.name)
  }
 }))
 const [latest]=await read('incident','sys_id='+ticket.sys_id,'sys_mod_count',2)
 if(!latest||latest.sys_mod_count!==ticket.sys_mod_count)throw Error('Incident changed during loading. Reload the replay.')
 const model=replay(ticket,rows,slas,now)
 model.warnings.push(...new Set(notices))
 function label(k,v){
  if(v==null)return 'Unknown'
  if(!v)return 'Unassigned'
  const l=labels.get(k+v)
  if(k==='priority')return l?.startsWith(v)?l:'P'+v+(l?' · '+l:'')
  if(k==='state')return l||'State '+v
  return l||'Unavailable · '+v.slice(0,6)
 }
 return {...model,ticket,slas,label}
}
