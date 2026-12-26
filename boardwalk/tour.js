// Route coordinates are in world space. Every kiosk in layout.js receives a
// flight stop automatically. Add other attractions to tourStops, supplying
// their focal point, camera bearing, framing distance and caption.
import {kiosks} from './layout.js?v=7dd02151';
import {counter,castingAngles} from './dock.js?v=7dd02151';
import {podiums} from './beach.js?v=18a1fb25';

const captions={
 rings:'Flick forward to toss a ring. Land it around the gold bottle for three points.',
 cans:'Aim low to knock the stack down. Each star earns tickets.',
 hoops:'Aim across and up. Time your release to sink the shot.',
 prizes:'Spend tickets on new looks for your avatar, fishing rod and chat.'
};
const [sandX,sandZ]=podiums[0],mark=castingAngles[1];
export const tourStops=[
 {title:'Homes on Shore Street',text:'Cross the street and turn right for your free studio. Walk up to a sign to look inside or visit a friend.',
  x:43,z:-27,y:2,yaw:0,range:11,rise:3,wide:12},
 {title:'Pet Trainer',text:'Meet five dogs here. Pick a companion, teach Sit and use the paw menu to call your dog.',
  x:-2.15,z:22.6,y:3.02,yaw:1.96,range:4.4,rise:1.18,wide:4.6},
 {title:'Sand Sculptures',text:'Take the beach stairs to build a sculpture and vote in the 48-hour contest.',
  x:sandX,z:sandZ-1.1,y:1.1,yaw:Math.PI,range:8.5,rise:4.25,wide:9.4},
 ...kiosks.map(k=>({title:k.name,text:k.tourText||captions[k.id]||'Walk up to this station to try it.',
  x:k.x-.6*k.s,z:k.z-.6*k.c,y:3.22,yaw:k.yaw,range:7.8,rise:2.55,wide:6.2})),
 {title:'The Vault',text:'At the left of the arcade, open a vault for the crowd or watch a friend. You can check your own collection here too.',
  x:-3.5,z:70.45,y:3.62,yaw:Math.atan2(3.5,-10.45),range:8.6,rise:2.3,wide:7.6},
 {title:'Bait & Tackle',text:'Meet the shopkeeper here. Bring tickets for bait and sell your catch.',
  x:counter.x+.28,z:counter.z,y:3.1,yaw:-Math.PI/2,range:7.1,rise:2.1,wide:9.1},
 {title:'Fishing',text:'Stand on one of the six fish marks. Cast and watch for a bite.',
  x:14.8*Math.cos(mark),z:counter.z+14.8*Math.sin(mark),y:2.1,yaw:-Math.PI/2-mark,range:6.95,rise:5,wide:6.5}
];
const welcome={title:'Enjoy the Boardwalk!',text:'Open Guide for directions and a quick lesson at any stop.'};
const chapters=[...tourStops,welcome];
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const range=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const pose=(x,y,z,yaw,pitch)=>[x,y,z,yaw,pitch];

