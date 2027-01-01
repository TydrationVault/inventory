// A visitor's identity follows their outfit. The numbered route is never
// treated as an account, wallet or prize claim.
const names=[
 'Ivy','Leo','Miles','June','Ray','Fern',
 'Tess','Otis','Ellis','Skye','Hugo','Dawn',
 'Bea','Jay','Cole','Zoe','Owen','Nia',
 'Ruby','Arlo','Nico','Maya','Theo','Nell',
 'Sage','Noah','Beck','Leah','Evan','Lola',
 'Pearl','Levi','Seth','Esme','Dean','Vivi','Wren'
];
const friends=['Liz','Ben','Finn','Luna','Amber','Jack','Lily','Gus','Sofia'];
export const visitorKey=g=>(g.style===undefined?'party':'guest')+g.id;
export function vaultTurns(){
 let freeAt=0;
 // One opportunity per visit. Only the local renderer accepts a preview.
 // Busy stages can be retried while there is still time to see the reveal.
 return (g,visit,t,remaining,self,quiet,me)=>{
  if(visit.played||!self?.demo||quiet||t<freeAt||t<visit.retry||remaining<7.55||!me)return;
  const p=g.root.position;
  if(Math.abs(p.y-me.y)>3||Math.hypot(p.x-me.x,p.z-me.z)>29)return;
  visit.retry=t+.72;
  const name=(g.style===undefined?friends:names)[g.id];
  if(name&&self.demo({id:visitorKey(g),name})){
   visit.played=true;visit.started=t;freeAt=t+9;
   return true
  }
 }
}
