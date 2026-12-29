import {route} from './journey.js'
export function inspect(text,target,origin,doc=document){
 const box=doc.createElement('template')
 box.innerHTML=text
 const hits=[]
 let skipped=0
 for(const a of box.content.querySelectorAll('a[href]')){
  const href=a.getAttribute('href').trim()
  const r=route(href,origin,'esc')
  if(!r.id){skipped++;continue}
  if(r.id!==target)continue
  const block=a.closest('p,li,td,blockquote,h1,h2,h3,div')||a
  const range=doc.createRange()
  range.selectNodeContents(block)
  let before='',after=''
  if(block!==a){
   range.setEndBefore(a);before=range.toString().slice(-115)
   range.selectNodeContents(block);range.setStartAfter(a);after=range.toString().slice(0,115)
  }
  hits.push({before,after,label:a.textContent.trim()||a.querySelector('img')?.alt||'Unlabelled link',href,portal:href.startsWith('?')?'Relative':r.portal})
 }
 return {hits,skipped}
}
export function preview(href,oldId,next){
 if(!/^[a-f0-9]{32}$/.test(next)||oldId===next)throw Error('Select a different replacement')
 const pattern=new RegExp('([?&]sys_id=)'+oldId+'(?=&|$)')
 if(!pattern.test(href))throw Error('Unrecognized destination')
 return href.replace(pattern,(_,prefix)=>prefix+next)
}
export function csv(rows){
 return rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
}
