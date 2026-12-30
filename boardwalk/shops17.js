import {person,dispose} from './person.js?v=18cdd21ccb';
import * as T from './three.js?v=18a1fb25';
import {stores,products,desks,entry} from './store-layout6817.js';
import {storesArt,petDisplay} from './store-art17.js';
import {display17} from './city-gear17.js';
import {BWPad} from './pad.js?v=430d7eecf9';
const hue=['#fff4e6','#1a2331','#c49a64','#f94d5a','#ff9b32','#ffdb57','#8ae862','#06d3b2','#22b9ed','#384bf2','#ac69f4','#f473ab'];
const money=n=>Number(n).toLocaleString('en-US')+' tickets';
const style=`
#bw .boutique17 .bw-card{width:min(96vw,540px);max-width:540px;background:linear-gradient(145deg,#113553,#091932);color:#efffff;border:1px solid #408ca7}
#bw .boutique17 .bw-scroll{padding:14px;overflow-y:auto;overscroll-behavior:contain}
#bw .boutique17 .s17{display:grid;gap:12px;font:500 14px/1.45 system-ui;color:#d4eaf4;text-align:left}
#bw .s17 :is(h3,p,figure){margin:0}
#bw .s17 h3{color:white;font:bold 22px/1.16 system-ui}
#bw .s17 button,#bw .s17 input{font:700 14px system-ui;border-radius:11px;min-height:43px;border:1px solid #5685a2;background:#0d2943;color:#fff;cursor:pointer;box-sizing:border-box;min-width:0;padding:8px;touch-action:manipulation}
#bw .s17 button:focus-visible,#bw .s17 input:focus-visible{outline:3px solid #94ffdf;outline-offset:2px}
#bw .s17 button:hover{border-color:#91ffff}
#bw .s17 button:disabled{opacity:.62;cursor:default}
#bw .s17 button.gold{background:linear-gradient(#ffe297,#ffbd4a);color:#0d2541;border-color:#ffedb2}
#bw .s17 button.active{background:#8aebdc;color:#0b2840}
#bw .s17 .strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#bw .s17 .strip>button{flex:auto}
#bw .s17 .price{font-size:17px;color:#ffdd8c}
#bw .s17 .swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#bw .s17 .swatches button{min-height:35px;border:2px solid #ffffff36;box-shadow:inset 0 -5px #08173222}
#bw .s17 .swatches button[aria-pressed=true]{box-shadow:0 0 0 2px white,inset 0 0 0 2px #08243e}
#bw .s17 .tone{display:grid;grid-template-columns:58px 1fr;gap:8px}
#bw .s17 .tone input[type=text]{font:600 16px monospace;letter-spacing:.1em}
#bw .s17 .tone input[type=color]{padding:3px;width:100%}
#bw .s17 .turntable{position:relative;height:clamp(154px,28svh,282px);background:radial-gradient(ellipse at 50% 30%,#547692,#263f62 58%,#132d49);border-radius:16px;overflow:hidden;border:1px solid #89ddff42}
#bw .s17 .turntable canvas{width:100%;height:100%;touch-action:none}
#bw .s17 .turntable button{position:absolute;bottom:9px;right:10px;padding:6px 14px;min-height:38px}
#bw .s17 .card17{display:grid;align-items:center;grid-template-columns:34px 1fr auto;gap:10px;padding:9px;border-radius:13px;background:#173856;border:1px solid #5886ac59}
#bw .card17 i{background:var(--dye);width:30px;height:30px;border:1px solid #fff6;border-radius:50%;box-shadow:inset 0 -6px #02192a22}
#bw .card17 b{color:white;font-size:15px}
#bw .card17 small{display:block;color:#ade9ee}
#bw .s17 .items17{display:grid;gap:7px;max-height:48svh;overflow:auto;overscroll-behavior:contain;scroll-padding:7px;padding:4px}
#bw .shopHint17{position:absolute;bottom:26%;left:50%;transform:translateX(-50%);z-index:38;background:linear-gradient(#ffe492,#ffbf43);color:#102945;border:1px solid #fff0bd;box-shadow:0 3px 20px #06153160;padding:12px 17px;border-radius:15px;font:850 15px/1.2 system-ui;max-width:82%;width:max-content;cursor:pointer;pointer-events:auto;touch-action:manipulation}
#bw .shopHint17[hidden],#bw:has(.bw-win) .shopHint17,#bw:has(.shopHint17:not([hidden])) .bw-use{display:none!important}
#bw .s17 [role=status]{font-weight:600;color:#ffce8c}
#bw .s17 [role=status]:empty{display:none}
@media(max-height:690px){#bw .s17 .turntable{height:132px}#bw .boutique17 .s17{gap:7px}#bw .s17 .swatches button{min-height:30px}}
`;
const rack=Array.from({length:11},(_,i)=>({...entry.tee,x:-21.94,z:-38.8-i*.311,y:1.2,color:['#ee7733','#0eada6','#e6ae29','#374588'][i%4]}));
const stock=[...products,...rack,...desks];
const desc={toy:'Equip in Salty Paws gear, then throw it for your dog to retrieve.',groom:'A 30-minute service for your active dog. The color applies to the grooming finish.',back:'Replaces your cape while worn. Remove the pack to restore it.',set:'A matching outfit with coordinated headwear, top, bottom and footwear.',bed:'A place for your dog to settle.',treat:'A reusable treat pouch for your dog.'};
function make(tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el
}
function button(text,cb,cls=''){const b=make('button',text,cls);b.type='button';b.onclick=cb;return b}
function strip(...nodes){const line=make('div',null,'strip');line.append(...nodes);return line}
function preview(container,p,kit){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.05,25),render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const key=new T.DirectionalLight(0xffedcc,2.16);key.position.set(-2,3,4);
 scene.add(key,new T.HemisphereLight(0xf9faff,0xe7e2e1,1.85));
 const canvas=render.domElement;render.setPixelRatio(Math.min(2,window.devicePixelRatio||1));container.append(canvas);
 let obj,rot=-.35,drag,dead=false;
 const draw=()=>{if(obj&&!dead){obj.rotation.y=rot;render.render(scene,cam)}};
 function size(){
  const w=container.clientWidth,h=container.clientHeight;if(!w||!h||dead)return;
  render.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const bag=p.slot==='back',pet=p.shop==='paws',y=pet?1.185:bag?.23:({hat:1.63,glasses:1.636,shoes:.125}[p.slot]??.91),
    z=pet?2.45:bag?1.27:({hat:1.55,glasses:.94,shoes:1.26}[p.slot]??3.82);
  cam.position.set(0,y+z*(pet?.29:.064),z);cam.lookAt(0,y,0);draw()
 }
 function free(){if(!obj)return;scene.remove(obj);obj.traverse(n=>{n.geometry?.dispose();n.material?.dispose()});obj=null}
 function dye(color){
  free();
  if(p.shop==='paws'){
   const b=kit.build('Pet display',0,0,0,true);petDisplay(b,{...p,color},0,0);
   obj=new T.Mesh(b.finish(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  }else obj=display17(p.sku,color);
  scene.add(obj);draw()
 }
 const watch=new ResizeObserver(size);watch.observe(container);size();
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!=null){rot+=(e.clientX-drag)*.018;drag=e.clientX;draw()}};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
 container.append(button('Turn',()=>{rot+=Math.PI/2;draw()}));
 return {dye,end(){dead=true;watch.disconnect();free();render.dispose();render.forceContextLoss()}}
}
export function shops17(o){
 const {scene,cam,canvas,root,signal,player,m,meId,others,attach,openWin,notice,send,ready,rpc}=o;
 const kit=scene[Symbol.for('boardwalk.shoreKit')],doors=storesArt(o),data=new Map(),pending=new Set(),revision=new Map(),loading=new Set();
 const css=make('style',style),hint=button('',()=>ask(),'shopHint17');hint.hidden=true;root.append(css,hint);
 const carts={paws:[],city:[]},orders={},tokens={},empty=[];
 let near=null,dirty=true,open=null,clock=0,refresh=0,lastHint='',timer=null,press=null;
 const expired=row=>row.until&&row.until<=Date.now();
 const rows=id=>(data.get(id)||empty).filter(r=>!expired(r));
 const gear=id=>data.get(id)?.filter(r=>r.worn&&!expired(r))||empty;
 function apply(id,list){
  const before=JSON.stringify(gear(id).filter(r=>r.shop==='city'));
  const next=list.filter(v=>v.uid===id&&Object.hasOwn(entry,v.sku)&&/^#[a-f0-9]{6}$/.test(v.color)).map(v=>({...entry[v.sku],...v}));
  data.set(id,next);
  if(before!==JSON.stringify(gear(id).filter(r=>r.shop==='city'))){
   const actor=id===meId?player:others.get(id);
   if(actor)attach(actor,{}).catch(()=>{})
  }
 }
 const invalid=id=>revision.set(id,(revision.get(id)||0)+1);
 async function load(ids){
  ids=ids.filter(id=>id&&id.length===36&&(!loading.has(id)));
  if(!ids.length)return;
  const versions=ids.map(id=>revision.get(id)||0);
  ids.forEach(id=>loading.add(id));
  try{
   const {data:result,error}=await rpc('bw_shop17_list',{p_people:ids});
   if(signal.aborted||error||!Array.isArray(result))return;
   ids.forEach((id,i)=>{
    if((revision.get(id)||0)!==versions[i]||id!==meId&&!others.has(id))return;
    apply(id,result);pending.delete(id)
   })
  }catch{}finally{ids.forEach(id=>loading.delete(id))}
 }
 function sheet(shop,title,body,close){
  const w=openWin({title,cls:'boutique17',node:body,onClose:()=>{if(open===w)open=null;close?.()}});
  open=w;return w
 }
 function rowCard(row,subtitle,b){
  const node=make('div',null,'card17'),i=make('i'),n=make('div');
  i.style.setProperty('--dye',row.color);n.append(make('b',row.name),make('small',subtitle));
  node.append(i,n,b);return node
 }
 function inside(shop){return Math.abs(m.x-stores[shop].x)<5.06&&m.z< -28.46&&m.z> -44.54&&Math.abs(m.y)<.4}
 function atDesk(shop){return inside(shop)&&Math.abs(m.x-stores[shop].x)<2.44&&m.z< -39.6&&m.z> -43.63}
 function inventory(shop='city'){
  const node=make('div',null,'s17'),list=make('div',null,'items17'),status=make('p');list.dataset.padScroll='';status.role='status';
  const w=sheet(shop,'My street gear',node);if(!w)return;
  const shopBtn=k=>button(stores[k].name,()=>inventory(k),shop===k?'active':'');
  node.append(strip(shopBtn('paws'),shopBtn('city')),make('p',shop==='city'?'Wear your purchases over your saved outfit. Take them off to restore it.':'Choose your dog’s gear. Active grooming shows its time remaining.'),list,status);
  if(inside(shop))node.append(button('View cart',()=>cart(shop)));
  function paint(){
   list.replaceChildren();
   for(const row of rows(meId).filter(r=>r.shop===shop).sort((a,b)=>b.gained-a.gained)){
    const b=button(row.worn?'Take off':'Equip',async()=>{
     b.disabled=true;status.textContent='Saving…';
     try{
      const {data:d,error}=await rpc('bw_shop17_wear',{p_sku:row.sku,p_color:row.color,p_on:!row.worn});
      if(error||!d?.ok)throw Error(d?.message||d?.reason||'Could not save that change.');
      if(signal.aborted)return;
      invalid(meId);apply(meId,d.items);send({t:'shop17',op:'look'});
      if(open===w){
       const offset=list.scrollTop;paint();list.scrollTop=offset;
       list.querySelectorAll('button')[index]?.focus({preventScroll:true});status.textContent=row.name+(row.worn?' removed':' equipped')
      }
     }catch(e){status.textContent=e.message}finally{b.disabled=false}
    },row.worn?'active':'');
    const index=list.children.length;
    b.setAttribute('aria-label',b.textContent+' '+row.name+' '+row.color);
    list.append(rowCard(row,row.color.toUpperCase()+(row.until?' · '+Math.ceil((row.until-Date.now())/60000)+' min':''),b))
   }
   if(!list.children.length)list.append(make('p','Your purchases from '+stores[shop].name+' will appear here.'))
  }
  paint();load([meId]).then(()=>{if(open===w&&document.activeElement?.closest('.items17')!==list)paint()})
 }
 function item(p,previous){
  const shop=p.shop,items=carts[shop],node=make('div',null,'s17'),info=make('p'),stage=make('figure',null,'turntable');
  const swatches=make('div',null,'swatches'),tone=make('div',null,'tone'),picker=make('input'),code=make('input');
  picker.type='color';picker.setAttribute('aria-label','Choose exact color');code.type='text';code.maxLength=7;code.spellcheck=false;code.setAttribute('aria-label','Hex color');
  tone.append(picker,code);info.role='status';
  const buy=button(previous?'Save color':'Add to Cart',()=>{
   if(!/^#[a-f0-9]{6}$/i.test(code.value)){info.textContent='Use a six-digit hex color such as #14C6C8.';return}
   const color=code.value.toLowerCase();
   if(items.some(i=>i!==previous&&i.sku===p.sku&&i.color===color)||rows(meId).some(i=>i.sku===p.sku&&i.color===color)){
    info.textContent='That color is already yours or in the cart.';return
   }
   if(!previous&&items.length>=16){info.textContent='The cart holds 16 items.';return}
   const row={...p,color};
   if(previous)items[items.indexOf(previous)]=row;
   else if(p.slot==='groom'&&items.some(i=>i.slot==='groom'))items[items.findIndex(i=>i.slot==='groom')]=row;
   else items.push(row);
   delete tokens[shop];
   if(previous)return cart(shop);
   w.close();notice(p.name+' added. Visit the cashier at the back of '+stores[shop].name+'.')
  },'gold');
  let model;
  node.append(strip(make('h3',p.name),make('b',money(p.price),'price')),stage,swatches,tone,
   make('p',desc[p.slot]||'Choose a color, then visit the cashier at the back of the store.'),info,strip(button('Cart ('+items.length+')',()=>cart(shop)),buy));
  const w=sheet(shop,stores[shop].name,node,()=>model?.end());if(!w)return;
  try{model=preview(stage,p,kit)}catch{stage.replaceChildren(make('p','Color preview'))}
  function color(value){
   if(!/^#[a-f0-9]{6}$/i.test(value))return;
   code.value=value.toUpperCase();picker.value=value.toLowerCase();
   for(const b of swatches.children)b.setAttribute('aria-pressed',''+(b.dataset.hex===picker.value));
   stage.style.backgroundColor=value;model?.dye(picker.value)
  }
  for(const value of hue){
   const b=button('',()=>color(value));b.dataset.hex=value;b.setAttribute('aria-label',value);b.style.background=value;swatches.append(b)
  }
  picker.oninput=()=>color(picker.value);code.oninput=()=>color(code.value.startsWith('#')?code.value:'#'+code.value);
  color(previous?.color||p.color)
 }
 function cart(shop){
  const items=carts[shop],node=make('div',null,'s17'),list=make('div',null,'items17'),status=make('p');list.dataset.padScroll='';status.role='status';
  const w=sheet(shop,stores[shop].name+' · Cart',node);if(!w)return;
  const total=items.reduce((sum,row)=>sum+row.price,0);
  const remove=row=>{items.splice(items.indexOf(row),1);delete tokens[shop];cart(shop)};
  for(const row of items){
   const group=strip(button('Color',()=>item(row,row)),button('Remove',()=>remove(row)));
   list.append(rowCard(row,row.color.toUpperCase()+' · '+money(row.price),group))
  }
  if(!items.length)list.append(make('p','Select a display to choose your color and add an item.'));
  const pay=button('Pay '+money(total),()=>{
   if(!atDesk(shop)||orders[shop]||!items.length)return;
   if(globalThis.BWActivities?.deny(shop,notice))return;
   const id=tokens[shop]??=crypto.randomUUID();
   const done=(msg)=>{
    if(orders[shop]?.id!==id)return;
    clearTimeout(orders[shop].deadline);delete orders[shop];
    if(msg.ok){
     carts[shop]=[];delete tokens[shop];invalid(meId);pending.add(meId);
     load([meId]).then(()=>{if(open===w)inventory(shop)});
     notice('Purchased at '+stores[shop].name+' · '+money(total))
    }else{
     const text=msg.message||'Check your gear before retrying this cart.';
     if(open===w){status.textContent=text;pay.disabled=false;list.querySelectorAll('button').forEach(b=>b.disabled=false)}else notice(text)
    }
   };
   orders[shop]={id,done,deadline:setTimeout(()=>done({}),15000)};
   status.textContent='Checking out…';pay.disabled=true;
   list.querySelectorAll('button').forEach(b=>b.disabled=true);
   if(!send({t:'shop17',op:'pay',shop,id,total,cart:items.map(({sku,color})=>({sku,color}))}))done({message:'Reconnect to check out.'})
  },'gold');
  pay.disabled=!items.length||!!orders[shop];
  node.append(list,status,strip(button('My gear',()=>inventory(shop)),atDesk(shop)&&items.length?pay:button('Keep shopping',()=>w.close(),'gold')));
  if(!atDesk(shop)&&items.length)node.prepend(make('p','Walk to the cashier at the back to pay '+money(total)+'.'))
 }
 function show(p){
  if(!p||!inside(p.shop)||!ready())return false;
  if(globalThis.BWActivities?.deny(p.shop,notice))return true;
  if(orders[p.shop]){notice('Checkout is in progress.');return true}
  document.exitPointerLock?.();p.desk?cart(p.shop):item(p);return true
 }
 function ask(){return show(find())}
 function find(){
  if(m.z> -28.46||!ready()||m.x> -31.92&&m.x< -29.3&&m.z> -40.6&&m.z< -37.45)return null;
  let best=null,d=Infinity;
  for(const p of stock){
   if(!inside(p.shop))continue;
   if(p.desk){if(atDesk(p.shop))return p;continue}
   const range=Math.hypot(m.x-p.x,m.z-p.z);
   if(range>=2.12)continue;
   const forward=((p.x-m.x)*(m.x-cam.position.x)+(p.z-m.z)*(m.z-cam.position.z))/(Math.max(.01,range)*Math.max(.01,Math.hypot(m.x-cam.position.x,m.z-cam.position.z)));
   const score=range-.77*forward;
   if(score<d){d=score;best=p}
  }
  return best
 }
 // Analytic hit test against padded display volumes in view space. Keep swipes for orbiting.
 function click(e){
  if(!press||press.id!==e.pointerId)return;
  const t=press;press=null;
  if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>8||!ready())return;
  const rect=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas;
  const u=locked?0:(e.clientX-rect.left)/rect.width*2-1,v=locked?0:1-(e.clientY-rect.top)/rect.height*2;
  const a=Math.tan(cam.fov*Math.PI/360),dir=new T.Vector3(u*a*cam.aspect,v*a,-1).normalize().applyQuaternion(cam.quaternion);
  const eye=cam.position;
  let dist=Infinity,choice=null;
  for(const p of stock){
   if(!inside(p.shop)||p.desk&&!atDesk(p.shop))continue;
   const h=p.desk?.95:p.slot==='back'?.64:p.shop==='paws'?.81:p.slot==='set'?1.95:1.93;
   const d=p.desk?1.93:p.slot==='set'?.46:p.shop==='paws'?.56:.41;
   const axes=[[p.x,d],[p.y+h*.5-(p.desk?.89:0),h*.5],[p.z,rack.includes(p)?.16:p.desk?.54:d]];
   let lo=0,hi=dist;
   for(const [i,[mid,r]] of axes.entries()){
    const k='xyz'[i],n=dir[k]||1e-8,r0=(mid-r-eye[k])/n,r1=(mid+r-eye[k])/n;
    lo=Math.max(lo,Math.min(r0,r1));hi=Math.min(hi,Math.max(r0,r1))
   }
   if(lo<=hi&&lo<dist){dist=lo;choice=p}
  }
  if(choice){
   e.stopPropagation();
   if(e.pointerType==='touch'){
    // Some browsers send a second compatibility click to the new dialog.
    const stop=ev=>{if(Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<12){ev.preventDefault();ev.stopImmediatePropagation()}};
    window.addEventListener('click',stop,{capture:true,once:true,signal});
    setTimeout(()=>window.removeEventListener('click',stop,true),385)
   }
   show(choice)
  }
 }
 canvas.addEventListener('pointerdown',e=>{if(m.z< -28.46&&e.button===0)press={x:e.clientX,y:e.clientY,id:e.pointerId}},{signal});
 canvas.addEventListener('pointerup',click,{signal});
 function receive(msg){
  if(msg.op==='look'&&others.has(msg.id)){invalid(msg.id);pending.add(msg.id)}
  if(msg.op==='result')for(const order of Object.values(orders))if(msg.id===order.id)order.done(msg)
 }
 const crew=[];
 for(const [key,shop] of Object.entries(stores)){
  const paws=key==='paws';
  const uniform={body:paws?'fem':'masc',build:'average',hair:paws?'ponytail':'quiff',
   skin:paws?'#ba805e':'#e3a679',hairColor:paws?'#391f15':'#935339',
   top:paws?'polo':'tee',topColor:paws?'#1cafa3':'#f27648',bottom:'jeans',
   bottomColor:paws?'#214160':'#324468',shoes:'sneakers',shoeColor:'#f9f5ed'};
  person(uniform,signal).then(mdl=>{
   if(signal.aborted){dispose(mdl.group);return}
   mdl.group.name=shop.name+' • Cashier';
   mdl.group.position.x=shop.x;mdl.group.position.z=-43.49;
   scene.add(mdl.group);crew.push(mdl);mdl.update(0,0,0)
  }).catch(e=>{if(!signal.aborted)console.warn('Shop staff',e)})
 }
 signal.addEventListener('abort',()=>{for(const a of crew){a.group.removeFromParent();dispose(a.group)}},{once:true});
 function tick(dt){
  for(const a of crew){
   const g=a.group,dx=m.x-g.position.x,dz=m.z-g.position.z;
   g.visible=dx*dx+dz*dz<35*35;
   if(g.visible){a.update(dt,0,0);g.rotation.y+=((dz>0&&dz<6?Math.min(.71,Math.max(-.71,Math.atan2(dx,dz))):0)-g.rotation.y)*(1-Math.exp(-dt*6))}
  }
  doors(dt);
  clock+=dt;
  if(clock>=refresh){
   const ids=[meId,...others.keys()];
   for(const id of data.keys())if(!ids.includes(id)){data.delete(id);revision.delete(id)}
   for(const id of ids)if(!data.has(id))pending.add(id);
   for(const id of pending)if(!ids.includes(id))pending.delete(id);
   if(pending.size)load([...pending].slice(0,24));
   refresh=clock+1.3
  }
  const p=find(),key=BWPad.hint('interact','E');
  const label=p?[key,p.desk?'Checkout':p.name,p.desk?carts[p.shop].length+' in cart':money(p.price)].filter(Boolean).join('  ·  '):'';
  if(label!==lastHint){hint.hidden=!label;hint.textContent=label;lastHint=label}
 }
 const api={open:inventory,gear,owns:sku=>rows(meId).some(i=>i.sku===sku),ask,receive,tick};
 globalThis.bwStreet17=api;
 signal.addEventListener('abort',()=>{if(globalThis.bwStreet17===api)delete globalThis.bwStreet17;css.remove();hint.remove();for(const o of Object.values(orders))clearTimeout(o.deadline)},{once:true});
 return api
}
