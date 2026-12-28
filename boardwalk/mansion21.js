// A single opening schedule for the street model, sliding glass, and collision cuts.
// All dimensions are relative to the pool deck except the public entrance.
import * as T from './three.js?v=18a1fb25';
export const floors21=[
 {x:-9.25,height:3.86,doors:[[-6.3,-2.8],[-.8,2.8],[5.3,8.8]]},
 {x:-8.5,height:3.62,doors:[[-5.6,-2.2],[4,7.4]]}
];
const stucco='paint:#fff4e4',cedar='wood:#b16a3d',honey='wood:#cf8955',walnut='wood:#79412b',
 bronze='metal:#303b40',gold='metal:#dcab6f',light='glow:#ffe7bb',stone='stone:#e1c5ac';
const sides=[-1,1];

function sconce(b,x,y,z){
 b.box(x,y,z,.178,.594,.103,bronze);
 b.box(x,y,z+.078,.111,.478,.093,light);
 for(const k of sides)b.box(x,y+.248*k,z+.073,.172,.048,.16,bronze);
}
function clad(b,x,y,z,w,h){
 const n=Math.ceil(h/.253);
 for(let j=0;j<n;j++)b.box(x,y+(j+.5)*h/n,z,w,h/n-.012,.074,[cedar,honey,cedar][j%3])
}
export function planter(b,x,y,z,scale=1){
 b.repeat('Mansion • fan palms',x,y,z,x*.74,p=>{
  p.tube(0,0,0,0,.48,0,.218,.306,stone,10);
  p.tube(0,.45,0,0,.508,0,.326,.326,stucco,10);
  p.tube(0,.505,0,0,.51,0,.28,.28,walnut,10);
  for(let i=0;i<17;i++){
   const t=i*2.4,c=Math.cos(t),s=Math.sin(t),r=.19+.43*(i%6)/5,h=1.6-r;
   const f=i%2?'leaf:#498259':'leaf:#236452';
   const a=[r*.51*c-.083*s,h,.51*r*s+.083*c],d=[r*.51*c+.083*s,h,.51*r*s-.083*c];
   p.tri([0,.49,0],d,a,f);p.tri(a,d,[r*c,h+.55-r,r*s],f)
  }
 },scale)
}
// The offset ridge gives the front wings different pitches. Rafters and
// fascia cap thin, double-sided roof planes without an intersecting flat lid.
function gable(b,l,r,peak,y,rise,front,back,wall,tint){
 const roof='shingle:#41494e',cap='metal:#4b4642';
 for(const edge of [l,r]){
  const x=(edge+peak)/2,h=y+rise/2,len=Math.hypot(peak-edge,rise),a=Math.atan(rise/(peak-edge));
  b.caster(true);
  b.box(x,h,(front+back)/2,len+.035,.126,front-back,roof,0,0,a);
  b.caster(false);
  b.box(x,h-.124,(front+back)/2,len,.119,front-back,cedar,0,0,a);
  for(const z of [front,back]){
   b.box(x,h,z,len+.085,.144,.126,cap,0,0,a);
   b.box(x,h-.152,z,len+.018,.153,.102,honey,0,0,a)
  }
  for(let i=1;i<=6;i++){
   const u=i/7;
   b.box(edge+(peak-edge)*u,y+rise*u-.249,(front+wall)/2,.099,.142,front-wall-.19,walnut)
  }
 }
 for(const z of [wall,back+.1])b.tri([l,y-.16,z],[r,y-.16,z],[peak,y+rise-.16,z],tint);
 b.box(peak,y+rise+.019,(front+back)/2,.141,.126,front-back+.13,cap)
}

export function mansionEntry(b,door){
 const z=door.z;
 // Keep the two moving leaves, door sweep, stair ramp and sign at their surveyed marks.
 b.caster(true);b.box(0,1.768,z-6.5,19.68,3.51,13,stucco);b.caster(false);
 b.box(0,3.443,z+.945,20,.192,3.13,cedar);
 b.box(0,3.53,z+2.493,20.12,.158,.105,bronze);
 b.box(0,3.371,z+2.41,19.86,.04,.053,light);
 for(const s of sides){
  const X=s*1.964;
  for(const x of [X,s*9.475]){
   b.box(x,1.872,z+1.455,.322,2.87,.368,cedar);
   b.box(x,.504,z+1.455,.618,1.006,.625,stone);
   for(let i=0;i<5;i++)for(const k of sides)
    b.box(x+.149*k,.113+.19*i,z+1.779,.289,.175,.043,(i+k)%3?stone:'stone:#bfa180');
   for(const v of [.095,1.016,3.172])b.box(x,v,z+1.455,.69,.132,.697,stucco);
   sconce(b,x,2.165,z+1.682)
  }
  clad(b,5.995*s,.12,z+.053,7.59,3.236);
  for(const j of [0,1]){
   const x=s*(3.962+j*3.742);
   b.box(x,1.768,z+.128,3.268,2.89,.084,bronze);
   for(const k of [-1,0,1]){
    const u=x+k*1.063;
    b.box(u,1.768,z+.176,1.008,2.755,.024,'glass:#5c8593');
    b.box(u,2.634,z+.211,1.046,.044,.052,bronze);
    b.quad([u-.504,1.992-k*.22,z+.193],[u+.504,1.77-k*.22,z+.193],[u+.504,3.145,z+.193],[u-.504,3.145,z+.193],'glass:#90b2bd');
    if(k)b.box(u+k*.374,1.775,z+.204,.217,2.71,.019,'fabric:#f3dbb8')
   }
   b.box(x,.331,z+.196,3.38,.11,.266,stone);
   for(const k of sides)b.box(x+k*.752,3.335,z+1.143,.158,.039,.151,light)
  }
  sconce(b,5.834*s,2.03,z+.173);
  planter(b,2.58*s,0,z+1.248,1.15);
  planter(b,8.68*s,0,z+1.265,.89)
 }
 b.box(0,3.294,z+1.31,4.41,.142,2.84,honey);
 gable(b,-2.38,2.38,0,3.51,.723,z+2.941,z+2.351,z+2.78,cedar)
}

