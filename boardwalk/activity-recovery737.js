// Guard each activity at the point that owns its state. Never treat a
// renderer or network interruption as a purchase, a win or a refund.
export function attempt737(fn,fail){
 try{
  const result=fn();
  return typeof result?.then==='function'?Promise.resolve(result).catch(fail):result
 }catch(error){return fail(error)}
}
export function protect737(fn,fail){
 return function(...args){return attempt737(()=>fn.apply(this,args),fail)}
}
export function report737(o,kind,phase,error){
 if(!o.signal?.aborted){
  try{o.onFault?.('mission',error,kind+'_'+phase)}
  catch(e){console.warn('Activity diagnostic unavailable',e)}
 }
}
export function court737(court,closed){
 return fn=>protect737(fn,error=>{
  if(closed())return;
  if(!court?.fault712)throw error;
  court.fault712(error)
 })
}
export function guardRide737(api,kind,o){
 function wrap(key,fn){
  function caught(error,first,yaw){
   if(o.signal.aborted)return yaw;
   report737(o,kind,key,error);
   // A spectator's skin or an unrelated packet must not stop the local ride.
   const peer=(key==='pose'||key==='pre')&&first&&first!==o.player;
   const reset=phase=>e=>report737(o,kind,phase,e);
   const remote=key==='receive'&&!(first?.op==='start'&&[first.id,first.guest].includes(o.meId)||first?.op==='launch'&&first.id===o.meId);
   if(!peer&&!remote&&key!=='driverButton'&&key!=='guardCrowd'){
    attempt737(()=>api.restore(),reset('restore'));
    attempt737(()=>api.recover737?.(key),reset('recover'))
   }
   return yaw
  }
  // These callbacks are synchronous. Avoid allocating a closure per avatar
  // per frame. The drive loop must retain its previous yaw after a fault.
  return function(...args){
   try{return fn.apply(this,args)}
   catch(error){return caught(error,args[0],key==='step'?args[4]:undefined)}
  }
 }
 for(const k of ['step','pre','pose','seatFrame','update','guard','guardCrowd','place','receive','reset','driverButton','ask','primary','command','toggle','inviteTo','rentBoat']){
  if(typeof api[k]==='function')api[k]=wrap(k,api[k])
 }
 return api
}
// Receipt updates are a convenience after a successful booking. A failed
// refresh must never cancel the ride or submit a second booking.
export function refresh737(o,kind,bag=true){
 const fail=e=>report737(o,kind,'receipt',e);
 attempt737(()=>window.BWPass38?.refresh?.(),fail);
 if(bag)attempt737(()=>window.BWBag?.refresh?.(),fail)
}
export function unwind737(stack,o,kind){
 while(stack.length){
  try{stack.pop()()}catch(error){report737(o,kind,'restore',error)}
 }
}
