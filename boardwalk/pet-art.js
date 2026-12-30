import {tack34} from './pet-tack34.js';
import {style33} from './paws-stock33.js';
import {surfaces34,clock34,tier34} from './pbr34.js';
import {dropModel34,swap34} from './models34.js';
// Boardwalk companions. +Z forward and Y up, dimensions in metres.
// Local rigs render immediately while the mobile breeds stream in on demand.
import {playerAsset} from './player-asset.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {parseSkinGLB,mul,trs,sample} from './wardrobe.js?v=18cdd21ccb';

const PACK=null; // Offline preview substitutes the generated pets.local.json object in memory.
const BREEDS={
 // overall scale, leg length, torso width, head size, coat, bright fur, points, ear lining
 shepherd:[1,1,.99,.95,0xc48242,0xffdaa0,0x352e30,0xb56f60],
 golden:[.97,.95,1.04,1,0xe4a242,0xffdf95,0xbe7023,0xb95539],
 labrador:[.96,.96,1.04,1,0x855036,0xbb7750,0x542f27,0x8b4037],
 frenchie:[.68,.64,1.12,1.24,0xcfaa87,0xfff1d9,0x423736,0xe2998c],
 rottweiler:[1,.98,1.2,1.07,0x35343c,0xd78642,0x23222a,0xb66c52]
};
const {PI,sin,cos,atan2,hypot,min,max,sqrt,exp}=Math,TAU=PI*2;
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t)),mix=(a,b,k)=>a+(b-a)*k;
const color=n=>[(n>>>16)/255,((n>>>8)&255)/255,(n&255)/255];
const lit=`
varying vec3 N;
varying vec3 hair34;
varying float nearLed;
uniform vec3 glow19;
uniform float shine19;
uniform vec3 gloss24;
varying vec3 pigment;
void main(){
 vec3 n=normalize(N);
 float light=max(0.,dot(n,normalize(vec3(-.73,.91,.62))));
 vec3 k=vec3(.76,.78,.84)+.11*n.y+light*vec3(.38,.32,.21);
 // Bind-space fibers move with the animal rather than the camera.
 float rim=pow(1.-min(1.,abs((mat3(viewMatrix)*n).z)),3.);
 float grain=dot(hair34,vec3(683.,884.,211.))+.7*sin(dot(hair34,vec3(190.,324.,151.)));
 float nap=sin(grain)*cos(dot(hair34,vec3(223.5,114.,88.)));
 k*=1.+.062*nap*(1.-smoothstep(.7,3.,fwidth(grain)));
 k+=vec3(.084,.064,.036)*rim;
 float sheen=rim*.19+.18*pow(max(0.,dot(n,normalize(vec3(-.32,.89,.38)))),12.);
 gl_FragColor=vec4(min(vec3(1.),pigment*k+shine19*sheen*gloss24+nearLed*glow19),1.);
}`;
function segment(parent,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent?.add(o);return o
}
function geometry(a){
 const g=new T.BufferGeometry();
 for(const [name,data,n] of a)g.setAttribute(name,new T.BufferAttribute(data,n));
 return g
}
// Each authored claw is capped by a tiny quad, with four tapered sides.
// Gather only those 10 triangles per nail, welding duplicate UV seam
// indices by their identical bind coordinates. A foot-wide tint mask
// would bleed onto fur wherever the claw shares its root with a toe.
function clawFaces(A){
 const points=A.pos,idx=A.idx,keys=new Set();
 const at=i=>points[3*i]+'|'+points[3*i+1]+'|'+points[3*i+2];
 for(let j=0;j+5<idx.length;j+=3){
  if(idx[j]!==idx[j+3]||idx[j+2]!==idx[j+4])continue;
  const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3,d=idx[j+5]*3;
  const tiny=(x,y,z)=>max(x,y,z)<.012&&min(x,y,z)>.001&&max(x,y,z)-min(x,y,z)<.0033;
  if(!tiny(points[a+1],points[b+1],points[c+1])||!tiny(points[a+1],points[c+1],points[d+1]))continue;
  const span=(i,k)=>max(points[a+i],points[k+i],points[c+i])-min(points[a+i],points[k+i],points[c+i]);
  if(max(span(0,b),span(0,d))>=.0033||max(span(2,b),span(2,d))>=.0014)continue;
  for(const k of [j,j+1,j+2,j+5])keys.add(at(idx[k]))
 }
 const caps=new Set(),tri=[];
 for(let j=0;j<points.length/3;j++)if(points[j*3+1]<.012&&keys.has(at(j)))caps.add(j);
 for(let j=0;j<idx.length;j+=3)if(caps.has(idx[j])||caps.has(idx[j+1])||caps.has(idx[j+2]))tri.push(idx[j],idx[j+1],idx[j+2]);
 // Fail closed on unfamiliar topology. Never paint neighboring triangles.
 return keys.size===64&&tri.length===480?tri:[]
}
function nailFinish(mesh,indices){
 if(!indices.length)return;
 const g=new T.BufferGeometry();
 for(const [key,value] of Object.entries(mesh.geometry.attributes))g.setAttribute(key,value);
 g.setIndex(indices);
 const {rig,bones}=mesh.material.uniforms;
 const mat=new T.ShaderMaterial({uniforms:{...(rig?{rig}:{bones}),dye:{value:new T.Color()}},
  side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:mesh.material.vertexShader,fragmentShader:`
  varying vec3 N;uniform vec3 dye;
  void main(){
   vec3 n=normalize(mat3(viewMatrix)*N);
   float shine=pow(max(dot(n,normalize(vec3(-.34,.5,.82))),0.),17.)+.52*pow(max(dot(n,normalize(vec3(.26,.88,.40))),0.),27.);
   float rim=pow(1.-abs(n.z),3.);
   gl_FragColor=vec4(dye*(.83+.24*n.y)+vec3(.95,.98,1.)*(.84*shine+.25*rim),1.);
  }`});
 const finish=new T.Mesh(g,mat);finish.frustumCulled=false;finish.visible=false;
 finish.name='Glossy claws';finish.renderOrder=2;mesh.add(finish);mesh.userData.claws=finish
}
function sculpt(){
 // Variable cross sections for bent, tapered limbs, ears, tail and muzzle.
 const pos=[],cols=[],part=[],tri=[],nodes=[],claws=[];
 function bone(parent,x,y,z){
  const b=segment(parent,x,y,z);b.idx=nodes.length;nodes.push(b);return b
 }
 function loft(b,axis,rings,col,n=10){
  const off=pos.length/3;
  for(let j=0;j<rings.length;j++){
   const [d,w,h,x=0,o=0]=rings[j];
   for(let i=0;i<n;i++){
    const a=TAU*i/n,c=cos(a),s=sin(a);
    if(axis==='z')pos.push(x+w*c,o+h*s,d);
    else pos.push(x+w*c,d,o-h*s);
    const rgb=color(typeof col==='function'?col(j,c,s):col);
    cols.push(...rgb);part.push(b.idx);
    if(j){
     const t=off+j*n+i,r=off+j*n+(i+1)%n;
     tri.push(t-n,r-n,t,r-n,r,t);
    }
   }
  }
 }
 function oval(b,x,y,z,w,h,l,col,n=8,k=5){
  const rings=[];
  for(let i=0;i<=k;i++){
   const a=(i/k-.5)*PI;
   rings.push([z+l*sin(a),w*cos(a),h*cos(a),x,y]);
  }
  loft(b,'z',rings,col,n);
 }
 function make(){
  const g=geometry([['position',new Float32Array(pos),3],['coat',new Float32Array(cols),3],['part',new Float32Array(part),1]]);
  g.setIndex(tri);g.computeVertexNormals();
  g.setAttribute('spill',new T.BufferAttribute(new Float32Array(pos.length/3),1));
  const matrices=new Float32Array(nodes.length*16);
  const mat=new T.ShaderMaterial({uniforms:{shine19:{value:0},gloss24:{value:new T.Color(1,1,1)},glow19:{value:new T.Color(0)},rig:{value:matrices}},vertexShader:`
    uniform mat4 rig[${nodes.length}];attribute float part;attribute float spill;varying float nearLed;varying vec3 hair34;
    attribute vec3 coat; varying vec3 N; varying vec3 pigment;
    void main(){
     mat4 m=rig[int(part)];
     vec3 norm=normal/max(vec3(1e-7),vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz)));
     N=mat3(modelMatrix*m)*norm;
     nearLed=spill;hair34=position; pigment=coat;
     gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);
    }`,fragmentShader:lit});
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;
  nailFinish(mesh,claws);
  return {mesh,bake(){
   for(const o of nodes){
    if(!o.parent)o.updateMatrixWorld(true);
    matrices.set(o.matrixWorld.elements,o.idx*16)
   }
  }}
 }
 function nail(paw,x,z){
  const first=tri.length;
  loft(paw,'z',[[z,.006,.006,x,.018],[z+.009,.004,.0045,x,.016],[z+.016,.001,.001,x,.011]],0x443832,7);
  claws.push(...tri.slice(first))
 }
 return {loft,oval,bone,make,nail}
}
function pup(id){
 const [size,leg,width,headSize,coat,bib,dark,pink]=BREEDS[id];
 const earsUp=id==='shepherd'||id==='frenchie',shep=id==='shepherd',french=id==='frenchie',
  rott=id==='rottweiler',gold=id==='golden',tux=shep||rott||french;
 const {loft,oval,bone,make,nail}=sculpt();
 const torso=bone(),neck=bone(),head=bone(),jaw=bone(head,0,-.04,.08),eyes=bone(head,0,.028,.139);
 const nose=0x191822,mouth=0x351e25,fur=tux?dark:coat,chin=rott?bib:shep?0x674231:bib;
 // Distinct saddle, chest and shoulder markings.
 torso.scale.x=width;
 loft(torso,'z',[
  [-.376,.001,.001,0,.004],[-.337,.087,.098],[-.27,.131,.13],[-.19,.127,.144],
  [-.10,.114,.134,0,.012],[0,.129,.15],[.13,.146,.181,0,-.012],[.22,.151,.186],
  [.294,.128,.168,0,.012],[.36,.086,.12,0,.015],[.397,.001,.001]
 ],(j,c,s)=>shep&&s>(j<6?-.43:j<8?.23:.62)?dark:s<-.5&&j>5&&id!=='labrador'?bib:coat,14);
 loft(neck,'y',[
  [-.08,0,0,0,-.05],[0,.149,.164,0,-.014],[.117,.151,.143],[.224,.12,.116,0,.003],[.307,.08,.086],[.32,0,0]
 ],(j,c,s)=>s<-.36&&id!=='labrador'?bib:shep&&s>.1?dark:coat,14);
 head.scale.setScalar(headSize);
 loft(head,'z',[
  [-.174,0,0],[-.135,.103,.105,0,.013],[-.062,.153,.151,0,.01],[.012,.168,.156],
  [.07,.155,.139],[.115,.123,.119],[.145,.089,.084,0,-.001],[.16,0,0]
 ],(j,c,s)=>shep&&s>.32&&j<5?dark:shep&&s<-.22?bib:french&&s>.2&&Math.abs(c)<.31?bib:coat,16);
 const muzzle=french?.167:shep?.262:rott?.218:.24;
 // Open smile, chin, tongue and split upper lip.
 oval(jaw,0,-.057,.073,.085,.035,muzzle*.32,chin);
 oval(jaw,0,-.032,.073,.084,.028,muzzle*.344,mouth);
 const lip=max(muzzle-.056,.151);
 loft(jaw,'z',[
  [lip-.084,.032,.013,0,-.027],[lip-.04,.042,.014,0,-.021],
  [lip-.018,.04,.017,0,-.025],[lip-.008,.038,.021,0,-.036],
  [lip,.034,.023,0,-.042],[lip+.006,.024,.017,0,-.046],[lip+.01,0,0,0,-.046]
 ],(j,c,s)=>s>.6?0xff98a0:s<-.48?0xde5064:0xf37587,10);
 loft(head,'z',[[.062,.065,.059,0,-.016],[.126,.092,.059,0,-.023],[muzzle-.016,.056,.039,0,-.022],[muzzle,.029,.02,0,-.023]],
    tux?dark:bib,10);
 oval(head,0,-.011,muzzle,.054,.036,.034,nose,10);
 oval(head,-.01,.011,muzzle+.02,.019,.003,.006,0x88838c,6,4);
 const ears=[];
 for(const side of [-1,1]){
  const ear=bone(head,.105*side,.096,-.042);ears.push(ear);
  if(earsUp){
   const h=french?.148:.175;
   loft(ear,'y',[
    [-.04,.067,.067],[.02,.076,.06],[h*.7,french?.064:.04,.043,0,-.007],[h*.91,french?.044:.018,.021,0,-.009],[h,0,0,0,-.01]
   ],dark);
   loft(ear,'y',[
    [-.005,0,0,0,.047],[.027,.046,.013,0,.052],[h*.7,french?.041:.026,.009,0,.032],[h*.86,.003,.004,0,.02]
   ],pink);
  }else{
   const e=rott?.15:gold?.252:.211;
   loft(ear,'y',[
    [-e,.002,.003,.079*side,.008],[-e*.90,.034,.051,.078*side,.004],
    [-e*.58,.045,.085,.079*side,.001],[-.035,.055,.092,.062*side],[.018,.046,.077,.035*side],
    [.04,.001,.001,.012*side]
   ],dark)
  }
  if(shep||rott)oval(head,.086*side,.078,.099,.041,.021,.023,rott?bib:0xf5b970);
  if(shep||french)oval(head,.08*side,.02,.098,.067,.062,.042,dark);
  // Rounded pads and warm amber irises with glints.
  oval(head,.058*side,-.051,.118,.061,.048,muzzle-.148>0?max(.04,(muzzle-.11)*.72):.045,rott?bib:fur);
  if(rott)oval(head,.047*side,-.04,.17,.048,.042,.046,bib);
  for(let k=0;k<3;k++)oval(head,(.057+k*.013)*side,-.039-k*.009,(french?.159:.2)-k*.011,.0036,.0036,.0036,nose,4,3);
  const x=.074*side,z=.002;
  oval(eyes,x,.001,z-.003,.036,.039,.022,nose,10);
  oval(eyes,x,0,z+.007,.028,.031,.02,0xb97031,10);
  oval(eyes,x-.002*side,.005,z+.015,.022,.025,.015,0x191522,10);
  oval(eyes,x-.011,.018,z+.026,.0086,.0086,.005,0xfffeef,6,4);
  oval(eyes,x+.01,-.005,z+.029,.003,.003,.002,0xffeac0,5,3);
 }
 const legs=[];
 const ankleCol=rott?bib:coat;
 for(const side of [-1,1])for(const front of [true,false]){
  const upper=bone(),lower=bone(),ankle=bone(),paw=bone();
  const fat=(front?.84:1)*width,upperCol=shep&&!front?dark:coat;
  legs.push({side,front,upper,lower,ankle,paw});
  loft(upper,'y',[
    [-1.18,0,0],[-1,.055*fat,.059*fat],[-.57,.076*fat,.09*fat],
    [-.06,.089*fat,.112*fat],[.26,.067*fat,.083*fat],[.46,0,0]
  ],(j)=>j<2&&rott?bib:upperCol,9);
  loft(lower,'y',[[-1.18,0,0],[-1,.035*fat,.034*fat],[-.64,.038*fat,.041*fat],[-.14,.053*fat,.059*fat],[.12,.048*fat,.047*fat],[.28,0,0]],ankleCol,8);
  loft(ankle,'y',[[-1.24,0,0],[-1,.035,.033],[-.16,.034,.036],[.21,.033,.034],[.52,0,0]],ankleCol,8);
  oval(paw,0,.043,.02,.05,.043,.065,ankleCol,8,4);
  for(const toe of [-1,0,1])oval(paw,.026*toe,.023,.061-.009*Math.abs(toe),.023,.023,.036,
    (gold||shep||french)?bib:ankleCol,6,4);
  for(const toe of [-1,0,1])nail(paw,toe*.026,.091-.009*Math.abs(toe));
 }
 const tail=[],length=french?.117:rott?.37:gold?.57:.532,unit=length/5;
 for(let i=0;i<5;i++){
  const joint=bone(tail[i-1],0,0,i?-unit:0);tail.push(joint);
  const r=(gold?.07:shep?.057:.037)*(1-i*.095),tint=shep?dark:coat;
  loft(joint,'z',[
   [-unit-r*.83,.001,.001],[-unit,r*.9,r*.9],[0,r,r],[r*.64,.001,.001]
  ],(j,c,s)=>gold&&s<-.05?bib:tint,8)
 }
 const draw=make();draw.mesh.scale.setScalar(size);
 const height=(.486*leg+.26+headSize*(earsUp?.26:.161))*size;
 function link(o,x,y,z,y1,z1){
  o.position.set(x,y,z);o.rotation.x=atan2(z-z1,y-y1);o.scale.y=max(.001,hypot(z-z1,y-y1));
 }
 const wagSeed=Math.random()*8;
 let sit=0,lie=0,paw=0,eat=0,joy=0,gait=0,run=0,phase=0,step=0;
 function update(dt,action,speed,t,age,tag,look){
  const gain=1-exp(-dt*10);
  sit=mix(sit,+(action==='sit'||action==='paw'),gain);
  lie=mix(lie,+(action==='lie'),gain);
  paw=mix(paw,action==='paw'?ease((age-.68)/.55)*(1-ease((age-2.5)/.53)):0,gain);
  eat=mix(eat,+(action==='eat'),gain);
  joy=mix(joy,+(action==='happy'),gain);
  const spin=action==='spin'&&age<1.25;
  const pace=action==='run'?4:action==='trot'?2:action==='walk'||spin?1:0;
  const stride=pace?(speed||pace):0;
  gait=mix(gait,+(pace>0),gain);
  run=mix(run,+(pace===4),gain);
  const cycle=leg*size*(.88+.68*run);
  phase=(phase+min(5.15,stride/max(.22,cycle))*dt)%1;
  step=mix(step,min(.5,cycle*.5/size),gain);
  const breath=sin((t+wagSeed)*2.95),beat=cos(TAU*2*phase)*gait;
  const spring=max(0,sin(t*11))*.06*joy,low=(1-leg)*.43;
  const hy=.455-low+.006*breath+.018*beat+spring-(.296-low)*sit-(.301-low)*lie;
  const sy=.486-low+.009*breath+.019*beat+spring-.02*sit-(.306-low)*lie-.075*eat;
  const hz=-.218+.052*sit,sz=.22-.077*sit;
  torso.position.set(0,(hy+sy)*.5,(hz+sz)*.5);
  torso.rotation.x=atan2(hy-sy,sz-hz);
  torso.scale.z=hypot(hy-sy,sz-hz)/.44;
  // Neck hinges at the shoulders, with independent jaw, eye and ear motion.
  const tilt=.53+eat*(french?1.01:1.79)+lie*.28+run*.26+.035*beat-joy*.22-look*.32;
  neck.position.set(0,sy,sz);neck.scale.x=width;neck.rotation.x=tilt;
  head.position.set(0,sy+.276*cos(tilt),sz+.276*sin(tilt));
  head.rotation.set(.036*breath-.16*sit+eat*(.51+.08*sin(t*11))-.22*joy-look*(1-.24*sit-.35*joy),
    .144*sin(t*1.38+wagSeed)*(1-eat)*(1-gait)*(1-1.6*look),.08*cos(t*.85+wagSeed)+joy*.13*sin(t*9));
  eyes.scale.y=1-.985*max(0,1-Math.abs((t+wagSeed)%4.32-.17)/.088);
  jaw.rotation.x=.1+.06*sin(10*t)+.12*joy+.12*run-.21*eat;
  for(let i=0;i<2;i++){
   ears[i].rotation.z=(i===0?1:-1)*(earsUp?.27:.12)+.055*beat+.024*sin(t*3+i*.6);
   ears[i].rotation.x=earsUp?.07*cos(t*2+i):.1*beat+.07*sin(t*2+i);
  }
  tag.position.set(0,sy+.145*cos(tilt),sz+.145*sin(tilt));
  tag.rotation.x=tilt;tag.scale.set(width,1,1);
  tail[0].position.set(0,hy+.033,hz-.088);
  const wag=(joy?.85*joy:0)+.27+.12*gait;
  for(let i=0;i<tail.length;i++){
   const wave=sin((t+wagSeed)*(6+4*joy)-.3*i);
   tail[i].rotation.y=wave*wag*(i?.23:.88);
   tail[i].rotation.x=i?(.19-.055*joy):(-.85+joy*.85+gait*.24+sit*.44+lie*.48);
  }
  for(const {front,side,upper,lower,ankle,paw:foot} of legs){
   const upY=front?sy:hy,upZ=front?sz:hz,sidePaw=front&&side===1?paw:0;
   const x=side*width*(front?.1:.098);
   const p=(phase+(front===(side===1)?0:.5)+run*(front?.12:-.12)+1)%1;
   const support=.52-.18*run,flight=max(0,(p-support)/(1-support));
   const rise=sin(PI*flight);
   const lift=(.088+.074*run)*rise*rise*gait;
   const footY=lift+sidePaw*(.25+.021*sin(age*6))+spring;
   const footZ=(front?.218:-.252)+(front?.059:.143)*sit+(front?.251:.071)*lie
      +gait*2*step*(ease(flight)-p+support*.5)+sidePaw*.194;
   const wristY=footY+.043+((front?.058:.13)*leg)*(1-.86*lie-.69*(!front?sit:0));
   const wristZ=footZ-(front?.022:.068)-(front?.017:.063)*lie-(!front?.124*sit:0)-.043*rise*gait;
   const dz=wristZ-upZ,dy=upY-wristY,D=max(.01,hypot(dy,dz));
   const len=(front?.204:.194)*leg,j=(front?.199:.189)*leg;
   const offset=(len*len+D*D-j*j)/(2*D);
   const bend=(front?-1:1)*sqrt(max(0,len*len-offset*offset));
   const ky=max(.066,upY-(dy*offset-dz*bend)/D),kz=upZ+(dz*offset+dy*bend)/D;
   link(upper,x,upY,upZ,ky,kz);link(lower,x,ky,kz,wristY,wristZ);
   link(ankle,x,wristY,wristZ,footY+.04,footZ);
   foot.position.set(x,footY,footZ);foot.rotation.x=.47*rise*gait+.54*sidePaw;
  }
  draw.bake()
 }
 return {mesh:draw.mesh,height,update,forehead(out){return head.localToWorld(out.set(0,.134,.085)).multiplyScalar(size)},muzzle(out,bite){return head.localToWorld(out.set(0,bite?-.065:-.075,muzzle+(bite?.01:.04))).multiplyScalar(size)}}
}

