import {finish34,tier34,sparks34} from './pbr34.js';
import {swap34,hasModel34,dropModel34,modelsReady34} from './models34.js';
import {diamond20} from './pendant20.js';
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {displayCity19,petDisplay} from './store-art17.js';
import {BWPad} from './pad.js?v=430d7eecf9';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const swatches={'#fff4e6':'Pearl','#1a2331':'Midnight','#c49a64':'Sand','#f94d5a':'Coral','#ff9b32':'Tangerine','#ffdb57':'Sunshine','#8ae862':'Lime','#06d3b2':'Sea glass','#22b9ed':'Lagoon','#384bf2':'Cobalt','#ac69f4':'Iris','#f473ab':'Hibiscus','#b2e635':'Citron'};
function hsv(hex){
 const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),[r,g,b]=a,m=Math.max(...a),d=m-Math.min(...a);
 return [d?((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0,m?d/m:0,m]
}
function rgb(h,s,v){return '#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*clamp(Math.min(k,4-k)))).toString(16).padStart(2,'0')}).join('')}
export function colorName(hex){
 if(swatches[hex])return swatches[hex];
 const [h,s,v]=hsv(hex);
 if(v<.1)return 'Onyx';if(s<.1)return v>.91?'Snow':v>.6?'Mist':v<.34?'Charcoal':'Slate';
 return (v<.48?'Deep ':s<.43?'Soft ':'')+['Red','Orange','Gold','Lime','Green','Mint','Aqua','Blue','Indigo','Violet','Orchid','Rose'][Math.round(h/30)%12]
}
function make(t,c,v){const a=document.createElement(t);a.className=c;if(v!=null)a.textContent=v;return a}
function button(t,fn){const b=make('button','',t);b.type='button';b.onclick=fn;return b}
export function palette19(node,p,initial,change){
 const options=Object.keys(swatches).slice(0,12);
 if(!options.includes(p.color))options[2]=p.color;
 const label=make('b','dyeName19'),chips=make('div','swatches');
 node.append(label,chips);
 let [h,s,v]=hsv(initial),value=initial;
 const spot=make('i',''),wheel=make('div','wheel19'),channels=[];
 function update(col,manual=false){
  if(!manual)[h,s,v]=hsv(col);
  value=col;label.textContent=colorName(col);label.style.setProperty('--selected',col);
  for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.hex===col));
  {
   spot.style.left=50+48*s*Math.cos(h*Math.PI/180)+'%';spot.style.top=50+48*s*Math.sin(h*Math.PI/180)+'%';
   wheel.style.setProperty('--shade',1-v);spot.style.background=col;
   channels.forEach((n,i)=>{const x=parseInt(col.slice(1+i*2,3+i*2),16);n.value=x;n.nextSibling.value=x})
  }
  change(col)
 }
 for(const col of options){
  const b=button('',()=>update(col));b.style.background=col;b.dataset.hex=col;b.title=colorName(col);b.setAttribute('aria-label',b.title);chips.append(b)
 }
 {
  const controls=make('div','hsv19'),right=make('div','rgb19');
  wheel.append(spot);wheel.role='img';wheel.setAttribute('aria-label','Color wheel. Use the red, green and blue sliders for precise color.');
  const pick=e=>{
   const r=wheel.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   s=clamp(Math.hypot(x,y)/.48);h=(Math.atan2(y,x)*180/Math.PI+360)%360;if(!v)v=1;
   update(rgb(h,s,v),true)
  };
  wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);pick(e)};
  wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))pick(e)};
  for(const [i,name] of ['Red','Green','Blue'].entries()){
   const row=make('label','',name[0]),a=make('input',''),n=make('output','');
   a.type='range';a.min=0;a.max=255;a.step=1;a.setAttribute('aria-label',name);a.style.accentColor=['#ff7687','#5fe1b5','#79b9ff'][i];
   a.oninput=()=>update('#'+channels.map(c=>Number(c.value).toString(16).padStart(2,'0')).join(''));
   row.append(a,n);right.append(row);channels.push(a)
  }
  controls.append(wheel,right);node.append(controls)
 }
 update(initial);return ()=>value
}
function studio(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.008,40);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const key=new T.DirectionalLight(0xffeedc,2.05),rim=new T.DirectionalLight(0xb5faff,1.28);
 key.position.set(-2,4,4);rim.position.set(2,3,-2);scene.add(key,rim,new T.HemisphereLight(0xf9faff,0xe8e6ff,1.85));
 const canvas=renderer.domElement;
 let obj,cy=0,radius=1,height=1;
 function set(g,dimensions){
  if(obj)scene.remove(obj);obj=g;scene.add(g);
  if(dimensions){[cy,height,radius]=dimensions;return}
  // Compute once from the unrotated local display. Do not guess the
  // mannequin waist for a pair of slides or the centre of an earring.
  g.updateMatrixWorld(true);
  const lo=new T.Vector3(Infinity,Infinity,Infinity),hi=new T.Vector3(-Infinity,-Infinity,-Infinity),q=new T.Vector3();
  g.traverse(c=>{
   const geo=c.geometry;if(!geo||c.isPoints||!c.layers.mask)return;if(!geo.boundingBox)geo.computeBoundingBox();
   const {min,max}=geo.boundingBox;
   for(let i=0;i<8;i++){
    q.set(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z).applyMatrix4(c.matrixWorld);
    for(const k of ['x','y','z']){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}
   }
  });
  if(!Number.isFinite(lo.y))throw Error('Display bounds');
  g.position.x-=(lo.x+hi.x)/2;g.position.z-=(lo.z+hi.z)/2;
  cy=(lo.y+hi.y)/2;height=hi.y-lo.y;radius=Math.max(hi.x-lo.x,hi.z-lo.z)
 }
 function draw(w,h,rotation,zoom,tilt){
  if(!obj||!w||!h)return;
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
  cam.aspect=w/h;
  const fit=Math.max(height+radius*.24,(radius+.06*height)/cam.aspect,.04);
  const d=fit*2.19/zoom;
  cam.position.set(d*Math.sin(rotation)*Math.cos(tilt),cy+d*Math.sin(tilt),d*Math.cos(rotation)*Math.cos(tilt));cam.lookAt(0,cy,0);
  cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
 return {canvas,set,draw,end(){renderer.dispose();if(!renderer.getContext().isContextLost())renderer.forceContextLoss()}}
}
function product(kit,p){
 let obj;
 if(p.sku==='charm')obj=diamond20(p.color);
 else if(p.shop==='city')obj=displayCity19(p.sku,p.color);
 else{
  const b=kit.build('Pet display',0,0,0,true);petDisplay(b,p,0,0);
  obj=new T.Mesh(b.finish(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 const meshes=[];obj.traverse(m=>{if(m.isMesh)meshes.push(m)});
 let beads=false;
 for(const m of meshes){
  if(m.material.isShaderMaterial){sparks34(m,p);continue}
  finish34(m.material,beads?{...p,noSparks34:true}:p,'fabric',m);
  beads=true
 }
 return obj
}
// +Z faces the camera at yaw zero. Keep both sleeve openings and the
// underside of a harness visible, with a level horizon across each row.
function angle35(r){
 if(r.trail37){
  if(['leash','toy','charm','treat','boots'].includes(r.slot))return [.26,.16];
  if(r.slot==='apparel')return [.43,.28];
  if(r.trail37==='tent')return [.47,.24];
  if(['roll','bowl'].includes(r.trail37))return [.41,.51]
 }
 if(r.slot==='harness')return [.47,.25];
 if(r.slot==='collar')return [0,.34];
 if(r.slot==='apparel'&&[1,4,9,10,11,12].includes(r.style33))return [.43,.28];
 if(r.slot==='charm')return [-.21,.06];
 if(r.shop==='paws')return [-.75,.43];
 if(r.slot==='back')return [.34,.16];
 if(r.slot==='glasses')return [.41,.22];
 if(r.slot==='hat')return [.32,.24];
 if(r.slot==='shoes')return [.35,.43];
 return [.075,.045]
}
const photoKey34=r=>r.sku+r.color+JSON.stringify(r.modelUrl||'');
// Cache only flattened, non-personal product images. Never retain a
// player model, context or offscreen 3D scene between store visits.
const images33=new Map();
export function cards19(kit,pics){
 const copy=(source,box,r)=>{
  const image=make('canvas','');image.width=304;image.height=276;
  image.getContext('2d').drawImage(source,0,0);
  image.setAttribute('aria-label',colorName(r.color)+' '+r.name);
  box?.replaceChildren(image);
  return image
 };
 let renderer;
 for(const [row,host] of pics){
  const dot=make('i','dyeFallback19');dot.style.background=row.color;host.append(dot)
 }
 async function next(){
  let pair;
  while((pair=pics.shift())){
   const [r,box]=pair,src=images33.get(photoKey34(r));
   if(!box.isConnected)continue;
   if(!src)break;
   copy(src,box,r)
  }
  if(!pair||!pair[1].isConnected){renderer?.end();return}
  const [r,box]=pair;
  let obj;
  try{
   obj=product(kit,r);
   if(hasModel34(r)){
    // Full-size fitting can wait for the complete model. A single slow
    // download must not block the thumbnails further down the rack.
    const ac=new AbortController(),limit=setTimeout(()=>ac.abort(),1450);
    try{await swap34(obj,r,{signal:ac.signal})}finally{clearTimeout(limit)}
   }
   if(!box.isConnected){if(pics.length)requestAnimationFrame(next);else renderer?.end();return}
   renderer??=studio();renderer.set(obj);
   const [a,t]=angle35(r);renderer.draw(304,276,a,1.07,t);
   copy(renderer.canvas,box,r);
   // Cache detached copies only. A connected canvas retains the entire
   // old menu and its event callbacks after the player leaves the shop.
   if(!hasModel34(r)||obj.userData.model34)images33.set(photoKey34(r),copy(renderer.canvas,null,r));
   if(images33.size>(matchMedia('(pointer:coarse)').matches?24:48))images33.delete(images33.keys().next().value)
  }catch(e){console.warn('Display image',r.sku,e.message)}
  finally{if(obj){dropModel34(obj);dispose(obj)}}
  if(pics.length)requestAnimationFrame(next);else renderer?.end()
 }
 requestAnimationFrame(next)
}
export function inspect19(stage,kit,p,o,getGear){
 let spin=0,zoom=1,tilt=0,frame=0,dead=false,version=0,actor=null,clean=null,buffer,stamp=0,queued;
 const label=make('span','stageMsg19','Loading…'),tray=make('div','zoom19');
 stage.append(label,tray);
 let renderer;
 try{renderer=studio()}catch{label.textContent='3D preview unavailable';return {dye(){},end(){}}}
 const {canvas}=renderer;stage.prepend(canvas);
 canvas.setAttribute('aria-label','Drag to turn. Pinch or use the wheel to zoom.');
 const pointers=new Map();let length=0;
 const scale=n=>{zoom=clamp(zoom*n,.64,3.3);draw()};
 function draw(){
  if(dead||!clean)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  renderer.draw(Math.round(stage.clientWidth*dpr),Math.round(stage.clientHeight*dpr),spin,zoom,tilt)
 }
 function reset(tryOn=false){
  spin=['back','keychain'].includes(p.slot)&&tryOn?Math.PI-.33:p.slot==='charm'?tryOn?-.52:-.22:p.shop==='paws'?tryOn?-1.03:p.slot==='harness'?-.43:-.8:p.slot==='neck'?.09:.32;zoom=(!tryOn&&p.slot==='neck')?.78:1;
  tilt=p.slot==='charm'?.055:tryOn?.09:p.slot==='harness'?.24:p.shop==='paws'||['shoes','hat'].includes(p.slot)?.39:.09;
  if(!tryOn)[spin,tilt]=angle35(p);
  draw()
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2){const [a,b]=pointers.values();length=Math.hypot(a[0]-b[0],a[1]-b[1])}
 };
 canvas.onpointermove=e=>{
  const last=pointers.get(e.pointerId);if(!last)return;
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2){
   const [a,b]=pointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(length>1)scale(d/length);length=d
  }else{spin-=(e.clientX-last[0])*.019;tilt=clamp(tilt+(e.clientY-last[1])*.008,-1.12,1.12);draw()}
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-.0014*clamp(e.deltaY,-200,200)))};
 tray.append(button('−',()=>scale(.81)),button('Turn',()=>{spin+=Math.PI/2;draw()}),button('+',()=>scale(1.22)));
 tray.firstChild.setAttribute('aria-label','Zoom out');tray.lastChild.setAttribute('aria-label','Zoom in');
 const watch=new ResizeObserver(draw);watch.observe(stage);
 function tick(now){
  if(dead)return;
  frame=requestAnimationFrame(tick);
  const g=BWPad.active(),x=g?.axes?.[2]||0,y=g?.axes?.[3]||0;
  const dt=Math.min(.07,(now-stamp)/1000);
  let dirty=false;
  if(Math.abs(x)>.16){spin+=x*dt*3.6;dirty=true}
  if(Math.abs(y)>.18){zoom=clamp(zoom*Math.exp(-dt*y*2),.64,3.3);dirty=true}
  if(actor?.shine&&now-actor.shineAt>33){actor.shineAt=now;dirty=true}
  if(actor?.gem&&now-actor.last>45){actor.gem.value=now*.001;actor.last=now;dirty=true}
  if(actor?.pet&&now-actor.last>41){actor.pet.update(Math.min(.09,(now-actor.last)/1000));actor.last=now;dirty=true}
  stamp=now;if(dirty)draw()
 }
 frame=requestAnimationFrame(tick);
 const ac=new AbortController();let display=null;
 async function replace(row,tryOn){
  const own=++version;
  let release;display?.abort();display=null;
  try{
   let group,bounds,preview;
   if(tryOn&&row.shop==='city'){
    const extra=p.mirror?row.extra:[row],worn=[...getGear().filter(v=>v.shop==='city')];
    for(const x of extra){
     for(let j=worn.length-1;j>=0;j--){
      const s=worn[j].slot,body=['top','bottom','hat','shoes'];
      if((x.sku==='spacewalk'&&['back','keychain','glasses','neck'].includes(s))||
        (worn[j].sku==='spacewalk'&&['back','keychain','glasses','neck'].includes(x.slot))||
        s===x.slot||s==='set'&&body.includes(x.slot)||x.slot==='set'&&body.includes(s))worn.splice(j,1)
     }
     worn.push(x)
    }
    if(worn.some(i=>i.slot==='keychain')&&!worn.some(i=>i.slot==='back')&&!worn.some(i=>i.sku==='spacewalk'))
     worn.push({shop:'city',sku:'riptidepack',color:'#476f67',slot:'back'});
    const avatar={...o.player.avatar,wear:{...o.player.wear},city17:worn};
    const model=await person(avatar,ac.signal);group=model.group;release=()=>dispose(group);model.update(.02,0,0);
    const h=Math.max(model.height,model.clearance||0);bounds=row.slot==='keychain'?[h*.66,h*.52,h*.39]:[h*.5,h,h*.52]
   }else if(tryOn){
    const dog=o.town?.dogs?.try19?.(row);if(!dog)throw Error('Bring your dog to preview this item');
    release=()=>dog.dispose();await dog.ready;if(dead||own!==version)return release();
    dog.update(.03);group=dog.group;preview={pet:dog,last:performance.now()};
    bounds=row.trail37&&row.slot==='bed'?[dog.height*.51,dog.height*1.42,dog.height*2.23]:[dog.height*.51,dog.height*1.2,dog.height*1.84]
    if(row.trail37==='tent')spin=-.28
   }else{
    group=product(kit,row);if(group.userData.clock20)preview={gem:group.userData.clock20,last:0};
    release=()=>{dropModel34(group);dispose(group)};
    if(hasModel34(row)){
     display=new AbortController();
     swap34(group,row,{signal:display.signal,changed(){if(!dead&&own===version)draw()}})
    }
   }
   // A fitted avatar can finish mounting an imported piece after its first draw.
   // Watch for changes only when a visible piece actually has a URL.
   let animated=tier34(row)===2;
   if(tryOn){
    group.traverse(m=>{if(m.userData.particles34)animated=true});
    modelsReady34(group).then(()=>{if(!dead&&own===version)draw()})
   }
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)animated=false;
   if(animated)preview={...preview,shine:true,shineAt:0};
   if(dead||own!==version)return release();
   renderer.set(group,bounds);clean?.();clean=release;actor=preview;label.hidden=true;
   if(buffer!==tryOn){buffer=tryOn;reset(tryOn)}
   draw();stage.dataset.ready='true'
  }catch(e){
   release?.();if(dead||own!==version)return;
   label.textContent=e.message.startsWith('Bring')?e.message:'Preview unavailable';label.hidden=false;stage.dataset.ready='error';
   console.warn('Shop preview',p.sku,e.message)
  }
 }
 return {
  dye(color,tryOn=false,extra=[]){
   clearTimeout(queued);version++;stage.dataset.ready='false';
   const paint=()=>replace({...p,color,extra},tryOn);
   if(clean)queued=setTimeout(paint,tryOn?130:24);else paint()
  },
  end(){dead=true;display?.abort();ac.abort();clearTimeout(queued);cancelAnimationFrame(frame);watch.disconnect();clean?.();renderer.end()}
 }
}
