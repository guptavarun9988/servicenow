export const date=t=>new Date(t).toISOString().replace('T',' ').slice(0,19)
export const labels={assignment_group:'Group',assigned_to:'Assignee',state:'State',priority:'Priority'}
export function describe(m,e){
 const k=e.fieldname
 return e.label||labels[k]+' · '+m.label(k,e.oldvalue)+' → '+m.label(k,e.newvalue)
}
