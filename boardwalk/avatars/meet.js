// The welcome owns only its dialog. Its caller handles the choice and any save.
const css = new URL('./meet.css',import.meta.url);
const bodies=['male','female'];
const mini={male:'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',female:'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'};
let current;
function style(){
 if(!document.querySelector('link[data-bw-meet70]')){
  const link=document.createElement('link');link.rel='stylesheet';link.href=css.href;link.dataset.bwMeet70='';document.head.append(link)
 }
}
const art=`<svg class="m70-coast" viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id="m70Water" x2="0" y2="1">
   <stop stop-color="#399eae"/><stop offset=".25" stop-color="#116389"/><stop offset="1" stop-color="#06344e"/>
  </linearGradient>
  <linearGradient id="m70Pier" x2="0" y2="1">
   <stop stop-color="#205475"/><stop offset=".2" stop-color="#10405c"/><stop offset=".9" stop-color="#05213b"/>
  </linearGradient>
  <linearGradient id="m70Shine" x2="0" y2="1">
   <stop stop-color="#ffdca6" stop-opacity=".66"/><stop offset="1" stop-color="#c3faff" stop-opacity="0"/>
  </linearGradient>
 </defs>
 <path d="M0 122l58 18 44 31 50 2 60 33 64-19 27 6 104 42H0zm1440 28-124 18-49 26-66-9-19 18-60 5-69 27h387z" fill="#2c6d86"/>
 <path d="M0 165l46 18 63-11 23 8 12 13 68 9 80 34H0zm1440 17-67 4-60 27-95 2-62 21h284z" fill="#155471"/>
 <path d="M0 232h1440v180H0z" fill="url(#m70Water)"/>
 <path d="M625 232h186l342 164H260z" fill="url(#m70Shine)" opacity=".59"/>
 <g fill="none" stroke-linecap="round">
  <path d="M0 232h1440M442 239h152m22 0h128m-86 9h182m11-6h102m-373 13h115m197 5h147m-575 4h77m173 6h134m-251 6h152m7 8h108m-379 5h126m82 1h103M48 250h117m82 6h113m894-11h91m-143 22h74" stroke="#d2fffb" stroke-width="2" opacity=".57"/>
  <path d="M0 287h153m84 11h81m-210-21h86m934 9h136m61 16h159m-512 9h162M374 308h124m-366 17h145" stroke="#103e62" stroke-width="3" opacity=".38"/>
 </g>
 <path d="M0 334h1440v266H0z" fill="url(#m70Pier)"/>
 <path d="M0 338h1440M0 349h1440M0 363h1440M0 383h1440M0 410h1440M0 447h1440M0 493h1440M0 551h1440M96 334l-760 280m900-280-612 280m774-280L55 600m506-266L390 600m330-266v266m159-266 171 266m-8-266 343 266m-181-266 612 280m-472-280 760 280" fill="none" stroke="#031e37" stroke-width="2.7" opacity=".41"/>
 <path d="M0 335h1440M0 346h1440M0 360h1440M0 380h1440M0 407h1440M0 444h1440M0 490h1440" fill="none" stroke="#56c1c4" stroke-width="1.8" opacity=".15"/>
</svg>`;
const check=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 5 5L20 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const surf=`<svg class="m70-surf" viewBox="0 0 48 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"><path d="M14 16a10 10 0 1 1 20 0M4 17c9 7 13-5 22 0s12 2 18 0M7 24c10 4 12-4 20 0 5 2 9 1 14-1"/></svg>`;
function strings(flipped){
 const dots=Array.from({length:11},(_,i)=>{
  const u=i/10,x=4+350*u,y=13+96*u+124*u*(1-u);
  return `<path d="M${x} ${y}v8" stroke="#15314b" stroke-width="3"/><circle cx="${x}" cy="${y+10}" r="4" fill="#fff1ba"/>`
 }).join('');
 return `<svg class="m70-lights ${flipped?'m70-right':''}" viewBox="0 0 360 146" aria-hidden="true" focusable="false"><path d="M4 13Q179 123 354 109" stroke="#183657" stroke-width="3" fill="none"/>${dots}</svg>`
}
function bodyChoice(key,index){
 const name=index?'Female':'Male';
 return `<button type="button" class="m70-model" data-body="${key}" role="radio" aria-label="${name}" aria-checked="${!index}" tabindex="${index?-1:0}">
   <span class="m70-pad"></span>
   <span class="m70-image"><img alt="" draggable="false" width="560" height="1120" src="data:image/webp;base64,${mini[key]}"></span>
   <span class="m70-name"><span class="m70-ring">${check}</span>${name}</span>
  </button>`
}
function portrait(key,host,signal){
 const img=new Image();
 img.onload=()=>{if(!signal.aborted&&host.isConnected){img.alt='';img.draggable=false;host.replaceChildren(img)}};
 img.src=new URL('./'+key+'/portrait.webp',import.meta.url).href
}
export async function meet({light=false,signal}={}){
 if(signal?.aborted)return 'later';
 if(current)return current;
 style();
 const life=new AbortController(),opt={signal:life.signal};
 const dialog=document.createElement('dialog');
 dialog.id='bwMeet70';dialog.setAttribute('aria-labelledby','bwMeetTitle70');
 dialog.setAttribute('aria-describedby','bwMeetCopy70');
 dialog.innerHTML=`<style>
 #bwMeet70{position:fixed;inset:0;box-sizing:border-box;margin:0;max-width:none;max-height:none;width:100%;height:100%;padding:0;border:none;z-index:2147483600;background:#092846;color:white;text-align:center;overflow:auto}
 #bwMeet70:not(.m70-styled) .m70-coast,#bwMeet70:not(.m70-styled) .m70-lights,#bwMeet70:not(.m70-styled) .m70-surf{display:none}
 #bwMeet70:not(.m70-styled) img{width:auto;max-height:39vh;max-width:37vw;object-fit:contain}
 #bwMeet70:not(.m70-styled) .m70-name{display:block}
 #bwMeet70:not(.m70-styled) button{padding:.65em;color:white;background:#194260;font:600 16px system-ui;border:2px solid transparent;border-radius:12px}
 #bwMeet70:not(.m70-styled) [aria-checked=true]{border-color:#ffca69}
 #bwMeet70:not(.m70-styled) button svg{width:18px}
 #bwMeet70:not(.m70-styled) canvas{display:none}
 </style>
 <div class="m70-scenery" aria-hidden="true">${art}${strings(false)}${strings(true)}</div>
 <div class="m70-shell">
  <header class="m70-heading">
   ${surf}
   <h1 id="bwMeetTitle70">Meet Your <span>New Avatar</span></h1>
   <p id="bwMeetCopy70">Your current outfit stays safe. Switch anytime.</p>
  </header>
  <div class="m70-choices" role="radiogroup" aria-label="Choose an avatar">${bodies.map(bodyChoice).join('')}</div>
  <div class="m70-actions">
   <button type="button" class="m70-start" autofocus>Customize My Avatar <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   <button type="button" class="m70-later">Maybe Later</button>
  </div>
 </div>`;
 document.body.appendChild(dialog);
 const link=document.querySelector('link[data-bw-meet70]');
 const styled=()=>{if(link.sheet)dialog.classList.add('m70-styled')};
 link.addEventListener('load',styled,opt);styled();
 const choices=dialog.querySelector('.m70-choices');
 const buttons=[...dialog.querySelectorAll('.m70-model')],figures=buttons.map(b=>b.querySelector('.m70-image'));
 let selected=0,pad=0,complete;
 current=new Promise(resolve=>{complete=resolve});
 const result=current;
 function finish(response){
  if(life.signal.aborted)return;
  life.abort();cancelAnimationFrame(pad);
  try{dialog.close?.()}catch{}
  dialog.remove();current=null;complete(response)
 }
 function choose(i,focus=false){
  selected=i;buttons.forEach((b,j)=>{b.setAttribute('aria-checked',String(i===j));b.tabIndex=i===j?0:-1});
  if(focus)buttons[i].focus({preventScroll:true})
 }
 const customize=()=>finish(bodies[selected]),later=()=>finish('later');
 signal?.addEventListener('abort',later,opt);
 dialog.addEventListener('cancel',e=>{e.preventDefault();later()},opt);
 dialog.addEventListener('close',later,opt);
 for(const evt of ['pointerdown','pointerup','keyup','touchstart','touchend'])dialog.addEventListener(evt,e=>e.stopPropagation(),opt);
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();later()}
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();choose(1-selected,true)}
 },opt);
 buttons.forEach((button,i)=>{button.addEventListener('click',()=>choose(i),opt);portrait(bodies[i],figures[i],life.signal)});
 const primary=dialog.querySelector('.m70-start');
 primary.addEventListener('click',customize,opt);
 dialog.querySelector('.m70-later').addEventListener('click',later,opt);
 try{dialog.showModal()}catch{dialog.setAttribute('open','');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true')}
 primary.focus({preventScroll:true});
 let previous=15;
 function controller(){
  if(life.signal.aborted)return;
  let gamepad;
  try{gamepad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')}catch{return}
  if(gamepad){
   const btn=i=>gamepad.buttons[i]?.pressed;
   const state=(btn(0)?1:0)|(btn(1)?2:0)|(btn(14)||gamepad.axes[0]<-.6?4:0)|(btn(15)||gamepad.axes[0]>.6?8:0);
   const fresh=state&~previous;previous=state;
   if(fresh&1)return customize();
   if(fresh&2)return later();
   if(fresh&12)choose(fresh&4?0:1)
  }else previous=15;
  pad=requestAnimationFrame(controller)
 }
 controller();
 // The dialog can always be used while module and model requests are pending.
 live(choices,figures,life.signal,light).catch(()=>{});
 return result
}
async function live(choices,figures,signal,light){
 const [T,{createAvatar}]=await Promise.all([import('../three.js?v=18a1fb25'),import('./actor.js')]);
 if(signal.aborted)return;
 const actors=[],views=[],pending=new AbortController();
 let renderer,frame=0,watch,ended=false,dirty=true,prev=0;
 function end(){
  if(ended)return;
  ended=true;pending.abort();cancelAnimationFrame(frame);watch?.disconnect();
  for(const a of actors)try{a?.dispose()}catch{}
  for(const f of figures)f.classList.remove('m70-ready');
  if(renderer){
   renderer.domElement.remove();
   try{const gl=renderer.getContext();renderer.dispose();if(!gl.isContextLost())renderer.forceContextLoss()}catch{}
  }
 }
 signal.addEventListener('abort',end,{once:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const density=Math.min(devicePixelRatio||1,light?1.25:2);
 const positions=[];
 function size(){
  const rect=choices.getBoundingClientRect();
  if(rect.width<4||rect.height<4)return false;
  renderer.setSize(Math.round(density*rect.width),Math.round(density*rect.height),false);
  figures.forEach((f,i)=>{
   const r=f.getBoundingClientRect(),w=Math.min(r.width,r.height*.5);
   positions[i]=[r.left-rect.left+(r.width-w)*.5,rect.bottom-r.bottom,w,w*2].map(n=>Math.round(n*density))
  });
  dirty=false;return true
 }
 function tick(now){
  if(ended)return;
  if(document.hidden||!dirty&&(reduced||now-prev<1000/(light?18:30))){frame=requestAnimationFrame(tick);return}
  try{
   if(dirty&&!size()){frame=requestAnimationFrame(tick);return}
   renderer.setScissorTest(false);renderer.clear(true,true,true);renderer.setScissorTest(true);
   const dt=Math.max(.001,Math.min(.08,(now-prev)*.001||1/60));prev=now;
   for(const [i,v] of views.entries()){
    if(!v)continue;
    const rect=positions[i];if(!rect||rect[2]<8||rect[3]<8)continue;
    const {cam,scene,actor}=v;
    actor.update(dt,0);
    cam.aspect=rect[2]/rect[3];cam.updateProjectionMatrix();
    renderer.setViewport(...rect);renderer.setScissor(...rect);
    renderer.render(scene,cam);
    if(renderer.info.render.calls>0)figures[i].classList.add('m70-ready')
   }
  }catch{return end()}
  frame=requestAnimationFrame(tick)
 }
 function begin(){
  if(renderer)return;
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.autoClear=false;
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.domElement.addEventListener('webglcontextlost',end,{once:true});
  choices.append(renderer.domElement);
  watch=new ResizeObserver(()=>{dirty=true});
  watch.observe(choices);figures.forEach(f=>watch.observe(f));
  frame=requestAnimationFrame(tick)
 }
 // Stagger decoding to avoid two simultaneous geometry and texture peaks.
 for(const [i,body] of bodies.entries()){
  if(ended)return;
  let actor;
  try{
   actor=await createAvatar({welcome70:true,island70:{body,hair:0,shoulders:0}},pending.signal);
   if(ended){actor.dispose();return}
   actors.push(actor);
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,.5,.01,12);
   const span=body==='female'?1.70:1.80,look=span*.5,angle=(i?9:-9)*Math.PI/180;
   const dist=span*1.098/2/Math.tan(cam.fov*Math.PI/360);
   cam.position.set(dist*Math.sin(angle),look+.105,dist*Math.cos(angle));cam.lookAt(0,look,0);
   scene.add(actor.group,new T.HemisphereLight(0xfffffa,0xffe7d5,1.72));
   for(const [c,w,p] of [[0xfff0d7,2.05,[-3,4,3.6]],[0xbddaff,1.64,[3,2,-2]],[0xf6ffff,.56,[1,1,2]]]){
    const light=new T.DirectionalLight(c,w);light.position.set(...p);scene.add(light)
   }
   views[i]={scene,cam,actor};dirty=true;
   begin()
  }catch{if(actor)return end()}
 }
}
