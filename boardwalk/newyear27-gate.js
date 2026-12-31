// Opens the New Year's Eve show at three moments and is asleep the rest of the
// time: a few numbers compared once a second. Safe to leave in, simple to
// remove: delete this file, newyear27.js and the lines marked "newyear27".
import {roomTime518} from './waves518.js';
// Midnight Eastern, Central and Pacific.
const midnights=[5,6,8].map(h=>Date.UTC(2027,0,1,h)/1000);
const before=330,after=105;
export function newYearGate(options){
 // ?newyear=preview plays it for this browser only, starting ten seconds
 // before the countdown. ?newyear=show starts at the fireworks.
 const test=new URLSearchParams(globalThis.location?.search||'').get('newyear');
 let preview=test==='preview'?72:test==='show'?6:0,zero=null,show=null,loading=false,next=0,failed=0;
 if(preview)zero=roomTime518()+preview+4;
 const gate=(cam,height,state)=>{
  const now=roomTime518();
  if(!show){
   if(now<next)return;next=now+1;
   if(!preview)zero=midnights.find(m=>now>m-before&&now<m+after)??null;
   if(zero===null||loading||failed>3)return;
   loading=true;
   import('./newyear27.js').then(m=>{if(!options.signal.aborted)show=m.newYear27(options)}).catch(error=>{failed++;console.warn("[Boardwalk] New Year's show",error)}).finally(()=>loading=false);
   return
  }
  const t=now-zero;
  if(t>after||t< -before-5){show.dispose();show=null;zero=null;preview=0;return}
  try{return show.tick(t,cam,height,state)}
  catch(error){console.warn("[Boardwalk] New Year's show",error);show.dispose();show=null;failed=9}
 };
 Object.defineProperty(gate,'live',{get:()=>{if(!show)return false;const t=roomTime518()-zero;return t>-62&&t<72}});
 return gate
}
