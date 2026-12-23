export const fields=['assignment_group','assigned_to','priority','state']
export const time=s=>s?Date.parse(s.replace(' ','T')+'Z'):NaN
export const duration=ms=>{
 const n=Math.floor(ms/1000)
 return [Math.floor(n/3600)+'h',Math.floor(n/60)%60+'m',n%60+'s'].join(' ')
}
export function replay(ticket,rows,slas=[],now=Date.now()){
 const start=time(ticket.sys_created_on)
 const end=ticket.closed_at?time(ticket.closed_at):now
 if(!Number.isFinite(start+end)||end<start) throw Error('The ticket has inconsistent dates.')
 const warnings=[]
 const history=rows.filter(r=>fields.includes(r.fieldname)).map(r=>({...r,t:time(r.sys_created_on)}))
 .sort((a,b)=>a.t-b.t||Number(a.record_checkpoint)-Number(b.record_checkpoint))
 const invalid=history.some(r=>!(r.t>=start&&r.t<=end)||r.oldvalue==null||r.newvalue==null)
 const audits=history.filter(r=>r.t>=start&&r.t<=end&&r.oldvalue!=null&&r.newvalue!=null)
 if(invalid) warnings.push('Some changes have missing values or fall outside the recorded lifetime.')
 if(!audits.length) warnings.push('No readable audit changes. The current record cannot establish past ownership.')
 const first={},unknown=new Set()
 for(const key of fields){
   const list=audits.filter(r=>r.fieldname===key)
   if(!list.length){first[key]=null;continue}
   if(invalid||list.some((r,i)=>i&&list[i-1].newvalue!==r.oldvalue)||list.at(-1).newvalue!==ticket[key]){
     warnings.push('History does not reconcile for '+key+'. Historical values are hidden.')
     unknown.add(key)
   }
   first[key]=unknown.has(key)?null:list[0].oldvalue
 }
 const changes=audits.filter(r=>r.fieldname==='assignment_group'&&r.oldvalue!==r.newvalue)
 if(Number(ticket.reassignment_count)>changes.length){
   unknown.add('assignment_group');first.assignment_group=null
   warnings.push('Fewer group changes than the reassignment counter. Ownership durations are unavailable.')
 }
 const moments=new Map()
 function add(t,event){
   if(!(t>=start&&t<=end))return
   if(!moments.has(t)) moments.set(t,[])
   moments.get(t).push(event)
 }
 add(start,{label:'Incident created'})
 for(const r of audits)add(r.t,r)
 const resolved=time(ticket.resolved_at)
 const hasResolution=resolved>=start&&resolved<=end&&['6','7'].includes(ticket.state)
 if(hasResolution)add(resolved,{label:'Latest resolution'})
 for(const s of slas){
   add(time(s.start_time),{label:'SLA started · '+s.name})
   add(time(s.end_time),{label:'SLA ended · '+s.name})
 }
 add(end,{label:ticket.closed_at?'Incident closed':'Snapshot taken'})
 const state={...first}, totals=new Map(),holds=new Map(),stop=hasResolution?resolved:end
 let longest=0,quietAt=start,last=start
 for(const r of [...audits,{t:stop}]){
   if(r.t>stop)continue
   if(r.t-last>longest){longest=r.t-last;quietAt=last}
   last=r.t
 }
 const dates=[...moments.keys()].sort((a,b)=>a-b)
 const frames=dates.map((t,i)=>{
   const events=moments.get(t)
   for(const r of events)if(r.fieldname&&!unknown.has(r.fieldname))state[r.fieldname]=r.newvalue
   const span=Math.max(0,Math.min(dates[i+1]??end,stop)-t)
   const group=state.assignment_group
   if(span)totals.set(group,(totals.get(group)||0)+span)
   if(span&&state.state==='3')holds.set(group,(holds.get(group)||0)+span)
   return {t,events,state:{...state},span}
 })
 return {frames,start,end,stop,hasResolution,holds,totals:[...totals].sort((a,b)=>b[1]-a[1]),warnings,
   longest:audits.length&&!invalid?longest:null,quietAt,
   handoffs:changes.filter(r=>r.oldvalue&&r.newvalue&&r.t<=stop).length}
}
