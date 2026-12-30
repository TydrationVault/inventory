// Ten original 92-second cuts. Schedule with the AudioContext clock so the
// two-second overlaps, including the wrap, give a 900-second cycle.
// Keep just the playing and upcoming tracks decoded. Never decode 15 min at once.
export function sunline26(ctx,bus,signal){
 const stride=90,overlap=2,tracks=10;
 const fade=Float32Array.from({length:65},(_,i)=>Math.sin(i*Math.PI/128)),out=fade.slice().reverse();
 const playing=new Set();
 let index=0,at=0,ready=null,loading=false,retry=0,dead=false;
 function stop(){
  if(dead)return;
  dead=true;ready=null;
  for(const s of playing){try{s.stop()}catch{}}
  playing.clear()
 }
 signal.addEventListener('abort',stop,{once:true});
 async function load(){
  loading=true;
  try{
   const r=await fetch(new URL('sunline-'+index+'.mp3',import.meta.url),{signal});
   if(!r.ok)throw Error();
   const b=await ctx.decodeAudioData(await r.arrayBuffer());
   if(b.duration<91.9)throw Error();
   if(!dead)ready=b
  }catch{
   if(!dead){index=(index+1)%tracks;retry=ctx.currentTime+1.5}
  }finally{loading=false}
 }
 function tick(enabled){
  const t=ctx.currentTime;
  if(dead||ctx.state!=='running'||!enabled)return;
  if(!ready&&!loading&&t>=retry&&t>=at-23)load();
  if(!ready||t<at-3.5)return;
  const src=ctx.createBufferSource(),volume=ctx.createGain();
  const start=Math.max(at,t+.04),length=Math.min(92,ready.duration);
  src.buffer=ready;ready=null;
  src.connect(volume);volume.connect(bus);
  volume.gain.setValueCurveAtTime(fade,start,playing.size?overlap:.36);
  volume.gain.setValueCurveAtTime(out,start+stride,length-stride);
  playing.add(src);
  src.onended=()=>{src.disconnect();volume.disconnect();playing.delete(src)};
  src.start(start,0,length);at=start+stride;index=(index+1)%tracks
 }
 return {tick,stop}
}
