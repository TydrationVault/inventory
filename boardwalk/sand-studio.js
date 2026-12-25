// A local sand table. No server calls until the player confirms their entry.
import * as T from './three.js?v=f78a1983';
import {names,sculpture,place,palette,step} from './sand-model.js?v=f78a1983';
const tools=['Mound','Carve','Smooth','Tower','Gate','Spire','Shell','Flag','Starfish','Palm','Turtle','Steps'];
const swatches=['Honey','Lagoon','Coral','Orchid','Leaf','Pearl'];
const defaults=[[5,5,0],[4,7,0],[5,5,0],[3,5,0],[4,4,0],[3,6,1],[2,3,2],[3,5,2],[2,2,0],[4,5,4],[4,4,1],[3,3,0]];
const templates=[
 [[0,0,-3,3,6,0,0],[5,-3,-4,7,3,0,1],[3,0,-3,9,4,0,0],[5,3,-4,7,3,0,1],[7,0,-3,3,3,0,2],[4,0,2,4,4,0,0],[3,-5,2,4,3,0,0],[3,5,2,4,3,0,0],[11,0,5,2,2,0,0],[8,-4,7,2,2,1,2],[6,6,6,3,2,14,5]],
 [[0,-3,-3,5,6,0,0],[0,4,-5,3,5,0,0],[9,-5,-4,9,5,2,4],[9,-2,-5,6,4,0,4],[9,5,-5,6,6,1,1],[10,0,2,4,6,2,1],[10,-5,5,3,3,3,4],[10,2,7,4,2,1,1],[6,7,4,4,2,1,2],[8,-8,1,3,2,0,0],[8,6,-1,3,2,0,2]],
 []
];
const glyphs=[
 '<path d="M2 19q2-5 5-6c2-7 8-11 12 1l3 5z" fill="#efc17e"/><path d="M7 13q3-7 7-5l-2 3-2 1-1 3z" fill="#fff2bd"/>',
 '<path stroke="#f6ce88" stroke-width="2.9" d="m9 15 7-8m-2-2 4 4 3-4-3-3Z" fill="none"/><path d="m4 11 8 8c-9 4-11 1-8-8" fill="#99e5e7"/>',
 '<path fill="#84cdda" d="m1 16 9-6 12 4-9 7z"/><path d="M6 13v-3q4-8 10-3v5" stroke="#ffe1a2" stroke-width="3" fill="none"/>',
 '<path d="M4 3h4v3h3V3h2v3h3V3h4v6l-2 1 1 11H5l1-11-2-1z" fill="#efbe77"/><path d="M4 9h16v2H4z" fill="#bc7937"/><path d="M10 21v-5a2 2 0 1 1 4 0v5" fill="#714328"/>',
 '<path d="M2 6h4v3h4V6h4v3h4V6h4v14H2z" fill="#ffd68f"/><path d="M9 20v-5a3 3 0 0 1 6 0v5" fill="#704427"/><path d="M2 11h20v1H2" fill="#c39054"/>',
 '<path fill="#ebba7b" d="M6 21h12l-1-11H7Z"/><path d="m4 12 8-11 8 11Z" fill="#58c9cd"/><path d="M11 14h2v4h-2z" fill="#734031"/>',
 '<path fill="#ffaf8a" d="M11 21 2 12Q0 6 6 6q1-4 6-2 5-2 6 2 6 0 4 6l-9 9z"/><path fill="none" d="m6 8 6 12m0-15v15m6-12-6 12" stroke="#ffedc8" stroke-width="1.6"/>',
 '<path d="M5 4q6-4 15 0l-5 4 5 4q-6-4-15 0" fill="#ff796b"/><path d="M5 2v20" stroke="#ffe4ad" stroke-width="2"/>',
 '<path d="m12 1 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ff9362"/><circle cx="12" cy="12" r="2" fill="#ffd493"/>',
 '<path d="M11 6q5 4 2 16" stroke="#dc965b" stroke-width="3" fill="none"/><path fill="#9ddc65" d="M11 7Q7 1 1 7l9 1Q3 9 4 15l8-7 8 6q1-5-6-7l9-2q-6-6-11 1Q9 0 6 2z"/>',
 '<path d="M12 6 4 4l-2 6 4-1 1 5-4 3 1 4 8-3 8 3 1-4-4-3 1-5 4 1-2-6z" fill="#b7db71"/><circle cx="12" cy="4" r="3.3" fill="#a1ce64"/><ellipse cx="12" cy="13" rx="6" ry="8" fill="#458879"/><ellipse cx="12" cy="13" rx="4" ry="6" fill="#8ed598"/>',
 '<path d="M2 15h5v-5h5V5h9v15H2" fill="#f0b96e"/><path stroke="#fff0be" stroke-width="2" d="M2 15h5m0-5h5m0-5h9"/>',
];
const icons={
 move:'M3 12h18M12 3v18m-3-15 3-3 3 3M6 9l-3 3 3 3m12-6 3 3-3 3M9 18l3 3 3-3',
 undo:'M9 4 3 10l6 6m-6-6h11a6 6 0 0 1 0 12h-3',
 delete:'M3 6h18M5 6l1 15h12l1-15M9 5V3h6v2m-5 5v7m4-7v7',
 rotate:'M20 9a8 8 0 1 0-1 8M20 3v6h-6',close:'M6 6l12 12M6 18 18 6',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 new:'M4 19V5h10l6 6v8H4ZM14 5v6h6m-12 2h5m-2.5-2.5v5'
};
const svg=(id)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(typeof id==='number'?glyphs[id]:'<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.95" d="'+icons[id]+'"/>')+'</svg>';
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const valid=d=>Array.isArray(d)&&d.length<=24&&d.every(p=>Array.isArray(p)&&p.length===7&&p.every((q,i)=>Number.isInteger(q)&&q>=[0,-10,-10,0,1,0,0][i]&&q<=[11,10,10,10,6,15,5][i]));
const clone=d=>d.map(p=>[...p]);

