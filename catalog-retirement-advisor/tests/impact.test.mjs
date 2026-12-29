import test from 'node:test'
import assert from 'node:assert/strict'
import {preview,csv} from '../src/lux/impact.js'
const id='a'.repeat(32),next='b'.repeat(32)
for(const prefix of ['','/esc','/sp','https://demo.invalid/esc']){
 test('preserve portal '+prefix,()=>{
 const href=prefix+'?sys_id='+id+'&id=sc_cat_item'
 assert.equal(preview(href,id,next),href.replace(id,next))
 })
}
test('reject same item and missing id',()=>{
 assert.throws(()=>preview('?id=x',id,next))
 assert.throws(()=>preview('?sys_id='+id,id,id))
})
test('neutralize spreadsheet input and escape quotes',()=>{
 assert.equal(csv([['=1','a"b']]),'"\'=1","a""b"')
})
