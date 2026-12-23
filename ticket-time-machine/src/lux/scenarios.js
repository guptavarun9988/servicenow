import {replay,time,fields} from './model.js'
const H=3600000
export function business(a,b){
 let total=0
 for(let day=Math.floor(a/(24*H))*24*H;day<b;day+=24*H){
  const weekday=new Date(day).getUTCDay()
  if(weekday>0&&weekday<6)total+=Math.max(0,Math.min(b,day+17*H)-Math.max(a,day+9*H))
 }
 return total
}
export function compact(ms){
 const mins=Math.floor(ms/60000),s=Math.floor(ms/1000)%60
 return [mins>=60?Math.floor(mins/60)+'h':'',mins%60?mins%60+'m':'',s?s+'s':''].filter(Boolean).join(' ')||'0m'
}
const cases={
 vpn:{
 title:'VPN connects, but internal sites won’t open',
 headline:'26h 20m to resolve. Only 20m on the final assignment.',
 question:'The ticket went back to Service Desk for DNS settings. Could the first handoff have included them?',
 action:'At intake, compare access by hostname and IP, then record the DNS servers on the VPN adapter. Attach those results before routing to Network.',
 steps:[
 ['14 09:00','','','1','3','A replacement laptop connects to VPN. Public sites load, but the intranet and time entry site fail.'],
 ['14 09:15','Service Desk','Maya Chen','2','3','The tunnel is connected. Service Desk confirms both failures but does not collect DNS settings.'],
 ['14 10:30','Network','Jon Bell','2','3','Network receives a request to check the VPN gateway.'],
 ['14 15:45','Service Desk','Maya Chen','2','3','The gateway is healthy. Network needs the DNS server list and a test using the intranet IP address.'],
 ['15 09:30','Service Desk','Alex Lim','2','3','The intranet works by IP. The laptop is using public DNS servers.'],
 ['15 11:00','Network','Jon Bell','2','3','The second handoff includes the adapter settings and both connection tests.'],
 ['15 11:20','Network','Jon Bell','6','3','Network restores the internal DNS profile. The employee verifies both sites by name.']
 ]},
 dock:{
 title:'Both monitors go blank after the laptop wakes',
 headline:'A 68-hour vendor hold crossed a weekend.',
 question:'Hardware owned the ticket throughout the hold. How much of that time fell inside support hours?',
 action:'Record the vendor reference, next follow-up and loaner decision when placing a ticket on hold. Review the vendor wait separately from hands-on repair.',
 steps:[
 ['11 13:00','','','1','3','The employee has to reconnect the dock after every meeting.'],
 ['11 13:15','Service Desk','Ana Silva','2','3','Both displays work when connected directly to the laptop.'],
 ['11 14:00','Hardware','Eli Wong','2','3','The issue follows the dock across two laptops.'],
 ['11 15:00','Hardware','Eli Wong','3','3','Awaiting vendor authorization. Hardware sends the serial number, issues a loaner and schedules a Monday follow-up.'],
 ['14 11:00','Hardware','Eli Wong','2','3','The vendor approves the replacement. Hardware installs a spare.'],
 ['14 12:00','Hardware','Eli Wong','6','3','Both displays reconnect after three sleep and wake cycles.']
 ]},
 payroll:{
 title:'Overnight shifts are missing from the payroll export',
 headline:'The first file was fixed. The next scheduled export failed.',
 question:'The incident reopened 18 hours after resolution. Which test would have caught the recurring fault?',
 action:'Compare the next scheduled export with the payroll preview for employees whose shifts cross midnight. Record the result before resolving.',
 steps:[
 ['15 09:00','','','1','3','Payroll reports missing overnight shifts in the CSV. The payroll preview is correct.'],
 ['15 09:20','Service Desk','Ana Silva','2','3','The analyst reproduces the missing rows.'],
 ['15 10:00','Applications','Ravi Shah','2','2','A payroll deadline is at risk. The export team takes ownership.'],
 ['15 14:00','Applications','Ravi Shah','6','2','A manual export includes the missing employees. The incident is marked resolved.'],
 ['16 08:00','Applications','Ravi Shah','2','2','Payroll reopens the incident. The scheduled run dropped the same overnight shifts.'],
 ['16 10:00','Applications','Nora Tan','2','2','The team corrects the shift date filter and arranges to verify the next scheduled run.'],
 ['17 09:00','Applications','Nora Tan','6','2','The scheduled export now matches payroll preview, including every overnight shift.']
 ]}
}
export function scenario(id){
 if(!Object.hasOwn(cases,id))throw Error('Unknown scenario')
 const c=cases[id],rows=[],notes={},prior={}, stamps=[]
 for(const [i,step] of c.steps.map((s,i)=>[i,s])){
  const [when,assignment_group,assigned_to,state,priority,note]=step
  const stamp='2026-12-'+when+':00'
  stamps.push(stamp);notes[time(stamp)]=note
  const values={assignment_group,assigned_to,state,priority}
  for(const fieldname of fields){
   if(i&&prior[fieldname]!==values[fieldname])rows.push({fieldname,oldvalue:prior[fieldname],newvalue:values[fieldname],sys_created_on:stamp,record_checkpoint:i})
   prior[fieldname]=values[fieldname]
  }
 }
 const ticket={...prior,sys_created_on:stamps[0],resolved_at:stamps.at(-1),short_description:c.title}
 const model=replay(ticket,rows,[],time(ticket.resolved_at))
 for(const f of model.frames){
  f.state.priority??=prior.priority
  f.events=f.events.filter(e=>e.label!=='Snapshot taken')
 }
 function label(k,v){
  if(!v)return 'Unassigned'
  if(k==='state')return {1:'New',2:'In progress',3:'On hold',6:'Resolved'}[v]
  return k==='priority'?'P'+v:v
 }
 return {...model,ticket,slas:[],label,notes,id,guide:c}
}
export function stages(m){
 const result=[]
 m.frames.forEach((f,i)=>{
  if(!f.span)return
  const group=f.state.assignment_group
  const type=f.state.state==='3'?'On hold':f.state.state==='6'?'Resolved before reopening':''
  const last=result.at(-1)
  if(last&&last.group===group&&last.type===type){last.end=f.t+f.span;return}
  result.push({i,group,type,start:f.t,end:f.t+f.span})
 })
 return result
}
