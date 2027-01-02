import {bindLook140} from './booth-look140.js';
import {court737} from './activity-recovery737.js';
// Ring Toss ends on the second miss or ninth throw. Other games last five throws. Account tickets are
// settled separately by onFinish, never by the local animation or score.
import {makeStage,stack} from './fair-stage.js?v=0728212e06';
import {bull,tank as bath} from './dunk.js';
import {playPop} from './pop-game.js';
import {playLaser517} from './laser517.js?v=laser517';
import {shotFor,ringShot,ringContact,dropRing,arc} from './throws.js?v=dda5d428';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rims=[0,-.51,.44,-.37,.57],ringHeight=.684;
const names={rings:'Ring Toss',cans:'Can Knockdown',hoops:'Hoop Shot',dunk:'Dunk Tank'};
const tiers={rings:[1,4,8],cans:[3,6,10],hoops:[2,6,8],dunk:[1,3,5]};
const rules={rings:'Gold scores once · Two misses end it · All 9 for +15.',cans:'Aim low. Knock down 10 cans for three stars.',hoops:'Lead the moving basket. Each shot is worth 2.',dunk:'Lead the swaying sight. Release in gold.'};
const prizes={cans:'5 / 10 / 15',hoops:'7 / 15 / 22',rings:'10 / 20 / 30',dunk:'10'};
// The bullseye in the booth's target frame, in whole micrometres like the other games.
const eye79=[Math.round(bull.x*1e6),Math.round((bull.y-1.045)*1e6)],plane79=bull.z+1.24+.02;
const mesh79=bath.right+.06;
// The rim sweeps every 20, 17 or 14 s, depending on range. The server repeats this calculation using
// the recorded release time, including a 180 ms wind-up and 600 ms flight.
const travelMs=780;
export const hoopX=(ms,line=0)=>Math.round(570*Math.sin(ms*Math.PI/(10000-1500*line)))/1000;
// Match bw_score's integer hit planes. Convert back to metres only for drawing.
const rimX=rims.map(v=>Math.round(v*1e6));
const canXY=stack.map(row=>row.map(v=>Math.round(v*1e6)));
export function judge(id,n,{x,y,p,ms},standing,offset,line=0,goldUsed=false){
 const a=Math.round(x*1e4)*100-Math.round(offset*1000)*1000;
 const Y=Math.round(y*1e4)*100,P=Math.round(p*1e4)-5000;
 if(id==='dunk'){
  // line is the bullseye size here. A late or early release lifts or drops the ball.
  const b=Y+P*130,R=Math.round(bull.radii[line]*1e6)+30000,d2=(a-eye79[0])**2+(b-eye79[1])**2;
  const points=d2<=R*R?1:0,cage=!points&&x<mesh79;
  const kind=points?'hit':cage?'cage':d2<=(R+120000)**2?'near':P<-2600?'weak':'miss';
  return {x,y:clamp(b/1e6,-.7,2.1),z:cage?bath.front+1.24+.11:plane79+(points?.09:0),points,kind}
 }
 if(id==='hoops'){
  const b=-P*(165+55*line);
  const centre=Number.isInteger(ms)?Math.round(hoopX(ms+travelMs,line)*1e6):rimX[n];
  return {x,y:1.65,z:b/1e6,u:centre/1e6+offset,points:(a-centre)**2+b*b<=142000**2?(line?3:2):0}
 }
 if(id==='rings'){
  const b=Y-P*(132+33*line);
  const i=clamp(Math.round(a/540000),-1,1),j=clamp(Math.round(b/550000),-1,1);
  const points=(a-540000*i)**2+(b-550000*j)**2<=106000**2?(i||j?1:3):0;
  const spent=goldUsed&&points===3;
  return {x,y:ringHeight,z:b/1e6,u:i*.54+offset,v:j*.55,points:spent?0:points,spent}
 }
 const b=Y+P*(160+40*line),fall=[];
 let up=0,hits=0;
 for(let i=0;i<standing.length;i++)if(standing[i])up|=1<<i;
 if(!up)up=63;
 canXY.forEach(([cx,cy],i)=>{
  if((up&(1<<i))&&(a-cx)**2+(b-cy)**2<=(300000-35000*line)**2)hits|=1<<i
 });
 // Each upper can depends on both supports. Carry the collapse through
 // the entire pyramid, then count and animate only previously upright cans.
 if(hits&3)hits|=8;
 if(hits&6)hits|=16;
 if(hits&24)hits|=32;
 hits&=up;
 for(let i=0;i<canXY.length;i++)if(hits&(1<<i))fall.push(i);
 return {x,y:b/1e6,z:.171,fall,points:fall.length}
}
// 5.17.1: the player picks the line before a round. What each challenge asks for, as the server judges it.
const goals={cans:['Drop 12 cans','Drop 15 cans'],hoops:['Sink 5 threes','Sink 5 threes'],rings:['Land 7 rings','Land 8 rings']};
const css=`
:host{position:absolute;inset:0;user-select:none;-webkit-user-select:none;touch-action:none;pointer-events:auto;font:600 16px/1.3 Arial,sans-serif;color:#fff;display:block;overflow:hidden;outline:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{position:absolute;inset:0;overflow:hidden;container-type:size;--top:max(10px,env(safe-area-inset-top,0px));--bottom:max(15px,env(safe-area-inset-bottom,0px));--panel:linear-gradient(155deg,#143c54f5,#061f36f5)}
#stage{position:absolute;inset:0;touch-action:none;cursor:crosshair;outline:none}
header,footer,#tip{position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;width:min(96%,570px);display:flex;align-items:center;background:var(--panel);border-radius:20px;border:1px solid #fff3ce66;box-shadow:0 6px 20px #04223f3d}
header{top:var(--top);padding:10px 14px 10px 18px;gap:20px}
h1,h2,p{margin:0}
header div:first-child{flex:1}
small{display:block;color:#ffdd94;font:800 12px/1.4 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase}
h1,h2{font:800 clamp(17px,5cqw,28px)/1.15 Georgia,serif;letter-spacing:-.02em}
aside{display:flex;align-items:center;gap:16px}
aside div{text-align:center;font-weight:800;font-size:24px;font-variant-numeric:tabular-nums;white-space:nowrap}
aside div+div{padding-left:16px;border-left:1px solid #abc6d554}
button{border:0;color:#11283c;background:linear-gradient(170deg,#ffe39a,#ffbe44);font:800 17px/1.1 Arial,sans-serif;border-radius:13px;min-height:46px;touch-action:none;cursor:pointer;pointer-events:auto;box-shadow:0 4px 0 #cb7c21,inset 0 2px 0 #ffe6a8}
button:hover{filter:brightness(1.07)}
button:focus-visible{outline:3px solid white;outline-offset:3px}
button:active,#throw.held{transform:translateY(2px);box-shadow:0 2px 0 #b46719,inset 0 2px 0 #ffb63f}
button:disabled{filter:saturate(.5);opacity:.8}
#close{width:46px;min-width:46px;box-shadow:none;background:#062039;color:white;border:1px solid #6b97ac;display:grid;place-items:center;border-radius:50%}
#aim{position:absolute;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 1px 2px #112840c9,inset 0 0 1px 1px #112840c9;width:27px;height:27px;border-radius:50%;pointer-events:none;display:grid;place-items:center}
#aim:after{content:"";border-radius:50%;width:4px;height:4px;background:#ffda65;box-shadow:0 0 0 1px #162437}
.rings #stage{cursor:default}
.rings.tracking #stage,.rings.tracking #throw.held{cursor:none}
.rings #aim{border-color:#fffce8;width:clamp(22px,3.5cqh,32px);height:clamp(22px,3.5cqh,32px)}
.rings #aim:after{width:6px;height:6px;background:#ffdb52}
#tip{top:calc(var(--top) + 84px);width:max-content;max-width:94%;padding:8px 17px;font-size:clamp(14px,3.65cqw,18px);text-align:center}
#tip.good{color:#ffe27b;background:#014d45}
#note{margin-top:2px;font-size:14px;color:#c0dfeb}
#stars{display:flex;gap:6px;justify-content:center;margin:12px auto 6px}
#stars svg{width:38px;height:38px;fill:#294a67;stroke:#567a92}
#stars svg.won{fill:#ffce57;stroke:#fff1a6}
#result{font-size:16px;color:#e0ebf3}
footer{bottom:var(--bottom);flex-direction:column;padding:12px 18px 16px;gap:10px}
footer p{font-size:clamp(15px,3.7cqw,18px);text-align:center;text-wrap:balance}
#bar{display:flex;gap:8px;align-items:center;justify-content:center;width:100%}
#pay{display:grid;flex:1;color:#ffe69f;text-align:center;gap:1px;font-size:14px;line-height:1.15;font-weight:800;font-variant-numeric:tabular-nums}
#pay small{font-size:11px;color:#d1e7ef;letter-spacing:0;text-transform:none}
#throw{padding:0 12px;min-width:138px;white-space:nowrap}
.flick #throw{cursor:pointer}
#skill{position:absolute;width:clamp(196px,62cqw,294px);pointer-events:none;user-select:none;display:grid;place-items:center;gap:7px;
 transform:translate(-50%,-100%);color:#fff;font-size:13px;font-weight:800;line-height:1.1;letter-spacing:.025em;
 padding:8px 13px 11px;border-radius:14px;background:linear-gradient(#133751f8,#03182cf5);border:1.5px solid #d5efffaa;
 box-shadow:0 6px 16px #0a1a3455}
#skill.ok{color:#ffe498;border-color:#ffd060}
#track{--span:8%;width:100%;border-radius:7px;border:1px solid #d7f8fc99;height:23px;
 background:linear-gradient(to right,#1f6380 0% calc(50% - var(--span)),#ffca47 calc(50% - var(--span)) calc(50% + var(--span)),#1f6380 calc(50% + var(--span)));
 position:relative;box-shadow:inset 0 2px 5px #00172e80}
.cans #track{--span:12%}
.hoops #track{--span:8.5%}
#needle{position:absolute;top:-5px;bottom:-5px;width:6px;left:0%;transform:translateX(-50%);border-radius:4px;background:white;box-shadow:0 0 0 1.5px #0d3552,0 2px 4px #031832}
#scope{display:none}
.flick #skill{width:167px;display:flex;justify-content:space-between;gap:9px;padding:7px 10px}
.flick #track{display:none}
.flick #scope{display:block;position:relative;border:1px solid #c0d8e1aa;border-radius:50%;background:radial-gradient(circle,#ffcc4c 0 43%,#144966 45%);width:48px;height:48px;flex:0 0 auto}
#pip{position:absolute;border-radius:50%;width:7px;height:7px;transform:translate(-50%,-50%);background:white;box-shadow:0 0 0 1.5px #082133,0 2px 3px #0016}
#caption{text-align:center;text-wrap:balance}
#receipt.credited{color:#83ffc4}
#over{position:absolute;inset:0;display:grid;place-items:center;background:#02132482;padding:15px}
.confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.confetti i{position:absolute;top:-16px;width:7px;height:14px;animation:fall 1.9s ease-in both}
@keyframes fall{to{transform:translate(var(--dx),calc(100cqh + 44px)) rotate(620deg) rotateX(540deg)}}
@media(prefers-reduced-motion:reduce){.confetti{display:none}}
article{position:relative;width:min(100%,350px);max-height:100%;overflow:auto;padding:24px 18px;text-align:center;border-radius:24px;background:linear-gradient(140deg,#123c55,#071a35);border:1px solid #90acc0;box-shadow:0 22px 44px #02152d88}
h2{font-size:30px;margin:6px 0 13px}
#receipt{display:block;padding:10px 0 14px;color:#bce9ed;font-size:16px}
#again,#back{display:block;width:100%;margin-top:8px}
#lines{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:2px 0 0}
#lines button{min-height:58px;padding:6px 3px;display:grid;gap:3px;align-content:center;justify-items:center;border-radius:12px;background:#0a2c46;color:#dcecf5;border:2px solid #4d7690;box-shadow:none;font:800 13px/1.15 Arial,sans-serif;text-align:center;text-wrap:balance}
#lines button span{font-weight:600;font-size:11px;line-height:1.2;color:#a9c9da}
#lines button[aria-checked=true]{background:#165a63;border-color:#ffd05c;color:#fff}
#lines button[aria-checked=true] span{color:#d9fbf0}
#lines button:disabled{opacity:.62;filter:none;cursor:default}
#lineNote{min-height:2.5em;margin:8px 0 4px;color:#cfe3ee;font-weight:600;font-size:13px;line-height:1.25;text-wrap:balance}
.intro :is(#stars,#result,#receipt){display:none}
.intro h2{margin-bottom:12px}
#back{color:#fff;background:transparent;box-shadow:none}
#over.pad button:focus{outline:3px solid #82fff0;outline-offset:3px}
/* Keep the throwing wrist visible to the left of the instruction strip. */
@container (min-aspect-ratio:9/10){
 footer{left:67%;width:min(58%,538px);gap:7px;padding:10px 16px 14px}
 .flick footer{width:min(56%,475px)}
 footer p{font-size:clamp(15px,1.3cqw,18px)}
}
@container (max-width:490px){
 header{gap:9px;padding:8px 9px 8px 12px}
 aside{gap:8px}aside div{font-size:19px}aside div+div{padding-left:8px}
 small{font-size:10px;letter-spacing:.05em}
 #note{font-size:12px}
 #tip{top:calc(var(--top) + 78px)}
 footer{padding:10px 12px 14px;gap:7px}
 #throw{min-width:119px;font-size:15px}
}
@container (max-width:370px){#note{font-size:11px}h1{font-size:16px}header{gap:6px}aside div{font-size:17px}aside{gap:5px}aside div+div{padding-left:5px}}
@container (max-height:640px){header{padding-block:5px}#tip{top:calc(var(--top) + 66px);padding-block:5px}footer{gap:5px;padding-block:6px 10px}}
/* Keep the board clear. Both hands operate below the targets. The left
   stick uses the Boardwalk's thumb position, including the home inset. */
#readout{display:contents}
#thumb,#gesture,#aimLabel,#fireLabel{display:none}
.twin{--edge:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px),clamp(8px,3.2cqw,70px));--diameter:clamp(126px,min(39.5cqw,29cqh),176px);--lift:clamp(18px,4cqh,55px);--safe:env(safe-area-inset-bottom,0px)}
.twin #readout{position:absolute;inset:var(--top) 0 auto;display:grid;justify-items:center;gap:7px;pointer-events:none}
.twin #readout :is(header,#tip,#skill){position:relative;inset:auto;transform:none}
.twin #tip{padding:6px 11px;text-align:center;text-wrap:balance;font-size:clamp(13px,3.35cqw,16px)}
.twin #skill{width:clamp(208px,68cqw,292px);font-size:13px;letter-spacing:0;gap:7px;padding:7px 12px 9px}
.twin #skill.ok{border-color:#ffde72;color:#ffe797}
.twin.rings #skill{justify-content:center;width:min(252px,83cqw);gap:12px;padding:5px 10px}
.twin.rings #caption{text-align:left;line-height:1.3}
.twin.rings #scope{background:radial-gradient(circle,#ffce54 0 43%,#0b4c62 46%);box-shadow:inset 0 0 0 4px #00152866}
.twin.rings.accurate #aim{border-color:#83ffda;box-shadow:0 0 0 2px #054a49,inset 0 0 0 1px #00404c}
.twin.rings.accurate #aim:after{background:#8effd8}
.twin footer{width:100%;max-width:none;left:0;bottom:var(--safe);height:146px;transform:none;display:block;padding:0;border:0;box-shadow:none;background:none}
.twin #help{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(100%)}
.twin #bar{position:absolute;inset:0}
.twin :is(#thumb,#gesture){display:grid;place-items:center;position:absolute;top:0;width:106px;height:106px;border-radius:50%}
.twin #thumb{left:var(--edge);top:auto;bottom:calc(40px + var(--lift));width:var(--diameter);height:var(--diameter);border:2px solid #daffffc2;background:#0629419e;box-shadow:inset 0 0 0 6px #edffff13,0 2px 7px #082a4344}
.twin #thumb svg{width:95%;height:95%;color:#bffcf3}
.twin #knob{position:absolute;width:34%;height:34%;border-radius:50%;background:radial-gradient(ellipse at 40% 15%,white,#97f1e1);border:2px solid #ebffff;box-shadow:0 2px 7px #05253dcc,inset 0 -3px 3px #25919b55}
.twin :is(#gesture,#throw){right:var(--edge)}
.twin #throw{position:absolute;top:7px;margin-right:7px;border-radius:50%;width:92px;min-width:0;height:92px;padding:0;color:transparent;overflow:hidden;background:linear-gradient(145deg,#ffe6a0,#ffb532);border:3px solid #ffedb1;box-shadow:0 4px 0 #ac5620,0 6px 14px #04223955,inset 0 -4px 8px #df821833}
.twin #gesture{color:#082e46;pointer-events:none}
.twin #gesture :is(.go,.press){display:none}
.twin.rings #gesture .go,.twin:not(.rings) #gesture .press{display:block}
.twin #gesture .go{animation:swipeCue 1.65s ease-in-out infinite}
.twin #gesture .tap{transform-origin:32px 24px;animation:tapCue 1.65s ease-out infinite}
.twin.firing #gesture{transform:translateY(2px)}
.twin.firing #throw{box-shadow:0 1px 0 #a34919,inset 0 2px 4px #e49328}
@keyframes swipeCue{0%,100%{transform:translateY(4px)}55%{transform:translateY(-5px)}}
@keyframes tapCue{0%,100%{transform:scale(.83)}42%{transform:scale(1.07)}}
@media(prefers-reduced-motion:reduce){.twin #gesture .go,.twin #gesture .tap{animation:none}}
.twin :is(#aimLabel,#fireLabel){position:absolute;display:grid;bottom:6px;height:29px;text-align:center;place-items:center;width:max-content;max-width:48%;font-size:clamp(13px,3.45cqw,16px);color:white;font-weight:800;white-space:nowrap;background:#06233aed;padding:3px 10px;border-radius:16px;border:1px solid #d9fffa77}
.twin #aimLabel{bottom:calc(6px + var(--lift));left:calc(var(--edge) + var(--diameter)/2);transform:translateX(-50%);color:#adffef}
.twin #fireLabel{right:max(84px,calc(var(--edge) + 53px));transform:translateX(50%);color:#ffdc80}
.twin #pay{position:absolute;top:12px;left:calc((100% + var(--diameter) - 99px)/2);transform:translateX(-50%);width:clamp(56px,calc(100% - var(--diameter) - 2*var(--edge) - 111px),82px);padding:7px 5px;font-size:clamp(12px,3.6cqw,15px);font-variant-numeric:tabular-nums;background:#061e35e8;border:1px solid #f9e4a462;border-radius:12px}
.twin #pay small{font-size:10px;line-height:1;color:#fff3cc;text-transform:uppercase;letter-spacing:.02em;margin-bottom:5px}
.twin #pay span{display:grid;gap:3px}
.twin #pay b{display:flex;align-items:center;justify-content:space-between;padding:0 3%;color:white}
.twin #pay i{font-style:normal;font-size:clamp(10px,2.7cqw,13px);letter-spacing:-1px;color:#ffcc53}
@container (max-height:690px){
 .twin #readout{gap:4px}
 .twin #skill{padding:4px 10px 7px;gap:5px;font-size:12px}
 .twin #tip{padding:4px 9px;font-size:12px}
 .twin.rings #skill{padding:3px 9px}
 .twin #track{height:20px}
}
@container (max-height:620px){
 .twin #readout header{padding-block:4px}
 .twin #readout #note{font-size:10px}
 .twin #pay{top:18px}
}
@container (max-height:535px){
 .twin #tip{display:none}
 .twin #readout header{padding:3px 9px}
 .twin #note{display:none}
 .twin #skill{padding:4px 9px}
 .twin #pay{display:none}
}
.twin #pay i{display:flex}
.twin #pay svg{width:clamp(9px,2.9cqw,13px);height:clamp(9px,2.9cqw,13px)}
/* Preserve the throwing shoulder under the elevated Ring Toss camera. */
@container (min-aspect-ratio:9/10){
 .rings:not(.twin) footer{left:auto;right:2%;transform:none;width:min(44%,442px)}
}
@container (max-height:535px){
 .rings:not(.twin) #tip{font-size:14px;padding-block:3px}
 .rings:not(.twin) footer{bottom:6px;gap:4px;padding:5px 8px 10px}
 .rings:not(.twin) footer p{font-size:13px}
}
@container (max-height:690px) and (max-aspect-ratio:9/10){
 .twin.rings #pay{top:auto;bottom:38px}
}
/* Phone browser bars, camera cutouts and larger text can cost space. */
.twin.tight #tip,.twin.tight #note{display:none}
#readout #note.wallet{display:flex;align-items:center;gap:5px;color:#ffde8a;white-space:nowrap;font-weight:800;font-variant-numeric:tabular-nums}
#note.wallet:before{content:'';background:linear-gradient(130deg,#fff3be,#ffb139);clip-path:polygon(0 0,100% 0,100% 33%,85% 50%,100% 67%,100% 100%,0 100%,0 67%,15% 50%,0 33%);width:1.23em;height:.77em;transform:rotate(-9deg)}
header>div:first-child{min-width:0}
@container (max-width:370px){#readout #note.wallet{font-size:10px;gap:3px}#readout header h1{font-size:14px}}
.twin.tight #readout{gap:3px}
.twin.tight #skill{padding-block:4px}
.twin.tight #readout header{padding-block:2px}
/* In landscape keep the skill meter and scoreboard side by side. */
@container (min-width:560px) and (max-height:535px){
 .twin #readout{padding-inline:max(6px,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));grid-template-columns:min(41%,260px) min(57%,385px);justify-content:center;align-items:center}
 .twin #readout header{grid-area:1/2;width:100%;gap:6px}
 .twin #readout #skill{grid-area:1/1;width:100%;gap:6px}
 .twin #readout h1{font-size:17px}
 .twin #readout aside{gap:6px}
 .twin #readout aside div{font-size:18px}
 .twin #readout aside div+div{padding-left:6px}
}
/* 5.17.1: the result card with the three lines stays below the score, also on the smallest phones. */
@container (max-height:640px){
 article{padding:13px 16px 12px;margin-top:62px;max-height:calc(100% - 62px)}
 #stars{margin:5px auto 2px}#stars svg{width:30px;height:30px}
 h2{font-size:25px;margin:3px 0 6px}.intro h2{margin-bottom:8px}
 #result{font-size:15px}#receipt{padding:5px 0 8px;font-size:15px}
 #lineNote{min-height:0;margin:6px 0 2px}#again,#back{margin-top:6px}
}
@container (max-width:345px){#lines button{font-size:12px;padding-inline:1px}#lines button span{font-size:10.5px}}
/* The objective is part of the scoreboard. Reflow the hints underneath
   it rather than positioning a second HUD over a live target. */
.quest26 header{display:grid;grid-template-columns:minmax(0,1fr) auto auto;row-gap:6px;padding-block:7px 10px}
main:not(.twin) #readout{pointer-events:none;position:absolute;inset:0;display:grid;justify-items:center;align-content:start;gap:6px;padding-top:var(--top)}
main:not(.twin) #readout :is(header,#tip){position:relative;inset:auto;transform:none}
.quest26:not(.twin) #readout:has(#skill:not([hidden])) #tip{display:none}
#goal26{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:5px 9px;font-size:clamp(14px,3.55cqw,17px);line-height:1.15}
#goal26 small{font-size:.8em;letter-spacing:.07em}
#goal26 strong{color:#ffdc80;font-size:1.07em;font-variant-numeric:tabular-nums}
#goal26 .rail{grid-column:1/-1;display:block;border-radius:12px;height:7px;background:#031628;box-shadow:0 0 0 1px #bfebff40;overflow:hidden}
#goal26 i{display:block;width:100%;height:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#ffbd41,#ffe893)}
#goal26.met strong,#feedback26.met{color:#8effd7}
#goal26.met i{background:#68eab8}
#feedback26{display:block;padding:6px 1px;color:#ffdc80;font-size:15px}
#feedback26:not([hidden])~#lines,#feedback26:not([hidden])~#lineNote{display:none}
@media(prefers-reduced-motion:no-preference){#goal26 i{transition:transform .18s ease-out}}
@container(max-height:690px){
 .quest26 #readout header{row-gap:4px;padding-block:4px 7px}
 #goal26{font-size:13px;gap:4px 7px}
 .quest26 #readout #note{display:none}
 .quest26 #readout #tip{padding-block:4px}
}
@container(max-width:370px){#goal26{font-size:13px;gap:5px}}
@container(max-height:535px){#goal26{font-size:12px;gap:4px}#goal26 .rail{height:4px}}
/* Inherit the Boardwalk scale inside the arcade shadow root. */
main #again,main #back,main:not(.twin) #throw{min-height:var(--row691,46px);font-size:var(--copy691,16px);white-space:normal}
main #lines{gap:8px}
main #lines button{min-height:var(--row691,46px);font-size:var(--caption691,13px);overflow-wrap:normal;word-break:normal;line-height:1.2;white-space:normal;padding:10px 5px}
main #lines button:first-child{grid-column:1/-1}
main #lines button span{white-space:normal;text-wrap:balance}
main #over article{width:min(100%,420px);min-width:0}
main #over article h2{line-height:1.12;text-wrap:balance;font-size:clamp(22px,6.5cqw,30px)}
main #lines button:not(:first-child){white-space:nowrap}
main #lines button:not(:first-child) span{white-space:normal}
main #lines{grid-template-columns:repeat(2,minmax(0,1fr))}
@container(max-width:355px){main #lines{grid-template-columns:minmax(0,1fr)}main #lines button{display:flex;justify-content:space-between;padding:9px 12px;align-items:center;gap:7px}}
main #feat140:not([hidden]){display:block;line-height:1.3;color:#ffe79f;margin:7px 0;font-size:var(--caption691,13px)}
main #lines button span{font-size:.88em}
main :is(#lineNote,#pay,#caption,#note){font-size:var(--caption691,13px)}
main #readout #tip,main footer p,main #receipt,main #result{font-size:var(--copy691,15px)}
main #close{width:var(--row691,46px);min-height:var(--row691,46px)}
main.twin :is(#aimLabel,#fireLabel){font-size:var(--caption691,13px);white-space:normal;height:auto;min-height:29px}
main.twin #fireLabel{right:max(25%,calc(var(--edge) + 53px))}
main.twin #aimLabel{left:max(25%,calc(var(--edge) + var(--diameter)/2))}
main #over article{overscroll-behavior:contain;touch-action:pan-y}
@container(max-width:490px){
 main #readout #note.wallet{font-size:calc(11px * var(--panel691,1));white-space:normal}
 main.twin #pay{font-size:calc(11px * var(--panel691,1))}
 main #lines button{font-size:var(--caption691,13px)}
}

`;
export function playGame({id,container,close,cue,onStart,onFinish,onShot,court,setting,light=false,lines=null}){
 if(id==='laser')return playLaser517(arguments[0]);
 if(id==='balloons')return playPop(arguments[0]);
 if(!Object.hasOwn(names,id))throw new Error('Unknown midway game');
 if(id==='dunk')lines=null;
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 container.append(host);
 root.innerHTML=`<style>${css}
main{--top:calc(env(safe-area-inset-top) + max(64px, 68px * var(--panel691,1)))}
main :is(header,#tip){max-width:calc(100% - 146px * var(--panel691,1))}
main #over{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
main:has(#over:not([hidden])) #readout{visibility:hidden}
@container(max-width:650px){
 main header{gap:5px;padding:4px 5px 4px 8px}
 main header h1,main header #note{display:none}
 main header aside{flex:1;justify-content:space-evenly}
 main header aside div{min-width:0}
 main #tip{font-size:var(--caption691,13px)}
 main.twin #skill{max-width:calc(100% - 146px * var(--panel691,1))}
}
</style><main class="${id}" role="application" aria-label="${names[id]}">
 <div id="stage" tabindex="-1"></div><div id="aim" hidden></div>
 <div id="readout"><header><div><h1>${names[id]}</h1><div id="note"></div></div><aside><div><small>Score</small><b id="score">0</b></div><div><small>Throw</small><b id="round"></b></div></aside>
 <button id="close" aria-label="Leave game"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="m6 6 12 12M6 18 18 6"/></svg></button>
 <div id="goal26" hidden><small>Quest</small><span></span><strong aria-live="polite" aria-atomic="true"></strong>
 <div class="rail" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div></div></header>
 <div id="tip" role="status"></div>
 <div id="skill" hidden aria-hidden="true"><div id="scope"><div id="pip"></div></div><span id="caption"></span><div id="track"><div id="needle"></div></div></div>
</div>
 <footer><p id="help"></p><div id="bar"><div id="pay"><small>Tickets for 1 / 2 / 3 stars</small><span></span></div><button id="throw">Hold to aim</button> <div id="thumb" aria-hidden="true">
  <svg width="98" height="98" viewBox="0 0 98 98" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M42 16l7-7 7 7M42 82l7 7 7-7M16 42l-7 7 7 7M82 42l7 7-7 7"/></svg>
  <div id="knob"></div>
 </div>
 <div id="gesture" aria-hidden="true">
  <svg class="go" width="52" height="60" viewBox="0 0 52 60" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
   <path d="M26 35V8M10 23 26 7l16 16"/><circle cx="26" cy="48" r="6" fill="currentColor" stroke-width="2"/>
  </svg>
  <svg class="press" width="60" height="60" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
   <path class="tap" d="M21 32a14 14 0 1 1 22-1M15 22a18 18 0 0 1 4-10M45 11a18 18 0 0 1 5 11"/>
   <path d="M28 40V23a4 4 0 1 1 8 0v9l12 3q4 1 4 6l-2 11-2 4H30l-11-12a4 4 0 0 1 6-6Z" fill="#fff0ac"/>
  </svg>
 </div>
 <span id="aimLabel">Left thumb · Aim</span><span id="fireLabel">${id==='rings'?'Right · Swipe up':'Right · Tap'}</span>
</div></footer>
 <div id="over" hidden><article><small>Round complete</small><div id="stars" role="img">${'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 14 26 22 28 33 18 27 8 33 10 22 2 14 13 12Z"/></svg>'.repeat(3)}</div><h2></h2><p id="result"></p><span id="receipt" role="status"></span><b id="feedback26" role="status" hidden></b><div id="lines" role="radiogroup" aria-label="Where you throw from" hidden></div><p id="lineNote" role="status" hidden></p><button id="again">Play again</button><button id="back">Back to the pier</button></article></div></main>`;
 const $=s=>root.querySelector(s),view=$('#stage'),aim=$('#aim'),tip=$('#tip'),bar=$('#needle'),button=$('#throw'),over=$('#over');
 const main=$('main');
 const rings=id==='rings',hoops=id==='hoops',cans=id==='cans',tank=id==='dunk',aimZ=cans?.171:tank?plane79:0,shotsPerRound=rings?9:5;
 // Only the server can select the earlier rule for an in-progress round.
 let missLimit=2,line=0,gold=0,level79=0,round79=0;
 const capeGoal=()=>hoops?'5 threes':cans?(9+3*line)+' cans':(6+line)+' rings';
 // Rotating, optional skill goals. Keep the account's official score, line, stars and prizes independent.
 let series=0,trial=null,record140=0;
 const recap=document.createElement('strong');recap.id='feat140';recap.hidden=true;$('#receipt').before(recap);
 function beginSkill(){
  recap.hidden=true;trial=null;
  if(tank||quest||classic)return;
  const index=(series++)%3;
  const goals=hoops?[['Sink 3 in a row',3],['Swish 2 through the center',2],['Score on both sides',2]]:
   cans?[['Drop 4 in one throw',4],['Clear 2 stacks',2],['Knock cans down 4 throws in a row',4]]:
   [['Land 3 in a row',3],['Land on all 3 rows',3],['Catch 3 corners',3]];
  trial={label:goals[index][0],goal:goals[index][1],index,streak:0,progress:0,targets:new Set()}
 }
 function sideGoal(h){
  const t=trial;if(!t||t.won)return false;
  const streak=t.streak=h.points?t.streak+1:0;
  if(t.index===(cans?2:0))t.progress=Math.max(t.progress,streak);
  else if(h.points){
   if(cans){
    if(!t.index)t.progress=Math.max(t.progress,h.points);
    else if(standing.every((up,i)=>!up||h.fall.includes(i)))t.progress++
   }else if(hoops&&t.index===1){
    if(Math.hypot(h.x-h.u,h.z)<.08)t.progress++
   }else{
    if(hoops){if(Math.abs(h.u-offset)>.18)t.targets.add(Math.sign(h.u-offset))}
    else if(t.index===1)t.targets.add(h.v);
    else if(Math.abs(h.u-offset)>.4&&Math.abs(h.v)>.4)t.targets.add(h.u+':'+h.v);
    t.progress=t.targets.size
   }
  }
  return t.won=t.progress>=t.goal
 }
 const rangeTip=()=>!line?rules[id]:'Challenge '+line+' · '+(hoops?'Sink all five 3-pointers.':cans?'Drop '+capeGoal()+'. Aim between cans.':'Land '+capeGoal()+' before two misses.');
 function balance(n,detail=''){
  const note=$('#note');
  note.classList.toggle('wallet',Number.isSafeInteger(n));
  note.title=detail;
  note.textContent=Number.isSafeInteger(n)?n.toLocaleString('en-US')+' tickets':detail
 }
 const outOfRings=()=>shots.length>=shotsPerRound||(rings&&shots.length-landed>=missLimit);
 let landed=0,replayDeadline=0,classic=false,roundOrigin=0;
 const skill=$('#skill'),caption=$('#caption'),pip=$('#pip');

 // Read rendered bounds, including the player's HUD scale and safe area.
 const hud140=host.closest('#bw'),rail140=hud140?.querySelector('.quick63'),
       tools140=hud140?.querySelector('.tools65'),fps140=hud140?.querySelector('.fps652'),
       score140=$('header'),bar140=$('footer');
 function placeMeter140(rect,x,y,top,half,h,gap){
  const a=rail140?.getBoundingClientRect(),b=tools140?.getBoundingClientRect(),f=fps140?.getBoundingClientRect();
  const l=Math.max(rect.left,a?.right||0,f?.right||0)-rect.left,
        r=rect.right-(b?.width?b.left:rect.right);
  const inset=Math.min(Math.max(l,r,0)+8,Math.max(0,rect.width/2-half));
  const lo=Math.max(score140.getBoundingClientRect().bottom,tip.hidden?0:tip.getBoundingClientRect().bottom)-rect.top+8+h;
  const hi=(bar140.hidden?rect.bottom:bar140.getBoundingClientRect().top)-rect.top-8;
  const bottom=Math.min(y-gap,top);
  // Prefer the original placement. Below the pointer is clearer than hiding
  // the target when there's no room for a gauge between it and the score.
  const below=y+gap+h;
  const useBelow=bottom<lo&&y>lo-h-10&&y<lo+10&&below<=hi;
  skill.style.left=clamp(x,half+inset,rect.width-half-inset)+'px';
  skill.style.top=clamp(useBelow?below:bottom,Math.min(lo,hi),hi)+'px'
 }
 const elapsed=()=>Math.max(0,Math.floor(performance.now()-roundOrigin));
 function moveRim(ms){if(net&&!classic)net.g.position.x=hoopX(ms,line)+offset}
 // Follow the actual input in local screen coordinates. A touch needs more
 // clearance than a mouse. Keyboard and pad players see it above their aim.
 function meter(power){
  const twin=mode==='touch';
  if((!twin&&!charge)||loading||flight||ended){skill.hidden=true;return}
  const swipe=rings&&(twin||charge.direct);
  if(swipe){
   const h=ringGoal;pip.hidden=!h;
   if(h){
    const x=h.x-h.u,z=h.z-h.v,k=Math.min(98,19/Math.max(.001,Math.hypot(x,z)));
    pip.style.left=23+k*x+'px';pip.style.top=23+k*z+'px'
   }
   skill.classList.toggle('ok',!!h?.points);
   main.classList.toggle('accurate',twin&&!!h?.points);
   const txt=h?.spent?'Gold already hit · Aim for teal':twin?(h?.points?'On target! Swipe up with your right thumb.':'Aim the circle at a bottle top. Then swipe up.'):
    h?h.points?'Release!':'Center dot':'Aim at bottles';
   if(caption.textContent!==txt)caption.textContent=txt
  }else{
   const p=hoops?shotFor(id,position,pitch,power).p:power;
   const ok=Math.abs(p-.5)<=gold;
   bar.style.left=p*100+'%';skill.classList.toggle('ok',ok);
   const txt=twin?(ok?'Tap now!':'Tap when the line reaches gold'):ok?'Release!':'Release in gold';
   if(caption.textContent!==txt)caption.textContent=txt
  }
  if(twin){skill.hidden=false;return}
  const rect=view.getBoundingClientRect(),e=charge.pointer;
  skill.hidden=false;
  const half=skill.offsetWidth/2,h=skill.offsetHeight;
  const x=e?e.clientX-rect.left:aim.offsetLeft,y=e?e.clientY-rect.top:aim.offsetTop;
  const gap=e?.pointerType==='touch'?70:52;
  const top=cans?(1-stage.screen(V(0,1.37,0)).y)*rect.height/2-12:y-gap;
  placeMeter140(rect,x,y,top,half,h,gap)
 }
 // Keep touch identity separate from the throw. Lifting the aiming thumb
 // parks the sight. Only a second gesture can submit a shot.
 const knob=$('#knob'),thumb=$('#thumb');
 let left=null,right=null,cycle=0,shown=null;
 function resetLeft(){
  left=null;knob.style.transform=''
 }
 function resetRight(){
  right=null;main.classList.remove('firing')
 }
 function resetHands(){
  resetLeft();resetRight();shown=null
 }
 function payHelp(){
  if(loading)return;
  if(tank){$('#pay small').textContent='Per dunk';$('#pay span').textContent='10 tickets';return}
  const values=classic?'10 / 17 / 24':prizes[id],label='Tickets for 1 / 2 / 3 stars';
  if(mode!=='touch'){
   $('#pay small').textContent=label;$('#pay span').textContent=values;
   return
  }
  $('#pay small').textContent='Tickets';
  const strip=$('#pay span');strip.replaceChildren();
  values.split(' / ').forEach((n,i)=>{
   const row=document.createElement('b'),stars=document.createElement('i');
   row.setAttribute('aria-label',(i+1)+' stars, '+n+' tickets');
   stars.innerHTML='<svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path fill="currentColor" d="M8 0 10.5 5 16 6 12 10 13 16 8 13 3 16 4 10 0 6 5.5 5Z"/></svg>'.repeat(i+1);
   row.append(stars,n);strip.append(row)
  })
 }
 function twinMove(e){
  if(left?.id===e.pointerId){
   const x=e.clientX-left.x,y=e.clientY-left.y,d=Math.hypot(x,y),k=Math.min(1,left.travel/Math.max(1,d));
   const f=Math.pow(clamp((d-4)/(left.travel-4),0,1),1.55)/Math.max(1,d);
   left.dx=x*f;left.dy=y*f;
   knob.style.transform='translate('+x*k+'px,'+y*k+'px)'
  }else if(right?.id===e.pointerId&&!rings&&Math.hypot(e.clientX-right.x,e.clientY-right.y)>24){
   resetRight()
  }
 }
 function twinDown(e){
  if(document.hidden||dead)return;
  if(mode!=='touch'){
   mode='touch';mouse=null;main.classList.remove('tracking');help()
  }
  const rect=view.getBoundingClientRect(),r=thumb.getBoundingClientRect();
  const x=e.clientX,y=e.clientY;
  // Only touches starting on the visible circular pad take control.
  // A longer physical throw makes small thumb adjustments more precise.
  if(Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)<=r.width/2){
   if(!left)left={id:e.pointerId,x,y,travel:r.width*.322,dx:0,dy:0};
   return
  }
  if(right||y<rect.top+rect.height*.22||rings&&x<rect.left+rect.width*.48||!shown)return;
  right={id:e.pointerId,x,y,at:performance.now(),height:rect.height,sample:shown};
  main.classList.add('firing')
 }
 function twinUp(e){
  if(left?.id===e.pointerId){resetLeft();return}
  if(right?.id!==e.pointerId)return;
  const p=right;resetRight();
  if(!shown||mode!=='touch'||charge||loading||ended||flight||document.hidden||dead)return;
  const dx=e.clientX-p.x,up=p.y-e.clientY;
  if(rings){
   if(up<clamp(p.height*.059,32,54)||up<Math.abs(dx)*1.12){
    hint('Swipe up on the right to toss.');return
   }
  }else if(Math.hypot(dx,up)>24||performance.now()-p.at>550){
   hint('Tap once outside the stick to throw.');return
  }
  // Tap timing is the visible meter on contact, not the browser's click
  // delay. A ring uses the latest displayed aim when the swipe finishes.
  charge={source:'twin',sample:rings?shown:p.sample,t:cycle};
  release('twin')
 }
 function endTouch(e){
  if(e.pointerId===left?.id)resetLeft();
  if(e.pointerId===right?.id)resetRight()
 }
 const again=$('#again');
 const roundTag=$('article small');
 let stage;
 try{stage=makeStage(court,id)}catch(e){court?.dispose();host.remove();throw e}
 const {V,projectile,net,cans3d,rings3d}=stage,scoreDisplay=$('#score');
 const pos=V(),vel=V(),goal=V();
 let mouse=null,ringGoal=null,goldUsed=false,celebration;
 function useGold(value){goldUsed=value;stage.goldSpent(value)}
 let offset=0,loading=true,epoch=0,dead=false,frame,prev=0,score,shots,standing,flight,ended=false,charge=null,padHeld=false,backHeld=false,padArmed=false;
 const currentMode=()=>window.BWPad?.mode()|| (matchMedia('(pointer:coarse)').matches?'touch':'keyboard');
 let pitch=0,position=0,mode=currentMode()==='keyboard'?'desktop':currentMode(),started;
 let resultDir=false,resultReady=false;
 // 5.17.1: Near or a challenge, chosen by the player before every round. The host remembers the choice; the server checks it.
 const lineBox=$('#lines'),lineNote=$('#lineNote');
 const banner=$('#goal26'),fill=banner.querySelector('i'),rail=fill.parentNode,feedback=$('#feedback26');
 let quest=null;
 const objective=()=>window.quests517?.round26?.(id)||null;
 const title=q=>q.metric==='score'?(cans?'Knock down '+q.goal+' cans':'Score '+q.goal+'+ on '+names[id]):
   q.metric==='stars'?'Earn '+q.goal+' star'+(q.goal===1?'':'s')+' on '+names[id]:'Finish one round of '+names[id];
 const thresholds=()=>cans&&classic?[4,9,14]:hoops&&line?[3,9,12]:tiers[id];
 const starsFor=total=>Math.min(rings&&!classic&&landed<6?2:3,thresholds().filter(t=>total>=t).length);
 function resetGoal(){
  quest=null;banner.hidden=feedback.hidden=true;main.classList.remove('quest26');
  feedback.classList.remove('met')
 }
 function bindGoal(options){
  if(!options||!onFinish||options.eligible26===false||String(options.note||'').startsWith('Practice'))return;
  const q=objective();
  if(!q||q.game!==id||q.goal<=0||(q.distance||0)>line)return;
  quest=q;main.classList.add('quest26');banner.hidden=false;
  banner.querySelector('span').textContent=title(q);rail.setAttribute('aria-label','Quest · '+title(q));
  progress()
 }
 // A local target is a guide, never a reward. End-of-round feedback
 // waits for the same receipt that settles the game's score and stars.
 function progress(){
  if(!quest)return;
  const {metric,goal}=quest,round=metric==='round';
  const value=round?+outOfRings():metric==='stars'?starsFor(score):score;
  const met=value>=goal;
  const fraction=met?1:round?shots.length/shotsPerRound:value/goal;
  banner.classList.toggle('met',met);
  banner.querySelector('strong').textContent=(met?'✓ ':'')+value+'/'+goal;
  rail.setAttribute('aria-valuetext',value+' of '+goal);
  rail.setAttribute('aria-valuenow',Math.round(100*fraction));
  fill.style.transform='scaleX('+fraction+')'
 }
 function receiptGoal(result){
  if(!quest)return;
  const valid=Number.isInteger(result?.score)&&Number.isInteger(result?.stars);
  const current=quest.metric==='round'?1:result?.[quest.metric];
  const met=valid&&current>=quest.goal;
  feedback.classList.toggle('met',met);feedback.hidden=false;
  feedback.textContent=!valid?'Quest progress unconfirmed':(met?'✓ Goal met':'Quest goal')+' · '+title(quest)+' · '+current+'/'+quest.goal
 }
 const lineWord=(k,g)=>k==='near'?'Near':'Challenge '+k;
 function paintLines(){
  if(!lines)return;
  const g=lines.get(),open=k=>k==='near'||g.rounds>=3&&g.wins>=k-1;
  if(!lineBox.childElementCount)for(const k of ['near','1','2']){
   const b=document.createElement('button');b.type='button';b.dataset.line=k;b.setAttribute('role','radio');
   b.append(lineWord(k),document.createElement('span'));
   on(b,'click',()=>{lines.set(k);paintLines();play('tick')});lineBox.append(b)
  }
  for(const b of lineBox.children){
   const k=b.dataset.line,ok=open(k),sel=g.pick===k;
   b.disabled=!ok;b.tabIndex=sel?0:-1;b.setAttribute('aria-checked',String(sel));
   const t=k==='near'?'Usual line':!ok?'Locked':g.wins>=k?'✓ Passed':goals[id][k-1];
   if(b.lastChild.textContent!==t)b.lastChild.textContent=t
  }
  lineBox.hidden=lineNote.hidden=false;
  const k=g.pick,far=k==='1'?'You throw from farther back. ':'You throw from the farthest line. ';
  const preview=objective();
  lineNote.textContent=preview?'Quest · '+title(preview):g.rounds<3?'Play 3 rounds here to open the challenges · '+g.rounds+' of 3':
   k==='near'?(g.wins>1?'Both challenges passed. ':'')+'Easier throws, normal tickets.':
   far+(g.wins>=k?'Passed already: play it again for fun. ':'')+'Normal tickets.'
 }
 function moveLine(step){
  const all=[...lineBox.children].filter(b=>!b.disabled),i=all.indexOf(root.activeElement);
  const b=all[(i<0?all.findIndex(b=>b.getAttribute('aria-checked')==='true'):i+step+all.length)%all.length];
  if(b){b.click();b.focus()}
 }
 // Up and down go from the lines to the buttons and back. Left and right change the line.
 function moveResult(dx,dy){
  const row=[!lineBox.hidden&&feedback.hidden&&lineBox,!$('#again').disabled&&$('#again'),$('#back')].filter(Boolean),a=root.activeElement;
  if(dx&&!dy&&lineBox.contains(a)&&!lineBox.hidden){moveLine(dx);return}
  let i=row.findIndex(e=>e===a||e.contains(a));
  i=i<0?0:(i+(dy||dx)+row.length)%row.length;
  (row[i]===lineBox?lineBox.querySelector('[aria-checked=true]'):row[i]).focus()
 }
 function intro(){
  ended=true;loading=true;resultDir=resultReady=false;over.classList.toggle('pad',mode==='pad');
  projectile.visible=false;aim.hidden=true;tip.hidden=true;$('footer').hidden=true;skill.hidden=true;
  over.classList.add('intro');over.hidden=false;
  roundTag.textContent='Pick your line';$('h2').textContent=names[id];again.textContent='Start';again.disabled=false;
  $('#round').textContent='1 / '+shotsPerRound;paintLines();again.focus({preventScroll:true})
 }
 const keys=new Set();
 const guard737=court737(court,()=>dead);
 const play=k=>{try{cue?.(k)}catch{}};
 const on=(el,name,f,capture=false)=>el.addEventListener(name,guard737(f),{signal:ac.signal,capture});
 const dock=$('#readout');
 if(typeof ResizeObserver==='function'){
  let resizeFrame737=0;
  const fit=new ResizeObserver(guard737(()=>{
   if(dead||mode!=='touch'||skill.hidden)return;
   const rect=view.getBoundingClientRect();
   // Read projections only on layout changes, never in the timing loop.
   const high=rings?V(-.79,.69,-.6):cans?V(-.3,1.37,-.19):V(-1.72,2.58,-.5);
   const limit=rect.top+(1-stage.screen(high).y)*rect.height/2;
   // Defer layout writes until after ResizeObserver delivers all records.
   if(!resizeFrame737&&!main.classList.contains('tight')&&skill.getBoundingClientRect().bottom+5>limit){
    resizeFrame737=requestAnimationFrame(guard737(()=>{
     resizeFrame737=0;
     if(!dead&&mode==='touch'&&!skill.hidden)main.classList.add('tight')
    }))
   }
  }));
  fit.observe(dock);fit.observe(view);
  ac.signal.addEventListener('abort',()=>{cancelAnimationFrame(resizeFrame737);fit.disconnect()},{once:true});
  on(window,'resize',()=>main.classList.remove('tight'))
 }
 function cleanup(){
  if(dead)return;dead=true;epoch++;ac.abort();cancelAnimationFrame(frame);stage.destroy();host.remove()
 }
 function leave(){if(!dead){cleanup();close?.()}}
 function hint(text,good=false){tip.textContent=text;tip.classList.toggle('good',good)}
 function help(){
  const flick=rings&&(mode==='touch'||mode==='desktop');
  main.classList.toggle('flick',flick);
  const twin=mode==='touch';
  main.classList.toggle('twin',twin);
  payHelp();
  if(twin){
   skill.style.top=skill.style.left='';
   const label=rings?'Swipe up':'Tap to throw';
   $('#help').textContent='Move the left stick to aim. '+(rings?'Swipe up on the right when the circle lines up with a bottle.':'Tap outside the stick when the marker is in gold.');
   button.textContent=label;
   return
  }
  if(!charge)skill.hidden=true;
  resetHands();
  if(rings&&mode==='pad'&&!charge){
   const key=window.BWPad?.prompt(0)||'A';
   $('#help').textContent='Aim at a bottle with the left stick or D-pad. Tap '+key+' once.';
   button.textContent='Tap '+key+' to toss';
   main.classList.remove('tracking');return
  }
  if(flick){
   $('#help').textContent=charge?'Release when the drifting dot is over a bottle top.':'Move the dot over a bottle top. Click to toss as it sways.';
   button.textContent=charge?'Release to toss':'Drag to a bottle';
   return
  }
  $('#help').textContent=
   charge?(hoops?'Aim slightly ahead of the hoop. Release in gold.':cans?'Aim low. Release in gold.':'Release when the marker is in gold'):mode==='pad'?'Aim with the left stick or D-pad. Hold '+(window.BWPad?.prompt(0)||'A')+' and release in gold.':
   mode==='keys'?'Aim with arrows. Hold Space and release in gold.':'Move to aim. Hold the mouse button and release in gold.';
  button.textContent=charge?'Release!':'Hold to throw'
 }
 function resetCans(){
  standing=stack.map(()=>true);
  cans3d.forEach(({m,shade},i)=>{m.visible=true;m.position.set(stack[i][0]+offset,stack[i][1],0);m.rotation.set(0,0,0);shade.position.set(m.position.x,.005,0);shade.material.opacity=1;shade.visible=i<3})
 }
 const start=guard737(start737);
 async function start737(){
  if(dead)return;
  resetGoal();resetHands();skill.hidden=true;landed=0;replayDeadline=0;again.textContent='Play again';roundTag.textContent='Round complete';
  const turn=++epoch;keys.clear();ended=false;projectile.visible=false;stage.ballShadow.visible=false;score=0;shots=[];flight=null;charge=null;pitch=rings?0:hoops?1.65:tank?.55:.66;position=tank?.78:0;
  loading=true;offset=0;mouse=ringGoal=null;useGold(false);resetCans();for(const m of rings3d)m.visible=false;
  if(net){net.g.position.x=0;net.pivot.scale.setScalar(1);net.pivot.rotation.set(0,0,0)}
  over.querySelector('.confetti')?.remove();over.classList.remove('intro');
  container.closest('.bw513-live')?.setAttribute('data-playing140','');over.hidden=true;$('footer').hidden=false;tip.hidden=false;view.focus({preventScroll:true});hint('Setting up…');help();
  $('#score').textContent='0';$('#round').textContent='1 / '+shotsPerRound;
  $('#note').textContent='';button.disabled=true;aim.hidden=true;bar.style.left='0%';
  started=Promise.resolve().then(()=>onStart?.(message=>{if(turn===epoch&&!dead)hint(message)})).catch(()=>false);
  const options=await started;if(turn!==epoch)return;
  classic=options?.arcade===145;
  line=!classic&&[1,2].includes(options?.range168)?options.range168:0;
  court.setRange?.(line);
  if(tank){round79++;level79=Number.isInteger(options?.level140)?options.level140:level79;court.dunk.setLevel(level79)}
  gold=hoops?.085/(1+line/3):cans?.12*(1-line*.115)/(1+line*.25):.08/(1+line*.25);
  $('#track').style.setProperty('--span',100*gold+'%');
  missLimit=options?.missLimit===1?1:2;
  $('h1').textContent=tank?'Dunk Tank · Round '+round79:line&&!objective()?capeGoal()+' · '+(line===1?'I':'II'):names[id];
  roundOrigin=performance.now()-Math.max(0,Number(options?.elapsed)||0);
  if(hoops&&!classic&&options?.restored&&options.shots?.length){
   const latest=options.shots[options.shots.length-1].ms;
   if(Number.isInteger(latest))roundOrigin=Math.min(roundOrigin,performance.now()-latest-1200)
  }
  $('#pay span').textContent=classic?'10 / 17 / 24':prizes[id];
  $('#pay').hidden=!onFinish||!options||String(options.note||'').startsWith('Practice');
  offset=Number.isFinite(options?.offset)?clamp(options.offset,-.12,.12):0;
  balance(options?.balance,options?.note||(onFinish?'':tank?['Big bullseye','Smaller bullseye','Small bullseye','Tiny bullseye'][level79]+' · Free play':'Practice round'));
  if(court.plate)court.plate.position.x=offset;
  stage.bottles.position.x=offset;resetCans();loading=false;bindGoal(options);
  // Rebuild the released throws, including a ring or ball in flight at refresh.
  // The authority for the final result is always the server's stored round.
  if(options?.restored&&Array.isArray(options.shots)){
   for(const shot of options.shots){
    if(!standing.some(Boolean))resetCans();
    const h=judge(id,shots.length,shot,standing,offset,line,goldUsed);
    shots.push({...shot});score+=h.points;
    if(cans)for(const i of h.fall){
     standing[i]=false;cans3d[i].m.visible=false;cans3d[i].shade.visible=false
    }
    if(rings&&h.points){
     if(h.points===3)useGold(true);
     const n=rings3d.filter(m=>m.visible&&Math.hypot(m.position.x-h.u,m.position.z-h.v)<.2).length;
     const m=rings3d[landed++];m.position.set(h.u,.023+n*.049,h.v);m.visible=true
    }
    if(outOfRings())break
   }
   progress();
   if(options.receipt||outOfRings()){
    $('#round').textContent=shots.length+' / '+shotsPerRound;$('footer').hidden=true;finish();return
   }
  }
  beginSkill();
  const firstTip=quest?(rings?'Gold scores 3 once per round. '+(missLimit===1?'One miss ends the round.':'Two misses end the round.'):hoops?'Lead the moving hoop. Release in gold.':'Aim low and release in gold.'):classic&&hoops?'Aim at the basket and release in gold.':classic&&cans?'Knock down 14 cans for three stars.':rangeTip();
  hint(options?.restored?'Round restored · Throw '+(shots.length+1)+' of '+shotsPerRound:trial?trial.label:firstTip);ready();
 }
 function ready(){
  if(rings&&shots.length>landed)$('h1').textContent=line&&!quest?capeGoal()+' · Last':'Last chance';
  flight=null;charge=null;button.disabled=false;button.classList.remove('held');projectile.visible=true;
  $('#score').textContent=score;$('#round').textContent=(shots.length+1)+' / '+shotsPerRound;
  if(!standing.some(Boolean))resetCans();
  if(net){if(classic)net.g.position.x=rims[shots.length]+offset;else moveRim(elapsed());net.pivot.scale.setScalar(1);net.pivot.rotation.set(0,0,0)}
  bar.style.left='0%';$('footer').hidden=false;help();
  cycle=performance.now();shown=null;
  aim.hidden=rings
 }
 const finish=guard737(finish737);
 async function finish737(){
  resetHands();resultDir=false;resultReady=false;over.classList.toggle('pad',mode==='pad');
  container.closest('.bw513-live')?.removeAttribute('data-playing140');const turn=epoch;ended=true;over.hidden=false;aim.hidden=true;projectile.visible=false;tip.hidden=true;
  banner.hidden=true;main.classList.remove('quest26');
  const targets=thresholds();
  if(trial){
   recap.hidden=false;record140=Math.max(record140,score);
   recap.textContent=(trial.won?'✓ ':trial.progress+'/'+trial.goal+' · ')+trial.label+' · Best this visit '+record140
  }
  function show(total,stars,confirmed=false,hitCount=landed){
   if(stars===3&&confirmed&&!light&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const shower=celebration??=document.createElement('div');shower.className='confetti';shower.setAttribute('aria-hidden','true');
    for(let i=shower.childElementCount;i<44;i++){
     const bit=document.createElement('i');
     bit.style.left=(i*37%100)+'%';bit.style.animationDelay=(i*13%21)*.023+'s';
     bit.style.setProperty('--dx',(i*69%115-57)+'px');
     bit.style.background=['#ffc85a','#ff717d','#38e4ce','#fff6ae','#a19bff'][i%5];
     shower.append(bit)
    }
    over.prepend(shower)
   }
   $('h2').textContent=tank?total+' dunk'+(total===1?'':'s'):total+' point'+(total===1?'':'s');
   $('#score').textContent=total;
   $('#stars').setAttribute('aria-label',stars+' of 3 stars');
   $('#stars').querySelectorAll('svg').forEach((el,i)=>el.classList.toggle('won',i<stars));
   $('#result').textContent=stars===3?'All three stars!':targets[stars]+' points for '+(stars===0?'your first star':(stars+1)+' stars');
   if(!stars&&targets[0]===1)$('#result').textContent='1 point for your first star';
   if(tank)$('#result').textContent=stars===3?'Five for five! Smaller bullseye next.':total>=3?'Great arm! The bullseye gets smaller next.':total?'Dunk him 3 times for two stars.':'He is still dry. One dunk earns a star.';
   if(rings){
    roundTag.textContent=hitCount===9?'Perfect run!':shots.length-hitCount<missLimit?'All nine thrown':missLimit===1?'Run over':'Second miss · Run over';
    $('h2').textContent=hitCount+' / 9 landed';
    $('#result').textContent=total+' point'+(total===1?'':'s')+' · '+stars+' of 3 stars'+(stars<3&&!classic?' · 6 hits and 8 points for 3 stars':'')
   }
  }
  const localStars=starsFor(score);
  if(tank)level79=clamp(level79+(score>=3?1:score?0:-1),0,bull.radii.length-1);
  show(score,localStars,!onFinish);
  if(onFinish)$('#result').textContent='Checking your score…';
  play('finish');
  const receipt=$('#receipt');receipt.classList.remove('credited');receipt.textContent=onFinish?'Checking result…':tank?'Free play · No tickets':'Practice round';$('#again').disabled=!!onFinish;
  if(!onFinish){$('#again').focus();return}
  let outcome;
  try{await started;if(turn!==epoch)return;outcome=await onFinish(shots.map(s=>({...s})),message=>{if(turn===epoch&&!dead)receipt.textContent=message},!!quest)}catch{}
  if(turn!==epoch||dead)return;
  if(tank&&Number.isInteger(outcome?.score))show(outcome.score,targets.filter(n=>outcome.score>=n).length,true);
  else if(Number.isInteger(outcome?.score)&&Number.isInteger(outcome?.stars))show(outcome.score,clamp(outcome.stars,0,3),true,outcome.landed);
  else $('#result').textContent=localStars+' of 3 stars · Local score';
  receiptGoal(outcome);
  if(Number.isSafeInteger(outcome?.balance))balance(outcome.balance);
  if(lines&&outcome?.mastery)lines.won(outcome.mastery);
  if(!quest&&line&&Number.isInteger(outcome?.score)){
   roundTag.textContent=outcome.mastery?.wins===2?'Cape ready · Claim at Prize Shop':
    outcome.mastery?.wins===1?'Challenge 1 passed · Challenge 2 is open':
    lines&&lines.get().wins>=line?'Challenge '+line+' · Passed before':
    'Not yet · '+goals[id][line-1]
  }
  paintLines();
  receipt.textContent=typeof outcome==='string'&&outcome?outcome:outcome?.message||(quest?'Couldn’t confirm this round.':'Practice round');
  receipt.classList.toggle('credited',receipt.textContent.startsWith('✓ +'));
  if(rings&&outcome?.cooldown>0){
   replayDeadline=performance.now()+Math.min(outcome.cooldown,10000);
   again.disabled=true;again.textContent=(quest?'Play again in ':'Next run in ')+Math.ceil(outcome.cooldown/1000)+'s';
   // A or Escape can leave during the countdown. No automatic throw.
   $('#back').focus({preventScroll:true})
  }else{again.disabled=false;(quest?$('#back'):again).focus({preventScroll:true})}
 }
 function target(x,y){
  position=clamp(x,rings?-.88:cans?-.94:tank?-1.4:-1.15,rings?.88:cans?.94:tank?1.68:1.15);
  pitch=rings?clamp(y,-.89,.89):cans?clamp(y,.02,1.66):tank?clamp(y,.12,1.75):clamp(y,.72,2.52)
 }
 function point(e){
  const r=view.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height;
  if(rings){
   const v=stage.atY(x,y,ringHeight);
   const inRange=!!v&&Math.abs(v.x)<=.88&&Math.abs(v.z)<=.89;
   main.classList.toggle('tracking',inRange);
   if(v)target(v.x,v.z);
   return inRange
  }
  const p=stage.atZ(x,y,aimZ);target(p.x,p.y)
 }
 function down(source,event){
  if(loading||charge||flight||ended||dead||document.hidden)return;
  charge={source,t:performance.now(),pointer:event};
  if(rings&&event){
   charge.direct=true;mouse=event;
   hint(rules.rings)
  }else hint(hoops?(classic?'Aim at the hoop':'Follow the hoop'):cans?'Aim low':tank?'Aim at the bullseye':'Release in gold');
  if(cans)tip.hidden=true;
  button.classList.add('held');help()
 }
 // Single source of truth for the reticle, hand and submitted shot. Mouse
 // and touch use the drifting sight. A timed throw contributes power.
 function sampleRing(event,timing){
  const now=performance.now();
  let p=timing;
  if(mode==='pad')return shotFor('rings',position,pitch,.5);
  if(mode==='touch')p=.5;
  else if(mode==='desktop'){
   if(!mouse||!point(event||mouse))return null;
   p=.5
  }else main.classList.remove('tracking');
  return ringShot(position,pitch,p,now*.001,(mode==='touch' ? .9 : 1)*(1+.20*line))
 }
 function ringImpact(shot){
  const h=judge(id,shots.length,shot,standing,offset,line,goldUsed);
  h.wall=h.z<-.89;h.z=clamp(h.z,-.89,1.13);return h
 }
 function sway140(power){
  return ringShot(position,pitch,power,performance.now()*.001,(mode==='touch'?1.36:1.55)+level79*.08,true)
 }
 function power(){
  const f=(performance.now()-(charge?.t??cycle))/1180%2;
  return f<=1?f:2-f
 }
 function release(source,event){
  if(!charge||charge.source!==source||dead)return;
  const timing=rings&&source==='pad'?.5:power();
  const same=!event||event.clientX===charge.clientX&&event.clientY===charge.clientY;
  const shot=source==='twin'?charge.sample:tank?(charge.sample||sway140(timing)):rings?(same&&charge.sample||sampleRing(event,timing)):shotFor(id,position,pitch,timing);
  if(!shot){cancel();hint(mode==='touch'?'Swipe up. A tap keeps your ring.':'Release near the bottles to toss.');return}
  if(hoops&&!classic)shot.ms=elapsed();
  shown=null;skill.hidden=true;charge=null;main.classList.remove('tracking');button.classList.remove('held');button.disabled=true;button.textContent='In flight';aim.hidden=true;
  const h=rings?(ringGoal=ringImpact(shot)):judge(id,shots.length,shot,standing,offset,tank?level79:line);shots.push(shot);if(!tank)onShot?.(shots);
  bar.style.left=(rings?shot.p:timing)*100+'%';
  // Each shot begins in the live rig's hand. The launch point is sampled at
  // the release keyframe, so no screen-space approximation drives the throw.
  flight={age:0,ms:shot.ms,hit:h,impact:false,fall:[],bounced:false,marked:false};
  tip.hidden=true;$('#help').textContent='';$('footer').hidden=true
 }
 function cancel(){
  if(charge){
   skill.hidden=true;charge=null;main.classList.remove('tracking');bar.style.left='0%';button.classList.remove('held');
   if(rings)position=pitch=0;
   tip.hidden=false;help();hint(rangeTip())
  }
 }
 function mark(f){
  if(f.marked)return;
  const h=f.hit;f.marked=true;if(rings&&h.points===3)useGold(true);if(rings&&h.points)landed++;score+=h.points;$('#score').textContent=score;tip.hidden=false;progress();
  if(sideGoal(h)){play('finish');hint('✓ '+trial.label+' · +'+h.points,true);return}
  if(trial&&h.points&&!trial.won){
   play('point');hint('+'+h.points+' · '+trial.label+' · '+trial.progress+'/'+trial.goal,true);return
  }
  let miss='Missed it. Try again.';
  if(rings){
   if(h.spent)miss='Gold already hit · Aim for a teal bottle.';
   else if(!h.points&&!outOfRings())miss='First miss · Keep going! One more ends it.';
   else if(f.ring.glass)miss='Clipped the bottle. Aim for the neck.';
   else if(h.z>.66)miss='Short throw. Aim farther back.';
   else if(h.z<-.66)miss='Too far. Ease up on the throw.';
   else miss='Between bottles. Adjust your angle.'
  }
  if(tank)miss={near:'So close! He felt that one.',cage:'Off the cage. Aim for the bullseye.',weak:'Too soft. Release in gold.',miss:'Missed. The clown stays dry.'}[h.kind];
  if(hoops)miss=f.rim?'Off the rim. Try again.':h.z<-.18?'Too strong. Release earlier.':h.z>.18?'Too short. Add power.':'Wide shot. Adjust your aim.';
  if(!quest&&rings&&h.points&&!classic&&landed<6){
   const hits=6-landed,goal=Math.max(0,8-score);
   hint((h.points===3?'Gold! +3 · Aim for teal':'Landed! +1')+' · '+hits+' more hit'+(hits===1?'':'s')+(goal>hits?' and '+goal+' points':'')+' for 3 stars',true);
   play('point');return
  }
  hint(h.points?(h.points===3&&rings?'Gold bottle! +3':hoops?'Swish! +'+h.points:cans?'Down! +'+h.points:tank?['Splash! He’s in!','Splash! Down he goes!','Splash! Soaked again!'][shots.length%3]:'On the bottle! +1'):miss,h.points>0);
  play(h.points?'point':'miss')
 }
 // Only cans in the authoritative collapse list can fall. Integrate
 // their free motion in small steps so high refresh and mobile agree.
 function topple(f,dt){
  while(dt>1e-8){
   const d=Math.min(1/120,dt);dt-=d;
   for(const c of f.fall){
    const {m,v,shade}=c,p=m.position;
    v.y-=f.g*d;p.addScaledVector(v,d);
    m.rotation.x+=c.spin*d;m.rotation.z+=c.roll*d;
    // A rotating tin has a different contact height on its rim or side.
    const cos=Math.abs(Math.cos(m.rotation.x)*Math.cos(m.rotation.z));
    const height=.22*cos+.18*Math.sqrt(Math.max(0,1-cos*cos));
    if(p.y<height&&v.y<=0){
     p.y=height;const bounce=-v.y>.62;
     v.y=bounce?-v.y*.36:0;
     const drag=bounce?.8:Math.exp(-4.1*d);
     v.x*=drag;v.z*=drag;c.spin*=drag;c.roll*=drag;
     if(bounce&&!f.rattle){play('metal');f.rattle=true}
    }
    if(p.z<=-.875){p.z=-.875;v.z=Math.abs(v.z)*.48;c.spin*=-.61}
    if(p.z>=1.02){p.z=1.02;v.z=-Math.abs(v.z)*.51}
    if(Math.abs(p.x)>1.89){p.x=Math.sign(p.x)*1.89;v.x*=-.56}
    shade.position.set(p.x,.005,p.z);shade.visible=true;
    shade.material.opacity=clamp(1.22-p.y*1.13,.12,1)
   }
   // Separate neighbouring bodies and exchange normal velocity. A tin
   // still supporting the stack is a rigid obstacle, never an extra hit.
   for(const a of f.fall)for(let i=0;i<cans3d.length;i++){
    const b=cans3d[i].m;
    if(!b.visible||a.m===b)continue;
    const other=standing[i]?null:f.fall.find(c=>c.m===b);
    if(other&&a.i>i)continue;
    let dx=a.m.position.x-b.position.x,dy=a.m.position.y-b.position.y,dz=a.m.position.z-b.position.z;
    const len=Math.hypot(dx,dy,dz);
    if(len>=.362||len<1e-7)continue;
    dx/=len;dy/=len;dz/=len;
    const depth=(.362-len)*(other?.5:1);
    const normal=dx*(a.v.x-(other?.v.x||0))+dy*(a.v.y-(other?.v.y||0))+dz*(a.v.z-(other?.v.z||0));
    const kick=-Math.min(0,normal)*(other?.69:1.25);
    a.m.position.x+=dx*depth;a.m.position.y+=dy*depth;a.m.position.z+=dz*depth;
    a.v.x+=dx*kick;a.v.y+=dy*kick;a.v.z+=dz*kick;
    if(other){
     b.position.x-=dx*depth;b.position.y-=dy*depth;b.position.z-=dz*depth;
     other.v.x-=dx*kick;other.v.y-=dy*kick;other.v.z-=dz*kick
    }
   }
  }
 }
 function touch(f){
  const h=f.hit;
  f.impact=true;
  if(tank){
   const turn=epoch;
   onShot?.(shots,res=>{
    if(dead||epoch!==turn||ended)return;
    if(res)balance(res.balance,res.left?res.paid?'+'+res.paid+' tickets':res.left+' left today':'Daily limit reached');
    else balance(null,'Reconnect to check your tickets')
   });
   const sweep=h.points&&score===4&&shots.length===5;
   court.dunk.result(!!h.points,h.kind,sweep);if(h.points)window.quests517?.did?.('splash');
   if(h.points){play('metal');vel.set((h.x-bull.x)*2.4+.5,.7,1.5)}
   else if(h.kind==='cage'){play('rim');vel.set(vel.x*.3+.4,.5,1.9)}
   else if(h.kind==='near')play('rim');
  }else if(cans&&h.points){
   play('metal');vel.z*=-.3;vel.x*=.35;vel.y=.8;
   for(const i of h.fall){
    standing[i]=false;const {m,shade}=cans3d[i];
    const dx=stack[i][0]+offset-h.x,dy=stack[i][1]-h.y;
    const strength=Math.max(.12,1-Math.hypot(dx,dy)*1.22);
    const sideways=dx*2.05+(i%2?.28:-.28);
    f.fall.push({m,i,shade,v:V(sideways,.19+strength*1.26,-.58-strength*2.95),spin:-5-3.5*strength,roll:-sideways*4.7})
   }
  }else if(rings){
   const n=rings3d.filter(m=>m.visible&&Math.hypot(m.position.x-h.u,m.position.z-h.v)<.2).length;
   f.ring=ringContact(h,n,offset,rings3d.filter(m=>m.visible).map(m=>m.position));
   if(h.wall){f.ring.vz=.35;play('woodHit')}
   if(f.ring.glass)play('glass')
  }else if(hoops){
   const dx=h.x-net.g.position.x,dz=h.z,r=Math.hypot(dx,dz);
   if(h.points)play('swish');
   else if(f.rim){
    play('rim');
    // Deflect outside the cylinder. Back-rim shots rebound forward and
    // to the side instead of dropping through while recorded as a miss.
    if(dz<-.1)vel.set(dx<0?-2.38:2.38,2.15,.54);
    else vel.set(dx*2.04/r,2.15,dz*2.04/r)
   }
   else if(dz<-.225&&Math.abs(dx)<1.05){play('bounce');vel.z=Math.abs(vel.z)*.45;vel.y*=-.28}
  }
 }
 function pose(phase,progress){
  court.pose({phase,progress,id,x:ringGoal?.x??position,y:ringGoal?.z??pitch})
 }
 function animate(dt){
  const f=flight;f.age+=dt;
  if(hoops&&!classic)moveRim(f.ms+Math.round(f.age*1000));
  const air=f.age-.18;
  if(air<0){
   pose('wind',f.age/.18);
   stage.ball(court.hand());return
  }
  if(!f.start){
   pose('wind',1);f.start=court.hand().clone();play('toss');
   const h=f.hit;
   goal.set(h.x,h.y,h.z);
   // Stop the ball at first contact, before its centre enters the tin.
   if(cans&&h.points)goal.z+=.1;
   if(hoops&&!h.points){
    const dx=h.x-h.u;
    if(Math.abs(dx)<1.05)goal.z=Math.max(h.z,-.225);
    const radius=Math.hypot(dx,goal.z),fromTube=radius-.308;
    // Find the first vertical tangent of the ball and rim, whose radii
    // sum to .166m. Stop above the tube rather than inside its centre.
    if(Math.abs(fromTube)<.166){
     goal.y+=Math.sqrt(.166**2-fromTube**2);
     f.rim=true
    }
   }
   // Keep physical time in world units even on the scaled basketball stand.
   f.g=9.81/court.root.scale.x;
   f.t=rings?.706:hoops?classic?clamp(.591+(pitch-1.65)*.074,.536,.644):.60:tank?.56:.464;
   vel.copy(goal).sub(f.start).multiplyScalar(1/f.t);vel.y-=.5*f.g*f.t
  }else pose('follow',Math.min(1,air/.4));
  const after=air-f.t;
  if(after<0){
   // Evaluate the arc analytically. Air resistance slows the light ring
   // horizontally before it drops onto a bottle. The exact contact point
   // is sampled even if the browser skips the frame containing it.
   arc(pos,f.start,goal,air/f.t,f.g,f.t,id);
   if(cans&&pos.y<.10&&pos.z<1.38){pos.y=.10;if(!f.bounced){play('woodHit');f.bounced=true}}
  }else{
   if(!f.impact){if(hoops)net.g.position.x=f.hit.u;pos.copy(goal);touch(f)}
   const d=Math.min(dt,after);
   if(rings){
    const q=dropRing(f.ring,d,play);pos.set(q.x,q.y,q.z);
    if(q.rest)mark(f)
   }else{
    pos.addScaledVector(vel,d);pos.y-=.5*f.g*d*d;vel.y-=f.g*d;
    if(hoops&&f.hit.points){
     const wave=Math.sin(after*24)*Math.exp(-after*6);
     net.pivot.scale.set(1+.079*wave,1+.58*wave,1+.079*wave);
     net.pivot.rotation.x=.32*wave;
     net.pivot.rotation.z=wave*2.5*(f.hit.x-f.hit.u);
     // The net redirects a made shot downwards away from the backboard.
     vel.x*=Math.exp(-d*28);vel.z*=Math.exp(-d*28);
     pos.x=net.g.position.x+(pos.x-net.g.position.x)*Math.exp(-d*19);pos.z*=Math.exp(-d*19)
    }else if(hoops&&pos.z<-.225&&vel.z<0&&Math.abs(pos.x-net.g.position.x)<1.06&&pos.y>1.35&&pos.y<2.65){
     pos.z=-.225;vel.z*=-.6;play('bounce')
    }
    const r=hoops?.145:.1,depth=1/court.root.scale.x;
    if(tank){
     // Canvas behind the target, then the pier deck in front of the booth.
     if(pos.z<-.24&&vel.z<0){pos.z=-.24;vel.z*=-.16;vel.x*=.4;play('swish')}
     const floor79=(pos.z<1.24?.13:0)-1.045+.062;
     if(pos.y<floor79&&vel.y<0){pos.y=floor79;vel.y*=-.42;vel.z*=.6;vel.x*=.6;if(!f.bounced){play('bounce');f.bounced=true}}
    }else if(pos.z<-.99*depth&&vel.z<0){pos.z=-.99*depth;vel.z*=-.4;play('woodHit')}
    if(!tank&&Math.abs(pos.x)<2.1*depth&&pos.z<1.36*depth&&pos.y<r&&vel.y<0){
     pos.y=r;vel.y*=-.45;vel.z*=.61;vel.x*=.71;if(!f.bounced){play('bounce');f.bounced=true}
    }
    if(f.fall.length)topple(f,d);
    if(after>.18)mark(f)
   }
  }
  projectile.rotation.x=rings?.123*Math.sin(air*12)*clamp(-after*6,0,1):air*(hoops?6:-9);
  projectile.rotation.y=rings?air*7:0;
  if(!rings)projectile.rotation.z=air*.55;
  stage.ball(pos);
  // He has to climb back onto the board before the next ball counts.
  if(tank&&f.hit.points){projectile.visible=after<1.5;if(after>.9&&!court.dunk.ready)return}
  if(after<(cans?.94:tank?1.05:rings?.99:.77)||rings&&!f.ring.rest)return;
  if(rings&&f.ring.caught){const m=rings3d[shots.length-1];m.position.copy(pos);m.visible=true}
  mark(f);
  f.fall.forEach(({m,shade})=>{m.visible=false;shade.visible=false});
  flight=null;
  if(outOfRings()){stage.ballShadow.visible=false;finish()}else ready()
 }
 const keyboard=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'];
 // Controller Ring Toss uses a stable sight. Apply one radial dead zone,
 // ease into the first few millimetres and cap diagonal travel. No inertia.
 let ringPadReady=false,ringOwner=null;
 const camera140=bindLook140(view,court,ac.signal,setting,()=>!ended&&!loading,()=>{resetHands();cancel()});
 function padAim(g,pressed,dt){
  const x=clamp(+g.axes?.[0]||0,-1,1),y=clamp(+g.axes?.[1]||0,-1,1);
  const d=Math.hypot(x,y),t=clamp((d-.22)/.78,0,1);
  const speed=t*(.24+.76*t);
  const dx=Number(pressed(15))-Number(pressed(14)),dy=Number(pressed(13))-Number(pressed(12));
  const step=Math.min(dt,.04);
  if(dx||dy){
   const k=.48*step/Math.hypot(dx,dy);
   target(position+dx*k,pitch+dy*k)
  }else if(speed>0){
   const k=step*.87*speed/d;
   target(position+x*k,pitch+y*k)
  }
 }
 function input(dt){
  if(container.parentElement?.inert){resetHands();keys.clear();padArmed=resultReady=ringPadReady=false;cancel();return}
  const g=window.BWPad?.current();
  if(mode==='pad'&&currentMode()!=='pad'&&!charge&&!flight&&!ended){
   mode=currentMode()==='touch'?'touch':'desktop';help()
  }
  const pressed=i=>g?.buttons[i]?.pressed||false,a=pressed(0),b=pressed(1);
  if(rings){
   if(g!==null&&g!==undefined&&ringOwner!==g.index){ringOwner=g.index;ringPadReady=false}
   if(!g||document.hidden){ringOwner=null;ringPadReady=false}
   else if(!a&&!b)ringPadReady=true
  }
  if(!a&&!b)padArmed=true;
  if(padArmed&&b&&!backHeld){leave();return}
  const axis=i=>{const v=g?.axes[i]||0;return Math.abs(v)>.18?v:0};
  // Wait for the last aim to be released before navigating round results.
  if(ended){
   const ax=axis(0),ay=axis(1),dx=pressed(15)||ax>.6?1:pressed(14)||ax<-.6?-1:0,dy=pressed(13)||ay>.6?1:pressed(12)||ay<-.6?-1:0;
   const dir=!!(dx||dy);
   if(!dir&&!a&&!b)resultReady=true;
   if(resultReady&&dir&&!resultDir&&(lines||!$('#again').disabled)){
    over.classList.add('pad');
    if(lines)moveResult(dx,dy);else (root.activeElement===$('#back')?$('#again'):$('#back')).focus()
   }
   if(resultReady&&a&&!padHeld){
    if(root.activeElement===$('#back'))return leave();
    if(lineBox.contains(root.activeElement)&&!$('#again').disabled){$('#again').focus();resultDir=dir;padHeld=a;backHeld=b;return}
    if(!$('#again').disabled)start()
   }
   resultDir=dir;padHeld=a;backHeld=b;return
  }
  if(mode==='touch'&&left&&!flight&&!loading&&!ended&&!charge){
   const step=dt*(rings?1.15:1.45);
   target(position+left.dx*step,pitch+(rings?1:-1)*left.dy*step)
  }
  const k=(c,n)=>keys.has(c)||keys.has(n)?1:0;
  camera140(g,dt);
  const dx=axis(0)+Number(pressed(15))-Number(pressed(14))+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft');
  const dy=axis(1)+Number(pressed(13))-Number(pressed(12))+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  if(currentMode()==='pad'&&g&&mode!=='pad'&&!keys.size&&!left&&!right&&!charge?.direct){if(rings)mouse=null;mode='pad';if(!flight&&!ended)help()}
  if(rings&&mode==='pad'&&g&&!keys.size){
   if(!loading&&!flight&&!ended&&!left&&!right&&!charge&&!document.hidden){
    if(!a||padHeld)padAim(g,pressed,dt);
    if(ringPadReady&&a&&!padHeld&&!b){
     // A single rising edge samples the visible reticle and reuses normal
     // throw physics, round limits, server judging and ticket settlement.
     ringPadReady=false;
     charge={source:'pad',t:performance.now()};
     release('pad')
    }
   }
   padHeld=a;backHeld=b;return
  }
  if(rings){
   if(mode==='keys'&&!loading&&!flight&&!ended&&!left&&!right){
    const kx=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),ky=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
    if(kx||ky)target(position+kx*dt*1.11,pitch+ky*dt*1.11)
   }
   padHeld=a;backHeld=b;return
  }
  if(!loading&&!flight&&!ended&&!left&&!right&&!charge?.direct&&(dx||dy))target(position+dx*dt*1.11,pitch+(rings?1:-1)*dy*dt*1.11);
  if(!rings&&padArmed&&a&&!padHeld&&!left&&!right)down('pad')
  if(!a&&padHeld){if(g)release('pad');else if(charge?.source==='pad')cancel()}
  padHeld=a;backHeld=b
 }
 function loop(t){
  try{playFrame712(t)}catch(error){
   if(!court?.fault712)throw error;
   court.fault712(error)
  }
 }
 function playFrame712(t){
  const dt=prev?clamp((t-prev)*.001,0,.09):0;prev=t;
  input(dt);if(dead)return;
  if(ended&&replayDeadline){
   const remain=Math.ceil((replayDeadline-performance.now())/1000);
   if(remain>0){
    const label=(quest?'Play again in ':'Next run in ')+remain+'s';
    if(again.textContent!==label)again.textContent=label
   }else if(!document.hidden){
    replayDeadline=0;
    if(quest){again.disabled=false;again.textContent='Play again'}
    else start()
   }
  }
  if(!ended&&!loading){
   if(flight)animate(dt);
   else {
    moveRim(elapsed());
    const twin=mode==='touch',timing=charge||twin&&!rings?power():.5;
    if(tank){
     shown=sway140(timing);
     if(charge)charge.sample=shown
    }else if(twin&&!rings)shown=shotFor(id,position,pitch,timing);
    if(rings){
     const e=mouse;
     const shot=sampleRing(e,timing);
     ringGoal=shot?ringImpact(shot):null;
     if(twin)shown=shot;
     if(charge){
      charge.sample=shot;charge.clientX=e?.clientX;charge.clientY=e?.clientY;
      if(charge.direct){
       const msg=shot?'Release to toss':'Drag to a bottle';
       if(button.textContent!==msg)button.textContent=msg
      }
     }
    }
    aim.hidden=rings&&!ringGoal;
    if(!aim.hidden){
     const p=rings?V(ringGoal.x,ringGoal.y,ringGoal.z):tank?V(shown.x,shown.y,aimZ):V(position,pitch,aimZ),s=stage.screen(p);
     aim.style.left=(s.x+1)*50+'%';aim.style.top=(1-s.y)*50+'%'
    }
    if(charge||twin)meter(timing);
    projectile.rotation.set(rings?.06:0,0,0);
    pose('hold',0);stage.ball(court.hand())
   }
  }
  stage.sync(scoreDisplay.textContent);
  frame=requestAnimationFrame(loop)
 }
 function pointer(e){
  if(e.button!==0||loading||flight||ended||charge)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  if(e.pointerType==='touch')return twinDown(e);
  mode='desktop';
  if(!rings&&e.currentTarget===view)point(e);
  down(e.pointerId,e)
 }
 for(const el of [view,button]){
  on(el,'pointerdown',pointer);
  on(el,'pointermove',e=>{
   if(loading||ended)return;
   if(e.pointerType==='touch')return twinMove(e);
   if(flight){if(rings&&e.pointerType==='mouse')mouse=e;return}
   if(charge?.source===e.pointerId){
    charge.pointer=e;
    if(charge.direct)mouse=e;
    else if(el===view)point(e)
   }else if(!charge&&e.pointerType==='mouse'&&el===view){
    if(rings){
     if(mode==='pad'&&currentMode()==='pad')return;
     mouse=e;if(mode!=='desktop'){mode='desktop';help()}
    }else point(e)
   }
  });
  on(el,'pointerup',e=>e.pointerType==='touch'?twinUp(e):release(e.pointerId,e));
  for(const type of ['pointercancel','lostpointercapture'])on(el,type,e=>{endTouch(e);if(charge?.source===e.pointerId)cancel()});
  on(el,'contextmenu',e=>e.preventDefault())
 }
 on(window,'keydown',e=>{
  if(container.parentElement?.inert||e.altKey||e.ctrlKey||e.metaKey||!keyboard.includes(e.code))return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();return leave()}
  if(ended&&lines&&!over.hidden&&/^(Arrow|Key[WASD]$)/.test(e.code)){
   const k=e.code;e.preventDefault();e.stopImmediatePropagation();
   if(!e.repeat)moveResult(/Right|KeyD/.test(k)?1:/Left|KeyA/.test(k)?-1:0,/Down|KeyS/.test(k)?1:/Up|KeyW/.test(k)?-1:0);return
  }
  if(ended||root.activeElement?.matches('button:not(#throw)'))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  keys.add(e.code);if(!charge&&!flight){mode='keys';help()}if(e.code==='Space'||e.code==='Enter')down('key')
 },true);
 on(window,'keyup',e=>{keys.delete(e.code);if(container.parentElement?.inert)return;if(e.code==='Space'||e.code==='Enter')release('key')},true);
 on(window,'blur',()=>{resetHands();keys.clear();padArmed=resultReady=ringPadReady=false;cancel()});
 on(document,'visibilitychange',()=>{resetHands();keys.clear();padArmed=resultReady=ringPadReady=false;cancel();prev=0});
 on($('#close'),'click',leave);on($('#back'),'click',leave);on($('#again'),'click',start);
 on(host,'keydown',e=>{if(e.key==='Tab'){
  e.preventDefault();const buttons=[...root.querySelectorAll('button')].filter(el=>el.offsetWidth&&!el.disabled&&(!ended||over.contains(el)));
  const i=buttons.indexOf(root.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
 }});
 if(lines&&!lines.resume)intro();else start();
 frame=requestAnimationFrame(loop);return cleanup
}