const css=`
:host{position:absolute;inset:0;color:#f5fbff;font:600 14px/1.25 Arial,sans-serif;z-index:2;isolation:isolate;container-type:size;--gold:#ffdc8a;--edge:#e1f4ff24;--ink:#081e34;--aqua:#86e8ed;--lift:#193852;--sheet:#0c253e}
*{box-sizing:border-box}button{cursor:pointer;background:#14334e;color:inherit;font:inherit;border:1px solid var(--edge);border-radius:12px;min-width:0;padding:0;display:flex;align-items:center;justify-content:center;gap:5px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:hover{background-color:#234768}button:active{transform:translateY(1px)}button:disabled{opacity:.45;cursor:default}button[aria-pressed=true]{background:linear-gradient(145deg,#2a5366,#19384d);color:#ffe4a1;border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)}
:focus{outline:none}:focus-visible,.pad{outline:3px solid var(--aqua);outline-offset:-3px}
[hidden]{display:none!important}svg{width:19px;height:19px;flex:none}b{font-weight:800}p,h1,h2{margin:0}small{line-height:1.2;font-size:10px;color:var(--aqua);letter-spacing:.13em;text-transform:uppercase;font-weight:800}
main{display:grid;position:absolute;inset:0;grid-template-rows:auto 1fr auto;grid-template-areas:'top' 'stage' 'tools';background:var(--ink);overflow:hidden;user-select:none;-webkit-user-select:none}
header{grid-area:top;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 8px) 14px 8px;background:linear-gradient(to right,#143c54,#081e34);border-bottom:1px solid var(--edge)}
h1{font:700 23px Georgia,Arial,sans-serif;letter-spacing:-.03em;color:#ffdd96}header p{margin-left:auto;text-align:right;color:#bbdbed;font-size:11px;max-width:110px}header button{width:42px;height:42px;border-radius:50%}
#stage{grid-area:stage;position:relative;overflow:hidden;min-height:0;background:radial-gradient(circle at 20% 27%,#fff8c4 0 4%,#ffe89480 4.5%,transparent 19%),linear-gradient(#479fce,#cce6e8 24%,#ffe7bb 39%,#f7c491 44%,#3198ac 44.3%,#166881 63%,#183e58 98%);isolation:isolate}
#stage:before{content:'';position:absolute;inset:44% 0 5%;background:repeating-linear-gradient(-1deg,transparent 0 6px,#8bdfe91a 7px 8px),linear-gradient(98deg,transparent 6%,#fff9be77 19%,transparent 30%);mask-image:linear-gradient(black,transparent)}
#stage:after{content:'';position:absolute;bottom:7%;left:7%;width:86%;height:39%;background:radial-gradient(ellipse at center,#021a2dbb 0 34%,transparent 71%);z-index:-1}
canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:none;position:absolute;inset:0}
#turn{position:absolute;inset:auto 0 7px;display:flex;justify-content:center;align-items:center;gap:10px;padding:0 6px;pointer-events:none}
#turn button{width:42px;height:42px;pointer-events:auto;border-radius:50%;background:#092844dd}
#turn button:first-child svg{transform:scaleX(-1)}
#hint{padding:6px 10px;background:#052640df;color:#edfbff;border-radius:18px;font-size:12px;font-weight:650;text-align:center;max-width:min(65%,380px)}
#nameplate{position:absolute;top:8px;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;background:#07263dcb;border-radius:40px;min-width:min(230px,84%);padding:2px;backdrop-filter:blur(10px)}
#nameplate button{background:none;border:0;color:#ffdd96;min-width:38px;min-height:33px;border-radius:50%}
#nameplate b{flex:1;text-align:center;font-size:15px;white-space:nowrap}
#tools{grid-area:tools;background:linear-gradient(to bottom,#103450,#071c34);border-top:1px solid #9ac5d65c;overflow-y:auto;overscroll-behavior:contain;display:grid;align-items:center}
#desk{width:min(100%,620px);margin:auto;display:grid;gap:9px;padding:12px 14px calc(env(safe-area-inset-bottom) + 12px)}
#kit{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
#kit button{display:flex;flex-direction:column;gap:2px;font-size:11px;height:53px;background-color:#061c3080;border-radius:10px}
#kit button svg{width:26px;height:26px}
#tone{display:flex;gap:6px;align-items:center}#tone button{height:37px;flex:1;border:1px solid var(--edge)}
#tone i{background:var(--color);width:21px;height:21px;border-radius:50%;box-shadow:inset 0 -3px 0 #0002}
.actions,.tune,.row{display:flex;gap:6px}.actions button{flex:1;height:42px;font-size:13px}.tune>button{width:19%;flex-direction:column;gap:1px;font-size:11px}
.tune>div{flex:1;display:flex;align-items:stretch;background:#071f35;border-radius:12px;border:1px solid var(--edge)}
.tune div button{height:43px;width:34%;background:transparent;border:none}.tune span{min-width:0;flex:1;font-size:11px;text-align:center;color:#bed2e2;align-self:center}.tune b{display:block;color:#fff1ce;font-size:15px}
.gold{background:linear-gradient(#ffea9b,#ffc040);color:#2d2109;border-color:#ffe6a2;font-weight:800;min-height:46px;flex:1}.gold:hover{filter:brightness(1.08)}
.row button{flex:1;min-height:46px}
#topline{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#bce2f0}
#count{font-size:12px;font-weight:800;color:#fbdfa5}
#cover{position:absolute;z-index:3;inset:0;display:grid;place-items:center;background:#021326a6;padding:14px}
article{width:min(395px,100%);padding:22px;display:grid;gap:13px;border-radius:23px;border:1px solid #cae8f540;box-shadow:0 26px 60px #0006;background:linear-gradient(155deg,#173b57,#091d35);max-height:95%;overflow-y:auto}article button{height:46px}article h2{font:700 25px Georgia,Arial,sans-serif;color:#ffe0a0}article p{color:#d7f3fd;font-size:14px;font-weight:500;line-height:1.5}
@container (max-width:390px){#desk{padding:9px 9px calc(9px + env(safe-area-inset-bottom));gap:7px}#kit{gap:3px}#kit button{font-size:10px}.actions button{gap:3px;font-size:11px}.actions svg{width:15px;height:15px}.tune>div{flex:1}.tune span{font-size:10px}.tune>button{min-width:49px}#stage #hint{font-size:11px}.actions,.tune{gap:4px}}
@container (max-height:710px){header{padding:calc(env(safe-area-inset-top) + 4px) 8px 4px}h1{font-size:19px}header small{display:none}header button{width:36px;height:36px}#desk{gap:5px;padding-top:7px;padding-bottom:calc(6px + env(safe-area-inset-bottom))}#kit button{height:43px;gap:1px}#kit button svg{width:21px;height:21px}.actions button{height:36px}#tone button{height:32px}.tune div button,.gold{min-height:0;height:39px}#turn{bottom:4px}#nameplate{top:4px}#turn button{height:36px;width:36px}#tools{max-height:56cqh}}
@container (min-width:840px){main{grid-template-areas:'top top' 'stage tools';grid-template-rows:auto 1fr;grid-template-columns:1fr min(420px,43%)}header{padding:12px 24px;gap:16px}h1{font-size:28px}header p{font-size:13px;max-width:200px}#tools{border-left:1px solid var(--edge);border-top:0;max-height:100cqh}#desk{padding:20px;gap:14px}#kit{grid-template-columns:repeat(4,1fr);gap:7px}#kit button{height:clamp(52px,9cqh,80px);font-size:13px;gap:4px}#kit button svg{width:31px;height:31px}#tone button{height:44px}#turn{bottom:18px}#hint{font-size:14px;padding:11px 18px}#turn button{height:48px;width:48px}#nameplate{top:18px;padding:4px 8px;gap:8px}#nameplate b{font-size:17px}#nameplate button{height:39px}.actions button{font-size:12px;flex-direction:column;height:54px}}
@container (min-width:560px) and (max-height:530px){
 main{grid-template-areas:'top top' 'stage tools';grid-template-rows:auto 1fr;grid-template-columns:minmax(0,1fr) min(365px,52%)}
 header{padding:4px max(10px,env(safe-area-inset-right)) 4px max(10px,env(safe-area-inset-left))}
 #stage{margin-left:env(safe-area-inset-left)}
 #tools{max-height:none;border-top:none;padding-right:env(safe-area-inset-right)}
 #desk{padding:7px 8px calc(7px + env(safe-area-inset-bottom));gap:5px}
 #kit{grid-template-columns:repeat(6,1fr);gap:3px}#kit button,.actions button{font-size:10px;height:42px;gap:2px}
 #kit button svg{width:20px;height:20px}#tone button{height:31px}
 .tune span,.tune>button{font-size:10px}.tune>button{min-width:48px}
 #hint{font-size:10px}#turn{bottom:4px}#nameplate{top:4px;padding:2px;gap:0}#nameplate b{font-size:13px}#nameplate button{height:32px}
 #turn button{height:36px;width:36px}
}
`;
function table(canvas,light){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!light,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.05,80),key=new T.DirectionalLight(0xffebc8,2.36);
 key.position.set(-4,7,2);scene.add(key,new T.HemisphereLight(0xfffaff,0xedbbb0,1.74));
 const V=(...args)=>new T.Vector3(...args);
 const ring=new T.Mesh(new T.CircleGeometry(1.505,56),new T.MeshBasicMaterial({color:0xe2ad6e,side:T.DoubleSide}));
 scene.add(ring);ring.position.y=-.006;ring.rotation.x=-Math.PI/2;
 let work,width=1,height=1,yaw=.3,dim=1;
 const project=(x,y,z)=>{const v=V(x,y,z).project(cam);return [(v.x+1)*width*.5,(1-v.y)*height*.5]};
 function draw(){
  if(!work)return;
  const pitch=.535,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  // Fit even tall towers and wide designs between the name and rotation strip.
  const y=Math.max(.23,dim*.33),fov=Math.tan(cam.fov*Math.PI/360);
  const hv=fov*clamp((height-(height>400?150:95))/height,.5,.92),hw=fov*cam.aspect*.93;
  let d=0;
  const pos=work.children[0].geometry.attributes.position.array;
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],v=pos[i+1]-y,z=pos[i+2],w=x*sy+z*cy;
   d=Math.max(d,w*cp+v*sp+Math.max(Math.abs(x*cy-z*sy)/hw,Math.abs(v*cp-w*sp)/hv))
  }
  cam.position.set(d*sy*cp,y+d*sp,d*cy*cp);
  cam.lookAt(0,y,0);cam.updateMatrixWorld();renderer.render(scene,cam)
 }
 function clear(){if(work){scene.remove(work);work.children[0].geometry.dispose();work.children[0].material.dispose()}}
 function update(design){clear();work=sculpture(design);dim=work.children[0].geometry.boundingBox.max.y;scene.add(work);draw()}
 function coords(clientX,clientY){
  const rect=canvas.getBoundingClientRect(),x=clientX-rect.left,y=clientY-rect.top;
  const v=V(2*x/width-1,1-2*y/height,.5).unproject(cam).sub(cam.position);
  const k=(.105-cam.position.y)/v.y;
  const xx=cam.position.x+v.x*k,zz=cam.position.z+v.z*k;
  return {x,z:y,xx:xx/step,zz:zz/step,inside:k>0&&Math.hypot(xx,zz)<=1.52}
 }
 function pick(design,p){
  let best=Infinity,idx=-1;
  design.forEach((a,i)=>{
   const part=place(a),[x,y]=project(part.x,.11,part.z);
   const top=project(part.x,.11+(part.k<3?.14:part.h*.061+.55*part.r),part.z)[1];
   const d=Math.hypot(p.x-x,p.z-clamp(p.z,top,y));
   const range=Math.max(20,Math.hypot(...project(part.x+part.r*Math.cos(yaw),.11,part.z-part.r*Math.sin(yaw)).map((v,j)=>v-(j?y:x))));
   if(d<range&&d<=best){best=d;idx=i}
  });return idx
 }
 function resize(){
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
  const dpr=Math.min(light?1:1.75,window.devicePixelRatio||1,Math.sqrt(1350000/(width*height)));
  renderer.setDrawingBufferSize(width,height,dpr);
  cam.aspect=width/height;cam.updateProjectionMatrix();draw()
 }
 return {update,coords,resize,pick,project,turn(angle){yaw+=angle;draw()},get yaw(){return yaw},
  dispose(){clear();ring.geometry.dispose();ring.material.dispose();renderer.dispose();renderer.forceContextLoss()}}
}

