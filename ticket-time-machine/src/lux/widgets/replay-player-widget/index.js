import {html,css,nothing} from 'lit'
import {customElement} from 'lit/decorators.js'
import {AIUXWidgetElement,decorators} from '@servicenow/aiux/aiux-components-core'
import {fields} from '../../model.js'
import {date,describe,labels} from '../../format.js'
import {examples} from '../../examples.js'
const {name,description,discoverable,bestFor}=decorators
@customElement('x-12345-replay-ticket-time-machine-replay-player-widget')
@name('Incident replay')
@description('Inspect incident changes and play a sequence of assignments.')
@discoverable(false)
@bestFor('Reviewing a selected incident timeline')
export default class ReplayPlayerWidget extends AIUXWidgetElement {
 static properties={model:{attribute:false},position:{type:Number},playing:{type:Boolean},speed:{type:Number}}
 static styles=css`
 :host{display:block;min-width:0}
 .journey{display:flex;gap:6px;align-items:stretch;margin:16px 0;flex-wrap:wrap}
 .journey button{background:#21485a;color:#f1f8ff;flex:1;padding:8px 5px;font-size:13px;min-width:82px;transition:background .25s}
 .journey button[aria-current=true]{background:#87efd1;color:#103344}
 .journey button span{display:block;font-size:12px;font-weight:400}
 .journey .return{color:#ffcc91}
 @media(prefers-reduced-motion:reduce){.journey button{transition:none}}
 `
 send(action,value){
  this.dispatchEvent(new CustomEvent('replay-control',{detail:{action,value},bubbles:true,composed:true}))
 }
 journey(m,f){
  const visits=[],seen=new Set()
  for(const [i,frame] of m.frames.map((v,i)=>[i,v])){
   const group=frame.state.assignment_group
   if(!group||m.frames[i-1]?.state.assignment_group===group)continue
   visits.push({group,i,repeat:seen.has(group),t:frame.t})
   seen.add(group)
  }
  if(!visits.length||visits.length>8)return nothing
  return html`<div class="journey" role="group" aria-label="Assignment sequence">${visits.map((v,j)=>html`
   <button class=${v.repeat?'return':''} aria-current=${String(this.position>=v.i&&this.position<(visits[j+1]?.i??Infinity)&&f.state.assignment_group===v.group)}
     @click=${()=>this.send('select',v.i)}><span>${v.repeat?'↶ Return':j?'→ Handoff':'First team'}</span>${m.label('assignment_group',v.group)}<span>${date(v.t).slice(5,16)}</span></button>`)}</div>`
 }
 render(){
  const m=this.model,f=m?.frames[this.position]
  if(!f)return nothing
  const i=this.position,end=m.frames.length-1
  const note=m.notes?.[f.t]||examples[m.ticket.sys_id]?.[date(f.t)]
  return html`<section class="tt-player">
   <div class="tt-row"><span class="eyebrow">INCIDENT REPLAY</span><span id="count">${i+1} / ${end+1}</span></div>
   <h2 id="date">${date(f.t)} UTC</h2>
   ${this.journey(m,f)}
   <div id="event" aria-live="polite">${f.events.map(e=>html`<div>${describe(m,e)}</div>`)}</div>
   ${note?html`<div id="context">${note}</div>`:nothing}
   <div id="snapshot">${fields.map(k=>html`<div><small>${labels[k]}</small><strong>${f.state[k]==null?'No verified history':m.label(k,f.state[k])}</strong></div>`)}</div>
   <input id="seek" aria-label="Replay position" type="range" min="0" max=${end} .value=${String(i)} @input=${e=>this.send('select',Number(e.target.value))}>
   <div class="tt-controls">
    <button id="play" ?disabled=${!end} @click=${()=>this.send('play')}>${this.playing?'Pause':i===end?'Replay':'Play'}</button>
    <button id="prev" ?disabled=${!i} @click=${()=>this.send('select',i-1)}>Previous</button>
    <button id="next" ?disabled=${i===end} @click=${()=>this.send('select',i+1)}>Next</button>
    <select id="speed" aria-label="Playback speed" @change=${e=>this.send('speed',Number(e.target.value))}>
     ${[4000,2000,1000].map(ms=>html`<option value=${ms} ?selected=${this.speed===ms}>${2000/ms}×</option>`)}
    </select>
   </div><small>One step per timestamp. Playback compresses elapsed time.</small>
  </section>`
 }
}
