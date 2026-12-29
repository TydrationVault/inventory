import {pierGate,roofs} from './solids.js';
import {circuit} from './terrain518.js';
import {Vector3} from './three.js?v=18a1fb25';
import {schoolSpot} from './school-layout.js';
import {rentals} from './beach.js';
import {marinaOrigin} from './public-rails.js';

// World space anchors. Only the medallions turn, keeping the names legible at every angle.
const places=[
 ['Surf School',schoolSpot.x-.43,5.53,schoolSpot.z,'#008582','M3 16c7 1 6-13 15-10 2 1 3 3 3 5-3-4-8-1-6 3 1 2 4 2 6 1M3 19q2-2 5 0t5 0 5 0l2 .5'],
 ['Beach Rentals',rentals.x,4.68,rentals.z,'#c25735','M3 9a9.4 9.4 0 0 1 18 5L3 9Zm5 1q3-7 7-6 2 1 1 8m-4-1L9 21M3 21h16'],
 ['Marina',marinaOrigin[0]-1.32,5.86,marinaOrigin[1],'#1c63ac','M12 3V14H4L12 3Zm3 4 5 7h-5zM3 17h18l-4 4H7Z'],
 ['ATV Track',circuit[0][0],4.32,circuit[0][1],'#ad4930','M4 11h3v8H3v-7zM17 11h3l1 1v7h-4zM7 16h10M7 12 9 8h6l2 4M9 13h1m4 0h1M6 5h3l1 3m4 0 1-3h3'],
 ['The Pier',0,pierGate.sill+2.47,pierGate.z,'#27558b','M3 10h18v3H3zM5 10V4m7 6V4m7 6V4M5 6h14M6 13v4m6-4v4m6-4v4M3 20q2-2 5 0t5 0 5 0l2 .5'],
 ['E-Bikes',12,3.5,-13.43,'#13705e','M9 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m13 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 16l4-7h7l-5 7H5m6 0L8 6H6m12 10L15 5h3'],
 ['Arena',22,9.45,-27.48,'#784392','M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8']
];
export function buildSky683(root,signal){
 const layer=document.createElement('div');
 layer.className='sky683';layer.setAttribute('aria-hidden','true');
 layer.innerHTML=`<style>
 .sky683{position:absolute;inset:0;overflow:hidden;pointer-events:none;user-select:none;z-index:2;contain:strict}
 .sky683 [hidden],.sky683[hidden]{display:none!important}
 .sky683 .beacon683{position:absolute;width:128px;text-align:center;left:-64px;top:0;display:flex;align-items:center;flex-direction:column;filter:drop-shadow(0 2px 4px #00183275)}
 .beacon683 b{position:relative;display:block;width:41px;height:41px;transform-style:preserve-3d;animation:spin683 9s linear infinite}
 .beacon683 b:before,.beacon683 b:after{content:"";background:#e9ac36;border-radius:50%;position:absolute;inset:0;transform:translateZ(1px)}
 .beacon683 b:after{transform:translateZ(-1px)}
 .beacon683 i{position:absolute;inset:0;background:linear-gradient(135deg,#fff9c9,#e9ac36 55%,#fff3ac);border-radius:50%;box-shadow:0 0 0 1px #673900;transform:translateZ(2px);backface-visibility:hidden}
 .beacon683 i+i{transform:rotateY(180deg) translateZ(2px)}
 .beacon683 svg{position:absolute;inset:3px;width:calc(100% - 16px);height:calc(100% - 16px);padding:5px;border-radius:50%;background:linear-gradient(#ffffff32,transparent 49%,#09213740),var(--enamel);box-sizing:content-box}
 .beacon683 span{margin-top:3px;background:linear-gradient(#163859,#06213b);border:1.5px solid #ffda83;border-radius:22px;padding:3px 10px;font:700 14px/18px system-ui,sans-serif;white-space:nowrap;color:white;text-shadow:0 1px 2px #001733}
 .beacon683 em{position:absolute;left:63px;top:69px;width:2px;background:linear-gradient(#ffd066,#fff3b8);box-shadow:0 0 2px #4a3319;border-radius:2px;transform-origin:center top}
 .beacon683 em:after{content:"";position:absolute;left:-4px;bottom:-5px;border:5px solid transparent;border-top:7px solid #ffdc72;filter:drop-shadow(0 1px 1px #53360c)}
 @keyframes spin683{0%{transform:rotateY(-18deg)}32%{transform:rotateY(24deg)}50%{transform:rotateY(162deg)}82%{transform:rotateY(204deg)}100%{transform:rotateY(342deg)}}
 @media(max-width:650px),(max-height:535px){.beacon683 em{top:59px}.beacon683 b{width:34px;height:34px}.beacon683 span{font-size:12px;line-height:16px;padding:2px 7px}}
 @media(prefers-reduced-motion:reduce){.beacon683 b{animation:none}}
 </style>`;
 const markers=places.map(([name,x,y,z,tint,path],n)=>{
  const tag=document.createElement('div');tag.hidden=true;tag.className='beacon683';
  const face=`<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></i>`;
  tag.innerHTML=`<b style="--enamel:${tint};animation-delay:-${n*1.33}s">${face}${face}</b><span>${name}</span><em></em>`;
  layer.append(tag);
  return {tag,stem:tag.lastElementChild,x,y,z,half:Math.ceil(13+name.length*4.1),px:-1,py:-1}
 });
 root.append(layer);
 // Measure only when the HUD changes size. The pinned quest and side
 // rails can occupy very different areas between 85% and 150% scale.
 const hud=root.closest('#bw')||root;
 let edge=0,top=0,track=0,layout=true;
 const observer=new ResizeObserver(()=>layout=true);
 const tracker=hud.querySelector('.tracker18'),tile=hud.querySelector('.quick63 button'),ride=hud.querySelector('.mob682');
 for(const el of [layer,tracker,tile,ride])if(el)observer.observe(el);
 const dispose=()=>{observer.disconnect();layer.remove();signal.removeEventListener('abort',dispose)};
 signal.addEventListener('abort',dispose,{once:true});
 const p=new Vector3(),used=[];
 // A roof line is a poor pointer if the viewer is on the opposite side
 // of a nearer hut. Reuse a short list of major building silhouettes.
 const blocks=roofs.filter(([l,r,t,b,y,Y])=>r-l>3.4&&b-t>2&&Y>=4.4);
 function occluded(eye,{x,y,z}){
  const dx=x-eye.x||1e-9,dz=z-eye.z||1e-9;
  for(const [l,r,t,b,,top] of blocks){
   if(x>=l&&x<=r&&z>=t&&z<=b)continue;
   const x0=(l-eye.x)/dx,x1=(r-eye.x)/dx,z0=(t-eye.z)/dz,z1=(b-eye.z)/dz;
   const a=Math.max(0,Math.min(x0,x1),Math.min(z0,z1)),end=Math.min(1,Math.max(x0,x1),Math.max(z0,z1));
   if(a<end&&eye.y+(y-eye.y)*(y>=eye.y?a:end)<top)return true
  }
  return false
 }
 let start;
 return (cam,w,h,show,gliding=false)=>{
  const now=Date.now();
  if(start===undefined){if(!show)return true;start=now}
  const fade=(now-start-300000)/3000;
  if(fade>=1){dispose();return false}
  if(layer.hidden===show)layer.hidden=!show;
  if(!show)return true;
  if(fade>0)layer.style.opacity=1-fade*fade*(3-2*fade);
  const small=w<=650||h<=535,step=small?73:84;
  if(layout){
   const nav=(tile?.isConnected?tile:hud.querySelector('.quick63 button'))?.getBoundingClientRect();
   const box=(tracker?.isConnected?tracker:hud.querySelector('.tracker18'))?.getBoundingClientRect();
   edge=Math.ceil(nav?.right||(small?58:102))+6;
   top=Math.ceil(box?.bottom||0)+10;track=(box?.width||0)/2;
   const rental=ride?.getBoundingClientRect();
   if(rental?.width&&rental.top<h*.25){
    top=Math.max(top,Math.ceil(rental.bottom)+10);track=Math.max(track,rental.width/2)
   }
   layout=false
  }
  cam.updateMatrixWorld();
  used.length=0;
  // Each icon is tethered to the *projected roof*, not the projection
  // of a point high in the air. Pitch and camera roll otherwise introduce
  // substantial parallax. Never move a pin sideways or pin it to a HUD edge.
  const head=small?59:69;
  for(let i=0;i<markers.length;i++){
   const mark=markers[i];
   p.set(mark.x,mark.y,mark.z).project(cam);
   mark.depth=p.z;mark.sx=Math.round((1+p.x)*w*.5);
   mark.tip=Math.round((1-p.y)*h*.5);
   mark.rank=Math.round(Math.abs(p.x)*16);
   let j=i;
   while(j&&markers[j-1].rank>mark.rank){markers[j]=markers[j-1];j--}
   markers[j]=mark
  }
  for(const mark of markers){
   const {tag,stem,half,sx:px,tip,depth}=mark;
   const safe=small?Math.ceil(half*.88):half;
   const ceiling=Math.max(gliding?Math.min(100,h*.16):8,track&&Math.abs(px-w/2)<track+safe?top:8);
   // Never draw a line through the pilot or their wing. Keep destinations
   // visible off to the sides and restore the others as the pilot turns.
   const inFront=gliding&&tip>h*.31&&Math.abs(px-w*.5)<Math.min(w*.49,h*.32)+safe;
   const maxY=Math.floor(h*(Math.abs(px-.5*w)<half+60 ? .39 : .52))-step;
   const ideal=Math.min(maxY,tip-head-Math.round(h*.085));
   let py=Math.max(ceiling,ideal),visible=false;
   if(!inFront&&depth>=-1&&depth<1&&px-safe>=edge&&px+safe<=w-edge&&tip<=h*.78&&py<=maxY&&tip-py>head+9&&!occluded(cam.position,mark)){
    visible=true;
    for(const q of used){
     // Never stack two pointers in the same column. The closest to
     // the centre of view has priority until the camera separates them.
     if(Math.abs(px-q.px)<safe+q.safe+6&&tip>q.py-6&&py<q.tip+6){visible=false;break}
    }
   }
   if(tag.hidden===visible)tag.hidden=!visible;
   if(!visible)continue;
   if(px!==mark.px||py!==mark.py){mark.px=px;mark.py=py;tag.style.transform='translate3d('+px+'px,'+py+'px,0)'}
   const len=tip-py-head;
   if(len!==mark.len){stem.style.height=len+'px';mark.len=len}
   mark.safe=safe;
   used.push(mark)
  }
  return true
 }
}
