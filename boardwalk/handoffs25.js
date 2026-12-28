// All hand targets are sampled after the skeleton and suspension update.
// Preserve the original scene parent, server action, range and ownership.
import {Vector3} from './three.js?v=18a1fb25';
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const v=new Vector3(),anchor=new Vector3(),target=new Vector3();
const handles=[[0,.604,0],[.278,.752,0],[0,.905,0]];
const palm=(parent,model)=>parent.worldToLocal(model.hand25('Left',v));
export function recovery25(cargo,index,active,model,t,deck){
 const action=model?.group?.userData.missionPose;
 const done=active==='debrief',n=index>=0?index:active==='stow'||done?cargo.length:-1;
 for(let i=0;i<cargo.length;i++){
  const {g,x,y,z,key,marker}=cargo[i];
  g.visible=i<=n;if(!g.visible)continue;
  const lift=i===n&&action?.key===key?ease(action.progress/.32):0;
  marker.visible=i===n&&!lift&&Math.sin(5*t)>.2;
  g.rotation.set(-.27*lift,x+lift*.38,0);
  g.scale.setScalar(1-.49*lift);
  g.position.set(x,y,z);
  if(i===n&&!lift)continue;
  if(!model?.hand25){g.visible=false;continue}
  if(i===n){
   anchor.set(...handles[i]).multiply(g.scale).applyQuaternion(g.quaternion);
   g.position.lerp(palm(g.parent,model).sub(anchor),lift);
   continue
  }
  // The recovered items travel on the tank harness while the hands are
  // free for the next lift. Unclip into the sling, then onto the launch.
  const u=done?1:action?.key==='stow_gear'?action.progress:0;
  const sling=ease(u*3),ashore=ease((u-.53)/.47);
  g.scale.setScalar(.31+.13*ashore);
  g.rotation.set(0,i===1?1.57:0,0);
  const point=model.group.localToWorld(v.set((i-1)*.268,.805+.12*(i%2),-.211));
  g.position.copy(g.parent.worldToLocal(point));
  if(!sling)continue;
  anchor.copy(palm(g.parent,model));anchor.x+=(i-1)*.161;anchor.y-=.27;
  g.position.lerp(anchor,sling);
  target.set(.427*(i-1),.333,-.39);
  g.position.lerp(g.parent.worldToLocal(deck.localToWorld(target)),ashore);
  g.position.y+=.48*Math.sin(Math.PI*ashore)
 }
}
export function medic25(kit,model,stage){
 if(!kit)return;
 const job=model?.group?.userData.missionPose;
 kit.position.set(0,.863,-.737);
 kit.visible=stage==='drive';
 if(job?.kind!=='transfer'||!model?.hand25)return;
 const u=job.key==='grab_kit'?job.progress:1-job.progress;
 kit.visible=u>.015;
 const hand=palm(kit.parent,model);hand.y-=.292;
 if(u<.35){const d=1-ease(u/.35);hand.x+=.55*d;hand.y+=.086*d}
 kit.position.lerp(hand,1-ease((u-.65)/.28));
 if(u>.65)kit.position.y+=Math.sin(Math.PI*Math.min(1,(u-.65)/.28))*.245
}
export function rescue25(ride,lost,player,t){
 const {rear,base}=ride,model=player.model,job=model?.group?.userData.missionPose;
 if(!rear)return;
 rear.position.set(0,.761,-.556);
 if(job?.kind!=='rescue'||!model?.hand25)return;
 const p=job.progress;
 if(job.key==='rescue_swimmer'){
  // The swimmer holds the ring until the support hand reaches its rim.
  // Transfer the swimmer only. The empty flotation ring stays in the sea.
  const body=lost.children.find(c=>c.userData?.rescuePose);
  if(body)body.visible=p<.42;
  rear.visible=p>=.42;
  rear.userData.tick(t);
  const reach=palm(base,model);reach.y-=.21;reach.x+=.293;
  if(p<.42){
   if(body){
    if(!body.userData.start25)body.userData.start25=body.position.clone();
    body.position.copy(body.userData.start25);
    const offset=lost.worldToLocal(base.localToWorld(reach));
    body.position.addScaledVector(offset,ease(p/.42))
   }
   return
  }
  rear.position.lerp(reach,1-ease((p-.58)/.36))
 }else if(job.key==='return_ski'){
  const hand=palm(base,model);hand.y-=.19;hand.x+=.204;
  rear.position.lerp(hand,ease(p/.35));
  rear.position.lerp(base.worldToLocal(player.pivot.localToWorld(target.set(0,1.07,-.30))),ease((p-.65)/.35))
 }
}
export function unload25(person,job){
 if(job?.kind!=='patient')return;
 const u=ease((job.progress-.09)/.84);
 person.position.lerp(target.set(.82,.938,.364),u);
 person.rotation.y=-1.35*u;
 person.position.y+=.124*Math.sin(Math.PI*u)
}
