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
import {coastAtlas} from './coast-atlas.js';
import {coastalKit} from './coast-kit.js';
import {itineraries,hubTrips,sandWalks673,benches,courts,courtBenches,onCourt,motionAt,rally,rallyPlayer} from './crowd16.js';
import {surface,valid} from './land.js?v=2612271115';

import {roomTime518} from './waves518.js';
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const white='fabric:#fff7df';
const promenade=benches.length-courtBenches.length;
const stops=[...benches.map(([x,z,angle],i)=>({x,z,angle,y:0,seatHeight:i<promenade?.48:.465})),
 ...pierBenches.filter((_,i)=>i%2===1).map(([x,z,angle])=>({x,z,angle,y:pierY,seatHeight:.525})),
 ...curvedSeats.filter((_,i)=>i===1||i===3)];
// Each row is one existing walker and the heights of the companions.
// These wide promenades leave room for pairs to step around other guests.
const families64=[[0,.75],[5,.98,.71],[17,1.02,.76,.65],[19,.83],[24,.75,.82],[28,.98]];
const count=itineraries.length+hubTrips.length+stops.length+8*courts.length+families64.reduce((n,f)=>n+f.length-1,0)+sandWalks673.length;
const choices=[0,1,2,4,5,6,3,7,8];

function volleyball(b){
 b.ball(0,0,0,.128,.128,.128,white,14);
 for(let j=0;j<3;j++){
  const a=2*pi*j/3;
  const p=t=>[.129*sin(t)*cos(a+.76*sin(t)),.129*cos(t),.129*sin(t)*sin(a+.76*sin(t))];
  for(let i=0;i<12;i++)b.tube(...p(i*pi/12),...p((i+1)*pi/12),.013,.013,j===1?'paint:#115d85':'paint:#ffb726',6)
 }
}
export function visitors16(scene,signal,speech,requestVault){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const atlas=coastAtlas(),draws=[],all=[],model=new T.Group();
 const styles=new Map();
 function pool(name,geo,mat,total=count){
  const obj=new InstancedMesh(geo,mat,total);
  obj.name=name;obj.frustumCulled=false;obj.castShadow=false;obj.receiveShadow=true;
  obj.visible=false;scene.add(obj);draws.push(obj);
  if(name.includes(' / '))obj.addEventListener('dispose',()=>{const index=draws.indexOf(obj);if(index>=0)draws.splice(index,1)});return obj
 }
 const ball=kit.build('',0,0,0,true);volleyball(ball);
 const balls=pool('Day visitors • beach volleyballs',ball.finish(),atlas.material,courts.length);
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
  contact.dispose();styles.clear()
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
 const capacity=roster139(all,mobile());
 const roster=all.filter(g=>g.present139);
 const moving139=roster.filter(g=>g.route);
 for(const g of roster)if(g.ball)g.celebrate658={kind:g.team%2?'clap':'cheer'};
 const v=new T.Vector3(),visible=(sample,cam,reach)=>{
  sample.applyMatrix4(cam.matrixWorldInverse);
  const d=-sample.z;return sample.lengthSq()<100||d>-.2&&d<reach&&Math.abs(sample.x)<d/cam.projectionMatrix.elements[0]+1.27&&Math.abs(sample.y)<d/cam.projectionMatrix.elements[5]+1.74
 };
 const walkers=all.filter(g=>!g.ball);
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
  if(volley)for(const [i,game] of games.entries()){
   const {ball,x,z}=game;
   // Give a real entrant the whole court. Do not send a fake join or
   // reserve a player's turn. Keep the rally clock running while hidden.
   const enter=locals.some(p=>p&&Math.abs(p.y)<1.2&&Math.abs(p.x-x)<10.65&&Math.abs(p.z-z)<5.7);
   if(enter)ball.clearUntil139=now+1.8;
   ball.busy139=enter||now<ball.clearUntil139;
   if(ball.busy139)continue;
   onCourt(rally(now,i,ball),x,z);
   if(visible(v.set(ball.x,ball.y,ball.z),cam,range+5)){
    submit(balls,ball.x,ball.y,ball.z,now*3.3,now*2.5,.6,1);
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
    onCourt(rallyPlayer(ball,g.team,m),g.x,g.z)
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
   const floorY=route?root.position.y:surface(x,z)?.[0];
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
   const size=g.s*wardrobe.rig.scale,soleY=p.y+jump+g.s*wardrobe.rig.floorY;
   if(g.punchReturn667&&g.crownLocal671){
    const h=g.crownLocal671,s=sin(m.yaw),c=cos(m.yaw);
    (g.crown671??=new T.Vector3()).set(p.x+size*(h.x*c+h.z*s),soleY+size*h.y,p.z+size*(h.z*c-h.x*s))
   }
   const build123=g.palette123.build;
   submit(mesh,p.x,soleY,p.z,0,m.yaw,0,size*(1+build123*.003),size*(1+(g.palette123.stature-5)*.006),size*(1+build123*.002));
   if(!g.bench&&!m.swim667&&jump<2.6)shade(p.x,p.y,p.z,.87-jump*.23);
   if(!quiet&&!g.punchReturn667&&me&&Math.abs(p.y-me.y)<1.86&&(p.x-me.x)**2+(p.z-me.z)**2<60){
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
  prepareRig(avatar,id,capacity,pool,atlas,signal,value=>styles.set(id,value))
 };
 return tick
}
