import * as T from './three.js?v=18a1fb25';

import {ridge146 as ridge,bank146,summitWest,summitEast,summitRear} from './summit146.js';
import {patchCell146,patchEdge146,summitBanks146} from './summit-banks146.js';

const {abs,sin,cos,PI}=Math,tau=2*PI;
const ease=t=>{const a=Math.min(1,Math.max(0,t));return a*a*(3-2*a)};

// The existing survey ends beyond the ATV park. Further out, the wash
// and the sandy shelf must follow the same coves, in metres. Keep the
// rendered extension strictly outside the playable break and launch lane.
export const coastBend676=x=>ease((abs(x)-(x<0?170:185))/98)*
 (33+19*sin(.021*x)+8*cos(.053*x)+4*sin(.101*x));
export const coastGLSL676=`
 float coast676(float x){
  return smoothstep(x<0.?170.:185.,x<0.?268.:283.,abs(x))*(33.+19.*sin(.021*x)+8.*cos(.053*x)+4.*sin(.101*x));
 }
`;
export function dune676(x,z){
 const w=ease((abs(x)-(x<0?261:185))/65)*ease((z-1)/17)*ease((54-z)/21);
 return w*(.46+2.94*ease((abs(x)-147)/132))*
  (1+.53*sin(x*.115+.23*z)+.26*sin(.286*x-.128*z)+.19*cos(.337*z+.031*x))
}

const route=x=>-22+ease((abs(x)-257)/116)*(-11+8*sin(.017*x)-3*cos(.029*x));

