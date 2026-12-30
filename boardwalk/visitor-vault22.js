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

// The same visitors that explore the beach can take their turn on the
// hub circuit. At the pier neck exchange the offstage walking assignments.
// Keep the entire outfit, ID, skinning row, voice and proportions together.
// Never change anyone on screen, nearby, or while the telescope is up.
export function exchangeVisitors(walkers){
 let cursor=0;
 return (g,eye,me)=>{
  if(!me||!eye||eye.userData.telescope518)return;
  function backstage(actor){
   if(!actor.placed||actor.root.visible)return false;
   const p=actor.position;
   return Math.hypot(p.x-me.x,p.z-me.z)>12&&
    (Math.hypot(p.x-eye.position.x,p.z-eye.position.z)>56||
     (p.x-eye.position.x)*eye.matrixWorld.elements[8]+(p.z-eye.position.z)*eye.matrixWorld.elements[10]>2.8)
  }
  if(!backstage(g))return;
  for(let i=0;i<walkers.length;i++){
   const other=walkers[cursor++%walkers.length];
   if(!other.route||other.route.circuit||!backstage(other))continue;
   for(const prop of ['id','s','style','slot17','appearance671']){
    const value=g[prop];g[prop]=other[prop];other[prop]=value
   }
   g.frame17=other.frame17=-1;
   return true
  }
 }
}
