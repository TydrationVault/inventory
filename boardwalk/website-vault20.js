// A wall-scale version of the regular TyVault player. These are the same
// seven original rendered layers used by safeJobs, not the premium set.
// Coordinates stay in the website's 1254 px artwork space until mounting.
// The profiles and pivot depths below follow the website doorG hardware.
import * as T from './three.js?v=18a1fb25';
import {coastInk} from './coast-finish.js';

const centre=[627,630],tau=Math.PI*2;
const steel='metal:#8c909e',dark='metal:#343445',rim='metal:#b3a592',iron='metal:#55566b';
const files=['well','front','door','hinge-arms','hinges','dial','wheel'];
function load(name){
 const path=new URL('assets/web/'+name+'.webp',new URL(globalThis.TYV_ROOT||'vault-opening/',document.baseURI));
 const img=new Image();
 return new Promise((ok,fail)=>{
  img.onload=()=>ok(img);img.onerror=()=>fail(Error('Vault layer unavailable: '+name));img.src=path.href
 })
}
function relief(parent,material,name,parts){
 // A single draw for the raised frame, rolled door and hinge straps.
 const p=[],uv=[],idx=[];
 for(const [x,y,w,h,depth,u,v] of parts){
  const start=p.length/3;
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(x+i*w,-y-j*h,depth);
   uv.push((u+i*w)/1536,1-(v+j*h)/1152)
  }
  idx.push(start,start+2,start+1,start,start+3,start+2)
 }
 const model=new T.BufferGeometry();
 model.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 model.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 model.setIndex(idx);model.computeVertexNormals();
 const mesh=new T.Mesh(model,material);mesh.name=name;mesh.visible=false;
 mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);return mesh
}
export function websiteVault20(housing,kit){
 // Preserve the 16 cm plaster cutout. The furthest point of the handle
 // is 65 px ahead of the door. The lining lies 25 px behind the door.
 housing.scale.setScalar(.001401);
 const part=(label,parent,x,y,make)=>{
  const builder=kit.build(label);builder.caster(false);make(builder);
  const o=builder.finish();parent.add(o);o.position.set(x,-y,0);return o
 };
 const shell=part('Vault • case',housing,-centre[0],-centre[1],b=>{
  const panel=[[110,171],[198,76],[1051,76],[1143,166],[1143,1111],[1085,1184],[166,1184],[110,1111]];
  for(let i=0;i<panel.length;i++){
   const [x,y]=panel[i],[u,v]=panel[(i+1)%panel.length];
   b.quad([x,-y,-22],[u,-v,-22],[u,-v,6],[x,-y,6],steel);
   b.tri([x,-y,-22],[u,-v,-22],[627,-630,-22],dark);
   b.tri([u,-v,-3],[x,-y,-3],[627,-630,-3],dark)
  }
  b.box(644,-643,-6,778,888,11,iron);
  for(const y of [383,897]){
   b.tube(1068,-y-97,13,1068,-y+97,13,30,30,steel,20);
   b.box(997,-y,10,96,102,23,steel)
  }
 });
 const wheel=part('Vault • capstan',shell,637,719,b=>{
  // The original wheel has three tapered spokes. Its outer and inside
  // cylindrical walls are independent so the spaces are truly open.
  b.tube(0,0,0,0,0,65,44,44,steel,32);
  for(let i=0;i<3;i++){
   const a=tau*i/3,x=Math.sin(a),y=Math.cos(a);
   b.tube(31*x,31*y,46,179*x,179*y,46,16,13,rim,12)
  }
  const point=(i,r,z)=>[r*Math.cos(i*tau/64),r*Math.sin(i*tau/64),z];
  for(let i=0;i<64;i++){
   for(const r of [170,212]){
    const side=r===212?steel:dark;
    b.quad(point(i,r,33),point(i+1,r,33),point(i+1,r,63),point(i,r,63),side)
   }
   b.quad(point(i,170,33),point(i+1,170,33),point(i+1,212,33),point(i,212,33),iron)
  }
 });
 const dial=part('Vault • combination dial',shell,639,344,b=>{
  b.tube(0,0,-1,0,0,29,77,77,iron,42);
  b.torus(0,0,23,76,4,steel,0,0,0,42)
 });
 const sheet=document.createElement('canvas');
 sheet.width=1536;sheet.height=1152;
 const ink=coastInk(sheet,{alphaTest:.45,emissive:0xffffff,emissiveIntensity:.46,bumpScale:.002});
 ink.userData.siteVault20=true;ink.polygonOffset=false;ink.toneMapped=false;
 const positions=[[1060,670],[1262,670]];
 const faces=[
  relief(shell,ink,'Vault • original safe',[[106,70,1044,1122,0,0,0],...[0,1].map(i=>[940,267+515*i,171,238,44,...positions[i]])]),
  relief(wheel,ink,'Vault • original wheel',[[-220,-226,440,452,66,1080,0]]),
  relief(dial,ink,'Vault • original dial',[[-90,-90,180,180,30,1080,464]])
 ];
 // A door face, arms and hinges share the same pixel coordinates as the
 // original player. Pack only active pixels so all meshes use one map.
 const ctx=sheet.getContext('2d');
 let active=true;
 ink.addEventListener('dispose',()=>{active=false;sheet.width=sheet.height=0});
 const paint=async()=>{
  for(const name of files){
   if(!active||!ctx)return;
   const img=await load(name);if(!active)return;
   if(name==='wheel')ctx.drawImage(img,417,493,440,452,1080,0,440,452);
   else if(name==='dial')ctx.drawImage(img,549,254,180,180,1080,464,180,180);
   else if(name==='hinges'||name==='hinge-arms'){
    for(let i=0;i<2;i++)ctx.drawImage(img,940,267+515*i,171,238,...positions[i],171,238)
   }else ctx.drawImage(img,106,70,1044,1122,0,0,1044,1122)
  }
  if(!active||!ctx)return;
  for(const face of faces)face.visible=true;
  ink.map.needsUpdate=true;housing.userData.artLoaded=true
 };
 paint().catch(e=>{if(active)console.warn(e.message)});
 return t=>{
  // Same stagger, turn count and opposing direction as the regular site
  // opening. No reward, purchase, or RPC is attached to this idle cycle.
  const f=Math.max(0,Math.min(1,(t%9-.91)/(3.17-.91))),q=f*f*(3-2*f);
  wheel.rotation.z=-2*tau*q;dial.rotation.z=tau*q
 }
}
