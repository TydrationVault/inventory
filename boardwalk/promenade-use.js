import {telescope} from './telescope518.js';
import {seatPoseAt} from './seat-layout.js';
// The ordinary Interact button, keyboard binding, controller, pause system
// and navigation panel own these prompts. No extra HUD buttons or currencies.
import * as T from './three.js?v=18a1fb25';
import {benchAt,nextAmenity} from './amenity-layout.js';
import {sampleModel} from './coast-amenities.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';

export function amenities({root,scene,cam,m,player,input,signal,act,ready,indoor=()=>null}){
 let sample=null,wrapper=false;
 const lens=telescope({root,cam,player,input,signal,
  available:q=>ready()&&!player.kind&&nextAmenity(m)===q});
 function near(){
  if(!ready())return;
  const q=indoor()?indoor().deck20?.seatAt(m):nextAmenity(m);
  if(!q)return;
  const label=lens.active?'Exit telescope':q.kind==='bench'&&player.kind==='sit'?'Stand up':
   q.kind==='bin'&&wrapper?'Toss wrapper':q.label;
  return {town:true,id:'amenity',label,name:label,fixture:q}
 }
 function clearSnack(){
  if(!sample)return;
  const {food}=sample;
  food.removeFromParent();food.material.dispose();food.geometry.dispose();sample=null
 }
 function taste(flavor){
  clearSnack();
  const b=coastalKit(scene).build('Tasting sample',0,0,0,true);
  sampleModel(b,flavor);
  const mat=avatarFinish().material.clone();mat.userData.coastShared=true;
  const food=new T.Mesh(b.finish(),mat);
  food.name='Courtesy tasting';food.visible=false;food.receiveShadow=true;scene.add(food);
  sample={food,t:0};wrapper=true
 }
 function use(k,{show,btn,text,close,track,say,send}){
  if(lens.active){lens.leave();return}
  const q=near()?.fixture;
  if(!q||q!==k.fixture)return;
  const guide=(title,key)=>btn(title,()=>track(key));
  input.cancelRun();input.stand();
  switch(q.kind){
   case 'scope':
    if(player.kind)return say('Finish your action first.');
    clearSnack();
    return lens.open(q);
   case 'bench':{
    const emote=player.kind==='sit'?null:'sit';
    clearSnack();
    if(act(player.id,emote,0)&&send({t:'act',k:emote})===false){
     act(player.id,null);say('Waiting for a connection.')
    }
    return
   }
   case 'snacks':{
    const offer=(name,flavor)=>btn(name,()=>{
     close();if(!signal.aborted&&nextAmenity(m)===q)taste(flavor)
    });
    return show(q.label,[text('Try a free sample while you watch the waves.'),
     offer('Strawberry cone','berry'),offer('Mint cone','mint'),offer('Kettle corn','popcorn'),
     guide('Find drinks at the Tiki Bar','tiki')])
   }
   case 'souvenirs':
    return show(q.label,[text('Find a souvenir on the pier. Follow the arrow to browse at the counter.'),
     guide('Outfits & collectibles · Prize Shop','prizes'),
     guide('Decor & gifts · Pier Supply','market')]);
   case 'rack':
    return show('Bike rack',[text('Find E-Bike Rentals on Shore Street, behind the bike rack near Souvenirs.'),
     guide('E-Bike Rentals · Shore Street','ebike'),
     guide('ATV Rentals','atvShop'),guide('Jet skis · Marina','marina'),
     guide('Kayaks & surfboards · Beach Rentals','rentals'),guide('Surfboards · Surf School','surfSchool')]);
   case 'bin':
    if(!wrapper)return say('Keep our shore clean. Bring snack wrappers here.');
    wrapper=false;clearSnack();return say('Wrapper binned. Thanks for keeping the beach clean!')
  }
 }

 // Sit is the existing replicated emote. Every client infers the seat
 // from the same approach and aligns the rig without moving its capsule.
 function pose(a,dt){
  const model=a.model,data=model?.group?.userData;
  if(!data)return;
  if(a.kind==='sit'&&!a.air.flying){
   const q=indoor()&&(a===player||!indoor().preview)?indoor().deck20?.seatAt(a.position):benchAt(a.position);
   if(q){
    data.bench=seatPoseAt(q,a.position.x,a.position.z,data.seatAnchor??={});
    data.bench.amount=Math.min(1,(a.elapsed||0)/.73);
    data.bench.returnTime=.42;
    a.pivot.rotation.y=data.bench.angle;
   }else data.bench=null
  }else if(data.bench){
   const b=data.bench;
   if(a.kind||a.air.flying||(b.returnTime-=dt)<=0)data.bench=null;
   else{b.amount=Math.min(b.amount,b.returnTime/.42);a.pivot.rotation.y=b.angle}
  }
  if(a!==player)return;
  data.tasting=0;
  if(!sample)return;
  sample.t+=dt;
  if(!ready()||a.kind||a.air.flying||m.crouching||data.missionPose||sample.t>=4.4){
   clearSnack();return
  }
  data.tasting=sample.t
 }
 function hold(){
  if(!sample)return;
  const {t,food}=sample,model=player.model;
  food.visible=!!(model?.group?.userData.tasting&&player.pivot.visible);
  if(food.visible){
   model.grip(food.position);food.rotation.y=player.pivot.rotation.y;
   food.scale.setScalar(Math.min(1,t*5,(4.4-t)*4))
  }
 }
 signal.addEventListener('abort',clearSnack,{once:true});
 return {near,use,pose,hold,look:lens.look,view:lens.view,zoom:lens.zoom,get observing(){return lens.active}}
}
