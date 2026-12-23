import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {scopeFor} from '../scripts/set-scope.js';
test('scope rejects traversal and oversize values',()=>{
  assert.equal(scopeFor('x_12345_','API X-Ray'),'x_12345_api_x_ray');
  for(const [vendor,name] of [['x_12345_','../x'],['../x_','ok'],['x_12345_','this_is_too_long']])
    assert.throws(()=>scopeFor(vendor,name));
});
test('dry run preserves a fresh fork, rename isolates its IDs and repeats safely',()=>{
  const root=mkdtempSync(join(tmpdir(),'xray-fork-'));
  try {
    mkdirSync(join(root,'scripts'));
    for(const path of ['package.json','now.config.json','aiux.json','scripts/set-scope.js','src'])
      cpSync(path,join(root,path),{recursive:true,filter:p=>!p.includes('.widget-sandbox')});
    const read=file=>readFileSync(join(root,file),'utf8');
    const now=()=>JSON.parse(read('now.config.json'));
    const before=now();
    const prefix=before.scope.startsWith('x_12345_')?'x_67890_':'x_12345_';
    const run=(...args)=>execFileSync(process.execPath,['scripts/set-scope.js',prefix,'api_xray',...args],{cwd:root,encoding:'utf8'});
    const keys='src/fluent/generated/keys.ts';
    const oldKeys=read(keys);
    run('--dry-run');
    assert.deepEqual(now(),before);
    assert.equal(read(keys),oldKeys);
    run();
    const after=now();
    assert.notEqual(after.scopeId,before.scopeId);
    assert.equal(after.scope,prefix+'api_xray');
    assert(read('src/fluent/app.now.ts').includes(after.scope+'_inspector.do'));
    assert(read('src/lux/widgets/ai-explainer-widget/index.js').includes('/api/'+after.scope+'/'));
    const project=JSON.parse(read('aiux.json')).projectId;
    assert(read(keys).includes(project));
    assert(read('src/lux/pages/dashboard/page.js').includes(project+'-dashboard'));
    for(const id of oldKeys.match(/[a-f0-9]{32}/g)) assert(!read(keys).includes(id));
    run();
    assert.deepEqual(now(),after);
  } finally {rmSync(root,{recursive:true,force:true});}
});
