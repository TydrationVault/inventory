// Vault atelier 516. Retain the original enamel bank, dial marks, pendants
// and moving parts. Dimensions below are in the original millimetres. Only
// the retaining straps bend to the two measured radii of the current wrist.
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';

const pose=`
uniform float bias;
uniform vec2 track;
uniform vec2 tempo;
attribute float atelierMotion;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void coastalPose(out vec3 p,out vec3 n){
 p=position;n=normal;
 float kind=atelierMotion;
 if(kind>.5){
  float phase=1.7*tempo.x+.6*tempo.y;
  if(kind<1.5){
   mat2 R=turn(-phase);
   p.xy=R*p.xy;n.xy=R*n.xy;
  }else if(kind<2.5){
   // One hinged drop per lobe. The soldered wire pivots with the charm.
   float side=sign(determinant(mat3(modelMatrix)));
   mat2 R=turn(side*(.15+.23*tempo.y)*sin(2.*phase+side*.109*31.));
   p.xy=R*p.xy;n.xy=R*n.xy;
  }else{
   // The ball rolls around an oval track. Translate its centre only.
   float a=phase*1.45;
   p.x-=track.x*sin(a);p.z+=track.y*(cos(a)-1.);
  }
 }
}`;
function finish(T,{slot,sku,palette,dye}){
 const swatches=palette+'131430fff7e7e93e4748ceb7f5be564c80cca37650d386fbff99a6c5d7e6487253683445000018';
 const bank=new Uint8Array(64);
 swatches.match(/....../g).forEach((hex,i)=>bank.set([...hex.match(/../g).map(x=>parseInt(x,16)),255],4*i));
 const map=new T.DataTexture(bank,16,1);map.needsUpdate=true;
 const rgb=new Float32Array([1,1,1]),glow=new Float32Array(4),tempo=new Float32Array(2),track=new Float32Array(2);
 const m=coastOutfit(slot,map,{},T.DoubleSide,{
  bias:{value:0},base:{value:rgb},accent:{value:rgb},lining516:{value:rgb},
  glow516:{value:glow},tempo:{value:tempo},track:{value:track}
 },pose,fs);
 m.roughness=sku==='N013'?.65:sku==='N046'?.42:.245;
 m.metalness=sku==='N013'?.025:sku==='N055'?.27:.39;
 if(dye){
  m.defines.VAULT_DYE21=1;
  m.uniforms.vaultDye21={value:new Float32Array(dye.slice(1).match(/../g).map(x=>parseInt(x,16)/255))}
 }
 m.customProgramCacheKey=()=>'coast-owned-bands';
 m.addEventListener('dispose',()=>map.dispose());
 const code=sku.startsWith('P')?Number(sku.slice(1)):0;
 const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 glow[0]=code>=73?2:code?1:0;
 function update({time=0,speed=0,action=''}={}){
  if(calm)return;
  tempo[0]=glow[1]=time+code*.041;
  tempo[1]=Math.min(1,speed/5.3125);
  glow[2]=tempo[1]*.62;glow[3]=action.startsWith('jump')?1:tempo[1]*.4
 }
 return {m,track,update}
}

const {sin,cos,PI}=Math,tau=2*PI;
const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i));
const ease=(x,p)=>Math.sign(x)*Math.abs(x)**p;

