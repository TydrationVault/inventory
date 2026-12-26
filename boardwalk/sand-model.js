// Sand entries carry only bounded numeric tool strokes. Build one fresh mesh
// per design so a row of beach exhibits stays cheap and easy to dispose.
import * as T from './three.js?v=18a1fb25';
export const names=['Coral Keep','Turtle Cay','Moonrise Bay','Fort Seashell','Sandy Shores','The Driftwood Isles','Mermaid Cove','Hidden Lagoon','High Tide','Pearl Palace','Seabreeze','Golden Coast','Castaway Castle','Sunset Retreat','Starfish Point','Dune Kingdom'];
export const palette=[0xffb449,0x2dc6cb,0xfb6756,0x9591ef,0x9dcc54,0xfff9de];
const ta=Math.PI*2, sin=Math.sin,cos=Math.cos,clamp=(v,x,y)=>Math.max(x,Math.min(v,y));
const footprints=[1.42,1.3,1.45,.94,1.31,.9,1.11,1.16,.99,1.12,1.19,1.25];
export const step=.105;
export function place(part){
 const [k,x,z,h,size,yaw,color]=part,r=.087*size;
 const f=Math.min(step,(1.48-r*footprints[k])/(Math.hypot(x,z)||1));
 return {k,x:x*f,z:z*f,h,r,a:yaw*ta/16,c:palette[color]}
}
// Optional editor metadata stays local. Beach displays still use the same single mesh.
// A ghost uses the full design for elevation/flag anchoring but emits just one piece.
export function sculpture(design,studio){
 const ds=design.map(place),positions=[],colors=[],cache=new Map(),group=new T.Group();
 let tx=0,ty=0,tz=0,C=1,S=0,seed=59523;
 if(studio?.ghost)ds.push(place(studio.ghost));
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const sand=0xf3c787,rim=0xffe0a3,dark=0xc58a4f,hole=0x694432,white=0xfff7ce;
 const P=([x,y,z])=>[tx+C*x+S*z,ty+y,tz-S*x+C*z];
 function tri(a,b,c,t,grain=.04){
  if(!cache.has(t))cache.set(t,new T.Color(t).toArray());
  const q=cache.get(t),j=1-rnd()*grain;
  positions.push(...P(a),...P(b),...P(c));
  for(let i=0;i<3;i++)colors.push(q[0]*j,q[1]*j,q[2]*j)
 }
 function quad(a,b,c,d,t,g){tri(a,b,c,t,g);tri(c,d,a,t,g)}
 function box(x,y,z,w,h,d,t,a=0){
  const l=cos(a),s=sin(a),p=(i,j,k)=>[x+(i*w*l+k*d*s)*.5,y+h*j*.5,z+(k*d*l-i*w*s)*.5];
  const side=j=>[p(-1,j,1),p(1,j,1),p(1,j,-1),p(-1,j,-1)],b=side(-1),u=side(1);
  quad(...u,t);
  for(let i=0;i<4;i++){const n=(i+1)%4;quad(b[i],b[n],u[n],u[i],t)}
 }
 function drum(x,z,y,h,r,R,t,n=12){
  const p=(i,Y,d)=>[x+d*sin(ta*i/n),Y,z+d*cos(ta*i/n)];
  for(let i=0;i<n;i++){
   quad(p(i,y,r),p(i+1,y,r),p(i+1,h,R),p(i,h,R),t);
   if(R)tri(p(i,h,R),p(i+1,h,R),[x,h,z],t)
  }
 }
 function dome(x,y,z,w,h,d,t,n=10){
  const p=(i,a)=>[x+w*sin(ta*i/n)*cos(a),y+h*sin(a),z+d*cos(ta*i/n)*cos(a)];
  for(let i=0;i<n;i++)for(let j=-1;j<3;j++)quad(p(i,j*.48),p(i+1,j*.48),p(i+1,(j+1)*.48),p(i,(j+1)*.48),t)
 }
 function shape(p,y,q){
  const u=(1-q)**2;
  if(p.k===2)return y+(.055+.012*p.h-y)*u;
  return y+(p.k===0?1:-.37)*(.08+p.h*.032)*u
 }
 function field(x,z,brush){
  const r=Math.hypot(x,z),fade=clamp((1.49-r)*2.9,0,1);
  let y=.106+.016*cos(x*5)*sin(z*7),color=sand,shadow=0;
  for(const p of ds){
   const q=((x-p.x)**2+(z-p.z)**2)/(p.r*footprints[p.k])**2;
   if(p.k<3&&q<1){
    y=shape(p,y,q);
    if(y<.055)color=dark;
   }else if(p.k>=3&&q<1.8)shadow=Math.max(shadow,1-q/1.8);
  }
  if(brush){
   const q=((x-brush.x)**2+(z-brush.z)**2)/(brush.r*footprints[brush.k])**2;
   if(q<1)y=shape(brush,y,q)
  }
  return [clamp(y,.026,.56)*fade,color,shadow]
 }
 // The circular apron and raised ground use one continuous surface.
 const n=56,m=18;
 function ground(i,j){
  const a=i*ta/n,r=1.49*j/m,x=r*sin(a),z=r*cos(a),[h,c,o]=field(x,z);
  return {v:[x,h,z],t:c===dark?dark:o>.77?0xbe8047:o>.4?0xe2ac69:c}
 }
 if(!studio?.ghost){
  let inner=Array.from({length:n},(_,i)=>ground(i,0));
  for(let j=1;j<=m;j++){
   const outer=inner.map((_,i)=>ground(i,j));
   for(let i=0;i<n;i++){
    const k=(i+1)%n;
    tri(inner[i].v,outer[i].v,outer[k].v,outer[i].t,.083);
    if(j>1)tri(inner[i].v,outer[k].v,inner[k].v,inner[k].t,.083);
   }
   inner=outer
  }
  if(studio)studio.surface=positions.length;
  // A few chips of pale, tamped sand.
  for(let i=0;i<85;i++){
   const a=rnd()*ta,d=.36+rnd()*.96,x=d*cos(a),z=d*sin(a),y=field(x,z)[0]+.003,r=.004+rnd()*.015;
   tri([x-r,y,z],[x,y+r*.45,z+r*.55],[x+r,y,z-r*.35],i%4?rim:dark)
  }
 }
 if(studio){
  studio.heightAt=(x,z,brush)=>field(x,z,brush)[0];
  studio.footprints=footprints;
  studio.offsets=[];
 }
 function arch(x,y,z,r,h){
  box(x,y+h/2,z,r*2,h,.004,hole);
  for(let i=0;i<8;i++){
   const p=j=>[x+r*cos(j*ta/16),y+h+r*sin(j*ta/16),z+.003];
   tri([x,y+h,z+.003],p(i),p(i+1),hole)
  }
 }
 for(const o of studio?.ghost?[ds[ds.length-1]]:ds){
  if(studio)studio.offsets.push(positions.length);
  const {k,x,z,r,h,a,c}=o;
  if(k<3)continue;
  tx=x;tz=z;ty=field(x,z)[0];C=cos(a);S=sin(a);
  const H=.078*h+r*.72,bottom=-ty+.002;
  if(k===3||k===5){
   const R=.68*r;
   drum(0,0,bottom,H,r*.82,R,sand,16);
   drum(0,0,0,.15*H,r*.90,.82*r,dark);
   drum(0,0,H*.14,H*.19,r*.865,r*.82,rim,16);
   drum(0,0,H*.86,H*.95,R,.82*r,dark,16);
   drum(0,0,H*.925,H,r*.86,r*.87,rim,16);
   if(k===3){
    for(let i=0;i<8;i++){
     const u=i*ta/8;
     box(.72*r*sin(u),H+.155*r,.72*r*cos(u),.35*r,.32*r,.28*r,sand,u)
    }
    drum(0,0,H,H+.006,.54*r,.54*r,dark)
   }else{
    drum(0,0,H,H+.92*r,.87*r,.05*r,c,12);
    drum(0,0,H,H+.048*r,.89*r,.84*r,white,12);
    dome(0,H+.97*r,0,.09*r,.09*r,.09*r,0xffbc4a,6)
   }
   for(let i=0;i<4;i++){
    const ang=a+i*ta/4;C=cos(ang);S=sin(ang);
    arch(0,.49*H,.76*r,.126*r,.17*H);
    box(0,.47*H,.76*r,.35*r,.064*r,.1*r,rim);
    if(i===0)arch(0,0,.824*r,.24*r,.214*H)
   }
  }else if(k===4){
   const y=H*.72;
   box(0,(y+bottom)/2,0,2.33*r,y-bottom,.6*r,sand);
   box(0,.93*y,0,2.39*r,.12*y,.69*r,rim);
   for(let i=-2;i<=2;i++)box(i*.51*r,y+.096*r,0,.288*r,.21*r,.61*r,sand);
   for(let i=1;i<4;i++)box(0,y*.21*i,0,2.33*r,.012*y,.611*r,dark);
   for(let j=0;j<2;j++){
    C=cos(a+j*Math.PI);S=sin(a+j*Math.PI);arch(0,0,.311*r,.32*r,.34*y);
    for(const u of [-1,1])box(u*.392*r,.17*y,.315*r,.14*r,.34*y,.04*r,rim);
    const p=(i,q)=>[q*cos(i*ta/16),y*.34+q*sin(i*ta/16),.33*r];
    for(let i=0;i<8;i++)quad(p(i,.32*r),p(i,.46*r),p(i+.96,.46*r),p(i+.96,.32*r),i%2?sand:rim)
   }
  }else if(k===6){
   const p=(i,d)=>{const u=i*.097;return [sin(u)*r*d,.035+r*(.1+h*.02)*d*(1+Math.abs(i%2)),r*(.58-d*cos(u))]};
   for(let i=-10;i<10;i++) {
    const l=i%2?1.24:1.28,R=2.52-l;
    tri(p(0,0),p(i+1,R),p(i,l),i%2?c:white);
    quad(p(i,l),p(i+1,R),[p(i+1,R)[0],bottom,p(i+1,R)[2]],[p(i,l)[0],bottom,p(i,l)[2]],c)
   }
   dome(0,.02,.49*r,.24*r,.18*r,.2*r,c,8)
  }else if(k===7){
   const peak=ds.find(p=>(p.k===3||p.k===5)&&Math.hypot(p.x-x,p.z-z)<p.r*.65);
   const Y=H+(peak?.k===3?.078*peak.h+peak.r*.72:peak?.k===5?.078*peak.h+peak.r*1.64:0);
   const top=Math.min(Y,1.94-ty),R=Math.min(r,.5*top);
   drum(0,0,bottom,top,.025,.015,0x8c5731,7);
   dome(0,top,0,.045,.052,.045,0xffc848,6);
   const p=(i,q)=>[i*.34*R,top-.04-R*(q*.66*(1-i*.25)+sin(i)*.07),Math.sin(i*2)*.105*R];
   for(let i=0;i<3;i++)quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),c);
   tri(p(3,0),p(3,1),p(3.38,.5),c)
  }else if(k===8){
   const p=i=>[r*(i%2?.43:.96)*sin(i*ta/10),.03,r*(i%2?.43:.96)*cos(i*ta/10)];
   for(let i=0;i<10;i++){
    const A=p(i),B=p(i+1);tri(A,B,[0,r*(.19+.022*h)+.032,0],c);
    quad(A,[A[0],bottom,A[2]],[B[0],bottom,B[2]],B,c);
    if(i%2===0)dome(A[0]*.54,.03+r*(.12+.011*h),A[2]*.54,.06*r,.055*r,.06*r,rim,5)
   }
  }else if(k===9){
   for(let i=0;i<6;i++)drum(0,0,i?H*i/6:bottom,H*(i+1)/6,.125*r,.083*r,0x9d6340,7);
   for(let i=0;i<7;i++){
    C=cos(a+ta*i/7);S=sin(a+ta*i/7);
    const tip=[0,H-.22*r,.97*r],u=[0,H,0],b=[0,H+.2*r,.46*r],l=[-.23*r,H+.06*r,.41*r],v=[.23*r,H+.06*r,.41*r];
    for(const side of [l,v]){tri(u,side,b,c);tri(b,side,tip,c)}
   }
  }else if(k===10){
   for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)dome(.60*i*r,0,.41*j*r,.38*r,.135*r,.19*r,dark,9);
   dome(0,.065*r,.8*r,.285*r,.31*r,.32*r,sand);
   for(const u of [-1,1])dome(u*.16*r,.23*r,1.013*r,.04*r,.05*r,.045*r,hole,6);
   dome(0,0,0,.72*r,.33*r,.82*r,rim);
   dome(0,.08*r,0,.66*r,r*(.31+.019*h),.73*r,c);
   for(let i=0;i<6;i++)dome(.34*r*sin(i*ta/6),r*(.29+.015*h),.4*r*cos(i*ta/6),.16*r,.09*r,.16*r,rim,6)
  }else if(k===11){
   for(let i=0;i<6;i++){
    const y=H*.1*(i+1);
    box(0,(y+bottom)/2,(2.5-i)*r*.28,1.47*r,y-bottom,.29*r,i%2?sand:rim)
   }
  }
 }
 if(studio)studio.offsets.push(positions.length);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
 geometry.computeVertexNormals();geometry.computeBoundingBox();
 const obj=new T.Mesh(geometry,studio?.material||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 group.add(obj);
 return group
}

export const sandExample=[[0,0,-3,3,6,0,0],[5,-3,-4,7,3,0,1],[3,0,-3,9,4,0,0],[5,3,-4,7,3,0,1],[7,0,-3,3,3,0,2],[4,0,2,4,4,0,0],[3,-5,2,4,3,0,0],[3,5,2,4,3,0,0],[11,0,5,2,2,0,0],[8,-4,7,2,2,1,2],[6,6,6,3,2,14,5],[9,-8,-5,6,3,3,4],[9,8,-5,5,3,12,1],[6,-7,6,3,2,2,5],[8,3,8,3,2,9,1],[10,8,0,4,3,2,4]];
