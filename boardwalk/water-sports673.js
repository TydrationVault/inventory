import {attempt737,protect737,report737,unwind737,refresh737} from './activity-recovery737.js';
import {Group as MarineGroup688} from './three.js?v=18a1fb25';
import {batch as boatBatch688} from './tackle.js?v=2612271115';
import {vehicleBody as vehicleBody688} from './coast-vehicles.js';
import {cannonY} from './cannon-zone673.js';
import {BWPad} from './pad.js?v=430d7eecf9';
import {Vector3} from './three.js?v=18a1fb25';
import {aim673,inside673,throw673,fromView140,cannonPitch140} from './cannon-zone673.js';
import {cannonArt673} from './cannon-art673.js';
import {soaked673,sprayPoint673} from './soaked673.js';
import {parasailArt673} from './parasail-art673.js';
import {tubeArt675} from './tube-art675.js';
import {roomTime518,waterHeight} from './waves518.js';
import {mooredFleet} from './fishing-route5166.js?v=18cdd21ccb';
import {parasailPath673} from './parasail-path673.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const isTour=side=>side===0||side===3;
const tubeBeach={x:32.5,z:56.8,y:0,yaw:Math.PI};
const price=side=>side===3?250:500;
const label=(s)=>s===3?'InnerTube':s<0?'North beach':s>0?'South beach':'Parasailing';
// Advance a common, critically damped steering state. Each rider's input
// times out independently so a lost key-up packet cannot jam the steering.
function motion(s,age){
 const raw=s.steering;
 if(!raw)return {u:0,v:0,age,jumpAt:-10};
 let {u,v,age:t,host,guest,ha,ga,jumpAt,jumpU,jumpV}=raw;
 const tube=s.side===3,w=tube?1.72:3.1;
 while(t<age){
  const target=clamp((ha>t?host:0)+(ga>t?guest:0),-1,1);
  let next=Math.min(age,ha>t?ha:Infinity,ga>t?ga:Infinity);
  const d=u-target,k=v+w*d;
  // Split at the velocity reversal. Fast riders can cut back across
  // a crest between two packets, even when both samples are inside.
  const turn=v/(w*k);
  if(tube&&turn>1e-7&&turn<next-t)next=t+turn;
  const dt=next-t,e=Math.exp(-w*dt),end=target+(d+k*dt)*e;
  if(tube)for(const lip of u<end?[-.5,.5]:[.5,-.5]){
   if(!(u<lip&&end>=lip||u>lip&&end<=lip))continue;
   let lo=0,hi=dt;
   for(let i=0;i<18;i++){
    const mid=(lo+hi)*.5;
    if((target+(d+k*mid)*Math.exp(-w*mid)<lip)===(u<lip))lo=mid;else hi=mid
   }
   const at=t+hi,rate=(v-w*k*hi)*Math.exp(-w*hi);
   if(Math.abs(rate)>=.14&&at>=16&&at<=127&&at-(jumpAt??-10)>=1.65-1e-7){jumpAt=at;jumpU=lip;jumpV=rate}
  }
  u=end;v=(v-w*k*dt)*e;t=next
 }
 if(t>=ha)host=0;
 if(t>=ga)guest=0;
 return {u,v,age:t,host,guest,ha,ga,jumpAt:jumpAt??-10,jumpU:jumpU??0,jumpV:jumpV??0}
}
const ageOf=(s,now)=>clamp(150-(s.until-now)/1000,0,150);
const css=`
#bw:has(.ws673 .live:not([hidden]):not(.sail6810)) :is(.tracker18,.bw-use,.rideHUD12,.camera63,.owner20,.t14-arrow,.bw512-use,.bw-punch658,.punch658,.nav148-track,.bw-top,.bw-hint,.bw-chat,.crew20){visibility:hidden!important;pointer-events:none!important}
.ws673,.ws673 *{box-sizing:border-box;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.ws673{position:absolute;inset:0;z-index:6;pointer-events:none;color:#effaff;font:600 14px/1.28 system-ui,sans-serif}
.ws673 [hidden],.ws673[hidden]{display:none!important}
.ws673 button,.rent673 button{cursor:pointer;pointer-events:auto;border:1px solid #92e7f966;border-radius:15px;box-shadow:0 3px 14px #00152854;background:#082844ee;color:#fff;min-height:46px;font:700 15px/1.2 system-ui,sans-serif;padding:10px 16px}
.ws673 button:focus-visible,.rent673 button:focus-visible{outline:3px solid white;outline-offset:3px}
.ws673 button:active{filter:brightness(1.18)}
.ws673 .gold,.rent673 .gold{color:#0c243a;background:linear-gradient(#fff4b9,#ffcd58);border-color:#ffe7a2}
.ws673 .open{position:absolute;left:50%;bottom:clamp(142px,22%,210px);transform:translateX(-50%);white-space:nowrap;border-radius:30px}
.ws673 .open span{font-size:13px;opacity:.85}
.ws673 kbd{border:1px solid currentColor;border-radius:6px;padding:2px 6px;font:inherit;font-size:12px;margin-left:5px}
.ws673 .cluster{position:absolute;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:linear-gradient(125deg,#041d34f5,#104564f5);border:1px solid #83d2e977;border-radius:18px;box-shadow:0 6px 18px #00132644;display:grid;grid-template-columns:auto auto;gap:5px 22px;padding:11px 18px;min-width:244px;font-variant-numeric:tabular-nums}
.ws673 .cluster strong{font-size:16px;letter-spacing:-.02em}
.ws673 time{color:#ffdf84;justify-self:end;font-size:17px}
.ws673 .detail{grid-column:1/-1;display:flex;align-items:center;gap:5px;color:#c5f5ff;font-size:13px}
.ws673 .detail i{height:6px;flex:1;background:#55e2ff;border-radius:3px}
.ws673 .detail i.empty{background:#d8f6ff30;min-height:0;min-width:0;border:0;padding:0;margin:0}
.ws673 .aim{position:absolute;inset:0;pointer-events:auto;cursor:crosshair}
.ws673 .dot{position:absolute;top:50%;left:50%;width:30px;height:30px;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 0 1px #002f50aa,0 1px 6px #001022aa,inset 0 0 3px #00364fbb;border-radius:50%}
.ws673 .dot::after{content:"";position:absolute;inset:10px;background:white;border-radius:50%;box-shadow:0 0 3px #032337}
.ws673 .dot.hit{border-color:#ffdb65;box-shadow:0 0 18px #feca42}
.ws673 .action{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(108px,env(safe-area-inset-bottom));min-width:88px;min-height:65px;font-size:17px}
.ws673 .action:disabled{filter:saturate(.4);opacity:.86}
.ws673 .leave{position:absolute;bottom:112px;left:max(15px,env(safe-area-inset-left));background:#091f35df}
.ws673 .hint{position:absolute;bottom:16%;left:50%;transform:translateX(-50%);text-align:center;padding:8px 15px;background:#061b30cb;border:1px solid #a0e2f943;border-radius:18px;font-size:13px}
.ws673 .steer675{display:flex;gap:9px;position:absolute;bottom:max(98px,calc(80px + env(safe-area-inset-bottom)));left:max(14px,env(safe-area-inset-left))}
.ws673 .steer675 button{width:62px;height:62px;display:grid;place-items:center;padding:0;background:linear-gradient(#1a5f78ef,#062438e8);border-radius:20px}
.ws673 .steer675 button.held{color:#072340;background:linear-gradient(#fff6be,#ffca50)}
.ws673 .steer675 svg{width:33px;height:33px;pointer-events:none}
.ws673 .ride675 .aim{cursor:grab}
.ws673 .ride675 .aim:active{cursor:grabbing}
.ws673 .ride675 .hint{top:max(90px,calc(env(safe-area-inset-top) + 76px));bottom:auto;width:max-content;max-width:78vw}
.ws673 .ride675 .action{bottom:max(98px,calc(80px + env(safe-area-inset-bottom)));font-variant-numeric:tabular-nums}
.ws673 .ride675 .action:disabled{color:#effaff;background:#0b3046de}
.ws673 .ride675.touch675 .leave{bottom:auto;top:max(16px,env(safe-area-inset-top));left:auto;right:max(14px,env(safe-area-inset-right))}
.rent673{color:#e2f6ff;line-height:1.45;display:grid;gap:16px}
.rent673 .price{background:#102f4d;border:1px solid #45879988;color:#ffdf86;text-align:center;font-size:18px;padding:13px;border-radius:14px;font-weight:700}
.rent673 .gold{min-height:52px}
.rent673 .payment676{display:grid;gap:8px}
.rent673 .payment676 button{width:100%;overflow-wrap:anywhere}
.rent673 .rider674{overflow-wrap:anywhere;text-align:center;font-size:16px}
.rent673 .timer674{color:#ffde86;font-variant-numeric:tabular-nums;text-align:center}
@media(max-width:650px){.ws673 .cluster{top:max(72px,calc(env(safe-area-inset-top) + 42px));min-width:192px;gap:4px 12px;padding:9px 13px}.ws673 .cluster strong{font-size:14px}.ws673 time{font-size:15px}.ws673 .hint{bottom:26%;width:max-content;max-width:72vw;font-size:12px}.ws673 .open{bottom:28%;font-size:14px;padding:8px 13px}.ws673 .open span{display:block}.ws673 .leave{bottom:118px}.ws673 .action{bottom:113px}}
@media(max-height:680px){.ws673 .hint{bottom:194px}.ws673 .cluster{top:max(10px,env(safe-area-inset-top))}}
@media(max-height:590px){.ws673 .hint{bottom:auto;top:max(96px,calc(env(safe-area-inset-top) + 82px))}}
@media(max-width:650px){
 .ws673 .ride675 .cluster{top:max(12px,env(safe-area-inset-top))}
 .ws673 .ride675.touch675 .cluster{left:max(10px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));transform:none;gap:4px 10px;min-width:0;width:min(60vw,228px)}
 .ws673 .ride675.touch675 .leave{right:max(10px,env(safe-area-inset-right));padding:9px 12px;font-size:14px}
 .ws673 .ride675 .hint{bottom:auto;top:max(91px,calc(env(safe-area-inset-top) + 76px));width:max-content;max-width:85vw}
 .ws673 .ride675 .action{padding:11px 14px;min-height:62px}
}
@media(max-height:475px){
 .ws673 .ride675 .hint{top:max(84px,calc(env(safe-area-inset-top) + 74px));max-width:72vw;font-size:12px;padding:5px 10px}
 .ws673 .ride675 .steer675,.ws673 .ride675 .action{bottom:max(76px,calc(60px + env(safe-area-inset-bottom)))}
}
/* Keep the normal map, quest tracker, wallet, chat and menu available.
   One compact bottom strip leaves the horizon and the HUD clear. */
.ws673 .sail6810:not([hidden]){
 position:absolute;left:50%;bottom:calc(80px + env(safe-area-inset-bottom));
 transform:translateX(-50%);display:flex;gap:7px;align-items:center;
 width:max-content;max-width:calc(100% - 18px);font-variant-numeric:tabular-nums
}
.ws673 .live.sail6810 .cluster,.ws673 .live.sail6810 .leave,.ws673 .live.sail6810 .steer675{
 position:static;transform:none;width:auto;min-width:0;flex:none
}
.ws673 .live.sail6810 .cluster{gap:1px 14px;padding:7px 14px;border-radius:14px}
.ws673 .sail6810 .cluster strong,.ws673 .sail6810 .cluster time{font-size:14px}
.ws673 .live.sail6810 .leave{padding:8px 13px;font-size:14px}
.ws673 .live.sail6810 .hint{top:auto;bottom:calc(100% + 9px);max-width:85vw;width:max-content}
.ws673 .live.sail6810 .steer675 button{height:50px;width:50px}
@media(max-width:700px){
 .ws673 .sail6810:not([hidden]){bottom:calc(72px + env(safe-area-inset-bottom));gap:5px}
 .ws673 .live.sail6810 .cluster{gap:3px;padding:6px 9px;display:flex;flex-direction:column;align-items:center}
 .ws673 .live.sail6810 .cluster strong{display:none}
 .ws673 .live.sail6810 .steer675{gap:5px}
 .ws673 .live.sail6810 .leave{padding:7px 10px}
 .ws673 .live.sail6810 .detail{font-size:11px;white-space:nowrap}
}
@media(max-width:378px){
 .ws673 .live.sail6810 .steer675 button{height:45px;width:44px}
 .ws673 .live.sail6810 .cluster{padding:6px}
 .ws673 .live.sail6810 .leave{padding:7px;font-size:13px;max-width:76px}
}
/* Reuse the same bottom row as the harness. Buttons stay out of the
   player's chat, navigation and camera drag regions. */
#bw .ws673 .live.waterAim140 .action{
 position:static;flex:none;min-width:0;min-height:46px;padding:8px 14px;
 font-size:var(--caption691,15px);border-radius:14px
}
#bw .ws673 .waterAim140 .detail span{white-space:nowrap}
#bw .ws673 .waterAim140 .detail{justify-content:center}
#bw .ws673 .waterAim140 .detail i{display:none}
#bw .ws673 .waterAim140 .cluster{display:flex;align-items:center;min-width:0}
#bw .ws673 .waterAim140 .hint{width:max-content;max-width:min(88vw,520px);white-space:normal}
#bw .ws673 .waterAim140 .cluster strong{display:none}
#bw .ws673>.dot{pointer-events:none;background:transparent;width:26px;height:26px}
#bw .ws673>.dot::after{inset:9px}
#bw:has(.ws673 .live.sail6810:not([hidden])) .camera63{bottom:calc(188px + env(safe-area-inset-bottom))}
@media(max-width:650px){
 #bw.tidy18 .ws673 .live.waterAim140 .action{min-width:54px;max-width:27vw;min-height:var(--tourKey136,46px);padding:6px;font-size:14px}
 #bw.tidy18 .ws673 .live.waterAim140 .hint{max-width:100%}
 #bw.tidy18 .ws673 .live.waterAim140 .cluster{flex-direction:column}
}
`;

