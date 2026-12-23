import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function contract(rule) {
  const env={Class:{create:()=>function Validator(){}},GlideRecordSecure:class {
    get(field,value){return field==='integration' && value==='Vendor Sync';}
    getValue(){return rule;}
  }};
  runInNewContext(readFileSync('src/server/contract.js','utf8'),env);
  return new env.XrayContract();
}
test('same status, opposite outcomes, strict types and identity',()=>{
  const engine=contract('{"accepted":true,"vendorId":"$request.vendorId"}');
  const required=engine.expected('Vendor Sync',{vendorId:'V-2048'});
  assert.equal(required.vendorId,'V-2048');
  for(const response of [null,[],{}, {accepted:false},{accepted:'true',vendorId:'V-2048'},{accepted:true,vendorId:'V-2049'}]){
    assert.equal(engine.check(200,response,required).state,'silent');
  }
  assert.equal(engine.check(200,{accepted:true,vendorId:'V-2048',extra:42},required).state,'healthy');
  for(const status of [0,500,403,undefined,NaN])assert.equal(engine.check(status,required,required).state,'hard');
});
test('missing or malformed configuration cannot yield success',()=>{
  for(const invalid of ['{}','[]','null','bad','{"bad":{}}','{"vendorId":"$request.id"}']){
    assert.throws(()=>contract(invalid).expected('Vendor Sync',{}));
  }
  const engine=contract('{"state":"complete","total":42}');
  const required=engine.expected('Vendor Sync',{});
  assert.equal(engine.check(200,{state:'complete',total:'42'},required).state,'silent');
  assert.equal(engine.check(200,{state:'complete',total:42},required).state,'healthy');
});test('explanation follows the actual rejection, with no cost center advice on unrelated errors',()=>{
 const engine=contract('{}');
 const expected={accepted:true,vendorId:'V-2048'};
 const reject=code=>engine.check(200,{accepted:false,errors:[{code}]},expected);
 assert.match(reject('CC_REQUIRED').cause,/cost center/);
 assert.match(reject('CC_REQUIRED').fix,/already exist/);
 assert.doesNotMatch(reject('OTHER').cause,/cost center/);
 assert.equal(engine.check(201,expected,expected).cause,undefined);
});
