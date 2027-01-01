import {warmWorld} from './warm.js';
let pending702,failed702=false;
function actorModule702(){
 // An ES module network error can stay cached for the life of the page.
 if(!pending702)pending702=(failed702?import('./actor.js?retry702='+Date.now()):import('./actor.js')).catch(err=>{
  pending702=null;failed702=true;throw err
 });
 return pending702
}
async function selectedBody(appearance,signal){
 const module=await actorModule702();
 return module.createAvatar(appearance,signal)
}
// A saved character is authoritative. Keep its first usable model visible while
// streaming the close view. Stop a superseded job, never the world or account.
export function loadAppearance({avatar,signal,request=selectedBody,install,hasModel,local,notice,warm=warmWorld}){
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
    if(hasModel()){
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
    // A broken optional accessory must not block the base character.
    if(kind==='far'&&!hasModel()){
     try{
      model=await request({...avatar,far70:true,welcome70:true},life.signal);
      if(done||hasModel()){model.dispose();if(done)return}
      else{try{install(model);first()}catch(err){model.dispose();throw err}}
     }catch(e){if(n===1&&!done)console.warn('[Boardwalk] light avatar retry',e)}
    }
    if(!local||hasModel())first();
    await pause(Math.min(15000,600*2**Math.min(n-1,5))+Math.random()*180)
   }
  }
 }
 tryTier(tier,false);
 if(tier==='near')tryTier('far',true);
 // A remote asset fetch must never hold up entry for the local player.
 if(!local){const timer=setTimeout(first,2000);ready.then(()=>clearTimeout(timer))}
 return {ready,stop}
}
