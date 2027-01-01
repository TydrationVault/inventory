import {stalls,onBeach,rack} from './beach-park141.js';
import {roster139,follow139,visit139,topic139,bend139,pierLane139,together139,serve139} from './background139.js';
import {mobile} from './coast-performance.js';
import {wardrobe123} from './visitor-closet24.js';
import {pierY} from './promenade-layout.js';
import {curvedSeats} from './dock.js?v=7f56554600';
import {pierBenches,seatPoseAt} from './seat-layout.js';
import {stepVisitor} from './visitor-motion20.js';
import {sprintStride671} from './visitor-launch667.js';
import {prepare123 as prepareRig} from './crowd123.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {itineraries,hubTrips,sandWalks673,benches,courts,courtBenches,onCourt,motionAt,rally,rallyPlayer,rallyLength} from './crowd16.js';
import {surface,valid} from './land.js?v=2612271115';

import {roomTime518} from './waves518.js';
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const promenade=benches.length-courtBenches.length;
const stops=[...benches.map(([x,z,angle],i)=>({x,z,angle,y:0,seatHeight:i<promenade?.48:.465})),
 ...pierBenches.filter((_,i)=>i%2===1).map(([x,z,angle])=>({x,z,angle,y:pierY,seatHeight:.525})),
 ...curvedSeats.filter((_,i)=>i===1||i===3)];
// Each row is one existing walker and the heights of the companions.
// These wide promenades leave room for pairs to step around other guests.
const families64=[[0,.75],[5,.98,.71],[17,1.02,.76,.65],[19,.83],[24,.75,.82],[28,.98]];
const count=12+itineraries.length+hubTrips.length+stops.length+8*courts.length+families64.reduce((n,f)=>n+f.length-1,0)+sandWalks673.length;
const choices=[0,1,2,4,5,6,3,7,8];

