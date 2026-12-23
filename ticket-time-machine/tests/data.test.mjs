import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../src/client/data.js'
const ticket={number:'INC0000060',sys_id:'a'.repeat(32),sys_mod_count:'5',sys_created_on:'2026-01-01 00:00:00',closed_at:'2026-01-02 00:00:00',state:'7'}
globalThis.window={g_ck:'test'}
function mock(overrides={}){
 let reads=0
 globalThis.fetch=async(path,opts)=>{
   assert.match(path,/^\/api\/now\/table\//)
   assert.equal(opts.method,undefined)
   const table=path.split('?')[0].split('/').at(-1)
   if(table==='incident')reads++
   let result=table==='incident'?[ticket]:[]
   const response=overrides[table]?.(reads)
   return response||Response.json({result})
 }
}
test('invalid query rejected before network access',async()=>{
 globalThis.fetch=()=>assert.fail()
 await assert.rejects(load('INC001^OR'),/incident number/)
})
test('denied audit access fails closed',async()=>{
 mock({sys_audit:()=>new Response('',{status:403})})
 await assert.rejects(load(ticket.number),/403/)
})
test('truncated audit trail never rendered',async()=>{
 mock({sys_audit:()=>Response.json({result:[]},{headers:{'X-Total-Count':'5'}})})
 await assert.rejects(load(ticket.number),/Incomplete/)
})
test('SLA denial leaves incident usable',async()=>{
 mock({task_sla:()=>new Response('',{status:403})})
 assert.ok((await load(ticket.number)).warnings.includes('SLA details unavailable.'))
})
test('reject snapshots changed between reads',async()=>{
 mock({incident:n=>n===2?Response.json({result:[{sys_mod_count:'6'}]}):null})
 await assert.rejects(load(ticket.number),/changed/)
})
