import {build} from 'esbuild';
import {transform} from '@swc/core';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const out='src/client';
const lux='node_modules/@servicenow/aiux/components';

const styles=(await readdir(lux+'/dist/vN')).find(f=>/^tailwindStyles-.*\.css$/.test(f));
if(!styles) throw Error('Missing Lux base styles');
const base=await readFile(lux+'/dist/vN/'+styles,'utf8');
const custom=await readFile('tailwind.app.css','utf8');
const result=await build({
  stdin:{contents:`
    import PortalLayout from './src/lux/pages/layout.js';
    import Dashboard from './src/lux/pages/dashboard/page.js';
    import Inspector from './src/lux/widgets/payload-inspector-widget/index.js';
    import Explainer from './src/lux/widgets/ai-explainer-widget/index.js';
    import {mount} from './src/client/main.js';
    mount([PortalLayout,Dashboard,Inspector,Explainer],${JSON.stringify(base)},${JSON.stringify(custom)});
  `,resolveDir:process.cwd(),loader:'js'},bundle:true,format:'esm',platform:'browser',target:'es2022',
  define:{'process.env.AIUX_VERSION':'"vN"','process.env.NODE_ENV':'"production"'},
  banner:{js:'(async () => {'},footer:{js:'})();'},
  minify:true,write:false,legalComments:'inline',outfile:out+'/xray.js',
  // Use the package's no-telemetry entry. This demo collects no usage analytics.
  alias:{'@servicenow/aiux/aiux-telemetry':resolve(lux,'../core/telemetry/index.ssr.js'),
    '@servicenow/aiux/aiux-components-core':resolve(lux,'core/vN/index.js')},
  plugins:[{name:'lux-source',setup(b){
    b.onLoad({filter:/[\\/]src[\\/]lux[\\/].*\.js$/},async ({path})=>{
      const {code}=await transform(await readFile(path,'utf8'),{
        jsc:{target:'es2022',parser:{syntax:'ecmascript',decorators:true,decoratorsBeforeExport:true},transform:{legacyDecorator:true}}
      });
      return {contents:code,loader:'js'};
    });
  }}]
});
for(const file of result.outputFiles) {
  console.log('PDI client asset',file.path,file.contents.length);
  await writeFile(file.path,file.contents);
}
