import {styleVisitor} from './visitor-closet24.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {waterHeight} from './waves518.js';
import {tubePath675,beam683,slope683,wakeRow683,wakeShape683,rise683,wakeTrim689,publishWake683} from './tube-path675.js';

const {sin,cos,PI,abs}=Math,tau=2*PI,sides=[-1,1],V=T.Vector3;
const navy=0x102336,rubber=0x131925,slate=0x293649,silver=0xa1c4ce,
 white=0xfffcf3,sun=0xffcd03,orange=0xff7f08,red=0xf32817,lip=0xa9100d,sky=0x50e7ff;
const rig=(parent,name)=>{
 const g=new T.Group();g.name=name;parent.add(g);return g
};
const rod=(b,a,c,r,tint,n=8)=>b.tube(...a,...c,r,r,tint,n);
const sat=x=>Math.min(1,Math.max(0,x));
const ease=x=>sat(x)**2*(3-2*sat(x));
const mix=(a,b,k)=>a+(b-a)*k;

function print(){
 const c=document.createElement('canvas');c.width=1536;c.height=640;
 const a=c.getContext('2d');
 a.fillStyle='#ffcd04';a.fillRect(0,0,c.width,c.height);
 for(const x of [104,1384]){
  a.fillStyle='#f89208';a.fillRect(x,0,48,640);
  a.fillStyle='#ffda24';a.fillRect(x+7,0,29,640);
  a.fillStyle='#ffc00b';a.fillRect(x+19,0,10,640)
 }
 a.translate(768,318);a.transform(1,0,-.13,1,0,0);
 a.font='1000 147px Arial, sans-serif';
 a.scale(958/a.measureText('HOT DOG').width,1);a.textAlign='center';a.textBaseline='middle';
 a.lineJoin='round';
 for(const [width,color,dy] of [[23,'#870d12',5],[17,'#fffced',0],[4,'#d01113',0]]){
  a.lineWidth=width;a.strokeStyle=color;a.strokeText('HOT DOG',0,dy)
 }
 a.fillStyle='#f32114';a.fillText('HOT DOG',0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return t
}

// Continuous welded tubes with rounded end caps and a swept-up bow.
// Both outer decals wrap around the vinyl rather than floating signs.
function bladder(parent,s,label){
 const R=s?.178:.338,half=s?1.362:1.684,stations=56,slices=32;
 const pos=[],uv=[],idx=[],colors=[];
 for(let j=0;j<=stations;j++){
  const t=j/stations,z=half*(t*2-1),up=ease((z-(s?.66:.81))/(s?.72:.88));
  const tip=ease((-z-half+.49)/.49);
  const cap=1-Math.max(0,abs(z)-half+R)**2/(R*R);
  const radius=R*Math.sqrt(Math.max(.00008,cap))*(1-.087*up);
  for(let i=0;i<=slices;i++){
   const q=i/slices,theta=tau*(q-.5),dx=cos(theta),dy=-sin(theta);
   const height=s?.149+.206*up+.043*tip:.269+.338*up+.073*tip;
   const x=s*.478+(s||1)*radius*dx;
   pos.push(x,height+dy*radius*(s?1:1.08),z-.121*up*dy*radius/R);
   uv.push(s>0?1-t:t,1-q);
   const tint=new T.Color(s?white:red);
   // Broad sun band and the narrower reflection from the water.
   const sheen=.145*Math.exp(-((dy-.63)**2)*93)+.041*Math.exp(-((dy-.31)**2)*300);
   tint.lerp(new T.Color(white),sheen*.7);
   colors.push(tint.r,tint.g,tint.b);
   if(i&&j){
    const b=j*(slices+1)+i,a=b-slices-1;
    idx.push(a-1,a,b,b,b-1,a-1)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:s?label:null});
 const mesh=new T.Mesh(g,mat);parent.add(mesh);mesh.name=s?'Printed stabiliser':'Inflatable bow';
 mesh.receiveShadow=true
}
function tubeBody(parent){
 const b=batch(),label=print();
 bladder(parent,0);
 for(const s of sides){
  bladder(parent,s,label);
  // The tapered black side panel follows the circumference of the body.
  const panel=(z,a)=>{
   const up=ease((z-.81)/.88),tip=ease((-z-1.194)/.49);
   const r=.342*(1-.087*up);
   return [s*r*cos(a),.269+.338*up+.073*tip+r*1.08*sin(a),z-.121*up*sin(a)]
  };
  for(let i=0;i<32;i++){
   const line=j=>{
    const u=j/32,z=2.68*(u-.5),swell=Math.sqrt(Math.max(.004,1-(2*u-1)**10));
    return [-.337,-.274,-.19,.19,.274,.337].map(a=>panel(z,.435+a*swell))
   };
   const p=line(i),q=line(i+1);
   for(let k=0;k<5;k++)b.panel(p[k],q[k],q[k+1],p[k+1],[white,rubber,navy,rubber,white][k]);
  }
  for(const z of [-1.15,-.7,.01,.72,1.186]){
   const p=[s*.32,.253,z],q=[s*.40,.29,z];
   rod(b,p,q,.023,lip);
   b.box(s*.46,.322,z,.118,.009,.05,rubber)
  }
  for(const z of [-1.1,1.09]){
   b.tube(s*.458,.294,z,s*.462,.338,z,.047,.045,orange,12);
   b.tube(s*.462,.338,z,s*.465,.348,z,.026,.022,rubber,12)
  }
  rod(b,[s*.222,.382,1.4],[s*.057,.413,1.718],.029,rubber);
  rod(b,[s*.05,.412,1.717],[0,.4,1.771],.019,silver)
 }
 rod(b,[-.069,.416,1.72],[.069,.416,1.72],.022,silver);
 b.tube(0,.34,-1.65,0,.34,-1.698,.11,.082,lip,16);
 b.tube(0,.34,-1.69,0,.34,-1.71,.061,.061,rubber,16);
 b.staticMesh(parent);
}
function saddle(parent){
 const b=batch(),rigging=rig(parent,'Padded saddle');
 for(let j=0;j<18;j++){
  const row=k=>{
   const z=(k/18-.5)*.60,half=.272*Math.sqrt(Math.max(.02,1-(k/9-1)**6));
   return [-1,-.95,-.89,-.68,-.54,.54,.68,.89,.95,1].map(t=>
    [t*half,.65-.127*(t*half/.272)**2+.021*cos(5*z),z])
  };
  const a=row(j),c=row(j+1);
  for(let i=0;i<a.length-1;i++)b.panel(a[i],a[i+1],c[i+1],c[i],
   [rubber,white,rubber,slate,j%3?rubber:navy,slate,rubber,white,rubber][i]);
 }
 for(const s of sides){
  const x=.175*s;
  for(const z of [.34,.543]){
   const a=[x,.54,z],p=[x,.766,z+.004];
   rod(b,[x,.538,z],[x,.575,z],.067,rubber,12);
   rod(b,a,p,.023,sun);
   rod(b,p,[x,.80,z<.4?.372:.514],.026,sun)
  }
  rod(b,[x,.8,.369],[x,.8,.517],.036,sun,10);
  for(let i=0;i<4;i++)rod(b,[x,.8,.394+.032*i],[x,.8,.400+.032*i],.037,orange,10)
 }
 b.staticMesh(rigging);
 return rigging
}

const towEye=[0,2.38,-.43],cleat=[0,.41,1.753];
function runabout(parent){
 const b=batch(),glass=batch();
 // Stepped deep-V, hard chines and a wide boarding deck aft.
 const stations=[[-2.94,1.021,.733,-.42],[-2.72,1.13,.744,-.54],[-1.6,1.202,.762,-.624],
  [.02,1.243,.78,-.58],[.91,1.182,.83,-.43],[1.53,1.043,.881,-.235],
  [2.11,.865,.934,.05],[2.61,.602,.98,.34],[2.94,.287,1.041,.668],[3.14,.026,1.09,.948]];
 const colors=[navy,slate,rubber,white,red,orange,sun,white,navy,silver,white,slate];
 for(const s of sides){
  let last;
  for(const [z,w,h,k] of stations){
   const at=(u,v)=>[s*w*u,k+(h-k)*v,z];
   const pts=[at(0,0),at(.6,.24),at(.855,.375),at(.89,.435),at(.926,.505),at(.965,.606),
    at(.97,.653),at(.979,.704),at(1,.925),at(1.014,.946),at(1.01,.976),at(.994,1),at(.89,.975)];
   if(last){
    for(let i=0;i<colors.length;i++)b.panel(last[i],last[i+1],pts[i+1],pts[i],colors[i]);
    if(z>1.22){
     b.panel(last[12],pts[12],[0,h+.018,z],[0,last[12][1]+.036,last[12][2]],white);
     const lift=k=>[k[0]*.915,k[1]+.127,k[2]];
     rod(b,lift(pts[11]),lift(last[11]),.019,silver);
     if(z<2||z>2.6)rod(b,pts[11],lift(pts[11]),.019,silver)
    }
    if(z<1.2){
     b.panel(last[12],pts[12],[pts[12][0],.29,z],[last[12][0],.29,last[12][2]],white)
    }
   }else{
    for(let i=0;i<11;i++)b.tri(pts[i],pts[i+1],[0,.33,z],colors[i]);
   }
   last=pts
  }
  // Anodised X tower, four round marine speakers, side pipes, aft lights.
  const aft=[s*1.094,.714,-1.88],bow=[s*1.16,.76,.32],bridge=[s*.954,2.38,-.45];
  for(const p of [aft,bow]){
   rod(b,p,bridge,.049,silver,10);
   rod(b,p,[s*1.08,.93,p[2]+(p===aft?.13:-.09)],.069,navy,10)
  }
  rod(b,[s*1.025,1.612,-1.09],[s*1.062,1.59,-.072],.023,navy);
  for(const x of [s*.58,s*.31]){
   rod(b,[x,2.36,-.435],[x,2.193,-.435],.041,silver);
   rod(b,[x,2.164,-.309],[x,2.164,-.585],.119,navy,12);
   rod(b,[x,2.164,-.586],[x,2.164,-.611],.111,silver,12);
   rod(b,[x,2.164,-.611],[x,2.164,-.621],.094,rubber,12);
   rod(b,[x,2.164,-.621],[x,2.164,-.634],.039,sun,12)
  }
  b.box(s*.724,.539,-2.982,.403,.081,.045,navy);
  b.box(s*.724,.536,-3.009,.327,.052,.02,red);
  b.box(s*.706,.63,-1.46,.36,.224,1.16,white);
  b.box(s*.715,.766,-1.46,.35,.048,1.155,orange);
  b.box(s*.812,.91,.793,.139,.079,.162,s===1?0x06db8c:red);
  const low=[s*.947,1.058,.889],high=[s*.872,1.506,.621],edge=[s*.978,.86,-.061];
  glass.tri(low,high,edge,0x227593);
  rod(b,low,high,.023,silver);rod(b,high,edge,.019,navy);rod(b,edge,low,.019,silver);
  for(const z of [-2.4,-1.88,-1.36]){
   b.box(s*1.113,.788,z,.136,.04,.283,white);
   rod(b,[s*1.114,.82,z-.109],[s*1.114,.82,z+.109],.021,silver)
  }
 }
 rod(b,[-.986,2.379,-.45],[.986,2.379,-.45],.073,navy,12);
 rod(b,[0,2.376,-.45],[0,2.487,-.45],.073,silver);
 b.box(0,2.433,-.196,1.976,.059,.868,slate);
 b.box(0,2.414,-.203,2.036,.028,.897,sun);
 b.box(0,.339,-.952,1.91,.109,3.615,slate);
 b.box(0,.614,.936,1.93,.876,.384,white);
 b.box(0,1.045,.88,1.908,.13,.389,navy);
 glass.panel([-.947,1.058,.889],[.947,1.058,.889],[.872,1.506,.621],[-.872,1.506,.621],0x2381a0);
 rod(b,[-.872,1.506,.621],[.872,1.506,.621],.024,navy);
 b.box(0,.673,-2.519,1.974,.281,.749,white);b.box(0,.834,-2.51,1.922,.075,.715,red);
 for(let j=-4;j<=4;j++)b.box(j*.216,.41,-3.109,.203,.071,.349,0xbe7541);
 for(const s of sides){
  b.box(s*.472,.603,.035,.501,.473,.397,navy);
  b.box(s*.472,.866,.009,.531,.129,.469,white);
  b.box(s*.472,1.02,-.234,.521,.471,.13,red);
  b.box(s*.472,1.29,-.214,.469,.09,.159,white)
 }
 for(let i=0;i<14;i++){
  const q=j=>[-.472+.181*cos(j*tau/14),1.24+.18*sin(j*tau/14),.418+.085*sin(j*tau/14)];
  rod(b,q(i),q(i+1),.019,rubber);
  if(i%5===0)rod(b,q(i),[-.472,1.24,.42],.013,silver)
 }
 rod(b,[-.472,1.24,.42],[-.472,1.1,.783],.032,slate);
 const mesh=b.staticMesh(parent);mesh.name='Deep V • tow tower and swim platform';
 const shield=glass.staticMesh(parent,true);
 shield.material.transparent=true;shield.material.depthWrite=false;shield.material.opacity=.68
}

// An arcing strip laid on the actual metres of the route, not a wake
// rotated as one plane under the stern. Foam advects along the crests.
function makeWake(root){
 const W=51,H=70,g=new T.BufferGeometry();
 const coord=new T.BufferAttribute(new Float32Array(W*H*3),3);
 const uv=new T.BufferAttribute(new Float32Array(W*H*2),2),crest=new T.BufferAttribute(new Float32Array(W*H),1);
 const idx=[],rows=[],view={rows},basis=new Float32Array(W*H*3);
 for(let j=0;j<H;j++){
  const back=1.16+j*.448,lip=beam683+slope683*back;
  // Keep extra spray room where riders swing beyond the wake. Give the
  // narrow lip more vertices than the flat centre and outer shoulders.
  const width=Math.max(lip+2.7,14.5*sat((back-4)/7)*sat((26-back)/9));
  rows.push({back,span:width});
  for(let i=0;i<W;i++){
   const k=j*W+i;
   const l=Math.abs(i-25);
   const x=l<10?(lip-.86)*l/10:l<20?lip+.172*(l-15):lip+.86+(width-lip-.86)*(l-20)/5;
   uv.setXY(k,i<25?-x:x,back);
   wakeShape683(x,back,basis,3*k);
   if(i&&j)idx.push(k-W-1,k-W,k,k,k-1,k-W-1)
  }
 }
 g.setIndex(idx);g.setAttribute('position',coord);g.setAttribute('uv',uv);g.setAttribute('rise',crest);
 const clock={value:0},lift={value:0},slip={value:new T.Vector3()};
 // This is a transparent froth layer. Water depth still clips the troughs.
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{clock,lift,slip},vertexShader:`
   attribute float rise;
   varying vec3 field;
   void main(){
    field=vec3(uv,rise);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec3 field;
   uniform float clock,lift;uniform vec3 slip;
   float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
   float noise(vec2 v){
    vec2 q=floor(v),f=fract(v);f=f*f*(3.-2.*f);
    return mix(mix(hash(q),hash(q+vec2(1.,0.)),f.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),f.x),f.y);
   }
   void main(){
    float x=abs(field.x),z=field.y,trim689=field.z;
    vec2 p=field.xy-vec2(0.,clock*16.);
    float roll=noise(p*vec2(1.07,.83));
    float grains=noise(p*vec2(4.46,3.84)+vec2(roll*1.57,.58*clock));
    float flecks=noise(p*vec2(19.,15.9)+grains*1.5);
    float v=.38*roll+.36*grains+.26*flecks;
    float lane=x-${beam683.toFixed(6)}-${slope683.toFixed(6)}*z;
    float edge=lane+(roll-.5)*(.48+.057*z)+.4*(grains-.5);
    float width=.23+.052*z;
    float jet=smoothstep(1.35,3.25,z);
    float tip=(1.-smoothstep(.16,.82,abs(edge)/width))*jet;
    float boil=(1.-smoothstep(.12,1.,abs(edge-.24)/(width*2.1)))*jet;
    float churn=(1.-smoothstep(.29,.82+.153*z,x-.7*roll))*smoothstep(2.1,3.1,z);
    float wash=churn*(1.-smoothstep(4.,25.,z))*smoothstep(.22,.65,v);
    float sprayW=boil*smoothstep(.36,.69,v)*.78;
    float froth=(tip*.69+sprayW*.79)*smoothstep(.27,.5,v);
    float lacing=(1.-smoothstep(.022,.13,abs(grains-.48)))*boil*flecks;
    float foam=max(wash,max(lacing*.66,froth))*(1.-smoothstep(12.,31.,z));
    // Paired, feathered trails just outside the inflatable runners.
    float age=z-slip.y;
    float local=abs(field.x-slip.x);
    float run=smoothstep(-.63,.34,age)*(1.-smoothstep(.69,5.8,age));
    float bands=abs(local-.49-.17*max(age,0.)+(v-.5)*.39);
    float fizz=(1.-smoothstep(.015,.09+.13*max(age,0.),bands))*run*slip.z;
    float dust=1.-smoothstep(.11,.55+.32*max(age,0.),bands);
    float spray=max(fizz,dust*.37*run*slip.z)*smoothstep(.25,.67,v);
    foam=max(foam,spray);
    float cut=1.-smoothstep(28.,31.,z);
    // Soft extra flecks break up the prop wash as its energy runs out.
    float fleck=smoothstep(.56,.81,v)*max(boil,churn)*(1.-smoothstep(7.,30.,z));
    float a=lift*cut*trim689*clamp(foam+.93*fleck,0.,.98);
    vec3 rgb=mix(vec3(.48,.77,.87),vec3(.99,1.,1.),smoothstep(.1,.68,a+.35*v));
    if(a<.02)discard;
    gl_FragColor=vec4(rgb,a);
    #include <colorspace_fragment>
   }`});
 const mesh=new T.Mesh(g,mat);
 mesh.name='Feathered prop wash';mat.forceSinglePass=true;mesh.renderOrder=1;mesh.frustumCulled=false;root.add(mesh);
 const waterRow=new Float32Array(11);
 return f=>{
  mesh.visible=f.lift>.003;
  if(!mesh.visible){publishWake683(null);return}
  view.boat=f.boat;view.age=f.age;view.lift=f.lift;
  clock.value=f.age;lift.value=f.lift;slip.value.set(f.offset,f.back,1-sat(f.air*2.9));
  for(let j=0;j<H;j++){
   const row=rows[j],{back,span:width}=row,p=row.p=f.trail(back);
   wakeRow683(row,back,f.age,f.lift);
   for(let l=0;l<11;l++){
    const x=width*(l/5-1);
    waterRow[l]=waterHeight(p.x+p.c*x,p.z-p.s*x,f.waterClock)
   }
   for(let i=0;i<W;i++){
    const k=j*W+i,x=uv.getX(k);
    const u=(x/width+1)*5,a=Math.min(9,u|0);
    const base=mix(waterRow[a],waterRow[a+1],u-a);
    const X=p.x+p.c*x,Z=p.z-p.s*x,trim=wakeTrim689(X,Z),h=trim*rise683(basis,3*k,row);
    const ac=f.back-back,side=abs(x-f.offset);
    const stripe=sat((ac+5)*.24)*sat((.92-ac)*1.2)*sat((1.9-side)*.76);
    coord.setXYZ(k,X,.057+base+h+.053*stripe,Z);
    crest.setX(k,trim)
   }
  }
  publishWake683(view);
  coord.needsUpdate=crest.needsUpdate=true;
  if(!g.boundingSphere)g.computeBoundingSphere();
  g.boundingSphere.center.copy(f.rider);g.boundingSphere.radius=40
 }
}

