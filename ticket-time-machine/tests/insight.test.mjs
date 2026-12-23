import {review} from '../src/client/insight.js'
import test from 'node:test'
import assert from 'node:assert/strict'
const model=(fieldname,...values)=>({label:(k,v)=>v,frames:values.slice(1).map((newvalue,i)=>({events:[{fieldname,newvalue,oldvalue:values[i]}],span:15000,state:{state:newvalue}}))})
test('a return is distinct from initial assignment and escalation',()=>{
 assert.equal(review(model('assignment_group','','Desk','Network')),null)
 const r=review(model('assignment_group','','Desk','Network','Desk','Network'))
 assert.equal(r.i,2)
 assert.equal(r.kind,'return')
})
test('reopening goes to the actual return to active work',()=>{
 assert.equal(review(model('state','1','2','6','7')),null)
 assert.equal(review(model('state','1','2','6','2','6')).i,2)
})
test('hold review measures only held spans',()=>{
 const r=review(model('state','1','2','3','2','6'))
 assert.equal(r.i,1)
 assert.match(r.detail,/15s on hold/)
})
test('empty history creates no recommendation',()=>assert.equal(review({frames:[]}),null))
