// Standard Gamepad button indices. The Boardwalk page and its ES modules
// share one map. Keep these device settings separate from any hero controls.
const defaults=Object.freeze({jump:0,back:1,interact:2,bag:3,zoomin:6,zoomout:7,menu:9,jog:10,emote:12,chat:13,guide:14,pets:15});
const buttons=Object.freeze(['A','B','X','Y','LB','RB','LT','RT','View','Start','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right']);
const psButtons=['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options'];
const key='bw_controller_v1',names=Object.keys(defaults);
const index=i=>Number.isInteger(i)?i:typeof i==='string'&&/^(?:[0-9]|1[0-5])$/.test(i)?Number(i):-1;
const valid=i=>Number.isInteger(i)&&i>=0&&i<buttons.length;
function setup(){
 let map={...defaults},revision=0;
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&names.every(n=>valid(saved[n]))&&new Set(names.map(n=>saved[n])).size===names.length){
   for(const n of names)map[n]=saved[n]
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
  // Swap assignments so that Start, Back and all other actions stay reachable.
  const conflict=names.find(n=>map[n]===next);
  if(conflict)map[conflict]=old;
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
 function reset(){map={...defaults};save()}
 return Object.freeze({defaults,buttons,button,set,forDefault,label,prompt,current,pressed,reset,get revision(){return revision}})
}
export const BWPad=setup();
if(typeof window!=='undefined')Object.defineProperty(window,'BWPad',{value:BWPad,configurable:true});
