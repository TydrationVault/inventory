import * as T from '../three.js?v=18a1fb25';
import {person,dispose} from './scene703.js';
import {builds} from './builds.js';
const dimensions=['build','muscle','height','shoulders','chest','arms','waist','hips','legs'];
const face=[
 ['faceShape','Face shape','Rounder','Longer'],
 ['jaw','Jaw width','Narrower','Wider'],
 ['cheeks','Cheek fullness','Slimmer','Fuller'],
 ['nose','Nose projection','Closer to face','Farther out'],
 ['eyes','Eye spacing','Closer together','Farther apart'],
 ['eyebrows','Eyebrow height','Lower','Higher'],
 ['lips','Mouth width','Narrower','Wider'],
 ['ears','Ear position','Closer to head','Farther out']
];
const colors=[
 ['skinColor','Skin','#db9c78'],['hairColor','Hair','#51332a'],['browColor','Eyebrows','#4d3028'],
 ['beardColor','Beard','#4a3129'],['eyeColor','Eyes','#574337']
];
const limits={build:['Slim','Full'],muscle:['Soft','Strong'],height:['Shorter','Taller']};
const label=k=>k[0].toUpperCase()+k.slice(1);
const title=(key,n)=>key==='height'?Math.round(100+.15*n)+'%':String(n);
function slider(key,name,[low,high]=[]){
 const ends=low?`<span class="e70-bounds" id="bounds70-${key}"><span>${low}</span><span>${high}</span></span>`:'';
 return `<label class="e70-slider">${name} <output></output><input data-key="${key}" type="range" min="-100" step="1" max="100" aria-label="${name}"${low?' aria-describedby="bounds70-'+key+'"':''}>${ends}</label>`
}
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
  <div class="e70-line" data-body aria-label="Avatar"><button value="male">Male</button><button value="female">Female</button><button value="classic">Classic</button></div>
  <div class="e70-line" data-tabs role="group" aria-label="Appearance"><button data-tab="build">Build</button><button data-tab="face">Face</button><button data-tab="hair">Hair</button><button data-tab="colors">Colors</button></div>
  <div class="e70-options">
   <div data-panel="build">
    <div class="e70-presets">${builds.map((b,i)=>`<button data-build="${i}">${b.name}</button>`).join('')}</div>
    ${dimensions.map((key,i)=>(i===3?'<h2>Fine-tune</h2>':'')+slider(key,label(key),limits[key])).join('')}
   </div>
   <div data-panel="face" hidden>
    ${face.map(([key,name,low,high])=>slider(key,name,[low,high])).join('')}
   </div>
   <div data-panel="hair" hidden><h2>Hairstyle</h2><div class="e70-line" data-hair><button value="0">Original</button><button value="1">Longer</button></div></div>
   <div data-panel="colors" hidden>
    ${colors.map(([k,name])=>`<div data-color="${k}"><label>${name}<input type="color" aria-label="${name} color"></label><button>Original</button></div>`).join('')}
   </div>
   <p class="e70-help"></p>
  </div>
  <div class="e70-actions"><div class="e70-message"><span role="status" aria-live="polite"></span><button data-retry hidden>Retry</button></div>
   <div class="e70-line"><button data-close>Cancel</button><button data-reset>Reset</button><button data-save>Save Avatar</button></div>
  </div>
 </section></div>`;
 const $=s=>dlg.querySelector(s),all=s=>[...dlg.querySelectorAll(s)];
 const stage=$('.e70-stage'),img=$('img'),status=$('[role=status]'),retry=$('[data-retry]'),apply=$('[data-save]');
 const fresh=()=>({hair:0,...Object.fromEntries([...dimensions,...face.map(([key])=>key)].map(k=>[k,0]))});
 const spec=avatar.island70,looks={male:fresh(),female:fresh(),classic:{}};
 let tab='build',pending,watch,restart,dirty=0;
 if(spec&&looks[spec.body])Object.assign(looks[spec.body],spec);
 let active=body||spec?.body||'classic',actor,renderer,cam,scene,spin=0,seq=0,frame,settle,last=0,down,resolve,saving=false,finished=false;
 current=new Promise(done=>resolve=done);
 const end=result=>{
  if(finished)return;
  finished=true;seq++;pending?.abort();clearTimeout(watch);clearTimeout(restart);cancelAnimationFrame(dirty);cancel.abort();cancelAnimationFrame(frame);clearTimeout(settle);observer.disconnect();
  if(actor)dispose(actor.group);
  if(renderer){renderer.dispose();renderer.forceContextLoss()}
  dlg.close();dlg.remove();current=null;resolve(result)
 };
 function turn(v){spin+=v;draw()}
 function draw(){
  if(!actor||!renderer||finished)return;
  actor.group.rotation.y=spin;renderer.render(scene,cam);
  // WebKit may present the previous buffer after an isolated static draw.
  // With reduced motion, present the same pose again once the compositor has settled.
  if(!frame){
   clearTimeout(settle);
   settle=setTimeout(()=>{if(!finished&&actor&&renderer)renderer.render(scene,cam)},100)
  }
 }
 function size(){
  if(!renderer||!actor)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const d=Math.min(light?1.1:1.7,devicePixelRatio||1,Math.sqrt(870000/(w*h)));
  renderer.setSize(w*d,h*d,false);
  const height=active==='classic'?Math.max(actor.clearance||0,actor.height):active==='female'?1.99:2.11,fov=26;
  cam.aspect=w/h;cam.updateProjectionMatrix();
  const close=(tab==='face'||tab==='colors')&&active!=='classic',focus=close?actor.height*.881:height*.49;
  const dist=Math.max(close?.66:height*1.13,(close?.62:1.26)/cam.aspect)/(2*Math.tan(fov*Math.PI/360));
  cam.position.set(0,focus+(close?.008:.052),dist);cam.lookAt(0,focus,0);draw()
 }
 function animate(t){
  if(finished)return;
  frame=requestAnimationFrame(animate);
  if(actor&&!document.hidden&&t-last>(light?66:33)){actor.update(Math.min(.09,(t-last)/1000),0);draw();last=t}
 }
 const observer=new ResizeObserver(size);
 function selectTab(key){
  tab=key;
  for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
  for(const panel of all('[data-panel]'))panel.hidden=panel.dataset.panel!==tab||active==='classic';
  $('.e70-options').scrollTop=0;size()
 }
 function sync(){
  const o=looks[active],classic=active==='classic';
  for(const b of all('[data-body] button'))b.setAttribute('aria-pressed',String(b.value===active));
  for(const b of all('[data-hair] button'))b.setAttribute('aria-pressed',String(+b.value===o.hair));
  $('[data-tabs]').hidden=$('[data-reset]').hidden=classic;
  for(const b of all('[data-build]')){
   const preset=builds[b.dataset.build];
   b.setAttribute('aria-pressed',String(dimensions.every(k=>k==='height'||o[k]===preset[k])))
  }
  for(const s of all('[data-key]')){
   const k=s.dataset.key;s.value=o[k]||0;
   s.parentNode.querySelector('output').textContent=title(k,+s.value)
  }
  for(const [key,,base] of colors){
   const row=$('[data-color="'+key+'"]');row.hidden=key==='beardColor'&&active==='female';
   row.querySelector('input').value=o[key]||base;
   row.querySelector('button').disabled=!o[key]
  }
  $('.e70-help').textContent=classic?'Your saved Classic outfit is safe. Change it in My Character.':'Your saved outfit stays available on Classic.';
 }
 function refresh(){
  sync();
  if(dirty)return;
  dirty=requestAnimationFrame(()=>{
   dirty=0;
   if(finished||active==='classic'||!actor)return;
   actor.setBody?.(looks[active]);draw()
  })
 }
 function showFallback(){
  if(finished)return;
  if(renderer)renderer.domElement.hidden=true;
  img.hidden=active==='classic';retry.hidden=false;
  status.textContent='Preview unavailable. Your saved items are safe.'
 }
 async function load(again=false){
  const token=++seq,classic=active==='classic',o=looks[active];
  clearTimeout(watch);clearTimeout(restart);pending?.abort();pending=new AbortController();
  if(actor){dispose(actor.group);actor=null}
  if(renderer)renderer.domElement.hidden=true;
  img.hidden=classic;if(!classic)img.src=new URL('./'+active+'/portrait.webp',import.meta.url);
  sync();selectTab(tab);retry.hidden=!again;
  status.textContent=again?'Retrying preview…':'Loading preview…';
  const same=()=>!finished&&token===seq;
  const look={...avatar,wear,city17,edit705:true,light70:light};
  delete look.island70;
  if(!classic)look.island70={...o,body:active};
  watch=setTimeout(()=>{
   if(!same()||actor)return;
   retry.hidden=false;status.textContent='Still loading. Retrying automatically.';
   if(classic)pending.abort()
  },6500);
  try{
   const next=await person(look,pending.signal,same);
   if(!same()){dispose(next.group);return}
   clearTimeout(watch);retry.hidden=true;
   actor=next;
   if(!classic)actor.setBody?.(o);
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
  }catch(error){
   if(!same())return;
   clearTimeout(watch);
   if(error?.name!=='AbortError')console.warn('[Boardwalk] preview retry',active,error?.message);
   showFallback();
   if(!actor)restart=setTimeout(()=>{if(same()&&!saving)load(true)},1600)
  }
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
 retry.onclick=()=>load();
 for(const b of all('[data-tab]'))b.onclick=()=>selectTab(b.dataset.tab);
 for(const b of all('[data-build]'))b.onclick=()=>{
  const o=looks[active],preset=builds[b.dataset.build];
  for(const key of dimensions)if(key!=='height')o[key]=preset[key];
  refresh()
 };
 for(const s of all('[data-key]'))s.oninput=()=>{looks[active][s.dataset.key]=+s.value;refresh()};
 for(const row of all('[data-color]')){
  const inp=row.querySelector('input'),k=row.dataset.color;
  inp.oninput=()=>{looks[active][k]=inp.value;refresh()};
  row.querySelector('button').onclick=()=>{delete looks[active][k];refresh()}
 }
 $('[data-reset]').onclick=()=>{looks[active]=fresh();spin=0;load()};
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
  const slider=document.activeElement;
  if(slider?.type==='range'&&index>=14){slider.value=+slider.value+dir*5;slider.oninput();return}
  const opts=[...dlg.querySelectorAll('button,input')].filter(x=>x.offsetHeight&&!x.disabled);
  opts[(opts.indexOf(document.activeElement)+opts.length+dir)%opts.length]?.focus()
 }
 load();$('[data-body] [aria-pressed=true]')?.focus();requestAnimationFrame(gamepad);
 return current
}
