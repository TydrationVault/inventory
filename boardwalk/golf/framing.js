// Keep the address pose, aiming stripe and ball within the clear area between
// the HUD panels. Use the rendered character's crown, including avatar scale.
import {V} from './craft.js'
export function framing(cam,host){
 const point=V()
 let offset=0,zoom=1,prior,active=false,tools,header,lastTop,lastBottom,dirty=true,lastMode=''
 const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{dirty=true})
 function restore(){
  if(!active)return
  cam.view=prior;cam.zoom=1;cam.updateProjectionMatrix();active=false
 }
 function frame(xyz,t,crown){
  if(!tools){
   tools=host.querySelector('.ss-shot')
   if(!tools)return
   header=host.querySelector('header')
   resize?.observe(tools);resize?.observe(host);resize?.observe(header)
  }
  if(!tools.hidden){
   const key=host.style.getPropertyValue('--hud-scale')+'/'+innerHeight+'/'+innerWidth+'/'+tools.querySelector('small').dataset.mode
   if(dirty||key!==lastMode||!resize){
    lastTop=tools.getBoundingClientRect().top;lastBottom=header.getBoundingClientRect().bottom
    lastMode=key;dirty=false
   }
   restore()
   cam.updateMatrixWorld()
   const y=-point.set(...xyz).project(cam).y*innerHeight/2
   const top=crown?-point.copy(crown).project(cam).y*innerHeight/2:Math.min(-.18*innerHeight,y-.28*innerHeight)
   const low=lastTop-30-innerHeight/2,high=lastBottom+13-innerHeight/2
   // The very smallest viewports prioritise the putt over a full-body view.
   zoom=Math.max(.69,Math.min(1,(low-high)/Math.max(1,y-top)))
   offset=Math.max(y*zoom-low,Math.min(0,top*zoom-high))
  }else dirty=true
  const u=Math.max(0,Math.min(1,t/.57)),weight=1-u*u*(3-2*u)
  if(weight===0||Math.abs(offset)<.01&&zoom===1){restore();return}
  if(!active){prior=cam.view;active=true}
  cam.view=null
  cam.zoom=1+(zoom-1)*weight
  const w=innerHeight*cam.aspect
  cam.setViewOffset(w,innerHeight,0,offset*weight,w,innerHeight)
 }
 return {frame,reset(){restore();offset=0;zoom=1;dirty=true},dispose(){restore();resize?.disconnect()}}
}
