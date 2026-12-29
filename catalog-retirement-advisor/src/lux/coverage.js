// This is set comparison, not a ServiceNow authorization engine.
export function explicit(allow,deny,criteria){
 if(!allow.length)return null
 const sets=[allow,deny].map(rows=>rows.map(row=>criteria.find(c=>c.sys_id===row.user_criteria)))
 if(sets.flat().some(c=>!c||c.active!=='true'||c.advanced!=='false'||!c.user||
 ['group','department','location','company','role'].some(k=>c[k]!=='')||
 c.user.split(',').some(id=>!/^[a-f0-9]{32}$/.test(id))))return null
 const [included,excluded]=sets.map(list=>new Set(list.flatMap(c=>c.user.split(','))))
 return [...included].filter(id=>!excluded.has(id))
}
export function coverage(readers,targets){
 if(!readers?.length||!targets.length||targets.some(x=>x==null))return null
 const any=new Set(targets.flat())
 return {total:readers.length,missing:readers.filter(id=>!any.has(id)).length}
}