// Glazing and frameless rail panels share one transparent draw. Opaque
// ceilings, curtains and recesses behind the glass establish real depth.
export function glassBatch(group){
 const positions=[],uv=[],styles=[];
 function panel(x,z,u,v,y,h,style=0){
  const pts=[[x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z]];
  for(const i of [0,1,2,0,2,3]){
   positions.push(...pts[i]);uv.push(+(i===1||i===2),+(i>1));styles.push(style)
  }
 }
 function floor(l,r,a,c){
  const pts=[[l,0,a],[r,0,a],[r,0,c],[l,0,c]];
  for(const i of [0,1,2,0,2,3]){
   positions.push(...pts[i]);uv.push(+(i===1||i===2),+(i>1));styles.push(.5)
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [k,a,n] of [['position',positions,3],['uv',uv,2],['style21',styles,1]])
   g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n));
  const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`attribute float style21;varying vec3 pane;
   void main(){pane=vec3(uv,style21);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 pane;
   void main(){
    float h=pane.y+.136*pane.x;
    float glint=smoothstep(.56,.58,h)*(1.-smoothstep(.58,.85,h));
    vec3 col=mix(vec3(.07,.32,.35),vec3(.71,.86,.92),pane.y*.67+glint*.24);
    gl_FragColor=vec4(col,.119+.085*glint+pane.z*.125);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const mesh=new T.Mesh(g,m);m.forceSinglePass=true;
  mesh.name='Beach House • clear balustrades';mesh.renderOrder=4;group.add(mesh);
  return ()=>{mesh.removeFromParent();g.dispose();m.dispose()}
 }
 return {panel,finish,floor}
}

export function mansionUpper(b,panes,house,basin){
 const {left:W,right:E,front:Z,upper:H,end:END,edge:EDGE}=house;
 const {left:L,right:R,front:F}=basin;
 // Recess the lower part of the basin behind the lintel. The swimming
 // depth, waterline and public swimmer projection remain unchanged.
 b.box((L+R)/2,-1.717,F+.254,R-L+.23,.6,.593,stucco);
 b.box((L+R)/2,-1.427,F+.553,R-L+.25,.048,.088,stone);
 for(const [a,c] of [[W,L],[R,E]]){
  const x=(a+c)/2;
  b.box(x,-1.11,END-.902,c-a,1.864,.162,stucco);
  clad(b,x,-2.003,END-.784,c-a-.394,1.67);
  for(const u of [a+.096,c-.096])b.box(u,-1.117,END-.577,.203,1.942,1.094,stucco);
  b.box(x,-.193,END-.545,c-a,.187,1.135,stucco);
  b.box(x,-.297,END-.423,c-a-.344,.027,.054,light)
 }
 for(let idx=0;idx<2;idx++){
  const {x:l,height:h,doors}=floors21[idx],y=idx?H:0;
  const back=Z-1.766,mid=(l+E)/2;
  b.caster(true);b.box(mid,y+h/2,back-4.78,E-l,h,9.5,stucco);b.caster(false);
  if(!idx)b.box(mid,y+h+.096,Z-4.647,E-l+.07,.2,9.58,stucco);
  b.box(mid,y+.001,Z-.915,E-l,.044,1.833,honey);
  for(const s of sides){
   const u=s<0?l+.42:E-.42;
   b.box(u,y+1.995,Z+.156,.297,2.708,.117,honey)
  }
  // Projected reveals are shallow enough to leave each pocket slider open.
  const fixed=(a,c)=>{
   const mid=(a+c)/2,width=c-a,span=width/Math.ceil(width/1.9);
   const end=a===l||c===E;
   for(let j=0;j<Math.ceil(width/1.9);j++){
    const x=a+j*span;
    b.box(x,y+h/2,Z,.068,h,.088,bronze);
    panes.panel(x,Z+.008,x+span,Z+.008,y+.045,h-.12,1);
   }
   for(const v of [.066,3.125,h-.058])b.box(mid,y+v,Z,width,.082,.103,bronze);
   const pier=end?(a===l?a+.434:c-.434):mid;
   b.box(pier,y+h/2,Z-.818,.842,h,1.783,stucco);
   if(idx||end)clad(b,pier,y,Z+.108,.852,h);
   sconce(b,pier,y+1.764,Z+.171);
   if(width>1.9)for(const s of sides){
    const x=mid+s*width*.393;
    b.box(x,y+1.55,back+.29,.313,3.085,.097,'fabric:#f3dfc4')
   }
  };
  let prev=l;
  for(const [a,c] of doors){
   fixed(prev,a);prev=c;
   const x=(a+c)/2,w=c-a;
   for(const u of [a,c]){
    b.box(u,y+h/2,Z,.111,h,.147,bronze);
    b.box(u,y+1.51,Z-.891,.085,3.012,1.721,stone);
    const sign=u===a?1:-1;
    for(let k=0;k<3;k++)
     b.box(u+sign*(.089+.079*k),y+1.573,Z-.295,.074,3.051,.101+k%2*.07,'fabric:#fff0d5');
    b.box(u+sign*.177,y+1.04,Z-.2,.246,.085,.132,gold)
   }
   b.box(x,y+3.125,Z,w,.103,.132,bronze);
   b.box(x,y+h-.049,Z,w,.091,.144,bronze);
   b.box(x,y+.047,Z,w,.048,.184,gold);
   b.box(x,y+h-.086,back+.492,w-.34,.054,.12,light);
   panes.panel(a,Z,c,Z,y+3.17,h-3.21,1);
   if((x<0)!==!!idx){
    b.box(x,y+1.77,back+.052,.675,1.136,.112,walnut);
    b.box(x,y+1.77,back+.122,.572,1.05,.041,'fabric:#95bcbc');
    for(let i=-1;i<=1;i++)b.ball(x+i*.067,y+1.71+i*.204,back+.157,.118,.141,.026,'leaf:#567e65');
   }else{
   b.box(x,y+1.69,back+.024,1.462,.826,.121,walnut);
   b.box(x,y+1.69,back+.093,1.342,.705,.049,'glass:#7eafa9');
   b.box(x,y+1.505,back+.125,1.342,.282,.022,'paint:#2f6b87');
   b.ball(x+.293,y+1.821,back+.13,.091,.091,.021,light,10);
   }
   b.box(x,y+.546,back+.217,1.88,.112,.398,honey);
   for(const s of sides)b.box(x+s*.769,y+.273,back+.188,.081,.546,.163,bronze)
  }
  fixed(prev,E);
  for(const u of [l,E]){
   b.box(u,y+h/2,back+.902,.106,h,1.813,stucco);
   for(const z of [Z-3.71,Z-7.19]){
    b.box(u,y+1.775,z,.089,2.963,2.8,bronze);
    for(const s of sides)b.box(u+(u===l?-.055:.055),y+1.775,z+s*.687,.033,2.821,1.299,'glass:#608b9b')
   }
  }
 }
 // The cedar soffit follows the inset beneath the sky balcony. A narrow
 // metal shadow line picks out its edge from the crosswalk.
 const top=H+floors21[1].height+.311;
 for(const [l,r] of [[W,-1.13],[-1.13,2.92],[2.92,E]]){
  const mid=(l+r)/2,front=EDGE-(l===-1.13?.071:0);
  b.box(mid,H-.274,(Z+front)/2,r-l,.088,front-Z,cedar);
  b.box(mid,H-.144,front+.022,r-l,.269,.131,stucco);
  const n=Math.floor((r-l)/1.52);
  for(let j=0;j<n;j++)b.box(l+(r-l)*(j+.5)/n,H-.325,front-.506,.157,.024,.16,light)
 }
 for(const x of [-8.2,-5.5,-2.7,3.88,6.7,9.41]){
  const y=top+(x<0?1.619*(1-Math.abs(x+5.54)/4.52):.089+1.067*(1-Math.abs(x-6.944)/4.45));
  b.tube(x,y-.76,8.83,x,y-.218,8.83,.026,.021,bronze,7);
  b.tube(x,y-.832,8.83,x,y-.745,8.83,.129,.042,bronze,9);
  b.ball(x,y-.845,8.83,.092,.059,.092,light,8)
 }
 b.box(1.125,top-.266,Z-5.73,19.34,.144,11.664,stucco);
 gable(b,-9.465,-1.013,-5.54,top,1.619,EDGE+.606,Z-11.77,Z+.244,stucco);
 gable(b,2.503,10.929,6.944,top+.089,1.067,EDGE+.215,Z-11.77,Z+.246,cedar);
 gable(b,-1.103,2.652,.756,top+.008,.32,Z+1.688,Z-11.73,Z+.1,stucco)
}
