import {buildState} from './builds.js';

// Each range below is a station or a separate part of an original neck GLB.
// Keep its UVs, painted details and topology. Fit only the private render copy.
export function neckBasics158(T,man,f,row,src,impression,jewelryFinish){
 const bind=buildState(man),shell=man.children.find(o=>o.userData.item34&&!o.userData.shorts728);
 const g=src.geometry.clone(),p=g.attributes.position,raw=src.geometry.attributes.position;
 const idx=new T.BufferAttribute(new Uint16Array(4*p.count),4),weights=new T.BufferAttribute(new Float32Array(4*p.count),4);
 g.setAttribute('skinIndex',idx);g.setAttribute('skinWeight',weights);
 const key=row.sku.slice(5),mat=jewelryFinish(T,src,row),mesh=new T.SkinnedMesh(g,mat);
 mesh.name=mesh.userData.sku=row.sku;mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 const pearls=key==='pearls',choker=key==='choker',phones=key==='headphones',bow=key==='bowtie';
 mat.roughness=pearls?.28:choker?.45:phones?.42:.70;
 mat.metalness=pearls?.12:choker||phones?.18:.015;
 const V=(x,y,z)=>new T.Vector3(x,y,z),v=V(),q=V();
 function put(i,point,skin){
  p.setXYZ(i,point.x,point.y,point.z);
  for(let j=0;j<4;j++){
   idx.setComponent(i,j,skin[j]?.[0]||0);weights.setComponent(i,j,skin[j]?.[1]||0)
  }
 }
 function center(a,b){
  const c=V();
  for(let i=a;i<b;i++)c.add(v.fromBufferAttribute(raw,i));
  return c.divideScalar(b-a)
 }
 function mount(a,b,origin,point,s,skin){
  for(let i=a;i<b;i++)put(i,v.fromBufferAttribute(raw,i).sub(origin).multiplyScalar(s).add(point),skin)
 }
 let version=-1,source;
 function update(){
  const now=bind?.version||0;if(version===now&&source===man.geometry)return;
  version=now;source=man.geometry;
  const sample=impression(man,shell,f),crest=impression(man,shell,f,true);
  function shaped(x,y,z){const pt=V(x,y,z);bind?.map(pt);return pt}
  const throat=f?1.366:1.451,s=f?.85:.94;
  const front=shaped(0,throat,.04).y;
  const w=shaped(f?.064:.075,throat,.025).x;
  const back=shaped(0,throat,f?-.105:-.122).z;
  const rise=Math.max(front+.009,crest(w,-.028,1));
  const side=(x,z,r)=>Math.max(front+.008,crest(x,z,1)+r,z<-.024?rise+r-.011:0);
  function seat(x,y,r=2){return Math.max(.018,sample(x,y,r))}
  function depth(y,span){
   let z=0;
   for(let j=-4;j<=4;j++)z=Math.max(z,seat(span*j/4,y));
   return z
  }
  if(choker){
   // Taper the two selvedges independently and keep the clasp centered.
   const axis=shaped(0,f?1.412:1.496,f?-.018:-.027);
   const skin=sample(0,axis.y-.008,1,true);
   const width=shaped(f?.053:.068,axis.y,0).x;
   const z1=Math.max(axis.z+(f?.056:.058),sample(0,axis.y-.008,2)+.003);
   const z2=shaped(0,axis.y,f?-.080:-.097).z;
   for(let i=0;i<160;i++){
    v.fromBufferAttribute(raw,i);
    const t=v.z/.057,z=axis.z+t*(t>0?z1-axis.z:axis.z-z2);
    put(i,q.set(v.x*width/.063,axis.y+(v.y-.160)*.58-.007*t,z),skin)
   }
   mount(160,p.count,V(0,.155,.057),V(0,axis.y-.008,z1-.001),.63,skin)
  }else if(pearls){
   // Equal arc-length stations prevent bead collisions at the shoulders.
   // The 11 larger front pearls carry their original four painted glints.
   const path=[],dist=[0];
   function push(pt){
    if(path.length)dist.push(dist.at(-1)+pt.distanceTo(path.at(-1)));
    path.push(pt)
   }
   for(let j=0;j<=32;j++){
    const a=j*Math.PI/64,x=w*Math.sin(a),y=front-.078*Math.cos(a);
    push(V(x,y,seat(x,y,1)+.010))
   }
   const a=path.at(-1);
   for(let i=1;i<=24;i++){
    const t=i/24,x=w*(1+.10*t),z=a.z+(-.03-a.z)*t;
    push(V(x,Math.max(a.y+.012*t,side(x,z,.009)),z))
   }
   for(let i=1;i<=24;i++){
    const t=i*Math.PI/48,x=1.1*w*Math.cos(t),z=-.03+(back+.03)*Math.sin(t);
    push(V(x,side(x,z,.009),z))
   }
   const total=dist.at(-1),scale=Math.min(.585,total/.496);
   function bead(t){
    const d=Math.abs(t)*total,j=Math.max(1,dist.findIndex(n=>n>=d));
    const u=(d-dist[j-1])/(dist[j]-dist[j-1]||1),point=path[j-1].clone().lerp(path[j],u);
    point.x*=Math.sign(t);
    return [point,point.z<.036?crest(point.x,point.z,2,true):sample(point.x,point.y,2,true)]
   }
   for(let i=0;i<22;i++){
    const [point,skin]=bead((i>11?i-22:i)/11);
    mount(5*i,5*i+5,center(5*i,5*i+5),point,scale,skin)
   }
   let a0=110;
   for(let j=-10;j<=10;j++){
    const [point,skin]=bead(j/10.5),glint=Math.abs(j)<=5,end=a0+(glint?42:17);
    const bounds=new T.Box3();
    for(let i=a0;i<a0+(glint?26:17);i++)bounds.expandByPoint(v.fromBufferAttribute(raw,i));
    mount(a0,end,bounds.getCenter(V()),point,scale,skin);a0=end
   }
  }else if(phones){
   // Fit each earcup as one rigid part. Swing the band behind the neck
   // and lay its padded underside on the measured shoulder and nape.
   const y=front-.027,u=w*1.24;
   const cups=[];
   for(let j=0;j<2;j++){
    const sign=j?1:-1,x=u*sign;
    const origin=V(sign*.113,.085,.111),start=160+j*116;
    let z=seat(x,y)+.020;
    for(let i=start;i<start+116;i++){
     v.fromBufferAttribute(raw,i).sub(origin).multiplyScalar(s);
     z=Math.max(z,seat(x+v.x,y+v.y,1)-v.z+.001)
    }
    const point=V(x,y,z),skin=sample(x,y,3,true);
    mount(start,start+116,origin,point,s,skin);cups.push(point)
   }
   for(let j=0;j<16;j++){
    const a=6*j,b=96+4*j,c=center(a,a+6),theta=Math.PI*(j/15-.5),cup=cups[+(j>=8)];
    const x=u*Math.sin(theta),z=cup.z-.015+(back-cup.z+.015)*Math.cos(theta);
    const end=j===0||j===15;
    const point=V(x,end?cup.y+.012:Math.max(side(x,z,.012),z<-.03?rise+.009:0),z);
    const skin=end?sample(x,cup.y,3,true):crest(x,z,2,true);
    for(const i0 of [a,b])for(let i=i0;i<i0+(i0===a?6:4);i++){
     v.fromBufferAttribute(raw,i).sub(c).multiplyScalar(s);
     put(i,q.set(v.x,-v.z,v.y).add(point),skin)
    }
   }
  }else if(key==='bandana'){
   // The front bib, rolled hems and appliqué share one wrap. Preserve
   // the drop down the sternum while the rear knot follows the collar.
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(raw,i);
    const x=v.x*w/.105,y=front+.012+(v.y-.111)*s;
    const z=v.z*.78-.009;
    if(v.z>.050){
     const norm=Math.hypot(v.z,.142*v.x/.125);
     const relief=Math.max(-.003,norm-.142);
     const d=seat(x,y,2)+.006+s*relief+Math.max(0,1-Math.abs(v.y-.100)/.051)*.012;
     put(i,q.set(x,y,d),sample(x,y,2,true))
    }else{
     const high=Math.min(side(x,z,.004),rise+.007);
     put(i,q.set(x,high+(v.y-.111)*s,z),crest(x,z,2,true))
    }
   }
  }else{
   const y=front+.002,scale=bow?s*.89:s;
   const skin=sample(0,y,3,true);
   let z=depth(y,.03)+.008;
   const start=bow?108:180;
   for(let i=start;i<p.count;i++){
    v.fromBufferAttribute(raw,i);
    z=Math.max(z,seat(v.x*scale,y+(v.y-.108)*scale,1)-scale*(v.z-.116)+.002)
   }
   // Collar ribbon, ordered around the neck from the front centre.
   for(let j=0;j<18;j++){
    const r=j*6,c=center(r,r+6),a=j*Math.PI/9,x=w*Math.sin(a);
    let pt,wt;
    if(j<=3||j>=15){
     const h=y+.047*(1-Math.cos(a)),d=seat(x,h,1)+.006;
     pt=V(x,h,j?d:z);wt=sample(x,h,2,true)
    }else{
     const d=-.023+(-.023-back)*Math.cos(a);
     pt=V(x,Math.max(rise-.002,side(x,d,.007)),d);wt=crest(x,d,2,true)
    }
    mount(r,r+6,c,pt,s,wt)
   }
   mount(start,p.count,V(0,.108,.116),V(0,y,z),scale,skin);
   if(!bow){
    // Fit the broad blade in sections so the stripe appliqué moves with
    // the silk. The narrow end must remain inside the original knot.
    const edge=[140,132,124,116,108].map(i=>{
     const y0=raw.getY(i),h=y+(y0-.108)*s;
     return {y0,h,front:raw.getZ(i),z:depth(h,.025)+.001}
    });
    edge[0].z=z+.003;
    for(let j=1;j<5;j++){
     const a=edge[j-1],b=edge[j];
     for(let t=.1;t<1;t+=.1){
      const lift=depth(a.h+(b.h-a.h)*t,.024)+.001-(a.z+(b.z-a.z)*t);
      if(lift>0){
       if(j===1)b.z+=Math.min(.005,lift/t);
       else {a.z+=lift;b.z+=lift}
      }
     }
    }
    for(let i=108;i<180;i++){
     v.fromBufferAttribute(raw,i);
     const n=Math.max(1,edge.findIndex(e=>v.y>=e.y0)),a=edge[n-1],b=edge[n];
     const t=(v.y-a.y0)/(b.y0-a.y0),h=a.h+(b.h-a.h)*t;
     const d=a.z+(b.z-a.z)*t+s*(v.z-a.front-(b.front-a.front)*t+.010);
     put(i,q.set(s*v.x,h,d),i>=140&&i<148?skin:sample(0,h,2,true))
    }
   }
  }
  p.needsUpdate=idx.needsUpdate=weights.needsUpdate=true;
  g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox()
 }
 try{update();man.add(mesh)}catch(e){g.dispose();mat.dispose();throw e}
 return {update,dispose(){mesh.removeFromParent();g.dispose();mat.dispose()}}
}
