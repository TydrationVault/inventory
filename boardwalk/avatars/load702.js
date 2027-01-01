import {warmWorld} from './warm.js';
let pending702,failed702=false;
function actorModule702(){
 // An ES module network error can stay cached for the life of the page.
 if(!pending702)pending702=(failed702?import('./actor.js?retry702='+Date.now()):import('./actor.js')).catch(err=>{
  pending702=null;failed702=true;throw err
 });
 return pending702
}
// Fetch just the saved outfit's fitting modules while its body and texture
// files are in flight. These imports share the module cache with actor.js.
// All mesh construction and failure recovery still belong to createAvatar.
async function prepareOutfit124(avatar,signal){
 const {shoe70,garmentSlot703,savedSneakers,savedShorts728,savedHoodie734}=await import('./fits.js');
 if(signal.aborted)return;
 const items=avatar.city17||[],slots=items.map(r=>garmentSlot703(r.sku));
 const jobs=[import('./gear.js')];
 if(items.some(r=>shoe70(r.sku))||savedSneakers(avatar))jobs.push(import('./footwear.js'));
 if(slots.includes('bottom')||slots.includes('set')||savedShorts728(avatar)||avatar.plain70?.includes('bottom'))jobs.push(import('./boardshorts.js'));
 if(slots.includes('top')||slots.includes('set')||savedHoodie734(avatar)||avatar.plain70?.includes('top'))jobs.push(import('./jacket.js'));
 await Promise.allSettled(jobs)
}
async function selectedBody(appearance,signal){
 const module=await actorModule702();
 return module.createAvatar(appearance,signal)
}
// A saved character is authoritative. Keep its first usable model visible while
// streaming the close view. Stop a superseded job, never the world or account.
export function loadAppearance({avatar,signal,request=selectedBody,install,hasModel,local,notice,completeOnly124=false,warm=warmWorld}){
 const life=new AbortController(),tier=avatar.far70?'far':'near';
 let first,done=false,shown=false;
 const ready=new Promise(resolve=>{first=resolve});
 const stop=()=>{
  if(done)return;
  done=true;life.abort();
  signal.removeEventListener('abort',stop);
  first()
 };
 if(signal.aborted){stop();return {ready,stop}}
 signal.addEventListener('abort',stop,{once:true});
 const pause=ms=>new Promise(resolve=>{
  if(done)return resolve();
  function wake(){
   clearTimeout(timer);
   life.signal.removeEventListener('abort',wake);
   globalThis.removeEventListener?.('online',wake);resolve()
  }
  const timer=setTimeout(wake,ms);
  life.signal.addEventListener('abort',wake,{once:true});
  globalThis.addEventListener?.('online',wake,{once:true})
 });
 async function tryTier(kind,preview){
  if(preview)await pause(120);
  let n=0;
  while(!done&&(!preview||!shown)){
   let model;
   try{
    const choice={...avatar,far70:kind==='far'};
    model=await request(choice,life.signal);
    if(done||preview&&shown){model.dispose();return}
    if(model.group?.userData?.avatar70!==avatar.island70.body||!!model.far70!==(kind==='far'))throw Error('Requested character unavailable');
    // The current outfit stays on until the next one can be drawn at once.
    if(hasModel()||completeOnly124&&!local){
     await warm(model,life.signal);
     if(done||preview&&shown){model.dispose();return}
    }
    install(model);
    model=null;shown=true;first();
    if(!preview)stop();
    return
   }catch(err){
    model?.dispose?.();
    if(done)return;
    n++;
    // Only asset diagnostics. No profile, player identifier or credentials.
    if(n<=3||n%10===0)console.warn('[Boardwalk] avatar retry',avatar.island70.body,kind,n,err);
    if(local&&n===1&&!preview){
     try{notice('Still loading your avatar. Retrying automatically.')}catch{}
    }
    // Never install the stripped-down welcome model on a failed garment.
    // A lasting local entry fault returns to the join screen's Retry action.
    // Already-visible characters retain their last complete look and retry.
    if(completeOnly124&&local&&!hasModel()&&n>=5){stop();return}
    if(!local||hasModel())first();
    await pause(Math.min(15000,600*2**Math.min(n-1,5))+Math.random()*180)
   }
  }
 }
 tryTier(tier,false);
 if(completeOnly124&&local&&request===selectedBody)prepareOutfit124(avatar,life.signal).catch(()=>{});
 // A world actor starts at the requested distance tier, with all its gear.
 // Building a simultaneous second rig here used to keep the CPU busy at entry.
 if(tier==='near'&&!completeOnly124)tryTier('far',true);
 // A remote asset fetch must never hold up entry for the local player.
 if(!local){const timer=setTimeout(first,2000);ready.then(()=>clearTimeout(timer))}
 return {ready,stop}
}
