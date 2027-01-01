import {colorSource,dropper} from '../dropper.js';
import * as T from '../three.js?v=18a1fb25';
import {person,dispose} from './scene703.js';
import {quiet,warmPreview} from './warm.js';
import {builds} from './builds.js';
import {detailKeys} from './skin-detail.js';
const dimensions=['build','muscle','height','shoulders','chest','arms','waist','hips','glutes','legs'];
const face=[
 ['faceShape','Face shape','Rounder','Longer'],
 ['forehead','Forehead','Sloped','Upright'],
 ['jaw','Jaw width','Narrower','Wider'],
 ['jawAngle','Jaw angle','Tapered','Square'],
 ['chin','Chin','Receding','Prominent'],
 ['cheeks','Cheek fullness','Slimmer','Fuller'],
 ['cheekbones','Cheekbones','Soft','Defined'],
 ['eyeShape','Eye shape','Almond','Round'],
 ['eyeSize','Eye size','Smaller','Larger'],
 ['eyes','Eye spacing','Closer together','Farther apart'],
 ['eyeAngle','Eye angle','Lower corners','Higher corners'],
 ['eyelids','Eyelids','Lower','Raised'],
 ['eyebrows','Eyebrow height','Lower','Higher'],
 ['browShape','Brow shape','Straight','Arched'],
 ['browThickness','Brow thickness','Fine','Thick'],
 ['nose','Nose projection','Closer to face','Farther out'],
 ['noseTip','Nose tip','Downturned','Upturned'],
 ['noseWidth','Nose width','Narrower','Wider'],
 ['noseLength','Nose length','Shorter','Longer'],
 ['noseBridge','Nose bridge','Lower','Higher'],
 ['lips','Mouth width','Narrower','Wider'],
 ['lipShape','Lip shape','Rounded','Defined bow'],
 ['lipSize','Lip size','Thinner','Fuller'],
 ['earSize','Ear size','Smaller','Larger'],
 ['earProjection','Ear projection','Closer to head','Farther out'],
 ['earHeight','Ear height','Lower','Higher'],
 ['earAngle','Ear angle','Tilt back','Tilt forward']
];
const earTypes=['default','attached','detached','rounded','pointed'];
const facialStyles=[
 ['beard','Original'],['none','Clean shave'],['stubble','Stubble'],['mustache','Mustache'],
 ['goatee','Goatee'],['soulpatch','Soul patch'],['circle','Circle beard'],['chinstrap','Chin strap'],
 ['sideburns','Sideburns'],['trimmed','Trimmed']
];
const colors=[
 ['skinColor','Skin','#db9c78'],['hairColor','Hair','#51332a'],['browColor','Eyebrows','#4d3028'],
 ['beardColor','Beard','#4a3129'],['eyeColor','Eyes','#574337']
];
const limits={glutes:['Less round','More round'],build:['Slim','Full'],muscle:['Soft','Strong'],height:["4'0\"","6'5\""]};
const label=k=>k==='glutes'?'Glute size':k[0].toUpperCase()+k.slice(1);
const heightInches=(body,o)=>o.stature??(body==='female'?1.70:1.80)*(1+(o.height||0)*.0015)/.0254;
const title=(key,n)=>key==='height'?`${Math.floor(n/12)}'${n%12}"`:String(n);
const skinTones=['#ffe3cf','#f8d2b0','#efc095','#e2aa7d','#cf9366','#b97a4e','#9c623b','#7d4a2b','#5e3520','#46271a'];
const hairTones=['#141010','#2b1d16','#4a2e1d','#6e4426','#9a6532','#c79a5b','#e5c98e','#f3e6c3','#a8341f','#d8d8de','#8f8f99','#ff6fb5','#3e8bff','#2fbf8a','#9b5cff','#ff8a1e'];
const eyeTones=['#4a3020','#7b5a2a','#2b6cb0','#62b6ff','#2f855a','#8e9aa8','#1a1a1a','#9b5cff'];
// The thumbnails come from the actual game meshes, including the two hair fits.
const tabs=[
 ['build','Body',1],['face','Face',7],['eyes','Eyes',8],['nose','Nose',9],
 ['mouth','Mouth',10],['ears','Ears',11],['hair','Hair',12],['beard','Facial Hair',14],
 ['skin','Skin',15],['colors','Colors',19]
];
const feature={
 faceShape:7,forehead:7,jaw:16,jawAngle:16,chin:16,cheeks:17,cheekbones:17,
 eyeShape:8,eyeSize:8,eyes:8,eyeAngle:8,eyelids:8,eyebrows:18,browShape:18,browThickness:18,
 nose:9,noseTip:9,noseWidth:9,noseLength:9,noseBridge:9,
 lips:10,lipShape:10,lipSize:10,
 earSize:11,earProjection:11,earHeight:11,earAngle:11
};
const sections={
 face:['faceShape','forehead','jaw','jawAngle','chin','cheeks','cheekbones'],
 eyes:['eyeShape','eyeSize','eyes','eyeAngle','eyelids','eyebrows','browShape','browThickness'],
 nose:['nose','noseTip','noseWidth','noseLength','noseBridge'],
 mouth:['lips','lipShape','lipSize'],
 ears:['earSize','earProjection','earHeight','earAngle']
};
const colorsIn={eyes:['eyeColor','browColor'],hair:['hairColor'],beard:['beardColor'],skin:['skinColor']};
const picture=i=>`<span class="e70-picture" aria-hidden="true" style="background-position:${(i%5)*25}% ${Math.floor(i/5)*100/3}%"></span>`;
const chips=key=>(key==='skinColor'?skinTones:key==='eyeColor'?eyeTones:hairTones).map(hex=>
 `<button data-tone="${hex}" style="--tone:${hex}" aria-label="${hex}" title="${hex}"></button>`).join('');
