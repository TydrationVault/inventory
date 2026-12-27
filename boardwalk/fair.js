// Four timber kiosks around the outside of the pier. The open middle belongs to players.
import * as T from './three.js?v=18a1fb25';
import {kiosks,laserStand} from './layout.js?v=0728212e06';
import {laserStand517} from './laser517.js?v=laser517';
import {batch,shop,signInk} from './tackle.js?v=2612271115';
import {lampPositions,centerZ} from './dock.js?v=7f56554600';
import {carnivalStand} from './coast-fair.js';
import {bulbs,dressCounter} from './fair-stage.js?v=0728212e06';
export const loadGame=()=>import('./games.js?v=c4d75a3f08');

const navy=0x12364c;
function build(scene,k){
 const group=new T.Group(),display=new T.Group();
 group.name=k.name;group.position.set(k.x,2,k.z);group.rotation.y=k.yaw;
 display.name='Display';group.userData.display=display;group.add(display);scene.add(group);
 if(k.id!=='prizes')dressCounter(display,k.id);
 // Live play reuses this group. The targets use exactly the same transform
 // as the idle display and Ring Toss moves its painted plate separately.
 carnivalStand(scene,k,group,bulbs);
 return group
}
// Catenaries between dock lamps leave the Vault stage and boardwalk
// entrance open. They share one mesh and one animated light pass.
function festoons(scene,lamps){
 const wire=batch();
 const glass=batch();
 for(const [i,[x,y,z]] of lampPositions.entries()){

  if(!i||i===5)continue;
  const [X,,Z]=lampPositions[i-1],count=Math.ceil(Math.hypot(x-X,z-Z)/.72);
  // Carry the string around the outside of the booths. A straight chord
  // through a long section of the circle would run through the new roofs.
  const at=t=>{
   const u=x+t*(X-x),v=z-centerZ+t*(Z-z);
   const r=(Math.hypot(x,z-centerZ)+1.45*t*(1-t))/Math.hypot(u,v);
   return [u*r,y-.22-1.96*t*(1-t),centerZ+v*r]
  };
  for(let j=1;j<=count;j++){
   const a=at((j-1)/count),b=at(j/count);
   wire.tube(...a,...b,.012,.012,navy,4);
   if(j===count)continue;
   const [u,v,w]=b;
   wire.tube(...b,u,v-.089,w,.023,.029,navy,5);
   glass.tube(u,v-.215,w,u,v-.083,w,.043,.053,j%3?0xffdf89:0xff9754,6);
   wire.tube(u,v-.226,w,u,v-.204,w,.05,.05,navy,6)
  }
 }
 wire.mesh(scene);glass.mesh(scene,true);
 for(let i=0;i<11;i++)lamps.push([shop.x-.31,4.36,shop.z+1.4-.28*i,.16,i*.75,0xffbc49]);
 for(let i=0;i<32;i++){
  const a=i*2.39996,r=6+(i*7%13)*.64;
  lamps.push([r*Math.sin(a),2.65+1.67*Math.sin(i*4)**2,centerZ+r*Math.cos(a),.099,i*5.6,0xffdc60,1])
 }
}
export function fairground(scene,prefs={}){
 const lamps=[];
 const stands=new Map();
 for(const k of kiosks)stands.set(k.id,build(scene,k));
 const laser=laserStand517(scene,laserStand,batch,signInk);stands.set('laser',laser);
 festoons(scene,lamps);
 const updateLights=bulbs(scene,lamps);
 // The welcome tour can be at the games while the player is still at spawn.
 // Let the camera frustum determine visibility.
 return {stand:id=>stands.get(id),update(dt,t){laser.userData.laser.idle(t);updateLights(t,prefs.light);for(const g of stands.values())g.userData.updateLamps?.(t,prefs.light)},dispose(){/* Released by the scene. */}}
}
