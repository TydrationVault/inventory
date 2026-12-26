import {seaside} from './shore518.js?v=2d9651e653';
import {lift517} from './land.js?v=18f5be870a';
// Boardwalk 5.9.1. These are local scenery actors. They have no accounts,
// nameplates, input listeners, network messages or occupancy in the room.
import * as T from './three.js?v=18a1fb25';
import {chairShift} from './beach.js?v=18f5be870a';
import {person,dispose} from './person.js?v=2d9651e653';

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=t=>t*t*(3-2*t);
const TAU=2*Math.PI;
const wrap=(x,n)=>x-Math.floor(x/n)*n;

function contact(width,depth,alpha){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){float a=1.-smoothstep(.19,.5,length(st-.5));gl_FragColor=vec4(.068,.05,.062,'+alpha+'*a);}'});
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),material);
 mesh.rotation.x=-Math.PI/2;
 mesh.position.y=.028;
 return mesh;
}

// The compressed pack is baked from the same scene as coast.bin. Four
// beach sectors, road ends, then a body and two wheel axles per vehicle.
async function scenery(signal){
 const response=await fetch(new URL('life.bin',import.meta.url),{signal});
 if(!response.ok)throw Error('Scenery pack unavailable');
 const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 signal.throwIfAborted();
 const data=new DataView(bytes),models=[];
 if(data.getUint32(0)!==0x54593539)throw Error('Invalid scenery pack');
 let offset=4;
 for(let i=0;i<18;i++){
  const [n,t,q]=new Uint16Array(bytes,offset,3);offset+=6;
  if(!n||!t||!q||offset+n*12+t*6>bytes.byteLength)throw Error('Truncated scenery pack');
  const points=new Int16Array(bytes,offset,3*n);
  const normal=new Int8Array(bytes,offset+6*n,3*n);
  const colors=new Uint8Array(bytes,offset+9*n,3*n);
  const triangles=new Uint16Array(bytes,offset+12*n,3*t);
  offset+=12*n+6*t;
  const pos=new Float32Array(n*3),rgb=new Float32Array(n*3);
  for(let j=0;j<pos.length;j++){pos[j]=points[j]/q;rgb[j]=(colors[j]/255)**2.2}
  // Move the paired deck chair alongside the relocated canopy.
  if(i===0)for(let j=0;j<pos.length;j+=3){
   if(pos[j]>-17&&pos[j]<-5&&pos[j+2]>2.5&&pos[j+2]<14.5)pos[j]-=19
   // Clear the backdrop of the contest sign. The umbrella and both chairs
   // occupy the second Z band in beach sector zero.
   else if(pos[j+2]>15&&pos[j+2]<24){
    pos[j]+=chairShift[0];pos[j+2]+=chairShift[1]
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  geo.setIndex(new T.BufferAttribute(triangles,1));
  models.push(geo)
 }
 return models
}

function traffic(scene,models,epoch){
 const paint=new T.MeshLambertMaterial({vertexColors:true});
 const mesh=i=>{const m=new T.Mesh(models[i],paint);m.receiveShadow=true;return m};
 for(let i=0;i<6;i++){
  const part=mesh(i);part.castShadow=i<4;
  part.name=i<4?'Beach accessories':'Road end';scene.add(part)
 }
 // Two lanes, with each pair spaced half a loop apart. Vehicles disappear
 // only beyond the road ends, well past the playable street.
 const span=216;
 const cars=[
  [1,8.1,0,.330,-1.33,1.42],
  [-1,7.3,36,.33543,-1.4,1.4],
  [1,8.1,108,.33148,-1.5,1.5],
  [-1,7.3,144,.385,-1.4,1.4]
 ].map(([dir,cruise,phase,radius,x0,x1],i)=>{
  const group=new T.Group(),base=6+i*3,left=mesh(base+1),right=mesh(base+2);
  left.position.set(x0,radius,0);right.position.set(x1,radius,0);
  group.add(mesh(base),left,right,contact(6.25,2.65,.56));
  group.name='Passing vehicle';
  group.position.set(wrap(phase+dir*cruise*epoch+span/2,span)-span/2,.004,dir>0?-24:-20);
  scene.add(group);
  return {dir,cruise,radius,group,left,right,speed:cruise}
 });
 return (dt,me,others)=>{
  for(const car of cars){
   const {group,dir,cruise,radius}=car;
   const p=group.position;
   let gap=Infinity;
   // Leave a buffer in front of the bumper for players approaching either
   // lane. Ignore people already behind the vehicle.
   const crossing=q=>{
    if(!q||Math.abs(q.z-p.z)>2.05)return;
    const ahead=(q.x-p.x)*dir;
    if(ahead>0)gap=Math.min(gap,ahead-3.7)
   };
   crossing(me);
   if(others)for(const actor of others.values())crossing(actor.pivot.position);
   for(const next of cars)if(next!==car&&next.dir===dir)
    gap=Math.min(gap,wrap(dir*(next.group.position.x-p.x),span)-6.8);
   const clear=Math.max(0,gap),target=Math.min(cruise,Math.sqrt(7*clear),clear*2);
   car.speed+=clamp(target-car.speed,-6.2*dt,2.4*dt);
   const move=dir*Math.min(car.speed*dt,clear);
   if(!clear)car.speed=0;
   p.x=wrap(p.x+move+span/2,span)-span/2;
   car.left.rotation.z=car.right.rotation.z=wrap(car.left.rotation.z-move/radius,TAU)
  }
 }
}

// Start, end, floor, offset in the cycle, pace, look. Routes are confined
// to clear strips with room for railings, stairs, shop fronts and benches.
const routes=[
 [-1.34,25.4, -1.34,42.8, 2,0,1.43, {body:'fem',hair:'wavy',hairColor:'#673e25',topColor:'#df5743',bottom:'shorts',bottomColor:'#fbddb2',skin:'#d39a71'}],
 [1.34,25.4, 1.34,42.8, 2,.5,1.43, {body:'masc',topColor:'#187d82',bottom:'shorts',bottomColor:'#254062',hat:'cap',hatColor:'#f3c465',hair:'short',skin:'#915d41'}],
 [-1.15,58.1, 4.5,58.1, 2,.2,1.14, {body:'masc',top:'hoodie',topColor:'#f2a04b',bottomColor:'#183047',hair:'short',skin:'#dda076'}],
 [-7.5,-13.6, 7.9,-13.6, 0,.6,1.34, {body:'fem',top:'hoodie',hair:'bob',topColor:'#597cc1',bottomColor:'#e8dcc4',hairColor:'#38241c',skin:'#b77b55'}],
 [17,-13.1, 42,-13.1, 0,.12,1.61, {body:'masc',hair:'short',topColor:'#344058',bottomColor:'#b99772',skin:'#efbf93'}],
 [8.1,12.3, 32.6,12.3, 0,.48,1.38, {body:'fem',hair:'ponytail',hairColor:'#b9804d',topColor:'#368691',bottom:'shorts',bottomColor:'#f6e8c9',skin:'#e4ab7c'}],
 [-39,29.9, -8,29.9, 0,.25,1.42, {body:'masc',hair:'short',hat:'cap',hatColor:'#183758',topColor:'#e18c37',bottom:'shorts',bottomColor:'#355284',skin:'#895338'}]
];

async function walker(route,signal){
 const [x,z,endX,endZ,y,phase,speed,look]=route;
 const avatar=await person({top:'tee',bottom:'jeans',shoes:'sneakers',...look},signal);
 const pivot=new T.Group();pivot.name='Boardwalk pedestrian';
 pivot.add(avatar.group,contact(.98,.62,.39));
 const length=Math.hypot(endX-x,endZ-z),ux=(endX-x)/length,uz=(endZ-z)/length;
 const heading=Math.atan2(ux,uz),rest=1.65,ramp=.44,duration=length/speed+ramp;
 const half=duration+rest;
 let previous=NaN,prevSide=0,passed=0,side=0;
 // Move a little to the side of a walking route when someone occupies it.
 // Bounds here leave the rail, telescope and neighboring lane clear.
 let along=0,detour=0;
 function avoid(q){
  if(!q)return;
  const ahead=Math.abs(ux*(q.x-x)+uz*(q.z-z)-along);
  const across=uz*(q.x-x)+ux*(q.z-z);
  if(ahead>=2.8||Math.abs(across)>=.93)return;
  const dir=Math.abs(across)<.06?(side<0?-1:1):across>0?-1:1;
  const amount=dir*(.93-Math.abs(across))*smooth(clamp((2.8-ahead)/2.3,0,1));
  if(Math.abs(amount)>Math.abs(detour))detour=amount
 }
 const view=new T.Vector3();
 function update(t,dt,cam,me,others){
  const elapsed=wrap(t+phase*half*2,half*2),back=elapsed>=half;
  const clock=back?elapsed-half:elapsed;
  const s=clock<ramp?speed*clock*clock/(2*ramp):clock<duration-ramp?
   speed*(clock-ramp/2):length-speed*Math.max(0,duration-clock)**2/(2*ramp);
  const u=back?length-s:s,p=pivot.position;
  along=u;detour=0;avoid(me);
  if(others)for(const actor of others.values())avoid(actor.pivot.position);
  const prev=side;
  side=clamp(side+(detour-side)*(1-Math.exp(-dt*7)),-.82,.82);
  p.set(x+ux*u+uz*side,y,z+uz*u+ux*side);if(y===2)p.y+=lift517(p.z);
  pivot.rotation.y=heading+(back?Math.PI:0)+Math.PI*smooth(clamp((clock-duration-.34)/.92,0,1));
  pivot.rotation.y+=(back?-1:1)*(uz-ux)*.3*clamp((side-prev)/Math.max(.001,dt),-1,1);
  view.copy(p);view.y+=1;view.applyMatrix4(cam.matrixWorldInverse);
  const depth=-view.z,proj=cam.projectionMatrix.elements;
  const visible=depth>-.8&&depth<68&&Math.abs(view.x)<depth/proj[0]+1.8&&Math.abs(view.y)<depth/proj[5]+1.8;
  pivot.visible=visible;
  if(!visible){passed=0;previous=NaN;return}
  passed+=dt;
  // Keep nearby animation fluid and reduce joint work for distant silhouettes.
  if(Number.isFinite(previous)&&passed<(depth>28?1/16:depth>15?1/28:1/72))return;
  const step=Number.isFinite(previous)?Math.hypot(u-previous,side-prevSide):0;
  avatar.update(passed,step,step/Math.max(.001,passed));
  previous=u;prevSide=side;passed=0
 }
 return {pivot,update}
}

export async function life(scene,signal){
 const epoch=Date.now()*.001;
 const [pack,...people]=await Promise.allSettled([scenery(signal),...routes.map(route=>walker(route,signal))]);
 if(signal.aborted){
  for(const p of people)if(p.status==='fulfilled')dispose(p.value.pivot);
  signal.throwIfAborted()
 }
 let drive=null;
 if(pack.status==='fulfilled')drive=traffic(scene,pack.value,epoch);
 else console.warn('Boardwalk traffic unavailable',pack.reason?.message);
 const walkers=[];
 for(const p of people)if(p.status==='fulfilled'){
  scene.add(p.value.pivot);walkers.push(p.value)
 }else console.warn('Boardwalk pedestrian unavailable',p.reason?.message);
 const shore=seaside(scene,signal,person,dispose,contact);
 return function update(time,dt,cam,me,others,aim){
  shore(time,dt,cam,me,aim);
  drive?.(dt,me,others);
  for(const w of walkers)w.update(epoch+time,dt,cam,me,others)
 }
}
