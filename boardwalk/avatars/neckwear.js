import {buildState} from './builds.js';
import {acquireJewelry,jewelryFinish} from './wristwear.js';

const designers=new Map([
 ['Amethyst Cuban Chain',['amethyst-cuban-chain','P068']],
 ['Chain of the Seven Seas',['chain-of-the-seven-seas','P142']],
 ['Silver Rope Chain',['silver-rope-chain','N102']],
 ['Golden Anchor Chain',['golden-anchor-chain','P108']]
]);
const basics=new Set(['goldchain','silverchain','cuban','pendant','medal']);
const valid=v=>/^#[0-9a-f]{6}$/i.test(v);
function choose(profile,wear,items){
 if(items.some(i=>i?.slot==='neck'))return;
 if(wear?.neck){
  if(wear.neck==='Ferry Pass Lanyard')return {sku:'N029'};
  const design=designers.get(wear.neck);
  if(!design)return;
  const [id,sku]=design,dye=sku[0]==='P'&&profile.vaultDyes21?.[sku];
  return {file:'premium/'+id,sku,dye:valid(dye)?dye:null}
 }
 const k=profile?.neck;
 if(!basics.has(k))return;
 return {file:'neck/'+k,sku:'neck/'+k,tint:k==='pendant'&&valid(profile.jewelColor)?profile.jewelColor:null}
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=n=>{const v=clamp(n);return v*v*(3-2*v)};
// Rasterise the front chest only when a look changes, in bind coordinates.
// The necklace follows the real fitted garment, including its animated
// shoulder weights, instead of swinging from a single rigid head socket.
function panel(outer,f){
 const A=outer.geometry.attributes,I=outer.geometry.index?.array,P=A.position;
 const pitch=.006,bottom=f?1.028:1.11,n=49,m=76;
 const bins=new Float32Array(n*m).fill(-1),hits=new Int32Array(n*m).fill(-1);
 const N=I?.length||P.count;
 for(let t=0;t<N;t+=3){
  const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;
  const ax=P.getX(a),ay=P.getY(a),az=P.getZ(a);
  if(Math.abs(ax)>.225||ay<bottom-.08||ay>bottom+.49||az<-.078)continue;
  const bx=P.getX(b),by=P.getY(b),bz=P.getZ(b),cx=P.getX(c),cy=P.getY(c),cz=P.getZ(c);
  const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(d)<1e-9)continue;
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)/pitch)+24),x1=Math.min(n-1,Math.floor(Math.max(ax,bx,cx)/pitch)+24);
  const y0=Math.max(0,Math.ceil((Math.min(ay,by,cy)-bottom)/pitch)),y1=Math.min(m-1,Math.floor((Math.max(ay,by,cy)-bottom)/pitch));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const x=(i-24)*pitch-cx,y=j*pitch+bottom-cy;
   const u=((by-cy)*x+(cx-bx)*y)/d,v=((cy-ay)*x+(ax-cx)*y)/d,w=1-u-v;
   if(Math.min(u,v,w)<-.0001)continue;
   const z=u*az+v*bz+w*cz,l=j*n+i;
   if(z>bins[l]){bins[l]=z;hits[l]=u>v?(u>w?a:c):(v>w?b:c)}
  }
 }
 return (x,y)=>{
  const ix=clamp(Math.round(x/pitch)+24,3,n-4),iy=clamp(Math.round((y-bottom)/pitch),3,m-4);
  let weight=0,depth=0,front=-1,k=-1,best=2e3;
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   const l=(iy+j)*n+ix+i,z=bins[l];if(z<-.04)continue;
   const d=i*i+j*j,w=1/(1+d);
   depth+=z*w;weight+=w;front=Math.max(front,z-d*.00038);
   if(d<best){best=d;k=hits[l]}
  }
  return {z:weight?.37*depth/weight+.63*front:0,k}
 }
}
function attach(T,man,f,row,src){
 const bind=buildState(man),raw=src.geometry.attributes.position;
 const shell=man.children.find(o=>o.userData.item34&&!o.userData.shorts728);
 const outer=shell||man,g=src.geometry.clone(),p=g.attributes.position;
 const shirt=outer.geometry.attributes;
 const idx=new T.BufferAttribute(new Uint16Array(4*p.count),4),weights=new T.BufferAttribute(new Float32Array(4*p.count),4);
 g.setAttribute('skinIndex',idx);g.setAttribute('skinWeight',weights);
 const mesh=new T.SkinnedMesh(g,src.first?src.material.clone():jewelryFinish(T,src,row));
 mesh.name=mesh.userData.sku=row.sku;
 mesh.bind(man.skeleton,man.bindMatrix);
 mesh.frustumCulled=false;
 const center=f?1.239:1.310,scale=f?.805:.868,wide=f?.75:.81;
 const first=src.first||({'neck/pendant':160,'neck/medal':160,P108:868,P142:1192})[row.sku];
 const q=new T.Vector3(),heavy=row.sku==='P068'||row.sku==='neck/cuban';
 let version=-1;
 function update(){
  const v=bind?.version||0;if(v===version)return;version=v;
  const sample=panel(outer,f);
  let drop;
  if(first){
   q.set(0,center-.042*scale,.138*scale-.022);
   bind?.map(q);
   let {z,k}=sample(0,q.y);
   if(k>=0){
    for(const a of [-.03,0,.03])for(const b of [.012,-.01,-.036,-.064,-.092]){
     z=Math.max(z,sample(a,q.y+b*scale).z)
    }
    drop={k,y:q.y,z:z+(src.first?.007:.008)}
   }
  }
  for(let j=0;j<p.count;j++){
   const x=raw.getX(j),y=raw.getY(j),z=raw.getZ(j);
   if(drop&&j>=first){
    p.setXYZ(j,x*scale,drop.y+(y+.042)*scale,drop.z+(z-.138)*scale);
    for(let n=0;n<4;n++){
     idx.setComponent(j,n,shirt.skinIndex.getComponent(drop.k,n));
     weights.setComponent(j,n,shirt.skinWeight.getComponent(drop.k,n))
    }
    continue;
   }
   const rise=smooth((y-.05)/.095);
   q.set(x*wide*(1-.26*rise-.125*smooth((y-.112)/.052)),center+y*scale+(shell?(f?.027:.026):(f?.034:.033))*rise,z*scale-.022);
   bind?.map(q);
   const {z:skin,k}=sample(q.x,q.y);
   const front=smooth((z+.011)/.081);
   const expected=.138-.034*smooth((y+.005)/.133)-.047*smooth((y-.13)/.045);
   const collar=smooth((y-.083)/.066);
   const plus=(src.first?.005:heavy?.012:row.sku==='P142'?.010:.006)+(z-expected)*scale*(1-.78*collar);
   q.z=q.z*(1-front)+(skin+plus)*front;
   // Route the hidden nape run underneath the back collar, including
   // the oversized shoulders of rope links on the shorter skeleton.
   if(z<.006){
    const tuck=smooth((.006-z)/.065);
    q.z+=(-.033-q.z)*tuck;
    q.x*=1-.18*tuck;
    q.y-=.013*tuck
   }
   if(drop){
    const alpha=smooth((.024-y)/.049);
    q.z+=(drop.z+(z-.138)*scale-q.z)*alpha;
    q.y+=(drop.y+(y+.042)*scale-q.y)*alpha;
    q.x+=(x*scale-q.x)*alpha
   }
   p.setXYZ(j,q.x,q.y,q.z);
   if(k>=0&&front>.25){
    for(let n=0;n<4;n++){
     idx.setComponent(j,n,shirt.skinIndex.getComponent(k,n));
     weights.setComponent(j,n,shirt.skinWeight.getComponent(k,n))
    }
   }else{
    idx.setXYZW(j,11,31,0,0);weights.setXYZW(j,.7,.3,0,0)
   }
  }
  p.needsUpdate=idx.needsUpdate=weights.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 update();man.add(mesh);
 return {update,dispose(){mesh.removeFromParent();g.dispose();mesh.material.dispose()}}
}
export function neckwear(T,man,f,profile,wear,items){
 const row=choose(profile,wear,items);
 if(!row)return;
 let piece,closed=false,timer,handle;
 function attempt(n){
  if(row.sku==='N029'){
   let cache;
   handle={asset:(n?import('./lanyard.js?retry='+Date.now()):import('./lanyard.js')).then(({ferryPass})=>{
    if(!closed)return (cache=ferryPass(T)).source
   }),release(){cache?.release()}}
  }else handle=acquireJewelry(row.file);
  handle.asset.then(src=>{
   if(!closed)piece=attach(T,man,f,row,src)
  }).catch(e=>{
   if(closed)return;
   console.warn('[Boardwalk] Retrying neckwear',row.sku,e);
   handle.release();handle=null;
   timer=setTimeout(()=>attempt(n+1),Math.min(20000,750*2**n))
  })
 }
 attempt(0);
 return {update(){piece?.update()},dispose(){closed=true;clearTimeout(timer);piece?.dispose();handle?.release()}}
}
