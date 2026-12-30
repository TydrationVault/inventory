import {printCode17} from './city-gear17.js';
import {fabric18} from './coast-avatars.js';
// The original pier visitors already fit the player wardrobe. Reuse those
// outfits, including their face, hair, hands, garment masks and skin weights.
// Only the articulated pose and garment dyes differ between instances.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {InstancedBufferAttribute} from './coast-instances.js';
const dyeStart=368,row=400;
const woven18=new Set(['top','bottom','shoes','hat']);
const bins={
 'face/skull':[0,0,4,4],'face/eyes':[4,0,2,2],'face/closed':[6,0,2,2],
 'face/facial':[0,6,2,2],'face/detail':[2,6,2,2],
 hair:[4,2,4,2],body:[0,4,4,1],top:[4,4,2,2],bottom:[6,4,2,2],
 hat:[0,5,2,2],glasses:[2,5,2,2],shoes:[4,6,2,2],back:[6,6,2,2]
};
const tops=['#27a89a','#f06354','#6e52ab','#ffb834','#167daa','#ff8957','#d73f70','#347aca','#93567c','#f5dfb1','#34675d','#812d42','#f5a8cc','#284375','#82c33c','#ffead7','#25c8ea'];
const shorts=['#193955','#91394c','#22695e','#345783','#4c3968','#d2b277','#483f3c','#5395a6','#d6ddd9','#1a2239','#874e2c','#506930','#744465'];
function rgb(hex){return hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255)}
const shirts=tops.map(rgb),trunks=shorts.map(rgb);
// Coprime rotations give 221 different shirt/short combinations. Unlike
// the nine shared rigs the dye row follows the person between routes.
const personal26=Array.from({length:221},(_,id)=>({
 top:shirts[id*7%17],bottom:trunks[id*5%13],hat:shirts[(id*11+2)%17],
 shoes:trunks[(id*7+5)%13],back:shirts[(id*3+1)%17]
}));
const complexions64=['#82513b','#edbd99','#bc8663','#f4d0b6','#754c37','#cd9879','#e3ad8b','#aa7557','#704737','#d99b74','#af7d63','#9f694d','#f7d3b9'].map(rgb);
const hair64=['#35201c','#a05c36','#211815','#51332a','#bf8151','#29201e','#4c2922','#f0c278','#5f3e2b','#918784','#cbc1ad'].map(rgb);

