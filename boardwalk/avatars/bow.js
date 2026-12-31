// A half-up gather over the original loose scan. The silk doubles back
// inside each folded wing and two bias-cut ends trail the movement.
const {sin,cos,abs,pow,min,max,PI}=Math,tau=2*PI;
const sat=x=>min(1,max(0,x)),ease=t=>(t=sat(t),t*t*(3-2*t));
function shape(T,covered,knit,far){
 const pos=[],rgb=[],uv=[],idx=[],loose=[],drop=[];
 const V=(...a)=>new T.Vector3(...a);
 const h=covered?(knit?1501:1517):1606,z0=covered?-188:-165;
 let seed=295;
 function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 function sample(x,y,z,s,u,v,fall=0,depth=0){
  pos.push(x/1000,y/1000,z/1000);uv.push(u,v);rgb.push(s,s,s);
  if(far)return;
  loose.push(fall*.014,fall*depth*.003,-fall*.002);
  drop.push(0,fall*.009,-fall*.013)
 }
 function sheet(m,n,evalAt){
  const start=pos.length/3;
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const a=start+i*(n+1)+j;
   evalAt(i/m,j/n);
   if(j<n&&i<m)idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
  }
 }
 // Follow each traced curl across its own curved part line, from the
 // temples to a 25 mm wide anchor at the base of the gathered crown.
 if(!covered)for(const side of [-1,1]){
  const count=far?6:10;
  for(let i=0;i<count;i++){
   const t=i/(count-1),phi=i*1.59+side,b=sin(phi),drift=4*b;
   const pts=[
    [64+3*t,1561+64*t,61+5*b],[103-19*t+6*b,1558+81*t,37-14*t],
    [140-36*t+3*b,1545+78*t+drift,3+drift],[150-36*t-3*b,1536+80*t+drift,-47],
    [140-32*t+3*b,1550+68*t,-92+drift],[110-22*t,1573+50*t+drift,-127+drift],
    [55-12*t,1591+33*t,-155+10*t],[20,1598+20*t,-162+7*t],[5,1606,-153]
   ];
   const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>V(side*x,y+side*2*b,z)),false,'catmullrom',.56);
   const width=(11+4*rnd())*(far?1.55:1),depth=6+2*rnd(),tone=.9+.19*rnd();
   const axis=V(0,1,0),v=V(),b1=V(),prev=V(),q=new T.Quaternion();
   let old=-1;
   sheet(far?11:25,far?5:9,(u,f)=>{
    const v0=curve.getPoint(u),along=curve.getTangent(u);
    if(old!==u){
     if(old<0)axis.addScaledVector(along,-along.dot(axis)).normalize();
     else axis.applyQuaternion(q.setFromUnitVectors(prev,along));
     prev.copy(along);old=u
    }
    const ang=f*tau+phi*.2+.65*sin(7*u+phi);
    b1.crossVectors(along,axis).normalize();
    const taper=(.074+.926*pow(sin(PI*u),.49))*(1-.93*pow(u,9));
    const groove=1+.067*sin(5*ang+phi+u*2.8)+.05*cos(3*ang+phi);
    v.copy(v0).addScaledVector(axis,width*taper*cos(ang)).addScaledVector(b1,depth*taper*groove*sin(ang));
    const damp=ease(u/.25)*(1-ease((u-.78)/.22));
    v.x-=side*damp*(2+4*t+7*(1-ease((u-.23)/.27)));
    v.y+=damp*(7*t*u+5*sin(10*u+.42*i)*sin(u*PI)+5*t*(1-ease((u-.31)/.34)));
    v.x-=side*damp*(6*t*ease((t-.38)/.51)+2.1*b);
    v.z+=damp*(4*sin(7*u+phi)+1.7*b);
    const bridge=ease((u-.76)/.2);
    v.z+=bridge*14;
    const l=tone*(1.22+.13*cos(7*u+phi)+.083*sin(3*ang+phi));
    sample(v.x,v.y,v.z,l,.6*f+i*.097,u)
   })
  }
 }
 const silkStart=idx.length;
 const tilt=covered?.012:-.036;
 function silk(x,y,z,s,u,v,fall=0){
  const Y=h+y+tilt*x;
  const under=covered?0:ease((h-Y-5)/68);
  sample(x,Y,z0+z-under*20+(.0014*x*x),s,u,v,fall,x*.011)
 }
 for(const side of [-1,1]){
  // Tail, hanging by its narrowest point. Sit flat at the knot then
  // relax to full width, rolling the lower edge toward the combed wave.
  const q=side<0?1:-1;
  sheet(far?10:26,far?5:12,(u,v)=>{
   const w=2*v-1,d=sin(u*PI),end=ease((u-.72)/.28);
   const width=10+6.5*ease(u/.47)+2*d;
   const x=side*(6+42*u+7*sin(5*u+.5*q)*d+w*width+.8*end);
   const y=-6-u*((covered?94:122)+7*q)+w*8*u+end*(3+4*w);
   const z=-14+4*cos(u*9)+w*6*sin(u*5+q*.4)+3*w*w+u*(covered?12:8);
   const l=.74+.19*d+.07*w+.09*sin(u*10+q)+.08*pow(abs(w),14);
   silk(x,y,z,l,u*2,v,ease((u-.21)/.79))
  });
  // A continuous gathered loop. The long edges converge under the
  // keeper, with a raised ridge along the fold rather than a sharp tip.
  sheet(far?14:34,far?7:16,(u,v)=>{
   const w=2*v-1,f=PI*u,span=sin(f),rise=pow(max(0,span),.83);
   const fan=10+19*rise,curl=1-.13*w*w;
   const x=side*(2+76*rise*(1-.027*cos(w*PI)+.018*w)+1.2*w);
   const y=w*fan+8*span+3*side*span;
   const pleat=6.8*sin(w*PI*1.42+.1)*(.43+.77*(1-rise));
   const z=-10-10*sin(2*f)*curl+pleat+.8*side+3*w*w-4*rise-10*(1-rise);
   const l=.61+.43*rise+.05*side*w+.065*cos(2*PI*w)+.082*pow(abs(w),16);
   silk(x,y,z,l,2*u,v)
  });
 }
 // The short front keeper folds across the actual centre of both wings.
 sheet(far?12:26,far?6:12,(u,v)=>{
  const w=2*v-1,a=tau*u,r=1+.055*sin(PI*w*1.8);
  silk(w*(15.2+1.1*cos(2*a))+.86*sin(a),15.2*sin(a)*r+1.4*w,-12-18.2*cos(a)*r,1+.07*sin(PI*w)+.12*pow(abs(w),14),u,v)
 });
 const g=new T.BufferGeometry();
 for(const [key,arr,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
 g.setIndex(idx);g.computeVertexNormals();
 if(silkStart)g.addGroup(0,silkStart,0);
 g.addGroup(silkStart,idx.length-silkStart,1);
 g.morphTargetsRelative=true;
 if(!far)g.morphAttributes.position=[loose,drop].map(a=>new T.Float32BufferAttribute(a,3));
 return g
}
let tile;
function weave(T){
 let state=295;
 const random=()=>(state=Math.imul(1664525,state)+1013904223>>>0,state/4294967296);
 const w=512,h=128,rgba=new Uint8Array(4*w*h);
 const shades=Array.from({length:w},(_,k)=>.72+.44*random()+.10*sin(k*.48)+.095*sin(k*.191)+.058*cos(k*1.72));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=y/h,u=x/w,offset=3*sin(9*t+12*u)+2*cos(11*t+5*u);
  const l=(shades[(x+Math.round(offset))&511]+(random()-.5)*.23)*(.94+.1*sin(12*t+29*u));
  const j=(y*w+x)*4;rgba[j]=rgba[j+1]=rgba[j+2]=min(255,234*l);rgba[j+3]=255
 }
 const map=new T.DataTexture(rgba,w,h);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.anisotropy=4;map.needsUpdate=true;return map
}
const cache=new Map();
export function bow(T,anchor,group,far,{profile,hat,man}={}){
 const covered=hat&&!hat.userData.earcups,knit=!!hat?.userData.knit703;
 const original=man.material;
 let folded=null;
 if(!covered&&man){
  folded=man.material=original.clone();
  const prev=original.onBeforeCompile;
  folded.customProgramCacheKey=()=>original.customProgramCacheKey()+'/halfUp';
  folded.onBeforeCompile=function(s,r){
   prev.call(this,s,r);
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float curl=smoothstep(1.514,1.549,position.y)*(1.-smoothstep(1.592,1.651,position.y));
    curl*=smoothstep(.103,.138,abs(position.x))*(1.-smoothstep(.010,.060,position.z));
    transformed.x*=1.-.124*curl;`)
  }
 }
 const key=[covered?knit?'knit':'cap':'loose',far].join('/');
 let entry=cache.get(key);
 if(!entry){entry={g:shape(T,covered,knit,far),users:0};cache.set(key,entry)}
 entry.users++;
 const strands=new T.MeshStandardMaterial({map:tile??=weave(T),side:T.DoubleSide,roughness:.56,vertexColors:true});
 const ribbon=new T.MeshStandardMaterial({color:'#a7223b',side:T.DoubleSide,roughness:.38,metalness:.09,vertexColors:true});
 ribbon.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float rib=abs(2.*vRibbon.y-1.);
   float edge=smoothstep(.932,.94,rib)*(1.-smoothstep(.967,.98,rib));
   diffuseColor.rgb*=1.+.018*sin(vRibbon.y*230.)+.17*edge;`);
  s.vertexShader='varying vec2 vRibbon;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRibbon=uv;');
  s.fragmentShader='varying vec2 vRibbon;\n'+s.fragmentShader
 };
 const mesh=new T.Mesh(entry.g,[strands,ribbon]);
 mesh.name='Half-up ribbon';mesh.frustumCulled=false;mesh.castShadow=!far;anchor.add(mesh);
 function setColor(v){strands.color.set(/^#[0-9a-f]{6}$/i.test(v)?v:'#713722')}
 setColor(profile?.island70?.hairColor);
 const w=mesh.morphTargetInfluences,v=[0,0],last=new T.Vector3(),q=last.clone();
 let fresh=true,dead=false;
 function update({action,dt,progress}){
  if(far)return;
  q.setFromMatrixPosition(anchor.matrixWorld);
  if(fresh||!(dt>0)||dt>.14||q.distanceTo(last)>.24){fresh=false;w.fill(0);v.fill(0);last.copy(q);return}
  last.copy(q);
  const pace=action==='run'?.72:action==='walk'?.26:0;
  const h=dt/Math.ceil(dt*120);
  for(let j=0;j<2;j++){
   const target=pace*(j?.73+.27*cos(tau*2*(progress||0)):sin(tau*(progress||0)));
   for(let k=0;k<Math.ceil(dt*120);k++){
    v[j]+=h*(242*(target-w[j])-17*v[j]);w[j]=min(1,max(-1,w[j]+v[j]*h))
   }
  }
 }
 function dispose(){
  if(dead)return;dead=true;if(folded){if(man.material===folded)man.material=original;folded.dispose()}mesh.removeFromParent();ribbon.dispose();strands.dispose();
  if(!--entry.users){entry.g.dispose();cache.delete(key)}
  if(!cache.size){tile.dispose();tile=null}
 }
 return {mesh,setColor,dispose,update}
}
