// Balloon Pop rules. Pure and repeatable: a seed, the round number and the
// recorded shots give the same score on every device and on the server.
// Lengths are whole millimetres on the balloon plane, times whole milliseconds.
export const ROUNDS=3,ROUND_MS=30000,BBS=30,FLIGHT=110,DROP=24,COOL=230;
export const BOARD=Object.freeze({x:1360,low:1180,high:2860});
export const RAILS=[{y:2660,range:300,period:5200},{y:1370,range:300,period:4300}];
export const WHEELS=[{x:-660,y:2015,r:355,period:9000,turn:1},{x:660,y:2015,r:355,period:7400,turn:-1}];
export const GOLD=1,BLACK=2;
export const names=['Still','Moving','Spinning'];
export const COLOURS=[0xd8202c,0xf26a1b,0xf6c21c,0x2fa84a,0x1f7fd6,0x7a3fc0,0xee4f93,0x17a7a8];
function dice(seed){
 let s=seed>>>0||1;
 return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
}
// Every balloon hangs from real hardware: two rails, two wheels, five pegs.
const spots=[];
for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)spots.push({rail:j,u:i*430});
for(let j=0;j<2;j++)for(let i=0;i<6;i++)spots.push({wheel:j,u:i});
for(const [x,y] of [[0,2330],[0,2015],[0,1700]])spots.push({x,y});
for(let j=0;j<2;j++)spots.push({hub:j});
export const COUNT=spots.length;
// What is hung for a round: 0 empty, else a size, colour and kind.
export function hang(round,seed){
 const roll=dice(seed+round*7919),out=[];
 for(let i=0;i<COUNT;i++){
  const p=spots[i],hub=p.hub!=null;
  out.push({i,...p,r:hub?0:88,kind:0,colour:roll(COLOURS.length),live:!hub,points:10})
 }
 const pick=(from,to,put)=>{for(let k=0;k<40;k++){const b=out[from+roll(to-from)];if(b.kind)continue;put(b);return}};
 const black=b=>{b.kind=BLACK;b.points=-25},gold=b=>{b.kind=GOLD;b.r=56;b.points=50;b.live=true};
 if(round===1){pick(0,5,black);pick(5,10,black);pick(22,25,gold)}
 if(round===2){
  pick(0,5,black);pick(10,16,black);pick(16,22,black);pick(5,10,black);
  pick(0,5,gold);pick(5,10,gold);gold(out[25]);gold(out[26])
 }
 for(const b of out)if(!b.kind){
  if(round>0&&b.rail!=null)b.points=20;
  if(round>1&&b.wheel!=null)b.points=30
 }
 return out
}
// The motion starts from rest, so nothing jumps when a round begins.
const start=t=>t<900?t*t/1800:t-450;
export const railAt=(j,round,t)=>round<1?0:Math.round(RAILS[j].range*Math.sin((j?-1:1)*start(t)*2*Math.PI/RAILS[j].period));
export const wheelAt=(j,round,t)=>round<2?0:WHEELS[j].turn*start(t)*2*Math.PI/WHEELS[j].period;
export function place(b,round,t,out){
 if(b.rail!=null){out.x=b.u+railAt(b.rail,round,t);out.y=RAILS[b.rail].y}
 else if(b.wheel!=null){
  const w=WHEELS[b.wheel],a=b.u*Math.PI/3+wheelAt(b.wheel,round,t);
  out.x=Math.round(w.x+w.r*Math.sin(a));out.y=Math.round(w.y+w.r*Math.cos(a))
 }else if(b.hub!=null){out.x=WHEELS[b.hub].x;out.y=WHEELS[b.hub].y}
 else{out.x=b.x;out.y=b.y}
 return out
}
export const canFire=(state,t)=>state.bbs>0&&t>=0&&t<ROUND_MS&&t-state.last>=COOL;
export const begin=(round,seed)=>({round,balloons:hang(round,seed),bbs:BBS,last:-COOL,score:0,combo:0,best:0,shots:0,hits:0});
const at={x:0,y:0};
// x,y: where the sights point on the balloon plane when the trigger is pulled.
// The BB lands FLIGHT later and DROP lower, against the balloons as they are then.
export function shoot(state,t,x,y){
 if(!canFire(state,t))return null;
 state.bbs--;state.last=t;state.shots++;
 const Y=y-DROP;let hit=null,near=Infinity;
 for(const b of state.balloons)if(b.live){
  place(b,state.round,t+FLIGHT,at);
  // Slightly taller than wide, with 6 mm for the BB itself.
  const u=(x-at.x)/(b.r+6),v=(Y-at.y)/(b.r*1.16+6),d=u*u+v*v;
  if(d<=1&&d<near){near=d;hit=b}
 }
 if(!hit){state.combo=0;return {x,y:Y,hit,gain:0,times:1}}
 hit.live=false;
 if(hit.kind===BLACK){
  const gain=-Math.min(state.score,25);state.combo=0;state.score+=gain;return {x,y:Y,hit,gain,times:1}
 }
 state.hits++;state.combo++;state.best=Math.max(state.best,state.combo);
 const times=Math.min(4,1+Math.floor((state.combo-1)/5)),gain=hit.points*times;
 state.score+=gain;return {x,y:Y,hit,gain,times}
}
export const cleared=state=>!state.balloons.some(b=>b.live&&b.kind!==BLACK);
export const spare=state=>cleared(state)?state.bbs*5:0;
export const ends=(state,t)=>t>=ROUND_MS+FLIGHT||(state.bbs<1||cleared(state))&&t>=state.last+FLIGHT;
export const stars=score=>score>=2200?3:score>=1300?2:score>=500?1:0;
// The server replays shots with exactly these calls. rounds: [[t,x,y]...] x3.
export function replay(seed,rounds){
 if(!Array.isArray(rounds)||rounds.length!==ROUNDS)return null;
 let score=0,hits=0,shots=0;
 for(let r=0;r<ROUNDS;r++){
  const s=begin(r,seed);
  if(!Array.isArray(rounds[r])||rounds[r].length>BBS)return null;
  for(const row of rounds[r]){
   if(!Array.isArray(row)||row.length!==3||!row.every(Number.isInteger)||Math.abs(row[1])>4000||row[2]<-1000||row[2]>5000||cleared(s))return null;
   if(!shoot(s,...row))return null
  }
  score+=s.score+spare(s);hits+=s.hits;shots+=s.shots
 }
 return {score,hits,shots,stars:stars(score)}
}
