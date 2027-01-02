import {BWPad} from './pad.js?v=430d7eecf9';
import {openSeaLimit} from './ocean-layout.js';
import {summitRear} from './summit146.js';
import {flyGround} from './fly-ground.js';
import {sandRise} from './coast-tide.js';
import {treasureSand} from './land.js?v=2612271115';
import * as T from './three.js?v=18a1fb25';
import {icon} from './catch-art.js?v=173';
const clip=(n,a,b)=>Math.min(b,Math.max(a,n));
const node=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el};
const kitName=t=>t===2?'Deepwave Pro':'Sand Scout';
const rpc=(p_action,p_data={})=>window.BWBag.rpc('bw_detect173',{p_action,p_data,p_req:['buy','dig','sell','claim'].includes(p_action)?crypto.randomUUID():null});
const fmt=n=>n.toLocaleString('en-US');
function card(where,key,title,detail){
 const box=node('article','','finder-card173'),pic=node('img'),words=node('div');
 pic.alt='';pic.src=icon(key);words.append(node('strong',title),node('p',detail));box.append(pic,words);where.append(box);return box
}
async function display(where,mode,options={}){
 const wrap=node('div','','finder173');where.replaceChildren(wrap);
 const note=node('span','Checking your gear.');note.setAttribute('role','status');wrap.append(note);
 let h,processing=false;
 function draw(){
  wrap.replaceChildren();note.textContent='';const shop=mode==='shop',bag=mode==='bag',tier=h.tier;
  const progress=h.east+h.west,earned=h.east>=15&&h.west>=15&&progress>=50;
  function act(box,name,fn,disabled=false,confirm=false){
   const b=node('button',name,'t2-btn gold');b.type='button';b.disabled=disabled;box.append(b);
   b.onclick=async()=>{
    if(processing||!wrap.isConnected)return;
    if(confirm){confirm=false;b.textContent='Confirm · '+name;return}
    processing=true;b.disabled=true;
    try{await fn()}catch(e){if(b.isConnected){b.disabled=false;note.textContent=e.message}}
    finally{processing=false}
   };
  }
  async function trade(kind,args){
   if(kind==='buy'&&globalThis.BWActivities?.deny('detect',message=>{note.textContent=message}))return;
   const res=await rpc(kind,args);if(!wrap.isConnected)return;
   h=res;options.balance?.(h.tickets);draw();
   if(kind==='sell'){note.textContent='Sold for '+fmt(h.value)+' tickets.';return}
   // The shared purchase receipt survives the player closing Pier Supply.
   if(kind==='claim'){
    options.onClaim?.();
    if(!res.replayed&&res.newCape)window.BWBag.celebrate10({kind:'New skill cape',title:'Tidefinder Cape',art:'tidefinder-cape',tryOn:'tidefinder-cape',detail:'You searched both shores. Equip to glide five feet.'})
   }
  }
  if(shop){
   if(h.loan38)wrap.append(node('small','A free loaner is in Backpack → Gear. Upgrade to keep more finds.'));
   for(const t of [1,2]){
    const price=t===1?2500:5000,owned=!h.loan38&&tier>=t;
    const el=card(wrap,'finder'+t,kitName(t)+(owned?'  ✓':''),t===1?'Sweep either beach for coins, keys and rings. Listen for faster pulses.':'Upgrade for more range and a second tone over deep finds, including gold chains and diamond rings. Still finds shallow targets.');
    if(!owned)act(el,((h.loan38?0:tier)<t-1?'Scout required · ':t===1?'Buy · ':'Upgrade · ')+fmt(price)+' tickets',()=>h.tickets<price?window.BW6.ticketHelp(price-h.tickets):trade('buy',{tier:t,price}),(h.loan38?0:tier)<t-1,h.tickets>=price);
    else if(tier===t&&options.openGear){
     const view=node('button','View in Backpack → Gear','t2-btn gold');
     view.type='button';view.onclick=()=>options.openGear('finder'+t);el.append(view)
    }
   }
  }
  if(bag){
   const el=card(wrap,'finder'+tier,h.loan38?'Loaner detector':kitName(tier),'Stand on dry sand. Point at the sand, swipe or use the right stick or arrow keys to sweep up to 3 feet in front of you. At the fastest tone, hold steady and tap Dig or press Jump.');
   act(el,'Equip & start sweep',()=>options.start(h))
  }
  if((bag||shop)&&tier){
   wrap.append(node('small','Daily finds · '+fmt(h.today)+' / '+(h.loan38?100:300)+' Tickets · Shared daily limit applies. Further finds earn stamps. Resets at midnight Eastern.'));
   const el=card(wrap,'ticket','Finds pouch · '+fmt(h.owed)+' tickets',Object.entries(h.bag||{}).map(([k,n])=>k+' × '+n).join('  ·  ')||(bag?'Sell your finds at Pier Supply.':'On the sand, open Backpack → Gear and select your detector.'));
   if(shop&&h.owed)act(el,'Sell all · '+fmt(h.owed)+' tickets',()=>trade('sell',{price:h.owed}),false,true);
   if(bag&&h.owed)wrap.append(node('small','Sell at Pier Supply → Treasure.'))
  }
  const cape=card(wrap,'tidefinder-cape','Tidefinder Cape'+(h.cape?'  ✓ Earned':''),'Find 50 treasures, with at least 15 on each shore. '+(tier?'':'Get a detector at Pier Supply. '));
  const meter=node('progress');meter.max=50;meter.value=progress;meter.setAttribute('aria-label','Treasures found');cape.append(meter,node('small',progress+' / 50 total  ·  West '+h.west+' / 15  ·  East '+h.east+' / 15'));
  if(window.bw70?.blocked({key:'tidefinder-cape',slot:'back'}))cape.append(node('small',window.bw70.notice));
  if(!h.cape&&earned)act(cape,'Claim cape',()=>trade('claim',{}));
  wrap.append(note)
 }
 try{h=options.state||await rpc('status');if(wrap.isConnected)draw()}catch(e){note.textContent=e.message}
}
function buildRig(scene,tier,local){
 const group=new T.Group();group.name=tier===2?'Deepwave Pro':'Sand Scout';scene.add(group);
 const pro=tier===2,accent=pro?0x34e7da:0xffb439,ink=0x102038;
 const vec=(...xyz)=>new T.Vector3(...xyz),up=vec(0,1,0);
 function add(geo,color,opacity){
  const mat=opacity?new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}):new T.MeshLambertMaterial({color});
  const mesh=new T.Mesh(geo,mat);group.add(mesh);return mesh
 }
 // Boardwalk ships the compact Three bundle. Build these four shapes once
 // per detector from its indexed geometry and rotate/scale them during play.
 function geometry(points,faces){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
  geo.setIndex(faces);geo.computeVertexNormals();return geo
 }
 function box(w,h,d){
  const vertices=[],faces=[];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const n=vertices.length/3;
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const p=[];p[axis]=sign;p[(axis+1)%3]=sign*u;p[(axis+2)%3]=v;
    vertices.push(p[0]*w/2,p[1]*h/2,p[2]*d/2)
   }
   faces.push(n,n+1,n+2,n,n+2,n+3)
  }
  return geometry(vertices,faces)
 }
 function shaft(r,color){
  const vertices=[],faces=[];
  for(let i=0;i<12;i++){
   const a=Math.PI*i/6,x=r*Math.cos(a),z=r*Math.sin(a),n=i*2,b=(n+2)%24;
   vertices.push(x,-.5,z,x,.5,z);
   faces.push(n,n+1,b+1,n,b+1,b);
   if(i>0&&i<11)faces.push(0,n,b,1,b+1,n+1)
  }
  return add(geometry(vertices,faces),color)
 }
 function loop(r,t,segments,sides=0){
  // Without a cross-section, draw a flat annulus instead of a round coil.
  const vertices=[],faces=[],m=sides||2;
  for(let i=0;i<segments;i++){
   const a=Math.PI*2*i/segments;
   for(let j=0;j<m;j++){
    const b=Math.PI*2*j/m,d=sides?r+t*Math.cos(b):j?t:r;
    vertices.push(d*Math.cos(a),d*Math.sin(a),sides?t*Math.sin(b):0);
    if(!sides&&j)continue;
    const start=i*m,next=(i+1)%segments*m,k=(j+1)%m;
    if(sides)faces.push(start+j,next+j,next+k,start+j,next+k,start+k);
    else faces.push(start,start+1,next+1,start,next+1,next)
   }
  }
  return geometry(vertices,faces)
 }
 const lower=shaft(.016,0xb3c7d2),upper=shaft(.025,ink),grip=shaft(.022,ink),collar=shaft(.028,accent);
 const handle=add(box(.112,.074,.074),ink),screen=add(box(.09,.006,.053),accent);
 const disk=add(loop(.155,.021,32,8),ink),hub=add(box(.044,.041,.297),accent);
 const inside=add(loop(pro?.10:.064,.012,24,6),accent);
 disk.rotation.x=inside.rotation.x=Math.PI/2;
 const field=local?add(new T.CircleGeometry(.42,44),0xff263c,.21):null,ring=local?add(loop(.396,.42,44),0xff3848,.87):null;
 const trace=local?add(loop(.403,.416,44),0xff4e4e,.31):null;
 if(local){
  field.rotation.x=ring.rotation.x=trace.rotation.x=-Math.PI/2;
  trace.material.depthTest=false;trace.renderOrder=4;
 }
 const palm=vec(),elbow=vec(),end=vec(),p=vec(),q=vec(),dir=vec();
 function connect(obj,a,b){
  obj.position.lerpVectors(a,b,.5);obj.scale.y=dir.subVectors(b,a).length();obj.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 return {tier,group,draw(a,s){
   a.model.grip(palm);const ground=s.ground;
   end.set(s.cx,ground+.061,s.cz);elbow.copy(palm);elbow.y-=.118;
   connect(upper,elbow,p.lerpVectors(elbow,end,.46));connect(lower,p,end);connect(collar,p,q.lerpVectors(elbow,end,.51));
   q.copy(palm);q.y+=.095;connect(grip,elbow,q);
   handle.position.copy(q);handle.rotation.set(.34,a.pivot.rotation.y,0,'YXZ');handle.rotateX(-.7);
   screen.position.copy(q);screen.quaternion.copy(handle.quaternion);screen.translateY(.038);
   disk.position.copy(end);inside.position.copy(end);hub.position.copy(end);hub.rotation.y=a.pivot.rotation.y;
   if(local){field.position.set(s.cx,ground+.018,s.cz);ring.position.copy(field.position);trace.position.copy(field.position)}
  },dispose(){group.removeFromParent();group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}}
}

