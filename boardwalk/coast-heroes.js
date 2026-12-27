// Keep the artist's skeleton, bind pose and skin weights. Costume pieces are
// fitted once at load and packed into the same indexed mesh as the actor.
import * as T from './three.js?v=18a1fb25';
import {avatarFinish} from './coast-atlas.js';
import {MeshStandardMaterial} from './coast-pbr.js';
const tau=Math.PI*2,V=T.Vector3;
const families=[
 [/frost|rime|moontide|pearl|nacre/,['#35567e','#bedfe8','#eaf8ff','#59d5ed']],
 [/winston|admiral|captain|bosun|drift/,['#173662','#ac3830','#eeaf46','#fff5cc']],
 [/maw|bruce|iron|trench|rivet/,['#282b38','#653745','#afc6d2','#e8842f']],
 [/fuse|volt|sun|crackle|caldera|blackvent/,['#362543','#b74323','#f4a53e','#ffe984']],
 [/poseidon|triton|oceanus|leviathan/,['#025667','#113863','#f2bc54','#35edd8']],
 [/kraken|night|ink|grave|vesper/,['#39224d','#67276a','#dca779','#d7a7ff']],
 [/kelp|marn|shell|mop|skiff/,['#175a58','#305241','#bd8241','#cce2aa']],
 [/.*/,['#126576','#be5233','#e0bb74','#ffe7ba']]
];
function canvas(size){
 const c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d',{alpha:false})
}
function costumeMap(A,palette){
 const {material,tiles}=avatarFinish(),img=material.map.image,S=img.width;
 const size=Math.max(256,Math.min(2048,A.img.width)),p=canvas(size);
 const cut=size*15/16;p.drawImage(A.img,0,0,size,cut);
 const stamp=(ctx,key,source,x,y,w,h)=>{
  const [u,v,a,b]=tiles.get(key);
  ctx.drawImage(source,u*S,(1-v-b)*S,a*S,b*S,x,y,w,h)
 };
 for(let k=0;k<4;k++){
  const x=size*k/4;stamp(p,k<2?'fabric':'metal',img,x,cut,size/4,size-cut);
  p.globalCompositeOperation='multiply';p.fillStyle=palette[k];p.fillRect(x,cut,size/4,size-cut);
  p.globalCompositeOperation='source-over'
 }
 return p.canvas
}
function relax(A,limbs){
 const {pos:P,nrm:N,idx:I}=A,n=P.length/3,sum=new Float32Array(P.length),weight=new Float32Array(n);
 // Short edges only. Do not join UV islands or round off facial features,
 // finger tips, pointed weapons, teeth and the soles of boots.
 for(let i=0;i<I.length;i++){
  const a=I[i],b=I[i%3===2?i-2:i+1];if(!limbs[a])continue;
  const j=3*a,k=3*b,ds=(P[j]-P[k])**2+(P[j+1]-P[k+1])**2+(P[j+2]-P[k+2])**2;
  if(ds>.0064||ds<1e-12)continue;
  const dot=N[j]*N[k]+N[j+1]*N[k+1]+N[j+2]*N[k+2];if(dot<.42)continue;
  const w=dot*dot;weight[a]+=w;
  for(let m=0;m<3;m++)sum[j+m]+=(P[k+m]-P[j+m])*w
 }
 const out=P.slice();
 for(let i=0;i<n;i++)if(weight[i]>.5){
  const j=3*i,d=(sum[j]*N[j]+sum[j+1]*N[j+1]+sum[j+2]*N[j+2])/weight[i];
  const offset=Math.min(.0025,Math.max(-.0025,d*.21+.0011));
  for(let m=0;m<3;m++)out[j+m]+=N[j+m]*offset
 }
 return out
}
export function tailor(A,id,rarity){
 if(A.sewn||!A.img||!A.ibm||!A.joints?.length)return A;
 const names=A.joints.map(i=>A.names[i].split(':').pop());
 const joints=names.map((_,i)=>new V().setFromMatrixPosition(new T.Group().matrix.fromArray(A.ibm,i*16).invert()));
 const seed=Array.from(id).reduce((s,k)=>(s*31+k.charCodeAt(0))>>>0,5381);
 const rare=['common','uncommon','rare','epic','legendary','mythic'].indexOf(rarity);
 const shades=families.find(([r])=>r.test(id))[1].slice();
 if(seed&1)[shades[0],shades[1]]=[shades[1],shades[0]];
 const limbs=new Uint8Array(A.pos.length/3),groups=names.map(()=>[]);
 for(let i=0;i<limbs.length;i++){
  let k=i*4;for(let j=i*4+1;j<i*4+4;j++)if(A.wts[j]>A.wts[k])k=j;
  const j=A.jidx[k];groups[j].push(i);
  limbs[i]=/(?:ForeArm|Hand|Arm|Leg)$/.test(names[j])?1:0
 }
 const P=relax(A,limbs),xyz=[],norm=[],uv=[],index=[],bones=[],weights=[];
 const vertex=(v,n,k,s,t,bone,bone2=bone,blend=0)=>{
  const i=(P.length+xyz.length)/3;
  xyz.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);
  uv.push((k+.08+s*.84)/4,(15.14+t*.72)/16);
  bones.push(bone,bone2,0,0);weights.push(1-blend,blend,0,0);return i
 };
 const cell=(i,w,reverse=false)=>reverse?index.push(i,i+w,i+1,i+w,i+w+1,i+1):index.push(i,i+1,i+w,i+w,i+1,i+w+1);
 // Sweep each bracer around the actual wrist axis. The shoulder plates
 // cover only the upper arc, leaving the underside free for the guard pose.
 function band(name,to,center,half,k,partial=false){
  const a=names.indexOf(name),b=names.indexOf(to);if(a<0||b<0)return;
  const p=joints[a],axis=joints[b].clone().sub(p),length=axis.length();
  if(length<.035)return;
  axis.normalize();
  const u=new V(0,1,0).addScaledVector(axis,-axis.y);
  if(u.lengthSq()<.08)u.set(0,0,1).addScaledVector(axis,-axis.z);
  u.normalize();const v=axis.clone().cross(u);
  const distance=[];
  for(const i of groups[a]){
   const q=new V().fromArray(P,i*3).sub(p),d=q.dot(axis);
   if(Math.abs(d/length-center)>.32)continue;
   distance.push(q.addScaledVector(axis,-d).length())
  }
  distance.sort((x,y)=>x-y);
  const radius=Math.min(partial?.163:.119,Math.max(.028,distance[Math.floor(distance.length*.76)]||length*.235))+.004;
  const rows=[[-1,.9,2],[-.87,1.08,2],[-.69,1.09,k],[.54,1.02,k],[.58,1.07,2],[.89,1.065,2],[1,.9,2]];
  const steps=partial?10:12;
  for(let j=0;j<rows.length;j++){
   const [h,r,tile]=rows[j];
   for(let z=0;z<=steps;z++){
    const t=z/steps,angle=(t-.5)*(partial?3.32:tau),normal=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
    const skirt=partial?.017*Math.cos(angle*3):0;
    const pos=p.clone().addScaledVector(axis,length*(center+half*h)+skirt*h)
     .addScaledVector(normal,radius*r*(partial?1.15:1));
    const i=vertex(pos,normal,tile,t,j/(rows.length-1),a);
    if(j&&z)cell(i-steps-2,steps+1)
   }
  }
 }
 for(const side of ['Left','Right']){
  band(side+'ForeArm',side+'Hand',.66,.155+(seed%4)*.012,seed%2);
  if(rare>=2||side===(seed%2?'Left':'Right'))band(side+'Arm',side+'ForeArm',.28,.26,rare>=4?2:1,true)
 }
 const spine=names.indexOf('Spine2'),hips=names.indexOf('Hips');
 // Two-tone pleated mantle, split at the hem. It follows the same weighted
 // shoulder and pelvis matrices on the podium, in the ring and in previews.
 if(spine>=0&&hips>=0&&rare>=2&&!/marn|kraken|leviathan|wally|pudge/.test(id)){
  const origin=joints[spine],pelvis=joints[hips],span=Math.max(.14,Math.abs(joints[names.indexOf('LeftArm')]?.x||.21));
  const depth=Math.max(.105,...[...groups[spine],...groups[hips]].map(i=>-P[3*i+2]));
  const drop=Math.max(.3,origin.y-pelvis.y)+.07*rare;
  for(let y=0;y<=7;y++)for(let x=0;x<=16;x++){
   const f=y/7,s=x/8-1,sway=(seed%5-2)*.043*f;
   const h=f*drop*(1-.17*Math.abs(s)-.09*Math.max(0,1-6*Math.abs(s)));
   const pos=new V(origin.x+span*s*(.83+f*.4)+sway,origin.y+.02-h,
    -depth-.022-f*.096+.064*s*s+.016*Math.sin(4*Math.PI*s));
   const i=vertex(pos,new V(.26*s+.32*Math.cos(4*Math.PI*s),.18,-1).normalize(),y===7||!x||x===16?2:Math.abs(x-8)<2?1:0,x/16,f,spine,hips,Math.min(f*1.2,1));
   if(x&&y)cell(i-18,17)
  }
 }
 if(!xyz.length||!xyz.every(Number.isFinite)||P.length/3+xyz.length/3>65535)return A;
 const append=(a,b)=>{const arr=new a.constructor(a.length+b.length);arr.set(a);arr.set(b,a.length);return arr};
 const coords=A.uv.slice();for(let i=1;i<coords.length;i+=2)coords[i]*=15/16;
 const art=costumeMap(A,shades);
 Object.assign(A,{pos:append(P,xyz),nrm:append(A.nrm,norm),uv:append(coords,uv),idx:append(A.idx,index),
  jidx:append(A.jidx,bones),wts:append(A.wts,weights),img:art,sewn:{base:P.length/3,count:xyz.length/3}});
 return A
}
let physical;
function fields(){
 if(physical)return physical;
 const {material,tiles}=avatarFinish(),src=material.bumpMap.image,S=src.width;
 const ctx=canvas(256);
 function strip(key,y,h){
  const [u,v,w,b]=tiles.get(key);ctx.drawImage(src,u*S,(1-v-b)*S,w*S,b*S,0,y,256,h)
 }
 strip('fabric',0,240);strip('metal',240,16);
 // Keep the weave's metalness near zero for skin and woven cloth.
 ctx.fillStyle='#808800';ctx.globalAlpha=.72;ctx.fillRect(0,0,256,240);
 physical=new T.CanvasTexture(ctx.canvas);physical.flipY=false;return physical
}
export function uniformMaterial(A){
 const map=A.img?.getContext?new T.CanvasTexture(A.img):new T.Texture(A.img);
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 map.userData.heroSource=true;
 const p=fields();
 return new MeshStandardMaterial({map,bumpMap:p,bumpScale:.0038,roughnessMap:p,roughness:.88,
  metalnessMap:p,metalness:.84,side:T.DoubleSide,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.12})
}
export function footfall(){
 const g=canvas(64),shade=g.createRadialGradient(32,32,3,32,32,32);
 shade.addColorStop(0,'#161327ad');shade.addColorStop(.7,'#241c4145');shade.addColorStop(1,'#241c4100');
 g.fillStyle=shade;g.fillRect(0,0,64,64);
 const copy=document.createElement('canvas');copy.width=copy.height=64;
 const c=copy.getContext('2d');c.fillStyle=shade;c.fillRect(0,0,64,64);
 const p=fields();return new MeshStandardMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(copy),bumpMap:p,bumpScale:0,roughnessMap:p,opacity:.7})
}
