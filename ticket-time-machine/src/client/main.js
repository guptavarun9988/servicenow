import {scenario,stages,business,compact} from './scenarios.js'
import {review} from './insight.js'

﻿import './style.css'
import {load} from './data.js'
import {duration,fields} from './model.js'
const $=id=>document.getElementById(id)
const labels={assignment_group:'Group',assigned_to:'Assignee',state:'State',priority:'Priority'}
const date=t=>new Date(t).toISOString().replace('T',' ').slice(0,19)
const put=(id,text)=>{$(id).textContent=text}
function el(tag,text,cls){
 const node=document.createElement(tag)
 if(text!=null)node.textContent=text
 if(cls)node.className=cls
 return node
}
let m,index=0,timer
function stop(){clearInterval(timer);timer=null;put('play',m&&index===m.frames.length-1?'Replay':'Play')}
function select(i,manual=true){
 if(manual)stop()
 index=i
 const f=m.frames[i],last=m.frames.length-1
 $('seek').value=i
 $('prev').disabled=i===0;$('next').disabled=i===last
 if(i===last)stop()
 else if(!timer)put('play','Play')
 put('count',(i+1)+' / '+(last+1))
 put('date',date(f.t)+' UTC')
 $('event').replaceChildren(...f.events.map(e=>el('div',describe(e))))
 const context=m.notes?.[f.t]
 put('context',context||'')
 $('snapshot').replaceChildren(...fields.map(k=>{
  const d=el('div')
  d.append(el('small',labels[k]),el('strong',f.state[k]==null?'No verified history':m.label(k,f.state[k])))
  return d
 }))
 for(const b of $('stages').children)b.setAttribute('aria-current',String(f.t>=Number(b.dataset.start)&&f.t<Number(b.dataset.end)))
 const rail=$('timeline')
 for(let j=0;j<rail.children.length;j++)rail.children[j].setAttribute('aria-current',String(i===j))
 const b=rail.children[i]
 rail.scrollTop=b.offsetTop-rail.clientHeight/3
}
function describe(e){
 if(e.label)return e.label
 const k=e.fieldname
 return labels[k]+' · '+m.label(k,e.oldvalue)+' → '+m.label(k,e.newvalue)
}
function play(){
 if(timer){stop();return}
 if(index===m.frames.length-1)select(0)
 put('play','Pause')
 timer=setInterval(()=>select(index+1,false),Number($('speed').value))
}
$('play').onclick=play
$('speed').onchange=()=>{if(timer){stop();play()}}
$('prev').onclick=()=>select(index-1)
$('next').onclick=()=>select(index+1)
$('seek').oninput=e=>select(Number(e.target.value))
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})

