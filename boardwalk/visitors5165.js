// Local visitors follow complete trips. They share player rigs and the
// walking surface, but never acquire a player ID or call a game action.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {valid,surface} from './land.js?v=2612271115';
import {kiosks,market149} from './layout.js?v=0728212e06';
import {leisureCraft} from './patrol515.js?v=2612271115';
import {transport,between} from './traffic5165.js?v=2612271115';
import {batch} from './tackle.js?v=2612271115';
import * as words from './people517.js?v=2612271115';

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
// Four of the older lines have a recorded voice.
const voiced=['Come on, let’s go play on the pier!','Race you to the boardwalk!','One more throw. I’ve got this.','That was so close!'];
// Spatial subtitles. A small, depth-tested plane lives above the speaker,
// never in chat or in the DOM, with at most one line across the scene.
function overheard(scene,audio){
 const c=document.createElement('canvas');c.width=880;c.height=108;
 const a=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 const obj=new T.Mesh(new T.PlaneGeometry(1,1),m);
 obj.name='Overheard';obj.visible=false;scene.add(obj);
 let next=1.45,end=-1,speaker=null,loud=false,lastVoice=-32,now=0,busy=false,shut=false,horizontal=.58;
 // quiet: no small talk (fishing, swimming, menus). closed: not even a reaction (indoors, in a game, on a tour).
 function start(t,quiet,cam,closed=quiet){
  now=t;busy=quiet||document.hidden;shut=closed||document.hidden;horizontal=Math.min(.58,.84/cam.projectionMatrix.elements[0]);
  audio?.hushVisitors?.(busy);
  if(shut||busy&&!loud){speaker=null;obj.visible=false}
 }
 // what: a kind of line, or the words themselves. A reaction may cut the pause between two lines, never a line.
 function say(g,what,urgent=false){
  if((urgent?shut:busy)||!g.root.visible||now<(urgent?end+.3:next)||g.sample.z< -10.5||g.sample.z> -2||
    Math.abs(g.sample.x)>-g.sample.z*horizontal||Math.abs(g.sample.y)>-g.sample.z*.35)return false;
  const text=words.lines[what]?words.line(what,now):words.fresh(what,now)?what:null;
  if(!text)return false;
  words.spoken(text,now);loud=urgent;
  a.clearRect(0,0,c.width,c.height);
  a.font='600 39px system-ui,sans-serif';a.textBaseline='middle';a.textAlign='center';
  let size=39,wide=a.measureText(text).width;
  if(wide>808){size=Math.floor(39*808/wide);a.font='600 '+size+'px system-ui,sans-serif';wide=a.measureText(text).width}
  const w=Math.min(872,wide+64);
  a.beginPath();
  if(a.roundRect)a.roundRect(440-w*.5,8,w,78,31);else a.rect(440-w*.5,8,w,78);
  a.fillStyle='rgba(11,37,52,.9)';a.fill();
  a.beginPath();a.moveTo(424,86);a.lineTo(440,102);a.lineTo(456,86);a.fill();
  a.fillStyle='#fff6d6';a.fillText(text,440,47,810);
  tex.needsUpdate=true;speaker=g;end=now+3.02;next=end+6.8;
  const n=voiced.indexOf(text);
  if(n>=0&&!busy&&now-lastVoice>17){
   audio?.visitor?.(n,clamp((11+g.sample.z)*.145,.23,1.1));lastVoice=now
  }
  return true
 }
 function draw(cam){
  obj.visible=!!speaker&&speaker.root.visible&&now<end&&!(loud?shut:busy);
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
 return trail(steps)
}
// A walk along straight pieces, measured once.
export function trail(steps){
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
 return {walk,length,route}
}
// Reserve space even for off-camera walkers. Score short, reachable steps
// against the next half second of foot traffic. Opposite streams both keep
// right. The last safe position is a valid fallback at narrow bottlenecks.
function footstep(g,X,Z,dt,crowd,locals){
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
 // Players are bodies too. Nobody walks through them.
 for(const q of locals){
  if(!q||Math.abs(q.y-p.y)>1.2)continue;
  const x=q.x-p.x,z=q.z-p.z;
  if(x*x+z*z<6.7)near.push({x,z,gap:radius+.31,vx:0,vz:0})
 }
 let best=Infinity,bx=p.x,bz=p.z;
 for(const angle of [0,.39,-.39,.79,-.79,1.24,-1.24,1.59,-1.59]){
  const c=Math.cos(angle),s=Math.sin(angle),a=u*c+v*s,b=v*c-u*s;
  const x=p.x+a*step,z=p.z+b*step;
  let cost=1-c+(angle<0?.018:0);
  if(cost>=best||!valid(x,z))continue;
  for(const q of near){
   const rx=q.x-a*step,rz=q.z-b*step;
   if(rx*rx+rz*rz<q.gap*q.gap&&rx*rx+rz*rz<q.x*q.x+q.z*q.z){cost=Infinity;break}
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
 [X,Z]=footstep(g,X,Z,dt,crowd,locals);
 const dx=X-p.x,dz=Z-p.z,moved=g.placed&&Math.hypot(dx,dz)>.15*dt;
 g.vx=moved&&dt?dx/dt:0;g.vz=moved&&dt?dz/dt:0;
 if(moved)yaw=Math.atan2(dx,dz);
 p.set(...stage(X,Z));
 if(!g.placed)root.rotation.y=yaw;
 else root.rotation.y+=around(yaw,root.rotation.y)*(1-Math.exp(-dt*8.8));
 g.placed=true;
 return moved
}
// What people do on the round dock and by the stairs besides playing. Every spot is off the shooting lanes, shop counters,
// fishing bays and doors. 'taken' keeps two groups from choosing the same one.
const west=kiosks[1],south=kiosks[0],north=kiosks[2];
export const haunts={
 stage:{at:[[-2.7,66.4],[2.8,66.3],[-1.4,65.2],[1.5,65.1]],face:[[0,73.2]],stay:[16,25],say:'stage'},
 gull:{at:[[-12.35,62.72],[-12.35,56.9]],face:[[-16,63.3],[-16,56.3]],stay:[13,18],say:'gull'},
 shop:{at:[market149.at(-2.55,2.9),market149.at(2.35,3.5)],face:[[market149.x,market149.z]],stay:[12,20],say:'shop'},
 sit:{at:[[9.6,55.2],[10.3,56.5]],face:[[0,60]],stay:[16,26],say:'sit'},
 talk:{at:[[4.6,62.7],[5.55,63.4]],face:[[5.55,63.4],[4.6,62.7]],stay:[14,22],say:'talk'},
 rings:{at:[local(south,1.9,5.9),local(south,2.8,5.5)],face:[[south.x,south.z]],stay:[14,20],say:'watch'},
 cans:{at:[local(west,-.95,6.3),local(west,.95,6.4)],face:[[west.x,west.z]],stay:[14,20],say:'watch'},
 hoops:{at:[local(north,-1.9,5.9),local(north,-1.05,6.9)],face:[[north.x,north.z]],stay:[14,20],say:'watch'}
};
export const beaches={
 drink:{at:[[17,7.35],[16,7.75]],face:[[17.2,5],[16.6,5]],stay:[13,17],say:'drink'},
 castle:{at:[[12.9,7.5],[13.75,6.75]],face:[[13.75,6.75],[12.9,7.5]],stay:[16,24],say:'sand'},
 cove:{at:[[-6.5,7.5],[-5.75,6.65]],face:[[-5.75,6.65],[-6.5,7.5]],stay:[16,24],say:'sand'}
};
const taken=new Set();
export function excursion(route,booth,i,kind,slot){
 const place=haunts[kind]||beaches[kind],spot=place.at[slot],face=place.face[slot%place.face.length],offset=i===0?0:i===1?.83:i===2?-.86:1.54;
 let steps,from=route.length;
 if(haunts[kind])steps=[route.walk(route.length),local(booth,offset*.8,5.3),spot];
 else{
  from=route.route.find(p=>p.z===-4.85).d;const x=spot[0]>0?8.1:-8;
  steps=[route.walk(from),[x+offset*.7,-3.3],[x+offset*.7,3.4],[spot[0]>0?13+offset*.4:-7+offset*.3,spot[0]>0?9.4:5.4+offset*.3],spot]
 }
 const t=trail(steps);
 // Back from an outing they wait clear of the throw line, where the walk home starts.
 return {...t,kind,spot,face,from,hub:haunts[kind]?t.route[1].d:0}
}
const pick=(a,b)=>a+(b-a)*Math.random();
function party(scene,signal,contact,speech,crowd,social,stop,booth,members,state='arrive',age=0){
 const size=members.length,group=new T.Group(),ball=projectile(group,booth.id),start=new T.Vector3();
 group.name='Visitors • '+booth.name;scene.add(group);
 const people=members.map((id,i)=>{
  const g=character(group,signal,id,contact);g.route=itinerary(stop,booth,i);g.lag=0;g.from=g.route.length;g.to=0;crowd.push(g);return g
 });
 // Two rounds, with a teammate taking the second turn. Use the same shot
 // counts as the games. The clock advances independently of camera culling.
 const pace=1.58,cycle=4.7,shots=booth.id==='rings'?9:5;
 const roundLength=cycle*shots,breakTime=2.1,playLength=2*roundLength+breakTime;
 const journey=Math.max(...people.map((g,i)=>g.route.length/pace+i*.76))+.37;
 let hold=0,clearing=0,watching=0,retire=false,beach='',claims=[],ready=false;
 const free=()=>{for(const k of claims)taken.delete(k);claims=[]};
 // Split into pairs. Each pair finds its own thing to do, then everybody meets at the booth again.
 function plan(table,names){
  free();
  for(let n=0;n<size;n+=2){
   const open=names.filter(k=>k!==booth.id&&!taken.has(k)&&table[k].at.length>1);
   const kind=open.length?open[Math.floor(Math.random()*open.length)]:null;
   if(kind){taken.add(kind);claims.push(kind)}
   for(const i of [n,n+1])if(people[i]){
    const g=people[i];g.trip=kind?excursion(g.route,booth,i,kind,i-n):null;
    if(g.trip){g.trip.stay=pick(...table[kind].stay);g.trip.say=table[kind].say}
   }
  }
  // The odd one out of three stays with the first pair when the place has room.
  if(size===3&&people[0].trip?.kind==='stage'&&people[2].trip){taken.delete(people[2].trip.kind);claims=claims.filter(k=>k!==people[2].trip.kind);people[2].trip={...excursion(people[2].route,booth,2,'stage',2),stay:people[0].trip.stay,say:'stage'}}
 }
 function change(next){
  const prior=state;state=next;age=0;ready=false;group.userData.state=state;
  for(const g of people){g.lag=0;g.sat=0}
  if(next==='wait'){retire=false;free()}
  if(next==='outing')plan(haunts,Object.keys(haunts));
  if(next==='beach')plan(beaches,[beach]);
  if(next==='back')for(const g of people){
   if(prior==='outing'){
    if(!beach){const side=stop>0?['drink','castle']:stop>-10?['cove']:[],n=Math.floor(Math.random()*(side.length+.7));beach=side[n]&&!taken.has(side[n])?side[n]:'none'}
    g.from=g.route.route.at(-2).d;g.to=beach==='none'?0:g.route.route.find(p=>p.z===-4.85).d
   }else{g.from=g.to||g.route.length;g.to=0;beach='none'}
  }
  if(next==='arrive'||next==='wait')beach='';
  if(next==='play'){watching=0;retire=false;for(const g of people)g.released=-1}
 }
 function serve(){if(state==='arrive'||state==='wait')change(state==='arrive'?'out':'board')}
 group.userData.state=state;
 function tick(t,dt,cam,locals,quiet,self){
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
  if(state==='out'&&age>=journey&&(ready||age>journey+14))change('play');
  if(state==='play'&&(age>=playLength||watching>(retire?1.86:8.8)))change('outing');
  if((state==='outing'||state==='beach')&&(ready||age>150))change('back');
  if(state==='back'&&age>.5&&(ready||age>journey+20))change(people[0].to?'beach':'wait');
  if(state==='board'&&age>=size*.76+.41)change('arrive');
  const home=state==='back'||state==='wait'||state==='board';
  const second=age>=roundLength+breakTime,roundTime=second?age-roundLength-breakTime:age;
  const playing=state==='play'&&!yielding&&roundTime<roundLength;
  const phase=roundTime%cycle,turn=Math.floor(roundTime/cycle)+(second?shots:0),shooter=second?1:0;
  group.userData.round=playing?(second?2:1):0;
  ball.visible=false;let settled=true;
  const [targetX,targetZ]=local(booth,booth.id==='rings'?(turn%3-1)*.64:0,booth.id==='rings'?-.92:-1.55);
  const targetY=booth.id==='hoops'?3.81:booth.id==='rings'?3.26:3.61;
  for(const [i,g] of people.entries()){
   // Somebody who stops to wave or cheer simply arrives that much later.
   const busy=i===shooter&&playing,r=!busy&&g.react&&t>=g.react.start?g.react:null;
   if(g.react&&t>=g.react.end)g.react=null;
   if(r&&state!=='play'&&state!=='wait'&&state!=='board')g.lag=Math.min(12,g.lag+dt);
   const queue=1.72+i*.995,off=i*.76,arrival=age-off-g.lag;
   const root=g.root,len=g.route.length;
   if(state==='arrive'||state==='out'&&age<off||state==='board'&&age>queue/pace){
    root.visible=false;g.fresh=true;g.placed=false;g.react=null;continue
   }
   // Keep the queue on the sidewalk. Everyone passes through the same
   // open sliding door in sequence rather than appearing at the destination.
   const progress=state==='out'?Math.min(len,arrival*pace):
    state==='back'?Math.max(g.to||queue,g.from-pace*Math.max(0,age-(size-1-i)*.77-g.lag)):
    state==='wait'?queue:state==='board'?clamp(queue-pace*age,0,queue):len;
   const base=g.route.walk(progress),look=g.route.walk(progress+(home?-.77:.75));
   if(state==='out'&&progress<len||state==='back'&&progress>(g.to||queue)+.01)settled=false;
   // On an outing: walk there, stay a while, walk back.
   const away=(state==='outing'||state==='beach')&&g.trip;let since=-1;
   if(state==='beach'&&!away){const p=g.route.walk(g.to);base[0]=p[0];base[1]=p[1]}
   if(away){
    const u=age-i*.7-g.lag,there=away.length/pace;since=u-there;
    if(u<2*there+away.stay)settled=false;
    const d=u<there?Math.max(0,u*pace):since<away.stay?away.length:Math.max(away.hub,away.length-(since-away.stay)*pace);
    const a=away.walk(d),b=away.walk(d+(since<0?.75:-.75));
    base[0]=a[0];base[1]=a[1];look[0]=b[0];look[1]=b[1];
    if(since>=away.stay)since=-1
   }
   // Pull out of the booth in two small groups. Blend the last metres of
   // the walk with those same positions so departing friends never snap
   // back to the counter if it is still in use.
   const side=i===0||i===2?-1:1;
   // Teammates notice the player a fraction of a second apart. Stay
   // outside the throwing lane all the way to the return path.
   const retreat=active||retire,d=len-progress;
   const blend=smooth((clearing-.22-.13*i)/1.49)*smooth(retreat?(10-d)/6:1-d/5.4);
   if(blend>0&&state!=='outing'&&state!=='beach'){
    // Walk around the camera before merging back into the plaza,
    // including at the farthest mastery shooting line.
    const wing=local(booth,side*(i<2?2.78:2.59),(i<2?4.15:5.22)+(retreat?Math.min(3.42,d):0));
    base[0]+=(wing[0]-base[0])*blend;base[1]+=(wing[1]-base[1])*blend
   }
   const stopped=state==='play'||!home&&progress>=len&&!away&&state!=='beach';
   let yaw=stopped?Math.atan2(targetX-base[0],targetZ-base[1]):Math.atan2(look[0]-base[0],look[1]-base[1]);
   if(since>=0)yaw=Math.atan2(away.face[0]-root.position.x,away.face[1]-root.position.z);
   else if(away&&Math.hypot(look[0]-base[0],look[1]-base[1])<.05||state==='beach'&&!away)yaw=root.rotation.y;
   if(r)yaw=Math.atan2(r.x-root.position.x,r.z-root.position.z);
   const moving=steering(g,base,yaw,dt,locals,cam,progress<1.67&&!away&&state!=='beach',crowd);
   g.duck=away||state==='beach'?0:smooth(1-progress/1.27);
   g.still=!moving&&!busy&&(since>=0||state==='play'||state==='wait');
   const update=visible(g,cam,dt);
   if(!root.visible)continue;
   let act=null,pose=null,cup=false;
   if(since>=0&&!moving&&!r){
    const u=since,left=away.stay-since;
    if(away.kind==='stage'){if(self?.rare?.(root.position)>=0)act={kind:'cheer',t:u%2.85};else if((u+i*1.7)%6.4<1.9)act={kind:i%2?'clap':'cheer',t:(u+i*1.7)%6.4}}
    else if(away.kind==='gull'){const n=(u+i*2.1)%4.6;if(n<1.61)act={kind:{id:'cans',phase:n<.36?'aim':n<.94?'wind':'follow',progress:clamp(n<.94?(n-.36)/.58:(n-.94)/.67),x:0,y:.4}}}
    else if(away.kind==='sit'){if(left>.6)act={kind:'sit',t:u}}
    else if(away.kind==='talk'){if(left>.4)pose={role:'talk',age:t+i*4.03}}
    else if(away.kind==='castle'||away.kind==='cove'){if(left>.4&&u>.2)pose={role:'builder',age:t+i*1.3}}
    else if(away.kind==='drink')cup=left>.5;
    else if(away.kind==='shop'){if((u+i*3)%8.2<1.8)act={kind:'point',t:(u+i*3)%8.2}}
    else if((u+i*2.2)%5.4<1.9)act={kind:(Math.floor((u+i*2.2)/5.4)+i)%2?'clap':'cheer',t:(u+i*2.2)%5.4};
    if(u>1.2&&left>3)speech.say(g,away.say)
   }
   const rig=g.model.group.userData;
   if(pose||g.posed){rig.beachPose=pose;g.posed=!!pose}
   if(cup||g.cup){rig.cup149=cup;rig.sip150=cup?smooth(1.7*Math.sin((since+i)*1.15)-.75):0;g.cup=cup}
   const pitcher=i===shooter&&playing&&!moving;
   const carry=i===shooter&&state==='play'&&g.released===turn&&phase<.94&&!pitcher;
   const flight=i===shooter&&state==='play'&&g.released===turn&&phase>=.94&&phase<1.86;
   if(pitcher&&phase<1.61){
    act={kind:{id:booth.id,phase:phase<.36?'aim':phase<.94?'wind':'follow',
     progress:clamp(phase<.94?(phase-.36)/.58:(phase-.94)/.67),x:Math.sin(turn),y:.15}}
   }else if(playing&&phase>1.77&&phase<3.65){
    act={kind:turn%3===1?'laugh':pitcher?'cheer':'clap',t:phase-1.77}
   }else if(state==='wait'&&!i&&age%7<1.83)act={kind:'wave',t:age%7};
   if(r&&!moving){act={kind:r.kind,t:t-r.start};if(r.say&&speech.say(g,r.say,r.urgent)){r.used?.();r.say=null}}
   if(update)animate(g,t,moving,act);
   if(cup&&social.glass(g,rig.showCup149,root.rotation.y))cup=false;
   if(!active&&((pitcher&&phase<1.86)||carry||flight)){
    if(phase<.94||g.released!==turn){
     g.model.grip(start);g.released=turn
    }
    const u=clamp((phase-.94)/.795),drop=clamp((phase-1.735)/.125);
    ball.position.set(start.x+(targetX-start.x)*u,start.y+(targetY-start.y)*u+u*(1-u)*(booth.id==='hoops'?3.05:2.14)-drop*.25,start.z+(targetZ-start.z)*u);
    ball.rotation.y=age*6.81;ball.visible=true
   }
   if(playing&&i===shooter){
    const opening=booth.id==='rings'?['One more throw. I’ve got this.','Aim for the gold one!','Next round is yours.']:booth.id==='hoops'?['Try it off the backboard!','A little higher this time.','Next round is yours.']:['Can you knock down all six?','Next round is yours.','Let’s try the hoop next.'];
    if(phase<1.08)speech.say(g,opening[turn%3]);
    else if(phase>1.75&&phase<3.56)speech.say(g,'after')
   }else if(state==='out'&&!i&&age>1&&g.root.position.z<51){
    speech.say(g,g.root.position.z<(g.id===2?9:-6)?'start':'view')
   }else if(state==='back'&&!i)speech.say(g,g.root.position.z>24?'home':'leave');
   else if(state==='wait'&&i===1)speech.say(g,'leave')
  }
  ready=settled;
 }
 return {size,stop,tick,serve,people,get ready(){return state==='arrive'||state==='wait'}}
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
// Who notices the player, and how. Reads only what is on this screen: a wave, a splash, a catch, a perfect round, a cape, a dog.
const replies={
 splash:['cheer','laugh','point'],bigcatch:['cheer','clap','point'],catch:['clap','thumbs'],perfect:['cheer','clap'],
 round:['clap','thumbs'],rare:['cheer','clap','point'],cape:['point','thumbs'],dog:['wave']
};
const lasts={wave:2.4,cheer:2.7,clap:2.3,laugh:2.4,point:2.1,thumbs:1.9};
function society(scene,parties,speech){
 const crowd=parties.flatMap(p=>p.people),seen={};
 let hail=null,wet=false,high=0,lastX=0,lastZ=0,speed=0,mug=null,mugAt=-1,started=null,calm=0;
 const near=(me,g)=>Math.hypot(g.root.position.x-me.x,g.root.position.z-me.z);
 function answer(g,t,kind,say,me,delay=0,extra={}){
  g.react={kind,start:t+delay,end:t+delay+lasts[kind],x:me.x,z:me.z,say,urgent:true,...extra};g.met=t
 }
 // The nearest few who are in view, free, and not in the middle of a throw.
 function call(t,me,range,count,fn){
  const free=crowd.filter(g=>g.root.visible&&g.placed&&!g.react&&near(me,g)<range&&Math.abs(g.root.position.y-me.y)<2.3).sort((a,b)=>near(me,a)-near(me,b));
  free.slice(0,count).forEach(fn);return free.length
 }
 return {
  // One shared cup for whoever stands at the Tiki Bar.
  glass(g,show,yaw){
   if(!mug){
    const b=batch();b.tube(0,-.02,0,0,.13,0,.034,.043,0xffa53d,10);b.tube(0,.13,0,0,.15,0,.044,.044,0xfff0cf,10);b.tube(.012,.09,0,.03,.235,.012,.006,.006,0xef5747,5);
    mug=b.mesh(scene);mug.name='Visitor cup';mug.visible=false
   }
   if(mugAt>=0&&mug.userData.owner!==g)return true;
   mug.userData.owner=g;mugAt=0;mug.visible=!!show&&g.root.visible;
   if(mug.visible){g.model.grip(mug.position);mug.position.y+=.02;mug.rotation.y=yaw}
   return false
  },
  tick(t,dt,cam,me,quiet,self){
   if(mug){if(mugAt<0)mug.visible=false;mugAt=-1}
   if(!me)return;
   started??=t;
   const v=dt>0?Math.hypot(me.x-lastX,me.z-lastZ)/dt:0;speed+=(Math.min(v,6)-speed)*Math.min(1,dt*5);lastX=me.x;lastZ=me.z;
   high=Math.max(high-dt*1.4,me.y);
   if(self?.busy)return;
   // Somebody waves: up to two wave back.
   const kind=self?.kind||null;
   if(kind!==hail){hail=kind;if(kind==='wave')call(t,me,9,2,(g,i)=>answer(g,t,'wave','wave',me,.45+.4*i))}
   // Off the pier and into the water
   const swim=!!self?.wet;
   if(swim&&!wet&&high>.9)words.note('splash');
   wet=swim;
   const event=words.due();
   if(event&&replies[event.kind]){
    const act=replies[event.kind],range=event.kind==='splash'?26:15;
    call(t,me,range,3,(g,i)=>answer(g,t,act[i%act.length],event.kind,me,.15+.38*i))
   }
   if(quiet)return;
   // First look at a cape or a dog, then not again for a long while.
   for(const [k,on] of [['cape',self?.cape],['dog',self?.dog]])if(on&&t-(seen[k]??-999)>420&&t-started>6)
    if(call(t,me,4.6,1,g=>answer(g,t,replies[k][0],k,me)))seen[k]=t;
   // A short hello now and then from someone you walk past.
   if(t-(seen.hello??-40)>42&&speed>.4)for(const g of crowd){
    if(!g.root.visible||g.react||t-(g.met??-999)<130||near(me,g)>3.1||Math.abs(g.root.position.y-me.y)>.9)continue;
    answer(g,t,'wave','hello',me);seen.hello=t;break
   }
   // Someone the player nearly bumps into
   if(speed>.9&&t-(seen.aside??-999)>50)for(const g of crowd)if(g.root.visible&&!g.react&&near(me,g)<.86&&Math.abs(g.root.position.y-me.y)<.6){if(speech.say(g,'aside',true))seen.aside=t;break}
   // Standing about for a moment: a useful tip about something this player has not tried.
   calm=speed<.35?calm+dt:0;
   if(calm>2.5&&t-started>35)for(const g of crowd){
    if(!g.root.visible||!g.placed||g.react||near(me,g)>7.5||Math.abs(g.root.position.y-me.y)>.9)continue;
    const tip=words.hint(t,me.x,me.z);if(!tip)break;
    answer(g,t,'point',tip.text,tip,0,{used:tip.used,end:t+3.3});calm=-9;break
   }
  }
 }
}
export function visitors(scene,signal,contact,audio){
 const speech=overheard(scene,audio),crowd=[],social={glass:()=>false};
 taken.clear();
 const parties=[party(scene,signal,contact,speech,crowd,social,18.94,kiosks[0],[0,1]),party(scene,signal,contact,speech,crowd,social,-19.97,kiosks[2],[2,3,4],'out',25.11),party(scene,signal,contact,speech,crowd,social,-4.46,kiosks[1],[5,6,7,8],'play')];
 Object.assign(social,society(scene,parties,speech));
 const drive=transport(scene,contact,parties);
 const riders=[rider(scene,signal,contact,10,1,true),rider(scene,signal,contact,9,-1,true),
  rider(scene,signal,contact,11,-1,false),rider(scene,signal,contact,12,1,false)];
 return (time,dt,cam,me,others,quiet,self)=>{
  const locals=[me];
  if(others)for(const a of others.values())if(a.pivot?.visible!==false&&a.pivot?.position)locals.push(a.pivot.position);
  speech.start(time,quiet,cam,self?!!self.busy:quiet);
  drive(dt,me,others,cam);
  social.tick(time,dt,cam,me,quiet,self);
  for(const party of parties)party.tick(time,dt,cam,locals,quiet,self);
  for(const ride of riders)ride(time,dt,cam,locals);
  speech.draw(cam)
 }
}