// LOD is a remap of each individual garment's indices. Keep its fitted
// player vertices, weighted joints and UVs even on the far silhouettes.
// Use a finer spacing at the head and fingers than on the shirt and legs.
export function simplify(g,slot,stride){
 const p=g.attributes.position.array,idx=g.index.array,remap=new Int32Array(p.length/3).fill(-1);
 const unique=new Map(),out=[];
 const face=slot.startsWith('face/')||slot==='glasses';
 const cell=stride*(face?.55:slot==='hair'?.68:slot==='shoes'?.54:1);
 for(const v of idx){
  if(remap[v]!==-1)continue;
  const j=v*3;
  // Keep sole contact vertices out of three-dimensional merge cells.
  // A sidewall cannot replace a lower tread, even on distant guests.
  const unit=slot==='body'&&Math.abs(p[j])>.23&&p[j+1]<1.023?cell*.68:cell;
  const a=Math.round(p[j]/unit),b=Math.round(p[j+1]/unit),c=Math.round(p[j+2]/unit);
  const key=(slot==='shoes'&&p[j+1]<.012?4294967296:0)+(a+512)*1048576+(b+512)*1024+c+(unit===cell?0:2147483648);
  let first=unique.get(key);
  if(first===undefined){first=v;unique.set(key,v)}
  remap[v]=first
 }
 for(let i=0;i<idx.length;i+=3){
  const a=remap[idx[i]],b=remap[idx[i+1]],c=remap[idx[i+2]];
  if(a!==b&&b!==c&&a!==c)out.push(a,b,c)
 }
 return out
}
function palette(parts){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
 let offset=0;
 for(const [i,part] of parts.entries()){
  const {mesh,x}=part,[a,b,w,h]=bins[x.slot];
  part.x0=64*a+2;part.y0=64*b+2;part.w=64*w-4;part.h=64*h-4;
  const source=mesh.material.map;
  if(source.isDataTexture){
   const [r,g,b,a]=source.image.data;
   ctx.fillStyle='rgba('+r+','+g+','+b+','+a/255+')';ctx.fillRect(part.x0,part.y0,part.w,part.h)
  }else ctx.drawImage(source.image,part.x0,part.y0,part.w,part.h);
  part.offset=offset;part.pigment=dyeStart+i*2;
  offset+=x.A.skin?x.A.joints.length:1
 }
 if(offset*3>dyeStart||parts.length*2+dyeStart>row)throw Error('Outfit exceeds the visitor joint palette');
 const tex=new T.CanvasTexture(canvas);
 tex.flipY=false;tex.anisotropy=4;tex.name='Visitor wardrobe • fitted layers';return tex
}
// The instanced rig has no per-finger uniforms. Bake a relaxed grip into
// each LOD once, before skinning, so the palm still follows its wrist.
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const tuck=[0,-.016,-.006,.0015,.005];
function relax(pos,nrm,k,grasp,j){
 const finger=grasp[j],f=grasp[j+3],side=Math.sign(pos[k]);
 if(finger===5){
  const m=smooth((pos[k+2]-.089)/.026)*(1-smooth((Math.abs(pos[k])-.266)/.026))*f;
  pos[k]+=side*.013*m;pos[k+1]-=.016*m;pos[k+2]-=.009*m;
  return
 }
 const h=grasp[j+1],l=grasp[j+2];
 pos[k+2]+=tuck[finger]*f;
 const angle=-side*(.17+.021*finger);
 bend(pos,nrm,k,.271*side,h-.686*l,.55*angle*smooth((f-.57)/.22));
 bend(pos,nrm,k,.281*side,h-.381*l,1.29*angle*smooth((f-.25)/.27));
 bend(pos,nrm,k,.289*side,h-.023*l,.89*angle*smooth((f+.04)/.26))
}
function bend(pos,nrm,k,cx,cy,angle){
 if(!angle)return;
 const s=Math.sin(angle),c=Math.cos(angle),x=pos[k]-cx,y=pos[k+1]-cy;
 pos[k]=cx+c*x-s*y;pos[k+1]=cy+s*x+c*y;
 const u=nrm[k],v=nrm[k+1];
 nrm[k]=Math.round(Math.max(-127,Math.min(127,c*u-s*v)));
 nrm[k+1]=Math.round(Math.max(-127,Math.min(127,s*u+c*v)))
}
function geometry(parts,unit,capacity){
 const counts=parts.reduce((n,p)=>n+p.mesh.geometry.attributes.position.count,0);
 const pos=new Float32Array(counts*3),nrm=new Int8Array(counts*3),uv=new Uint16Array(counts*2);
 const ids=new Uint8Array(counts*4),weights=new Uint8Array(counts*4),dye=new Uint16Array(counts*3),indices=[];
 let vertices=0;
 for(const {mesh,x,offset,pigment,x0,y0,w,h} of parts){
  if(unit>.029&&x.slot==='glasses')continue;
  const g=mesh.geometry,A=g.attributes,P=A.position.array,N=A.normal.array,U=A.uv.array;
  const J=A.ids?.array,W=A.weights?.array,table=new Int32Array(P.length/3).fill(-1);
  const source=unit?simplify(g,x.slot,unit):g.index.array;
  for(const j of source){
   if(table[j]<0){
    const i=table[j]=vertices++;
    for(let c=0;c<3;c++){
     pos[i*3+c]=P[j*3+c];
     nrm[i*3+c]=Math.round(Math.max(-1,Math.min(1,N[j*3+c]))*127)
    }
    const grasp=A.grasp?.array;
    if(grasp&&grasp[4*j]>0)relax(pos,nrm,i*3,grasp,4*j);
    const u=U[2*j]>1.5?U[2*j]-2:U[2*j];
    uv[2*i]=Math.round((x0+.5+(w-1)*Math.max(0,Math.min(1,u)))*65535/512);
    uv[2*i+1]=Math.round((y0+.5+(h-1)*Math.max(0,Math.min(1,U[2*j+1])))*65535/512);
    if(W){
     for(let k=0;k<4;k++){
      ids[i*4+k]=offset+J[j*4+k];weights[i*4+k]=Math.round(W[j*4+k]*255)
     }
    }else{ids[i*4]=offset;weights[i*4]=255}
    dye[3*i]=pigment;dye[3*i+1]=Math.round(mesh.material.uniforms.bias.value*1e4);
    // The print ID occupies nine bits. Tailored collections include prints above 255.
    dye[3*i+2]=x.city17?100+x.city17.slot*512+x.city17.id:x.slot==='body'?1:x.slot==='face/eyes'?2:x.slot==='face/closed'?3:x.slot==='face/skull'?4:x.slot==='hair'||x.slot==='face/facial'?5:x.slot==='face/detail'?6:woven18.has(x.slot)?7:0
   }
   indices.push(table[j])
  }
 }
 const geo=new T.BufferGeometry();
 const attr=(n,buf,size,normalized=false)=>geo.setAttribute(n,new T.BufferAttribute(buf.slice(0,vertices*size),size,normalized));
 attr('position',pos,3);attr('normal',nrm,3,true);attr('uv',uv,2,true);
 attr('guestBones',ids,4);attr('guestWeight',weights,4,true);attr('guestDye',dye,3);
 geo.setAttribute('guestIndex',new InstancedBufferAttribute(new Uint8Array(capacity),1));
 geo.setIndex(indices);return geo
}
// Feed the same City N Surf print function from each instance's dye row.
const cityPrint24=printCode17
 .replace('uniform vec2 cityCode;','')
 .replace('uniform vec3 cityColor,cityContrast;','')
 .replace('vec3 color,vec3 q)','vec3 color,vec3 q,vec2 cityCode,vec3 cityColor,vec3 cityContrast)');
