import test from 'node:test'
import assert from 'node:assert/strict'
import {replay,time,duration} from '../src/client/model.js'
const stamp=n=>'2026-01-01 0'+n+':00:00'
const ticket={sys_created_on:stamp(0),closed_at:stamp(6),resolved_at:stamp(5),state:'7',assignment_group:'B',reassignment_count:'2'}
const change=(h,oldvalue,newvalue,fieldname='assignment_group',record_checkpoint=1)=>({sys_created_on:stamp(h),fieldname,oldvalue,newvalue,record_checkpoint})
const rows=[change(1,'','A'),change(3,'A','B'),change(3,'3','2','state'),change(5,'2','6','state'),change(6,'6','7','state')]
const hour=3600000
test('initial assignment is separate from a handoff; closure excluded',()=>{
 const r=replay(ticket,rows)
 assert.equal(r.handoffs,1);assert.equal(r.stop-r.start,5*hour)
 assert.deepEqual(r.totals,[['A',2*hour],['B',2*hour],['',hour]])
 assert.equal(r.longest,2*hour)
})
test('one step per timestamp with changes and SLA markers',()=>{
 const r=replay(ticket,rows,[{name:'Gold',start_time:stamp(1),end_time:stamp(3)}])
 assert.equal(r.frames.length,5);assert.equal(r.frames[2].events.length,3)
 assert.equal(r.frames[2].state.assignment_group,'B')
})
test('missing audits never assign history to the current group',()=>{
 const m=replay(ticket,[]);assert.deepEqual(m.totals,[[null,5*hour]]);assert.equal(m.longest,null)
})
test('broken chains, stale values and missing checkpoints cannot credit a group',()=>{
 for(const list of [[rows[0],change(2,'Z','B')],[rows[0]],[rows[0],change(3,'A','C')]])
 assert.deepEqual(replay(ticket,list).totals,[[null,5*hour]])
})
test('out of window changes trigger an explicit warning',()=>assert.ok(replay(ticket,[...rows,change(8,'B','X')]).warnings.length))
test('reopened active ticket ignores old resolution',()=>{
 const m=replay({...ticket,closed_at:'',state:'2'},rows.slice(0,3),[],time(stamp(8)))
 assert.equal(m.hasResolution,false);assert.equal(m.stop-m.start,8*hour)
})
test('reject invalid lifetime',()=>assert.throws(()=>replay({...ticket,sys_created_on:stamp(8)},rows)))
test('duration keeps days in hours and UTC is stable',()=>{
 assert.equal(duration(35*hour+1607000),'35h 26m 47s')
 assert.equal(time(stamp(0)),Date.UTC(2026,0,1))
})
test('same-second changes follow checkpoint order',()=>{
 const m=replay(ticket,[change(1,'A','B','assignment_group',2),change(1,'','A')])
 assert.equal(m.frames[1].state.assignment_group,'B')
})
test('a hold spanning a handoff splits at the recorded boundary',()=>{
 const m=replay(ticket,[...rows.slice(0,2),change(2,'2','3','state'),change(4,'3','2','state'),...rows.slice(3)])
 assert.deepEqual([...m.holds],[['A',hour],['B',hour]])
 assert.equal(m.totals.reduce((n,[,v])=>n+v,0),5*hour)
})
