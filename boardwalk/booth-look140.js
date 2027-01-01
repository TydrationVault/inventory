// The world owns the camera. A booth supplies a safe starting pose that
// frames the targets. Preserve the aiming ray through orbit and zoom.
import {amount} from './controls.js'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function viewpoint140(cam,reset){
 let turn=0,lift=0,zoom=1
 return {
  aim(x,y,w){
   turn=clamp(turn+x,-.85,.85);lift=clamp(lift+y,-.28,.54);zoom=clamp(zoom*Math.exp(w),.78,1.83)
   reset()
  },
  apply(at){
   if(!turn&&!lift&&zoom===1)return
   const p=cam.position,dx=p.x-at.x,dy=p.y-at.y,dz=p.z-at.z,r=Math.hypot(dx,dy,dz)
   const yaw=Math.atan2(dx,dz)+turn,tilt=clamp(Math.asin(dy/r)+lift,.045,1.27),d=r*Math.cos(tilt)
   p.set(at.x+Math.sin(yaw)*d,at.y+Math.sin(tilt)*r,at.z+Math.cos(yaw)*d)
   cam.zoom*=zoom
  }
 }
}
export function bindLook140(view,court,signal,setting,enabled,cancel){
 const pref=(k)=>setting?.(k),speed=k=>amount(Number.isFinite(pref(k))?pref(k):50)
 const aim=(x,y,z=0)=>court.look140?.aim(x,y*(pref('invertY')?-1:1),z)
 const on=(type,fn)=>view.addEventListener(type,fn,{capture:true,passive:false,signal})
 let mouse=null;const points=new Map();let pair=false,last
 const center=()=>{const [a,b]=points.values();return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(b.x-a.x,b.y-a.y)]}
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()}
 on('contextmenu',e=>e.preventDefault())
 on('pointerdown',e=>{
  if(!enabled())return
  if(e.pointerType==='touch'){
   points.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(points.size===2){pair=true;last=center();cancel?.()}
   if(!pair)return
  }else if(e.button===2)mouse=[e.pointerId,e.clientX,e.clientY]
  else return
  view.setPointerCapture(e.pointerId);stop(e)
 })
 on('pointermove',e=>{
  if(!enabled())return
  if(mouse?.[0]===e.pointerId){
   const k=.0037*speed('mouse')
   aim((mouse[1]-e.clientX)*k,(e.clientY-mouse[2])*k)
   mouse=[e.pointerId,e.clientX,e.clientY];stop(e)
  }else if(points.has(e.pointerId)){
   points.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(!pair)return
   if(points.size===2){
    const v=center(),k=.0048*speed('touch')
    aim((last[0]-v[0])*k,(v[1]-last[1])*k,Math.log(Math.max(9,v[2])/Math.max(9,last[2])));last=v
   }
   stop(e)
  }
 })
 for(const type of ['lostpointercapture','pointercancel','pointerup'])on(type,e=>{
  if(mouse?.[0]===e.pointerId){mouse=null;stop(e)}
  if(points.delete(e.pointerId)&&pair){stop(e);if(!points.size)pair=false}
 })
 on('wheel',e=>{if(enabled()&&!e.ctrlKey){stop(e);aim(0,0,-Math.sign(e.deltaY)*.082)}})
 return (pad,dt)=>{
  if(!enabled()||!pad)return
  const axis=i=>{const a=pad.axes?.[i]||0;return Math.abs(a)>.18?a:0}
  const x=axis(2),y=axis(3),z=Number(!!window.BWPad?.pressed?.('zoomin',pad))-Number(!!window.BWPad?.pressed?.('zoomout',pad))
  if(x||y||z)aim(-x*dt*1.85*speed('stick'),y*dt*1.36*speed('stick'),z*dt*.78)
 }
}
