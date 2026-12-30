import {glassBatch,mansionUpper,planter} from './mansion21.js';
// Survey in metres. The same model and release points are used in the
// visiting room and on the public facade. Never relay a private room point.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
const min=Math.min,max=Math.max,clamp=(x,a,b)=>max(a,min(b,x));
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export const house20={x:0,y:5.54,z:-40.68,upper:4.2,left:-9.25,right:10.75,front:5.4,end:16.1,edge:9.5};
export const basin20={left:-5.6,right:7.4,back:9.9,front:14.95,surface:-.21,bottom:-1.92};
const {left:L,right:R,back:B,front:F,surface:S}=basin20;
const {upper:H,left:W,right:E,front:Z,end:END,edge:EDGE}=house20;
const abovePool=(x,z)=>x>L&&x<R&&z>B&&z<F;
// The coping and the full stair flight are two-way ramps. A swimmer
// approaching the edge from depth rises before reaching the coping.
// Feather both sides of the stairs so lateral approaches stay continuous.
function shallow(x,z){
 const edge=min(x-L,R-x,z-B,F-z);
 const stairs=1-ease((Math.abs(z-12.42)-1.04)/.63);
 return min(ease(edge/.63),1-stairs*(1-ease((x-L)/1.83)))
}
// Allow no dive at wading depth. Reach zero submersion before the
// swim-to-walk threshold, even on a diagonal crossing the steps.
const diveLimit=(x,z)=>1.077*ease(min(x-L-.56,R-x-.2,z-B-.2,F-z-.2)/1.59);
const jumping=(x,z)=>x>L+.41&&x<R-.41&&z>EDGE-.5;
export function validTerrace20(p){
 if(!p||![p.x,p.y,p.z].every(Number.isFinite))return false;
 const y=p.y-house20.y,z=p.z-house20.z;
 return p.x>=W&&p.x<=E&&z>Z&&z<=END&&y<=H+2.22&&
  (y>=-.02||y>=-1.45&&abovePool(p.x,z))
}
export function poolSwimming20(p){
 return validTerrace20(p)&&abovePool(p.x,p.z-house20.z)&&p.y<=house20.y-.16
}

