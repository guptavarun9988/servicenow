import test from 'node:test'
import assert from 'node:assert/strict'
import {scenario,stages,compact,business} from '../src/client/scenarios.js'
import {review} from '../src/client/insight.js'
for(const [id,total,hours,kind] of [['vpn','26h 20m','10h 20m','return'],['dock','71h','7h','hold'],['payroll','48h','16h','reopen']]){
 test(id+' stages partition elapsed time and scheduled time',()=>{
  const m=scenario(id),list=stages(m)
  assert.deepEqual(m.warnings,[])
  assert.equal(review(m).kind,kind)
  assert.equal(compact(m.stop-m.start),total)
  assert.equal(list.reduce((v,s)=>v+s.end-s.start,0),m.stop-m.start)
  assert.equal(compact(list.reduce((v,s)=>v+business(s.start,s.end),0)),hours)
  assert.equal(list.at(-1).end,m.stop)
  for(const f of m.frames)assert(m.notes[f.t])
 })
}
test('VPN consolidates assignee changes but keeps repeat visits separate',()=>{
 const m=scenario('vpn'),a=stages(m)
 assert.equal(m.handoffs,3)
 assert.deepEqual(a.map(s=>compact(s.end-s.start)),['15m','1h 15m','5h 15m','19h 15m','20m'])
 assert.equal(compact(business(a[3].start,a[3].end)),'3h 15m')
})
test('weekend hold has four weekday hours',()=>{
 const s=stages(scenario('dock')).find(s=>s.type==='On hold')
 assert.equal(compact(s.end-s.start),'68h')
 assert.equal(compact(business(s.start,s.end)),'4h')
})
test('payroll shows resolved interval separately',()=>{
 const s=stages(scenario('payroll')).find(s=>s.type==='Resolved before reopening')
 assert.equal(compact(s.end-s.start),'18h')
})
test('scenario IDs must match an example',()=>assert.throws(()=>scenario('constructor')))

