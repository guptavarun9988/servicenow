// Run in a fresh fork before building. Never searches parent directories or follows symlinks.
import {readFileSync, writeFileSync, readdirSync, lstatSync, existsSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';

const root=fileURLToPath(new URL('../',import.meta.url));
const uid=()=>randomUUID().replaceAll('-','');
const read=file=>readFileSync(join(root,file),'utf8');
const json=data=>JSON.stringify(data,null,2)+'\n';
function sources(dir) {
  if (lstatSync(join(root,dir)).isSymbolicLink()) throw Error('Unsafe source path');
  return readdirSync(join(root,dir),{withFileTypes:true}).flatMap(entry=>{
    const file=join(dir,entry.name);
    if (entry.isSymbolicLink()) throw Error('Remove linked sources before renaming.');
    if (entry.name.startsWith('.') || file===join('src','client','xray.js')) return [];
    return entry.isDirectory()?sources(file):/\.(js|ts|json|css|html|mjs)$/.test(file)?[file]:[];
  });
}
export function scopeFor(prefix,app) {
  if (!/^x_[a-z0-9]+_$/.test(prefix)) throw Error('Use your PDI prefix, for example x_12345_.');
  const suffix=app.trim().toLowerCase().replace(/[ -]+/g,'_');
  if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(suffix)) throw Error('Use a short app name beginning with a letter.');
  if ((prefix+suffix).length>18) throw Error('Scope exceeds 18 characters. Choose a shorter app name.');
  return prefix+suffix;
}
async function main() {
  const args=process.argv.slice(2);
  const dry=args.includes('--dry-run');
  const positional=args.filter(x=>x!=='--dry-run');
  if (positional.length>2) throw Error('Usage: set-scope [prefix] [app-name] [--dry-run]');
  const rl=createInterface({input:stdin,output:stdout});
  let next;
  try {
    const prefix=positional[0]??await rl.question('PDI vendor prefix (x_12345_): ');
    const app=positional[1]??await rl.question('App scope suffix [api_xray]: ');
    next=scopeFor(prefix.trim(),app||'api_xray');
  } finally {rl.close();}
  const manifests=['now.config.json','aiux.json','package.json'];
  for (const f of manifests) if (!lstatSync(join(root,f)).isFile()) throw Error('Expected regular manifest: '+f);
  const [now,aiux,pkg]=manifests.map(f=>JSON.parse(read(f)));
  const prev=now.scope;
  if (!/^x_[a-z0-9]+_[a-z0-9_]+$/.test(prev) || !aiux.projectId.startsWith(prev.replaceAll('_','-')+'-'))
    throw Error('Inconsistent project scope. Restore the original manifests first.');
  if (prev===next) {console.log('Already configured: '+next);return;}
  const oldProject=aiux.projectId;
  const newProject=next.replaceAll('_','-')+oldProject.slice(prev.length);
  const updates=new Map();
  now.scope=next;
  now.scopeId=uid();
  aiux.projectId=newProject;
  pkg.aiux={...pkg.aiux,basename:aiux.basename,scope:next};
  [now,aiux,pkg].forEach((value,i)=>updates.set(manifests[i],json(value)));
  const ids=new Map();
  for (const file of sources('src')) {
    const before=read(file);
    let after=before.replaceAll(oldProject,newProject).replaceAll(prev,next);
    if (file.endsWith('keys.ts')) {
      after=after.replace(/\b[a-f0-9]{32}\b/g,id=>{
        if(!ids.has(id)) ids.set(id,uid());
        return ids.get(id);
      });
    }
    if (after!==before) updates.set(file,after);
  }
  console.log(`${dry?'Preview':'Scope'} ${prev} -> ${next}\n${[...updates.keys()].join('\n')}`);
  if(dry) return;
  if (['dist','dist-metadata','.now','.aiux-runtime'].some(f=>existsSync(join(root,f))))
    throw Error('Use a clean clone before the first build. Existing build state was left intact.');
  const backup=new Map([...updates.keys()].map(file=>[file,read(file)]));
  try {
    for (const [file,content] of updates) writeFileSync(join(root,file),content);
  } catch (error) {
    for (const [file,content] of backup) if (read(file)!==content) writeFileSync(join(root,file),content);
    throw error;
  }
  console.log('Ready. Confirm the SDK alias and unused /aiux/api-xray route before deploying.');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
}