let office=false
function jumpTo(i){
 select(i)
 document.querySelector('.player').scrollIntoView({block:'nearest'})
 $('play').focus({preventScroll:true})
}
function breakdown(){
 const list=stages(m)
 const total=office?business(m.start,m.stop):m.stop-m.start
 $('clock').hidden=!m.id
 put('clock',office?'Show calendar time':'Show support hours')
 put('basis',office?'Support hours · Mon–Fri, 09:00–17:00 UTC':'Calendar time · includes nights and weekends')
 put('timing',m.id?'Illustrative weekday schedule, no holidays. Includes holds. This is not an SLA clock.':'Calendar time only. No verified support schedule. Includes holds.')
 put('sum',(office?'Support hours':'Calendar time')+' to '+(m.hasResolution?'resolution':m.ticket.closed_at?'closure':'snapshot')+' · '+compact(total))
 $('stages').replaceChildren(...list.map((s,j)=>{
  const ms=office?business(s.start,s.end):s.end-s.start
  const b=el('button'),row=el('div',null,'row')
  b.dataset.start=s.start;b.dataset.end=s.end
  const name=m.label('assignment_group',s.group)
  const text=s.type?name+' · '+s.type:name
  row.append(el('span',text),el('strong',compact(ms)))
  const range=t=>date(t).slice(5,m.id?16:19)
  const bar=el('progress');bar.max=total||1;bar.value=ms;bar.setAttribute('aria-label',text)
  b.append(row,el('small',range(s.start)+' → '+range(s.end)+' UTC'),bar)
  b.onclick=()=>jumpTo(s.i)
  return b
 }))
}
$('clock').onclick=()=>{office=!office;breakdown();select(index)}
const originalFooter=document.querySelector('footer').textContent
function render(){
 office=false;breakdown()
 for(const id of ['gap','agreements'])$(id).hidden=!!m.id
 $('action').hidden=!m.id
 if(m.id)$('action').replaceChildren(el('h2','What to try next'),el('div',m.guide.action))
 document.querySelector('footer').textContent=m.id?'Simulated timeline · Fictional names and events · All timestamps in UTC':originalFooter
 for(const b of document.querySelectorAll('[data-case]'))b.setAttribute('aria-pressed',String(b.dataset.case===m.id))

 put('title',m.ticket.short_description||m.ticket.number)
 put('reference',m.id?'SIMULATED TIMELINE   /   '+date(m.start).slice(0,10)+' · UTC':m.ticket.number+'   /   '+date(m.start)+' UTC')
 $('warnings').replaceChildren(...m.warnings.map(w=>el('p',w,'notice')))
 const tip=review(m)
 if(m.guide&&tip){tip.title=m.guide.headline;tip.detail=m.guide.question}
 const block=$('review')
 block.hidden=!tip
 block.replaceChildren()
 if(tip){
   const copy=el('div'),jump=el('button','Show me where')
   copy.append(el('strong',tip.title),el('div',tip.detail))
   jump.onclick=()=>{select(tip.i);document.querySelector('.player').scrollIntoView({block:'nearest'});$('play').focus({preventScroll:true})}
   block.append(copy,jump)
 }
 const period=m.hasResolution?'resolution':m.ticket.closed_at?'closure':'snapshot'
 const stats=[['Creation to '+period,duration(m.stop-m.start)],['Recorded handoffs to '+period,m.handoffs],m.hasResolution&&m.ticket.closed_at?['Resolution to closure',duration(m.end-m.stop)]:['Current priority',m.label('priority',m.ticket.priority)]]
 if(m.id){
  stats[0][1]=compact(m.stop-m.start)
  stats[1][0]='Team handoffs'
  stats[2]=['Within support hours',compact(business(m.start,m.stop))]
 }
 $('metrics').replaceChildren(...stats.map(([k,v])=>{
  const d=el('div');d.append(el('small',k),el('strong',v));return d
 }))
 put('groupTitle','Assignment time to '+period)
 $('groups').replaceChildren(...m.totals.map(([id,ms])=>{
  const d=el('div'),r=el('div',null,'row'),bar=el('progress')
  const name=m.label('assignment_group',id)
  r.append(el('strong',name),el('span',(m.id?compact:duration)(ms)))
  bar.max=m.stop-m.start;bar.value=ms;bar.setAttribute('aria-label',name)
  d.append(r,bar)
  if(m.holds.has(id))d.append(el('small','Includes '+duration(m.holds.get(id))+' on hold','hold'))
  return d
 }))
 put('quiet',m.longest==null?'Insufficient audit history':duration(m.longest)+' · '+date(m.quietAt)+' to '+date(m.quietAt+m.longest)+' UTC')
 $('sla').replaceChildren(...m.slas.map(s=>{
  const d=el('div',null,'row');d.append(el('span',s.name),el('strong',s.status));return d
 }))
 if(!m.slas.length)put('sla','No readable SLA records.')
 $('seek').max=m.frames.length-1
 $('play').disabled=m.frames.length<2
 $('timeline').replaceChildren(...m.frames.map((f,i)=>{
  const b=el('button')
  b.append(el('small',date(f.t)),...f.events.map(e=>el('span',describe(e))))
  b.onclick=()=>select(i)
  return b
 }))
 $('view').hidden=false
 select(0)
}
async function openTicket(event){
 event?.preventDefault()
 if($('load').disabled)return
 stop();$('view').hidden=true;$('load').disabled=true
 put('message','Reading incident history…')
 try{
   m=await load($('number').value.trim().toUpperCase())
   render();put('message','')
 }catch(e){put('message',e.message||'Unable to load history.')}
 finally{$('load').disabled=false}
}
function mode(sim){
 stop()
 $('view').hidden=true
 $('sim').setAttribute('aria-pressed',String(sim))
 $('live').setAttribute('aria-pressed',String(!sim))

 document.querySelector('form').hidden=sim
 $('library').hidden=!sim
 put('message','')
}
function show(id){
 if($('load').disabled)return
 mode(true);m=scenario(id);render()
}
for(const b of document.querySelectorAll('[data-case]'))b.onclick=()=>show(b.dataset.case)
$('sim').onclick=()=>show('vpn')
$('live').onclick=()=>{if(!$('load').disabled){mode(false);$('number').focus()}}
const params=new URLSearchParams(location.search)
const requested=params.get('incident')
document.querySelector('form').onsubmit=openTicket
if(/^INC[0-9]{1,15}$/.test(requested)){
 $('number').value=requested;mode(false);openTicket()
}else show(['vpn','dock','payroll'].includes(params.get('scenario'))?params.get('scenario'):'vpn')
