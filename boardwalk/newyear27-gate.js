// The public clock always takes priority. Preview commands stay in this
// world and never set room time, call the server, or publish a sky change.
import {roomTime518} from './waves518.js';
const midnights=[5,6,8].map(h=>Date.UTC(2027,0,1,h)/1000);
const before=330,after=105,end=midnights.at(-1)+after;
const scheduled=now=>midnights.find(m=>now>m-before&&now<m+after);
export function newYearGate(options){
 const {signal,owner=()=>false}=options;
 let state=null,next=0,retry=0;
 function release(){
  const old=state;state=null;
  if(!old)return;
  old.life.abort()
 }
 signal.addEventListener('abort',release,{once:true});
 function fail(run,error){
  if(state!==run)return;
  release();
  if(run.private)options.notice?.('Preview could not start. Open Owner to retry.');
  else retry=roomTime518()+2;
  console.warn("[Boardwalk] New Year's show",error)
 }
 function open(zero){
  const run=state={zero,private:zero==null,life:new AbortController(),show:null};
  import('./newyear27.js').then(({newYear27})=>{
   if(run!==state||signal.aborted)return;
   if(run.private&&!available()){release();next=0;return}
   run.show=newYear27({...options,signal:run.life.signal,notice:run.private?
    message=>{if(run.zero&&roomTime518()-run.zero>=-61)options.notice?.(message)}:options.notice});
   if(run.private)run.zero=roomTime518()+75;
  }).catch(e=>fail(run,e))
 }
 function available(){
  const now=roomTime518();
  return !signal.aborted&&now<end&&owner()&&!scheduled(now)
 }
 function gate(cam,height,where){
  if(signal.aborted)return;
  const now=roomTime518();
  if(!state&&now<next)return;
  const real=scheduled(now);
  if(state&&(state.private?!!real||!owner()||now>=end:state.zero!==real))release();
  if(!state){
   next=now+1;
   if(real&&now>=retry)open(real);
   return
  }
  if(!state.show)return;
  const t=now-state.zero;
  if(t>after||t< -before-5){release();return}
  try{return state.show.tick(t,cam,height,where)}catch(e){fail(state,e)}
 }
 function stop(){
  if(!state?.private)return false;
  release();next=0;return true
 }
 function play(){
  if(!available()||state&&!state.private)return false;
  stop();open(null);return true
 }
 gate.preview={
  play,stop,get playing(){return !!state?.private},
  get available(){return available()},
  get expired(){return roomTime518()>=end}
 };
 Object.defineProperty(gate,'live',{get:()=>{
  if(!state?.show)return false;
  const t=roomTime518()-state.zero;return t>-62&&t<72
 }});
 return gate
}
