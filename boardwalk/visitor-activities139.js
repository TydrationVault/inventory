// Views of a day trip. The booth supplies an idle display only. These
// visitors never enter a player court, authenticate, score or spend.
import * as T from './three.js';
import {stack} from './fair-stage.js';
import {rod} from './tackle.js';
import {gadget42} from './tech-art42.js';
import {sampleModel} from './coast-amenities.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
import {fruitCup657} from './tiki.js';

const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
const release=.94;
const fallMask=[1|8|32,2|8|16|32,4|16|32,8|32,16|32,32];
// A shared-clock turn owns its aim, result and reaction. Each calculation
// is in the display's own metres, including its authored uniform scale.
function attempt(id,round,turn){
 let n=(Math.imul(round+61,2654435761)^Math.imul(turn+17,2246822519)^id.charCodeAt(0))>>>0;
 const pick=()=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return ((n^n>>>15)>>>0)/4294967296};
 const aim=pick(),spin=pick()<.5?-1:1;
 let x,y,z,duration,hit,mask=0;
 if(id==='rings'){
  const col=Math.floor(pick()*3)-1,row=Math.floor(pick()*3)-1;
  x=col*.54+(pick()-.5)*.104;
  z=row*.55+(pick()-.5)*.094;
  if(aim>.56)x+=.217*spin;
  y=.684;duration=.86;
  hit=Math.hypot(x-col*.54,z-row*.55)<=.106
 }else if(id==='cans'){
  const target=Math.floor(pick()*6);
  [x,y]=stack[target];x+=(pick()-.5)*.196;
  if(aim>.73)x=spin*(.783+.06*pick());
  z=.171;duration=.59;
  stack.forEach(([a,b],i)=>{if((x-a)**2+(y-b)**2<=.09)mask|=fallMask[i]});
  hit=mask!==0
 }else{
  x=spin*(aim<.64?.11*pick():.203+.11*pick());
  y=1.65;z=(pick()-.5)*.112;duration=.91;
  hit=x*x+z*z<=.142**2
 }
 return {id,round,turn,x,y,z,spin,hit,mask,duration,topic:id+(hit?'Win':'Loss')}
}
function poseForShot(a,phase,pitcher,slot){
 if(pitcher&&phase<1.61){
  const mode=phase<.36?'aim':phase<release?'wind':'follow';
  return {kind:{id:a.id,phase:mode,progress:sat(mode==='follow'?(phase-release)/.67:(phase-.36)/.58),x:a.x,y:a.y-.46}}
 }
 const t=phase-(release+a.duration+.12+(pitcher?0:.153+.085*slot));
 if(t<0||t>2.06)return;
 const response=a.hit?(pitcher?'cheer':'clap'):pitcher?'laugh':'thumbs';
 return {kind:response,t}
}
function cast(age,left,seed){
 const period=16+(seed%3)*2;
 const u=age%period;
 if(left<.5)return {kind:'unequip',t:.5-left};
 if(u<.54)return {kind:'equip',t:u};
 if(u<1.58)return {kind:'cast',t:u-.54};
 if(u<period-4.65)return {kind:'wait',t:u-1.58};
 if(u<period-3.15)return {kind:'bite',t:u-period+4.65};
 if((Math.floor(age/period)+seed)%3===1)return {kind:'miss',t:u-period+3.15};
 if(u<period-2.05)return {kind:'reel',t:u-period+3.15};
 return {kind:'catch',t:u-period+2.05}
}
function heldItem(scene,kind,slot){
 let model,line;
 if(kind==='photo')model=gadget42('pocket-phone');
 if(kind==='icecream'){
  const batch=coastalKit(scene).build('Visitor waffle cone',0,0,0,true);
  sampleModel(batch,slot%2?'mint':'berry');
  const material=avatarFinish().material.clone();
  material.userData.coastShared=true;
  model=new T.Mesh(batch.finish(),material);
  model.receiveShadow=true
 }
 if(kind==='drink')model=fruitCup657(scene,['mango','lime','sunset'][slot%3]);
 if(kind==='fishing'){
  model=new T.Group();line=rod(model)
 }
 model.name='Visitor • '+kind;model.visible=false;
 if(!model.parent)scene.add(model);
 const free=()=>{
  model.removeFromParent();
  if(model.dispose42){model.dispose42();return}
  const used=new Set();
  model.traverse(o=>{
   if(o.geometry)used.add(o.geometry);
   if(o.material)used.add(o.material)
  });
  for(const resource of used)resource.dispose()
 };
 return {model,line,free}
}
function throwFrame(court,origin,a,t){
 const {flight:ball}=court;
 const rings=a.id==='rings',hoop=a.id==='hoops';
 const u=sat(t/a.duration),after=Math.max(0,t-a.duration);
 const g=9.81/court.root.scale.x,spin=a.spin;
 const p=ball.position;
 p.set(origin.x+(a.x-origin.x)*u,origin.y+(a.y-origin.y)*u+.5*g*a.duration*a.duration*u*(1-u),origin.z+(a.z-origin.z)*u);
 ball.rotation.set(rings?.14*Math.sin(Math.PI*u):u*8,spin*u*6.28,rings?.09*Math.sin(2*Math.PI*u):spin*u*.71);
 if(t<a.duration)return;
 if(rings){
  // The ring clears the lip, falls over the neck and settles on the
  // shoulder. A near miss tips and rolls into the gap between bottles.
  if(a.hit){
   p.y=.684-.57*ease(after/.23)+Math.abs(Math.sin(20*after))*.043*Math.exp(-5*after);
   ball.rotation.z=.103*Math.sin(17*after)*Math.exp(-6*after);
  }else{
   const roll=ease(after/.36);
   p.y=.684-.47*roll;
   p.x+=spin*.044*roll;
   ball.rotation.z=spin*1.39*roll
  }
 }else if(hoop){
  if(a.hit){
   p.y=Math.max(.145,a.y-3.35*after-.5*g*after*after);
   p.z-=Math.min(.62,after*1.32);
   court.hit?.(1,after,spin)
  }else{
   p.x+=spin*Math.min(.79,after*1.39);p.z+=Math.min(.82,after*1.25);
   p.y=Math.max(.145,a.y+1.63*after-.5*g*after*after)
  }
  ball.rotation.x+=after*8.12
 }else{
  if(a.mask)knockdown(court,a,after);
  p.y=Math.max(.101,a.y+(a.hit?1.52:-.82)*after-.5*g*after*after);
  p.z+=Math.min(.74,after*1.5)*(a.hit?1:-1);
  p.x+=spin*.15*sat(after/.6);
  ball.rotation.x+=spin*after*5.81
 }
 ball.visible=after<(rings?1.51:.85)
}
function knockdown(court,a,t){
 // Leave a beat to cheer before the idle stack resets for the next
 // visitor. The next player uses a separate, untouched set of targets.
 court.hit?.(a.mask,Math.min(t,Math.max(0,2.47-t)*1.6),a.spin)
}
export function activity139(scene,signal){
 const props=new Map(),held=[];
 const origin=new T.Vector3(),memory=new Map();
 let last,model,loaded,owner;
 function reset(){
  for(const item of held)item.visible=false;
  held.length=0;
  if(model&&model.owner===owner){
   model.flight.visible=false;model.hit?.();model.owner=null
  }
  model=null
 }
 function dispose(){
  reset();
  for(const item of props.values())item.free();
  props.clear();memory.clear()
 }
 signal.addEventListener('abort',dispose,{once:true});
 function plan(g,{booth,playing,pitcher,phase,turn,round,shooter,away,since,slot,remaining}){
  const data=g.model.group.userData;
  if(data.tasting)data.tasting=0;
  if(signal.aborted||g.nudge25||g.punchWindup||g.punchReturn667||g.react)return;
  if(playing){
   const id=booth.id;
   if(!['rings','hoops','cans'].includes(id))return;
   if(!last||last.id!==id||last.turn!==turn||last.round!==round)last=attempt(id,round,turn);
   const after=phase-release-last.duration;
   const act=poseForShot(last,phase,pitcher,slot);
   if(!pitcher&&!act)return;
   return {act,booth,attempt:last,phase,pitcher,topic:shooter&&after>.09&&after<1.69?last.topic:null}
  }
  if(!away||since<0||remaining<=0)return;
  if(away==='fishing'){
   const act=cast(since,remaining,slot);
   return {item:away,slot,act,topic:['catch','miss'].includes(act.kind)&&act.t<1.6?'fish':null}
  }
  if(away==='icecream'){
   const u=since-.43;
   if(u<=0||u>4.4)return;
   const bite=v=>sat((u-v)*4);
   const amount=(.70-.114*bite(1.02)-.17*bite(3.09))*Math.min(1,u*5,(4.4-u)*4);
   data.tasting={visit139:away,lift:Math.pow(.5-.5*Math.cos(u*3.04),2),amount};
   return {item:away,slot,amount,lift:data.tasting.lift,topic:u>1.1&&u<2.7?'scoop':null}
  }
  if(away==='drink'&&since>.29&&remaining>.45){
   const t=(since-.29)%7.28;
   const sip=ease((t-.78)/.31)*ease((2.1-t)/.29);
   data.tasting={visit139:away,lift:sip};
   return {item:away,slot,sip,cup:true,topic:t>1&&t<2.6?'drink':null}
  }
  if(away==='photo'){
   const t=since%7.76;
   const lift=ease((t-.49)/1.09)*ease((4.54-t)/.77),press=ease((t-2.89)/.14)*ease((3.23-t)/.11);
   return {item:away,slot,pose:{role:'photo139',lift,press},topic:t>3.13&&t<4.73?'photo':null}
  }
 }
 function draw(g,event){
  if(!event||signal.aborted||!g.root.visible)return;
  const {booth,pitcher,attempt:a,phase,item,slot}=event;
  if(booth){
   if(!pitcher)return;
   let display=memory.get(booth.id);
   if(!display){
    const stand=scene.children.find(x=>x.name===booth.name&&x.userData.display?.practice139);
    if(!stand)return;
    display=stand.userData.display;memory.set(booth.id,display)
   }
   if(!display.visible||!display.parent?.visible)return;
   const court=display.practice139;
   if(court.owner&&court.owner!==owner)return;
   court.owner=owner;model=court;
   const ball=court.flight;
   if(loaded!==a||phase<release){
    g.model.grip(origin,booth.id==='cans'?.094:0);
    court.root.worldToLocal(origin);
    if(booth.id==='rings')origin.z-=.174;
    loaded=a
   }
   ball.visible=true;
   throwFrame(court,origin,a,phase-release);
   return
  }
  if(!item)return;
  const id=slot+'-'+item;
  let entry=props.get(id);
  if(!entry){entry=heldItem(scene,item,slot);props.set(id,entry)}
  const {model:piece,line}=entry;
  held.push(piece);piece.visible=true;
  const scale=g.s||1;
  piece.rotation.set(0,g.root.rotation.y,0,'YXZ');
  if(item==='fishing'){
   piece.position.copy(g.root.position);line(event.act.kind,event.act.t,g.model);
  }else if(item==='photo'){
   g.model.hand25('Right',piece.position);piece.translateX(.026)
  }else{
   g.model.grip(piece.position);
   if(item==='drink'){
    piece.visible=!!g.model.group.userData.showCup149;
    piece.rotation.x=-.32*event.sip;piece.position.y+=.02*scale
   }
   if(item==='icecream')piece.rotation.x=-.346*event.lift;
   piece.scale.setScalar(scale*(event.amount??1))
  }
 }
 owner={};
 return {plan,draw,reset}
}
