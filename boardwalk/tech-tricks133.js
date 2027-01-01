import * as T from './three.js';
// Second abilities for Tyde Tech gear. Everything here is local: the room
// still sees only the existing equip, use, aim and pack messages.
//   label  caption of the second button
//   cool   seconds before it can be pressed again
//   hold   the main action repeats while it is held
export const tricks133={
 'laser-pointer':{label:'Swirl',cool:4.4,hold:true},
 'bubble-jet':{label:'Giant bubble',cool:2.2,hold:true},
 'pocket-phone':{label:'Snap the view',cool:1.4},
 'glow-wand':{label:'Color',cool:.18,hold:true},
 'slate-tablet':{label:'Players',cool:.6},
 'pulse-saber':{label:'Color',cool:.18,hold:true},
 'sea-scooter':{label:'Turbo',cool:5},
 'rc-car':{label:'Flip',cool:0,extra:'Horn'},
 'volt-bike':{label:'Wheelie',cool:0,held:true,extra:'Bell'}
};
export const turbo133={seconds:2,speed:6.9};
export const inks133={
 'pulse-saber':[['Ice',0x44fafe],['Emerald',0x3dff8b],['Ruby',0xff4057],['Violet',0xb46bff],['Gold',0xffc23d]],
 'glow-wand':[['Pink',0xff81de],['Aqua',0x52f2ff],['Lime',0x9dff5c],['Sunset',0xff9a3d],['Rainbow',null]]
};
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
export function ink133(key){
 const list=inks133[key];if(!list)return null;
 const at=Math.max(0,Math.min(list.length-1,Number(read('bw.ink133.'+key))||0));
 return {at,name:list[at][0],hex:list[at][1]}
}
export function nextInk133(key){
 const list=inks133[key],at=(ink133(key).at+1)%list.length;
 write('bw.ink133.'+key,at);return ink133(key)
}
const wheel=new T.Color();
export const inkAt133=(ink,t)=>ink?.hex==null&&ink?wheel.setHSL(t*.22%1,.95,.66):wheel.set(ink?.hex??0xff81de);
// The mesh is shared by everyone holding the same item. Give this player's
// own beam a private material before tinting it.
export function tintBeam133(held,key,bag){
 const ink=ink133(key);if(!held||!ink)return;
 held.traverse(m=>{
  if(!m.isMesh||!m.material.uniforms?.tone)return;
  const mat=m.material=m.material.clone();bag.push(mat);
  const shared=held.light43;
  held.light43=dt=>{
   shared?.(dt);mat.uniforms.phase.value=performance.now()*.0067;
   mat.uniforms.tone.value.copy(inkAt133(held.ink133??ink,performance.now()/1000))
  }
 });
 held.ink133=ink
}
// A rotation about the middle of the chassis instead of its contact patch.
const turn=new T.Quaternion(),offset=new T.Vector3(),middle=new T.Vector3(0,.105,0),axis=new T.Vector3();
export function spin133(vehicle,flip){
 if(!flip)return;
 const u=Math.min(1,flip.t/flip.span),e=u*u*(3-2*u);
 axis.set(flip.roll?0:1,0,flip.roll?1:0);
 turn.setFromAxisAngle(axis,(flip.roll||-1)*e*Math.PI*2);
 offset.copy(middle).applyQuaternion(turn).sub(middle).multiplyScalar(-1).applyQuaternion(vehicle.quaternion);
 vehicle.quaternion.multiply(turn);vehicle.position.add(offset)
}
// Seconds until the wheels are back on the deck, from the same arc.
export const airLeft133=c=>c.air>0||c.vy>0?(c.vy+Math.sqrt(Math.max(0,c.vy*c.vy+4*7.9*Math.max(0,c.air))))/15.8:0;
// A chain survives six seconds between landings. Best is kept per player.
export function chain133(root,meId,signal){
 const box=document.createElement('div'),name=document.createElement('b'),note=document.createElement('small');
 box.className='chain133';box.hidden=true;box.setAttribute('role','status');box.append(name,note);root.append(box);
 let count=0,until=0,kind='',hide=0;
 signal.addEventListener('abort',()=>{clearTimeout(hide);box.remove()},{once:true});
 function show(title,detail,top){
  name.textContent=title;note.textContent=detail;box.hidden=false;box.toggleAttribute('data-best',!!top);
  box.style.animation='none';void box.offsetWidth;box.style.animation='';
  clearTimeout(hide);hide=setTimeout(()=>{box.hidden=true},1900)
 }
 function record(key,value){
  const id='bw.best133.'+key+'.'+meId,best=Number(read(id))||0;
  if(value>best)write(id,value);
  return {best:Math.max(best,value),top:value>best&&best>0}
 }
 return {
  hit(key,title,n=1){
   const t=performance.now();
   count=key===kind&&t<until?count+n:n;kind=key;until=t+6000;
   const r=record(key,count);
   show(count>1?title+' ×'+count:title,r.top?'New best combo':'Best combo ×'+r.best,r.top);
   return count
  },
  distance(key,title,metres){
   const r=record(key,metres);
   show(title+' '+metres+' m',r.top?'New best':'Best '+r.best+' m',r.top)
  },
  miss(title){count=0;show(title,'Combo lost')},
  clear(){count=0;clearTimeout(hide);box.hidden=true}
 }
}
// One ordinary frame through a second lens. It is drawn just before the
// normal frame, so the visible picture never changes.
const lens=new T.PerspectiveCamera(46,1,.06,420),from=new T.Vector3(),look=new T.Vector3();
export function photo133(renderer,scene,cam,player,yaw,selfie,props=[]){
 const p=player.position,size=(player.model?.group?.userData?.stature716??1)||1,eye=1.56*(size>.5&&size<1.6?size:1);
 const dx=Math.sin(yaw),dz=-Math.cos(yaw),canvas=renderer.domElement,was=player.pivot.visible;
 const hidden=props.filter(o=>o?.visible);
 if(selfie){
  from.set(p.x+dx*1.02+dz*.16,p.y+eye+.12,p.z+dz*1.02-dx*.16);look.set(p.x,p.y+eye-.10,p.z)
 }else{
  from.set(p.x+dx*.22,p.y+eye,p.z+dz*.22);look.set(p.x+dx*9,p.y+eye-.55,p.z+dz*9)
 }
 // Cut a 4:5 portrait from the middle of the window at full resolution.
 const aspect=canvas.width/canvas.height,tall=.8;
 lens.aspect=aspect;lens.fov=aspect<tall?2*Math.atan(Math.tan((selfie?24:31)*Math.PI/180)*tall/aspect)*180/Math.PI:(selfie?48:62);
 lens.far=cam.far;lens.near=.06;lens.layers.mask=cam.layers.mask;
 lens.position.copy(from);lens.lookAt(look);lens.updateProjectionMatrix();lens.updateMatrixWorld();
 try{
  for(const o of hidden)o.visible=false;
  player.pivot.visible=!!selfie;
  renderer.render(scene,lens);
  const h=Math.min(canvas.height,canvas.width/tall),w=h*tall,out=document.createElement('canvas');
  out.width=864;out.height=1080;
  const c=out.getContext('2d');
  c.drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,864,1080);
  const shade=c.createLinearGradient(0,940,0,1080);shade.addColorStop(0,'#04162800');shade.addColorStop(1,'#041628c8');
  c.fillStyle=shade;c.fillRect(0,940,864,140);
  c.fillStyle='#ffe3a1';c.font='700 34px Georgia,serif';c.fillText('The Boardwalk',34,1044);
  c.fillStyle='#e8f6ff';c.font='600 24px system-ui';c.textAlign='right';c.fillText('playtheboardwalk.com',830,1042);
  return out
 }finally{
  player.pivot.visible=was;for(const o of hidden)o.visible=true
 }
}
export function photoCard133(shot,again){
 const body=document.createElement('div'),img=document.createElement('img'),row=document.createElement('div');
 body.className='photo133';row.className='photoRow133';img.alt='Your Boardwalk photo';img.src=shot.toDataURL('image/jpeg',.92);
 const add=(text,fn,main)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;if(main){b.className='gold';b.dataset.primary654=''}row.append(b);return b};
 const name='Boardwalk-photo.jpg';
 add('Save photo',()=>{const a=document.createElement('a');a.href=img.src;a.download=name;a.click()},true);
 let file;
 shot.toBlob(b=>{
  if(!b||!body.isConnected)return;
  file=new File([b],name,{type:'image/jpeg'});
  if(navigator.canShare?.({files:[file]}))add('Share',()=>{navigator.share({files:[file]}).catch(()=>{})})
 },'image/jpeg',.92);
 add('Take another',again);
 body.append(img,row);return body
}