export function openStudio({container,player,submit,close,cue,light=false}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 const $=s=>root.querySelector(s);
 const on=(el,name,cb,capture=false)=>el.addEventListener(name,cb,{signal:ac.signal,capture});
 const button=(id,icon,label,text='')=>'<button type="button" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+svg(icon)+text+'</button>';
 const meter=(id,label)=>'<div>'+button(id+'Dn','minus','Less '+label)+'<span>'+label+'<b id="'+id+'"></b></span>'+button(id+'Up','plus','More '+label)+'</div>';
 container.append(host);
 root.innerHTML=`<style>${css}
 #pointer{position:absolute;pointer-events:none;transform:translate(-50%,-50%);width:33px;height:22px;border-radius:50%;background:#31ded455;box-shadow:0 0 0 2px #05334f93,inset 0 0 0 3px #fff;display:grid;place-items:center;color:#082644;font:800 15px Arial,sans-serif}
 </style>
 <main role="dialog" aria-modal="true" aria-label="Sand Studio">
 <header><div><small>Boardwalk • Beach</small><h1>Sand Studio</h1></div><p id="saved" role="status"></p>${button('leave','close','Close studio')}</header>
 <div id="stage">
 <canvas tabindex="0" aria-label="Sculpture. Use arrows to aim and Space to place."></canvas>
 <div id="pointer" hidden>+</div>
 <div id="nameplate">${button('prev','prev','Previous sculpture name')}<b id="title"></b>${button('next','next','Next sculpture name')}</div>
 <div id="turn">${button('left','rotate','Turn view left')}<div id="hint" role="status"></div>${button('right','rotate','Turn view right')}</div>
 </div>
 <section id="tools" aria-label="Sculpture tools"><div id="desk">
 <div id="topline"><small id="mode">Sculpt & decorate</small><span id="count"></span></div>
 <div id="kit">${tools.map((t,i)=>button('tool'+i,i,t,t)).join('')}</div>
 <div id="tone">${palette.map((c,i)=>'<button id="tone'+i+'" aria-label="'+swatches[i]+'" title="'+swatches[i]+'"><i style="--color:#'+c.toString(16)+'"></i></button>').join('')}</div>
 <div class="tune">${meter('size','Size')}${meter('rise','Height')}${button('rotate','rotate','Rotate piece','Turn')}</div>
 <div class="actions">${button('move','move','Move and edit pieces','Edit')}${button('delete','delete','Delete selected piece','Delete')}${button('undo','undo','Undo change','Undo')}${button('new','new','New or blank design','New')}</div>
 <button id="publish" class="gold">Enter contest</button>
 </div></section>
 <div id="cover" hidden><article aria-label="Studio confirmation" role="dialog"><h2></h2><p></p><div id="options" style="display:grid;gap:8px"></div><button id="cancel">Keep editing</button></article></div>
 </main>`;
 const canvas=$('canvas'),pointer=$('#pointer'),cover=$('#cover'),saveStatus=$('#saved'),options=$('#options'),hint=$('#hint');
 const storageKey='bw.sand.studio.v1.'+String(player),history=[];
 let current={name:0,parts:clone(templates[0])},empty=true;
 try{
  const d=JSON.parse(localStorage.getItem(storageKey));
  if(d&&valid(d.parts)&&Number.isInteger(d.name)&&names[d.name]){current=d;empty=false}
 }catch{}
 let view;
 try{view=table(canvas,light)}catch(err){host.remove();throw err}
 let edit=false,sel=-1,tool=3,recipe=[3,0,0,5,3,0,0],keyX=0,keyZ=6,cursor=false;
 let killed=false,busy=false,pending=null,frame=0,notice,armed=false,padMode=false,padFocus=null,padBefore=[],repeat=0,prior=0,stepped=0,orbited=0;
 const sound=key=>{try{cue?.(key)}catch{}};
 const setPress=(node,b)=>node.setAttribute('aria-pressed',String(b));
 const selected=()=>sel<0?recipe:current.parts[sel];
 function store(){
  try{localStorage.setItem(storageKey,JSON.stringify(current));saveStatus.textContent='Draft saved here'}
  catch{saveStatus.textContent='Draft not saved'}
 }
 function checkpoint(){
  history.push({name:current.name,parts:clone(current.parts)});if(history.length>45)history.shift()
 }
 function tip(text){
  clearTimeout(notice);
  const help=padMode?'Stick to aim · A to place · D-pad for tools':matchMedia('(pointer:coarse)').matches?'Tap sand to add · Edit to move':'Click sand to add · Edit to move';
  hint.textContent=text||(edit?(sel>=0?'Drag the selected piece to move':'Select a piece on the sand'):help);
  if(text)notice=setTimeout(()=>tip(),2400)
 }
 function pointerAt(){
  pointer.hidden=sel<0&&!cursor;
  if(pointer.hidden)return;
  const loc=sel>=0?place(selected()):place([tool,keyX,keyZ,...recipe.slice(3)]);
  const [x,y]=view.project(loc.x,.115,loc.z);
  pointer.style.left=x+'px';pointer.style.top=y+'px';
  pointer.style.backgroundColor=sel<0?'#31ded455':'#ffde6de6'
 }
 function sync(rebuild=true){
  if(rebuild)view.update(current.parts);
  const p=selected(),k=p[0],canEdit=!edit||sel>=0;
  $('#count').textContent=current.parts.length+' / 24 pieces';
  $('#title').textContent=names[current.name];
  $('#mode').textContent=edit?(sel<0?'Select a piece':'Edit '+tools[k]):'Sculpt & decorate';
  tools.forEach((_,i)=>setPress($('#tool'+i),i===k&&canEdit));
  swatches.forEach((_,i)=>{const b=$('#tone'+i);b.disabled=!canEdit||![5,6,7,8,9,10].includes(k);setPress(b,i===p[6]&&!b.disabled)});
  setPress($('#move'),edit);
  $('#size').textContent=p[4];$('#rise').textContent=p[3];
  for(const [id,j,min,max] of [['size',4,1,6],['rise',3,0,10]]){
   $('#'+id+'Dn').disabled=!canEdit||p[j]<=min;
   $('#'+id+'Up').disabled=!canEdit||p[j]>=max
  }
  $('#undo').disabled=!history.length;$('#delete').disabled=sel<0;
  $('#publish').disabled=current.parts.length===0;
  $('#rotate').disabled=!canEdit||k<3;
  pointerAt()
 }
 function changeTool(k){
  edit=false;sel=-1;tool=k;
  const [size,h,c]=defaults[k];
  recipe=[k,0,0,h,size,0,c];tip(k<3?['Tap to raise the sand','Tap to dig a hollow','Tap to soften the sand'][k]:'Place '+tools[k].toLowerCase()+' on the sand');sync(false)
 }
 function mutate(j,v){
  if(edit&&sel<0)return;
  const p=selected();
  if(p[j]===v)return;
  if(sel>=0)checkpoint();
  p[j]=v;
  if(sel>=0)store();
  sync(sel>=0);
  if(sel<0&&j===5)tip('Turned '+v*22.5+'°')
 }
 function undo(){
  if(!history.length)return;
  current=history.pop();sel=-1;edit=false;store();sync();tip('Change undone')
 }
 function add(x,z){
  if(current.parts.length>=24){tip('24 pieces • Edit or undo to make space');return}
  const p=[tool,x,z,...recipe.slice(3)];
  if(current.parts.some(q=>q.every((v,i)=>p[i]===v))&&tool>2){tip('That piece is already there');return}
  checkpoint();current.parts.push(p);sound('toss');store();sync();tip()
 }
 function modal(title,body,items){
  $('article h2').textContent=title;$('article p').textContent=body;options.replaceChildren();
  const buttons=items.map(([label,action],i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;if(i===0)b.className='gold';return b
  });
  options.append(...buttons);cover.hidden=false;$('#tools').inert=true;$('#stage').inert=true;$('header').inert=true;
  focus($('#cancel'))
 }
 function dismiss(){
  if(busy)return;
  cover.hidden=true;$('#tools').inert=false;$('#stage').inert=false;$('header').inert=false;focus(null)
 }
 function fresh(i){
  checkpoint();current={parts:clone(templates[i]),name:i===2?4:i};sel=-1;edit=false;store();dismiss();sync();tip()
 }
 async function publish(){
  if(busy||killed||!current.parts.length||!valid(current.parts))return;
  busy=true;$('#cancel').disabled=true;
  const go=options.firstElementChild;go.disabled=true;go.textContent='Submitting…';
  try{
   await submit(current.name,clone(current.parts));
  }catch(err){
   if(killed)return;
   busy=false;$('#cancel').disabled=false;go.disabled=false;go.textContent='Try again';
   $('article p').textContent=err?.message||'Couldn’t submit. Try again.';focus($('#cancel'));return
  }
  if(!killed){busy=false;sound('point');leave()}
 }
 function leave(){if(killed)return;cleanup();close?.()}
 function back(){if(!cover.hidden)dismiss();else leave()}
 function focus(el){
  padFocus?.classList.remove('pad');padFocus=el;
  if(!padFocus){canvas.focus({preventScroll:true});return}
  if(padMode)el.classList.add('pad');
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function moveFocus(d){
  const nodes=[...(cover.hidden?root:cover).querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetWidth);
  if(!nodes.length)return;
  const cur=padFocus||root.activeElement;
  let best=null,dist=Infinity;
  if(nodes.includes(cur)){
   const loc=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
   const [x,y]=loc(cur);
   for(const b of nodes){
    const [bx,by]=loc(b),dx=bx-x,dy=by-y;
    const axis=[-dy,dy,-dx,dx][d],cost=axis+Math.abs(d<2?dx:dy)*2;
    if(axis>4&&cost<dist){best=b;dist=cost}
   }
  }else best=cover.hidden?$('#tool'+tool):$('#cancel');
  if(best)focus(best)
 }
 const click=(id,action)=>on($('#'+id),'click',action);
 tools.forEach((_,i)=>click('tool'+i,()=>{changeTool(i);cursor=padMode;focus(null);pointerAt()}));
 swatches.forEach((_,i)=>click('tone'+i,()=>mutate(6,i)));
 for(const sign of [-1,1]){
  click('size'+(sign>0?'Up':'Dn'),()=>mutate(4,clamp(selected()[4]+sign,1,6)));
  click('rise'+(sign>0?'Up':'Dn'),()=>mutate(3,clamp(selected()[3]+sign,0,10)));
  click(sign>0?'next':'prev',()=>{checkpoint();current.name=(current.name+sign+names.length)%names.length;store();sync(false)});
  click(sign>0?'right':'left',()=>{view.turn(sign*Math.PI/8);pointerAt()})
 }
 click('rotate',()=>mutate(5,(selected()[5]+1)%16));
 click('move',()=>{edit=!edit;sel=-1;cursor=padMode;focus(null);sync(false);tip()});
 click('delete',()=>{if(sel>=0){checkpoint();current.parts.splice(sel,1);sel=-1;store();sync();tip('Piece removed')}});
 click('undo',undo);click('leave',back);click('cancel',dismiss);
 click('new',()=>modal('Start a sculpture','Choose a starting point. Undo brings back this design.',[['Blank sand',()=>fresh(2)],['Coral Keep',()=>fresh(0)],['Turtle Cay',()=>fresh(1)]]));
 click('publish',()=>modal('Enter “'+names[current.name]+'”?','One entry per 48-hour round. Everyone can see it on the beach. Your design locks when you submit.',[['Confirm entry',publish]]));
 function roundGrid(x,z){
  const f=Math.min(1,11.6/(Math.hypot(x,z)||1));
  return [clamp(Math.round(x*f),-10,10),clamp(Math.round(z*f),-10,10)]
 }
 function select(i){
  edit=true;sel=i;
  if(i>=0){keyX=current.parts[i][1];keyZ=current.parts[i][2]}
  sync(false);tip()
 }
 function movePiece(x,z,first){
  if(sel<0)return;
  const p=selected();if(x===p[1]&&z===p[2])return;
  if(first)checkpoint();p[1]=keyX=x;p[2]=keyZ=z;
  store();sync()
 }
 on(canvas,'contextmenu',e=>e.preventDefault());
 on(canvas,'pointerdown',e=>{
  if(pending||!cover.hidden)return;
  focus(null);cursor=false;
  const pos=view.coords(e.clientX,e.clientY);
  const grab=edit&&e.button===0?view.pick(current.parts,pos):-1;
  if(edit&&e.button===0)select(grab);
  pending={id:e.pointerId,x:e.clientX,y:e.clientY,pos,grab,moved:false,turn:e.button===2||e.shiftKey||!pos.inside&&grab<0};
  canvas.setPointerCapture(e.pointerId)
 });
 on(canvas,'pointermove',e=>{
  const p=pending;
  if(!p||p.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(Math.hypot(dx,dy)<6&&!p.moved)return;
  if(p.grab<0||p.turn){
   p.turn=true;view.turn(-dx*.011);p.x=e.clientX;p.y=e.clientY;pointerAt()
  }else{
   const q=view.coords(e.clientX,e.clientY),[x,z]=roundGrid(q.xx,q.zz);
   if(q.inside&&Number.isFinite(x+z)&&(selected()[1]!==x||selected()[2]!==z)){
    movePiece(x,z,!p.moved);p.moved=true
   }
  }
 });
 on(canvas,'pointerup',e=>{
  const p=pending;if(!p||p.id!==e.pointerId)return;
  pending=null;
  if(!p.turn&&!edit&&p.pos.inside)add(...roundGrid(p.pos.xx,p.pos.zz))
 });
 on(canvas,'lostpointercapture',()=>pending=null);
 function nudge(dx,dz){
  cursor=true;focus(null);
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw);
  [keyX,keyZ]=roundGrid(keyX+dx*c+dz*s,keyZ+dz*c-dx*s);
  if(sel>=0)movePiece(keyX,keyZ,true);
  pointerAt()
 }
 function action(){
  if(!cover.hidden){if(padFocus?.isConnected)padFocus.click();return}
  if(edit){
   if(sel>=0){select(-1);return}
   const [x,z]=view.project(keyX*step,.12,keyZ*step);
   select(view.pick(current.parts,{x,z}));
   if(sel<0)tip('Aim at a piece to edit it')
  }else add(keyX,keyZ)
 }
 on(window,'keydown',e=>{
  if(killed||e.isComposing)return;
  e.stopImmediatePropagation();padMode=false;
  if(e.key==='Tab'){
   e.preventDefault();
   const list=[...(cover.hidden?root:cover).querySelectorAll('button,canvas')].filter(b=>b.offsetWidth&&!b.disabled);
   const idx=list.indexOf(root.activeElement);
   const next=list[(idx+(e.shiftKey?-1:1)+list.length)%list.length];
   if(next)focus(next===canvas?null:next);return
  }
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return}
  if(!cover.hidden)return;
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();if(!e.repeat)undo();return}
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(dir){e.preventDefault();nudge(...dir);return}
  if(e.key==='Enter'||e.code==='Space'){
   if(root.activeElement?.matches('button'))return;
   e.preventDefault();if(!e.repeat)action()
  }
 },true);
 on(window,'keyup',e=>e.stopImmediatePropagation(),true);
 on(host,'pointerdown',()=>{padMode=false;padFocus?.classList.remove('pad');padFocus=null},true);
 function pad(now){
  if(killed)return;
  frame=requestAnimationFrame(pad);
  if(document.hidden||busy||now-prior<30)return;
  prior=now;
  let g;try{g=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected!==false)}catch{}
  if(!g){armed=false;return}
  const currentButtons=g.buttons.map(q=>q?.pressed);
  const edge=i=>currentButtons[i]&&!padBefore[i];
  const axes=g.axes||[],x=axes[0]||0,y=axes[1]||0,u=axes[2]||0;
  if(!armed){armed=!currentButtons.some(Boolean);padBefore=currentButtons;return}
  const d=[12,13,14,15].findIndex(i=>currentButtons[i]);
  const step=Math.hypot(x,y)>.48;
  if(!currentButtons.some(Boolean)&&!step&&Math.abs(u)<.46){padBefore=currentButtons;repeat=stepped=0;return}
  if(!padMode){padMode=true;cursor=true;tip();pointerAt()}
  if(edge(1)){back();padBefore=currentButtons;return}
  if(d>=0&&repeat<=now){moveFocus(d);repeat=now+(edge(12+d)?340:160)}
  if(cover.hidden){
   if(step&&stepped<=now){nudge(Math.abs(x)>.44?Math.sign(x):0,Math.abs(y)>.44?Math.sign(y):0);stepped=now+147}
   if(Math.abs(u)>.45&&orbited<=now){view.turn(u*.125);pointerAt();orbited=now+62}
   if(edge(4)||edge(5)){changeTool((tool+(edge(4)?-1:1)+tools.length)%tools.length);focus(null)}
   if(edge(2))undo();
   if(edge(3))$('#move').click();
   if(edge(9)&&current.parts.length)$('#publish').click();
  }
  if(edge(0)){if(padFocus?.isConnected&&!padFocus.disabled)padFocus.click();else if(cover.hidden)action()}
  padBefore=currentButtons
 }
 const resize=new ResizeObserver(()=>{if(!killed){view.resize();pointerAt()}});
 function cleanup(){
  if(killed)return;
  killed=true;clearTimeout(notice);cancelAnimationFrame(frame);ac.abort();resize.disconnect();view.dispose();host.remove()
 }
 try{
  resize.observe(canvas);view.resize();sync();
  if(empty)saveStatus.textContent='Try a starter or New';else saveStatus.textContent='Draft restored';
  tip();focus(null);frame=requestAnimationFrame(pad)
 }catch(err){cleanup();throw err}
 return cleanup
}
