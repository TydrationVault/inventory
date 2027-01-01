// Local vehicle audio. The effects bus owns volume, underwater filtering and mute.
// A single persistent graph per ride, with an audio-clock fade in case frames stop.
export function motors134(ac,output,signal,settings){
 let motor=null,failed=false;
 const gain=(dest,value=0)=>{const g=ac.createGain();g.gain.value=value;g.connect(dest);return g};
 function stop(){
  const g=motor;if(!g)return;
  motor=null;
  const t=ac.currentTime;
  for(const p of [g.drive.gain,g.road.gain]){
   p.cancelScheduledValues(t);p.setTargetAtTime(0,t,.029)
  }
  g.osc.stop(t+.19);g.noise.stop(t+.19);
  g.noise.onended=()=>{for(const n of [g.drive,g.road,g.osc,g.noise,g.filter,g.vent])n.disconnect()}
 }
 function build(rc){
  const drive=gain(output),road=gain(output),osc=ac.createOscillator(),noise=ac.createBufferSource();
  const filter=ac.createBiquadFilter(),vent=ac.createBiquadFilter();
  // An uneven firing pulse with a soft exhaust cutoff. The hub motor has
  // a much weaker second harmonic and no idle.
  const wave=rc?[0,.81,.63,.35,.39,.16,.2,.1,.07,.03]:[0,1,.17,.08];
  osc.setPeriodicWave(ac.createPeriodicWave(new Float32Array(wave.length),new Float32Array(wave)));
  filter.type='lowpass';filter.Q.value=.55;filter.frequency.value=rc?860:620;
  vent.type='bandpass';vent.Q.value=rc?.88:.57;vent.frequency.value=rc?520:700;
  const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*.63),ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  noise.buffer=b;noise.loop=true;noise.connect(vent);vent.connect(road);
  osc.frequency.value=rc?90:115;osc.connect(filter);filter.connect(drive);
  osc.start();noise.start();
  return {rc,osc,noise,filter,vent,drive,road,next:0}
 }
 function setMotor(key,speed,load,boost,air){
  if(failed)return;
  if(!key||signal.aborted||document.hidden||settings.muted||!settings.effects||ac.state!=='running')return stop();
  const rc=key==='rc-car',t=ac.currentTime;
  if(motor&&motor.rc!==rc)stop();
  if(motor&&motor.next>t)return;
  const g=motor??=build(rc);g.next=t+.036;
  const pace=Math.min(1,Math.abs(speed||0)/(rc?10.45:19)),thrust=Math.min(1,Math.abs(load||0));
  const rpm=rc?88+pace*154+thrust*37+(boost?32:0)+3*Math.sin(t*31)+1.6*Math.sin(t*87):106+pace*255;
  const level=rc?.012+pace*.022+thrust*.018+(boost?.009:0):Math.min(1,pace*6)*(.012+.013*pace+(boost?.009:0));
  g.osc.frequency.setTargetAtTime(rpm,t,rc?.064:.108);
  g.filter.frequency.setTargetAtTime(rc?560+pace*625+thrust*230:510+pace*324,t,.085);
  g.vent.frequency.setTargetAtTime(rc?335+410*pace:570+440*pace,t,.1);
  g.noise.playbackRate.setTargetAtTime(.82+pace*.4,t,.1);
  for(const [p,v] of [[g.drive.gain,level],[g.road.gain,(air?0:pace*.041)+(rc?.022+.016*thrust:0)]]){
   p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.048);p.setTargetAtTime(0,t+.23,.07)
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
 window.addEventListener('pagehide',stop,{signal});signal.addEventListener('abort',stop,{once:true});
 return (...args)=>{try{setMotor(...args)}catch{failed=true;try{stop()}catch{}}}
}
