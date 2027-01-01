import {windowView111} from './window-views111.js';
import {trimOutside691} from './retail-memory691.js';
import {roomy134} from './ready134.js';
import {mobile} from './coast-performance.js';
import {techStore42} from './tech-store42.js';
import {signTexture,printLayer} from './sign-resolution.js';
import * as T from './three.js?v=18a1fb25';
import {showroom26,displayLight26} from './showroom26.js';
import {stores} from './store-layout6817.js';
import {displayCity19} from './retail-fashion19.js';
import {petDisplay} from './retail-pets19.js';
import {fitRooms19,retail19,lettering19,batchMerch19} from './retail-floor19.js';
export {displayCity19,petDisplay};

const ink='metal:#14293d',gold='metal:#e0ad56',linen='paint:#fff4db',oak='wood:#c69062',mint='paint:#1fb9a7';

function marquee(scene,signal,x,paw){
 const c=document.createElement('canvas');c.width=1536;c.height=320;
 const a=c.getContext('2d'),fill=paw?'#51ffdd':'#ff9989';
 a.fillStyle=paw?'#062c39':'#161e40';a.fillRect(0,0,1536,320);
 a.lineWidth=5;a.shadowColor=fill;a.shadowBlur=24;a.strokeStyle=fill;
 a.beginPath();a.roundRect(20,18,1496,284,33);a.stroke();
 a.save();a.translate(189,164);a.fillStyle=fill;
 function oval(x,y,w,h,r=0){a.beginPath();a.ellipse(x,y,w,h,r,0,Math.PI*2);a.fill()}
 if(paw){
  for(const s of [-1,1]){oval(s*30,-74,24,34,s*.13);oval(s*83,-34,21,32,s*.46)}
  a.beginPath();a.moveTo(0,73);a.bezierCurveTo(-139,120,-62,-25,0,-25);a.bezierCurveTo(62,-25,139,120,0,73);a.fill();
 }else{
  a.translate(0,-14);
  // Pointed swallow-tail, swept rails, deck stripe, leash plug, and fins.
  a.save();a.translate(2,37);a.lineWidth=7;
  a.beginPath();a.moveTo(-143,5);a.quadraticCurveTo(62,-2,155,13);
  a.bezierCurveTo(88,59,-59,75,-144,63);a.lineTo(-131,33);a.closePath();
  a.fillStyle='#0e2145';a.fill();a.strokeStyle='#83fff5';a.shadowColor='#51fff7';a.stroke();
  a.fillStyle='#83fff5';a.beginPath();a.moveTo(-73,64);a.quadraticCurveTo(-78,84,-114,97);a.lineTo(-102,63);a.fill();
  a.shadowBlur=0;a.strokeStyle='#fff0cd';a.lineWidth=4;
  a.beginPath();a.moveTo(-119,33);a.quadraticCurveTo(48,34,138,15);a.stroke();
  a.lineWidth=8;a.strokeStyle=fill;
  for(let j=0;j<3;j++){a.beginPath();a.moveTo(-87+20*j,11);a.lineTo(-64+20*j,56);a.stroke()}
  a.fillStyle='#ffeead';oval(-111,30,6,6);a.restore();
  for(const [i,h] of [58,96,72,144,103,68,42].entries()){
   a.fillRect(-93+27*i,43-h,22,h);
   if(i===3)a.fillRect(-3,-136,5,42);
   a.save();a.shadowBlur=0;a.fillStyle='#352e51';for(let k=1;k<h/22;k++)a.fillRect(-87+27*i,39-20*k,9,8);a.restore()
  }
  a.fillStyle='#fadd88';oval(84,-83,26,26)
 }
 a.restore();
 a.fillStyle='#fff';a.font=paw?'1000 159px sans-serif':'italic 1000 155px sans-serif';a.textAlign='center';a.textBaseline='middle';a.shadowBlur=20;
 for(let i=0;i<2;i++)a.fillText(paw?'SALTY PAWS':'CITY N SURF',901,166,1092);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;signTexture(tex);
 const sign=new T.Mesh(new T.PlaneGeometry(9.38,1.95),printLayer(new T.MeshBasicMaterial({map:tex,toneMapped:false})));
 sign.position.set(x,5.24,-28.127);scene.add(sign);
 signal.addEventListener('abort',()=>{sign.removeFromParent();sign.geometry.dispose();tex.dispose();sign.material.dispose()},{once:true})
}
export function storesArt(o){
 const {scene,signal,others,m,cam}=o,kit=scene[Symbol.for('boardwalk.shoreKit')],doors=[],models=[];
 const rooms=[],roomById={},portal=new T.Vector3(),phone=mobile();
 // A phone with room to spare keeps both shops loaded while the player is on
 // this part of the street. Losing the graphics context once ends that.
 let keep134=phone&&roomy134();
 let blockedUntil=0,approached=false,lastTrim=-Infinity;
 function hide(r){
  r.visible=r.fixtures.visible=r.labels.visible=false;
  for(const item of r.items)item.visible=false;
  if(!phone||!r.resident)return;
  r.resident=false;
  if(r.id==='city')o.afterCity691?.();
  r.labels.userData.sleep691?.();
  // Retire only the room's own batches. Do not dispose shared cloth,
  // the coastal kit, worn items or GLB attachments used by player rigs.
  for(const item of r.items)if(item.userData.display19&&!item.userData.stock34)
   item.geometry?.dispose()
 }
 // A killed tab cannot run a catch block. Mark only a current visit, in
 // this tab, so an unexpected reload can resume outside once. No inventory,
 // session credentials, balances or payment operations are stored here.
 const marker='bw-city-visit-691';
 let stamped=0;
 function markVisit(active){
  if(!phone||!o.meId)return;
  const now=Date.now();
  if(active?stamped&&now-stamped<30000:!stamped)return;
  stamped=active?now:0;
  try{
   if(active)sessionStorage.setItem(marker,JSON.stringify([o.meId,now]));
   else sessionStorage.removeItem(marker)
  }catch{}
 }
 if(phone){
  signal.addEventListener('abort',()=>markVisit(false),{once:true});
  window.addEventListener('pagehide',()=>markVisit(false),{signal})
 }
 const glass=new T.MeshBasicMaterial({color:0x8adff9,transparent:true,opacity:.112,depthWrite:false,side:T.DoubleSide}),pane=new T.PlaneGeometry(1,1);
 const panes=[];
 const glaze=(parent,x,y,z,w,h)=>{const v=new T.Mesh(pane,glass);v.position.set(x,y,z);v.scale.set(w,h,1);parent.add(v);panes.push(v)};
 for(const [id,{x:X,name}] of Object.entries(stores)){
  const paw=id==='paws',theme=paw?mint:'paint:#ee7252',trim=paw?'paint:#104554':ink,light=paw?'glow:#66ffde':'glow:#ff9866';
  const b=kit.build(name,X,0,0),{box,ball,tube}=b;
  const {sign,finish}=lettering19(scene,signal,X,paw);
  // Keep the frontage, walls, floor and door pivots in their original
  // batches. Only the fixtures behind the glass follow room visibility.
  const fittings=kit.build(name+' • interior',X,0,0);
  showroom26({scene,signal,X,b:fittings,paw});
  box(0,2.48,-44.47,10.18,5,.17,trim);box(0,4.94,-36.51,10.16,.28,16,paw?linen:'paint:#e2eef4');
  box(0,5.21,-28.51,10.15,2.13,.659,trim);
  box(0,6.36,-28.535,10.2,.184,.871,gold);
  box(0,6.56,-28.6,10.16,.218,.69,trim);
  box(0,4.037,-28.53,10.19,.39,.599,oak);
  box(0,3.74,-28.55,10.17,.24,.56,trim);
  box(0,3.55,-28.512,10.15,.171,.386,light);
  box(0,3.686,-28.06,10.17,.089,1.036,theme);
  for(let j=0;j<25;j++)box(-4.79+j*.4,3.62,-27.74,.365,.106,.35,j%2?theme:linen);
  for(const s of [-1,1]){
   box(5.049*s,2.47,-36.5,.097,4.94,16,paw?linen:'paint:#a3bfcb');
   box(s*4.88,1.8,-28.533,.391,3.6,.398,trim);
   box(s*3.22,.187,-28.533,3.27,.37,.288,oak);
   box(s*3.22,.412,-28.533,3.29,.081,.321,theme);
   for(const j of [1.56,3.2])box(s*j,1.788,-28.51,.104,3.56,.19,trim);
   glaze(scene,X+s*3.235,1.92,-28.512,3.31,3.03);
   const b=kit.build(name+' glass swing door',X+s*1.5,0,-28.5);
   b.caster(false);
   for(const k of [.038,1.439])b.box(-s*k,1.725,0,.071,3.428,.092,trim);
   for(const k of [.081,1.12,3.386])b.box(-s*.74,k,0,1.476,.122,.098,theme);
   for(const t of [-1,1])b.tube(-s*1.301,.968,t*.096,-s*1.301,1.535,t*.096,.027,.027,gold);
   const pivot=b.finish();glaze(pivot,-s*.74,1.73,0,1.452,3.36);
   doors.push({pivot,s,X,dir:-1,angle:0});

  }
  if(paw)box(0,.023,-30.26,2.82,.021,1.31,trim);
  if(paw)for(const s of [-1,1])box(s*1.26,.041,-30.26,.046,.018,1.23,light);
  box(0,3.09,-44.136,5.9,1.3,.064,ink);sign(name.toUpperCase(),0,3.09,paw?-44.098:-44.068,5.84,1.23,'#10283f',paw?'#85f7db':'#f1ffff');
  retail19({b:fittings,scene,signal,X,id,paw,sign,models,kit});
  const fixtures=fittings.finish(),labels=finish();
  displayLight26(fixtures,signal,paw);
  rooms.push(roomById[id]={id,X,fixtures,labels,items:[],visible:null});
  const shell=b.finish();displayLight26(shell,signal,paw);
  marquee(scene,signal,X,paw)
 }
 signal.addEventListener('abort',()=>{
  for(const v of panes)v.removeFromParent();
  pane.dispose();glass.dispose();
  const freed=new Set();
  for(const f of models){
   f.removeFromParent();
   f.traverse(v=>{for(const res of [v.geometry,v.material])if(res&&!res.userData?.shared34&&!freed.has(res)){freed.add(res);res.dispose?.()}})
  }
 },{once:true});
 batchMerch19(scene,models,signal);
 const reflect=fitRooms19(o),tech=techStore42(o,glaze);
 for(const f of models){
  const id=f.userData.display19||(f.position.x< -22.5?'paws':'city');
  roomById[id].items.push(f)
 }
 const cityWindow=windowView111(o,'city',roomById.city.X,5.1);
 for(const object of [roomById.city.fixtures,roomById.city.labels,...roomById.city.items])cityWindow.dress(object);
 function inside(p,X){
  return Math.abs(p.x-X)<5.1&&p.z< -28.5&&p.z> -44.5&&p.y<4.94
 }
 function inView({X,visible}){
  if(inside(m,X))return true;
  if(!cam)return Math.hypot(m.x-X,m.z+36.5)<33;
  const eye=cam.position;
  if(inside(eye,X))return true;
  // Opaque sides, roof and back. From outside, the only view into
  // the room is through the ten-metre-wide front glass and doors.
  if(eye.z< -28.65)return false;
  const P=cam.projectionMatrix.elements;
  const range=(visible?30:27)*Math.max(1,P[5]/1.8);
  portal.set(X,1.82,-28.5);
  if(!cam.userData.telescope518&&portal.distanceToSquared(eye)>range*range)return false;
  if(phone){
   // Test all four corners of the shop's glass frontage against each
   // view plane. A sphere this close included the entire adjacent store.
   let left=true,right=true,above=true,below=true,behind=true;
   for(const x of [X-5.22,X+5.22])for(const y of [-.2,4.04]){
    portal.set(x,y,-28.38).applyMatrix4(cam.matrixWorldInverse);
    const depth=-portal.z+.35;
    left&&=portal.x*P[0]<-depth;right&&=portal.x*P[0]>depth;
    above&&=portal.y*P[5]>depth;below&&=portal.y*P[5]<-depth;behind&&=depth<0
   }
   return !(behind||left||right||above||below)
  }
  // Conservative sphere around the full opening with extra margin
  // for motion between the simulation tick and camera update.
  portal.applyMatrix4(cam.matrixWorldInverse);
  return portal.z<7&&Math.abs(portal.x)<7+(7-portal.z)/P[0]&&Math.abs(portal.y)<7+(7-portal.z)/P[5]
 }
 function tick(dt){
  reflect();tech(dt);
  for(const d of doors){
   let nearest=10,dir=d.dir;
   function measure(p){
    if(!p||Math.abs(p.x-d.X)>1.96)return;
    const q=p.z+28.5;
    if(Math.abs(q)<nearest){nearest=Math.abs(q);if(nearest>.1)dir=q>0?-1:1}
   }
   measure(m);for(const a of others.values())measure(a.position);
   if(d.angle<.08)d.dir=dir;
   const target=nearest<1.61?1.53:0;
   d.angle+=(target-d.angle)*(1-Math.exp(-dt*(target?16:5.8)));
   d.pivot.rotation.y=d.s*d.dir*d.angle
  }
  const now=performance.now();
  const city=roomById.city,near=Math.abs(m.x-city.X)<6.6&&m.z< -23.5&&m.z> -45&&m.y<5;
  markVisit(near&&now>=blockedUntil);
  cityWindow.update(now<blockedUntil);
  // Deactivate occluded rooms before making any other inventory visible.
  for(const r of rooms){
   r.show=r===city?cityWindow.full:inView(r);
   if(!r.show){
    if(r.visible!==false){r.leftAt=now;r.visible=r.labels.visible=r.fixtures.visible=false;for(const f of r.items)f.visible=false}
    if(keep134){if(r.resident&&now-r.leftAt>12000&&Math.hypot(m.x-r.X,m.z+28.5)>58)hide(r)}
    else if(r.resident&&(now-r.leftAt>1800||inside(m,r===city?roomById.paws.X:city.X)||near&&!approached))hide(r)
   }
  }
  // During an image retry retain real joinery and lights behind the glass.
  if(!city.show)city.fixtures.visible=cityWindow.fallback;
  if(phone&&!keep134&&((near&&!approached)||(city.show&&!city.resident))&&now-lastTrim>15000){
   lastTrim=now;o.beforeCity691?.();trimOutside691(scene,cam)
  }
  approached=near;
  for(const r of rooms){
   if(!r.show)continue;
   if(!r.visible){
    r.resident=r.visible=r.fixtures.visible=r.labels.visible=true;
    for(const f of r.items){
     f.visible=true;
     if(f.userData.load34){f.userData.load34();delete f.userData.load34}
    }
   }
   for(const f of r.items)if(f.userData.clock20)f.userData.clock20.value+=dt
  }
 }
 tick.nearCity691=()=>approached||inside(m,roomById.city.X);
 tick.drawingCity691=()=>tick.nearCity691()||phone&&roomById.city.show;
 // Rooms the background loader may prepare before the player can see in.
 tick.rooms134=(me,range)=>{
  const out=[];
  if(performance.now()<blockedUntil)return out;
  for(const r of rooms){
   if(Math.abs(me.x-r.X)>range||me.z>-28.5+range||me.y>5)continue;
   if(phone&&!r.resident){r.resident=true;r.leftAt=performance.now()}
   for(const f of r.items)if(f.userData.load34){f.userData.load34();delete f.userData.load34}
   out.push(r.fixtures,r.labels,...r.items)
  }
  return out
 };
 tick.reset691=()=>{
  keep134=false;
  markVisit(false);
  blockedUntil=performance.now()+9000;
  hide(roomById.city)
 };
 tick.visible32=id=>roomById[id].visible;
 return tick
}
