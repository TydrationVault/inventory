import {fitWebbing,buildState} from './builds.js';
// At distance use the same catalogue cuts and colour channels. Less than
// a pixel of stitching can be omitted. No skinned anchors or simulations.
import {loom,palette} from '../city-gear17.js';
import {baggage35,packSize35} from '../outfitter35.js';
import {hook36,tag36} from '../gear-coast36.js';
import {release} from './pack.js';

export function distantLoom(){
 const b=loom();
 return {...b,
  cord(route,w,c,n,t){
   if(w<.0016&&(c>>>24)!==3)return;
   const step=Math.max(1,Math.floor(route.length/9));
   b.cord(route.filter((_,i)=>i%step===0||i===route.length-1),w,c,4,t)
  },
  orb(x,y,z,w,h,d,c){if(Math.max(w,h,d)>.003)b.orb(x,y,z,w,h,d,c,7,4)},
  cushion(x,y,z,w,h,d,c,s){b.cushion(x,y,z,w,h,d,c,s,8)},
  bands(rows,c,n,s,f,include){b.bands(rows,c,include?n:Math.min(14,n||14),s,f,include)}
 }
}
export function distantItem(b,p){
 const m=b.show().children[0];
 m.name=p.name;m.userData.sku=p.sku;
 return m
}
export function fixedPack({THREE:T,body,man,bones},bag,key,clips){
 const female=body==='female',fit=female?.715:.786;
 const spine=bones.Spine01;
 const origin=new T.Group();origin.name='Distant pack';origin.matrixAutoUpdate=false;
 const index=man.skeleton.bones.indexOf(spine);
 origin.matrix.copy(man.skeleton.boneInverses[index]).multiply(man.bindMatrix);
 spine.add(origin);
 const cargo=new T.Group();origin.add(cargo);
 const sockets={cargo};
 const [w,h,d]=packSize35(bag?.cut||'canvas');
 cargo.scale.setScalar(fit);
 cargo.position.set(0,female?1.106:1.22,(female?-.145:-.174)-d*.5*fit);
 if(bag){
  const b=distantLoom(),dye=palette(bag.sku,bag.color);
  const shape={w,h,d,y:0,z:0,f:-1};
  baggage35(b,bag,dye,shape);
  const hook=hook36(b,bag,shape);
  cargo.add(distantItem(b,bag));
  if(key){
   const tag=distantLoom();
   tag36(tag,key,palette(key.sku,key.color),{...hook,X:0,Y:0,Z:0});
   const charm=distantItem(tag,key);
   charm.position.set(hook.X,hook.Y,hook.Z);cargo.add(charm);sockets.hinge=charm
  }
 }
 const b=distantLoom();
 for(const s of [-1,1]){
  const clip=clips[s===1?'Left':'Right'];
  origin.add(clip);
  clip.position.set((female?.16:.206)*s,female?1.018:1.094,-.055);
  clip.rotation.y=s*1.85;
  const sling=bag?.cut==='sling';
  if(sling&&s<0)continue;
  const t=sling?-s:s;
  const path=female?[
   [s*.07,1.21,-.161],[s*.09,1.35,-.109],[s*.1,1.389,-.061],
   [s*.099,1.39,.009],[s*.087,1.344,.076],[s*.087,1.295,.121],
   [sling?0:s*.086,1.22,.144],[t*.092,1.117,.112],[t*.115,1.073,.082],
   [t*.153,1.04,.022],[t*.162,1.02,-.041],[t*.147,1.02,-.104],[t*.058,1.02,-.162]
  ]:[
   [s*.077,1.294,-.217],[s*.116,1.413,-.177],[s*.124,1.474,-.138],
   [s*.128,1.499,-.106],[s*.129,1.505,-.06],[s*.13,1.475,-.004],
   [s*.118,1.413,.041],[s*.109,1.35,.081],[sling?0:s*.11,1.264,.101],
   [t*.126,1.191,.09],[t*.143,1.146,.081],[t*.186,1.115,.027],
   [t*.197,1.093,-.04],[t*.178,1.098,-.112],[t*.077,1.104,-.198]
  ];
  // The rigid distant harness follows the thicker collar and upper
  // chest of a fitted top. Bare torso and the near solver stay separate.
  if(buildState(man)?.shell){
   if(female){
    path[4][2]=.090;
    path.splice(4,0,[s*.090,1.357,.077])
   }else{
    path[6][2]=.065;path[7][2]=.098;
    path.splice(6,0,[s*.124,1.444,.045])
   }
  }
  b.cord(path,female?.017:.021,bag?palette(bag.sku,bag.color).main:0x2423642,4,.009);
 }
 const web=b.show();origin.add(web);
 const refit=fitWebbing(man,web,cargo,clips,body);
 return {sockets,update({pack}){refit?.();origin.visible=pack},dispose(){
  for(const clip of Object.values(clips))if(clip.parent===origin)clip.removeFromParent();
  release(origin)
 }}
}
