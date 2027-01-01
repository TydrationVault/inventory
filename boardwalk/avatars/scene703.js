// Keep one stable scene node while the same player's detailed rig streams in.
// Only explicit Classic choices and NPCs may reach the legacy body builder.
import {Group} from '../three.js?v=18a1fb25';
import {person as classic,dispose} from '../person.js';
import {loadAppearance} from './load702.js';
export {dispose};
export function selected703(look){
 return ['male','female'].includes(look?.island70?.body)
}
export function person(look,signal,valid){
 if(!selected703(look))return classic(look,signal);
 const group=new Group(),life=new AbortController();
 let spec,current,closed=false,watch,first,finish,shoulders=look.island70.shoulders;
 const ready=new Promise((ok,fail)=>{first={ok,fail}});
 const full=new Promise(resolve=>{finish=resolve});
 const body=look.island70.body;
 let award737=look.wear?.back;
 group.userData.avatar70=body;
 group.userData.dispose70=close;
 const instance={
  group,models34:full,dispose:close,
  get far70(){return current?.far70},
  get height(){return current.height},get clearance(){return current.clearance},
  get active703(){return current},
  setMastery(name){
   award737=name;
   if(current&&group.userData.capeSource20){
    current.group.userData.capeSource20=group.userData.capeSource20;delete group.userData.capeSource20
   }
   current?.setMastery?.(name)
  },
  setBody(value,drag=false){
   spec={...value};shoulders=spec.shoulders;
   return current?.setBody?.(spec,drag)
  },
  setShoulders(value){shoulders=value;current.setShoulders(value)},
  update(...args){
   if(!current)return false;
   const src=group.userData,dst=current.group.userData;
   dst.bench=src.bench;dst.recoil669=src.recoil669;
   dst.cup149=src.cup149;dst.sip150=src.sip150;
   const contact=current.update(...args);
   src.showCup149=!!dst.showCup149;
   return contact
  },
  grip(...args){return current.grip(...args)},
  act(...args){return current.act(...args)},
  crown(...args){return current.crown(...args)}
 };
 function close(){
  if(closed)return;
  closed=true;
  signal?.removeEventListener('abort',close);clearInterval(watch);
  life.abort();group.removeFromParent();
  current?.dispose();current=null;
  first?.fail(new DOMException('Scene closed','AbortError'));first=null;finish(false)
 }
 function live(){
  if(!closed&&(signal?.aborted||valid&&!valid()))close();
  return !closed
 }
 function install(next){
  if(!live()){next.dispose();return}
  const previous=current;
  if(previous)next.resume702?.(previous.state702?.());
  if(spec)next.setBody?.(spec);
  else if(shoulders!=null&&shoulders!==look.island70.shoulders)next.setShoulders(shoulders);
  group.add(next.group);current=next;instance.setMastery(award737);previous?.dispose();
  clearInterval(watch);
  first?.ok(instance);first=null;
  if(!next.far70||look.far70)finish(true)
 }
 if(!live())return ready;
 signal?.addEventListener('abort',close,{once:true});
 // A hidden, superseded preview must not block the next one in a shared queue.
 if(valid)watch=setInterval(live,160);
 loadAppearance({avatar:look,signal:life.signal,install,hasModel:()=>!!current,warm:(model,s)=>instance.warm703?.(model,s),local:true,notice:()=>{}});
 return ready
}
