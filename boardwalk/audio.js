import {motors134} from './motors134.js';
import {mobile} from './coast-performance.js';
import {sunline26} from './sunline26.js';
import {waterline} from './shore-depth20.js';
import {coastRise689} from './terrain518.js';
import {tidalSound} from './tidal-sound.js';
import {GATE} from './tidal-sim.js';
import {voiceBank,voiceDirector} from './visitor-chatter20.js';
import {centerZ,radius} from './dock.js?v=7f56554600';
import {market149 as supplyArc,trainer149 as petArc} from './layout.js?v=0728212e06';
import {impacts,renderImpact} from './impacts.js?v=18a1fb25';
// Base mix gain (-1.94 dB). Apply once before each user slider, including saved settings.
const baseTrim63=.8, golfTheme='golf/calypso151';
// Inverse-square rolloff with a soft near field along the actual sand edge.
// Keep ambient wash on the open water, duck it under pier activities.
export function oceanLevel(z,playing=false,x=0){
 const d=waterline+coastRise689(x)-z;
 const sand=.009+.586/(1+Math.pow(Math.max(0,d)/7.8,2));
 const offshore=1-.45*Math.min(1,Math.max(0,-d/22));
 const u=Math.max(0,Math.min(1,(6-Math.abs(x))/2,(z+1.4)/4.4,(centerZ+radius+3-z)/3));
 const hub=Math.max(0,Math.min(1,(radius+3-Math.hypot(x,z-centerZ))/3));
 const deck=Math.max(u,hub);
 return sand*offshore*(1-.67*deck*deck*(3-2*deck))*(playing?.64:1)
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
  if(key==='fetch-f22'){
   const encoded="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";
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const buf=await ac.decodeAudioData(bytes.buffer);if(!dead)clips[key]=buf;
   return
  }
  const r=await fetch(new URL(key+'.mp3'+(key==='fetch-m22'?'?v=6.8.32':''),import.meta.url),{signal});if(!r.ok)throw Error(key);
  const bytes=await r.arrayBuffer();
  if(dead||signal.aborted)return;
  const buf=key===tones||key===call?await decodeReef(key,bytes):await ac.decodeAudioData(bytes);
  if(!dead&&!signal.aborted)clips[key]=buf
 };
 // Greetings share the existing effects mixer. Keep the original recordings
 // and load the extra dialogue bank only on first use.
 const hosts={kai:['kai-hello',1],mack:['mack515-0',2.19,.99],pip:['pip',1.3],marlow:['angler-hello',1.12]};
 const hostReady=new Map();
 function warmHost(key){
  if(!hostReady.has(key))hostReady.set(key,load(key).catch(e=>{
   hostReady.delete(key);
   if(!dead&&!signal.aborted)console.warn('Boardwalk voice unavailable',key,e.message)
  }));
  return hostReady.get(key)
 }
 for(const [key] of Object.values(hosts))warmHost(key);
 for(const name of ['surf','wood','sand','trainer','bob516','fish-cast5166','fish-hook5166','fish-crank5166','fish-land5166','jet516','atv516','prize516',...Array.from({length:4},(_,i)=>'mack515-'+(i+1))])load(name).catch(e=>{if(!dead&&!signal.aborted)console.warn('Boardwalk audio unavailable',name,e.message)});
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
 const fanfare=load('bravo26').catch(()=>{});
 function thanks26(valid){
  const enabled=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden&&valid();
  if(!enabled())return;
  resume();
  Promise.race([fanfare,new Promise(r=>setTimeout(r,350))]).then(()=>{
   if(!enabled())return;
   if(!clips.bravo26||ac.state!=='running')return unlock148(valid);
   play('bravo26',feet,0,clips.bravo26.duration,.002,.05,1,1.26);
   if(clips.unlock)play('unlock',feet,0,clips.unlock.duration,.005,.06,1.09,.77)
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
 let wave=0;
 const playlist=sunline26(ac,music,signal);
 const motor134=motors134(ac,feet,signal,settings);
 const playing=new Set();
 let speaker=null;
 function play(key,bus,offset,len,fadeIn,fadeOut,rate=1,volume=1,who=null){
  const src=ac.createBufferSource(),now=ac.currentTime+.015,g=gain(bus,0);
  src.buffer=clips[key];src.playbackRate.value=rate;src.connect(g);
  const end=now+len/rate;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+fadeIn);
  g.gain.setValueAtTime(volume,end-fadeOut);g.gain.linearRampToValueAtTime(0,end);
  if(who)speaker={who,src,g};
  playing.add(src);src.onended=()=>{if(speaker?.src===src)speaker=null;playing.delete(src);src.disconnect();g.disconnect()};src.start(now,offset,len);return end
 }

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
  // Tiki 140 · keep the same loop across the balcony, dining decks and stage.
  add('tiki-reggae',22,11,3.8,5.65);
  add('tiki-reggae',15.44,10.65,2.6,4.73);
  add('tiki-reggae',28.15,10.65,2.6,4.73);
  add('tiki-reggae',32.29,13.2,1.77,3.36);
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
  play(key,feet,0,len,.008,.04,1,volume,key);return true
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
 // Keep only playing or fading attraction tracks on a phone. The
 // original asset remains in the browser cache at its original quality.
 const portable136=mobile();
 let requested136=null;
 function releaseTheme136(id){
  if(portable136&&id!==requested136&&!loops.has(id))delete clips[id]
 }
 const hallTheme='breakwater5165',atvTheme='atv-course662';
 const tidal=tidalSound(ac,master,settings,signal);
 let arenaMode='',resumeHall=0,exclusive=false;
 // The hall shares the unlocked Boardwalk AudioContext. The fight engine
 // owns its own music while in combat, including a 500 ms fade on return.
 function arena516(mode){
  if(dead||arenaMode===mode)return;
  const t=ac.currentTime;
  if(arenaMode==='fight')resumeHall=t+.52;
  arenaMode=mode;exclusive=false;tidal.silence();
  for(const bus of [music,arcade,surf]){
   bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(0,t)
  }
  requested136=null;
  for(const [id,l] of loops){l.src.stop();if(portable136)delete clips[id]}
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
  if(cue==='pulse-saber'){tone('triangle',103,73,.59,.042);tone('sine',198,89,.39,.034)}
  if(cue==='bubble-jet'){tone('sine',510,1120,.064,.029,.29);tone('sine',427,810,.083,.026,.52)}
  // Very short tactile sounds share the existing listener, volume and mute path.
  if(cue==='bubble-giant133'){tone('sine',190,420,.42,.05);tone('sine',310,690,.3,.022,.2)}
  if(cue==='laser-pointer')tone('triangle',1420,480,.026,.027);
  if(cue==='pocket-phone'){tone('triangle',1720,230,.036,.035);tone('triangle',1340,160,.031,.029,.074)}
  if(cue==='slate-tablet')tone('sine',765,355,.072,.025);
  if(cue==='glow-wand'){tone('sine',497,1049,.28,.021);tone('sine',1038,662,.31,.013,.14)}
  if(cue==='rc-car'&&!self){tone('triangle',127,273,.32,.021);tone('sine',115,72,.18,.012,.22)}
  if(cue==='jetty-horn134'){
   // A single short dual-diaphragm horn with a gentle attack and release.
   tone('triangle',402,396,.233,.064);tone('sine',506,501,.222,.046,.008);
   tone('sine',804,792,.18,.011,.003)
  }
  if(cue==='volt-bike'){tone('sine',112,264,.49,.033);tone('triangle',232,505,.39,.012,.11)}
  if(cue==='sea-scooter'){tone('sine',81,191,.42,.037);tone('triangle',162,375,.36,.011)}
  // Dunk tank. Bulb horn, slide whistle, bell, splash body and a wet pop.
  if(cue==='dunk-honk'){tone('sawtooth',233,196,.15,.045);tone('square',311,262,.15,.018);tone('sawtooth',247,185,.25,.050,.21);tone('square',330,247,.25,.018,.21)}
  if(cue==='dunk-laugh')for(let i=0;i<5;i++)tone('triangle',520-34*i,430-34*i,.085,.042,i*.115);
  if(cue==='dunk-ping'){tone('sine',1240,1190,.34,.055);tone('triangle',2510,2400,.12,.020)}
  if(cue==='dunk-bell'){for(const d of [0,.13,.26]){tone('sine',1568,1560,.42,.075,d);tone('sine',3140,3110,.20,.022,d)}tone('triangle',190,70,.12,.12)}
  if(cue==='dunk-slide')tone('sine',1320,235,.50,.060,.03);
  if(cue==='dunk-splash'){tone('sine',150,43,.42,.23);tone('triangle',330,88,.24,.06,.03);for(let i=0;i<7;i++)tone('sine',360+130*(i%4),760+190*(i%3),.075,.022,.42+i*.115)}
  if(cue==='dunk-pop'){tone('sine',260,820,.10,.06);tone('sawtooth',150,92,.26,.022,.16)}
  if(cue==='charge'){tone('triangle',142,813,.95,.073);tone('sine',55,186,.95,.19)}
  if(cue==='boom')tone('sine',119,41,.69,.246);
  if(cue==='snap'){tone('sine',218,81,.18,.29);tone('triangle',136,47,.28,.087,.065)}
  setTimeout(()=>{bus.disconnect();out.disconnect()},3000)
 }
 function mix(key,volume,t){
  requested136=key;
  if(key&&!clips[key]&&!loading.has(key)&&t>=(retryAt.get(key)||0)){
   // key becomes null while the request is pending. Keep a stable ID
   // for completion, retries, and dropping late arrivals after departure.
   const id=key;loading.add(id);
   load(id).catch(()=>retryAt.set(id,t+20)).finally(()=>{
    loading.delete(id);releaseTheme136(id)
   })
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
   const target=id===key?volume*(key===wakeSong?.69:key===tourKey674?.72:key==='tiki-reggae'?.84:key===hallTheme?.5:key===atvTheme?.74:key==='surf-session655'?.70:key===golfTheme?.43:1):0;
   if(target!==l.target){
    l.target=target;
    l.bus.gain.setTargetAtTime(target,t,.54);
    if(!target)l.until=t+5.5
   }
   if(!target&&t>=l.until){loops.delete(id);l.src.stop();releaseTheme136(id)}
  }
  return key?volume:0
 }
 // New Year's Eve (newyear27). One recording runs from the first second of the
 // countdown to the last chord and a second carries the thuds. Both follow the
 // shared clock, so a late arrival drops in at the right bar.
 const party27={on:false,song:null,booms:null,asked:false,bus:null,hits:null};
 function newyear27(t,inside=false){
  const live=t!==null&&t>-60&&t<66;
  if(t!==null&&t>-240&&!party27.asked){party27.asked=true;load('newyear27').catch(()=>party27.asked=false);load('newyear27-booms').catch(()=>{})}
  party27.on=live&&!!clips.newyear27;
  if(dead||!live){for(const k of ['song','booms'])if(party27[k]){try{party27[k].stop(ac.currentTime+.4)}catch{}party27[k]=null}return}
  if(ac.state!=='running')return;
  party27.bus??=gain(master,0);party27.hits??=gain(master,0);
  const now=ac.currentTime,near=inside?.42:1;
  party27.bus.gain.setTargetAtTime(settings.muted?0:settings.music*.0105*near,now,.15);
  party27.hits.gain.setTargetAtTime(settings.muted?0:settings.effects*.0085*(inside?.2:1),now,.15);
  const begin=(k,key,at,bus)=>{
   const clip=clips[key];if(!clip||at<-.05||at>=clip.duration)return;
   const old=party27[k];
   // A paused tab or a stalled phone falls behind. Cut back to the bar.
   if(old){if(Math.abs(now-old.zero27-at)<.18)return;try{old.stop()}catch{}}
   const src=ac.createBufferSource();src.buffer=clip;src.connect(bus);src.zero27=now-at;playing.add(src);
   src.onended=()=>{playing.delete(src);src.disconnect();if(party27[k]===src)party27[k]=null};
   src.start(now,Math.max(0,at));party27[k]=src
  };
  begin('song','newyear27',t+60,party27.bus);begin('booms','newyear27-booms',t,party27.hits)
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
 // Original non-musical sound design. Two slow, band-limited currents and
 // a low motor with a faint blade harmonic. No external files or music bus.
 let deep727=null;
 function current727(){
  const hz=16000,len=hz*8,lap=hz>>1,b=ac.createBuffer(2,len,hz);
  let seed=727;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223|0)/2147483648);
  for(let channel=0;channel<2;channel++){
   const samples=b.getChannelData(channel);
   let fast=0,body=0,slow=0,swirl=0;
   for(let i=0;i<len+lap;i++){
    const raw=noise(),p=i/len;
    fast+=.206*(raw-fast);body+=.071*(raw-body);slow+=.023*(raw-slow);
    swirl+=.00026*(noise()-swirl);
    const pulse=.86+.14*Math.sin(Math.PI*2*p+channel*.84)+Math.max(-.16,Math.min(.16,swirl*9));
    const v=((body-slow)*.77+(fast-body)*.16)*pulse;
    if(i<len)samples[i]=v;
    else{
     const j=i-len,theta=j/lap*Math.PI*.5;
     samples[j]=v*Math.cos(theta)+samples[j]*Math.sin(theta)
    }
   }
  }
  return b
 }
 function stopOcean727(t){
  const old=deep727;if(!old)return;
  deep727=null;
  for(const g of [old.sea,old.drive])if(g)try{g.gain.setTargetAtTime(0,t,.024)}catch{}
  for(const s of old.sources)try{s.stop(t+.15)}catch{try{s.disconnect()}catch{}}
 }
 function oceanMix727(depth,under,power,t){
  const listen=!settings.muted&&!arenaMode&&!document.hidden&&settings.master>0;
  const sea=listen&&under?settings.ocean*.01*(.11+.04*Math.min(1,depth/4)):0;
  const drive=listen&&power>0?Math.min(power,1)*settings.effects*.00042:0;
  if(!sea&&!drive&&!deep727)return;
  if(ac.state!=='running'||!ac.createBufferSource||!ac.createOscillator)return;
  const q=deep727??={sources:[],last:t};
  if(sea||drive)q.last=t;
  if(t-q.last>1.8){stopOcean727(t);return}
  // First tow at the surface needs only the motor. Do not synthesize
  // eight seconds of stereo currents until the listener actually dives.
  if(sea&&!q.sea){
   const buffer=clips.current727??=current727();
   const wash=ac.createBufferSource();
   wash.buffer=buffer;wash.loop=true;
   const bed=q.sea=gain(master,0);
   wash.connect(bed);q.sources.push(wash);
   wash.onended=()=>{wash.disconnect();bed.disconnect()};wash.start(t)
  }
  if(drive&&!q.drive){
   const wheel=q.wheel=ac.createOscillator(),blade=q.blade=ac.createOscillator();
   const motor=q.drive=gain(master,0),harmonic=gain(motor,.21);
   wheel.type=blade.type='sine';wheel.frequency.value=68;blade.frequency.value=137;
   wheel.connect(motor);blade.connect(harmonic);
   q.sources.push(wheel,blade);
   wheel.onended=()=>{wheel.disconnect();motor.disconnect()};
   blade.onended=()=>{blade.disconnect();harmonic.disconnect()};
   wheel.start(t);blade.start(t)
  }
  if(q.sea&&sea!==q.wash){
   q.sea.gain.setTargetAtTime(sea,t,sea?.4:.29);q.wash=sea
  }
  if(q.drive&&(drive!==q.level||power!==q.spin)){
   q.drive.gain.setTargetAtTime(drive,t,drive?.12:.09);
   const hz=68+44*power;
   q.wheel.frequency.setTargetAtTime(hz,t,.11);
   q.blade.frequency.setTargetAtTime(2*hz+1.4,t,.11);
   q.level=drive;q.spin=power
  }
 }

 // Both recordings contain only low, soft sound. Decode directly at 16 kHz
 // to keep the full stereo image in about 8 MB instead of 25 MB on phones.
 let reefDecoder;
 async function decodeReef(key,bytes){
  if(!reefDecoder)try{reefDecoder=new window.OfflineAudioContext(2,1,16000)}catch{reefDecoder=ac}
  let b;
  try{b=await reefDecoder.decodeAudioData(bytes)}
  catch(error){reefDecoder=ac;throw error}
  if(!(b.duration>=(key===tones?40:4)))throw Error('Short underwater recording');
  return b
 }
 // The two original reef recordings share the unlocked context. Pull them
 // only while diving, and never start a cue from a late download callback.
 const tones='reef-tones',call='reef-call',reef=gain(master,0),whale=gain(master,0);
 const rise=Float32Array.from({length:65},(_,i)=>Math.sin(i*Math.PI/128)),fall=rise.slice().reverse();
 const passages=new Set();
 let nextReef=0,fade=0,late=Math.random()<.5,heard=-Infinity,nextCall=0,called=-Infinity;
 let lastReef=0,lastWhale=0;
 function reefClip(key,t){
  if(clips[key])return clips[key];
  if(!loading.has(key)&&t>=(retryAt.get(key)||0)){
   loading.add(key);
   load(key).catch(()=>retryAt.set(key,ac.currentTime+24)).finally(()=>loading.delete(key))
  }
 }
 function reefMix(t,score){
  const listen=submersed&&!settings.muted&&!document.hidden&&settings.master>0&&ac.state==='running';
  const volume=listen&&!radio147?score:0;
  const sea=listen?settings.ocean*.01:0;
  if(sea!==lastWhale){
   whale.gain.setTargetAtTime(sea*.22,t,.35);lastWhale=sea
  }
  if(!sea)nextCall=0;
  else{
   if(!nextCall)nextCall=Math.max(t+34+Math.random()*39,called+105);
   if(t>=nextCall-6){
    const b=reefClip(call,t);
    if(b&&t>=nextCall){
     play(call,whale,0,b.duration,1.15,1.75,.93+.09*Math.random(),.73+.27*Math.random());
     called=t;nextCall=t+121+Math.random()*96
    }
   }
  }
  if(!sea&&clips[call]&&t-called>20)delete clips[call];

  // Adjacent passes draw from different parts of the recording. Schedule
  // the equal-power overlap in audio time, independent of frame cadence.
  const b=volume?reefClip(tones,t):null;
  const target=b?volume:0;
  if(target!==lastReef){
   if(!target)heard=t; // Let the release finish even after a long frame.
   reef.gain.setTargetAtTime(target,t,target?.66:.44);lastReef=target
  }
  if(!b){
   // Short trips to the surface keep their place. Longer ones give the
   // decoded buffer back, including when audio is switched off mid-dive.
   if(t-heard>3&&passages.size){
    for(const s of passages)s.stop();
    passages.clear();nextReef=fade=0
   }
   if(t-heard>15&&clips[tones])delete clips[tones];
   return false
  }
  heard=t;
  if(t>=nextReef-3){
   const start=Math.max(t+.04,nextReef);
   const length=b.duration*(.46+.14*Math.random());
   const offset=(b.duration-length)*((late?.67:.07)+.26*Math.random());
   late=!late;
   const src=ac.createBufferSource(),gate=gain(reef,0);
   src.buffer=b;src.connect(gate);
   const attack=fade?Math.max(.36,nextReef+fade-start):.56;
   fade=4.5+Math.random()*3.5;
   nextReef=start+length-fade;
   gate.gain.setValueCurveAtTime(rise,start,attack);
   gate.gain.setValueCurveAtTime(fall,nextReef,fade);
   passages.add(src);playing.add(src);
   src.onended=()=>{passages.delete(src);playing.delete(src);src.disconnect();gate.disconnect()};
   src.start(start,offset,length)
  }
  return true
 }

 let submersed=false,nextBreath=0,retryDepth136=0;
 function depthMix(depth,gear,t,power){
  const under=depth>(submersed?.31:.42)&&!arenaMode;
  oceanMix727(depth,under,power,t);
  if(under!==submersed){
   submersed=under;
   waterBus.gain.setTargetAtTime(under?(filter?0:.34):1,t,.2);
   muffled.gain.setTargetAtTime(under?.63:0,t,.24)
  }
  if(under&&filter)filter.frequency.setTargetAtTime(810-Math.min(9,depth)*39,t,.15);
  const audible=under&&!settings.muted&&!document.hidden&&settings.master>0&&settings.effects>0;
  bubbles.gain.setTargetAtTime(audible?settings.effects*(gear?.0009:.00048):0,t,.18);
  if(!audible||ac.state!=='running'||t<nextBreath)return;
  const breath=clips.diveBubbles??=exhale();
  const offset=Math.random()*.21;
  nextBreath=play('diveBubbles',bubbles,offset,breath.duration-offset,.09,.18,.77+Math.random()*.34,.66+.34*Math.random())+
   (gear?1.6+Math.random()*2.6:3.1+Math.random()*6.8)
 }
 function tick(x,z,game=null,fishing=false,outside=true,trainer=true,depth=0,gear=false,activity=null,power=0){
  if(dead||signal.aborted)return;
  const t=ac.currentTime;
  const set=(g,v)=>g.gain.setTargetAtTime(v,t,.12);
  set(master,settings.muted||document.hidden?0:settings.master/100);
  updatePunch676();
  if(t>=retryDepth136)try{depthMix(depth,gear,t,power)}
  catch{
   // Refused audio nodes must not interrupt a swim or move the player.
   stopOcean727(t);retryDepth136=t+1
  }
  if(arenaMode){
   reefMix(t,0);
   const level=arenaMode==='hall'&&!party27.on&&!settings.muted&&t>=resumeHall?baseTrim63*settings.music/100:0;
   mix(level?hallTheme:null,1,t);
   set(arcade,level);set(feet,settings.effects*.007);
   return
  }
  const booth=['rings','cans','hoops'].includes(game);
  const near=vicinity(x,z,outside,trainer);
  const activityTheme=activity==='golf'?golfTheme:activity==='atv'?atvTheme:activity==='surfboard'?'surf-session655':null;
  wakeMix(t);
  const active=tubeAt!==null?wakeSong:tourAt674!==null?tourKey674:booth?'pier-'+game:fishing?'tackle-shop':menu||activityTheme;
  // Equal power across the approach. Once inside, neither the lobby
  // nor a nearby booth can leak through, even on a delayed theme load.
  const rush=activity==='tidal';
  const distance=rush?0:outside&&!active&&!activity&&!game?Math.hypot(x-GATE.x,z-GATE.z):Infinity;
  const u=Math.max(0,Math.min(1,(23-distance)/12)),angle=u*u*(3-2*u)*Math.PI/2;
  const full=u===1;
  tidal.music(radio147||party27.on?0:Math.sin(angle),!radio147&&distance<32);
  const level=!full&&!party27.on&&settings.music&&!settings.muted&&!radio147?baseTrim63*settings.music/100*Math.cos(angle):0;
  focusKey=rush?'tidal':active;
  const zone=settle(near,t,active);
  const theme=mix(level?zone:null,active?1:amount,t);
  const hasReef=reefMix(t,zone||u?0:level);
  // While waiting for the new track, leave a little of the coast audible.
  const duck=submersed?(hasReef?0:.3):1;
  if(full){
   if(!exclusive)for(const bus of [music,arcade]){
    bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(0,t)
   }
  }else{
   music.gain.setTargetAtTime(.8*level*(1-theme)*duck,t,u?.072:level?.54:.12);
   arcade.gain.setTargetAtTime(level,t,u?.072:.12)
  }
  exclusive=full;
  set(feet,settings.effects*.007);
  // On the track keep only a faint coast bed under the engine.
  const oceanScale=activity==='tidal'?.07:tubeAt!==null?.31:tourAt674!==null?.42:activity==='atv'?.085:activity==='surfboard'?.68:1;
  set(surf,baseTrim63*settings.ocean*.01*oceanLevel(z,booth,x)*oceanScale*(submersed?.12:1));
  if(ac.state!=='running')return;
  if(clips.surf&&t>=wave){
   wave=play('surf',surf,Math.random()*3,28+Math.random()*4,2.4,2.5,.96+Math.random()*.08)-2.42;
  }
  playlist.tick(!settings.muted&&settings.master>0&&settings.music>0&&!document.hidden);

 }
 function step(material,speed=0,landed=false){
  const k=material==='sand'?'sand':'wood';if(dead||!clips[k]||ac.state!=='running')return;
  const i=last[k]=(last[k]+1+Math.floor(Math.random()*5))%6;
  const run=landed?0:Math.max(0,Math.min(1,(speed-2.65)/2.66));
  // Fades finish before the opposite foot plants at full stride.
  play(k,feet,i+(k==='wood'?.155:.258),.33-.071*run,.007,.09,.96+.085*Math.random()+.038*run,
    baseTrim63*((settings.footsteps??90)/100)*(material==='street'?.46:.85)*(landed?1.08:1))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend().catch(()=>{});else resume()},{signal});
 function destroy(){
  if(dead)return;motor134(null);stopOcean727(ac.currentTime);playlist.stop();tidal.destroy();cycleSound684(null);wing684(0,0);silenceMotor();dead=true;updatePunch676();master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(0,ac.currentTime,.015);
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
 // Use the existing effects bus and cached pressure pulses. Lower
 // catches have less palm attack than a driven overhand spike.
 let courtRetry140=0;
 function volley140(kind,near){
  if(dead||signal.aborted||document.hidden||settings.muted||!settings.master||!settings.effects||ac.state!=='running')return;
  const hit=kind==='spike',soft=kind==='set'||kind==='backset'||kind==='tip',sand=kind==='sand';
  const layer=(key,rate,level)=>{
   const name='game-'+key,buf=clips[name] ||= renderImpact(ac,key);
   play(name,feet,0,buf.duration,.001,.017,rate*(.974+.052*Math.random()),level*near)
  };
  // Warm the existing spectator recording only on the first audible
  // court contact. A late download must not applaud the next rally.
  if(!clips.applause516&&ac.currentTime>=courtRetry140){
   courtRetry140=ac.currentTime+45;warmHost('applause516')
  }
  if(sand){
   layer('thud',.75,.74);layer('swish',1.22,.28);
   if(clips.applause516)play('applause516',feet,.35+Math.random()*4.6,1.95,.245,.62,.98+.04*Math.random(),near*.51);
   return
  }
  layer('bounce',hit?1.42:soft?1.63:1.27,hit?.99:soft?.50:.74);
  layer('thud',hit?1.71:soft?1.40:1.21,hit?.65:soft?.22:.41)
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
  if(window.quests517?.greet)return;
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
 // Three 2.8-second slots per speaker: offer, progress, hand-in.
 const bankPeople=['dot','rosie','juniper','rook','coco'];
 let greetingSeq=0;
 function questGreeting(id,state,valid,started){
  const allowed=()=>!dead&&!signal.aborted&&valid()&&!settings.muted&&settings.effects>0&&settings.master>0&&!document.hidden&&arenaMode!=='fight';
  if(!allowed())return;
  const bank=bankPeople.indexOf(id),phase=state==='ready'?2:state==='active'?1:0;
  const [key,volume,cut]=bank<0?hosts[id]:['quest-voices690',1.25,2.8];
  const seq=++greetingSeq,at=performance.now();
  const ready=ac.state==='running'?null:ac.resume().catch(()=>{});
  Promise.all([ready,warmHost(key)]).then(()=>{
   const clip=clips[key];
   if(seq!==greetingSeq||!clip||!allowed()||ac.state!=='running'||performance.now()-at>3000)return;
   // No duplicate on repeated input or if a scripted beach mission is speaking.
   if(speaker?.who===id||speaker?.who===key&&bank<0||id==='mack'&&speaker?.who.startsWith('mack515-'))return;
   if(speaker){
    const {src,g}=speaker;
    g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,.004);
    src.stop(ac.currentTime+.015)
   }
   hushVisitors(true);
   const offset=bank<0?0:(bank*3+phase)*2.8;
   voiceFree=play(key,feet,offset,cut??clip.duration,.007,.032,1,volume,id)+.12;
   started?.()
  })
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
 function petBank22(body){
  const gender=body==='female'?'female':'male';
  const keys=['pet-male153','pet-female153'];
  return keys.find(k=>globalThis.bwFits22?.fit('voice',k)===gender)??keys[gender==='female'?1:0]
 }
 function warmPet22(key){
  if(!clips[key]&&!voiceLoads.has(key))voiceLoads.set(key,load(key).catch(()=>{}).finally(()=>voiceLoads.delete(key)))
 }
 function preparePraise22(body){
  if(!dead&&!signal.aborted)warmPet22(body==='female'?'fetch-f22':'fetch-m22')
 }
 function command153(cmd,body){
  const praise=cmd==='fetch22',single=praise;
  const slot=single?0:['sit','paw','spin','lie','come','good'].indexOf(praise?'good':cmd);
  const ok=()=>!dead&&!signal.aborted&&settings.effects>0&&settings.master>0&&!settings.muted&&!document.hidden;
  if(slot<0||!ok()||ac.currentTime<voiceEnd)return;
  const key=single?body==='female'?'fetch-f22':'fetch-m22':petBank22(body),seq=++voiceSeq,at=performance.now();
  resume();
  warmPet22(key);
  Promise.resolve(voiceLoads.get(key)).then(()=>{
   if(!ok()||!clips[key]||seq!==voiceSeq||performance.now()-at>1200||ac.state!=='running')return;
   voiceEnd=play(key,feet,slot,single?1.37:.995,.006,.018,1,1.3)-.035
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
 // Fetch one small bank only when a visitor is close enough to hear.
 // Recheck the scene and candidate on the next tick before playing it.
 let speech139,loading139=false,retry139=0;
 const cached139=[],failed139=new Map();
 function passerby64(voice,volume,topic='hello'){
  if(!visitorOpen||dead||loading139||signal.aborted||document.hidden||settings.muted||!settings.effects||!settings.master||
     ac.state!=='running'||focusKey||arenaMode||ac.currentTime<Math.max(voiceEnd,voiceFree,visitorEnd,nextChat,retry139))return false;
  if(!speech139){
   loading139=true;
   import('./visitor-lines139.js').then(m=>{
    if(!dead&&!signal.aborted)speech139=m.listening139(signal)
   }).catch(()=>{retry139=ac.currentTime+60}).finally(()=>{loading139=false});
   return false
  }
  const cue=speech139.select(voice,topic,k=>failed139.get(k)>ac.currentTime);
  if(!cue)return false;
  const {key,offset,length}=cue;
  if(!clips[key]){
   loading139=true;
   load(key).then(()=>{
    if(dead||signal.aborted)return;
    cached139.push(key);
    if(cached139.length>2)delete clips[cached139.shift()]
   }).catch(()=>failed139.set(key,ac.currentTime+90)).finally(()=>{loading139=false});
   return false
  }
  visitorEnd=play(key,visitors,offset,length,.011,.032,1,volume);
  speech139.heard(cue);nextChat=visitorEnd+2;
  return true
 }
 let nextChat=0;
 function chatter(id,volume=.58,guest=false,topic=''){
  if(guest||dead||signal.aborted||document.hidden||settings.muted||!settings.effects||!settings.master||
     ac.state!=='running'||focusKey||arenaMode==='fight'||
     ac.currentTime<Math.max(voiceEnd,voiceFree,visitorEnd,nextChat))return;
  if(!clips[voiceBank]){warmHost(voiceBank);return}
  const cue=reaction(id,topic,ac.currentTime,guest);
  if(!cue)return;
  const bus=hostTone;
  if(bus!==feet&&bus!==visitors)bus.gain.value=cue.warmth;
  const end=play(voiceBank,bus,cue.offset,cue.length,.015,.036,cue.rate,volume,voiceBank);
  nextChat=end+1.6;
  voiceFree=end;return true
 }
 return {volley140,motor134,newyear27,questGreeting,thanks26,preparePraise22,tidal,cycleSound684,wing684,tube675,tubeJump675,tubeSplash675,tour674,wind674,listenerView674,launch674,water673,happyDog24,ping173,chatter,punch658,punchLine667,punchSplash676,hushVisitors,passerby64,arena516,wheel516,engine516,jetImpact,command153,slurp150,unlock148,endLesson148(){if(menu==='pet-lesson')menuMusic(null)},splash,tick,step,cue,fairCue,destroy,greet,trainer,kai,pip,mack(stage){
   if(['kit','drive','dock','lamp1','lamp2','lamp3','sail_home','rescue_carry'].includes(stage))return;
   const i=stage==='hero'||stage==='saved'?4:['ski','swimmer','patrol'].includes(stage)?3:
     ['rescued','atv','report'].includes(stage)?2:stage==='rescue'?1:0;
   return sayOnce('mack515-'+i,2.19)
  },radio147:b=>radio147=!!b,menuMusic}
}
