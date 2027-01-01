import {accessories36 as frames126} from './accessories36.js';
import {lasts115,coast115} from './collection115.js';
import {display115} from './last115.js';
import {twoSlotCity} from './avatars/fits.js';
import {colorSource,dropper} from './dropper.js';
import {mobile} from './coast-performance.js';
import {finish34,tier34,sparks34} from './pbr34.js';
import {swap34,hasModel34,dropModel34,modelsReady34} from './models34.js';
import {bags42} from './dog-kit17.js';
import {diamond20} from './pendant20.js';
import * as T from './three.js?v=18a1fb25';
import {person,dispose,selected703} from './avatars/scene703.js';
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
 const head=make('div',''),copy=button('Pick color',()=>dropper(copy,update));
 head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:4px';
 copy.style.cssText='font-size:15px;padding:6px 12px;min-height:44px';
 head.append(label,copy);node.append(head,chips);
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
// A fitted layer can borrow attributes from several hidden parent cuts.
// Those cuts were never drawn in this WebGL context, so their own dispose
// events cannot free the borrowed buffers here. Keep a per-preview set of
// lightweight views over the original arrays and image sources. The world
// keeps its own resources and we keep the one preview renderer.
function previewViews(){
 const geometry=new Map(),attributes=new Map(),textures=new Map();
 function view(a){
  if(!a)return null;
  let v=attributes.get(a);
  if(!v){
   v=new T.BufferAttribute(a.array,a.itemSize,a.normalized);
   v.setUsage(a.usage);v.gpuType=a.gpuType;attributes.set(a,v)
  }
  return v
 }
 function wrap(src){
  let g=geometry.get(src);
  if(g)return g;
  g=new T.BufferGeometry();
  g.setIndex(view(src.index));
  for(const [key,a] of Object.entries(src.attributes))g.setAttribute(key,view(a));
  g.morphTargetsRelative=src.morphTargetsRelative;g.morphAttributes=src.morphAttributes;
  g.setDrawRange(src.drawRange.start,src.drawRange.count);
  for(const {start,count,materialIndex} of src.groups)g.addGroup(start,count,materialIndex);
  geometry.set(src,g);
  return g
 }
 function draw(root,render){
  const restore=[],seen=new Set();
  try{
   root.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    const src=mesh.geometry;
    if(Object.values(src.attributes).some(a=>a.isInterleavedBufferAttribute||a.isFloat16BufferAttribute||a.isInstancedBufferAttribute))return;
    restore.push([mesh,'geometry',src]);mesh.geometry=wrap(src);
    for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
     if(!m||seen.has(m))continue;
     seen.add(m);
     for(const key of ['map','normalMap','metalnessMap','roughnessMap']){
      const tex=m[key];if(!tex?.isTexture||!(tex.image?.width>=1024))continue;
      let copy=textures.get(tex);
      if(!copy){copy=tex.clone();textures.set(tex,copy)}
      restore.push([m,key,tex]);m[key]=copy
     }
    }
   });
   for(const [a,v]of attributes)v.version=a.version;
   render()
  }finally{
   for(let i=restore.length-1;i>=0;i--){
    const [target,key,original]=restore[i];target[key]=original
   }
  }
 }
 function clear(){
  for(const g of geometry.values())g.dispose();
  for(const tex of textures.values())tex.dispose();
  geometry.clear();attributes.clear();textures.clear()
 }
 return {draw,clear}
}

