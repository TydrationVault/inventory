// All lengths below are millimetres in the unscaled head bind frame.
// Crown dimensions are skull measurements. No hair or gear bounds enter this cut.
const {sin,cos,atan2,pow,abs,hypot,sqrt,min,max,PI}=Math,TAU=PI*2;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
export function rimProfile(f,cut){
 const knit=cut==='beanie', wide=cut==='straw'||cut==='bucket';
 // Forehead contact at y=1608 / 1707 is z=97 / 63, measured on the
 // two GLBs. The men's scan carries more volume behind the ear, not in
 // front of the brow. Seat the turn-up lower than a projecting bill.
 const x=(f?93:79)+(knit?0:wide?3:2),z=f?115:knit?97:99;
 return {x,z,bill:cut==='dad'||cut==='trucker',brim:cut==='bucket'?.047:cut==='straw'?.018:0,
  cy:(f?1595:1694)+(knit?0:wide?11:7),cz:f?-10:-25,
  lift:knit?13:wide?17:15,top:knit?107:cut==='trucker'?113:wide?109:100}
}
export function tailorHat(T,item,f=false,far=false,display=false,light=false){
 const {cut,edition35:style,sku}=item;
 const knit=cut==='beanie',truck=cut==='trucker',straw=cut==='straw',bucket=cut==='bucket',wide=straw||bucket;
 const {x:W,z:D,cy,cz,lift,top:H}=rimProfile(f,cut);
 const lit=style==='night';
 const yarn=new T.Color(item.color),cream=new T.Color(0xfceac7),brown=new T.Color(style==='rose'?0xbb5c4b:style==='salt'?0x35231d:0x784635);
 if(sku==='spraymesh'&&yarn.getHex()===0x224352)yarn.setHex(0x213850);
 const tint=(color,w)=>color.clone().multiplyScalar(w);
 const dark=tint(yarn,.58),high=tint(yarn,1.21);
 const p=[],idx=[],color=[],uv=[],nrm=[],V=(x,y,z)=>new T.Vector3(x,y,z);
 // Surface derivatives are evaluated across the closing seam, including the hat's back.
 function panel(num,rows,zone,cloth,at,closed=false,reverse=false,uvMap){
  const offset=p.length/3,step=num+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<=num;i++){
   const u=i/num,v=j/rows,k=offset+j*step+i;
   const [x,y,z]=at(u,v),c=typeof cloth==='function'?cloth(u,v):cloth;
   p.push(x*.001,(y+(display?150:cy))*.001,(z+(display?-6:cz))*.001);
   color.push(c.r,c.g,c.b);uv.push(...(uvMap?uvMap(u,v):[u,v]),zone);
   if(i&&j){const a=k-step-1,b=k-step,c=k-1;idx.push(...reverse?[a,c,b,b,c,k]:[a,b,c,b,k,c])}
  }
  if(closed)for(let j=0;j<=rows;j++)nrm.push([offset+j*step,offset+j*step+num])
 }
 // Swept seams with a continuous transported frame around the path.
 function thread(path,N,r,c,zone=5,closed=false,m=far?3:5){
  const pts=Array.from({length:N+1},(_,i)=>V(...path(i/N)));
  let axis;
  const rows=pts.map((a,j)=>{
   const t=pts[j<N?j+1:closed?1:N].clone().sub(pts[j?j-1:closed?N-1:0]).normalize();
   if(!axis)axis=abs(t.z)<.85?V(0,0,1):V(0,1,0);
   const b=t.clone().cross(axis).normalize();
   axis=b.clone().cross(t).normalize();return [a,b,axis]
  });
  if(closed)rows[N]=rows[0];
  panel(m,N,zone,c,(u,v)=>{
   const [a,b,h]=rows[Math.round(v*N)],q=typeof r==='function'?r(v):r;
   return a.clone().addScaledVector(h,q*cos(TAU*u)).addScaledVector(b,q*sin(TAU*u)).toArray()
  },true,false,(u,v)=>[u,v*N])
 }
 const n=far?32:64;
 const rim=a=>lift*cos(a)-3.3*sin(a)**2;
 const oval=(a,w,d,h)=>[w*sin(a),h,d*cos(a)];
 function rolled(width,depth,dy,r,c,z=5){
  thread(u=>{const a=TAU*u;return oval(a,width,depth,rim(a)+dy)},n,r,c,z,true)
 }
 const cuff=style==='dock'?39:style==='watch'?43:40;

 function shell(u,t){
  const a=TAU*(u-.5),q=t*PI/2;
  let w,d,y;
  const crease=sin(a*5+.2)*1.9+sin(8*a+.4)*1.25;
  if(knit){
   const radius=pow(max(0,cos(q)),.82),gather=sin(5*a+.44)*pow(t,3)*6.2;
   w=(W+6+gather)*radius;d=(D+7+gather)*radius;
   y=H*sin(q)+rim(a)*(1-t)**2-abs(gather)*.42;
  }else if(wide){
   const t1=smooth((t-.60)/.40),flare=1-(straw?.155:.092)*t-(straw?.845:.908)*t1;
   const pinch=straw?smooth((t-.33)/.58)*(1-.7*t1):0;
   w=(W+3)*flare;d=(D+4)*flare;
   w-=pinch*11*(.6+.4*cos(a*5))*max(0,cos(a));
   d-=pinch*15*(.45+.55*cos(a*3))*max(0,cos(a));
   y=H*(t<.66?t*1.32:.871+.129*sin((t-.66)/.34*PI/2));
   y+=rim(a)*(1-t)+crease*min(1-t,t)*1.25-(straw?29:6)*t1+pinch*(6-8*cos(2*a))*(1-t1);
   if(straw)y-=6*cos(a)*pow(max(0.,cos(a)),5)*smooth((t-.25)*3)*(1-t1);
  }else{
   const ridge=sin(6*a+1.2)*1.05+sin(13*a-.2)*.52;
   const rad=pow(max(0,cos(q)),truck?.57:.82);
   const front=cos(a);
   const panelEase=1.95*sin(q*2.8)*cos(6*a)+(truck?.16:1)*ridge*expFold(t);
   w=(W+3+panelEase)*rad;d=(D+4+panelEase+(truck?3:0)*max(0,front))*rad;
   y=H*sin(q)+rim(a)*(1-t)**2+2.8*t*front*(1-t)-.9*crease*sin(PI*t);
  }
  return [w*sin(a),y,d*cos(a)-t*t*5]
 }
 function expFold(t){return Math.exp(-(((t-.15)/.116)**2))}
 const field=knit?1:straw?2:truck?3:0,steps=far?10:wide?24:18;
 panel(n,steps,field,yarn,shell,true);
 // The inside sweatband turns into a smaller opening at the temples.
 const extra=knit?10:4;
 panel(n,5,0,(u,t)=>t<.55?dark:yarn,(u,v)=>{
  const a=TAU*(u-.5),r=[-17,-15,-11,-6,0,extra][Math.round(v*5)];
  return oval(a,W+r,D+r,rim(a)+[9,1,-2,-3,-3,-.5][Math.round(v*5)])
 },true);
 // Project embroidery onto the actual front triangles. This also
 // follows a pressed fold on the lighter mesh at a distance.
 const rows=new Map();
 if(!knit&&!wide){
  for(let i=0;i<n*steps*6;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   if(p[a+2]<(display?-6:cz)*.001||p[b+2]<(display?-6:cz)*.001||p[c+2]<(display?-6:cz)*.001)continue;
   const x=p[a]*1000,y=p[a+1]*1000-(display?150:cy),z=p[a+2]*1000-(display?-6:cz);
   const dx=(p[b]-p[a])*1000,dy=(p[b+1]-p[a+1])*1000,dz=(p[b+2]-p[a+2])*1000;
   const ex=(p[c]-p[a])*1000,ey=(p[c+1]-p[a+1])*1000,ez=(p[c+2]-p[a+2])*1000;
   const det=dx*ey-dy*ex;
   if(abs(det)<.0001||y>lift+69)continue;
   const tri={x,y,z,dx,dy,dz,ex,ey,ez,det};
   for(let j=Math.floor((y+min(0,dy,ey))/8);j<=Math.floor((y+max(0,dy,ey))/8);j++){
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(tri)
   }
  }
 }
 function face(x,h,s=0){
  const y=rim(0)+h;
  if(!knit&&!wide)for(const a of rows.get(Math.floor(y/8))||[]){
   const u=((x-a.x)*a.ey-(y-a.y)*a.ex)/a.det,v=(a.dx*(y-a.y)-a.dy*(x-a.x))/a.det;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return [x,y,a.z+u*a.dz+v*a.ez+s]
  }
  return [x,y,(D+(knit?8.6:wide?6:truck?6:4))*sqrt(max(.06,1-(x/(W+extra))**2))-(knit?0:wide?h*.010:(truck?.0017:.00335)*h*h)+s]
 }
 function patch(w,h,y,cloth,edge,border){
  const pos=(x,v,k=0)=>face(x,y+v,k+(knit||wide?1.65:.66));
  panel(22,5,0,cloth,(u,v)=>pos((u-.5)*(w-3*abs(v*2-1)**8),(v-.5)*h));
  const corners=t=>{
   const a=t*TAU,X=cos(a),Y=sin(a),b=.265;
   return pos(.5*w*Math.sign(X)*abs(X)**b,.5*h*Math.sign(Y)*abs(Y)**b,.35)
  };
  thread(corners,56,border,edge,5,true,6);
  return (x,z,k=0)=>pos(x,z,k+(knit||wide?1.1:.31))
 }
 const mountains=(base,width,c)=>{
  const xy=[[-1,-.23],[-.34,.31],[.25,-.14],[.55,.135],[1,-.18]];
  thread(t=>{const j=min(3,Math.floor(t*4)),a=xy[j],b=xy[j+1],v=t*4-j;
   return base((a[0]+(b[0]-a[0])*v)*width,(a[1]+(b[1]-a[1])*v)*width,.48)},20,1.35,c,lit?6:5)
 };
 if(knit){
  // Folded cuff, with two rolled edges and a recessed join.
  panel(n,10,1,yarn,(u,v)=>{
   const a=TAU*(u-.5),s=2.8*sin(v*PI)**.3-.65*cos(v*TAU);
   return oval(a,W+6+s,D+6+s,rim(a)+cuff*v-1)
  },true,false,(u,v)=>[u,v*.23]);
  rolled(W+6.1,D+6.1,cuff-1.6,1.36,yarn);
  rolled(W+6.1,D+6.1,.7,1.35,yarn);
  panel(n,2,1,dark,(u,v)=>{
   const a=TAU*(u-.5);return oval(a,W+6-v*17,D+6-v*17,rim(a)+cuff-1-v*3)
  },true);
  const patchBase=patch(40,22,19,new T.Color(style==='watch'?0x674734:0x202124),new T.Color(0x3d3433),.93);
  mountains(patchBase,14,cream)
 }else if(wide){
  const brim=straw?(style==='rose'?94:84):39;
  const edge=(u,t)=>{
   const a=TAU*(u-.5),r=brim*t;
   const fall=(straw?13:34)*t-5.5*t*t;
   const h=rim(a)*(1-.64*t)-fall+t*(3*sin(a*3+.25)+2.4*sin(4*a))+(straw?6:0)*t*t*sin(a)**2;
   return oval(a,W+2+r,D+2+r*.90,h)
  };
  panel(n,far?5:13,straw?2:0,yarn,edge,true,true,(u,v)=>[u*1.47,v*.62]);
  thread(u=>edge(u,1),n,straw?2.5:1.83,straw?yarn:dark,5,true);
  if(!straw)for(const v of [.43,.6,.78,.95])thread(u=>edge(u,v),n,.53,high,5,true);
  const band=item.petals?new T.Color(item.ribbon):straw?brown:style==='forest'?new T.Color(0xceb184):style==='coral'?new T.Color(0xf4e4c8):dark;
  panel(n,4,straw?4:0,band,(u,v)=>{
   const a=TAU*(u-.5);return oval(a,W+5-v*1.4,D+6-v*1.4,rim(a)*(1-.19*v)+3+v*20)
  },true);
  rolled(W+5.1,D+6.1,3.6,1.1,band);
  if(bucket){
   for(const sign of [-1,1])for(const delta of [.11,.15]){
    const eye=(u,r)=>shell(.5+sign*delta+r*.006*cos(TAU*u),.388+r*.023*sin(TAU*u));
    thread(u=>eye(u,1),18,1.2,new T.Color(0xaab0af),5,true);
    thread(u=>eye(u,.48),12,1.36,tint(yarn,.18),5,true)
   }
   for(const y of [.574,.602])thread(u=>shell(u,y),n,.65,dark,7,true)
  }
  if(item.petals)item.petals({panel,shell,thread,far,band,cream,gold:new T.Color(0xffcc62)});
  else{
   const label=patch(36,22,12,straw?brown:new T.Color(0x252625),straw?tint(brown,1.34):high,.87);
   mountains(label,12,cream)
  }
  if(straw){
   const end=display?-87:f?-190:-192;
   for(const side of [-1,1]){
    thread(t=>{
     const a=t*PI*.5,s=display?0:1,r=(W-3)*cos(a)*(.98+.17*sin(PI*t));
     return [side*r,end*(1-pow(1-t,1.52))-1, D*(.27+(display?.14:.68)*sin(a)+s*.09*sin(PI*t))];
    },far?14:32,1.68,tint(brown,.74),5);
    thread(t=>[side*(1.3+3*t),end-2-18*t,D*(display?.41:.95)-t*6],8,1.48,brown,5)
   }
   panel(14,8,5,brown,(u,v)=>[5.6*sin(u*TAU)*sin(PI*v),end-2-7*cos(PI*v),D*(display?.41:.95)+5*cos(u*TAU)*sin(PI*v)],true)
  }
 }else{
  const bill=(u,v)=>{
   const q=sin(PI*(u-.5)),e=max(0,1-q*q),dip=(truck?14:20)*q*q;
   const x=(W-14+5*sin(v*PI*.87))*q;
   const inner=(D-1.5)*sqrt(max(.001,1-(x/W)**2));
   const z=inner*(1-v)+v*(D+3+66*pow(e,.34));
   return [x,rim(0)-1-dip*(.7+.3*v)-4*v-12*v*v-2*e*sin(PI*v),z]
  };
  panel(far?24:48,10,0,yarn,bill,false,true,(u,v)=>[u*.35,v*.48]);
  thread(u=>bill(u,1),48,1.65,lit?high:yarn,lit?6:5);
  for(const side of [0,1])thread(v=>bill(side,v),12,1.43,yarn);
  panel(far?20:42,3,0,dark,(u,v)=>{const t=bill(u,v);t[1]-=1.65;return t});
  for(const side of [0,1])panel(18,1,0,dark,(u,v)=>{const t=bill(side,u);t[1]-=1.65*v;return t});
  panel(far?20:42,2,0,dark,(u,v)=>{const t=bill(u,1);t[1]-=1.65*v;return t});
  for(let i=0;i<(far?2:5);i++){
   const row=.92-i*.071;
   thread(u=>{const p=bill(u,row);p[1]+=.45;return p},far?18:38,.48,i%2?high:tint(yarn,.74),7)
  }
  rolled(W+3,D+4,1.2,1.63,dark);
  if(style==='salt'||style==='spray'){
   thread(t=>face((t-.5)*1.57*W,7,3),40,2.18,style==='salt'?cream:new T.Color(0xd96d59))
  }
  for(let j=0;j<6;j++){
   const a=truck?(j+.5)/6:j/6;
   thread(v=>shell(a,.988*v),steps,1.09,tint(yarn,.77));
   if(!far)thread(v=>shell(a+.005,.977*v),steps,.49,high,7);
   if((truck&&j===3)||far)continue;
   const ctr=truck?j/6:(j+.5)/6;
   thread(u=>shell(ctr+.007*cos(TAU*u),.479+.021*sin(TAU*u)),15,1.18,dark,5,true);
   thread(u=>shell(ctr+.004*cos(TAU*u),.479+.0115*sin(TAU*u)),12,1.11,tint(yarn,.17),5,true)
  }
  panel(22,6,0,dark,(u,v)=>oval(TAU*u,6.2*cos(PI*(v-.5)),6.2*cos(PI*(v-.5)),H+1+3.6*sin(PI*(v-.5))).map((x,j)=>j===2?x-5:x),true);
  const c=truck?patch(82,35,31,tint(yarn,.78),cream,1.74):(x,y,h)=>face(x,29+y,h-.86);
  const sun=truck?-13:14,sunY=truck?.85:9,radius=truck?10:6.2;
  panel(24,5,lit?6:5,new T.Color(truck?0xf8af65:0xdb5739),(u,v)=>c(sun+radius*cos(u*TAU)*v,sunY+radius*sin(u*TAU)*v,1.60-.45*v*v),true,true);
  for(const h of [-8,-2])thread(u=>c((u-.5)*(truck?60:51),h+2.45*sin(TAU*u+.25),2.3),36,2.02,cream,lit?6:5,false,7)
 }
 const g=new T.BufferGeometry();
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setAttribute('thread108',new T.Float32BufferAttribute(uv,3));
 g.computeVertexNormals();
 const normal=g.attributes.normal,q=V(0,0,0);
 for(const [i,j] of nrm){
  q.fromBufferAttribute(normal,i).add(V(normal.getX(j),normal.getY(j),normal.getZ(j))).normalize();
  normal.setXYZ(i,q.x,q.y,q.z);normal.setXYZ(j,q.x,q.y,q.z)
 }
 // Preserve the complete weave and silhouette on lighter graphics.
 // Skip the optional per-pixel normal perturbation in that mode.
 const m=material(T,far||light),mesh=new T.Mesh(g,m);
 mesh.name=item.name;mesh.userData.sku=sku;
 if(knit)mesh.userData.knit703=mesh.userData.lowDome=true;
 mesh.userData.crown108=rimProfile(f,cut);
 return mesh
}
function material(T,far){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>far?'millinery-distant':'millinery';
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 thread108;varying vec3 weave108;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweave108=thread108;');
  s.fragmentShader='varying vec3 weave108;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 q=weave108.xy;
  float zone=weave108.z;
  float pi2=6.2831853;
  float relief=0.;
  float fibre=1.;
  if(zone<.5){
    vec2 twill=q*vec2(339.,109.);
    float f=1.-smoothstep(.25,.98,length(fwidth(twill)));
    relief=f*(sin(pi2*(twill.x+.25*twill.y))*.11+.12*sin(pi2*twill.y));
    fibre=1.+relief+.047*cos(q.x*56.+4.*sin(q.y*23.))+.021*sin(63.*q.y+sin(q.x*213.));
  }else if(zone<1.5){
    vec2 k=q*vec2(56.,24.);
    float t=fract(k.x)-.5;
    float s1=cos(6.28318*t);
    float stitch=cos(pi2*(k.y-abs(t)*1.08));
    vec2 fw=fwidth(k);
    float rib=(.50+.5*s1)*(1.-smoothstep(.50,1.18,fw.x));
    float loop=(1.-smoothstep(.24,1.,fw.y))*(1.-smoothstep(.39,.94,fw.x));
    relief=.99*rib+.044*stitch*loop+.052*cos(2.*pi2*t)*loop;
    fibre=.59+.72*rib+.070*stitch*loop+.031*loop*sin(3.*pi2*(k.y-abs(t)*.92));
  }else if(zone<2.5){
    vec2 k=q*vec2(57.,16.);
    vec2 s=vec2(k.x+k.y,k.y-k.x);
    vec2 t=fract(s)-.5;
    float w=mod(floor(s.x)+floor(s.y),2.)<.5?t.x:t.y;
    float fw=length(fwidth(k));
    float blend=1.-smoothstep(.36,1.1,fw);
    relief=blend*(.42*cos(pi2*w)+.05*sin(pi2*w*4.));
    fibre=1.+.46*relief+.072*sin(pi2*(floor(k.x)+floor(k.y)*17.)*.76)*blend;
  }else if(zone<3.5){
    if(abs(q.x-.5)>.229&&q.y>.055){
     vec2 k=q*vec2(105.,29.);
     vec2 t=abs(fract(vec2(k.x+k.y,k.x-k.y))-.5);
     float grid=min(t.x,t.y);
     float blend=1.-smoothstep(.28,.82,length(fwidth(k)));
     float net=smoothstep(.11,.245,grid)*blend;
     fibre=.92-.73*net;
     relief=.32*(1.-net);
    }
  }else if(zone<4.5){
    float chevron=abs(fract(q.x*34.)-.5);
    float edge=abs(.7-q.y-.79*chevron);
    float stripe=max(1.-smoothstep(.048,.105,edge),smoothstep(.35,.42,abs(q.y-.5)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.62,.38),stripe);
    relief=.16*stripe;
  }else if(zone<5.5){
    fibre=1.+.068*cos(37.6991*q.y)*(1.-smoothstep(.055,.2,fwidth(q.y)));
  }else if(zone>6.5){
    fibre=.87+.27*step(.25,fract(q.y*1.34));
  }
  diffuseColor.rgb*=fibre;
  `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(weave108.z>5.5&&weave108.z<6.5)totalEmissiveRadiance+=diffuseColor.rgb*1.65;');
  if(!far)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
    vec3 cx=cross(py,normal),cy=cross(normal,px);
    float det=dot(px,cx);
    vec3 grad=sign(det)*(dFdx(relief)*cx+dFdy(relief)*cy);
    normal=normalize(max(abs(det),1e-11)*normal-.00084*grad);
   `);
 };
 return mat
}
