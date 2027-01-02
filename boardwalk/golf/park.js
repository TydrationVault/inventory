import {soil,walks,staircase,gardens,rockLevel} from './terraces146.js'
import {grade} from './promenade145.js'
import {alleys,rows,creek,bank,laneWalk,walkAxis,aisleAxis} from './promenade145.js'
import {river,animateCreek,weatherStone} from './river.js'
import {T,group,mesh,mat,surface,bake,grain,panel,cedar,bulb,walnut,beam,cos,sin,V,sweep,contour,rng,dispose} from './craft.js';
import {greens,center,level} from './holes.js';
import {green,shrub,palm,rock,lantern,clubhouse} from './garden.js';
import {obstacles} from './attractions.js';

export function createPark(scene,{world=false,progressive=false,lite=false,prebuilt=null}={}){
 const random=rng(5641);
 const root=group(scene);root.name='Shipwreck Shores';
 if(world){root.rotation.y=Math.PI/2;root.position.set(center[0],0,center[1])}
 const mats={},fx=[],holes=[],grounds=group(root),jobs=[];let outer=grounds;
 const tile=k=>{
  if(mats[k])return mats[k]
  if(k==='pool')return mats[k]=new T.MeshStandardMaterial({color:0x218b93,metalness:.24,roughness:.18,side:T.DoubleSide})
  const m=mats[k]=grain(k)
  m.userData.paving144=true
  if(m.map){
   m.bumpMap=m.map;m.bumpScale={wood:.005,stone:.009,turf:.002,rough:.012,sand:.003}[k]||.003
   // An albedo map by itself makes dark grass reflect like glass.
   m.roughnessMap=m.map;m.roughness=k==='wood'?.76:1
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
     'float roughnessFactor = roughness * (.81+.18*texture2D(roughnessMap,vRoughnessMapUv).g);')
   }
  }
  return m
 };
 let time=0;
 function* ground(){
  const chunk=()=>{bake(outer);return outer=group(grounds)};outer=group(grounds)
  soil(outer,tile);chunk();yield
  walks(outer,tile);staircase(outer,tile);chunk();yield
  gardens(outer,chunk);chunk();yield
  for(let side of [-1,1])for(let z of [-25.11,-2.77,2.76,25.09]){
   const posts=[7.93,14.24,20.7,27.01,33.5,39.46].map(x=>x*side)
   const base=group(outer,0,grade(side*6))
   for(let i=0;i<posts.length;i++){
    const x=posts[i]
    const [X,Z]=[x,z]
    const safe=greens.every(h=>{const [u,v]=h.inv(X,Z);return !h.enclose(u,v)&&Math.hypot(u-h.sign[0],v-h.sign[1])>.68})
    if(!safe)continue
    beam(base,cedar,[x,0,z],[x,3.82,z],.066,.046,12)
    contour(base,'#be9753:metal',x,3.77,z,[[0,.062],[.053,.077],[.081,.038],[.115,0]],14)
    if(i===0)continue
    const left=posts[i-1]
    if(!greens.every(h=>{const [u,v]=h.inv(left,z);return !h.enclose(u,v)&&Math.hypot(u-h.sign[0],v-h.sign[1])>.68}))continue
    let cord=[]
    for(let j=0;j<=18;j++){
     let t=j/18,y=3.758-.49*sin(t*Math.PI),X=left+(x-left)*t;cord.push([X,y,z])
     if(j%2===1)contour(base,bulb,X,y-.116,z,[[0,0],[.025,.041],[.054,.046],[.079,.029],[.106,.014]],9)
    }
    sweep(base,walnut,cord,.0095,24,5)
   }
   chunk();yield
  }
  const seat=(x,z,angle=0)=>{
   const q=group(outer,x,-.01,z,angle);
   for(let i=0;i<5;i++)panel(q,cedar,0,.445,-.221+.11*i,2.12,.055,.103);
   for(let i=0;i<3;i++)panel(q,cedar,0,.635+.124*i,-.27-.025*i,2.12,.115,.053)
   for(let i of [-.79,.79]){for(let j of [-.22,.2])beam(q,'#21343a',[i,.01,j],[i,.45,j*.87],.041);
    beam(q,'#273035',[i,.04,-.17],[i,1,-.36],.035)}
  };
  river(outer,tile('wood'),chunk);chunk();yield
  // Rope-edged planted islands. Leave the tee, the footway and both sides
  // of every bridge clear. All planting follows the actual final lane outline.
  for(const h of greens){
   for(let side of [-1,1]){
    const [x,,z]=h.pos(h.run*.5,h.line(h.run*.5)+side*3.14)
    // Leave both shoulders free along the entire bent path, including the outer stones.
    let d=Math.min(.91,Math.abs(z-creek(x))-bank(x)-.51)
    for(let k=-3;k<=3;k+=.5){
     const u=x+k*cos(h.a),v=z+k*sin(h.a)
     for(const row of rows)d=Math.min(d,Math.abs(walkAxis(u,row)-v)-1.07)
     for(const cross of alleys)d=Math.min(d,Math.abs(aisleAxis(cross,v)-u)-1.08)
    }
    if(d<.25)continue
    const bed=group(outer,x,h.tier+.026,z,-h.a)
    const mound=surface(bed,tile('rough'),8,64,(u,v)=>{
     const a=v*6.283,R=1+.08*sin(a*3+.7)
     return [R*3.02*u*cos(a),.207*(1-u*u),R*d*u*sin(a),u*cos(a),u*sin(a)]
    })
    mound.userData.survey='floor'
    // Fit roots and stone seats against the triangulated bed before batching.
    const soil=(x,z)=>{
     const v=mound.geometry.attributes.position.array,t=mound.geometry.index.array
     for(let i=0;i<t.length;i+=3){
      const j=3*t[i],k=3*t[i+1],r=3*t[i+2]
      const a=v[k]-v[j],b=v[k+2]-v[j+2],c=v[r]-v[j],d=v[r+2]-v[j+2],det=a*d-b*c
      if(!det)continue
      const u=((x-v[j])*d-(z-v[j+2])*c)/det,w=((z-v[j+2])*a-(x-v[j])*b)/det
      if(u>=0&&w>=0&&u+w<=1)return v[j+1]*(1-u-w)+v[k+1]*u+v[r+1]*w
     }
     return 0
    }
    for(let i=0;i<12;i++){
     const t=(i-5.5)/6
     const a=2.69*t,b=.36*d*cos(i*2.4);shrub(bed,a,soil(a,b),b,.67+random()*.68,i%4===1)
    }
    if((h.id+side+2)%3===0&&d>.45){
     const size=.97+.38*random()
     if(![1,2,3,14,15,16].includes(h.id))palm(group(outer,0,h.tier),x,z,size)
    }
    for(let j=0;j<6;j++){const a=(j-2.5)*.86,b=d*side*(.68-.049*(j-2.5)**2);rock(bed,a,soil(a,b),b,.119+random()*.139,j)}
   }
   chunk();yield
  }
  for(let z of [-6.94,11.88,22.07])seat(-39.23,z,-Math.PI/2)
  for(let z of [-19.46,-10.31,10.31,19.46]){
   let plt=outer;outer=group(plt,0,3.24);seat(38.65,z,-Math.PI/2);outer=plt
  }
  clubhouse(outer,tile('wood'));bake(outer)
 }
 function build(h){
  if(holes[h.id])return;
  if(h.id===1)weatherStone(grounds,tile("rough").map)
  const p=group(root,h.X,h.tier+level,h.Z,-h.a),k=group(p,-h.run/2,0,0);p.name=h.name;
  holes[h.id]=p;
  const prepared=prebuilt?.lanes?.get(h.id)
  if(prepared){for(let make of prepared.base)make(k,tile)}
  else {for(const name of ['turf','wood','rough','stone','sand','pool'])tile(name);green(k,h,mats,fx)}
  const dyn=group(p,-h.run/2,0,0);dyn.name="Attraction";
  if(prepared?.model.length){for(let make of prepared.model)make(dyn,tile);return}
  obstacles(dyn,h,fx,tile('wood'));
  if(![5,7,11,13,14,15,16,17].includes(h.id))bake(dyn)
  else {
   // Moving parts stay in their own frame even when the rest is consolidated.
   const movers=[]
   dyn.traverse(o=>{if(o.userData.motion)movers.push(o)})
   for(const a of movers){bake(a);a.traverse(o=>{if(o.isMesh)o.userData.skip=true})}
   bake(dyn)
  }
  if(prepared)return;
  for(let s of [-1,1]){
   const x=h.run*(s===1?.22:.68),z=h.line(x)+s*(h.width(x)+.49);
   for(let j=0;j<4;j++){
    const X=x+(j-1.5)*.373,Z=h.line(X)+s*(h.width(X)+.56+.084*sin(j))
    shrub(k,X,-.052,Z,.568+.49*random(),j===1)
   }
   rock(k,x,-.034,z,.34,h.id);
  }
  bake(k)
 }
 animateCreek(grounds,fx)
 // Emitters share the transforms used by the attractors and by the water mesh.
 const sources=[]
 function sound(hole,kind,x,y,z){
  const h=greens[hole-1]
  const [X,Y,Z]=h?h.pos(x,z,y):[x,y,z]
  sources.push({hole,kind,x:X,y:Y,z:Z})
 }
 for(const h of greens){
  const o=h.offset||0
  if(h.rotor)sound(h.id,'turn',h.rotor.x,h.rotor.H,h.rotor.z)
  if(h.spill&&h.id!==11&&h.id!==15)sound(h.id,'surf',h.spill+.2,.01,h.end[1])
  if(h.id===7)sound(7,'surf',o+3,.19,.35)
  if(h.id===11)sound(11,'falls',o+2.84,.45,-1.65)
  if(h.id===13)sound(13,'embers',o+3,.85,.52)
  if(h.id===14)sound(14,'turn',o+3,3.1,.57)
  if(h.id===16)sound(16,'surf',o+2.82,.12,.83)
  if(h.id===17)sound(17,'rig',o+3.06,1.36,-.81)
 }
 for(let x=-39;x<=45;x+=2)sound(0,'stream',x,rockLevel(x,creek(x))+.081,creek(x))
 for(let x of [-1,42])sound(0,'falls',x,rockLevel(x,creek(x))+.28,creek(x))
 const surfaceWork=ground();
 function groundStep(){if(!surfaceWork.next().done)jobs.unshift(groundStep)}
 jobs.push(...(prebuilt?prebuilt.map(fn=>()=>fn(grounds,tile)):[groundStep]),...greens.map(h=>()=>build(h)));
 function drain(){while(jobs.length)jobs.shift()()}
 if(!progressive)drain()
 return {root,holes,mats,sources,drain,tick(t,near=0,active=0,phase=t){
   if(jobs.length&&near<82)jobs.shift()();
   root.visible=near<125;
   if(root.visible){time=t;for(let fn of fx)fn(phase);}
 },dispose:()=>dispose(root)}
}