export function fittedJewel(T,row,female,far){
 const {sku,watch,slot}=row,ear=slot==='earrings';
 const {m,track,update}=finish(T,row);
 const g=new T.BufferGeometry();
 const unit=ear?(female?.64:.67):female?.597:.667;
 function reshape(rx=0,rz=0){
  const a=rx*1000/unit,b=rz*1000/unit;
  const points=[],uv=[],triangles=[],motion=[];
  const k=unit*.001;
  let pivot=0;
  // Each profile has a row of cut or rounded perimeter stations. A single
  // merged surface keeps the draw count fixed as the setting gets richer.
  let tip=false;
  function ring(color,vertices,stitch,point=false){
   const j=points.length/3,n=vertices.length;
   for(let i=0;i<n;i++){
    const [x,y,z]=vertices[i];
    points.push(x*k,y*k,z*k);
    uv.push((color+.5)/16,.952);
    motion.push(pivot);
    if(stitch){
     const lo=j+i,hi=j+(i+1)%n;
     if(!tip)triangles.push(lo-n,hi-n,lo);
     if(!point)triangles.push(lo,hi-n,hi)
    }
   }
   tip=point
  }
  const cuts=far?8:14,polish=far?22:48;
  // Lathe each setting through real shoulders, undercut, bezel and table.
  function lathe(c,x,y,z,w,h,profile,angle=0,exp=1,n=cuts,project=null){
   const C=cos(angle),S=sin(angle);
   for(let i=0;i<profile.length;i++){
    const [r,depth,ink=c]=profile[i];
    ring(ink,sample(n,t=>{
     const u=w*r*ease(cos(t),exp),v=h*r*ease(sin(t),exp);
     const X=x+u*C-v*S,Y=y+u*S+v*C,Z=z+depth;
     return project?project(X,Y,Z):[X,Y,Z]
    }),i,!r)
   }
  }
  function cabochon(c,x,y,z,w,h=w,d=w,n=cuts,project=null){
   lathe(c,x,y,z,w,h,far?[[0,-d],[.96,-d*.24],[.81,.58*d],[0,d]]:
    [[0,-d],[.67,-.76*d],[.96,-.34*d],[1,0],[.92,.44*d],[.71,.75*d],[.43,.92*d],[0,d]],
    0,1,n,project)
  }
  function relief(c,x,y,z,w,h,d,exp=.32,t=0,n=far?10:16){
   const shoulder=Math.min(.23,1.28/Math.min(w,h));
   lathe(c,x,y,z,w,h,[[0,0],[1-shoulder,0],[1,.18*d],[1,.8*d],[1-.4*shoulder,.95*d],[1-shoulder,d],[0,d]],t,exp,n)
  }
  function wire(c,path,w,h=w,loop=false,axis=[0,0,1],n=far?5:8){
   const N=path.length,at=i=>path[loop?(i+N)%N:Math.max(0,Math.min(N-1,i))];
   for(let i=0;i<N+Number(loop);i++){
    const [x,y,z]=at(i),p=at(i-1),q=at(i+1);
    const dir=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
    const u=new T.Vector3(...axis).cross(dir).normalize(),v=dir.clone().cross(u).normalize();
    const r=typeof w==='function'?w(i/(N-1)):w;
    const s=typeof h==='function'?h(i/(N-1)):h;
    ring(c,sample(n,t=>[x+r*u.x*cos(t)+s*v.x*sin(t),y+r*u.y*cos(t)+s*v.y*sin(t),z+r*u.z*cos(t)+s*v.z*sin(t)]),i)
   }
  }
  // Positive radial distances are measured from the wrist clearance
  // ellipse. A collar can move up the arm without changing its radius.
  function strap(c,profile,count=polish){
   for(let i=0;i<profile.length;i++){
    const [y,r]=profile[i];
    ring(c,sample(count,t=>[(a+r)*sin(t),y,(b+r)*cos(t)]),i)
   }
  }
  function seat(t,r){
   const S=sin(t),C=cos(t);
   return (x,y,z)=>[(a+r)*S+x*C+z*S,y,(b+r)*C+z*C-x*S]
  }
  function edge(c,level,r,d){
   strap(c,sample(far?6:9,q=>[level+d*cos(q),r+d*sin(q)]).concat([[level+d,r]]),far?20:38)
  }
  function watchBand(){
   const square=sku==='N046'||sku==='P064'||sku==='N081',sun=sku==='N048';
   strap(0,[[-13,2],[-12,.46],[-10,.08],[10,.08],[12,.46],[13,2],[13,4],[11,6],[9,6.4],[7,5.5],[5,6],[0,7],[-5,6],[-7,5.5],[-9,6.4],[-11,6],[-13,4],[-13,2]]);
   for(const side of [-1,1]){
    edge(0,10*side,5.2,2.1);
    if(!far&&!square){
     // Closely spaced saddle stitches on the leather shoulder.
     for(let j=0;j<38;j++){
      if(j<6||j>32)continue;
      const loc=seat(tau*j/38,6.45);
      wire(1,[-2,-1.66,1.66,2].map(x=>loc(x,7.8*side,Math.abs(x)>1.7?-.85:0)),.34,.39,false,[0,1,0],5)
     }
    }
   }
   const z=b+6.5;
   if(square){
    relief(1,0,0,z-3.1,31.5,24,12,.264,0,polish);
    relief(3,0,0,z+8.48,28.2,20.4,1.8,.25,0,polish);
    if(sku==='N081'){
     // Recessed hourglass dial with turned brass columns and glass neck.
     for(const side of [-1,1]){
      relief(1,side*15,0,z+10.8,1.65,17,2.1,.53);
      relief(1,0,side*15,z+11.2,13.6,1.2,2);
      const outline=[[0,0],[2,5.1],[6,8.6],[11.7,10.6],[13.7,9.3]];
      for(const s of [-1,1])wire(2,outline.map(([y,x])=>[x*s,side*y,z+11.6]),.9);
      for(let y=1;y<=11;y++)if(side<0?y>6:y<7)
       relief(1,0,side*y,z+11.9,Math.sqrt(y)*2.24,.54,.46)
     }
    }else if(sku==='N046'){
     for(let j=0;j<14;j++){
      const t=tau*j/14;
      if(cos(t)>.68)continue;
      cabochon(3,0,0,0,3,3,2.7,far?6:10,seat(t,8))
     }
     for(const side of [-1,1]){
      relief(2,5*side,0,z+10.3,1.5,2.5,1.8);
      relief(2,18*side,0,z+10.3,2,10.5,2.1)
     }
     relief(1,-12,9,z+10.6,5.5,2,1.8)
    }else{
     for(const x of [-16,0,16]){
      relief(4,x,0,z+10.18,7,13.5,1.2,.17);
      relief(0,x,8,z+11.25,5,1.5,1.2);
      relief(0,x,-1,z+11.25,1.5,8.5,1.2,.27,-.38)
     }
     for(const y of [-19,19])for(let j=0;j<8;j++)cabochon(2,-25+j*7,y,z+10.4,2)
    }
    return
   }
   lathe(0,0,0,z,30,30,[[0,-4],[.88,-4],[.97,-3.3],[1,-1.4],[1,6],[.97,8],[.9,10],[0,10]],0,1,polish);
   lathe(3,0,0,z,26,26,[[1,9.8],[1,10.85],[0,10.85]],0,1,polish);
   lathe(1,0,0,z,27,27,[[1.11,7.5],[1.111,9.6],[1.08,11.12],[1.02,11.8],[.965,11.88],[.920,11.36],[.915,10.1]],0,1,polish);
   for(let j=0;j<12;j++){
    const t=tau*j/12;
    relief(j%3?1:2,22*sin(t),22*cos(t),z+10.78,.9,j%3?1.5:3.5,1.1,.33,-t,far?6:12);
    if(sun)cabochon(2,26*sin(t),26*cos(t),z+10,7,7,5.9);
    else if(!far)for(let k=1;k<=4;k++){
     const u=t+k*PI/30;
     const xt=sin(u),yt=cos(u);
     ring(1,[[.22,23.26],[.22,24.31],[-.22,24.31],[-.22,23.26]].map(([d,r])=>[xt*r+yt*d,yt*r-xt*d,z+11.24]),false);
     ring(1,Array.from({length:4},()=>[xt*23.8,yt*23.8,z+11.46]),true,true)
    }
   }
   relief(1,31,0,z+.4,3.15,4.7,5,.5);
   if(!far)for(let y=-3;y<=3;y+=1.5)wire(0,[[31,y,z+5.2],[33,y,z+5.4],[34,y,z+4.6]],.28);
   const needle=(ink,t,length,h,width=1.21)=>{
    const coords=[[-1,.2],[0,.9],[length*.7,1],[length,.47],[length+.4,.05]];
    const path=coords.map(([l])=>[l*sin(t),l*cos(t),z+h]);
    wire(ink,path,u=>width*coords[Math.round(u*4)][1],.7)
   };
   if(sku==='N082'){
    needle(1,-.58,16,12.68);needle(2,1.04,15,13.9);
    for(let i=-1;i<=1;i++)relief(1,-10+2*i,14,z+12.2,.65,4.9,1.3,.56,.3);
    lathe(2,12,8,z+12,3.8,5.6,[[0,0],[.82,.2],[1,.9],[.8,1.3],[0,1.6]],-.4);
    cabochon(1,0,0,z+14.6,2.25)
   }else if(sun){
    cabochon(2,0,0,z+10.5,25,25,4,polish);
    cabochon(1,0,0,z+14,16,16,8,polish);
    cabochon(4,4,7,z+21,4,2,1)
   }else{
    if(sku==='N047'){
     lathe(2,0,0,z,18,18,[[1,10.8],[1,11.46],[.94,11.96],[0,11.96]],0,1,polish);
     needle(3,1.1,14,12.91)
    }
    needle(2,.8,16,13.6);
    pivot=1;
    needle(4,-.81,19,14.58,1.32);
    if(sku==='P063'){
     wire(1,[[0,0,z+15],[6,6,z+15],[14,14,z+15],[15,15,z+15],[15.12,15.12,z+15]],u=>u===1?.1:.9+u*8.51,1.35);
     cabochon(2,14,15,z+16,3.9)
    }
    pivot=0;cabochon(1,0,0,z+15.8,2.1,2.1,1.4)
   }
  }
  function bangle(){
   if(sku==='N013'){
    strap(0,[[-6,2],[-5,.19],[5,.19],[6,2],[5,5],[-5,5],[-6,2]]);
    // The alternating chevrons interlock across a continuous braid.
    for(let j=0;j<24;j++){
     const dir=j%2?-1:1,segments=far?4:7;
     for(let i=-1;i<=segments+1;i++){
      const u=i/segments,t=tau*j/24+dir*(u-.5)*.267;
      const end=i<0||i>segments;
      const swell=end?0:.76+.24*sin(PI*u);
      const cap=seat(t,end?3.88:7+2.26*sin(PI*u));
      ring(j%3,sample(far?6:10,q=>{
       const x=5.33*swell*ease(cos(q),.6);
       return cap(x,(u-.5)*18-x*.44*dir,4.7*swell*ease(sin(q),.71))
      }),i>=0,end)
     }
    }
   }else if(sku==='N055'){
    strap(0,[[-6,3],[-4,.2],[4,.2],[6,3],[5,6],[-5,6],[-6,3]]);
    for(let j=0;j<15;j++){
     const t=tau*j/15,arc=t-.5*(a-b)/(a+b+19)*sin(2*t);
     const loc=seat(arc,9.52);
     const profile=[[0,-8],[.64,-7],[.99,-2],[1,1],[.84,5.01],[.57,7.31],[.35,8.27],[0,8.29]];
     lathe(j%2?2:1,0,0,0,PI*(a+b+19)/30,10+j%3*3.06,profile,j%2?.07:-.059,.92,far?6:9,loc)
    }
   }else if(sku==='P017'){
    strap(0,[[-5,3],[-5,.25],[5,.25],[5,3],[4,6],[0,6.37],[-4,6],[-5,3]]);
    for(const y of [-6,6])edge(12,y,4.65,4.18);
    for(let j=0;j<7;j++){
     const t=tau*j/7;
     const profile=[[0,-5],[.64,-4],[.96,-2.8],[1,-.25],[.85,2.1],[.62,3.8],[.42,4.85],[0,5.1]];
     lathe(2,16*sin(t),16*cos(t),b+10.1,10.2,12.1,profile,-t,.93,far?9:16)
    }
    cabochon(1,0,0,b+14.9,12.5,12.5,9.25,far?11:24);
    cabochon(1,0,0,b+22,11.56,11.56,8.15,far?11:24)
   }else{
    edge(0,0,6.5,6.28);
    const z=b+7;
    wire(4,[[15,0,z],[15,.42,z],[15,31.7,z],[15,32,z]],u=>u===0||u===1?.31:1.42);
    // Waved, folded rim, with the same red pin flag and white pole.
    const h=far?4:9;
    for(let i=0;i<=h;i++){
     const q=i/h;
     ring(5,[[0,.51],[.052,.72],[.95,.72],[1,.51],[1,-.51],[.95,-.72],[.05,-.72],[0,-.51]].map(([u,v])=>[14-18.87*q,21.95+u*9.98+.7*sin(q*6),z+v+1.1*sin(q*7)]),i)
    }
    track.set([(a+18.28)*k,(b+18.28)*k]);pivot=6;
    cabochon(2,0,0,b+18.28,6.63,6.63,6.63,far?9:18);
    pivot=0
   }
  }
  function earrings(){
   // Origin is the lobe stud. Carry the lower wire on the same pivot as
   // the drop, keeping its endpoints joined throughout the swing.
   cabochon(1,0,0,0,7.03,7.03,6.85);
   pivot=2;
   wire(1,[[0,0,0],[1.46,-5.08,.66],[5.55,-19.31,2.41],[7,-24,3]],1.94);
   if(sku==='N016'){
    wire(1,sample(far?14:30,t=>[7+7*sin(t),-30+7*cos(t),3]),1.56,1.5,true);
    lathe(2,7,-48,3,11.6,12.2,sample(far?9:17,(_,i)=>{const u=i*PI/(far?8:16);return [sin(u),-11.6*cos(u)]}),0,1,polish);
    cabochon(4,10,-43,13,2.48)
   }else if(sku==='P019'){
    for(let j=0;j<10;j++){
     const t=.72*j*tau/10;
     cabochon(j%2?1:2,7+12*cos(t),-36+12*sin(t),3,7-j*.48)
    }
    wire(1,[[19,-35,3],[22.6,-34.1,3],[30.2,-32.5,3],[32.8,-31.4,3]],u=>6-5.84*u,u=>4-3.89*u);
    cabochon(3,20,-33,8.55,2.25)
   }else if(sku==='P020'){
    lathe(2,7,-42,1,13,16,[[0,-12],[.62,-9],[.9,-4],[1,0],[.95,4],[.76,8],[.51,10.5],[0,12]],0,1,far?12:24);
    wire(1,sample(far?14:30,t=>[7+13*sin(t),-42,1+13*cos(t)]),3,3,true,[0,1,0]);
    cabochon(0,7,-26,1.4,4.2,5.56,4.1);
    cabochon(1,7,-33,10.5,5)
   }else{
    wire(2,sample(far?18:32,t=>[7+17*sin(t),-42+17*cos(t),4]),3,3,true);
    cabochon(1,7,-43,4,11,11,11,far?10:18);
    cabochon(5,7,-51,10,7,7,7);
    for(const x of [3.7,10.3]){
     cabochon(3,x,-49,16,2);
     cabochon(4,x-.44,-48.4,17.6,.69,.69,.54,6)
    }
   }
  }
  if(ear)earrings();else if(watch)watchBand();else bangle();
  // During slider edits update positions in place. Topology, pigments and
  // moving pivots stay unchanged, avoiding per-frame buffer churn.
  if(g.attributes.position){
   const p=g.attributes.position;
   p.array.set(points);p.needsUpdate=true
  }else{
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('atelierMotion',new T.BufferAttribute(new Uint8Array(motion),1));
   g.setIndex(triangles)
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  if(sku==='P018')g.boundingSphere.radius+=.022
 }
 if(ear)reshape();
 return {g,m,reshape,update}
}
