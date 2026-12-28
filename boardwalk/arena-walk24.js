// The same collision and elevation tests as walking. Link visibility on
// each level, then let both ring stairways and all four gallery flights
// compete in the shortest-path search. No jump is required.
export function arenaWalk24(ok,elevation,{counterX,counterZ,seatX,seatZ,rowZ,duelZ,upperY,stepZ,stepX,upperX,stepCentre,stairEnd,deck}){
 const dot=(x,z,y=0)=>({x,z,y});
 const goals={coach:[dot(-counterX,counterZ-2.12)],standings:[dot(0,2-rowZ)],
  seat:[],door:[dot(0,25.68)],duel:[dot(0,duelZ)],bar:[dot(counterX,counterZ-2.05)]};
 const nodes=Object.values(goals).flat(),edges=[];
 for(const s of [-1,1]){
  for(const z of [seatZ-1.55,seatZ+1.55])goals.seat.push(dot(s*(seatX+2),z));
  for(const z of [10.06,12.55,16.37,18.91])nodes.push(dot(s*3.8,z));
  for(const z of [-15,-12.68,-9.91,0,9.97,13.56,16.23])nodes.push(dot(s*10.96,z));
  for(const z of [-12.68,-9.91,11.35,16.5,19.95])nodes.push(dot(s*1.25,z));
  const x=s*stepCentre;
  nodes.push(dot(x,stairEnd+.38),dot(x,stairEnd),dot(x,7.84,deck));
  for(const h of [-1,1]){
   const z=h*stepZ;
   nodes.push(dot(s*(stepX-.65),z),dot(s*stepX,z),
    dot(s*upperX,z,upperY),dot(s*(upperX+1.42),z,upperY));
   const zz=h<0?-rowZ:22.06;
   nodes.push(dot(s*(upperX+1.42),zz-h*6.9,upperY),dot(s*(upperX-7.1),zz+h*1.45,upperY),
     dot(s*(upperX-2.53),zz-h*2.48,upperY))
  }
 }
 nodes.push(...goals.seat,dot(0,-10.2),dot(0,16.78));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
 function pass(a,b,out){
  const n=Math.ceil(dist(a,b)/.118)||1;
  let h=a.y;
  for(let i=1;i<=n;i++){
   const u=i/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
   if(!ok(x,z,h))return false;
   const y=elevation(x,z,h);
   if(Math.abs(h-y)>.18)return false;
   if(out&&i<n&&(Math.abs(y-a.y)>.001||Math.abs(y-b.y)>.001)&&i%3===0)out.push(dot(x,z,y));
   h=y
  }
  return Math.abs(h-b.y)<.025
 }
 let last,start,answer,blocked;
 // Visibility is fixed by the architecture. Precompute it once during
 // development to keep thousands of collision probes off the game thread.
 function build(){
  const links=[[3,4,7,8,15,19,20,38,39,40,41,46,48,51,52,53,54,55,72,74,76],[16,17,49,50,75],[3,5,6,7,8,18,19,20,38,39,40,41,51,52,53,76],[0,2,4,5,6,7,8,14,18,19,20,21,22,38,39,40,41,47,51,52,53,54,55,71,73,76],[0,3,5,6,7,8,13,15,18,19,20,21,22,40,41,48,52,72,74,76],[2,3,4,6,7,8,14,18,19,20,21,38,39,40,41,47,51,52,53,54,55,71,73,76],[2,3,4,5,7,8,14,18,19,20,21,22,38,39,40,41,47,51,52,53,54,55,71,73,76],[0,2,3,4,5,6,8,15,18,19,20,38,39,40,41,46,48,51,52,53,54,55,72,74,76],[0,2,3,4,5,6,7,15,18,19,20,38,39,40,41,48,51,52,53,54,55,72,74,76],[10,11,12,13,14,15,24,25,31],[9,11,12,13,14,15,16,17,24,25,31,43,44,49,50,75],[9,10,12,13,14,15,16,17,24,25,31,43,44,49,50,75],[9,10,11,13,14,15,24,25,31,32],[4,9,10,11,12,14,15,21,24,31,32,40,52,71],[3,5,6,9,10,11,12,13,15,18,21,22,24,31,32,38,39,47,51,54,55,71,73],[0,4,7,8,9,10,11,12,13,14,19,20,24,31,32,40,41,48,52,53,72,74,76],[1,10,11,17,43,44,49,50,75],[1,10,11,16,43,44,49,50,75],[2,3,4,5,6,7,8,14,19,20,21,22,38,39,40,41,47,51,52,53,54,55,71,73,76],[0,2,3,4,5,6,7,8,15,18,20,22,38,39,40,41,46,48,51,52,53,54,55,72,74,76],[0,2,3,4,5,6,7,8,15,18,19,38,39,40,41,48,51,52,53,72,74,76],[3,4,5,6,13,14,18,22,23,38,39,40,41,47,51,52,54,55,71,73,76],[3,4,6,14,18,19,21,23,39,40,41,47,51,52,54,55,71,73,76],[21,22,56,71],[9,10,11,12,13,14,15,25,26,27,31],[9,10,11,12,24,26,27],[24,25,27],[24,25,26,28,34,35],[27,29,30,34,35],[28,30,62],[28,29],[9,10,11,12,13,14,15,24,32,33,34,71],[12,13,14,15,31,33,34,71],[31,32,34],[27,28,31,32,33,35],[27,28,34,36,37],[35,37,69],[35,36],[0,2,3,5,6,7,8,14,18,19,20,21,22,39,40,41,47,51,52,53,54,71,73,76],[0,2,3,5,6,7,8,14,18,19,20,21,22,38,40,41,47,51,52,53,54,55,71,73,76],[0,2,3,4,5,6,7,8,13,15,18,19,20,21,22,38,39,41,48,51,52,53,72,74,76],[0,2,3,4,5,6,7,8,15,18,19,20,21,22,38,39,40,48,51,52,53,72,74,76],[43,44,45,46,47,48,57,58,64],[10,11,16,17,42,44,45,46,47,48,49,50,57,58,64,75],[10,11,16,17,42,43,45,46,47,48,49,50,57,58,64,75],[42,43,44,46,47,48,57,58,64,65],[0,7,19,42,43,44,45,47,48,54,57,64,65,73],[3,5,6,14,18,21,22,38,39,42,43,44,45,46,48,51,54,55,57,64,65,71,73],[0,4,7,8,15,19,20,40,41,42,43,44,45,46,47,52,53,57,64,65,72,74,76],[1,10,11,16,17,43,44,50,75],[1,10,11,16,17,43,44,49,75],[0,2,3,5,6,7,8,14,18,19,20,21,22,38,39,40,41,47,52,53,54,55,71,73,76],[0,2,3,4,5,6,7,8,13,15,18,19,20,21,22,38,39,40,41,48,51,53,55,72,74,76],[0,2,3,5,6,7,8,15,18,19,20,38,39,40,41,48,51,52,72,74,76],[0,3,5,6,7,8,14,18,19,21,22,38,39,46,47,51,55,56,71,73,76],[0,3,6,7,8,14,18,19,21,22,39,47,51,52,54,56,71,73,76],[23,54,55,73],[42,43,44,45,46,47,48,58,59,60,64],[42,43,44,45,57,59,60],[57,58,60],[57,58,59,61,67,68],[60,62,63,67,68],[29,61,63],[61,62],[42,43,44,45,46,47,48,57,65,66,67,73],[45,46,47,48,64,66,67,73],[64,65,67],[60,61,64,65,66,68],[60,61,67,69,70],[36,68,70],[68,69],[3,5,6,13,14,18,21,22,23,31,32,38,39,47,51,54,55,73],[0,4,7,8,15,19,20,40,41,48,52,53,74,76],[3,5,6,14,18,21,22,38,39,46,47,51,54,55,56,64,65,71],[0,4,7,8,15,19,20,40,41,48,52,53,72,76],[1,10,11,16,17,43,44,49,50],[0,2,3,4,5,6,7,8,15,18,19,20,21,22,38,39,40,41,48,51,52,53,54,55,72,74]];
  for(let i=0;i<nodes.length;i++)edges.push(links[i].map(j=>[j,dist(nodes[i],nodes[j])]))
 }
 return function route(p,key,lock){
  const choices=goals[key];
  if(!choices)return [];
  if(key===last&&blocked===lock&&dist(p,start)<.17)return answer;
  const {x,y,z}=p;
  start=dot(x,z,y);last=key;blocked=lock;answer=[];
  if(!ok(x,z,y,lock))return answer;
  const a=Math.abs(x);
  if(y<.4&&(key==='coach'&&Math.abs(x+counterX)<3.15&&z>counterZ-3.22||
    key==='standings'&&z<3.15-rowZ&&a<2||key==='door'&&z>24.83&&a<3||
    key==='seat'&&Math.abs(z-seatZ)<2.27&&Math.abs(a-seatX-2)<3.42||
    key==='duel'&&a<3.14&&Math.abs(z-duelZ)<2.66))return answer;
  const direct=choices.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(pass(p,direct)){answer=[start];pass(p,direct,answer);answer.push(direct);return answer}
  if(!edges.length)build();
  const cost=nodes.map(a=>ok(a.x,a.z,a.y,lock)&&pass(p,a)?dist(a,p):Infinity),
   used=new Uint8Array(nodes.length),prev=new Int16Array(nodes.length).fill(-1);
  for(;;){
   let i=-1,best=Infinity;
   for(let j=0;j<cost.length;j++)if(!used[j]&&cost[j]<best){i=j;best=cost[j]}
   if(i===-1)return answer;
   if(choices.includes(nodes[i])){
    const chain=[];
    while(i!==-1){chain.push(nodes[i]);i=prev[i]}
    answer=[start];let from=start;
    for(const b of chain.reverse()){pass(from,b,answer);answer.push(b);from=b}
    return answer
   }
   used[i]=1;
   for(const [j,w] of edges[i]){
    const b=nodes[j];
    if(!used[j]&&best+w<cost[j]&&(!lock||ok(b.x,b.z,b.y,true))){prev[j]=i;cost[j]=best+w}
   }
  }
 }
}
