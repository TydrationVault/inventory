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
const inStair=(x,z)=>x<L+1.83&&z>=11.38&&z<=13.46;
const shallow=(x,z)=>inStair(x,z)?ease((x-L)/1.83):1;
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

// One transparent draw for the water, no offscreen renderer or lights.
// Moving caustic filaments and crossing swells share the room clock.
function water(group,facade){
 const g=new T.PlaneGeometry(R-L,F-B,42,18);
 const uniforms={clock:{value:0},impact:{value:new T.Vector3(0,0,-10)}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`uniform float clock;uniform vec3 impact;varying vec2 p;varying float r;
 void main(){
  p=position.xy;float d=length(p-impact.xy);float t=clock-impact.z;
  r=sin(14.*(d-t*2.6))*exp(-3.8*abs(d-t*2.6)-1.42*t);
  float h=.011*sin(p.x*3.4+clock*1.46)+.008*cos(p.y*6.3+clock*2.1)+.083*r;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,h,1.);
 }`,fragmentShader:`uniform float clock;varying vec2 p;varying float r;
 void main(){
  float a=sin(7.4*p.x+1.6*sin(p.y*4.+clock*1.13)+.76*clock);
  float b=cos(p.y*8.7+1.38*sin(4.18*p.x-.81*clock)+1.6*clock);
  float glint=pow(max(0.,1.-abs(a+b)*.63),11.);
  float crest=smoothstep(1.46,1.98,a+b);
  vec3 c=mix(vec3(.012,.36,.48),vec3(.074,.77,.78),.5+.16*(a+b));
  c+=vec3(.58,.78,.84)*(glint*.45+crest*.48+abs(r)*.68);
  gl_FragColor=vec4(c,.294+.15*glint+.24*abs(r)+.19*crest);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const top=new T.Mesh(g,mat);
 top.name='Glass tide • shallow pool';top.renderOrder=3;
 top.rotation.x=-Math.PI/2;top.position.set((L+R)/2,S,(B+F)/2);group.add(top);
 const pane=new T.Mesh(new T.PlaneGeometry(R-L,1.93),mat);
 pane.name='Infinity edge • transparent spillway';pane.position.set(top.position.x,-1,F);group.add(pane);
 const bridge=new T.Mesh(new T.PlaneGeometry(R-L,END-F),mat);
 bridge.rotation.x=-Math.PI/2;bridge.position.set(top.position.x,0,(END+F)/2);
 if(facade)group.add(bridge);
 return {tick(t){uniforms.clock.value=t},wake(x,z){uniforms.impact.value.set(x-top.position.x,top.position.z-z,uniforms.clock.value)},
 dispose(){top.removeFromParent();pane.removeFromParent();pane.geometry.dispose();bridge.removeFromParent();bridge.geometry.dispose();g.dispose();mat.dispose()}}
}

export function addBeachDeck(group,{ox,oy,oz,clips=[],solids=[],facade=false}){
 const kit=coastalKit(group),b=kit.build('Ocean Modern • sun terraces');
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
 if(facade){boards(W,L,F,END,0);boards(R,E,F,END,0)}
 else boards(W,E,F,END,0);
 boards(W,L,B,F,0);boards(R,E,B,F,0);boards(W,E,Z,EDGE,H);
 for(const [top,end] of [[0,END],[H,EDGE]]){
  const n=15;
  for(let j=0;j<=n;j++){
   const x=W+.058+(E-W-.116)*j/n;
   box(x,top+.488,end-.055,.059,.976,.062,steel);
   box(x,top+.079,end-.055,.104,.157,.109,silver)
  }
  for(const y of [.18,.46,.733,.982])box((W+E)/2,y+top,end-.055,E-W,y>.97?.063:.023,.068,y>.97?teak:steel);
  box((W+E)/2,top-.116,end+.018,E-W,.052,.036,glow);
  for(const x of [W+.055,E-.055]){
   for(let j=0;j<=(top?3:8);j++)box(x,top+.486,Z+(end-Z)*j/(top?3:8),.063,.972,.062,steel);
   for(const y of [.18,.46,.733,.982])box(x,y+top,(Z+end)/2,.063,y>.97?.063:.023,end-Z,y>.97?teak:steel);
   block(x,top,(Z+end)/2,.072,.998,end-Z)
  }
  block((W+E)/2,top,end-.055,E-W,1.015,.072,top===0);
  if(top)for(const [l,r] of [[W,L+.16],[R-.16,E]])block((l+r)/2,H,EDGE-.055,r-l,1.015,.072)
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
 if(facade){
  // Cut a glazed observation wall beneath the awning. The lower floor
  // and its supporting structure sit behind the pool's clear end.
  for(const y of [0,H]){
   const gaps=y?[[ -5.6,-2.2],[4,7.4]]:[[-6.3,-2.8],[-.8,2.8],[5.3,8.8]];
   const windows=(a,c)=>{
    const n=Math.ceil((c-a)/1.43),w=(c-a)/n;
    for(let j=0;j<n;j++){
     const x=a+w*(j+.5);
     box(x,y+2.045,Z-.09,w-.03,4.09,.142,'glass:#4599a9');
     box(a+w*j,y+2.048,Z+.018,.066,4.096,.145,light);
     box(x,y+.199,Z+.065,w,.115,.193,teak);
     box(x,y+2.792,Z+.054,w,.067,.086,steel)
    }
   };
   let edge=W;
   for(const [a,c] of gaps){
    windows(edge,a);edge=c;
    const x=(a+c)/2,w=c-a;
    // The cutouts line up with the interior doors. A lit recessed
    // threshold gives the upper landing depth from across the street.
    box(x,y+3.466,Z-.08,w,1.156,.182,'glass:#55758b');
    box(x,y+2.866,Z+.032,w+.164,.138,.246,oak);
    box(x,y+2.781,Z+.031,w-.108,.031,.16,glow);
    box(x,y+1.373,Z-1.586,w,2.78,.128,'paint:#9b5d42');
    box(x,y+.004,Z-.78,w,.023,1.57,honey);
    for(const s of [-1,1]){
     const post=x+s*w/2;
     box(post,y+1.99,Z,.124,4,.196,teak);
     box(post,y+1.42,Z-.75,.132,2.83,1.53,light);
     box(post-s*.171,y+1.381,Z-.153,.237,2.722,.09,'fabric:#f9e5bd');
     box(post-s*.17,y+1.081,Z-.097,.241,.114,.059,aqua);
     box(post+s*.206,y+1.926,Z+.144,.156,.412,.148,glow);
     for(const k of [-.225,.225])box(post+s*.206,y+1.926+k,Z+.144,.197,.054,.204,steel)
    }
   }
   windows(edge,E);
   for(const k of [3.63,4.11])box(.75,y+k,Z+.075,20,.139,.214,k>4?teak:light)
  }
  box(.75,2.69,Z-4.85,19.94,10.01,6.21,'paint:#ece5cc');
  box(.75,8.36,Z-3.32,20.45,.26,8.75,light);
  box(.75,8.167,Z+.915,20.12,.097,.15,glow);
  for(const [a,c] of [[W,L],[R,E]]){
   const x=(a+c)/2;
   for(let i=0;i<=15;i++)box(a+.12+(c-a-.24)*i/15,-1.103,END-.44,.092,1.804,.09,i%3?oak:teak);
   for(const v of [-.315,-1.973]){
    box(x,v,END-.35,c-a,.112,.218,light);
    box(x,v-.043,END-.228,c-a,.026,.054,glow)
   }
   for(const k of [a+.16,c-.16])box(k,-1.117,END-.239,.173,2.106,.195,'paint:#f2dfbd')
  }
 }
 const mesh=b.finish(),water20=water(group,facade);
 const physics=createDeckMovement20(ox,oy,oz);
 return Object.assign(physics,{mesh,tick:water20.tick,wake:water20.wake,dispose(){
  water20.dispose();mesh.removeFromParent();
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
  if(t>=1)climb=null
 }
 function vertical(p,dt,axis){
  owner=p;
  if(!wet(p)||climb){sub=goal=0;return}
  const bed=shallow(p.x-ox,p.z-oz);
  goal=clamp(axis===-2?.92:goal-axis*dt*2.54,0,1.077*bed);
  sub=clamp(sub+clamp(goal-sub,-dt*3.12,dt*2.75),0,1.077*bed);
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
   const swimming=wet(p);
   if(swimming){
    if(z>11.65&&z<13.19&&U>R-.479)return;
    if(V<B+.268||V>F-.268||U>R-.268||U<L+.253&&!inStair(U,V))return;
   }
   const floor=room.valid(ox+U,oz+V,p.y);
   if(!floor)return;
   if(!swimming&&!air.flying&&Math.abs(floor[0]-p.y)>.27)return;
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
  return oy+S*shallow(p.x-ox,p.z-oz)-sub
 }
 return {surface,move,seatAt,wet,vertical,ascend,follow,pullUp,level,ladder,
  get climbing(){return !!climb},get progress(){return climb?.t||0},get depth(){return sub},
  get carrying(){return carrying||falling},ox,oy,oz,waterY:oy+S}
}