const pick=values=>values[Math.floor(Math.random()*values.length)];
function randomLook(body,look){
 // Preserve each player's chosen stature, including pre-7.0.25 percentage heights.
 const next={...look},preset=pick(builds);
 for(const k of dimensions)if(k!=='height')next[k]=preset[k];
 for(const [k] of face)next[k]=Math.round((Math.random()+Math.random()-1)*85);
 next.earType=pick(earTypes);
 next.hair=pick([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]);
 next.skinColor=pick(skinTones);next.eyeColor=pick(eyeTones);
 next.browColor=next.hairColor=pick(hairTones.slice(0,11));
 if(body==='male'){
  next.beardColor=next.hairColor;
  next.facial=pick(facialStyles)[0]
 }
 return next
}
function cameraStick(axes,setting,start=2){
 const x=axes?.[start]??0,y=axes?.[start+1]??0,n=Math.hypot(x,y);
 const d=Number.isFinite(setting)?Math.min(40,Math.max(0,setting))/100:.16;
 if(!Number.isFinite(n)||n<=d+1e-7)return [0,0];
 const scale=Math.min(1,(n-d)/(1-d))/n;
 return [x*scale,y*scale]
}
function slider(key,name,[low,high]=[]){
 const ends=low?`<span class="e70-bounds" id="bounds70-${key}"><span>${low}</span><span>${high}</span></span>`:'';
 return `<label class="e70-slider">${name} <output></output><input data-key="${key}" type="range" min="${key==='height'?48:detailKeys.includes(key)?0:-100}" step="1" max="${key==='height'?77:100}" aria-label="${name}"${low?' aria-describedby="bounds70-'+key+'"':''}>${ends}</label>`
}
let current;
export function edit({body,avatar,city17,wear,save,light,deadzone,autoSave117=false,signup=false,signupOther,islandOnly=false,intro}){
 if(current)return current;
 const island=signup||islandOnly;
 if(island){
  // A missing match is recoverable in the shell. Never silently pick a different look.
  if(!['male','female'].includes(body))body=avatar?.island70?.body;
  if(!['male','female'].includes(body))return Promise.resolve(false)
 }
 const dlg=document.createElement('dialog'),cancel=new AbortController();
 dlg.id='bwEditor70';dlg.setAttribute('aria-labelledby','editTitle70');dlg.setAttribute('aria-modal','true');
 dlg.innerHTML=`<div class="edit70">
 <div class="e70-stage">
  <img alt="" draggable="false" hidden>
  <div class="e70-shadow"></div>
  <div class="e70-rule" aria-hidden="true" hidden>
   ${Array.from({length:13},(_,i)=>`<span style="bottom:${i*600/77}%">${i%2?'':i/2+'′'}</span>`).join('')}
   <i></i>
  </div>
  <div class="e70-zoom" hidden>
   <button data-zoom="in" aria-label="Zoom in" title="Zoom in (RT)">+</button>
   <button data-zoom="out" aria-label="Zoom out" title="Zoom out (LT)">−</button>
   <button data-zoom="fit" aria-label="Reset view" title="Reset view"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3"/></svg></button>
  </div>
  <div class="e70-turn"><button aria-label="Turn left">↶</button><button aria-label="Turn right">↷</button></div>
 </div>
 <section>
  <div class="e70-title">
   <h1 id="editTitle70">Edit Your Avatar</h1>
   <div class="e70-tools" data-tools>
    <button data-undo disabled title="Undo the last edit" aria-keyshortcuts="Control+Z Meta+Z"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12h-4"/></svg>Undo</button>
    <button data-random title="Try another look"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-4-4 4 4-4 4"/></svg>Randomize</button>
   </div>
  </div>
  <div class="e70-line" data-body aria-label="Avatar"><button value="male">Male</button><button value="female">Female</button><button value="classic">Classic</button></div>
  <div class="e70-nav">
   <button data-step="-1" aria-label="Previous feature">‹</button>
   <div data-tabs role="group" aria-label="Appearance">
    ${tabs.map(([key,name,n])=>`<button data-tab="${key}">${picture(n)}<span>${name}</span></button>`).join('')}
   </div>
   <button data-step="1" aria-label="Next feature">›</button>
  </div>
  <div class="e70-options">
   <div data-panel="build">
    <div class="e70-presets">${builds.map((b,i)=>`<button data-build="${i}">${picture(i)}${b.name}</button>`).join('')}</div>
    ${dimensions.map((key,i)=>(i===3?'<h2>Fine-tune</h2>':'')+slider(key,label(key),limits[key])).join('')}
    <h2 id="voiceTitle70" style="line-height:1.2;margin-bottom:3px">Character voice</h2>
    <div class="e70-line" role="group" aria-labelledby="voiceTitle70">
     <button data-voice="auto">Match body</button><button data-voice="male">Male</button><button data-voice="female">Female</button>
    </div>
   </div>
   ${Object.entries(sections).map(([panel,keys])=>`<div data-panel="${panel}" hidden>${panel==='ears'?`<div class="e70-presets" role="group" aria-label="Ear type" style="grid-template-columns:repeat(auto-fit,minmax(min(86px,100%),1fr))">
    ${earTypes.map((type,i)=>`<button data-ear="${type}"><span class="e70-picture" aria-hidden="true" style="background-size:500% 100%;background-position:${25*i}% 50%"></span>${label(type)}</button>`).join('')}
   </div>`:''}${keys.map(key=>{
    const [,name,low,high]=face.find(([k])=>key===k);
    return `<div class="e70-feature">${picture(feature[key])}${slider(key,name,[low,high])}</div>`
   }).join('')}</div>`).join('')}
   <div data-panel="hair" hidden><div class="e70-presets" data-hair style="grid-template-columns:repeat(auto-fit,minmax(min(100px,100%),1fr));grid-auto-rows:min-content"><button value="0">${picture(12)}Original</button><button value="1">${picture(13)}Longer</button>${[2,3,4,5,6,7,8,9,10,11,12,13,14].map(i=>`<button value="${i}"><span class="e70-picture" aria-hidden="true" style="background-size:cover;background-position:center"></span><span data-cut style='white-space:normal;text-wrap:balance;line-height:1.1'></span></button>`).join('')}</div></div>
   <div data-panel="beard" hidden>
    <div class="e70-presets" role="group" aria-label="Facial hair style" style="grid-template-columns:repeat(auto-fit,minmax(min(96px,100%),1fr))">
     ${facialStyles.map(([key,title],i)=>`<button data-facial="${key}"><span class="e70-picture" aria-hidden="true" style="background-size:${100*facialStyles.length}% 100%;background-position:${i*100/(facialStyles.length-1)}% 50%"></span>${title}</button>`).join('')}
    </div>
   </div>
   <div data-panel="skin" hidden>
    ${detailKeys.map((key,i)=>`<div class="e70-feature e70-detail"><span class="e70-picture" aria-hidden="true" style="background-position:${i*50}% 50%"></span>${slider(key,label(key))}</div>`).join('')}
   </div>
   <div data-panel="colors" hidden>
    ${colors.map(([k,name])=>`<div data-color="${k}"><label>${name}<input type="color" aria-label="${name} color"></label><button data-picker aria-label="Pick ${name} color from screen">Pick</button><button data-original>Original</button><div class="e70-shades" role="group" aria-label="${name} swatches">${chips(k)}</div></div>`).join('')}
   </div>
   <p class="e70-help"></p>
  </div>
  <div class="e70-actions"><div class="e70-message"><span role="status" aria-live="polite"></span><button data-retry hidden>Retry</button></div>
   <div class="e70-line"><button data-close>Cancel</button><button data-reset>Reset</button><button data-save>Save Avatar</button></div>
  </div>
 </section></div>`;
 const $=s=>dlg.querySelector(s),all=s=>[...dlg.querySelectorAll(s)];
 const stage=$('.e70-stage'),img=$('img'),status=$('[role=status]'),retry=$('[data-retry]'),apply=$('[data-save]');
 // A zero here explicitly clears this detail. Older editors omit these fields.
 const fresh=()=>({hair:0,earType:'default',voice22:'auto',...Object.fromEntries([...dimensions,...face.map(([key])=>key),...detailKeys].map(k=>[k,0]))});
 if(island){
  $('[data-body] [value=classic]').remove();
  if(signup)apply.textContent='Use this look'
 }
 // The voice is shared with Classic and stored on the profile avatar, outside island70.
 const voice22=['male','female'].includes(avatar.voice22)?avatar.voice22:'auto';
 const spec=avatar.island70,looks={male:{...fresh(),facial:'beard',voice22},female:{...fresh(),voice22},classic:{}};
 const history={male:[],female:[]},undo=$('[data-undo]');
 let editing=null;
 let tab='build',pending,watch,restart,dirty=0;
 if(island&&signupOther&&['male','female'].includes(signupOther.body)&&signupOther.body!==spec?.body){
  Object.assign(looks[signupOther.body],signupOther)
 }
 if(spec&&looks[spec.body])Object.assign(looks[spec.body],spec);
 let active=body||spec?.body||'classic',actor,renderer,cam,scene,spin=0,seq=0,frame,settle,last=0,resolve,saving=false,finished=false;
 const pointers=new Map(),zoomBar=$('.e70-zoom'),shadow=$('.e70-shadow');
 const rule=$('.e70-rule'),heightInput=$('[data-key=height]');
 let span=0,centre=0,manual=false,measuring=false,previousSpin;
 let pair;
 // An emergency body can render without any gear. During a returner's
 // preview keep the portrait and loading notice until equipped layers
 // are really attached. The world loader retains its independent fallback.
 const pack=intro&&city17?.find(item=>item.slot==='back')?.sku;
 const tag=intro&&city17?.find(item=>item.slot==='keychain')?.sku;
 const cape=intro&&wear?.back;
 const requiresLayers=!!(pack||tag||cape);
 function hasLayers(model){
  if(!requiresLayers)return true;
  const group=model.group;
  if(cape&&!group.getObjectByName(cape))return false;
  if(pack||tag){
   let bagReady=!pack,tagReady=!tag;
   group.traverseVisible(o=>{
    if(pack&&o.userData.sku===pack)bagReady=true;
    if(tag&&o.userData.sku===tag)tagReady=true
   });
   if(!bagReady||!tagReady)return false
  }
  return true
 }
 async function readyLayers(model,signal){
  while(!signal.aborted&&!finished){
   if(hasLayers(model))return true;
   await new Promise(wake=>setTimeout(wake,120))
  }
  return false
 }
 function single(){
  if(!pair)return;
  pair.close();pair=null;
  if(actor){actor.group.position.x=0;view()}
 }
 const earSpin=()=>active==='female'?-.31:-.715;
 function earFocus(){
  // Rotate around the more visible ear while close, easing back to a
  // centred view when the camera turns away or the player zooms out.
  if(tab!=='ears'||active==='classic')return;
  const factor=manual?1:(actor.active703||actor).group.userData.headFit||1;
  const yaw=earSpin(),f=active==='female',unit=actor.height*factor/(f?1.70:1.80);
  const w=Math.min(1,Math.max(0,(.28-span)/.15))*Math.max(0,Math.cos(spin-yaw));
  const x=f?.084:.076,z=f?.002:-.018;
  cam.position.x=w*unit*(x*Math.cos(spin)+z*Math.sin(spin));
  cam.position.z=actor.height*factor*span/(2*Math.tan(cam.fov*Math.PI/360))+w*unit*(z*Math.cos(spin)-x*Math.sin(spin))
 }
 current=new Promise(done=>resolve=done);
 const end=result=>{
  if(finished)return;
  clearTimeout(clock117);document.removeEventListener('visibilitychange',hidden117);finished=true;seq++;pair?.close();pending?.abort();clearTimeout(watch);clearTimeout(restart);cancelAnimationFrame(dirty);clearTimeout(settleShape);cancel.abort();cancelAnimationFrame(frame);clearTimeout(settle);observer.disconnect();featureObserver.disconnect();
  if(actor)dispose(actor.group);
  if(renderer){renderer.dispose();renderer.forceContextLoss()}
  dlg.close();dlg.remove();current=null;resolve(result)
 };
 function turn(v){spin+=v;draw()}
 function draw(){
  if(!actor||!renderer||finished)return;
  if(!pair){actor.group.rotation.y=spin;earFocus()}
  renderer.render(scene,cam);
  // WebKit may present the previous buffer after an isolated static draw.
  // With reduced motion, present the same pose again once the compositor has settled.
  if(!frame&&!editing){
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
  cam.aspect=w/h;cam.updateProjectionMatrix();
  view()
 }
 // Frame in units of the current body's height, including changes made with the height slider.
 function full(){return Math.max(1.105,.48/cam.aspect)}
 function view(){
  if(!cam||!actor||finished)return;
  if(pair){pair.layout(actor,cam);draw();return}
  const classic=active==='classic',height=classic?Math.max(actor.clearance||0,actor.height):actor.height;
  rule.hidden=classic||!measuring||manual||tab!=='build';
  let extent=height*1.13,focus=height*.49;
  if(classic){
   extent=Math.max(extent,1.26/cam.aspect);shadow.hidden=false
  }else{
   if(!manual){
    const head=tab!=='build'&&tab!=='gear';
    // The woman's wider curls need room even on a narrow desktop stage.
    span=head?Math.max(.235,(active==='female'?.258:.183)/cam.aspect):full();
    centre=head?.914:.505;
    if(tab==='hair'&&looks[active]?.hair>=2){
     const id=looks[active].hair;
     const profile=active==='female'?([11,12].includes(id)?[.54,.342,.787]:[4,5,10].includes(id)?[.445,.36,.835]:[6,7,8,9,14].includes(id)?[.32,.31,.894]:id===13?[.424,.46,.898]:[.39,.36,.855]):
      (id===13?[.37,.307,.872]:[9,12,14].includes(id)?[.309,.271,.904]:[.265,.238,.906]);
     span=Math.max(profile[0],profile[1]/cam.aspect);
     centre=profile[2]
    }
    if(tab==='beard'){
     span=Math.max(.135,.158/cam.aspect);
     centre=.894
    }
    if(tab==='ears'){
     span=Math.max(.109,.112/cam.aspect);
     centre=active==='female'?.896:.908
    }
    if(tab==='skin'||tab==='face'||tab==='eyes'||tab==='nose'||tab==='mouth'){
     span=Math.max(.155,.138/cam.aspect);
     centre=tab==='eyes'?.921:tab==='mouth'?.892:tab==='nose'?.904:.912
    }
   }
   const headScale=(actor.active703||actor).group.userData.headFit||1;
   if(!manual&&(tab==='build'||tab==='gear')){
    const top=Math.max(height,actor.clearance||0);
    focus=top*.50;
    extent=Math.max(top*1.116,height*.67/cam.aspect);
   }else{
    const zoom=manual?1:headScale;
    extent=height*span*zoom;focus=height*(1-(1-centre)*zoom)
   }
   if(!rule.hidden){
    rule.style.bottom=(50-100*focus/extent)+'%';
    rule.style.height=(100*77*.0254/extent)+'%';
    rule.lastElementChild.style.bottom=(100*height/(77*.0254))+'%'
   }
   shadow.hidden=manual||tab!=='build'&&tab!=='gear'
  }
  cam.position.set(0,focus+(classic?.052:0),extent/(2*Math.tan(cam.fov*Math.PI/360)));
  cam.lookAt(0,focus,0);draw()
 }
 function adjust(factor=1,dy=0,anchor=.5){
  if(!actor||!cam||active==='classic')return;
  const next=Math.max(tab==='ears'?.066:.15,Math.min(full(),span/factor));
  if(next===span&&!dy)return;
  // Keep the point between the fingers under the pinch, and allow a look at either end.
  centre=Math.max(.055,Math.min(.965,centre+dy*span+(.5-anchor)*(span-next)));
  span=next;manual=true;
  if(span>=full()&&factor<1){centre=.505;manual=tab!=='build'}
  view()
 }
 function animate(t){
  if(finished)return;
  frame=requestAnimationFrame(animate);
  if(actor&&!dirty&&!document.hidden&&t-last>(light?66:33)){
   const step=Math.min(.09,(t-last)/1000);
   actor.update(step,0);pair?.update(step);draw();last=t
  }
 }
 const observer=new ResizeObserver(size);
 // Keep the active feature in view when a multi-row desktop grid becomes a
 // sideways strip, including at short laptop heights and split screen.
 const featureBar=$('[data-tabs]');
 const featureObserver=new ResizeObserver(()=>{
  if(!finished)reveal(featureBar.querySelector('[data-tab][aria-pressed=true]'))
 });
 featureObserver.observe(featureBar);
 function reveal(b){
  if(!b)return;
  const bar=$('[data-tabs]'),box=bar.getBoundingClientRect(),r=b.getBoundingClientRect();
  if(!box.width||!r.width)return;
  if(r.left<box.left)bar.scrollLeft+=r.left-box.left-3;
  if(r.right>box.right)bar.scrollLeft+=r.right-box.right+3
 }
 // Present the contour from just behind profile only when the default front view is still in use.
 let autoProfile=false;
 function profileView(){
  if(!manual&&Math.abs(Math.cos(spin)-1)<.01){
   spin=1.98;autoProfile=true;draw()
  }
 }
 $('[data-key=glutes]').onfocus=profileView;
 function selectTab(key){
  if(key!==tab&&automatic)flush117();

  if(autoProfile&&key!=='build'){
   if(spin===1.98)spin=0;
   autoProfile=false
  }
  if(key==='ears'&&active!=='classic'){
   if(previousSpin==null)previousSpin=spin;
   spin=earSpin()
  }else if(previousSpin!=null){
   spin=previousSpin;previousSpin=undefined
  }
  tab=key==='beard'&&active!=='male'?'hair':key;manual=false;measuring=false;
  const reset=$('[data-reset]');
  reset.textContent='Reset '+(tabs.find(t=>t[0]===tab)?.[1]||'');
  reset.hidden=tab==='gear'||active==='classic';
  for(const b of all('[data-tab]')){
   b.hidden=b.dataset.tab==='beard'&&active!=='male';
   b.setAttribute('aria-pressed',String(b.dataset.tab===tab))
  }
  // Share one control for each saved field across Colors and the individual feature.
  for(const [k] of colors){
   const panel=colorsIn[tab]?.includes(k)?tab:'colors';
   $('[data-panel="'+panel+'"]').append($('[data-color="'+k+'"]'))
  }
  for(const panel of all('[data-panel]'))panel.hidden=panel.dataset.panel!==tab||active==='classic';
  reveal($('[data-tab="'+tab+'"]'));
  const pane=$('.e70-options');
  pane.scrollTop=0;
  if(key==='hair'){
   const row=pane.clientHeight;
   const size=Math.max(46,Math.min(122,row-54));
   for(const card of all('[data-hair] .e70-picture')){
    card.style.maxWidth=size+'px';card.style.maxHeight=size+'px'
   }
  }
  if(key==='hair'){
   const chosen=$('[data-hair] button[aria-pressed=true]');
   if(chosen){
    const box=pane.getBoundingClientRect(),b=chosen.getBoundingClientRect();
    if(b.bottom>box.bottom)pane.scrollTop+=Math.max(0,b.top-box.top-3);
   }
  }
  view()
 }
 function stepTab(dir,focus=false){
  single();
  const list=all('[data-tab]').filter(x=>!x.hidden);
  const i=list.findIndex(x=>x.dataset.tab===tab);
  const next=list[(i+dir+list.length)%list.length];
  selectTab(next.dataset.tab);if(focus)next.focus({preventScroll:true})
 }
 function stepShade(b,dir){
  const list=[...b.parentElement.children],i=list.indexOf(b);
  b.tabIndex=-1;
  const next=list[(i+dir+list.length)%list.length];
  next.tabIndex=0;next.focus()
 }
 function sync(){
  const o=looks[active],classic=active==='classic';
  for(const b of all('[data-body] button'))b.setAttribute('aria-pressed',String(b.value===active));
  for(const b of all('[data-voice]'))b.setAttribute('aria-pressed',String(b.dataset.voice===o.voice22));
  for(const b of all('[data-ear]'))b.setAttribute('aria-pressed',String(b.dataset.ear===o.earType));
  for(const b of all('[data-facial]'))b.setAttribute('aria-pressed',String(b.dataset.facial===o.facial));
  for(const b of all('[data-hair] button'))b.setAttribute('aria-pressed',String(+b.value===o.hair));
  zoomBar.hidden=$('.e70-nav').hidden=$('[data-tools]').hidden=classic;$('[data-reset]').hidden=classic||tab==='gear';
  undo.disabled=classic||!history[active].length;
  for(const b of all('[data-build]')){
   const preset=builds[b.dataset.build];
   b.setAttribute('aria-pressed',String(dimensions.every(k=>k==='height'||o[k]===preset[k])))
  }
  for(const s of all('[data-key]')){
   // Keep the original percentage exactly until this slider is moved.
   const k=s.dataset.key,n=k==='height'?heightInches(active,o):o[k]||0;
   const display=title(k,Math.round(n))+(k==='height'&&n>77?' (saved)':'');
   s.value=Math.round(n);
   s.parentNode.querySelector('output').textContent=display;
   if(k==='height')s.setAttribute('aria-valuetext',display)
  }
  for(const [key,,base] of colors){
   const row=$('[data-color="'+key+'"]');row.hidden=key==='beardColor'&&(active==='female'||o.facial==='none');
   row.querySelector('input').value=o[key]||base;
   row.querySelector('[data-original]').disabled=!o[key];
   const tones=[...row.querySelectorAll('[data-tone]')],selected=tones.find(b=>b.dataset.tone===o[key]);
   for(const b of tones){
    b.setAttribute('aria-pressed',String(b===selected));
    b.tabIndex=b===(selected||tones[0])?0:-1
   }
  }
  $('.e70-help').textContent=signup?'Choose “Use this look” to return to signup. Create your account to save it.':automatic?'Changes save automatically. Reset affects only this tab.':islandOnly?'Save to update this look. Your items and outfits stay with you.':classic?'Your saved Classic outfit is safe. Change it in My Character.':'Your saved outfit stays available on Classic.';
 }
 let settleShape=0,dragging=false;
 function finishShape(){
  clearTimeout(settleShape);settleShape=0;
  if(finished||active==='classic'||!actor)return;
  sync();actor.setBody?.(looks[active]);view()
 }
 function refresh(){
  if(dirty)return;
  dirty=requestAnimationFrame(()=>{
   dirty=0;
   if(finished||active==='classic'||!actor)return;
   const fast=editing?.type==='range';
   if(fast){
    const k=editing.dataset.key,value=title(k,+editing.value);
    editing.parentNode.querySelector('output').textContent=value;
    if(k==='height')editing.setAttribute('aria-valuetext',value)
   }else sync();
   clearTimeout(settleShape);
   actor.setBody?.(looks[active],fast);view();
   // Native pointer drags have an explicit end. A timer would run
   // the expensive finish pass mid-drag on a slow frame.
   settleShape=fast?(dragging?-1:setTimeout(finishShape,180)):0

  })
 }
 // Only draft values enter this per-body stack. Never retain renderers, gear or account objects.
 const sameLook=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
 function display(next){
  const reload=next.hair!==looks[active].hair;
  looks[active]=next;changed117();
  if(reload)load();else refresh()
 }
 function revise(next,input=null){
  single();
  const old=looks[active],stack=history[active];
  if(!stack||saving||sameLook(old,next))return;
  if(!input||editing!==input){
   stack.push(old);
   if(stack.length>80)stack.shift()
  }
  editing=input;
  if(input&&sameLook(next,stack[stack.length-1])){stack.pop();editing=null}
  display(next)
 }
 function finishGesture(){
  dragging=false;editing=null;
  if(settleShape&&!dirty)finishShape()
 }
 dlg.addEventListener('change',finishGesture);
 dlg.addEventListener('focusout',finishGesture);
 dlg.addEventListener('pointerdown',e=>{
  finishGesture();dragging=e.target.type==='range'
 },true);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])
  dlg.addEventListener(event,()=>{if(dragging)finishGesture()},true);
 undo.onclick=()=>{
  const stack=history[active];if(!stack?.length||saving)return;
  finishGesture();display(stack.pop())
 };
 $('[data-random]').onclick=()=>revise(randomLook(active,looks[active]));
 function showFallback(){
  if(finished)return;
  pair?.fallback();
  if(renderer){
   renderer.domElement.hidden=true;
   if(island&&renderer.getContext().isContextLost()){
    // A retry needs a fresh context. Reusing the lost one reports success with a blank canvas.
    cancelAnimationFrame(frame);frame=0;clearTimeout(settle);
    observer.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost',showFallback);
    renderer.domElement.remove();
    renderer.dispose();renderer=null;scene=null;cam=null
   }
  }
  img.hidden=active==='classic';retry.hidden=false;
  status.textContent='Preview unavailable. Your saved items are safe.'
 }
 async function load(again=false){
  const token=++seq,classic=active==='classic',o=looks[active];
  dlg.dataset.model=active;
  if(active==='male'){
   const sheet=new URL('./male/beards737.webp',import.meta.url);
   for(const icon of all('[data-facial] .e70-picture'))icon.style.backgroundImage='url("'+sheet.href+'")'
  }
  if(!classic){
   const labels=active==='male'?['Modern mullet','Low taper fade','Curly top','Messy fringe','Curtains','Spiky quiff','Slick back','Surfer','360 waves','Stitch braids','Two-strand twists','Shoulder-length locs','Tapered afro']:['High ponytail','High pigtails','Bubble braids','Butterfly cut','Sleek bob','Wavy shag','Half-up ribbon','Slick bun','Side waves','Boho braids','Butterfly locs','Natural afro','Textured pixie'];
   for(const button of all('[data-hair] button')){
    const i=+button.value;
    if(i<2)continue;
    button.hidden=i>labels.length+1;
    if(button.hidden)continue;
    const tied=new URL('./'+active+'/head703-'+i+'.webp'+(i>=2&&i<=5?'?cut=91':''),import.meta.url);
    button.querySelector('[data-cut]').textContent=labels[i-2];
    button.querySelector('.e70-picture').style.backgroundImage='url("'+tied.href+'")'
   }
   const gearIcon=$('[data-tab=gear] .e70-picture');
   if(gearIcon)gearIcon.style.backgroundImage='url("'+new URL('./'+active+'/portrait.webp',import.meta.url).href+'")';
   const sheet=new URL('./'+active+'/ears733.webp',import.meta.url);
   for(const icon of all('[data-ear] .e70-picture'))icon.style.backgroundImage='url("'+sheet.href+'")'
  }
  clearTimeout(settleShape);settleShape=0;clearTimeout(watch);clearTimeout(restart);pending?.abort();pending=new AbortController();
  if(actor){dispose(actor.group);actor=null}

  if(renderer)renderer.domElement.hidden=true;
  img.hidden=classic;if(!classic)img.src=new URL('./'+active+'/portrait.webp',import.meta.url);
  pointers.clear();sync();selectTab(tab);retry.hidden=!again;
  status.textContent=again?'Retrying preview…':'Loading preview…';
  const same=()=>!finished&&token===seq;
  const look={...avatar,wear,city17,edit705:true,light70:light};
  delete look.island70;
  if(!classic){
   const {voice22,...appearance}=o;
   look.voice22=voice22;look.island70={...appearance,body:active}
  }
  watch=setTimeout(()=>{
   if(!same()||actor)return;
   retry.hidden=false;status.textContent='Still loading. Retrying automatically.';
   if(classic)pending.abort()
  },6500);
  try{
   const signal=pending.signal;
   const next=await person(look,signal,same);
   if(requiresLayers&&!await readyLayers(next,signal)){dispose(next.group);return}
   if(renderer&&scene)await warmPreview(next,{renderer,scene,camera:cam,signal});
   if(!same()){dispose(next.group);return}
   clearTimeout(watch);retry.hidden=true;
   actor=next;
   if(!classic)actor.setBody?.(looks[active]);
   if(!renderer){
    renderer=quiet(new T.WebGLRenderer({alpha:true,antialias:!light,powerPreference:'low-power'}));
    const canvas=renderer.domElement;
    canvas.addEventListener('webglcontextlost',showFallback);
    stage.prepend(canvas);
    scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,.01,30);
    scene.add(new T.HemisphereLight(0xfffffa,0xffe7d5,1.72));
    for(const [c,w,p] of [[0xfff0d7,2.05,[-3,4,3.6]],[0xbddaff,1.64,[3,2,-2]],[0xf6ffff,.56,[1,1,2]]]){
     const lamp=new T.DirectionalLight(c,w);lamp.position.set(...p);scene.add(lamp)
    }
    colorSource(renderer,scene,cam,'Avatar');
    observer.observe(stage);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate)
   }
   renderer.domElement.setAttribute('aria-label',classic?'Avatar preview. Drag to turn.':'Avatar preview. Drag or use the right stick to turn and pan. Pinch, scroll or use the triggers to zoom.');
   const fade=pair&&light,canvas=renderer.domElement;
   if(island){
    // On a constrained WebKit device the first GL buffer can be presented
    // one paint late. Keep the portrait until that frame is available.
    canvas.style.opacity=fade?'0':'';
    canvas.hidden=false
   }
   scene.add(actor.group);actor.update(.01,0);size();
   if(next.far70)next.models34?.then(async ok=>{
    if(ok&&same()&&actor===next&&await readyLayers(next,signal)&&same()&&actor===next)view()
   });
   const reveal=()=>{
    if(!same()||island&&canvas.hidden)return;
    canvas.hidden=false;
    if(fade)canvas.style.opacity='';
    img.hidden=true;
    pair?.start(actor,scene);
    if(!saving)status.textContent=''
   };
   if(fade)requestAnimationFrame(()=>{
    if(!same()||canvas.hidden)return;
    draw();requestAnimationFrame(reveal)
   });
   else reveal()
  }catch(error){
   if(!same())return;
   clearTimeout(watch);
   if(error?.name!=='AbortError')console.warn('[Boardwalk] preview retry',active,error?.message);
   showFallback();
   if(!actor)restart=setTimeout(()=>{if(same()&&!saving)load(true)},1600)
  }
 }
 // Account edits can be checkpointed. Signup and first-avatar acceptance
 // have their own explicit confirmation transaction.
 const automatic=autoSave117&&islandOnly&&!signup&&!intro;
 let savedVoice=voice22,clock117,flight117,changed=false,wrote=false;
 const snapshot=()=>({...looks[active],body:active});
 let confirmed=snapshot();
 function changed117(){
  if(!automatic||finished)return;
  changed=true;
  if(!clock117)clock117=setTimeout(flush117,5000);
  status.textContent=flight117?'Saving…':'Unsaved changes'
 }
 function hidden117(){if(document.hidden&&changed)flush117()}
 function flush117(){
  clearTimeout(clock117);clock117=0;
  if(flight117)return flight117.then(ok=>ok&&changed?flush117():ok);
  if(!changed||finished)return Promise.resolve(true);
  const snap=snapshot(),choice={...snap};
  changed=false;
  if(sameLook(confirmed,snap)){status.textContent='Saved';return Promise.resolve(true)}
  if(choice.voice22===savedVoice)delete choice.voice22;
  status.textContent='Saving…';
  flight117=Promise.resolve().then(()=>save(choice)).then(()=>{
   confirmed=snap;savedVoice=snap.voice22;wrote=true;
   status.textContent=changed?'Unsaved changes':'Saved';return true
  }).catch(()=>{
   changed=true;status.textContent='Couldn’t save. Retry with Done.';
   if(!clock117&&!finished)clock117=setTimeout(flush117,5000);
   return false
  }).finally(()=>{flight117=null});
  return flight117
 }
 if(automatic){
  document.addEventListener('visibilitychange',hidden117);
  $('[data-close]').textContent='Close';apply.textContent='Done'
 }
 const resetButton=$('[data-reset]');
 Object.assign(resetButton.style,{flex:'1.75 1 auto',fontSize:'clamp(12px,2.8vw,14px)',paddingInline:'4px',lineHeight:'1.12',whiteSpace:'normal'});
 document.body.append(dlg);dlg.showModal();
 if(!signup)document.dispatchEvent(new Event('boardwalk:editing117'));
 async function finish117(applyNow=false){
  if(saving||finished)return;
  if(!automatic&&!applyNow){end(false);return}
  saving=true;dlg.inert=true;
  try{
   if(automatic){
    if(!await flush117())throw Error('save');
    end(wrote||applyNow);return
   }
   status.textContent='Saving…';
   const choice=snapshot();
   if(choice.voice22===voice22)delete choice.voice22;
   await save(choice);end(true)
  }catch{
   saving=false;dlg.inert=false;status.textContent='Couldn’t save. Check your connection and try again.';
   if(dlg.open)(apply.disabled?$('[data-close]'):apply).focus()
  }
 }
 dlg.oncancel=e=>{e.preventDefault();finish117()};
 $('[data-close]').onclick=()=>finish117();
 apply.onclick=()=>finish117(true);
 for(const b of dlg.querySelectorAll('[data-body] button'))b.onclick=()=>{single();if(b.value!==active){finishGesture();active=b.value;changed117();load()}};
 for(const b of dlg.querySelectorAll('[data-hair] button'))b.onclick=()=>revise({...looks[active],hair:+b.value});
 for(const b of all('[data-voice]'))b.onclick=()=>revise({...looks[active],voice22:b.dataset.voice});
 for(const b of all('[data-ear]'))b.onclick=()=>revise({...looks[active],earType:b.dataset.ear});
 for(const b of all('[data-facial]'))b.onclick=()=>revise({...looks[active],facial:b.dataset.facial});
 retry.onclick=()=>{single();load()};
 if(islandOnly&&intro){
  const button=document.createElement('button'),panel=document.createElement('div');
  button.dataset.tab=panel.dataset.panel='gear';panel.hidden=true;
  button.innerHTML='<span class="e70-picture" aria-hidden="true"></span><span>Gear</span>';
  $('[data-tabs]').append(button);
  $('.e70-options').append(panel)
 }
 for(const b of all('[data-tab]')){
  b.onclick=()=>{single();selectTab(b.dataset.tab)};
  b.onfocus=()=>reveal(b)
 }
 for(const b of all('[data-step]'))b.onclick=()=>stepTab(+b.dataset.step);
 for(const b of all('[data-build]'))b.onclick=()=>{
  const o={...looks[active]},preset=builds[b.dataset.build];
  for(const key of dimensions)if(key!=='height')o[key]=preset[key];
  revise(o)
 };
 for(const s of all('[data-key]'))s.oninput=e=>{
  const o={...looks[active]},k=s.dataset.key;
  if(k==='glutes'&&e)profileView();
  measuring=k==='height';
  if(measuring){manual=false;o.stature=+s.value;delete o.height}
  else o[k]=+s.value;
  revise(o,e?.target)
 };
 heightInput.onfocus=()=>{measuring=true;manual=false;view()};
 heightInput.onblur=()=>{measuring=false;view()};
 for(const s of all('[data-panel=ears] [data-key]'))s.onfocus=()=>{
  if(manual&&(span>.45||centre<.8)){manual=false;view()}
 };
 for(const row of all('[data-color]')){
  const inp=row.querySelector('input'),k=row.dataset.color;
  inp.oninput=()=>revise({...looks[active],[k]:inp.value},inp);
  const pick=row.querySelector('[data-picker]');
  pick.onclick=()=>dropper(pick,col=>revise({...looks[active],[k]:col}));
  row.querySelector('[data-original]').onclick=()=>{const next={...looks[active]};delete next[k];revise(next)};
  for(const b of row.querySelectorAll('[data-tone]'))b.onclick=()=>revise({...looks[active],[k]:b.dataset.tone})
 }
 $('[data-reset]').onclick=()=>{
  if(tab==='gear'||active==='classic'||saving)return;
  const next={...looks[active]},defaults=fresh();
  if(active==='male')defaults.facial='beard';
  const keys=tab==='build'?[...dimensions,'stature','voice22']:tab==='colors'?colors.map(c=>c[0]):
    [...(sections[tab]||[]),...(colorsIn[tab]||[]),...({ears:['ears','earType'],hair:['hair'],beard:['facial'],skin:detailKeys}[tab]||[])];
  for(const k of keys)if(Object.hasOwn(defaults,k))next[k]=defaults[k];else delete next[k];
  revise(next);sync()
 };
 const turnButtons=dlg.querySelectorAll('.e70-turn button');
 turnButtons.forEach((b,i)=>b.onclick=()=>turn(i?-.6:.6));
 $('[data-zoom=in]').onclick=()=>adjust(1.3);
 $('[data-zoom=out]').onclick=()=>adjust(1/1.3);
 $('[data-zoom=fit]').onclick=()=>{spin=tab==='ears'?earSpin():0;manual=false;view()};
 // A tap, or disabling the last Undo, can leave WebKit focused on the page.
 document.addEventListener('keydown',e=>{
  if(!dlg.open||document.getElementById('bwDrop729')||active==='classic'||saving||e.shiftKey||e.altKey||e.isComposing||!e.ctrlKey&&!e.metaKey)return;
  if(e.key.toLowerCase()!=='z'&&e.code!=='KeyZ')return;
  if(e.target!==document.body&&!dlg.contains(e.target))return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)undo.click()
 },{signal:cancel.signal,capture:true});
 dlg.onkeydown=e=>{
  if(island&&e.target.matches('[data-body] button')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();$('[data-body] [value='+(e.key==='ArrowLeft'?'male':'female')+']').focus();return
  }
  if(e.target.matches('[data-tab]')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();stepTab(e.key==='ArrowRight'?1:-1,true);return
  }
  if(e.target.matches('[data-tone]')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();stepShade(e.target,e.key==='ArrowRight'?1:-1);return
  }
  if(active==='classic'||e.altKey||e.metaKey||e.ctrlKey||!['+','=','-'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();single();adjust(e.key==='-'?1/1.3:1.3)
 };
 stage.addEventListener('wheel',e=>{
  if(active==='classic'||!actor)return;
  e.preventDefault();e.stopPropagation();
  single();
  const unit=e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1;
  adjust(Math.exp(-Math.max(-240,Math.min(240,e.deltaY*unit))*.0028),0,(e.clientY-stage.getBoundingClientRect().top)/stage.clientHeight)
 },{passive:false});
 stage.onpointerdown=e=>{
  if(pair||e.button!==0||e.target.closest('button')||pointers.size>=2)return;
  pointers.set(e.pointerId,e);stage.setPointerCapture(e.pointerId)
 };
 stage.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  pointers.set(e.pointerId,e);
  const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;
  if(pointers.size===2){
   const other=[...pointers.values()].find(q=>q!==e);
   const distance=q=>Math.max(12,Math.hypot(q.clientX-other.clientX,q.clientY-other.clientY));
   const y=(e.clientY+other.clientY)/2-stage.getBoundingClientRect().top;
   adjust(distance(e)/distance(p),dy/(2*stage.clientHeight),y/stage.clientHeight)
  }else{
   spin+=dx*.014;
   if(dy&&active!=='classic')adjust(1,dy/stage.clientHeight);
   else draw()
  }
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId);
 let prev=0,padTime=0,held=0,stick=-1,armed=!island;
 function gamepad(t){
  if(finished)return;
  requestAnimationFrame(gamepad);
  const dt=Math.min(.05,(t-padTime)/1000);padTime=t;
  if(saving)return;
  let pad;
  try{
   pad=window.BWPad?.current?window.BWPad.current():Array.from(navigator.getGamepads?.()||[]).find(g=>g&&g.connected!==false)
  }catch{return}
  if(!pad){armed=true;prev=-1;stick=-1;return}
  const picker=document.getElementById('bwDrop729');
  if(picker){
   const press=[1,0,4,5,12,13,14,15].find(i=>pad.buttons[i]?.pressed)??-1;
   const fresh=press!==prev;
   const [x,y]=cameraStick(pad.axes,typeof deadzone==='function'?deadzone():deadzone,0);
   const step=fresh?1:t>=held?Math.max(1,Math.round(230*dt)):0;
   if(fresh)held=t+300;
   if(press<0)picker.pickPad?.(-1,x*Math.abs(x)*dt*600,y*Math.abs(y)*dt*600);
   else if(press>=12)picker.pickPad?.(-1,press===14?-step:press===15?step:0,press===12?-step:press===13?step:0);
   else if(fresh)picker.pickPad?.(press,0,0);
   prev=press;return
  }
  if(actor&&active!=='classic'&&!document.hidden){
   const [x,y]=cameraStick(pad.axes,typeof deadzone==='function'?deadzone():deadzone);
   const trigger=v=>v>.16?(v-.16)/.84:0;
   const z=trigger(pad.buttons[7]?.value)-trigger(pad.buttons[6]?.value);
   if(x||y||z){
    single();spin+=x*dt*3.1;
    const before=span;
    adjust(Math.exp(z*dt*1.65),y*dt*.88);
    if(x&&!y&&span===before)draw()
   }
  }
  let index=(island?[0,1,4,5,12,13,14,15]:[0,1,12,13,14,15]).find(i=>pad.buttons[i]?.pressed);
  if(island){
   const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0,d=Math.max(Math.abs(x),Math.abs(y));
   if(d<.34)stick=-1;
   else if(d>.56)stick=Math.abs(y)>=Math.abs(x)?(y<0?12:13):(x<0?14:15);
   if(index==null&&stick>=0)index=stick
  }
  if(index==null){prev=-1;armed=true;return}
  if(!armed)return;
  if(prev===index){
   if(!island||index<12||t<held)return;
   held=t+145
  }else held=t+420;
  prev=index;
  if(index===1)return finish117();
  if(index===0){
   if(!island||dlg.contains(document.activeElement))return document.activeElement?.click();
   $('[data-body] [aria-pressed=true]')?.focus();return
  }
  if(index===4||index===5)return stepTab(index===4?-1:1,true);
  const dir=index===13||index===15?1:-1;
  const slider=document.activeElement;
  if(island&&slider?.matches('[data-tab]')&&index===13){
   const first=$('[data-panel="'+tab+'"] :is(button:enabled,input,[data-kit-row])');
   if(first){first.focus();return}
  }
  if(island&&slider?.matches('[data-body] button')&&index===13){
   $('[data-tab][aria-pressed=true]').focus();return
  }
  if(island&&slider?.matches('[data-body] button')&&index>=14){
   $('[data-body] [value='+(index===14?'male':'female')+']').focus();return
  }
  if(slider?.matches('[data-tab]')&&index>=14)return stepTab(dir,true);
  if(slider?.matches('[data-tone]')&&index>=14)return stepShade(slider,dir);
  if(slider?.type==='range'&&index>=14){
   const before=slider.value;
   slider.value=+before+dir*(slider===heightInput?1:5);
   if(slider.value!==before)slider.oninput();
   return
  }
  const opts=[...dlg.querySelectorAll('button,input,[data-kit-row]')].filter(x=>x.offsetHeight&&!x.disabled&&x.tabIndex>=0);
  opts[(opts.indexOf(document.activeElement)+opts.length+dir)%opts.length]?.focus()
 }
 if(islandOnly&&typeof intro==='function'){
  pair=intro({stage,active,avatar,wear,city17,looks,light,person,view,readyLayers,choose:body=>$('[data-body] [value='+body+']').click()});
 }
 load();$('[data-body] [aria-pressed=true]')?.focus();requestAnimationFrame(gamepad);
 return current
}
