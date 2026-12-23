import {duration} from './model.js'
export function review(m){
 const seen=new Set(),path=[]
 let returned,reopened,hold
 for(const [i,f] of m.frames.map((f,i)=>[i,f])){
   for(const e of f.events){
     if(e.fieldname==='state'&&e.oldvalue==='6'&&['1','2','3'].includes(e.newvalue))reopened??=i
     if(e.fieldname==='state'&&e.newvalue==='3')hold??=i
     if(e.fieldname==='assignment_group'&&e.newvalue!==e.oldvalue){
       if(e.oldvalue&&!seen.size){seen.add(e.oldvalue);path.push(e.oldvalue)}
       if(e.newvalue){
         if(seen.has(e.newvalue)&&e.oldvalue)returned??=i
         seen.add(e.newvalue);path.push(e.newvalue)
       }
     }
   }
 }
 if(reopened!=null)return {i:reopened,title:'The incident reopened after resolution',detail:'Compare the first fix with the reported symptom. Did the fix cover the next run as well as the immediate problem?',kind:'reopen'}
 if(returned!=null)return {i:returned,title:'The ticket went back to a previous team',detail:path.map(g=>m.label('assignment_group',g)).join(' → ')+'. What information did the receiving team need on the first transfer?',kind:'return'}
 if(hold!=null){
   const held=m.frames.reduce((s,f)=>s+(f.state.state==='3'?f.span:0),0)
   return {i:hold,title:'The ticket went on hold',detail:(held?duration(held)+' on hold across the review period. ':'')+'Check the hold reason and the follow-up before attributing this time to the team.',kind:'hold'}
 }
 return null
}
