import {instrument158} from './mounts158.js';
// Original game GLBs, including the set stones and individual dial details.
// Request only equipped pieces. Do not hold up the character or room while
// waiting for an accessory, and never change an item's ownership or slot.
import {GLTFLoader} from '../gltf34.js';
import {rigidSocket} from './socket-fit.js';
import {buildState} from './builds.js';

const watches=new Set(['gold','silver','diamond','sport','smart','black']);
const bracelets=new Set(['gold','silver','beads','bangles','band']);
const designers=new Map([
 ['Rose Gold Watch',['rose-gold-watch','P072',320]],
 ['Eternal Diamond Watch',['eternal-diamond-watch','P150',644]],
 ['Steel Tide Watch',['steel-tide-watch','N115',320]],
 ["Golden Captain's Watch",['golden-captains-watch','P120',384]],
 ['Sea Glass Bracelet',['sea-glass-bracelet','N090']],
 ['Golden Lion Cuff',['golden-lion-cuff','P098']]
]);
const valid=v=>/^#[a-f0-9]{6}$/i.test(v);
const castings=new Map([
 ['Pearl Drops',['N016','earrings','8397a2e0e3f6ffffe8']],
 ['Low Tide Hourglass',['N081','watch','a06135fdcf74eafff8']],
 ['Lunch Break Dial',['N082','watch','423151c0cae1fcf8e9']],
 ['Summer Camp Braid',['N013','bracelet','1b7b77f86f63ffd351']],
 ['Lap Timer',['N046','watch','182a34f79525c6f4ff']],
 ['Pier Clock Watch',['N047','watch','573b2bfbd996fff9e7']],
 ['Sunny Side Watch',['N048','watch','d2602dffbc24fff9e0']],
 ['Beach Glass Mosaic',['N055','bracelet','989faa2fc29f55d8f9']],
 ['Glowstick Corsage',['P017','bracelet','56146dfd56cdffe458']],
 ['Mini Golf Bangle',['P018','bracelet','146c43c4ff4cff4048']],
 ['Disco Shrimp Drops',['P019','earrings','6d224bff7769fff4be']],
 ['Moonlit Maracas',['P020','earrings','39308459f5ecfe7bdc']],
 ['Last Call Chronograph',['P063','watch','02364693e65bf3ff71']],
 ['Lucky Seven Watch',['P064','watch','7b0d28ff8b33fff35b']],
 ['Twin Tide Pools',['P080','earrings','05567474fcf3fc9d47']]
]);
export function ownedSetting(slot,profile,wear,items){
 const legacy=instrument158(slot,wear?.[slot]);
 if(legacy&&!items.some(i=>i?.slot===slot))return {sku:legacy,watch:slot==='watch',slot,legacy158:true};
 const row=castings.get(wear?.[slot]);
 if(!row||row[1]!==slot||items.some(i=>i?.slot===slot))return;
 const [sku,,palette]=row,dye=sku[0]==='P'&&profile?.vaultDyes21?.[sku];
 return {sku,palette,watch:slot==='watch',slot,dye:valid(dye)?dye:null}
}
function choose(slot,profile,wear,items){
 if(items.some(i=>i?.slot===slot))return;
 const key=profile?.[slot],watch=slot==='watch';
 const name=wear?.[slot];
 if(name){
  const row=designers.get(name);
  if(!row)return ownedSetting(slot,profile,wear,items);
  if(watch!==!!row[2])return;
  const [id,sku,face]=row,dye=sku.startsWith('P')&&profile?.vaultDyes21?.[sku];
  return {file:'premium/'+id,sku,face,dye:valid(dye)?dye:null,watch}
 }
 if(!(watch?watches:bracelets).has(key))return;
 const attr=key==='sport'||key==='band'||key==='beads'?'accent':key==='bangles'?'jewelColor':'';
 const tint=profile?.[attr];
 return {file:slot+'/'+key,sku:slot+'/'+key,watch,face:watch?32:0,tint:valid(tint)?tint:null}
}
export function wristChannels(profile){
 const left=profile?.wrist!=='right',wear=profile?.wear||{},items=profile?.city17||[];
 const watch=choose('watch',profile,wear,items),bracelet=choose('bracelet',profile,wear,items);
 if(!watch&&!bracelet)return;
 const bands=[0,0];
 if(watch)bands[+!left]=.054;
 if(bracelet)bands[+left]=bracelet.sku==='P098'?.062:bracelet.sku==='P018'||bracelet.sku==='P017'?.054:bracelet.sku==='bracelet/beads'?.038:.045;
 return bands
}
const cache=new Map();
async function load(file){
 const url=new URL('../../avatar3d/'+file+'.glb',import.meta.url);
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),14000);
 try{
  const response=await fetch(url.href,{signal:abort.signal});
  if(!response.ok)throw Error(file+': HTTP '+response.status);
  const model=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'');
  const src=model.scene.getObjectByProperty('isMesh',true);
  if(!src?.geometry?.attributes.position||!src.material?.map){
   src?.geometry?.dispose();src?.material?.dispose();
   throw Error('Incomplete '+file)
  }
  return src
 }finally{clearTimeout(timer)}
}
function acquire(file){
 let e=cache.get(file);
 if(!e){
  e={count:0};
  e.asset=load(file);
  cache.set(file,e);
  e.asset.catch(()=>{if(cache.get(file)===e)cache.delete(file)})
 }
 clearTimeout(e.timer);e.count++;
 return {asset:e.asset,release(){
  if(--e.count)return;
  e.timer=setTimeout(()=>{
   if(e.count||cache.get(file)!==e)return;
   cache.delete(file);
   e.asset.then(src=>{src.geometry.dispose();src.material.map.dispose();src.material.dispose()},()=>{})
  },2500)
 }}
}
function finish(T,src,row){
 const sporty=row.sku==='watch/sport'||row.sku==='bracelet/band';
 const metal=sporty?.09:row.sku==='watch/smart'||row.sku==='watch/diamond'?.24:.45;
 const mat=new T.MeshStandardMaterial({map:src.material.map,metalness:metal,roughness:sporty?.53:.24,side:T.DoubleSide});
 if(row.tint||row.dye){
  const ink=new T.Color(row.dye||row.tint);
  mat.customProgramCacheKey=()=>row.dye?'wrist/dyed':'wrist/tint';
  mat.onBeforeCompile=shader=>{
   shader.uniforms.wristDye={value:ink};
   shader.fragmentShader='uniform vec3 wristDye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {
     vec3 c=diffuseColor.rgb;
     ${row.dye?`float trim=smoothstep(.25,.91,max(c.r,max(c.g,c.b)));
       float luma=dot(c,vec3(.26,.59,.15));
       diffuseColor.rgb=mix(wristDye*(.64+1.3*luma)+vec3(.022*luma),c,.72*trim);`:
       `float dye=smoothstep(.34,.79,min(c.r,min(c.g,c.b)));
       diffuseColor.rgb=mix(c,c*wristDye,dye);`}
    }`);
  }
 }
 return mat
}
// The native character has a fused cuff. Use the selected skin pigment
// between the original hand and the newly raised edge of the sleeve.
// Keep this material private to the current wearer, including the editor.
function stockSkin(T,man,bones,female,profile){
 const channels=wristChannels(profile);
 if(man.geometry.attributes.cuffPigment||!channels)return;
 const sk=man.skeleton,src=man.material,mat=src.clone();
 const planes=['Left','Right'].map((side,i)=>{
  if(!channels[i])return [0,0,0,-1];
  const local=k=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(bones[side+k])].clone().invert());
  const wrist=local('Hand'),d=local('ForeArm').sub(wrist).normalize();
  return [d.x,d.y,d.z,-d.dot(wrist)]
 });
 const key=src.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/stockBand/'+Number(female);
 mat.onBeforeCompile=function(s,r){
  src.onBeforeCompile.call(this,s,r);
  s.uniforms.wristPlane108={value:new Float32Array(planes.flat())};
  s.uniforms.channel108={value:new Float32Array(channels)};
  s.vertexShader='varying vec3 wristPoint108;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwristPoint108=position;');
  s.fragmentShader='uniform vec4 wristPlane108[2];uniform vec2 channel108;varying vec3 wristPoint108;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   vec3 plain108=normal;
   #include <normal_fragment_maps>
   if(abs(wristPoint108.x)>${female?'.265':'.33'}){
    bool left=wristPoint108.x>0.;
    float h=dot(left?wristPlane108[0]:wristPlane108[1],vec4(wristPoint108,1.));
    float end=left?channel108.x:channel108.y;
    if(end>.001)end=max(end,${female?'.082':'.051'});
    float strip=step(.001,end)*smoothstep(-.030,-.012,h)*(1.-smoothstep(end-.001,end+.001,h));
    vec3 skin=${female?'vec3(.913,.474,.31)':'vec3(.865,.346,.211)'};
    ${s.uniforms.tintSkin705?'skin=mix(skin,tintSkin705.rgb,tintSkin705.a);':''}
    diffuseColor.rgb=mix(diffuseColor.rgb,skin,strip);
    normal=normalize(mix(normal,plain108,strip));
    roughnessFactor=mix(roughnessFactor,.81,strip);metalnessFactor*=1.-strip;
   }
  `)
 };
 man.material=mat;
 return ()=>{if(man.material===mat)man.material=src;mat.dispose()}
}

