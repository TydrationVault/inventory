import {seasideOptics126} from './seaside-optics126.js';
import {tailorHat} from './avatars/millinery.js';
// City N Surf. These are reversible visual layers over the account's saved
// outfit. A preview, local actor and peer are dressed from the same recipe.
import {dress36,display36} from './cosmic36.js';
import {entry} from './store-layout6817.js';
import {collection26,newCity26} from './city-stock26.js';
import {textiles26,code26} from './textiles26.js';
import {garland26,hats26,flower} from './surf-jewelry26.js';
import * as T from './three.js?v=18a1fb25';
const {sin,cos,PI,max,min,abs,pow}=Math,tau=PI*2;
const styles={
 tee:{top:'tee'},tank:{top:'tank'},jacket:{top:'jacket'},hoodie:{top:'hoodie'},
 shorts:{bottom:'shorts'},jeans:{bottom:'jeans'},skirt:{bottom:'skirt'},flips:{shoes:'sandals'},
 sneakers:{shoes:'sneakers'},slides:{shoes:'slides'},
 cap:{hat:'cap'},straw:{hat:'bucket'},tiara:{hat:'none'},shades:{glasses:'shades'},
 school:{back:'school'},mini:{back:'mini'},surfpack:{back:'surfpack'},leather:{back:'leather'},
 princess:{top:'blouse',bottom:'longskirt',shoes:'heels',hat:'none'},
 farmer:{top:'tee',bottom:'jeans',shoes:'boots',hat:'bucket'},
 beachgirl:{top:'croptop',bottom:'shorts',shoes:'sandals',hat:'bucket'},
 hipcity:{top:'jacket',bottom:'track',shoes:'hightops',hat:'cap'}
};
// Explicit style codes keep the shader independent of catalog ordering.
const designs={tee:1,tank:2,jacket:3,hoodie:4,shorts:5,jeans:6,skirt:7,flips:8,
 princess:17,farmer:18,beachgirl:19,hipcity:20};
