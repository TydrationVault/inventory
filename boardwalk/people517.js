import {fishingT} from './fishing-pier25.js';
import {baitApproach} from './dock.js';
import {dotApproach,kiosks} from './layout.js';
import {lookout689 as post689} from './rescue-layout689.js';
// What the visitors say, and what they know about this player. Words only: no network, no AI service, nothing leaves this page.
// The page passes on results it already has (BWPeople.rpc) and events (BWPeople.note). visitors5165.js decides who reacts.
export const lines={
 snack:['Two scoops, please!','Save me a waffle cone.','Mango or strawberry?','I smell popcorn!'],
 gift:['How much for the little boat?','This one’s going on my shelf.','Look at these shells!','I’ll take the blue one.'],
 surf:['That set looks good!','Ready for another wave?','Watch for the next swell.','I’ll meet you at Surf School.'],
 volley:['What a save!','Who’s up next?','Right down the line!','Nice spike!'],
 playBall:['Mine!','Over here!','Set me up!','Go long!','Got it!','Here it comes!','Your turn!'],
 dock:['There go the jet skis!','Think they’re biting today?','I’m going out on the next boat.','Look off the bow!'],
 wave:['Hey there!','Hi! Nice to see you!','Oh, hi!','Hello, friend!','Hey! Great day for the pier!'],
 hello:['Love your outfit!','Have fun today!','Busy day on the pier!','Cool style!','You look ready to win something!'],
 aside:['Oops, sorry!','Go ahead!','After you!'],
 splash:['Whoa, what a splash!','Nice jump!','How’s the water?','I want to jump in too!'],
 bigcatch:['Wow, look at that fish!','What a catch!','That one is huge!','How did you reel that in?'],
 catch:['Nice fish!','You make fishing look easy.','Fresh catch! Good one!'],
 perfect:['A perfect round! Wow!','You didn’t miss once!','Teach me how you do that!'],
 round:['Nice round!','You’re good at this!','Great throwing!'],
 rare:['No way! Look at that prize!','That’s a rare one!','So lucky! I want one too!','Did you see that? Wow!'],
 cape:['Is that a skill cape? Wow!','That cape looks so cool!','You really earned that cape.'],
 dog:['Aww, what a cute dog!','Who’s a good dog?','Your dog is the best!'],
 watch:['Come on, you can do it!','I’m cheering for you!','Good throw!','One more! You’ve got this!'],
 wheel:['Let’s see where it lands!','One big spin!','That wheel really moves!'],
 stage:['I love the Vault show.','What’s in there this time?','Come on, something rare!'],
 shop:['Which lamp should I get?','I need more bait.','Just looking, thanks!'],
 drink:['This is so good!','Just what I needed.','Cold drink, warm sand. Perfect.'],
 sit:['My feet need a break.','This is the best spot.','Listen to the waves.'],
 sand:['This tower needs a flag.','Careful, don’t step on my castle!','More water, then it holds.'],
 gull:['Here, gull! Catch!','That one took my fries!','They always know who has snacks.'],
 talk:['Is that the bell at the arena?','So then I hit all six cans!','Did you try the back row?','I’m saving up for a dog.','My best is seven rings.'],
 home:['What a day!','Same time tomorrow?','I’m tired, but that was fun.'],
 // The lines the visitors had before this update
 start:['Come on, let’s go play on the pier!','Race you to the boardwalk!'],
 view:['We can see the lighthouse from here!','I can see the jet skis!','I can see the games from here!','Look at that boat!'],
 aim:['One more throw. I’ve got this.','I want to try the rings first.','Watch the back row!','Try it off the backboard!','A little higher this time.','Aim for the gold one!','Can you knock down all six?'],
 after:['That was so close!','Next round is yours.','I’ll get the next one.','Let’s try the hoop next.'],
 leave:['Let’s head back before sunset.','I’ll take the window seat.','How about ice cream on the way home?']
};
// Only things this page KNOWS the player has not done yet. near = where the line makes sense ([x,z,within metres]).
const hints=[
 ['cans','You haven’t tried Can Knockdown yet. It’s right over there!',[-1.8,kiosks[1].z,17]],
 ['hoops','You haven’t tried Hoop Shot yet. It’s right over there!',[-1.8,kiosks[2].z,17]],
 ['rings','You haven’t tried Ring Toss yet. It’s right over there!',[-1.8,kiosks[0].z,17]],
 ['wheel','Your free Ticket Wheel spin is waiting!',[6.755,105.1,12]],
 ['fish','You haven’t caught a fish yet. Try one of the fishing spots!',[0,fishingT.center,14]],
 ['sell','You can sell your fish at the bait counter.',[...baitApproach,14]],
 ['prize','Got tickets? Look at the Prize Shop!',[...dotApproach,14]],
 ['dog','Meet Rosie and Biscuit at Salty Paws!',[-27.6,-42.45,14]],
 ['kai','Kai has a job for you. He’s by the surfboards.',[45.7,42.55,30]],
 ['mack','Mack could use a hand at the lifeguard tower.',[...post689.approach,30]]
];
const REST=330,store=new Map();                       // seconds before the same words may be heard again
let known={},queue=[],lastHint=-999,told=new Set();
const now0=()=>performance.now()/1000;
export function fresh(text,t){return t-(store.get(text)??-1e9)>=REST}
export function spoken(text,t){store.set(text,t);if(store.size>400)store.delete(store.keys().next().value)}
export function line(kind,t){
 const all=lines[kind];if(!all)return null;
 const free=all.filter(s=>fresh(s,t));
 return free.length?free[Math.floor(Math.random()*free.length)]:null
}
export function hint(t,x,z){
 if(t-lastHint<150||t<35)return null;
 const free=hints.filter(([id,s,[a,b,r]])=>known[id]===false&&!told.has(id)&&fresh(s,t)&&Math.hypot(x-a,z-b)<r);
 if(!free.length)return null;
 const [id,text,[ax,az]]=free[Math.floor(Math.random()*Math.min(3,free.length))];
 return {text,x:ax,z:az,used(){lastHint=t;told.add(id)}}
}
export function note(kind,data={}){
 queue.push({kind,data,at:now0()+(data.after||0)});if(queue.length>8)queue.shift()
}
// Events wait at most four seconds for somebody who can see the player.
export function due(){
 const t=now0();queue=queue.filter(e=>t-e.at<4);
 const i=queue.findIndex(e=>t>=e.at);return i<0?null:queue.splice(i,1)[0]
}
function know(name,p,d){
 const s=d.state?.games||d.state?.book?d.state:d;
 if(Array.isArray(s.games?.list))for(const g of s.games.list)known[g.key]=!!(known[g.key]||g.best>0);
 if(Array.isArray(s.book)){known.fish=s.book.length>0;if(Array.isArray(s.fish))known.sell=known.sold||s.fish.length<3?undefined:false}
 if(Array.isArray(s.prizes)&&known.prize===undefined)known.prize=s.prizes.some(i=>i.have)?true:Number(s.tickets)>=300?false:undefined;
 if(Array.isArray(s.dogs))known.dog=s.dogs.length>0||s.adoption_step>=3;
 if(name==='bw_wheel516')known.wheel=d.remaining>0;
 if(name==='game_start'&&p?.p_game)known[p.p_game.split(':')[0]]=true;
 if(name==='fish_sell_pearls'){known.sold=true;known.sell=true}
 if(name==='bw_purchase')known.prize=true;
 if(name==='surf_state'||name==='surf_step')for(const k of ['kai','mack']){const g=d[k];if(g&&g.ok)known[k]=g.stepNo>0}
}
let who=null;
export function rpc(name,p,d,user=null){
 try{
  if(!d||typeof d!=='object')return;
  if(user!==who){reset();who=user}
  know(name,p,d);
  if(name==='fish_reel'&&d.caught&&d.fish){
   const f=d.fish,big=!['common','uncommon'].includes(String(f.rarity).toLowerCase())||Number(f.w)>=25;
   if(big||f.first)note(big?'bigcatch':'catch')
  }else if(name==='game_finish'){
   if(Number(d.perfect_bonus)>0)note('perfect');else if(Number(d.stars)>=2)note('round')
  }else if(name==='bw_claim_cape515'&&d.added)note('cape')
 }catch{}
}
// Kai and Mack: the first hello keeps its words and its voice. Coming back soon after gets a short new one instead of the same again.
const returning={kai:['You’re back!','Hey again!','What’s up?','Good waves!'],
 mack:['Back again?','All quiet.','Hey! Ready?','Stay safe!']};
const met={};
export function again(who,greeting){
 const t=now0(),last=met[who];met[who]={greeting,t};
 if(!last||last.greeting!==greeting||t-last.t>600)return null;
 const free=(returning[who]||[]).filter(x=>fresh(x,t)),text=free[Math.floor(Math.random()*free.length)];
 if(text)spoken(text,t);return text||null
}
export function reset(){known={};queue=[];told=new Set();lastHint=-999}
globalThis.BWPeople={rpc,note,reset,again,get known(){return {...known}}};
// The page may have read the player's state before this file was here.
if(globalThis.BWPeopleFirst){rpc(...globalThis.BWPeopleFirst);globalThis.BWPeopleFirst=null}