// Shared textures install dispose callbacks in each WebGL renderer that
// uploads them. Recreating a context for every visit retains its entire
// renderer graph. There is exactly one preview renderer for this page.
let shared692=null,owner692=null;
function studio(){
 if(shared692)return shared692;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.008,40);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const key=new T.DirectionalLight(0xffeedc,2.05),rim=new T.DirectionalLight(0xb5faff,1.28);
 key.position.set(-2,4,4);rim.position.set(2,3,-2);scene.add(key,rim,new T.HemisphereLight(0xf9faff,0xe8e6ff,1.85));
 const canvas=renderer.domElement;
 colorSource(renderer,scene,cam,'Preview');
 const views=previewViews();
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
  const fit=Math.max(height+radius*.24,obj.userData.frame126?radius*.71:0,(radius+.06*height)/cam.aspect,.04);
  const d=fit*2.19/zoom;
  cam.position.set(d*Math.sin(rotation)*Math.cos(tilt),cy+d*Math.sin(tilt),d*Math.cos(rotation)*Math.cos(tilt));cam.lookAt(0,cy,0);
  cam.updateProjectionMatrix();
  if(obj.userData.avatar70)views.draw(obj,()=>renderer.render(scene,cam));
  else renderer.render(scene,cam)
 }
 function clear(){
  if(obj)scene.remove(obj);
  obj=null;
  views.clear();renderer.renderLists.dispose()
 }
 function end(){
  clear();
  canvas.remove();
  canvas.onwheel=canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;
  if(canvas.width!==1||canvas.height!==1)renderer.setSize(1,1,false)
 }
 return shared692={canvas,set,draw,clear,end,lost:()=>renderer.getContext().isContextLost()}
}
// Preserve original positions, indices, seam coordinates and print shaders.
// Only encode unit-length normals and linear RGB on private shop meshes.
// Never rewrite an attribute shared with player or world geometry.
function packDisplay692(root){
 root.traverse(m=>{
  const g=m.geometry;
  if(!m.isMesh||!g||g.userData.shared34)return;
  for(const name of ['normal','color']){
   const a=g.attributes[name];
   if(!a||a.itemSize!==3||a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array))continue;
   const signed=name==='normal',q=signed?32767:65535,src=a.array;
   const values=signed?new Int16Array(src.length):new Uint16Array(src.length);
   let valid=true;
   for(let i=0;i<src.length;i++){
    const v=src[i];
    if(!(v>=(signed?-1:0)&&v<=1)){valid=false;break}
    values[i]=Math.round(v*q)
   }
   if(valid)g.setAttribute(name,new T.BufferAttribute(values,3,true))
  }
 })
}
// Private City previews sample only R (height) and G (roughness).
// Upload these two original bytes in RG8. Keep the authored color space,
// mip chain and filtering. Never mutate the material used in the world.
function packRelief692(mat){
 const build=mat.onBeforeCompile;
 let compact;
 mat.onBeforeCompile=function(shader,gl){
  build.call(this,shader,gl);
  const ref=shader.uniforms.relief34,source=ref?.value;
  if(!source?.isCanvasTexture||!source.userData.shared34)return;
  if(!compact){
   try{
    const im=source.image,w=im.width,h=im.height;
    const src=im.getContext('2d').getImageData(0,0,w,h).data;
    const rg=new Uint8Array(2*w*h);
    for(let i=0,j=0;i<src.length;i+=4){
     rg[j++]=src[i];rg[j++]=src[i+1]
    }
    // The bundled Three build supports RGFormat but elides its named export.
    compact=new T.DataTexture(rg,w,h,1030);
    for(const k of ['flipY','wrapS','wrapT','magFilter','minFilter','generateMipmaps','anisotropy'])compact[k]=source[k];
    compact.name='City preview relief';compact.needsUpdate=true;
    mat.addEventListener('dispose',()=>{compact?.dispose();compact=null})
   }catch{return}
  }
  ref.value=compact
 }
}
function product(kit,p){
 // Optical lenses and metal hinges have their own materials. Do not
 // apply fabric relief, vertex packing or the apparel shader to them.
 if(p.frame126){
  const product=displayCity19(p.sku,p.color);
  product.userData.frame126=true;
  return product
 }
 if(p.last115)return display115(p);
 let obj;
 if(p.sku==='charm')obj=diamond20(p.color);
 else if(p.shop==='city')obj=displayCity19(p.sku,p.color);
 else{
  const b=kit.build('Pet display',0,0,0,true);petDisplay(b,p,0,0);
  obj=new T.Mesh(b.finish(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 if(p.shop==='city')packDisplay692(obj);
 const meshes=[];obj.traverse(m=>{if(m.isMesh)meshes.push(m)});
 let beads=false;
 for(const m of meshes){
  if(m.material.isShaderMaterial){sparks34(m,p);continue}
  finish34(m.material,beads?{...p,noSparks34:true}:p,'fabric',m);
  if(p.shop==='city')packRelief692(m.material);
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
 if(r.frame126){
  if(r.sku==='walkclassic'||r.sku==='pierkeyhole')return [0,.114];
  if(r.sku==='driftround'||r.sku==='ripchunky')return [.64,.33];
  return [.56,.29]
 }
 if(r.slot==='glasses')return [.41,.22];
 if(r.slot==='hat')return r.shop==='city'?[.40,r.cut==='straw'?.245:.16]:[.32,.24];
 if(r.last115)return [-.98,.415];
 if(r.slot==='shoes')return [.35,.43];
 return [.075,.045]
}
const photoKey34=r=>r.sku+r.color+(r.trim115||'')+(r.sole115||'')+JSON.stringify(r.modelUrl||'');
// Cache only flattened, non-personal product images. Never retain the
// shopper or the previously inspected model between turns.
const images33=new Map();
// These are transparent photos of the same display meshes used by the fitting
// room. One small WebP per department, with an independent fallback for dyes,
// custom models and older gear. No WebGL context is needed to page the rack.
const sheets39={"cvrunnel":["city-mshorts-8ee1cb0306.webp","#2b7076",0,0],"cvturn":["city-mshorts-8ee1cb0306.webp","#aa6044",256,0],"cvsand":["city-mshorts-8ee1cb0306.webp","#bca588",512,0],"cvreef":["city-mshorts-8ee1cb0306.webp","#253f59",768,0],"cvmist":["city-mshorts-8ee1cb0306.webp","#a7bdc3",0,232],"cvslate":["city-mshorts-8ee1cb0306.webp","#758188",256,232],"cvfern":["city-mshorts-8ee1cb0306.webp","#52634c",512,232],"cvsandbar":["city-mshorts-8ee1cb0306.webp","#e7a657",768,232],"cvrake":["city-mshorts-8ee1cb0306.webp","#868465",0,464],"cvshoal":["city-mshorts-8ee1cb0306.webp","#c45348",256,464],"cvstorm":["city-mshorts-8ee1cb0306.webp","#35383a",512,464],"cvinlet":["city-mshorts-8ee1cb0306.webp","#253f59",768,464],"cvtide":["city-mshorts-8ee1cb0306.webp","#38648d",0,696],"cvcitrus":["city-mshorts-8ee1cb0306.webp","#6ab6b5",256,696],"cvbeam":["city-mshorts-8ee1cb0306.webp","#252e3b",512,696],"cvcove":["city-mtees-cbafed91b7.webp","#35383a",0,0],"cvjet":["city-mtees-cbafed91b7.webp","#f5ecdf",256,0],"cvwash":["city-mtees-cbafed91b7.webp","#2b7076",512,0],"cvswell":["city-mtees-cbafed91b7.webp","#253f59",768,0],"cvrise":["city-mtees-cbafed91b7.webp","#aa6044",0,232],"cvsandkey":["city-mtees-cbafed91b7.webp","#bca588",256,232],"cvpine":["city-mtees-cbafed91b7.webp","#385953",512,232],"cvpool":["city-mtees-cbafed91b7.webp","#6ab6b5",768,232],"cvfrond":["city-mtees-cbafed91b7.webp","#eadeca",0,464],"cvplum":["city-mtees-cbafed91b7.webp","#784052",256,464],"cvferry":["city-mtees-cbafed91b7.webp","#59534c",512,464],"cvsail":["city-mtees-cbafed91b7.webp","#a7bdc3",768,464],"cvray":["city-mtees-cbafed91b7.webp","#e7a657",0,696],"cvknot":["city-mtees-cbafed91b7.webp","#86a68d",256,696],"cvxray":["city-mtees-cbafed91b7.webp","#252e3b",512,696],"cvbluff":["city-mshirts-fa3f6a8067.webp","#874e37",0,0],"cvgrove":["city-mshirts-fa3f6a8067.webp","#86a68d",256,0],"cvfires":["city-mshirts-fa3f6a8067.webp","#cfab79",512,0],"cvspruce":["city-mshirts-fa3f6a8067.webp","#385953",768,0],"cvaloha":["city-mshirts-fa3f6a8067.webp","#416989",0,232],"cvharbor":["city-mshirts-fa3f6a8067.webp","#253f59",256,232],"cvwood":["city-mshirts-fa3f6a8067.webp","#bca588",512,232],"cvkite":["city-mshirts-fa3f6a8067.webp","#a7bdc3",768,232],"cvwalnut":["city-mshirts-fa3f6a8067.webp","#623a2e",0,464],"cvwake":["city-mshirts-fa3f6a8067.webp","#38648d",256,464],"cvshady":["city-mshirts-fa3f6a8067.webp","#252e3b",512,464],"cvcypress":["city-mshirts-fa3f6a8067.webp","#52634c",768,464],"cvcliff":["city-mshirts-fa3f6a8067.webp","#784052",0,696],"cvsunray":["city-mshirts-fa3f6a8067.webp","#f5ecdf",256,696],"cvstormline":["city-mshirts-fa3f6a8067.webp","#35383a",512,696],"cvwest":["city-mknit-a9bda54c83.webp","#385953",0,0],"cvledge":["city-mknit-a9bda54c83.webp","#eadeca",256,0],"cvpoint":["city-mknit-a9bda54c83.webp","#aa6044",512,0],"cvcoast":["city-mknit-a9bda54c83.webp","#416989",768,0],"cvalder":["city-mknit-a9bda54c83.webp","#52634c",0,232],"cvflat":["city-mknit-a9bda54c83.webp","#6ab6b5",256,232],"cvpier":["city-mknit-a9bda54c83.webp","#35383a",512,232],"cvarch":["city-mknit-a9bda54c83.webp","#874e37",768,232],"cvember":["city-mknit-a9bda54c83.webp","#e7a657",0,464],"cvcalm":["city-mknit-a9bda54c83.webp","#86a68d",256,464],"cvgale":["city-mknit-a9bda54c83.webp","#253f59",512,464],"cvsurf":["city-mknit-a9bda54c83.webp","#758188",768,464],"cvrays":["city-mknit-a9bda54c83.webp","#eadeca",0,696],"cvsummit":["city-mknit-a9bda54c83.webp","#a7bdc3",256,696],"cvglow":["city-mknit-a9bda54c83.webp","#252e3b",512,696],"cvyard":["city-mjackets-31a81a8c24.webp","#cfab79",0,0],"cvtrek":["city-mjackets-31a81a8c24.webp","#385953",256,0],"cvsquall":["city-mjackets-31a81a8c24.webp","#38648d",512,0],"cvburrow":["city-mjackets-31a81a8c24.webp","#868465",768,0],"cvstone":["city-mjackets-31a81a8c24.webp","#59534c",0,232],"cveddy":["city-mjackets-31a81a8c24.webp","#416989",256,232],"cvdawn":["city-mjackets-31a81a8c24.webp","#e87967",512,232],"cvgrovefield":["city-mjackets-31a81a8c24.webp","#874e37",768,232],"cvnight":["city-mjackets-31a81a8c24.webp","#252e3b",0,464],"cvrelay":["city-mjackets-31a81a8c24.webp","#aa6044",256,464],"cvsailwind":["city-mjackets-31a81a8c24.webp","#c0ced2",512,464],"cvfield":["city-mjackets-31a81a8c24.webp","#385953",768,464],"cvmire":["city-mjackets-31a81a8c24.webp","#52634c",0,696],"cvgorge":["city-mjackets-31a81a8c24.webp","#35383a",256,696],"cvsqualllit":["city-mjackets-31a81a8c24.webp","#253f59",512,696],"cvrock":["city-mpants-f391ef1377.webp","#bca588",0,0],"cvearth":["city-mpants-f391ef1377.webp","#874e37",256,0],"cvdusk":["city-mpants-f391ef1377.webp","#35383a",512,0],"cvdock":["city-mpants-f391ef1377.webp","#52634c",768,0],"cvwalk":["city-mpants-f391ef1377.webp","#eadeca",0,232],"cvgrey":["city-mpants-f391ef1377.webp","#758188",256,232],"cvwork":["city-mpants-f391ef1377.webp","#253f59",512,232],"cvdunepath":["city-mpants-f391ef1377.webp","#868465",768,232],"cvday":["city-mpants-f391ef1377.webp","#385953",0,464],"cvrockface":["city-mpants-f391ef1377.webp","#35383a",256,464],"cvrelax":["city-mpants-f391ef1377.webp","#a7bdc3",512,464],"cvbeach":["city-mpants-f391ef1377.webp","#784052",768,464],"cvworkman":["city-mpants-f391ef1377.webp","#aa6044",0,696],"cveaves":["city-mpants-f391ef1377.webp","#252e3b",256,696],"cvcomet":["city-mpants-f391ef1377.webp","#253f59",512,696],"cvcut":["city-wtees-b72fcca461.webp","#86a68d",0,0],"cvspray":["city-wtees-b72fcca461.webp","#cf9184",256,0],"cvreed":["city-wtees-b72fcca461.webp","#eadeca",512,0],"cvpalm":["city-wtees-b72fcca461.webp","#385953",768,0],"cvheadland":["city-wtees-b72fcca461.webp","#874e37",0,232],"cvtwin":["city-wtees-b72fcca461.webp","#35383a",256,232],"cvdaisy":["city-wtees-b72fcca461.webp","#e7a657",512,232],"cvevening":["city-wtees-b72fcca461.webp","#c0ced2",768,232],"cvrain":["city-wtees-b72fcca461.webp","#416989",0,464],"cvsunbeam":["city-wtees-b72fcca461.webp","#f5ecdf",256,464],"cvtile":["city-wtees-b72fcca461.webp","#6ab6b5",512,464],"cvsunkiss":["city-wtees-b72fcca461.webp","#e87967",768,464],"cvcrop":["city-wtees-b72fcca461.webp","#784052",0,696],"cvshelter":["city-wtees-b72fcca461.webp","#a7bdc3",256,696],"cvmoon":["city-wtees-b72fcca461.webp","#252e3b",512,696],"cvocean":["city-wknit-e7cfd796b3.webp","#416989",0,0],"cvridge":["city-wknit-e7cfd796b3.webp","#86a68d",256,0],"cvloft":["city-wknit-e7cfd796b3.webp","#eadeca",512,0],"cvgiant":["city-wknit-e7cfd796b3.webp","#784052",768,0],"cvcoral":["city-wknit-e7cfd796b3.webp","#e87967",0,232],"cvbreak":["city-wknit-e7cfd796b3.webp","#35383a",256,232],"cvbrass":["city-wknit-e7cfd796b3.webp","#e7a657",512,232],"cvbay":["city-wknit-e7cfd796b3.webp","#a7bdc3",768,232],"cvsugar":["city-wknit-e7cfd796b3.webp","#bca588",0,464],"cvsky":["city-wknit-e7cfd796b3.webp","#38648d",256,464],"cvclay":["city-wknit-e7cfd796b3.webp","#aa6044",512,464],"cvrockpool":["city-wknit-e7cfd796b3.webp","#2b7076",768,464],"cvhaze":["city-wknit-e7cfd796b3.webp","#977c91",0,696],"cvsnow":["city-wknit-e7cfd796b3.webp","#f5ecdf",256,696],"cvauroric":["city-wknit-e7cfd796b3.webp","#252e3b",512,696],"cvlace":["city-wdresses-c39f1d7288.webp","#385953",0,0],"cvtiers":["city-wdresses-c39f1d7288.webp","#e87967",256,0],"cvisle":["city-wdresses-c39f1d7288.webp","#bca588",512,0],"cvprim":["city-wdresses-c39f1d7288.webp","#784052",768,0],"cvcotton":["city-wdresses-c39f1d7288.webp","#f5ecdf",0,232],"cvmango":["city-wdresses-c39f1d7288.webp","#e7a657",256,232],"cvlake":["city-wdresses-c39f1d7288.webp","#253f59",512,232],"cvskylark":["city-wdresses-c39f1d7288.webp","#a7bdc3",768,232],"cviris":["city-wdresses-c39f1d7288.webp","#6e7baa",0,464],"cvdew":["city-wdresses-c39f1d7288.webp","#86a68d",256,464],"cvtoast":["city-wdresses-c39f1d7288.webp","#cfab79",512,464],"cvshale":["city-wdresses-c39f1d7288.webp","#35383a",768,464],"cvlily":["city-wdresses-c39f1d7288.webp","#6ab6b5",0,696],"cvapple":["city-wdresses-c39f1d7288.webp","#c45348",256,696],"cvnova":["city-wdresses-c39f1d7288.webp","#252e3b",512,696],"cvdenim":["city-wbottoms-c0d8fc764f.webp","#416989",0,0],"cvstrand":["city-wbottoms-c0d8fc764f.webp","#eadeca",256,0],"cvbroad":["city-wbottoms-c0d8fc764f.webp","#aa6044",512,0],"cvcurl":["city-wbottoms-c0d8fc764f.webp","#758188",768,0],"cvsalt":["city-wbottoms-c0d8fc764f.webp","#a7bdc3",0,232],"cvpetal":["city-wbottoms-c0d8fc764f.webp","#cf9184",256,232],"cvbamboo":["city-wbottoms-c0d8fc764f.webp","#868465",512,232],"cvbank":["city-wbottoms-c0d8fc764f.webp","#784052",768,232],"cvlava":["city-wbottoms-c0d8fc764f.webp","#35383a",0,464],"cvseagrass":["city-wbottoms-c0d8fc764f.webp","#86a68d",256,464],"cvcloud":["city-wbottoms-c0d8fc764f.webp","#f5ecdf",512,464],"cvdune":["city-wbottoms-c0d8fc764f.webp","#bca588",768,464],"cvwashed":["city-wbottoms-c0d8fc764f.webp","#253f59",0,696],"cvsunset":["city-wbottoms-c0d8fc764f.webp","#aa6044",256,696],"cviced":["city-wbottoms-c0d8fc764f.webp","#252e3b",512,696],"cvpuff":["city-wjackets-773db3327d.webp","#a7bdc3",0,0],"cvcropcoat":["city-wjackets-773db3327d.webp","#aa6044",256,0],"cvice":["city-wjackets-773db3327d.webp","#52634c",512,0],"cvpeach":["city-wjackets-773db3327d.webp","#cf9184",768,0],"cvsage":["city-wjackets-773db3327d.webp","#86a68d",0,232],"cvcord":["city-wjackets-773db3327d.webp","#59534c",256,232],"cvharvest":["city-wjackets-773db3327d.webp","#e7a657",512,232],"cvcedar":["city-wjackets-773db3327d.webp","#874e37",768,232],"cvwinter":["city-wjackets-773db3327d.webp","#253f59",0,464],"cvfrost":["city-wjackets-773db3327d.webp","#eadeca",256,464],"cvdive":["city-wjackets-773db3327d.webp","#416989",512,464],"cvlagoon":["city-wjackets-773db3327d.webp","#2b7076",768,464],"cvorchid":["city-wjackets-773db3327d.webp","#977c91",0,696],"cvdash":["city-wjackets-773db3327d.webp","#35383a",256,696],"cvglacier":["city-wjackets-773db3327d.webp","#252e3b",512,696],"cvtropic":["city-wswim-9ef93a5e90.webp","#e87967",0,0],"cvsuit":["city-wswim-9ef93a5e90.webp","#253f59",256,0],"cvtropicline":["city-wswim-9ef93a5e90.webp","#2b7076",512,0],"cvshade":["city-wswim-9ef93a5e90.webp","#f5ecdf",768,0],"cvsummer":["city-wswim-9ef93a5e90.webp","#e7a657",0,232],"cvcanyon":["city-wswim-9ef93a5e90.webp","#aa6044",256,232],"cvcrest":["city-wswim-9ef93a5e90.webp","#38648d",512,232],"cvsandlace":["city-wswim-9ef93a5e90.webp","#bca588",768,232],"cvcarve":["city-wswim-9ef93a5e90.webp","#2b7076",0,464],"cvnoon":["city-wswim-9ef93a5e90.webp","#35383a",256,464],"cvsurfside":["city-wswim-9ef93a5e90.webp","#a7bdc3",512,464],"cvknotted":["city-wswim-9ef93a5e90.webp","#977c91",768,464],"cvmidnight":["city-wswim-9ef93a5e90.webp","#252e3b",0,696],"cvcoralsuit":["city-wswim-9ef93a5e90.webp","#cf9184",256,696],"cvphoton":["city-wswim-9ef93a5e90.webp","#253f59",512,696],"sagecap":["city-head-96dee5586a.webp","#698277",0,0],"spraymesh":["city-head-96dee5586a.webp","#224352",256,0],"strayhat":["city-head-96dee5586a.webp","#c59d68",512,0],"watchknit":["city-head-96dee5586a.webp","#9e413c",768,0],"waxbucket":["city-head-96dee5586a.webp","#738287",0,232],"duskcrown":["city-head-96dee5586a.webp","#354568",256,232],"hempcap":["city-head-96dee5586a.webp","#9b795e",512,232],"dockfold":["city-head-96dee5586a.webp","#304446",768,232],"coralfield":["city-head-96dee5586a.webp","#c47866",0,464],"dawnmat":["city-head-96dee5586a.webp","#e6cda7",256,464],"seadial":["city-head-96dee5586a.webp","#457376",512,464],"brinycap":["city-head-96dee5586a.webp","#413e39",768,464],"foamfold":["city-head-96dee5586a.webp","#afbbb2",0,696],"panamabraid":["city-head-96dee5586a.webp","#8b7659",256,696],"nightswatch":["city-head-96dee5586a.webp","#19556f",512,696],"mossbrim":["city-head-96dee5586a.webp","#505d45",768,696],"lookingglass":["city-glasses-19e81a7029.webp","#734f38",0,0],"amberway":["city-glasses-19e81a7029.webp","#744427",256,0],"pilotblue":["city-glasses-19e81a7029.webp","#bea16b",512,0],"surfshield":["city-glasses-19e81a7029.webp","#25343a",768,0],"saltspec":["city-glasses-19e81a7029.webp","#afafa0",0,232],"sunray":["city-glasses-19e81a7029.webp","#604934",256,232],"seaglow":["city-glasses-19e81a7029.webp","#194750",512,232],"coralway":["city-glasses-19e81a7029.webp","#8a4c36",768,232],"noirjet":["city-glasses-19e81a7029.webp","#171e20",0,464],"pilotdawn":["city-glasses-19e81a7029.webp","#ac9768",256,464],"mossframe":["city-glasses-19e81a7029.webp","#3b472d",512,464],"coolclip":["city-glasses-19e81a7029.webp","#132536",768,464],"indigoray":["city-glasses-19e81a7029.webp","#36496a",0,696],"cypresslens":["city-glasses-19e81a7029.webp","#3d4d43",256,696],"eveningsky":["city-glasses-19e81a7029.webp","#343636",512,696],"blufflens":["city-glasses-19e81a7029.webp","#945848",768,696],"riptidepack":["city-bags-36b220a51d.webp","#476f67",0,0],"terrasling":["city-bags-36b220a51d.webp","#b46d4e",256,0],"seafoamroll":["city-bags-36b220a51d.webp","#7d938f",512,0],"canyonday":["city-bags-36b220a51d.webp","#9d5844",768,0],"baymicro":["city-bags-36b220a51d.webp","#cfac8c",0,232],"turtleboard":["city-bags-36b220a51d.webp","#36586b",256,232],"currentbag":["city-bags-36b220a51d.webp","#254253",512,232],"bluehike":["city-bags-36b220a51d.webp","#425d77",768,232],"basinpack":["city-bags-36b220a51d.webp","#6c765b",0,464],"spruceclip":["city-bags-36b220a51d.webp","#456454",256,464],"slatepack":["city-bags-36b220a51d.webp","#39494f",512,464],"downpack":["city-bags-36b220a51d.webp","#98a293",768,464],"midnightroll":["city-bags-36b220a51d.webp","#23344f",0,696],"duneskit":["city-bags-36b220a51d.webp","#bda17c",256,696],"aurorapack":["city-bags-36b220a51d.webp","#305968",512,696],"estuaryfin":["city-bags-36b220a51d.webp","#244443",768,696],"turtletag":["city-bags-36b220a51d.webp","#589781",0,928],"compasstag":["city-bags-36b220a51d.webp","#183c52",256,928],"shakatag":["city-bags-36b220a51d.webp","#eb9264",512,928],"longboardtag":["city-bags-36b220a51d.webp","#eb7552",768,928],"belayclip":["city-bags-36b220a51d.webp","#6b7f59",0,1160],"glowtag":["city-bags-36b220a51d.webp","#3cacc3",256,1160],"dunesandal":["city-shoes-e24032f525.webp","#956442",0,0],"tideslip":["city-shoes-e24032f525.webp","#567870",256,0],"jetshoe":["city-shoes-e24032f525.webp","#303b44",512,0],"weavesole":["city-shoes-e24032f525.webp","#b9925b",768,0],"boardstep":["city-shoes-e24032f525.webp","#d6c6a9",0,232],"clayshoe":["city-shoes-e24032f525.webp","#c37a67",256,232],"fibresandal":["city-shoes-e24032f525.webp","#547979",512,232],"tansole":["city-shoes-e24032f525.webp","#764731",768,232],"coralarch":["city-shoes-e24032f525.webp","#5e7389",0,464],"mosswalk":["city-shoes-e24032f525.webp","#4f5942",256,464],"sandshoe":["city-shoes-e24032f525.webp","#d1bc9d",512,464],"pineslip":["city-shoes-e24032f525.webp","#41515a",768,464],"coveglow":["city-shoes-e24032f525.webp","#255f78",0,696],"twillstep":["city-shoes-e24032f525.webp","#5a4942",256,696],"reefdive":["city-shoes-e24032f525.webp","#797d50",512,696],"emberstep":["city-shoes-e24032f525.webp","#88473d",768,696],"spacewalk":["city-featured-795f61efda.webp","#f2f5fa",0,0],"galaxyfit":["city-featured-795f61efda.webp","#38288d",256,0],"cliffbraid":["paws-collar-03fd9e31e2.webp","#de602c",0,0],"inletbraid":["paws-collar-03fd9e31e2.webp","#348b92",256,0],"polarbraid":["paws-collar-03fd9e31e2.webp","#8066d2",512,0],"saltsnap":["paws-collar-03fd9e31e2.webp","#838d62",768,0],"dunesnap":["paws-collar-03fd9e31e2.webp","#d99449",0,232],"tidalfoam":["paws-collar-03fd9e31e2.webp","#38bda0",256,232],"jettyfoam":["paws-collar-03fd9e31e2.webp","#364775",512,232],"glintband":["paws-collar-03fd9e31e2.webp","#1eecdc",768,232],"sunband":["paws-collar-03fd9e31e2.webp","#ff7547",0,464],"prismband":["paws-collar-03fd9e31e2.webp","#b177f2",256,464],"highpass":["paws-harness-86d15b0924.webp","#748a61",0,0],"trailmap":["paws-harness-86d15b0924.webp","#c45d27",256,0],"ridgeglow":["paws-harness-86d15b0924.webp","#42bfd4",512,0],"wharfmesh":["paws-harness-86d15b0924.webp","#3191aa",768,0],"shellmesh":["paws-harness-86d15b0924.webp","#dd827f",0,232],"airlight":["paws-harness-86d15b0924.webp","#63ebbc",256,232],"trekpack":["paws-harness-86d15b0924.webp","#907044",512,232],"baypack":["paws-harness-86d15b0924.webp","#287586",768,232],"peakpack":["paws-harness-86d15b0924.webp","#a16aea",0,464],"canallead":["paws-leash-9b829eff4c.webp","#388c89",0,0],"trailtape":["paws-leash-9b829eff4c.webp","#bb6536",256,0],"belayline":["paws-leash-9b829eff4c.webp","#d36035",512,0],"glowline":["paws-leash-9b829eff4c.webp","#58cab8",768,0],"springline":["paws-leash-9b829eff4c.webp","#4585a8",0,232],"surgespring":["paws-leash-9b829eff4c.webp","#996ce3",256,232],"pacebelt":["paws-leash-9b829eff4c.webp","#819553",512,232],"dawnbelt":["paws-leash-9b829eff4c.webp","#fe774c",768,232],"cityloop":["paws-leash-9b829eff4c.webp","#614452",0,464],"nightloop":["paws-leash-9b829eff4c.webp","#5286de",256,464],"reelwalk":["paws-leash-9b829eff4c.webp","#2a859b",512,464],"luxreel":["paws-leash-9b829eff4c.webp","#519fc9",768,464],"buoycoat":["paws-life-a77c39b45e.webp","#f37a24",0,0],"skippercoat":["paws-life-a77c39b45e.webp","#eac62d",256,0],"flotecoat":["paws-life-a77c39b45e.webp","#d84341",512,0],"safebeam":["paws-life-a77c39b45e.webp","#37cdda",768,0],"rescuegold":["paws-life-a77c39b45e.webp","#ff802a",0,232],"jetwind":["paws-apparel-25db01cfc0.webp","#448996",0,0],"peakwind":["paws-apparel-25db01cfc0.webp","#5684bb",256,0],"campquilt":["paws-apparel-25db01cfc0.webp","#c75d49",512,0],"nightquilt":["paws-apparel-25db01cfc0.webp","#815cb3",768,0],"dunefleece":["paws-apparel-25db01cfc0.webp","#b89666",0,232],"spitfleece":["paws-apparel-25db01cfc0.webp","#768d60",256,232],"stormcoat":["paws-apparel-25db01cfc0.webp","#eba432",512,232],"mistcoat":["paws-apparel-25db01cfc0.webp","#3692ad",768,232],"duneboot":["paws-boots-6519e64031.webp","#ad805d",0,0],"rockboot":["paws-boots-6519e64031.webp","#4a7487",256,0],"mudboot":["paws-boots-6519e64031.webp","#748359",512,0],"nightboot":["paws-boots-6519e64031.webp","#905cca",768,0],"glowboot":["paws-boots-6519e64031.webp","#32bdcb",0,232],"pinebed":["paws-beds-b6eefc8c43.webp","#758461",0,0],"dunebed":["paws-beds-b6eefc8c43.webp","#bd844d",256,0],"campbed":["paws-beds-b6eefc8c43.webp","#3c85a5",512,0],"glowbed":["paws-beds-b6eefc8c43.webp","#584db4",768,0],"shadetent":["paws-tents-8775bf1019.webp","#54b999",0,0],"suntent":["paws-tents-8775bf1019.webp","#d97642",256,0],"hilltent":["paws-tents-8775bf1019.webp","#689055",512,0],"moontent":["paws-tents-8775bf1019.webp","#546ad2",768,0],"foldbowl":["paws-travel-7f42c078d8.webp","#d5734e",0,0],"sipbowl":["paws-travel-7f42c078d8.webp","#398aa5",256,0],"litebowl":["paws-travel-7f42c078d8.webp","#9c60cb",512,0],"snackclip":["paws-travel-7f42c078d8.webp","#a47d51",768,0],"crispclip":["paws-travel-7f42c078d8.webp","#609687",0,232],"bagclip":["paws-travel-7f42c078d8.webp","#4f758f",256,232],"glowclip":["paws-travel-7f42c078d8.webp","#8a65db",512,232],"tossfloat":["paws-travel-7f42c078d8.webp","#f58022",768,232],"tosslight":["paws-travel-7f42c078d8.webp","#5eced8",0,464]};
const loaded39=new Map(),pending39=new Map(),waiting39=[];
let decoding39=0;
const touch691=mobile;
let generation691=0;
export function releasePreviews691(){
 if(!touch691())return;
 generation691++;
 for(const img of images33.values())img.width=img.height=0;
 images33.clear();loaded39.clear();
 for(const job of pending39.values())if(!job.boxes.some(n=>n.isConnected)){
  job.warm=false;job.stop?.()
 }
}
for(const [i,p] of coast115.entries())sheets39[p.sku]=['city-shoes-119.webp',p.color,(i%5)*256,Math.floor(i/5)*232];
for(const [i,p] of frames126.filter(p=>p.frame126).entries())sheets39[p.sku]=['city-glasses-126.webp',p.color,256*(i%4),232*Math.floor(i/4)];
function atlas39(row){
 const factory=lasts115.get(row.sku);
 if(factory&&((row.trim115&&row.trim115!==factory.trim115)||(row.sole115&&row.sole115!==factory.sole115)))return null;
 const spec=sheets39[row.sku];
 return spec&&spec[1]===row.color?.toLowerCase()&&!hasModel34(row)?spec:null
}
function pump39(){
 while(waiting39.length&&decoding39<(touch691()?1:3)){
  const job=waiting39.shift();
  if(!job.warm&&!job.boxes.some(n=>n.isConnected)){pending39.delete(job.key);job.done(null);continue}
  decoding39++;
  const image=new Image();
  image.decoding='async';image.fetchPriority=job.warm?'low':'auto';
  // The image loader can stall or settle after leaving a department.
  // Finish once and let an explicit request retry before the 3D fallback.
  let finished=false;
  const end=(ok,cancel=false)=>{
   if(finished)return;
   finished=true;clearTimeout(timer);image.onload=image.onerror=null;job.stop=null;
   if(!ok)image.removeAttribute('src');
   if(!ok&&!cancel&&!job.retried&&job.boxes.some(n=>n.isConnected)){
    job.retried=true;decoding39--;waiting39.unshift(job);pump39();return
   }
   if(ok&&job.generation===generation691){
    loaded39.set(job.key,image);
    // Keep one current sheet on a phone. HTTP caching still serves revisits.
    const limit=touch691()?1:7;
    while(loaded39.size>limit)loaded39.delete(loaded39.keys().next().value)
   }
   pending39.delete(job.key);decoding39--;job.done(ok?image:null);pump39()
  };
  const timer=setTimeout(()=>end(false),8000);
  job.stop=()=>end(false,true);
  image.onload=()=>image.decode?image.decode().then(()=>end(true),()=>end(false)):end(true);
  image.onerror=()=>end(false);
  // A browser may coalesce a same-URL retry with a stuck first request.
  const url=new URL('./previews39/'+job.key,import.meta.url);
  if(job.retried)url.searchParams.set('retry','1');
  image.src=url.href
 }
}
function request39(key,box){
 const hit=loaded39.get(key);
 if(hit){loaded39.delete(key);loaded39.set(key,hit);return Promise.resolve(hit)}
 let job=pending39.get(key);
 if(!job){
  job={key,boxes:[],warm:!box,generation:generation691};
  job.ready=new Promise(done=>{job.done=done});
  pending39.set(key,job);waiting39.push(job);
  queueMicrotask(pump39)
 }
 if(box)job.boxes.push(box);
 return job.ready
}
export function warmRack39(row){
 const spec=row&&atlas39(row);
 if(spec&&!touch691()&&!navigator.connection?.saveData&&!document.hidden&&pending39.size<2)request39(spec[0])
}
// Crop the compressed WebP in the compositor. All visible cards in a
// department reference one decoded image, without a canvas per item.
function photo692(src,spec,row){
 const pic=make('div','photo692');
 const [,color,x,y]=spec,w=src.naturalWidth,h=src.naturalHeight;
 pic.style.cssText='width:100%;aspect-ratio:256/232;pointer-events:none;background-repeat:no-repeat';
 pic.style.backgroundImage='url("'+src.src+'")';
 pic.style.backgroundSize=(w*100/256)+'% '+(h*100/232)+'%';
 pic.style.backgroundPosition=(x*100/(w-256||1))+'% '+(y*100/(h-232||1))+'%';
 pic.setAttribute('role','img');pic.setAttribute('aria-label',colorName(color)+' '+row.name);
 return pic
}
export function cards19(kit,pics){
 const pending=[];
 for(const pair of pics){
  const [row,box]=pair,spec=atlas39(row);
  if(!spec){pending.push(pair);continue}
  const dot=make('i','dyeFallback19');dot.style.background=row.color;box.replaceChildren(dot);
  request39(spec[0],box).then(src=>{
   if(!box.isConnected||dot.parentNode!==box)return;
   if(!src){dot.remove();enqueue39(kit,[pair]);return}
   if(box.closest('.catalog33,.closet111,.trade127')){
    box.replaceChildren(photo692(src,spec,row));return
   }
   const img=make('canvas','');img.width=256;img.height=232;
   const context=img.getContext('2d');
   if(!context){dot.remove();enqueue39(kit,[pair]);return}
   context.drawImage(src,spec[2],spec[3],256,232,0,0,256,232);
   img.setAttribute('aria-label',colorName(row.color)+' '+row.name);
   box.replaceChildren(img)
  })
 }
 if(pending.length)enqueue39(kit,pending)
}

// A failed sheet can wake an entire rack at once. Share one fallback studio.
const queues39=new Map();
function enqueue39(kit,pairs){
 for(const [row,host] of pairs){
  const dot=make('i','dyeFallback19');dot.style.background=row.color;host.replaceChildren(dot)
 }
 const current=queues39.get(kit);
 if(current){current.push(...pairs);return}
 const queue=pairs.slice();queues39.set(kit,queue);
 fallback39(kit,queue,()=>queues39.delete(kit))
}
function fallback39(kit,pics,finish){
 const copy=(source,box,r)=>{
  const image=make('canvas','');image.width=304;image.height=276;
  image.getContext('2d').drawImage(source,0,0);
  image.setAttribute('aria-label',colorName(r.color)+' '+r.name);
  box?.replaceChildren(image);
  return image
 };
 let renderer;const end39=()=>{try{if(!owner692)renderer?.end()}finally{finish()}};
 async function next(){
  let pair;
  while((pair=pics.shift())){
   const [r,box]=pair,src=images33.get(photoKey34(r));
   if(!box.isConnected)continue;
   if(!src)break;
   copy(src,box,r)
  }
  if(!pair||!pair[1].isConnected){end39();return}
  const [r,box]=pair;
  let obj;
  try{
   if(owner692){pics.unshift(pair);requestAnimationFrame(next);return}
   obj=product(kit,r);
   if(hasModel34(r)){
    // Full-size fitting can wait for the complete model. A single slow
    // download must not block the thumbnails further down the rack.
    const ac=new AbortController(),limit=setTimeout(()=>ac.abort(),1450);
    try{await swap34(obj,r,{signal:ac.signal})}finally{clearTimeout(limit)}
   }
   if(!box.isConnected){if(pics.length)requestAnimationFrame(next);else end39();return}
   if(owner692){pics.unshift(pair);requestAnimationFrame(next);return}
   renderer??=studio();renderer.set(obj);
   const [a,t]=angle35(r);renderer.draw(304,276,a,r.frame126?.846:r.shop==='city'&&r.slot==='hat'?.94:1.07,t);
   copy(renderer.canvas,box,r);
   // Cache detached copies only. A connected canvas retains the entire
   // old menu and its event callbacks after the player leaves the shop.
   if(!hasModel34(r)||obj.userData.model34)images33.set(photoKey34(r),copy(renderer.canvas,null,r));
   if(images33.size>(matchMedia('(pointer:coarse)').matches?24:48))images33.delete(images33.keys().next().value)
  }catch(e){console.warn('Display image',r.sku,e.message)}
  finally{if(obj){if(!owner692)renderer?.clear();dropModel34(obj);dispose(obj)}}
  if(pics.length)requestAnimationFrame(next);else end39()
 }
 requestAnimationFrame(next)
}
export function inspect19(stage,kit,p,o,getGear){
 let spin=0,zoom=1,tilt=0,frame=0,dead=false,version=0,actor=null,clean=null,buffer,stamp=0,queued;
 const label=make('span','stageMsg19','Loading…'),tray=make('div','zoom19');
 stage.append(label);
 (stage.parentElement?.querySelector('.controls122')||stage).append(tray);
 owner692?.();
 let renderer,canvas,watch,display=null,photo=null,timer=0,waiting=false;
 const pointers=new Map(),ac=new AbortController();let length=0;
 function clearModel(){
  clearTimeout(timer);display?.abort();display=null;
  actor=null;
  renderer?.clear();
  const release=clean;clean=null;release?.()
 }
 function end(){
  if(dead)return;
  dead=true;version++;
  clearTimeout(queued);cancelAnimationFrame(frame);watch?.disconnect();ac.abort();
  pointers.clear();photo?.remove();
  if(owner692===end)owner692=null;
  try{clearModel()}finally{renderer?.end()}
 }
 owner692=end;
 if(o.signal)o.signal.addEventListener('abort',end,{once:true,signal:ac.signal});
 function backup(error){
  if(dead)return;
  const token=++version;
  clearTimeout(queued);clearModel();waiting=false;
  if(canvas)canvas.hidden=true;
  tray.style.display='none';label.hidden=false;
  const spec=sheets39[p.sku];
  const msg=String(error?.message||error||'');
  label.textContent=msg.startsWith('Bring')?msg:spec?'Loading product photo…':'Preview unavailable';
  stage.dataset.ready='error';
  if(!spec)return;
  request39(spec[0],stage).then(src=>{
   if(dead||token!==version||!stage.isConnected)return;
   if(!src){label.textContent='Photo unavailable. Reopen to retry.';return}
   photo?.remove();photo=photo692(src,spec,p);
   photo.style.cssText+=';position:absolute;inset:0;margin:auto;width:auto;height:78%;max-width:96%;max-height:84%';
   const size=Math.min(stage.clientWidth*.93,stage.clientHeight*.78*256/232);
   if(size){photo.style.width=size+'px';photo.style.height=size*232/256+'px'}
   stage.prepend(photo);label.textContent='Original color · Reopen for 3D';label.style.top='3px';
   stage.dataset.ready='photo'
  })
 }
 try{
  renderer=studio();canvas=renderer.canvas;canvas.hidden=false;stage.prepend(canvas);
  canvas.addEventListener('webglcontextlost',backup,{signal:ac.signal});
 }catch(e){
  backup(e);
  // The initial dye call follows creation synchronously. Later user
  // gestures may retry without closing the product or losing the cart.
  let first=true,next;
  return {
   dye(...args){
    if(first){first=false;return}
    if(!next&&!dead){
     end();label.remove();tray.remove();
     next=inspect19(stage,kit,p,o,getGear)
    }
    next?.dye(...args)
   },
   end(){next?.end();end()}
  }
 }
 canvas.setAttribute('aria-label','Drag to turn. Pinch or use the wheel to zoom.');
 const scale=n=>{zoom=clamp(zoom*n,.64,3.3);draw()};
 function draw(){
  if(dead||!clean)return;
  try{
   if(renderer.lost())throw Error('Preview context lost');
   const dpr=Math.min(2,window.devicePixelRatio||1);
   renderer.draw(Math.round(stage.clientWidth*dpr),Math.round(stage.clientHeight*dpr),spin,zoom,tilt)
  }catch(e){backup(e)}
 }
 function reset(tryOn=false){
  spin=['back','keychain'].includes(p.slot)&&tryOn?Math.PI-.33:p.slot==='charm'?tryOn?-.52:-.22:p.shop==='paws'?tryOn?-1.03:p.slot==='harness'?-.43:-.8:p.slot==='neck'?.09:.32;zoom=(!tryOn&&p.slot==='neck')?.78:1;
  tilt=p.slot==='charm'?.055:tryOn?.09:p.slot==='harness'?.24:p.shop==='paws'||['shoes','hat'].includes(p.slot)?.39:.09;
  if(tryOn&&strapItem){spin=p.trail37==='treat'?2.35:-2.35;tilt=.03}
  if(!tryOn)[spin,tilt]=angle35(p);
  if(!tryOn&&p.shop==='city'&&p.slot==='hat')zoom=.923;
  if(!tryOn&&p.frame126)zoom=.816;
  if(p.last115){zoom=tryOn?.95:.733;if(tryOn){spin=-.7;tilt=.23}}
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
 watch=new ResizeObserver(draw);watch.observe(stage);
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
 const strapItem=p.trail37==='treat'||p.trail37==='waste';

 async function replace(row,tryOn){
  const own=++version;
  if(dead)return;
  clearModel();
  photo?.remove();photo=null;
  let release;waiting=true;
  timer=setTimeout(()=>{if(!dead&&own===version)backup(Error('Preview timeout'))},12000);
  label.hidden=false;label.style.top='';label.style.bottom='';label.textContent='Loading…';
  canvas.hidden=false;tray.style.display='';
  try{
   if(renderer.lost())throw Error('Preview context lost');
   let group,bounds,preview;
   if(tryOn&&(row.shop==='city'||strapItem)){
    const extra=strapItem?[]:p.mirror?row.extra:[row],worn=[...getGear().filter(v=>v.shop==='city')];
    for(const x of extra){
     for(let j=worn.length-1;j>=0;j--){
      const s=worn[j].slot,body=item=>twoSlotCity(item.sku)?['top','bottom']:['top','bottom','hat','shoes'];
      if((x.sku==='spacewalk'&&['back','keychain','glasses','neck'].includes(s))||
        (worn[j].sku==='spacewalk'&&['back','keychain','glasses','neck'].includes(x.slot))||
        s===x.slot||s==='set'&&body(worn[j]).includes(x.slot)||x.slot==='set'&&body(x).includes(s))worn.splice(j,1)
     }
     worn.push(x)
    }
    if(worn.some(i=>i.slot==='keychain')&&!worn.some(i=>i.slot==='back')&&!worn.some(i=>i.sku==='spacewalk'))
     worn.push({shop:'city',sku:'riptidepack',color:'#476f67',slot:'back'});
    const avatar={...o.player.avatar,wear:{...o.player.wear},city17:worn};
    // Wardrobe file reads are shared with the game. A stale consumer
    // discards its result without aborting another player's pending load.
    if(selected703(avatar)){
     clearTimeout(timer);
     timer=setTimeout(()=>{if(!dead&&own===version)label.textContent='Still loading your avatar…'},4500)
    }
    const model=await person(avatar,ac.signal,()=>!dead&&own===version);group=model.group;release=()=>dispose(group);
    if(dead||own!==version)return release();
    const gear=getGear();
    const wornBags=strapItem?[row,...gear]:gear;
    bags42(model.active703||model,wornBags);
    if(model.far70)model.models34?.then(ok=>{
     if(ok&&!dead&&own===version){
      bags42(model.active703,wornBags);model.update(0,0);draw()
     }
    });
    model.update(.02,0,0);
    const h=Math.max(model.height,model.clearance||0);// Aim at the eye line for these frames. Hat clearance and hair
    // height are intentionally excluded from the facial landmark.
    bounds=row.frame126?[model.height*.917,model.height*.179,model.height*.215]:row.last115?[h*.082,h*.228,h*.298]:row.shop==='city'&&row.slot==='hat'?[model.height*.905,model.height*.323,model.height*.334]:strapItem?[model.height*.60,model.height*.35,model.height*.4]:row.slot==='keychain'?[h*.66,h*.52,h*.39]:[h*.5,h,h*.52]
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
     const ok=await swap34(group,row,{signal:display.signal});
     if(!ok)throw Error('Item model unavailable')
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
   clearTimeout(timer);waiting=false;
   renderer.set(group,bounds);clean=release;release=null;actor=preview;label.hidden=true;
   if(buffer!==tryOn){buffer=tryOn;reset(tryOn)}
   if(own===version){draw();if(own===version)stage.dataset.ready='true'}
  }catch(e){
   release?.();if(dead||own!==version)return;
   backup(e)
  }
 }
 return {
  dye(color,tryOn=false,extra=[],zones={}){
   if(dead)return;
   clearTimeout(queued);clearTimeout(timer);version++;stage.dataset.ready='false';
   const paint=()=>replace({...p,...zones,color,extra},tryOn);
   if(clean||waiting)queued=setTimeout(paint,tryOn?130:24);else paint()
  },
  end
 }
}