const numbers={top:1,bottom:2,shoes:3,glasses:4,hat:5,back:6};
for(const p of collection26){
 const {sku,cut,slot,design}=p;
 styles[sku]=p.bundle36?(p.bundle36==='eva'?{top:'puffer',bottom:'track',hat:'bucket',shoes:'boots'}:{top:'sweater',bottom:'baggy',hat:'bucket',shoes:'sneakers'}):
  p.cloth36?p.parts36:p.area26==='wetsuit'?{top:'sweater',bottom:'leggings'}:slot==='set'?{top:cut,bottom:[2,6,9,13].includes(design)?'longskirt':'skirt'}:
  slot==='neck'?{neck:'none'}:slot==='hat'?{hat:['flora','visor'].includes(cut)?'none':'cap'}:{[slot]:cut};
 designs[sku]=code26(p)
}
function shade(col,to,q){
 const mix=n=>Math.round(((col>>n)&255)*(1-q)+((to>>n)&255)*q);
 return mix(16)<<16|mix(8)<<8|mix(0)
}
const hex=c=>typeof c==='number'?c&0xffffff:/^#?[0-9a-f]{6}$/i.test(c)?parseInt(c.replace('#',''),16):0x1da0c0;
const css=c=>'#'+(c&0xffffff).toString(16).padStart(6,'0'),navy=0x212273f,pearl=0x2fff3d9,gold=0x1ffcc62;
import {hat36,eyewear36,slingStrap36,hook36,tag36,shoes36,fitShoes36} from './gear-coast36.js';
import {baggage35,packSize35,capKnit35,shades35} from './outfitter35.js';
function palette(sku,color){
 const a=hex(color),l=shade(a,0xffffff,.59),d=shade(a,0x061628,.55),stock=hex(entry[sku]?.color),accent=entry[sku]?.trim36?(hex(entry[sku].trim36)|0x2000000):sku==='shorecord'?0x2f5f5f3:((stock>>16)+2*((stock>>8)&255)+(stock&255))>716?navy:pearl;
 const cols={main:a,neck:a,top:a,bottom:a,shoes:a,hat:a,glasses:a,light:l,dark:d,contrast:accent};
 if(sku==='farmer')Object.assign(cols,{shoes:0x8d4d29,hat:0xe7b468});
 if(sku==='beachgirl')Object.assign(cols,{bottom:shade(a,pearl,.64),hat:shade(a,0xffdc8d,.78)});
 if(sku==='hipcity')Object.assign(cols,{bottom:d});
 return cols
}
export function plan17(avatar){
 if(!Array.isArray(avatar?.city17)||!avatar.city17.length)return avatar;
 const look={...avatar,wear:{...avatar.wear}},pieces=look.cityPieces17={};
 for(const row of avatar.city17.slice(0,24)){
  if(!row||typeof row.sku!=='string'||!Object.hasOwn(styles,row.sku))continue;
  const {sku,color}=row;
  const dye=palette(sku,color);
  for(const [slot,cut] of Object.entries(styles[sku])){
   if(avatar.reveal18&&(slot==='hat'||slot==='glasses'))continue;
   delete look.wear[slot];
   pieces[slot]={sku,cut,dye,shoeShell41:slot==='shoes'&&(!!entry[sku]?.accessory36||!!entry[sku]?.bundle36)};
   if(slot==='back'||slot==='keychain')continue;
   look[slot]=cut;
   if(slot==='hat')delete look.wear.head;
   if(slot==='top')look.shirtColor=css(dye.contrast);
   look[slot==='shoes'?'shoeColor':slot+'Color']=css(dye[slot]);
  }
 }
 if(!pieces.back)delete pieces.keychain;
 return look
}
// A single indexed mesh per static display or attachment. The same patterns
// feed dye swatches on rigid bone attachments and linear colours on displays.
function loom(){
 const pos=[],idx=[],rgb=[],indices=[],colors=new Map(),roles=[];
 // Store the role independently of the RGB. A player can choose a gold
 // dye without turning the shirt into metal or recoloring the zip.
 // High byte = semantic channel, low 24 bits = original sRGB.
 let roleOverride=-1;
 function role(role,build){
  const prev=roleOverride;roleOverride=role;
  try{build()}finally{roleOverride=prev}
 }
 function vertex(p,c){
  roles.push(roleOverride>=0?roleOverride:c>>>24);
  c&=0xffffff;
  let i=colors.get(c);
  if(i==null){i=colors.size;colors.set(c,i)}
  indices.push(i);pos.push(...p);return indices.length-1
 }
 function join(a,b,include){
  for(let j=0;j<a.length;j++){
   if(include&&!include(j))continue;
   const k=(j+1)%a.length;
   idx.push(a[j],a[k],b[j],a[k],b[k],b[j])
  }
 }
 // Closed horizontal bands. Vertical profiles use small folded edges to
 // catch highlights on seams, zippers, hats and structured leather.
 function bands(rows,c,n=20,squareness=1,fn,include){
  let last;
  const curve=x=>Math.sign(x)*pow(abs(x),squareness);
  for(let j=0;j<rows.length;j++){
   const [y,w,d,x=0,z=0]=rows[j],row=[];
   for(let i=0;i<n;i++){
    const t=tau*i/n;
    let p=[x+w*curve(sin(t)),y,z+d*curve(cos(t))];
    if(fn)p=fn(p,t,j);
    row.push(vertex(p,typeof c==='function'?c(j,i):c))
   }
   if(last)join(last,row,include?i=>include(i,j):null);
   last=row
  }
 }
 function orb(x,y,z,w,h,d,c,n=12,r=7){
  const rows=Array.from({length:r+1},(_,i)=>{const t=PI*(i/r-.5);return [y+h*sin(t),w*cos(t),d*cos(t),x,z]});
  bands(rows,c,n)
 }
 function cushion(x,y,z,w,h,d,c,s=.46,n=16){
  const b=min(w,h,d)*.24;
  bands([[y-h/2,0,0,x,z],[y-h/2,.44*w,.44*d,x,z],[y-h/2+b,w/2,d/2,x,z],[y+h/2-b,w/2,d/2,x,z],[y+h/2,.44*w,.44*d,x,z],[y+h/2,0,0,x,z]],c,n,s)
 }
 function cord(route,width,c,n=7,thickness=width){
  let last,ref;
  for(let i=0;i<route.length;i++){
   const a=route[max(0,i-1)],b=route[min(i+1,route.length-1)],p=route[i],row=[];
   const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
   if(!ref)ref=abs(d.x)<.82?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
   ref.addScaledVector(d,-ref.dot(d)).normalize();
   const v=new T.Vector3().crossVectors(d,ref);
   for(let j=0;j<n;j++){
    const t=tau*j/n,u=width*cos(t),w=thickness*sin(t);
    row.push(vertex([p[0]+u*ref.x+w*v.x,p[1]+u*ref.y+w*v.y,p[2]+u*ref.z+w*v.z],c))
   }
   if(last)join(last,row);last=row
  }
 }
 function web(frames,base,dye,edge,metal,slide,bindings){
  // Carry a rounded, flat section around the entire loop. Orient the
  // edging, binding and slide along the webbing at each bend.
  function tape(profile,start,end,distance=0,finish=null){
   let prev;
   for(let i=start;i<=end;i++){
    const {p,t,across,out,width}=frames[i];
    const next=profile.map(([x,z,c])=>{
     const a=p.clone().addScaledVector(across,x*width).addScaledVector(out,z);
     if(distance)a.addScaledVector(t,i===start?-distance:distance);
     if(bindings)bindings.push(frames[i].bind);
     return vertex([a.x,a.y,a.z],finish??(i>=slide+1?base:c))
    });
    if(prev)join(prev,next);prev=next
   }
  }
  tape([[-.93,-.004,base],[-1,0,base],[-.94,.004,base],[-.79,.005,base],[-.73,.0055,edge],[-.68,.0056,dye],
    [0,.0065,dye],[.68,.0056,dye],[.73,.0055,edge],[.79,.005,base],[.94,.004,base],[1,0,base],[.93,-.004,base]],0,frames.length-1);
  for(const k of [slide,slide+2])tape([[-1.12,-.004],[-1.17,.006],[-1.11,.0105],[1.11,.0105],[1.17,.006],[1.12,-.004]],k,k+1,.0005,metal);
  for(const s of [-1,1])tape([[s*.94,0],[s*.94,.009],[s*1.17,.009],[s*1.17,0]],slide,slide+3,0,metal)
 }
 // Open mesh ribbons: each strip has edges (no blended alpha). The
 // viewer sees the actual hair, sky or inner panel through the gaps.
 function ribbon(points,c){
  let left,right;
  for(const [a,b] of points){
   const j=vertex(a,c),k=vertex(b,c);
   if(left!=null)idx.push(left,j,right,right,j,k);
   left=j;right=k
  }
 }
 function gem(x,y,z,w,h,c){
  const pts=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0],[0,0,.62]];
  const sides=pts.map(([a,b,d],i)=>vertex([x+w*a,y+h*b,z+w*d],i===4?0xffffff:c));
  for(let i=0;i<4;i++)idx.push(sides[i],sides[(i+1)%4],sides[4])
 }
 function mesh(){
  const g=new T.BufferGeometry();
  g.setAttribute('dye34',new T.BufferAttribute(new Uint8Array(roles),1));
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setIndex(idx);g.computeVertexNormals();
  return g
 }
 function show(){
  const g=mesh(),root=new T.Group(),tones=[...colors.keys()].map(c=>new T.Color(c));
  for(const i of indices){const c=tones[i];rgb.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.BufferAttribute(Float32Array.from(rgb),3));
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Use model-space twill, filtered to a solid colour at street distance.
  // It adds no texture allocation, even when browsing dozens of dyes.
  fabric.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 cloth19;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncloth19=position;');
   shader.fragmentShader='varying vec3 cloth19;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 thread=vec2(cloth19.x+cloth19.z*.83,cloth19.y)*1350.;
    float threadLod=1.-smoothstep(.6,3.5,length(fwidth(thread)));
    float ridge=sin(dot(thread,vec2(.89,.48)));
    diffuseColor.rgb*=.968+threadLod*(.03*ridge+.024*sin(thread.x*1.7)*cos(thread.y*1.9));`)
  };
  root.add(new T.Mesh(g,fabric));
  return root
 }
 function piece(slot,sku,bone){
  const g=mesh(),uv=[],img=document.createElement('canvas');
  img.width=colors.size*4;img.height=12;
  const ctx=img.getContext('2d',{willReadFrequently:true});
  for(let k=0;k<3;k++){
   ctx.globalAlpha=k?.25:1;
   colors.forEach((id,c)=>{ctx.fillStyle=css(c);ctx.fillRect(4*id,4*k,4,4)})
  }
  for(let j=0;j<indices.length;j++)uv.push((indices[j]+.5)/colors.size,(Math.min(2,roles[j])+.5)/3);
  const A={img,dye34:g.attributes.dye34.array,skin:false,pos:g.attributes.position.array,nrm:g.attributes.normal.array,idx:g.index.array,uv:Float32Array.from(uv)};
  return {slot,k:'city/'+sku,A,t:[[1,1,1],[1,1,1]],e:{bone,twoSided:true},mantle10:slot==='back',shine:.12}
 }
 function shape(start,fn){
  for(let i=start;i<pos.length;i+=3){
   const [x,y,z]=fn(pos[i],pos[i+1],pos[i+2]);
   pos[i]=x;pos[i+1]=y;pos[i+2]=z
  }
 }
 return {role,ribbon,bands,orb,cushion,cord,gem,show,piece,web,mark:()=>pos.length,shape}
}
// The retired City packs retain their complete original shell and hardware.
// The two new bodies supply the fitted webbing and attachment snaps.
export function retiredPackShell(b,sku,dye){
 return pack(b,sku,dye,null,{cargoOnly:true})
}
function pack(b,sku,dye,fit,style,link){
 const small=sku==='mini',surf=sku==='surfpack',school=sku==='school';
 const leather=sku==='leather',rim=leather||small?gold:pearl,trim=leather?0x533830:dye.dark;
 const [w,h,d]=style?.custom35?packSize35(sku):[small?.219:surf?.283:.327,small?.261:surf?.424:.372,small?.102:surf?.147:.143];
 // Outward coordinates are positive Z for the selling display and negative
 // Z for the pack. Determine clearance from the actual shirt and hood.
 const f=fit||style?.cargoOnly?-1:1;
 // A hood is thicker than the lower back. Rest the load on the lumbar
 // panel and slope the upper pad to the shoulder instead of pushing the
 // entire bag away by the deepest point of a folded hood.
 const y=fit?(small?-.09:-.128):style?.cargoOnly?0:h*.5;
 const rear=u=>max(...[0,.025,.05,.074].map(x=>fit.rear(x,u,.072)));
 const shoulder=min(.035,y+h*.32),lumbar=max(-.232,y-h*.217);
 const bottom=fit?max(rear(lumbar),rear(lumbar+.027))-.002:0;
 const depth=fit?max(bottom-.012,rear(shoulder),rear(shoulder-.029))-.003:0;
 const support=u=>bottom+(depth-bottom)*min(1,max(0,(u-lumbar)/(shoulder-lumbar)));
 const z=fit?-(support(y)+d*.5):0,face=z+f*d*.5;
 const {cushion,cord,orb,gem,bands}=b;
 const arc=(x,Y,Z,w,h)=>Array.from({length:15},(_,i)=>[x-w*cos(i*PI/14),Y+h*sin(i*PI/14),Z]);
 const a=dye.main;
 // The soft straps follow the chest. Compensate the rigid bag separately
 // for nonuniform bone scale so the buckles and zipper keep their shape.
 const sx=fit?.width33||1,sz=fit?.depth33||1;
 const bagScale=min(1.1,max(.9,Math.sqrt(sx*sz)));
 const ratioX=bagScale/sx,ratioZ=bagScale/sz;
 const sling=style?.accessory36&&sku==='sling';
 if(sling)slingStrap36(b,fit,dye,{y,z,w,h,d,depth});
 if(!sling&&fit)for(const s of [-1,1]){
  // Trace each garment instead of using a minimum chest depth. Follow the
  // rolling shoulder seam into a padded yoke and taper under the arm.
  const F=fit.front,R=fit.rear;
  const level=(x,u)=>max(F(x,u,0),F(x-.016,u,0),F(x+.012,u,0));
  const front=(x,u)=>max(.030,level(x,u))+.010;
  let crest=.08;
  for(let v=.085;v<=.157;v+=.005)if(F(.118,v,0)>.022&&R(.118,v,0)>.022)crest=v;
  const peak=crest+.003;
  const strapsOnly=style?.strapsOnly42;
  const path=[[.081*ratioX,y+h*.36*bagScale,strapsOnly?-rear(y+h*.36*bagScale)-.009:z],[.09,.054,-depth-.006],
    [.112,.088,-max(.064,R(.113,.088,0))-.009],
    [.12,peak-.011,-.053],[.12,peak,-.024],[.118,peak+.001,.003],[.115,peak-.004,.026]];
  for(let u=peak-.015;u>-.109;u-=.012){
   const X=.115-.012*sin(PI*min(1,(peak-u)/.215))+.009*max(0,-u)/.11;
   path.push([X,u,front(X,u)])
  }
  const rib=F(.093,-.14,.061),outer=min(.211,max(.174,.121+.685*rib));
  path.push([.124,-.112,front(.124,-.112)],[.139,-.133,max(.048,F(.134,-.133,.046))+.01],
    [outer-.016,-.15,max(.045,.61*rib)],[outer-.004,-.168,.032],[outer,-.18,.007],[outer-.002,-.193,-.027],
    [outer-.007,-.211,-.069],[outer-.023,-.226,-.098]);
  // Use the lower rear bend, before the webbing joins the pack (or
  // turns back up the spine on a standalone pair of walking straps).
  const lower=path.length-1;
  if(strapsOnly){
   // Close the walking straps down the back, tracing the same hood and
   // lumbar profile as a full pack. Continue the edge binding at the join.
   const [A,B]=path[0];
   for(let j=0;j<=16;j++){
    const x=A+.031*(1-j/16),u=-.222+(B+.222)*j/16;
    path.push([x,u,-max(R(x,u,.05),R(x-.01,u,.05))-.01])
   }
   path.push(path[0])
  }else path.push([w*.39*ratioX,y-h*.37*bagScale,z+.02]);
  const smooth=pts=>pts.map((p,i)=>!i||i===pts.length-1?p:p.map((v,k)=>v*.5+.25*(pts[i-1][k]+pts[i+1][k])));
  const shape=smooth(smooth(path)),path3=shape.map(([x,Y,Z])=>new T.Vector3(s*x,Y,Z));
  const frames=path3.map((p,i)=>{
   const t=path3[min(path3.length-1,i+1)].clone().sub(path3[max(0,i-1)]).normalize();
   const onSide=max(0,min(1,(-p.y-.086)/.087));
   const across=new T.Vector3(s*(1-onSide),onSide,0);
   across.addScaledVector(t,-t.dot(across)).normalize();
   const out=new T.Vector3().crossVectors(t,across).multiplyScalar(s);
   const width=(small?.017:.021)*(1-.38*onSide);
   return {p,t,across,out,width}
  });
  const ends=frames.findIndex(({p})=>p.y<-.072&&p.z>0);
  b.web(frames,trim,a,dye.light,rim,ends);
  (fit.lowerClips42??={})[s>0?'Left':'Right']=path3[lower].toArray();
 }
 if(!sling&&!fit&&!style?.cargoOnly)for(const s of [-1,1]){
  const route=[[.22,.405,.18],[.226,.36,.51],[.248,.254,.78],[.29,.13,.94],[.334,-.132,1],[.39,-.278,.84],[.41,-.355,.36]]
   .map(([u,v,r])=>[s*w*u,y+h*v,z-r*d*1.36]);
  cord(route,.016,trim,8,.006);
  cord(route.map(([x,y,z])=>[x,y,z-.004]),.011,a,8,.004);
  cushion(s*w*.334,y-h*.132,z-d*1.36,.042,.031,.017,rim);
  cushion(s*w*.334,y-h*.132,z-d*1.36-.007,.031,.018,.008,trim)
 }
 if(style?.strapsOnly42)return;
 const shellStart=b.mark();
 if(style?.custom35)baggage35(b,style,dye,{w,h,d,y,z,f});else{
 cord(arc(0,y+h*.45,z-f*d*.23,w*.18,h*.16),.012,trim);
 if(surf){
  bands([[y-h/2,0,0,0,z],[y-h/2,w*.455,d*.46,0,z],[y-h*.38,w*.5,d*.5,0,z],[y+h*.27,w*.49,d*.5,0,z],[y+h*.42,w*.437,d*.19,0,z],[y+h*.47,0,0,0,z]],a,24,.78);
  cushion(0,y+h*.438,z,w*1.06,.041,d*.69,trim);
  cushion(0,y+h*.456,z,w*1.04,.009,d*.72,dye.light);
  cushion(0,y+h*.418,z+f*.056,.058,.047,.022,navy);
  cushion(0,y+h*.418,z+f*.071,.038,.026,.013,rim);
  for(let j=0;j<3;j++){
   const path=Array.from({length:14},(_,i)=>{const u=i/13;return [(u-.5)*.184,y-.024+j*.027+.009*sin(9*u+j*.4),face+f*(.006-.016*(2*u-1)**2)]});
   cord(path,.005,j===1?dye.light:pearl)
  }
  bands([[y-h*.49,w*.461,d*.47,0,z],[y-h*.45,w*.493,d*.506,0,z],[y-h*.385,w*.506,d*.507,0,z],
   [y-h*.378,w*.506,d*.507,0,z]],j=>j===3?rim:trim,28,.78);
  for(const s of [-1,1]){
   cord([[s*.061,y+h*.438,z],[s*.093,y+h*.302,z+f*.055],[s*.1,y+h*.212,z+f*.061],[s*.101,y-h*.34,z+f*.057]],.005,trim);
   for(let i=0;i<3;i++){
    const Y=y-.051-i*.024;
    cord([[s*.102,Y,z+f*.059],[s*.06,Y-.009,z+f*.073],[0,Y-.022,z+f*.079],[-s*.06,Y-.035,z+f*.073],[-s*.102,Y-.044,z+f*.059]],.0034,rim,6)
   }
   orb(s*.101,y+h*.206,z+f*.058,.01,.012,.005,gold,8,5)
  }
 }else{
  const profile=[[-.50,0,0],[-.5,.393,.39],[-.473,.473,.484],[-.412,.50,.50],[-.204,.493,.50],
   [.075,.50,.497],[.215,.49,.5],[.328,.473,.489],[.405,.412,.468],[.464,.309,.406],[.497,.181,.319],[.5,0,0]];
  bands(profile.map(([v,u,r])=>[y+h*v,w*u,d*r,0,z]),j=>j===2?trim:a,28,leather?.36:.61,
   ([X,Y,Z],t,j)=>[X,Y,Z+(j>2&&j<10?.0028*sin(6*t+Y*18)+.0016*sin(17*t-Y*15):0)]);
  const zip=profile.slice(3,-1).map(([v,u,r])=>[w*u,y+h*v,z+f*.006]);
  zip.push([0,y+h*.5,z+f*.006],...zip.slice().reverse().map(([x,Y,Z])=>[-x,Y,Z]));
  cord(zip,.005,trim);
  cord(zip.map(([x,Y,Z])=>[x,Y,Z+f*.004]),.0022,rim,5);
  for(const s of [-1,1]){
   const X=s*w*.494,Y=y+h*.177;
   cushion(X,Y,z+f*.012,.013,.046,.014,rim);
   cushion(X,Y-.03,z+f*.012,.017,.032,.018,trim)
  }
  const corners=small?.45:.435;
  const arch=arc(0,y+h*.23,face-f*.01,w*corners,h*.231);
  arch.unshift([-w*corners,y-h*.29,face-f*.01]);arch.push([w*corners,y-h*.29,face-f*.01]);
  cord(arch,.006,trim);
  const pocket=face+f*.019;
  cushion(0,y-h*.219,pocket,w*.81,h*.435,d*.432,small?dye.light:a,.43);
  cushion(0,y-h*.116,pocket+f*d*.218,w*.69,.009,.005,trim);
  const puff=pocket+f*(d*.219+.002);
  for(const s of [-1,1]){
   cord([[s*w*.383,y-h*.062,puff-f*.012],[s*w*.365,y-h*.37,puff-f*.012],[s*w*.318,y-h*.417,puff-f*.005],
    [s*w*.236,y-h*.423,puff],[0,y-h*.423,puff]],.0032,small?rim:dye.dark,6);
   for(let j=0;j<8;j++){
    const X=(j+.28)*w*.039*s;
    cord([[X,y-h*.388,puff],[X+s*w*.024,y-h*.388,puff]],.0016,rim,4)
   }
  }
  cushion(w*.24,y-h*.148,puff+f*.004,.014,.035,.008,rim);
  orb(w*.24,y-h*.116,puff+f*.004,.009,.006,.006,rim,8,4);
  if(small){
   for(const s of [-1,1])for(let j=0;j<2;j++){
    const X=(.037+j*.016)*s,Y=y-.058,Z=puff+f*.002;
    cord([[X-.011,Y,Z],[X,Y+.014,Z],[X+.011,Y,Z],[X,Y-.014,Z],[X-.011,Y,Z]],.002,rim,5)
   }
  }
  if(leather){
   // A braided keeper chain on the leather flap sits forward of the
   // buckle housing and follows its curvature when the bag is fitted.
   for(const side of [-1,1])cord(Array.from({length:97},(_,i)=>{
    const t=i/96;
    return [w*.54*(t-.5),y+.113-.049*sin(PI*t)+.0028*sin(t*tau*14)*side,face+f*(.054+.003*cos(t*tau*14)*side)]
   }),.0031,side<0?gold:0x1ffe591,5);
   cushion(0,y+h*.26,face,w*.93,.135,.044,trim,.4);
   for(let j=-9;j<=9;j++)cord([[j*.013,y+.042,face+f*.032],[(j+.65)*.013,y+.042,face+f*.032]],.0018,rim,4);
   gem(0,y+.091,face+f*.032,.023,.027,rim);
   cushion(0,y+h*.26,face+f*.01,w*.91,.127,.044,a,.45);
   for(const s of [-1,1]){
    cushion(s*w*.258,y+.026,face+f*.038,.032,h*.5,.012,trim);
    cushion(s*w*.258,y+.011,face+f*.043,.043,.038,.011,gold);
    cushion(s*w*.258,y+.011,face+f*.049,.031,.024,.009,trim);
    orb(s*w*.258,y-.041,face+f*.051,.006,.006,.004,gold)
   }
  }else if(small){
   gem(0,y+h*.205,face+f*.01,.037,.044,gold);
   for(const s of [-1,1])orb(.036*s,y+.042,face+f*.012,.029,.013,.011,dye.light)
  }else{
   for(const s of [-1,1]){
    cushion(s*w*.487,y-.06,z,.047,.155,d*.81,trim);
    cushion(s*w*.487,y+.005,z,.049,.015,d*.83,dye.light)
   }
   for(let j=0;j<3;j++)cord([[-.056+j*.03,y+.039,face+f*.007],[-.025+j*.03,y+.099,face+f*.007]],.009,j===0?dye.light:pearl);
  }
 }
 }
 const mount=z+d*.5;
 const adjust=(X,Y,Z)=>{
  const u=y+(Y-y)*bagScale;
  // The rear panel follows the cloth, while the outer board and its
  // attachments stay straight on the same sloped frame.
  const pad=min(1,max(0,(mount-Z)/d));
  const rise=(depth-bottom)/(shoulder-lumbar);
  const gap=support(y)-support(u);
  return [X*ratioX,u,mount+(Z-mount)*ratioZ+gap*(1-pad)+(y-u)*rise*pad]
 };
 if(fit){
  // Sew soft rails to the inside of the back panel. Fill the recess
  // between the shoulder blades while leaving the spinal channel open.
  for(const s of [-1,1]){
   const x=s*w*.185;
   cushion(x,y+.024,mount-.004,w*.267,h*.678,.038,trim,.57,12);
  }
 }
 if(style?.accessory36||link){
  const socket=hook36(b,style,{w,h,d,y,z,f});
  if(link){
   const c=loom();
   tag36(c,entry[link.sku],link.dye,socket);
   c.shape(0,adjust);
   const charm=c.piece('keychain',link.sku,'Spine2');
   charm.item34={...entry[link.sku],part34:'keychain',color:css(link.dye.main)};
   link.put(charm)
  }
 }
 if(fit&&sling){
  // A crossbody has just one strap. Use the two lower side seams at
  // its buckle height, with the same fitted transform as the shell.
  fit.lowerClips42={Left:adjust(w*.48,y-h*.288,z+.019),Right:adjust(-w*.48,y-h*.288,z+.019)}
 }
 if(fit)b.shape(shellStart,adjust);
}
function millinery(b,sku,dye,dy=0){
 const {bands,orb,cushion,cord,gem}=b,c=dye.hat;
 if(['princess','hipcity','beachgirl','farmer'].includes(sku)){
  // Two twisted strands follow the lower crown below the ornament.
  for(let side of [-1,1])cord(Array.from({length:129},(_,i)=>{
   const t=tau*i/128,r=.0022*cos(22*t)*side;
   return [(.107+r)*sin(t),dy+.172+.0022*sin(t*22)*side,(.126+r)*cos(t)-.006]
  }),.0026,side<0?gold:0x1ffe591,5);
 }
 const circle=(y,w,d,z=0)=>Array.from({length:41},(_,i)=>[sin(tau*i/40)*w,dy+y,cos(tau*i/40)*d+z]);
 if(sku==='tiara'||sku==='princess'){
  for(const delta of [0,.014])cord(circle(.16+delta,.098,.121,-.007),.0053,delta?gold:c,8);
  for(let j=-3;j<=3;j++){
   const t=.42*j,y=dy+.17,k=.048+.047*pow(1-abs(j/4),2);
   const pt=a=>[sin(a)*.099,y,cos(a)*.122-.006];
   const x=sin(t)*.104,z=cos(t)*.126-.005;
   cord([pt(t-.32),[x,y+k,z],pt(t+.32)],.0056,gold);
   gem(x,y+k*.39,z+.003,.014,k*.34,c);
   orb(x,y+k,z,.008,.008,.008,pearl,9,5)
  }
  if(sku==='princess'){
   gem(0,dy+.208,.13,.021,.032,gold);
   gem(0,dy+.208,.139,.017,.027,0x69effb);
   for(const s of [-1,1])for(let i=0;i<3;i++)orb(s*(.026+.01*i),dy+.189-.004*i,.121-.005*i,.006,.006,.006,pearl,8,4)
  }
 }else if(sku==='cap'||sku==='hipcity'){
  bands([[.153,.099,.119],[.179,.101,.118],[.22,.085,.099],[.244,.062,.078],[.254,.039,.061],[.261,0,0]].map(([y,w,d])=>[dy+y,w,d,0,-.007]),c,24);
  const bend=x=>dy-.017*(x/.093)**2;
  bands([[.151,.086,.064,0,.102],[.159,.092,.069,0,.103],[.16,0,0,0,.103]],dye.dark,32,1,([x,y,z])=>[x,y+bend(x),z]);
  for(const radius of [.079,.084])cord(Array.from({length:23},(_,i)=>{
   const angle=PI*(i/22-.5),x=radius*sin(angle);
   return [x,.16+bend(x),.103+(radius-.02)*cos(angle)]
  }),.0014,dye.light,5);
  for(let i=0;i<6;i++){
   const a=(i+.5)*tau/6;
   cord([[.159,.1,.119],[.179,.102,.12],[.22,.086,.1],[.244,.063,.079],[.254,.040,.062],[.261,.008,.012]].map(
    ([y,w,d])=>[w*sin(a),dy+y,d*cos(a)-.007]),.0018,dye.dark,5);
   orb(.086*sin(a),dy+.22,.1*cos(a)-.007,.004,.003,.004,dye.contrast,6,4)
  }
  orb(0,dy+.261,-.007,.011,.006,.011,dye.contrast);
  if(sku==='hipcity'){
   // The complete Metro look has its own gold monogram and laurels.
   cord([[-.024,dy+.176,.114],[-.019,dy+.208,.107],[0,dy+.184,.117],[.019,dy+.208,.107],[.024,dy+.176,.114]],.004,gold,8);
   for(const s of [-1,1])for(let i=0;i<3;i++)cord([[s*.033,dy+.173+i*.009,.112-i*.003],[s*.048,dy+.179+i*.009,.105-i*.003]],.003,dye.contrast)
  }else for(const s of [-1,1])cord([[-.02,dy+.173+s*.004,.114],[.002,dy+.202+s*.004,.103],[.02,dy+.173+s*.004,.114]],.003,dye.contrast);
 }else{
  if(sku==='farmer'){
   const rings=[[.157,.095,.11],[.147,.174,.178],[.152,.185,.184],[.16,.185,.184],[.166,.157,.17],
    [.166,.106,.123],[.246,.099,.11],[.273,.088,.101],[.282,.074,.085],[.279,.051,.071],[.249,0,0]];
   bands(rings.map(([h,w,d])=>[dy+h,w,d,0,-.007]),j=>j===2||j===3?0x824421:c,44,1,([x,y,z],a,j)=>
    [x,y+(j>=1&&j<=4?.066*pow(abs(sin(a)),5)-.01*cos(a):j>=6?.009*cos(2*a):0),z]);
   for(let j=0;j<3;j++)cord(circle(.172+j*.008,.108-.001*j,.124-.001*j,-.007),.005,j===1?0xa65b33:0x5e341d,7);
   gem(0,dy+.18,.118,.021,.017,gold);
   gem(0,dy+.18,.125,.013,.011,dye.main);
   for(const s of [-1,1])for(let i=0;i<3;i++)orb(s*(.032+.014*i),dy+.18,.115-.006*i,.005,.005,.005,gold,7,4);
   return
  }
  const brim=sku==='beachgirl'||sku==='sun'?.238:.211;
  bands([[.161,.104,.118],[.16,brim,brim*.941],[.17,brim,brim*.941],[.172,.106,.119],[.223,.092,.106],[.249,.071,.088],[.257,.044,.061],[.259,0,0]].map(([y,w,d])=>[dy+y,w,d,0,-.008]),
    j=>j===2?shade(c,pearl,.37):c,36,1,([x,y,z],a,j)=>[x,y+(j===1||j===2?.012*sin(a*3)+.009*cos(2*a):0),z]);
  for(const k of [.76,.864,.957])cord(Array.from({length:49},(_,j)=>{
   const a=tau*j/48;
   return [k*brim*sin(a),dy+.172+(.012*sin(a*3)+.009*cos(2*a))*(k-.47)*1.91,k*brim*.941*cos(a)-.008]
  }),.0024,shade(c,dye.dark,.27),5);
  for(let j=0;j<3;j++)cord(circle(.174+j*.008,.108-.003*j,.119-.003*j,-.007),.005,j===1?dye.main:dye.dark,6);
  cord(circle(.219,.095,.109,-.007),.002,shade(c,pearl,.41),5);
  if(sku==='beachgirl'){
   flower(b,[.079,dy+.212,.074],.72,.039,dye.main);
   flower(b,[.044,dy+.193,.109],.45,.023,pearl,5,.52)
  }
 }
}
// Mannequins are immutable, single-draw objects. Their proportions follow
// the in-game body and only the selected pieces are colored.
export function display17(sku,color){
 const b=loom(),c=palette(sku,color),items=Object.hasOwn(styles,sku)?styles[sku]:{};
 if(items.back){pack(b,sku,c);const bag=b.show();bag.name='City N Surf · '+sku;return bag}
 const china=0x2f8dcca,under=0x2b2c1c5,head=1.537;
 const {bands,cushion,cord,orb,gem}=b;
 const {top,bottom,shoes,hat,glasses}=items;
 const shirt=top?(sku==='farmer'?pearl:c.top):under,pant=bottom?c.bottom:under;
 const princess=sku==='princess',girl=sku==='beachgirl',farm=sku==='farmer',jacket=top==='jacket',hood=top==='hoodie';
 const skirt=bottom==='skirt'||bottom==='longskirt';
 const tee=top==='tee'||!top,tank=top==='tank'||girl,long=jacket||hood||princess;
 const bottomEdge=girl?1.121:1,neck=1.471,hem=princess?.241:skirt?.565:bottom==='shorts'||!bottom?.686:.147;
 const roll=long?.01:0;
 bands([[1.38,.088,.075],[1.544,.057,.061],[1.608,.055,.065]],china);
 const headStart=b.mark();
 bands([[1.526,.024,.061,0,.019],[1.546,.048,.069,0,.018],[1.565,.062,.081,0,.008],[1.613,.081,.097,0,.003],[1.647,.087,.101],[1.72,.087,.099],[1.77,.064,.076],[1.79,.035,.048],[1.795,0,0]],china,24,.82);
 if(hat)millinery(b,sku,c,head);
 // Glazed busts. Shape the hair in overlapping locks, with a swept
 // part at the temple and a turned head on the featured looks.
 const hair=princess?0x673031:girl?0xba612f:farm?0x713e2c:0x222136;
 const shadeHair=shade(hair,0xf3986a,.31);
 const shades=glasses||girl||jacket;
 for(const s of [-1,1]){
  orb(s*.087,1.616,.001,.014,.026,.017,china);
  if(girl||princess){
   orb(s*.09,1.596,.009,.0075,.009,.0075,gold,8,5);
   gem(s*.09,1.58,.009,.0065,.013,c.main);
  }
  if(!shades){
   cord([[.021*s,1.659,.101],[.038*s,1.665,.095],[.055*s,1.66,.083]],.0033,hair,6);
   cord([[.023*s,1.635,.099],[.035*s,1.63,.095],[.049*s,1.633,.088],[.056*s,1.64,.078]],.003,0x562934,6)
  }
 }
 orb(0,1.612,.098,.009,.014,.008,0xe5b591,10,6);
 cord([[-.019,1.585,.093],[-.004,1.577,.097],[.011,1.578,.097],[.02,1.584,.093]],.0034,0xb6564a,6);
 if(hat){
  const locks=princess||girl;
  bands([[1.562,.069,.06,0,-.036],[1.628,.092,.084,0,-.02],[1.69,.094,.108,0,-.007],
   [1.731,.086,.099,0,-.007],[1.772,.067,.08,0,-.007],[1.791,.037,.051],[1.799,0,0]],hair,30,1,
   ([x,y,z],a,j)=>[x,y+max(0,cos(a+.15))**2*(j===0?.155:j===1?.1:j===2?.044:0),z]);
  const count=locks?13:8;
  for(let i=0;i<count;i++){
   const a=(i/(count-1)-.5)*3.24,s=sin(a),f=cos(a),p=max(0,abs(s)-.62);
   const hue=i%3?hair:shadeHair;
   const length=locks?(princess?.305:.239)+.071*sin(i*2.59):.109;
   const path=[[.083*s,1.719,-.098*f],[.091*s,1.659,-.108*f],[.088*s,1.627,-.101*f]];
   if(locks)for(let j=1;j<=5;j++){
    const t=j/5;
    path.push([.092*s*(1+.46*t)+.013*sin(9*t+i),1.627-length*t,-.101*f-.089*t+p*.28*t+.009*sin(8*t+i)])
   }
   cord(path,locks?.027:.012,hue,8,locks?.02:.014);
   if(locks)cord(path.map(([x,y,z])=>[x+.017*s,y,z-.013*f]),.005,shadeHair,5)
  }
  if(princess)for(let j=0;j<5;j++)cord([[-.018,1.729,.094],[-.047,1.69-j*.004,.089],[-.076,1.673-j*.007,.065],[-.087,1.609-j*.009,.026]],.013,j===2?shadeHair:hair,8)
 }
 if(shades)for(const s of [-1,1]){
  cushion(s*.043,1.642,.098,.079,.053,.023,girl?gold:c.dark);
  cushion(s*.043,1.642,.105,.066,.042,.02,0x132239,.64);
  cord([[s*.079,1.645,.105],[s*.092,1.65,.006],[s*.088,1.628,-.035]],.005,c.main)
 }
 if(shades)cushion(0,1.647,.105,.055,.008,.008,girl?gold:c.dark);
 const turn=girl?-.14:farm?.108:princess?.103:jacket?-.098:0;
 b.shape(headStart,(x,y,z)=>[x*cos(turn)+z*sin(turn),y,z*cos(turn)-x*sin(turn)]);
 if(girl)bands([[.958,.162,.109],[1.11,.141,.098],[1.172,.145,.094]],china,20);
 bands([[bottomEdge-.02,.164,.11],[bottomEdge-.016,girl?.161:.198,.136],[bottomEdge+.01,girl?.165:.195,.135],
  [1.138,.158+roll,.115],[1.293,.175+roll,.122],[1.337,.18+roll,.132],[1.395,.185+roll,.128],[1.437,tank?.151:.173,.104],
  [1.467,tank?.121:.131,.093],[neck,.075,.067],[neck-.011,.051,.052]],(j)=>j===1&&top||j===9&&top?c.contrast:shirt,36,1,([x,y,z],a,j)=>{
   const fold=(j<7?.0047:.002)*sin(a*9+8*y)+.003*sin(a*6-16*y);
   return [x+fold*sin(a),y+.004*sin(3*a),z+fold*cos(a)]
  });
 if(girl||princess||farm||jacket){
  for(let i=0;i<3;i++)bands([[1.454+i*.009,.103,.091],[1.468+i*.009,.102,.09]],i%2?c.main:(jacket||princess?gold:c.contrast),28,1,([x,y,z],a)=>[x,y-.037*max(0,cos(a))**4,z+.02*max(0,cos(a))]);
  if(girl||princess){
   for(const s of [-1,1])cord([[s*.062,1.464,.063],[s*.076,1.431,.095],[s*.044,1.391,.129],[0,1.371,.14]],.003,gold,6);
   gem(0,1.366,.142,.012,.019,princess?0x55e8ff:pearl)
  }
 }
 if(!skirt)bands([[.864,.112,.094],[.871,.172,.111],[.917,.192,.127],[.96,.194,.131],[.98,.187,.128],[1.008,.176,.116],[1.026,.157,.113]],pant);
 if(skirt){
  const w=princess?.344:.251,d=princess?.281:.177;
  bands([[hem,w*.976,d*.972],[hem+.009,w,d],[hem+.029,w-.003,d-.004],[hem+.039,w-.003,d-.004],[.74,.214,.146],[.908,.187,.135],[1.015,.177,.116]],j=>j===1||j===2?(princess?gold:c.light):pant,48,1,([x,y,z],a)=>[x*(1+.057*cos(12*a)),y,z*(1+.064*cos(12*a))]);
  if(princess)for(let j=0;j<8;j++)cord(Array.from({length:13},(_,i)=>{
   const a=(j+i/12)*tau/8,t=sin(i/12*PI);
   return [( .3+.034*t)*sin(a),.484-.12*t,(.247+.029*t)*cos(a)]
  }),.0043,pearl,5)
 }
 for(const s of [-1,1]){
  const legStart=b.mark(),at=s*.112;
  if(hem>.24||!bottom)bands([[.075,.04,.045,at],[.233,.048,.056,at],[.346,.059,.063,at],[.475,.054,.062,at],[.603,.071,.077,at],[.731,.082,.094,.103*s],[.862,.089,.098,.1*s]],china,12);
  if(!skirt)bands([[hem,.057,.062,at],[hem+.008,hem>.4?.094:.079,hem>.4?.102:.079,at],[hem+.032,hem>.4?.094:.079,hem>.4?.102:.079,at],
    ...hem<.5?[[.329,.086,.079,at],[.505,.083,.085,at],[.539,.084,.083,at],[.566,.086,.091,at],[.732,.093,.101,.105*s]]:[],
    [.818,.101,.116,.1*s],[.875,.102,.119,.094*s],[.894,.099,.113,.092*s],[.937,.085,.107,.091*s]],j=>bottom&&j===1?c.light:pant,20,.91,([x,y,z],a)=>[x+.002*sin(8*a+y*18),y+.005*sin(3*a),z+.003*sin(5*a+y*20)]);
  if(farm||jacket)for(const t of [-1,1]){
   cord([[s*.19,.155,t*.018],[s*.197,.349,t*.018],[s*.196,.512,t*.018],[s*.2,.574,t*.018],[s*.198,.72,t*.018],[s*.197,.855,t*.018],[s*.177,.963,t*.018]],farm?.0028:.007,jacket?c.main:c.light,5)
  }
  const sole=jacket?pearl:farm?0x46281b:shoes?c.dark:under;
  cushion(at,.019,.049,.14,.038,.263,sole,.58);
  if(shoes==='sandals'){
   orb(at,.066,.055,.063,.039,.116,china);
   cord([[at-.067,.028,.015],[at-.038,.095,.08],[at,.109,.119],[at+.038,.095,.08],[at+.067,.028,.015]],.012,c.main);
   cord([[at,.109,.119],[at,.067,.15]],.009,c.main)
  }else{
   const boot=shoes==='boots'||shoes==='hightops';
   bands([[.025,.071,.13,at,.048],[.055,.071,.126,at,.047],[.081,.063,.117,at,.048],[.106,.063,.079,at,.017],[boot?.179:.122,.066,.066,at],[boot?.181:.123,.041,.046,at]],shoes?c.shoes:china,16,.72)
  }
  if(shoes==='boots'||shoes==='hightops'){
   for(let j=0;j<5;j++){
    const Y=.077+j*.013,Z=.126-.013*j;
    for(const t of [-1,1]){
     cord([[at+.038*t,Y-.006,Z-.012],[at,Y+.009,Z+.005],[at-.038*t,Y+.008,Z-.019]],.0039,farm?0xffce8b:pearl,6);
     orb(at+.038*t,Y-.006,Z-.012,.006,.006,.006,farm?gold:c.dark,6,4)
    }
   }
   for(let j=0;j<2;j++)bands([[.024+.011*j,.071,.131,at,.047],[.036+.011*j,.071,.131,at,.047]],j===0?sole:farm?0xb06935:c.dark,18,.62)
  }else if(princess)gem(at,.079,.162,.014,.016,gold);
  if(girl){
   for(const h of [.733,.753])bands([[h,.101,.115,.11*s],[h+.008,.101,.115,.11*s]],c.contrast,22,.89);
   cord([[s*.19,.857,.052],[s*.146,.896,.096],[s*.12,.938,.115]],.003,c.main)
  }
  // Offset the feet and bend one knee. Rotate shoes and leg as a unit.
  b.shape(legStart,(x,y,z)=>{
   const a=(1-min(1,y/.89))**1.4;
   const stride=a*(girl?.067:princess?.032:jacket?-.071:.048)*s;
   return [x+a*s*(girl?-.024:jacket?.064:farm?.03:0)+z*a*s*.25,y,z+stride+.031*sin(a*PI)]
  });
  const armStart=b.mark();
  bands([[.893,.03,.028,s*.289,.053],[.965,.033,.032,s*.285,.039],...long?[]:[[1.041,.036,.038,s*.276,.02],[1.145,.044,.043,s*.252,.005],[1.225,.039,.044,s*.232],...tank?[[1.374,.058,.064,s*.19],[1.43,.055,.051,s*.168],[1.45,.029,.032,s*.144]]:[[1.319,.048,.051,s*.207]]]],china,12);
  orb(s*.292,.872,.057,.026,.056,.042,china,14);
  orb(s*.272,.859,.091,.014,.043,.015,china,9,5);
  for(let j=0;j<4;j++){
   const h=.035+.006*sin(j*1.52);
   orb(s*.288,.836-h,.028+.019*j,.012,h+.015,.011,china,8,5)
  }
  if(girl||princess)for(let j=0;j<3;j++)bands([[.922+j*.01,.034,.035,s*.289,.047],[.929+j*.01,.034,.035,s*.289,.047]],j===1?c.dark:gold,18);
  if(!tank)bands([...(long?[[.924,.037,.04,s*.29,.055],[.938,.046,.044,s*.29,.05],[.987,.042,.042,s*.282,.037],
   [1.114,.051,.057,s*.259,.013],[1.191,.054,.058,s*.244]]:[]),[1.258,.057,.061,s*.226],[1.278,.063,.073,s*.218],
   [1.379,.068,.078,s*.183],[1.422,.068,.073,s*.162],[1.463,.039,.047,s*.123],[1.469,0,0,s*.11]],(j)=>j===0&&top?c.contrast:jacket?c.contrast:shirt,12);
  // Change each display silhouette at the elbow, bending the hand
  // towards a pocket or extending the arm to frame the outfit.
  b.shape(armStart,(x,y,z)=>{
   const f=min(1,max(0,(1.406-y)/.467)),u=max(0,(1.17-y)/.4),v=sin(PI*f);
   const tuck=girl&&s>0||jacket&&s<0||farm&&s>0;
   const ease=tuck?.068:princess?.064:0;
   const dx=ease*v+f*(princess?.066:girl?.035:0)-u*(tuck?.148:0);
   return [x+dx*s,y+u*(tuck?.218:princess?.054:.018),z+.009*v+u*(tuck?.071:.032)]
  });
  if(hood)cord([[s*.071,1.454,.089],[s*.055,1.412,.122],[s*.029,1.318,.143],[s*.031,1.203,.129]],.006,pearl);
  if(princess)for(let j=0;j<4;j++)gem(s*(.024+j*.028),1.305+j*.021,.144-j*.008,.011,.017,gold);
  if(farm){
   cord([[s*.101,1.255,.128],[s*.116,1.344,.119],[s*.121,1.407,.11],[s*.116,1.471,.08],[s*.118,1.479,-.035],[s*.111,1.438,-.085],[s*.09,1.296,-.126],[s*.091,.995,-.137]],.022,c.main,8,.012);
   orb(.095*s,1.255,.144,.011,.011,.006,gold);
  }
 }
 if(hood)orb(0,1.391,-.093,.159,.127,.078,c.main);
 if(jacket){
  if(sku==='hipcity'){
   const rear=[[.094,1.178,-.099],[.094,1.206,-.096],[.094,1.268,-.101],[.094,1.351,-.11],[0,1.228,-.125]];
   for(const s of [-1,1]){
    const path=rear.map(([x,y,z])=>[s*x,y,z]);
    cord(path,.013,pearl,8);
    cord(path.map(([x,y,z])=>[x,y,z-.011]),.004,gold,6)
   }
  }
  bands([[.988,.052,.013,0,.135],[1.14,.054,.014,0,.114],[1.302,.053,.014,0,.124],[1.368,.055,.015,0,.129],[1.394,.056,.014,0,.126],[1.451,.062,.013,0,.106],[1.467,.063,.013,0,.092]],c.contrast,18,.51);
  for(const s of [-1,1]){
   cord([[s*.089,1.032,.121],[s*.142,1.134,.07]],.008,c.contrast);
   cord([[s*.106,1.457,.062],[s*.126,1.408,.106],[s*.057,1.38,.129],[s*.109,1.446,.074]],.014,c.light);
   cord([[s*.102,1.092,.11],[s*.146,1.158,.068]],.004,gold)
  }
  bands([[.98,.181,.125],[.987,.205,.141],[.994,.206,.142],[1.002,.204,.141],[1.013,.202,.139]],j=>[c.dark,c.dark,pearl,c.dark,c.main][j],26);
  cord([[0,.998,.149],[0,1.14,.128],[0,1.307,.14],[0,1.368,.145],[0,1.394,.142],[0,1.451,.121]],.004,gold);
  for(let j=0;j<4;j++)orb(-.024,1.064+.079*j,[.144,.124,.129,.14][j],.007,.007,.005,gold,8,4);
 }
 if(hood){
  cord([[-.119,1.455,-.052],[-.078,1.463,.081],[0,1.429,.119],[.078,1.463,.081],[.119,1.455,-.052]],.022,c.light);
  bands([[1.014,.104,.013,0,.117],[1.061,.098,.014,0,.114],[1.14,.061,.012,0,.112],[1.146,.061,.014,0,.112]],j=>j===3?c.light:c.main,16,.37)
 }
 if(tank&&!girl)bands([[1.066,.177,.127],[1.08,.173,.126]],c.contrast);
 if(girl){
  for(const h of [1.226,1.248])bands([[h,.176,.128],[h+.007,.176,.128]],c.contrast,40,1,([x,y,z])=>[x,y-.009*sin(x*44.),z]);
  bands([[.965,.194,.134],[.977,.195,.136],[.987,.191,.136],[1.006,.186,.126],[1.011,.183,.123]],j=>j%2?c.light:c.main,28);
  for(const s of [-1,1]){
   cord([[s*.006,.989,.136],[s*.031,1.003,.138],[s*.051,.989,.135],[s*.029,.977,.141],[0,.987,.139],[s*.022,.945,.136],[s*.032,.93,.131]],.005,pearl);
   for(let j=0;j<6;j++){
    const a=tau*j/6;
    orb(.119*s+.017*sin(a),1.288+.017*cos(a),.099,.009,.012,.008,pearl,7,4)
   }
   orb(.119*s,1.288,.106,.012,.012,.009,gold,8,5)
  }
 }
 if(bottom==='shorts'&&!girl)for(const s of [-1,1])for(const h of [.735,.753])bands([[h,.096,.108,.111*s],[h+.008,.096,.108,.111*s]],c.contrast,14,.91);
 if(farm||bottom==='jeans')for(const s of [-1,1])cord([[.036*s,.939,-.121],[.049*s,.872,-.117],[.096*s,.854,-.119],[.137*s,.871,-.109],[.143*s,.928,-.099]],.002,c.light,5);
 if(farm){
  bands([[.979,.117,.015,0,.126],[1.027,.118,.016,0,.13],[1.138,.116,.017,0,.121],[1.258,.115,.015,0,.125],[1.269,.116,.016,0,.124],[1.271,0,0,0,.12]],
   j=>j===4?c.light:c.main,24,.36);
  cushion(0,1.147,.139,.126,.104,.014,c.dark);
  cushion(0,1.153,.146,.116,.093,.013,c.main);
  for(const s of [-1,1]){
   cord([[s*.11,1.25,.143],[s*.11,1.017,.143],[s*.16,.979,.074]],.0028,c.light,5);
   cord([[s*.053,1.189,.153],[s*.053,1.123,.153],[0,1.106,.153]],.002,c.light,5);
   for(let j=0;j<3;j++)orb(s*.093,1.24-j*.083,.141,.006,.006,.005,gold,8,4)
  }
  cushion(0,1.169,.153,.049,.021,.009,0x965136)
 }
 if(tee&&top&&!farm||hood||jacket){
  const x=jacket?.109:0;
  orb(x,1.324,.108,.044,.044,.011,c.light);
  for(let i=0;i<3;i++)cushion(x-.022+i*.022,1.32,.119,.016,.04+i%2*.024,.01,c.dark);
  orb(x,1.297,.119,.05,.007,.006,c.contrast)
 }
 if(princess){
  gem(0,1.306,.144,.028,.041,c.light);
  for(let j=0;j<3;j++)bands([[.271+j*.036,.342-j*.01,.281-j*.009],[.278+j*.036,.343-j*.01,.282-j*.009]],
   j===1?gold:c.light,56,1,([x,y,z],a)=>[x*(1+.057*cos(12*a)),y+.011*cos(8*a),z*(1+.064*cos(12*a))]);
  for(let j=0;j<12;j++){
   const a=j*tau/12;
   cord([[.202*sin(a),.992,.143*cos(a)],[.231*sin(a),.74,.159*cos(a)],[.277*sin(a),.534,.214*cos(a)],
    [.305*sin(a),.431,.25*cos(a)]],.004,c.light,6);
   orb(.305*sin(a),.431,.25*cos(a),.011,.011,.011,gold,7,4)
  }
  bands([[.978,.209,.142],[1.025,.204,.143],[1.032,.198,.142]],gold,32)
 }
 const root=b.show();root.name='City N Surf · '+sku;return root
}
// Skull and styled hair are already authored in Head-local coordinates.
// Measure just the hatband, excluding loose locks, ponytails and ears.
// Head scale, height and animation still come from the live socket.
const headBands33=new WeakMap();
function headBand33(parts){
 let width=.081,rear=.101,front=.092;
 for(const {slot,A} of parts){
  if(slot!=='face/skull'&&slot!=='hair')continue;
  let span=headBands33.get(A);
  if(!span){
   const v=A.pos;
   let x=0,back=0,z=0;
   for(let i=0;i<v.length;i+=3){
    if(v[i+1]<.149||v[i+1]>.184||v[i+2]<-.145)continue;
    if(abs(v[i+2])<.061)x=max(x,abs(v[i]));
    if(abs(v[i])<.067){back=max(back,-v[i+2]);z=max(z,v[i+2])}
   }
   span=[x,back,z];headBands33.set(A,span)
  }
  width=max(width,span[0]);rear=max(rear,span[1]);front=max(front,span[2])
 }
 const clamp=n=>max(.91,min(1.13,n));
 return {size:[clamp((width+.011)/.101),1,clamp((rear+front+.026)/.24)],
  pos:[0,0,max(-.012,min(.007,(front-rear)*.5+.007))]}
}

// Attachments sit on Spine2. Near the bottom of a harness or a long
// pendant, the garment instead blends toward Spine1. Follow that profile
// in socket coordinates rather than warping the underlying garment cache.
function accessoryFit33(cfg,withPack){
 const base=cfg.fit10;
 if(!base)return;
 const axis=(key,i)=>cfg.b[key][i]*cfg.sex[key][i];
 const width33=axis('Spine2',0),depth33=axis('Spine2',1);
 const wx=axis('Spine1',0)/width33-1,wz=axis('Spine1',1)/depth33-1;
 const sample=fn=>(x,y,floor)=>{
  const blend=min(1,max(0,-y/.144));
  return max(floor,fn(x/(1+blend*wx),y,0)*(1+blend*wz))
 };
 return {width33,depth33,withPack,front:sample(base.front),rear:sample(base.rear)}
}
// Built lazily only for an equipped charm on a player without a pack.
// Keep the socket IDs and the fit independent of any one shop's SKUs.
export function shoulderRig42(cfg){
 const fit=accessoryFit33(cfg,true),b=loom();
 if(!fit)return null;
 pack(b,'mini',palette('mini','#394e64'),fit,{strapsOnly42:true});
 return {clips:fit.lowerClips42,webbing:b.show()}
}
// Headwear has a rigid local mesh. Keep only its bind data and palette,
// never a bone matrix, avatar-specific size or GPU resource. The LRU
// bounds memory while browsing custom dyes. Straps are fitted per torso.
const caps34=new Map();
function cap34(sku,p,dye){
 const key=sku+':'+dye.main;
 let A=caps34.get(key);
 if(A)caps34.delete(key);
 else{
  const b=loom();
  if(p?.accessory36)hat36(b,p,dye,millinery);else if(p?.custom35)capKnit35(b,p,dye);else if(p)hats26(b,p,dye,millinery);else millinery(b,sku,dye);
  A=b.piece('hat',sku,'Head').A;
  if(caps34.size>=18)caps34.delete(caps34.keys().next().value)
 }
 caps34.set(key,A);
 return {slot:'hat',k:'city/'+sku,A,t:[[1,1,1],[1,1,1]],e:{bone:'Head',twoSided:true},shine:.12}
}
// Resolve bundle shells before the draping pass, independently of the
// order of accessories in the purchase or wardrobe response.
export function fitBundle41(cfg,look){
 const piece=look.cityPieces17?.top,item=piece&&entry[piece.sku];
 if(item?.bundle36)dress36(cfg,{...item,color:css(piece.dye.main)},look)
}
export function fit17(cfg,look){
 const picked=look.cityPieces17;if(!picked)return;
 const fit=picked.neck||picked.back?accessoryFit33(cfg,!!picked.back):null;
 for(const [slot,{sku,dye,cut}] of Object.entries(picked)){
  const item34={...entry[sku],part34:slot,cut:entry[sku].cut||cut,color:css(dye.main)};
  if(slot==='keychain')continue; // Inserted by the fitted pack, independent of equipment order.
  if(item34.bundle36)continue;
  const rgb=k=>[((k>>16)&255)/255,((k>>8)&255)/255,(k&255)/255];
  const cloth={id:designs[sku],slot:numbers[slot],color:rgb(dye.main),trim:rgb(dye.contrast)};
  if(slot==='back'||slot==='hat'||slot==='neck'||slot==='glasses'&&entry[sku].custom35){
   const p=newCity26[sku];
   let item;
   if(slot==='hat')item=cap34(sku,p,dye);
   else if(slot==='glasses'){const b=loom();(p.accessory36?eyewear36:shades35)(b,p,dye);item=b.piece(slot,sku,'Head')}
   else{
    const b=loom();
    if(slot==='neck')garland26(b,p,dye,fit);
    else pack(b,p?.cut||sku,dye,fit,p,picked.keychain&&{
     ...picked.keychain,put(charm){cfg.parts=cfg.parts.filter(x=>x.slot!=='keychain');cfg.parts.push(charm)}
    });
    item=b.piece(slot,sku,'Spine2')
   }
   if(slot==='back')cfg.lowerClips42=fit?.lowerClips42;
   item.item34=item34;
   if(slot==='neck')item.draped10=true;
   else if(p&&!p.custom35&&slot!=='back'&&p.cut!=='flora')item.city17=cloth;
   if(slot==='hat'){
    Object.assign(item.e,headBand33(cfg.parts));
    if(p?.cut==='beanie'||p?.cut==='pom'){
     // Seat the folded rib just above the frame of sunglasses.
     item.e.pos[1]-=p.edition35==='dock'?.019:.011
    }
   }
   cfg.parts=cfg.parts.filter(x=>x.slot!==slot);cfg.parts.push(item)
  }else{
   const x=cfg.parts.find(x=>x.slot===slot);
   if(!x)continue;
   x.item34=item34;
   x.t[0]=rgb(dye[slot]);
   if(entry[sku].cloth36||x.e.accent!=='skin')x.t[1]=rgb(dye.contrast);
   if(slot==='shoes'&&item34.accessory36)fitShoes36(loom,x,item34,cfg.skin);
   else if(designs[sku])x.city17=cloth;
  }
 }
}

// One shared variant for the articulated garments. Prints live in metre
// coordinates on the unposed cloth, so no stripe swims as a joint bends.
export const printCode17=`
#ifdef CITY17
uniform vec2 cityCode;
uniform vec3 cityColor,cityContrast;
float band17(float x,float w){ return 1.-smoothstep(w,w+.0018,abs(x)); }
float tile17(vec2 p,vec2 radius){return band17(p.x,radius.x)*band17(p.y,radius.y);}
${textiles26}
vec3 cityFabric17(vec3 color,vec3 q){
 float id=cityCode.x,slot=cityCode.y;
 if(id>=32.)return print26(color,q,id,slot>=5.?color:cityColor);
 float x=abs(q.x),y=q.y,front=step(.034,q.z);
 vec3 ink=cityColor,trim=cityContrast;
 vec3 gold=vec3(1.,.8,.38),light=mix(ink,vec3(1.),.59),shadow=mix(ink,vec3(.03,.09,.17),.49);
 float tone=.94+.06*sin(y*141.+7.*q.z);
 if(slot==1.){
  if(id==1.||id==3.||id==4.||id==20.){
   bool varsity=id==3.||id==20.;
   vec2 p=q.xy-vec2(varsity?.09:0.,1.321);
   float m=step(.04,q.z);
   if(varsity){
    color=mix(color,trim*tone,smoothstep(.181,.214,x));
    color=mix(color,gold,front*band17(x,.0028)*step(y,1.38));
    for(int i=0;i<4;i++){
     color=mix(color,gold,front*band17(length(q.xy-vec2(.016,1.034+float(i)*.085)),.0055));
    }
   }
   if(id==20.){
    // Satin M and gold laurels on the back of the Metro varsity.
    vec2 h=vec2(x,y-1.275);
    float rear=step(q.z,-.045);
    float arch=h.y+.047-1.35*h.x;
    float patchM=max(band17(h.x-.094,.014)*band17(h.y,.096),band17(arch,.021)*step(h.x,.098));
    float seal=band17(length(h)-.147,.006);
    color=mix(color,gold,rear*seal);
    color=mix(color,trim,rear*patchM);
    color=mix(color,gold,rear*band17(arch,.004)*step(h.x,.098));
    color=mix(color,gold,max(band17(y-1.015,.004),band17(y-1.033,.004))*smoothstep(.213,.253,x));
   }
   // Skyline and sun over a longboard, with two parallel wake lines.
   color=mix(color,light,m*band17(length(p),.049));
   vec2 t=p+vec2(0.,.017);
   float print17=max(tile17(t-vec2(-.022,.015),vec2(.009,.015)),max(tile17(t-vec2(0.,.026),vec2(.01,.026)),tile17(t-vec2(.021,.019),vec2(.008,.019))));
   color=mix(color,shadow,m*print17);
   color=mix(color,trim,m*band17(length((t+vec2(0.,.004))*vec2(.17,1.)),.008));
   color=mix(color,trim,m*band17(t.y+.019,.0014)*band17(t.x,.026));
   color=mix(color,trim,.9*max(band17(y-.984,.003),band17(y-.996,.002))*step(x,.19));
  }else if(id==2.){
   color*=.974+.026*sin(316.*q.x+89.*q.z);
   color=mix(color,trim,.89*band17(y-1.073,.008));
  }else if(id==17.){
   float v=y-1.301-.62*x;
   float hem=max(band17(v,.004),band17(v-.024,.003));
   color=mix(color,gold,.93*front*hem);
   color=mix(color,light,front*band17(x+.68*abs(y-1.32),.021));
   color=mix(color,trim,front*band17(length(vec2(fract(18.*x)-.5,17.*(v-.013))),.105));
   color=mix(color,gold,band17(y-1.013,.017));
   float gem=x+.6*abs(y-1.32);
   color=mix(color,gold,front*band17(gem-.023,.003));
   color=mix(color,vec3(.36,.89,.99),front*band17(gem,.017));
   color=mix(color,gold,front*band17(abs(v-.013)-.019,.0015));
  }else if(id==18.){
   // The bib, pockets, shoulder straps and rivets share skin weights
   // with the torso so there is no second shirt bending against them.
   float u=x-.104-.084*(y-1.235);
   float overall=max(band17(u,.019),step(y,1.281)*step(x,.122));
   overall=max(overall,step(y,1.036));
   vec3 cotton=vec3(.99,.934,.81)*(.86+.14*step(0.,sin(114.*y)*sin(111.*x)));
   color=mix(cotton,ink*tone,overall);
   float edge=front*tile17(vec2(x,y-1.156),vec2(.072,.059));
   color=mix(color,shadow,edge);
   color=mix(color,ink,front*tile17(vec2(x,y-1.156),vec2(.068,.055)));
   color=mix(color,gold,front*band17(length(vec2(u,y-1.253)),.0095));
   color=mix(color,light,band17(abs(u)-.013,.0016)*step(1.281,y));
  }else if(id==19.){
   float v=y+.014*sin(q.x*44.);
   color=mix(color,trim,max(band17(v-1.237,.007),band17(v-1.258,.004)));
   vec2 flower=vec2(x-.112,y-1.31);
   float radius=.023+.007*cos(6.*atan(flower.y,flower.x+.00001));
   color=mix(color,trim,front*edge26(length(flower)-radius,.002));
   color=mix(color,gold,front*band17(length(flower),.009));
  }
 }else if(slot==2.){
  if(id==17.||id==7.){
   float a=atan(q.z,q.x);
   color*=.95+.062*cos(16.*a);
   color=mix(color,id==17.?gold:light,band17(y-(id==17.?.236:.575),.012));
   if(id==17.){
    float scallop=y-.399-.059*cos(8.*a);
    color=mix(color,gold,band17(scallop,.004));
    color=mix(color,trim,band17(scallop+.021,.003));
    float flute=abs(sin(6.*a));
    color=mix(color,light,.84*band17(flute,.057)*step(.435,y));
    color=mix(color,gold,band17(length(vec2(flute*.046,y-.435)),.009));
    color=mix(color,trim,band17(y-.283,.003));
   }
  }else if(id==5.||id==19.){
   color=mix(color,trim,max(band17(y-.692,.014),band17(y-.728,.005)));
  }else if(id==20.){
   color=mix(color,ink,band17(q.z-.016,.026)*smoothstep(.14,.17,x));
   color=mix(color,trim,band17(q.z-.004,.003)*smoothstep(.14,.17,x));
  }else{
   color*=.964+.042*sin(659.*y+283.*x);
   color=mix(color,light,.43*band17(y-.167,.021));
  }
 }else if(slot==3.&&id==17.){
  // Gilt rim and crystal inset of each pointed shoe.
  color=mix(color,gold,band17(y-.028,.004));
  float inset=abs(x-.123)+.86*abs(y-.067);
  color=mix(color,gold,step(.125,q.z)*band17(inset,.02));
  color=mix(color,vec3(.43,.91,1.),step(.125,q.z)*band17(inset,.012));
 }else if(slot==3.&&id==20.){
  color=mix(color,trim,step(y,.036));
 }
 return color;
}
#endif
`;
export {loom,millinery,palette};

// Display the actual dye, print and accessory geometry on product cards,
// receipts and the interactive turntable, without making a character rig.
export function display26(p,color,standard){
 if(p.frame126)return seasideOptics126(T,p,color||p.color);
 if(p.bundle36)return display36(p,color);
 const {slot,area26:area,cut,design}=p,d=palette(p.sku,color),b=loom();
 const root=new T.Group();
 root.name='City N Surf / '+p.name;
 function add(model,y=0,z=0){
  root.add(model);
  if(slot==='neck'||slot==='back'||cut==='flora'||p.custom35)return;
  model.traverse(obj=>{
   if(!obj.isMesh)return;
   obj.material.customProgramCacheKey=()=> 'city-swatch-26';
   obj.userData.swatch33={y,z,design:code26(p),rgb:new T.Color(d.main).convertLinearToSRGB()};
   obj.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
     printOffset:{value:new T.Vector3(0,y,z)},printDesign:{value:code26(p)},
     printColor:{value:new T.Color(d.main).convertLinearToSRGB()}
    });
    shader.vertexShader='attribute float dye34; varying float printLock34; varying vec3 lay26; uniform vec3 printOffset;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nlay26=position+printOffset; printLock34=dye34;');
    shader.fragmentShader='varying float printLock34; varying vec3 lay26; uniform float printDesign; uniform vec3 printColor;\n'+textiles26+
     shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 dye26=sRGBTransferOETF(vec4(diffuseColor.rgb,1.)).rgb;
      vec3 pattern26=print26(dye26,lay26,printDesign,printDesign>=144.&&printDesign<176.?dye26:printColor);
      if(printLock34<.5)diffuseColor.rgb=sRGBTransferEOTF(vec4(pattern26,1.)).rgb;`)
   }
  })
 }
 if(p.accessory36&&slot!=='back'){
  if(slot==='hat'){add(tailorHat(T,{...p,color:color||p.color},false,false,true));return root}
  else if(slot==='glasses')eyewear36(b,p,d);
  else if(slot==='shoes')shoes36(b,p,d);
  else if(slot==='keychain')tag36(b,p,d);
  add(b.show());return root
 }
 if(p.cloth36){add(standard('range36',color,p));return root}
 if(area==='wetsuit'){add(standard('wetsuit35',color,p));return root}
 if(slot==='hat'||slot==='neck'||slot==='back'||slot==='glasses'&&p.custom35){
  if(slot==='glasses')shades35(b,p,d);
  else if(slot==='hat'&&p.custom35)capKnit35(b,p,d);
  else if(slot==='hat')hats26(b,p,d,millinery);
  else if(slot==='neck')garland26(b,p,d);
  else pack(b,p.cut,d,undefined,p);
  add(b.show(),0,slot==='back'?.183:0)
 }else if(slot==='shoes'){
  add(standard(cut==='sandals'?'flips':cut==='slides'?'slides':'sneakers',color,p))
 }else if(slot==='bottom'){
  const key=area==='shorts'?'shorts':area==='skirts'?'skirt':'jeans';
  const lower=standard(key,color,p);
  if(cut==='longskirt')lower.scale.y=1.86;
  if(cut==='miniskirt')lower.scale.y=.77;
  if(cut==='bball')lower.scale.y=1.21;
  add(lower,key==='shorts'?.652:key==='skirt'?.581:.17)
 }else{
  const outer=area==='outer'||cut==='hoodie'||cut==='sweater'||cut==='flannel';
  const shirt=standard(outer?cut==='hoodie'?'hoodie':'jacket':cut==='tank'?'tank':'tee',color,p);
  add(shirt,.862);
  if(slot==='set'){
   const skirt=standard('skirt',color,p);
   skirt.scale.set(1.09,[2,6,9,13].includes(design)?1.93:1.25,1.16);
   skirt.position.y=.097-.421*skirt.scale.y;
   add(skirt,.58)
  }
 }
 return root
}