// Shared colour table and indexed triangles keep the outer scenery small.
// These silhouettes are visual only. No new spawn, collision or quest sites.
function terrain(scene,name){
 const pos=[],colors=[],index=[],palette=new Map();
 function v(p,tint){
  let c=palette.get(tint);if(!c){c=new T.Color(tint);palette.set(tint,c)}
  const i=pos.length/3;pos.push(...p);colors.push(c.r,c.g,c.b);return i
 }
 function quad(a,b,c,d,col){
  const i=v(a,col),j=v(b,col),k=v(c,col),l=v(d,col);
  index.push(i,j,k,k,l,i)
 }
 function tri(a,b,c,col){index.push(v(a,col),v(b,col),v(c,col))}
 function box(x,y,z,w,h,d,color){
  const q=Array.from({length:8},(_,i)=>[x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d]);
  for(const s of ['4576','0264','1573','0132','2376'])quad(...[...s].map(a=>q[a]),color)
 }
 function finish(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));g.setIndex(index);
  g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  m.customProgramCacheKey=()=> 'coastal-distance676';
  m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    #ifdef USE_FOG
     gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(142.,685.,vFogDepth)*.956);
    #endif
   `)
  };
  const mesh=new T.Mesh(g,m);mesh.name=name;scene.add(mesh)
 }
 return {v,index,quad,tri,box,finish}
}

export function buildBackdrop676(scene){
 let seed=48172;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const hue=a=>a[Math.floor(rand()*a.length)];
 const land=terrain(scene,'Coastal valley • folded inland ridges'),knots=[];
 const xs=[0];
 for(let x=5;x<1785;x+=x<145?6:x<360?13:27)xs.push(x);
 xs.unshift(...xs.slice(1).reverse().map(x=>-x));
 const zs=[-4.9,-9,-18,-26,-34,-46,-54];
 for(let z=-58;z>-1740;z-=z> -150?6:z> -438?13:42)zs.push(z);
 // All normals point upward. Mild vertex jitter breaks the survey grid
 // behind the hotels and softens the mountain silhouette.
 for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
  const jitter=j<7?0:zs[j]>-150?2:7;
  const x=xs[i]+jitter*(rand()-.5),z=zs[j]+jitter*(rand()-.5);
  const h=ridge(x,z),rise=z> -29?[0xbda77c]:z> -55?[0x7ca75f,0x739c56,0x719e5f]:
   z> -120?[0x6e9d50,0x5c984f,0x759d52,0x669e57]:
   h<32?[0x428059,0x317557,0x487f50,0x599367]:
   h<65?[0x357267,0x418477,0x557f65,0x487567]:
   [0x485d60,0x57716c,0x637578,0x607f78];
  const tint=hue(rise),position=[x,h,z],k=land.v(position,tint),n=xs.length;
  if(patchEdge146(xs[i],-zs[j]))knots.push({x:xs[i],d:-zs[j],position,color:new T.Color(tint)});
  if(j&&i&&!patchCell146(xs[i],-zs[j]))land.index.push(k-n-1,k-n,k,k,k-1,k-n-1)
 }
 land.finish();
 summitBanks146(scene,knots);
 const street=terrain(scene,'Shore Street • coastal highway');
 for(const s of [-1,1]){
  function lane(a,b,l,r,y,color){
   const A=s*a,B=s*b,p=(x,d)=>[x,y,route(x)+d];
   street.quad(p(A,l),p(A,r),p(B,r),p(B,l),color)
  }
  for(let x=196.08;x<1720;){
   const end=x<215?215:x<256.65?256.65:x+5;
   if(x>=215){
    lane(x,end,-4,4,-.023,0x414954);
    lane(x,end,-6.54,-4,.003,0xc1b59f);
    if(x>=256.65)lane(x,end,4,12.9,.022,0xb9b29f)
   }
   for(const d of [-1,1]){
    lane(x,end,d*.103-.047,d*.103+.047,.004,0xe1a043);
    lane(x,end,d*3.44-.057,d*3.44+.057,.004,0xe5dece)
   }
   x=end
  }
 }
 street.finish();
 const greens=[0x19745d,0x317347,0x3c843f,0x5a954e,0x267457];
 const leaf=[0x218461,0x437e4c,0x498a35,0x749d45];
 function tree(b,x,y,z,h,r){
  const phase=rand()*tau,top=[x+.19*r,y+h,z],color=hue(greens);
  // Draw the same seed sequence as the surrounding valley while keeping
  // the gardens and the upper spring clear of distant backdrop canopies.
  if(z<0&&x>summitWest-r-9&&x<summitEast+r+9&&z>summitRear-r-14)return;
  // Smooth the facets across the crown. Offset the tips to vary silhouettes.
  const v=b.v(top,color),low=b.v([x,y-.9,z],0x2d5733),rings=[];
  for(let j=0;j<6;j++){
   const phi=phase+tau*j/6,u=cos(phi)*r,w=sin(phi)*r;
   const swell=.67+.08*cos(phi*3);
   rings.push([b.v([x+u*swell,y+h*(.76+.09*sin(phi*2)),z+w*swell],color),
    b.v([x+u,y+h*(.395+.119*cos(phi*2)),z+w],0x255c3e)])
  }
  for(let j=0;j<6;j++){
   const [a,d]=rings[j],[p,q]=rings[(j+1)%6];
   b.index.push(v,p,a,a,p,d,d,p,q,low,d,q)
  }
 }
 function palm(b,x,y,z,h){
  const dx=1.28*(rand()-.5),dz=1.172*(rand()-.5),k=rand()*tau;
  const a=[x+dx,y+h,z+dz];
  for(let j=0;j<5;j++){
   const p=(u,v)=>[x+v*dx+(.17-.073*v)*cos(u*tau/5),y-.42+v*(h+.42),z+v*dz+(.17-.073*v)*sin(u*tau/5)];
   b.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),0x996438)
  }
  for(let i=0;i<11;i++){
   const ang=k+2.4*i,u=cos(ang),v=sin(ang),l=h*(.376+.16*rand());
   const p=(t,w,H)=>[a[0]+u*l*t-v*w,a[1]+H,a[2]+v*l*t+u*w];
   const grade=i%3?.72:1.18,col=hue(leaf);
   const tip=p(1,0,i%3?-.62:.51),mid=p(.38,0,grade);
   for(const s of [-1,1]){
    const edge=p(.51,s*.373,grade-.22);
    b.tri(a,edge,mid,col);b.tri(mid,edge,tip,col)
   }
  }
 }
 for(const s of [-1,1]){
  const b=terrain(scene,'Palm coast • outlying coves');
  for(let i=0;i<35;i++){
   const x=s*(128+14.7*i),z=route(x)-13.4;
   if(i%6===3||i%9===2||i>22)continue;
   const h=4.72+Math.floor(rand()*4)*2.64,w=9+rand()*3;
   const walls=hue([0xeec594,0xf3e7bf,0xf7b184,0x94d7d4,0xe4d4bd]),white=0xfef1da;
   b.box(x,h*.5-.25,z,w,h+.5,10.78,walls);
   b.box(x,h,z,w+.41,.35,11.14,white);
   b.box(x,h+.27,z,w-.2,.25,10.4,0xa1a690);
   b.box(x+2,h+.77,z,2.41,1.28,2,white);
   for(let y=.88;y<h-1.4;y+=2.64){
    b.box(x,y+.85,z+5.446,w-.9,1.48,.12,0x446676);
    b.box(x,y,z+5.64,w-.42,.21,.747,white);
    for(let j=-1;j<=1;j++)b.box(x+j*2.53,y+.85,z+5.58,.18,1.48,.08,white)
   }
  }
  for(let x=101;x<395;x+=10+rand()*12)palm(b,s*x,-.07,route(s*x)+6+rand()*1.8,4.5+3.14*rand());
  for(let j=0;j<15;j++){
   const x=s*((s<0?176:109)+j*17+rand()*5),z=10+rand()*21;
   for(let k=0;k<4;k++){
    const X=x+rand()*11-5,Z=z+rand()*10-5,base=dune676(X,Z);
    const adjusted=Z+coastBend676(X)*ease((Z+4)/56);
    // The shoreline race passes through here. The inner and outer groves
    // use explicit placements between both ribbons.
    if(X< -168&&X> -266&&adjusted>0)continue;
    if(X>93&&X<189)continue;
    if(k<2&&j<10)palm(b,X,base-.41,adjusted,4.7+rand()*3.6);
    else tree(b,X,base-1.29,adjusted,2.19+rand()*2.5,1.23+rand()*1.4)
   }
  }
  for(let j=0;j<331;j++){
   const x=s*(rand()*389),z=-56-rand()*98;
   tree(b,x,(patchEdge146(x,-z)?bank146(x,z):ridge(x,z))-2.65,z,5+rand()*9,2.71+rand()*3.04)
  }
  for(let j=0;j<27;j++){
   const x=s*(6.8+j*11.4+rand()*2),z=-61.8-rand()*27,h=rand()<.5?4.1:6.97;
   const base=patchEdge146(x,-z)?bank146(x,z):ridge(x,z),rim=base+h,white=0xfef1da,wall=hue([0xf7cf93,0xc6ebda,0xf4e6cc]);
   const roof=hue([0xb55e3e,0x3a7084,0x98654a]),glass=0x345469;
   if(x>summitWest-5&&x<summitEast+5)continue;
   b.box(x,base+h*.5-1.72,z,7.67,h+3.44,7.02,wall);
   b.box(x,rim,z,8.17,.33,7.52,white);
   for(const d of [-1,1]){
    const gable=z+d*3.82;
    b.quad([x-4.18,rim+.18,gable],[x-3.05,rim+1.78,z],[x+3.05,rim+1.78,z],[x+4.18,rim+.18,gable],roof);
    b.tri([x+4.18*d,rim+.18,z-3.82],[x+4.18*d,rim+.18,z+3.82],[x+3.05*d,rim+1.78,z],roof);
    for(let y=rim-1.54;y>base;y-=2.85){
     b.box(x+d*2.11,y,z+3.56,1.85,1.54,.18,glass);
     b.box(x+d*2.11,y-.74,z+3.71,2.12,.21,.47,white);
     b.box(x+d*3.88,y,z,.12,1.53,3.57,glass)
    }
   }
   b.box(x,base+.95,z+3.61,1.53,2.44,.3,0x6d432e);
   b.box(x,base+2.21,z+3.92,2.26,.19,1.06,white)
  }
  b.finish()
 }
}
