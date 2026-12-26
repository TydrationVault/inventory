import * as T from './three.js?v=18a1fb25';
import {batch,sign} from './tackle.js?v=7dd02151';
import {person,dispose} from './person.js?v=18a1fb25';

const {PI,sin,cos}=Math,TAU=PI*2;
const sun=0xffc84d,white=0xfff7dd,coral=0xfa573a,teal=0x05989a,ink=0x07364b;
function group(parent,name,x=0,y=0,z=0){
 const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj
}

// Cambered deck, turned-up nose, pinstripes, tail grip and three fins.
// Build it once per rider and move the same board from the rack to the sea.
function board(parent){
 const obj=group(parent,'Reef board'),b=batch();
 const widths=[.108,.179,.214,.238,.255,.271,.28,.289,.294,.299,.302,.304,.305,.305,.304,.301,.294,.283,.268,.247,.221,.186,.143,.089,.003];
 const ribs=[-1,-.88,-.82,-.58,-.52,-.075,.075,.52,.58,.82,.88,1];
 const pattern=[coral,white,teal,white,teal,sun,teal,white,teal,white,coral];
 const lift=t=>.032*Math.pow(1-t,5)+.115*Math.pow(t,7);
 function p(i,a,face){
  const t=i/24;
  return [widths[i]*a,lift(t)+face*(.047-.027*a*a),2.35*t-1.12]
 }
 for(let i=0;i<24;i++){
  for(let j=0;j+1<ribs.length;j++){
   const a=ribs[j],d=ribs[j+1];
   for(const f of [1,-1]){
    const pad=f>0&&i>0&&i<=4&&Math.abs(a+d)<1.08;
    b.panel(p(i,a,f),p(i,d,f),p(i+1,d,f),p(i+1,a,f),pad?ink:pattern[j])
   }
  }
  for(const a of [-1,1])b.panel(p(i,a,1),p(i+1,a,1),p(i+1,a,-1),p(i,a,-1),white)
 }
 for(const i of [0,24])for(let j=1;j<ribs.length;j++){
  const a=ribs[j-1],d=ribs[j];
  b.panel(p(i,a,1),p(i,d,1),p(i,d,-1),p(i,a,-1),coral)
 }
 for(const x of [-.124,0,.124]){
  const z=x?-.77:-.917;
  b.tri([x,-.021,z+.122],[x,-.021,z-.067],[x,-.148,z-.13],ink)
 }
 // Sunset crest on the nose, visible upright and in the water.
 b.tube(0,.054,.708,0,.073,.708,.112,.112,sun,22);
 for(let i=0;i<3;i++)b.box(0,.075,.645+.024*i,.206+.016*i,.005,.012,i===2?white:coral);
 b.mesh(obj);return obj
}
function medallion(parent){
 const obj=group(parent,'Lost compass'),b=batch();
 b.tube(0,0,-.038,0,0,.035,.221,.221,0xbb6120,32);
 b.tube(0,0,.035,0,0,.062,.217,.211,sun,32);
 b.tube(0,0,.062,0,0,.065,.181,.181,ink,32);
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  b.tube(.165*sin(a),.165*cos(a),.068,.143*sin(a),.143*cos(a),.068,i%4?.006:.012,.004,white,6);
  const ring=a=>[.046*cos(a),.249+.046*sin(a),0];
  b.tube(...ring(a),...ring(a+TAU/16),.011,.011,sun,6)
 }
 for(const g of [-1,1]){
  b.tri([-.045,.02,.07],[.045,-.02,.07],[g*.066,g*.14,.07],g>0?coral:white);
  b.tri([.019,.04,.069],[-.019,-.04,.069],[g*.12,-g*.057,.069],teal)
 }
 b.tube(0,0,.07,0,0,.085,.024,.024,sun);
 b.mesh(obj);return obj
}
function waypoint(parent){
 const obj=group(parent,'Surf objective'),b=batch();
 for(const s of [-1,1]){
  // One inset chevron. Keep the border readable at a distance and
  // put the face on both sides for a player turning back to shore.
  const face=(z,w,h,d,c)=>b.panel([0,-d,z],[s*w,w-d,z],[s*w,w-d+h,z],[0,h-d,z],c);
  face(0,.299,.203,.196,ink);
  for(const g of [-1,1])face(g*.014,.254,.096,.142,sun)
 }
 b.mesh(obj,true);return obj
}
function ring(parent,radius){
 const obj=group(parent,'Surf marker'),b=batch();
 const p=(i,r)=>[cos(TAU*i/40)*r,0,sin(TAU*i/40)*r];
 for(let i=0;i<40;i++)if(i%5!==4)b.panel(p(i,radius),p(i+1,radius),p(i+1,radius-.066),p(i,radius-.066),i%5===0?white:sun);
 b.mesh(obj,true);return obj
}
function trail(parent){
 const obj=group(parent,'Wake'),b=batch();
 // Broken curls of foam on either side of the active swimmer.
 for(const g of [-1,1])for(let i=0;i<14;i++){
  const x=(.295+.028*i+.045*cos(i*17))*g,z=.46-.128*i;
  const w=.026+.015*sin(i*9),d=.075+.038*cos(i*11);
  b.panel([x-w,0,z],[x,0,z+d],[x+w,0,z],[x+.026*g,0,z-d],i%3?0xc7ffff:0xfbfff2)
 }
 const foam=b.mesh(obj,true);
 foam.material.transparent=true;foam.material.depthWrite=false;
 return obj
}

