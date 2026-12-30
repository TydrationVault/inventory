import {travel37} from './retail-pets19.js';
import {dropModel34} from './models34.js';
import {entry,stores} from './store-layout6817.js';
import {sandRise} from './coast-tide.js';

const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const store=(x,z)=>z< -27.7&&z> -45.3&&
 (Math.abs(x-stores.paws.x)<=5.65||Math.abs(x-stores.city.x)<=5.65);

// Sample the whole pegged footprint, including the landing between the
// player and the entrance. The visual dune grid sits above the path mesh.
function site(m,valid){
 const c=Math.cos(m.yaw),s=Math.sin(m.yaw),x=m.x+s*1.47,z=m.z-c*1.47;
 const center=valid(x,z,m.y);
 if(!center||center[2]||!['wood','sand','dirt'].includes(center[1])||Math.abs(center[0]-m.y)>.09)return;
 let low=Infinity,high=-Infinity;
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const a=x+i*.23*c+j*.2*s,b=z+i*.23*s-j*.2*c,f=valid(a,b,m.y);
  if(!f||f[2]||f[1]!==center[1]||store(a,b))return;
  const y=f[1]==='sand'?Math.max(f[0],sandRise(a,b)-.0078):f[0];
  low=Math.min(low,y);high=Math.max(high,y)
 }
 if(high-low>.052)return;
 for(let d=.15;d<.89;d+=.13){
  const tile=valid(m.x+d*s,m.z-d*c,m.y);
  if(!tile||tile[2]||Math.abs(tile[0]-center[0])>.09)return
 }
 return {x,y:(high+low)*.5+.002,z}
}

// One local pitch per owner. Placement is independent of the dog skeleton,
// so dismissing, changing or calling a companion never moves the tent.
export function camp41({scene,m,player,valid,signal},town,occupied){
 let current=null;
 function clear(){
  if(!current)return;
  const root=current.root;
  current=null;
  dropModel34(root);
  root.traverse(o=>{
   if(!o.geometry?.userData?.shared34)o.geometry?.dispose();
   o.material?.dispose()
  });
  root.removeFromParent()
 }
 const match=(a,b)=>a?.sku===b.sku&&(a.original44||a.color)===(b.original44||b.color);
 const owned=item=>window.bwStreet17?.paws24?.().find(row=>match(row,item)&&entry[row.sku]?.trail37==='tent');
 const copy44=item=>({sku:item.sku,color:item.color,original44:item.original44||item.color});
 function verify(){
  if(!current)return;
  const item=owned(current.item);
  if(!item)return clear();
  if(item.color===current.item.color)return;
  const root=travel37(item,{signal});
  const {point,age,root:old}=current;
  root.position.copy(old.position);root.rotation.copy(old.rotation);root.scale.copy(old.scale);
  clear();current={item:copy44(item),root,point,age};scene.add(root)
 }
 function use(row){
  const item=row&&owned(row);
  if(!item||signal.aborted)return {ok:false,message:'Choose a tent you own in Animal gear.'};
  if(current&&match(item,current.item)){
   clear();
   return {ok:true,message:item.name+' packed up.'}
  }
  if(town.room||store(m.x,m.z)||town.entering||town.surf?.wet||town.surf?.atSea||occupied())
   return {ok:false,message:'Step outside and stand on dry, open ground to pitch a tent.'};
  const point=site(m,valid);
  if(!point)return {ok:false,message:'Face a clear, flat patch of sand or boardwalk and try again.'};
  const root=travel37(item,{signal});
  clear();
  current={item:copy44(item),point,root,age:0};
  root.rotation.y=-m.yaw;
  root.scale.setScalar(.001);
  root.position.set(point.x,point.y,point.z);
  scene.add(root);
  return {ok:true,message:item.name+' pitched. Use Pack up in Animal gear to take it down.'}
 }
 function tick(dt){
  if(!current)return;
  if(town.room||town.entering||signal.aborted){clear();return}
  if(current.age>=1.35)return;
  const {root,point}=current,t=current.age+=dt;
  const u=smooth((t-.11)/.51);
  if(u<1&&player.model?.grip){
   player.model.grip(root.position);
   root.position.lerp(point,u)
  }else root.position.set(point.x,point.y,point.z);
  const width=.098+.902*smooth((t-.23)/.48);
  const height=.064+.936*smooth((t-.56)/.55);
  root.scale.set(width,height,width)
 }
 return {use,clear,tick,verify,
  get item(){return current?.item||null},
  get placing(){return !!current&&current.age<1.35},
  // Use the same train gesture and palm joint as setting down a meal.
  gesture(){return 5.26+current.age*2.89}
 }
}
