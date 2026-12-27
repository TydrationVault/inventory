// Local visitors follow complete trips. They share player rigs and the
// walking surface, but never acquire a player ID or call a game action.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {valid,surface} from './land.js?v=18cdd21ccb';
import {kiosks} from './layout.js?v=0728212e06';
import {leisureCraft} from './patrol515.js?v=7dc16866cf';
import {transport,between} from './traffic5165.js?v=18cdd21ccb';
import {batch} from './tackle.js?v=18cdd21ccb';

const PI=Math.PI,tau=2*PI;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),smooth=n=>(n=clamp(n),n*n*(3-2*n));
const around=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const looks=[
 ['fem','#985c3b','#2d1c19','ponytail','#f58b46','#176986','tee','shorts','average'],
 ['masc','#b87a58','#35261c','short','#61cfe0','#21364a','tee','shorts','slim',.739],
 ['masc','#edb089','#65452c','short','#0f5e68','#e8d0aa','polo','shorts','broad'],
 ['fem','#d5966d','#3e271f','wavy','#fff4cd','#aa3d38','tank','shorts','curvy'],
 ['fem','#eab78a','#6f451f','bob','#df5553','#1f527c','tee','jeans','slim',.81],
 ['masc','#b37453','#241c1c','short','#fcac36','#183043','tee','shorts','athletic'],
 ['fem','#ba7857','#371d11','bob','#468a82','#f2e1cb','tee','shorts','average'],
 ['masc','#c28158','#2c2120','short','#4f78ba','#b5935b','hoodie','shorts','slim',.76],
 ['fem','#d59261','#46231b','ponytail','#b16cc1','#2d4165','tee','jeans','average',.696],
 ['masc','#935133','#251d18','short','#efca4b','#1b4474','tank','shorts','athletic'],
 ['fem','#d99b70','#41271d','ponytail','#fb7353','#132d4a','tank','shorts','athletic'],
 ['masc','#ad6144','#211919','wavy','#139491','#f1dca1','tee','shorts','average'],
 ['fem','#784325','#251a17','bob','#a257bc','#e0f1ec','tee','shorts','athletic']
];
function character(scene,signal,id,contact){
 const [body,skin,hairColor,hair,topColor,bottomColor,top,bottom,build,s=1]=looks[id];
 const root=new T.Group();root.scale.setScalar(s);root.visible=false;
 root.name='Visitor • '+id;scene.add(root);
 const actor={root,id,s,age:0,sample:new T.Vector3(),last:new T.Vector3(),fresh:true};
 const options={body,skin,hairColor,hair,topColor,bottomColor,top,bottom,build,shoes:'sneakers',shoeColor:'#f9efd5'};
 if([1,2,5,7].includes(id)){options.hat='cap';options.hatColor=['#fed054','#294c8d','#294556','#bb4434'][[1,2,5,7].indexOf(id)]}
 if(id===0||id===3||id===9||id===10)options.glasses='shades';
 person(options,signal).then(avatar=>{
  if(signal.aborted){dispose(avatar.group);return}
  actor.model=avatar;
  root.add(avatar.group);
  if(contact)root.add(contact(.99,.68,.39))
 }).catch(err=>{if(!signal.aborted)console.warn('Visitor unavailable',err.message)});
 return actor
}
function visible(g,cam,dt,radius=.47,d=120){
 const p=g.root.position,v=g.sample.copy(p);v.y+=.95;v.applyMatrix4(cam.matrixWorldInverse);
 const depth=-v.z,margin=radius+1.1,proj=cam.projectionMatrix.elements;
 g.root.visible=!!g.model&&depth>-.35&&depth<d&&Math.abs(v.x)<depth/proj[0]+margin&&Math.abs(v.y)<depth/proj[5]+margin;
 if(!g.root.visible){g.fresh=true;return false}
 g.age+=dt;
 return g.fresh||g.age>=(depth>31?.096:depth>15?.049:.023)
}
function animate(g,t,walk,motion,stage=''){
 const p=g.root.position,model=g.model,dt=g.fresh?.03:Math.min(.143,g.age);
 const dist=walk&&!g.fresh?Math.min(2.2*dt,g.last.distanceTo(p)/g.s):0;
 model.surf(stage,t);model.act(motion?.kind||null,motion?.t||0);
 model.update(dt,dist,dt>0?dist/dt:0,undefined,g.duck||0);
 g.last.copy(p);g.age=0;g.fresh=false
}
const lines=[
 'Come on, let’s go play on the pier!',
 'Race you to the boardwalk!',
 'One more throw. I’ve got this.',
 'That was so close!',
 'I want to try the rings first.',
 'Is that the bell at the arena?',
 'We can see the lighthouse from here!',
 'Next round is yours.',
 'Watch the back row!',
 'Let’s head back before sunset.',
 'I’ll take the window seat.',
 'I can see the jet skis!',
 'How about ice cream on the way home?',
 'Try it off the backboard!',
 'A little higher this time.',
 'Aim for the gold one!',
 'Can you knock down all six?',
 'Let’s try the hoop next.',
 'I can see the games from here!',
 'Look at that boat!',
 'I’ll get the next one.'
];
// Spatial subtitles. A small, depth-tested plane lives above the speaker,
// never in chat or in the DOM, with at most one line across the scene.
function overheard(scene,audio){
 const c=document.createElement('canvas');c.width=880;c.height=108;
 const a=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 const obj=new T.Mesh(new T.PlaneGeometry(1,1),m);
 obj.name='Overheard';obj.visible=false;scene.add(obj);
 let next=1.45,end=-1,speaker=null,prev=-1,lastVoice=-32,now=0,busy=false,horizontal=.58;
 function start(t,quiet,cam){
  now=t;busy=quiet||document.hidden;horizontal=Math.min(.58,.84/cam.projectionMatrix.elements[0]);
  audio?.hushVisitors?.(busy);
  if(busy){speaker=null;obj.visible=false}
 }
 function say(g,n){
  if(busy||!g.root.visible||now<next||n===prev||g.sample.z< -10||g.sample.z> -2||
    Math.abs(g.sample.x)>-g.sample.z*horizontal||Math.abs(g.sample.y)>-g.sample.z*.35)return;
  const text=lines[n];
  a.clearRect(0,0,c.width,c.height);
  a.font='600 39px system-ui,sans-serif';a.textBaseline='middle';a.textAlign='center';
  const w=Math.min(872,a.measureText(text).width+64);
  a.beginPath();
  if(a.roundRect)a.roundRect(440-w*.5,8,w,78,31);else a.rect(440-w*.5,8,w,78);
  a.fillStyle='rgba(11,37,52,.9)';a.fill();
  a.beginPath();a.moveTo(424,86);a.lineTo(440,102);a.lineTo(456,86);a.fill();
  a.fillStyle='#fff6d6';a.fillText(text,440,47,810);
  tex.needsUpdate=true;prev=n;speaker=g;end=now+3.02;next=end+6.8;
  if(n<4&&now-lastVoice>17){
   audio?.visitor?.(n,clamp((11+g.sample.z)*.145,.23,1.1));lastVoice=now
  }
 }
 function draw(cam){
  obj.visible=!!speaker&&speaker.root.visible&&now<end&&!busy;
  if(!obj.visible)return;
  const depth=-speaker.sample.z;
  if(depth<1.8||depth>12){obj.visible=false;return}
  obj.position.copy(speaker.root.position);obj.position.y+=speaker.s*(speaker.model.height+.16)+.37;
  obj.quaternion.copy(cam.quaternion);
  const aspect=cam.aspect,w=Math.min(depth*1.62/cam.projectionMatrix.elements[0],clamp(.565*depth,2.28,5.36)*clamp(aspect,.63,1.07));
  // Keep short lines inside the phone's safe horizontal area when the
  // speaker is walking toward the edge. Hide them if the speaker exits.
  const half=depth/cam.projectionMatrix.elements[0],x=speaker.sample.x;
  if(Math.abs(x)>half*.96){obj.visible=false;return}
  const edge=Math.max(0,half*.96-w*.5);
  obj.translateX(clamp(x,-edge,edge)-x);
  obj.scale.set(w,w*108/880,1);
  m.opacity=smooth((end-now)*4)*smooth((now+3.02-end)*5)
 }
 return {start,say,draw}
}
function projectile(parent,id){
 const b=batch(),gold=0xffce48;
 if(id==='rings'){
  const point=i=>[.177*Math.cos(tau*i/16),0,.177*Math.sin(tau*i/16)];
  for(let i=0;i<16;i++)b.tube(...point(i),...point(i+1),.024,.024,gold,5)
 }else{
  const r=id==='hoops'?.192:.115;
  for(let i=0;i<8;i++){
   const a=PI*i/8,t=a+PI/8;
   b.tube(0,r*Math.cos(a),0,0,r*Math.cos(t),0,r*Math.sin(a),r*Math.sin(t),id==='hoops'?0xed782b:gold,10)
  }
  if(id==='hoops')for(let i=0;i<12;i++){
   const p=j=>[.193*Math.sin(j*tau/12),.193*Math.cos(j*tau/12),0];
   b.tube(...p(i),...p(i+1),.01,.01,0x673214,4)
  }
 }
 const mesh=b.mesh(parent);mesh.visible=false;mesh.name='Practice • '+id;return mesh
}
const local=(k,x,z)=>[k.x+x*k.c+z*k.s,k.z-x*k.s+z*k.c];
const stage=(x,z)=>[x,surface(x,z)?.[0]||0,z];
export function itinerary(stop,booth,i){
 const offset=i===0?0:i===1?.83:i===2?-.86:1.54;
 // Keep the same side of the steps at each landing. Friends fan out
 // when they reach the planks, then form a semicircle at the booth.
 const entry=stop+.54;
 const shore=stop>0?5.43:stop<-10?-19.36:-3.66;
 const centre=stop>0?1.14:stop<-10?-.96:.07;
 const x=centre+offset*.698;
 const steps=[[entry,-18.72],[entry,-17.12],[entry+offset*.55,-15.66],[entry+offset*.55,-9.72],
 [shore+offset*.55,-9.72],[shore+offset*.55,-9.4],[shore+offset*.55,-6],[shore+offset*.55,-4.85],[x,-3.56],[x,1],[x,8],[x,31.95],[x,39],[x,44.04],[x-.69,48],
  local(booth,offset*.8,5.21),local(booth,[-1.14,1.14,-1.67,1.67][i],i<2?1.4:2.42)];
 const route=[];
 let length=0;
 for(const [x,z] of steps){
  const last=route.at(-1);
  if(last)length+=Math.hypot(x-last.x,z-last.z);
  route.push({x,z,d:length})
 }
 function walk(distance){
  const t=clamp(distance,0,length);
  let i=1;while(i<route.length-1&&route[i].d<t)i++;
  const l=route[i-1],r=route[i],u=(t-l.d)/Math.max(.0001,r.d-l.d);
  return [l.x+(r.x-l.x)*u,l.z+(r.z-l.z)*u]
 }
 return {walk,length}
}
// Reserve space even for off-camera walkers. Score short, reachable steps
// against the next half second of foot traffic. Opposite streams both keep
// right. The last safe position is a valid fallback at narrow bottlenecks.
function footstep(g,X,Z,dt,crowd){
 const p=g.root.position,dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);
 if(!g.placed||d<1e-6)return [X,Z];
 const radius=.35*g.s,step=Math.min(d,dt*2.38),speed=step/Math.max(dt,.001);
 const u=dx/d,v=dz/d,near=[];
 for(const a of crowd){
  if(a===g||!a.placed)continue;
  const q=a.root.position;
  if(Math.abs(q.y-p.y)>1.2||Math.abs(q.x-p.x)>2.6||Math.abs(q.z-p.z)>2.6)continue;
  const x=q.x-p.x,z=q.z-p.z;
  if(x*u+z*v<-.15&&x*x+z*z>1)continue;
  near.push({x,z,gap:radius+.35*a.s,vx:a.vx||0,vz:a.vz||0})
 }
 let best=Infinity,bx=p.x,bz=p.z;
 for(const angle of [0,.39,-.39,.79,-.79,1.24,-1.24,1.59,-1.59]){
  const c=Math.cos(angle),s=Math.sin(angle),a=u*c+v*s,b=v*c-u*s;
  const x=p.x+a*step,z=p.z+b*step;
  let cost=1-c+(angle<0?.018:0);
  if(cost>=best||!valid(x,z))continue;
  for(const q of near){
   const rx=q.x-a*step,rz=q.z-b*step;
   if(rx*rx+rz*rz<q.gap*q.gap){cost=Infinity;break}
   const ux=a*speed-q.vx,uz=b*speed-q.vz;
   const t=clamp((q.x*ux+q.z*uz)/(.001+ux*ux+uz*uz),0,.51);
   const clearance=Math.hypot(q.x-ux*t,q.z-uz*t);
   cost+=Math.max(0,q.gap+.11-clearance)*3.34
  }
  if(cost<best){best=cost;bx=x;bz=z}
  if(!best)break
 }
 return [bx,bz]
}
// Followers never enter any gameplay collision set.
function steering(g,base,yaw,dt,locals,cam,door,crowd){
 const [x,z]=base,root=g.root,p=root.position,level=surface(x,z)?.[0]||0;
 const u=Math.sin(yaw),v=Math.cos(yaw);
 let s=0;
 for(const other of locals){
  if(!other||Math.abs(other.y-level)>2.35)continue;
  const along=(other.x-x)*u+(other.z-z)*v,cross=(other.x-x)*v-(other.z-z)*u;
  if(Math.abs(along)>2.22||Math.abs(cross)>1.09)continue;
  const side=Math.abs(cross)<.23?g.passSide||1:cross>0?-1:1;
  const amt=side*(1.17-Math.abs(cross))*smooth((2.22-Math.abs(along))/1.47);
  if(Math.abs(amt)>Math.abs(s))s=amt
 }
 const self=locals[0];
 if(self&&!s&&Math.abs(level-self.y)<1.62&&between(cam,self,{x,z,y:level},.56,.56,1.93)){
  const c=cam.position,dx=self.x-c.x,dz=self.z-c.z;
  const side=(x-self.x)*dz-(z-self.z)*dx;
  s=Math.abs(side)<.1?g.passSide||1:Math.sign(side*(v*dz+u*dx))||1
 }
 if(door)s=0;
 if(s&&!valid(x+s*v,z-s*u))s=0;
 if(s)g.passSide=Math.sign(s);else if(Math.abs(g.avoid||0)<.01)g.passSide=0;
 g.avoid=(g.avoid||0)+(s-(g.avoid||0))*(1-Math.exp(-6*dt));
 let X=x+g.avoid*v,Z=z-g.avoid*u;
 if(g.avoid&&!valid(X,Z)){X=x;Z=z;g.avoid=0}
 [X,Z]=footstep(g,X,Z,dt,crowd);
 const dx=X-p.x,dz=Z-p.z,moved=g.placed&&Math.hypot(dx,dz)>.15*dt;
 g.vx=moved&&dt?dx/dt:0;g.vz=moved&&dt?dz/dt:0;
 if(moved)yaw=Math.atan2(dx,dz);
 p.set(...stage(X,Z));
 if(!g.placed)root.rotation.y=yaw;
 else root.rotation.y+=around(yaw,root.rotation.y)*(1-Math.exp(-dt*8.8));
 g.placed=true;
 return moved
}
function party(scene,signal,contact,speech,crowd,stop,booth,members,state='arrive',age=0){
 const size=members.length,group=new T.Group(),ball=projectile(group,booth.id),start=new T.Vector3();
 group.name='Visitors • '+booth.name;scene.add(group);
 const people=members.map((id,i)=>{
  const g=character(group,signal,id,contact);g.route=itinerary(stop,booth,i);crowd.push(g);return g
 });
 // Two rounds, with a teammate taking the second turn. Use the same shot
 // counts as the games. The clock advances independently of camera culling.
 const pace=1.58,cycle=4.7,shots=booth.id==='rings'?9:5;
 const roundLength=cycle*shots,breakTime=2.1,playLength=2*roundLength+breakTime;
 const journey=Math.max(...people.map((g,i)=>g.route.length/pace+i*.76))+.37;
 let hold=0,clearing=0,watching=0,retire=false;
 function change(next){
  state=next;age=0;group.userData.state=state;
  if(next==='wait')retire=false;
  if(next==='play'){watching=0;retire=false;for(const g of people)g.released=-1}
 }
 function serve(){if(state==='arrive'||state==='wait')change(state==='arrive'?'out':'board')}
 group.userData.state=state;
 function tick(t,dt,cam,locals,quiet){
  // The whole group steps to the wings before someone reaches the throw
  // line. A short hold prevents circling players from starting a new shot.
  const active=cam.userData.activeBooth===booth.id;
  const occupied=active||locals.some((p,i)=>{
   if(!p||Math.abs(p.y-2)>1.38)return false;
   const dx=p.x-booth.x,dz=p.z-booth.z,side=dx*booth.c-dz*booth.s,front=dx*booth.s+dz*booth.c;
   return Math.abs(side)<2.54&&front>-.32&&front<((i===0&&quiet)?5.15:3.55)
  });
  if(state==='play'&&active)retire=true;
  hold=occupied||retire?2.5:Math.max(0,hold-dt);
  clearing=clamp(clearing+(hold?1:-1)*dt,0,2.16);
  const yielding=hold>0||clearing>0;
  if(state==='play'&&yielding){
   watching+=dt;
   // Once a ball is airborne finish the arc. Rewind an interrupted
   // wind-up to its starting pose so the next shot begins in the hand.
   const time=age>=roundLength+breakTime?age-roundLength-breakTime:age;
   const stage=time%cycle;
   if(time<roundLength){
    if(stage<.94)age-=Math.max(0,stage-.0001);
    else if(stage<1.86)age+=dt
   }
  }
  else age+=dt;
  if(state==='out'&&age>=journey)change('play');
  if(state==='play'&&(age>=playLength||watching>(retire?1.86:8.8)))change('back');
  if(state==='back'&&age>=journey)change('wait');
  if(state==='board'&&age>=size*.76+.41)change('arrive');
  const home=state==='back'||state==='wait'||state==='board';
  const second=age>=roundLength+breakTime,roundTime=second?age-roundLength-breakTime:age;
  const playing=state==='play'&&!yielding&&roundTime<roundLength;
  const phase=roundTime%cycle,turn=Math.floor(roundTime/cycle)+(second?shots:0),shooter=second?1:0;
  group.userData.round=playing?(second?2:1):0;
  ball.visible=false;
  const [targetX,targetZ]=local(booth,booth.id==='rings'?(turn%3-1)*.64:0,booth.id==='rings'?-.92:-1.55);
  const targetY=booth.id==='hoops'?3.81:booth.id==='rings'?3.26:3.61;
  for(const [i,g] of people.entries()){
   const queue=1.72+i*.995,off=i*.76,arrival=age-off;
   const root=g.root,len=g.route.length;
   if(state==='arrive'||state==='out'&&arrival<0||state==='board'&&age>queue/pace){
    root.visible=false;g.fresh=true;g.placed=false;continue
   }
   // Keep the queue on the sidewalk. Everyone passes through the same
   // open sliding door in sequence rather than appearing at the destination.
   const progress=state==='out'?Math.min(len,arrival*pace):
    state==='back'?Math.max(queue,len-pace*Math.max(0,age-(size-1-i)*.77)):
    state==='wait'?queue:state==='board'?clamp(queue-pace*age,0,queue):len;
   const base=g.route.walk(progress),look=g.route.walk(progress+(home?-.77:.75));
   // Pull out of the booth in two small groups. Blend the last metres of
   // the walk with those same positions so departing friends never snap
   // back to the counter if it is still in use.
   const side=i===0||i===2?-1:1;
   // Teammates notice the player a fraction of a second apart. Stay
   // outside the throwing lane all the way to the return path.
   const retreat=active||retire,d=len-progress;
   const blend=smooth((clearing-.22-.13*i)/1.49)*smooth(retreat?(10-d)/6:1-d/5.4);
   if(blend>0){
    // Walk around the camera before merging back into the plaza,
    // including at the farthest mastery shooting line.
    const wing=local(booth,side*(i<2?2.78:2.59),(i<2?4.15:5.22)+(retreat?Math.min(3.42,d):0));
    base[0]+=(wing[0]-base[0])*blend;base[1]+=(wing[1]-base[1])*blend
   }
   const stopped=state==='play'||!home&&progress>=len;
   const yaw=stopped?Math.atan2(targetX-base[0],targetZ-base[1]):Math.atan2(look[0]-base[0],look[1]-base[1]);
   const moving=steering(g,base,yaw,dt,locals,cam,progress<1.67,crowd);
   g.duck=smooth(1-progress/1.27);
   const update=visible(g,cam,dt);
   if(!root.visible)continue;
   let act=null;
   const pitcher=i===shooter&&playing&&!moving;
   const carry=i===shooter&&state==='play'&&g.released===turn&&phase<.94&&!pitcher;
   const flight=i===shooter&&state==='play'&&g.released===turn&&phase>=.94&&phase<1.86;
   if(pitcher&&phase<1.61){
    act={kind:{id:booth.id,phase:phase<.36?'aim':phase<.94?'wind':'follow',
     progress:clamp(phase<.94?(phase-.36)/.58:(phase-.94)/.67),x:Math.sin(turn),y:.15}}
   }else if(playing&&phase>1.77&&phase<3.65){
    act={kind:turn%3===1?'laugh':pitcher?'cheer':'clap',t:phase-1.77}
   }else if(state==='wait'&&!i&&age%7<1.83)act={kind:'wave',t:age%7};
   if(update)animate(g,t,moving,act);
   if(!active&&((pitcher&&phase<1.86)||carry||flight)){
    if(phase<.94||g.released!==turn){
     g.model.grip(start);g.released=turn
    }
    const u=clamp((phase-.94)/.795),drop=clamp((phase-1.735)/.125);
    ball.position.set(start.x+(targetX-start.x)*u,start.y+(targetY-start.y)*u+u*(1-u)*(booth.id==='hoops'?3.05:2.14)-drop*.25,start.z+(targetZ-start.z)*u);
    ball.rotation.y=age*6.81;ball.visible=true
   }
   if(playing&&i===shooter){
    const opening=booth.id==='rings'?[2,15,7]:booth.id==='hoops'?[13,14,7]:[16,7,17];
    if(phase<1.08)speech.say(g,opening[turn%3]);
    else if(phase>1.75&&phase<3.56)speech.say(g,booth.id==='cans'?3:booth.id==='hoops'?20:8)
   }else if(state==='out'&&!i&&age>1&&g.root.position.z<51){
    speech.say(g,g.root.position.z<(g.id===2?9:-6)?(g.id===0?0:g.id===2?1:5):g.root.position.z<14?(g.id===0?4:19):g.root.position.z<31?11:g.id===0?6:18)
   }else if(state==='back'&&!i)speech.say(g,g.root.position.z>24?12:9);
   else if(state==='wait'&&i===1)speech.say(g,10)
  }
 }
 return {size,stop,tick,serve,get ready(){return state==='arrive'||state==='wait'}}
}
// Local leisure traffic. Closed routes meet the same berth in the same
// direction, so neither lap changes nor landings need a position reset.
// Bake rounded corners and arc lengths once, not once per visitor per frame.
function circuit(side,points){
 const path=[];
 let length=0,segment=1;
 function append(x,z){
  x*=side;
  const prev=path.at(-1);
  if(prev)length+=Math.hypot(x-prev.x,z-prev.z);
  path.push({x,z,d:length})
 }
 append(...points[0]);
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i],a=points[i-1],b=points[(i+1)%points.length];
  const dist=p=>Math.hypot(p[0]-x,p[1]-z);
  const r=.49*Math.min(dist(a),dist(b));
  for(let k=0;k<=16;k++){
   const t=k/16,l=r*(1-t)**2/dist(a),h=r*t*t/dist(b);
   append(x+l*(a[0]-x)+h*(b[0]-x),z+l*(a[1]-z)+h*(b[1]-z))
  }
 }
 append(...points[0]);
 function sample(d,object){
  if(d<path[segment-1].d)segment=1;
  while(segment<path.length-1&&path[segment].d<d)segment++;
  const a=path[segment-1],b=path[segment],u=clamp((d-a.d)/(b.d-a.d));
  object.x=a.x+u*(b.x-a.x);object.z=a.z+u*(b.z-a.z)
 }
 return {length,sample}
}
function trails(side,sea){
 // Leave the patrol launch, quest hull, fishing marks and rescue buoy
 // unobstructed. Each sand circuit stays on its own side of the pier.
 if(sea){
  const x=side>0?26:23,exit=side>0?[31,35]:[27,39];
  return [
   [[x,34],[x+3,34],exit,[38,41],[38,48],[27,52],[21.5,46],[x-3,38],[x-3,34]],
   [[x,34],[x+3,34],exit,[34,42],[29,44],[25,54],[18,50],[18,47],[x-3,47],[x-3,34]],
   [[x,34],[x+3,34],exit,[39,40],[45,44],[39,53],[33,50],[30,43],[x-3,40],[x-3,34]]
  ]
 }
 return side>0?[
  [[26,25],[32,25],[32,15],[26,11],[16,13],[14,18],[18,25],[22,25]],
  [[26,25],[30,25],[31,19],[28,16],[26,21],[17,22],[16,25],[22,25]],
  [[26,25],[30,25],[32,17],[27,11],[14,11],[7,16],[8,25],[22,25]]
 ]:[
  [[26,25],[31,25],[30,17],[24,13],[21,17],[15,19],[15,25],[23,25]],
  [[26,25],[30,25],[30,19],[26,16],[20,18],[10,18],[9,22],[16,25],[23,25]],
  [[26,25],[31,25],[29,19],[23,16],[20,10],[8,11],[7,19],[14,25],[23,25]]
 ]
}
function landing(scene,x,z,sea,color,tx,tz){
 const b=batch(),cream=0xfff5de;
 if(sea){
  // A shore-parallel landing with clear water at both ends and low
  // bumpers alongside the hull. No posts across the launch channel.
  for(let i=-6;i<=6;i++)b.box(x+i*.283,.063,z-1.237,.274,.105,1.08,i%2?0xc6915f:0xe0b077);
  for(const dx of [-1.54,1.54]){
   b.tube(x+dx,-.32,z-1.04,x+dx,.39,z-1.04,.092,.092,0x5a4536,10);
   b.tube(x+dx,.26,z-1.04,x+dx,.33,z-1.04,.099,.099,cream,10);
   b.box(x+dx,.075,z-.678,.51,.144,.096,0x142d3d)
  }
 }
 b.box(tx,.016,tz,1.27,.025,2.46,color);
 for(const s of [-1,1])for(const r of [.95,1.11])b.box(tx,.031,tz+s*r,1.25,.009,.077,cream);
 b.tube(tx-.45,.098,tz-.66,tx+.45,.098,tz-.66,.092,.092,cream,12);
 const mesh=b.mesh(scene);mesh.name=sea?'Beach landing':'Rider towel'
}
function rider(scene,signal,contact,id,side,sea){
 const g=character(scene,signal,id,null),actor=g.root;
 const paint=[0x0d95a2,0xe89b1e,0x2b70c1,0xb34c89][id-9];
 const vehicle=new T.Group(),craft=leisureCraft(vehicle,signal,paint,sea);
 actor.name='Leisure rider';actor.rotation.order='YXZ';
 vehicle.name=sea?'Leisure hull':'Leisure quad';scene.add(vehicle);
 const shadow=contact(.93,.74,.42);scene.add(shadow);
 if(!sea)vehicle.add(contact(1.58,2.55,.53));
 const roads=trails(side,sea),paths=roads.map(points=>circuit(side,points));
 const x=roads[0][0][0]*side,z=roads[0][0][1],yaw=side*PI*.5;
 const step=sea?-1.18:1.25,tx=sea?x+1.28:x-side*1.46,tz=sea?29.63:27.98;
 landing(scene,x,z,sea,paint,tx,tz);
 const stroll=Math.hypot(tx-x,tz-z-step)/1.24;
 const stride=Math.atan2(tx-x,tz-z-step);
 const point={},look={},pose={role:'recline',age:0,amount:0},rest=11.7+(id%4)*2.61;
 const stepOff={role:'dismount',side:sea?side:-side,sea,amount:0};
 let lap=id%3,path=paths[lap],distance=path.length*[.56,.19,.24,.68][id-9];
 let speed=sea?6.1:3.85,sideStep=0,bank=0,age=0,rounds=0;
 let mode='ride',roll=0;
 const change=next=>{mode=next;age=0;g.fresh=true};
 function cruise(t,dt,locals){
  const left=path.length-distance,cruise=(sea?6.76:4.07)+.49*Math.sin(.81*t+id);
  const stop=rounds===1,brake=sea?4.5:3.2;
  let goal=stop?Math.min(cruise,Math.sqrt(2*brake*left)):cruise,offset=0;
  path.sample(distance,point);
  path.sample(Math.min(path.length,distance+1),look);
  const heading=Math.atan2(look.x-point.x,look.z-point.z);
  const u=Math.sin(heading),v=Math.cos(heading);
  // Ease aside ahead of swimmers and walkers. Brake to a stop when
  // the narrow approach to the dock or parking area is occupied.
  const room=smooth(Math.min(distance,left)/5);
  for(const p of locals){
   if(!p||Math.abs(p.y)>1.36)continue;
   const dx=p.x-point.x,dz=p.z-point.z,a=dx*u+dz*v,b=dx*v-dz*u;
   if(a< -1.9||a>9||Math.abs(b)>2.18)continue;
   const nudge=(b>0?-1:1)*(sea?2.48:1.02)*room*smooth((9-a)/6);
   if(Math.abs(nudge)>Math.abs(offset))offset=nudge;
   if(a>0&&Math.abs(b-nudge)<1.6)goal=Math.min(goal,Math.max(0,(a-2.12)*1.27));
   else goal=Math.min(goal,(sea?2.61:1.53)+Math.max(0,a*.37))
  }
  sideStep+=(offset-sideStep)*(1-Math.exp(-3.6*dt));
  speed+=clamp(goal-speed,-(goal<1?8:brake)*dt,2.69*dt);
  const advance=Math.min(speed*dt,left);
  distance+=advance;roll=(roll+advance/.31)%tau;
  path.sample(distance,point);
  path.sample(Math.min(path.length,distance+.75),look);
  const a=distance>=path.length-.05?yaw:Math.atan2(look.x-point.x,look.z-point.z);
  if(!sea&&sideStep&&!valid(point.x+v*sideStep,point.z-u*sideStep))sideStep=0;
  vehicle.position.set(point.x+v*sideStep*room,0,point.z-u*sideStep*room);
  const turn=around(a,vehicle.rotation.y);
  bank+=(clamp(-turn*.63,-.23,.23)-bank)*(1-Math.exp(-5*dt));
  vehicle.rotation.y+=turn*(1-Math.exp(-10*dt));
  if(distance>=path.length){
   vehicle.position.set(x,0,z);vehicle.rotation.y=yaw;
   lap=(lap+1)%paths.length;path=paths[lap];distance=0;
   if(stop){speed=0;rounds=0;change('dock')}
   else rounds++
  }
 }
 return (t,dt,cam,locals)=>{
  age+=dt;
  if(mode==='ride')cruise(t,dt,locals);
  else if(mode==='dock'&&age>.73)change('dismount');
  else if(mode==='dismount'&&age>1.01)change('walk');
  else if(mode==='walk'&&age>=stroll)change('sunbathe');
  else if(mode==='sunbathe'&&age>=rest)change('return');
  else if(mode==='return'&&age>=stroll)change('mount');
  else if(mode==='mount'&&age>1.01)change('ride');
  vehicle.userData.route=lap;vehicle.userData.state=mode;
  const p=vehicle.position;
  vehicle.visible=!!g.model&&cam.position.distanceToSquared(p)<94*94;
  craft.base.userData.roll=roll;craft.base.userData.bank=bank;
  if(vehicle.visible)craft.animate(t,speed,false);
  const transfer=mode==='mount'||mode==='dismount',walking=mode==='walk'||mode==='return';
  const away=walking||mode==='sunbathe'?1:transfer?smooth(mode==='mount'?1-age:age):0;
  const fraction=mode==='sunbathe'?1:walking?clamp(mode==='return'?1-age/stroll:age/stroll):0;
  const lie=mode==='sunbathe'?clamp((Math.min(age,rest-age)-.36)/1.81):0;
  const ride=1-away,height=sea?.115*smooth((z+step+(tz-z-step)*fraction-32.18)/.46):0;
  const root=actor.position;
  root.set(p.x+(tx-x)*fraction,craft.base.position.y*ride+height*away+.31*Math.sin(PI*away),
   p.z+step*away+(tz-z-step)*fraction);
  const face=mode==='sunbathe'?0:mode==='return'||mode==='mount'?stride+PI:stride;
  const want=vehicle.rotation.y+around(face,vehicle.rotation.y)*away;
  actor.rotation.y+=around(want,actor.rotation.y)*(away?1-Math.exp(-8.3*dt):1);
  actor.rotation.x=craft.base.rotation.x*ride;
  actor.rotation.z=craft.base.rotation.z*ride;
  shadow.visible=away>.83&&!!g.model;
  if(shadow.visible){shadow.position.set(root.x,height+.041,root.z);shadow.scale.y=1+1.66*lie}
  if(!visible(g,cam,dt,1.62,94))return;
  pose.age=t;pose.amount=lie;stepOff.amount=away;
  g.model.group.userData.beachPose=transfer?stepOff:lie>0?pose:null;
  animate(g,t,walking,null,away<.5?(sea?'ski':'atv'):'')
 }
}
export function visitors(scene,signal,contact,audio){
 const speech=overheard(scene,audio),crowd=[];
 const parties=[party(scene,signal,contact,speech,crowd,18.94,kiosks[0],[0,1]),party(scene,signal,contact,speech,crowd,-19.97,kiosks[2],[2,3,4],'out',25.11),party(scene,signal,contact,speech,crowd,-4.46,kiosks[1],[5,6,7,8],'play')];
 const drive=transport(scene,contact,parties);
 const riders=[rider(scene,signal,contact,10,1,true),rider(scene,signal,contact,9,-1,true),
  rider(scene,signal,contact,11,-1,false),rider(scene,signal,contact,12,1,false)];
 return (time,dt,cam,me,others,quiet)=>{
  const locals=[me];
  if(others)for(const a of others.values())if(a.pivot?.visible!==false&&a.pivot?.position)locals.push(a.pivot.position);
  speech.start(time,quiet,cam);
  drive(dt,me,others,cam);
  for(const party of parties)party.tick(time,dt,cam,locals,quiet);
  for(const ride of riders)ride(time,dt,cam,locals);
  speech.draw(cam)
 }
}
