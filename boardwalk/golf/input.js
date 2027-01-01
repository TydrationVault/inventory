import {cap} from './greens.js'
export function controls(host,fire,changed=()=>{}){
 const abort=new AbortController(),opt={signal:abort.signal},held=new Map,ui=document.createElement('section');
 ui.className='ss-shot';host.append(ui);
 ui.innerHTML='<div class="ss-meter"><b>0%</b><div><i></i></div></div><div class="ss-tools"><button data-k="left">↶</button><button data-k="right">↷</button><button data-k="less">−</button><button data-k="more">+</button><button data-k="fill">Power</button><button data-k="reset">Reset</button><button data-k="hit">HIT</button></div><small></small>';
 const coarse=matchMedia('(pointer:coarse)').matches;let previous=[],pressed=false,enabled=false,power=0,angle=0,drag=null,mode='',last=0;
 function label(m){
  if(m===mode)return;
  mode=m;const ps=m==='ps',pad=m==='xbox'||ps;
  ui.querySelector('small').textContent=pad?'L Aim · '+(ps?'L1':'LB')+' Fine · D-pad Adjust · '+(ps?'R2 Power · △ Reset · × HIT':'RT Power · Y Reset · A HIT'):coarse?'Tap to fine tune · Hold Power to fill':'Mouse aim · Shift fine · Left click power · Wheel ± · R reset · Space HIT'
 }
 function update(){
  power=cap(Math.round(power*1000)/1000,0,100);
  if(!Number.isFinite(angle))angle=0;
  ui.querySelector('b').textContent=+power.toFixed(2)+'%';ui.querySelector('i').style.width=power+'%';changed(angle,power)
 }
 function action(k,d=1){
  if(!enabled)return;
  if(k==='hit'){if(power>0){const a=angle,p=power;enable(false);fire(a,p)}return}
  if(k==='reset')power=0;
  if(k==='more'||k==='fill')power+=.25*d;if(k==='less')power-=.25*d;
  if(k==='left')angle-=Math.PI/1800*d;if(k==='right')angle+=Math.PI/1800*d;
  update()
 }
 function down(k){if(!enabled||held.has(k))return;held.set(k,0);action(k)}
 function tick(dt,pad){
  dt=Math.min(dt,.12);
  const arr=pad?.buttons?.map(x=>x.pressed||x.value>.2)||[];
  for(let [i,k] of [[0,'hit'],[3,'reset'],[7,'fill'],[12,'more'],[13,'less'],[14,'left'],[15,'right']]){
   if(arr[i]&&!previous[i]){label(/054c|dualsense|dualshock|playstation|wireless controller/i.test(pad.id)&&!/xbox/i.test(pad.id)?'ps':'xbox');down(k)}
   if(!arr[i]&&previous[i])held.delete(k)
  }
  previous=arr;
  if(!enabled)return;
  if(pad?.id)label(/054c|dualsense|dualshock|playstation|wireless controller/i.test(pad.id)&&!/xbox/i.test(pad.id)?'ps':'xbox');
  else if(mode!=='mouse')label('mouse');
  let axis=pad?.axes?.[0]||0;
  if(Math.abs(axis)>.115){angle+=Math.sign(axis)*((Math.abs(axis)-.115)/.885)**1.75*dt*(arr[4]?.14:1.56);update()}
  for(const [k,t] of held){
   const move=Math.max(0,t+dt-.16)-Math.max(0,t-.16);held.set(k,t+dt);
   if(move>0&&!['reset','hit'].includes(k))action(k,move*(k==='fill'?120:k==='less'||k==='more'?12:46))
  }
 }
 const on=(target,event,fn,o={})=>target.addEventListener(event,fn,{...opt,...o});
 const keys={Space:'hit',KeyR:'reset',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'less',ArrowUp:'more'};
 for(const e of ['keydown','keyup'])on(window,e,v=>{
  if(v.code==='ShiftLeft'||v.code==='ShiftRight')pressed=e==='keydown';
  if(!enabled||!keys[v.code]||v.target?.closest?.('input,textarea,[contenteditable=true]'))return;
  v.preventDefault();v.stopImmediatePropagation();if(v.repeat)return;
  if(e==='keydown')down(keys[v.code]);else held.delete(keys[v.code])
 },{capture:true});
 on(window,'blur',()=>{held.clear();drag=null;pressed=false});
 on(window,'pointerdown',v=>{
  if(!enabled)return;
  const b=v.target.closest?.('[data-k]');
  if(!b&&v.target.closest?.('button,input,a,textarea,[role=button]'))return;
  const k=b?.dataset.k||(v.pointerType==='mouse'?(v.button===2?'less':'fill'):'aim');
  if(!b&&v.target.nodeName!=='CANVAS'&&v.target!==host)return;
  v.stopImmediatePropagation();v.preventDefault();if(drag&&drag.id!==v.pointerId)return;try{v.target.setPointerCapture?.(v.pointerId)}catch{}drag={id:v.pointerId,x:v.clientX,k};down(k);
 },{capture:true});
 for(const e of ['pointerup','pointercancel','lostpointercapture'])on(window,e,v=>{
  if(drag?.id===v.pointerId){held.delete(drag.k);drag=null}
 },{capture:true});
 on(window,'pointermove',v=>{
  if(!enabled||v.target.closest?.('button,input,a')&&!drag)return;
  const m=v.pointerType==='mouse';
  if(m&&!drag||drag?.k==='aim'&&v.pointerId===drag.id){
   angle+=(m?v.movementX:v.clientX-drag.x)*(pressed||v.shiftKey?.00015:m?.0019:.003);
   if(drag)drag.x=v.clientX;update()
  }
 },{capture:true});
 on(window,'wheel',v=>{if(enabled){v.preventDefault();v.stopImmediatePropagation();action(v.deltaY<0?'more':'less')}},{passive:false,capture:true});
 on(host,'contextmenu',v=>{if(enabled)v.preventDefault()});
 function enable(value,a=0){enabled=value;ui.hidden=!value;angle=a;power=0;held.clear();drag=null;if(value)update()}
 label('mouse');enable(false);
 return {enable,tick,action,get active(){return enabled},get state(){return {angle,power}},dispose(){abort.abort();ui.remove()}}
}