// Calm, translucent pool. Keep impact rings on the horizontal surface only.
// A single pass shades the clear end wall with four soft underwater lights.
function water(group,facade){
 const uniforms={clock:{value:0},impact:{value:new T.Vector3(0,0,-10)}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`uniform float clock;uniform vec3 impact;varying vec2 p;varying float r;varying vec3 eye;
 void main(){
  p=position.xy;float d=length(p-impact.xy);float t=clock-impact.z;
  r=sin(14.*(d-t*2.6))*exp(-3.8*abs(d-t*2.6)-1.42*t);
  float h=.005*sin(p.x*1.7+clock*.85)+.003*cos(p.y*3.9+clock*1.1)+.078*r;
  vec4 world=modelMatrix*vec4(p,h,1.);
  eye=cameraPosition-world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`,fragmentShader:`uniform float clock;varying vec2 p;varying float r;varying vec3 eye;
 void main(){
  float m=sin(2.23*p.x+.71*p.y+.83*clock);
  float w=sin(p.y*5.48+.57*m-.63*clock);
  float f=pow(1.-abs(dot(normalize(eye),normalize(vec3(.022*m,1.,.043*w)))),3.);
  vec3 c=mix(vec3(.025,.52,.559),vec3(.68,.907,.958),.075+.046*w+.74*f);
  c+=vec3(.81,.91,.964)*abs(r);
  gl_FragColor=vec4(c,.214+.29*f+.016*m+.37*abs(r));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 mat.forceSinglePass=true;
 const top=new T.Mesh(new T.PlaneGeometry(R-L,F-B,42,18),mat);
 top.name='Infinity • sheltered turquoise water';top.renderOrder=3;
 top.rotation.x=-Math.PI/2;top.position.set((L+R)/2,S,(B+F)/2);group.add(top);
 const wall=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 coord;void main(){
  vec2 q=vec2(fract(coord.x*4.)-.5,coord.y-.685);
  float light=exp(-109.*q.x*q.x-19.*q.y*q.y);
  float line=smoothstep(.965,.999,coord.y);
  vec3 tint=mix(vec3(.011,.279,.333),vec3(.098,.742,.732),coord.y);
  gl_FragColor=vec4(tint+vec3(1.,.634,.226)*light*.72+line*.32,.302+.171*(1.-coord.y)+.26*light+.16*line);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 wall.forceSinglePass=true;
 const base=facade?-1.417:basin20.bottom;
 const pane=new T.Mesh(new T.PlaneGeometry(R-L,S-base),wall);
 pane.name='Infinity • recessed clear front';pane.renderOrder=3;
 pane.position.set(top.position.x,(S+base)/2,F);group.add(pane);
 return {tick(t){uniforms.clock.value=t},wake(x,z){uniforms.impact.value.set(x-top.position.x,top.position.z-z,uniforms.clock.value)},
 dispose(){for(const m of [top,pane]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}}
}

export function addBeachDeck(group,{ox,oy,oz,clips=[],solids=[],facade=false}){
 const panes=glassBatch(group),kit=coastalKit(group),b=kit.build('Ocean Modern • sun terraces');
 const oak='wood:#a26544',teak='wood:#ce9265',honey='wood:#dda977',light='paint:#fff0d4',
  steel='metal:#376270',silver='metal:#c6dbdc',tile='stone:#6dbdc5',foam='stone:#f2e4cd',aqua='paint:#257184',glow='glow:#ffd492';
 const box=(x,y,z,w,h,d,m)=>b.box(x,y,z,w,h,d,m);
 function block(x,y,z,w,h,d,solid=true){
  const bounds=[x-w/2,x+w/2,z-d/2,z+d/2,y,y+h];
  clips.push(bounds);if(solid)solids.push(bounds)
 }
 function boards(l,r,a,c,h){
  const count=Math.ceil((c-a)/.206),span=(c-a)/count;
  b.caster(true);box((l+r)/2,h-.154,(a+c)/2,r-l,.224,c-a,light);b.caster(false);
  for(let j=0;j<count;j++){
   const z=a+(j+.5)*span;
   box((l+r)/2,h-.021,z,r-l-.006,.042,span-.007,[oak,teak,teak,honey,teak][j%5]);
   for(const x of [l+.104,r-.104])box(x,h+.002,z,.018,.004,.018,silver)
  }
  if(h>0)block((l+r)/2,h-.264,(a+c)/2,r-l,.26,c-a,false)
 }
 boards(W,E,Z,B,0);
 // A clear overhang removes the opaque timber lip between the
 // pavement eye line and the full-height glazed tank front.
 if(facade){
  boards(W,L,F,END,0);boards(R,E,F,END,0);
  // Clear structural glass floor across the street-side reveal.
  panes.panel(L,F,R,F,S,-S);panes.floor(L,R,F,END);
  for(let i=0;i<4;i++)box(L+(i+.5)*(R-L)/4,-.581,F+.001,.135,.058,.046,glow)
 }
 else boards(W,E,F,END,0);
 boards(W,L,B,F,0);boards(R,E,B,F,0);boards(W,E,Z,EDGE,H);
 for(const [top,end] of [[0,END],[H,EDGE]]){
  const run=(x,z,u,v,n)=>{
   const dx=(u-x)/n,dz=(v-z)/n;
   for(let i=0;i<n;i++){
    const X=x+dx*i,A=z+dz*i;
    panes.panel(X,A,X+dx,A+dz,top+.044,.932);
    box(X,top+.504,A,.028,.975,.028,steel);
    box(X,top+.093,A,.063,.153,.074,silver)
   }
   box((x+u)/2,top+.981,(z+v)/2,Math.abs(x-u)+.032,.039,Math.abs(z-v)+.032,steel);
  };
  // Level glass cap above the spillway preserves the clear street sightline.
  const lip=end-.055;
  if(top)run(W+.055,lip,E-.055,lip,11);
  else{
   run(W+.055,lip,L,lip,2);run(R,lip,E-.055,lip,2);
   panes.panel(L,lip,R,lip,.016,.976);
   box((L+R)/2,.982,lip,R-L,.018,.021,silver)
  }
  for(const x of [W+.055,E-.055]){
   run(x,lip,x,Z,top?3:6);
   block(x,top,(Z+end)/2,.072,.998,end-Z)
  }
  block((W+E)/2,top,end-.055,E-W,1.015,.072,top===0);
  if(top)for(const [l,r] of [[W,L+.16],[R-.16,E]])block((l+r)/2,H,EDGE-.055,r-l,1.015,.072)
 }
 // Four corner ferns, outside the exterior door and jumping lanes.
 for(const [x,y,z] of [[W+.62,0,END-.67],[E-.62,0,END-.67],[W+.58,H,EDGE-.61],[E-.62,H,EDGE-.62]]){
  planter(b,x,y,z,.97);
  block(x,y,z,.591,1.485,.591)
 }
 // Keep the entire centre clear. Only one pair of loungers on the
 // outside shoulder, and a compact cafe table at the opposite end.
 for(const [x,z] of [[9.13,10.93],[9.13,13.56]]){
  b.repeat('Terrace • seagrass beds',x,0,z,0,p=>{
   for(const s of [-1,1])for(const t of [-1,1])p.box(s*.292,.185,t*.736,.079,.37,.077,steel);
   p.box(0,.32,0,.718,.134,1.987,oak);
   p.box(0,.407,.353,.64,.076,1.305,'fabric:#4dbbb9');
   p.box(0,.688,-.58,.649,.089,.847,'fabric:#fff4cb',.781);
   p.box(0,.938,-.759,.62,.12,.21,'fabric:#e7855c',.781)
  });
  block(x,0,z,.73,1.09,2)
 }
 const cafeX=-7.78;
 b.tube(cafeX,H+.05,7.52,cafeX,H+.71,7.52,.12,.052,steel,10);
 b.tube(cafeX,H+.71,7.52,cafeX,H+.782,7.52,.505,.512,honey,24);
 block(cafeX,H,7.52,1.04,.79,1.04);
 for(const s of [-1,1]){
  const z=7.52+s*.893;
  b.repeat('Sunset cafe • two sling chairs',cafeX,H,z,s>0?Math.PI:0,p=>{
   for(const t of [-1,1])for(const u of [-1,1])p.box(.214*u,.211,.21*t,.045,.423,.051,oak);
   p.box(0,.443,0,.553,.088,.534,'fabric:#1eada1');
   p.box(0,.684,-.241,.53,.464,.055,'fabric:#ffeab7',-.078)
  });
  block(cafeX,H,z,.57,.956,.548)
 }
 // A recessed water basin, mosaics, inset lights, broad entry steps and
 // a polished ladder at the opposite side. No opaque plane in the water.
 box((L+R)/2,-1.99,(B+F)/2,R-L+.12,.14,F-B+.12,tile);
 for(const x of [L-.045,R+.045])box(x,-.964,(B+F)/2,.09,1.92,F-B,tile);
 box((L+R)/2,-.963,B-.038,R-L,1.922,.076,tile);
 for(let j=0;j<=26;j++){
  const x=L+j*.5;
  box(x,-1.911,(B+F)/2,.014,.016,F-B,aqua);
  box(x,-.96,B+.009,.013,1.87,.016,aqua);
  if(j%4===1)box(x,-.61,B+.024,.149,.092,.059,glow)
 }
 for(let i=0;i<=10;i++){
  const z=B+(F-B)*i/10;
  box((L+R)/2,-1.91,z,R-L,.016,.013,aqua);
  for(const s of [-1,1])box(s===-1?L-.075:R+.075,.016,z,.15,.052,.494,foam)
 }
 for(const z of [B-.073,F+.073])box((L+R)/2,.018,z,R-L,.053,.146,foam);
 for(let i=0;i<7;i++){
  const x=L+(i+.5)*1.83/7,y=-(i+1)*.218;
  box(x,(y-1.92)/2,12.42,.268,1.92+y,2.08,'stone:#b4ddd6');box(x,y+.008,12.42,.254,.016,2.022,foam)
 }
 for(const z of [12.02,12.82]){
  const rod=(x,y,X,Y)=>b.tube(x,y,z,X,Y,z,.043,.043,silver,10);
  rod(R+.25,0,R+.25,.566);rod(R-.205,.566,R-.205,-1.59);
  for(let j=0;j<10;j++){
   const a=j*Math.PI/10,c=a+Math.PI/10;
   rod(R+.0225+.2275*Math.cos(a),.566+.2275*Math.sin(a),R+.0225+.2275*Math.cos(c),.566+.2275*Math.sin(c))
  }
 }
 for(let i=0;i<6;i++)box(R-.206,-.149-i*.263,12.42,.147,.044,.784,i%2?steel:foam);
 if(facade)mansionUpper(b,panes,house20,basin20);
 const releasePanes=panes.finish();
 const mesh=b.finish(),water20=water(group,facade);
 const physics=createDeckMovement20(ox,oy,oz);
 return Object.assign(physics,{mesh,tick:water20.tick,wake:water20.wake,dispose(){
  releasePanes();water20.dispose();mesh.removeFromParent();
  mesh.traverse(o=>{o.dispose?.();o.geometry?.dispose();if(o.material&&!o.material.userData?.coastShared)o.material.dispose()})
 }})
}

// Contact is evaluated against the concrete shell, separately from the
// animated water surface. Measurements do not depend on render framerate.
export function createDeckMovement20(ox=house20.x,oy=house20.y,oz=house20.z){
 let owner=null,climb=null,sub=0,goal=0,carrying=false,falling=false;
 const surface=(x,z,y)=>{
  if(!Number.isFinite(x+z)||x<W||x>E||z>END)return null;
  if(y>=oy+3.14&&z<=EDGE)return [oy+H,'wood'];
  if(abovePool(x,z))return [oy+S*shallow(x,z),'water'];
  return [oy,'wood']
 };
 const seats=[[9.13,0,10.93,0,true],[9.13,0,13.56,0,true],[-7.78,H,6.627,0,false],[-7.78,H,8.413,Math.PI,false]]
  .map(([x,y,z,angle,recline])=>({kind:'bench',x:ox+x,y:oy+y,z:oz+z,angle,recline,
   label:recline?'Recline by the pool':'Sit at the terrace table',seatHeight:recline?.446:.487,half:0}));
 function seatAt(p){
  let best=Infinity,out;
  for(const q of seats){
   if(Math.abs(p.y-q.y)>.14)continue;
   const x=Math.abs(p.x-q.x),z=(p.z-q.z)*Math.cos(q.angle),d=x*x+z*z;
   if(x<1.142&&z>(q.recline?-.38:-.32)&&z<(q.recline?1.93:.61)&&d<best){out=q;best=d}
  }
  return out
 }
 const wet=p=>!!p&&abovePool(p.x-ox,p.z-oz)&&p.y<=oy-.04;
 function ladder(p){
  if(!wet(p)||climb||p.y<oy-.61)return false;
  const x=p.x-ox,z=p.z-oz;
  return x>R-1.47&&Math.abs(z-12.42)<.89
 }
 function pullUp(){
  if(climb)return true;
  if(!ladder(owner))return false;
  climb={x:owner.x,y:owner.y,z:owner.z,t:0};goal=sub=0;
  return true
 }
 function ascend(p,air,dt){
  if(!climb)return;
  const q=climb,t=q.t=min(1,q.t+dt/1.16);
  const grip=ease(t/.29),rise=ease((t-.24)/.52),step=ease((t-.64)/.36);
  const x=ox+R-.513;
  p.x=q.x+(x-q.x)*grip+1.237*step;
  p.z=q.z+(oz+12.42-q.z)*grip;
  p.y=air.y=q.y+(oy-q.y)*rise+.177*Math.sin(Math.PI*rise);
  p.yaw=Math.PI/2;
  if(t>=1){climb=null;p.y=air.y=oy}
 }
 function vertical(p,dt,axis){
  owner=p;
  if(!wet(p)||climb){sub=goal=0;return}
  const bed=diveLimit(p.x-ox,p.z-oz);
  goal=clamp(axis===-2?.92:goal-axis*dt*2.54,0,bed);
  sub=clamp(sub+clamp(goal-sub,-dt*3.12,dt*2.75),0,bed);
 }
 // A jumper can pass the outer guard only when both feet are higher
 // than the top rail. Once clear, carry through the shallow coping lip.
 function move(room,p,dx,dz,air){
  if(climb)return;
  const n=Math.ceil(Math.hypot(dx,dz)/.071);
  if(!n||n>120)return;
  const step=(u,v)=>{
   const x=p.x-ox,z=p.z-oz,U=x+u,V=z+v;
   if(max(z,V)<Z+.01){room.advance(p,u,v);return}
   const over=z<=EDGE&&p.y>=oy+3.14;
   if(over&&!falling&&V>EDGE-.374){
    if(!jumping(U,V)||!air.flying||air.y<oy+H+1.044)return;
    carrying=true
   }
   if(carrying&&v<0)return;
   if((carrying||falling)&&air.flying){
    if(U<L+.31||U>R-.31||V>F-.32)return;
    if(abovePool(U,V)){falling=true;carrying=false}
   }
   // Resolve the two axes independently against the actual room. The
   // old inset bounds rejected *both* axes as soon as the feet got wet
   // before reaching the inset, stranding the player on the pool rim.
   const floor=room.valid(ox+U,oz+V,p.y);
   if(!floor)return;
   if(!wet(p)&&!air.flying&&Math.abs(floor[0]-p.y)>.27)return;
   p.x=ox+U;p.z=oz+V
  };
  for(let j=0;j<n;j++){
   if(dx)step(dx/n,0);
   if(dz)step(0,dz/n)
  }
 }
 function follow(room,p,air,dt){
  if(!air.flying){carrying=falling=false;return}
  if(carrying&&p.z-oz<B+.337)move(room,p,0,dt*2.69,air)
 }
 function level(p){
  if(climb)return p.y;
  const x=p.x-ox,z=p.z-oz;
  return oy+S*shallow(x,z)-min(sub,diveLimit(x,z))
 }
 return {surface,move,seatAt,wet,vertical,ascend,follow,pullUp,level,ladder,
  get climbing(){return !!climb},get progress(){return climb?.t||0},get depth(){return sub},
  get carrying(){return carrying||falling},ox,oy,oz,waterY:oy+S}
}
