// Restore the retired Sunset Siren from the player's original set row.
// This projection exists only on the model. Never write synthetic items
// into the inventory, saved outfit, editor selection or activity state.
import {plan17} from '../city-gear17.js';
import {tailorHat} from './millinery.js';
import {entry} from '../store-layout6817.js';
const sku='beachgirl';
export function sirenFit(T,profile,row){
 const color=/^#[0-9a-f]{6}$/i.test(row.color)?row.color:entry[sku].color;
 const look=plan17({...profile,city17:[{sku,color}]});
 const dye=look.cityPieces17.top.dye;
 delete look.cityPieces17;
 look.city17=profile.city17.filter(r=>r?.sku!==sku);
 // Explicit City replacements go through the normal resolver. Keep
 // their own shape and art even if a client sends rows out of order.
 const rgb=k=>new T.Vector3(k>>16&255,k>>8&255,k&255).multiplyScalar(1/255);
 function print(mesh){
  const code=mesh?.userData.sku==='top/croptop'?1:mesh?.userData.sku==='bottom/shorts'?2:0;
  if(!code)return;
  const m=mesh.material;
  m.defines.CITY17=1;
  Object.assign(m.uniforms,{
   cityCode:{value:new T.Vector2(19,code)},cityColor:{value:rgb(dye.main)},cityContrast:{value:rgb(dye.contrast)}
  })
 }
 const hat=profile.reveal18?null:{sku,color,create(){
  return tailorHat(T,{sku,name:entry[sku].name,cut:'bucket',color:look.hatColor,petals:flowers,ribbon:color},
   profile.island70.body==='female',!!profile.far70,false,!!profile.light70)
 }};
 return {look,print,hat}
}

// Two clusters follow the existing hat band's tilt. Each petal is
// cupped through its centre, flares out and folds over at the tip.
// Keep them in the hat's stitched buffer and share its head socket.
function flowers({panel,shell,thread,far,band,cream,gold}){
 const {sin,cos,PI}=Math;
 function blossom(azimuth,level,radius,cloth,petals){
  const wrap=(x,y,z)=>{
   const a=azimuth+x/98,p=shell(.5+a/(2*PI),level+y/125);
   p[0]+=sin(a)*(z+4);p[2]+=cos(a)*(z+4);
   return p
  };
  for(let i=0;i<petals;i++){
   const turn=2*PI*i/petals+.35;
   const point=(u,t)=>{
    const s=2*u-1,w=sin(PI*t)**.54;
    const l=(.05+.94*t)*radius;
    const x=radius*w*(.38*s+.09*t);
    const z=radius*(.27*w+.12*s*s*w+.11*s*w+.16*t+.06*cos(i*5)*t);
    return wrap(x*cos(turn)+l*sin(turn),l*cos(turn)-x*sin(turn),z)
   };
   panel(far?3:7,far?5:9,0,cloth,point);
   if(!far)thread(t=>point(.5,t*.72+.08),8,.46,cream)
  }
  panel(far?12:20,5,5,gold,(u,v)=>wrap(.18*radius*v*cos(2*PI*u),.18*radius*v*sin(2*PI*u),radius*(.37-.115*v*v)),true,true)
 }
 blossom(.75,.305,28,band,6);blossom(.41,.164,17,cream,5)
}
