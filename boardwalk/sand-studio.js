import {pixelRatio} from './coast-performance.js';
// A local sand table. No server calls until the player confirms their entry.
import {setBeach} from './sand-themes.js?v=18a1fb25';
import * as T from './three.js?v=18a1fb25';
import {names,sculpture,place,palette,step} from './sand-model.js?v=18f5be870a';
const tools=['Mound','Carve','Smooth','Tower','Gate','Spire','Shell','Flag','Starfish','Palm','Turtle','Steps'];
const swatches=['Honey','Lagoon','Coral','Orchid','Leaf','Pearl'];
const defaults=[[6,8,0],[6,9,0],[6,4,0],[3,5,0],[4,4,0],[3,6,1],[2,3,2],[3,5,2],[2,2,0],[4,5,4],[4,4,1],[3,3,0]];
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
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.05,80);
 const key=new T.DirectionalLight(0xffe8bf,2.55),fill=new T.DirectionalLight(0xbbe8ff,.64);
 key.position.set(-6,5,3);fill.position.set(3,3,-5);
 scene.add(key,fill,new T.HemisphereLight(0xfffaff,0xf2b08e,1.32));
 const base=new T.Mesh(new T.CircleGeometry(1.505,64),new T.MeshBasicMaterial({color:0xd09456,side:T.DoubleSide}));
 base.position.y=-.006;base.rotation.x=-Math.PI/2;scene.add(base);
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,transparent:true});
 const brush={value:new T.Vector3(0,0,-1)},ink={value:new T.Color()};
 // Keep shader programs and depth pass alive while a fingertip moves between cells.
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const land=solid.clone();land.flatShading=true;land.onBeforeCompile=coat;
 const tint=solid.clone();tint.transparent=true;tint.opacity=.66;tint.depthWrite=false;
 tint.forceSinglePass=true;tint.emissive.setHex(0x073432);
 tint.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=1.-smoothstep(.08,.46,abs(dot(normal,normalize(vViewPosition))));
   outgoingLight=mix(outgoingLight,vec3(.16,.93,1.),.78*rim);
   #include <opaque_fragment>`)
 };
 const V=(...v)=>new T.Vector3(...v);
 let work,meta,ground,parts=[],tops=[],ghost,aim,aimKey='',changed=false;
 let width=1,height=1,yaw=.3,frame=0,cy=.25,d=7;
 const pitch=.635,sp=Math.sin(pitch),cp=Math.cos(pitch);
 const project=(x,y,z)=>{const v=V(x,y,z).project(cam);return [(v.x+1)*width*.5,(1-v.y)*height*.5]};
 function draw(){
  if(!work)return;
  cam.position.set(d*Math.sin(yaw)*cp,cy+d*sp,d*Math.cos(yaw)*cp);
  cam.lookAt(0,cy,0);cam.updateMatrixWorld();
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,cam)})
 }
 // Fit the turntable over a full orbit. Pre-fit a tool when it is chosen,
 // so moving a tall ghost cannot change where the fingertip will land.
 function fit(){
  if(!work)return;
  const f=Math.tan(cam.fov*Math.PI/360),hw=f*cam.aspect*.935;
  const hv=f*clamp(1-(height>500?146:height>380?116:96)/height,.53,.94);
  const across=Math.hypot(cp,1/hw);
  let wide=1.51*across,top=1.12*(cp/hv+sp)+.77*(sp/hv-cp);
  function include(r,y){
   wide=Math.max(wide,r*across+y*sp);
   top=Math.max(top,y*(cp/hv+sp)+r*(sp/hv-cp))
  }
  const pos=work.geometry.attributes.position.array;
  for(let i=meta.offsets[0];i<pos.length;i+=3)include(Math.hypot(pos[i],pos[i+2]),pos[i+1]);
  if(meta.tool){
   const p=place(meta.tool),probe=sculpture([],{ghost:meta.tool,material:solid}).children[0];
   const lift=probe.geometry.boundingBox.max.y-.106;
   drop(probe);
   const radius=p.r*meta.footprints[p.k];
   // Check each valid snap point once, rather than refitting at pointer frequency.
   for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
    const s=Math.min(step,(1.48-radius)/(Math.hypot(i,j)||1)),x=i*s,z=j*s;
    include(Math.hypot(x,z)+radius,lift+meta.heightAt(x,z))
   }
   if(p.k===7)parts.forEach((a,i)=>{
    const t=place(a);
    if(t.k===3||t.k===5)include(Math.min(1.48,Math.hypot(t.x,t.z)+radius+.65*t.r),Math.min(1.992,tops[i]+lift))
   })
  }
  meta.top=top;meta.wide=wide;meta.hw=hw;meta.hv=hv;
  reframe()
 }
 function toolKey(a){return a&&a[0]>=3?a[0]+'/'+a[3]+'/'+a[4]:''}
 function prepare(part){
  if(!work||toolKey(part)===toolKey(meta.tool))return;
  if(aim&&toolKey(part)!==toolKey(aim))preview(null);
  meta.tool=toolKey(part)?[part[0],0,0,...part.slice(3)]:null;
  fit()
 }
 function reframe(){
  let {wide,top,hw,hv}=meta;
  const bottom=1.51*(cp+sp/hv);
  if(ghost&&toolKey(aim)!==toolKey(meta.tool)){
   const h=ghost.geometry.boundingBox.max.y;
   wide=Math.max(wide,1.49*Math.hypot(cp,1/hw)+h*sp);
   top=Math.max(top,h*(cp/hv+sp)+1.49*(sp/hv-cp))
  }
  cy=Math.max(.22,(top-bottom)*hv/(2*cp));
  d=Math.max(wide-cy*sp,bottom+cy*(cp/hv-sp));
  draw()
 }
 // Draw the brush on the actual surface so its edge follows the slope at every zoom.
 function coat(shader){
  shader.uniforms.uBrush=brush;shader.uniforms.uInk=ink;
  shader.vertexShader='varying vec3 sandXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsandXYZ=position;');
  shader.fragmentShader='varying vec3 sandXYZ;uniform vec3 uBrush,uInk;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 cell=fract(floor(sandXYZ*168.)*.1031);
   cell+=dot(cell,cell.yzx+33.33);
   float fleck=fract((cell.x+cell.y)*cell.z);
   outgoingLight*=mix(.94,1.055,fleck);
   // Add depth in hollows and a sunlit ridge to raised sand, even at phone scale.
   float lift=smoothstep(.125,.45,sandXYZ.y);
   float low=(1.-smoothstep(.03,.095,sandXYZ.y))*(1.-smoothstep(1.1,1.18,length(sandXYZ.xz)));
   outgoingLight*=vec3(1.)+vec3(.13,.18,.24)*lift-vec3(.33,.45,.53)*low;
   if(uBrush.z>0.) {
    float r=length(sandXYZ.xz-uBrush.xy),px=max(.001,fwidth(r)),edge=abs(r-uBrush.z)/px;
    float fill=1.-smoothstep(uBrush.z-px,uBrush.z+px,r);
    float bands=abs(fract(sandXYZ.y*12.5+.5)-.5)/max(.001,12.5*fwidth(sandXYZ.y));
    float contour=(1.-smoothstep(.08,.9,bands))*smoothstep(.12,.22,sandXYZ.y);
    outgoingLight=mix(outgoingLight,uInk,.19*fill);
    outgoingLight*=1.-.24*contour*fill;
    outgoingLight=mix(outgoingLight,vec3(.008,.065,.09),.91*(1.-smoothstep(1.5,3.,edge)));
    outgoingLight=mix(outgoingLight,mix(uInk,vec3(1.),.55),1.-smoothstep(.45,1.35,edge));
   }
   #include <opaque_fragment>`)
 }
 function drop(mesh){
  if(!mesh)return;
  scene.remove(mesh);mesh.geometry.dispose();
 }
 function update(design){
  drop(work);parts=design;meta={material:solid};
  work=sculpture(parts,meta).children[0];scene.add(work);
  const g=work.geometry,a=g.attributes.position.array,n=meta.offsets[0];
  ground=a.slice(0,n);changed=false;
  // Only the terrain receives the brush. Towers and flags remain clear in front of it.
  g.addGroup(0,n/3,0);g.addGroup(n/3,(a.length-n)/3,1);
  work.material=[land,solid];
  tops=parts.map((part,j)=>{
   let y=0;for(let i=meta.offsets[j]+1;i<meta.offsets[j+1];i+=3)y=Math.max(y,a[i]);
   return y
  });
  fit();aimKey='!';preview(aim)
 }
 function sculpt(p){
  const attr=work.geometry.attributes.position,a=attr.array;
  a.set(ground);
  if(p){
   const R=brush.value.z;
   for(let i=0;i<meta.surface;i+=3){
    const x=a[i],z=a[i+2];
    if(Math.abs(x-p.x)<=R&&Math.abs(z-p.z)<=R)a[i+1]=meta.heightAt(x,z,p)
   }
   // Keep decorative sand chips on the forecast surface too.
   for(let i=meta.surface;i<ground.length;i+=9){
    const delta=meta.heightAt(a[i+3],a[i+2],p)+.003-ground[i+1];
    for(let j=1;j<=7;j+=3)a[i+j]+=delta
   }
  }
  attr.clearUpdateRanges();attr.addUpdateRange(0,ground.length);attr.needsUpdate=true;changed=!!p
 }
 function preview(part){
  aim=part;
  const k=part?part.join(','):'';
  if(!work||aimKey===k)return;
  aimKey=k;
  const p=part&&place(part);
  brush.value.set(p?.x||0,p?.z||0,p?p.r*meta.footprints[p.k]:-1);
  if(p)ink.value.set([0xffbc32,0xff6349,0x35bfee][p.k]||0x18dad0);
  const terrain=p&&p.k<3?p:null;
  if(changed||terrain)sculpt(terrain);
  if(!p||terrain){drop(ghost);ghost=null}
  else{
   const next=sculpture(parts,{ghost:part,material:tint}).children[0];
   const g=ghost?.geometry,src=next.geometry;
   if(g&&g.attributes.position.count===src.attributes.position.count){
    // Same topology: update existing GPU buffers instead of reallocating on every move.
    for(const name of ['position','color','normal']){
     g.attributes[name].array.set(src.attributes[name].array);g.attributes[name].needsUpdate=true
    }
    g.boundingBox.copy(src.boundingBox);g.boundingSphere=null;src.dispose()
   }else{
    drop(ghost);ghost=next;
    // A depth prepass keeps the far side of a translucent piece from bleeding through.
    const shell=new T.Mesh(ghost.geometry,depth);shell.renderOrder=1;
    ghost.renderOrder=2;ghost.add(shell);scene.add(ghost)
   }
  }
  reframe()
 }
 function marker(part){
  const p=place(part),i=parts.indexOf(part);
  const y=i>=0&&p.k>=3?tops[i]:part===aim&&ghost?ghost.geometry.boundingBox.max.y:
   meta.heightAt(p.x,p.z,part===aim&&p.k<3?p:null);
  return project(p.x,y,p.z)
 }
 // Intersect the actual triangles, not a flat plane. The original surface stays
 // pickable during a preview, so the hovered mound cannot move its own cursor.
 function hit(x,y,a,start,end){
  const o=cam.position,v=V(2*x/width-1,1-2*y/height,.5).unproject(cam).sub(o);
  let best=Infinity,index=-1;
  for(let i=start;i<end;i+=9){
   const ax=a[i],ay=a[i+1],az=a[i+2],bx=a[i+3]-ax,by=a[i+4]-ay,bz=a[i+5]-az;
   const cx=a[i+6]-ax,cy=a[i+7]-ay,cz=a[i+8]-az;
   const px=v.y*cz-v.z*cy,py=v.z*cx-v.x*cz,pz=v.x*cy-v.y*cx,det=bx*px+by*py+bz*pz;
   if(Math.abs(det)<1e-12)continue;
   const sx=o.x-ax,sy=o.y-ay,sz=o.z-az,u=(sx*px+sy*py+sz*pz)/det;
   if(u< -1e-6||u>1.000001)continue;
   const qx=sy*bz-sz*by,qy=sz*bx-sx*bz,qz=sx*by-sy*bx,w=(v.x*qx+v.y*qy+v.z*qz)/det;
   if(w< -1e-6||u+w>1.000001)continue;
   const t=(cx*qx+cy*qy+cz*qz)/det;
   if(t>0&&t<best){best=t;index=i}
  }
  const t=index<0?-o.y/v.y:best;
  return {index,xx:o.x+v.x*t,zz:o.z+v.z*t}
 }
 function coords(clientX,clientY){
  const rect=canvas.getBoundingClientRect(),x=clientX-rect.left,y=clientY-rect.top;
  const {index,xx,zz}=hit(x,y,ground,0,meta.surface);
  return {x,z:y,xx:xx/step,zz:zz/step,inside:index>=0||Math.hypot(xx,zz)<=1.52}
 }
 function pick(design,p){
  const {index}=hit(p.x,p.z,work.geometry.attributes.position.array,0,work.geometry.attributes.position.array.length);
  if(index>=meta.offsets[0])return meta.offsets.findIndex(i=>i>index)-1;
  let best=Infinity,idx=-1;
  design.forEach((a,i)=>{
   const q=place(a),h=meta.heightAt(q.x,q.z),[x,y]=project(q.x,h,q.z);
   const top=q.k>=3?project(q.x,tops[i],q.z)[1]:y;
   const d=Math.hypot(p.x-x,p.z-clamp(p.z,top,y));
   const radius=q.r*meta.footprints[q.k];
   const reach=project(q.x+radius*Math.cos(yaw),h,q.z-radius*Math.sin(yaw))[0]-x;
   if(d<=Math.max(22,q.k<3?reach:12)&&d<=best){best=d;idx=i}
  });return idx
 }
 function resize(){
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
  const dpr=Math.min(light?1.25:2,pixelRatio(),Math.sqrt(1550000/(width*height)));
  renderer.setDrawingBufferSize(width,height,dpr);
  cam.aspect=width/height;cam.updateProjectionMatrix();fit()
 }
 return {update,coords,resize,pick,project,preview,prepare,marker,turn(angle){yaw+=angle;draw()},get yaw(){return yaw},
  dispose(){cancelAnimationFrame(frame);drop(work);drop(ghost);drop(base);[base.material,solid,land,tint,depth].forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()}}
}

