// Retain the shop's pressure hardware, knit panels, dye swatches and
// night lighting. All transformations here operate in the wearer's bind pose.
import * as T from '../three.js?v=18a1fb25';
import {entry} from '../store-layout6817.js';
import {bundlePanel36} from '../cosmic36.js';
import {finish34} from '../pbr34.js';
import {sleeve,underlay,turnedEdges,cuffClearance} from './jacket.js';
import {releaseGarment} from './builds.js';

const V=(...values)=>new T.Vector3(...values),ss=T.MathUtils.smoothstep;
const map={Spine:'Spine02',Spine1:'Spine01',Spine2:'Spine'};
function dyes(A,tone,color){
 const tint=new T.Color(color).convertLinearToSRGB().toArray();
 const rgb=new Float32Array(tone.length);
 for(let i=0;i<tone.length;i++){
  const c=tone[i]*(A.dye34[Math.floor(i/3)]===0?tint[i%3]:1);
  rgb[i]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4
 }
 return rgb
}
function panel(item,slot,far,man,female,arms,light){
 const product=entry[item.sku],eva=product.bundle36==='eva',color=item.color||product.color;
 const {A,tone,splits}=bundlePanel36(slot,eva,far);
 const g=new T.BufferGeometry(),P=A.pos.slice(),n=P.length/3;
 g.setIndex(new T.BufferAttribute(A.idx.slice(),1));
 g.setAttribute('dye34',new T.BufferAttribute(A.dye34.slice(),1));
 g.setAttribute('color',new T.BufferAttribute(dyes(A,tone,color),3));
 if(slot==='hat'){
  const wide=eva?(female?1.035:1.02):(female?1.129:1.012),depth=eva?1.05:female?1.16:1.019;
  for(let k=0;k<P.length;k+=3){
   P[k]*=wide;P[k+1]=P[k+1]*(eva?1:1.07)+(eva?(female?1.452:1.561):(female?1.468:1.572));
   P[k+2]=depth*P[k+2]-(female?.007:.015)
  }
 }else{
  const sk=man.skeleton,indices=Object.fromEntries(sk.bones.map((b,i)=>[b.name,i]));
  const id=name=>indices[map[name]||name];
  const bind=name=>V().setFromMatrixPosition(sk.boneInverses[id(name)].clone().invert());
  const legs=['Left','Right'].map(side=>({hip:bind(side+'UpLeg'),knee:bind(side+'Leg'),ankle:bind(side+'Foot'),toe:bind(side+'ToeBase')}));
  const ids=new Uint16Array(n*4),weights=new Float32Array(n*4);
  const p=V(),q=V(),s=V(),t=V();
  for(let j=0;j<splits.length;j++){
   const [first,sampler]=splits[j],end=splits[j+1]?.[0]??n;
   for(let i=first;i<end;i++){
    const k=3*i;
    p.fromArray(A.pos,k);const {x,y,z}=p;
    let [a,b,w]=sampler(x,y,z);
    const side=(a+b).includes('Right')?1:(a+b).includes('Left')?0:+(x<0);
    const sign=1-side*2;
    if(slot==='top'){
     if(/Arm|Hand/.test(a+b)){
      const {arm,lower}=arms[side];
      const width=female?.835:1;
      // End the unpadded sleeve inside the ribbed joint. The ridges
      // themselves keep their original radius and colour.
      if(eva&&i-first<18*(far?12:22)&&!/Hand$/.test(a)){
       const cx=sign*(.187+.063*Math.min(1,(1.419-y)/.243)+.04*Math.max(0,(1.176-y)/.219));
       const cz=.008+.042*ss(1.18-y,0,.21);
       const fold=ss(y,1.096,1.126)*(1-ss(y,1.233,1.254))+ss(y,1.345,1.37)*(1-ss(y,1.431,1.458));
       p.x+=(cx-p.x)*fold*.16;p.z+=(cz-p.z)*fold*.16
      }
      arm(p,s,width);lower(p,t,width);
      const u=ss(1.264-y,0,.164);
      q.lerpVectors(s,t,u);
      if(!eva){
       // The turned cuff stops at the wrist crease, leaving palms free.
       q.addScaledVector(arms[side].fore,-.046*(1-ss(y,.936,1.093)))
      }
     }else{
      const waist=ss(1.19-y,0,.224),neck=ss(y,1.36,1.52);
      const front=Math.exp(-(((y-1.3)/.17)**2));
      if(female)q.set(x*(.804+(eva?.236:.171)*waist+.045*neck),
       .862+1.046*(y-.970)+.023*waist,
       z*(.910+(eva?.20:.118)*waist)+(z>0?.025:0)*front-.013+.011*front);
      else q.set(x*(1.03-.057*waist-.038*neck),
       .903+1.166*(y-.970)+.02*waist,
       z*(1.088-.028*waist-.147*neck)-.039-.007*neck);
      // Grade the welt over the full seat, including its piping. A shaped
      // lining keeps the hem closed even at the widest hip settings.
      const hem=1-ss(y,.985,1.125);
      // The Galaxy welt already has a folded return. Grade it over the
      // waistband without adding a second bell to the fabric above it.
      q.x*=1+hem*(eva?.036:female?.119:.094);
      q.z+=(z*(eva?.071:female?.104:.101)-(eva?.013:.009))*hem;
      if(eva&&j===0&&y<1.087){
       const ease=1-.083*(1-ss(y,1.042,1.076));
       q.x*=ease;q.z=(q.z+.036)*ease-.036
      }
      if(!eva){
       const nape=ss(y,1.372,1.486)*ss(.029-z,0,.075);
       q.y+=(female?.023:.056)*nape;
       q.z-=.011*nape
      }
     }
    }else{
     const {ankle,knee,hip,toe}=legs[side];
     const center=s.copy(ankle).lerp(knee,ss(y,.125,.545)).lerp(hip,ss(y,.545,.897));
     const width=female?.89:.966;
     if(slot==='shoes'){
      const turn=Math.atan2(toe.x-ankle.x,toe.z-ankle.z);
      const u=(x-sign*(.120+.04*z))*width;
      const v=z*(female?.91:.98);
      q.set(ankle.x+u*Math.cos(turn)+v*Math.sin(turn),y*(female?.96:1)+.003,ankle.z-u*Math.sin(turn)+v*Math.cos(turn));
     }else if(/Leg/.test(a+b)){
      const u=x-sign*(.094+.026*(1-y)),v=z-.016*Math.sin(Math.PI*(y-.14)/.82);
      const h=y*(female?.926:.974);
      const fall=ss(y,.64,.94);
      // Roll the tops of the thighs into the seat and clear the ribbed
      // knee protectors. Keep the pattern position separately for the ink.
      const shape=1-.16*ss(y,.832,.963);
      const inner=eva&&i-first<17*(far?14:28)?1-.165*ss(y,.43,.48)*(1-ss(y,.624,.697)):1;
      q.set(center.x+u*(width+.101*fall)*shape*inner,h,center.z+v*(.982+.056*fall)*shape*inner);
      q.z-=(female?.011:.015)*fall;
     }else{
      q.set(x*(female?.967:.981),y*(female?.926:.974),z*1.023-(female?.019:.039));
     }
    }
    q.toArray(P,k);
    if(id(a)==null||id(b)==null||!Number.isFinite(w))throw Error('Set joint '+a+'/'+b);
    ids[i*4]=id(a);ids[i*4+1]=id(b);weights[i*4]=1-w;weights[i*4+1]=w
   }
  }
  if(slot==='top'&&!eva)cuffClearance(T,arms,P,ids,sk,female);
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 }
 g.setAttribute('position',new T.BufferAttribute(P,3));g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
 const mesh=man?new T.SkinnedMesh(g,mat):new T.Mesh(g,mat);
 const info={...product,color,part34:slot,noSparks34:!!light||far};
 mesh.name=slot==='top'?item.sku:item.sku+'/'+slot;mesh.userData.item34=info;mesh.userData.sku=mesh.name;
 if(man){
  mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
  mesh.castShadow=man.castShadow;mesh.receiveShadow=man.receiveShadow
 }
 // Index the ink in pattern space so the same stars and printed trim
 // stay registered with the display during grading and movement.
 const pattern=A.pos.slice();
 if(slot==='hat')for(let i=0;i<pattern.length;i+=3){pattern[i+1]+=eva?1.555:1.573;pattern[i+2]+=.009}
 g.setAttribute('cut36',new T.BufferAttribute(pattern,3));
 finish34(mat,info,'fabric',mesh);
 const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/fitted-set';
 mat.onBeforeCompile=function(shader,r){
  before.call(this,shader,r);
  shader.vertexShader='attribute vec3 cut36;\n'+shader.vertexShader.replace('rest34=position;', 'rest34=cut36;')
 };
 return mesh
}
export function headpiece(item,female,far){return panel(item,'hat',far,null,female)}
function release(mesh){
 mesh.removeFromParent();
 for(const c of mesh.children)c.material?.dispose();
 mesh.geometry.dispose();mesh.material.dispose()
}
export function addShorts({man,body,far,avatar},item){
 const layers=[];
 try{
  for(const slot of ['bottom','shoes']){
   const mesh=panel(item,slot,far,man,body==='female',null,avatar.light70);
   man.add(mesh);layers.push(mesh)
  }
  // Trousers and boots cover the full leg, with no bare skin to recolour.
  return {layers,setSkin(){},dispose(){for(const layer of layers)release(layer)}}
 }catch(e){for(const layer of layers)release(layer);throw e}
}
export function addJacket({man,body,far,avatar},item){
 const female=body==='female',sk=man.skeleton,source=man.geometry;
 const arms=[1,-1].map(d=>sleeve(T,sk,female,d)),eva=item.sku==='spacewalk';
 const shirt=panel(item,'top',far,man,female,arms,avatar.light70);
 const lining=underlay(T,source,female,arms,true,true,sk,far,false,null,true);
 const keep=[],p=lining.attributes.position,v=lining.index.array;
 // The Galaxy pullover uses its own shorter ribbing. End only the
 // hidden wrist triangles at the inside edge as the hand folds back.
 const visible=i=>{
  const x=p.getX(i);
  if(!female||Math.abs(x)<.24||arms[+(x<0)].channel)return true;
  const {wrist:w,fore:d}=arms[+(x<0)];
  return (x-w.x)*d.x+(p.getY(i)-w.y)*d.y+(p.getZ(i)-w.z)*d.z>.002
 };
 if(!eva)for(let j=0;j<v.length;j+=3){
  if(!visible(v[j])&&!visible(v[j+1])&&!visible(v[j+2]))continue;
  if(p.getY(v[j])>.763&&p.getY(v[j+1])>.763&&p.getY(v[j+2])>.763)keep.push(v[j],v[j+1],v[j+2])
 }
 lining.setIndex(keep);man.geometry=lining;man.add(shirt);
 const join=eva?null:turnedEdges(T,man,female,avatar.island70,false,true);
 return {layers:[shirt],shell:shirt.geometry,setSkin(next){join?.setSkin(next)},dispose(){
  join?.dispose?.();man.geometry=source;release(shirt);releaseGarment(source,lining)
 }}
}