function summer(atlas,map,texture,city){
 const mat=new MeshStandardMaterial({
  map,side:T.DoubleSide,bumpMap:atlas.material.bumpMap,roughnessMap:atlas.material.roughnessMap,
  bumpScale:.0013,roughness:.84
 });
 mat.name='Summer wardrobe • skin and woven cotton';
 if(city)mat.defines.CITY17=1;
 mat.customProgramCacheKey=()=> city?'visitor-rig-26-city':'visitor-rig-26';
 mat.onBeforeCompile=program=>{
  Object.assign(program.uniforms,{
   dayPalette:{value:texture},visitorCloth:{value:atlas.material.map},
   visitorSkin:{value:atlas.tiles.get('skin')},visitorWeave:{value:atlas.tiles.get('fabric')}
  });
  const vars='varying vec3 guestBase, guestAccent, guestRest;varying float guestSkin, guestKind, guestPrint;\n';
  program.vertexShader=vars+`
   uniform highp sampler2D dayPalette;
   attribute vec4 guestBones, guestWeight;
   attribute vec3 guestDye;
   attribute float guestIndex;
   vec4 entry(int i){return texelFetch(dayPalette,ivec2(i,int(guestIndex)),0);}
   mat4 frame(float slot){
    int j=3*int(slot);
    return transpose(mat4(entry(j),entry(j+1),entry(j+2),vec4(0.,0.,0.,1.)));
   }
   `+program.vertexShader;
  program.vertexShader=program.vertexShader
   .replace('#include <beginnormal_vertex>',`
    mat4 rig=frame(guestBones.x)*guestWeight.x;
    if(guestWeight.y>0.)rig+=frame(guestBones.y)*guestWeight.y;
    if(guestWeight.z>0.)rig+=frame(guestBones.z)*guestWeight.z;
    if(guestWeight.w>0.)rig+=frame(guestBones.w)*guestWeight.w;
    rig/=max(.0001,dot(guestWeight,vec4(1.)));
    vec3 objectNormal=mat3(rig)*normal;
    vec4 tone=entry(int(guestDye.x));
    guestBase=tone.rgb;vec4 accentDye=entry(int(guestDye.x)+1);
    guestAccent=accentDye.rgb;guestPrint=accentDye.a;
    guestRest=position;guestKind=guestDye.z;guestSkin=float(guestKind==1.||guestKind==3.||guestKind==4.);
   `)
   .replace('#include <begin_vertex>',`
    bool shut=tone.a>.5;
    bool hidden=(guestDye.z==2.&&shut)||(guestDye.z==3.&&!shut);
    vec3 transformed=(rig*vec4(hidden?vec3(0.):position,1.)).xyz;
   `)
   .replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z+=projectionMatrix[3][2]*guestDye.y*.0001/gl_Position.w;');
  program.fragmentShader=vars+cityPrint24+'uniform sampler2D visitorCloth; uniform vec4 visitorSkin,visitorWeave;\n'+program.fragmentShader;
  program.fragmentShader=program.fragmentShader
   .replace('#include <map_fragment>',`
    float guestLayer=floor(guestKind+.5);
    vec4 swatch=texture2D(map,vMapUv);
    vec3 garment=swatch.rgb*(swatch.a>.74?guestBase:swatch.a>.37?guestAccent:vec3(1.));
    // Portrait and hair maps are already in color. Shift their source
    // pigment once, preserving painted shading and the white sclera.
    if(guestLayer==6.)garment=swatch.rgb;
    else if(guestLayer==7.||guestLayer>=100.){
     #ifdef CITY17
     if(guestLayer>=100.){
      float code=guestLayer-100.;
      if(mod(code,512.)<32.||swatch.a>.74)garment=cityFabric17(garment,guestRest,vec2(mod(code,512.),floor(code/512.)),guestBase,guestAccent);
     }
     #endif
     ${fabric18.replaceAll('pigment','garment').replaceAll('tailorRest','guestRest').replaceAll('dye.r','swatch.r')}
    }
    else if(guestLayer>=2.){
     float pigment=guestLayer==2.||guestLayer==3.
      ?1.-smoothstep(.035,.35,length(swatch.rgb-guestAccent))
      :smoothstep(.015,.26,length(swatch.rgb));
     garment=clamp(swatch.rgb+(guestBase-guestAccent)*pigment,0.,1.);
    }
    // Baked Vault prints have no dye mask. Preserve the emblem and
    // shading while recoloring their midtones just like a player dye.
    if(guestPrint>0.5){
     float value=max(garment.r,max(garment.g,garment.b));
     vec3 cloth=guestBase*(.53+.73*value);
     garment=mix(garment,cloth,.84*(1.-smoothstep(.58,.94,value)));
    }
    vec2 pattern=fract(vec2(guestRest.x+.67*guestRest.z,guestRest.y-.23*guestRest.z)*vec2(1.44,1.81)+vec2(.51,.135));
    vec4 tile=mix(visitorWeave,visitorSkin,guestSkin);
    vec2 stitch=tile.xy+tile.zw*pattern;
    vec3 fibres=texture2D(visitorCloth,stitch).rgb;
    vec3 relief=texture2D(roughnessMap,stitch).rgb;
    diffuseColor.rgb=sRGBTransferEOTF(vec4(garment,1.)).rgb*mix(vec3(1.),fibres,.51)*mix(1.134,1.041,guestSkin);
   `)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+(relief.g-.7)*.356,.23,1.);')
   .replace('#include <normal_fragment_maps>',`
    vec2 slope=vec2(dFdx(relief.r),dFdy(relief.r))*bumpScale;
    vec2 tileGrad=abs(dFdx(pattern))+abs(dFdy(pattern));
    slope*=1.-smoothstep(.18,.5,max(tileGrad.x,tileGrad.y));
    normal=perturbNormalArb(-vViewPosition,normal,slope,faceDirection);
   `)
   .replace('#include <opaque_fragment>',`
    float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
    outgoingLight+=diffuseColor.rgb*(.067+.136*rim*rim+guestSkin*vec3(.109,.052,.043)*rim);
    #include <opaque_fragment>
   `)
 };
 return mat
}

