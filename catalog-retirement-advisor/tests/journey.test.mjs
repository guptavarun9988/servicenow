import {test} from 'node:test'
import assert from 'node:assert/strict'
import {route,assess} from '../src/lux/journey.js'
const id='a'.repeat(32),url='?id=sc_cat_item&sys_id='+id,origin='https://example.invalid'
for(const [u,result] of [[url,'Catalog'],['/sp'+url,'Catalog'],['https://else.invalid/esc'+url,'Untested'],['javascript:void(0)','Untested'],[url+'&sys_id='+id,'Ambiguous'],[url+'&next=x','Untested']]){
 test(u,()=>assert.equal(route(u,origin,'esc').status,result))
}
for(const [policy,reader,form,other,result] of [['Staff','Opened','Opened','','Form verified'],['Staff','Unknown','Opened','','Verify article access'],['Excluded','Blocked','','','Excluded as intended'],['Sponsor','Opened','Blocked','Opened','Sponsor path verified'],['Restricted','Opened','Blocked','','Restricted as intended'],['Staff','Opened','Blocked','','Catalog owner · review eligibility']]){
 test(result,()=>assert.equal(assess({policy,reader,form,other},id,id,'true',true),result))
}
test('wrong destination and inactive item',()=>{
 const r={policy:'Staff',reader:'Opened',form:'Opened'}
 assert.match(assess(r,id,'b','true'),/wrong/)
 assert.match(assess(r,id,id,'false'),/inactive/)
})
test('intentional contractor restriction with no sponsor route',()=>{
 assert.match(assess({policy:'Sponsor',reader:'Opened',form:'Blocked'},id,id,'true',false),/add sponsor route/)
})
