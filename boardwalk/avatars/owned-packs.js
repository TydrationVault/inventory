// Keep every saved design on the common webbing. Only the cargo and the
// keychain tab differ. Dimensions below are the authored load in millimetres.
import {retiredPackShell} from '../city-gear17.js';
import {hook36} from '../gear-coast36.js';
import {fs} from './footwear-shaders.js';

const packs=new Map([
 ['Rattan Lunch Basket',['N002','e89e4b9b402aeaffef',334,236,114]],
 ['Towel Sling',['N003','f5e3b22897bdf76642',326,433,176]],
 ['Boogie Buddy',['N049','059fabfcee79f44734',326,568,103]],
 ['Missing Picnic Pack',['N050','7c4732ad8e79ffe8be',264,235,111]],
 ['Karaoke Night Case',['P002','44237231ffdbff5dba',204,340,110]],
 ['Manta Messenger Bag',['P003','16325b11bcb57afdfa',246,184,110]],
 ['Pinball Pack',['P005','53085ff952ac52fcf4',254,298,110]],
 ['Emergency Beach Day',['P073','181250ff3da46ff6ff',214,248,110]]
]);
const {sin,cos,PI}=Math,tau=PI*2;
const path=(count,point)=>Array.from({length:count},(_,i)=>point(i/(count-1),i));
const arc=(n,fn)=>path(n+1,t=>fn(t*tau));
const sides=[-1,1],tone=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0');
function tint(n,dye){
 if(!dye)return n;
 // The same sRGB mixing curve as vaultFabric21, before the loom
 // converts the vertex colours to linear space.
 const rgb=word=>[16,8,0].map(i=>((word>>i)&255)/255);
 const c=rgb(n),ink=rgb(parseInt(dye.slice(1),16));
 const t=Math.min(1,Math.max(0,(Math.max(...c)-.54)/.42)),trim=.72*t*t*(3-2*t);
 const y=c[0]*.26+c[1]*.59+c[2]*.15;
 return c.reduce((num,v,i)=>(num<<8)+Math.min(255,Math.round(255*((ink[i]*(.73+.58*y)+.042*y)*(1-trim)+v*trim))),0)
}
export function cargoStyle(city){
 if(!city?.retiredPack&&!city?.cargo131)return city;
 const {name}=city;
 if(city?.retiredPack)return {...city,craft(b,bag,dye){
  retiredPackShell(b,bag.cut,dye)
 }};
 const p=packs.get(name);if(!p)return;
 const [sku,inks,w,h,d]=p,premium=sku.startsWith('P');
 const candidate=premium&&city.color;
 const dye=typeof candidate==='string'&&/^#[0-9a-f]{6}$/i.test(candidate)?candidate:null;
 const colors=inks.match(/....../g).map(s=>tint(parseInt(s,16),dye));
 for(const k of [0x131430,0xfff7e7,0xe93e47])colors.push(tint(k,dye));
 const sling=sku==='N003';
 return {sku,name,slot:'back',cut:sling?'sling':'canvas',slingSide:sling?-1:1,custom35:true,
  fabric34:sku==='N002'||sling?'cotton':'webbing',color:tone(colors[0]),colors,premium,
  cargoSize:[w*.001,h*.001,d*.001],craft}
}
// Move only the marquee parts. UVs, shoulder anchors and detachable
// keychains remain on the rigid pack as the ball travels or canopy opens.
function lights(T,mesh,sku,start,end){
 const {geometry:g,material:m}=mesh,code=Number(sku.slice(1));
 const glow=new Float32Array([code===73?2:1,0,0,0]);
 const pulse=new Float32Array(3),calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const tags=new Uint8Array(g.attributes.position.count);
 tags.fill(code===5?1:2,start,end);
 g.setAttribute('movingPanel',new T.BufferAttribute(tags,1));
 g.computeBoundingSphere();g.boundingSphere.radius+=.091;
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'/pier-load';
 m.onBeforeCompile=function(program,r){
  prior.call(this,program,r);
  program.uniforms.glow516={value:glow};program.uniforms.wheel={value:pulse};
  program.vertexShader='attribute float movingPanel;uniform vec3 wheel;varying vec2 bagCloth;\n'+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   bagCloth=position.xy*2.25+.5;
   if(movingPanel>1.5){
    vec2 pivot=vec2(0.,-.162);
    transformed.xz=pivot+(transformed.xz-pivot)*(.68+.43*wheel.z+.18*wheel.y);
   }else if(movingPanel>.5)transformed.xy+=vec2(.072*sin(4.*wheel.x),.077*cos(6.*wheel.x));
  `);
  program.fragmentShader='varying vec2 bagCloth;\n'+fs+program.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=enamel516(outgoingLight,sqrt(max(vec3(0.),vColor.rgb)),bagCloth,normal);
   #include <opaque_fragment>
  `)
 };
 return (time,speed,action)=>{
  if(calm)return;
  glow[1]=pulse[0]=time+code*.041;
  pulse[1]=Math.min(1,speed/5.3125);pulse[2]=action.startsWith('jump')?1:0;
  glow[2]=pulse[1]*.62;glow[3]=Math.max(pulse[2],pulse[1]*.4)
 }
}
function craft(b,bag,dye,shape,far){
 const {sku,colors:C}=bag;
 const [w,h,d]=bag.cargoSize.map(q=>q*1000),z=d*.5;
 const [shell,trim,edge,navy,ivory]=C;
 const steel=0x1bfc7ca;
 const pt=([x,y,r])=>[x*.001,y*.001,-r*.001];
 const seam=(ink,route,r=2.4,width=r,n=7)=>b.cord(route.map(pt),r*.001,ink,n,width*.001);
 const layer=(ink,arr,exp=.42,n=26,fn=null)=>b.bands(arr.map(([y,w,d,x=0,r=0])=>[y*.001,w*.001,d*.001,x*.001,-r*.001]),ink,n,exp,fn);
 const oval=(ink,x,y,r,W,H,D,n=16)=>layer(ink,path(10,t=>{
  const a=PI*(t-.5);return [y+H*sin(a),W*cos(a),D*cos(a),x,r]
 }),1,n);
 // Rolled edges, softened corners, shallow compression around the binding.
 function pocket(ink,x,y,r,W,H,D,exp=.42){
  const turn=Math.min(H*.22,W*.12,D*.24);
  layer(ink,[[-H*.5,0,0],[-H*.5,W*.398,D*.426],[-H*.5+turn*.3,W*.465,D*.478],[-H*.5+turn,W*.495,D*.493],
   [.10*H,W*.50,D*.5],[H*.5-turn,W*.493,D*.49],[H*.5-turn*.2,W*.46,D*.465],[H*.5,W*.405,D*.42],[H*.5,0,0]]
    .map(([q,a,b])=>[q+y,a,b,x,r]),exp,18)
 }
 function piping(ink,x,y,r,W,H,thick=2.1,exp=.39){
  const f=v=>Math.sign(v)*Math.abs(v)**exp;
  seam(ink,arc(far?19:46,t=>[x+W*f(sin(t)),y+H*f(cos(t)),r]),thick)
 }
 function meridian(ink,points,n=16){
  layer(ink,points.map(([x,y,r,w,thick])=>[y,w,thick,x,r]),1,n)
 }
 // The gusset, zipper track and side seams share a full back panel.
 function casework(){
  const W=w*.5,H=h*.5;
  layer(shell,[[-H,0,0],[-H,W*.79,z*.75],[-H+4,W*.935,z*.928],[-H+13,W*.986,z*.985],
   [-H*.6,W,z],[0,W*.99,z*.984],[H*.60,W*.994,z],[H-18,W*.976,z*.987],
   [H-6,W*.914,z*.914],[H,W*.763,z*.711],[H,0,0]],.39,32,([x,y,v],a,j)=>
    [x+.0012*sin(y*33+3*a)*sin(a),y,v+.0016*sin(y*45+7*a)*cos(a)]);
  const tab=arc(38,t=>[44*sin(t),H-3+32*cos(t),-6]);
  seam(shell,tab,10.3,8.3,9);
  for(const s of sides){
   const X=s*(W-22);
   const yy=H-9;
   seam(shell,[[X,-yy,42],[X-2*s,-yy+6,53],[X,0,55],[X,yy-9,53],[X-3*s,yy,44]],5.7);
   seam(edge,[[X,-yy,45],[X-2*s,-yy+7,55],[X,0,57],[X,yy-8,55],[X-3*s,yy,47]],3.6,2.8);
   const zip=[[s*W,-H*.74,10],[s*W,-H*.35,11],[s*(W-.9),H*.54,11],[s*(W-3),H-17,10],[s*(W-9),H-5,8],[s*(W-18),H-1,8],[0,H+2,8]];
   seam(shell,zip,4.4);seam(steel,zip.map(([x,y,v])=>[x+s*1.4,y,v+2]),1.61,1.6,5);
   pocket(steel,s*(W+.6),H-39,12,6,13,9);
   seam(shell,[[s*(W+2),H-41,14],[s*(W+7),H-51,15],[s*(W+8),H-64,14]],3.05)
  }
 }
 function basket(){
  layer(shell,[[-118,0,0],[-118,121,36],[-113,140,46],[-98,147,51],[0,154,53],[86,164,54],[98,156,52],[98,0,0]],.28,32);
  // Split reeds turn in front of and behind alternate vertical strips.
  for(let j=0;j<8;j++){
   const y=-94+24.5*j;
   const list=path(far?12:44,u=>[(u-.5)*(284+j*3.2),y,54.8+2.14*sin(u*PI*13+j*PI)]);
   seam(j%2?trim:edge,list,5.2,2.55);
   if(!far)seam(shell,list.map(([x,y,r])=>[x,y-6.4,r+.5]),1.09,1.07,5)
  }
  for(let j=-3;j<=3;j++){
   const reeds=path(far?12:32,q=>[j*(40+3.22*q),-107+191*q,57.4+2.64*sin(q*PI*8+PI*j)]);
   seam(shell,reeds,6.68,2.34,8);
   if(!far)for(const s of sides)seam(shell,reeds.map(([x,y,v])=>[x+s*5.9,y,v+1.3]),1.13,.98,5)
  }
  for(const side of sides){
   const rails=path(12,q=>[side*(145+14*q),-109+195*q,51+q]);
   seam(shell,rails,9.5,6.86,9)
  }
  pocket(trim,0,82,4,337,32,126,.27);pocket(edge,0,103,3,312,23,111,.28);
  for(const s of sides)seam(trim,[[s*142,96,51],[s*146,101,49],[s*144,105,46],[s*143,108,38]],2.3);
  pocket(trim,0,60,71,38,47,13);
  piping(trim,0,61,78,15.1,19,1.4,.42);
  oval(steel,0,48,78,4.2,4.2,2.34,10)
 }
 function towel(){
  // Folded terry follows a diagonal axis; the two cut ends show the
  // spiral of the roll. The woven sling bears the load on a single strap.
  const angle=.553,S=sin(angle),K=cos(angle);
  const on=(x,y,r)=>[x*K-y*S,y*K+x*S,r];
  const stations=[[-207,0],[-207,66],[-205,79],[-202,84],[-196,86]];
  for(let i=0;i<=26;i++)stations.push([-191+382*i/26,86+sin(i*.87)*.8]);
  stations.push([196,86],[202,84],[205,79],[207,66],[207,0]);
  const roll=(rows,color,grain=true)=>layer(color,rows.map(([y,r])=>[y,r,r]),1,38,([x,y,v],t)=>{
   const p=grain?1+.011*sin(7*t+21*y)+.004*sin(16*t+6*y):1;
   return [x*K*p-y*S,y*K+x*S*p,v*p]
  });
  roll(stations,shell);
  for(let j=-4;j<=4;j++){
   const y=j*48.6;
   roll([[y-5,85],[y-4,87.1],[y+4,87.1],[y+5,85]],j%2?trim:edge);
   if(!far)roll([[y-5.7,85.8],[y-5.3,87],[y-4.9,85.8]],shell)
  }
  for(const side of sides){
   const swirl=path(far?44:117,t=>on((75-71*t)*sin(16*t),side*207.5,(75-71*t)*cos(16*t)));
   seam(shell,swirl,3.2,2.2)
  }
  const route=[[-109,126,-35],[-137,105,-13],[-134,102,32],[-103,94,65],[-63,69,83],[-36,41,88],[0,0,90],[41,-47,87],[90,-110,80],[127,-125,48],[145,-144,6],[137,-171,-25],[103,-166,-52]];
  seam(trim,route,15,9,10);
  for(const side of sides)seam(trim,route.map(([x,y,r])=>[x+side*9,y+side*5,r+2]),2.4)
 }
 function board(){
  // Smooth foam rails turn under the shallow deck, the two visible
  // pinstripes and six-turn coiled leash follow the same hull profile.
  const width=t=>163*Math.sqrt(Math.max(0,1-t*t))*(1+.067*t);
  const depth=t=>51.5*Math.sqrt(Math.max(0,1-t*t));
  layer(shell,path(far?17:31,q=>{
   const t=sin(PI*(q-.5));return [284*t,width(t),depth(t)]
  }),.77,34);
  for(const s of sides){
   const side=path(far?15:37,t=>[s*width(t*1.94-.97),284*(t*1.94-.97),0]);
   seam(shell,side,4.01,3.7);
   const rail=path(23,t=>{
    const y=440*t-220;
    return [s*68,y,Math.max(0,1-(y/284)**2-(68/163)**2)**.5*51+4.4]
   });
   seam(trim,rail,3.92,2.66);
   seam(navy,[[s*78,116,-37],[s*82,114,-51],[s*89,97,-59],[s*102,36,-56],[s*91,-84,-48]],9.2)
  }
  const line=path(far?79:172,t=>[34+64*t+28*sin(12*PI*t),-74+51*t+28*cos(12*PI*t),55+3*sin(12*PI*t)]);
  seam(edge,line,3.2,3.2,7);
  seam(edge,[[34,-46,55],[33,-47,51],[33,-46,43]],4.1)
 }
 function picnic(){
  // Sew the raccoon face into the pack lid with a recessed mask, muzzle
  // and two paws overlapping the binding on the pocket.
  meridian(trim,[[0,68,19,12,12],[0,76,26,77,48],[0,96,26,103,63],[0,130,25,113,68],
   [0,162,25,103,65],[0,184,20,77,52],[0,202,19,43,31],[0,208,18,0,0]],30);
  for(const s of sides){
   meridian(navy,[[s*61,176,26,22,14],[s*68,190,30,33,24],[s*70,209,28,28,22],[s*70,222,25,18,13],[s*68,227,22,0,0]]);
   meridian(navy,[[s*39,104,86,3,1],[s*44,110,84,34,8],[s*47,129,82,48,13],[s*45,144,80,43,14],[s*40,157,77,22,9],[s*34,159,74,0,0]],21);
   oval(ivory,s*42,132,97,14.3,14.3,10.2,14);
   oval(navy,s*42,131,106,9.4,9.7,5.2,12);
   oval(ivory,s*41+3,134,111,2.4,2.4,1.35,9);
   meridian(navy,[[s*58,39,60,0,0],[s*58,42,61,12,12],[s*58,60,63,20,19],[s*56,85,63,21,19],[s*58,106,57,19,14],[s*56,109,53,0,0]]);
  }
  oval(edge,0,105,94,32.4,20.6,15.6,20);
  oval(navy,0,112,108,14.6,11.7,9,15);
  seam(navy,[[0,108,111],[0,99,110],[-6,97,109]],1.44)
 }
 function karaoke(){
  const axis=([x,y,r])=>[x*.88+y*.475,-34-x*.475+y*.88,86+r];
  // Contoured microphone grip, brass grille band and woven silver mesh.
  function turn(ink,profile){
   layer(ink,profile.map(([y,r])=>[y,r,r]),1,28,([x,y,r])=>[x*.88+y*.475,-.034-x*.475+y*.88,r-.086])
  }
  turn(trim,[[-93,0],[-92,11],[-88,13],[-80,13.9],[59,24],[75,27.5],[76,0]]);
  turn(edge,[[65,0],[69,18],[78,31],[88,40],[104,46],[116,47],[132,43],[145,33],[152,20],[157,0]]);
  turn(trim,[[72,23],[72,28],[76,29],[79,27]]);
  if(!far){
   for(const s of sides)for(let j=0;j<9;j++){
    const run=path(18,q=>{
     const t=tau*j/9+s*q*.94,ang=(q-.5)*2.11;
     return axis([47.4*sin(t)*cos(ang),111+45.2*sin(ang),47.4*cos(t)*cos(ang)])
    });
    seam(edge,run,1.02,1,5)
   }
  }
  for(const s of sides){
   seam(trim,[[s*90,-2,42],[s*90,3,49],[s*90,46,50],[s*90,52,39]],6.3);
   seam(edge,[[s*105,-27,10],[s*107,-19,18],[s*107,72,18],[s*105,77,9]],5.81)
  }
 }
 function manta(){
  // Curved double-sided fin panels taper smoothly into the tip.
  for(const s of sides){
   const wing=(q,t)=>{
    const span=34+172*q;
    const y=16+64*q+(1-q)*(-35+82*t+8*sin(PI*q));
    return [s*span,y,82+14*sin(PI*q)+19*(1-q)*sin(PI*t)+6*q]
   };
   const n=far?7:16,m=far?4:10;
   for(let i=0;i<m;i++){
    const rib=path(n,q=>[pt(wing(q,i/m)),pt(wing(q,(i+1)/m))]);b.ribbon(rib,shell);
    b.ribbon(rib.map(pair=>pair.map(([x,y,v])=>[x,y,v+.005])),shell)
   }
   seam(shell,path(n,q=>wing(q,1)),4.8);
   seam(edge,path(n,q=>{const [x,y,v]=wing(q,0);return [x,y,v+3]}),4.3)
  }
  meridian(shell,[[0,-44,77,0,0],[0,-35,80,43,19],[0,-17,81,78,23],[0,12,82,92,28],
   [0,37,81,79,25],[0,55,80,45,18],[0,61,78,0,0]],28);
  for(const s of sides)oval(trim,s*28,29,109,7.9,7.7,5.5);
  seam(trim,path(18,t=>[14*sin(t*4.93),-27-t*163,83+6*sin(t*4.2)]),5.76,6)
 }
 let start=0,end=0;
 function pinball(){
  pocket(navy,0,-2,60,187,245,11,.29);
  piping(edge,0,-2,65,91,119,1.84,.25);
  for(const [x,y] of [[-50,71],[45,31],[0,-43]]){
   oval(trim,x,y,68,28,28,12,20);
   piping(edge,x,y,77,21,21,3.82,1)
  }
  for(const s of sides){
   const ramp=[[s*7,-107,72],[s*15,-104,73],[s*54,-88,73],[s*65,-84,72]];
   seam(trim,ramp,6.52,5.8,8)
  }
  start=b.mark()/3;oval(ivory,0,3,93,12.47,12.47,12.47);end=b.mark()/3
 }
 function umbrella(){
  // A pleated folding canopy. The tips and ribs share the original
  // open-by-stride motion but the shaft and its sleeve remain fixed.
  seam(trim,[[0,-45,58],[0,-42,162],[0,225,162]],6.58);
  for(const y of [-39,87]){
   seam(trim,[[0,y,53],[0,y,111],[0,y,165]],6.8)
  }
  const point=(i,u,v)=>{
   const t=(i+u)*tau/10;
   return [118*sin(t)*v,228-v*(60+24*(1-.82*sin(PI*u)))-12*v*v,162+68*cos(t)*v]
  };
  start=b.mark()/3;
  for(let i=0;i<10;i++){
   const count=far?4:8;
   for(let j=0;j<count;j++)b.ribbon(path(far?4:8,t=>[pt(point(i,j/count,t)),pt(point(i,(j+1)/count,t))]),i%2?edge:trim);
   seam(i%2?trim:edge,path(11,t=>point(i,t,1)),2.2);
   seam(navy,path(9,t=>point(i,0,t)),1.77);
   const [x,y,r]=point(i,0,1);oval(ivory,x,y,r,7.4,7.4,7.4,9)
  }
  end=b.mark()/3;oval(trim,0,228,162,8,6,8,10)
 }
 if(!['N002','N003','N049'].includes(sku))casework();
 switch(sku){
  case 'N002':basket();break;
  case 'N003':towel();break;
  case 'N049':board();break;
  case 'N050':picnic();break;
  case 'P002':karaoke();break;
  case 'P003':manta();break;
  case 'P005':pinball();break;
  case 'P073':umbrella();break
 }
 // Keep hooks accessible at the outer seam instead of passing through
 // the microphone, mascot or game board.
 const wide=sku==='P003',high=sku==='P073';
 const width=sku==='N003'?.263:wide?.345:shape.w*1.27;
 const location={...shape,w:width,y:shape.y-(wide?.065:high?.057:0)};
 const clip=hook36(b,bag,location);
 return {clip,padded:sku==='N003'||sku==='N049',bind:bag.premium?(T,mesh)=>lights(T,mesh,sku,start,end):null}
}
