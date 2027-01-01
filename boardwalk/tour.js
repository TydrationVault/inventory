import {lookout689 as post689} from './rescue-layout689.js';
import {pierY} from './promenade-layout.js';
import {missionSea} from './ocean-layout.js';
import {garage} from './garage-layout.js';
import {market149 as supplyArc,trainer149 as petArc} from './layout.js?v=0728212e06';
// 5.14.7 · each stop owns its instruction and a shot of the actual attraction.
// Tour cameras never relocate the player or issue an account request.
import {kiosks,vaultCenter,wheelStand,itemWheelStand,laserStand} from './layout.js?v=0728212e06';
import {counter,bayPoints} from './dock.js?v=7f56554600';
import {showcase,rentals} from './beach.js?v=7f56554600';

const pi=Math.PI,mark=bayPoints[1],[sandX,sandZ]=showcase;
const shot=(x,y,z,yaw,range,rise,wide)=>({x,y,z,yaw,range,rise,wide});
const kiosk=id=>{
 const k=kiosks.find(k=>k.id===id);
 return shot(k.x-.6*k.s,pierY+1.46,k.z-.6*k.c,k.yaw,k.id==='prizes'?8.7:7.7,1.36,k.id==='prizes'?12.8:5.9)
};
const stop=(key,place,title,text,camera,award='')=>({key,place,title,text,...camera,award});
const gate=shot(0,3.8,58.4,pi,14.8,2.2,11);
function serviceCamera(arc){
 const [x,z]=arc.at(0,-.7);
 return shot(x,pierY+1.67,z,arc.yaw,8.7,.99,12.8)
}
const trainer=shot(petArc.x,.956,petArc.z,.24,3.42,.96,2.7);
const angler=shot(counter.x-.28,pierY+1.34,counter.z,counter.yaw,5.8,.97,5.3);
const stage=shot(vaultCenter.x,pierY+2.45,vaultCenter.z,vaultCenter.yaw,10.3,2.4,9.4);
const shotAction=(pad,touch,key)=>key==='rings'?(pad?'Aim at a bottle with the left stick or D-pad. Tap {A} once to toss.':touch?'Aim with your left thumb. Swipe up on the right when the dot meets a bottle top.':'Aim the swaying dot at a bottle top and release over it.'):
 pad?'Aim with the left stick. Hold {A} and release in gold.':touch?'Aim with your left thumb. Tap on the right when the marker hits gold.':'Aim, hold the mouse button and release in gold.';
