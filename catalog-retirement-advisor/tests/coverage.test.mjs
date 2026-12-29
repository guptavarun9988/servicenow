import test from 'node:test'
import assert from 'node:assert/strict'
import {coverage,explicit} from '../src/lux/coverage.js'
const a='a'.repeat(32),b='b'.repeat(32)
const rule={sys_id:'yes',active:'true',advanced:'false',user:a+','+b,role:'',location:'',department:'',company:'',group:''}
const allow=[{user_criteria:'yes'}],deny=[{user_criteria:'no'}]
test('subtract direct exclusions',()=>assert.deepEqual(explicit(allow,deny,[rule,{...rule,sys_id:'no',user:b}]),[a]))
test('do not infer scripted or group eligibility',()=>{
 for(const change of [{group:'IT'},{active:'false'},{advanced:'true'},{role:'ITIL'},{user:''}])assert.equal(explicit(allow,[],[{...rule,...change}]),null)
 assert.equal(explicit([],[],[]),null)
 assert.equal(coverage([a],[null]),null)
})
test('an alternative can cover a missing direct user',()=>{
 assert.equal(coverage([a,b],[[a]]).missing,1)
 assert.equal(coverage([a,b],[[a],[b]]).missing,0)
})
