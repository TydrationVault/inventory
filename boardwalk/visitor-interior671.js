import {styleVisitor} from './visitor-closet24.js';
import {Group,Vector3} from './three.js?v=18a1fb25';
import {dispose,person} from './person.js?v=18cdd21ccb';
import {visitorFlame670} from './visitor-flame670.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function interiorLine671(a,b,valid){
 const n=Math.max(1,Math.ceil(gap(a,b)/.15));
 let y=a.y;
 for(let i=1;i<=n;i++){
  const f=valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,y);
  if(!f||Math.abs(f[0]-y)>.29)return false;
  y=f[0];
 }
 return Math.abs(y-b.y)<.28
}
export function interiorPath671(from,to,valid){
 if(interiorLine671(from,to,valid))return [to];
 const height=(a,b)=>Math.abs(a.y-b.y);
 const distance=(a,b)=>gap(a,b)+height(a,b)*1.6;
 const start={x:from.x,z:from.z,y:from.y,i:0,j:0,cost:0,estimate:distance(from,to)};
 const queue=[start],seen=new Map();
 const step=.58,dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
 for(let count=0;queue.length&&count<4300;count++){
  let pick=0;
  for(let i=1;i<queue.length;i++)if(queue[i].estimate<queue[pick].estimate)pick=i;
  const a=queue[pick];queue[pick]=queue.at(-1);queue.pop();
  if(a.closed)continue;
  if((gap(a,to)<2.6||count%11===0)&&interiorLine671(a,to,valid)){
   const chain=[to];
   for(let q=a;q!==start;q=q.prev)chain.push({x:q.x,y:q.y,z:q.z});
   const path=[];let p=from;
   while(chain.length){
    let i=0;
    while(i<chain.length-1&&!interiorLine671(p,chain[i],valid))i++;
    p=chain[i];path.push(p);chain.length=i
   }
   return path
  }
  for(const [di,dj] of dirs){
   const i=a.i+di,j=a.j+dj,x=start.x+i*step,z=start.z+j*step;
   const f=valid(x,z,a.y);
   if(!f||Math.abs(f[0]-a.y)>.68)continue;
   const q={x,z,y:f[0],i,j,prev:a},key=i+':'+j+':'+Math.round(q.y*3);
   const cost=a.cost+distance(a,q),old=seen.get(key);
   if(old&&old.cost<=cost||!interiorLine671(a,q,valid))continue;
   if(old)old.closed=true;
   q.cost=cost;q.estimate=cost+distance(q,to);
   seen.set(key,q);queue.push(q)
  }
 }
 return []
}

export function indoorVisitor671(signal,puff){
 const proxies=new Map(),views=new Map();
 let scene,fire,dust;
 const impacts=new WeakSet();
 function clear(){
  fire?.dispose();dust?.dispose();fire=dust=null;
  for(const model of proxies.values())dispose(model.root);
  proxies.clear();views.clear();scene=null
 }
 function draw(at,cam,returning,place){
  if(scene!==at){clear();scene=at;if(at){fire=visitorFlame670(at);dust=puff?.(at)}}
  if(!scene)return;
  const now=Date.now();
  views.clear();
  for(const [g,proxy] of proxies)if(!returning.has(g)||returning.get(g).route.place!==place){
   dispose(proxy.root);proxies.delete(g)
  }
  for(const [g,entry] of returning){
   if(entry.route.place!==place)continue;
   const impact=entry.impact;
   if(impact&&now-impact.at<420&&!impacts.has(impact)){
    impacts.add(impact);dust?.play(impact.at,impact.point,1,impact.x,impact.z)
   }
   let proxy=proxies.get(g);
   if(!proxy){
    const root=new Group();
    root.name='Pursuing Boardwalk visitor';root.scale.setScalar(g.s);
    proxy={root,s:g.s,at:now,last:new Vector3()};proxies.set(g,proxy);scene.add(root);
    const target=proxy;
    person(g.appearance671||styleVisitor({body:g.id%2?'fem':'masc'},g.id,'walk'),signal,true).then(model=>{
     if(proxies.get(g)!==target){dispose(model.group);return}
     target.model=model;root.add(model.group)
    }).catch(()=>{})
   }
   if(!proxy.model)continue;
   const p=g.root.position,dt=Math.min(.06,Math.max(.001,(now-proxy.at)/1000));
   proxy.at=now;proxy.root.position.copy(p);proxy.root.rotation.y=g.heading||0;
   const rig=proxy.model.group.userData,route=entry.route;
   rig.nudge25=g.nudge25;rig.chaseRun671=true;
   const air=route.air?{flying:true,age:route.airAge,lift:.75,v:route.up}:null;
   proxy.model.update(dt,Math.min(g.speed*dt,proxy.last.distanceTo(p)),g.speed,air);
   proxy.last.copy(p);proxy.heading=g.heading;proxy.speed=g.speed;views.set(proxy,entry)
  }
  fire?.draw(now,cam,views,true);dust?.draw(now,cam,true)
 }
 signal.addEventListener('abort',clear,{once:true});
 return draw
}