export const tourStops=[
 stop('gate','Pier entrance','Welcome to the Boardwalk',
  (pad,touch)=>pad?'Move with the left stick. Press {jog} to auto-sprint, steer with the right stick and nudge the left to stop. Press {interact} at a station.':
  touch?'Drag the left stick to walk. Hold the top for 3 seconds to auto sprint. Swipe on the right to steer. Tap the stick to stop.':
  'Move with WASD and drag to steer. Hold Shift + W for 3 seconds to auto-run. Tap W or Shift to stop. Press E to interact or Esc for controls.',gate),
 stop('market','Pier · Shop row','Pier Supply',
  'Find Pip at the second counter, beside the Prize Shop. Shop for home décor and pet supplies with tickets. Use Pearls for bait refills. Choose Map for other shops.',
  serviceCamera(supplyArc)),
 stop('sand','Sand Studio','Build a sandcastle',
  'Choose Mound to raise the sand. Add and rotate decorations, enter your design and vote for another builder. Entries lock when you confirm. A new contest starts every 48 hours.',
  shot(sandX,2.25,sandZ,0,10.4,3.37,8.6),'50 tickets per entry'),
 stop('tiki','Beach · Tiki Bar','Order a drink from Coco',
  'Find Coco between the pier and Surf School. Buy a cup and press Drink within 3 minutes. Boost your speed, swimming or jump for 2 minutes.',
  shot(22,2.1,11.8,0,11.1,1.65,8.8),'From 10 tickets'),
 stop('trainer','Pet Trainer','Meet your dog',
  'Find Rosie inside Salty Paws on Shore Street. Finish the adoption lesson and preview the five breeds. Use My dogs to dismiss or retrieve your dog for free.',
  trainer,'7,500 tickets'),
 stop('lessons','Pet Trainer','Teach four commands',
  'Walk a few steps, select your dog, check its status and feed it. Learn Sit, Shake, Spin and Lie Down, then try Fetch with a toy from Salty Paws. Use each command three times, eight seconds apart. Return after the one-minute break.',
  {...trainer,yaw:petArc.yaw+.39,range:3.86,rise:1.19},'70 Tickets plus pass value'),
 stop('rings','Carnival · Expert','Ring Toss',
  (pad,touch)=>shotAction(pad,touch,'rings')+' Two misses end the round. Hit all nine for +15. Replay in 10 seconds.',
  kiosk('rings'),'10 / 20 / 30 tickets'),
 stop('cans','Carnival · Easy','Can Knockdown',
  (pad,touch)=>shotAction(pad,touch)+' Aim low on the stack. Knock down 10 cans in five throws to earn three stars.',
  kiosk('cans'),'5 / 10 / 15 tickets'),
 stop('hoops','Carnival · Medium','Hoop Shot',
  (pad,touch)=>touch&&!pad?'Use the left stick to aim ahead of the hoop. Tap on the right in gold. Make four of five shots for three stars.':'Lead the moving basket. Release in gold and sink four of five shots for three stars. Each game pays up to 30 extra tickets on your first three-star round of the day.',
  kiosk('hoops'),'7 / 15 / 22 tickets'),
 stop('laser','Laser Challenger','Jump, crouch and dodge',
  'Jump low beams, crouch under high ones and sidestep the columns. Each wave gets faster. Earn 3 tickets per wave and 5 extra every fifth wave.',
  shot(laserStand.x-laserStand.s*3,pierY+1.12,laserStand.z-laserStand.c*3,laserStand.yaw,9.7,.45,6),'Up to 240 tickets'),
 stop('itemwheel517','Prize Wheel','21 wheel exclusives',
  'Find the Prize Wheel left of the compass, past the swim ladder. Spin for free every three hours. The gold slice wins the Gold Prize Cape. Every spin is random and repeats are possible.',
  shot(itemWheelStand.x,pierY+2.04,itemWheelStand.z,itemWheelStand.yaw,6.4,.46,6.2),'0.5% grand prize'),
 stop('wheel516','Ticket Wheel','A free spin every three hours',
  'Face the fishing pier. The Ticket Wheel is on your left, before the swim ladder. Gold pays 2,500 Tickets and a title (0.5%), even at the daily limit. Other prizes above the limit earn stamps. Check the countdown for your next turn.',
  shot(wheelStand.x,pierY+2.04,wheelStand.z,wheelStand.yaw,6.4,.46,6.2),'Free spin'),
 stop('prizes','Prize Shop','Climb seven prize levels',
  'Spend tickets on prizes in order or choose individual outfits. Open Skill capes to see each challenge and what you still need to earn.',
  kiosk('prizes'),'Ticket rewards'),
 stop('vaultlive','The Vault','Put on a show',
  'Open a vault at the blue and gold stage right of the compass. The first player gets the spotlight for up to 10 minutes. Others can open privately. Press Open Next to keep going. Legendary and Mythic drops start a dance.',
  stage),
 stop('inventory','The Vault','Choose what to sell',
  'Open your collection here or from your bag. Choose Sell for Tickets to see eligible paid Vault items. Check the payout before confirming.',
  {...stage,range:10.7,rise:1.48,yaw:vaultCenter.yaw+.24,wide:9.3}),
 stop('bait','Bait & Tackle','Pick up your free rod',
  'Past the compass, meet Marlow on the fishing pier for a free rod and 30 bait. Catch 3 fish to earn the Tide Rod and Shrimp. Choose Quests, then Levels to check your next upgrade.',
  angler),
 stop('gear','Bait & Tackle','Unlock better gear',
  'Earn Pearls through 15 daily quests. The first one takes a single catch. Claim your rewards before midnight Eastern. Gear shows your equipment and early upgrades.',
  {...angler,range:6.1,rise:2.1,yaw:counter.yaw-.38},'9 levels'),
 stop('cast','Fishing spots','Reel in a catch',
  (pad,touch)=>'Go past the compass and through the Fishing Pier sign. Stand on a numbered mark and '+(pad?'press {interact}':touch?'tap Cast':'press E')+'. '+(touch?'Tap Hook':'Use the same button to hook')+' when the bobber dips. Pull once in gold on each of three passes. Miss a band, pull early or run out of time and the fish escapes.',
  shot(mark.x,pierY+.36,mark.z,mark.yaw,5.4,4.25,4.5)),
 stop('surfer','Kai · Quest 1','Find Kai’s compass',
  'Meet Kai by the surfboards. Carry a board to the gold ring and launch. Paddle to the red boat, grab his compass and swim back to Kai.',
  shot(43.78,1.44,44.7,pi-.31,8.63,1.96,7.3),'25 Tickets + pass'),
 stop('sailboat','Kai · Quest 2','Patch the sail',
  'Take a patch from Kai. Walk to the small sailboat on the sand. Choose Patch sail beside the mast and tell Kai you fixed it.',
  shot(74.7,1.65,58.8,pi-.51,9,2.4,8.6),'38 Tickets + pass'),
 stop('voyage','Kai · Quest 3','Beacon Run',
  'Launch the repaired sailboat by the mast. Steer through three gold pennants around the striped beacon. Mark Mack’s lost gear and sail home.',
  shot(missionSea.buoy.x,1.36,missionSea.buoy.z,pi-.41,9.25,2.72,10.28),'88 Tickets + pass'),
 stop('rentals','Beach Rentals','Ride the shoreline',
  'At Beach Rentals, try InnerTube or parasailing solo or with a friend. Rent a kayak or surfboard here. Visit the marina for jet skis and four-seat cruisers. ATVs are at the track garage. Mack’s mission rides are free.',
  shot(rentals.x,1.91,rentals.z,Math.PI,11.1,1.37,10.2)),
 stop('buoys','Mack · Quest 1','Light the way',
  'Meet Mack on the ocean-facing steps of the red tower near the boardwalk. Borrow a board at Kai’s rack, launch at the gold ring and light buoys 1, 2 and 3. Paddle back and report to Mack.',
  shot(post689.x,3.61,post689.figureZ,pi+post689.yaw-.35,9.65,.56,8.9),'50 Tickets + pass'),
 stop('atv','Mack · Quest 2','The missing kit',
  'Pick up the ATV by the dirt track. Ride under the pier. Pick up the rescue kit from Kai at the surfboards. Follow the path inland to Mack’s red tower.',
  shot(garage.x,1.45,garage.z,garage.yaw,10.4,2.41,9.55),'63 Tickets + pass'),
 stop('ski','Mack · Quest 3','Rescue run',
  'Walk up the marina ramp to the first slip. Take the jet ski and follow the arrow around the pier. Pick up the waving swimmer, return to the launch and carry the swimmer to Mack.',
  shot(-51,.71,64,pi-.75,5.58,1.67,6.25),'75 Tickets + pass'),
 stop('recovery','Mack · Quest 4','Deep Recovery',
  'Finish Beacon Run and Mack’s rescue jobs. Swim to the red boat, put on scuba gear, then dive for the radio case, the line reel and the recorder.',
  shot(missionSea.recovery.x,1.4,missionSea.recovery.z,pi-.4,12,3.8,12.14),'100 Tickets + pass'),
 stop('starter','Shore Street · Level 1','Visit your free Starter Home',
  'Walk up to the FREE sign. Inside, change clothes at the wardrobe, rest your dog on its bed and open My Vault to decorate. Frame an item on a wall or display it in 3D on a table.',
  shot(43,2.55,-28,0,10.8,2.1,11.2),'Free home'),
 stop('arena','Shore Street · The Arena','Take a ringside seat',
  'At the far left end of Shore Street, step through the doors beside Salty Paws. Meet Coach Rook, challenge another fighter or watch from the stands.',
  shot(-43,4.1,-27.5,0,16.2,.64,14.6)),
 stop('citySurf','Shore Street · Shops','Find a new look',
  'Step inside Salty Paws for pet care and toys or City N Surf for clothing and backpacks. Choose a color, add items to your cart and check out right from your cart.',
  shot(-22.5,3.37,-28.5,0,14.2,.82,20.46)),
 stop('villa','Shore Street · Level 3','Visit the Beach House',
  'Tour two bedrooms, 43 displays and the pool terrace. Take the stairs to the gallery and ocean balcony. Once you own it, open Guests & privacy to invite friends over.',
  shot(0,6.6,-30,0,24,1.4,11.5)),
 stop('cottage','Shore Street · Level 2','Set up a boombox',
  'Walk through two bedrooms, 15 displays and the balcony. Buy a boombox from Pip. In your own home, choose Home, choose Home shelves and place it. Paste a YouTube link you have permission to play.',
  shot(22,3.6,-28,0,13.4,2.6,13.25)),
 stop('play','Back at the entrance','Where to first?',
  'Turn on Tutorials for arrows, or turn it off to see a yellow check above your quest giver. Choose Map to track a stop, find rentals or replay this tour. Select the player count to see who’s here. Use Chat to invite a friend to play.',
  {...gate,range:15.2,rise:5.7})
];