// Prepare each style in stages. No fitting or geometry allocation in the
// animation loop. Upload one pose row per visible visitor, at most 60 Hz.
export function prepareRig(avatar,id,capacity,pool,atlas,signal,complete,standPoses=0){
 const stands=standPoses>0,poseRows=standPoses||capacity;
 const mobile=matchMedia('(pointer:coarse)').matches;
 const close=stands?(mobile?2.8:4):(mobile?4.6:6.2),medium=stands?(mobile?6.2:9):(mobile?13:16);
 const rig=avatar.dayRig(),parts=rig.pieces.filter(p=>bins[p.x.slot]).map(p=>({...p}));
 const data=new Float32Array(poseRows*row*4);
 const texture=new T.DataTexture(data,row,poseRows,1023,1015);
 const map=palette(parts),mat=summer(atlas,map,texture,parts.some(p=>p.x.city17)),levels=[];
 signal.addEventListener('abort',()=>{texture.dispose();map.dispose();mat.dispose()},{once:true});
 function schedule(fn){
  if(globalThis.requestIdleCallback)requestIdleCallback(fn,{timeout:250});
  else setTimeout(fn,12)
 }
 function prepare(){
  if(signal.aborted)return;
  const tier=levels.length;
  const unit=(stands?[0,.031,.08]:[0,.022,.054])[tier];
  const obj=pool('Day visitors • wardrobe '+id+' / '+tier,geometry(parts,unit,capacity),mat,capacity);
  obj.userData.wardrobe17=id;levels.push(obj);
  if(tier<2)schedule(prepare);
  else complete({dress,height:avatar.height,rig})
 }
 function dress(g,t,distance){
  const slot=g.slot17,style=g.teamDye??g.id,colors=personal26[style%personal26.length];
  // Distance already accounts for camera magnification. Reuse the last
  // skinning palette between samples, never the position or instance slot.
  const live=g.punchReturn667||g.punchWindup||g.nudge25||g.ball||g.task||g.motion.pull||g.motion.celebrate>=0;
  const step=stands?(mobile?3:2):live?1:distance>45?4:distance>20?2:1;
  const frame=Math.floor((t*60+g.id%step)/step);
  if(frame!==g.frame17||step!==g.poseStep17){
   g.frame17=frame;g.poseStep17=step;
   rig.sample(g,t);
   if(g.punchReturn667)rig.crown(g.crownLocal671??=new T.Vector3());
   const start=slot*row*4;
   const blink=distance<medium&&(t+g.id*.723)%(3.27+.31*(g.id%5))<.106;
   for(const {x,mesh,offset,pigment} of parts){
    const at=start+offset*12;
    if(x.slot==='back'&&(g.bench||g.ball))data.fill(0,at,at+12);
    else if(x.A.skin)data.set(rig.bones(x),at);
    else{
     const M=rig.rigid(x);
     for(let a=0;a<3;a++)for(let b=0;b<4;b++)data[at+4*a+b]=M[4*b+a]
    }
    const U=mesh.material.uniforms,k=start+4*pigment;
    const dye=colors[x.slot];
    if(dye)data.set(dye,k);
    else if(x.slot==='body'||x.slot==='face/skull'||x.slot==='face/eyes'||x.slot==='face/closed')
     data.set(complexions64[(g.id*7)%complexions64.length],k);
    else if(x.slot==='face/detail')U.base.value.toArray(data,k);
    else if(x.slot==='hair'||x.slot==='face/facial')data.set(hair64[(g.id*5+3)%(g.s<.87?9:hair64.length)],k);
    else U.base.value.toArray(data,k);
    if(x.A.open18)data.set(complexions64[(g.id*7)%complexions64.length],k+4);
    else if(x.slot==='face/skull'||x.slot==='face/eyes'||x.slot==='face/closed')data.set(rig.skin,k+4);
    else if(x.slot==='hair'||x.slot==='face/facial')data.set(rig.hair,k+4);
    else if(x.slot==='face/detail')data.set(complexions64[(g.id*7)%complexions64.length],k+4);
    else U.accent.value.toArray(data,k+4);
    data[k+7]=+(!!dye&&!x.city17&&!!(x.design516||x.pierId));
    data[k+3]=+(blink&&distance<medium)
   }
   texture.needsUpdate=true
  }
  const zoom=distance<close?0:distance<medium?1:2,mesh=levels[zoom];
  const index=mesh.geometry.attributes.guestIndex;
  if(index.array[mesh.count]!==slot){index.array[mesh.count]=slot;index.needsUpdate=true}
  return mesh
 }
 schedule(prepare)
}