function frame(stop,phase,screen,still){
 // Use vertical AND horizontal field of view. A narrow display backs away
 // sufficiently to show the entire attraction and its sign above the card.
 const narrow=screen.aspect<.9;
 const width=2*Math.tan(screen.fov*Math.PI/360)*screen.aspect/(screen.zoom||1);
 const distance=Math.max(stop.range*Math.max(1,screen.zoom||1),stop.wide/Math.max(.32,width));
 const sweep=still?0:(phase-.5);
 const a=stop.yaw+sweep*.29,r=distance*(1-sweep*.14);
 const h=stop.rise*(1-.18*sweep)+.19*(r-stop.range);
 const dip=Math.atan2(h,r)+(narrow?.1:.084);
 return pose(stop.x+r*Math.sin(a),stop.y+h,stop.z+r*Math.cos(a),a,dip)
}
function fly(a,b,u,lift,guide,returning){
 const w=smooth(u),arc=16*u*u*(1-u)*(1-u);
 let yaw=angle(a[3],b[3],w),pitch=lerp(a[4],b[4],w);
 if(guide){
  // A long leg follows the boardwalk before looking down at the next
  // attraction. Interpolate the bearing, never an aim point behind the eye.
  const [bearing,down]=guide;
  const turn=u<.5?smooth(u*2):smooth(u*2-1);
  yaw=u<.5?angle(a[3],bearing,turn):angle(bearing,b[3],turn);
  pitch=lerp(pitch,down,arc)
 }else pitch+=.09*arc;
 // Stay aloft until clear of the entrance arch on the return flight.
 const climb=returning?Math.pow(arc,.68):arc;
 return pose(lerp(a[0],b[0],w),lerp(a[1],b[1],w)+lift*climb,lerp(a[2],b[2],w),yaw,pitch)
}
function fromCamera(camera,aim){
 const p=camera.position;
 return pose(p.x,p.y,p.z,Math.atan2(p.x-aim.x,p.z-aim.z),
  Math.atan2(p.y-aim.y,Math.hypot(p.x-aim.x,p.z-aim.z)))
}
export function shotPath(home,screen,still=false){
 const segments=[];let previous=home,total=0;
 const add=(duration,i,get)=>{
  segments.push({start:total,end:total+=duration,i,get});
 };
 for(let i=0;i<chapters.length;i++){
  const chapter=chapters[i],last=chapter===welcome;
  // A replay can begin with the player's camera directly under the arch.
  // In that case approach from the open side, then glide underneath it.
  const underGate=last&&Math.abs(home[0])<4.1&&home[2]>-2.6&&home[2]<5.1;
  const a=previous,b=last?(underGate?pose(0,4,home[2]>2.77?7.2:-4.5,home[3],home[4]):home):frame(chapter,0,screen,still);
  const span=range(a,b),long=span>26;
  const travel=long?5:Math.min(3.3,1.48+.1*span);
  const lift=long?(last?13.2:11.8):i===0?6.3:Math.min(4.5,.48+.24*span)*(still?.43:1);
  const guide=long?[Math.atan2(a[0]-b[0],a[2]-b[2]),.61]:null;
  add(travel,i,v=>fly(a,b,v,lift,guide,last));
  if(underGate)add(1.4,i,v=>fly(b,home,v,0,null,false));
  add(last?1.65:2.9,i,v=>last?home:frame(chapter,smooth(v),screen,still));
  previous=last?home:frame(chapter,1,screen,still)
 }
 return {total,at(time){
  const s=segments.find(o=>time<=o.end)||segments.at(-1);
  const u=Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)));
  return {index:s.i,pose:s.get(u)}
 }}
}
export function tourPanel(host,stop,finish){
 const root=host.attachShadow({mode:'open'}),ac=new AbortController(),signal=ac.signal;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.innerHTML=`<style>
 :host{position:absolute;inset:0;display:block;font:500 16px/1.38 system-ui,sans-serif;color:white;background:linear-gradient(#0825465e,transparent 23%,transparent 60%,#06192c91);pointer-events:auto}
 button{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(18px + env(safe-area-inset-top));font:700 15px system-ui;border:1px solid #fff9;border-radius:30px;color:white;background:#062339ed;min-width:90px;min-height:46px;cursor:pointer}
 button:focus-visible{outline:3px solid #ffdc87;outline-offset:3px}
 section{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(510px,calc(100% - 28px));box-sizing:border-box;border:1px solid #ffdd9388;border-radius:20px;background:linear-gradient(125deg,#0c3454f7,#05182cf2);text-align:center;padding:16px 18px;box-shadow:0 10px 36px #00142550}
 h2{font:bold clamp(22px,5vw,30px)/1.12 Georgia,serif;color:#ffe19e;margin:4px 0 7px}p{margin:0 auto;font-size:clamp(14px,3.8vw,17px);max-width:37ch}small{font-size:10px;font-weight:800;letter-spacing:.18em;color:#96eced}
 nav{display:flex;gap:5px;margin:14px auto 0;width:75%}i{display:block;flex:1;height:3px;border-radius:5px;background:#fff3}i.on{background:#ffd478}
 </style><button type="button">Skip tour</button><section aria-live="polite"><small></small><h2></h2><p></p><nav aria-hidden="true">${'<i></i>'.repeat(chapters.length)}</nav></section>`;
 const btn=root.querySelector('button');btn.onclick=stop;btn.focus({preventScroll:true});
 window.addEventListener('keydown',e=>{if(['Escape','Space','Enter','Tab'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&e.code!=='Tab')stop()}},{capture:true,signal});
 let path,lastScreen='',t=0,done=false,page=-1,armed=false;
 const show=i=>{
  if(i===page)return;page=i;const {title,text}=chapters[i];
  root.querySelector('small').textContent='BOARDWALK TOUR   ·   '+(i+1)+' / '+chapters.length;
  root.querySelector('h2').textContent=title;root.querySelector('p').textContent=text;
  root.querySelectorAll('i').forEach((e,n)=>e.classList.toggle('on',n<=i));
  if(i===chapters.length-1)btn.textContent='Play'
 };
 show(0);
 function move(dt,camera,aim){
  if(done)return;
  const g=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected),down=[0,1,9].some(i=>g?.buttons[i]?.pressed);
  if(!down)armed=true;else if(armed){stop();return}
  // world.js restores the player's camera before this call on every frame.
  const shape=[camera.aspect,camera.fov,camera.zoom].join('/');
  if(!path||shape!==lastScreen){
   const elapsed=path?t/path.total:0;
   path=shotPath(fromCamera(camera,aim),{aspect:camera.aspect,fov:camera.fov,zoom:camera.zoom},still);
   t=elapsed*path.total;lastScreen=shape
  }
  // Do not advance through a whole flight on a tab switch or loading stall.
  t+=Math.min(.09,Math.max(0,dt));
  if(t>=path.total){stop();return}
  const {index,pose:[x,y,z,a,pitch]}=path.at(t);show(index);
  camera.position.set(x,y,z);
  camera.lookAt(x-Math.sin(a)*Math.cos(pitch),y-Math.sin(pitch),z-Math.cos(a)*Math.cos(pitch));
  camera.updateMatrixWorld()
 }
 return {move,cancel(){if(done)return;done=true;ac.abort();finish()}}
}
