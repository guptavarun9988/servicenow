import {randomUUID} from 'node:crypto'
import {existsSync, mkdirSync, writeFileSync, readFileSync} from 'node:fs'
const prefix=process.argv[2]?.trim().replace(/_$/,'')
if(!/^x_[a-z0-9]{1,9}$/.test(prefix||''))throw Error('Use your company prefix, for example node setup.mjs x_12345')
const scope=prefix+'_replay'
const path='now.config.json'
const page='src/fluent/app.now.ts'
if(existsSync(path)){
 const config=JSON.parse(readFileSync(path,'utf8'))
 if(config.scope!==scope||!existsSync(page))throw Error('Existing configuration differs. Use a fresh clone for a different scope.')
}else{
 if(existsSync('src/fluent'))throw Error('Existing application metadata detected. Use a fresh clone.')
 mkdirSync('src/fluent',{recursive:true})
 writeFileSync(page,readFileSync('page.template','utf8').replace('__SCOPE__',scope))
 writeFileSync(path, JSON.stringify({scope,scopeId:randomUUID().replaceAll('-',''),name:'Ticket Time Machine',metadataDir:'src/plugin-xmls',appOutputDir:'dist-metadata/app',packageSourceCodeOnInstance:true},null,2))
}
console.log('After deployment open /'+scope+'_timeline.do')