// Keep the twelve original stones rigid and evenly sized on each wrist.
function beads(p,src,rx,rz){
 // The twelve GLB beads share an octagonal equator. Match the actual
 // facets on the wrist ellipse, keeping the inner clearance at both axes.
 const chord=(x,z)=>Math.max(x,z)+(Math.SQRT2-1)*Math.min(x,z);
 let r=.18*(rx+rz),u=Math.PI/6,v=Math.PI/3;
 // Solve the three contacts in one quadrant only when the fit changes.
 for(let i=0;i<10;i++){
  const w=rx+r,d=rz+r;
  const x=w*Math.sin(u),z=d*Math.cos(u),X=w*Math.sin(v),Z=d*Math.cos(v);
  const first=chord(x,d-z),last=chord(w-X,Z);
  const mean=(first+chord(X-x,z-Z)+last)/3;
  u+=(mean-first)/w;v-=(mean-last)/d;r=mean*.5
 }
 const scale=r/.0134,wide=rx+r,deep=rz+r;
 const half=[0,u,v,Math.PI/2,Math.PI-v,Math.PI-u];
 for(let n=0;n<12;n++){
  const a=n*Math.PI/6,t=half[n%6]+(n<6?0:Math.PI);
  const x=wide*Math.sin(t)-scale*.0467*Math.sin(a);
  const z=deep*Math.cos(t)-scale*.0467*Math.cos(a);
  for(let i=n*26;i<n*26+26;i++)p.setXYZ(i,x+scale*src.getX(i),scale*src.getY(i),z+scale*src.getZ(i))
 }
}
function links(p,raw,row,rx,rz,scale){
 if(row.sku==='bracelet/beads')return beads(p,raw,rx,rz);
 const fancy=row.file.startsWith('premium/');
 const lion=row.sku==='P098',captain=row.sku==='P120',silver=row.sku==='bracelet/silver';
 const face=row.face||(lion?520:silver?144:p.count);
 const r=row.sku==='bracelet/gold'?.035:row.sku==='bracelet/bangles'?.038:
    silver||row.watch&&fancy?.0405:row.sku==='N090'?.040:lion?.042:.043;
 const back=lion?.043:silver?.043:captain?.0395:fancy?.0335:.0347;
 const links=row.sku==='watch/gold'||row.sku==='watch/silver';
 // Keep each faceted insert rigid around its own seat on the band. The
 // Sea Glass setting alternates 136- and 120-vertex assemblies.
 function setting(i,a,b,c,turn,unit,seat){
  p.setXYZ(i,a*unit+(rx-seat*unit)*Math.sin(turn),b*unit,c*unit+(rz-seat*unit)*Math.cos(turn))
 }
 for(let i=0;i<p.count;i++){
  const a=raw.getX(i),b=raw.getY(i),c=raw.getZ(i);
  if(row.sku==='N090'&&i>=200){
   // Keep the ten cut stones rigid, including their individual bezels.
   // The first 200 vertices are two continuous retaining rails.
   const pair=i-200,turn=(2*Math.floor(pair/256)+Number(pair%256>=136))*Math.PI/5;
   const scaleStone=.98*Math.PI*(rx+rz)/10/.0274;
   setting(i,a,b,c,turn,scaleStone,.0398)
  }else if(lion&&i>=352&&i<520){
   setting(i,a,b,c,(2+Math.floor((i-352)/24))*Math.PI/5,scale,.042)
  }else if(row.sku==='P150'&&i>=32&&i<face&&(i-32)%68>=16){
   setting(i,a,b,c,(2+Math.floor((i-32)/68))*Math.PI/6,scale,.0405)
  }else if(i<face||links&&i>=192&&i<288){
   const d=Math.max(.001,Math.hypot(a,c));
   const h=row.sku==='bracelet/band'?.0014+(d-.0445-.086*b)*scale:
    row.watch&&i<32&&!captain?.00135+.010*b:(d-r)*scale;
   p.setXYZ(i,a*(rx+h)/d,b*scale,c*(rz+h)/d)
  }else p.setXYZ(i,a*scale,b*scale,rz+.001+(c-back)*scale)
 }
}
function attach(T,man,bones,female,row,side,src,cast){
 const sk=man.skeleton,bind=buildState(man),parent=bones[side+'ForeArm'];
 const local=k=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(bones[side+k])].clone().invert());
 const base=local('Hand'),y=local('ForeArm').sub(base).normalize();
 const x=local('HandIndex1').sub(local('HandPinky1')),z=new T.Vector3().crossVectors(x,y).normalize();
 if(z.z>0)z.negate();
 x.crossVectors(y,z).normalize();
 const raw=src?.geometry.attributes.position,g=cast?.g||src.geometry.clone();
 const mesh=new T.Mesh(g,cast?.m||finish(T,src,row));
 mesh.name=row.sku;mesh.userData.sku=row.sku;
 mesh.matrixAutoUpdate=false;
 const pose=new T.Matrix4(),relative=new T.Matrix4(),rigid=new T.Matrix4();
 // Intersect the actual exposed wrist triangles with the band plane.
 // Keep just nearby edge references. The arm, sleeve opening and skin
 // share a bind frame even when a top supplies its own bare forearm.
 const ring=[],tmp=new T.Vector3(),pt=new T.Vector3();
 const surface=man.parent.getObjectByName('SleeveSkin')||man;
 const attr=surface.geometry.attributes.position,I=surface.geometry.index?.array;
 const height=i=>tmp.fromBufferAttribute(attr,i).sub(base).dot(y)-.025;
 if(I)for(let i=0;i<I.length;i+=3){
  if(Math.abs(attr.getX(I[i])-base.x)>.125)continue;
  for(let k=0;k<3;k++){
   const a=I[i+k],b=I[i+(k+1)%3];
   if(Math.min(Math.abs(height(a)),Math.abs(height(b)))<.045)ring.push(a,b)
  }
 }
 function measure(center,rx,rz){
  let left=0,right=0,front=0,back=0,n=0;
  for(let i=0;i<ring.length;i+=2){
   const a=ring[i],b=ring[i+1],da=height(a),db=height(b);
   if(da*db>0||Math.abs(db-da)<1e-7)continue;
   pt.fromBufferAttribute(attr,a).lerp(tmp.fromBufferAttribute(attr,b),da/(da-db)).sub(center);
   if(pt.lengthSq()>.0026)continue;
   const u=pt.dot(x),v=pt.dot(z);
   left=Math.min(left,u);right=Math.max(right,u);
   back=Math.min(back,v);front=Math.max(front,v);n++
  }
  if(n<5)return [rx,rz];
  const limit=(v,r)=>Math.min(r*1.14,Math.max(r*.92,v));
  center.addScaledVector(x,T.MathUtils.clamp((left+right)*.5,-.003,.003));
  center.addScaledVector(z,T.MathUtils.clamp((front+back)*.5,-.003,.003));
  return [limit((right-left)*.51,rx),limit((front-back)*.51,rz)]
 }
 let version=-1;
 function size(){
  const v=bind?.version||0;if(v===version)return;version=v;
  const across=(female?.004:.00155)*(side==='Right'?-1:1);
  const center=base.clone().addScaledVector(y,.025).addScaledVector(x,across);
  const cx=center.clone().addScaledVector(x,female?.0235:.028);
  const cz=center.clone().addScaledVector(z,female?.019:.0215);
  bind?.map(cx);bind?.map(cz);bind?.map(center);
  const beads=row.sku==='bracelet/beads';
  const [width,depth]=measure(center,cx.distanceTo(center),cz.distanceTo(center));
  const rx=width+(beads?.0006:.00165),rz=depth+(beads?.0006:.00155);
  pose.makeBasis(x,y,z).setPosition(center).premultiply(sk.boneInverses[sk.bones.indexOf(parent)]);
  if(cast){cast.reshape(rx,rz);return}
  const p=g.attributes.position;
  links(p,raw,row,rx,rz,female?.60:.676);
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 // Transport only the rotation and translation from the forearm. Undo
 // parent shear and nonuniform bone scale in actor space, retaining the
 // same uniform stature as the rest of the player. No finger or wrist
 // animation is touched, including while gripping a vehicle or swimming.
 function update(step){
  size();cast?.update(step);
  relative.copy(man.matrixWorld).invert().multiply(parent.matrixWorld);
  rigidSocket(rigid.multiplyMatrices(relative,pose));
  mesh.matrix.copy(relative).invert().multiply(rigid);mesh.matrixWorldNeedsUpdate=true
 }
 parent.add(mesh);update();
 return {update,mesh,dispose(){mesh.removeFromParent();mesh.material.dispose();g.dispose()}}
}
export function wristwear(T,man,bones,female,profile,wear,items,forge,far){
 const watch=choose('watch',profile,wear,items),strap=choose('bracelet',profile,wear,items);
 if(!watch&&!strap)return;
 const reset=stockSkin(T,man,bones,female,profile);
 const left=profile.wrist!=='right',bands=[];
 let closed=false;
 for(const row of [watch,strap]){
  if(!row)continue;
  const side=left===row.watch?'Left':'Right',entry={};
  bands.push(entry);
  if(row.palette||row.legacy158){
   entry.band=attach(T,man,bones,female,row,side,null,forge.fittedJewel(T,row,female,far));
   continue
  }
  function attempt(n){
   const handle=entry.handle=acquire(row.file);
   handle.asset.then(src=>{
    if(closed)return;
    entry.band=attach(T,man,bones,female,row,side,src)
   }).catch(error=>{
    if(closed)return;
    console.warn('[Boardwalk] Retrying '+row.file,error);
    handle.release();entry.handle=null;
    entry.timer=setTimeout(()=>attempt(n+1),Math.min(20000,750*2**n))
   })
  }
  attempt(0)
 }
 return {
  update(step){for(const e of bands)if(e.band){e.band.mesh.visible=!man.parent?.userData?.diveKit;e.band.update(step)}},
  dispose(){closed=true;reset?.();for(const e of bands){clearTimeout(e.timer);e.band?.dispose();e.handle?.release()}}
 }
}

export {acquire as acquireJewelry,finish as jewelryFinish};
