// Render the real deck into a small preview using the world's existing GPU context.
import * as T from './three.js';
import {createSovereignArt} from './sovereign-art29.js';

export function displaySovereign(host,frames){
 if(!host.isConnected||!frames)return;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1.514,.01,32);
 scene.background=new T.Color(0x082641);
 camera.position.set(0,1.7,3.38);camera.lookAt(0,-.075,0);
 const deck=createSovereignArt(T,scene),canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let time=0,waiting=false,inView=false,timer,closed=false,last=0;
 function render(){
  if(!inView||closed||!host.isConnected||document.hidden||waiting)return;
  const now=performance.now(),dt=last?Math.min(.12,(now-last)/1000):.5;
  last=now;time+=dt;
  deck.update(dt,{active:true,x:0,y:0,z:0,yaw:1.08+.18*Math.sin(time*1.7),speed:0});
  waiting=true;
  frames.queue(canvas,scene,camera,ok=>{
   waiting=false;
   if(closed||!host.isConnected)return;
   if(ok){host.dataset.ready='true';if(!still)timer=setTimeout(render,50)}
  })
 }
 const visible=new IntersectionObserver(entries=>{
  clearTimeout(timer);
  inView=!!entries.at(-1)?.isIntersecting;if(inView)render()
 });
 function wake(){if(!document.hidden){clearTimeout(timer);render()}}
 document.addEventListener('visibilitychange',wake);
 visible.observe(host);
 return ()=>{
  closed=true;visible.disconnect();clearTimeout(timer);
  document.removeEventListener('visibilitychange',wake);
  frames.cancel(canvas);deck.dispose();canvas.remove()
 }
}
