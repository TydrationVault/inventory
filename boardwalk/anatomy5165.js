export const anatomy5165=(()=>{
 const {sin,cos,PI,abs,max,min,exp,hypot}=Math;
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t)), bell=(x,w)=>exp(-(x*x)/(w*w));
 const blend=(a,b,t)=>[a,b,0,0,1-t,t,0,0];

 function skeleton(){
  const names=[],joints=[],parent=[],xyz=[],n=28;
  const add=(name,p,x,y,z)=>{joints.push(names.length);names.push(name);parent.push(p);xyz.push([x*.001,y*.001,z*.001])};
  add('Hips',-1,0,975.9,0);add('Spine',0,0,1086.8,0);add('Spine1',1,0,1208.8,0);add('Spine2',2,0,1353,0);
  add('Neck',3,0,1486.1,0);add('Head',4,0,1554.7,8.5);add('HeadTop_End',5,0,1804.4,1.6);add('headfront',5,0,1659.8,125.3);
  for(const [s,d] of [['Left',1],['Right',-1]]){
   const i=names.length;
   add(s+'Shoulder',3,70*d,1430.6,0);add(s+'Arm',i,186.7*d,1419.5,0);add(s+'ForeArm',i+1,250.4*d,1175.5,8);
   add(s+'Hand',i+2,292*d,957.1,50);add(s+'HandMiddle4',i+3,300*d,872.2,71)
  }
  for(const [s,d] of [['Left',1],['Right',-1]]){
   const i=names.length;
   add(s+'UpLeg',0,93.3*d,953.7,0);add(s+'Leg',i,110*d,554.5,15);
   add(s+'Foot',i+1,120*d,110.9,0);add(s+'ToeBase',i+2,130*d,44.4,120);add(s+'Toe_End',i+3,136*d,44.4,180)
  }
  const f=k=>new Float32Array(n*k),T=f(3),R=f(4),S=f(3).fill(1),ibm=f(16);
  xyz.forEach((pos,i)=>{
   for(let j=0;j<3;j++){T[3*i+j]=pos[j]-(xyz[parent[i]]?.[j]||0);ibm[16*i+j*5]=1;ibm[16*i+12+j]=-pos[j]}
   R[4*i+3]=ibm[16*i+15]=1
  });
  return {n,names,joints,parent,order:joints,T,R,S,ibm,clips:{},hips:0,skin:true,limits:[0,1.80]}
 }
 // Retargeted MakeHuman hm08 mesh, weights and adult targets (CC0).
 // Source attribution and rest-pose details in human5167.txt.
 let basePromise,models;
 const regions=['torso','hips','legs','feet','upperArm','arms','hands','neck'];
 function* decode(bytes){
  let o=4;
  function read(T,n){
   const len=n*T.BYTES_PER_ELEMENT;
   const a=o%T.BYTES_PER_ELEMENT?new T(bytes.slice(o,o+len)):new T(bytes,o,n);o+=len;return a
  }
  if(new DataView(bytes).getUint32(0)!==0x4d483037)throw Error('Human mesh header');
  const U8=n=>read(Uint8Array,n);
  function* piece(A,isFace){
   const [count,length]=read(Uint32Array,2);
   const pos=read(Int16Array,count*3),nrm=read(Int8Array,count*3);
   A.pos=new Float32Array(pos.length);A.nrm=new Float32Array(nrm.length);
   for(let i=0;i<pos.length;i++){A.pos[i]=pos[i]/16000;A.nrm[i]=nrm[i]/126}
   yield;
   A.shade=U8(count);
   if(!isFace){
    A.jidx=U8(count*4);
    const wts=U8(count*4),grasp=U8(count*4);
    A.wts=new Float32Array(wts.length);A.grasp=new Float32Array(grasp.length);
    for(let i=0;i<wts.length;i++){
     const x=grasp[i];
     A.wts[i]=wts[i]/255;
     A.grasp[i]=i%4===0?x:i%4===1?.8+x*.001:i%4===2?x*.001:x/255
    }
    yield;
    A.area=Array.from(U8(length/3),i=>regions[i]);
    A.uv=new Float32Array(count*2);
    for(let i=0;i<count;i++){
     const y=A.pos[i*3+1],z=A.pos[i*3+2],x=abs(A.pos[i*3]);
     const ao=1-(1-A.shade[i]/255)*(1-ease((y-1.475)/.081));
     // Warm occlusion at the underside of the jaw and between the knuckles.
     const neck=y>1.45?.11*bell(y-1.522,.032)*ease((z+.02)/.08):0;
     A.uv[i*2]=min(.995,max(.012,(ao-neck-.29)/.72));
     A.uv[i*2+1]=.5
    }
   }
   A.idx=read(Uint16Array,length);return A
  }
  const pair={};
  for(const sex of ['masc','fem']){
   const b=skeleton();b.url='coast-6818-'+sex;
   pair[sex]=yield* piece(b,false);yield;
   if(sex==='fem'){yield* smoothTorso(b);yield}
   b.cranium=yield* piece({skin:false},true);b.cranium.R=read(Uint16Array,127*97);
   yield;
   // The head and neck share a boundary, stored in different spaces.
   // Keep this ring coincident through subdivision and every face morph.
   const seam=b.cranium.seam=new Set(),anchors=b.seam=new Map(),edge=new Set();
   const v=b.cranium,p=v.pos;
   for(let i=0;i<v.idx.length;i++){
    if((i&8191)===0)yield;
    const u=v.idx[i],w=v.idx[i%3===2?i-2:i+1],key=Math.min(u,w)*65536+Math.max(u,w);
    if(!edge.delete(key))edge.add(key)
   }
   const key=(x,y,z)=>[x,y,z].map(k=>Math.round(k*16000)).join(',');
   const rim=new Map();
   for(const e of edge){
    for(const j of [Math.floor(e/65536),e%65536]){
     const k=j*3;
     if(p[k+1]<.09)rim.set(key(p[k],p[k+1]+1.5547,p[k+2]+.0085),j)
    }
   }
   for(let i=0;i<b.pos.length;i+=3){
    if(b.pos[i+1]<1.53)continue;
    const match=dy=>rim.get(key(b.pos[i],b.pos[i+1]+dy,b.pos[i+2]));
    const j=match(0)??match(.0000625)??match(-.0000625);
    if(j==null)continue;
    anchors.set(i/3,j);seam.add(j);
    b.pos[i+1]=p[3*j+1]+1.5547;b.pos[i+2]=p[3*j+2]+.0085;
    b.jidx.set([5,0,0,0],i/3*4);b.wts.set([1,0,0,0],i/3*4)
   }
   yield;
   yield* sculpt18(b,sex==='fem');
   for(const [i,j] of anchors){
    b.nrm.set(v.nrm.subarray(j*3,j*3+3),i*3);b.uv[i*2]=.986
   }
   delete b.seam
  }
  if(o!==bytes.byteLength)throw Error("Human mesh length");
  return pair
 }
 // The first wardrobe request may arrive after the player starts moving.
 // Decode once in a short-lived worker. Send buffers back by ownership,
 // retaining the original input for the cooperative main-thread fallback.
 const workerName='shore-human-5165';
 const inWorker=typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope&&self.name===workerName;
 async function unpack(bytes){
  const parts=decode(bytes);
  let start=performance.now();
  for(;;){
   const step=parts.next();
   if(step.done)return step.value;
   if(!inWorker&&performance.now()-start>2){
    await new Promise(r=>setTimeout(r,0));
    start=performance.now()
   }
  }
 }
 if(inWorker)self.onmessage=async({data})=>{
  try{
   const pair=await unpack(data),buffers=new Set();
   for(const b of Object.values(pair)){
    b.area=Uint8Array.from(b.area,x=>regions.indexOf(x));
    for(const part of [b,b.cranium])for(const a of Object.values(part))if(ArrayBuffer.isView(a))buffers.add(a.buffer)
   }
   self.postMessage(pair,[...buffers])
  }catch{self.postMessage(null)}
 };
 async function prepare(bytes){
  let worker,timeout,pair;
  if(typeof Worker==='function'){
   try{
    worker=new Worker(import.meta.url,{type:'module',name:workerName});
    pair=await new Promise(resolve=>{
     worker.onmessage=e=>resolve(e.data);
     worker.onmessageerror=worker.onerror=()=>resolve(null);
     timeout=setTimeout(()=>resolve(null),5000);
     worker.postMessage(bytes)
    })
   }catch{}finally{clearTimeout(timeout);worker?.terminate()}
  }
  if(!pair)pair=await unpack(bytes);
  for(const b of Object.values(pair)){
   if(b.area instanceof Uint8Array){
    const a=b.area;
    b.area=new Array(a.length);
    for(let j=0;j<a.length;j++)b.area[j]=regions[a[j]]
   }
   const img=document.createElement('canvas');img.width=256;img.height=4;
   const ctx=img.getContext('2d');
   for(let j=0;j<256;j++){
    const t=.29+.71*j/255;ctx.fillStyle='rgb('+255*t+','+255*t**1.19+','+255*t**1.23+')';ctx.fillRect(j,0,1,4)
   }
   b.img=img
  }
  models=pair
 }
 async function body(c){
  if(!models){
   if(!basePromise)basePromise=fetch('boardwalk/shore-human5167.bin?v=5167b').then(r=>{
    if(!r.ok)throw new Error("Human mesh "+r.status);return r.arrayBuffer()
   }).then(prepare).catch(e=>{basePromise=null;throw e});
   await basePromise
  }
  return models[c?.body==='fem'?'fem':'masc']
 }
 // Smooth the exposed midriff once in bind space. Use the same spine
 // weights across each horizontal section to avoid ripples when twisting.
 function* smoothTorso(b){
  const p=b.pos,idx=b.idx,blend=new Float32Array(p.length/3);
  for(let i=0;i<blend.length;i++){
   const k=i*3,x=p[k],y=p[k+1],z=p[k+2];
   const f=blend[i]=ease((y-1.005)/.062)*ease((1.288-y)/.069)*ease((.188-abs(x))/.04);
   if(!f)continue;
   const navel=z>0?bell(x,.006)*bell(y-1.122,.008):0;
   b.uv[2*i]=b.uv[2*i]*(1-f)+f*(.965-.18*navel);
   if(f>.98){
    const lo=y<1.0868?0:1,t=lo?ease((y-1.0868)/.122):ease((y-.9759)/.1109);
    b.jidx.set([lo,lo+1,0,0],i*4);
    b.wts.set([1-t,t,0,0],i*4)
   }
  }
  // Relax radial bumps without moving the belt or the hem vertically.
  const sums=new Float32Array(p.length);
  for(let pass=0;pass<3;pass++){
   yield;
   sums.fill(0);
   for(let i=0;i<idx.length;i++){
    const j=idx[i];if(!blend[j])continue;
    const a=j*3,r=idx[i%3===2?i-2:i+1]*3;
    sums[a]+=p[r];sums[a+1]++;sums[a+2]+=p[r+2]
   }
   for(let i=0;i<p.length;i+=3){
    if(!sums[i+1])continue;
    for(const k of [i,i+2])p[k]+=.34*blend[i/3]*(sums[k]/sums[i+1]-p[k])
   }
  }
  yield;
  const n=normals(p,idx);
  for(let k=0;k<n.length;k++)b.nrm[k]+=(n[k]-b.nrm[k])*blend[Math.floor(k/3)]
 }
 function skull(c){return models[c.body==='fem'?'fem':'masc'].cranium}
 function normals(p,i){
  const out=new Float32Array(p.length);
  for(let n=0;n<i.length;n+=3){
   const a=i[n]*3,b=i[n+1]*3,c=i[n+2]*3;
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2];
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
   for(const v of [a,b,c]){out[v]+=nx;out[v+1]+=ny;out[v+2]+=nz}
  }
  for(let j=0;j<out.length;j+=3){
   const d=hypot(out[j],out[j+1],out[j+2])||1;
   out[j]/=d;out[j+1]/=d;out[j+2]/=d
  }
  return out
 }
 // Retopologize the CC0 control cage once per anatomical base. Bisect
 // long edges by *shared index*, preserving the silhouette, finger joints,
 // mask boundaries and UVs. Adaptive splitting avoids densifying the
 // already detailed hands or paying for another full skin per slider value.
 function* sculpt18(A,feminine){
  const p=Array.from(A.pos),uv=Array.from(A.uv),joints=Array.from(A.jidx),weights=Array.from(A.wts);
  const grasp=Array.from(A.grasp),faces=[],areas=[],mids=new Map(),count=p.length/3;
  function midpoint(a,b){
   const key=a<b?a*count+b:b*count+a;
   if(mids.has(key))return mids.get(key);
   const i=a*3,j=b*3,dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2];
   if(A.seam.has(a)&&A.seam.has(b)||dx*dx+dy*dy+dz*dz<.000482||grasp[4*a]||grasp[4*b]||max(p[i+1],p[j+1])<.105)return -1;
   const k=p.length/3;mids.set(key,k);
   // Project the shared midpoint toward both endpoint tangent planes.
   // Reconstruct the curvature of biceps, knees and the collarbone
   // instead of bisecting the same flat face. Bound displacement at
   // articulation seams, which must not rise through a fitted cuff.
   const n=A.nrm,cap=min(.0025,.072*hypot(dx,dy,dz));
   const l=.125*(dx*n[i]+dy*n[i+1]+dz*n[i+2]);
   const r=-.125*(dx*n[j]+dy*n[j+1]+dz*n[j+2]);
   for(let q=0;q<3;q++){
    const d=l*n[i+q]+r*n[j+q];
    p.push(.5*(p[i+q]+p[j+q])+max(-cap,min(cap,d)))
   }
   uv.push((uv[2*a]+uv[2*b])*.5,(uv[2*a+1]+uv[2*b+1])*.5);
   grasp.push(0,0,0,0);
   const sum=new Map();
   for(const v of [a,b])for(let d=v*4;d<v*4+4;d++)if(weights[d]>0)sum.set(joints[d],(sum.get(joints[d])||0)+weights[d]);
   const list=[...sum].sort((x,y)=>y[1]-x[1]).slice(0,4),total=list.reduce((s,v)=>s+v[1],0);
   for(let d=0;d<4;d++){joints.push(list[d]?.[0]||0);weights.push((list[d]?.[1]||0)/total)}
   return k
  }
  for(let i=0;i<A.idx.length;i+=3){
   if(i%1536===0)yield;
   const a=A.idx[i],b=A.idx[i+1],c=A.idx[i+2],area=A.area[i/3];
   const f=(...q)=>{for(let j=0;j<q.length;j+=3)areas.push(area);faces.push(...q)};
   const x=midpoint(a,b),y=midpoint(b,c),z=midpoint(c,a);
   if(x>=0&&y>=0&&z>=0)f(a,x,z,x,b,y,z,y,c,x,y,z);
   else if(x>=0&&y>=0)f(a,x,c,x,y,c,x,b,y);
   else if(x>=0&&z>=0)f(a,x,z,x,b,c,z,x,c);
   else if(y>=0&&z>=0)f(c,z,y,z,a,b,z,b,y);
   else if(x>=0)f(a,x,c,x,b,c);
   else if(y>=0)f(b,y,a,y,c,a);
   else if(z>=0)f(c,z,b,z,a,b);
   else f(a,b,c)
  }
  const n=p.length/3,neighbour=new Uint16Array(n),sum=new Float32Array(n*3),zone=new Uint8Array(n);
  const regions={torso:1,hips:2,legs:3,upperArm:4,arms:5,hands:6,neck:7};
  for(let i=0;i<faces.length;i++){
   const j=faces[i];neighbour[j]++;
   zone[j]=max(zone[j],regions[areas[Math.floor(i/3)]]||0)
  }
  // Follow the body surface, with less correction over knuckles, throat
  // and distal joints. A negative pass restores volume along convex edges.
  for(const d of [.51,-.29,.42]){
   yield;
   sum.fill(0);
   for(let i=0;i<faces.length;i++){
    const a=faces[i]*3,b=faces[i%3===2?i-2:i+1]*3;
    sum[a]+=p[b];sum[a+1]+=p[b+1];sum[a+2]+=p[b+2]
   }
   for(let i=0;i<n;i++){
    if(!neighbour[i]||!zone[i]||A.seam.has(i))continue;
    const w=d*(zone[i]===6?.31:zone[i]===7?.36:1);
    for(let j=i*3;j<i*3+3;j++)p[j]+=w*(sum[j]/neighbour[i]-p[j])
   }
  }
  // Joint loops: arm and leg bending must be independent of the body
  // slider. A small twist band through the wrist keeps grips articulated.
  function skin(k,a,b,t){
   joints[k]=a;joints[k+1]=b;joints[k+2]=joints[k+3]=0;
   weights[k]=1-t;weights[k+1]=t;weights[k+2]=weights[k+3]=0
  }
  for(let i=0;i<n;i++){
   if((i&511)===0)yield;
   const j=i*3,k=i*4,s=p[j]<0?-1:1,x=abs(p[j]),y=p[j+1],z=p[j+2],m=zone[i];
   const arm=s>0?9:14,leg=s>0?18:23;
   if(m===1||m===2){
    // Soften the iliac crest, ease the sides into the ribs and
    // distribute spine flex over the whole abdominal wall.
    const t=bell(y-1.139,.101),belt=bell(y-.975,.131);
    p[j]*=1+t*(feminine?.044:.025)-belt*(feminine?.091:.038);
    // Sternum and clavicle transition into the deltoid along a
    // shallow S rather than a straight extrusion from the neck.
    const front=ease((z-.008)/.078);
    const clavicle=bell(y-1.443+.015*cos(x*30),.014)*bell(x-.089,.054);
    const sternum=bell(x,.019)*bell(y-1.359,.077);
    const blade=bell(x-.086,.044)*bell(y-1.34,.086);
    const waist=bell(y-1.167,.088)*ease((x-.063)/.086);
    p[j]*=1-.022*waist;
    p[j+2]=z*(1-.067*belt+.025*t)-.005*t+front*(.0028*clavicle-.0018*sternum)-.0026*blade*ease(-z/.069);
    uv[2*i]*=1-.061*front*bell(y-1.417+.015*cos(x*30),.014)*bell(x-.089,.054);
    if(y>.991&&y<1.318){
     const a=y<1.087?0:y<1.209?1:2;
     skin(k,a,a+1,ease((y-[.974,1.087,1.209][a])/[.113,.122,.144][a]))
    }
   }else if(m===4||m===5){
    const cap=bell(y-1.398,.073)*ease((x-.122)/.084);
    const upper=bell(y-1.292,.077),low=bell(y-1.105,.077);
    const cx=y>1.1755?.2504-.261*(y-1.1755):.2504-.19*(y-1.1755);
    const cz=y>1.1755?.008-.033*(y-1.1755):.008-.192*(y-1.1755);
    const bend=bell(y-1.176,.027),outer=ease((x-cx+.003)/.035);
    const flesh=.079*cap+.043*upper+.056*low-.029*bend;
    p[j+2]+=.0027*upper*ease((z-cz)/.034)-.0025*bend*ease((cz-z)/.031);
    p[j]+=s*(.0029*cap*outer+.0019*low*outer);
    uv[2*i]*=1-.049*bend*ease((z-cz)/.024);
    p[j]+=s*((x-cx)*flesh+.0026*cap);
    p[j+1]+=.011*cap*ease((y-1.35)/.09);
    p[j+2]+=(z-cz)*flesh+.0019*(upper-low);
    if(m===5||y<1.307&&x>.155)skin(k,arm,arm+1,ease((1.246-y+.12*z)/.14));
    else if(x>.099){
     const q=ease((x-.099)/.068+(1.425-y)*2.1);
     const u=ease((x-.127)*6.8+(1.443-y)*5.4);
     joints[k]=3;joints[k+1]=arm-1;joints[k+2]=arm;joints[k+3]=0;
     weights[k]=1-q;weights[k+1]=q*(1-u);weights[k+2]=q*u;weights[k+3]=0
    }
   }else if(m===6){
    const palm=bell(y-.907,.048),f=grasp[k+3];
    p[j]+=s*(.0016*palm+.0021*f);
    p[j+1]+=(feminine?.003:.008)*ease((.875-y)/.091);
    p[j+2]=.078+(z-.078)*(1-.057*palm-.056*f);
    if(y>.892)skin(k,arm+1,arm+2,ease((1.011-y)/.092))
   }else if(m===3){
    const knee=bell(y-.557,.063),calf=bell(y-.393,.099),ankle=bell(y-.146,.093);
    const dx=x-.11,dz=z-.01;
    p[j]+=s*((.053*knee+.028*calf)*dx-.005*calf-.004*ankle);
    const patella=bell(y-.561,.037)*bell(x-.108,.027);
    const gastro=bell(y-.417-.028*s*(x-.112),.091)*ease(-z/.041);
    const tendon=bell(y-.229,.095)*bell(x-.118,.017);
    p[j+2]+=.005*knee+.028*calf*dz+.003*ankle
     +.0036*patella*ease(z/.066)-.004*gastro-.0021*tendon*ease(-z/.025);
    p[j]+=s*(x-.112)*.024*gastro;
    if(y>=.398&&y<.684)skin(k,leg,leg+1,ease((.654-y-.13*z)/.189));
    else if(y<=.205)skin(k,leg+1,leg+2,ease((.184-y)/.081))
   }
  }
  const pos=Float32Array.from(p),idx=Uint16Array.from(faces);
  Object.assign(A,{pos,idx,area:areas,nrm:normals(pos,idx),uv:Float32Array.from(uv),grasp:Float32Array.from(grasp),
   jidx:Uint8Array.from(joints),wts:Float32Array.from(weights),refit18:true})
 }
 // Shape and socket transforms are shared by skin, garments and props.
 // Keep the waist/thigh ratio continuous at the belt, even at the ends
 // of the editor sliders. Complexity controls definition at joints and
 // regional contrast instead of allocating a new mesh at every drag.
 const cuts={
  slim:     [.886,.882,.883,.877,.906,.889,.892,.895,.904,.841],
  average:  [.985,.974,.968,.946,.977,.958,.968,.979,.982,.995],
  athletic: [1.102,1.048,.968,.96,1.042,1.04,1.055,1.116,1.061,1.193],
  broad:    [1.147,1.129,1.116,1.056,1.12,1.074,1.093,1.137,1.141,1.24],
  curvy:    [1.042,1.021,.991,1.048,1.075,1.024,1.023,1.045,1.053,1.033]
 };
 function fit(cfg){
  const c=cfg.c,a=cuts[c.build]||cuts.average;
  const v=k=>min(1,max(-1,((c[k]??50)-50)/50));
  const tone=v('muscle'),mass=v('weight'),detail=v('complexity');
  const [chest,ribs,waist,hips,thigh,calf,fore,upper,depth,socket]=a;
  const fem=c.body==='fem'?1:c.body==='neutral'?.5:0;
  const pair=(w,d=w)=>[w,d];
  const waistX=waist*(1+.127*mass-.022*detail);
  const pelvis=hips*(1+.078*mass+.012*tone);
  const belt=pelvis*.33+waistX*.67;
  const chestX=chest*(1+.074*tone+.057*mass+.024*detail);
  const chestZ=depth*(1+.065*tone+.075*mass+.019*detail);
  const arm=upper*(1+.149*tone+.068*mass+.054*detail);
  const lower=fore*(1+.091*tone+.047*mass+.015*detail);
  cfg.b={Spine2:pair(chestX,chestZ),Spine1:pair(.66*ribs+.22*chestX+.12*belt+.056*mass+.018*tone,.64*chestZ+.36*belt),
   Spine:pair(belt,belt*.72+.28*chestZ+.055*mass),Hips:pair(pelvis,pelvis*.78+.22+.045*mass),
   UpLeg:pair(thigh*(1+.053*tone+.063*mass+.012*detail)),Leg:pair(calf*(1+.047*tone+.028*mass+.022*detail)),
   Shoulder:pair(arm*.75+chestX*.25),Arm:pair(arm,arm*1.016),ForeArm:pair(lower),
   Hand:pair(.79+.21*lower),Neck:pair(.61+.39*chestX)};
  cfg.sex={...cfg.sex,sh:.928+.82*(socket-1)-.128*fem+.085*tone+.037*mass,hp:1+(pelvis-1)*.65-.027*fem,
   Shoulder:pair(1-.12*fem),Arm:pair(1-.122*fem),ForeArm:pair(1-.097*fem),Hand:pair(1-.073*fem),
   Neck:pair(1-.154*fem),Spine2:pair(1-.093*fem,1-.062*fem),Spine1:pair(1-.101*fem,1-.067*fem),
   Spine:pair(1-.089*fem,1-.079*fem),Hips:pair(1-.039*fem,1-.019*fem),UpLeg:pair(1-.014*fem),
   Leg:pair(1-.059*fem),Foot:pair(1-.063*fem,1-.04*fem),ToeBase:pair(1-.063*fem,1-.04*fem)};
  // The shoulder socket as well as its girth has to move outwards
  // on broad torsos. Keep upper arms clear of both the coat and pelvis.
  cfg.armClearance18=.043*mass+.022*tone+.032*max(0,chestX-1.04)+.039*max(0,pelvis-1);
  if(/puffer|zipup|hoodie|jacket|leather|denim/.test(c.top))cfg.armClearance18+=.013;
  if(cfg.shortSleeve||cfg.cover.includes('arms'))cfg.cover.push('upperArm');
  cfg.eb={skin:true,tint:'skin'}
 }
 // Keep the original jacket panels, embroidery and pockets. Replace the
 // overlapping cap and two tube sections with a single articulated sleeve.
 const tailored=new WeakMap();
 function sleeves(piece){
  const A=piece.A,short=/^top\/(tee|vneck|jersey|polo)\b/.test(piece.k);
  if(!A?.skin||(!short&&!piece.e.covers?.includes('arms'))||!piece.k.startsWith('top/'))return;
  if(tailored.has(A)){piece.A=tailored.get(A);return}
  const p=Array.from(A.pos),u=Array.from(A.uv),idx=[],bone=Array.from(A.jidx),wt=Array.from(A.wts);
  const order=A.joints.map(j=>A.names[j].split(':').pop()),armIndices=order.map(n=>/Arm$/.test(n));
  const arm=v=>armIndices[bone[v*4]]&&p[v*3+1]>.94;
  const groups=[[],[]];
  for(let n=0;n<A.idx.length;n+=3){
   const a=A.idx[n],b=A.idx[n+1],c=A.idx[n+2];
   if([a,b,c].every(arm))groups[+(p[a*3]>0)].push(a,b,c);
   else idx.push(a,b,c)
  }
  if(groups.some(v=>v.length<75))return;
  const knit=/hoodie|zipup|sweater/.test(piece.k),extra=/puffer/.test(piece.k)?11:knit?4:0;
  const rows=[[1465,106,0,18,34],[1458,129,0,38,51],[1449,148,0,49,62],[1440,157,-1,54,68],[1428,164,-1,59,69],[1412,170,-2,64,70],[1393,181,-2,60,68],[1373,190,-2,57,65],[1351,199,-1,54,62],[1334,205,0,53,61],[1312,212,1,53,61],[1295,217,2,53,60]];
  if(short)rows.push([1285,220,3,55,62],[1283,221,3,56,63],[1270,224,3,56,62],[1268,224,3,52,58],[1271,224,3,40,46]);
  else rows.push([1260,227,3,52,58],[1229,235,3,48,53],[1211,241,2,47,50],[1199,244,2,49,51],[1186,247,3,47,50],[1176,250,5,46,49],[1159,254,9,48,51],[1136,258,14,48,50],[1110,263,21,46,49],[1076,269,28,43,45],[1054,274,32,41,44],[1039,276,34,42,43],[1030,278,36,41,41],[1027,279,36,37,39],[1025,280,37,37,39],[1009,283,40,36,38],[1006,283,40,36,38],[1004,283,40,32,34],[1007,283,40,23,28]);
  // Follow the pelvis at the waistband as the arms and chest counter-rotate.
  const pelvis=order.indexOf('Hips');
  for(let j=0;j<p.length;j+=3){
   if(Math.abs(p[j])>.214||arm(j/3))continue;
   const y=p[j+1],x=p[j],z=p[j+2],u=abs(x);
   // An eased chest and waist with fabric tension at the side seams.
   if(y>1.02&&y<1.445){
    const fold=bell(y-1.102,.086)*(.003*cos(88*y+28*u)+.0018*sin(106*y-53*u));
    const chest=bell(y-1.334,.071)*bell(u-.083,.063);
    const rib=bell(y-1.19,.098);
    p[j+2]+=Math.sign(z)*(.006*chest-.003*rib+fold)*ease(abs(z)/.05);
    p[j]*=1-.033*rib+.018*chest+fold*2
   }
   if(y>1.14)continue;
   const t=ease((1.14-p[j+1])/.14);
   p[j]*=1+.026*t;p[j+2]*=1+.062*t;
   if(pelvis<0||t<.02)continue;
   const q=4*j/3,weights=new Map([[pelvis,t]]);
   for(let k=q;k<q+4;k++)weights.set(bone[k],(weights.get(bone[k])||0)+(1-t)*wt[k]);
   const list=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);
   const total=list.reduce((sum,v)=>sum+v[1],0);
   for(let k=0;k<4;k++){bone[q+k]=list[k]?.[0]??0;wt[q+k]=(list[k]?.[1]||0)/total}
  }
  const limit=p.length/3,circ=28;
  for(const sign of [-1,1]){
   const upper=order.indexOf((sign<0?'Right':'Left')+'Arm'),fore=order.indexOf((sign<0?'Right':'Left')+'ForeArm'),shoulder=order.indexOf((sign<0?'Right':'Left')+'Shoulder');
   if(min(upper,fore,shoulder)<0)return;
   const original=[...new Set(groups[+(sign>0)])];
   for(let r=0;r<rows.length;r++){
    const [y,cx,cz,w,h]=rows[r],base=p.length/3;
    for(let k=0;k<circ;k++){
     const a=2*PI*k/circ,x=sin(a),z=cos(a);
     const cuff=r>=rows.length-5;
     const drape=(cuff?.1:1)*extra;
     const seam=1.04*max(0,x)**18-.58*max(0,x)**9;
     const cloth=(1.2*sin(5*a+.068*y)+.91*cos(3*a-.083*y))*bell(y-1067,103)+1.45*bell(y-1341-9*z,18)*sin(3*a+1.1);
     const fold=cloth+(2.35*sin(a*3+y*.047)+.86*sin(a*7-y*.026))*bell(y-1174,97);
     const X=sign*(cx+x*(w+drape+seam+fold)-3*bell(y-1374,62))*.001;
     const Y=(y+x*(-7*bell(y-1438,48)+6*bell(y-1167,68))+z*3.5*bell(y-1187,81))*.001;
     const Z=(cz+z*(h+drape+fold))*.001;
     p.push(X,Y,Z);
     // Preserve the source fabric swatch and its separate cuff on this side.
     let pick=original[0],gap=Infinity;
     for(const v of original){
      const d=(p[v*3]-X)**2+(p[v*3+1]-Y-(cuff?.018:0))**2+(p[v*3+2]-Z)**2;
      if(d<gap){pick=v;gap=d}
     }
     // Constant swatches get a clean, continuous band. Textured editions
     // still follow the original wrap and retain the item's artwork.
     if(!piece.design516&&!piece.pierId&&!/flannel/.test(piece.k)){
      const ySwatch=cuff?1.052:1.323;
      let cost=100;
      for(const v of original){
       const err=abs(p[v*3+1]-ySwatch)+.35*abs(p[v*3+2]-.056);
       if(err<cost){cost=err;pick=v}
      }
     }
     u.push(u[2*pick],u[2*pick+1]);
     const b=y>1300?blend(shoulder,upper,.26+.74*ease((1468-y)/103)):blend(upper,fore,ease((1250-y)/150));
     bone.push(...b.slice(0,4));wt.push(...b.slice(4));
     if(!r)continue;
     const u0=base+k,v0=base+(k+1)%circ;
     if(sign>0)idx.push(u0-circ,u0,v0-circ,v0-circ,u0,v0);
     else idx.push(u0-circ,v0-circ,u0,v0-circ,v0,u0)
    }
   }
  }
  const pos=Float32Array.from(p),nrm=normals(pos,idx);
  nrm.set(A.nrm.subarray(0,limit*3));
  const B={...A,pos,nrm,uv:Float32Array.from(u),idx:Uint16Array.from(idx),jidx:Uint8Array.from(bone),wts:Float32Array.from(wt),area:null,map:null,g:null};
  if(A.motion516){B.motion516=new Float32Array(bone.length);B.motion516.set(A.motion516)}
  tailored.set(A,B);piece.A=B
 }
 return {body,fit,normals,sleeves,skull}
})();