// Metres. Keep the existing two signed channels for multiplayer. u is now
// the angle in quarter turns and v interpolates from close to full reach.

// Same 213 x 59 site grid and half-metre foot tolerance as private.sand518.
// Coil collision still uses continuous scene geometry, including furniture.
const sites687='000000007ffffffe003ffffffffe00007fffffc007fffffffffff800000001fffffffffffff9f3ffffe003ffffffc1ffffffffffffc00000000783fffffffffff07fffff001ffffffe0ffffffffffffe000000000003ffffff06188230c7fc01fffffff07ffff03ffffff0000000000007fffff8108410843fe00fffffff83ffff81ffffff8000000000000ffffff084208421ff007ffffffc1ffffc0ffffffc0000000000001fffc78e7104738ffc07ffffffe0ffffe07fffffe00000000000007ffe37e7c83f9fffe03f8f007807ffff03ffffff00000000000001ffc00000000007ff01fc7803c03ffffc7ffffff800000000000007f800000000001ff80fe3c01e01ffffe3ffffffc00000000000001fc000000000007fc07fbe00fa0fffff1ffffffe000000000000007e0000000000027e03fff007f07ffff8fffffffffffc0000000001f064c3dc1f3411f01fff803f83ffffc3fffffffffe00000000000787e3ffe0fe709f80fffc01fc1ffffe1fffffffffc000000000003c300fffe7e003fc07f1e47b80bf9fd0fffffffffc0000001e0001e1847fffff0000000000000000000007ffffffff80000000fc0006043fffff8fe00000000000000000003ffffffff800000007f0003070f8001c0780000000000000000001ffffffff000000007fc00083e7c000e03e0000000000000000000ffffffff000000007ff00061f9e000707fefe03f1c00797e03b3ffffffffe000000007ff80030f8f0003ffffff01f84e0e4ff07ffffffffffe000000007ffe00087c600007fffff80f1070704707ffffffffffe00000001ffff00043ff00003fffffc078c783c63c3ffffffffffe0000000fffff80020ff80001fffffe03e41c1c13e1fffffffffff0000ffffffffc00107fc0000fffe3f01fc460c47f07ffffffffff8001ffffffffe00007ff8001e3ff1f80fe230633f83ffffffffffc001fffffffff00083ffc000e1ffffc07f118319f83ffffffffffe003fffffffff800207fe00073ffffe03fffc1fffe1e7cfcf8fcf0003fffffffffc00001ff0003fc7fff01f8420843f000000000000001fffffffffe000007f0000fe3fff80fc210421f8000000000000003fffffffff000023fc000ffffffc07e108210fc000000000000000fffffffff800019fe0007fffffe03f0841087e0000000000000003ffffffffc0020fff0003fff800000000000000dfdfffdfff980007fffffffe001038f8001fff8000000000000007ffffffffffc0000ffffffff000838700003ff8000000000000003ffffffffffe0000000fffff80041c78000187c000000000000001fffffffffff000000007fffffff0fc40000c1c0000000000000007ffffffffff8000000007ffffff87e2000060e0ff80f9ff07fcf83fffffffffff000000001ffffffc1f1c000f0607fc078ff83fe383fffffffffffc000000007fffffc1ffe00070303fe03c7fc1ff1e1ffffffffffff800000001fffffe0fff00039f803f01fffe0ffff0ffffffffffffe000000007ffffe07ff8001ffe00f80ffff07fff83ffffffffffff800000003fffff00000000000007c07ffc007ff80fffffffffffff00000001fffffe0000000000073e03ffe003ff0000fffffffffffc0000000ffffff000000000003ff01fff000ff80007fffffffffff80000003fffffc00000000003ff80ffe0001fc0003ffffffffffff8000001ffffff00000000003ffc07ff0000fe00011fffc7ffe0000000001fffffffe3c3c0ffffffe03ff80007f00008fffe3fff0000000000ffffffff1e0f03ffffff01ffc0003f80006ffffbfff80000000007fffffffff07f9fffff380ffe0001fc0003ffffffffc0000000003fffffffff07fffffff9c07ffffffffffffffffffffe0000000001fffffffff83fffffffce03fffffffffffffffffffff0000000001fffffffffe1fffefbeff01fffffffffffffdffdffff8000000000ffe79ffffe0fff17df7f80fffffffffffffeffeffffc000000000ffe187fe0007ff8fffffc07ffffffffffffe3fe3fffe0000000007ff0c3ff0003fff8e38fe03ffbffffdfffff1ff1ffff000000000fff861ff8001fffc71c7f01ffcffffe7ffff8ff8ffff800000000ffffffffc000fffe38e3f80fffffffffffffffffffffc00000001ffffffffe0007ffffffffc07ffffffffffffffffe3ffe';
function siteCell687(x,z){
 x=Math.fround(x);z=Math.fround(z);
 if(x< -123.3||x>89.3||z<.7||z>59.3)return false;
 const i=(even687(z)-1)*213+even687(x)+123;
 return !!(parseInt(sites687[i>>2],16)&(8>>(i&3)))
}
function even687(v){
 const n=Math.floor(v);return v-n===.5?n+(n&1):Math.round(v)
}
function sweepSite687(x,z){
 x=Math.fround(x);z=Math.fround(z);
 return siteCell687(x,z)||siteCell687(x+.5,z)||siteCell687(x-.5,z)||siteCell687(x,z+.5)||siteCell687(x,z-.5)
}
const near=.58,reach=.9144,sweepRate=2.35/2;
const moveToward=(a,b,max)=>a+clip(b-a,-max,max);
export function shoreTools({job517,scene,cam,root,canvas,signal,player,others,m,input,audio,surface,available,report,owner173,send518,landAvatar14}){
 let hunt=null,flight=null,seq=0,looking=false;
 const ray=new T.Vector3();
 const peers=new Map(),rigs=new Map(),held=new Set();
 const hud=node('div','','shore173'),status=node('span'),stop=node('button','Stop'),dig=node('button','Dig');
 const spawn=node('button','Spawn Avatar Here','spawn14');
 spawn.type='button';spawn.onclick=request14;spawn.setAttribute('aria-keyshortcuts','Enter');
 let pending=null;
 hud.hidden=true;hud.append(status,dig,spawn,stop);root.append(hud);
 stop.type=dig.type='button';stop.onclick=()=>end();dig.onclick=()=>digNow();
 const sand=treasureSand;
 const ok=(flying=!!flight)=>!signal.aborted&&!document.hidden&&available(flying);
 const touch=matchMedia('(pointer: coarse)');
 const flyHelp=()=>BWPad.active()?'Fly · '+BWPad.prompt('jump')+' / '+BWPad.prompt('crouch')+' height · '+BWPad.prompt('jog')+' boost · '+BWPad.prompt('zoomin')+' / '+BWPad.prompt('zoomout')+' zoom':touch.matches?'Drag to look · Pinch to zoom · Hold Up or Down':'Fly · WASD · Space / C · Shift boost · Scroll zoom · Enter to spawn';
 // Touch flight gets sustained vertical input instead of single-frame jumps.
 const lift=node('div','','flyLift6815');
 let finger=null,vertical=0;
 function stopLift(){finger=null;vertical=0}
 for(const [dir,label] of [[1,'↑ Up'],[-1,'↓ Down']]){
  const b=node('button',label);b.type='button';lift.append(b);
  b.setAttribute('aria-label',dir===1?'Raise camera':'Lower camera');
  b.onpointerdown=e=>{
   if(!flight||pending||e.button!==0||finger!==null)return;
   e.preventDefault();e.stopPropagation();b.setPointerCapture?.(e.pointerId);
   finger=e.pointerId;vertical=dir
  };
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{if(finger===e.pointerId)stopLift()};
  b.onclick=e=>{if(!e.detail&&flight&&!pending)flight.at.y=clip(flight.at.y+dir*5,.33,420)}
 }
 root.append(lift);signal.addEventListener('abort',()=>lift.remove(),{once:true});
 function release14(message){
  clearTimeout(pending?.timeout);pending=null;spawn.disabled=false;
  if(message)status.textContent=message
 }
 function toolKeys(){
  if(!flight&&!hunt)return;
  const tag=name=>BWPad.active()?' · '+BWPad.prompt(name):'';
  spawn.textContent='Spawn Avatar Here'+tag('interact');
  stop.textContent=(hunt?'Stow':'Return')+tag('back');
  dig.textContent='Dig'+tag('jump');
  if(flight&&!pending)status.textContent=flyHelp()
 }
 window.addEventListener('bwinputchange',toolKeys,{signal});
 function request14(){
  if(!flight||pending||!ok())return;
  const target=flyGround(flight.at,player.model?.clearance||2.1);
  if(!target)return release14('No safe spot below. Move over clear ground or water.');
  const request=++seq;
  pending={request,target,timeout:setTimeout(()=>release14('Room unavailable. Try again.'),7000)};
  spawn.disabled=true;status.textContent='Checking landing…';
  if(!send518({t:'spawn14',request,...target}))release14('Reconnect to the room to spawn.')
 }
 function ack14(reply){
  if(!flight||!pending||reply.request!==pending.request)return;
  if(!ok())return end();
  if(reply.ok!==true)return release14('Room declined the landing. Check owner access or try again.');
  const to=flyGround(flight.at,player.model?.clearance||2.1);
  if(!to||Object.keys(to).some(k=>to[k]!==pending.target[k]))return release14('Landing blocked. Move to an open spot.');
  const heading=flight.yaw;
  end();landAvatar14(to,heading)
 }
 function end(message){
  if(!flight&&!hunt)return;
  if(flight){
   release14();stopLift();cam.zoom=flight.zoom;cam.far=flight.far;
   delete cam.userData.survey6815;cam.updateProjectionMatrix()
  }
  if(hunt&&player.model?.group){
   const pose=player.model.group.userData;
   pose.detector22=false;pose.scan173=null
  }
  hunt=flight=null;looking=false;held.clear();seq++;hud.hidden=true;delete root.dataset.shore173;input.resetRide();
  if(message)report(message)
 }
 function show(mode){
  input.resetRide();root.dataset.shore173=mode;hud.hidden=false;spawn.hidden=mode!=='flight';dig.hidden=mode!=='hunt';dig.disabled=true;stop.textContent=mode==='hunt'?'Stow':'Return';toolKeys();
 }
 async function fly(){
  if(flight){end();return}
  const guard=++seq;if(!await owner173()||signal.aborted||guard!==seq)return;
  end();if(!ok(true))return report('Finish your activity and return outdoors to fly.');
  const d=cam.getWorldDirection(new T.Vector3());
  flight={at:cam.position.clone(),yaw:Math.atan2(d.x,-d.z),pitch:Math.asin(clip(-d.y,-1,1)),zoom:cam.zoom,far:cam.far};
  cam.userData.survey6815=true;cam.far=Math.max(1300,flight.far);cam.updateProjectionMatrix();
  show('flight');status.textContent=flyHelp()
 }
 function camera(){
  if(!flight)return false;
  const f=flight;cam.position.copy(f.at);cam.rotation.set(-f.pitch,-f.yaw,0,'YXZ');cam.updateMatrixWorld();return true
 }
 function flyStep(dt,x,z,dx,dy,jog,jump){
  if(pending)return;
  if(x||z||jump||held.size){const hint=flyHelp();if(status.textContent!==hint)status.textContent=hint}
  const f=flight;f.yaw+=dx;f.pitch=clip(f.pitch+dy,-1.51,Math.PI/2);
  // Preserve precise low passes, then accelerate smoothly for aerial surveys.
  // At steep downward angles, pan over the ground without diving straight down.
  const s=Math.sin(f.yaw),c=Math.cos(f.yaw),k=Math.cos(f.pitch);
  const height=clip((f.at.y-7)/90,0,1),scale=1+3.5*height;
  const speed=dt*(jog?31:7)*scale,pad=BWPad.current();
  const vert=Number(held.has('Space')||!!jump||vertical===1||BWPad.pressed('jump',pad))-
             Number(held.has('KeyC')||vertical===-1||BWPad.pressed('crouch',pad));
  const pan=clip((f.pitch-1.08)/.38,0,1)*height;
  const fore=z*(k+(1-k)*pan);
  f.at.x=clip(f.at.x+speed*(x*c-fore*s),-260,184);
  // Allow an aerial pass over the source pool behind the upper nine.
  // The camera margin never changes where a player can land.
  f.at.z=clip(f.at.z+speed*(x*s+fore*c),summitRear-20,openSeaLimit+20);
  f.at.y=clip(f.at.y+speed*(vert*(jog?1:1.65)+z*Math.sin(f.pitch)*(1-pan)),.33,420)
 }
 function key(e){
  if(flight&&e.type==='keydown'&&(e.code==='Enter'||e.code==='NumpadEnter')&&
    !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&!e.defaultPrevented&&
    !e.target.closest?.('input,textarea,select,[contenteditable],button,a[href]')){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)request14();return
  }
  if((flight||hunt)&&['Space','KeyC'].includes(e.code)){
   if(e.type==='keydown'){held.add(e.code);if(!e.repeat&&hunt&&e.code==='Space')digNow()}else held.delete(e.code);
   e.preventDefault();e.stopImmediatePropagation()
  }
 }
 for(const name of ['keydown','keyup'])window.addEventListener(name,key,{signal,capture:true});
 window.addEventListener('blur',()=>{held.clear();stopLift();if(hunt)end()},{signal});
 canvas.addEventListener('pointerdown',e=>{if(hunt&&e.pointerType==='mouse'&&e.button===0)looking=true},{signal});
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{looking=false},{signal});
 canvas.addEventListener('pointermove',e=>{
  if(!hunt||e.pointerType!=='mouse'||e.buttons||input.freeLook||looking||hunt.digging)return;
  hunt.pointer=true;hunt.x=e.clientX;hunt.y=e.clientY
 },{signal});
 function aim(g){
  // Intersect the cursor ray with the sand, then constrain its lateral
  // position to the forward semicircle. Both sides remain reachable on
  // narrow screens. An upward ray uses the far edge of the sweep.
  const b=canvas.getBoundingClientRect(),p=player.position,o=cam.position;
  if(!b.width||!b.height)return;
  ray.set(2*(g.x-b.left)/b.width-1,1-2*(g.y-b.top)/b.height,.5).unproject(cam).sub(o).normalize();
  // Cap ray depth at the far side of the arc so moving the mouse above
  // the horizon doesn't turn a one-pixel nudge into a full sweep.
  const dx=p.x-o.x,dz=p.z-o.z,depth=Math.hypot(dx,dz),along=ray.x*dx+ray.z*dz;
  const far=along>0?depth*(depth+reach)/along:100;
  const d=ray.y<-.001?clip((p.y-o.y)/ray.y,0,far):far;
  const x=o.x+ray.x*d-p.x,z=o.z+ray.z*d-p.z,s=Math.sin(player.face),c=Math.cos(player.face);
  const side=clip(x*c+z*s,-reach,reach),front=clip(x*s-z*c,0,Math.sqrt(Math.max(0,reach*reach-side*side)));
  if(front||Math.abs(side)>.02)g.toU=Math.atan2(side,front)*2/Math.PI;
  g.toV=clip(2*(Math.hypot(side,front)-near)/(reach-near)-1,-1,1)
 }
 function coords(a,g){
  const angle=g.u*Math.PI/2,radius=near+(reach-near)*(g.v+1)/2;
  const right=Math.sin(angle)*radius,forward=Math.cos(angle)*radius,s=Math.sin(a.face),c=Math.cos(a.face);
  // Keep the coil on dry, reachable sand even when the cursor points
  // into a chair. Use this same endpoint for RPC, local and peer rigs.
  const x=a.position.x,z=a.position.z,dx=right*c+forward*s,dz=right*s-forward*c;
  let fraction=1;
  if(!sand(x+dx,z+dz)){
   let lo=0,hi=1;
   for(let i=0;i<5;i++){
    const t=(lo+hi)*.5;
    if(sand(x+dx*t,z+dz*t))lo=t;else hi=t
   }
   fraction=lo
  }
  g.cx=x+fraction*dx;g.cz=z+fraction*dz;
  g.ground=sandRise(g.cx,g.cz);
  return {x:a.position.x,z:a.position.z,cx:g.cx,cz:g.cz,session:g.session}
 }
 const onTarget=(g,data)=>data&&Math.hypot(g.cx-data.cx,g.cz-data.cz)<=.31;
 async function sample(action){
  const g=hunt;if(!g||g.busy)return;
  const data=coords(player,g),start=performance.now();g.busy=true;
  if(action==='dig'){
   g.ready=false;dig.disabled=true;
   if(!onTarget(g,g.last)){g.busy=false;return}
   g.digging=true;g.toU=g.u;g.toV=g.v;status.textContent='Digging…'
  }
  try{
   if(action==='dig'){
    const valid=()=>hunt===g&&ok()&&Math.hypot(g.cx-data.cx,g.cz-data.cz)<.35;
    if(!await job517('dig',3300,'Excavating the signal',valid,[data.cx,data.cz])||!valid())return
   }
   if(globalThis.BWActivities?.deny('detect',report))return end();
   const r=await rpc(action,data);if(hunt!==g)return;
   if(action==='begin'){
    // Only commit the hand change for an accepted sweep. The detector
    // already owns the visual pose while the gear request is in flight.
    window.bwStreet17?.stowToy22?.();
    g.session=r.session;g.tier=r.tier;g.next=0;g.msg=0}
   else if(action==='dig'){
    scene.userData.find25?.();
    g.tone=0;g.msg=performance.now()+2400;status.textContent=r.found+' · '+(r.value?r.value+' tickets in pouch':'+1 stamp');audio.ping173?.(g.tier,6,false)
   }else if(!r.skip){g.tone=r.tone;g.deep=r.deep;g.cooldown=r.cooldown;g.ready=r.ready&&onTarget(g,data);g.last=data}
  }catch(e){
   if(hunt!==g)return;
   if(e.why==='miss')g.ready=false;else end(e.message)
  }finally{
   g.busy=g.digging=false;g.nextScan=start+480;
   if(g.queued&&hunt===g){g.queued=false;if(g.ready)sample('dig')}
  }
 }
 function digNow(){if(!hunt?.ready)return;if(hunt.busy)hunt.queued=true;else sample('dig')}
 function start(h){
  if(globalThis.BWActivities?.deny('detect',report))return;
  end();if(!ok()||m.y>.25||!sand(m.x,m.z)||!sweepSite687(m.x,m.z))return report('Stand on dry beach sand, then choose your detector in Backpack → Gear.');
  const data=player.model?.group?.userData;
  if(data){data.detector22=true;delete data.fetch17}
  status.textContent='Starting sweep…';
  hunt={tier:h.tier,u:0,v:1,toU:0,toV:1,tone:0,next:0,msg:0,seq:++seq};show('hunt');sample('begin')
 }
 function step(dt,x,z,dx,dy,jog,jump){
  if(!flight&&!hunt)return;
  if(hunt&&root.closest('#bw')?.hasAttribute('data-items128'))return;
  if(!ok()){end();return}
  if(flight){flyStep(dt,x,z,dx,dy,jog,jump);return}
  if(globalThis.BWActivities?.deny('detect',report))return end();
  if(m.y>.25||!sand(m.x,m.z)||!sweepSite687(m.x,m.z)){end('Detector stowed. Return to the sand to sweep.');return}
  const g=hunt,now=performance.now();
  if(!looking&&!input.freeLook&&!g.digging){
   if(g.pointer)aim(g);
   // Match half the previous sensitivity for touch, arrow keys and pad.
   // Limit cursor motion to the same default full-stick speed.
   g.toU=clip(g.toU+dx*sweepRate,-1,1);g.toV=clip(g.toV-dy*1.5,-1,1);
   g.u=moveToward(g.u,g.toU,dt*2.3*sweepRate);g.v=moveToward(g.v,g.toV,dt*2.25)
  }
  g.pointer=false;coords(player,g);
  if(!g.session)return;
  if(g.last&&!onTarget(g,g.last))g.ready=false;
  if(g.digging)return;
  if(jump)digNow();
  if(!g.busy&&now>=g.nextScan)sample('scan');
  if(now>=g.next){audio.ping173?.(g.tier,g.tone,g.deep);g.next=now+[1140,820,572,375,220,128][g.tone]}
  dig.disabled=!g.ready;
  if(now>g.msg){const message=g.ready?(BWPad.active()?'Locked · '+BWPad.prompt('jump')+' to dig':matchMedia('(pointer:fine)').matches?'Locked · Space to dig':'Signal locked'):g.tone===5?(g.cooldown?'Hold · '+g.cooldown+'s':'Hold steady'):g.tone?(g.deep?'Deep ':'')+'Signal '+'▰'.repeat(g.tone)+'▱'.repeat(5-g.tone):'Sweep slowly';
   if(status.textContent!==message)status.textContent=message
  }
 }
 function receive(id,p){
  if(!others.has(id)||![1,2].includes(p?.tier)||![p.u,p.v].every(v=>Number.isFinite(v)&&Math.abs(v)<=1))return;
  peers.set(id,{tier:p.tier,u:p.u,v:p.v,until:performance.now()+1800})
 }
 function pose(a){
  if(!a.model?.group)return;
  const g=a===player?hunt:peers.get(a.id);
  const state=a.model.group.userData;
  state.detector22=!!g&&(a===player||g.until>performance.now()&&!a.kind&&sand(a.position.x,a.position.z));
  if(state.detector22)delete state.fetch17;
  state.scan173=state.detector22&&!state.missionPose?g:null
 }
 function visual(a){
  const g=a.model?.group?.userData.scan173;
  if(!g)return;
  let rig=rigs.get(a);
  if(!rig||rig.tier!==g.tier){rig?.dispose();rig=buildRig(scene,g.tier,a===player);rigs.set(a,rig)}
  coords(a,g);rig.group.visible=true;rig.draw(a,g)
 }
 function resetVisual(){
  for(const [a,rig] of rigs){
   rig.group.visible=false;
   if(a===player?!hunt:!others.has(a.id)||!(peers.get(a.id)?.until>performance.now())){rig.dispose();rigs.delete(a)}
  }
  for(const [id,s] of peers)if(s.until<performance.now())peers.delete(id)
 }
 signal.addEventListener('abort',()=>{end();hud.remove();for(const r of rigs.values())r.dispose();rigs.clear();peers.clear()},{once:true});
 return {start,fly,end,spawnPad:request14,ack14,display,step,camera,pose,visual,resetVisual,receive,
  get looking(){return looking||!!input.freeLook},get flying(){return !!flight},get scanning(){return !!hunt},
  get packet(){return hunt?.session?{tier:hunt.tier,u:hunt.u,v:hunt.v}:null},
  range(far){if(!flight)return far;flight.far=far;return Math.max(1300,far)},
  zoom(n){if(!flight)return false;cam.zoom=clip(cam.zoom*Math.exp(-n),.36,5);cam.updateProjectionMatrix();return true}
 }
}
