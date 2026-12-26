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
 function save(){
  revision++;
  try{localStorage.setItem(key,JSON.stringify(map))}catch{}
 }
 function current(){
  try{
   const list=navigator.getGamepads?.();
   if(list)for(let i=0;i<list.length;i++)if(list[i]&&list[i].connected!==false)return list[i]
  }catch{}
  return null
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
 return Object.freeze({defaults,studio,buttons,button,set,forDefault,label,prompt,current,pressed,reset,get revision(){return revision}})
}
export const BWPad=setup();
if(typeof window!=='undefined')Object.defineProperty(window,'BWPad',{value:BWPad,configurable:true});