export function surfer({scene,signal,refresh,player,m,npc,rack,launch,compass}){
 const stageRoot=group(scene,'Surf quest');
 const kai=group(stageRoot,'Kai',npc.x,0,npc.z);
 const name=group(kai,'Surfer sign',0,2.28,0);
 sign(name,1.72,.354,0,0,0,'Kai · Surfer');
 const shadow=new T.Mesh(new T.CircleGeometry(.36,16),new T.MeshBasicMaterial({color:ink,opacity:.27,transparent:true,depthWrite:false}));
 shadow.position.y=.016;shadow.rotation.x=-PI/2;shadow.scale.y=.79;kai.add(shadow);
 let model,stopped=false,near=false,wave=0;
 person({body:'masc',build:'athletic',skin:'#bd7950',hair:'wavy',hairColor:'#f6cf7a',mouth:'grin',
   top:'tank',topColor:'#09a8aa',accent:'#ffe2a5',bottom:'shorts',bottomColor:'#f45b39',neck:'pendant',
   glasses:'shades',glassesColor:'#133040',shoes:'sandals',shoeColor:'#422736'},signal).then(p=>{
  if(stopped||signal?.aborted){dispose(p.group);return}
  model=p;kai.add(p.group);refresh?.()
 }).catch(e=>{if(!signal?.aborted)console.warn('Surfer',e.message)});
 const target=waypoint(stageRoot),landing=ring(stageRoot,1.36);
 const jewel=medallion(stageRoot),halo=ring(stageRoot,.79);
 const riders=new Map();
 const armBoard=board(stageRoot);
 const placeOnRack=()=>{
  armBoard.position.set(rack.x,1.11,rack.z-.51);
  armBoard.rotation.set(-PI/2+.126,0,.025);armBoard.scale.setScalar(1)
 };
 placeOnRack();
 function remove(a){
  const props=riders.get(a);
  if(!props)return;
  if(props.deck===armBoard){stageRoot.add(armBoard);placeOnRack()}
  else if(props.deck)dispose(props.deck);
  if(props.wake)dispose(props.wake);
  riders.delete(a)
 }
 function peer(a,stage,time){
  if(!a?.pivot)return;
  if(!['carry','paddle','swim'].includes(stage)){remove(a);return}
  let props=riders.get(a);
  if(!props){props={};riders.set(a,props)}
  const scale=a.model?.group.scale.x||1;
  if(stage!=='swim'){
   if(!props.deck){
    props.deck=a===player?armBoard:board(a.pivot);
    if(a===player)a.pivot.add(armBoard)
   }
   const deck=props.deck;
   deck.scale.set(scale*(stage==='carry'?.865:1),scale,scale);deck.visible=true;
   if(stage==='carry'){
    deck.rotation.set(-.045,0,-PI/2+.145);
    deck.position.set(-.248*scale,1.063*scale+(a.model?.group.position.y||0),.048)
   }else{
    deck.rotation.set(.011*sin(time*2.6),0,.034*sin(time*3.15));
    deck.position.set(0,.064+.016*sin(time*2.6),.026)
   }
  }else if(props.deck)props.deck.visible=false;
  if(stage!=='carry'){
   const wake=props.wake||(props.wake=trail(a.pivot));
   wake.visible=(a.speed||0)>.05;
   wake.position.set(0,.033,.12*cos(time*5));
   wake.scale.x=(stage==='swim'?.9:1)+.064*sin(time*9);
   wake.children[0].material.opacity=Math.min(.8,(a.speed||0)*.4)*(.84+.16*sin(time*10))
  }else if(props.wake)props.wake.visible=false
 }
 function tick(time,dt,stage){
  peer(player,stage,time);
  const dx=m.x-npc.x,dz=m.z-npc.z,d=Math.hypot(dx,dz);
  const look=(x,z)=>Math.atan2(m.x-x,m.z-z);
  const approach=look(npc.x,npc.z);
  if(d<7&&!near)wave=1.94;
  near=d<7;
  kai.visible=d<56;
  if(model&&kai.visible){
   const yaw=near?approach:-1.93;
   const turn=yaw-model.group.rotation.y;
   model.group.rotation.y+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*6));
   model.act(wave>0?'wave':null,1.94-wave);
   wave=Math.max(0,wave-dt);model.update(dt,0,0)
  }
  name.rotation.y=approach+PI;
  const water=stage==='paddle',shore=stage==='carry'||stage==='swim'||stage==='shore',grab=stage==='accepted';
  armBoard.visible=stage!=='shore'&&stage!=='swim'&&stage!=='return';
  jewel.visible=halo.visible=water;
  if(water){
   jewel.position.set(compass.x,.56+.072*sin(time*3),compass.z);
   jewel.rotation.set(-.26,look(compass.x,compass.z),.17*sin(time*2));
   halo.position.set(compass.x,.031,compass.z);halo.rotation.y=-time*.65
  }
  landing.visible=shore;
  if(shore){landing.position.set(launch.x,.034,launch.z);landing.rotation.y=time*.54}
  const goal=grab?rack:water?compass:shore?launch:npc;
  const size=Math.min(2,1+Math.max(0,Math.hypot(goal.x-m.x,goal.z-m.z)-8)*.04);
  target.visible=stage!=='done';
  target.position.set(goal.x,(grab?2.7:water?1.13:shore?.69:2.78)+.108*sin(time*3.2)+.22*(size-1),goal.z);
  target.rotation.y=look(goal.x,goal.z);
  target.scale.setScalar(size)
 }
 return {tick,peer,remove,dispose(){
  stopped=true;
  for(const a of riders.keys())remove(a);
  dispose(stageRoot)
 }}
}