export function openStudio({container,player,round=0,submit,close,cue,light=false}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 const $=s=>root.querySelector(s);
 const on=(el,name,cb,capture=false)=>el.addEventListener(name,cb,{signal:ac.signal,capture});
 const button=(id,icon,label,text='')=>'<button type="button" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+svg(icon)+text+'</button>';
 const meter=(id,label)=>'<div>'+button(id+'Dn','minus','Less '+label)+'<span>'+label+'<b id="'+id+'"></b></span>'+button(id+'Up','plus','More '+label)+'</div>';
 container.append(host);
 root.innerHTML=`<style>${css}
 #pointer{position:absolute;pointer-events:none;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:#123a47da;box-shadow:0 0 0 2px #0529347a,inset 0 0 0 3px #fff9d4;display:grid;place-items:center;color:white;font:600 24px Arial,sans-serif}
 #pointer.placed{width:21px;height:21px;margin-top:-8px;font-size:14px;background:#086057}
 #pointer.preview{font-size:12px;color:white;background:#062c43c9;border-radius:12px;box-shadow:none;width:auto;height:auto;padding:3px 7px;transform:translate(-50%,-145%)}
 #pointer.guide{background:#0a605c;color:#ffe990}
 #pointer.guide:after{content:"";position:absolute;inset:-4px;border:3px solid #fff;border-radius:50%;animation:guide 1.6s infinite}
 @keyframes guide{from{transform:scale(.7);opacity:1}to{transform:scale(1.6);opacity:0}}
 #callout{position:absolute;pointer-events:none;transform:translate(-50%,-115%);color:#fff6c9;background:#11354beb;border-radius:14px;font-size:14px;padding:6px 10px;white-space:nowrap;box-shadow:0 4px 15px #0023303b}
 #callout:not([hidden]){animation:rise .92s both}
 @keyframes rise{0%{transform:translate(-50%,-65%);opacity:0}22%,77%{opacity:1}100%{opacity:0;transform:translate(-50%,-180%)}}
 #guide,#try{display:none}
 main.practice #guide{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 12px}
 #guide>span{width:64px;height:64px;background:#082136;display:grid;place-items:center;border-radius:18px;border:1px solid #7edce459}
 #guide svg{width:48px;height:48px}
 #guide h2{font:bold 24px/1.18 Georgia,serif;color:#ffe19e;margin:3px 0}
 #guide p{grid-column:1/-1;font:500 16px/1.45 Arial,sans-serif;color:#d8f2ff;padding:6px 0}
 #dots{display:flex;gap:7px;grid-column:1/-1;margin:0 0 10px}
 #dots i{height:5px;flex:1;border-radius:8px;background:#37586c}
 #dots .on{background:#ffc955}
 .practice #desk>:not(#guide):not(#try):not(#skip){display:none}
 .practice :is(#nameplate,#left,#right,#help){display:none}
 .practice #try{display:flex;min-height:49px;font-size:16px}
 .practice #skip{min-height:41px;background:transparent;border:none;color:#b8e4ed}
 #skip[hidden],main:not(.practice) #skip{display:none}
 #help{font:800 20px Georgia,serif;color:#ffdb83}
 #nameplate>span{display:grid;flex:1;min-width:0;text-align:center;padding:1px 5px;gap:1px}
 #nameplate small{font-size:9px;letter-spacing:.18em}
 #nameplate button{min-width:42px;min-height:40px}
 #nameplate{min-width:min(250px,90%)}
 #primary{display:grid;grid-template-columns:1fr 1fr;gap:7px}
 #primary button{min-height:44px;font-size:14px;line-height:1.05}
 #place{background:#116763;border-color:#65bfb4}
 #place:hover{background:#187979}
 #place svg{width:23px;height:23px}
 #turn{align-items:center}#hint{min-width:140px;max-width:min(66%,460px);padding:8px 12px}
 .practice #hint{max-width:95%;font-size:15px}
 #kit button[aria-pressed="true"]{background:#2b5366}
 #topline small{font-size:11px}
 #topline span{font-size:12px}
 @container(min-width:840px){
  .practice #desk{padding:34px;gap:20px}
  #guide h2{font-size:29px}#guide p{font-size:18px}
  #primary button{font-size:16px;min-height:52px}
  #hint{font-size:16px;padding:11px 18px}
 }
 @container(max-width:380px){
  header{gap:6px;padding-left:9px;padding-right:9px}header p{font-size:10px;max-width:80px}
  h1{font-size:19px}#nameplate{padding:0}#primary button{font-size:13px}
  #topline small{font-size:10px}#guide h2{font-size:22px}
  #hint{padding:6px 8px}
 }
 @container(max-height:710px){
  .practice #desk{gap:5px}#guide h2{font-size:22px}#guide p{font-size:14px;padding:0 0 4px}
  #guide>span{width:45px;height:45px}#guide svg{width:32px;height:32px}
  #dots{margin:0 0 3px}#nameplate{padding:0}#nameplate button{min-height:37px}#primary button{min-height:40px}
 }
 @media(prefers-reduced-motion:reduce){#pointer.guide:after{animation:none}#callout:not([hidden]){animation:none}}

main #primary button,.practice #desk #try,main .row button{font-size:var(--copy691,14px);min-height:var(--row691,44px);overflow-wrap:anywhere}
main #hint,main #callout,main #desk .actions button,main #desk .tune>button,main #desk #kit button{font-size:var(--caption691,12px);overflow-wrap:anywhere;height:auto}
main #desk #kit button,main #desk .actions button{min-height:var(--row691,44px)}
main #tools{touch-action:pan-y}
@container(max-height:710px) and (orientation:portrait){
 main #tools{max-height:66cqh}
 main #desk{gap:4px}
 main #desk .actions button{min-height:max(44px,calc(38px * var(--panel691,1)))}
 main #desk #kit{grid-template-columns:repeat(4,minmax(0,1fr))}
 main #desk #kit button{flex-direction:row;gap:2px;padding:0;min-height:max(44px,calc(40px * var(--panel691,1)))}
 main #desk #kit button svg{width:15px;height:16px;flex-shrink:1}
}
@container(max-width:420px){main #desk #kit button,main #desk .actions button,main #desk .tune>button{font-size:calc(10.5px * var(--panel691,1))}}
</style>
 <main role="dialog" aria-modal="true" aria-label="Sand Studio">
 <header><div><small>Boardwalk • Beach</small><h1>Sand Studio</h1></div><p id="saved" role="status"></p><button id="help" aria-label="Practice building" title="Practice building">?</button>${button('leave','close','Close studio')}</header>
 <div id="stage">
 <canvas tabindex="0" aria-label="Sand. Aim with the arrows, rotate pieces with the wheel or Q and E, and place with Space."></canvas>
 <div id="pointer" hidden aria-hidden="true">+</div><div id="callout" hidden></div>
 <div id="nameplate">${button('prev','prev','Previous beach theme')}<span><small>Beach theme</small><b id="title"></b></span>${button('next','next','Next beach theme')}</div>
 <div id="turn">${button('left','rotate','Turn view left')}<div id="hint" role="status"></div>${button('right','rotate','Turn view right')}</div>
 </div>
 <section id="tools" aria-label="Sculpture tools"><div id="desk">
 <div id="guide" aria-live="polite">
 <div id="dots"><i></i><i></i><i></i></div><span></span>
 <div><small></small><h2></h2></div><p></p>
 </div><button id="try" class="gold"></button><button id="skip" hidden>Skip practice</button>
 <div id="topline"><small id="mode">Sculpt & decorate</small><span id="count"></span></div>
 <div id="kit">${tools.map((t,i)=>button('tool'+i,i,t,t)).join('')}</div>
 <div id="tone">${palette.map((c,i)=>'<button id="tone'+i+'" aria-label="'+swatches[i]+'" title="'+swatches[i]+'"><i style="--color:#'+c.toString(16)+'"></i></button>').join('')}</div>
 <div class="tune">${meter('size','Size')}${meter('rise','Height')}${button('rotate','rotate','Rotate piece','Turn')}</div>
 <div class="actions">${button('move','move','Move and edit pieces','Edit')}${button('delete','delete','Delete selected piece','Delete')}${button('undo','undo','Undo change','Undo')}${button('new','new','New blank design','New')}</div>
 <div id="primary"><button id="place"></button><button id="publish" class="gold">Enter contest</button></div>
 </div></section>
 <div id="cover" hidden><article aria-label="Studio confirmation" role="dialog"><h2></h2><p></p><div id="options" style="display:grid;gap:8px"></div><button id="cancel">Keep editing</button></article></div>
 </main>`;
 const canvas=$('canvas'),pointer=$('#pointer'),cover=$('#cover'),saveStatus=$('#saved'),options=$('#options'),hint=$('#hint');
 // Each round has one personal workbench. The illustrated demo, old template
 // drafts and public gallery entries never supply the contest design.
 const playerKey=String(player),storageKey='bw.sand.draft.v2.'+playerKey,guideKey='bw.sand.lesson.v2.'+playerKey,history=[];
 const blank=()=>({name:0,parts:[]});
 let current=blank(),draft=null,trained=false;
 try{
  const d=JSON.parse(localStorage.getItem(storageKey));
  if(d&&d.round===round&&valid(d.parts)&&d.parts.length&&Number.isInteger(d.name)&&names[d.name])
   draft={name:d.name,parts:clone(d.parts)};
  trained=localStorage.getItem(guideKey)==='done'
 }catch{}
 let view;
 try{view=table(canvas,light)}catch(err){host.remove();throw err}
 let edit=false,sel=-1,tool=0,recipe=[0,0,0,8,6,0,0],keyX=0,keyZ=0,cursor=false;
 let killed=false,busy=false,pending=null,frame=0,notice,armed=false,padMode=window.BWPad?.mode()==='pad',padFocus=null,padBefore=[],repeat=0,prior=0,stepped=0,orbited=0;
 let practice=-1,returnTo=null,beach=-1,calloutTimer,showGhost=false;
 const sound=key=>{try{cue?.(key)}catch{}};
 const setPress=(node,b)=>node.setAttribute('aria-pressed',String(b));
 const selected=()=>sel<0?recipe:current.parts[sel];
 let coarse=window.BWPad?.mode()==='touch';
 const lesson=[
  ['Raise a mound','Mound is selected. Try the glowing spot to lift the sand. You can change its size and height in your build.','Raise sand',[0,0,0,8,6,0,0]],
  ['Build a tower','Place a tower on the mound. When you build your own, choose Tower and tap anywhere on the sand.','Place tower',[3,0,0,7,4,0,0]],
  ['Plant a flag','Plant a flag on the tower. In your build, pick a color or use Edit to move a piece.','Plant flag',[7,0,0,3,4,0,2]]
 ];
 const studioButtons={undo:2,edit:3,prevtool:4,nexttool:5,prevcontrol:6,nextcontrol:7,erase:8,submit:9,turnleft:10,turnright:11};
 const bound=name=>window.BWPad?.studio?window.BWPad.button(name):studioButtons[name];
 const padName=i=>window.BWPad?.prompt(i)||({0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',8:'View',9:'Start',10:'L3',11:'R3'})[i];
 function showLesson(){
  const done=practice===lesson.length;
  const [title,body,action,part]=done?['Ready to build',returnTo?'Practice ends here. Your own work is just as you left it.':'This was practice. Your own beach starts empty. Try a new theme, then add your first piece.',returnTo?'Back to my build':'Start my build',lesson[2][3]]:lesson[practice];
  $('#guide h2').textContent=title;$('#guide p').textContent=body;
  $('#guide small').textContent=done?'Practice complete':'Practice • '+(practice+1)+' of 3';
  $('#guide span').innerHTML=svg(part[0]);
  root.querySelectorAll('#dots i').forEach((n,i)=>n.classList.toggle('on',i<=practice));
  $('#try').textContent=action;
  $('#skip').hidden=done;$('#skip').textContent=returnTo?'Back to my build':'Skip practice';
  saveStatus.textContent='Practice only';
  pointer.hidden=done;
  if(!done){
   const [x,y]=view.marker(practice===2?current.parts[1]:[0,0,0,0,3,0,0]);
   pointer.style.left=x+'px';pointer.style.top=y+'px';
  }
  hint.textContent=padMode?'Press '+padName(0)+(done?' to start':' to try it'):done?'Your practice pieces stay here':(coarse?'Tap':'Click')+' the glowing +';
 }
 function setLesson(on){
  $('main').classList.toggle('practice',on);
  pointer.className=on?'guide':'';pointer.textContent='+';
  clearTimeout(notice);$('#callout').hidden=true;pending=null;
  view.preview(null);
 }
 function startLesson(replay=false){
  if(replay)returnTo=current;
  practice=0;current=blank();sel=-1;edit=cursor=showGhost=false;
  setLesson(true);view.resize();sync();focus(null)
 }
 function endLesson(){
  if(practice<0)return;
  try{localStorage.setItem(guideKey,'done')}catch{}
  practice=-1;setLesson(false);view.resize();
  if(returnTo){
   current=returnTo;returnTo=null;saveStatus.textContent='Your build';
   sync();tip();focus(null)
  }else {current=blank();keyX=keyZ=0;changeTool(0,false);begin()}
 }
 function practiceStep(){
  if(practice<0)return;
  if(practice===lesson.length){endLesson();return}
  const piece=lesson[practice][3].slice();
  current.parts.push(piece);practice++;sound('point');sync();flash(piece,tools[piece[0]]+' added');focus(null)
 }
 function store(){
  if(practice>=0)return;
  try{
   if(!current.parts.length){localStorage.removeItem(storageKey);saveStatus.textContent='Fresh sand';return}
   localStorage.setItem(storageKey,JSON.stringify({...current,round}));saveStatus.textContent='Draft saved here'
  }catch{saveStatus.textContent='Draft not saved'}
 }
 function checkpoint(){
  if(practice>=0)return;
  history.push({name:current.name,parts:clone(current.parts)});if(history.length>45)history.shift()
 }
 function tip(text){
  clearTimeout(notice);
  if(practice>=0){showLesson();return}
  const help=padMode?'Left stick to aim · '+padName(0)+' to place · D-pad for tools · '+padName(bound('turnleft'))+' / '+padName(bound('turnright'))+' rotate':
    (coarse?'Tap':'Click')+' sand to '+(['raise a mound','dig a hollow','smooth the surface'][tool]||'place '+tools[tool].toLowerCase());
  const canTurn=(!edit&&tool>=3)||(edit&&sel>=0&&selected()[0]>=3);
  const wheelHelp=!padMode&&!coarse&&canTurn?' · Wheel or Q / E to turn':'';
  hint.textContent=text||((edit?(padMode?(sel>=0?'Left stick to move · '+padName(0)+' to drop':'Aim at a piece · '+padName(0)+' to select'):(sel>=0?'Drag to move • Adjust below':'Pick a piece on the sand')):help)+wheelHelp);
  if(text)notice=setTimeout(()=>tip(),2400)
 }
 function flash(piece,text){
  const n=$('#callout'),[x,y]=view.marker(piece);
  clearTimeout(calloutTimer);n.hidden=true;n.textContent=text;
  n.style.left=clamp(x,82,canvas.clientWidth-82)+'px';
  n.style.top=clamp(y,74,canvas.clientHeight-20)+'px';
  void n.offsetWidth;n.hidden=false;
  calloutTimer=setTimeout(()=>n.hidden=true,930)
 }
 function pointerAt(){
  if(practice>=0){showLesson();return}
  const placed=sel>=0&&!cursor;
  const preview=cursor&&!edit&&showGhost&&current.parts.length<24?[tool,keyX,keyZ,...recipe.slice(3)]:null;
  view.preview(preview);
  pointer.hidden=!placed&&!cursor&&current.parts.length>0;
  if(pointer.hidden)return;
  const [x,y]=view.marker(placed?selected():preview||[0,keyX,keyZ,0,3,0,0]);
  pointer.className=placed?'placed':preview?'preview':current.parts.length?'':'guide';
  pointer.textContent=placed?'✓':preview?'Preview':'+';
  pointer.style.left=clamp(x,38,canvas.clientWidth-38)+'px';pointer.style.top=Math.max(preview?84:24,y)+'px';
 }
 function sync(rebuild=true){
  if(current.name!==beach){beach=current.name;setBeach($('#stage'),beach)}
  if(rebuild){view.preview(null);view.update(current.parts)}
  view.prepare(practice>=0||edit||current.parts.length>=24?null:recipe)
  if(practice>=0){showLesson();return}
  const p=selected(),k=p[0],canEdit=!edit||sel>=0;
  $('#count').textContent=current.parts.length+' / 24 pieces';
  $('#title').textContent=names[current.name];
  $('#mode').textContent=edit?(sel<0?'Select a piece':'Edit '+tools[k]):(sel>=0?'Adjust ':'Place ')+tools[k];
  tools.forEach((_,i)=>setPress($('#tool'+i),i===k&&canEdit));
  swatches.forEach((_,i)=>{const b=$('#tone'+i);b.disabled=!canEdit||![5,6,7,8,9,10].includes(k);setPress(b,i===p[6]&&!b.disabled)});
  setPress($('#move'),edit);$('#move').disabled=!current.parts.length;
  $('#size').textContent=p[4];$('#rise').textContent=p[3];
  for(const [id,j,min,max] of [['size',4,1,6],['rise',3,0,10]]){
   $('#'+id+'Dn').disabled=!canEdit||p[j]<=min;
   $('#'+id+'Up').disabled=!canEdit||p[j]>=max
  }
  $('#undo').disabled=!history.length;$('#delete').disabled=sel<0;
  $('#publish').disabled=current.parts.length===0;
  $('#place').innerHTML=edit?'Finish editing':svg(tool)+(['Raise sand','Dig sand','Smooth sand'][tool]||'Add '+tools[tool].toLowerCase());
  $('#place').disabled=!edit&&current.parts.length>=24;
  $('#rotate').disabled=!canEdit||k<3;
  pointerAt()
 }
 function changeTool(k,show=true){
  edit=false;sel=-1;tool=k;
  const [size,h,c]=defaults[k];
  recipe=[k,0,0,h,size,0,c];cursor=show;showGhost=show;
  tip();sync(false)
 }
 function mutate(j,v){
  if(practice>=0||edit&&sel<0)return;
  const p=selected();
  if(p[j]===v)return;
  if(sel>=0)checkpoint();
  p[j]=v;
  if(sel>=0){store();if(!edit)recipe[j]=v;cursor=false}
  else cursor=showGhost=true;
  sync(sel>=0);
  if(j===5)tip('Turned '+v*22.5+'°')
 }
 function undo(){
  if(practice>=0||!history.length)return;
  current=history.pop();sel=-1;edit=cursor=showGhost=false;store();sync();tip('Change undone')
 }
 function add(x,z){
  if(practice>=0){practiceStep();return}
  if(current.parts.length>=24){tip('24 pieces • Edit or undo to make space');return}
  const p=[tool,x,z,...recipe.slice(3)];
  if(current.parts.some(q=>q.every((v,i)=>p[i]===v))&&tool>2){tip('Already placed • Choose another spot');return}
  checkpoint();current.parts.push(p);sel=current.parts.length-1;
  keyX=x;keyZ=z;cursor=showGhost=false;
  sound('toss');store();sync();flash(p,['Sand raised','Hollow dug','Sand smoothed'][tool]||tools[tool]+' added');
  tip(padMode?padName(bound('undo'))+' undo · '+padName(bound('edit'))+' edit · '+padName(bound('submit'))+' enter contest':
    !coarse&&tool>=3?'Wheel or Q / E to turn · M to edit':'Adjust this piece or '+(coarse?'tap':'click')+' to add another')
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
  $('#cancel').textContent='Keep editing';cover.hidden=true;$('#tools').inert=false;$('#stage').inert=false;$('header').inert=false;focus(null)
 }
 function fresh(){
  dismiss();history.length=0;draft=null;current=blank();keyX=keyZ=0;
  changeTool(0,false);store();sync();focus(null)
 }
 function begin(){
  saveStatus.textContent='Fresh sand';sync();tip();focus(null);
  if(draft)modal('Finish your draft?', 'You have an unfinished build from this round on this device. Starting fresh clears that draft.',
    [['Resume my draft',()=>{current=draft;draft=null;saveStatus.textContent='Draft restored';dismiss();sync();tip()}],['Start fresh',fresh]]);
  if(draft)$('#cancel').textContent='Back to gallery'
 }
 async function publish(){
  if(practice>=0||busy||killed||!current.parts.length||!valid(current.parts))return;
  busy=true;$('#cancel').disabled=true;
  const go=options.firstElementChild;go.disabled=true;go.textContent='Submitting…';
  try{
   await submit(current.name,clone(current.parts));
  }catch(err){
   if(killed)return;
   busy=false;$('#cancel').disabled=false;go.disabled=false;go.textContent='Try again';
   $('article p').textContent=err?.message||'Couldn’t submit. Try again.';focus($('#cancel'));return
  }
  try{const d=JSON.parse(localStorage.getItem(storageKey));if(d?.round===round)localStorage.removeItem(storageKey)}catch{}
  if(!killed){busy=false;sound('point');leave()}
 }
 function leave(){if(killed)return;cleanup();close?.()}
 function back(){if(draft&&!cover.hidden){leave();return}if(!cover.hidden)dismiss();else if(practice>=0&&returnTo)endLesson();else leave()}
 function focus(el){
  padFocus?.classList.remove('pad');padFocus=el;
  if(!padFocus){canvas.focus({preventScroll:true});return}
  if(padMode)el.classList.add('pad');
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function moveFocus(d,cycle=0){
  const nodes=[...(cover.hidden?root:cover).querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetWidth);
  if(!nodes.length)return;
  const cur=padFocus||root.activeElement;
  // Trigger cycling makes every enabled tool, color and confirmation reachable
  // even when a compact or scrolled grid changes the nearest directional item.
  if(cycle){
   const i=nodes.indexOf(cur);
   return focus(nodes[i<0?(cycle<0?nodes.length-1:0):(i+cycle+nodes.length)%nodes.length])
  }
  let best=null,dist=Infinity;
  if(nodes.includes(cur)){
   const loc=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
   const [x,y]=loc(cur);
   for(const b of nodes){
    const [bx,by]=loc(b),dx=bx-x,dy=by-y;
    const axis=[-dy,dy,-dx,dx][d],cost=axis+Math.abs(d<2?dx:dy)*2;
    if(axis>4&&cost<dist){best=b;dist=cost}
   }
  }else best=cover.hidden?(practice>=0?$('#try'):$('#tool'+tool)):$('#cancel');
  if(best)focus(best);
  else moveFocus(d,d===0||d===2?-1:1)
 }
 const click=(id,action)=>on($('#'+id),'click',action);
 tools.forEach((_,i)=>click('tool'+i,()=>{changeTool(i);focus(null)}));
 swatches.forEach((_,i)=>click('tone'+i,()=>mutate(6,i)));
 for(const sign of [-1,1]){
  click('size'+(sign>0?'Up':'Dn'),()=>mutate(4,clamp(selected()[4]+sign,1,6)));
  click('rise'+(sign>0?'Up':'Dn'),()=>mutate(3,clamp(selected()[3]+sign,0,10)));
  click(sign>0?'next':'prev',()=>{checkpoint();current.name=(current.name+sign+names.length)%names.length;store();sync(false);tip('Beach theme • '+names[current.name])});
  click(sign>0?'right':'left',()=>{view.turn(sign*Math.PI/8);pointerAt()})
 }
 // A visible ghost is the next piece. Leave the preceding placement intact.
 function rotatePiece(dir){
  if(practice>=0||busy||!cover.hidden||$('#rotate').disabled)return;
  if(!edit&&cursor&&showGhost&&current.parts.length<24)sel=-1;
  mutate(5,(selected()[5]+dir+16)%16)
 }
 click('rotate',()=>rotatePiece(1));
 let wheelTravel=0,wheelTime=-Infinity;
 $('#stage').addEventListener('wheel',e=>{
  if(killed||busy||practice>=0||!cover.hidden||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('button'))return;
  const delta=e.deltaY||(e.shiftKey?e.deltaX:0);
  if(!Number.isFinite(delta)||!delta)return;
  e.preventDefault();e.stopPropagation();
  if($('#rotate').disabled){tip(edit?'Pick a piece to turn':'Choose a tower or decoration to turn');return}
  padMode=false;
  // Line and page deltas represent a notch. Accumulate fine trackpad input.
  const now=performance.now();
  if(now-wheelTime>180||wheelTravel*delta<0)wheelTravel=0;
  wheelTime=now;wheelTravel+=delta;
  if(!e.deltaMode&&Math.abs(wheelTravel)<36)return;
  wheelTravel=0;rotatePiece(delta<0?-1:1)
 },{passive:false,signal:ac.signal});
 function toolHints(){
  const label=(action,key)=>padMode?padName(bound(action)):coarse?'':key;
  const suffix=text=>text?' • '+text:'';
  $('#rotate').title='Rotate piece'+suffix(padMode?[label('turnleft'),label('turnright')].join(' / '):coarse?'':'Wheel or Q / E');
  $('#move').title='Edit piece'+suffix(label('edit','M'));
  $('#delete').title='Remove piece'+suffix(label('erase','Delete'));
  canvas.setAttribute('aria-label',padMode?'Aim with the left stick. '+padName(0)+' to place. D-pad for tools.':
    coarse?'Tap the sand to place.':'Aim with the arrows. Rotate with the wheel or Q and E. Place with Space.')
 }
 toolHints();
 click('move',()=>{edit=!edit;sel=-1;cursor=padMode;focus(null);sync(false);tip()});
 click('place',()=>{if(edit){$('#move').click();return}add(keyX,keyZ);focus(null)});
 click('try',practiceStep);click('skip',endLesson);click('help',()=>startLesson(true));
 click('delete',()=>{if(sel>=0){checkpoint();current.parts.splice(sel,1);sel=-1;edit=cursor=false;store();sync();tip('Piece removed')}});
 click('undo',undo);click('leave',back);click('cancel',back);
 click('new',()=>modal('Start fresh?', 'This clears your current draft. The new beach will have no pieces.',[['Clear and start fresh',fresh]]));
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
 function choosePosition(e){
  const q=view.coords(e.clientX,e.clientY);
  if(!q.inside||!Number.isFinite(q.xx+q.zz))return false;
  const [x,z]=roundGrid(q.xx,q.zz);
  if(!cursor||keyX!==x||keyZ!==z||!showGhost){
   keyX=x;keyZ=z;cursor=showGhost=true;pointerAt()
  }
  return true
 }
 on(canvas,'contextmenu',e=>e.preventDefault());
 on(canvas,'pointerdown',e=>{
  if(pending||!cover.hidden||e.button!==0&&e.button!==2)return;
  focus(null);
  const pos=view.coords(e.clientX,e.clientY),turn=e.button===2||e.shiftKey;
  // A finger on a tall translucent piece should confirm the shown location.
  // Reprojecting its tip onto the ground would put the piece behind the ghost.
  let pin=false;
  if(practice<0&&!edit&&!turn&&cursor&&showGhost&&e.pointerType!=='mouse'){
   const [x,y]=view.marker([0,keyX,keyZ,0,3,0,0]),cap=pointer.getBoundingClientRect();
   const top=cap.bottom-canvas.getBoundingClientRect().top;
   pin=Math.abs(pos.x-x)<=Math.max(20,canvas.clientWidth*.045)&&pos.z>=top-cap.height-4&&pos.z<=y+10
  }
  cursor=pin;
  const grab=edit&&!turn?view.pick(current.parts,pos):-1;
  if(edit&&!turn)select(grab);
  if(practice<0&&!edit&&!turn&&pos.inside&&!pin)choosePosition(e);
  pending={id:e.pointerId,x:e.clientX,y:e.clientY,pos,grab,pin,moved:false,turn:turn||!pin&&!pos.inside&&grab<0};
  canvas.setPointerCapture(e.pointerId)
 });
 on(canvas,'pointermove',e=>{
  const p=pending;
  if(!cover.hidden||practice>=0)return;
  if(!p){
   if(!edit&&e.pointerType==='mouse'&&!choosePosition(e)&&cursor){cursor=false;pointerAt()}
   return
  }
  if(p.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(Math.hypot(dx,dy)<6&&!p.moved)return;
  if(p.turn){
   view.turn(-dx*.011);p.x=e.clientX;p.y=e.clientY;pointerAt()
  }else if(p.grab>=0&&sel>=0){
   const q=view.coords(e.clientX,e.clientY),[x,z]=roundGrid(q.xx,q.zz);
   if(q.inside&&Number.isFinite(x+z)&&(selected()[1]!==x||selected()[2]!==z)){
    movePiece(x,z,!p.moved);p.moved=true
   }
  }else if(!edit){p.moved=true;choosePosition(e)}
 });
 on(canvas,'pointerup',e=>{
  const p=pending;if(!p||p.id!==e.pointerId)return;
  pending=null;
  if(practice>=0){
   if(practice===lesson.length)return;
   const r=pointer.getBoundingClientRect();
   if(p.pos.inside||Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<50)practiceStep();
   return
  }
  if(p.pin&&!p.moved){add(keyX,keyZ);return}
  if(!p.turn&&!edit&&(p.pos.inside||p.pin)){
   if(choosePosition(e))add(keyX,keyZ);
   else{cursor=false;pointerAt();tip('Drop on the sand to place')}
  }
 });
 on(canvas,'pointerleave',()=>{if(!pending&&!padMode&&practice<0){cursor=false;pointerAt()}});
 on(canvas,'lostpointercapture',()=>{if(pending){pending=null;cursor=false;pointerAt()}});
 function nudge(dx,dz){
  if(practice>=0)return;
  cursor=showGhost=true;focus(null);
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw);
  [keyX,keyZ]=roundGrid(keyX+dx*c+dz*s,keyZ+dz*c-dx*s);
  if(edit&&sel>=0)movePiece(keyX,keyZ,true);
  pointerAt()
 }
 function action(){
  if(practice>=0){practiceStep();return}
  if(!cover.hidden){if(padFocus?.isConnected)padFocus.click();return}
  if(edit){
   if(sel>=0){select(-1);return}
   const [x,z]=view.marker([0,keyX,keyZ,0,3,0,0]);
   select(view.pick(current.parts,{x,z}));
   if(sel<0)tip('Aim at a piece to edit it')
  }else add(keyX,keyZ)
 }
 on(window,'keydown',e=>{
  if(killed||e.isComposing||container.parentElement?.inert)return;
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
  if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&practice<0&&!busy){
   const key={KeyM:'move',Delete:'delete',BracketLeft:'sizeDn',BracketRight:'sizeUp',Minus:'riseDn',Equal:'riseUp'}[e.code];
   if(key){e.preventDefault();if(!e.repeat||!['move','delete'].includes(key))$('#'+key).click();return}
   if(['KeyQ','KeyE','KeyR'].includes(e.code)){e.preventDefault();rotatePiece(e.code==='KeyQ'||e.shiftKey?-1:1);return}
  }
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(dir){e.preventDefault();nudge(...dir);return}
  if(e.key==='Enter'||e.code==='Space'){
   if(root.activeElement?.matches('button'))return;
   e.preventDefault();if(!e.repeat)action()
  }
 },true);
 on(window,'keyup',e=>{if(!container.parentElement?.inert)e.stopImmediatePropagation()},true);
 on(host,'pointerdown',()=>{padMode=false;padFocus?.classList.remove('pad');padFocus=null},true);
 on(window,'bwinputchange',()=>{
  if(killed)return;
  coarse=window.BWPad?.mode()==='touch';
  padMode=window.BWPad?.mode()==='pad';toolHints();
  if(padMode){cursor=true;pointerAt();if(padFocus)focus(padFocus)}
  else padFocus?.classList.remove('pad');
  tip()
 });
 function pad(now){
  if(killed)return;
  frame=requestAnimationFrame(pad);
  if(document.hidden||busy||container.parentElement?.inert){armed=false;return}
  if(now-prior<30)return;
  prior=now;
  const g=window.BWPad?.current();
  if(padMode&&window.BWPad?.mode()!=='pad'){
   padMode=false;padFocus?.classList.remove('pad');tip()
  }
  if(!g){armed=false;return}
  const currentButtons=g.buttons.map(q=>q?.pressed);
  const edge=i=>currentButtons[i]&&!padBefore[i];
  const axes=g.axes||[],x=axes[0]||0,y=axes[1]||0,u=axes[2]||0;
  if(!armed){armed=!currentButtons.some(Boolean);padBefore=currentButtons;return}
  const d=[12,13,14,15].findIndex(i=>currentButtons[i]);
  const step=Math.hypot(x,y)>.48;
  if(!currentButtons.some(Boolean)&&!step&&Math.abs(u)<.46){padBefore=currentButtons;repeat=stepped=0;return}
  if(!padMode&&window.BWPad?.mode()==='pad'){padMode=true;cursor=true;tip();pointerAt();if(padFocus)focus(padFocus)}
  if(edge(1)){back();padBefore=currentButtons;return}
  const used=id=>edge(bound(id));
  if(used('prevcontrol')||used('nextcontrol')){moveFocus(-1,used('prevcontrol')?-1:1);padBefore=currentButtons;return}
  if(d>=0&&(edge(12+d)||repeat<=now)){moveFocus(d);repeat=now+(edge(12+d)?340:160)}
  if(cover.hidden&&practice<0){
   if(step&&stepped<=now){nudge(Math.abs(x)>.44?Math.sign(x):0,Math.abs(y)>.44?Math.sign(y):0);stepped=now+147}
   if(Math.abs(u)>.45&&orbited<=now){view.turn(u*.125);pointerAt();orbited=now+62}
   if(used('prevtool')||used('nexttool')){changeTool((tool+(used('prevtool')?-1:1)+tools.length)%tools.length);focus(null)}
   if(used('turnleft')||used('turnright'))rotatePiece(used('turnleft')?-1:1);
   if(used('erase'))$('#delete').click();
   if(used('undo'))undo();
   if(used('edit'))$('#move').click();
   if(used('submit')&&current.parts.length)$('#publish').click();
  }
  if(edge(0)){
   if(padFocus?.isConnected&&!padFocus.disabled&&padFocus.offsetWidth)padFocus.click();
   else if(!padFocus&&cover.hidden)action();
   else moveFocus(-1,1)
  }
  padBefore=currentButtons
 }
 const resize=new ResizeObserver(()=>{if(!killed){view.resize();pointerAt()}});
 function cleanup(){
  if(killed)return;
  killed=true;clearTimeout(notice);clearTimeout(calloutTimer);cancelAnimationFrame(frame);ac.abort();resize.disconnect();view.dispose();host.remove()
 }
 try{
  resize.observe(canvas);view.resize();
  if(trained||draft)begin();else startLesson();
  frame=requestAnimationFrame(pad)
 }catch(err){cleanup();throw err}
 return cleanup
}
