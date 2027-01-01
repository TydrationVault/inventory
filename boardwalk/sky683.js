import {pierGate,roofs} from './solids.js';
import {circuit} from './terrain518.js';
const {Vector3}=T;
import * as T from './three.js?v=18a1fb25';
import {schoolSpot} from './school-layout.js';
import {bikePavilion} from './coast-rest.js';
import {rentals} from './beach.js';
import {marinaOrigin} from './public-rails.js';

// Keep both wayfinding and discovery pointers on visible landmarks.
const blocks24=roofs.filter(([l,r,t,b,y,Y])=>r-l>3.4&&b-t>2&&Y>=4.4);
export function occluded(eye,{x,y,z}){
 const dx=x-eye.x||1e-9,dz=z-eye.z||1e-9;
 for(const [l,r,t,b,,top] of blocks24){
  if(x>=l&&x<=r&&z>=t&&z<=b)continue;
  const x0=(l-eye.x)/dx,x1=(r-eye.x)/dx,z0=(t-eye.z)/dz,z1=(b-eye.z)/dz;
  const a=Math.max(0,Math.min(x0,x1),Math.min(z0,z1)),end=Math.min(1,Math.max(x0,x1),Math.max(z0,z1));
  if(a<end&&eye.y+(y-eye.y)*(y>=eye.y?a:end)<top)return true
 }
 return false
}
// World space anchors. Only the medallions turn, keeping the names legible at every angle.
const places=[
 ['Surf School',schoolSpot.x-.43,5.53,schoolSpot.z,'#008582','M3 16c7 1 6-13 15-10 2 1 3 3 3 5-3-4-8-1-6 3 1 2 4 2 6 1M3 19q2-2 5 0t5 0 5 0l2 .5'],
 ['Beach Rentals',rentals.x,4.68,rentals.z,'#c25735','M3 9a9.4 9.4 0 0 1 18 5L3 9Zm5 1q3-7 7-6 2 1 1 8m-4-1L9 21M3 21h16'],
 ['Marina',marinaOrigin[0]-1.32,5.86,marinaOrigin[1],'#1c63ac','M12 3V14H4L12 3Zm3 4 5 7h-5zM3 17h18l-4 4H7Z'],
 ['ATV Track',circuit[0][0],4.32,circuit[0][1],'#ad4930','M4 11h3v8H3v-7zM17 11h3l1 1v7h-4zM7 16h10M7 12 9 8h6l2 4M9 13h1m4 0h1M6 5h3l1 3m4 0 1-3h3'],
 ['The Pier',0,pierGate.sill+2.72,pierGate.z,'#27558b','M3 10h18v3H3zM5 10V4m7 6V4m7 6V4M5 6h14M6 13v4m6-4v4m6-4v4M3 20q2-2 5 0t5 0 5 0l2 .5'],
 ['E-Bikes',bikePavilion.x,3.5,bikePavilion.z,'#13705e','M9 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m13 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 16l4-7h7l-5 7H5m6 0L8 6H6m12 10L15 5h3'],
 ['Salty Paws',-27.6,6.4,-28.5,'#207569','M6 14Q12 5 18 14Q23 23 12 19Q1 23 6 14ZM4 8v1m5-5v1m6-1v1m5 3v1'],
 ['City N Surf',-17.4,6.4,-28.5,'#5256af','M4 8L9 4Q12 8 15 4L20 8L18 11L16 10V20H8V10L6 11Z'],
 ['Tyde Tech',-59,7.882,-27.91,'#148bba','M13 2L4 14h7l-1 8 10-12h-8z'],
 ['Arena',-43,12.935,-27.48,'#784392','M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8']
];
// One shared turned brass profile. Front, bevel and illuminated rim
// share a single draw call per visible destination and no shadow pass.
function coinGeometry(){
 const pos=[],uv=[],indices=[],count=48;
 const rings=[[0,.12,0],[.846,.12,.415],[.91,.163,.45],[.969,.132,.473],[1,.073,.489],[1,-.08,.493],[.93,-.143,.49],[0,-.143,0]];
 for(const [r,z,t] of rings)for(let j=0;j<count;j++){
  const a=Math.PI*2*j/count,x=Math.cos(a),y=Math.sin(a);
  pos.push(r*x,r*y,z);uv.push(.5+t*x,.5+t*y)
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++){
  const a=i*count+j,b=i*count+(j+1)%count;
  indices.push(a,a+count,b,b,a+count,b+count)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(indices);return g
}
function enamel(tint,path){
 const c=document.createElement('canvas');c.width=c.height=192;
 const g=c.getContext('2d');
 if(!g){c.width=c.height=0;return null}
 const ring=g.createLinearGradient(35,6,146,180);
 ['#fffadc','#ffc656','#fff7ab','#e58722','#78420e'].forEach((col,i)=>ring.addColorStop(i*.25,col));
 g.fillStyle=ring;g.fillRect(0,0,192,192);
 const disc=(r,col)=>{g.beginPath();g.arc(96,96,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
 disc(82,'#513413');disc(79,tint);
 const glass=g.createLinearGradient(96,18,96,171);
 glass.addColorStop(0,'#ffffff73');glass.addColorStop(.43,'#ffffff06');glass.addColorStop(1,'#00123985');
 disc(79,glass);
 g.translate(96,96);
 for(let i=0;i<32;i++){
  g.fillStyle=i%8?'#fff8c9b8':'#fff';g.fillRect(-1.5,-78,3,i%8?4:8);g.rotate(Math.PI/16)
 }
 g.scale(5.7,5.7);g.translate(-12,-12);
 g.strokeStyle='white';g.shadowColor='#00112d98';g.shadowBlur=4;g.shadowOffsetY=3;
 g.lineCap='round';g.lineJoin='round';g.lineWidth=1.85;g.stroke(new Path2D(path));
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false})
}
import {vaultCenter} from './layout.js';
import {tikiSpot} from './hub-layout.js';
import {lightStation,sloops} from './ocean-layout.js';
const airPlaces=places.concat([
 ['Lighthouse',lightStation.x,15.2,lightStation.z,'#ce4b38','M9 8h6l2 12H7ZM7 8h10l-5-6ZM4 11H2m20 0h-2M9 14h6M4 21h16'],
 ...sloops.map(([name,x,z])=>[name,x,14,z,'#02628a','M11 3V14H4L11 3Zm4 4 5 7h-5zM3 17h18l-4 4H7Z']),
 ['Tydal Rush',98.03,6.52,30.2,'#1355ac','M5 21V4h14v11l-7-2-7 1M5 7h4v4h4V7h4V4M5 18q2-2 5 0t5 0 5 0'],
 ['The Vault',vaultCenter.x,7,vaultCenter.z,'#905026','M4 4h16v16H4ZM8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0M12 8v8M8 12h8'],
 ['Tiki Bar',tikiSpot.x,5,tikiSpot.z,'#a33b67','M3 6h18l-9 9ZM12 15v6M7 21h10M11 9h6M13 11l4-9h4']
]);
// The place icons help someone find their way in their first ten minutes, then
// never come back. Anyone whose account is older than that never sees them.
// The start is kept per player, so a refresh can't begin the ten minutes again.
const intro95=600000;
export function guideWindow95(id,me,store,now=Date.now()){
 const key='bw_places95_'+id;
 let start=0;
 try{start=Number(store?.getItem(key))||0}catch{}
 // A clock set backwards ends the guide instead of extending it.
 if(start)return {until:now>=start&&now-start<intro95?start+intro95:0,begin(){}};
 const born=me?.id===id?Date.parse(me.born||''):NaN,seen=me?.srv||now;
 if(!Number.isFinite(born)||seen-born>=intro95||now-born>=36e5)return {until:0,begin(){}};
 const out={until:now+intro95,begin(at=Date.now()){
  out.begin=()=>{};out.until=at+intro95;
  try{store?.setItem(key,String(at))}catch{}
 }};
 return out
}
export function introSky95(root,signal,scene,id){
 const guide=guideWindow95(id,typeof ME==='undefined'?null:ME,globalThis.localStorage);
 return guide.until?buildSky683(root,signal,scene,false,guide):null
}
export function buildSky683(root,signal,scene,sailing=false,guide=null){
 const geo=coinGeometry(),beacons=new T.Group(),still=matchMedia('(prefers-reduced-motion:reduce)');
 beacons.name='Coastal wayfinding';beacons.renderOrder=800;scene.add(beacons);
 const layer=document.createElement('div');
 layer.className='sky683';layer.setAttribute('aria-hidden','true');
 layer.innerHTML=`<style>
 .sky683{position:absolute;inset:0;overflow:hidden;pointer-events:none;user-select:none;z-index:2;contain:strict}
 .sky683 [hidden],.sky683[hidden]{display:none!important}
 .sky683 .beacon683{position:absolute;left:0;top:0;display:flex;align-items:center;flex-direction:column;width:0;filter:drop-shadow(0 3px 3px #00183280)}
 .sky683 .beacon683 span{background:linear-gradient(#174565,#041b33);box-shadow:inset 0 1px #97dfff73,0 2px #583712;border:2px solid #ffdb83;border-radius:24px;padding:4px 13px;font:800 17px/21px system-ui,sans-serif;white-space:nowrap;color:white;text-shadow:0 1px 2px #001733}
 .sky683 .beacon683 em{position:absolute;top:100%;width:3px;background:#ffe996;box-shadow:0 0 2px #4a3319;border-radius:2px}
 .sky683 .beacon683 em:after{content:"";position:absolute;left:-5.5px;bottom:-6px;border:7px solid transparent;border-top:9px solid #ffdf78;filter:drop-shadow(0 1px 1px #53360c)}
 @media(max-width:650px),(max-height:535px){.sky683 .beacon683 span{font-size:14px;line-height:18px;padding:3px 9px}}
 </style>`;
 if(sailing){
  layer.classList.add('fly21');
  layer.querySelector('style').textContent+='.sky683.fly21 .beacon683 span{font-size:12px;line-height:15px;padding:2px 6px;border-width:1px}.sky683.fly21 .beacon683 em{transform-origin:top center;width:2px}.sky683.fly21 small{position:absolute;bottom:calc(149px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#041b33dd;border-radius:24px;padding:6px 12px;color:#ffdf87;font:700 13px system-ui}'
 }
 const bearing=document.createElement('small');bearing.hidden=true;if(sailing)layer.append(bearing);
 const markers=(sailing?airPlaces:places).map(([name,x,y,z,tint,path],n)=>{
  const tag=document.createElement('div');tag.hidden=true;tag.className='beacon683';
  tag.innerHTML='<span>'+name+'</span><em></em>';layer.append(tag);
  return {tag,coin:null,tint,path,name,n,stem:tag.lastElementChild,x,y,z,half:0,px:-1,py:-1}
 });
 root.append(layer);
 // Measure only when the HUD changes size. The pinned quest and side
 // rails can occupy very different areas between 85% and 150% scale.
 const hud=root.closest('#bw')||root;
 let edge=0,top=0,track=0,layout=true,wallet;
 const observer=new ResizeObserver(()=>layout=true);
 const tracker=hud.querySelector('.tracker18'),tile=hud.querySelector('.quick63 button'),ride=hud.querySelector('.mob682');
 const flightHUD=sailing?[...hud.querySelectorAll('.quick63 button,.shell18 button,.tools65 button,.owner20,.mic5164,.chat515,.fps652,.ws673 .live,.ws673 .hint')]:[];
 const reserved=[];
 for(const el of [layer,tracker,tile,ride,...flightHUD])if(el)observer.observe(el);
 const dispose=()=>{observer.disconnect();layer.remove();beacons.removeFromParent();geo.dispose();
  for(const {coin} of markers)if(coin){
   const map=coin.material.map;map.dispose();coin.material.dispose();
   map.image.width=map.image.height=0
  }
  signal.removeEventListener('abort',dispose)};
 signal.addEventListener('abort',dispose,{once:true});
 const p=new Vector3(),used=[];
 // A roof line is a poor pointer if the viewer is on the opposite side
 // of a nearer hut. Reuse a short list of major building silhouettes.
 let start,paintAfter=0;
 const bounds22=[];
 const draw=(cam,w,h,show,gliding=false,labels=[])=>{
  bounds22.length=0;
  const now=Date.now();
  if(start===undefined){if(!show)return true;start=now;guide?.begin(now)}
  const fade=sailing?0:(now-(guide?.until??start+intro95))/3000;
  if(fade>=1){dispose();return false}
  beacons.visible=show;if(layer.hidden===show)layer.hidden=!show;
  if(!show)return true;
  if(fade>0)layer.style.opacity=1-fade*fade*(3-2*fade);
  const small=w<=650||h<=535,diameter=sailing?(small?25:34):small?46:60,label=sailing?21:small?28:33,head=diameter+label+2;
  const alpha=fade<=0?1:1-fade*fade*(3-2*fade);
  if(!wallet?.isConnected){
   wallet=hud.querySelector('.funds43')
   if(wallet){observer.observe(wallet);layout=true}
  }
  if(layout){
   const nav=(tile?.isConnected?tile:hud.querySelector('.quick63 button'))?.getBoundingClientRect();
   const box=(tracker?.isConnected?tracker:hud.querySelector('.tracker18'))?.getBoundingClientRect();
   edge=Math.ceil(nav?.right||(small?58:102))+6;
   top=Math.ceil(box?.bottom||0)+10;track=(box?.width||0)/2;
   const funds=wallet?.getBoundingClientRect();
   if(funds?.width){top=Math.max(top,Math.ceil(funds.bottom)+8);track=Math.max(track,funds.width/2)}
   const rental=ride?.getBoundingClientRect();
   if(rental?.width&&rental.top<h*.25){
    top=Math.max(top,Math.ceil(rental.bottom)+10);track=Math.max(track,rental.width/2)
   }
   if(sailing){
    // Projected markers and their tethers share the HUD coordinate space.
    // Read its occupied rectangles once when the controls change size.
    reserved.length=0;
    const area=layer.getBoundingClientRect();
    for(const el of flightHUD){
     const b=el.getBoundingClientRect();
     if(b.width&&b.height&&getComputedStyle(el).visibility!=='hidden')
      reserved.push({px:b.left-area.left+b.width/2,safe:b.width/2+4,py:b.top-area.top-4,tip:b.bottom-area.top+4})
    }
   }
   // One measurement per resize, including the actual typeface.
   for(const b of markers)b.tag.hidden=false;
   for(const b of markers)b.half=Math.ceil(b.tag.firstElementChild.offsetWidth*.5)+2;
   layout=false
  }
  cam.updateMatrixWorld();
  used.length=0;
  // Nameplates, speech and physical signs have priority in both views.
  for(const {l,r,t,b} of labels)used.push({px:(l+r)/2,safe:(r-l)/2,py:t,tip:b});
  if(sailing)used.push(...reserved,{px:w*.5,safe:Math.min(w*.105,h*.12),py:h*.38,tip:h*.62});
  // Each icon is tethered to the *projected roof*, not the projection
  // of a point high in the air. Pitch and camera roll otherwise introduce
  // substantial parallax. Only the compact flight labels can fan out.

  for(let i=0;i<markers.length;i++){
   const mark=markers[i];
   p.set(mark.x,mark.y,mark.z).project(cam);
   mark.depth=p.z;mark.sx=Math.round((1+p.x)*w*.5);
   mark.tip=Math.round((1-p.y)*h*.5);
   // Leave a small gap above a sloped lintel. A much larger correction
   // would detach the pin, so the overlap check drops it instead.
   for(const q of labels)if(q.sign32&&mark.sx>=q.l&&mark.sx<=q.r&&
     mark.tip>q.t-10&&mark.tip<q.t+24)mark.tip=Math.floor(q.t)-10;
   mark.rank=Math.round(Math.abs(p.x)*16);
   let j=i;
   while(j&&markers[j-1].rank>mark.rank){markers[j]=markers[j-1];j--}
   markers[j]=mark
  }
  let shown=0,painted=false;
  for(const mark of markers){
   const {tag,stem,half,tip,depth}=mark;
   let px=mark.sx;
   const safe=Math.max(half,diameter/2+2);
   const ceiling=Math.max(gliding?Math.min(100,h*.16):8,track&&Math.abs(px-w/2)<track+safe?top:8);
   // Never draw a line through the pilot or their wing. Keep destinations
   // visible off to the sides and restore the others as the pilot turns.
   const inFront=gliding&&tip>h*.31&&Math.abs(px-w*.5)<Math.min(w*.49,h*.32)+safe;
   // A short pointer sits just above the feature. Never strand a
   // badge against the skyline when the target is below the player.
   let py=tip-head-(small?14:18);
   let visible=false;
   if(sailing){
    // Compact, depth-independent pins. Keep the tether on the actual
    // roof even if crowded labels must fan out to either side.
    visible=depth>=-1&&depth<1&&px>=0&&px<w&&tip>=0&&tip<h;
    if(visible){

     const minX=safe+5,maxX=w-minX,step=2*safe+7;
     let best=Infinity;
     const floor=Math.min(h-head-6,Math.max(6,tip-head-12));
     for(let i=0;i<7;i++){
      const x=Math.max(minX,Math.min(maxX,mark.sx+(i%2?-1:1)*Math.ceil(i*.5)*step));
      const minY=track&&Math.abs(x-w/2)<track+safe?Math.min(top,h*.22):6;
      for(let j=0;j<7;j++){
       const y=Math.max(minY,floor-j*(head+7));
       let cost=(mark.sx-x)**2+(floor-y)**2;
       if(cost>=best)break;
       for(const q of used)if(Math.abs(x-q.px)<safe+q.safe+4&&y+head>q.py-4&&y<q.tip+4)cost+=2e6;
       if(cost<2e6&&cost<best){best=cost;px=x;py=y}
       if(y===minY)break
      }
     }
     visible=best<Infinity;
     if(visible)shown++;
     // A displaced flight pin can remain visible without drawing its
     // diagonal pointer through text below it.
     stem.hidden=tip<=py+head+5||used.some(q=>Math.min(px,mark.sx)<q.px+q.safe+4&&
      Math.max(px,mark.sx)>q.px-q.safe-4&&tip>q.py-4&&py+head<q.tip+4);
     stem.style.transform='rotate('+Math.atan2(px-mark.sx,tip-py-head)+'rad)'
    }
   }else if(!inFront&&depth>=-1&&depth<1&&px-safe>=edge&&px+safe<=w-edge&&tip<=h*.69&&py>=ceiling&&!occluded(cam.position,mark)){
    visible=true;
    for(const q of used){
     // Never stack two pointers in the same column. The closest to
     // the centre of view has priority until the camera separates them.
     if(Math.abs(px-q.px)<safe+q.safe+6&&tip>q.py-6&&py<q.tip+6){visible=false;break}
    }
   }
   if(tag.hidden===visible)tag.hidden=!visible;
   if(mark.coin)mark.coin.visible=visible;
   if(!visible)continue;
   // Route text stays useful even if WebKit cannot allocate a decal.
   // Build only the visible medallions, at most one per animation frame.
   if(!mark.coin&&!painted&&now>=paintAfter){
    painted=true;
    let material;
    try{material=enamel(mark.tint,mark.path)}catch{}
    if(material){
     const badge=mark.coin=new T.Mesh(geo,material);
     badge.name=mark.name;badge.renderOrder=801;beacons.add(badge)
    }else paintAfter=now+2000
   }
   // Keep the 3D face at the destination depth. Use its projected size
   // to maintain legibility at every zoom and portrait aspect ratio.
   const d=Math.max(cam.near*2,Math.min(cam.far*.92,cam.projectionMatrix.elements[14]/(depth+cam.projectionMatrix.elements[10])));
   const scale=d/(h*cam.projectionMatrix.elements[5]),phase=still.matches?0:now*.0016+mark.n*1.71;
   const coin=mark.coin;
   if(coin){
    coin.position.set((2*px-w)*d/(w*cam.projectionMatrix.elements[0]),(h-2*py-diameter)*scale,-d).applyQuaternion(cam.quaternion).add(cam.position);
    coin.scale.setScalar(diameter*scale);coin.quaternion.copy(cam.quaternion);
    coin.rotateY(.48*Math.sin(phase));coin.rotateX(.13*Math.cos(phase*.75));
    coin.material.opacity=alpha
   }
   if(px!==mark.px||py!==mark.py){mark.px=px;mark.py=py;tag.style.transform='translate3d('+px+'px,'+(py+diameter+2)+'px,0)'}
   const len=sailing?Math.max(0,Math.hypot(px-mark.sx,tip-py-head)-5):tip-py-head;
   if(len!==mark.len){stem.style.height=len+'px';mark.len=len}
   mark.safe=safe;
   if(!sailing)bounds22.push({l:px-Math.max(safe,diameter/2),r:px+Math.max(safe,diameter/2),t:py-2,b:tip+2});
   used.push(sailing?{px,safe,py,tip:py+head}:mark)
  }
  if(sailing){
   bearing.hidden=shown!==0;
   if(!shown){
    p.set(0,3,pierGate.z).applyMatrix4(cam.matrixWorldInverse);
    const direction=p.z>0?'↶':Math.abs(p.x)<-p.z*.3?p.y<0?'↓':'↑':p.x<0?'←':'→';
    const text=direction+'  The Pier · '+Math.round(p.length())+' m';
    if(bearing.textContent!==text)bearing.textContent=text
   }
  }
  return true
 };
 draw.bounds22=bounds22;draw.dispose=dispose;
 return draw
}