// Keep the sign and the action in the open area above the instruction card.
// Camera-only travel runs in its own timeline, independent of movement ticks.
function frame(s,camera,phase){
 const w=2*Math.tan(camera.fov*pi/360)*camera.aspect/(camera.zoom||1);
 const compact=innerHeight<660&&camera.aspect<.8;
 const base=Math.max(s.range*Math.max(1,camera.zoom||1),s.wide/Math.max(.28,w));
 // A tall phone can ask for a 16m camera boom. Keep it on the open
 // walkway, in front of the facing row of booths.
 const row=Math.abs(s.x)<=9&&s.z>=66&&s.z<98;
 const r=Math.min(s.z>=101&&s.z<=118?11.3:row?Math.abs(s.x)+4.2:s.key==='villa'?24.8:s.key==='trainer'||s.key==='lessons'?5.2:Infinity,base*(compact?1.22:1));
 const a=s.yaw+phase*.105,h=s.rise+.14*(r-s.range);
 const pitch=Math.atan2(h,r)+(compact?.171:.125);
 return [s.x+r*Math.sin(a),s.y+h,s.z+r*Math.cos(a),a,pitch]
}
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const lerp=(a,b,t)=>a+t*(b-a);
const ease=t=>t*t*(3-2*t);
function pan(from,to,t){
 const u=ease(t),arc=16*t*t*(1-t)*(1-t),
   span=Math.hypot(from[0]-to[0],from[2]-to[2]);
 return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)+Math.min(4,.19*span)*arc,
  lerp(from[2],to[2],u),turn(from[3],to[3],u),lerp(from[4],to[4],u)+.1*arc]
}

