import * as T from './three.js?v=18a1fb25';

// Sources are weakly held. A closed shop, editor or world must be collectible.
const sources=new WeakMap();
export function colorSource(renderer,scene,camera,label){
 sources.set(renderer.domElement,{renderer,scene,camera,label})
}
const dom=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
function paint(m,blank,ink){
 let p;
 if(m.isShaderMaterial){
  // Pet rigs supply their exact saved sRGB dye directly to the fabric shader.
  // Retain the rig's vertex shader so animated cloth is picked at its true position.
  const dye=m.uniforms.dye?.value?.isColor;
  const fragmentShader=dye?'uniform vec3 dye;void main(){gl_FragColor=vec4(dye,1.0);}':
    'uniform vec4 blank729;void main(){gl_FragColor=blank729;}';
  const uniforms=dye?m.uniforms:{...m.uniforms,blank729:{value:ink}};
  p=new T.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader,uniforms,defines:{...m.defines},side:m.side})
 }else if(m.uniforms?.bones||m.uniforms?.rig||m.customProgramCacheKey().includes('/pigment705/')){
  // Preserve clothing skinning and the facial pigment mask, skipping final shading.
  p=m.clone();p.uniforms=m.uniforms;p.fog=false;
  p.customProgramCacheKey=()=>m.customProgramCacheKey()+'/picker';
  p.onBeforeCompile=(s,r)=>{
   m.onBeforeCompile.call(p,s,r);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=diffuseColor.rgb;\n#include <opaque_fragment>')
  }
 }else{
  const dyed=m.userData.role34==='fabric';
  p=new T.MeshBasicMaterial({side:m.side,color:m.color??0xffffff,map:dyed?null:m.map||null,
    vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,alphaMap:m.alphaMap||null,fog:false});
  if(!m.color&&!m.map){p.color=blank;p.opacity=ink[3];p.transparent=true;p.blending=0} // NoBlending
 }
 p.toneMapped=false;p.visible=m.visible&&m.opacity>.04;p.depthTest=m.depthTest;
 return p
}
// Alpha-capable views can distinguish a blank from every RGB value directly.
// In the opaque world, repeat the frozen draw only if the blank color occurs.
// A real texture pixel remains unchanged. Only blanks follow the second color.
// Reuse the spare alpha bytes for the blank mask and readback strips.
function colors(gl,w,h,alpha,repaint){
 const size=w*h,bytes=new Uint8Array(size*4);
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
 if(alpha)return i=>bytes[4*i+3]?rgb(bytes,4*i):null;
 let check=false;
 for(let i=0;i<size;i++){
  if(rgb(bytes,4*i)===0x010203)check=true;
  bytes[3*i]=bytes[4*i];bytes[3*i+1]=bytes[4*i+1];bytes[3*i+2]=bytes[4*i+2]
 }
 if(!check)return i=>rgb(bytes,3*i);
 const mask=bytes.subarray(3*size,3*size+Math.ceil(size/8)).fill(0);
 const scratch=bytes.subarray(3*size+mask.length);
 const rows=Math.max(1,Math.floor(scratch.length/(4*w)));
 const strip=scratch.length>=4*w?scratch:new Uint8Array(4*w);
 repaint();
 for(let y=0;y<h;y+=rows){
  const n=Math.min(rows,h-y),start=w*y,end=start+w*n;
  let i=start;
  while(i<end&&rgb(bytes,3*i)!==0x010203)i++;
  if(i===end)continue;
  gl.readPixels(0,y,w,n,gl.RGBA,gl.UNSIGNED_BYTE,strip);
  for(;i<end;i++)if(rgb(bytes,3*i)===0x010203&&rgb(strip,4*(i-start))===0)mask[i>>3]|=1<<(i&7)
 }
 return i=>mask[i>>3]&(1<<(i&7))?null:rgb(bytes,3*i)
}
function rgb(data,i){return data[i]*65536+data[i+1]*256+data[i+2]}
function capture({renderer:r,scene,camera}){
 const source=r.domElement;
 if(!source.width||!source.height||r.getContext().isContextLost())throw Error('View not ready');
 const gl=r.getContext(),alpha=gl.getContextAttributes()?.alpha;
 const image=dom('canvas'),w=image.width=source.width,h=image.height=source.height;
 const blank=new T.Color(0x010203),ink=alpha?new Float32Array(4):new Float32Array([1/255,2/255,3/255,1]);
 const clear=r.getClearColor(new T.Color()),opacity=r.getClearAlpha();
 let read;
 const changed=[],map=new Map(),bg=scene.background,shadow=r.shadowMap,auto=shadow.autoUpdate,refresh=shadow.needsUpdate;
 const tint=m=>{if(!map.has(m))map.set(m,paint(m,blank,ink));return map.get(m)};
 const dispose=()=>{image.width=1;read=null};
 // Keep the frozen image and one RGBA readback. No new WebGL context.
 // Put all original materials back even if the device loses its context.
 try{
  shadow.autoUpdate=shadow.needsUpdate=false;
  r.render(scene,camera);image.getContext('2d').drawImage(source,0,0);
  scene.background=alpha?null:blank;
  if(alpha)r.setClearColor(0,0);
  scene.traverseVisible(o=>{
   const m=o.material;
   if(!m)return;
   changed.push([o,m,o.visible]);
   if(!o.isMesh||m.transparent&&m.depthWrite===false){o.visible=false;return}
   o.material=Array.isArray(m)?m.map(tint):tint(m)
  });
  r.render(scene,camera);
  read=colors(gl,w,h,alpha,()=>{blank.setHex(0);ink.fill(0,0,3);r.render(scene,camera)});
  if(gl.isContextLost())throw Error('View not ready')
 }finally{
  for(const [o,m,v] of changed){o.material=m;o.visible=v}
  if(alpha)r.setClearColor(clear,opacity);
  scene.background=bg;shadow.autoUpdate=auto;shadow.needsUpdate=refresh;
  for(const m of map.values())m.dispose();
  if(!r.getContext().isContextLost())r.render(scene,camera)
 }
 return {image,dispose,read(x,y){
  const n=read((h-1-y)*w+x);
  return n===null?null:'#'+n.toString(16).padStart(6,'0')
 }}
}
let active;
export function dropper(button,apply){
 if(active)return;
 const choices=Array.from(document.querySelectorAll('canvas')).filter(c=>sources.has(c)&&!c.hidden&&c.clientWidth&&c.clientHeight).map(c=>sources.get(c));
 const world=choices.find(c=>c.label==='Around me'),preview=choices.find(c=>c.label!=='Around me');
 const list=[world,preview].filter(Boolean),dlg=dom('dialog'),bar=dom('div'),hint=dom('span'),cancel=dom('button','Cancel');
 const lens=dom('div'),zoom=dom('canvas'),chip=dom('b'),head=dom('div');
 let shot,index=0,id=null,raf=0,point,monitor,cursor;
 const ring=dom('div');
 ring.className='cross';ring.hidden=true;
 dlg.id='bwDrop729';dlg.setAttribute('aria-label','Pick a color');
 const style=dom('style',`
 #bwDrop729{position:fixed;inset:0;border:0;margin:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;background:radial-gradient(ellipse,#207989,#032138);color:white;font:600 15px/1.2 system-ui;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
 #bwDrop729::backdrop{background:#052034}
 #bwDrop729>canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:crosshair}
 #bwDrop729 .bar{position:absolute;inset:auto 0 max(env(safe-area-inset-bottom),12px);display:flex;flex-direction:column;align-items:center;pointer-events:none}
 #bwDrop729 .bar>div{display:flex;padding:5px;border-radius:18px;background:#031830ec;gap:5px;align-items:center}
 #bwDrop729 button{font:inherit;border:1px solid #87cfee82;background:#173555;color:white;border-radius:14px;min-height:44px;padding:8px 12px;pointer-events:auto;cursor:pointer}
 #bwDrop729 button[aria-pressed=true]{background:#83eeda;color:#062f42}
 #bwDrop729 span{padding:6px 10px;margin-bottom:6px;border-radius:15px;text-align:center;background:#031830eb;font-size:13px}
 #bwDrop729 .cross{position:absolute;width:16px;height:16px;border:2px solid #fff;box-sizing:content-box;box-shadow:0 0 0 2px #052034,inset 0 0 0 1px #052034;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
 #bwDrop729 .cross::before{content:"";position:absolute;top:7px;left:7px;width:2px;height:2px;background:#fff;box-shadow:0 0 0 1px #052034}
 #bwDrop729 .zoom{position:absolute;width:108px;pointer-events:none;text-align:center;z-index:1}
 #bwDrop729 .zoom canvas{display:block;width:100px;height:100px;border:3px solid white;box-sizing:content-box;border-radius:100%;background:#134362;box-shadow:0 3px 15px #00142688}
 #bwDrop729 .zoom b{display:inline-block;border-radius:8px;background:#031830;padding:5px 8px;font:700 15px monospace}
 #bwDrop729 .zoom b:before{content:'';display:inline-block;vertical-align:middle;margin-right:4px;width:17px;height:17px;border:1px solid white;border-radius:100%;background:var(--ink)}
 @media(max-width:360px){#bwDrop729 button{font-size:14px;padding:7px}}
 `);
 bar.className='bar';lens.className='zoom';lens.hidden=true;
 zoom.width=zoom.height=201;lens.append(zoom,chip);bar.append(hint,head);
 const ctrl=new AbortController(),opts={signal:ctrl.signal};
 const close=color=>{
  if(active!==dlg)return;
  active=null;ctrl.abort();monitor?.disconnect();cancelAnimationFrame(raf);shot?.dispose();dlg.close();dlg.remove();
  if(button.isConnected){button.focus({preventScroll:true});if(color)apply(color)}
 };
 function sample(e){
  if(!shot)return;
  const w=shot.image.width,h=shot.image.height,r=shot.image.getBoundingClientRect(),s=Math.min(r.width/w,r.height/h);
  const x=Math.floor((e.clientX-r.left-(r.width-w*s)/2)/s),y=Math.floor((e.clientY-r.top-(r.height-h*s)/2)/s);
  if(x<0||y<0||x>=w||y>=h){lens.hidden=true;return}
  const col=shot.read(x,y),c=zoom.getContext('2d');
  c.clearRect(0,0,201,201);c.imageSmoothingEnabled=false;
  c.drawImage(shot.image,x-16,y-16,33,33,0,0,201,201);
  for(const ink of ['#031830','#fff']){
   c.strokeStyle=ink;c.lineWidth=ink==='#fff'?3:7;c.beginPath();c.arc(100.5,100.5,11,0,Math.PI*2);c.stroke()
  }
  c.fillStyle=col||'#fff';c.fillRect(98,98,5,5);
  lens.hidden=false;
  lens.style.left=Math.max(3,Math.min(r.width-111,e.clientX-54))+'px';
  lens.style.top=(e.clientY>180?e.clientY-175:e.clientY+22)+'px';
  chip.style.setProperty('--ink',col||'transparent');chip.textContent=col?.toUpperCase()||'—';
  return col
 }
 // The reticle is stored in source pixels so a D-pad tap samples one exact
 // pixel, regardless of the letterbox, browser zoom or display density.
 function aim(x,y,source){
  if(!shot||id!==null)return;
  const image=shot.image,w=image.width,h=image.height,r=image.getBoundingClientRect();
  const s=Math.min(r.width/w,r.height/h);if(!s)return;
  cancelAnimationFrame(raf);raf=0;
  if(!cursor)cursor={x:w*.5,y:h*.5};
  cursor.x=Math.max(0,Math.min(w-1,cursor.x+x));
  cursor.y=Math.max(0,Math.min(h-1,cursor.y+y));
  const clientX=r.left+(r.width-w*s)/2+(Math.floor(cursor.x)+.5)*s;
  const clientY=r.top+(r.height-h*s)/2+(Math.floor(cursor.y)+.5)*s;
  ring.hidden=false;ring.style.left=clientX+'px';ring.style.top=clientY+'px';
  if(document.activeElement!==image)image.focus({preventScroll:true});
  const col=sample({clientX,clientY});
  hint.textContent=source==='pad'?'Move with the stick or D-pad. A picks, B cancels.':'Arrow keys move. Enter picks. Esc cancels.';
  return col
 }
 function accept(source){
  if(!shot||id!==null)return;
  const col=aim(0,0,source);
  if(col)close(col);else hint.textContent='Move over a solid surface to pick.'
 }
 function pointer(){cursor=null;ring.hidden=true}
 dlg.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||!shot||id!==null)return;
  const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(v){
   e.preventDefault();e.stopPropagation();const n=e.shiftKey?20:e.repeat?6:1;
   aim(v[0]*n,v[1]*n,'keyboard')
  }else if(e.target===shot.image&&(e.key==='Enter'||e.key===' ')){
   e.preventDefault();e.stopPropagation();if(!e.repeat)accept('keyboard')
  }
 };
 dlg.pickPad=(press,x,y)=>{
  if(press===1){close();return}
  if(id!==null)return;
  if(press===4||press===5){
   if(list.length>1)show((index+list.length+(press===5?1:-1))%list.length);
   aim(0,0,'pad');return
  }
  if(press===0){accept('pad');return}
  if(x||y)aim(x,y,'pad')
 };
 function show(i){
  if(id!=null)return;
  pointer();index=i;lens.hidden=true;cancelAnimationFrame(raf);raf=0;
  shot?.image.remove();shot?.dispose();shot=null;
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  try{
   if(!list[i])throw Error('No scene');
   shot=capture(list[i]);shot.image.tabIndex=0;shot.image.setAttribute('aria-label','Choose color with the arrow keys and Enter');
   dlg.insertBefore(shot.image,ring);
   hint.textContent=navigator.maxTouchPoints?'Tap a color or slide and release to pick.':'Click a color, or use arrows or the stick to aim.';
  }catch{hint.textContent='View unavailable. Try another view or cancel.'}
 }
 const tabs=list.map((v,i)=>{const b=dom('button',v.label);b.onclick=()=>show(i);head.append(b);return b});
 cancel.onclick=()=>close();head.append(cancel);dlg.append(style,ring,bar,lens);document.body.append(dlg);
 dlg.oncancel=e=>{e.preventDefault();close()};
 dlg.onpointerdown=e=>{
  if(id!==null||e.target!==shot?.image||e.button!==0)return;
  pointer();e.preventDefault();id=e.pointerId;dlg.setPointerCapture(id);sample(e)
 };
 dlg.onpointermove=e=>{
  if(id!==e.pointerId&&(id!==null||e.target!==shot?.image||e.pointerType!=='mouse'))return;
  pointer();point=e;if(!raf)raf=requestAnimationFrame(()=>{raf=0;sample(point)})
 };
 dlg.onpointerup=e=>{
  if(id!==e.pointerId)return;
  id=null;cancelAnimationFrame(raf);raf=0;
  const col=sample(e);if(col)close(col);
  else {lens.hidden=true;hint.textContent='Pick a solid surface with a color.'}
 };
 dlg.onlostpointercapture=dlg.onpointercancel=e=>{if(e.pointerId===id){id=null;lens.hidden=true;cancelAnimationFrame(raf);raf=0}};
 try{
  active=dlg;dlg.showModal();show(0);cancel.focus({preventScroll:true});
  const parent=button.closest('dialog');
  monitor=new MutationObserver(()=>{if(!button.isConnected||parent&&!parent.open)close()});
  monitor.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  window.addEventListener('pagehide',()=>close(),opts)
 }catch{close()}
}
