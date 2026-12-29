import {inspect,preview,csv} from '../../impact.js'
import {html,css} from 'lit'
import {customElement} from 'lit/decorators.js'
import {AIUXElement,decorators} from '@servicenow/aiux/aiux-components-core'
import {links,assess} from '../../journey.js'
const {global}=decorators
async function read(table,q,fields){
 const r=await fetch('/api/now/table/'+table+'?'+new URLSearchParams({sysparm_query:q,sysparm_fields:fields,sysparm_limit:101,sysparm_exclude_reference_link:true}),{headers:{Accept:'application/json','X-UserToken':globalThis.g_ck||globalThis.__CSRF_TOKEN__},redirect:'error'})
 if(!r.ok)throw Error('Read access required for '+table)
 const {result}=await r.json()
 if(result.length>100)throw Error('Too many records for a single review')
 return result
}
import {explicit,coverage} from '../../coverage.js'
import example from '../../example.js'
const outcomes=['Unknown','Opened','Blocked']
const empty=()=>({reader:'Unknown',form:'Unknown',other:'Unknown',time:''})
@global(false)
@customElement('x-1885084-kde-knowledge-dead-ends-dashboard')
export default class Dashboard extends AIUXElement{
 static styles=css`.finding{display:grid;grid-template-columns:28% 16% 1fr;gap:8px;padding:15px 0;border-top:1px solid #dce6e5;overflow-wrap:anywhere;line-height:1.5}.finding strong{color:#17564e}@media(max-width:650px){.finding{grid-template-columns:1fr auto}.finding div{grid-column:1/-1}} .plain{background:transparent;color:#00685d;text-decoration:underline}.top{margin-bottom:15px}.pick{display:block;width:100%;background:white;color:#12364a;text-align:left;margin-top:10px;overflow-wrap:anywhere}.excerpt{margin:16px 0 4px;font-size:18px;line-height:1.6;overflow-wrap:anywhere}mark{background:#ffe69d;color:#153746;padding:2px 3px}.finding h2{margin-top:8px}.finding summary{font-size:14px}.finding small{overflow-wrap:anywhere}
 :host{display:block;min-height:100vh;background:#f4f6f8;color:#172c41;font:15px/1.5 'Segoe UI',system-ui,sans-serif}
 *{box-sizing:border-box}main{max-width:1110px;margin:auto;padding:32px 28px 70px}
 header,section{background:white;padding:24px 30px;border-radius:14px;border:1px solid #dbe3ea;margin-bottom:16px}
 header{background:#102e43;color:white;border:0;padding:26px 30px}
 h1,h2,h3,p{margin:0}h1{font-size:clamp(25px,4vw,34px);font-weight:620;letter-spacing:-.9px;margin-bottom:18px}
 h2{font-size:22px;letter-spacing:-.45px;font-weight:650}h3{font-weight:600}
 aside{color:#91e1d5;font-size:12px;letter-spacing:2px;font-weight:700}
 label,small{display:block;font-size:14px}small,p{color:#50667a;overflow-wrap:anywhere}
 p{margin:6px 0 16px}p[role]{font-size:13px;margin-left:6px}
 input,select,button{padding:10px 12px;border:1px solid #b5c4ce;border-radius:7px;background:white;color:#153346;font:inherit;max-width:100%;min-width:0}
 header input,header select{width:100%;margin-top:4px}header label{flex:1;min-width:150px;color:#e0edf5}
 button{background:#08695f;color:white;cursor:pointer;font-weight:600;border-color:transparent}header button{background:#83e4ce;color:#092e36}
 button:hover{filter:brightness(.94)}button:disabled{opacity:.55}button.secondary{background:transparent;border:1px solid #8aa9b8;color:white}
 .line,.top{display:flex;align-items:end;gap:12px;flex-wrap:wrap}.top{align-items:center;justify-content:space-between}
 article{display:grid;grid-template-columns:1.2fr repeat(4,1fr) 1.6fr;align-items:center;gap:10px;border-top:1px solid #dae5df;padding:16px 0}
 article input,article select{width:100%}summary{font-weight:600;color:#00685d;cursor:pointer}details{overflow-wrap:anywhere}
 a{color:#00685d;text-decoration:underline}:focus-visible{outline:3px solid #db8d1a;outline-offset:3px}
 .grid{display:grid;grid-template-columns:repeat(3,1fr);margin:18px 0;gap:10px}
 .grid div{background:#f1f5f8;border-radius:9px;padding:14px 16px}.grid b{display:block;font-size:18px;margin-top:3px}
 .route{display:grid;grid-template-columns:1fr 1.7fr 1.7fr;gap:16px;border-top:1px solid #e2e9ee;padding:14px 0;align-items:center}
 .route.changed{background:#eaf7f4;border-radius:8px;padding:14px}.route span{display:block;font-weight:600}.route .blocked,.bad{color:#a44420}.route .opened,.good{color:#006b59}
 .route small{font-size:13px}.route.head{color:#536a7b;font-size:13px;padding:10px 0}
 .notice{border-left:4px solid #bd541e;background:#fff4eb;padding:12px;color:#81320e}
 .links{border-top:1px solid #dde5eb;padding-top:12px;margin-top:10px}.links label{padding:8px 0}
 input[type=radio]{accent-color:#006b59}.links small{padding-left:20px}
 .intro{padding:36px}.intro h2{max-width:580px;font-size:26px}
 @media(max-width:900px){article,.route{grid-template-columns:1fr 1fr}details,.route>b{grid-column:1/-1}.grid{grid-template-columns:1fr}.route.head{display:none}section,header,.intro{padding:16px}main{padding:14px}.route{gap:8px}.line>*{max-width:100%}header label{flex-basis:100%}h2{font-size:20px}}
 `
 rows=['Finance','Operations','Contractor','Visitor'].map((alias,i)=>({alias,policy:['Staff','Staff','Sponsor','Excluded'][i],...empty()}))
 status='';portal='esc';index=0;expected='';alt='';items=[]
 reset(){this.rows.forEach(r=>Object.assign(r,empty()));this.requestUpdate()}
 async sample(){
  this.portal='esc'
  this.renderRoot.querySelector('header select').value='esc'
  this.renderRoot.querySelector('#number').value=example.article
  this.history=null
  await this.scan()
  if(this.items.some(i=>i.id===example.target)&&this.kb?.number===example.article){
   this.index=this.items.findIndex(i=>i.id===example.target)
   this.history=example;this.expected=example.target;this.alt=example.runs[1].find(r=>r.sponsorID).sponsorID
   this.reset()
  }
 }
 async scan(){
 if(this.busy)return
 this.busy=true;this.status='Checking published version…';this.requestUpdate()
 try{
 const num=this.renderRoot.querySelector('#number').value.trim().toUpperCase()
 if(!/^KB\d+$/.test(num))throw Error('Enter a KB number')
 const articles=await read('kb_knowledge','number='+num+'^workflow_state=published^latest=true','sys_id,number,short_description,kb_knowledge_base,text,sys_updated_on,version,version.version')
 if(articles.length!==1||!articles[0].text)throw Error('One readable published version is required')
 const kb=articles[0],items=links(kb.text,location.origin,this.portal)
 const ids=[...new Set(items.filter(i=>i.id).map(i=>i.id))]
 if(ids.length>20)throw Error('Review up to 20 catalog destinations')
 const records=ids.length?await read('sc_cat_item','sys_idIN'+ids,'sys_id,name,active,sys_updated_on'):[]
 items.forEach(i=>{if(i.id)i.record=records.find(x=>x.sys_id===i.id)})
 const bid=kb.kb_knowledge_base
 if(!/^[a-f0-9]{32}$/.test(bid))throw Error('Knowledge base unavailable')
 const [allow,deny,can,cannot,maps]=await Promise.all([
 ...['sc_cat_item_user_criteria_mtom','sc_cat_item_user_criteria_no_mtom'].map(t=>ids.length?read(t,'sc_cat_itemIN'+ids,'sys_id,user_criteria,sc_cat_item'):[]),
 ...['kb_uc_can_read_mtom','kb_uc_cannot_read_mtom'].map(t=>read(t,'kb_knowledge_base='+bid,'sys_id,user_criteria')),
 read('m2m_sp_portal_knowledge_base','sp_portal.url_suffix='+this.portal,'kb_knowledge_base').catch(()=>null)])
 const values=[...new Set([...allow,...deny,...can,...cannot].map(r=>r.user_criteria))]
 if(values.some(v=>!/^[a-f0-9]{32}$/.test(v)))throw Error('Review incomplete criteria references')
 const criteria=values.length?await read('user_criteria','sys_idIN'+values,'sys_id,sys_updated_on,user,group,department,location,company,role,advanced,active'):[]
 const readers=explicit(can,cannot,criteria)
 const targets=ids.map(id=>explicit(allow.filter(r=>r.sc_cat_item===id),deny.filter(r=>r.sc_cat_item===id),criteria))
 this.compare=coverage(readers,targets)
 this.lookups={can,cannot,allow,deny,criteria}
 this.people=null;this.note=''
 this.scripted=criteria.some(c=>c.advanced==='true')
 this.mapped=!maps?'Unknown':!maps.length?'No explicit list':maps.some(x=>x.kb_knowledge_base===bid)?'Mapped':'Missing mapping'
 this.inactive=records.filter(r=>r.active==='false').length
 this.unresolved=ids.length-records.length
 this.count=ids.length
 const key=JSON.stringify([kb,items,allow,deny,can,cannot,maps,criteria,this.portal])
 const changed=this.key&&this.key!==key
 if(this.key!==key){this.history=null;this.reset();this.index=Math.max(0,items.findIndex(i=>i.id));this.expected=this.alt=''}
 Object.assign(this,{key,kb,items,status:(changed?'Evidence stale. Retest all readers. ':'')+'Checked '+new Date().toLocaleString()})
 }catch(e){this.status=e.message;this.kb=null;this.key=null;this.items=[];this.reset()}
 finally{this.busy=false;this.requestUpdate()}
 }
 verdict(r){const i=this.items[this.index];return assess(r,this.expected,i?.id,i?.record?.active,this.alt&&this.alt!==i?.id&&this.items.some(x=>x.id===this.alt))}
 field(r,key,label,options){
 return html`<label>${label}<select aria-label=${r.alias+' '+label} @change=${e=>{
 const v=e.target.value
 if(key==='policy'||key==='reader')Object.assign(r,empty())
 if(key==='form')r.other='Unknown'
 r[key]=v;r.time=key==='policy'?'':new Date().toISOString();this.requestUpdate()
 }}>${options.map(v=>html`<option .selected=${v===r[key]}>${v}</option>`)}</select></label>`
 }
 async analyze(){
  const key=this.key
  const names=[...new Set(this.renderRoot.querySelector('#logins').value.toLowerCase().trim().split(/[ ,\n]+/))]
  this.people=null;this.note='Looking up readers…';this.requestUpdate()
  try{
   if(names.length>8||names.some(n=>!/^[a-z0-9_.@-]{1,90}$/.test(n)))throw Error('Enter up to eight valid user names.')
   const users=await read('sys_user','user_nameIN'+names.join(','),'sys_id,user_name,active')
   if(key!==this.key)return
   this.people=names.map(name=>({name,user:users.find(u=>u.user_name.toLowerCase()===name)}))
   this.note='Configuration only. Confirm access in a reader session.'
  }catch(e){this.note=e.message}
  this.requestUpdate()
 }
 listCheck(u,rows,exclusions){
  const {criteria}=this.lookups
  const members=explicit(rows,[],criteria),denied=exclusions.length?explicit(exclusions,[],criteria):[]
  if(denied?.includes(u.sys_id))return 'Explicit exclusion'
  if(!members)return 'Review criteria'
  const match=members.includes(u.sys_id)
  return (match?'On allow list':'Off allow list')+(denied?'':' · review exclusions')
 }
 inspector(){
  const {can,cannot,allow,deny}=this.lookups
  const targets=this.items.filter(i=>i.id)
  return html`<section><h2>Check readers</h2>
  <p>Compare explicit user lists for the knowledge base and each catalog item.</p>
  <div class="line"><label style="flex:1">User names, separated by commas<br><input style="width:100%" id="logins" @input=${()=>{this.people=null;this.note='';this.requestUpdate()}}></label><button @click=${this.analyze}>Analyze readers</button></div>
  <p role="status">${this.note}</p>
  ${this.people?.map(({name,user})=>html`<div class="route"><b style="overflow-wrap:anywhere">${name}</b>${!user?html`<span>User unavailable</span>`:html`<div><small>Knowledge base</small>${this.listCheck(user,can,cannot)}${user.active!=='true'?html`<strong> · Inactive account</strong>`:''}</div>
  <div>${targets.map(i=>html`<small>${i.label}</small><b>${!i.record?'Item unavailable':i.record.active==='false'?'Inactive item':this.listCheck(user,allow.filter(a=>a.sc_cat_item===i.id),deny.filter(a=>a.sc_cat_item===i.id))}</b>`)}</div>`}</div>`)}
  </section>`
 }
 async evidence(e){
  this.history=null
  try{
   const f=e.target.files[0];e.target.value=""
   if(!f||f.size>64000)throw Error()
   const x=JSON.parse(await f.text())
   if(x.article!==this.kb.number||x.portal!==this.portal||x.target!==this.items[this.index]?.id||!Array.isArray(x.runs)||!x.runs.length||x.runs.length>8)throw Error()
   for(const run of x.runs){
    if(!Array.isArray(run)||!run.length||run.length>12)throw Error()
    for(const r of run){
     if(!r||r.article!==x.article||r.portal!==x.portal||!Number.isFinite(Date.parse(r.time))||!/^\w{1,30}$/.test(r.k)||!/^\w{1,30}$/.test(r.stage)||typeof r.reader!=='boolean'||(r.reader&&r.staffID!==x.target)||![undefined,'opened','blocked','unknown'].includes(r.staff)||![undefined,'opened','blocked','unknown'].includes(r.sponsor))throw Error()
    }
   }
   this.history=x
  }catch{this.status='Check the evidence file, article, portal and selected destination.'}
  this.requestUpdate()
 }
 timeline(){
  const x=this.history
  if(!x||x.article!==this.kb.number||x.portal!==this.portal||x.target!==this.items[this.index]?.id)return ''
  const first=x.runs[0],last=x.runs.at(-1)
  const groups=first===last?[first]:[first,last]
  const aliases=[...new Set(groups.flat().map(r=>r.k))]
  return html`<section><div class="top"><h2>What changed for readers?</h2><small>Recorded sessions · ${x.portal==='esc'?'Employee Center':'Service Portal'}</small></div>
  <p>${x===example?'Operations regained access. Contractors gained a sponsor route while the staff form stayed restricted.':'Historical browser checks.'} ${x.runs.length>2?'Showing first and last runs.':''}</p>
  <div class="route head"><b>Reader</b>${groups.map(g=>html`<b>${g[0].stage==='regression'?'Before':g[0].stage==='fix'?'After':g[0].stage} · ${new Date(g[0].time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</b>`)}</div>
  ${aliases.map(k=>html`<div class=${groups.length===2&&first.find(a=>a.k===k)?.staff==='blocked'&&last.find(a=>a.k===k)?.staff==='opened'?'route changed':'route'}><b>${k}</b>${groups.map((g,n)=>{
   const r=g.find(a=>a.k===k)
   return html`<div><small>${groups.length===1?'Run':n?'After':'Before'} · ${!r?'No observation':r.reader?'Article opened':'Article unavailable'}</small>
   ${r?.reader?html`<span class=${r.staff}>${r.staff==='opened'?'✓':r.staff==='blocked'?'×':'–'} Staff form ${r.staff||'untested'}</span>
   ${r.sponsor?html`<span class=${r.sponsor}>Sponsor form ${r.sponsor}</span>`:''}`:''}</div>`
  })}</div>`)}
  </section>`
 }
 export(){
 const lines=[['Article','Version record','Portal','Target','Expected','Sponsor','Alias','Policy','Article access','Form','Alternative','Manual observation UTC','Review'],...this.rows.map(r=>[this.kb.number,this.kb.sys_id,this.portal,this.items[this.index]?.id,this.expected,this.alt,r.alias,r.policy,r.reader,r.form,r.other,r.time,this.verdict(r)])]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.map(l=>l.map(v=>'"'+String(v||'').replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 a.download=this.kb.number+'-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 readerMode=false
 query=''; matches=[]; choices=[]; replacement=null; selected=null; report=null; progress=''
 toggle(){
  this.readerMode=!this.readerMode;this.kb=null;this.history=null;this.key=null;this.portal='esc';this.status='';this.reset()
 }
 async search(replace=false){
  if(this.busy)return
  const term=this.renderRoot.querySelector(replace?'#future':'#item').value.trim()
  this.busy=true;this.progress='Searching the catalog…';this.requestUpdate()
  try{
   if(term.length<3||term.length>100||/[\^\r\n]/.test(term))throw Error('Enter at least three characters without a caret.')
   const q=/^[a-f0-9]{32}$/.test(term)?'sys_id='+term:'nameLIKE'+term
   const results=await read('sc_cat_item','sys_class_name=sc_cat_item^'+(replace?'active=true^':'')+q+'^ORDERBYname','name,sys_id,active')
   const list=results.filter(x=>!replace||x.sys_id!==this.selected.sys_id)
   if(replace)this.choices=list
   else this.matches=list
   this.progress=list.length?'Choose the exact catalog item.':'No matching items. Try another name.'
  }catch(e){this.progress=e.message}
  finally{this.busy=false;this.requestUpdate()}
 }
 async review(id){
  const since=new Date(Date.now()-90*86400000).toISOString().slice(0,19).replace('T',' ')
  const cat='cat_item='+id
  const checks=[
   ['Requests created in 90 days','sc_req_item',cat+'^sys_created_on>='+since,'number','Demand since '+since+' UTC. Check seasonal usage too.'],
   ['Active requested items','sc_req_item',cat+'^active=true','number','Agree how fulfilment will finish existing requests.'],
   ['Active catalog tasks','sc_task','request_item.'+cat+'^active=true','number','Confirm task ownership. Tasks may belong to the requests above.'],
   ['Rules in active order guides','sc_cat_item_guide_items','item='+id+'^guide.active=true','guide.name','Review rule conditions and test the guide with a qualifying user.'],
   ['Topic mappings','m2m_connected_content','catalog_item='+id,'topic.name','Review placement and test the replacement in the portal.']
  ]
  return Promise.all(checks.map(async ([label,table,q,field,action])=>{
   const url='/'+table+'_list.do?sysparm_query='+encodeURIComponent(q)
   try{
    const rows=await read(table,q,'sys_id,'+field)
    if(rows.some(r=>!r.sys_id))throw Error()
    return {label,url,action,count:rows.length,examples:rows.slice(0,3).map(r=>r[field]).filter(Boolean).join(', ')}
   }catch(e){return {label,url,action,count:null,examples:e.message.includes('Too many')?'Over 100 records':'Check access or retry'}}
  }))
 }
 checklist(){
  const x=this.report
  const data=[['Item','ID','Checked','Check','Visible count','Examples','Follow-up','Evidence'],...this.advice.map(r=>[this.selected.name,this.selected.sys_id,this.checked,r.label,r.count??'Unknown',r.examples,r.action,location.origin+r.url]),
  [this.selected.name,this.selected.sys_id,this.checked,'Published articles',x?x.articles.length:'Unknown',x?x.total+' bodies reviewed':'Read failed',x?'Direct links only. Skipped links '+x.skipped+', empty or unreadable '+x.missing+(x.more?', partial scan':''):'Retry knowledge check',''],
  ...((x?.articles||[]).map(a=>[this.selected.name,this.selected.sys_id,this.checked,a.number,a.hits.length,a.short_description,a.contact,location.origin+'/kb_knowledge.do?sys_id='+a.sys_id])),
  ['Scope','Visible records only. Scripts, flows, widgets, ATF and external references excluded.']]
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv(data)],{type:'text/csv;charset=utf-8'}));a.download='Retirement-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 summary(){
  const rows=this.advice
  if(!rows)return ''
  const pending=rows.some(r=>r.count===null)||!this.report||this.report.more||this.report.missing>0||this.report.skipped>0
  const attention=rows.slice(1).some(r=>r.count>0)||this.report?.articles.length
  return html`<section id="review"><div class="top"><h2>${this.selected.name}</h2><button @click=${()=>this.impact(this.selected)}>Recheck</button></div>
  <small>${this.selected.active==='true'?'Active':'Inactive'} · ${this.checked}</small>
  <h3>${rows[0].count===0&&attention?'No recent requests. Dependencies still need review.':attention?'Review dependencies before retirement.':'Review the evidence before deciding.'}</h3>
  ${pending?html`<p class="notice">Incomplete review. Check unknown results and skipped content.</p>`:''}
  ${rows.map(r=>html`<div class="finding"><a target="_blank" rel="noopener" href=${r.url}>${r.label}</a><b>${r.count??'Unknown'}</b><div>${r.examples?html`<strong>${r.examples}</strong><br>`:''}${r.action}</div></div>`)}
  <p><small>Visible records only. A mapping does not prove portal visibility. Scripts, flows, widgets, ATF and external references require separate review.</small></p>
  <button @click=${this.checklist}>Download retirement review</button></section>`
 }
 async impact(item){
  if(this.busy)return
  this.busy=true;this.matches=[];this.choices=[];this.advice=null;this.report=null;this.replacement=null;this.selected=item
  this.progress='Reading published articles…';this.requestUpdate()
  try{
   const [current]=await read('sc_cat_item','sys_id='+item.sys_id,'sys_id,name,active')
   if(!current)throw Error('Item no longer available.')
   this.selected=current
   this.checked=new Date().toISOString();this.advice=await this.review(current.sys_id)
   const articles=[],seen=new Set()
   let total=0,skipped=0,missing=0,more=false,offset=0
   for(let n=0;n<20;n++){
    const params=new URLSearchParams({sysparm_query:'active=true^workflow_state=published^latest=true^ORDERBYsys_id',sysparm_limit:'50',sysparm_offset:String(offset),sysparm_fields:'number,short_description,sys_id,text,kb_knowledge_base,kb_knowledge_base.title,ownership_group,ownership_group.name,author,author.name,sys_updated_on,version.version,valid_to',sysparm_exclude_reference_link:'true'})
    const r=await fetch('/api/now/table/kb_knowledge?'+params,{headers:{Accept:'application/json','X-UserToken':globalThis.g_ck||globalThis.__CSRF_TOKEN__},redirect:'error'})
    if(!r.ok)throw Error('Knowledge read failed. Recheck access.')
    const {result}=await r.json()
    for(const row of result){
     if(!row.sys_id||seen.has(row.sys_id))continue
     seen.add(row.sys_id)
     if(!row.text){missing++;continue}
     const {hits,skipped:other}=inspect(row.text,current.sys_id,location.origin)
     skipped+=other;total++
     if(hits.length){
      const {text,...info}=row
      articles.push({...info,hits,contact:row['ownership_group.name']||row['author.name']||'Unassigned',kind:row['ownership_group.name']?'Owner group':'Author'})
     }
    }
    offset+=50
    more=result.length===50||/rel="?next/.test(r.headers.get('Link')||'')
    if(!more)break
    this.progress='Reviewed '+total+' article bodies…';this.requestUpdate()
   }
   this.report={articles,total,missing,skipped,more,time:new Date().toLocaleString()}
   this.progress='Checked '+total+' article bodies · '+this.report.time
  }catch(e){this.progress=e.message}
  finally{this.busy=false;this.requestUpdate()}
 }
 download(){
  const data=[['Article','Version','Title','Knowledge base','Contact type','Contact','Link label','Context','Original destination','Proposed destination','Checked'],...this.report.articles.flatMap(a=>a.hits.map(h=>[a.number,a['version.version'],a.short_description,a['kb_knowledge_base.title'],a.kind,a.contact,h.label,h.before+h.label+h.after,h.href,this.replacement?preview(h.href,this.selected.sys_id,this.replacement.sys_id):'',this.report.time]))]
  const el=document.createElement('a');el.href=URL.createObjectURL(new Blob(['\uFEFF'+csv(data)],{type:'text/csv;charset=utf-8'}));el.download='Article-impact.csv';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000)
 }
 picker(future){
  return html`<div class="line"><label style="flex:1;min-width:190px">${future?'Active replacement item':'Catalog item name or sys_id'}<br><input style="width:100%" type="search" ?disabled=${this.busy} id=${future?'future':'item'} placeholder=${future?'Search for a replacement':'e.g. Replace a damaged laptop'} @input=${()=>{if(future){this.choices=[];this.replacement=null}else{this.matches=[];this.report=null;this.selected=null;this.replacement=null}this.progress='';this.requestUpdate()}} @keydown=${e=>{if(e.key==='Enter')this.search(future)}}></label>
  <button ?disabled=${this.busy} @click=${()=>this.search(future)}>${future?'Find replacement':'Find item'}</button></div>
  ${(future?this.choices:this.matches).map(x=>html`<button class="pick" ?disabled=${this.busy} @click=${()=>{if(future){this.replacement=x;this.choices=[];this.progress='Preview only. No links changed.';this.requestUpdate()}else this.impact(x)}}>${x.name} · ${x.active==='true'?'Active':'Inactive'}<small>${x.sys_id}</small></button>`)}`
 }
 retirement(){
 const x=this.report,items=x?.articles||[],count=items.reduce((sum,a)=>sum+a.hits.length,0)
 return html`<main><header><aside>CATALOG RETIREMENT ADVISOR</aside><h1>What still depends on this item?</h1>
 ${this.picker(false)}</header>
 <div class="top"><small role="status">${this.progress}</small><button class="plain" ?disabled=${this.busy} @click=${this.toggle}>Check reader access</button></div>
 ${this.summary()}
 ${!x&&this.advice?html`<section>Knowledge review unavailable. Recheck access.</section>`:!x?html`<section class="intro"><h2>Before you retire a catalog item</h2><p>Check recent demand, unfinished work, order guides, topics and published articles. Download a checklist for the change review. Nothing is changed.</p>
 <small>Checks up to 1,000 readable, active articles marked latest and published. Supports direct Employee Center and Service Portal catalog links.</small></section>`:html`
 <section><h2>Published article links</h2>
 <div class="grid" id="totals"><div>Articles to review<b>${items.length}</b></div><div>Matching links<b>${count}</b></div><div>Articles with repeats<b>${items.filter(a=>a.hits.length>1).length}</b></div></div>
 ${x.more?html`<p class="notice">Partial scan. Review remaining records separately.</p>`:''}
 <small>${x.total} active, latest published article bodies checked. ${x.missing} empty or unreadable. ${x.skipped} unsupported links skipped. Only direct catalog links on this instance count.</small>
 </section>
 ${items.length?html`<section><h2>Preview a replacement</h2>
 <p>Keep the original wording and portal. Verify eligibility and instructions before editing.</p>
 ${this.picker(true)}
 ${this.replacement?html`<p class="good" id="proposal">Preview only · ${count} links would point to <b>${this.replacement.name}</b>. No articles changed.</p>`:''}
 </section>
 <div class="top"><h2>Where the links appear</h2><button @click=${this.download}>Export CSV</button></div>
 ${items.map(a=>html`<section class="finding"><small><a target="_blank" rel="noopener" href=${'/kb_knowledge.do?sys_id='+a.sys_id}>${a.number}</a> · ${a['kb_knowledge_base.title']||'Knowledge base unavailable'} · ${a.kind} · ${a.contact}</small>
 <h2>${a.short_description}</h2>
 ${a.hits.map(h=>html`<div class="excerpt">${h.before}<mark>${h.label}</mark>${h.after}</div>
 <details><summary>${h.portal} · View destinations</summary><p>Current · ${h.href}</p>${this.replacement?html`<p>Proposed · ${preview(h.href,this.selected.sys_id,this.replacement.sys_id)}</p>`:''}</details>`)}
 </section>`)}`:html`<section>No matching links in the articles checked. Confirm other link types before retiring this item.</section>`}`}</main>`
 }
 render(){
 if(!this.readerMode)return this.retirement()
 const i=this.items[this.index]
 return html`<main><button class="plain" ?disabled=${this.busy} @click=${this.toggle}>Catalog impact</button><header><aside>KNOWLEDGE DEAD ENDS</aside><h1>Can readers reach the right form?</h1>
 <div class="line"><label>Published article<br><input id="number" ?disabled=${this.busy} placeholder="KB0010001" @input=${()=>{this.kb=null;this.key=null;this.history=null;this.requestUpdate()}}></label>
 <label>Portal<br><select ?disabled=${this.busy} @change=${e=>{this.portal=e.target.value;this.kb=null;this.key=null;this.history=null;this.requestUpdate()}}><option value="esc">Employee Center</option><option value="sp">Service Portal</option></select></label>
 <button ?disabled=${this.busy} @click=${this.scan}>Check article</button>
 <button class="secondary" ?disabled=${this.busy} @click=${this.sample}>Compare laptop journeys</button></div></header>
 ${!this.kb&&!this.busy?html`<section class="intro"><aside class="good">READER EXAMPLE</aside><h2>Operations could read the instructions. The laptop request was blocked.</h2><p>Choose “Compare laptop journeys” to see four readers before and after the eligibility change. Or enter a published article number to inspect its links.</p></section>`:''}
 <p role="status">${this.status}</p>
 ${this.kb?html`${this.timeline()}<section><h2>${this.kb.short_description}</h2><a target="_blank" rel="noopener" href=${'/'+this.portal+'?id=kb_article_view&sysparm_article='+this.kb.number}>Open ${this.kb.number} v${this.kb["version.version"]||"current"}</a> · ${this.items.length} ${this.items.length===1?"link":"links"}
 <div class="grid">
 <div><small>Knowledge base mapping</small><b class=${this.mapped==='Missing mapping'?'bad':''}>${this.mapped}</b></div>
 <div><small>Catalog destinations</small><b>${this.count} found · ${this.inactive} inactive</b></div>
 <div><small>User criteria</small><b>${this.compare?this.compare.missing+' of '+this.compare.total+' unmatched':this.scripted?'Script review needed':'Review required'}</b></div>
 </div>
 ${this.mapped==='Missing mapping'?html`<p class="notice">The portal lists other knowledge bases. Ask the portal owner to confirm this article belongs here.</p>`:''}
 ${this.unresolved?html`<p class="notice">${this.unresolved} destinations could not be read. Check the link and reviewer permissions.</p>`:''}
 <small>${this.scripted?'A scripted criterion affects this review. Check each reader in User Criteria Diagnostics before drawing conclusions.':'Direct user lists only. Verify the intended form in a reader session.'}</small>
 <details class="links" ?open=${!this.history}><summary>Inspect links and import observations</summary>
 ${this.items.map((x,n)=>html`<p>${x.id?html`<label><input type="radio" name="link" .checked=${n===this.index} @change=${()=>{this.index=n;this.expected=this.alt='';this.history=null;this.reset()}}> ${x.label} → ${x.record?.name||'Unavailable to reviewer'} (${x.portal})</label><small>${x.id}</small>`:html`${x.label} · ${x.status}`}</p>`)}
 ${i?.id?html`<label>Compare past browser runs <input type="file" accept=".json" @change=${this.evidence}></label>`:''}
 </details></section>${i?.id?this.inspector():''}${i?.id?html`<section><details ?open=${this.history!==example}><summary>Record a new reader check</summary>
 <p>Confirm the intended IDs with the catalog owner. In a separate reader session, click the article link and verify the form title and fields. Record sign-in prompts or ambiguous errors as Unknown.</p>
 <div class="line">${['expected','alt'].map(k=>html`<label>${k==='expected'?'Expected staff item':'Sponsor item (optional)'}<br><input size="34" .value=${this[k]} @change=${e=>{this[k]=e.target.value.trim();this.reset()}}></label>`)}</div>
 ${this.rows.map(r=>html`<article><label>Test alias<input .value=${r.alias} @change=${e=>{r.alias=e.target.value;Object.assign(r,empty());this.requestUpdate()}}></label>
 ${this.field(r,'policy','Expected',['Staff','Sponsor','Restricted','Excluded'])}
 ${this.field(r,'reader','Article',outcomes)}
 ${r.reader==='Opened'&&r.policy!=='Excluded'?this.field(r,'form','Staff form',outcomes):html`<span>—</span>`}
 ${r.policy==='Sponsor'&&r.form==='Blocked'&&this.alt&&this.alt!==i.id&&this.items.some(x=>x.id===this.alt)?this.field(r,'other','Sponsor form',outcomes):html`<span>—</span>`}
 <details><summary>${this.verdict(r)}</summary>Manual · ${r.time?new Date(r.time).toLocaleString():'No observation'}<br>${i.record?.name} · ${i.portal}</details></article>`)}
 <p>Session only. Recheck after configuration changes. Group membership and scripts require a fresh reader test.</p>
 <button @click=${this.export}>Export review CSV</button></details></section>`:''}`:''}</main>`
 }
}