function mist(root){
 const n=648,g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(12*n),3),fade=new T.BufferAttribute(new Float32Array(8*n),2);
 const uv=new T.BufferAttribute(new Float32Array(8*n),2),ids=[];
 for(let i=0;i<n;i++){
  const k=i*4;ids.push(k,k+1,k+2,k+2,k+1,k+3);
  for(let j=0;j<4;j++)uv.setXY(k+j,j%2,j>>1)
 }
 g.setIndex(ids);g.setAttribute('uv',uv);
 g.setAttribute('position',xyz);g.setAttribute('drop',fade);
 // Separate deterministic hash channels avoid repeating rings and dotted
 // lines on low frame rates. Most of the water is fine airborne spray.
 const hash=k=>{const x=sin(175.431*k+21.23)*32109.7211;return x-Math.floor(x)};
 const drops=Array.from({length:n},(_,i)=>[hash(5*i),hash(5*i+1),hash(5*i+2),hash(5*i+3),hash(5*i+4)]);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
  attribute vec2 drop;
  varying float opacity; varying vec2 disk;
  void main(){
   vec4 eye=modelViewMatrix*vec4(position,1.);
   disk=uv-.5;opacity=drop.x;
   eye.xy+=disk*drop.y*vec2(1.,.59+min(.43,drop.y*2.));
   gl_Position=projectionMatrix*eye;
  }`,fragmentShader:`
  varying float opacity; varying vec2 disk;
  void main(){
   vec2 p=disk;
   float a=pow(max(0.,1.-4.*dot(p,p)),2.7)*opacity;
   gl_FragColor=vec4(.75,.964,1.,a);
   #include <colorspace_fragment>
  }`});
 const mesh=new T.Mesh(g,m);mesh.name='Wake mist and impact spray';mesh.frustumCulled=false;mesh.renderOrder=2;
 root.add(mesh);
 return f=>{
  mesh.visible=f.active&&f.lift>.003;
  if(!mesh.visible)return;
  const r=f.rider,b=f.boat;
  for(let i=0;i<n;i++){
   const s=i%2?1:-1,motor=i<278,splash=i>=501;
   const [seed,q,jitter,scale,salt]=drops[i];
   const p=motor?b:r,t=(seed+f.age*(1.55+jitter*2.74))%1;
   let x,z,alpha,y;
   if(splash){
    const h=sat(f.impactAge*(1.32+.78*q));
    x=(.62+(1+jitter)*h)*cos(salt*tau);z=(.83+1.7*h)*sin(salt*tau);
    y=r.y-f.air+.077+(.22+1.38*q)*sin(PI*h);alpha=sin(PI*h)
   }else{
    const jet=motor?.72+.38*salt:.46+salt*.161;
    x=s*(jet+t*(motor?.51+1.5*q:.087+.925*q));
    z=(motor?-.79:.91)-jitter*1.58-t*(motor?6.8:2.09);
    y=p.y+.047+sin(PI*t)*(motor?.23+.93*salt:.024+.29*salt)*(1-.52*jitter);
    alpha=sin(PI*t)*(motor?1:1-sat(f.air*3))
   }
   const X=p.x+cos(p.yaw)*x+sin(p.yaw)*z,Z=p.z-sin(p.yaw)*x+cos(p.yaw)*z;
   for(let j=0;j<4;j++){
    xyz.setXYZ(i*4+j,X,y,Z);
    fade.setXY(i*4+j,alpha*f.lift*(motor?.98-.63*scale:.93-.58*scale),(motor?.034+.67*scale**2:(.018+.17*scale**3)*(splash?1.68:.85)))
   }
  }
  xyz.needsUpdate=fade.needsUpdate=true
 }
}
function towCord(parent){
 const sections=19,n=6,idx=[],g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array((sections+1)*n*3),3);
 for(let i=0;i<sections;i++)for(let j=0;j<n;j++){
  const a=i*n+j,b=i*n+(j+1)%n;
  idx.push(a,b,a+n,b+n,a+n,b)
 }
 g.setIndex(idx);g.setAttribute('position',xyz);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffcc22,side:T.DoubleSide}));
 mesh.name='Braided towing line';mesh.frustumCulled=false;parent.add(mesh);
 const A=new V(),B=new V(),u=new V(),v=new V(),d=new V(),q=new V(),up=new V(0,1,0);
 return (hull,rider,lift)=>{
  A.fromArray(towEye).applyQuaternion(hull.quaternion).add(hull.position);
  B.fromArray(cleat).applyQuaternion(rider.quaternion).add(rider.position);
  d.subVectors(B,A).normalize();u.crossVectors(d,up).normalize();v.crossVectors(d,u).normalize();
  for(let i=0;i<=sections;i++){
   const t=i/sections;
   q.lerpVectors(A,B,t);q.y-=(.065+.665*(1-lift))*sin(PI*t);
   for(let j=0;j<n;j++){
    const a=.022*cos(tau*j/n),b=.022*sin(tau*j/n);
    xyz.setXYZ(i*n+j,q.x+u.x*a+v.x*b,q.y+u.y*a+v.y*b,q.z+u.z*a+v.z*b)
   }
  }
  xyz.needsUpdate=true
 }
}

const seatGap=.485;
// Board in the shallows with one rider on each side of the tube.
// Poses, camera, visitors and remote players use the same elapsed time.
function transfer(f,isGuest){
 const out=f.age>140,dir=isGuest?1:-1;
 const seat=seatGap*f.seat*dir;
 const phase=out?ease((f.age-145.15)/1.32):1-ease((f.age-3.45)/1.86);
 const walk=out?ease((f.age-146.47)/3.35):1-ease((f.age-.12)/3.33);
 const rise=sin(phase*PI),step=sin(walk*PI);
 const flank=dir*(1.04*(phase-walk)+Math.abs(f.seat)*.77*walk);
 return {seat,walk,phase,flank,rise,step,dir,out,turn:-dir*(out?-1:1)*(.38*rise+.096*step),
  height:f.rider.y*(1-phase)+.196*rise-.061*phase*(1-walk)-f.rider.y}
}
function mount(f,isGuest){
 const t=transfer(f,isGuest);
 return {tube:true,side:3,lift:f.lift,bank:f.bank,air:f.air,impact:f.impact,age:f.age,transfer:t}
}
function place(f,pivot,isGuest){
 const q=transfer(f,isGuest),r=f.rider;
 pivot.rotation.set(r.pitch,r.yaw,r.bank,'YXZ');
 pivot.position.set(0,0,q.seat).applyQuaternion(pivot.quaternion);
 pivot.position.x+=r.x;pivot.position.y+=r.y;pivot.position.z+=r.z;
 if(!q.phase)return;
 const edge=61.95+q.seat*(q.out?-1:1);
 const back=q.walk;
 pivot.position.x=r.x+(32.5-r.x)*back+q.flank;
 pivot.position.z=edge+(56.8-edge)*back;
 pivot.position.y=r.y+q.height;
 const heading=q.out?PI:0;
 pivot.rotation.y=heading+q.turn
}
// Follow the rider through a turn instead of snapping the view to the tow
// cable. Smooth only the heading and vertical bob, preserving manual orbit.
function trackingCamera(){
 let prior=-10,bearing=0,height=0,shoulder=0;
 return (f,cam,orbit=0,pitch=.23)=>{
  const r=f.rider,b=f.boat;
  const dt=f.age-prior,reset=dt<0||dt>.3||prior<0;
  prior=f.age;
  const delta=a=>Math.atan2(sin(a),cos(a));
  const rope=Math.atan2(b.x-r.x,b.z-r.z);
  const course=rope+.31*Math.min(1,cam.aspect)*delta(r.yaw-rope);
  // Look over the shoulder while mounting. Follow the tube as the line
  // slackens beside the motor rather than turning the view back out to sea.
  const returning=ease((f.age-135)/4);
  const heading=course+returning*delta(PI-course);
  const board=transfer(f,false);
  const focusZ=r.z+(56.8-r.z)*board.walk;
  const lateral=Math.min(.23,.23*cam.aspect)*(f.duo?1:.75);
  if(reset){bearing=heading;height=r.y;shoulder=lateral}
  const follow=1-Math.exp(-9*Math.max(0,dt));
  bearing+=delta(heading-bearing)*follow;
  shoulder+=(lateral-shoulder)*follow;
  height+=(r.y-height)*(1-Math.exp(-11*Math.max(0,dt)));
  const a=bearing+orbit,angle=a+shoulder-.76*(1-ease((f.age-4)/4))-.51*ease((f.age-139)/5);
  const d=Math.max(7.85,2.2/(Math.tan(cam.fov*PI/360)*cam.aspect)+1.65)+.16*f.air;
  const back=d*cos(pitch),focus=height*.36+r.y*.64;
  cam.position.set(r.x-back*sin(angle),Math.max(1.37,height+2.66+d*sin(pitch)),focusZ-back*cos(angle));
  cam.lookAt(r.x+sin(a)*1.74,focus+1.06,focusZ+cos(a)*1.74);
  cam.updateMatrixWorld()
 }
}
export function tubeArt675(scene,signal){
 const root=rig(scene,'Hot Dog • wake tour'),hull=rig(root,'Wakeboat'),craft=rig(root,'Banana towable');
 const line=towCord(root),wake=makeWake(root),spray=mist(root);
 signal?.addEventListener('abort',()=>publishWake683(null),{once:true});
 runabout(hull);tubeBody(craft);
 const seats=[saddle(craft),saddle(craft)],pilot=rig(hull,'Pilot'),visitor=rig(root,'Guest rider');
 pilot.position.set(-.472,.396,0);
 const crew=(parent,avatar)=>{
  let model,loading=false;
  return (show,dt,mount)=>{
   parent.visible=show;if(!show)return;
   if(!model&&!loading){
    loading=true;
    person(styleVisitor(avatar,parent===visitor?45:46,parent===visitor?'surf':'boat'),signal,true).then(o=>{
     if(signal?.aborted)return dispose(o.group);
     model=o;parent.add(o.group)
    }).catch(()=>{})
   }
   if(model){model.group.userData.mount673=mount;model.update(dt,0,0)}
  }
 };
 const skipper=crew(pilot,{body:'fem',skin:'#a86539',hair:'ponytail',hairColor:'#28282a',topColor:'#fb581e',bottomColor:'#302357',shoeColor:'#fff7e2'});
 const guest=crew(visitor,{body:'masc',skin:'#d49156',hair:'wavy',hairColor:'#573121',topColor:'#11c4b7',bottomColor:'#172934',shoeColor:'#edfafe'});
 function tick(dt,state){
  const {active,age,u,v,jumpAt,jumpU,jumpV,duo,ambient,seat}=state;
  const f=tubePath675(active?age:-1,u,v,jumpAt,jumpU,jumpV),r=f.rider,b=f.boat;
  f.seat=duo?-1:(seat||0);f.duo=!!duo;
  hull.position.set(b.x,b.y,b.z);hull.rotation.set(b.pitch,b.yaw,b.bank,'YXZ');
  craft.position.set(r.x,r.y,r.z);craft.rotation.set(r.pitch,r.yaw,r.bank,'YXZ');
  seats[0].position.z=-seatGap*f.seat;seats[1].visible=f.duo;
  seats[1].position.z=seatGap*f.seat;
  wake(f);spray(f);line(hull,craft,f.lift);
  skipper(active,dt,{tubeDrive:true,bank:b.bank});
  guest(active&&ambient,dt,mount(f,false));
  if(active&&ambient)place(f,visitor,false);
  return f
 }
 return {tick,place,mount,camera:trackingCamera()}
}
