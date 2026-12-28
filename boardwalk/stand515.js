import {signCanvas} from './sign-resolution.js';
import {collectible,roomInk,freeRoom} from './coast-rooms.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';

const ranks={common:'#d3e2ea',uncommon:'#63f2ac',rare:'#62caff',epic:'#ca96ff',legendary:'#ffca53',mythic:'#ff647b'};
function free(group){
 group.removeFromParent();
 freeRoom(group);
}
export function armorStand(parent,x,z,angle,{y=0,scale:boost=1,alcove=false,standSlot=0}={}){
 const stand=new T.Group();stand.name='Hero gallery';stand.userData.standSlot=standSlot;stand.position.set(x,y,z);stand.rotation.y=angle;parent.add(stand);
 const gold=0xe6a841,navy=0x132840;
 let stamp=0,visible,showing,dead=false;
 function label(view,h,color,subtitle){
  const canvas=signCanvas(768,156);
  const ctx=canvas.getContext('2d');ctx.fillStyle='#081c31';ctx.fillRect(0,0,768,156);
  ctx.strokeStyle=color;ctx.lineWidth=7;ctx.strokeRect(6,6,756,144);
  ctx.fillStyle='#fff4d5';ctx.font='bold 59px Georgia';ctx.textAlign='center';ctx.fillText(h?.name||'Hero display',384,70,719);
  ctx.fillStyle=color;ctx.font='bold 38px sans-serif';ctx.fillText(subtitle,384,126,708);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(.98,.2),roomInk(map,'paint',{emissiveIntensity:.57}));
  plaque.position.set(0,.149,.627);plaque.rotation.x=-.36;view.add(plaque)
 }
 async function set(h){
  const id=h?.id||'',key=id+(h?.level||'');
  if(dead||key===showing)return;
  showing=key;const n=++stamp;
  if(visible)free(visible);
  const view=visible=new T.Group();stand.add(view);
  const color=ranks[h?.rarity]||'#ffce66',g=batch();
  function disc(y1,y2,r1,r2,c){g.tube(0,y1,0,0,y2,0,r1,r2,c,32)}
  disc(.002,.06,.69,.66,navy);disc(.06,.09,.66,.64,gold);
  disc(.09,.205,.64,.59,navy);disc(.205,.228,.59,.612,gold);
  disc(.228,.264,.612,.612,color);disc(.264,.285,.61,.58,navy);
  disc(.285,.29,.53,.53,color);disc(.29,.293,.49,.49,0x223e59);
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6;g.tube(.53*Math.cos(a),.29,.53*Math.sin(a),.53*Math.cos(a),.31,.53*Math.sin(a),.019,.004,gold)
  }
  if(alcove){
   // Cove lighting and a low gold floor inlay, batched with the plinth.
   disc(.003,.009,.806,.806,navy);disc(.009,.013,.791,.791,gold);disc(.013,.014,.766,.766,navy);
   for(const s of [-1,1]){
    g.tube(s*.514,.235,-.382,s*.514,.346,-.382,.069,.054,gold,12);
    g.tube(s*.514,.346,-.382,s*.514,.356,-.382,.049,.048,0xffefad,12)
   }
  }
  if(!id){
   disc(.29,.404,.26,.15,gold);disc(.40,1.52,.052,.052,navy);disc(1.5,1.58,.066,.045,gold);
   for(const i of [-1,1]){
    g.tube(0,1.5,0,i*.38,1.36,0,.065,.045,navy);g.tube(i*.38,1.36,0,i*.41,1.35,0,.052,.052,gold);
    g.tube(0,1.01,0,i*.205,1.01,0,.036,.036,gold);
   }
  }
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,x=.639*Math.sin(a),z=.639*Math.cos(a);
   g.tube(x,.111,z,x*.936,.19,z*.936,.012,.012,gold,6)
  }
  collectible(g.mesh(view,true),'metal');
  if(!id)return label(view,null,color,'ARMOR STAND');
  try{
   const figure=await window.armorFigure515(id);
   if(dead||stamp!==n)return;
   const statue=new T.Group();statue.name='Statue '+id;
   function model({position,normal,index,uv,img},name){
    const geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(index,1));
    for(const [key,data,size] of [['position',position,3],['normal',normal,3],['uv',uv,2]])if(data)geo.setAttribute(key,new T.BufferAttribute(data,size));
    const map=new T.Texture(img);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
    if(!normal)geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,roomInk(map,'paint',{side:T.DoubleSide,emissiveIntensity:.22}));
    mesh.name=name;mesh.matrixAutoUpdate=false;statue.add(mesh);return mesh
   }
   const body=model(figure,'Hero '+id);
   body.material.color.setRGB(...figure.tint);body.matrix.fromArray(figure.matrix);
   body.geometry.computeBoundingBox();
   const {min,max}=body.geometry.boundingBox.clone().applyMatrix4(body.matrix);
   let top=max.y;
   for(const part of figure.equipment){
    const mesh=model(part,'Equipment '+id),k=part.scale,V=T.Vector3;
    const y=new V(...part.dir),z=new V(...part.up),x=new V().crossVectors(y,z);
    const [gx,gy,gz]=part.grip;
    const t=new V(...part.point).addScaledVector(x,-gx*k).addScaledVector(y,-gy*k).addScaledVector(z,-gz*k);
    mesh.matrix.makeBasis(x.multiplyScalar(k),y.multiplyScalar(k),z.multiplyScalar(k)).setPosition(t);
    mesh.geometry.computeBoundingBox();
    const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix);
    top=Math.max(top,bounds.max.y)
   }
   // Keep the feet on the plinth while allowing headroom for tall tridents.
   const scale=boost*Math.min(1.84/(max.y-min.y),2.42/(top-min.y));
   statue.scale.setScalar(scale);statue.position.set(-scale*(max.x+min.x)/2,.294-scale*min.y,-scale*(max.z+min.z)/2);
   view.add(statue);
   if(figure.incomplete)showing=null;
   label(view,h,color,figure.incomplete?'GEAR UNAVAILABLE':h.rarity.toUpperCase()+'  •  LV '+h.level)
  }catch(e){
   if(!dead&&stamp===n){showing=null;label(view,h,color,'MODEL UNAVAILABLE');console.warn('Hero display',e.message)}
  }
 }
 set(null);
 return {set,dispose(){dead=true;stamp++;free(stand)}}
}
