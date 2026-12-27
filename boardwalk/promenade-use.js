import {centerZ,seatR} from './dock.js?v=7f56554600';
// The ordinary Interact button, keyboard binding, controller, pause system
// and navigation panel own these prompts. No extra HUD buttons or currencies.
import * as T from './three.js?v=18a1fb25';
import {benchAt,nextAmenity} from './amenity-layout.js';
import {sampleModel} from './coast-amenities.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';

const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function amenities({root,scene,cam,m,player,input,signal,act,ready}){
 let optical=null,sample=null,wrapper=false;
 const glass=document.createElement('div');
 glass.setAttribute('aria-hidden','true');
 glass.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 56% 50% at center,transparent 74%,#25506b28 87%,#071420ce 88%,#102940 89%,#020f1ae8 91%);';
 glass.hidden=true;
 const cross=document.createElement('div');
 cross.style.cssText='position:absolute;top:50%;left:50%;width:38px;height:38px;transform:translate(-50%,-50%);border-radius:50%;border:1px solid #fff5;box-shadow:0 0 0 1px #07153030;background:linear-gradient(90deg,transparent 47%,#0b274388 48% 52%,transparent 53%) center/100% 100%,linear-gradient(transparent 47%,#0b274388 48% 52%,transparent 53%);';
 glass.append(cross);root.append(glass);
 function magnify(n){
  if(Math.abs(n-cam.zoom)<.001)return;
  cam.zoom=n;cam.updateProjectionMatrix()
 }
 function leave(){
  if(!optical)return;
  glass.hidden=true;magnify(optical.original);optical=null
 }
 function zoom(amount){
  if(!optical)return false;
  optical.zoom=clamp(optical.zoom*Math.exp(-amount),1.8,7);
  return true
 }
 function look(x,z,dx,dy,jump){
  if(!optical)return false;
  if(!ready()||player.kind||x||z||jump||input.crouching||nextAmenity(m)!==optical.q){
   leave();return false
  }
  optical.pan=clamp(optical.pan-dx/optical.zoom,-1.15,1.15);
  optical.pitch=clamp(optical.pitch+dy/optical.zoom,-.48,.57);
  return true
 }
 function view(){
  if(!optical)return false;
  const {q,pan,pitch,zoom}=optical;
  const azimuth=q.angle+pan;
  magnify(zoom);
  // The virtual objective is just beyond the housing, facing out over the
  // rail. Neither the capsule nor the yaw sent to other players is moved.
  const eye=cam.position.set(q.x+.438*Math.sin(q.angle),q.y+1.571,q.z+.438*Math.cos(q.angle));
  cam.lookAt(eye.x+Math.sin(azimuth),eye.y-Math.tan(pitch),eye.z+Math.cos(azimuth));
  cam.updateMatrixWorld();player.pivot.visible=false;
  return true
 }
 function near(){
  if(!ready())return;
  const q=nextAmenity(m);
  if(!q)return;
  const label=optical?'Exit binoculars':q.kind==='bench'&&player.kind==='sit'?'Stand up':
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
  if(optical){leave();return}
  const q=near()?.fixture;
  if(!q||q!==k.fixture)return;
  const guide=(title,key)=>btn(title,()=>track(key));
  input.cancelRun();input.stand();
  switch(q.kind){
   case 'scope':
    if(player.kind)return say('Finish your action first.');
    clearSnack();
    optical={q,pan:0,pitch:.064,original:cam.zoom,zoom:2.8};glass.hidden=false;
    return say('Courtesy token · Look around and zoom. Move to exit.',3800);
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
    return show('Bike rack',[text('Parked bikes stay here. Find your next ride on the beach.'),
     guide('ATV Rentals','atvShop'),guide('Jet skis · Marina','marina'),guide('Surfboards · Surf School','surfSchool')]);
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
   const q=benchAt(a.position);
   if(q){
    if(q.arc!=null){
     const p=a.position,az=Math.atan2(p.x,centerZ-p.z);
     // A circular bench has a different normal at each seat. Solve in
     // the avatar's own local frame with the hips at the slat radius.
     a.pivot.rotation.y=-az;
     const bench=data.hubSeat??={};data.bench=bench;
     bench.x=p.x;bench.z=p.z+Math.hypot(p.x,centerZ-p.z)-seatR
    }else{data.bench=q;a.pivot.rotation.y=0}
   }else data.bench=null
  }else if(data.bench)data.bench=null;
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
 signal.addEventListener('abort',()=>{leave();clearSnack();glass.remove()},{once:true});
 return {near,use,pose,hold,look,view,zoom}
}
