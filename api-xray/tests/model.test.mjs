import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {counts,sampleCalls,differences,health,retry,curl} from '../src/lux/calls.js';

test('eight calls include three distinct silent failure shapes',()=>{
  const calls=sampleCalls();
  assert.deepEqual(counts(calls),{all:8,silent:3,hard:2,healthy:3});
  assert.equal(new Set(calls.map(c=>c.id)).size,8);
  assert.deepEqual(calls.filter(c=>health(c)==='silent').map(c=>differences(c.expected,c.response)[0].path),
    ['$.accepted','$.workers','$.rowsWritten']);
  assert.equal(health({...calls[0],status:502,response:calls[0].expected}),'hard');
  assert.equal(health({...calls[0],response:{accepted:true}}),'silent');
  assert.equal(health({...calls[0],response:{...calls[0].expected,trace:123}}),'healthy');
});
test('retry only changes the simulated call and is idempotent',()=>{
  const original=sampleCalls();
  const after=original.map(retry);
  assert.equal(counts(after).healthy,8);
  assert.equal(after[0].request.costCenter,'CC-410');
  assert.equal(original[0].request.costCenter,null);
  assert.equal(original[0].status,200);
  assert.deepEqual(after.map(retry),after);
  for (const c of original) assert.match(curl(c),/^curl -X POST 'https:\/\/[a-z]+\.example\.invalid\//);
});
test('server explanation IDs, errors and restricted log access',()=>{
  const env={Class:{create:()=>function Service(){}},gs:{hasRole:()=>false,getProperty:()=>''}};
  runInNewContext(readFileSync('src/server/api-xray-service.js','utf8'),env);
  const service=new env.ApiXrayService();
  for(const c of sampleCalls()){
    const result=service.explain(c.id);
    if(health(c)==='healthy') assert.equal(result,null);
    else assert.ok(result.mode==='mock' && result.cause && result.fix && result.impact && result.severity);
  }
  assert.equal(service.explain('__proto__'),null);
  assert.equal(service.readStatus('a'.repeat(32)),null);
  env.gs.hasRole=()=>true;
  let reads=0;
  env.GlideRecordSecure=class {
    isValid(){return true;}
    isValidField(){return true;}
    get(){return true;}
    canRead(){return true;}
    getElement(){return {canRead:()=>false};}
    getValue(){reads++;return '200';}
  };
  assert.equal(service.readStatus('bad'),null);
  assert.equal(service.readStatus('a'.repeat(32)),null);
  assert.equal(reads,0);
  env.GlideRecordSecure.prototype.getElement=()=>({canRead:()=>true});
  assert.equal(service.readStatus('b'.repeat(32)).status,200);
  assert.equal(reads,1);
});
test('project identity, landing route and four registrations agree',()=>{
  const json=f=>JSON.parse(readFileSync(f,'utf8'));
  const app=json('aiux.json'), pkg=json('package.json'), now=json('now.config.json');
  assert.equal(pkg.aiux.scope,now.scope);
  assert.equal(app.basename,pkg.aiux.basename);
  assert.equal(app.landing,'/dashboard');
  const files=['pages/layout.js','pages/dashboard/page.js','widgets/payload-inspector-widget/index.js','widgets/ai-explainer-widget/index.js'];
  const src=files.map(f=>readFileSync(app.srcDir+'/'+f,'utf8'));
  const tags=src.map(s=>s.match(/@customElement\('([^']+)'\)/)?.[1]);
  assert.equal(new Set(tags).size,4);
  assert(tags.every(tag=>tag.startsWith(app.projectId+'-')));
  for(const tag of tags.slice(2)) assert(src[1].includes('<'+tag+' '));
  assert(src[3].includes('/api/'+now.scope+'/xray/explain/'));
});
