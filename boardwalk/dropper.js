import * as T from './three.js?v=18a1fb25';

// Sources are weakly held. A closed shop, editor or world must be collectible.
const sources=new WeakMap();
export function colorSource(renderer,scene,camera,label){
 sources.set(renderer.domElement,{renderer,scene,camera,label})
}
const empty=0x010203;
const dom=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
function paint(m){
 let p;
 if(m.isShaderMaterial){
  // Pet rigs supply their exact saved sRGB dye directly to the fabric shader.
  // Retain the rig's vertex shader so animated cloth is picked at its true position.
  const dye=m.uniforms.dye?.value?.isColor;
  const fragmentShader=dye?'uniform vec3 dye;void main(){gl_FragColor=vec4(dye,1.0);}':
    'void main(){gl_FragColor=vec4(1./255.,2./255.,3./255.,1.);}';
  p=new T.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader,uniforms:m.uniforms,defines:{...m.defines},side:m.side})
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
  p=new T.MeshBasicMaterial({side:m.side,color:m.color||new T.Color(empty),map:dyed?null:m.map||null,
    vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,alphaMap:m.alphaMap||null,fog:false})
 }
 p.toneMapped=false;p.visible=m.visible&&m.opacity>.04;p.depthTest=m.depthTest;
 return p
}
function capture({renderer:r,scene,camera}){
 const source=r.domElement;
 if(!source.width||!source.height||r.getContext().isContextLost())throw Error('View not ready');
 const image=dom('canvas'),data=dom('canvas');
 image.width=data.width=source.width;image.height=data.height=source.height;
 const pixel=data.getContext('2d',{willReadFrequently:true});
 const changed=[],map=new Map(),bg=scene.background,shadow=r.shadowMap,auto=shadow.autoUpdate,refresh=shadow.needsUpdate;
 const tint=m=>{if(!map.has(m))map.set(m,paint(m));return map.get(m)};
 const dispose=()=>{image.width=data.width=1};
 // Two frozen frames, one lighting-independent read. No new WebGL context.
 // Put all original materials back even if the device loses its context.
 try{
  shadow.autoUpdate=shadow.needsUpdate=false;
  r.render(scene,camera);image.getContext('2d').drawImage(source,0,0);
  scene.background=new T.Color(empty);
  scene.traverseVisible(o=>{
   const m=o.material;
   if(!m)return;
   changed.push([o,m,o.visible]);
   if(!o.isMesh||m.transparent&&m.depthWrite===false){o.visible=false;return}
   o.material=Array.isArray(m)?m.map(tint):tint(m)
  });
  r.render(scene,camera);pixel.drawImage(source,0,0)
 }finally{
  for(const [o,m,v] of changed){o.material=m;o.visible=v}
  scene.background=bg;shadow.autoUpdate=auto;shadow.needsUpdate=refresh;
  for(const m of map.values())m.dispose();
  if(!r.getContext().isContextLost())r.render(scene,camera)
 }
 return {image,dispose,read(x,y){
  const [a,b,c,d]=pixel.getImageData(x,y,1,1).data,n=a*65536+b*256+c;
  return !d||n===empty?null:'#'+n.toString(16).padStart(6,'0')
 }}
}
let active;
export function dropper(button,apply){
 if(active)return;
 const choices=Array.from(document.querySelectorAll('canvas')).filter(c=>sources.has(c)&&!c.hidden&&c.clientWidth&&c.clientHeight).map(c=>sources.get(c));
 const world=choices.find(c=>c.label==='Around me'),preview=choices.find(c=>c.label!=='Around me');
 const list=[world,preview].filter(Boolean),dlg=dom('dialog'),bar=dom('div'),hint=dom('span'),cancel=dom('button','Cancel');
 const lens=dom('div'),zoom=dom('canvas'),chip=dom('b'),head=dom('div');
 let shot,index=0,id=null,raf=0,point,monitor;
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
 function show(i){
  if(id!=null)return;
  index=i;lens.hidden=true;cancelAnimationFrame(raf);raf=0;
  shot?.image.remove();shot?.dispose();shot=null;
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  try{
   if(!list[i])throw Error('No scene');
   shot=capture(list[i]);dlg.insertBefore(shot.image,bar);
   hint.textContent='Tap a color or slide and release to pick.';
  }catch{hint.textContent='View unavailable. Try another view or cancel.'}
 }
 const tabs=list.map((v,i)=>{const b=dom('button',v.label);b.onclick=()=>show(i);head.append(b);return b});
 cancel.onclick=()=>close();head.append(cancel);dlg.append(style,bar,lens);document.body.append(dlg);
 dlg.oncancel=e=>{e.preventDefault();close()};
 dlg.onpointerdown=e=>{
  if(id!==null||e.target!==shot?.image||e.button!==0)return;
  e.preventDefault();id=e.pointerId;dlg.setPointerCapture(id);sample(e)
 };
 dlg.onpointermove=e=>{
  if(id!==e.pointerId&&(id!==null||e.target!==shot?.image||e.pointerType!=='mouse'))return;
  point=e;if(!raf)raf=requestAnimationFrame(()=>{raf=0;sample(point)})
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