// Both the immediate rig and the streamed one sample the same nylon weave.
// The second UV channel reserves values above 1.5 for the independent ID tag.
function collarMaterial35(skin){
 const cloth=surfaces34('webbing');
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{form37:{value:0},trimTier:{value:0},pattern33:{value:0},designer:{value:0},now:clock34,weave:{value:cloth.map},height35:{value:cloth.bumpMap},
   ...(skin?{bones:skin.material.uniforms.bones}:{}),dye:{value:new T.Color()}},
  vertexShader:skin?skin.material.vertexShader:'varying vec3 N;varying vec2 tex;void main(){N=mat3(modelMatrix)*normal;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 N;varying vec2 tex;uniform vec3 dye;uniform float designer,pattern33,trimTier,now,form37;
   uniform sampler2D weave,height35;
   void main(){
    vec2 tile=vec2(tex.x*8.,tex.y*.49);
    float relief=texture2D(height35,tile).r;
    vec3 n=normalize(N+vec3(dFdx(relief),dFdy(relief),.00001)*.33);
    vec3 light=normalize(vec3(-.47,.81,.69));
    float lit=.75+.27*abs(dot(n,light))+.08*n.y;
    float grain=texture2D(weave,tile).r;
    float w=(tex.y-.5)*2.,edge=1.-abs(w),u=tex.x;
    float seam=(1.-smoothstep(.024,.06,abs(edge-.224)))*smoothstep(.17,.28,fract(u*92.));
    vec3 web=dye*(.62+.24*smoothstep(0.,.168,edge)+.18*grain);
    web=mix(web,mix(dye,vec3(1.),.38),seam*.9);
    vec3 brass=mix(vec3(.78,.83,.9),vec3(.99,.74,.34),step(.1,trimTier));
    brass*=.69+.38*abs((mat3(viewMatrix)*n).y);
    brass+=.56*pow(max(0.,dot(n,light)),12.);
    if(tex.y>1.5){gl_FragColor=vec4((tex.y>3.5?vec3(.078,.089,.093):tex.y>2.5?vec3(.19,.14,.088):brass)*lit,1.);return;}
    if(form37==1.){
     float rope=u*48.+tex.y*3.;
     float stage=fract(rope);
     web=dye*(.76+.24*sin(stage*3.14159));
     web=mix(web,vec3(.91,.93,.84),step(.806,stage));
     web*=.78+.27*grain;
    }else if(form37==2.){
     web*=.93+.07*cos(u*1156.);
     if(pattern33==2.&&abs(w)<.125)web=mix(web,vec3(.9,.94,.89),.72);
    }else if(form37==3.){
     web=mix(web,vec3(.13,.147,.163),1.-smoothstep(.24,.34,edge));
     web=mix(web,vec3(.92,.94,.83),seam);
    }else if(form37==4.){
     web=mix(web,vec3(.09,.108,.126),.74);
    }else 
    if(pattern33>0.&&pattern33<7.&&edge>.31){
     float phase=24.*u;
     float motif=pattern33==1.?step(abs(w),.16):
      pattern33==2.?mod(floor(2.*phase)+step(0.,w),2.):
      pattern33==3.?step(.64,fract(phase-abs(w)*.5)):
      pattern33==4.?step(.71,fract(1.5*phase+w*.65)):
      pattern33==5.?step(abs(w),.28):
      1.-smoothstep(.21,.26,length(vec2(fract(phase)-.5,w)));
     web=mix(web,pattern33==5.?vec3(1.12):mix(dye,vec3(1.),.53),motif*.95);
    }
    web*=lit;
    if(trimTier>1.5){
     // Moving chevrons, double sine wave or sequential light cells.
     float t=now*2.1,phase=u*37.6991-t;
     vec3 hue=dye/max(.02,max(max(dye.r,dye.b),dye.g));
     float pulse=.54+.46*sin(phase);
     float shape=(pattern33==8.||form37==4.&&pattern33==1.)?abs(fract(16.*u-.29*t-.36*abs(w))-.5)*1.7:
       (pattern33==9.||form37==4.&&pattern33==2.)?abs(abs(w)-abs(.48*sin(2.*phase))):
       designer>.5?abs(abs(fract(u*25.)-.5)+.5*abs(w)-.29):
       max(abs(w)-.09,abs(fract(32.*u)-.5)-.23);
     float led=(1.-smoothstep(.055,.17,shape))*smoothstep(.28,.39,edge);
     float rim=1.-smoothstep(.038,.122,abs(edge-.16));
     vec3 lightTint=mix(hue,vec3(1.,.67,.15),designer);
     if(form37==4.&&pattern33==3.)lightTint=mix(hue,hue.gbr,.5+.5*cos(phase*.74));
     web=mix(web*.64,lightTint*(.63+pulse)+vec3(.14+.39*pulse),max(led,rim));
     web+=lightTint*.19*(.37+pulse)*(exp(-4.*shape)+exp(-8.*abs(edge-.18)));
    }
    gl_FragColor=vec4(web,1.);
   }`
 });
 mat.onBeforeRender=()=>{if(mat.uniforms.trimTier.value===2)clock34.value=(performance.now()%6283185.307)/1000};
 return mat
}

// Two skin-weighted contact loops, traced on the breed's actual neck during
// export. They flex with the throat, shoulders and head in every animation.
const form37=item=>['rope','nylon','neoprene','led'].indexOf(item?.trail37)+1;
function fittedCollar(A,mesh,item={price:0}){
 const rings=A.band,count=rings[0].length,small=A.small ? .74 : 1;
 const pos=[],ids=[],wts=[],uv=[],faces=[],vec=(...a)=>new T.Vector3(...a);
 const point=u=>vec(...u.slice(0,3)).multiplyScalar(.00001);
 function vertex(p,b,u,v){
  pos.push(p.x,p.y,p.z);ids.push(...b.slice(3,7));
  wts.push(...b.slice(7,11).map(n=>n/255));uv.push(u,v);
  return pos.length/3-1
 }
 const center=i=>point(rings[0][i]).lerp(point(rings[1][i]),.5);
 function frame(i,lower=false){
  const x=center((i+1)%count).sub(center((i+count-1)%count)).normalize();
  const up=point(rings[1][i]).sub(point(rings[0][i])).normalize();
  const normal=vec().crossVectors(x,up).normalize();
  const y=vec().crossVectors(normal,x);
  const origin=center(i);if(lower)origin.addScaledVector(y,-.016*small);
  return {normal,at:(u,v,w)=>origin.clone().addScaledVector(x,u*small).addScaledVector(y,v*small).addScaledVector(normal,w*small)}
 }
 // Rolled webbing edges and padded underside. Follow the neck at each sample.
 const shape=form37(item);
 const strips=shape===1?Array.from({length:13},(_,i)=>[(1-cos(TAU*i/12))/2,.005+.011*sin(TAU*i/12)]):
  shape===3?[[0,.0001],[0,.006],[.067,.01],[.21,.011],[.79,.011],[.933,.01],[1,.006],[1,.0001]]:[[0,.0003],[0,.0042],[.08,.0062],[.92,.0062],[1,.0042],[1,.0003]];
 for(let n=0;n<=count;n++){
  const i=n%count,{at}=frame(i);
  for(const [j,[t,lift]] of strips.entries()){
   const b=rings[t<.5?0:1][i];
   const braid=shape===1?1+.046*cos(n/count*TAU*12-TAU*j/4):1;
   const p=at(0,(t-.5)*(shape===1?.023*braid:shape===3?.044:.033),lift*braid);
   const k=vertex(p,b,n/count,t);
   const stride=strips.length;
   if(n&&j)faces.push(k-stride-1,k-1,k,k-stride-1,k,k-stride)
  }
 }
 // The keeper, buckle and rivets sit toward the nape, visible from behind.
 let tagStart,clasp;
 function hardware(i,front){
  const {at}=frame(i,front),anchor=rings[0][i];
  function box(x,y,z,w,h,d,style=2){
   const j=pos.length/3;
   for(let v=0;v<8;v++)vertex(at(x+(v&1?w:-w)*.5,y+(v&2?h:-h)*.5,z+(v&4?d:-d)*.5),anchor,0,style);
   for(const s of ['0231','4576','0462','1375','0154','2673']){
    const [a,b,c,d]=[...s].map(e=>j+Number(e));faces.push(a,b,c,a,c,d)
   }
  }
  function disc(x,y,z,r,style){
   const j=vertex(at(x,y,z+.0015),anchor,0,style);
   for(let k=0;k<=16;k++){
    const a=TAU*k/16;
    const t=vertex(at(x+cos(a)*r,y+sin(a)*r,z),anchor,0,style);
    if(k)faces.push(j,t-1,t)
   }
  }
  {
   // The rivet starts in the bottom seam. A brass jump ring connects
   // it to a solid pendant with a raised enamel paw.
   box(0,.002,.004,.005,.006,.006);
   tagStart=faces.length;clasp=at(0,.001,.006).multiplyScalar(1e5).toArray();
   for(let j=0;j<=14;j++)for(let k=0;k<6;k++){
    const a=j*TAU/14,b=k*TAU/6,r=.0055+.00125*cos(b);
    const ix=vertex(at(.00125*sin(b),-.0038+r*cos(a),.007+r*sin(a)),anchor,0,2);
    if(j){
     const nx=k===5?ix-5:ix+1;
     faces.push(ix-6,nx-6,nx,ix-6,nx,ix)
    }
   }
   // Shock-absorbing silencer wraps the edge of the engraved ID disc.
   for(let j=0;j<=20;j++)for(let k=0;k<6;k++){
    const a=TAU*j/20,b=TAU*k/6,r=.0115+.0018*cos(b);
    const ix=vertex(at(r*cos(a),-.018+r*sin(a),.009+.0027*sin(b)),anchor,0,4);
    if(j){
     const nx=k===5?ix-5:ix+1;
     faces.push(ix-6,nx-6,nx,ix-6,nx,ix)
    }
   }
   for(let j=0;j<=16;j++){
    const a=TAU*j/16,x=.011*cos(a),y=-.018+.011*sin(a);
    const ix=vertex(at(x,y,.006),anchor,0,2);
    vertex(at(x,y,.010),anchor,0,2);
    if(j)faces.push(ix-2,ix,ix+1,ix-2,ix+1,ix-1)
   }
   disc(0,-.018,.006,.011,2);disc(0,-.018,.010,.011,2);
   disc(0,-.018,.012,.0087,3);
   disc(0,-.020,.014,.003,2);
   for(let k=-1;k<=1;k++)disc(.0039*k,-.014+.001*(1-Math.abs(k)),.014,.00145,2);
  }
 }
 // The release catch sits off-center to leave room for the swivel.
 const mounts=[];
 for(const [type,ratio] of [['ring',.5],['buckle',.66],['slider',.33],['badge',.796]]){
  const i=Math.round(count*ratio),b=rings[0][i],f=frame(i);
  mounts.push({type,at:(x,y,z)=>f.at(x,y,(shape===1?.014:shape===3?.012:.007)+z),
   bind:{ids:b.slice(3,7),wts:b.slice(7,11).map(n=>n/255)}})
 }
 hardware(0,true);
 const g=geometry([['position',new Float32Array(pos),3],['uv',new Float32Array(uv),2],
   ['ids',new Uint8Array(ids),4],['weights',new Float32Array(wts),4]]);
 g.setIndex(faces);g.computeVertexNormals();
 const mat=collarMaterial35(mesh);
 mat.uniforms.trimTier.value=tier34(item);mat.uniforms.form37.value=shape;
 const belt=new T.Mesh(g,mat);belt.name='Padded nylon collar';belt.frustumCulled=false;
 belt.userData.tagStart=tagStart;belt.userData.clasp=clasp;mesh.add(belt);
 tack34(belt,mesh,item,mounts);
 return belt
}

// Separate collar band and brass ID tag are toggled when equipped.
function makeTag(){
 const tag=segment(),band=new T.Mesh(new T.CylinderGeometry(.149,.150,.033,36,1,true),collarMaterial35());
 // Keep the fallback opening hollow while the weighted collar streams in.
 const fittings=new T.Group();tag.add(fittings);
 const point=(a,x,y,z)=>new T.Vector3(Math.sin(a)*(.146+z)+x*Math.cos(a),y,Math.cos(a)*(.146+z)-x*Math.sin(a));
 let fallbackSKU;
 function refit(item={}){
  const u=band.material.uniforms;
  u.form37.value=form37(item);u.pattern33.value=style33(item);u.designer.value=+(item.sku==='designer');u.trimTier.value=tier34(item);
  if(fallbackSKU===item.sku&&fittings.children.length)return;
  fallbackSKU=item.sku;
  for(const o of [...fittings.children])release(o);
  const plate=tack34(fittings,fittings,item,[['ring',PI],['buckle',-2.15],['slider',2.05],['badge',-1.25]].map(
   ([type,theta])=>({type,at:(x,y,z)=>point(theta,x,y,z+.005)})));
  plate.material.uniforms.clipTint=u.dye;
 }
 refit();
 const coin=new T.Mesh(new T.SphereGeometry(.014,12,7),new T.MeshLambertMaterial({color:0xffcb53}));
 coin.position.set(0,-.016,.147);coin.scale.z=.27;
 tag.add(band,coin);tag.visible=false;
 let fitted,custom=false;
 function attach(belt){
  if(!belt)return;
  fitted=belt;fittings.visible=band.visible=coin.visible=false;fitted.visible=tag.visible;
  fitted.geometry.setDrawRange(0,custom?fitted.userData.tagStart:Infinity);
  fitted.material.uniforms.dye.value.copy(band.material.uniforms.dye.value)
 }
 function collar(name,c,charm=false){
  custom=!!charm;if(!fitted)coin.visible=!custom;
  tag.visible=!!c;tag.userData.name=String(name||'').slice(0,32);
  if(tag.visible)band.material.uniforms.dye.value.set((typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))||Number.isInteger(c)?c:'#188bb5').convertLinearToSRGB();
  if(fitted)attach(fitted);
 }
 return {tag,collar,attach,fittings,refit}
}
function release(g){
 dropModel34(g);
 g.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();if(!o.material?.userData?.coastShared)o.material?.uniforms?.map?.value?.dispose();o.material?.dispose()});g.removeFromParent();
}
function shadow(){
 const m=new T.Mesh(new T.PlaneGeometry(.83,1.55),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v; void main(){gl_FragColor=vec4(.09,.05,.07,.5*(1.-smoothstep(.04,.5,length(v-.5))));}'}));
 m.rotation.x=-PI/2;m.position.y=.013;
 return m
}
export function petArt(breed,opts={}){
 const id=Object.hasOwn(BREEDS,breed)?breed:'shepherd',size=BREEDS[id][0];
 const group=segment(),pivot=segment(group),rig=segment(pivot),{tag,collar,attach,fittings,refit}=makeTag();
 const model=pup(id),height=model.height;
 let active=model,dead=false,age=0,action='idle',t=0,look=0;
 rig.scale.setScalar(size);rig.add(shadow(),tag);pivot.add(active.mesh);
 collar(opts.name,opts.color);
 function update(dt,next='idle',speed=0,cueAge,attention=0){
  if(dead)return;
  dt=max(0,min(dt,.25));t+=dt;
  if(next!==action){action=next;age=0}
  age=next==="paw"&&Number.isFinite(cueAge)?cueAge:age+dt;
  pivot.rotation.y=action==='spin'?TAU*ease(age/1.25):0;
  // The same bounded head lift drives the immediate and streamed breeds.
  // Let the nose follow the spin and return to the cue as the feet settle.
  const target=action==='eat'?0:action==='spin'&&age<1.12?attention*.14:attention;
  look=mix(look,target,1-exp(-dt*11));
  active.update(dt,action,speed,t,age,tag,look);
 }
 function dispose(){if(!dead){dead=true;if(active.belt)dropModel34(active.belt);release(group)}}
 update(0);
 const ready=(!PACK||PACK.revision&&PACK.breeds?.includes(id))?loadPacked(id,height).then(exported=>{
   if(dead||opts.signal?.aborted){release(exported.mesh);return false}
   release(active.mesh);active=exported;attach(active.belt);pivot.add(active.mesh);update(0,action);return true;
 }).catch(e=>{if(!dead)console.warn('Using built-in dog.',e.message);return false}):Promise.resolve(false);
 return {group,height,collar,update,dispose,ready,rig,tag,size,breed:id,
  fitCollar34(item){
   if(!active.belt)refit(item);
   const next=active.fit34?.(item);
   if(next)attach(next);
   if(item&&active.belt)swap34(active.belt,item);
  },get skin(){return active.mesh},get belt(){return active.belt},clasp(out,rivet){return active.anchor?.(out,0,rivet)},
  muzzle(out,bite=false){active.muzzle(out,bite);return pivot.localToWorld(out)},
  leadClip33(out,sign=-1){
   const slot=sign<0?active.side33:active.far41;
   if(!active.anchor?.(out,slot))out.set(.149*sign,0,0).applyQuaternion(tag.quaternion).add(tag.position);
   return out
  },
  forehead(out){active.forehead(out);return pivot.localToWorld(out)},
  nape22(out){
   if(active.belt?.userData.eye34)return active.belt.userData.eye34(out);
   if(fittings.userData.eye34)return fittings.userData.eye34(out);
   // The leash swivels at the dorsal edge opposite the pendant.
   if(!active.anchor?.(out,active.back))out.set(0,.018,-.148).applyQuaternion(tag.quaternion).add(tag.position);
   return rig.localToWorld(out)
  },
  pad(out){
  // Keep the training hand under the live paw, including collar/breed scale.
  if(active.pad)return active.pad(out);
  return group.localToWorld(out.set(.092*size,.274*size,.54*size))
 }}
}

// TDP1 compact game geometry. Frames use signed 16-bit local transforms.
// Each breed keeps its own skeleton, weights, neck and paw attachment points.
async function readDog(buf,id){
 const d=new DataView(buf),end=8+d.getUint32(4,true);
 if(d.getUint32(0)!==0x54445031||end>32768||end%4)throw Error('Unexpected dog data');
 const {id:which,p,v,i,links,clips,band}=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,end-8)));
 const n=p.length,order=Array.from(p.keys());
 if(which!==id||!v||v>8000||!i||i>48000||n>72||!n||p.some((x,j)=>x>=j||x< -1))throw Error('Invalid dog rig');
 const F=k=>new Float32Array(k);
 const a={n,band,small:id==="frenchie",parent:p,order,joints:order,names:order.map(()=>''),clips:{},T:F(n*3),R:F(n*4),S:F(n*3).fill(1),
  pos:F(v*3),nrm:F(v*3),uv:F(v*2),jidx:new Uint8Array(v*4),wts:F(v*4),front:links[2],tail:links[3]};
 a.names[links[0]]='neck';a.names[links[1]]='head';
 let at=end;
 for(let j=0;j<v;j++,at+=22){
  for(let k=0;k<3;k++){a.pos[j*3+k]=d.getInt16(at+k*2,true)/16384;a.nrm[j*3+k]=d.getInt8(at+6+k)/127}
  for(let k=0;k<2;k++)a.uv[j*2+k]=d.getUint16(at+10+k*2,true)/65535;
  for(let k=0;k<4;k++){a.jidx[j*4+k]=d.getUint8(at+14+k);a.wts[j*4+k]=d.getUint8(at+18+k)/255}
 }
 a.idx=new Uint16Array(buf,at,i);at=(at+i*2+3)&~3;
 a.ibm=new Float32Array(buf,at,n*16);at+=n*64;
 for(const [name,[count,dur,offsets,angles]] of Object.entries(clips)){
  if(!(count>1&&count<500&&dur>0&&dur<10))throw Error('Invalid dog action');
  const times=F(count),ch=[],base=[];
  for(let k=0;k<count;k++)times[k]=k*dur/(count-1);
  for(const [path,list] of [offsets,angles].entries()){
   const dim=3+path,scale=path?32767:16384,first=F(dim*n);
   for(let k=0;k<dim*n;k++,at+=2)first[k]=d.getInt16(at,true)/scale;
   base.push(first);
   const moving=list.map(node=>{
    const vals=F(dim*count);
    vals.set(first.subarray(node*dim,node*dim+dim));
    ch.push({path,node,times,vals});return vals
   });
   for(let frame=1;frame<count;frame++)for(const vals of moving)
    for(let k=0;k<dim;k++,at+=2)vals[frame*dim+k]=d.getInt16(at,true)/scale;
  }
  a.clips[name]={dur,ch,base}
 }
 const url=URL.createObjectURL(new Blob([new Uint8Array(buf,at)],{type:'image/webp'}));
 try{a.img=new Image();a.img.src=url;await a.img.decode()}finally{URL.revokeObjectURL(url)}
 return a
}
const imported=new Map();
async function loadPacked(id,height){
 if(!imported.has(id)){
  const url=new URL('./dog-'+id+(PACK?'.glb?v='+encodeURIComponent(PACK.revision):'.bin'),import.meta.url);
  if(!PACK)url.search=new URL(import.meta.url).search;
  const fetchRig=async key=>{
   const res=PACK?await fetch(url):await playerAsset(key,url);
   if(!res.ok)throw Error('Dog missing');
   const buf=await res.arrayBuffer();
   return PACK?parseSkinGLB(buf):readDog(buf,id)
  };
  // On a transient error or slow deployment, try the same purchased
  // breed from the old mobile cache. Retry full detail on the next summon.
  const job=fetchRig('rig/'+id).catch(async err=>{
   if(imported.get(id)===job)imported.delete(id);
   if(PACK||err?.name==='AbortError')throw err;
   return fetchRig('dog-'+id+'-5141c.bin')
  });
  imported.set(id,job);
 }
 const A=await imported.get(id),J=A.joints.length,clips=A.clips;
 if(!A.img||J<1||J>72||A.ibm.length!==16*J||!clips.idle||!clips.walk||!clips.sit)throw Error('Incomplete dog export');
 let bottom=Infinity,top=-Infinity;
 for(let i=1;i<A.pos.length;i+=3){top=max(top,A.pos[i]);bottom=min(bottom,A.pos[i])}
 if(!(top-bottom>0.01&&top-bottom<30))throw Error('Bad dog size');
 const scale=height/(top-bottom),size=BREEDS[id][0];
 const g=geometry([['position',A.pos,3],['normal',A.nrm,3],['uv',A.uv,2],['ids',A.jidx,4],['weights',A.wts,4]]);
 g.setIndex(new T.BufferAttribute(A.idx,1));
 g.setAttribute('spill',new T.BufferAttribute(new Float32Array(A.pos.length/3),1));
 const tex=new T.Texture(A.img);tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
 const bones=new Float32Array(12*J);
 const material=new T.ShaderMaterial({uniforms:{shine19:{value:0},gloss24:{value:new T.Color(1,1,1)},glow19:{value:new T.Color(0)},map:{value:tex},bones:{value:bones}},
  vertexShader:`
   uniform vec4 bones[${J*3}]; attribute float spill;varying float nearLed;varying vec3 hair34;attribute vec4 ids,weights; varying vec3 N; varying vec2 tex;
   mat4 skin(float id){
    int i=int(id)*3;
    return transpose(mat4(bones[i],bones[i+1],bones[i+2],vec4(0.,0.,0.,1.)));
   }
   void main(){
    mat4 m=skin(ids.x)*weights.x+skin(ids.y)*weights.y+skin(ids.z)*weights.z+skin(ids.w)*weights.w;
    nearLed=spill;hair34=position; N=mat3(modelMatrix*m)*normal;
    tex=uv;
    gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);
   }`,
  fragmentShader:lit.replace('varying vec3 pigment;', 'uniform sampler2D map; varying vec2 tex;')
    .replace('pigment*k','texture2D(map,tex).rgb*k')
 });
 const mesh=new T.Mesh(g,material);mesh.scale.setScalar(scale);mesh.frustumCulled=false;
 nailFinish(mesh,A.clawFaces??=clawFaces(A));
 let belt=A.band?fittedCollar(A,mesh):null;
 const W=new Float32Array(A.n*16),local=new Float32Array(16),skin=new Float32Array(16);
 const base=[A.T,A.R,A.S],pose=base.map(v=>v.slice()),target=base.map(v=>v.slice());
 const collarWidth={shepherd:.78,golden:.965,labrador:.79,frenchie:.91,rottweiler:.92}[id];
 const collarDepth={shepherd:.96,golden:1.09,labrador:.87,frenchie:.93,rottweiler:.93}[id];
 const neck=A.names.findIndex(n=>/neck/i.test(n)),head=A.names.findIndex(n=>/head/i.test(n)&&!/end/i.test(n));
 let started=false,phase=0,prev=null,frontLeg=A.front??-1,pawLift=0,tailSwing=0;
 function update(dt,action,speed,t,age,tag,look){
  const spinning=action==='spin'&&age<1.25;
  const substitute=action==='run'||action==='trot'?clips.trot||clips.walk:
    action==='paw'||action==='lie'?clips.sit:clips.idle;
  const settling=(action==='sit'||action==='paw')&&age<.65&&clips.lower;
  const clip=settling?clips.lower:spinning?clips.trot||clips.walk:action==='spin'?clips.idle:
   Object.hasOwn(clips,action)?clips[action]:substitute;
  // Preserve the stride phase at gait boundaries. Damping every joint
  // heavily during a gallop erased paw travel on the 13-key run clip.
  const moving=clip===clips.walk||clip===clips.trot||clip===clips.run;
  const running=clip===clips.run;
  const changing=clip!==prev;
  if(changing){
   phase=moving&&(prev===clips.walk||prev===clips.run||prev===clips.trot)&&prev?
    phase%prev.dur*clip.dur/prev.dur:0;prev=clip
  }
  const rate=size*(running?4:clip===clips.trot?2:1);
  const pace=moving&&speed>0?max(.45,min(running?2.55:1.94,speed/rate)):1;
  phase=(phase+dt*pace)%clip.dur;
  const time=settling?clip.dur*age/.65:phase%clip.dur;
  for(let i=0;i<3;i++)target[i].set(clip.base?.[i]||base[i]);
  for(const ch of clip.ch)sample(ch,time,target[ch.path],ch.node*(ch.path===1?4:3));
  const k=started?1-exp(-dt*(moving&&!changing?min(78,24+21*pace):22)):1;started=true;
  // Some in-place sets omit a shake. Locate the front leg on the bind
  // skeleton, then turn its entire branch around the shoulder in world space.
  if(!clips.paw&&frontLeg===-1){
   frontLeg=-2;
   let best=.35;
   for(let i=0;i<J;i++){
    const o=i*16;
    // Inverse bind transforms are TRS with orthogonal columns.
    const xyz=[0,1,2].map(c=>{
     const k=o+c*4,a=A.ibm;
     return -(a[k]*a[o+12]+a[k+1]*a[o+13]+a[k+2]*a[o+14])/
        max(1e-12,a[k]**2+a[k+1]**2+a[k+2]**2);
    });
    const [x,y,z]=xyz;
    if(x*scale<.036*size||z<0)continue;
    const d=hypot(x*scale/size-.105,(y-bottom)*scale/height-.47,z*scale/size-.22);
    if(d<best){best=d;frontLeg=A.joints[i]}
   }
  }
  // Sit, offer a bent foreleg, two gentle pumps and set it back down.
  const hold=ease((age-.68)/.56)*(1-ease((age-2.52)/.55));
  const nod=ease((age-1.23)/.22)*(1-ease((age-2.32)/.20))*sin((age-1.23)*9.75);
  pawLift=action==='paw'?hold:pawLift*exp(-dt*13);
  tailSwing=mix(tailSwing,action==='happy'?1:0,1-exp(-dt*9));
  const [P,R,S]=pose,[tp,tr,ts]=target;
  for(const i of A.order){
   const j=i*3,r=i*4,p=A.parent[i];
   for(let f=j;f<j+3;f++){P[f]=mix(P[f],tp[f],k);S[f]=mix(S[f],ts[f],k)}
   let dot=0,norm=0;
   for(let f=r;f<r+4;f++)dot+=R[f]*tr[f];
   for(let f=r;f<r+4;f++){R[f]=mix(R[f],dot<0?-tr[f]:tr[f],k);norm+=R[f]**2}
   norm=sqrt(norm)||1;
   for(let f=r;f<r+4;f++)R[f]/=norm;
   trs(local,0,P,j,R,r,S,j);
   if(p<0)W.set(local,16*i);else mul(W,16*i,W,16*p,local,0);
   if((i===neck||i===head)&&Math.abs(look)>.001){
    // Rotate the two pivots in model space before evaluating descendants.
    // This preserves joint lengths, animated paws, jaw and fitted collar.
    const angle=-look*(i===neck?.32:.68),s=sin(angle),c=cos(angle);
    for(let col=0;col<3;col++){
     const j=16*i+4*col,y=W[j+1],z=W[j+2];
     W[j+1]=y*c-z*s;W[j+2]=y*s+z*c
    }
   }
   if(i===A.tail&&tailSwing>.002){
    const a=.58*tailSwing*sin(t*18);
    for(let c=0;c<3;c++){
     const o=i*16+c*4,x=W[o],z=W[o+2];
     W[o]=x*cos(a)-z*sin(a);W[o+2]=x*sin(a)+z*cos(a);
    }
   }
   if(frontLeg>=0&&i>=frontLeg&&i<=frontLeg+2&&pawLift>.002){
    // The compact skeleton stores humerus, radius and wrist in chain order.
    // Rotate in body space without changing bone lengths or the support leg.
    const a=(i===frontLeg?-.68-.07*nod:i===frontLeg+1?-.89:.75)*pawLift;
    for(let c=0;c<3;c++){
     const o=i*16+c*4,y=W[o+1],z=W[o+2];
     W[o+1]=y*cos(a)-z*sin(a);W[o+2]=y*sin(a)+z*cos(a);
    }
   }
  }
  for(let i=0;i<J;i++){
   mul(skin,0,W,A.joints[i]*16,A.ibm,i*16);
   for(let r=0;r<3;r++)for(let c=0;c<4;c++)bones[12*i+4*r+c]=skin[4*c+r];
  }
  mesh.position.y=-bottom*scale;
  if(neck>=0&&head>=0){
   const a=neck*16+12,b=head*16+12,h=scale/size;
   tag.position.set(mix(W[a],W[b],.45)*h,mix(W[a+1],W[b+1],.45)*h+mesh.position.y/size,mix(W[a+2],W[b+2],.45)*h);
   tag.rotation.x=atan2(W[b+2]-W[a+2],W[b+1]-W[a+1]);
  }else{
   tag.position.set(0,height*.65/size,.28);tag.rotation.x=.56;
  }
  tag.scale.set(collarWidth,1,collarDepth);
 }
 // The jaw tip carries the toy. Bind to the furthest jaw-weighted vertex
 // so a crouch, run or head turn never leaves it hanging from the collar.
 let tip=-1;
 for(let j=0;j<A.pos.length/3;j++)if(A.jidx[j*4]===head+1&&(tip<0||A.pos[3*j+2]>A.pos[3*tip+2]))tip=j;
 function muzzle(out,bite=false){
  if(bite&&tip>=0){
   // Fit a toy against the actual animated lower lip. The old fetch
   // guide is ahead of the muzzle, useful for aiming but too far to bite.
   const x=0,y=A.pos[3*tip+1],z=A.pos[3*tip+2];
   out.set(0,0,0);
   for(let n=0;n<4;n++){
    const i=tip*4+n,j=A.jidx[i]*12,w=A.wts[i]*scale;
    if(!w)continue;
    const at=k=>(bones[k]*x+bones[k+1]*y+bones[k+2]*z+bones[k+3])*w;
    out.x+=at(j);out.y+=at(j+4);out.z+=at(j+8)
   }
   const k=head*12,dy=.023*size,dz=.012*size;
   out.x+=bones[k+1]*dy+bones[k+2]*dz;
   out.y+=bones[k+5]*dy+bones[k+6]*dz+mesh.position.y;
   out.z+=bones[k+9]*dy+bones[k+10]*dz;
   return out
  }
  const j=12*head,x=0,y=A.pos[3*tip+1]||height*.55/scale,z=(A.pos[3*tip+2]||.45)+(A.small?.034:.049);
  const axis=k=>(bones[k]*x+bones[k+1]*y+bones[k+2]*z+bones[k+3])*scale;
  return out.set(axis(j),axis(j+4)+mesh.position.y,axis(j+8))
 }
 function anchor(out,slot,rivet){
  const b=A.band?.[0]?.[slot];
  if(!b)return;
  const origin=rivet?belt.userData.clasp:b;
  out.set(0,0,0);
  for(let j=0;j<4;j++){
   const at=b[3+j]*12,w=b[7+j]/255*scale/size;
   const axis=k=>((bones[k]*origin[0]+bones[k+1]*origin[1]+bones[k+2]*origin[2])*.00001+bones[k+3])*w;
   out.x+=axis(at);out.y+=axis(at+4);out.z+=axis(at+8)
  }
  out.y+=mesh.position.y/size;
  return out
 }
 // Track a point on the skull between the ears. Ignore the tall ears
 // on the shepherd and Frenchie by restricting the selection to the midline.
 let brow=-1;
 for(let j=0;j<A.pos.length/3;j++){
  if(A.jidx[4*j]!==head||Math.abs(A.pos[3*j])>.018)continue;
  if(brow<0||A.pos[3*j+1]>A.pos[3*brow+1])brow=j
 }
 function forehead(out){
  if(brow<0){muzzle(out);out.y+=.125*size;out.z-=.11*size;return out}
  const j=12*head,y=A.pos[3*brow+1],z=A.pos[3*brow+2]+(A.small?.014:.024);
  const axis=k=>(bones[k+1]*y+bones[k+2]*z+bones[k+3])*scale;
  return out.set(axis(j),axis(j+4)+mesh.position.y,axis(j+8))
 }
 const side33=A.band?.[0]?.reduce((best,p,i,list)=>p[0]<list[best][0]?i:best,0);
 const far41=A.band?.[0]?.reduce((best,p,i,list)=>p[0]>list[best][0]?i:best,0);
 return {mesh,get belt(){return belt},fit34(item){
   if(!A.band||belt.userData.sku34===item?.sku)return;
   release(belt);
   belt=fittedCollar(A,mesh,item);
   belt.userData.sku34=item?.sku;
   return belt
  },update,muzzle,forehead,side33,far41,back:(A.band?.[0]?.length||0)>>1,anchor,pad(out){
  if(frontLeg<0||frontLeg+4>=J)return null;
  const a=(frontLeg+3)*16+12,b=a+16;
  return mesh.localToWorld(out.set(mix(W[a],W[b],.48),mix(W[a+1],W[b+1],.48),mix(W[a+2],W[b+2],.48)))
 }}
}
