// Static parts are batched once per building. Positions stay relative to
// the existing station origins. No dynamics, pickup or collision data here.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial,PointLight} from './coast-pbr.js';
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
 const atlas=coastAtlas(),finishes=new Map(),fixtures=[],batches=[];
 const lamps=Array.from({length:2},()=>{
  const light=new PointLight(0xffbc70,0,4,2);
  light.name='Coastal lantern';scene.add(light);return light
 });
 function surface(key){
  if(finishes.has(key))return finishes.get(key);
  const [kind,tint]=key.split(':'),uv=atlas.tiles.get(kind);
  if(!uv||!/^#[a-f0-9]{6}$/i.test(tint))throw Error('Unknown finish '+key);
  const {r,g,b}=new T.Color(tint);
  const s={uv,r:Math.round(r*65535),g:Math.round(g*65535),b:Math.round(b*65535),kind};
  finishes.set(key,s);return s
 }
 function build(name,x=0,y=0,z=0){
  const group=new T.Group();group.position.set(x,y,z);group.name=name;
  const xyz=[],norm=[],rgb=[],tex=[],indices=[],fine=[];
  let out=indices;
  const put=(p,n,s,u,v)=>{
   xyz.push(...p);
   for(let i=0;i<3;i++)norm.push(Math.round(127*n[i]));
   rgb.push(s.r,s.g,s.b);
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
   const s=surface(m),spin=rotate(rx,ry,rz);
   const v=[];
   for(let i=0;i<8;i++){
    const [a,b,c]=spin(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2);
    v.push([x+a,y+b,z+c])
   }
   out=Math.max(w,h,d)<.19?fine:indices;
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
   out=Math.max(r,R)<.035&&h<.48?fine:indices;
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
   const s={uv:atlas.sign(text,bg,ink),r:65535,g:65535,b:65535,kind:'sign'};
   const p=(dx,dy)=>[x+dx*w*cos(ry)/2,y+dy*h/2,z-dx*w*sin(ry)/2];
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1),s)
  }
  function light(u,v,w,power=3,range=4){
   fixtures.push({x:x+u,y:y+v,z:z+w,power,range})
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(norm),3,true));
   geo.setAttribute('uv',new T.BufferAttribute(new Uint16Array(tex),2,true));
   geo.setAttribute('color',new T.BufferAttribute(new Uint16Array(rgb),3,true));
   geo.setIndex(indices.concat(fine));geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,atlas.material);
   mesh.name=name+' • joinery';mesh.castShadow=mesh.receiveShadow=true;
   group.add(mesh);scene.add(group);
   batches.push({geo,center:geo.boundingSphere.center.clone().add(group.position),radius:geo.boundingSphere.radius,major:indices.length,full:geo.index.count});
   return group
  }
  return {box,tube,torus,ball,light,sign,finish,
   tri:(a,b,c,m)=>face(a,b,c,null,surface(m)),
   quad:(a,b,c,d,m)=>face(a,b,c,d,surface(m))}
 }
 // Two fixed light slots avoid a program variant for each visible booth.
 // Only nearby lanterns illuminate their surroundings. The whole row keeps
 // its emissive bulbs. Directional shadows are shared with the existing sun.
 let previousTime=0;
 function tick(cam,night,lightMode,shadowPass){
  const t=performance.now(),blend=Math.min(1,(t-previousTime)/125);
  previousTime=t;
  atlas.material.emissiveIntensity=.19+1.32*night;
  let a=Infinity,b=Infinity,first=null,second=null;
  for(const f of fixtures){
   const d=(cam.x-f.x)**2+(cam.y-f.y)**2+(cam.z-f.z)**2;
   if(d<a){second=first;b=a;first=f;a=d}
   else if(d<b){second=f;b=d}
  }
  // A corner already illuminating the scene retains its slot. Only fade a
  // lamp out if its fixture leaves the nearest pair.
  if(lamps[0].userData.fixture===second||lamps[1].userData.fixture===first){
   [first,second]=[second,first];[a,b]=[b,a]
  }
  for(let i=0;i<2;i++){
   const f=i?second:first,d=i?b:a,l=lamps[i];
   if(l.userData.fixture!==f&&l.intensity>.04){
    l.intensity*=1-blend;continue
   }
   if(f){
    l.position.set(f.x,f.y,f.z);l.distance=f.range;
    l.userData.fixture=f;
    const target=(.025+night)*f.power*Math.max(0,Math.min(1,(22-Math.sqrt(d))/9));
    l.intensity+=(target-l.intensity)*blend
   }else l.intensity=0
  }
  for(const {geo,center,radius,major,full} of batches){
   const far=!shadowPass&&center.distanceToSquared(cam)>(radius+(lightMode?16:28))**2;
   geo.setDrawRange(0,far?major:full)
  }
 }
 signal?.addEventListener('abort',()=>{
  for(const l of lamps){l.removeFromParent();l.dispose()}
  for(const {geo} of batches)geo.dispose();
  atlas.dispose()
 },{once:true});
 return {build,Standard:MeshStandardMaterial,tick,signal}
}
