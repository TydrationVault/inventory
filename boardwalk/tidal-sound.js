// The lobby mixer owns the theme envelope. Race state owns only the
// motor and event cues, so retries and the ladder never rewind the song.
export function tidalSound(ac,master,prefs,signal){
 const empty={warm(){},run(){},event(){},frame(){},music(){},silence(){},destroy(){}};
 if(!ac||!master)return empty;
 function bus(){const b=ac.createGain();b.gain.value=0;b.connect(master);return b}
 const song=bus(),fx=bus(),clips={},pending=new Set();
 const retryAt={};
 let dead=false,playing=false,source=null,next=0,motor=null,phase=0;
 let songLevel=0,release=0;
 const buffer=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate),noise=buffer.getChannelData(0);
 for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1;
 function sample(name,path=fx,loop=false){
  if(!clips[name]||signal.aborted||dead)return;
  const s=ac.createBufferSource();s.buffer=clips[name];s.loop=loop;s.connect(path);s.start();return s
 }
 function warm(){
  if(dead||signal.aborted)return;
  for(const name of ['theme','cheer','groan']){
   if(pending.has(name)||clips[name]||ac.currentTime<retryAt[name])continue;
   pending.add(name);
   fetch(new URL('tidal-'+name+'.mp3',import.meta.url),{signal}).then(r=>{if(r.ok)return r.arrayBuffer();throw Error('audio')})
    .then(buf=>ac.decodeAudioData(buf)).then(b=>{if(!dead&&!signal.aborted)clips[name]=b})
    .catch(()=>{retryAt[name]=ac.currentTime+8}).finally(()=>pending.delete(name))
  }
 }
 function silence(){
  const t=ac.currentTime;
  song.gain.cancelScheduledValues(t);song.gain.setValueAtTime(0,t);songLevel=0;
  if(source){source.stop();source.disconnect();source=null}
 }
 // Start only here, never in the async decoder. A late response cannot
 // start a track after the player has walked back out of the sound zone.
 function music(weight,approach=false){
  if(dead||signal.aborted)return;
  const t=ac.currentTime;
  const volume=prefs.muted||prefs.master===0?0:(prefs.music??70)*.0058;
  if(volume&&(approach||weight))warm();
  if(weight&&volume&&ac.state==='running')source??=sample('theme',song,true);
  const level=source?weight*volume:0;
  if(level!==songLevel){
   songLevel=level;song.gain.setTargetAtTime(level,t,.072);
   if(!level)release=t+1.25
  }
  if(source&&!level&&t>=release)silence()
 }
 function sweep(type,lo,hi,duration,volume,delay=0){
  const at=ac.currentTime+delay,env=ac.createGain();
  let s,f;
  if(type==='noise'){
   s=ac.createBufferSource();s.buffer=buffer;
   const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.78;
   s.connect(filter);filter.connect(env);f=filter.frequency
  }else{
   s=ac.createOscillator();s.type=type;f=s.frequency;s.connect(env)
  }
  env.connect(fx);f.setValueAtTime(lo,at);f.exponentialRampToValueAtTime(hi,at+duration);
  env.gain.setValueAtTime(.00001,at);env.gain.exponentialRampToValueAtTime(volume,at+.013);
  env.gain.exponentialRampToValueAtTime(.00001,at+duration);
  s.start(at);s.stop(at+duration+.01)
 }
 function event(k){
  if(dead||signal.aborted)return;
  if(k==='splash'){
   sweep('noise',370,180,1.31,1.3);sweep('noise',5200,1370,1.32,.71,.105);
   for(let i=0;i<19;i++)sweep('sine',165+Math.random()*540,700+Math.random()*950,.09,.065,Math.random()*.69);
   sample('groan')
  }
  if(k==='finish')sample('cheer');
  if(k==='hit'){sweep('triangle',178,35,.65,.95);sweep('noise',1330,140,.36,.99);sweep('sine',90,37,.32,.8,.047)}
  if(k==='bounce'||k==='spring'){
   sweep('sine',225,59,.24,.82);sweep('sine',84,k==='spring'?530:299,.37,.55,.061);
   sweep('noise',738,275,.12,.4)
  }
  if(k==='land')sweep('noise',514,95,.23,.51);
  if(k==='slide')sweep('noise',1200,5200,.95,.46);
  if(k==='stage'){sweep('sine',880,880,.18,.23);sweep('sine',1320,1320,.34,.25,.09)}
 }
 function run(on){
  if(dead)return;
  playing=on;
  if(!on){
   motor?.stop();motor=null;next=0
  }else{warm();ac.resume().catch(()=>{})}
 }
 function frame(r){
  if(dead||signal.aborted)return;
  const t=ac.currentTime;
  fx.gain.setTargetAtTime((prefs.effects??70)*.006,t,.045);
  if(!playing||!r)return;
  if(!motor){
   motor=ac.createOscillator();motor.type='triangle';
   const g=ac.createGain();g.gain.value=.065;g.connect(fx);motor.connect(g);motor.start()
  }
  const dist=Math.hypot(r.target.x-r.x,r.target.z-r.z),near=1/(1+dist*.32);
  motor.frequency.setTargetAtTime(48+near*64+Math.sin(t*6)*5,t,.09);
  if(t>=next){
   const squeeze=[0,3,5,8,10].includes(r.stage);
   next=t+(squeeze?.93:1.8);
   sweep('noise',squeeze?5900:2770,650,.71,near*(squeeze?.42:.18));
   if(phase++%2===0){
    sweep('triangle',320,117,.57,near*.14);sweep('noise',1220,331,.42,near*.18,.18)
   }
  }
 }
 function destroy(){
  if(dead)return;
  run(false);silence();dead=true;song.disconnect();fx.disconnect()
 }
 signal.addEventListener('abort',destroy,{once:true});
 return {run,event,warm,frame,music,silence,destroy}
}
