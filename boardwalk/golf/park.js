import {beacon} from './beacon149.js'
import {wreck} from './wreck149.js'
import {soil,walks,staircase,gardens,rockLevel} from './terraces146.js'
import {creek} from './promenade145.js'
import {plantCourse,borderJobs,leafDetails} from './planting149.js'
import {river,animateCreek,weatherStone} from './river.js'
import {T,group,bake,grain,sin,rng,dispose} from './craft.js';
import {greens,center,level} from './holes.js';
import {green,shrub,rock,clubhouse} from './garden.js';
import {obstacles} from './attractions.js';

// The winding walks pinch these three shoulders. Each bed uses the wider
// patch of soil on the same side. Plant heights are relative to the lane.
const vergeBeds={
 1:{side:1,stone:[5.43,-.038,1.46],plants:[[4.48,-.058,1.59],[4.78,-.062,1.22],[6.015,-.066,1.8],[6.18,-.067,1.31]]},
 7:{side:-1,stone:[2.09,-.039,-2.02],plants:[[1.13,-.056,-1.51],[1.35,-.059,-2.02],[2.77,-.067,-2.05],[3.05,-.071,-2.53]]},
 17:{side:-1,stone:[5.30,-.049,-2.22],plants:[[4.72,-.064,-2.19],[5.11,-.068,-2.79],[5.88,-.071,-1.98],[6.14,-.074,-2.41]]}
}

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
  river(outer,tile('wood'),chunk);chunk();yield
  wreck(outer,tile);chunk();yield
  beacon(outer,tile);chunk();yield

  yield* plantCourse(outer,tile,chunk);chunk();yield
  clubhouse(outer,tile('wood'));bake(outer)
 }
 function build(h){
  if(holes[h.id])return;
  if(h.id===1){
   const grain=tile("rough").map
   weatherStone(grounds,grain)
   leafDetails(grounds,grain)
  }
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
   const bed=vergeBeds[h.id]
   if(bed?.side===s){
    for(const [j,point] of bed.plants.entries())shrub(k,...point,.568+.49*random(),j===1)
    rock(k,...bed.stone,.34,h.id)
    continue
   }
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
 jobs.push(...(prebuilt?prebuilt.map(fn=>()=>fn(grounds,tile)):[groundStep]))
 if(world){
  const garden=borderJobs(grounds,lite)
  function foliage(){if(!garden.next().done)jobs.unshift(foliage)}
  jobs.push(foliage)
 }
 jobs.push(...greens.map(h=>()=>build(h)))
 function drain(){while(jobs.length)jobs.shift()()}
 if(!progressive)drain()
 return {root,holes,mats,sources,drain,tick(t,near=0,active=0,phase=t){
   if(jobs.length&&near<82)jobs.shift()();
   root.visible=near<125;
   if(root.visible){time=t;for(let fn of fx)fn(phase);}
 },dispose(){grounds.traverse(o=>{if(o.isInstancedMesh)o.dispose()});dispose(root)}}
}
