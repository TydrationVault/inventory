// Standard gamepad indices. Exploration and studio actions have separate
// bindings, so assigning a tool never removes a walking or housing shortcut.
const defaults=Object.freeze({jump:0,back:1,interact:2,bag:3,zoomin:6,zoomout:7,menu:9,jog:10,emote:12,chat:13,guide:14,pets:15,crouch:11,homes:8,vault:4,door:5});
const studio=Object.freeze({turnleft:10,turnright:11,undo:2,edit:3,prevtool:4,nexttool:5,prevcontrol:6,nextcontrol:7,erase:8,submit:9});
const buttons=Object.freeze(['A','B','X','Y','LB','RB','LT','RT','View','Start','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right']);
const psButtons=['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options'];
const key='bw_controller_v1',names=Object.keys(defaults);
const index=i=>Number.isInteger(i)?i:typeof i==='string'&&/^(?:[0-9]|1[0-5])$/.test(i)?Number(i):-1;
const valid=i=>Number.isInteger(i)&&i>=0&&i<buttons.length;
function setup(){
 let map={...defaults,...studio},revision=0;
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  // Retain an existing 5.14.1 layout even if it uses a new action's button.
  const old=names.slice(0,12);
  if(saved&&old.every(n=>valid(saved[n]))&&new Set(old.map(n=>saved[n])).size===old.length){
   const free=new Set(buttons.keys());
   for(const n of old){map[n]=saved[n];free.delete(saved[n])}
   for(const n of names.slice(old.length)){
    if(free.delete(saved[n])){map[n]=saved[n];continue}
    map[n]=free.has(defaults[n])?defaults[n]:free.values().next().value;free.delete(map[n])
   }
  }
  const tools=Object.keys(studio),allowed=Object.values(studio);
  if(saved&&tools.every(n=>allowed.includes(saved[n]))&&new Set(tools.map(n=>saved[n])).size===tools.length){
   for(const n of tools)map[n]=saved[n]
  }
 }catch{}
 // The same pad may stay connected while the player types, taps or uses a mouse.
 // Keep polling for button edges even when the current prompt belongs to touch.
 let local=globalThis.matchMedia?.('(pointer: coarse)').matches?'touch':'keyboard';
 let input=local,chosen=null,pending=false;
 const samples=new Map();
 function changed(){
  if(pending||!globalThis.window?.dispatchEvent)return;
  pending=true;
  queueMicrotask(()=>{pending=false;window.dispatchEvent(new Event('bwinputchange'))})
 }
 function save(){
  revision++;
  try{localStorage.setItem(key,JSON.stringify(map))}catch{}
  changed()
 }
 function useLocal(kind){
  local=kind;
  if(input!==local){input=local;changed()}
 }
 if(globalThis.window?.addEventListener){
  const listen=(type,fn)=>window.addEventListener(type,fn,{capture:true,passive:true});
  listen('keydown',e=>{if(!e.repeat&&!e.isComposing)useLocal('keyboard')});
  listen('wheel',e=>{if(!e.ctrlKey&&(e.deltaX||e.deltaY))useLocal('keyboard')});
  listen('pointerdown',e=>useLocal(e.pointerType==='mouse'?'keyboard':'touch'));
  listen('pointermove',e=>{
   if(e.pointerType==='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>2)useLocal('keyboard');
   else if(e.pointerType==='touch'&&e.buttons)useLocal('touch')
  });
  listen('gamepaddisconnected',e=>{
   const i=e.gamepad?.index;
   samples.delete(i);
   if(chosen===i){chosen=null;useLocal(local)}
  })
 }
 // Ignore idle pads, stick drift and held buttons. Keep a separate neutral
 // threshold so noise near the edge cannot reclaim a prompt on every frame.
 function activity(g,i){
  let s=samples.get(i);
  if(!s||s.id!==g.id){s={id:g.id,buttons:0,stick:[0,0,0,0]};samples.set(i,s)}
  if(s.centerAfterWheel&&Math.hypot(g.axes?.[0]||0,g.axes?.[1]||0)<=s.centerAfterWheel)s.centerAfterWheel=0;
  let mask=0;
  for(let k=0;k<Math.min(16,g.buttons?.length||0);k++)if(g.buttons[k]?.pressed)mask|=1<<k;
  let used=!!(mask&~s.buttons);s.buttons=mask;
  for(let k=0;k<4;k++){
   const x=g.axes?.[k]||0;
   if(Math.abs(x)<.17)s.stick[k]=0;
   else if(Math.abs(x)>.30&&(x*s.stick[k]<=0||Math.abs(x)>Math.abs(s.stick[k])+.30)){used=true;s.stick[k]=x}
  }
  return used
 }
 function current(){
  let list;
  try{list=navigator.getGamepads?.()}catch{}
  let first=null,selected=null;
  if(list)for(let i=0;i<list.length;i++){
   const g=list[i];if(!g||g.connected===false)continue;
   first??=g;
   const idx=g.index??i;
   if(activity(g,idx)&&(input!=='pad'||chosen!==idx)){
    input='pad';chosen=idx;changed()
   }
   if(idx===chosen)selected=g
  }
  if(!selected&&chosen!=null){samples.delete(chosen);chosen=null;useLocal(local)}
  if(!first)samples.clear();
  return selected||first
 }
 // A held radial selection must not turn into a step when the wheel
 // closes. Keep reading the physical axes for menus and camera movement.
 function finishWheel(deadzone){
  const g=current(),s=g&&samples.get(g.index??0);
  if(!s)return;
  const d=Math.max(.08,deadzone);
  s.centerAfterWheel=Math.hypot(g.axes?.[0]||0,g.axes?.[1]||0)>d?d:0
 }
 function movementAxes(g){
  const a=g.axes||[];
  return samples.get(g.index??0)?.centerAfterWheel?[0,0,a[2],a[3]]:a
 }
 function mode(){return input}
 function active(){const g=current();return input==='pad'?g:null}
 function hint(action,keyLabel,g=current()){
  return input==='pad'&&g?prompt(action,g):input==='touch'?'':keyLabel
 }
 function button(name){
  const n=typeof name==='string'?name.toLowerCase():'';
  return Object.hasOwn(map,n)?map[n]:-1
 }
 function set(name,i){
  const old=button(name),next=index(i);
  if(old===-1||!valid(next))return false;
  if(old===next)return true;
  // Swap within this context. Studio confirmation, back and D-pad are fixed.
  const group=Object.hasOwn(studio,name.toLowerCase())?Object.keys(studio):names;
  const conflict=group.find(n=>map[n]===next);
  if(!conflict)return false;
  map[conflict]=old;
  map[name.toLowerCase()]=next;save();return true
 }
 function forDefault(i){
  const base=index(i),name=names.find(n=>defaults[n]===base);
  return name?map[name]:base
 }
 function label(value){
  const i=button(value);
  return buttons[i===-1?index(value):i]||'—'
 }
 function prompt(value,g=current()){
  const id=button(value),i=id===-1?index(value):id;
  const ps=/054c|sony|dualsense|dualshock|playstation|ps[345]|^wireless controller/i.test(g?.id||'');
  return (ps&&psButtons[i])||buttons[i]||'—'
 }
 function pressed(name,g=current()){return !!g?.buttons?.[button(name)]?.pressed}
 function reset(){map={...defaults,...studio};save()}
 return Object.freeze({defaults,studio,buttons,button,set,forDefault,label,prompt,current,finishWheel,movementAxes,mode,active,hint,pressed,reset,get revision(){return revision}})
}
export const BWPad=setup();
if(typeof window!=='undefined')Object.defineProperty(window,'BWPad',{value:BWPad,configurable:true});
