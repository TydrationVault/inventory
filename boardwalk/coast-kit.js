// Static parts are batched once per building. Positions stay relative to
// the existing station origins. No dynamics, pickup or collision data here.
import * as T from './three.js?v=18a1fb25';
import * as THREE from './coast-instances.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {coastAtlas} from './coast-atlas.js';

const tau=Math.PI*2, cos=Math.cos,sin=Math.sin;
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=v=>Math.hypot(...v);
const unit=v=>{const n=len(v);return n?[v[0]/n,v[1]/n,v[2]/n]:[0,1,0]};
const offset=(a,b,r)=>[a[0]+r*b[0],a[1]+r*b[1],a[2]+r*b[2]];
function rotate(a,b,c){
 const X=cos(a),x=sin(a),Y=cos(b),y=sin(b),Z=cos(c),z=sin(c);
 return (p,q,r)=>{
  const i=Z*p-z*q,j=z*p+Z*q,k=Y*r-y*i;
  return [Y*i+y*r,X*j-x*k,x*j+X*k]
 }
}

export function coastalKit(scene,signal){
 const atlas=coastAtlas(),finishes=new Map(),batches=[],instances=[];
 // Nonstructural boards and trim occupy a single cube instancing batch
 // per station. Each instance has its own pigment and atlas rectangle.
 const trim=atlas.material.clone();
 trim.name='Instanced coastal trim';
 trim.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 coastTile;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec2 st=coastTile.xy+coastTile.zw*uv;
   vMapUv=st;vBumpMapUv=st;vRoughnessMapUv=st;
   vMetalnessMapUv=st;vEmissiveMapUv=st;
  `)
 };
 const transform=new T.Group();
 function instance(group,name,geo,material,items,boxes=false){
  const mesh=new THREE.InstancedMesh(geo,material,items.length);
  mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;
  const tile=boxes?new Float32Array(items.length*4):null;
  items.forEach(({p,r,s,finish},i)=>{
   transform.position.set(...p);transform.rotation.set(...r);
   transform.scale.set(...s);transform.updateMatrix();
   mesh.setMatrixAt(i,transform.matrix);
   if(finish){
    tile.set(finish.uv,i*4);
    mesh.setColorAt(i,new T.Color(finish.r/65535,finish.g/65535,finish.b/65535))
   }
  });
  if(tile)geo.setAttribute('coastTile',new THREE.InstancedBufferAttribute(tile,4));
  mesh.computeBoundingSphere();group.add(mesh);instances.push(mesh);
  return mesh
 }
 function surface(key){
  if(finishes.has(key))return finishes.get(key);
  const [kind,tint]=key.split(':'),uv=atlas.tiles.get(kind);
  if(!uv||!/^#[a-f0-9]{6}$/i.test(tint))throw Error('Unknown finish '+key);
  const {r,g,b}=new T.Color(tint);
  const s={uv,r:Math.round(r*65535),g:Math.round(g*65535),b:Math.round(b*65535),kind};
  finishes.set(key,s);return s
 }
 function build(name,x=0,y=0,z=0,template=false){
  const group=new T.Group();group.position.set(x,y,z);group.name=name;
  const roles34=[],xyz=[],norm=[],rgb=[],tex=[],indices=[],fine=[];
  const structure=[],boxes=[],copies=new Map();
  let out=indices,casts=null,hasPrint=false,pawShop35=false;
  function repeat(key,u,v,w,yaw,make,scale=1){
   if(template)throw Error('Nested instance '+key);
   if(!copies.has(key)){
    const child=build(key,0,0,0,true);
    make(child);copies.set(key,{geo:child.finish(),items:[]})
   }
   copies.get(key).items.push({p:[u,v,w],r:[0,yaw,0],s:Array.isArray(scale)?scale:[scale,scale,scale]})
  }
  const put=(p,n,s,u,v)=>{
   xyz.push(...p);
   for(let i=0;i<3;i++)norm.push(Math.round(127*n[i]));
   rgb.push(s.r,s.g,s.b);
   if(template)roles34.push(s.kind==='metal'?1:s.kind==='sign'||s.kind==='glow'?2:0);
   tex.push(Math.round(65535*(s.uv[0]+s.uv[2]*u)),Math.round(65535*(s.uv[1]+s.uv[3]*v)))
  };
  function face(a,b,c,d,s){
   const left=diff(b,a),up=diff(d||c,a),raw=cross(left,up);
   if(len(raw)<1e-10){
    if(d)face(a,c,d,null,s);
    return
   }
   const n=unit(raw),i=xyz.length/3;
   const turn=(s.kind==='wood'||s.kind==='rope'||s.kind==='metal')&&len(up)>len(left);
   const swap=(i%7)/7;
   const grain=(s.kind==='wood'||s.kind==='paint')&&d;
   const bot=grain?swap*.29:0,top=grain?.69+bot:1;
   put(a,n,s,0,bot);put(b,n,s,turn?0:1,turn?top:bot);
   put(c,n,s,d?1:.5,top);out.push(i,i+1,i+2);
   if(d){
    put(d,n,s,turn?1:0,turn?bot:top);
    if(len(cross(diff(c,a),up))>1e-10)out.push(i,i+2,i+3)
   }
  }
  function box(x,y,z,w,h,d,m,rx=0,ry=0,rz=0){
   const s=surface(m);
   const major=casts!==false&&Math.max(w,h,d)>.92&&(Math.min(w,h,d)>.11||w*h*d>.42)
     &&!['glow','rope','leaf','fabric'].includes(s.kind);
   if(!template&&!major&&w>0&&h>0&&d>0){
    boxes.push({p:[x,y,z],r:[rx,ry,rz],s:[w,h,d],finish:s});return
   }
   const spin=rotate(rx,ry,rz);
   const v=[];
   for(let i=0;i<8;i++){
    const [a,b,c]=spin(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2);
    v.push([x+a,y+b,z+c])
   }
   out=major?structure:indices;
   for(const [i,j,k,l] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])
    face(v[i],v[j],v[k],v[l],s);
   out=indices
  }
  function tube(x,y,z,X,Y,Z,r,R,m,n=8){
   const p=[x,y,z],q=[X,Y,Z],axis=diff(q,p),h=len(axis);
   if(h<1e-7||Math.max(r,R)<=0)return;
   const dir=unit(axis),u=unit(cross(dir,Math.abs(dir[1])>.96?[1,0,0]:[0,1,0])),v=cross(dir,u),s=surface(m);
   const edge=a=>u.map((e,j)=>e*cos(a)+v[j]*sin(a));
   const vi=xyz.length/3;
   out=casts!==false&&Math.max(r,R)>.105&&h>1&&['wood','paint','metal'].includes(s.kind)
    ?structure:Math.max(r,R)<.035&&h<.48?fine:indices;
   for(let i=0;i<=n;i++){
    const d=edge(tau*i/n),normal=unit(offset(d,dir,(r-R)/h)),j=vi+2*i;
    put(offset(p,d,r),normal,s,0,i/n);put(offset(q,d,R),normal,s,1,i/n);
    if(i){
     if(r>0)out.push(j-2,j,j+1);
     if(R>0)out.push(j-2,j+1,j-1)
    }
   }
   for(const end of [false,true]){
    const radius=end?R:r;if(radius<=0)continue;
    const base=xyz.length/3,normal=end?dir:dir.map(e=>-e);
    for(let i=0;i<n;i++){
     const a=tau*i/n;
     put(offset(end?q:p,edge(a),radius),normal,s,.5+.5*cos(a),.5+.5*sin(a));
     if(i>=2){
      if(end)out.push(base,base+i-1,base+i);
      else out.push(base,base+i,base+i-1)
     }
    }
   }
   out=indices
  }
  function grid(s,n,k,sample,poles){
   const base=xyz.length/3;
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const [p,normal]=sample(i*tau/n,j/k);
    put(p,normal,s,i/n,j/k);
    if(i&&j){
     const r=base+j*(n+1)+i;
     if(!poles||j!==1)out.push(r-n-2,r-n-1,r);
     if(!poles||j!==k)out.push(r-n-2,r,r-1)
    }
   }
  }
  function ball(x,y,z,rx,ry,rz,m,n=10){
   out=Math.max(rx,ry,rz)<.095?fine:indices;
   grid(surface(m),n,Math.max(4,Math.round(n*.55)),(a,t)=>{
    const b=(t-.5)*Math.PI,u=cos(a)*cos(b),v=sin(b),w=-sin(a)*cos(b);
    return [[x+u*rx,y+v*ry,z+w*rz],unit([u/rx,v/ry,w/rz])]
   },true);
   out=indices
  }
  function torus(x,y,z,r,t,m,rx=0,ry=0,rz=0,n=16){
   const spin=rotate(rx,ry,rz);
   out=r<.11?fine:indices;
   grid(surface(m),n,t<.022?5:8,(a,f)=>{
    const b=f*tau,rho=r+t*cos(b);
    const [u,v,w]=spin(rho*cos(a),rho*sin(a),t*sin(b));
    return [[x+u,y+v,z+w],spin(cos(a)*cos(b),sin(a)*cos(b),sin(b))]
   },false);
   out=indices
  }
  function sign(text,x,y,z,w,h,bg,ink,ry=0){
   hasPrint=true;
   const s={uv:atlas.sign(text,bg,ink,w/h),r:65535,g:65535,b:65535,kind:'sign'};
   // Keep lettering in the distance draw range, even after tiny hardware.
   // A four millimetre reveal separates the enamel from the board face.
   out=indices;
   const p=(dx,dy)=>[x+.004*sin(ry)+dx*w*cos(ry)/2,y+dy*h/2,z+.004*cos(ry)-dx*w*sin(ry)/2];
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1),s)
  }

  function finish(fit=1){
   const geo=new T.BufferGeometry();
   if(pawShop35)geo.userData.pawShop35=true;
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
   if(template)geo.setAttribute('dye34',new T.BufferAttribute(Uint8Array.from(roles34),1));
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(norm),3,true));
   geo.setAttribute('uv',new T.BufferAttribute(new Uint16Array(tex),2,true));
   geo.setAttribute('color',new T.BufferAttribute(new Uint16Array(rgb),3,true));
   geo.setIndex(structure.concat(indices,fine));
   geo.computeBoundingSphere();
   // The lists are only needed until the geometry owns the numbers.
   const major=structure.length,part=major+indices.length;
   xyz.length=norm.length=rgb.length=tex.length=indices.length=fine.length=structure.length=0;
   if(template)return geo;
   if(geo.index.count){
    const mesh=new T.Mesh(geo,hasPrint?atlas.printed:atlas.material);
    mesh.name=name+' • joinery';mesh.receiveShadow=true;
    // Only the structural index prefix is submitted for the sun bake.
    // The colour pass can still batch structural parts with small details.
    mesh.castShadow=major>0;
    let saved;
    mesh.onBeforeShadow=()=>{saved=geo.drawRange.count;geo.setDrawRange(0,major)};
    mesh.onAfterShadow=()=>geo.setDrawRange(0,saved);
    group.add(mesh);
    batches.push({geo,center:geo.boundingSphere.center.clone().add(group.position),radius:geo.boundingSphere.radius,major:part,full:geo.index.count});
   }else geo.dispose();
   if(boxes.length){
    const cube=build('Unit board',0,0,0,true);
    cube.box(0,0,0,1,1,1,'metal:#ffffff');
    const shape=cube.finish();
    const uv=shape.attributes.uv;
    for(let i=0;i<uv.count;i++){
     const c=i%4;uv.setXY(i,c===1||c===2?1:0,c>=2?1:0)
    }
    instance(group,name+' • boards and detailing',shape,trim,boxes,true)
   }
   for(const [key,{geo:shape,items}] of copies)instance(group,key,shape,atlas.material,items);
   // Deck, rail and foliage geometry is already instanced per cell.
   // Static children need no local transform rebuild on each paint.
   if(/^(Promenade • |Pier • (sand crossing|games and fishing|compass landing)|.* • G40)/.test(name)){
    for(const child of group.children)if(child.name!=='Cobalt viewers'){
     child.updateMatrix();child.matrixAutoUpdate=false
    }
   }
   if(fit!==1)group.scale.x=fit;
   scene[Symbol.for('boardwalk.placement')]?.install(group);
   scene.add(group);return group
  }
  function panel(a,b,c,d,m){
   const s=surface(m);
   out=casts!==false&&['shingle','wood','paint','metal'].includes(s.kind)&&len(cross(diff(b,a),diff(d||c,a)))>.27?structure:indices;
   face(a,b,c,d,s);out=indices
  }
  // Accept indexed, curved surfaces from the product studio. Preserve
  // analytic normals and per-vertex finish masks in the static batches.
  function patch35(pos,nrm,col,faces,roles,uv){
   if(!template)throw Error('Display geometry outside product template');
   pawShop35=true;
   const start=xyz.length/3;
   for(let i=0;i<roles.length;i++){
    for(let k=i*3;k<i*3+3;k++){
     xyz.push(pos[k]);
     norm.push(Math.round(127*Math.max(-1,Math.min(1,nrm[k]))));
     rgb.push(Math.round(65535*Math.max(0,Math.min(1,col[k]))))
    }
    roles34.push(roles[i]);tex.push(Math.round(uv[2*i]*65535),Math.round(uv[2*i+1]*65535))
   }
   for(const j of faces)indices.push(start+j)
  }
  return {box,tube,torus,ball,sign,finish,repeat,patch35,caster:on=>{casts=on},
   tri:(a,b,c,m)=>panel(a,b,c,null,m),quad:panel}
 }
 const previous=new T.Vector3(Infinity,0,0);
 let previousLight,previousShadow;
 function tick(cam,night,lightMode,shadowPass){
  trim.emissiveIntensity=atlas.printed.emissiveIntensity=atlas.material.emissiveIntensity=.19+1.32*night;
  if(previousLight===lightMode&&previousShadow===shadowPass&&previous.distanceToSquared(cam)<.25)return;
  previous.copy(cam);previousLight=lightMode;previousShadow=shadowPass;
  for(const {geo,center,radius,major,full} of batches){
   const far=!shadowPass&&center.distanceToSquared(cam)>(radius+(lightMode?16:28))**2;
   geo.setDrawRange(0,far?major:full)
  }
 }
 signal?.addEventListener('abort',()=>{
  for(const obj of instances){obj.dispose();obj.geometry.dispose()}
  trim.dispose();
  for(const {geo} of batches)geo.dispose();
  batches.length=instances.length=0;finishes.clear();
  // Secondary wheel, house and vehicle kits borrow the world's atlas.
  // Disposing one of those kits must not invalidate the other batches.
  if(scene.isScene&&scene[Symbol.for('boardwalk.shoreKit')]?.signal===signal)atlas.dispose()
 },{once:true});
 return {build,Standard:MeshStandardMaterial,tick,signal}
}
