import {Vector3} from './three.js?v=18a1fb25';
import {schoolSpot} from './school-layout.js';
import {rentals} from './beach.js';
import {marinaOrigin} from './public-rails.js';

// World space anchors. Only the medallions turn, keeping the names legible at every angle.
const places=[
 ['Surf School',schoolSpot.x,17,schoolSpot.z,'#008582','M3 16c7 1 6-13 15-10 2 1 3 3 3 5-3-4-8-1-6 3 1 2 4 2 6 1M3 19q2-2 5 0t5 0 5 0l2 .5'],
 ['Beach Rentals',rentals.x,19,rentals.z,'#c25735','M3 9a9.4 9.4 0 0 1 18 5L3 9Zm5 1q3-7 7-6 2 1 1 8m-4-1L9 21M3 21h16'],
 ['Marina',marinaOrigin[0],17,marinaOrigin[1],'#1c63ac','M12 3V14H4L12 3Zm3 4 5 7h-5zM3 17h18l-4 4H7Z'],
 ['ATV Track',-98,21,30,'#ad4930','M4 11h3v8H3v-7zM17 11h3l1 1v7h-4zM7 16h10M7 12 9 8h6l2 4M9 13h1m4 0h1M6 5h3l1 3m4 0 1-3h3'],
 ['The Pier',0,23,109,'#27558b','M3 10h18v3H3zM5 10V4m7 6V4m7 6V4M5 6h14M6 13v4m6-4v4m6-4v4M3 20q2-2 5 0t5 0 5 0l2 .5'],
 ['E-Bikes',12,15,-13.42,'#13705e','M9 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m13 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 16l4-7h7l-5 7H5m6 0L8 6H6m12 10L15 5h3'],
 ['Arena',22,21,-34,'#784392','M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8']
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
 .beacon683:after{content:"";border:6px solid transparent;border-top:7px solid #ffd36e;margin-top:2px;transform-origin:50% 0%;transform:rotate(var(--arrow,0deg))}
 @keyframes spin683{0%{transform:rotateY(-18deg)}32%{transform:rotateY(24deg)}50%{transform:rotateY(162deg)}82%{transform:rotateY(204deg)}100%{transform:rotateY(342deg)}}
 @media(max-width:650px),(max-height:535px){.beacon683 b{width:34px;height:34px}.beacon683 span{font-size:12px;line-height:16px;padding:2px 7px}}
 @media(prefers-reduced-motion:reduce){.beacon683 b{animation:none}}
 </style>`;
 const markers=places.map(([name,x,y,z,tint,path],n)=>{
  const tag=document.createElement('div');tag.hidden=true;tag.className='beacon683';
  const face=`<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></i>`;
  tag.innerHTML=`<b style="--enamel:${tint};animation-delay:-${n*1.33}s">${face}${face}</b><span>${name}</span>`;
  layer.append(tag);
  return {tag,x,y,z,half:Math.ceil(13+name.length*4.1),px:-1,py:-1}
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
 let start;
 return (cam,w,h,show)=>{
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
  // On a phone there may be room for only one marker above the avatar.
  // Give the location the player looks directly at first choice of space.
  for(let i=0;i<markers.length;i++){
   const mark=markers[i];
   p.set(mark.x,mark.y,mark.z).project(cam);
   mark.depth=p.z;mark.sx=Math.round((1+p.x)*w*.5);
   mark.base=Math.round((1-p.y)*h*.5)-step;
   mark.rank=Math.round(Math.abs(p.x)*12);
   let j=i;
   while(j&&markers[j-1].rank>mark.rank){markers[j]=markers[j-1];j--}
   markers[j]=mark
  }
  for(const mark of markers){
   const {tag,half,sx,base,depth}=mark;
   const boundary=Math.min(w/2,edge+(small?Math.ceil(half*.88):half));
   const px=Math.round(Math.max(boundary,Math.min(w-boundary,sx)));
   const ceiling=track&&Math.abs(px-w/2)<track+half?top:8;
   // Reserve the sight line over the rider's head. If labels line up,
   // use the closest vacant spot in the sky above that destination.
   const maxY=Math.floor(h*(Math.abs(px-.5*w)<half+60 ? .39 : .52))-step;
   const ideal=Math.max(ceiling,Math.min(maxY,base));
   let py=ideal,visible=false;
   if(depth>=-1&&depth<=1&&Math.abs(sx-px)<(small?138:93)&&base>=-step&&base<h*.6){
    for(let pass=0;pass<3;pass++){
     py=ideal;
     if(pass){
      for(const q of used){
       if(Math.abs(px-q.px)>=half+q.half+6)continue;
       py=pass===1?Math.min(py,q.py-step):Math.max(py,q.py+step)
      }
     }
     if(py<ceiling||py>maxY)continue;
     visible=true;
     for(const q of used){
      if(Math.abs(px-q.px)<half+q.half+6&&Math.abs(py-q.py)<step){visible=false;break}
     }
     if(visible)break
    }
   }
   if(tag.hidden===visible)tag.hidden=!visible;
   if(!visible)continue;
   if(px!==mark.px||py!==mark.py){mark.px=px;mark.py=py;tag.style.transform='translate3d('+px+'px,'+py+'px,0)'}
   const dir=px-sx>15?48:sx-px>15?-48:0;
   if(mark.dir!==dir){tag.style.setProperty('--arrow',dir+'deg');mark.dir=dir}
   used.push(mark)
  }
  return true
 }
}
