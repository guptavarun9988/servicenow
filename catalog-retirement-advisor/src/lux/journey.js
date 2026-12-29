export function route(raw,origin,portal){
 const bad={status:'Untested'}
 if(!raw||/[\\#\s%]/.test(raw))return bad
 let u
 try{u=new URL(raw,origin+'/'+portal)}catch{return bad}
 if(u.origin!==origin||u.username||u.password||!/^\/(esc|sp)$/.test(u.pathname))return bad
 const q=u.searchParams
 if(q.getAll('sys_id').length>1||q.getAll('id').length>1)return {status:'Ambiguous'}
 if([...q.keys()].some(k=>!['id','sys_id'].includes(k))||!['sc_cat_item','esc_sc_cat_item'].includes(q.get('id'))||!/^([\da-f]{32})$/.test(q.get('sys_id')))return bad
 return {status:'Catalog',id:q.get('sys_id'),portal:u.pathname.slice(1)}
}
export function links(text,origin,portal){
 const t=document.createElement('template')
 t.innerHTML=text
 return [...t.content.querySelectorAll('a[href]')].map(a=>({...route(a.getAttribute('href'),origin,portal),label:a.textContent.trim()||'Unnamed link'}))
}
export function assess(row,expected,actual,active,alternate){
 if(row.reader==='Unknown')return 'Verify article access'
 if(row.policy==='Excluded')return row.reader==='Blocked'?'Excluded as intended':'Review article audience'
 if(row.reader==='Blocked')return 'Knowledge owner · check article access'
 if(row.policy==='Sponsor'&&row.form==='Blocked')return !alternate?'Knowledge owner · add sponsor route':row.other==='Opened'?'Sponsor path verified':row.other==='Blocked'?'Review sponsor access':'Verify sponsor form'
 if(row.policy!=='Staff')return row.form==='Opened'?'Catalog owner · check restriction':row.form==='Blocked'?'Restricted as intended':'Verify restriction'
 if(!expected||!actual)return 'Verify destination'
 if(actual!==expected)return 'Knowledge owner · wrong destination'
 if(active==='false')return 'Catalog owner · inactive item'
 if(row.form==='Blocked')return 'Catalog owner · review eligibility'
 return row.form==='Opened'?'Form verified':'Verify form'
}
