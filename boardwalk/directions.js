// Junctions connect crossings, boardwalk steps and the beach. Segment tests use
// the same collision volumes as walking. Paths are cached between turns.
const nodes=[
 [-44,-22],[-24,-22],[1.16,-22],[22,-22],[44,-22],
 [-44,-9.7],[-24,-9.7],[1.16,-9.7],[22,-9.7],[44,-9.7],
 [-44,-4.3],[-24,-4.3],[0,-4.3],[22,-4.3],[44,-4.3],
 [-8,-3.8],[-8,3.8],[8,-3.8],[8,3.8],[-9.5,8],[-6.3,16],
 [0,1],[0,6.5],[0,20],[0,27],[0,39],[0,46],[0,58],[0,65],
 [7,55],[7,65],[-5,57],[-5,64],
 [-58,-4.3],[-50,-4.3],[-48,4],[36,-4.3],[36,4],[57,-4.3],
 [36.1,11],[36.1,13.75],[37.72,11.3],[37.72,13.75],[41.85,11.3],[41.85,13.75],[45.9,26.6],[48.8,31.3],[13.5,13.9],[14.9,15.5],[19.5,15.5],[24.64,15.7],[24.6,10],[20,4.65],[12.9,4.57],
 [9.2,60],[12.45,60],[11.3,54],[11.3,66],[4,51],[4,69],[-4,51],[-4,69],[-9,60],
 [6,49],[6,71],[-6,49],[-6,71],[13,56],[13,64],[0,73.8],[5.15,72.95],[-5.15,72.95],[5.15,68],[-5.15,68]
].map(([x,z])=>({x,z}));
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
// Compass headings use the avatar as the origin and the camera's right
// axis on the ground. Changing zoom or pitch cannot reverse the arrow.
export function bearing148(cam,m,to){
 const r=cam.matrixWorld.elements,dx=to.x-m.x,dz=to.z-m.z;
 return Math.atan2(dx*r[0]+dz*r[2],dx*r[2]-dz*r[0])
}
export function directions(land){
 let graph,path=[],key,origin,check;
 function clear(a,b){
  const n=Math.ceil(dist(a,b)/.26);let h=land.valid(a.x,a.z)?.[0];if(h===undefined)return false;
  for(let i=1;i<=n;i++){
   const f=land.valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n);
   if(!f||Math.abs(h-f[0])>.29)return false;
   h=f[0]
  }
  return true
 }
 // Baked by testing all pairs within 30 m with clear(). Run qa/routes.mjs
 // after a scenery change. This avoids a long first frame on a phone.
 const edges=[[1,5,10,35],[0,2,6,11,15],[1,3,7,12,15,16,21,22],[2,4,8,13,36],[3,9,14,37],[0,6,10,11,33,34,35],[1,5,7,10,11,12,15,34],[2,6,8,11,12,13,15,17,21,22,23],[3,7,9,12,13,14,17,36],[4,8,13,14,36,37,38,39,51],[0,5,6,11,33,34,35],[1,5,6,7,10,12,15,34],[2,6,7,8,11,13,15,17,21,22,23],[3,7,8,9,12,14,17,36],[4,8,9,13,36,37,38,50,51],[1,2,6,7,11,12,16,17,19],[2,15],[7,8,12,13,15,18,36,47,48],[17,37,47,48,52,53],[15],[],[2,7,12,22,23,24],[2,7,12,21,23,24],[7,12,21,22,24,25,26],[21,22,23,25,26,58,60],[23,24,26,27,28,29,30,31,32,54,57,58,60,62,68,72,73],[23,24,25,27,28,29,30,31,32,54,55,57,58,59,60,61,62,63,64,65,66,68,70,71,72,73],[25,26,28,29,30,31,32,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,70,71,72,73],[25,26,27,29,30,31,32,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,72,73],[25,26,27,28,30,31,32,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,70,72,73],[25,26,27,28,29,31,32,54,55,56,57,58,59,60,61,62,63,64,65,67,68,70,72,73],[25,26,27,28,29,30,32,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,71,72,73],[25,26,27,28,29,30,31,54,55,56,57,58,59,60,61,62,63,65,66,67,68,71,72,73],[5,10,34],[5,6,10,11,33,35],[0,5,10,34],[3,8,9,13,14,17,37,38,39,40,41,42,43,44,50],[4,9,14,18,36,39,40,41,43,49,50,51,52,53],[9,14,36],[9,36,37,40,41,43,48,49,50,51,52],[36,37,39,42,44,45,46,47,48,49,50,51],[36,37,39,42,43,48,49,50,51,52],[36,40,41,44,45,46,47,48,49,50,51],[36,37,39,41,44,45,46,51,52],[36,40,42,43,45,46,47,48,49,50],[40,42,43,44,46,50,51],[40,42,43,44,45],[17,18,40,42,44,48,49,50,53],[17,18,39,40,41,42,44,47,49,50,53],[37,39,40,41,42,44,47,48,50],[14,36,37,39,40,41,42,44,45,47,48,49,51],[9,14,37,39,40,41,42,43,45,50],[18,37,39,41,43,53],[18,37,47,48,52],[25,26,27,28,29,30,31,32,55,56,57,58,59,60,61,62,63,64,65,66,67,68,70,72,73],[26,27,28,29,30,31,32,54,56,57,58,59,60,61,62,65,67,68,72,73],[27,28,29,30,31,32,54,55,57,59,60,61,62,64,66,67,68,70,72,73],[25,26,27,28,29,30,31,32,54,55,56,58,60,62,63,65,67,68,73],[24,25,26,27,28,29,30,31,32,54,55,57,59,60,61,62,63,64,65,66,67,68,70,72,73],[26,27,28,29,30,31,32,54,55,56,58,60,62,63,64,65,67,68,70,72],[24,25,26,27,28,29,30,31,32,54,55,56,57,58,59,61,62,63,64,65,66,67,68,71,72,73],[26,27,28,29,30,31,32,54,55,56,58,60,62,63,65,66,67,68,71,73],[25,26,27,28,29,30,31,32,54,55,56,57,58,59,60,61,63,64,65,66,67,68,71,72,73],[26,27,28,29,30,31,32,54,57,58,59,60,61,62,64,65,66,70,72,73],[26,27,28,29,30,31,54,56,58,59,60,62,63,65,70,72],[26,27,28,29,30,31,32,54,55,57,58,59,60,61,62,63,64,66,67,68,71,72,73],[26,27,28,29,31,32,54,56,58,60,61,62,63,65,67,71,73],[27,28,29,30,31,32,54,55,56,57,58,59,60,61,62,65,66,68,72,73],[25,26,27,28,29,30,31,32,54,55,56,57,58,59,60,61,62,65,67,72,73],[70,71],[26,27,29,30,54,56,58,59,63,64,69,71,72],[26,27,31,32,60,61,62,65,66,69,70,73],[25,26,27,28,29,30,31,32,54,55,56,58,59,60,62,63,64,65,67,68,70,73],[25,26,27,28,29,30,31,32,54,55,56,57,58,60,61,62,63,65,66,67,68,71,72]];
 function links(){return edges.map((list,i)=>list.map(j=>[j,dist(nodes[i],nodes[j])]))}
 function nearest(p){
  const hits=[];
  for(const k of nodes.map((v,i)=>[i,dist(v,p)]).sort((a,b)=>a[1]-b[1])){
   if(clear(p,nodes[k[0]]))hits.push(k);
   if(hits.length>=3)break
  }
  return hits
 }
 function solve(m,target){
  if(clear(m,target))return [target];
  graph ||= links();
  const costs=nodes.map(()=>Infinity),prev=[],seen=new Set();
  for(const [i,d] of nearest(m))costs[i]=d;
  for(;;){
   let pick=-1,best=Infinity;
   for(let i=0;i<costs.length;i++)if(!seen.has(i)&&costs[i]<best){pick=i;best=costs[i]}
   if(pick<0)break;
   seen.add(pick);
   for(const [j,d] of graph[pick])if(best+d<costs[j]){costs[j]=best+d;prev[j]=pick}
  }
  const list=[target];let best=Infinity,end;
  for(const [i,d] of nearest(target))if(costs[i]+d<best){best=costs[i]+d;end=i}
  for(let j=end;j!=null;j=prev[j])list.unshift(nodes[j]);
  return list
 }
 return function(m,id,x,z){
  if(id===key&&check&&dist(m,check)<.45&&dist(m,check.result)>.42)return check.result;
  if(key!==id||!origin||dist(m,origin)>4||!path.length||dist(m,origin)>.65&&!clear(m,path[0])){
   key=id;origin={...m};path=solve(m,{x,z})
  }
  while(path.length>1&&(dist(m,path[0])<.4||clear(m,path[1])))path.shift();
  const p=path[0];
  let hint="";
  if(path.length>1){
   if(m.z< -18&&p.z> -18||m.z> -17&&p.z< -18)hint="Cross at the open railing";
   else if(m.z< -8&&p.z>=-6)hint="Climb the boardwalk steps";
   else if(m.z>=-6&&p.z< -8)hint="Take the steps to the street";
   else if(p.x>35&&p.z>10&&m.z>6)hint=p.z>19?"Follow the sand past the dinghy":"Go around the surfboard rack";
   else if(p.x>12&&p.x<26&&p.z>13&&p.z<18)hint=id==="tiki"?"Find the ramp facing the ocean":"Go around the Tiki Bar";
   else if(p.z>35)hint="Walk toward the round dock";
   else if(Math.abs(p.x)===8)hint="Use the beach stairs";
   else hint=p.z<m.z?"Head toward Shore Street":"Follow the boardwalk"
  }
  check={x:m.x,z:m.z,result:{...p,hint}};return check.result
 }
}
