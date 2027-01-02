import {T,group,V,PI} from './craft.js'
import {view} from './round.js'
import {newActor,putter,handover,carry} from './golfer.js'
import {patrons} from './patrons.js'
import {prepareEquipment,rentals} from './equipment.js'
import {expression132} from '../avatars/smile132.js'
import {kiosk} from './holes.js'
import {teePlates} from './start143.js'
export async function walkway(d,onProgress,look={}){
 const {scene,cam,park,renderer,signal,player}=d
 const base=park.root,highlight=teePlates(base,player)
 const visits=await prepareEquipment(base,signal),clearRack=rentals(base,kiosk)
 const clerk=await newActor({island70:{body:'female',hair:1}},signal)
 const greeting=expression132(clerk.man,'female')
 const clerkPos=clerk.group,club=putter(base)
 base.add(clerkPos);clerkPos.position.set(kiosk[0]+.083,.093,kiosk[1]+.213);clerkPos.rotation.y=-PI/2
 const actor=await newActor(look,signal).catch(e=>{clerk.dispose();throw e})
 await new Promise(resolve=>setTimeout(resolve,0))
 const golfer=view(base,actor,signal),crown=V(),guests=patrons(d,visits)
 let held=false,stride=0,airLift=0,settle=0,wasAir=false,pace=0
 function rest(){golfer.show(false);club.visible=false;visible(false)}
 function display(dt){
  rest();greeting.reset()
  const model=player.model
  if(!held||!model?.bones?.LeftHand||!player.pivot.visible||!model.group.visible)return
  const air=!!player.air?.flying
  pace+=(Math.min(1,(player.speed||0)/4.5)-pace)*(1-Math.exp(-dt*11))
  if(wasAir&&!air)settle=1
  wasAir=air;settle*=Math.exp(-dt*13)
  airLift+=((air?1:0)-airLift)*(1-Math.exp(-dt*12))
  stride=(stride+dt*(4.6+4.1*pace)*Math.min(1,pace*4))%(2*PI)
  carry(model,club,pace,stride,airLift,settle)
 }
 const dots=new T.BufferGeometry(),arr=new Float32Array(45*3)
 dots.setAttribute('position',new T.BufferAttribute(arr,3))
 const spray=new T.Points(dots,new T.PointsMaterial({size:.028,color:0x9eeaff}));spray.frustumCulled=false;visible(false);base.add(spray)
 function visible(v){spray.visible=v}
 function stroke(h,from,a,power,shot,t,dt,turn,pitch=0,own=true,peer){
  if(!own)display(dt);else club.visible=false
  golfer.show(true);visible(false)
  const [eye,target,f]=golfer.frame(h,from,a,power,shot,t,dt,cam.aspect,pitch,own,peer,turn)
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
  d.render(eye,target,f,golfer.ball.position.toArray(),t,golfer.player.actor.crown(crown),!!pitch?.manual)
 }

 rest()
 return {idle(dt){golfer.reset();display(dt)},stroke,highlight,
  hand(u,dt){
   rest();held=true;club.visible=true
   const head=clerk.bones.Head
   head.rotateY(.145*Math.sin(u*PI));head.rotateX(.078*Math.sin(u*PI*3)*Math.sin(u*PI))
   greeting.update('laugh',u,dt)
   if(player.model?.bones?.LeftHand)handover(player.model,clerk,club,u)
  },
  equip(){held=true},arrive(){held=false;rest()},release(){held=wasAir=false;stride=airLift=settle=pace=0;rest()},resume(){held=true},
  next(){golfer.reset();rest()},win(did){held=false;rest();if(did)player.model?.act?.('cheer',0)},
  tick(t,id,phase,near,dt){
   if(!d.m||!near||Math.hypot(d.m.x-64.789,d.m.z+29.48)<19)clerk.update(dt,0,0,null)
   park.tick(t,near,id,phase)
   guests.advance(t,id)
  },
  dispose(){clearRack();guests.dispose();greeting.dispose();golfer.dispose?.();clerk.dispose?.();actor.dispose?.()}
 }
}
