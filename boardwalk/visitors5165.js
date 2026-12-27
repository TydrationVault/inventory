// Local visitors follow complete trips. They share player rigs and the
// walking surface, but never acquire a player ID or call a game action.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {valid,surface} from './land.js?v=18cdd21ccb';
import {kiosks} from './layout.js?v=0728212e06';
import {leisureCraft} from './patrol515.js?v=18cdd21ccb';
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
 ['fem','#d99b70','#41271d','ponytail','#fb7353','#132d4a','tank','shorts','athletic']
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
  (actor.seat||root).add(avatar.group);
  if(contact)root.add(contact(.99,.68,.39))
 }).catch(err=>{if(!signal.aborted)console.warn('Visitor unavailable',err.message)});
 return actor
}
function visible(g,cam,me,dt,radius=.47,d=120){
 const p=g.root.position,v=g.sample.copy(p);v.y+=.95;v.applyMatrix4(cam.matrixWorldInverse);
 const depth=-v.z,margin=radius+1.1,proj=cam.projectionMatrix.elements;
 g.root.visible=!!g.model&&depth>-.35&&depth<d&&Math.abs(v.x)<depth/proj[0]+margin&&Math.abs(v.y)<depth/proj[5]+margin&&
  (!!g.route||!between(cam,me,p,radius,radius,1.97));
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
// Yield through movement. Followers do not enter any gameplay collision set,
// and an approaching player never changes a pedestrian's render visibility.
function steering(g,base,yaw,dt,locals,cam,door){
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
 if(g.placed){
  const d=Math.hypot(X-p.x,Z-p.z),fraction=d>0?Math.min(1,dt*2.38/d):1;
  const nextX=p.x+(X-p.x)*fraction,nextZ=p.z+(Z-p.z)*fraction;
  if(valid(nextX,nextZ)){X=nextX;Z=nextZ}
 }
 const dx=X-p.x,dz=Z-p.z,moved=g.placed&&Math.hypot(dx,dz)>.15*dt;
 if(moved)yaw=Math.atan2(dx,dz);
 p.set(...stage(X,Z));
 if(!g.placed)root.rotation.y=yaw;
 else root.rotation.y+=around(yaw,root.rotation.y)*(1-Math.exp(-dt*8.8));
 g.placed=true;
 return moved
}
function party(scene,signal,contact,speech,stop,booth,members,state='arrive',age=0){
 const size=members.length,group=new T.Group(),ball=projectile(group,booth.id),start=new T.Vector3();
 group.name='Visitors • '+booth.name;scene.add(group);
 const people=members.map((id,i)=>{
  const g=character(group,signal,id,contact);g.route=itinerary(stop,booth,i);return g
 });
 // Two rounds, with a teammate taking the second turn. Use the same shot
 // counts as the games. The clock advances independently of camera culling.
 const pace=1.58,cycle=4.7,shots=booth.id==='rings'?9:5;
 const roundLength=cycle*shots,breakTime=2.1,playLength=2*roundLength+breakTime;
 const journey=Math.max(...people.map((g,i)=>g.route.length/pace+i*.76))+.37;
 let hold=0,clearing=0,watching=0;
 function change(next){
  state=next;age=0;group.userData.state=state;
  if(next==='play'){watching=0;for(const g of people)g.released=-1}
 }
 function serve(){if(state==='arrive'||state==='wait')change(state==='arrive'?'out':'board')}
 group.userData.state=state;
 function tick(t,dt,cam,locals,quiet){
  // The whole group steps to the wings before someone reaches the throw
  // line. A short hold prevents circling players from starting a new shot.
  const occupied=locals.some((p,i)=>{
   if(!p||Math.abs(p.y-2)>1.38)return false;
   const dx=p.x-booth.x,dz=p.z-booth.z,side=dx*booth.c-dz*booth.s,front=dx*booth.s+dz*booth.c;
   return Math.abs(side)<2.54&&front>-.32&&front<((i===0&&quiet)?5.15:3.55)
  });
  hold=occupied?2.5:Math.max(0,hold-dt);
  clearing=clamp(clearing+(hold?1:-1)*dt/1.53);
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
  if(state==='play'&&(age>=playLength||watching>8.8))change('back');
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
   const blend=smooth(clearing)*smooth(1-(len-progress)/5.4);
   if(blend>0){
    const wing=local(booth,side*(i<2?2.78:2.59),i<2?4.15:5.22);
    base[0]+=(wing[0]-base[0])*blend;base[1]+=(wing[1]-base[1])*blend
   }
   const stopped=state==='play'||!home&&progress>=len;
   const yaw=stopped?Math.atan2(targetX-base[0],targetZ-base[1]):Math.atan2(look[0]-base[0],look[1]-base[1]);
   const moving=steering(g,base,yaw,dt,locals,cam,progress<1.67);
   g.duck=smooth(1-progress/1.27);
   const update=visible(g,cam,locals[0],dt);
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
   if((pitcher&&phase<1.86)||carry||flight){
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
function rider(scene,signal,side){
 const g=character(scene,signal,side>0?10:9,null);
 const craft=leisureCraft(g.root,signal,side>0?0xe89b1e:0x0d95a2);
 g.seat=craft.base;g.root.name='Leisure rider';
 const x=side>0?29.94:-35.1,z=side>0?44.21:42.89;
 const rx=side>0?9.27:9.96,rz=side>0?7.1:6.78;
 let a=side>0?-1.35:.4,speed=6.83;
 return (t,dt,cam,locals,quiet)=>{
  // Elliptical tracks occupy the outer coves, away from the pier, launch
  // slip, recovery boat and lighthouse. Steer off a swimmer's approach.
  const s= Math.sin(a),c=Math.cos(a),l=Math.hypot(rx*s,rz*c);
  const X=x+rx*c,Z=z+rz*s,dx=-side*rx*s/l,dz=side*rz*c/l;
  let offset=0,target=6.77+1.14*Math.cos(a*2.71);
  for(const p of locals){
   if(!p||p.z<32)continue;
   const u=(p.x-X)*dx+(p.z-Z)*dz,w=(p.x-X)*dz-(p.z-Z)*dx;
   if(u< -3.43||u>12||Math.abs(w)>5.5)continue;
   offset=(w>0?-1:1)*3.34*smooth((12-u)/9.5);
   target=Math.min(target,2.34+Math.max(0,u*.48))
  }
  speed+=(target-speed)*(1-Math.exp(-dt*2.86));
  a+=dt*side*speed/l;
  g.side=(g.side||0)+(offset-(g.side||0))*(1-Math.exp(-dt*3.4));
  g.root.position.set(X+dz*g.side,0,Z-dx*g.side);g.root.rotation.y=Math.atan2(dx,dz);
  if(locals.some(p=>p&&Math.hypot(p.x-g.root.position.x,p.z-g.root.position.z)<(quiet?9.4:3.85))||cam.position.y<-.095){
   g.root.visible=false;g.fresh=true;return
  }
  const update=visible(g,cam,locals[0],dt,1.6,76);
  if(!g.root.visible)return;
  craft.base.userData.bank=side*(.089+.091*c*c)+.043*Math.sin(t*3.19);
  craft.animate(t,speed,false);
  if(update)animate(g,t,false,null,'ski')
 }
}
export function visitors(scene,signal,contact,audio){
 const speech=overheard(scene,audio);
 const parties=[party(scene,signal,contact,speech,18.94,kiosks[0],[0,1]),party(scene,signal,contact,speech,-19.97,kiosks[2],[2,3,4],'out',25.11),party(scene,signal,contact,speech,-4.46,kiosks[1],[5,6,7,8],'play')];
 const drive=transport(scene,contact,parties);
 const riders=[rider(scene,signal,1),rider(scene,signal,-1)];
 return (time,dt,cam,me,others,quiet)=>{
  const locals=[me];
  if(others)for(const a of others.values())if(a.pivot?.visible!==false&&a.pivot?.position)locals.push(a.pivot.position);
  speech.start(time,quiet,cam);
  drive(dt,me,others,cam);
  for(const party of parties)party.tick(time,dt,cam,locals,quiet);
  for(const ride of riders)ride(time,dt,cam,locals,quiet);
  speech.draw(cam)
 }
}
