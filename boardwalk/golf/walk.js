import {T,group,V,PI} from './craft.js'
import {view} from './round.js'
import {newActor,putter,handover,grip} from './golfer.js'
import {teePlates} from './start143.js'
export async function walkway(d,onProgress,look={}){
 const {scene,cam,park,renderer,signal,player}=d
 const base=park.root,highlight=teePlates(base)
 const clerk=await newActor({island70:{body:'female',hair:1}},signal)
 const clerkPos=clerk.group,club=putter(base)
 base.add(clerkPos);clerkPos.position.set(.213,.093,14.87)
 const actor=await newActor(look,signal).catch(e=>{clerk.dispose();throw e})
 const golfer=view(base,actor),crown=V()
 let held=false,stride=0,airLift=0,settle=0,wasAir=false,pace=0
 function rest(){golfer.show(false);club.visible=false;visible(false)}
 function display(dt){
  rest()
  const model=player.model
  if(!held||!model?.bones?.RightHand||!player.pivot.visible||!model.group.visible)return
  const size=model.height/1.8,Q=model.group.getWorldQuaternion(new T.Quaternion())
  const arm=model.bones.RightHand,air=player.air?.flying
  const side=Math.sign(model.group.worldToLocal(arm.getWorldPosition(V())).x)||-1
  pace+=(Math.min(1,(player.speed||0)/4.5)-pace)*(1-Math.exp(-dt*11))
  if(wasAir&&!air)settle=.058
  wasAir=air;settle*=Math.exp(-dt*13)
  airLift+=((air?.124:0)-airLift)*(1-Math.exp(-dt*12))
  stride=(stride+dt*(4.6+4.1*pace)*Math.min(1,pace*4))%(2*PI)
  const lift=airLift-settle+Math.sin(2*stride)*.019*pace
  const point=model.group.worldToLocal(arm.getWorldPosition(V()))
  point.x=side*Math.max(.335,Math.min(.43,Math.abs(point.x)))
  point.y=Math.max(.74,Math.min(.96,point.y-.07))+lift
  point.z=Math.max(-.19,Math.min(.25,point.z))*.33+.072*pace*Math.sin(stride)
  const target=model.group.localToWorld(point)
  const axis=V(-side*.155,.43-.19*pace+.065*pace*Math.sin(stride-.56)-.39*airLift,1).normalize().applyQuaternion(Q)
  const direction=V(0,-.89,.26).applyQuaternion(Q)
  grip(model,'Right',target,direction,axis)
  club.visible=true
  const local=axis.clone().transformDirection(new T.Matrix4().copy(base.matrixWorld).invert())
  club.quaternion.setFromUnitVectors(V(0,1,-.24).normalize(),local)
  club.scale.setScalar(size)
  club.position.copy(base.worldToLocal(target)).sub(V(-.005,.772,-.217).multiplyScalar(size).applyQuaternion(club.quaternion))
 }
 const dots=new T.BufferGeometry(),arr=new Float32Array(45*3)
 dots.setAttribute('position',new T.BufferAttribute(arr,3))
 const spray=new T.Points(dots,new T.PointsMaterial({size:.028,color:0x9eeaff}));spray.frustumCulled=false;visible(false);base.add(spray)
 function visible(v){spray.visible=v}
 function stroke(h,from,a,power,shot,t,dt){
  golfer.show(true);club.visible=false;visible(false)
  const [eye,target,f]=golfer.frame(h,from,a,power,shot,t,dt,cam.aspect)
  if(shot?.fail){
   const event=shot.events.find(e=>e.type===shot.fail)
   if(event&&t>=event.t&&t-event.t<.75&&['water','lava'].includes(event.type)){
    const u=t-event.t;visible(true);spray.material.color.set(event.type==='lava'?0xff9821:0xb9fcff)
    for(let j=0;j<45;j++){
     const speed=.45+.53*(j%8)/8
     arr.set(h.pos(event.x+Math.cos(j*2.4)*u*speed,event.z+Math.sin(j*2.4)*u*speed,Math.max(-.5,(2.1+Math.cos(j*3.3))*u-4.9*u*u)),j*3)
    }dots.attributes.position.needsUpdate=true
   }
  }
  d.render(eye,target,f,golfer.ball.position.toArray(),t,actor.crown(crown))
 }

 rest()
 return {idle:display,stroke,highlight,
  hand(u,dt){
   rest();held=true;club.visible=true
   if(player.model?.bones?.RightHand)handover(player.model,clerk,club,u)
  },
  equip(){held=true},arrive(){held=false;rest()},release(){held=wasAir=false;stride=airLift=settle=pace=0;rest()},resume(){held=true},
  next(){rest()},win(did){held=false;rest();if(did)player.model?.act?.('cheer',0)},
  tick(t,id,phase,near,dt){
   if(near<23)clerk.update(dt,0,0,null)
   park.tick(t,near,id,phase)
  },
  dispose(){clerk.dispose?.();actor.dispose?.()}
 }
}
