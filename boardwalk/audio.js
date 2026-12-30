import {tidalSound} from './tidal-sound.js';
import {voiceLines64} from './conversation64.js';
import {voiceBank,voiceDirector} from './visitor-chatter20.js';
import {centerZ,radius} from './dock.js?v=7f56554600';
import {market149 as supplyArc,trainer149 as petArc} from './layout.js?v=0728212e06';
import {impacts,renderImpact} from './impacts.js?v=18a1fb25';
// Base mix gain (-1.94 dB). Apply once before each user slider, including saved settings.
const baseTrim63=.8;
// Shore wash builds from the sand to the outer rail. Small additional lift
// at the three booths. No discontinuity at the old z=34 cut-off.
export function oceanLevel(z,playing=false,x=0){
 const u=Math.max(0,Math.min(1,(z+5)/80));
 const original=.095+.475*u*u*(3-2*u)+(playing?.055:0);
 // Keep beach volume unchanged. Ease into the quieter mix by the pier arch.
 const path=Math.min((6-Math.abs(x))/2,(z+1.4)/4.4,(centerZ-z)/3);
 const deck=(radius+3-Math.hypot(x,z-centerZ))/3;
 const pier=Math.max(0,Math.min(1,Math.max(deck,path)));
 return original*(1-.75*pier*pier*(3-2*pier))
}
// One soundscape per visit. An early resume from the Enter gesture is best on iOS.
export function soundscape(signal,settings,ctx,places=null){
 let ac=ctx,dead=false;
 try {ac ||= new AudioContext()}catch{return {step(){},tick(){},destroy(){}}}
 const gain=(parent,v=1)=>{const g=ac.createGain();g.gain.value=v;g.connect(parent);return g};
 const master=gain(ac.destination,0),music=gain(master,0),clips={};
 // Fold the coastal ambience and world effects down below the surface.
 // Music and player microphones remain on their own paths.
 const waterBus=gain(master),muffled=gain(master,0),bubbles=gain(master,0);
 const shore=gain(waterBus),surf=gain(shore,0),feet=gain(shore,0);
 const filter=ac.createBiquadFilter?.();
 if(filter){
  filter.type='lowpass';filter.frequency.value=660;filter.Q.value=-2;
  shore.connect(filter);filter.connect(muffled)
 }
 const arcade=gain(master,0),visitors=gain(feet,0);
 const resume=()=>{if(!dead&&ac.state!=='running')ac.resume().catch(()=>{})};
 resume();
 for(const key of ['pointerdown','keydown','touchend'])window.addEventListener(key,resume,{signal,passive:true});
 const load=async key=>{
  const r=await fetch(new URL(key+'.mp3',import.meta.url),{signal});if(!r.ok)throw Error(key);
  const buf=await ac.decodeAudioData(await r.arrayBuffer());if(!dead)clips[key]=buf
 };
 for(const name of ['surf','wood','sand','dunes','angler-hello','trainer','kai-hello','pip','bob516','fish-cast5166','fish-hook5166','fish-crank5166','fish-land5166','jet516','atv516','prize516',...Array.from({length:5},(_,i)=>'mack515-'+i),voiceBank])load(name).catch(e=>{if(!dead&&!signal.aborted)console.warn('Boardwalk audio unavailable',name,e.message)});
 // One short clip for the whole visit. If the first receipt beats
 // decoding, let that receipt ring only while it is still on screen.
 const bark24=load('happy-dog24').catch(()=>{});
 let lastDog24=-1;
 function happyDog24(volume,small){
  const can=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden;
  if(!can())return;
  resume();
  const when=performance.now();
  bark24.then(()=>{
   const clip=clips['happy-dog24'];
   if(!can()||!clip||ac.state!=='running'||performance.now()-when>700||ac.currentTime-lastDog24<.18)return;
   lastDog24=ac.currentTime;
   play('happy-dog24',feet,0,clip.duration,.005,.04,small?1.13:.96,volume*.82)
  })
 }
 const gulp=load('slurp150').catch(()=>{});
 function slurp150(){
  const can=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden;
  if(!can())return;
  resume();
  const now=performance.now();
  gulp.then(()=>{
   if(can()&&ac.state==='running'&&clips.slurp150&&performance.now()-now<700)
    play('slurp150',feet,0,clips.slurp150.duration,.002,.025,1,1.12)
  })
 }
 const unlockReady=load('unlock').catch(()=>{});
 function unlock148(valid){
  const enabled=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden;
  if(!enabled())return;
  resume();
  function sound(){
   if(!enabled()||ac.state!=='running'||!valid())return;
   if(!clips.unlock){fairCue('point');return}
   play('unlock',feet,0,clips.unlock.duration,.002,.035,1,1.1)
  }
  if(clips.unlock&&ac.state==='running')sound();
  else {
   // Loading can finish before iOS has resumed the context. If the clip
   // takes too long, use the existing synthesized reward cue exactly once.
   let fired=false;
   const tryCue=()=>{
    if(fired||!enabled()||!valid()||ac.state!=='running')return;
    fired=true;ac.removeEventListener('statechange',tryCue);sound()
   };
   Promise.race([unlockReady,new Promise(r=>setTimeout(r,280))]).then(()=>{
    if(ac.state!=='running'){
     ac.addEventListener('statechange',tryCue,{signal});
     setTimeout(()=>ac.removeEventListener('statechange',tryCue),4500)
    }
    tryCue()
   })
  }
 }
 const last={wood:-1,sand:-1};
 let wave=0,song=0,bag=[],recent=-1;
 const playing=new Set();
 function play(key,bus,offset,len,fadeIn,fadeOut,rate=1,volume=1){
  const src=ac.createBufferSource(),now=ac.currentTime+.015,g=gain(bus,0);
  src.buffer=clips[key];src.playbackRate.value=rate;src.connect(g);
  const end=now+len/rate;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+fadeIn);
  g.gain.setValueAtTime(volume,end-fadeOut);g.gain.linearRampToValueAtTime(0,end);
  playing.add(src);src.onended=()=>{playing.delete(src);src.disconnect();g.disconnect()};src.start(now,offset,len);return end
 }
 const parts=[[0,28],[26,29],[53,28],[79,32]];
 // Share each theme across the counter, its menu and the activity.
 // The outer band fades toward the coast. Hysteresis prevents switching
 // back and forth between neighboring games as a player turns or strafes.
 const zones=[],add=(key,x,z,inner,outer)=>zones.push({key,x,z,inner,outer});
 if(places){
  const {shop,spots,kiosks}=places;
  add('tackle-shop',shop.x,shop.z+.45,.54,1.38);
  for(const p of spots)if(!p.retired)add('tackle-shop',p.x,p.z,.49,1.08);
  // Beach sound fades in from the edge of Coco's stools. Keep the
  // approach to the stairs and the other counters on their own tracks.
  add('tiki-reggae',19.5,6.3,1.65,3.18);
  add('pet-lesson',...petArc.at(0,.90),.65,1.37);
  for(const k of kiosks)if(k.id!=='prizes')add('pier-'+k.id,k.x+k.s*1.03,k.z+k.c*1.03,.53,1.24)
 }
 let nearby=null,amount=0,menu=null,radio147=false;
 // Brief passes through another booth's fringe stay on the map mix.
 // A cast, game or lesson always wins without a delay.
 let candidate=null,presentAt=0,focusKey=null,voiceFree=0;
 function settle(key,t,active){
  if(active){candidate=active;presentAt=t;return active}
  if(candidate!==key){candidate=key;presentAt=t+.72}
  return t>=presentAt?key:null
 }
 function sayOnce(key,volume){
  if(dead||!clips[key]||settings.muted||document.hidden||!settings.effects||!settings.master||
     ac.state!=='running'||Math.max(voiceFree,voiceEnd,visitorEnd)>ac.currentTime||focusKey)return false;
  const len=clips[key].duration;
  voiceFree=ac.currentTime+len+.24;
  play(key,feet,0,len,.008,.04,1,volume);return true
 }
 function vicinity(x,z,outside,trainer){
  let next=null,best=Infinity;
  amount=0;
  if(outside)for(const p of zones){
   if(!trainer&&p.key==='pet-lesson')continue;
   const d=Math.hypot(x-p.x,z-p.z),hold=p.key===nearby?.key;
   if(d>=p.outer-(hold?0:.24))continue;
   const score=(d-p.inner)/(p.outer-p.inner)-(hold?.28:0);
   if(score>=best)continue;
   next=p;best=score;
   const u=Math.max(0,Math.min(1,(p.outer-d)/(p.outer-p.inner)));
   amount=u*u*(3-2*u)
  }
  nearby=next;
  return next?.key
 }
 function menuMusic(id){
  menu=['pet-lesson','tackle-shop'].includes(id)?id:null;
  if(menu&&!settings.muted&&settings.music)resume()
 }
 const loops=new Map(),loading=new Set(),retryAt=new Map();
 const hallTheme='breakwater5165',atvTheme='atv-course662';
 let arenaMode='',resumeHall=0;
 // The hall shares the unlocked Boardwalk AudioContext. The fight engine
 // owns its own music while in combat, including a 500 ms fade on return.
 function arena516(mode){
  if(dead||arenaMode===mode)return;
  const t=ac.currentTime;
  if(arenaMode==='fight')resumeHall=t+.52;
  arenaMode=mode;
  for(const bus of [music,arcade,surf]){
   bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(0,t)
  }
  for(const l of loops.values())l.src.stop();
  loops.clear();
  if(mode==='hall')resume()
 }
 // Only passengers enter this music state. Synchronize to the elapsed
 // trip time even if the first decode finishes after the boat leaves.
 let tourAt674=null,windSource674=null,listener674=[0,0,0,1,0];
 const tourKey674='sea-breeze674';
 function tour674(active,elapsed=0){
  if(active){
   // A quick rejoin needs the boat's current music position, not the
   // fading source from a previous trip.
   if(tourAt674===null&&loops.has(tourKey674)){
    const old=loops.get(tourKey674),t=ac.currentTime;
    loops.delete(tourKey674);
    old.bus.gain.setTargetAtTime(0,t,.036);
    old.src.stop(t+.18)
   }
   tourAt674=Date.now()/1000-elapsed;resume()
  }else tourAt674=null
 }
 // Both seats share one clock. Seek to it if the first play has to
 // wait for decoding. The wake effects use the effects slider, not music.
 const wakeSong='wake-run675',wakeFx='wake-fx675';
 let tubeAt=null,towEngine=null,loadingBoat=null;
 function tube675(active,elapsed=0){
  if(!active){
   tubeAt=null;
   if(towEngine){
    const t=ac.currentTime;
    towEngine.bus.gain.setTargetAtTime(0,t,.075);
    towEngine.src.stop(t+.36);towEngine=null
   }
   return
  }
  if(tubeAt===null&&loops.has(wakeSong)){
   const old=loops.get(wakeSong),t=ac.currentTime;
   loops.delete(wakeSong);old.bus.gain.setTargetAtTime(0,t,.036);old.src.stop(t+.18)
  }
  tubeAt=Date.now()/1000-elapsed;resume();
  if(!clips[wakeFx]&&!loadingBoat)loadingBoat=load(wakeFx).catch(()=>{}).finally(()=>loadingBoat=null)
 }
 function wakeMix(t){
  if(tubeAt===null||dead||!clips[wakeFx]||ac.state!=='running')return;
  if(!towEngine){
   const src=ac.createBufferSource(),bus=gain(feet,0);
   src.buffer=clips[wakeFx];src.loop=true;src.loopStart=0;src.loopEnd=8;
   src.connect(bus);src.start();playing.add(src);
   src.onended=()=>{playing.delete(src);src.disconnect();bus.disconnect()};
   towEngine={src,bus}
  }
  const age=Date.now()/1000-tubeAt;
  const load=Math.max(0,Math.min(1,(age-6)/7,(138-age)/7));
  const rev=load*(.965+.027*Math.sin(age*.91)+.015*Math.sin(age*1.65));
  const {src,bus}=towEngine;
  bus.gain.setTargetAtTime(.05+.082*rev,t,.17);
  src.playbackRate.setTargetAtTime(.71+.44*rev,t,.20)
 }
 function tubeJump675(){
  if(tubeAt!==null&&clips[wakeFx]&&!dead&&settings.effects&&!settings.muted)
   play(wakeFx,feet,9.05,.9,.04,.16,1.17+Math.random()*.16,.29)
 }
 function tubeSplash675(height){
  if(tubeAt===null||!clips[wakeFx]||dead||!settings.effects||settings.muted)return;
  const impact=Math.min(1,Math.sqrt(Math.max(.01,height)/2));
  play(wakeFx,feet,10.007,1.3+impact*.94,.02,.32,1.15-impact*.24+Math.random()*.08,.19+.34*impact)
 }
 const fxKey674='launcher674';
 load(fxKey674).catch(()=>{});
 function listenerView674(cam){
  const e=cam.matrixWorld.elements,p=cam.position;
  listener674=[p.x,p.y,p.z,e[0],e[2]]
 }
 function ears674(p,self,reach){
  if(self)return [1,0];
  const [x,y,z,u,v]=listener674,a=p.x-x,b=p.z-z,d=Math.hypot(a,b,(p.y-y)*.52);
  return [Math.min(1,Math.max(0,1-d/reach)*1.18),Math.max(-.93,Math.min(.93,(u*a+v*b)/Math.max(3,d)))]
 }
 function stereo674(pan){
  const out=ac.createStereoPanner?.()||ac.createGain();
  if(out.pan)out.pan.value=pan;
  out.connect(feet);return out
 }
 // A soft stereo breeze for the deployed wing. The lift-off and snap keep
 // their own envelopes. Join the noise across its loop, with no pulsing LFO.
 let breeze684=null,bike684=null;
 function airBed684(rubber){
  const key=rubber?'treads684':'breeze684';
  if(clips[key])return clips[key];
  const hz=12000,n=hz*(rubber?3:9),channels=rubber?1:2;
  const buffer=ac.createBuffer(channels,n,hz),join=hz*.14;
  for(let c=0;c<channels;c++){
   const samples=buffer.getChannelData(c);
   let slow=0,mid=0,fast=0,silk=0;
   for(let i=0;i<n+join;i++){
    const white=Math.random()*2-1;
    slow+=.036*(white-slow);
    mid+=.172*(white-mid);
    fast+=.48*(white-fast);
    silk+=.34*(mid-silk);
    const v=rubber?.92*(mid-slow)+.24*(fast-mid):.94*(silk-slow)+.057*(fast-mid);
    if(i<n)samples[i]=v;
    else{
     const j=i-n,a=j*1.5707963/join;
     samples[j]=samples[j]*Math.sin(a)+v*Math.cos(a)
    }
   }
  }
  return clips[key]=buffer
 }
 function wing684(level,pan){
  if(dead||signal.aborted||ac.state!=='running'||!settings.effects||settings.muted||document.hidden)level=0;
  const t=ac.currentTime;
  if(!level){
   if(breeze684){
    const {src,bus}=breeze684;breeze684=null;
    bus.gain.setTargetAtTime(0,t,.085);src.stop(t+.58)
   }
   return
  }
  if(!breeze684){
   const out=stereo674(0),bus=gain(out,0),src=ac.createBufferSource();
   src.buffer=airBed684(false);src.loop=true;src.connect(bus);src.start(t,Math.random()*6);playing.add(src);
   src.onended=()=>{playing.delete(src);src.disconnect();bus.disconnect();out.disconnect()};
   breeze684={src,bus,out}
  }
  const {src,bus,out}=breeze684;
  bus.gain.setTargetAtTime(.205*level,t,.36);
  if(out.pan)out.pan.setTargetAtTime(.38*pan,t,.30);
  src.playbackRate.setTargetAtTime(.72+.16*level,t,.45)
 }
 // A quiet load-sensitive hub motor, tyre contact and a short landing
 // thump. Reuse one node graph per ride. The effects slider controls it.
 function cycleSound684(state){
  const t=ac.currentTime;
  if(!state||dead||signal.aborted||state.deep||!settings.effects||settings.muted||document.hidden||ac.state!=='running'){
   if(bike684){
    const {drive,tyre,wheel,motor}=bike684;bike684=null;
    drive.gain.setTargetAtTime(0,t,.035);tyre.gain.setTargetAtTime(0,t,.04);
    wheel.stop(t+.21);motor.stop(t+.21)
   }
   return
  }
  const pace=Math.min(1,Math.abs(state.speed||0)/13.5),air=state.suspension683?.air??state.air;
  if(!bike684){
   if(pace<.012)return;
   const drive=gain(feet,0),tyre=gain(feet,0),wheel=ac.createBufferSource(),motor=ac.createOscillator();
   wheel.buffer=airBed684(true);wheel.loop=true;wheel.connect(tyre);
   motor.type='triangle';motor.connect(drive);
   for(const [src,g] of [[motor,drive],[wheel,tyre]]){
    src.onended=()=>{playing.delete(src);src.disconnect();g.disconnect()};
    playing.add(src);src.start()
   }
   bike684={drive,tyre,wheel,motor,air,previous:pace}
  }
  const ride=bike684,load=Math.min(1,Math.max(0,(pace-ride.previous)*13));
  if(state.bump684>.6&&t>=(ride.nextTap||0)){
   hullSound(false,Math.min(1,.18+.06*state.bump684));ride.nextTap=t+.27
  }else if(ride.air&&!air&&pace>.12)hullSound(false,.25+.48*pace);
  ride.air=air;ride.previous=pace;
  const p=Math.sqrt(pace);
  ride.wheel.playbackRate.setTargetAtTime(.37+pace*.94,t,.06);
  ride.tyre.gain.setTargetAtTime(air?0:p*(state.wet?.225:.147),t,.045);
  ride.motor.frequency.setTargetAtTime(93+pace*235+16*load,t,.09);
  ride.drive.gain.setTargetAtTime((air?.004:.014+load*.013)*p,t,.077)
 }
 function wind674(level,pan){
  if(dead||!level&&!windSource674)return;
  if(!windSource674){
   const len=ac.sampleRate*4,b=ac.createBuffer(1,len,ac.sampleRate),v=b.getChannelData(0);
   let lp=0;
   for(let i=0;i<len;i++){
    const n=2*Math.random()-1;
    lp+=.16*(n-lp);
    v[i]=(.39*lp+.034*n)*(.87+.13*Math.sin(i*8*Math.PI/len))
   }
   const out=stereo674(pan),bus=gain(out,0),src=ac.createBufferSource();
   src.buffer=b;src.loop=true;src.connect(bus);src.start();playing.add(src);windSource674={src,bus,out}
  }
  const {src,bus,out}=windSource674,t=ac.currentTime;
  bus.gain.setTargetAtTime(level*.69,t,.12);
  if(out.pan)out.pan.setTargetAtTime(pan,t,.11);
  src.playbackRate.setTargetAtTime(.71+.39*level,t,.14);
  if(!level){
   windSource674=null;
   src.onended=()=>{playing.delete(src);src.disconnect();bus.disconnect();out.disconnect()};
   src.stop(t+.75)
  }
 }
 function launch674(cue,where,self){
  if(dead||signal.aborted||ac.state!=='running'||settings.muted||document.hidden||!settings.effects)return;
  const [level,pan]=ears674(where,self,cue==='boom'||cue==='snap'?61:35);
  if(level<=.001)return;
  const out=stereo674(pan),bus=gain(out,level),t=ac.currentTime+.01;
  // Keep the motor and charge envelopes independent of the recordings,
  // so a quiet switch press never gets the gain of the launch transient.
  function tone(wave,start,end,duration,volume,delay=0){
   const o=ac.createOscillator(),g=gain(bus,0),at=t+delay;
   o.type=wave;o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+duration);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+Math.min(.033,.2*duration));
   g.gain.setValueAtTime(volume,at+duration*.66);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
   o.connect(g);o.start(at);o.stop(at+duration);o.onended=()=>{o.disconnect();g.disconnect()}
  }
  const clips674={press:[.18,.4,.82,.68],open:[4.93,1.48,1.11,2.15],close:[4.95,1.58,1.26,1.98],boom:[6.92,2.23,1,.69],snap:[1.94,.6,1.04,1.22]};
  const hit=clips674[cue];
  if(hit&&clips[fxKey674])play(fxKey674,bus,...hit.slice(0,2),.005,.068,hit[2],hit[3]);
  if(cue==='paid'){tone('sine',781,786,.15,.12);tone('sine',1176,1174,.38,.11,.095)}
  if(cue==='down'){tone('sine',148,70,1.16,.167);tone('triangle',321,175,1.1,.048)}
  if(cue==='open'||cue==='close'){
   tone('triangle',cue==='open'?82:122,cue==='open'?124:77,1.22,.136);
   tone('sine',130,47,.22,.221,1.12)
  }
  if(cue==='charge'){tone('triangle',142,813,.95,.073);tone('sine',55,186,.95,.19)}
  if(cue==='boom')tone('sine',119,41,.69,.246);
  if(cue==='snap'){tone('sine',218,81,.18,.29);tone('triangle',136,47,.28,.087,.065)}
  setTimeout(()=>{bus.disconnect();out.disconnect()},3000)
 }
 function mix(key,volume,t){
  if(key&&!clips[key]&&!loading.has(key)&&t>=(retryAt.get(key)||0)){
   loading.add(key);
   load(key).catch(()=>retryAt.set(key,t+20)).finally(()=>loading.delete(key))
  }
  // Stay on the map mix while a download is pending. A response for
  // an attraction we've left can only fill its cache, never start music.
  if(!clips[key]||ac.state!=='running')key=null;
  if(key&&!loops.has(key)){
   const src=ac.createBufferSource(),bus=gain(arcade,0);
   src.buffer=clips[key];src.loop=true;src.connect(bus);playing.add(src);
   src.onended=()=>{playing.delete(src);src.disconnect();bus.disconnect()};
   loops.set(key,{src,bus,target:0,until:t+4});
   const at=key===tourKey674?tourAt674:key===wakeSong?tubeAt:null;
   src.start(0,at!==null?Math.max(0,Date.now()/1000-at)%src.buffer.duration:0)
  }
  for(const [id,l] of loops){
   const target=id===key?volume*(key===wakeSong?.69:key===tourKey674?.72:key==='tiki-reggae'?.84:key===hallTheme?.5:key===atvTheme?.74:key==='surf-session655'?.70:1):0;
   if(target!==l.target){
    l.target=target;
    l.bus.gain.setTargetAtTime(target,t,.54);
    if(!target)l.until=t+5.5
   }
   if(!target&&t>=l.until){loops.delete(id);l.src.stop()}
  }
  return key?volume:0
 }
 // A regulator exhale built from short, rising resonances and filtered
 // air. Keep one mono buffer and one active exhale per visit at most.
 function exhale(){
  const hz=ac.sampleRate,buf=ac.createBuffer(1,Math.ceil(hz*1.49),hz),out=buf.getChannelData(0);
  let low=0,high=0;
  for(let i=0;i<out.length;i++){
   const noise=Math.random()*2-1;
   low+=.038*(noise-low);high+=.115*(noise-high);
   out[i]=(low*.72+high*.18)*Math.sin(Math.PI*i/out.length)**2
  }
  for(let j=0;j<42;j++){
   const start=Math.floor(hz*(.05+Math.random()**1.36*1.2)),freq=141+Math.random()**2*820;
   const length=.05+Math.random()*.14,level=.028+Math.random()*.115;
   for(let i=0;i<hz*length;i++){
    const t=i/hz,x=t/length;
    out[i+start]+=level*Math.sin(Math.PI*x)*Math.exp(-2.2*x)*Math.sin(2*Math.PI*freq*t*(1+.26*x))
   }
  }
  return buf
 }
 let submersed=false,nextBreath=0;
 function depthMix(depth,gear,t){
  const under=depth>.42&&!arenaMode;
  if(under!==submersed){
   submersed=under;
   waterBus.gain.setTargetAtTime(under?(filter?0:.34):1,t,.072);
   muffled.gain.setTargetAtTime(under?1.14:0,t,.072)
  }
  if(under&&filter)filter.frequency.setTargetAtTime(810-Math.min(9,depth)*39,t,.15);
  const audible=under&&!settings.muted&&!document.hidden&&settings.master>0&&settings.effects>0;
  bubbles.gain.setTargetAtTime(audible?settings.effects*(gear?.0078:.0052):0,t,.049);
  if(!audible||ac.state!=='running'||t<nextBreath)return;
  const breath=clips.diveBubbles??=exhale();
  nextBreath=play('diveBubbles',bubbles,0,breath.duration,.028,.12,.83+Math.random()*.24)+
   (gear?1.27:2.45)+Math.random()*.71
 }
 function tick(x,z,game=null,fishing=false,outside=true,trainer=true,depth=0,gear=false,activity=null){
  if(dead||signal.aborted)return;
  const t=ac.currentTime;
  const set=(g,v)=>g.gain.setTargetAtTime(v,t,.12);
  set(master,settings.muted||document.hidden?0:settings.master/100);
  updatePunch676();
  depthMix(depth,gear,t);
  if(arenaMode){
   const level=arenaMode==='hall'&&!settings.muted&&t>=resumeHall?baseTrim63*settings.music/100:0;
   mix(level?hallTheme:null,1,t);
   set(arcade,level);set(feet,settings.effects*.007);
   return
  }
  const booth=['rings','cans','hoops'].includes(game);
  const near=vicinity(x,z,outside,trainer);
  const activityTheme=activity==='atv'?atvTheme:activity==='surfboard'?'surf-session655':null;
  wakeMix(t);
  const active=tubeAt!==null?wakeSong:tourAt674!==null?tourKey674:booth?'pier-'+game:fishing?'tackle-shop':menu||activityTheme;
  const level=activity!=='tidal'&&settings.music&&!settings.muted&&!radio147?baseTrim63*settings.music/100:0;
  focusKey=active;
  const zone=settle(near,t,active);
  const theme=mix(level?zone:null,active?1:amount,t);
  music.gain.setTargetAtTime(level*(1-theme),t,level?.54:.12);
  set(arcade,level);
  set(feet,settings.effects*.007);
  // On the track keep only a faint coast bed under the engine.
  const oceanScale=activity==='tidal'?.07:tubeAt!==null?.31:tourAt674!==null?.42:activity==='atv'?.085:activity==='surfboard'?.68:1;
  set(surf,baseTrim63*settings.ocean*.01*oceanLevel(z,booth,x)*oceanScale);
  if(ac.state!=='running')return;
  if(clips.surf&&t>=wave){
   wave=play('surf',surf,Math.random()*3,28+Math.random()*4,2.4,2.5,.96+Math.random()*.08)-2.42;
  }
  // Keep the coastal bed moving under a long cast so there is a
  // phrase ready immediately on return, even after several full loops.
  if(clips.dunes&&t>=song){
   if(!bag.length)bag=[0,1,2,3];
   const ok=bag.filter(i=>i!==recent),pick=ok[Math.floor(Math.random()*ok.length)];
   bag.splice(bag.indexOf(pick),1);recent=pick;
   const [start,len]=parts[pick];
   song=play('dunes',music,start,len,3,3)-2.9
  }
 }
 function step(material,speed=0,landed=false){
  const k=material==='sand'?'sand':'wood';if(dead||!clips[k]||ac.state!=='running')return;
  const i=last[k]=(last[k]+1+Math.floor(Math.random()*5))%6;
  const run=landed?0:Math.max(0,Math.min(1,(speed-2.65)/2.66));
  // Fades finish before the opposite foot plants at full stride.
  play(k,feet,i+(k==='wood'?.155:.258),.33-.071*run,.007,.09,.96+.085*Math.random()+.038*run,
    baseTrim63*(material==='street'?.46:.85)*(landed?1.08:1))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend().catch(()=>{});else resume()},{signal});
 function destroy(){
  if(dead)return;cycleSound684(null);wing684(0,0);silenceMotor();dead=true;updatePunch676();master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(0,ac.currentTime,.015);
  setTimeout(()=>{for(const s of playing)s.stop();master.disconnect();if(!ctx)ac.close().catch(()=>{})},90)
 }
 // Short nonmusical water and line cues on the same effects bus as footsteps.
 // A single, continuously pitched motor per rider. No timer loop survives a dismount.
 let motor=null,serial516=0;
 function silenceMotor(){
  const prev=motor;
  if(!prev)return;
  motor=null;
  prev.g.gain.setTargetAtTime(0,ac.currentTime,.045);
  prev.src.stop(ac.currentTime+.27)
 }
 // Two cached mono effects share the normal effects bus and teardown.
 // The wet impact has a short hull thud and a filtered spray tail. The dry
 // skid has a coarse sandy rasp, layered as short speed-dependent grains.
 function hullSound(wet,strength){
  if(dead||signal.aborted||document.hidden||settings.muted||!settings.master||!settings.effects||ac.state!=='running')return;
  const id=wet?'skiImpact':'sandFriction';
  const level=Math.max(0,Math.min(1,strength));
  if(!clips[id]){
   const rate=ac.sampleRate,n=Math.floor(rate*(wet?.61:.24));
   const buf=ac.createBuffer(1,n,rate),data=buf.getChannelData(0);
   let lo=0,mid=0,rumble=0,grain=0;
   for(let i=0;i<n;i++){
    const t=i/rate,a=i/n,r=Math.random()*2-1;
    lo+=.061*(r-lo);mid+=.29*(r-mid);rumble+=.021*(lo-rumble);
    grain=Math.random()<.011?1:grain*.953;
    data[i]=wet?(.64*Math.sin(6.283*t*(104-158*t))*Math.exp(-32*t)+
      (.7*lo+.25*mid)*(1-a)*(1-a)):(1.6*rumble+(.26+.57*grain)*(mid-lo))*(1-a*.46)
   }
   clips[id]=buf
  }
  play(id,feet,0,clips[id].duration,.004,wet?.13:.077,wet?1.09-.16*level:.77+.45*level,
   wet?.35+.6*level:.12+.59*level)
 }
 function jetImpact(strength){hullSound(true,.48*strength)}
 function engine516(kind,v,motion){
  const key=kind==='ski'?'jet516':kind==='atv'?'atv516':null;
  if(!key||dead||signal.aborted||document.hidden||settings.muted||!settings.master||!settings.effects||ac.state!=='running'){silenceMotor();return}
  if(motion?.beaching){
   silenceMotor();
   if(kind==='ski'&&v>.02&&ac.currentTime>=(motion.gritAt||0)){
    hullSound(false,.46*v);
    motion.gritAt=ac.currentTime+.19-.06*v
   }
   return
  }
  if(motor?.key!==key){
   silenceMotor();if(!clips[key])return;
   const src=ac.createBufferSource(),g=gain(feet,0);
   src.buffer=clips[key];src.loop=true;
   const tone=kind==='ski'?ac.createBiquadFilter():null;
   if(tone){
    tone.type='lowpass';tone.frequency.value=440;tone.Q.value=.42;
    src.connect(tone);tone.connect(g)
   }else src.connect(g);
   src.onended=()=>{playing.delete(src);src.disconnect();tone?.disconnect();g.disconnect()};
   motor={key,src,g,tone};playing.add(src);
   src.start()
  }
  const speed=Math.max(0,Math.min(1,v||0)),jet=kind==='ski',t=ac.currentTime;
  // A quiet bow wash builds into faster, shorter bursts at planing speed.
  if(jet&&!motion?.air&&!motion?.ramp&&clips.surf&&speed>.11&&t>=(motor.foamAt||0)){
   play('surf',feet,1.5+Math.random()*8,.99-speed*.31,.086,.39,1.04+.30*speed,.12+.22*speed);
   if(t>=(motor.waveAt||0)){
    play('surf',feet,1+Math.random()*5,2.1,.31,.81,.83+.08*speed,.09+.11*speed);
    motor.waveAt=t+1.9
   }
   motor.foamAt=t+.83-.34*speed
  }
  if(jet){
   const throttle=Math.max(0,Math.min(1,Math.abs(motion?.throttle||0)));
   motor.tone.frequency.setTargetAtTime(440+320*throttle,t,.19);
   motor.src.playbackRate.setTargetAtTime(.69+.19*speed+.075*throttle,t,.18);
   motor.g.gain.setTargetAtTime(.045+.039*speed+.026*throttle,t,.16);
  }else{
   motor.src.playbackRate.setTargetAtTime(.82+.59*speed,t,.105);
   motor.g.gain.setTargetAtTime(.215+.26*speed,t,.085)
  }
 }
 function ping173(tier,n,deep){
  if(dead||signal.aborted||settings.muted||document.hidden||ac.state!=='running'||!settings.effects)return;
  const t=ac.currentTime,hz=(tier===1?490:deep?982:703)+n*23;
  const pulse=(at,f,volume,kind)=>{
   const osc=ac.createOscillator(),amp=ac.createGain();
   osc.type=kind;osc.frequency.setValueAtTime(f,at);
   amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(volume,at+.005);
   amp.gain.exponentialRampToValueAtTime(.0001,at+.083);
   osc.connect(amp);amp.connect(feet);osc.start(at);osc.stop(at+.092);
   osc.onended=()=>{amp.disconnect();osc.disconnect()}
  };
  pulse(t,hz,.073+n*.028,tier===1?'triangle':'sine');
  if(tier===2)pulse(t+.024,hz*(deep?1.5:2),.032+.009*n,'sine')
 }
 function wheel516(prize=0){
  if(dead||signal.aborted||settings.muted||document.hidden||ac.state!=='running'||!settings.effects)return;
  if(prize){
    if(!clips.prize516)return fairCue('finish');
    play('prize516',feet,0,clips.prize516.duration,.003,.043,prize===100?1.13:prize===50?1.045:1,.95);return
  }
  const tick=clips.peg516 ||= renderImpact(ac,'woodHit');
  play('peg516',feet,0,Math.min(.095,tick.duration),.001,.041,(serial516++%2?1.7:1.53),.51)
 }

 const anglerClips={cast:['cast',1],bite:['hook',.64],reel:['crank',.97],catch:['land',.71]};
 let reelIndex=0,lastPull=-5;
 function cue(kind){
  if(dead||settings.muted||document.hidden||ac.state!=='running')return;
  if(!['cast','bite','reel','catch','miss','land','accent'].includes(kind))return;
  if(kind==='bite'||kind==='cast'){reelIndex=0;lastPull=-5}
  const sound=anglerClips[kind];
  if(sound){
   const id='fish-'+sound[0]+'5166',clip=clips[id];
   if(clip){
    // A ratchet sits a little higher with every successful pull. Only
    // local actions trigger cues, all through the same effects slider.
    if(kind==='reel'){
      if(ac.currentTime-lastPull<.085)return;
      lastPull=ac.currentTime
    }
    const speed=kind==='reel'?.91+Math.min(3,reelIndex++)*.105:kind==='bite'?1:.98+Math.random()*.04;
    return play(id,feet,0,clip.duration,.001,.019,speed,sound[1])
   }
  }
  if(kind==='bite'){
   if(!clips.bob516)return fairCue('point');
   return play('bob516',feet,0,clips.bob516.duration,.002,.03,.975+Math.random()*.05,1.24)
  }
  if(!clips[kind]){
   const splash=!['cast','reel'].includes(kind),reel=kind==='reel';
   const rate=ac.sampleRate,n=Math.floor(rate*(reel?.92:splash?.34:.36));
   const buf=ac.createBuffer(1,n,rate),data=buf.getChannelData(0);
   let smooth=0,phase=0;
   for(let i=0;i<n;i++){
    const t=i/n,noise=Math.random()*2-1;
    smooth+=(noise-smooth)*(splash?.24:.12);
    phase+=2*Math.PI*(240+620*(t*4%1))/rate;
    const env=Math.min(1,t*65)*(1-t);
    data[i]=splash?env*(.49*smooth+.13*Math.sin(phase)*Math.exp(-7*(t*4%1))):
     reel?env*(noise-smooth)*.32*Math.exp(-9*(t*15%1)):.49*smooth*Math.sin(t*Math.PI)
   }
   clips[kind]=buf
  }
  play(kind,feet,0,clips[kind].duration,.005,.025,kind==='catch'?.78:kind==='miss'?1.3:kind==='accent'?1.7:kind==='land'?1.14:1,kind==='miss'||kind==='land'||kind==='accent'?.42:1)
 }
 const lastImpact=new Map();
 const punchImpact='visitor-impact668';
 const punchClips=new Map([punchImpact,'visitor-launch667','visitor-chase-f671','visitor-chase-m671',
  'visitor-counter-f671','visitor-counter-m671','visitor-bye-f672','visitor-bye-m672']
  .map(key=>[key,load(key).catch(()=>{})]));
 // Every impact, scream, reply and splash has a local bus. Follow movement
 // throughout playback and remove a voice immediately upon changing rooms.
 const punchBuses676=new Set();
 const punchPan676=({x,z})=>Math.max(-.9,Math.min(.9,(listener674[3]*x+listener674[4]*z)/Math.max(2,Math.hypot(x,z))));
 function updatePunch676(){
  const t=ac.currentTime;
  for(const b of punchBuses676){
   const q=!dead&&!signal.aborted&&b.end>t&&b.where();
   if(!q){
    b.bus.disconnect();b.out.disconnect();punchBuses676.delete(b);
    continue
   }
   b.bus.gain.setTargetAtTime(q.level,t,.026);
   b.out.pan?.setTargetAtTime(punchPan676(q),t,.035)
  }
 }
 function punchAudio668(key,where,playClip){
  const sample=()=>!dead&&!signal.aborted&&!settings.muted&&settings.effects>0&&settings.master>0&&
    !document.hidden&&ac.state==='running'&&typeof where==='function'&&where();
  function start(){
   const q=sample();
   if(!q||!clips[key])return;
   const out=stereo674(punchPan676(q)),bus=gain(out,q.level);
   punchBuses676.add({bus,out,where,end:playClip(clips[key],bus)})
  }
  if(!sample())return;
  if(clips[key])return start();
  const at=performance.now();
  punchClips.get(key)?.then(()=>{if(performance.now()-at<450)start()})
 }
 function punch658(where){
  punchAudio668(punchImpact,where,(clip,bus)=>play(punchImpact,bus,0,clip.duration,.002,.025,.97+Math.random()*.06,1.12))
 }
 function punchSplash676(where){
  punchAudio668('surf',where,(_,bus)=>play('surf',bus,2.5,1.34,.018,.57,1.46,1.15))
 }
 function punchLine667(line,g,where){
  const feminine=g.model.voice153?g.model.voice153==='female':[0,3,4,6,8,10,12].includes(g.style??g.id);
  const voice=feminine?'f':'m';
  const key=line==='launch'?'visitor-launch667':'visitor-'+line+'-'+voice+(line==='bye'?'672':'671');
  punchAudio668(key,where,(clip,bus)=>{
   const rate=line==='launch'?.75:1;
   const fade=line==='launch'?clip.duration*.77/rate:.08;
   const end=play(key,bus,0,clip.duration,.008,fade,rate,1.15);
   voiceFree=Math.max(voiceFree,end+.08);
   hushVisitors(true);
   return end
  })
 }
 function fairCue(key){
  if(dead||settings.muted||document.hidden||ac.state!=='running'||!Object.hasOwn(impacts,key))return;
  if(ac.currentTime-(lastImpact.get(key)??-10)<.045)return;
  lastImpact.set(key,ac.currentTime);
  const name='game-'+key;
  const buf=clips[name] ||= renderImpact(ac,key);
  play(name,feet,0,buf.duration,.001,.018,.975+.05*Math.random(),key==='finish'?.65:.87)
 }
 // A direct visit earns one greeting. Walking behind the stall, lingering
 // near the boundary and reopening its menu should not repeat the line.
 let welcomed=false,nextHello=-1;
 function greet(p,shop){
  const dx=shop.x-p.x,dz=shop.z+.45-p.z,dist=Math.hypot(dx,dz);
  if(dist>3.65){welcomed=false;return}
  if(welcomed||dead||dx<0||dx>1.23||Math.abs(dz)>.81||dist>1.33)return;
  if((Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)<.32*dist&&dx>1.18)return;
  if(!clips['angler-hello']||document.hidden||ac.state!=='running')return;
  if(focusKey||voiceFree>ac.currentTime)return;
  welcomed=true;
  if(settings.muted||!settings.effects||!settings.master||ac.currentTime<nextHello)return;
  nextHello=ac.currentTime+11;
  // These two greetings peak at -0.5 / 0 dBFS before gain. Leave space for the waves and steps.
  sayOnce('angler-hello',1.12)
 }
 function trainer(){return sayOnce('trainer',1.1)}
 function pip(){return sayOnce('pip',1.3)}
 function kai(key='kai-hello'){return key==='kai-hello'&&sayOnce(key,1)}
 // Jet hiss, hose pressure and separate bright droplets. Cache one
 // mono clip per sound and mix both through the world effects slider.
 function water673(hit,level){
  if(dead||!level||settings.muted||!settings.effects||document.hidden||ac.state!=='running')return;
  const name=hit?'waterImpact673':'waterJet673',rate=ac.sampleRate,dur=hit?.79:.66;
  if(!clips[name]){
   const clip=ac.createBuffer(1,Math.ceil(rate*dur),rate),data=clip.getChannelData(0);
   let lo=0,hi=0,rumble=0;
   for(let i=0;i<data.length;i++){
    const t=i/rate,n=Math.random()*2-1;
    lo+=(n-lo)*(1-Math.exp(-3500/rate));hi+=(n-hi)*(1-Math.exp(-21000/rate));
    rumble+=(n-rumble)*(1-Math.exp(-810/rate));
    const e=hit?Math.exp(-5.3*t):Math.min(1,t*66)*Math.min(1,(dur-t)*6.7);
    data[i]=e*((hi-lo)*(hit?.62:.29)+lo*(hit?.84:.36)+rumble*.95)*(1+.09*Math.sin(97*t));
    if(hit)data[i]+=.34*Math.sin(6.283*t*(134-108*t))*Math.exp(-24*t)
   }
   for(let n=0;n<(hit?68:24);n++){
    const start=Math.floor(Math.random()*rate*.54),f=420+Math.random()*1760;
    for(let i=start;i<Math.min(data.length,start+rate*.045);i++){
     const t=(i-start)/rate;
     data[i]+=(hit?.085:.033)*Math.sin(6.283*f*t*(1+6*t))*Math.exp(-91*t)
    }
   }
   clips[name]=clip
  }
  play(name,feet,0,dur,.004,.033,.97+Math.random()*.055,Math.min(1,level)*.85)
 }
 function splash(){
  if(!dead&&clips.surf&&ac.state==='running')play('surf',feet,2.5,1.34,.018,.57,1.46,1.15)
 }
 // Two mono voice tracks. Each cue has a one-second slot, including
 // its own quiet lead and release. Do not restart or duck the location theme.
 const voiceLoads=new Map();
 let voiceSeq=0,voiceEnd=0;
 function command153(cmd,body){
  const slot=['sit','paw','spin','lie','come','good'].indexOf(cmd);
  const ok=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden;
  if(slot<0||!ok()||ac.currentTime<voiceEnd)return;
  const key=body==='female'?'pet-female153':'pet-male153',seq=++voiceSeq,at=performance.now();
  resume();
  if(!clips[key]&&!voiceLoads.has(key))voiceLoads.set(key,load(key).catch(()=>{}).finally(()=>voiceLoads.delete(key)));
  Promise.resolve(voiceLoads.get(key)).then(()=>{
   if(!ok()||!clips[key]||seq!==voiceSeq||performance.now()-at>1200||ac.state!=='running')return;
   voiceEnd=play(key,feet,slot,.995,.006,.018,1,1.3)-.035
  })
 }
 // Ambient dialogue is optional. A game, cutscene or room change can
 // immediately silence a line already in progress. No delayed playback.
 let visitorOpen=false,visitorEnd=0,unmuteAt=0;
 function hushVisitors(quiet){
  quiet=quiet||voiceFree>ac.currentTime||!!focusKey||arenaMode;
  if(dead||visitorOpen===!quiet)return;
  if(quiet)unmuteAt=visitorEnd;
  visitorOpen=!quiet;
  visitors.gain.cancelScheduledValues(ac.currentTime);
  visitors.gain.setTargetAtTime(quiet?0:1,quiet?ac.currentTime:Math.max(unmuteAt,ac.currentTime),.025);
 }
 // At most one reaction can play. Share the low shelf on each bus,
 // preserving the existing quest priority and visitor fade-out.
 function tone(bus){
  const eq=ac.createBiquadFilter?.();
  if(!eq)return bus;
  eq.type='lowshelf';eq.frequency.value=660;eq.connect(bus);
  return eq
 }
 const reaction=voiceDirector(),hostTone=tone(feet);
 const line64=voiceLines64(),pending64=new Set();
 const unavailable64=new Set();
 function passerby64(voice,volume){
  if(!visitorOpen||dead||signal.aborted||document.hidden||settings.muted||!settings.effects||!settings.master||
     ac.state!=='running'||focusKey||arenaMode||ac.currentTime<Math.max(voiceEnd,voiceFree,visitorEnd,nextChat))return false;
  const key=line64(voice);
  if(!key)return false;
  if(!clips[key]){
   if(unavailable64.has(key)){line64(voice,true);return false}
   if(!pending64.has(key)){
    pending64.add(key);
    load(key).catch(()=>unavailable64.add(key)).finally(()=>pending64.delete(key))
   }
   return false
  }
  visitorEnd=play(key,visitors,0,clips[key].duration,.018,.045,1,volume);
  line64(voice,true);nextChat=visitorEnd+2;
  return true
 }
 let nextChat=0;
 function chatter(id,volume=.58,guest=false,topic=''){
  if(guest||!clips[voiceBank]||dead||signal.aborted||document.hidden||settings.muted||!settings.effects||!settings.master||
     ac.state!=='running'||focusKey||arenaMode==='fight'||
     ac.currentTime<Math.max(voiceEnd,voiceFree,visitorEnd,nextChat))return;
  const cue=reaction(id,topic,ac.currentTime,guest);
  if(!cue)return;
  const bus=hostTone;
  if(bus!==feet&&bus!==visitors)bus.gain.value=cue.warmth;
  const end=play(voiceBank,bus,cue.offset,cue.length,.015,.036,cue.rate,volume);
  nextChat=end+1.6;
  voiceFree=end;return true
 }
 return {tidal:tidalSound(ac,master,settings,signal),cycleSound684,wing684,tube675,tubeJump675,tubeSplash675,tour674,wind674,listenerView674,launch674,water673,happyDog24,ping173,chatter,punch658,punchLine667,punchSplash676,hushVisitors,passerby64,arena516,wheel516,engine516,jetImpact,command153,slurp150,unlock148,endLesson148(){if(menu==='pet-lesson')menuMusic(null)},splash,tick,step,cue,fairCue,destroy,greet,trainer,kai,pip,mack(stage){
   if(['kit','drive','dock','lamp1','lamp2','lamp3','sail_home','rescue_carry'].includes(stage))return;
   const i=stage==='hero'||stage==='saved'?4:['ski','swimmer','patrol'].includes(stage)?3:
     ['rescued','atv','report'].includes(stage)?2:stage==='rescue'?1:0;
   return sayOnce('mack515-'+i,2.19)
  },radio147:b=>radio147=!!b,menuMusic}
}