// Eighteen individual leather panels. Project alternating strips using
// equal-area cube directions. The rolled edges meet below the inflated
// crown, with shared end coordinates and separate seam tangents.
function volleyball(){
 const pos=[],uv=[],index=[],r=.107;
 const across=[0,.012,.039,.124,.31,.5,.69,.876,.961,.988,1];
 const along=[0,.005,.016,.058,.132,.205,.28,.355,.43,.5,.57,.645,.72,.795,.868,.942,.984,.995,1];
 const n=across.length;
 for(let axis=0;axis<3;axis++)for(const sign of [-1,1])for(let strip=0;strip<3;strip++){
  const offset=pos.length/3;
  const lane=strip===1?0:axis===2&&sign>0&&strip===0?3:(strip/2+axis+(sign<0?1:0))%2+1;
  for(const v of along)for(const u of across){
   const p=[0,0,0],a=(axis+1)%3,b=(axis+2)%3;
   p[axis]=sign;p[a]=(strip+u)*2/3-1;p[b]=v*2-1;
   const edge=Math.min(u,1-u,v*3,(1-v)*3);
   const t=Math.min(1,edge/.044);
   const depth=r-.00135*(1-t)**2+.00048*sin(pi*u)*sin(pi*v);
   for(let j=0;j<3;j++){
    const x=p[(j+1)%3]**2,y=p[(j+2)%3]**2;
    pos.push(depth*p[j]*Math.sqrt(1-.5*(x+y)+x*y/3))
   }
   uv.push((lane*128+1+126*u)/512,(1+510*v)/512)
  }
  for(let j=0;j<along.length-1;j++)for(let i=0;i<n-1;i++){
   const a=offset+j*n+i,b=a+n;
   if(sign>0)index.push(a,a+1,b,b,a+1,b+1);else index.push(a,b,a+1,b,b+1,a+1)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.setIndex(index);g.computeVertexNormals();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 for(let i=0;i<4;i++){
  c.save();c.translate(i*128,0);c.beginPath();c.rect(0,0,128,512);c.clip();
  c.fillStyle=i?'#fff9e8':'#ffbf15';c.fillRect(0,0,128,512);
  if(i){
   for(const [w,color] of [[55,'#05b8b5'],[31,'#124476']]){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(141,467-i*19);
    c.bezierCurveTo(8,324,35,211,-32,72+i*16);c.stroke()
   }
  }
  c.lineJoin='round';c.lineWidth=5;c.strokeStyle='rgba(43,31,19,.55)';c.strokeRect(1,1,126,510);
  c.lineWidth=2;c.setLineDash([5,5]);c.strokeStyle='rgba(68,51,33,.42)';c.strokeRect(5,5,118,502);
  if(i===3){
   c.fillStyle='#565651';c.beginPath();c.arc(65,120,8,0,2*pi);c.fill();
   c.fillStyle='#18181c';c.beginPath();c.arc(65,120,3,0,2*pi);c.fill()
  }
  c.restore()
 }
 // Pebbling in the printed leather. One mipmapped atlas, no downloads.
 const pixels=c.getImageData(0,0,512,512),d=pixels.data;
 let seed=5113;
 for(let j=0;j<d.length;j+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const delta=(seed>>>28)-8;
  d[j]+=delta;d[j+1]+=delta;d[j+2]+=delta
 }
 c.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const material=new MeshStandardMaterial({map,roughness:.62,metalness:0});
 return {g,material,map}
}
export function visitors16(scene,signal,speech,requestVault,audio){
 const draws=[],all=[],model=new T.Group();
 const styles=new Map();
 function pool(name,geo,mat,total=count){
  const obj=new InstancedMesh(geo,mat,total);
  obj.name=name;obj.frustumCulled=false;obj.castShadow=false;obj.receiveShadow=true;
  obj.visible=false;scene.add(obj);draws.push(obj);
  if(name.includes(' / '))obj.addEventListener('dispose',()=>{const index=draws.indexOf(obj);if(index>=0)draws.splice(index,1)});return obj
 }
 const ball=volleyball();
 const balls=pool('Day visitors • beach volleyballs',ball.g,ball.material,courts.length+5);
 const spare141=Array.from({length:5},(_,j)=>onBeach(rack[0]+(j-2)*.23*cos(rack[2]),rack[1]-(j-2)*.23*sin(rack[2])));
 const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 xy;void main(){xy=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 xy;void main(){gl_FragColor=vec4(.065,.052,.093,.42*(1.-smoothstep(.009,.25,dot(xy,xy))));}'});
 const shades=pool('Day visitors • shadows',new T.PlaneGeometry(1,1),contact,count+courts.length);
 function actor(opts,team){
  const id=all.length;
  const scale=opts.bench||opts.ball?1:.919+.047*(id%4);
  const g={id,style:choices[id%choices.length],slot17:Math.floor(id/choices.length),teamDye:team,s:scale,root:{position:new T.Vector3(),visible:false},sample:new T.Vector3(),
   model:{height:1.82},motion:{},a:{},b:{},side:0,...opts};
  all.push(g);return g
 }
 const moving=[...itineraries,...hubTrips];
 moving.forEach((route,route139)=>actor({route,route139,topic:route.topic}));
 stops.forEach((q,i)=>{
  const g=actor({bench:true,seat139:i,topic:i>=promenade&&i<benches.length?'volley':'sit'}),m=g.motion;
  const pose=seatPoseAt(q,q.x,q.z),offset=i<benches.length?(i%2?.375:-.375):0;
  m.x=q.x+offset*cos(pose.angle)+pose.dz*sin(pose.angle);
  m.z=q.z-offset*sin(pose.angle)+pose.dz*cos(pose.angle);
  Object.assign(m,{yaw:pose.angle,seat:1,seatHeight:pose.seatHeight,recline:pose.recline});
  g.root.position.set(m.x,surface(m.x,m.z)?.[0]??q.y,m.z);g.placed=true
 });
 const games=courts.map(([x,z],index)=>{
  const ball={};
  for(let i=0;i<8;i++)actor({x,z,ball,team:i,topic:'playBall'},(i<4?0:1)+2*index);
  return {ball,x,z}
 });
 signal.addEventListener('abort',()=>{
  for(const mesh of draws){if(mesh.userData.wardrobe17==null){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}}
  ball.map.dispose();ball.material.dispose();contact.dispose();styles.clear()
 },{once:true});
 function submit(mesh,x,y,z,rx,ry,rz,s,w=s,h=s){
  model.position.set(x,y,z);model.rotation.set(rx,ry,rz,'YXZ');model.scale.set(s,w,h);model.updateMatrix();
  mesh.setMatrixAt(mesh.count++,model.matrix)
 }
 function shade(x,y,z,r){
  submit(shades,x,y+.022,z,-pi/2,0,0,r,r*.8,1)
 }
 // Share the leader's actual path rather than two independent schedules.
 // Each companion steers through the same collision checks as other guests.
 for(const [route,...scales] of families64){
  const host=all[route];host.family64=route+1;
  host.companions139=[];
  host.guardian139=scales.some(s=>s<.87);
  scales.forEach((s,i)=>{
   const slot=actor({route:host.route,topic:host.topic,host,family64:route+1,s,rank139:i});
   host.companions139.push(slot);
   slot.side64=[.94,-.13,.85][i];slot.trail64=[.18,1.06,1.24][i]
  })
 }
 // Append, never insert ahead of existing visitor or companion slots.
 sandWalks673.forEach((route,i)=>actor({route,route139:moving.length+i,topic:'view'}));
 const phone141=mobile();
 let capacity=roster139(all,phone141);
 // Leave every networked guest ID and wardrobe slot untouched. The
 // bleacher crowd shares prepared rigs, and never reserves a player seat.
 const free=new Uint8Array(9);
 for(const g of all)if(g.present139||g.desktop139)free[g.style]=Math.max(free[g.style],g.slot17+1);
 const styles141=[0,3,5,2,6,0,3,5,2,6,0,3];
 for(let j=0;j<styles141.length;j++){
  const [u,v,a]=stalls[j%4],row=1+(j>=8?1:0),style=styles141[j];
  const side=[-1.27,.75,1.62,-1.34,1.37,-1.08,-1.56,.92,-.31,2.28,-2.1,-.12][j];
  const [x,z,angle]=onBeach(u+side*cos(a),v-.742*row*cos(a),a);
  const g=actor({bench:true,stands141:.312*row,seat139:50+j,topic:'volley',present139:!phone141||j<6,
    style,slot17:free[style]++,placed:true});
  g.root.position.set(x,g.stands141,z);
  Object.assign(g.motion,{x,z,yaw:angle,seat:1,seatHeight:.465});
 }
 capacity=Math.max(capacity,...free);
 const roster=all.filter(g=>g.present139);
 const moving139=roster.filter(g=>g.route);
 for(const g of roster)if(g.ball)g.celebrate658={kind:g.team%2?'clap':'cheer'};
 const v=new T.Vector3(),visible=(sample,cam,reach)=>{
  sample.applyMatrix4(cam.matrixWorldInverse);
  const d=-sample.z;return sample.lengthSq()<100||d>-.2&&d<reach&&Math.abs(sample.x)<d/cam.projectionMatrix.elements[0]+1.27&&Math.abs(sample.y)<d/cam.projectionMatrix.elements[5]+1.74
 };
 const walkers=all.filter(g=>!g.ball&&!g.stands141);
 for(const g of moving139){
  g.position=new T.Vector3();g.previous=new T.Vector3();g.stride=0;g.task=0;g.activity=0
 }
 // Simulate walking even off camera so passing a post or spinning the
 // camera cannot change a reservation. Rendering interpolates a copy.
 function advance(t,dt,locals,traffic,quiet,self,cam,room=roomTime518(),resume=false){
  // The render pass interpolates root.position. Restore all reservations
  // before the first walker looks at its neighbors, not one at a time.
  for(const g of moving139)if(g.placed)g.root.position.copy(g.position);
  for(const g of moving139){
   const {route,root,motion:m}=g;if(!route)continue;
   if(g.host){
    if(!g.host.placed){g.placed=false;continue}
    follow139(g,m,dt,valid)
   }else{
    motionAt(route,room,m,g.a,g.b);
    pierLane139(g,m,dt,valid);
    serve139(g,m,moving139,valid);
    visit139(g,m)
   }
   // If somebody is watching from our mark, use a free place beside
   // them. Keep the chosen side for this visit when the onlooker leaves.
   if(!g.host&&m.activity?.topic==='stage'){
    const blocked=([x,z])=>!valid(x,z)||locals.some(p=>p&&Math.abs(p.y-pierY)<1.2&&Math.hypot(p.x-x,p.z-z)<1.01);
    if(!g.mark||blocked(g.mark)){
     const v=m.activity.stand;
     g.mark=[[m.x,m.z],v.at(-2.29,3.05),v.at(1.22,2.87),v.at(2.29,3.05)].find(p=>!blocked(p))
    }
    if(g.mark)[m.x,m.z]=g.mark;
    m.yaw=Math.atan2(m.activity.stand.x-m.x,m.activity.stand.z-m.z)
   }else if(route.circuit)g.mark=null;
   if(resume&&!g.nudge25&&!g.punchWindup&&!g.punchReturn667)g.placed=false;
   const was=g.placed;
   g.previous.copy(g.position);g.before=g.heading;
   // Two clients can approach a waiting player from different sides
   // if they react only once the bodies touch. Anticipate the pass
   // from the scheduled path, including the very first sample.
   let X=m.x,Z=m.z,offset=0;
   if(Number.isFinite(m.travelYaw))for(const p of locals){
    if(!p||Math.abs(p.x-m.x)>2.7||Math.abs(p.z-m.z)>2.7)continue;
    const floor=valid(m.x,m.z);
    if(!floor||Math.abs(p.y-floor[0])>1.15)continue;
    const u=sin(m.travelYaw),v=cos(m.travelYaw);
    const dx=m.x-p.x,dz=m.z-p.z;
    const lateral=dx*v-dz*u;
    const radius=.35*(1.18+g.s)+.24;
    if(Math.abs(lateral)>=radius)continue;
    const away=1-((dx*u+dz*v)/2.45)**2;
    if(away<=0)continue;
    const shift=((lateral<-.015?-radius:radius)-lateral)*away*away;
    // Take the strongest single displacement. Packet order must not
    // create a cumulative drift through a group or across a barrier.
    if(Math.abs(shift)<Math.abs(offset)||Math.abs(shift)===Math.abs(offset)&&shift<=offset)continue;
    const x=m.x+v*shift,z=m.z-u*shift;
    const safe=valid(x,z);
    if(!safe||Math.abs(safe[0]-floor[0])>=.18)continue;
    const mid=valid((x+m.x)*.5,(z+m.z)*.5);
    if(mid&&Math.abs(mid[0]-floor[0])<.18){X=x;Z=z;offset=shift}
   }
   // Recover a delayed crossing by briefly jogging after clearing it.
   const gap2=(X-g.position.x)**2+(Z-g.position.z)**2;
   const catchup=was&&gap2>.81?Math.min(.85,(gap2-.81)*.53):0;
   const corner=bend139(g,X,Z,dt,valid);
   if(corner){X=corner.x;Z=corner.z}
   const limit=together139(g,m,route.pace+.36+catchup);
   const speed=stepVisitor(g,X,Z,m.yaw,dt,traffic,locals,m.jog139?Math.max(limit,2.62):limit);
   if(!g.placed)continue;
   g.position.copy(root.position);
   if(!was){g.previous.copy(g.position);g.before=g.heading}
   const run=g.run139=(m.jog139||catchup||g.recover130||g.punchReturn667&&!g.punchReturn667.swim)?Math.max(0,Math.min(1,(speed-1.68)/(m.jog139?.98:2.2))):0;
   g.stride+=speed*dt*2*pi/((1.54+(sprintStride671-1.54)*run)*Math.max(.73,g.s));
   const stopped=speed<.08&&Math.hypot(g.position.x-m.x,g.position.z-m.z)<.17;
   g.activity+=((stopped?m.browse:0)-g.activity)*(1-Math.exp(-9*dt));
   g.gait=(g.gait||0)+(Math.min(1,speed/Math.max(.1,route.pace))-(g.gait||0))*(1-Math.exp(-13*dt));
   if(g.host){g.topic=g.host.topic;continue}
   if(!route.circuit)continue;
   const activity=m.activity,me=locals[0];
   if(g.at!==activity){
    if(g.task&&g.at?.key)scene.userData[g.at.key]?.(-1);
    g.task=m.pull=0;g.at=activity;g.visit={};
    g.topic=activity?.topic||'view'
   }
   if(!activity)continue;
   const {stand,stop:[x,z],key}=activity;
   const engaged=stopped&&g.activity>.6&&Math.hypot((g.mark?.[0]??x)-g.position.x,(g.mark?.[1]??z)-g.position.z)<.21;
   if(!stand)continue;
   if(!key){
    if(engaged&&styles.has(g.style)&&Math.cos(g.heading-m.yaw)>.92)
     requestVault?.(g,g.visit,t,m.remaining,self,quiet,me);
    const progress=(t-g.visit.started)/1.1;
    m.pull=engaged&&progress>0&&progress<1?progress:0;
    continue
   }
   const spin=scene.userData[key];
   if(globalThis.BWActivities?.open(stand.id)===false||!engaged||quiet||locals.some(p=>p&&Math.hypot(stand.x-p.x,stand.z-p.z)<3.35)){
    if(g.task)spin?.(-1);
    g.task=0;m.pull=0;continue
   }
   const age=g.task;g.task+=dt;
   m.pull=g.task<1.1?g.task/1.1:0;
   if(age<.55&&g.task>=.55)spin?.(0);
   else if(age>=.55&&age<4.55)spin?.((g.task-.55)/4)
  }
 }
 function tick(t,dt,cam,locals,other,quiet,seated,alpha){
  const now=roomTime518(),range=cam.userData.telescope518?130:52,me=locals[0];
  for(const mesh of draws)mesh.count=0;
  // NPC matches share the room clock. Reopening resumes the live rally.
  const volley=globalThis.BWActivities?.open('volley')!==false;
  // The practice rack reuses the match ball's mesh and instanced draw.
  if(cam.position.distanceToSquared(v.set(spare141[2][0],.88,spare141[2][1]))<32**2)
   for(let i=0;i<spare141.length;i++){
    const [x,z]=spare141[i];
    if(visible(v.set(x,.882,z),cam,range))submit(balls,x,.882,z,i*.72,.8+i*.31,.43*i,1)
   }
  const score141=scene[Symbol.for("boardwalk.volleyScore141")];
  if(!volley)score141?.();
  if(volley)for(const [i,game] of games.entries()){
   const {ball,x,z}=game;
   // Give a real entrant the whole court. Do not send a fake join or
   // reserve a player's turn. Keep the rally clock running while hidden.
   const enter=locals.some(p=>p&&Math.abs(p.y)<1.2&&Math.abs(p.x-x)<5.9&&Math.abs(p.z-z)<12.63);
   if(enter)ball.clearUntil139=now+1.8;
   ball.busy139=enter||now<ball.clearUntil139;
   if(ball.busy139){score141?.();continue}
   onCourt(rally(now,i,ball),x,z);
   score141?.(ball.blue141,ball.red141);
   // Only new contacts in earshot. Joining, unmuting or recovering
   // from an interrupted frame must not replay an earlier hit.
   const event=ball.n*2+(ball.point139>=0?1:0);
   if(event!==ball.heard140){
    const elapsed=ball.point139>=0?ball.point139:ball.sec;
    if(ball.heard140!=null&&elapsed<.143&&!quiet&&me){
     const d=Math.hypot(ball.x-me.x,ball.z-me.z);
     if(d<28)audio?.volley140?.(ball.point139>=0?'sand':ball.kind140,(1-d/28)**1.6)
    }
    ball.heard140=event
   }
   if(visible(v.set(ball.x,ball.y,ball.z),cam,range+5)){
    submit(balls,ball.x,ball.y,ball.z,ball.spin140,-pi/2+.49*sin(ball.time687*2*pi*16/rallyLength),.42,1);
    shade(ball.x,0,ball.z,.35+ball.y*.038)
   }
  }

  for(const g of roster){
   const {route,root,motion:m,sample,ball}=g;
   root.visible=false;
   if(g.punchReturn667?.place)continue;
   if(route){
    if(!g.placed||g.host&&(!g.host.root.visible||!styles.has(g.host.style)))continue;
    root.position.copy(g.previous).lerp(g.position,alpha);
    m.x=root.position.x;m.z=root.position.z;
    m.yaw=g.before+alpha*(g.heading-g.before);m.phase=g.stride;
    m.walk=g.nudge25&&!g.punchReturn667?.attackFollow?0:g.gait;m.browse=g.nudge25?0:g.activity;
    m.jump=g.nudge25?.lift||0;
    m.swim667=!!g.punchReturn667?.swim;
    m.chaseAir671=g.punchReturn667?.air?g.punchReturn667:null;
    if(m.talk139&&m.activity){
     const chat=g.chat139??={topic:'talk'};
     chat.elapsed139=(m.activity.elapsed139||0)+(g.host?4.35:0);
     m.activity=chat
    }
    m.run669=m.swim667?0:g.run139||0;
    m.celebrate=g.celebrate658&&t<g.celebrate658.end?t-g.celebrate658.start:-1
   }
   if(ball){
    if(!volley||ball.busy139)continue;
    const wardrobe=styles.get(g.style);
    if(!wardrobe)continue;
    const c=g.palette123||wardrobe123(2048+g.id,0);
    m.courtHeight140=wardrobe.height*g.s*(1+(c.stature-5)*.006);
    onCourt(rallyPlayer(ball,g.team,m,m.courtHeight140),g.x,g.z)
   }
   if(g.bench){
    const active=g.topic==='volley'&&volley&&!games[0].ball.busy139;
    const ball=games[0].ball;
    const delay=active?ball.point139-.22-.07*(g.id%4):-1;
    m.cheer18=delay>0&&delay<2.1&&ball.winner139===(g.seat139%2)?
      Math.min(1,delay*3.5,(2.1-delay)*2.3):0;
   }
   const x=m.x,z=m.z;
   if(cam.userData.activeBooth&&Math.abs(x)<6.4&&z>65&&z<98)continue;
   if(Math.abs(x-cam.position.x)>range+2||Math.abs(z-cam.position.z)>range+2)continue;
   // Walker interpolation already carries the validated Y coordinate.
   const floorY=route?root.position.y:g.stands141||surface(x,z)?.[0];
   if(floorY==null)continue;
   root.position.set(x,floorY,z);
   if(!visible(sample.set(x,floorY+.93,z),cam,range))continue;

   const p=root.position;
   if(g.bench){
    // Reserve the spectator's place along the actual bench, even after
    // rotating the court. Check the seat width in its local frame.
    const c=cos(m.yaw),s=sin(m.yaw);
    let reserved=false;
    for(const q of locals){
     if(!q||Math.abs(q.y-p.y)>.81)continue;
     const dx=q.x-p.x,dz=q.z-p.z;
     if(Math.abs(c*dx-s*dz)<1.62&&Math.abs(s*dx+c*dz)<(seated?.92:.78)){
      reserved=true;break
     }
    }
    if(reserved)continue
   }
   // Walking groups already avoid players in stepVisitor. A camera ray
   // through a passerby is not grounds for removing their entire body.
   const wardrobe=styles.get(g.style);
   if(!wardrobe)continue;
   root.visible=true;
   const jump=m.jump||0;
   const d=cam.position.distanceTo(p)/Math.max(1,.59*cam.projectionMatrix.elements[5]);
   const mesh=wardrobe.dress(g,t,d);
   const size=g.s*wardrobe.rig.scale;
   const leg=1+(g.palette123.stature-5)*.006;
   const soleY=p.y+jump+g.s*wardrobe.rig.floorY+(ball?(m.sole140||0)*leg:0);
   if(g.punchReturn667&&g.crownLocal671){
    const h=g.crownLocal671,s=sin(m.yaw),c=cos(m.yaw);
    (g.crown671??=new T.Vector3()).set(p.x+size*(h.x*c+h.z*s),soleY+size*h.y,p.z+size*(h.z*c-h.x*s))
   }
   const build123=g.palette123.build;
   submit(mesh,p.x,soleY,p.z,0,m.yaw,0,size*(1+build123*.003),size*leg,size*(1+build123*.002));
   if(!g.bench&&!m.swim667&&jump<2.6)shade(p.x,p.y,p.z,.87-jump*.23);
   if(!quiet&&!g.stands141&&!g.punchReturn667&&me&&Math.abs(p.y-me.y)<1.86&&(p.x-me.x)**2+(p.z-me.z)**2<60){
    g.model.height=wardrobe.height+jump-(m.crouch||0)-(g.bench?.29:0);
    if(!ball||m.tap>-.21&&m.tap<.5)speech.say(g,!volley&&g.topic==='volley'?'bench':topic139(g),!!m.activity||!!ball)
   }
  }
  for(const mesh of draws){
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
 tick.walkers=walkers;tick.advance=advance;
 tick.share=(id,avatar,appearance)=>{
  if(!choices.includes(id)||signal.aborted||!roster.some(g=>g.style===id))return;
  for(const g of moving139)if(g.style===id){
   // An indoor chase borrows this guest's dyes and hair, not the model
   // who supplied the shared walking pose.
   const c=g.palette123=wardrobe123(2048+g.id,appearance.visitor123.shift);
   g.dyeShift123=appearance.visitor123.shift;
   g.appearance671={...appearance,visitor123:{...appearance.visitor123,base:null},topColor:c.top,bottomColor:c.bottom,
    island70:{...appearance.island70,skinColor:c.skin,hairColor:c.hair,browColor:c.hair,beardColor:c.hair},
    city17:appearance.city17.map((item,i)=>i>1?item:{...item,color:i?c.bottom:c.top})}
  }
  prepareRig(avatar,id,capacity,pool,null,signal,value=>styles.set(id,value))
 };
 return tick
}