// New arrivals practice the controls in the game after two camera shots.
// Keep every location available on the full tour in Map.
const firstTrip=[
 stop('gate','First steps  /  1 of 2','Welcome to the Boardwalk',
  (pad,touch)=>pad?'Press {jog} to auto-sprint. Steer with the right stick. Press {jog} again or nudge the left stick to stop. Press {interact} to talk or play.':
  touch?'Drag the stick to walk. Hold the top for 3 seconds to auto sprint. Tap the stick to stop. Swipe on the right to steer. Tap the action that appears near a person or game.':
  'Move with WASD and drag to steer. Hold Shift + W for 3 seconds to auto-run. Tap W or Shift to stop. Press E to interact.',gate),
 stop('surfer','First steps  /  2 of 2','Meet Kai on the beach',
  (pad,touch)=>'Follow the gold arrow to the surfboards. '+(pad?'Press {interact}':touch?'Tap Talk to Kai':'Press E')+' to start the errand. Earn tickets on the pier, spend 10 on sail twine and bring it back for 15. Check Map for your next stop.',
  shot(45.7,1.19,43.8,pi-.18,5.48,1.35,4.83))
];
export function tourPanel(host,close,finish){
 const starting=host.dataset.trip==='first';
 const stopsList=starting?firstTrip:tourStops;
 const root=host.attachShadow({mode:'open'}),ac=new AbortController(),signal=ac.signal;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coarse=matchMedia('(pointer: coarse)');
 const total=stopsList.length;
 root.innerHTML=`<style>
 :host{position:absolute;inset:0;display:block;isolation:isolate;font:500 16px/1.4 system-ui,sans-serif;color:#f4fbff;background:linear-gradient(#09223d35,transparent 18%,transparent 59%,#04142585);pointer-events:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;--safe:env(safe-area-inset-bottom,0px);--inset:clamp(10px,2.4vw,26px)}
 *,*::before,*::after{box-sizing:border-box}
 button{display:inline-flex;flex-shrink:0;align-items:center;justify-content:center;gap:7px;font:700 14px/1.25 system-ui,sans-serif;border:1px solid #bcddff4d;color:#fff;border-radius:13px;background:#1b405e;min-width:45px;min-height:45px;padding:8px 14px;margin:0;cursor:pointer;touch-action:manipulation}
 button:disabled{opacity:.44;cursor:default}
 button:hover:not(:disabled){filter:brightness(1.12)}
 button:focus-visible{outline:3px solid #fff1b5;outline-offset:2px}
 button:active:not(:disabled){transform:translateY(1px)}
 button svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 header{display:flex;justify-content:space-between;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--inset));left:max(env(safe-area-inset-left),var(--inset));right:max(env(safe-area-inset-right),var(--inset))}
 header button{border-color:#ffffff66;background:#082641f2;box-shadow:0 4px 12px #051c3240;border-radius:28px}
 .stops svg{color:#ffdc89;width:22px;height:22px;stroke-width:1.65}
 .skip svg{width:15px}
 section,.list{position:absolute;bottom:calc(var(--inset) + var(--safe));left:50%;transform:translateX(-50%);width:min(560px,calc(100% - 2*var(--inset)));border-radius:21px;background:linear-gradient(116deg,#133b5dfc,#061c34fc);border:1px solid #a2ddf277;box-shadow:0 10px 28px #07172960;overflow:hidden}
 section{top:50%;bottom:auto;transform:translate(-50%,-50%);padding:18px 22px;cursor:pointer;max-height:calc(100% - var(--safe) - 2*var(--inset) - 116px);overflow:auto}
 .scene149{position:absolute;left:50%;bottom:calc(var(--safe) + var(--inset));transform:translateX(-50%);background:#133b5dfc;color:#ffdf96}
 .list{top:50%!important;bottom:auto!important;transform:translate(-50%,-50%);max-height:calc(100% - var(--safe) - 2*var(--inset) - 116px)!important}
 .meta{display:flex;gap:8px;align-items:center;justify-content:space-between;color:#90eee5;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:1.15px}
 .earn{color:#ffe3a4;text-transform:none;letter-spacing:.12px;background:#92672538;padding:3px 8px;border-radius:6px;font-size:12px;text-align:center}
.new{min-height:36px;margin:-7px -5px -7px 0;background:#13545b;border:1px solid #46a49d;color:#adfff2;font-size:12.5px;padding:7px 10px;border-radius:10px}
 .earn:empty{display:none}
 h2{font:bold clamp(21px,5vw,29px)/1.14 Georgia,serif;color:#ffdf96;margin:6px 0}
 p{margin:0;font-size:clamp(14px,3.9vw,16px);line-height:1.41;letter-spacing:.04px;color:#ecf6ff}
 .progress{margin:14px 0;display:flex;gap:3px}
 i{flex:1;display:block;height:4px;border-radius:3px;background:#81bdde40}
 i.past{background:#f9cf76}
 i.here{background:#fcd3764a;flex:3;overflow:hidden}
 i.here::before{content:"";display:block;height:100%;transform-origin:0 50%;background:#ffda7f;transform:scaleX(var(--phase,1))}
 footer{display:flex;align-items:center;gap:8px}
 .back{padding-inline:10px}
 .auto{margin-right:auto;font-size:13px}
 .next{font-size:16px;padding-inline:17px;min-width:124px;color:#0c2742;background:linear-gradient(#ffe6a5,#ffbe42);border-color:#ffdf84;box-shadow:0 2px 0 #bb7f2a}
 .hint{font-size:12.5px;font-weight:600;color:#b6daef;display:block;margin:10px 0 0;text-align:center}
 .list{display:flex;inset:auto auto calc(var(--safe) + var(--inset)) 50%;max-height:calc(100% - var(--safe) - env(safe-area-inset-top,0px) - 2*var(--inset) - 60px);flex-direction:column;padding:15px 10px 13px 16px}
 .list h2{font-size:22px;margin:0 0 12px}
 nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:auto;gap:6px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6fa0c4 #0c2742;padding:3px 8px 4px 3px;touch-action:pan-y}
 nav button{justify-content:flex-start;text-align:left;gap:10px;font-size:13.5px;padding:8px;touch-action:pan-y}
 nav b{color:#93ddd6;font-size:12px}
 nav button[aria-current=step]{background:#4b4025;border-color:#ffd983;color:#ffe3a2}
 [hidden]{display:none!important}
 @media(max-width:520px),(max-height:645px){
 section{padding:13px 15px}.meta{font-size:10.5px;letter-spacing:.9px}.earn,.new{font-size:11px}.new{padding-inline:7px}
 header button{font-size:13px;padding-inline:12px}.progress{margin:11px 0}
 .hint{font-size:12px;margin:9px 0 0}.next{min-width:108px;padding-inline:12px}
 .auto{padding-inline:11px}footer{gap:6px}
 nav{grid-template-columns:1fr}nav button{font-size:14.5px}
 }
 @media(max-width:365px){section{padding:12px}.auto{font-size:12.5px;padding-inline:8px}.back{padding-inline:7px}.next{font-size:15px;min-width:102px}.hint{font-size:11.5px}}
 @media(max-height:530px){section{max-height:calc(100% - var(--safe) - env(safe-area-inset-top,0px) - 2*var(--inset) - 54px);overflow:auto}.hint{display:none}p{font-size:14px}}
 @media(pointer:coarse) and (max-width:720px){
 :host{--inset:10px}
 header button{min-height:36px;padding:5px 11px;font-size:12px;gap:5px}
 header button:before{content:"";position:absolute;inset:-4px -2px}
 header button{position:relative}
 .stops svg{width:18px;height:18px}
 section{top:auto;bottom:calc(var(--safe) + var(--inset));transform:translateX(-50%);padding:11px 13px 9px;border-radius:17px;max-height:calc(46% - var(--safe));border-color:#a4cbe066;overflow:auto;touch-action:pan-y}
 .meta{font-size:10.5px;letter-spacing:.65px;gap:4px}
 h2{font-size:21px;margin:4px 0}
 p{font-size:14px;line-height:1.34}
 .earn{font-size:11px;padding:2px 5px}
 .new{padding:5px 7px;min-height:29px;margin:-3px 0;font-size:11.5px}
 .progress{margin:9px 0 5px} i{height:3px}
 .hint{display:none}
 footer{gap:8px}
 footer button{border-radius:12px;min-height:44px;min-width:44px;font-size:13px;padding:7px 9px}
 .auto,.back{padding-inline:9px}
 .next{min-width:90px;font-size:14px}
 .scene149{font-size:12px}
 }
 @media(pointer:coarse) and (max-width:355px){
 section{padding:9px 11px 7px;max-height:calc(48% - var(--safe))}
 p{font-size:13px;line-height:1.31}h2{font-size:18.5px}
 .progress{margin:6px 0 4px}
 .meta{font-size:10px}
 }
 :host([data-trip="first"]) header{justify-content:flex-end}
 :host([data-trip="first"]) section{top:auto;bottom:calc(var(--inset) + var(--safe));transform:translateX(-50%);cursor:default;width:min(536px,calc(100% - 2*var(--inset)));background:linear-gradient(110deg,#0c2c47fa,#06192dfc);border:1px solid #e5c47b91;box-shadow:0 12px 40px #00122566;max-height:calc(52% - var(--safe))}
 :host([data-trip="first"]) .progress{margin-top:13px;gap:5px}
 :host([data-trip="first"]) .here{flex:1}
 :host([data-trip="first"]) .hint{font-size:12px}
 :host([data-trip="first"]) .next{flex:1}
 :host([data-trip="first"]) .auto{margin:0}
 :host([data-trip="first"]) .meta{letter-spacing:1.8px;font-size:11px;color:#97e8db}
 :host([data-trip="first"]) h2{font-family:Georgia,serif;font-weight:normal}
 @media(max-width:420px){:host([data-trip="first"]) .auto span{display:none}}

:host :is(header,footer,nav) button{font-size:var(--copy691,14px);min-height:var(--row691,44px);white-space:normal;overflow-wrap:anywhere;min-width:0}
:host :is(kbd,footer small){font-size:var(--caption691,12px)}
</style>
 <header>
  <button type="button" class="stops" aria-expanded="false" aria-controls="index"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M17 7l-3 7-7 3 3-7z"/><circle cx="12" cy="12" r=".65"/></svg><span></span></button>
  <button type="button" class="skip">Skip tour<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 6 7 6-7 6m9-12 7 6-7 6"/></svg></button>
 </header>
 <button type="button" class="scene149" hidden>Show instructions</button>
 <section>
  <div aria-live="polite" aria-atomic="true">
   <div class="meta"><span class="place"></span><span class="earn"></span><button type="button" class="new">New · Meet Mack</button></div><h2></h2><p></p>
  </div>
  <div class="progress" aria-hidden="true">${'<i></i>'.repeat(total)}</div>
  <footer>
   <button type="button" class="back" aria-label="Previous stop"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
   <button type="button" class="auto"><svg aria-hidden="true" viewBox="0 0 24 24"><path/></svg><span></span></button>
   <button type="button" class="next"><span></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
  </footer>
  <small class="hint"></small>
 </section>
 <div class="list" id="index" hidden><h2>Choose a stop</h2><nav aria-label="Boardwalk stops"></nav></div>`;
 const $=q=>root.querySelector(q),btn=$('.next'),stops=$('.stops'),list=$('.list'),card=$('section');
 if(starting){
  stops.hidden=true;
  $('.skip').firstChild.textContent='Explore on my own';
  $('.skip svg').remove();
 }
 const bars=[...root.querySelectorAll('i')],numbers=n=>String(n+1).padStart(2,'0');
 let page=0,done=false,viewing=false,previous=null,elapsed=0,dwell=0,travel=0,take=null,cut=false,jumpIndex=0;
 let device='',padIndex=null,buttons=[];
 const currentPad=()=>window.BWPad?.current?.()||null;
 const route=stopsList.map(({key,title},i)=>{
  const b=document.createElement('button'),num=document.createElement('b');
  b.type='button';b.dataset.stop=key;num.textContent=numbers(i);b.append(num,title);
  b.onclick=()=>{select(i);picker(false)};
  $('nav').append(b);return b
 });
 function preview(on){
  viewing=on;
  card.hidden=on;$('.scene149').hidden=!on;
  (on?$('.scene149'):btn).focus({preventScroll:true})
 }
 $('.scene149').onclick=()=>preview(false);
 $('.auto span').textContent='Look';
 $('.auto path').setAttribute('d','M2 12Q12 -2 22 12Q12 26 2 12M15 12a3 3 0 1 0-6 0a3 3 0 1 0 6 0');
 $('.auto').setAttribute('aria-label','Look at the scene');
 function picker(open){
  if(starting)return;
  viewing=false;$('.scene149').hidden=true;list.hidden=!open;card.hidden=open;stops.setAttribute('aria-expanded',String(open));
  $('.stops span').textContent=open?'Close stops':'Stops  ·  '+(page+1)+' / '+total;
  jumpIndex=page;
  if(open)focusStop(page);else btn.focus({preventScroll:true})
 }
 function focusStop(i){
  jumpIndex=Math.max(0,Math.min(total-1,i));
  route[jumpIndex].focus({preventScroll:true});route[jumpIndex].scrollIntoView({block:'nearest'})
 }
 function caption(pad){
  const s=stopsList[page],mode=window.BWPad?.mode(),touch=mode?mode==='touch':coarse.matches;
  if(mode!=='pad')pad=null;
  const icon=k=>window.BWPad?.prompt(k==='A'?0:k,pad)||'A';
  const msg=typeof s.text==='function'?s.text(!!pad,touch):s.text;
  $('p').textContent=msg.replace(/\{(\w+)\}/g,(_,k)=>icon(k));
  $('.hint').textContent=starting&&!pad?'Find the full tour in Map whenever you want.':pad?icon('A')+' next  ·  D-pad left to go back  ·  '+icon(1)+' skip':
   touch?'Tap Next to continue · Look shows the view':'Click Next to continue · Look shows the view';
  dwell=Math.max(6.7,1.8+msg.split(/\s+/).length*.32)
 }
 function select(i,continuous=false){
  if(done||i<0)return;
  if(i>=total){if(starting)host.dataset.route='kai';return close()}
  page=i;elapsed=0;cut=!continuous;take=null;
  const s=stopsList[i];$('.new').hidden=i!==0||starting;
  host.dataset.stop=s.key;
  $('.stops span').textContent='Stops  ·  '+(i+1)+' / '+total;
  $('.place').textContent=s.place;$('.earn').textContent=s.award;
  $('h2').textContent=s.title;caption(currentPad());
  $('.back').disabled=!i;
  $('.next span').textContent=i===total-1?(starting?'Find Kai':'Play'):'Next';
  bars.forEach((bar,n)=>{
   bar.className=n<i?'past':n===i?'here':'';
   route[n].setAttribute('aria-current',n===i?'step':'false')
  });
  card.style.setProperty('--phase','1');
  card.scrollTop=0
 }
 const advance=()=>select(page+1);
 const back=()=>{if(page)select(page-1)};
 const pause=()=>preview(!viewing);
 $('.new').onclick=()=>{select(stopsList.findIndex(s=>s.key==='buoys'));btn.focus({preventScroll:true})};
 btn.onclick=advance;$('.back').onclick=back;$('.skip').onclick=close;
 $('.auto').onclick=pause;stops.onclick=()=>picker(list.hidden);
 root.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.target.closest('button'))return;
  if(!list.hidden||starting)return;advance()
 },{signal});
 // Empty space between the card and skip control is the shadow host itself.
 host.addEventListener('click',e=>{
  if(e.composedPath()[0]===host&&e.button===0&&viewing)preview(false)
 },{signal});
 function action(which){
  if(done)return;
  if(viewing)return preview(false);
  if(!list.hidden){
   const cols=getComputedStyle($('nav')).gridTemplateColumns.split(' ').length;
   if(which==='skip'||which==='stops')picker(false);
   else if(which==='next')route[jumpIndex].click();
   else if(['up','down','left','right'].includes(which))
    focusStop(jumpIndex+({up:-cols,down:cols,left:-1,right:1}[which]));
   return
  }
  if(which==='next'||which==='right')advance();
  else if(which==='skip')close();
  else if(which==='left')back();
  else if(which==='pause')pause();
  else if(which==='stops')picker(true)
 }
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Space:'next',Enter:'next',Escape:'skip',KeyP:'pause',KeyT:'stops'};
 window.addEventListener('keydown',e=>{
  if(host.parentElement?.inert||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||done||window.__VCHK?.pending)return;
  if(e.code==='Tab'){
   const visible=[...root.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled);
   const i=visible.indexOf(root.activeElement),n=(i+(e.shiftKey?-1:1)+visible.length)%visible.length;
   e.preventDefault();e.stopImmediatePropagation();visible[n]?.focus();return
  }
  if(!keys[e.code])return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if((e.code==='Enter'||e.code==='Space')&&root.activeElement?.matches('button:focus-visible')&&root.activeElement!==btn)
   return root.activeElement.click();
  action(keys[e.code])
 },{capture:true,signal});
 $('nav').addEventListener('focusin',e=>{const i=route.indexOf(e.target);if(i>=0)jumpIndex=i},{signal});
 select(0);btn.focus({preventScroll:true});
 function move(dt,cam){
  if(host.parentElement?.inert){padIndex=null;return}
  if(done||document.hidden||window.__VCHK?.pending)return;
  const pad=currentPad(),signature=[pad?.id||'',window.BWPad?.revision,window.BWPad?.mode(),coarse.matches].join('/');
  if(signature!==device){device=signature;caption(pad)}
  if(pad){
   const now=Array.from(pad.buttons||[],b=>!!b?.pressed);
   const key=padIndex===pad.index?[1,0,2,3,14,15,12,13].find(k=>now[k]&&!buttons[k]):-1;
   padIndex=pad.index;buttons=now;
   if(key>=0)action(({1:'skip',0:'next',2:'pause',3:'stops',14:'left',15:'right',12:'up',13:'down'})[key])
  }else padIndex=null;
  if(done)return;
  const s=stopsList[page],step=Math.min(.12,Math.max(0,dt));
  if(!take){
   take=previous||frame(s,cam,0);
   // Only glide across short open routes. Across town, cut between shots
   // rather than flying through architecture, walls, or the far edge of land.
   const target=frame(s,cam,0),span=Math.hypot(target[0]-take[0],target[2]-take[2]);
   travel=cut||still||s.key==='market'||stopsList[page-1]?.key==='market'||span>14||span<.2?0:Math.min(1.25,.28+span*.09)
  }
  if(list.hidden)elapsed+=step;
  const shown=Math.max(0,elapsed-travel),progress=Math.min(1,shown/dwell);
  const view=frame(s,cam,still?0:ease(progress)-.5);
  const p=elapsed<travel?pan(take,view,elapsed/travel):view;
  const [x,y,z,a,dip]=previous=p;
  cam.position.set(x,y,z);
  cam.lookAt(x-Math.sin(a)*Math.cos(dip),y-Math.sin(dip),z-Math.cos(a)*Math.cos(dip));
  cam.updateMatrixWorld();
 }
 return {move,cancel(){if(done)return;done=true;ac.abort();finish()}}
}
