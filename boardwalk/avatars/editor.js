import * as T from '../three.js?v=18a1fb25';
import {person,dispose} from './scene703.js';
let current;
export function edit({body,avatar,city17,wear,save,light}){
 if(current)return current;
 const dlg=document.createElement('dialog'),cancel=new AbortController();
 dlg.id='bwEditor70';dlg.setAttribute('aria-labelledby','editTitle70');
 dlg.innerHTML=`<div class="edit70">
 <div class="e70-stage">
  <img alt="" draggable="false" hidden>
  <div class="e70-shadow"></div>
  <div class="e70-turn"><button aria-label="Turn left">↶</button><button aria-label="Turn right">↷</button></div>
 </div>
 <section>
  <h1 id="editTitle70">Edit Your Avatar</h1>
  <div class="e70-options">
  <fieldset><legend>Avatar</legend><div class="e70-line" data-body><button value="male">Male</button><button value="female">Female</button><button value="classic">Classic</button></div></fieldset>
  <fieldset data-hairstyle><legend>Hair</legend><div class="e70-line" data-hair><button value="0">Original</button><button value="1">Longer</button></div></fieldset>
  <label class="e70-slider">Shoulders <output></output><input type="range" min="-100" step="1" max="100" aria-label="Shoulders"></label>
  <p class="e70-help"></p></div>
  <div class="e70-actions"><span role="status" aria-live="polite"></span>
   <div class="e70-line"><button data-close>Cancel</button><button data-save>Save Avatar</button></div>
  </div>
 </section></div>`;
 const $=s=>dlg.querySelector(s),buttons=Array.from(dlg.querySelectorAll('button'));
 const stage=$('.e70-stage'),img=$('img'),status=$('[role=status]'),slider=$('input'),apply=$('[data-save]');
 const spec=avatar.island70,looks={male:{hair:0,shoulders:0},female:{hair:0,shoulders:0},classic:{hair:0,shoulders:0}};
 if(spec&&looks[spec.body])Object.assign(looks[spec.body],spec);
 let active=body||spec?.body||'classic',actor,renderer,cam,scene,spin=0,seq=0,frame,last=0,down,resolve,saving=false,finished=false;
 current=new Promise(done=>resolve=done);
 const end=result=>{
  if(finished)return;
  finished=true;seq++;cancel.abort();cancelAnimationFrame(frame);observer.disconnect();
  if(actor)dispose(actor.group);
  if(renderer){renderer.dispose();renderer.forceContextLoss()}
  dlg.close();dlg.remove();current=null;resolve(result)
 };
 function turn(v){spin+=v;draw()}
 function draw(){
  if(!actor||!renderer||finished)return;
  actor.group.rotation.y=spin;renderer.render(scene,cam)
 }
 function size(){
  if(!renderer||!actor)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const d=Math.min(light?1.1:1.7,devicePixelRatio||1,Math.sqrt(870000/(w*h)));
  renderer.setSize(w*d,h*d,false);
  const height=Math.max(actor.clearance||0,actor.height),fov=26;
  cam.aspect=w/h;cam.updateProjectionMatrix();
  const dist=Math.max(height*1.14,1.26/cam.aspect)/(2*Math.tan(fov*Math.PI/360));
  cam.position.set(0,height*.54,dist);cam.lookAt(0,height*.50,0);draw()
 }
 function animate(t){
  if(finished)return;
  frame=requestAnimationFrame(animate);
  if(actor&&!document.hidden&&t-last>(light?66:33)){actor.update(Math.min(.09,(t-last)/1000),0);draw();last=t}
 }
 const observer=new ResizeObserver(size);
 function showFallback(){
  if(finished)return;
  if(renderer)renderer.domElement.hidden=true;
  img.hidden=active==='classic';status.textContent='Preview unavailable. Your saved items are safe.';
 }
 async function load(){
  const token=++seq,classic=active==='classic',o=looks[active];
  if(actor){dispose(actor.group);actor=null}
  if(renderer)renderer.domElement.hidden=true;
  img.hidden=classic;if(!classic)img.src=new URL('./'+active+'/portrait.webp',import.meta.url);
  slider.value=o.shoulders;$('output').textContent=o.shoulders;
  $('[data-hairstyle]').hidden=$('.e70-slider').hidden=classic;
  $('.e70-help').textContent=classic?'Keep wearing all your saved clothes. Edit your Classic look in My Character.':'Your original outfit stays saved with Classic. Gear marked “Coming soon for this avatar” stays in your inventory.';
  for(const b of buttons)if(b.value)b.setAttribute('aria-pressed',String(b.closest('[data-hair]')?+b.value===o.hair:b.value===active));
  status.textContent='Loading preview…';
  const look={...avatar,wear,city17};
  delete look.island70;
  if(!classic)look.island70={...o,body:active};
  try{
   const next=await person({...look,light70:light},cancel.signal,()=>!finished&&token===seq);
   if(token!==seq){dispose(next.group);return}
   actor=next;
   if(!renderer){
    renderer=new T.WebGLRenderer({alpha:true,antialias:!light,powerPreference:'low-power'});
    const canvas=renderer.domElement;canvas.setAttribute('aria-label','Avatar preview. Drag to turn.');
    canvas.addEventListener('webglcontextlost',showFallback);
    stage.prepend(canvas);
    scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,.01,30);
    scene.add(new T.HemisphereLight(0xfffffa,0xffe7d5,1.72));
    for(const [c,w,p] of [[0xfff0d7,2.05,[-3,4,3.6]],[0xbddaff,1.64,[3,2,-2]],[0xf6ffff,.56,[1,1,2]]]){
     const lamp=new T.DirectionalLight(c,w);lamp.position.set(...p);scene.add(lamp)
    }
    observer.observe(stage);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate)
   }
   scene.add(actor.group);actor.update(.01,0);size();
   if(next.far70)next.models34?.then(ok=>{if(ok&&token===seq&&!finished&&actor===next)draw()});
   renderer.domElement.hidden=false;img.hidden=true;
   if(!saving)status.textContent=''
  }catch{if(seq===token)showFallback()}
 }
 document.body.append(dlg);dlg.showModal();
 dlg.oncancel=e=>{e.preventDefault();if(!saving)end(false)};
 $('[data-close]').onclick=()=>{if(!saving)end(false)};
 apply.onclick=async()=>{
  if(saving)return;
  saving=true;dlg.inert=true;status.textContent='Saving…';
  try{await save({...looks[active],body:active});end(true)}
  catch{saving=false;dlg.inert=false;status.textContent='Couldn’t save. Check your connection and try again.'}
 };
 for(const b of dlg.querySelectorAll('[data-body] button'))b.onclick=()=>{if(b.value!==active){active=b.value;load()}};
 for(const b of dlg.querySelectorAll('[data-hair] button'))b.onclick=()=>{if(+b.value!==looks[active].hair){looks[active].hair=+b.value;load()}};
 slider.oninput=()=>{looks[active].shoulders=+slider.value;$('output').textContent=slider.value;actor?.setShoulders?.(+slider.value);draw()};
 const turnButtons=dlg.querySelectorAll('.e70-turn button');
 turnButtons.forEach((b,i)=>b.onclick=()=>turn(i?-.6:.6));
 stage.onpointerdown=e=>{if(!e.target.closest('button')){down=e.clientX;stage.setPointerCapture(e.pointerId)}};
 stage.onpointermove=e=>{if(down!=null){turn((e.clientX-down)*.014);down=e.clientX}};
 stage.onlostpointercapture=()=>down=null;
 let prev=0;
 function gamepad(){
  if(finished)return;
  requestAnimationFrame(gamepad);
  const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);if(!pad)return;
  const index=[0,1,12,13,14,15].find(i=>pad.buttons[i]?.pressed);
  if(index==null){prev=-1;return}
  if(prev===index||saving)return;
  prev=index;
  if(index===1)return end(false);
  if(index===0)return document.activeElement?.click();
  const dir=index===13||index===15?1:-1;
  if(document.activeElement===slider&&index>=14){slider.value=+slider.value+dir*5;slider.oninput();return}
  const opts=[...dlg.querySelectorAll('button,input')].filter(x=>x.offsetHeight);
  opts[(opts.indexOf(document.activeElement)+opts.length+dir)%opts.length]?.focus()
 }
 load();$('[data-body] [aria-pressed=true]')?.focus();requestAnimationFrame(gamepad);
 return current
}
