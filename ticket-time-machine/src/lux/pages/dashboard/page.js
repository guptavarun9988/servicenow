import {html,css,nothing} from 'lit'
import {customElement} from 'lit/decorators.js'
import {AIUXElement,decorators} from '@servicenow/aiux/aiux-components-core'
import {i18n} from '@servicenow/aiux/aiux-services'
import {scenario,stages,business,compact} from '../../scenarios.js'
import {duration} from '../../model.js'
import {review} from '../../insight.js'
import {load} from '../../data.js'
import {date,describe} from '../../format.js'
import {examples} from '../../examples.js'
import '../../widgets/replay-player-widget/index.js'
const {global}=decorators
const scenarios={vpn:'VPN handoffs',dock:'Dock replacement',payroll:'Payroll export'}
const samples={}
@global(false)
@customElement('x-12345-replay-ticket-time-machine-dashboard')
export default class Dashboard extends AIUXElement {
 static styles=css`:host{display:block;min-width:0}`
 static properties={_m:{state:true},_sim:{state:true},_office:{state:true},_index:{state:true},_speed:{state:true},_playing:{state:true},_busy:{state:true},_error:{state:true},_number:{state:true}}
 static async loader(){return {scenario:'vpn'}}
 constructor(){
  super()
  this._seq=0;this._speed=2000;this._number='';this._sim=true;this._index=0;this._m=scenario('vpn')
  this._visibility=()=>{if(document.hidden)this.stop()}
 }
 connectedCallback(){
  super.connectedCallback()
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',this._visibility)
 }
 disconnectedCallback(){
  this.stop();this._seq++;this._busy=false
  if(typeof document!=='undefined')document.removeEventListener('visibilitychange',this._visibility)
  super.disconnectedCallback()
 }
 firstUpdated(changed){
  super.firstUpdated?.(changed)
  if(typeof location==='undefined')return
  const params=new URLSearchParams(location.search),n=params.get('incident'),id=params.get('scenario')
  if(/^INC[0-9]{1,15}$/.test(n))this.live(n)
  else if(Object.hasOwn(scenarios,id))this.show(id)
 }
 reset(sim){
  this.stop();this._seq++;this._index=0;this._office=false;this._sim=sim;this._busy=false;this._error='';this._m=null
 }
 show(id){this.reset(true);this._m=scenario(id)}
 async live(n){
  this.reset(false);this._number=n.trim().toUpperCase()
  if(!this._number)return
  const seq=this._seq;this._busy=true
  try{const result=await load(this._number);if(seq===this._seq)this._m=result}
  catch(e){if(seq===this._seq)this._error=e.message||'Unable to load history.'}
  finally{if(seq===this._seq)this._busy=false}
 }
 stop(){if(this._timer)clearInterval(this._timer);this._timer=null;this._playing=false}
 play(){
  if(this._playing){this.stop();return}
  if(this._index===this._m.frames.length-1)this._index=0
  this._playing=true
  this._timer=setInterval(()=>{
   if(++this._index>=this._m.frames.length-1)this.stop()
  },this._speed)
 }
 select(i,jump=false){
  this.stop()
  this._index=Math.min(Math.max(0,i),this._m.frames.length-1)
  if(jump){
   const player=this.renderRoot.querySelector('#player')
   player?.scrollIntoView({block:'nearest'})
   player?.shadowRoot?.querySelector('#play')?.focus({preventScroll:true})
  }
 }
 control(e){
  const {action,value}=e.detail
  if(action==='select')this.select(value)
  if(action==='play')this.play()
  if(action==='speed'){this._speed=value;if(this._playing){this.stop();this.play()}}
 }
 updated(changed){
  super.updated?.(changed)
  if(changed.has('_index')||changed.has('_m')){
   const rail=this.renderRoot.querySelector('#timeline')
   const current=rail?.children[this._index]
   if(current)rail.scrollTop=current.offsetTop-rail.clientHeight/3
  }
 }
 breakdown(m,period){
  const office=m.id&&this._office,span=(a,b)=>office?business(a,b):b-a
  const total=span(m.start,m.stop),t=m.frames[this._index].t
  return html`<section id="breakdown"><div class="tt-row"><h2>Where did the time go?</h2>
  <button id="clock" ?hidden=${!m.id} @click=${()=>{this.stop();this._office=!this._office}}>${office?'Show calendar time':'Show support hours'}</button></div>
  <small>${office?'Support hours · Mon–Fri, 09:00–17:00 UTC':'Calendar time · includes nights and weekends'}</small>
  <div id="stages">${stages(m).map(s=>{
   const val=span(s.start,s.end),name=m.label('assignment_group',s.group)+(s.type?' · '+s.type:'')
   const range=x=>date(x).slice(5,m.id?16:19)
   return html`<button aria-current=${String(t>=s.start&&t<s.end)} @click=${()=>this.select(s.i,true)}>
    <span class="tt-row"><span>${name}</span><strong>${compact(val)}</strong></span>
    <small>${range(s.start)} → ${range(s.end)} UTC</small>
    <progress max=${total||1} value=${val} aria-label=${name}></progress></button>`
  })}</div>
  <strong id="sum">${office?'Support hours':'Calendar time'} to ${period} · ${compact(total)}</strong>
  <small>${m.id?'Illustrative weekday schedule, no holidays. Includes holds. This is not an SLA clock.':'Calendar time only. No verified support schedule. Includes holds.'}</small></section>`
 }
 result(m){
  const tip=review(m),period=m.hasResolution?'resolution':m.ticket.closed_at?'closure':'snapshot'
  const fmt=m.id?compact:duration
  const stats=[['Creation to '+period,fmt(m.stop-m.start)],['Team handoffs',m.handoffs],m.id?['Within support hours',compact(business(m.start,m.stop))]:m.hasResolution&&m.ticket.closed_at?['Resolution to closure',duration(m.end-m.stop)]:['Current priority',m.label('priority',m.ticket.priority)]]
  return html`<div id="view">
   <div id="reference" class="eyebrow">${m.id?'SIMULATED TIMELINE':m.ticket.number} · ${date(m.start)} UTC ${examples[m.ticket.sys_id]?'· Training case with accelerated updates':''}</div>
   <h1 id="title">${m.ticket.short_description||m.ticket.number}</h1>
   <div id="warnings">${m.warnings.map(w=>html`<p class="notice">${w}</p>`)}</div>
   ${tip?html`<section id="review"><div><strong>${m.guide?.headline||tip.title}</strong>${m.guide?.question||tip.detail}</div><button @click=${()=>this.select(tip.i,true)}>Show me where</button></section>`:nothing}
   <section id="metrics">${stats.map(([k,v])=>html`<div><small>${k}</small><strong>${v}</strong></div>`)}</section>
   <div class="tt-grid"><div>
   <x-12345-replay-ticket-time-machine-replay-player-widget id="player" .model=${m} .position=${this._index} .playing=${this._playing} .speed=${this._speed} @replay-control=${this.control}></x-12345-replay-ticket-time-machine-replay-player-widget>
   ${m.guide?html`<section id="action"><h2>What to try next</h2>${m.guide.action}</section>`:nothing}
   <section><h2>Assignment time to ${period}</h2><div id="groups">${m.totals.map(([id,ms])=>html`
    <div class="tt-row"><strong>${m.label('assignment_group',id)}</strong><span>${fmt(ms)}</span></div>
    <progress max=${m.stop-m.start||1} value=${ms} aria-label=${m.label('assignment_group',id)}></progress>
    ${m.holds.has(id)?html`<small class="hold">Includes ${fmt(m.holds.get(id))} on hold</small>`:nothing}`)}</div>
    <small>Elapsed assignment time includes holds. It does not measure effort.</small></section>
   ${m.id?nothing:html`<section><h2>Longest gap between tracked changes</h2>
    ${m.longest==null?'Insufficient audit history':duration(m.longest)+' · '+date(m.quietAt)+' to '+date(m.quietAt+m.longest)+' UTC'}
    <small>Only state, priority, group and assignee changes count. Work may have continued between updates.</small></section>
    <section><h2>Service level agreements</h2><div id="sla">${m.slas.length?m.slas.map(s=>html`<div class="tt-row"><span>${s.name}</span><strong>${s.status}</strong></div>`):'No readable SLA records.'}</div>
    <small>Current SLA stages. An end time does not identify when a breach occurred.</small></section>`}
   </div><div>${this.breakdown(m,period)}
   <section class="rail"><div class="tt-row"><h2>Event history</h2><span>UTC</span></div><div id="timeline">
   ${m.frames.map((f,i)=>html`<button aria-current=${String(i===this._index)} @click=${()=>this.select(i,true)}><small>${date(f.t)}</small>${f.events.map(e=>html`<span>${describe(m,e)}</span>`)}</button>`)}
   </div></section></div></div>
   <footer>${m.id?'Simulated timeline · Fictional names and events · All timestamps in UTC':'Read-only · Current names and labels · Missing audit entries can affect reconstructed intervals.'}</footer></div>`
 }
 render(){
  return html`<header><div class="brand"><span class="logo" aria-hidden="true">↶</span>${i18n.getMessage('Ticket Time Machine')}</div>
   <div class="modes"><button id="sim" aria-pressed=${String(this._sim)} @click=${()=>this.show('vpn')}>Scenario Replay</button>
   <button id="live" aria-pressed=${String(!this._sim)} @click=${()=>this.live(this._number)}>Live Replay</button></div></header>
   <main>${this._sim?html`<nav id="library" aria-label="Simulated cases"><strong>Simulated cases</strong>
    ${Object.keys(scenarios).map(id=>html`<button data-case=${id} aria-pressed=${String(this._m?.id===id)} @click=${()=>this.show(id)}>${scenarios[id]}</button>`)}</nav>`:html`
    <form @submit=${e=>{e.preventDefault();this.live(this.renderRoot.querySelector('#number').value)}}>
     <label for="number">Incident</label><input id="number" .value=${this._number} placeholder="INC0000060" maxlength="18" required ?disabled=${this._busy}>
     <button id="load" ?disabled=${this._busy}>Load replay</button>
    </form>
    ${Object.keys(samples).length?html`<nav aria-label="Training records"><strong>PDI records</strong>
     ${Object.keys(samples).map(n=>html`<button data-ticket=${n} aria-pressed=${String(this._m?.ticket.number===n)} @click=${()=>this.live(n)}>${samples[n]}</button>`)}</nav>`:nothing}`}
    <p id="message" role="status">${this._busy?'Reading incident history…':this._error||nothing}</p>
    ${this._m?this.result(this._m):nothing}</main>`
 }
}