// Local +Z points to the bow. A single static batch per custom hull includes
// its fittings and rigging. All display boats share the ocean clock.
function displayBoat688(group,type,paint){
 const b=boatBatch688(),sloop=type==='sloop',cabin=type==='cabin';
 const white=0xfff9ec,pearl=0xd5e4e8,oak=0xc57c44,trim=0x683d30,navy=0x102944,
       chrome=0xd0e5e6,glass=0x123651,foam=0x8ed6de,black=0x202530,gold=0xffb943;
 const rod=(a,c,r,t=chrome,n=6)=>b.tube(...a,...c,r,r,t,n);
 const line=(points,r,col)=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,5)};
 const cushion=(x,y,z,w,h,d,c)=>{
  b.box(x,y,z,w,h,d,c);b.box(x,y+h*.44,z,w*.95,h*.21,d*.97,white)
 };
 const side=[-1,1],stations=[
  [-2.75,.83,.56],[-2.47,1.01,.59],[-1.86,1.06,.605],[-.52,1.1,.635],
  [.56,1.07,.66],[1.43,.96,.72],[2.14,.734,.79],[2.74,.416,.84],[3.18,.048,.88]
 ];
 const rings=stations.map(([z,w,h])=>{
  if(sloop)w*=.93-.17*Math.max(0,-z/2.75);
  const half=s=>[[0,-.43,z],[s*w*.68,-.13,z],[s*w*.90,.055,z],[s*w*(.94+z*.008),.17+.055*(z+3)/6,z],
   [s*w*.968,.25+.11*(z+3)/6,z],[s*w*.996,h-.133,z],[s*w,h-.08,z],[s*w,h,z],
   [s*w*.84,h,z],[s*w*.84,h-.06,z],[0,h-.06,z]];
  return side.map(half)
 });
 const bands=[navy,navy,white,paint,sloop?paint:white,navy,pearl,white,trim,oak];
 for(let i=0;i<rings.length;i++)for(let j=0;j<2;j++){
  const a=rings[i][j],d=rings[i+1]?.[j];
  for(let k=0;k<bands.length;k++){
   if(d)b.panel(a[k],a[k+1],d[k+1],d[k],bands[k]);
   if(!i||!d)b.tri(a[0],a[k],a[k+1],bands[k])
  }
  if(!d||i<3&&!sloop)continue;
  const high=p=>[p[0]*.976,p[1]+(sloop?.33:.167),p[2]];
  rod(high(a[7]),high(d[7]),.019);
  rod(a[7],high(a[7]),.015)
 }
 // Swim step, boarding rungs and bow cleats.
 b.box(0,.255,-2.904,1.39,.092,.366,white);
 for(let i=0;i<3;i++)b.box(0,.307,-3.019+i*.111,1.26,.017,.091,oak);
 for(const s of side){
  b.box(s*.64,.65,-2.23,.039,.042,.22,chrome);
  b.box(s*.36,.867,2.77,.04,.051,.155,chrome);
  for(let i=0;i<3;i++)b.box(s*(1.093-i*.011),.433,-.35+.29*i,.023,.092,.194,glass)
 }
 for(const x of [-.55,-.27])rod([x,.305,-3.045],[x,.018,-3.19],.022);
 for(const h of [.11,.207])rod([-.55,h,-3.195+h*.5],[-.27,h,-3.195+h*.5],.015);
 // Windshield with an inclined front pane, slender polished mullions,
 // segmented side panes and a dark rubber seal.
 function cockpit(depth,width,base,top,cover){
  const at=(s,k,u)=>[s*(width-.12*u),base+(top-base)*u,depth[k]-(k===2?.435:.023)*u];
  for(const s of side){
   for(let k=0;k<2;k++){
    b.panel(at(s,k,0),at(s,k+1,0),at(s,k+1,1),at(s,k,1),k?glass:0x23566a);
    rod(at(s,k,1),at(s,k+1,1),.029);
    rod(at(s,k,0),at(s,k+1,0),.026,navy)
   }
   for(const k of [0,1,2])rod(at(s,k,0),at(s,k,1),.031);
   b.panel(at(s,2,0),at(s,2,1),at(0,2,1),at(0,2,0),glass);
   rod(at(s,2,1),at(0,2,1),.027);
   rod(at(s,2,0),at(0,2,0),.031,navy);
   rod(at(s,2,.79),at(0,2,.79),.009,foam);
   if(cover)b.box(s*width,top+.045,depth[0]+.23,.044,.07,.153,s<0?0xe94238:0x25cb86);
  }
  rod(at(0,2,0),at(0,2,1),.024);
  if(cover){
   const len=depth[2]-depth[0]-.22,z=depth[0]+len*.5-.06;
   b.box(0,top+.044,z,2*width,.104,len,white);b.box(0,top+.11,z,1.38*width,.035,len*.7,paint)
  }
 }
 if(sloop){
  b.box(0,.766,.11,1.37,.37,2.31,white);
  cockpit([-.97,-.12,1.32],.69,.937,1.261,true);
  b.box(0,1.388,-.512,.73,.07,.53,oak);
  for(const s of side){
   cushion(s*.46,.681,-1.75,.33,.168,1.1,pearl);
   rod([0,6.88,.3],[s*.808,.76,.92],.012);
   rod([0,6.88,.3],[s*.693,.626,-2.36],.011);
  }
  rod([0,1.22,.3],[0,7.295,.3],.056,white,10);
  rod([0,2.04,.3],[0,2.08,-2.53],.045);
  rod([0,6.99,.3],[0,.855,3.096],.015);
  rod([0,7.28,.3],[0,7.37,.3],.063,gold);
  b.tri([0,7.25,.3],[0,7.01,.3],[.12,7.17,-.55],paint);
  // Broad curved panels, a horizontal reef band, contrasting luff and battens.
  for(const jib of [false,true]){
   const at=(t,v)=>{
    const w=1-t,outer=jib?2.695:-2.66;
    return [(jib?-.42:.54)*Math.sin(Math.PI*v)*w+.12*v*w, (jib?1.44:2.16)+(jib?5.04:4.74)*t+.18*v*w, .30+(jib?.13:-.12)+outer*w*v]
   };
   const seg=[0,.07,.114,.29,.315,.52,.54,.70,.77,.95,1];
   for(let k=1;k<seg.length;k++)for(let v=0;v<8;v++){
    const m=seg[k-1],n=seg[k],u=v/8,U=(v+1)/8;
    const tint=v===0?navy:k===1||(!jib&&k===8)?paint:k===2||k===9?gold:k===4||k===6?pearl:v%2?white:0xf2f4e7;
    b.panel(at(m,u),at(m,U),at(n,U),at(n,u),tint)
   }
   line([at(0,1),at(1,1)],.013,paint)
  }
 }else{
  if(cabin){
   b.box(0,.888,.055,1.712,.615,2.405,white);
   cockpit([-1.18,-.34,1.343],.898,1.149,1.982,true);
   b.box(0,2.16,-.327,.73,.095,.24,navy);
   b.tube(0,2.17,-.327,0,2.307,-.327,.193,.18,white,12);
   rod([-.476,2.09,-.767],[-.476,2.81,-1.003],.016);
   for(const s of side)for(let i=0;i<4;i++)b.box(s*.862,.943,-.78+i*.42,.023,.139,.31,glass);
   cushion(0,.79,-1.93,1.523,.228,.555,navy)
  }else{
   cockpit([-.58,.064,.856],.913,.652,1.16,false);
   cushion(0,.666,1.488,1.261,.211,1.16,paint);
   b.box(0,.784,1.58,.068,.023,1.04,oak);
   for(const s of side){
    cushion(s*.445,.718,-.56,.556,.201,.551,pearl);
    b.box(s*.445,.878,-.862,.54,.382,.126,paint);
    b.box(s*.445,.987,-.941,.468,.101,.03,white)
   }
   cushion(0,.698,-1.89,1.675,.293,.708,paint);
   b.box(0,.898,-2.231,1.57,.287,.12,navy);
   b.box(0,.809,.264,1.66,.17,.39,navy)
  }
  for(const s of side){
   const x=(s+1)*.237+.017;
   b.box(x,.357,-2.921,.383,.721,.406,black);
   b.box(x,.75,-2.941,.378,.109,.328,navy);
   b.box(x,.56,-3.129,.341,.032,.014,chrome);
   b.box(x,.388,-3.135,.34,.078,.019,paint);
   // Angular waterline accent just below each rub rail.
   b.tri([s*1.096,.35,-.44],[s*1.109,.484,-.44],[s*1.08,.518,.397],paint)
  }
 }
 b.staticMesh(group).castShadow=false
}
export function marinaCraft(scene,signal){
 const family={wake:scene.getObjectByName('Wakeboat'),sail:scene.getObjectByName('Parasail speedboat')};
 const fleet=mooredFleet.map(([type,x,z,face,k,paint])=>{
  const boat=new MarineGroup688();
  if(type==='ski'){
   vehicleBody688(boat,true,signal,paint);
   const wash=boat.getObjectByName('Waterline');if(wash)wash.visible=false
  }else if(family[type]){
   for(const part of family[type].children)if(part.isMesh)boat.add(part.clone(false))
  }else displayBoat688(boat,type,paint);
  boat.name='Marina • moored '+type;boat.position.set(x,.02,z);
  boat.rotation.set(0,face*Math.PI/2,0,'YXZ');boat.scale.setScalar(k);scene.add(boat);
  return boat
 });
 return t=>{
  for(const o of fleet){
   const {x,z}=o.position,a=waterHeight(x-1.8,z,t),b=waterHeight(x+1.8,z,t);
   o.position.y=.28*(a+b)+.44*waterHeight(x,z,t);
   o.rotation.x=Math.sin(o.rotation.y)*Math.atan2(a-b,3.6)*.60;
   o.rotation.z=.016*Math.sin(t*1.13+x+z)
  }
 }
}
export function waterSports673(opts){
 const {scene,root,signal,m,meId,player,others,send,notice,audio,openWin,lock,ready,prefs,relocate}=opts;
 const art=cannonArt673(scene,signal),tour=parasailArt673(scene,signal),tube=tubeArt675(scene,signal),soaked=soaked673(opts);
 const moorings=marinaCraft(scene,signal);
 const div=document.createElement('div'),style=document.createElement('style');style.textContent=css;
 div.className='ws673';div.innerHTML='<button class="gold open" hidden>Water cannon <span></span><kbd></kbd></button><div class="live" hidden><div class="aim"></div><div class="cluster"><strong></strong><time></time><div class="detail"></div></div><div class="dot"></div><div class="steer675" hidden></div><div class="hint"></div><button class="leave">Exit</button><button class="gold action">Fire</button></div>';
 root.append(div);document.head.append(style);
 const get=sel=>div.querySelector(sel);
 const open=get('.open'),live=get('.live'),trigger=get('.action'),leave=get('.leave'),surface=get('.aim'),hint=get('.hint'),detail=get('.detail'),dot=get('.dot');
 // The impact marker is in viewport space, outside the status strip.
 dot.hidden=true;div.append(dot);
 const states={},keys=new Set(),undo=[];
 let local=null,pending=null,pendingAt=0,mount=null,drag=null,flight,orbit=0,pitch=.28,fireAt=0,aimAt=0,lastPad=false,lastBack=false,hitUntil=0,prevUI='',syncAt=0,dirty=false;
 let invitation=null,requested=null,coastUntil=0,ambientAfter=0,tubeAfter=0;
 let tubing=null,lastJump=false,sendAt=0,heldAt=0,sent=0,airPeak=0;
 const pointers=new Map(),steering=get('.steer675');
 function releaseControls(){
  if(pointers.size){
   pointers.clear();
   for(const b of steering.children)b.classList.remove('held')
  }
  keys.clear();drag=null
 }
 const control=(name,dir)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Steer '+name);
  b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"><path d="M14 6L4 16l10 10M4 16h24"/></svg>';
  if(dir===1)b.firstElementChild.style.transform='rotate(180deg)';
  steering.appendChild(b);
  on(b,'pointerdown',e=>{
   if(!isTour(local)||!ready(true)||e.button!==0)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,dir);b.classList.add('held')
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(b,ev,e=>{
   pointers.delete(e.pointerId);
   if(!Array.from(pointers.values()).includes(dir))b.classList.remove('held')
  })
 };
 const seat674=.77;
 function aimPoint(side,angle,range){
  const target=aim673(side,angle,range);
  target.y=sprayPoint673(target.x,target.z).y;
  return target
 }
 const closed=side=>globalThis.BWActivities?.deny(side===0?'parasail':side===3?'tube':'cannon',notice);
 const packet=(op,side,more)=>send({t:'water673',op,side,...more});
 const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal});
 control('left',-1);control('right',1);
 const active=()=>local!=null;
 const close=(manual=false,interrupted=false)=>{
  if(!active())return;
  const side=local;local=null;
  const fail=e=>report737(opts,'water','close',e);
  if(manual)attempt737(()=>packet('leave',side),fail);
  // Finish the input release even if the ride audio or renderer is gone.
  try{
  if(side===3){
   const s=states[3],slot=s?.guest?(s.id===meId?-1:1):0;
   relocate({...tubeBeach,x:tubeBeach.x+slot*.77,yaw:0});
   audio.tube675?.(false,0);
   tubeAfter=roomTime518()+8
  }else if(!side){
   const end=parasailPath673(149.99).rider;
   const s=states[0];
   const slot=s?.guest?(s.id===meId?-1:1):0;
   relocate({x:end.x+slot*seat674*Math.cos(end.yaw),z:end.z,y:0,yaw:0});
   audio.tour674?.(false,0);
   ambientAfter=roomTime518()+8;
  }
  }catch(error){fail(error)}
  // A held stick or radial selection must return to centre before walking.
  attempt737(()=>BWPad.finishWheel((prefs.deadzone||0)/100),fail);
  delete states[side];live.hidden=dot.hidden=true;
  attempt737(releaseControls,fail);attempt737(()=>lock(false),fail);
  notice(interrupted?'Activity interrupted. Please try again.':isTour(side)?'Back on the beach':manual?'Cannon released':'Turn complete')
 };
 function near(){
  if(!ready()||pending!=null||active())return null;
  const side=Math.sign(m.x);
  return Math.abs(m.y-cannonY)<.27&&Math.abs(m.x)>.15&&Math.hypot(m.x-side*2.4,m.z-29)<2.24?side:null
 }
 function invitable(){
  return Array.from(others.values()).filter(a=>a.id&&a.id!==meId&&!a.removed&&!a.view&&!a.ride518&&
   (!a.sea||a.sea==='idle')&&!Object.values(states).some(s=>s.id===a.id||s.guest===a.id))
   .map(a=>({id:a.id,name:a.username||'Player'})).sort((a,b)=>a.name.localeCompare(b.name))
 }
 function clearOffer(sendReply=false){
  const req=invitation,waiting=pending!=null;
  invitation=requested=null;pending=null;
  // Closing with X or gamepad Back releases the dialog before onClose runs.
  // Re-evaluate movement now that this reservation no longer holds input.
  if(waiting&&!active())lock(false);
  if(!req)return;
  req.win?.close();
  if(sendReply)packet(req.host?'cancel':'decline',req.side,{token:req.token})
 }
 function coverGuest(side,guest){
  if(active()||pending!=null||!isTour(side)||!ready()||!guest)return false;
  if(closed(side))return true;
  const name=others.get(guest)?.username;
  if(!name)return false;
  const panel=document.createElement('div');panel.className='rent673';
  panel.innerHTML='<div class="price"></div><div class="rider674"></div><button class="gold" data-primary654></button><button>Cancel</button>';
  panel.querySelector('.price').textContent=label(side)+' · '+price(side)+' tickets total';
  panel.querySelector('.rider674').textContent='Cover both fares for you and '+name+'? No tickets were taken. You only pay if they accept a new invitation within 60 seconds.';
  const [yes,no]=panel.querySelectorAll('button');
  yes.textContent='Invite again · Pay '+price(side)+' tickets';
  const safe=performance.now()+500;
  const win=openWin({title:'Treat a friend',node:panel});
  if(!win)return false;
  no.onclick=()=>win.close();
  yes.onclick=()=>{
   if(performance.now()<safe||!panel.isConnected||yes.disabled)return;
   if(!invitable().some(a=>a.id===guest)){notice('Your friend is no longer available.');return}
   start(side,guest,'gift',false,{button:yes,close:win.close,valid:()=>panel.isConnected&&invitable().some(a=>a.id===guest)})
  };
  return true
 }
 function showOffer(msg){
  const host=msg.op==='invited',side=msg.side,pay=msg.pay,total=price(side);
  if(!isTour(side)||!msg.token||!msg.guest||!(msg.ms>0)||!(host?msg.id===meId:msg.guest===meId))return;
  if(invitation?.token===msg.token)return;
  if(closed(side)){
   packet(host?'cancel':'decline',side,{token:msg.token});
   if(host&&requested?.guest===msg.guest&&pending===side)clearOffer();
   return
  }
  const split=pay==='split',fee=split?total/2:host?total:0;
  const invalid=(!split&&pay!=='gift')||msg.fee!==fee||msg.total!==total;
  if(invalid||active()||invitation||!host&&(pending!=null||!ready()||side===0&&Date.now()<coastUntil)||
   host&&(requested?.guest!==msg.guest||requested.pay!==pay||pending!==side)){
   packet(host?'cancel':'decline',side,{token:msg.token});
   if(invalid&&host){clearOffer();notice('Refresh the game to invite your friend.')}
   return
  }
  const name=host?others.get(msg.guest)?.username||'your friend':String(msg.name||'A friend');
  const req=invitation={host,side,token:msg.token,until:Date.now()+msg.ms};
  pending=side;pendingAt=req.until;
  const panel=document.createElement('div');panel.className='rent673';
  panel.innerHTML='<div class="price"></div><div class="rider674"></div><div class="timer674"></div><div class="payment676"><button class="gold" data-primary654></button><button>Ask them to pay for both</button><button></button></div>';
  panel.querySelector('.price').textContent=split?'Day pass first · '+fee+' each':host?'Day pass first · '+fee+' for both':'Gift ride · Free for you';
  panel.querySelector('.rider674').textContent=host?
   'Waiting for '+name+' to join. You only pay if they accept.':
   name+' invited you '+(side===3?'to ride the InnerTube.':'to parasail.')+
   (split?' The total is '+total+' tickets. You each pay '+fee+' tickets when you join.':' '+name+' pays all '+total+' tickets.')+
   ' Join now for a 2 min 30 sec ride.';
  req.timer=panel.querySelector('.timer674');
  req.timer.textContent=Math.ceil(msg.ms/1000)+'s left';
  const [yes,ask,no]=panel.querySelectorAll('button');
  yes.textContent=fee?'Join · Pay '+fee+' tickets':'Join for free';
  no.textContent=host?'Cancel invitation':'Decline';
  if(host)yes.remove();
  if(host||!split)ask.remove();
  no.onclick=()=>{if(invitation===req)clearOffer(true)};
  const safeAt=performance.now()+500;
  ask.onclick=()=>{
   if(invitation!==req||performance.now()<safeAt||host||!split)return;
   if(closed(side))return clearOffer(true);
   clearOffer();packet('decline',side,{token:req.token,requestGift:true})
  };
  yes.onclick=protect737(async()=>{
   if(invitation!==req||performance.now()<safeAt||host||yes.disabled)return;
   if(split){
    const valid=()=>invitation===req&&!signal.aborted&&Date.now()<req.until;
    if(!await window.bwFare38(side===3?'tube_split':'parasail_split',fee,label(side)+' share',notice,{button:yes,valid})||!valid())return
   }
   if(closed(side))return clearOffer(true);
   if(Date.now()>=req.until||side===0&&Date.now()<coastUntil)return clearOffer(true);
   const {token}=req;clearOffer();
   if(!ready()||active()){packet('decline',side,{token});return}
   pending=side;pendingAt=Date.now();
   if(!packet('accept',side,{token,pay,fee})){pending=null;notice('Reconnect to join your friend.');return}
   notice('Getting the boat ready…')
  },failedRequest737);
  req.win=openWin({title:side===3?'InnerTube for two':'Tandem parasailing',node:panel,onClose:()=>{if(invitation===req)clearOffer(true)}});
  if(!req.win)clearOffer(true)
 }
 function failedRequest737(error){
  report737(opts,'water','request',error);
  if(signal.aborted||active())return;
  clearOffer();notice('Could not start this ride. Please try again.')
 }
 const start=protect737(start737,failedRequest737);
 async function start737(side,guest=null,pay=null,trial46=false,fare=null){
  if(guest&&pay!=='split'&&pay!=='gift')return;
  if(pending!=null||active())return;
  // A synced turn may already be paid. Rejoin it even after closing.
  const current=states[side];
  if(!(current?.id===meId&&current.until>Date.now())&&closed(side))return;
  if(!side&&Date.now()<coastUntil){notice('After firing, wait '+Math.ceil((coastUntil-Date.now())/1000)+'s to parasail.');return}
  if(!(current?.id===meId&&current.until>Date.now())){
   const split=guest&&pay==='split',fee=isTour(side)?price(side)/(split?2:1):10;
   const kind=(side===3?'tube':side===0?'parasail':'cannon')+(split?'_split':'');
   const valid=()=>!signal.aborted&&pending==null&&!active()&&fare?.valid();
   if(!valid())return;
   if(trial46){
    if(side!==0||guest||!await window.BWAdventure46?.fare(3,notice))return
   }else if(!await window.bwFare38(kind,fee,(isTour(side)?label(side):'Water cannon')+(split?' share':''),notice,{button:fare.button,valid}))return;
   if(!valid())return;
   fare.close();
   if(!ready())return
  }else fare?.close();
  pending=side;pendingAt=Date.now();
  if(guest){
   const fee=pay==='split'?price(side)/2:price(side);
   requested={guest,pay};
   if(!packet('invite',side,{guest,pay,fee})){clearOffer();notice('Reconnect to send an invitation.');return}
   notice('Sending invitation…');return
  }
  if(!packet('buy',side)){pending=null;notice('Reconnect to the Boardwalk to book this ride.');return}
  notice(isTour(side)?'Checking boat availability…':'Checking your tickets…')
 }
 function ask(){
  const side=near();
  if(!side)return false;
  const s=states[side];
  if(s&&s.until>Date.now()){
   if(s.id===meId)start(side);else notice('Cannon in use · '+Math.ceil((s.until-Date.now())/1000)+'s left');
   return true
  }
  if(closed(side))return true;
  const panel=document.createElement('div');panel.className='rent673';
  panel.innerHTML='<div class="price">10 · Day pass first · 6 bursts · 30 seconds</div><div>Turn a full circle and spray up to '+throw673+' m. Mini-games and quest conversations are protected. A hit gives 30 seconds of immunity.</div><div>One turn per minute. Wait 20 seconds after firing to parasail.</div><button class="gold" data-primary654>Pay 10 Tickets · Start</button><button>Cancel</button>';
  const win=openWin({title:'Water cannon',node:panel});
  if(!win)return false;
  const [yes,no]=panel.querySelectorAll('button');
  yes.onclick=()=>{if(!panel.isConnected||yes.disabled)return;start(side,null,null,false,{button:yes,close:win.close,valid:()=>panel.isConnected})};
  no.onclick=()=>win.close();
  return true
 }
 function enter(s){
  if(active()||s.until<=Date.now())return;
  local=s.side;lastYaw140=lastPitch140=null;
  orbit=0;pitch=local===3?.23:.28;hitUntil=0;aimAt=0;fireAt=0;airPeak=0;dirty=false;prevUI='';
  sendAt=heldAt=sent=0;releaseControls();
  live.hidden=false;trigger.hidden=local===0;dot.hidden=isTour(local);open.hidden=steering.hidden=true;
  live.classList.toggle('ride675',isTour(local));
  live.classList.toggle('sail6810',local!==3);
  live.classList.toggle('waterAim140',!isTour(local));
  surface.hidden=local!==3;
  get('strong').textContent=s.guest?(local===3?'InnerTube duo':'Tandem flight'):label(local);
  entry673.copy(player.pivot.position);lock(true);document.activeElement?.blur?.();
  if(local===3){
   relocate({...tubeBeach});
   audio.tube675?.(true,ageOf(s,Date.now()));
   detail.textContent='Boarding the tube';leave.textContent='End ride';
  }else if(local===0){
   const a=parasailPath673(0).rider;
   relocate({x:a.x,z:a.z,y:0,yaw:Math.PI-a.yaw});
   audio.tour674?.(true,ageOf(s,Date.now()));
   detail.textContent='Fitting harness';leave.textContent='End tour';
  }else{
   detail.innerHTML='<span></span>'+('<i></i>'.repeat(6));leave.textContent='Exit';
   s.target=aimPoint(local,Math.atan2(s.target.z-29,local*s.target.x-2.4),Math.hypot(s.target.z-29,local*s.target.x-2.4));
   opts.align140?.(Math.atan2(s.target.x-2.4*local,29-s.target.z),cannonPitch140(s.target.range))
  }
 }
 function receive(msg){
  const {op,side,id,x,z,ms}=msg;
  if(op==='error'){
   if(invitation&&msg.token&&msg.token!==invitation.token)return;
   const gift=msg.code==='gift'&&invitation?.host&&requested?.guest===msg.guest&&requested.pay==='split'&&pending===side;
   clearOffer();
   if(gift&&coverGuest(side,msg.guest))return;
   notice(msg.message);return
  }
  if(op==='invited'||op==='offer'){showOffer(msg);return}
  if(![-1,0,1,3].includes(side))return;
  if(isTour(side)&&(op==='steer'||op==='jump')){
   const s=states[side];
   if(s&&msg.steering&&(!id||s.id===id||s.guest===id))s.steering=msg.steering;
   return
  }
  if(op==='solo'&&isTour(side)&&id&&ms>0){
   const old=states[side],seat=old?.guest===id?1:-1;
   if(local===side&&msg.exited===meId)close();
   else if(local===side&&id===meId){
    get('strong').textContent=label(side);prevUI='';
    notice('Your friend returned to shore. Enjoy the rest of the ride!')
   }
   states[side]={side,id,until:Date.now()+ms,seat,soloAt:Date.now(),steering:msg.steering||old?.steering};
   return
  }
  if(op==='end'){
   if(local===side)close();
   if(!side)ambientAfter=roomTime518()+8;
   if(side===3)tubeAfter=roomTime518()+8;
   delete states[side];return
  }
  if(op==='aim'){
   if(states[side]?.id===id&&inside673(side,x,z)&&local!==side)states[side].target=sprayPoint673(x,z);
   return
  }
  if(!['state','start','burst'].includes(op)||!Number.isFinite(ms)||!id)return;
  const now=Date.now(),old=states[side],mine=id===meId||isTour(side)&&msg.guest===meId;
  if(op==='burst'&&mine)coastUntil=now+20000;
  const target=old&&local===side?old.target:isTour(side)?null:sprayPoint673(x,z);
  const s=states[side]={side,id,guest:msg.guest||null,left:msg.left,until:now+ms,occupied:true,steering:msg.steering||old?.steering,target};
  if(mine&&(op==='start'||op==='state'&&(pending===side||isTour(side)&&!active()))){
   clearOffer();enter(s);
   if(op==='start'){
    if(Number.isInteger(msg.tickets))notice(msg.tickets.toLocaleString()+' tickets left');
    refresh737(opts,'water')
   }
  }
  if(op==='burst'){
   const q=sprayPoint673(x,z),ear=(a,b)=>Math.max(0,1-Math.hypot(m.x-a,m.z-b)/30);
   art.burst(side,q);audio.water673?.(false,Math.max(ear(2.4*side,29),ear(x,z)*.56));
   setTimeout(protect737(()=>{
    if(signal.aborted)return;
    let struck=false;
    for(const h of msg.hits||[]){
     if(h.id===meId&&opts.safe676?.())continue;
     if(soaked.hit(h)){
      const point=sprayPoint673(h.x,h.z);
      struck=true;point.y+=.27;art.splash(point)
     }
    }
    if(struck){
     audio.water673?.(true,mine?.80:ear(x,z));
     if(mine)hitUntil=Date.now()+640
    }
   },e=>report737(opts,'water','burst',e)),140)
  }
 }
 function jumpDelay(s,now){
  const age=ageOf(s,now),previous=motion(s,age).jumpAt;
  return Math.max(0,16-age,1.65-age+previous,(fireAt-now)/1000)
 }
 function jump(){
  if(local!==3||!ready(true))return;
  const s=states[3],now=Date.now();
  if(jumpDelay(s,now)>0||ageOf(s,now)>127)return;
  if(packet('jump',3))fireAt=now+320
 }
 function sendTurn(raw,now){
  if(now<sendAt)return;
  const input=Math.round(clamp(raw,-1,1)*50)/50;
  if(input===sent&&(!input||now<heldAt))return;
  if(!packet('steer',local,{input}))return;
  sent=input;heldAt=now+200;sendAt=now+84;
  // Predict the local rider only. Every authoritative snapshot replaces
  // this prediction and includes the other rider's independently held axis.
  const s=states[local],age=ageOf(s,now);
  if(!s.steering)return;
  const predicted=motion(s,age),host=s.id===meId;
  predicted[host?'host':'guest']=input;
  predicted[host?'ha':'ga']=age+.55;
  s.steering=predicted
 }
 function fire(){
  if(local===3)return jump();
  if(!local||!ready(true)||Date.now()<fireAt)return;
  const s=states[local];if(!s||s.left<1||s.until<=Date.now())return;
  const {x,z}=s.target;
  const crowd=soaked.targets(local).filter(a=>Math.hypot(x-a.x,z-a.z)<=2.35).slice(0,10).map(a=>[a.slot,a.x,a.z]);
  if(packet('fire',local,{x,z,crowd}))fireAt=Date.now()+1220
 }
 function steer(dx,dy){
  if(!active()||!ready(true))return;
  if(local===0)return;
  if(isTour(local)){orbit-=dx;pitch=clamp(pitch+dy*.65,-.09,.92);return}
  opts.pan140?.(dx,dy*.34)
 }
 const normal140=()=>active()&&local!==3;
 let lastYaw140,lastPitch140;
 const projected=new Vector3();
 function target140(yaw,angle){
  if(!active()||isTour(local)||!ready(true))return;
  if(yaw===lastYaw140&&lastPitch140===angle)return;
  lastYaw140=yaw;lastPitch140=angle;
  const s=states[local],q=fromView140(local,yaw,angle);
  if(Math.hypot(q.x-s.target.x,q.z-s.target.z)<.001)return;
  q.y=sprayPoint673(q.x,q.z).y;
  s.target=q;dirty=true
 }
 function project140(cam){
  if(!normal140())return;
  art.view?.(cam,local||null);
  if(!local)return;
  const q=states[local].target;
  projected.set(q.x,q.y,q.z).project(cam);
  const x=(projected.x+1)*50,y=(1-projected.y)*50;
  dot.hidden=!(projected.z>=-1&&projected.z<=1&&x>=4&&x<=96&&y>=6&&y<=92);
  if(!dot.hidden){dot.style.left=x+'%';dot.style.top=y+'%'}
 }
 on(open,'click',ask);
 on(leave,'click',()=>close(true));on(trigger,'click',fire);
 // A second thumb while steering does not produce a synthetic click.
 // Release inside the button to end the trip. A cancelled drag does nothing.
 on(leave,'pointerup',e=>{
  if(e.pointerType!=='touch'||e.isPrimary||leave.disabled||!active())return;
  const b=leave.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)return;
  e.preventDefault();e.stopPropagation();close(true)
 });
 // A touch that ends a pan can suppress the next synthetic click on iOS.
 // Fire at contact, with fireAt deduplicating the subsequent click.
 on(trigger,'pointerdown',e=>{
  if(e.pointerType==='touch'&&!trigger.disabled){e.preventDefault();fire()}
 });
 // A left click fires. A drag remains exclusively the ordinary orbit
 // gesture, including when it ends back at the original pixel.
 if(opts.canvas){
  let tap;
  on(opts.canvas,'pointerdown',e=>{
   tap=normal140()&&local&&e.button===0&&e.pointerType==='mouse'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
  });
  on(opts.canvas,'pointermove',e=>{
   if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>5)tap=null
  });
  on(opts.canvas,'pointercancel',()=>{tap=null});
  on(opts.canvas,'pointerup',e=>{
   if(tap&&e.pointerId===tap.id&&normal140()&&local)fire();
   tap=null
  })
 }
 on(surface,'pointerdown',e=>{
  if(!active()||e.button!==0)return;
  e.preventDefault();surface.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 on(surface,'pointermove',e=>{
  if(!active()||e.pointerType!=='mouse'&&drag?.id!==e.pointerId)return;
  const dx=drag?e.clientX-drag.x:e.movementX,dy=drag?e.clientY-drag.y:e.movementY;
  if(drag){drag.x=e.clientX;drag.y=e.clientY}
  const gain=e.pointerType==='mouse'?.0032*(.5+prefs.mouse/100):.0058*(.5+prefs.touch/100);
  if(Math.abs(dx)+Math.abs(dy)<180)steer(dx*gain,dy*gain)
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(surface,ev,()=>{drag=null});
 on(window,'blur',releaseControls);
 on(window,'keyup',e=>keys.delete(e.code));
 on(window,'keydown',e=>{
  if(!active()||!ready(true)||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(!['Space','Escape','KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='Escape')close(true);else if(e.code==='Space')fire();else keys.add(e.code)
 });
 function update(dt){
  const now=Date.now();
  soaked.tick();
  if(syncAt===0&&packet('sync',0))syncAt=now;
  if(invitation&&closed(invitation.side))clearOffer(true);
  if(invitation){
   const seconds=Math.ceil((invitation.until-now)/1000);
   if(seconds<=0){clearOffer(true);notice('Invitation expired.')}
   else if(invitation.seconds!==seconds){invitation.seconds=seconds;invitation.timer.textContent=seconds+'s left'}
  }
  if(pending!=null&&now-pendingAt>15500){clearOffer();notice('Connection interrupted. Check your booking.');packet('sync',0)}
  for(const s of Object.values(states))if(s.until<=now){
   if(s.side===local)close();else delete states[s.side];
   if(s.side===3)tubeAfter=roomTime518()+8;
   if(!s.side)ambientAfter=roomTime518()+8
  }
  const pad=BWPad.current(),gp=BWPad.mode()==='pad',touch=BWPad.mode()==='touch'||!gp&&matchMedia('(pointer:coarse)').matches;
  const pressed=!!pad&&BWPad.pressed('jump',pad),padJump=!!pad&&BWPad.pressed('jump',pad),back=!!pad&&BWPad.pressed('back',pad);
  mount=near();open.hidden=!mount;
  if(mount){
   const s=states[mount],ui=(s?s.id===meId?'Resume':'In use':'10 tickets')+'|'+(gp?BWPad.prompt('interact'):touch?'':'E');
   if(ui!==prevUI){
    prevUI=ui;const [price,key]=ui.split('|');
    open.querySelector('span').textContent=price;
    const k=open.querySelector('kbd');k.hidden=!key;k.textContent=key
   }
  }
  if(active()&&ready(true)){
   const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b));
   const axis=i=>{const v=pad?.axes?.[i]||0,d=prefs.deadzone/100;return Math.abs(v)>d?Math.sign(v)*(Math.abs(v)-d)/(1-d):0};
   const turn=key('D','Right')-key('A','Left');
   const dx=local===3?axis(2):turn,dy=key('S','Down')-key('W','Up')+(local===3?axis(3):0);
   if(isTour(local)){
    let input=turn+axis(0);
    for(const direction of pointers.values())input+=direction;
    sendTurn(input,now)
   }
   if(dx||dy)steer(dx*dt*1.33,dy*dt*1.36);
   if(dirty&&!isTour(local)&&now>=aimAt){
    const t=states[local].target;
    if(packet('aim',local,{x:t.x,z:t.z})){aimAt=now+75;dirty=false}
   }
   if(back&&!lastBack)close(true);
   else if(local===3&&padJump&&!lastJump)jump();
   else if(!isTour(local)&&pressed&&!lastPad)fire()
  }else releaseControls();
  lastBack=back;lastPad=pressed;lastJump=padJump;
  if(active()){
   const s=states[local],left=Math.ceil((s.until-now)/1000),time=Math.floor(left/60)+':'+('0'+left%60).slice(-2);
   const onTrip=isTour(local),onTube=local===3,phase=onTube?tubing?.phase:flight?.phase;
   const wait=onTube?Math.ceil(jumpDelay(s,now)*10):0,returning=onTube&&ageOf(s,now)>127;
   const ui=[time,gp&&pad?.id,BWPad.revision,gp,touch,onTrip?0:Math.round(s.target.range),s.left,now<fireAt,now<hitUntil,phase,wait,returning,!!s.guest].join('|');
   if(ui!==prevUI){
    prevUI=ui;get('time').textContent=time;
    const backKey=gp?BWPad.prompt('back'):touch?'':'Esc';
    live.classList.toggle('touch675',touch);
    leave.textContent=(onTrip?(s.guest?'Leave':'End')+(onTube?' ride':' tour'):'Exit')+(backKey?' · '+backKey:'');
    steering.hidden=!onTrip||!touch;
    hint.hidden=onTrip?left<(onTube?131:141):left<24;
    hint.textContent=!onTrip?(gp?'Right stick to aim · '+BWPad.prompt('jump',pad)+' to fire':touch?'Drag to aim · Look up for range · Tap Fire':'Drag or WASD to aim · Click or Space to fire'):
     !local?(gp?'Left stick to steer · Right stick to look':touch?'Hold arrows to steer · Drag to look · Pinch to zoom':'A / D to steer · Drag to look · Scroll to zoom'):
     gp?'Left stick to steer · Right stick to look around':touch?'Hold arrows to steer · Drag to look around':'A / D to steer · Mouse to look around';
    if(!onTrip){
     trigger.textContent=s.left===0?'Empty':now<fireAt?'Refilling':'Fire'+(gp?' · '+BWPad.prompt('jump',pad):'');
     trigger.disabled=s.left===0||now<fireAt;
     detail.querySelector('span').textContent=Math.round(s.target.range)+' m · '+s.left+' / 6';
     detail.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('empty',i>=s.left));
     dot.classList.toggle('hit',hitUntil>now)
    }else{
     detail.textContent=phase||(onTube?'Boarding the tube':'Fitting harness');
     if(onTube){
      trigger.disabled=returning||wait>0;
      trigger.hidden=returning||ageOf(s,now)<15;
      trigger.textContent=returning?'Landing':wait?'Jump '+(wait*.1).toFixed(1)+'s':'Jump'+(gp?' · '+BWPad.prompt('jump'):touch?'':' · Space')
     }
    }
   }
  }
  // Independent room-clock phases keep both attractions visible. Each
  // paid booking takes over only its own boat and seats immediately.
  const clock=roomTime518();
  moorings(clock%86400);
  function excursion(side,phase,after){
   const ride=states[side],ambient=!ride&&clock>=after&&phase<150;
   const age=ride?ageOf(ride,now):ambient?phase:-1;
   const amplitude=side===3?.86:.59;
   const frame=ride?motion(ride,age):{age,u:amplitude*Math.sin(.38*age),v:amplitude*.38*Math.cos(.38*age),jumpAt:-10};
   frame.ambient=ambient;frame.duo=!!ride?.guest;frame.active=age>=0&&age<150;
   frame.seat=frame.duo?-1:ride?.soloAt?ride.seat*(1-clamp((now-ride.soloAt)/570,0,1))**2:0;
   return frame
  }
  const sail=excursion(0,clock%176,ambientAfter);
  flight=parasailPath673(sail.age,sail.u,sail.v);
  flight.ambient=sail.ambient;flight.duo=sail.duo;flight.seat=sail.seat*seat674*flight.seatScale;
  const rush=excursion(3,(clock+38)%167,tubeAfter);
  if(rush.ambient){
   rush.jumpU=.5;
   const period=Math.PI/.38,edge=Math.asin(.5/.86)/.38;
   for(const phase of [edge,period-edge]){
    const hit=phase+Math.floor((Math.min(127,rush.age)-phase)/period)*period;
    if(hit>=16&&hit>rush.jumpAt){
     rush.jumpAt=hit;rush.jumpU=.86*Math.sin(.38*hit);rush.jumpV=.86*.38*Math.cos(.38*hit)
    }
   }
  }
  tubing=tube.tick(dt,rush);
  if(local===3&&tubing){
   const air=tubing.air||0;
   if(air>.07){
    if(!airPeak)audio.tubeJump675?.();
    airPeak=Math.max(airPeak,air)
   }else if(airPeak){
    audio.tubeSplash675?.(airPeak);airPeak=0
   }
  }
  tour.tick(dt,flight);art.tick(dt,states)
 }
 // Where the operator stands behind the pivoting gun, and which way.
 function gunner14({side,target:t}){
  const dx=t.x-2.4*side,dz=t.z-29,d=Math.hypot(dx,dz),u=d>.0001?dx/d:side,v=d>.0001?dz/d:0;
  return {side,at:[2.4*side-.93*u,29-.93*v],yaw:Math.atan2(dx,dz)}
 }
 function pose(a){
  const data=a.model?.group?.userData;if(!data)return;
  delete data.mount673;
  for(const s of Object.values(states))if((s.id===a.id||s.guest===a.id)&&(s.side!==0||flight?.active)){
   if(s.side===3&&tubing){
    data.mount673=tube.mount(tubing,a.id===s.guest);break
   }
   data.mount673=s.side?gunner14(s):{side:0,lift:flight.inflate,bank:flight.rider.bank,land:flight.land,leg:flight.leg};
   break
  }
 }
 // Someone already standing by the launch walks to the mark. A booking
 // from farther away still starts there.
 const entry673=player.pivot.position.clone();
 function easeIn673(p,from,yaw,age,mine){
  if(mine)from=entry673;
  if(!(age>=0&&age<.7)||Math.hypot(p.position.x-from.x,p.position.z-from.z)>3.6)return;
  const u=age/.7,k=1-u*u*(3-2*u);
  p.position.lerp(from,k);
  p.rotation.y+=Math.atan2(Math.sin(yaw-p.rotation.y),Math.cos(yaw-p.rotation.y))*k
 }
 function place(cam,inside,radius){
  if(inside)return false;
  for(const s of Object.values(states))for(const id of (s.guest?[s.id,s.guest]:[s.id])){
   const a=id===meId?player:others.get(id);
   if(!a||a.removed||a.punchRecoil669||!s.side&&!flight?.active)continue;
   // Restoring a quaternion can re-express XYZ yaw using π on X and Z.
   // Ordinary locomotion only updates Y, so preserve the exact Euler frame.
   const p=a.pivot,old=p.position.clone(),rotation=p.rotation.clone(),vis=p.visible,shadow=a.spot.visible;
   undo.push(()=>{p.position.copy(old);p.rotation.copy(rotation);p.visible=vis;a.spot.visible=shadow});
   p.visible=true;
   if(s.side===3){
    tube.place(tubing,p,id===s.guest);a.spot.visible=false;easeIn673(p,old,rotation.y,tubing.age,id===meId);
    if(local===3&&id===meId)tube.camera(tubing,cam,orbit,pitch)
   }else if(!s.side){
    const r=flight.rider;
    const off=id===s.id?flight.seat:-flight.seat,span=off*Math.cos(r.bank);
    p.position.set(r.x+span*Math.cos(r.yaw),r.y+off*Math.sin(r.bank),r.z-span*Math.sin(r.yaw));
    p.rotation.set(0,r.yaw,r.bank,'YXZ');a.spot.visible=false;easeIn673(p,old,rotation.y,ageOf(s,Date.now()),id===meId);
   }else{
    const {side,target:t}=s,dx=t.x-2.4*side,dz=t.z-29,d=Math.hypot(dx,dz);
    const u=d>.0001?dx/d:side,v=d>.0001?dz/d:0;
    // Walk up to the grips first. The gun answers from the first frame.
    if(!a.stage14||a.stage14.there){p.position.set(2.4*side-.93*u,cannonY,29-.93*v);p.rotation.set(0,Math.atan2(dx,dz),0)}
   }
  }
  if(!normal140())art.view?.(cam,null);return active()
 }
 function restore(){unwind737(undo,opts,'water')}
 function recover737(){
  if(active())close(true,true);
  else if(invitation||pending!=null){clearOffer();notice('Activity interrupted. Please try again.')}
 }
 on(signal,'abort',()=>{if(local===0)audio.tour674?.(false,0);if(local===3)audio.tube675?.(false,0);restore();div.remove();style.remove()});
 return {leaveForGolf(){if(pending!=null)return false;if(active())close(true);return !active()},recover737,update,receive,pose,place,restore,ask,active,normal140,target140,project140,flying:()=>isTour(local),reset:()=>{syncAt=0;if(invitation||requested)clearOffer()},invitable,inviteTour:(guest,side,pay,fare)=>isTour(side)&&start(side,guest,pay,false,fare),parasailing:()=>local===0,bookTour:(side=0,trial46=false,fare)=>isTour(side)&&start(side,null,null,trial46,fare),busy:()=>pending!=null||active()}
}
