import {center as court141,plazaZ as stone141} from './beach-park141.js';
import {tikiStage} from './tiki-layout140.js';
import {telescope} from './telescope518.js';
import {seatPoseAt} from './seat-layout.js';
import {seatMotion} from './seat-motion.js';
// The ordinary Interact button, keyboard binding, controller, pause system
// and navigation panel own these prompts. No extra HUD buttons or currencies.
import * as T from './three.js?v=18a1fb25';
import {benchAt,nextAmenity,scopes23} from './amenity-layout.js';
import {sampleModel} from './coast-amenities.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';

export function amenities({root,scene,cam,m,player,input,signal,act,ready,valid=()=>null,indoor=()=>null}){
 let sample=null,wrapper=false,scoop=null;
 const site=new T.Vector3();
 const plaque={kind:'plaque',label:'Read the plaque'};
 const atPlaque=()=>!player.kind&&Math.abs(m.y)<.21&&Math.abs(m.z-court141[1])<1.693&&
  m.x<court141[0]-stone141-1.26&&m.x>court141[0]-stone141-4.182;
 function activeScope(q){
  const mesh=scene.userData.scopes23;
  if(signal.aborted||!mesh?.visible||!mesh.material.visible||!mesh.geometry.drawRange.count)return false;
  const index=scopes23.indexOf(q);
  if(index<0||index>=mesh.count)return false;
  for(let node=mesh;node!==scene;node=node.parent)if(!node?.visible)return false;
  mesh.updateWorldMatrix(true,false);
  site.fromArray(mesh.instanceMatrix.array,index*16+12).applyMatrix4(mesh.matrixWorld);
  return Math.abs(site.x-q.x)<.01&&Math.abs(site.z-q.z)<.01&&Math.abs(site.y-q.y)<.01
 }
 const lens=telescope({root,cam,player,input,signal,
  available:q=>ready()&&!player.kind&&nextAmenity(m)===q&&activeScope(q)});
 function near(){
  if(signal.aborted||!ready())return;
  const q=indoor()?indoor().deck20?.seatAt(m):tikiStage(m)||(atPlaque()?plaque:nextAmenity(m));
  if(!q||q.kind==='scope'&&!activeScope(q))return;
  const label=q.kind==='dance'&&player.kind==='dance'?'Stop dancing':lens.active?'Exit telescope':q.kind==='bench'&&player.kind==='sit'?'Stand up':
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
  const b=coastalKit(scene).build('Waffle cone',0,0,0,true);
  sampleModel(b,flavor);
  const mat=avatarFinish().material.clone();mat.userData.coastShared=true;
  const food=new T.Mesh(b.finish(),mat);
  food.name='Tide & Sundae';food.visible=false;food.receiveShadow=true;scene.add(food);
  sample={food,t:0,radius:flavor==='popcorn'?.075:.039};wrapper=true
 }
 function use(k,{show,btn,text,close,track,say,send,buyCone}){
  if(lens.active){lens.leave();return}
  const q=near()?.fixture;
  if(!q||q!==k.fixture)return;
  if(q===plaque)return show('Pier Pressure',[
   text('The Legend of Eddie Breakwater'),
   text('In 1987, Eddie attempted to impress the local volleyball team by surfing directly onto the court.'),
   text('The crowd gave him a perfect ten. The referee called a foot fault.'),
   btn('Done',()=>close())
  ]);
  // All paid snack deliveries, bin use, scope exits and standing up remain available.
  if(q.kind!=='bin'&&!(q.kind==='bench'&&player.kind==='sit')&&
   globalThis.BWActivities?.deny(q.kind,say))return;
  const guide=(title,key)=>btn(title,()=>track(key));
  input.cancelRun();input.stand();
  switch(q.kind){
   case 'scope':
    if(player.kind)return say('Finish your action first.');
    clearSnack();
    return lens.open(q);
   case 'dance':
   case 'bench':{
    const action=q.kind==='dance'?'dance':'sit';
    const emote=player.kind===action?null:action;
    clearSnack();
    if(act(player.id,emote,0)&&send({t:'act',k:emote})===false){
     act(player.id,null);say('Waiting for a connection.')
    }
    return
   }
   case 'snacks':
    if(sample||scoop)return say('Finish your cone first.');
    if(player.kind||m.crouching||player.model?.group?.userData.missionPose)return say('Stand up and finish your action first.');
    return buyCone(()=>!signal.aborted&&nextAmenity(m)===q,flavor=>{scoop=flavor});
   case 'souvenirs':
    return show(q.label,[text('Find a souvenir on the pier. Follow the arrow to browse at the counter.'),
     guide('Outfits & collectibles · Prize Shop','prizes'),
     guide('Decor & gifts · Pier Supply','market')]);
   case 'rack':
    return show('Bike rack',[text('Find E-Bike Rentals along the Shore Street railing opposite the Arena.'),
     guide('E-Bike Rentals · Shore Street','ebike'),
     guide('ATV Rentals','atvShop'),guide('Jet skis · Marina','marina'),
     guide('Kayaks & surfboards · Beach Rentals','rentals'),guide('Surfboards · Surf School','surfSchool')]);
   case 'bin':
    if(!wrapper)return say('Keep our shore clean. Bring snack wrappers here.');
    wrapper=false;clearSnack();return say('Wrapper binned. Thanks for keeping the beach clean!')
  }
 }

 const seating=seatMotion({m,player,valid});
 // Sit is the existing replicated emote. Every client infers the seat
 // from the same approach and aligns the rig without moving its capsule.
 function pose(a,dt){
  const model=a.model,data=model?.group?.userData;
  if(!data)return;
  const find=p=>indoor()&&(a===player||!indoor().preview)?indoor().deck20?.seatAt(p):benchAt(p);
  if(data.avatar70)seating.pose(a,dt,find);
  else if(a.kind==='sit'&&!a.air.flying){
   const q=find(a.position);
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
  // Closing the ordering panel and receiving a purchase can occur on
  // different frames. Keep the paid cone until the free hand can pose.
  if(scoop&&ready()&&!indoor()&&!a.kind&&!a.air.flying&&!m.crouching&&!data.missionPose){
   taste(scoop);scoop=null
  }
  if(!sample)return;
  sample.t+=dt;
  if(!ready()||a.kind||a.air.flying||m.crouching||data.missionPose||sample.t>=4.4){
   clearSnack();return
  }
  const bite=u=>Math.min(1,Math.max(0,(sample.t-u)*4));
  sample.food.scale.setScalar((1-.22*bite(1.02)-.30*bite(3.09))*Math.min(1,sample.t*5,(4.4-sample.t)*4));
  data.snack23=Math.max(.011,sample.radius*sample.food.scale.x);
  data.tasting=sample.t
 }
 function hold(){
  if(!sample)return;
  const {food}=sample,model=player.model;
  food.visible=!!(model?.group?.userData.tasting&&player.pivot.visible);
  if(food.visible){
   model.grip(food.position);food.rotation.y=player.pivot.rotation.y;
  }
 }
 signal.addEventListener('abort',clearSnack,{once:true});
 return {near,use,pose,hold,brace:seating.hold,shifted:seating.shifted,look:lens.look,view:lens.view,zoom:lens.zoom,get observing(){return lens.active}}
}
