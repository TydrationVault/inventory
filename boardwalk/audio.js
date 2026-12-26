import {impacts,renderImpact} from './impacts.js?v=18a1fb25';
// Shore wash builds from the sand to the outer rail. Small additional lift
// at the three booths. No discontinuity at the old z=34 cut-off.
export function oceanLevel(z,playing=false,x=0){
 const u=Math.max(0,Math.min(1,(z+5)/80));
 const original=.095+.475*u*u*(3-2*u)+(playing?.055:0);
 // Keep beach volume unchanged. Ease into the quieter mix by the pier arch.
 const path=Math.min((6-Math.abs(x))/2,(z+1.4)/4.4,(64-z)/3);
 const deck=(19-Math.hypot(x,z-60))/3;
 const pier=Math.max(0,Math.min(1,Math.max(deck,path)));
 return original*(1-.75*pier*pier*(3-2*pier))
}
// One soundscape per visit. An early resume from the Enter gesture is best on iOS.
export function soundscape(signal,settings,ctx){
 let ac=ctx,dead=false;
 try {ac ||= new AudioContext()}catch{return {step(){},tick(){},destroy(){}}}
 const gain=(parent,v=1)=>{const g=ac.createGain();g.gain.value=v;g.connect(parent);return g};
 const master=gain(ac.destination,0),surf=gain(master,0),music=gain(master,0),feet=gain(master,0),clips={};
 const arcade=gain(master,0);
 const resume=()=>{if(!dead&&ac.state!=='running')ac.resume().catch(()=>{})};
 resume();
 for(const key of ['pointerdown','keydown','touchend'])window.addEventListener(key,resume,{signal,passive:true});
 const load=async key=>{
  const r=await fetch(new URL(key+'.mp3',import.meta.url),{signal});if(!r.ok)throw Error(key);
  const buf=await ac.decodeAudioData(await r.arrayBuffer());if(!dead)clips[key]=buf
 };
 for(const name of ['surf','wood','sand','dunes','angler-hello','trainer','kai-hello','pip'])load(name).catch(e=>{if(!dead&&!signal.aborted)console.warn('Boardwalk audio unavailable',name,e.message)});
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
 // Load only the booth the player entered. Late responses never start a
 // previous song. Stop and release the source when the court is disposed.
 let wanted=null,live=null,menu=null,smoothUntil=0;
 let radio147=false;
 function menuMusic(id){
  menu=['pet-lesson','tackle-shop'].includes(id)?id:null;
  if(menu&&!settings.muted&&settings.music)resume()
 }
 const loading=new Map();
 function choose(id){
  if(id!==wanted){
   const slow=!!menu||wanted==='tackle-shop'||wanted==='pet-lesson';
   if(slow)smoothUntil=ac.currentTime+3.6;
   wanted=id;
   if(live){
    const {src,bus}=live;
    bus.gain.setTargetAtTime(0,ac.currentTime,slow?.60:.07);
    src.stop(ac.currentTime+(slow?3.5:.36));live=null
   }
   if(id&&!clips[id]&&!loading.has(id)){
    loading.set(id,load(id).catch(()=>{}).finally(()=>loading.delete(id)))
   }
  }
  if(!id||live||!clips[id]||ac.state!=='running')return;
  const src=ac.createBufferSource(),bus=gain(arcade,0);
  src.buffer=clips[id];src.loop=true;
  src.connect(bus);playing.add(src);
  src.onended=()=>{playing.delete(src);src.disconnect();bus.disconnect()};
  if(menu)smoothUntil=ac.currentTime+3.6;
  bus.gain.setTargetAtTime(1,ac.currentTime,menu?.75:.135);src.start();
  live={src,bus}
 }
 function tick(x,z,game=null){
  if(dead)return;
  const t=ac.currentTime;
  const set=(g,v)=>g.gain.setTargetAtTime(v,t,.12);
  set(master,settings.muted||document.hidden?0:settings.master/100);
  const booth=['rings','cans','hoops'].includes(game);
  choose(settings.music&&!settings.muted?(booth?'pier-'+game:menu):null);
  music.gain.setTargetAtTime(live||radio147?0:settings.music/100,t,t<smoothUntil?.62:.12);set(arcade,settings.music/100);
  set(feet,settings.effects*.007);
  set(surf,settings.ocean*.01*oceanLevel(z,booth,x));
  if(ac.state!=='running')return;
  if(clips.surf&&t>=wave){
   wave=play('surf',surf,Math.random()*3,28+Math.random()*4,2.4,2.5,.96+Math.random()*.08)-2.42;
  }
  if(!live&&clips.dunes&&t>=song){
   if(!bag.length)bag=[0,1,2,3];
   const ok=bag.filter(i=>i!==recent),pick=ok[Math.floor(Math.random()*ok.length)];
   bag.splice(bag.indexOf(pick),1);recent=pick;
   const [start,len]=parts[pick];
   song=play('dunes',music,start,len,3,3)+(bag.length&&Math.random()>.28?-2.9:6+Math.random()*15)
  }
 }
 function step(material,speed=0,landed=false){
  const k=material==='sand'?'sand':'wood';if(dead||!clips[k]||ac.state!=='running')return;
  const i=last[k]=(last[k]+1+Math.floor(Math.random()*5))%6;
  const run=landed?0:Math.max(0,Math.min(1,(speed-2.65)/2.66));
  // Fades finish before the opposite foot plants at full stride.
  play(k,feet,i+(k==='wood'?.155:.258),.33-.071*run,.007,.09,.96+.085*Math.random()+.038*run,
    (material==='street'?.46:.85)*(landed?1.08:1))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend().catch(()=>{});else resume()},{signal});
 function destroy(){
  if(dead)return;dead=true;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(0,ac.currentTime,.015);
  setTimeout(()=>{for(const s of playing)s.stop();master.disconnect();if(!ctx)ac.close().catch(()=>{})},90)
 }
 // Short nonmusical water and line cues on the same effects bus as footsteps.
 function cue(kind){
  if(dead||settings.muted||document.hidden||ac.state!=='running')return;
  if(!['cast','bite','reel','catch','miss','land','accent'].includes(kind))return;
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
  if(welcomed||dead||dx<0||dx>2.38||Math.abs(dz)>1.32||dist>2.56)return;
  if((Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)<.32*dist&&dx>1.18)return;
  if(!clips['angler-hello']||document.hidden||ac.state!=='running')return;
  welcomed=true;
  if(settings.muted||!settings.effects||!settings.master||ac.currentTime<nextHello)return;
  nextHello=ac.currentTime+11;
  play('angler-hello',feet,0,clips['angler-hello'].duration,.008,.042,1,1.65)
 }
 function trainer(){if(!clips.trainer||dead||settings.muted||!settings.effects||!settings.master||document.hidden||ac.state!=='running')return false; play('trainer',feet,0,clips.trainer.duration,.008,.042,1,1.1);return true}
 function pip(){
  if(!clips.pip||dead||settings.muted||document.hidden||!settings.effects||!settings.master||ac.state!=='running')return false;
  play('pip',feet,0,clips.pip.duration,.008,.04,1,1.3);return true
 }
 function kai(){
  const key='kai-hello';
  if(!clips[key]||dead||settings.muted||document.hidden||!settings.effects||!settings.master||ac.state!=='running')return false;
  play(key,feet,0,clips[key].duration,.008,.04,1,1.65);return true
 }
 function splash(){
  if(!dead&&clips.surf&&ac.state==='running')play('surf',feet,2.5,1.34,.018,.57,1.46,1.15)
 }
 return {splash,tick,step,cue,fairCue,destroy,greet,trainer,kai,pip,radio147:b=>radio147=!!b,menuMusic}
}
