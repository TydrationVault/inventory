import {styleVisitor} from './visitor-closet24.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';

const tau=Math.PI*2, {sin,cos}=Math, sides=[-1,1];
const ink=0x0c2941,rubber=0x162636,silver=0xb6d3dd,white=0xfffaf0,linen=0xe6eaea,
 coral=0xff511c,mango=0xffb623,teal=0x007e9a,mint=0x01ced2,oak=0xb47b50,sky=0x96f8f3;
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
const rig=(parent,name)=>{
 const g=new T.Group();g.name=name;parent.add(g);return g
};
const rod=(b,a,c,r,color,n=8)=>b.tube(...a,...c,r,r,color,n);
const eye=[0,1.16,-1.02];

// Local +Z points down-course. The flared chine, rub rail, deck rim and
// interior follow the same stations, with the keel sweeping up to the bow.
function towboat(parent){
 const b=batch();
 const hull=[
  [-2.53,.87,.51,-.46],[-2.28,.972,.54,-.54],[-1.69,1.043,.575,-.59],
  [-.82,1.08,.586,-.61],[.34,1.078,.61,-.58],[.96,1.022,.632,-.48],
  [1.5,.878,.666,-.34],[1.96,.66,.716,-.16],[2.3,.421,.76,.12],
  [2.55,.19,.807,.4],[2.68,.029,.848,.67]
 ];
 const rows=([z,w,h,k],s)=>[
  [0,k,z],[s*w*.71,k*.55+h*.22,z],[s*w*.91,k*.33+h*.32,z],
  [s*w*.954,h*.44,z],[s*w*.968,h*.56,z],[s*w*.982,h*.625,z],
  [s*w,h*.866,z],[s*w*1.012,h*.888,z],[s*w*1.012,h*.966,z],
  [s*w,h,z],[s*w*.89,h,z],[s*w*.86,Math.min(h,.32),z],[0,Math.min(h,.32),z]
 ];
 const paints=[ink,teal,mint,white,coral,white,linen,ink,silver,white,linen,oak];
 for(const s of sides){
  let prev;
  for(let j=0;j<hull.length;j++){
   const e=rows(hull[j],s);
   if(prev)for(let i=0;i<paints.length;i++)b.panel(prev[i],e[i],e[i+1],prev[i+1],paints[i]);
   if(!j||j===hull.length-1)for(let i=0;i<10;i++)b.tri(e[i],e[i+1],[0,j?.848:.35,hull[j][0]],paints[i]);
   if(j>=5)b.panel(prev[10],e[10],[0,hull[j][2],hull[j][0]],[0,hull[j-1][2],hull[j-1][0]],white);
   if(j>=5){
    const up=p=>[p[0]*.945,p[1]+.145,p[2]];
    rod(b,up(prev[9]),up(e[9]),.017,silver);
    if(j===5||j===7||j===9)rod(b,e[9],up(e[9]),.015,silver)
   }
   prev=e
  }
  // Side grab rails, boarding steps, line winch and wake tower.
  const top=[s*.135,eye[1],eye[2]];
  rod(b,[s*.72,.56,-1.27],top,.043,silver,10);
  rod(b,[s*.77,.56,-.89],top,.036,silver,10);
  rod(b,[s*.83,.71,-1.215],[s*.83,.713,.492],.026,white);
  for(const z of [-1.2,.48])rod(b,[s*.83,.53,z],[s*.83,.71,z],.025,silver);
  rod(b,[s*.09,eye[1],eye[2]],top,.132,coral,16);
  rod(b,top,[s*.152,eye[1],eye[2]],.064,ink,12);
  b.box(.671*s,.395,-.224,.146,.159,1.15,teal);
  b.box(.6*s,.46,.587,.154,.17,.27,white);
  b.box(.857*s,.627,.967,.102,.071,.18,s===1?0x26c922:0xff4232)
 }
 rod(b,[-.116,eye[1],eye[2]],[.116,eye[1],eye[2]],.104,mango,16);
 for(let i=-5;i<=5;i++)rod(b,[i*.017-.003,eye[1],eye[2]],[i*.017+.003,eye[1],eye[2]],.111,white,12);
 // A flat recovery deck clears both the winch and the propeller.
 b.box(0,.521,-2.17,2.08,.17,1.26,linen);
 b.box(0,.565,-2.17,2.11,.041,1.29,ink);
 for(let j=-7;j<=7;j++)b.box(j*.132,.625,-2.17,.125,.038,1.234,oak);
 for(const z of [-2.726,-1.61])b.box(0,.648,z,1.93,.009,.047,mango);
 b.box(0,.596,-.323,.329,.556,.58,ink);
 b.box(0,.867,-.287,.432,.121,.495,white);
 b.box(0,1.03,-.514,.453,.385,.091,teal);
 b.box(0,1.056,-.539,.415,.071,.086,mint);
 b.box(0,1.223,-.514,.449,.07,.095,white);
 b.box(0,.7,.637,1.065,.787,.393,linen);
 b.box(0,1.08,.637,1.126,.099,.429,ink);
 b.box(0,1.151,.625,.97,.082,.366,teal);
 // Sports windshield with a bright edge, wraparound sides and two gauges.
 const glass=batch();
 for(const s of sides){
  const p=[s*.537,1.102,.8],q=[s*.459,1.47,.633],r=[s*.521,1.106,.372];
  glass.tri(p,q,r,0x49bcd8);
  for(const e of [p,r])rod(b,e,q,.019,silver);
  rod(b,[s*.131,1.119,.485],[s*.131,1.119,.457],.091,rubber,16);
  rod(b,[s*.131,1.119,.457],[s*.131,1.119,.45],.068,white,16);
  rod(b,[s*.131,1.119,.448],[s*.156,1.159,.448],.007,coral);
  rod(b,[s*.19,1.076,.52],[s*.307,1.245,.362],.022,silver)
 }
 glass.panel([-.537,1.102,.8],[.537,1.102,.8],[.459,1.47,.633],[-.459,1.47,.633],0x49bcd8);
 rod(b,[-.459,1.47,.633],[.459,1.47,.633],.019,ink);
 rod(b,[-.368,1.245,.362],[.368,1.245,.362],.023,rubber);
 const shield=glass.staticMesh(parent,true);
 shield.material.transparent=true;shield.material.depthWrite=false;shield.material.opacity=.54;
 const hullMesh=b.staticMesh(parent);hullMesh.name='Teak deck and tow rig';hullMesh.receiveShadow=true;
}

// Bow mist, prop wash and breaking foam trail. Keep the ribbon flat even
// when the hull heels over. The two foam edges converge near the stem.
function motorWake(parent){
 const clock={value:0},speed={value:0};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{clock,speed},
  vertexShader:`
   varying vec2 p;
   void main(){
    p=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform float clock,speed;
   float random(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
   float noise(vec2 v){
    vec2 q=floor(v),f=fract(v); f=f*f*(3.-2.*f);
    return mix(mix(random(q),random(q+vec2(1.,0.)),f.x),mix(random(q+vec2(0.,1.)),random(q+1.),f.x),f.y);
   }
   void main(){
    float t=p.y,x=abs(p.x-.5)*2.;
    float wave=noise(vec2(p.x*43.,t*37.-clock*12.))*.62+noise(vec2(p.x*115.,t*74.-clock*18.))*.38;
    float dist=abs(x-.074-.67*t+.09*(wave-.5));
    float crest=1.-smoothstep(.012,.079+.123*t,dist);
    float churn=(1.-smoothstep(.01,.08+.47*t,x))*smoothstep(.20,.33,t);
    float foam=max(churn,crest)*smoothstep(.0,.09,t)*(1.-smoothstep(.34,1.,t));
    float a=smoothstep(.09,.6,foam*wave)*speed;
    gl_FragColor=vec4(mix(vec3(.08,.64,.8),vec3(1.),wave),a*.93);
    #include <colorspace_fragment>
   }`});
 const sheet=new T.Mesh(new T.PlaneGeometry(1,1),m);sheet.rotation.x=-Math.PI/2;
 sheet.name='Twin wake';parent.add(sheet);
 return (t,b)=>{
  const f=speed.value=sat((b.speed-.46)/6);
  clock.value=t;
  const length=7+Math.min(13,b.speed*.62);
  sheet.visible=f>0;
  sheet.scale.set(8+length*.2,length,1);
  sheet.position.set(0,.091,2.1-length*.5)
 }
}

const panels=24;
const colours=[0xf94930,0xff7820,0xffb515,0xffde3a,0x64db67,0x00cda3,0x07bad5,0x208ce6,0x4f54cc,0x964cd2,0xea4098,0xfb3d61];
// Each gore is bowed between adjacent suspension lines. The skirt is
// scalloped and a real aperture at the crown vents the top of the canopy.
function canopy(parent){
 const pos=[],indices=[],colour=[],points=[];
 function point(a,t,u){
  const arch=t*Math.PI*.5;
  const pressure=sin(Math.PI*u)*(.078+.151*t);
  const r=.49+3.79*sin(arch)+pressure*sin(arch);
  return new T.Vector3(r*sin(a),2.52*cos(arch)+pressure-.047*sin(tau*u)*sin(t*Math.PI),r*cos(a))
 }
 const rings=[0,.045,.066,.265,.43,.458,.496,.525,.63,.75,.848,.918,.94,.976,1];
 const col=new T.Color();
 for(let i=0;i<panels;i++){
  const a=colours[i%12],b=colours[(i+1)%12];
  const palette=[ink,white,a,a,white,b,white,a,a,a,a,white,a,ink];
  for(let j=0;j<rings.length-1;j++){
   const base=pos.length/3;
   for(const k of [0,1])for(let m=0;m<=6;m++){
    const u=m/6,t=rings[j+k],v=point(tau*(i+u)/panels,t,u);
    // Two lower vents on each side let daylight through the skirt.
    if((i===3||i===8||i===15||i===20)&&j===9) v.y+=sin(u*Math.PI)*.32*(k?1:.13);
    pos.push(v.x,v.y,v.z);
    col.set(palette[j]).multiplyScalar(.57+.43*Math.pow(sin(u*Math.PI),.4));
    colour.push(col.r,col.g,col.b)
   }
   for(let m=0;m<6;m++){
    const x=base+m;
    indices.push(x,x+7,x+1,x+1,x+7,x+8)
   }
  }
  points.push(point(tau*i/panels,1,0));
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(colour),3));g.setIndex(indices);g.computeVertexNormals();
 const sail=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 sail.name='Vented rainbow parasail';parent.add(sail);
 return {sail,points}
}

const riser=(s)=>[s*.56,2.20,.16];
function harness(parent){
 const b=batch();
 b.box(0,.787,-.004,.47,.066,.338,ink);
 b.box(0,.823,-.009,.445,.025,.327,coral);
 b.box(0,.939,-.164,.427,.268,.052,rubber);
 b.box(0,.961,-.198,.422,.093,.019,coral);
 b.box(0,1.044,-.204,.41,.032,.018,mango);
 for(const s of sides){
  // Padded sling, lap belt, shoulder risers and brushed aluminium buckles.
  const x=s*.221;
  rod(b,[x,.78,-.149],[s*.22,1.061,-.139],.033,ink);
  rod(b,[x,.795,.128],[s*.241,1.079,.118],.028,coral);
  rod(b,[x,.937,-.155],[s*.241,.96,.131],.03,ink);
  rod(b,[x,.791,-.15],[s*.34,1.58,.16],.026,coral);
  rod(b,[s*.24,1.07,.117],[s*.34,1.58,.16],.022,rubber);
  rod(b,[s*.34,1.58,.16],riser(s),.023,coral);
  rod(b,[s*.321,1.477,.152],[s*.376,1.678,.16],.031,rubber);
  b.box(s*.245,1.11,.12,.073,.054,.067,silver);
  b.box(x,.979,-.202,.058,.075,.023,silver);
  rod(b,[s*.484,2.2,.16],[s*.605,2.2,.16],.053,coral);
  rod(b,[s*.601,2.2,.16],[s*.628,2.2,.16],.042,ink);
  rod(b,[s*.521,2.187,.16],[s*.548,2.195,.344],.015,silver)
 }
 rod(b,[-.55,2.2,.16],[.55,2.2,.16],.038,ink,12);
 rod(b,[-.45,2.2,.16],[.45,2.2,.16],.04,mango,12);
 const m=b.staticMesh(parent);m.name='Padded flight harness';
}

// Ribbon widths are projected in view space, retaining a fine pixel line at
// distance without asking mobile renderers to support wide WebGL lines.
function rigging(parent){
 const pts=[],other=[],signs=[],indices=[],cols=[],count=panels+2+16;
 for(let i=0;i<count;i++){
  const j=i*4;
  for(let k=0;k<4;k++){
   pts.push(0,0,0);other.push(0,0,0);
   signs.push((k%2?1:-1)*(k<2?1:-1)*(i<panels?.0065:.016));
   const c=new T.Color(i<panels?(i%2?0xfaf5d8:0x14243a):0xffa51e);
   cols.push(c.r,c.g,c.b)
  }
  indices.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 const g=new T.BufferGeometry();
 const position=new T.BufferAttribute(new Float32Array(pts),3),end=new T.BufferAttribute(new Float32Array(other),3);
 g.setAttribute('position',position);g.setAttribute('end',end);
 g.setAttribute('colour',new T.BufferAttribute(new Float32Array(cols),3));
 g.setAttribute('widthSign',new T.BufferAttribute(new Float32Array(signs),1));
 g.setIndex(indices);
 const cable=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
  attribute vec3 end,colour;
  attribute float widthSign;
  varying vec3 thread;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.),e=modelViewMatrix*vec4(end,1.);
   vec2 d=p.xy*e.z-e.xy*p.z;
   vec2 n=normalize(vec2(-d.y,d.x)+vec2(.000001));
   p.xy+=n*sign(widthSign)*max(abs(widthSign),min(.043,abs(p.z)*.00082));
   gl_Position=projectionMatrix*p;
   thread=colour;
  }`,fragmentShader:`
  varying vec3 thread;
  void main(){
   gl_FragColor=vec4(thread,1.);
   #include <colorspace_fragment>
  }`}));
 cable.name='Bridle and towline';cable.frustumCulled=false;parent.add(cable);
 function line(i,a,b){
  for(let j=4*i;j<4*i+4;j++){
   const p=j%4<2?a:b,q=p===a?b:a;
   position.setXYZ(j,p.x,p.y,p.z);end.setXYZ(j,q.x,q.y,q.z)
  }
 }
 const v=()=>new T.Vector3(),tip=v(),left=v(),right=v(),reel=v(),rope=v(),part=v(),last=v();
 return {cable,update(rider,boat,canopy,tow,first,second){
  left.fromArray(riser(-1)).applyMatrix4(first.matrixWorld);
  right.fromArray(riser(1)).applyMatrix4(second.matrixWorld);
  for(let i=0;i<panels;i++){
   tip.copy(canopy.points[i]).applyMatrix4(canopy.sail.matrixWorld);
   line(i,i>=panels/2?left:right,tip)
  }
  const span=tow>0?count:panels;
  if(tow>0){
   reel.fromArray(eye).applyMatrix4(boat.matrixWorld);
   rope.set(0,2.17,1.14).applyMatrix4(rider.matrixWorld);
   line(panels,left,rope);line(panels+1,right,rope);
   const sag=Math.min(1.12,rope.distanceTo(reel)*.015+.32*(1-tow));
   rope.lerp(reel,1-tow);
   last.copy(rope);
   for(let i=1;i<=16;i++){
    const t=i/16;part.copy(rope).lerp(reel,t);
    part.y-=4*t*(1-t)*sag;
    line(panels+1+i,last,part);last.copy(part)
   }
  }
  g.setDrawRange(0,span*6);position.needsUpdate=true;end.needsUpdate=true
 }}
}

// A single shared rig follows the room clock. Suspension and tow endpoints
// are transformed from the same local frames used for the rider and winch.
export function parasailArt673(scene,signal){
 const root=rig(scene,'Parasailing'),hull=rig(root,'Parasail speedboat'),water=rig(root,'Water trail');
 const rider=rig(root,'Suspended rider'),pilot=rig(hull,'Skipper');
 const wake=motorWake(water),lines=rigging(root),chute=canopy(rider);
 const seat=rig(rider,'Port harness'),mate=rig(rider,'Starboard harness');
 const cross=rig(rider,'Tandem spreader bar'),bar=batch();
 rod(bar,[-.28,2.20,.16],[.28,2.20,.16],.037,ink,12);
 rod(bar,[-.14,2.20,.16],[.14,2.20,.16],.042,mango,12);
 for(const side of sides)rod(bar,[side*.12,2.2,.16],[side*.18,2.2,.16],.045,silver,12);
 bar.staticMesh(cross);
 towboat(hull);harness(seat);harness(mate);
 pilot.position.set(0,.25,-.16);
 // The towline contains world-space positions, so it cannot be parented
 // to the banked rider. The hull and the wake have separate roll angles.
 root.visible=false;
 let clock=0,skipper,loading=false,guest,boarding=false;
 function visitor(){
  if(guest||boarding)return;
  boarding=true;
  person(styleVisitor({body:'fem',build:'average',skin:'#d99264',hair:'ponytail',hairColor:'#34241a',
   top:'tee',topColor:'#ffc145',bottom:'shorts',bottomColor:'#1762ad',
   shoes:'runners',shoeColor:'#fff8dd'},21,'surf'),signal,true).then(m=>{
    if(signal?.aborted){dispose(m.group);return}
    guest=m;seat.add(m.group);m.group.visible=false
   }).catch(()=>{})
 }
 function crew(){
  if(loading||skipper)return;
  loading=true;
  person(styleVisitor({body:'masc',build:'average',skin:'#bc764f',hair:'wavy',hairColor:'#3d2115',
   top:'tee',topColor:'#00a9a8',bottom:'shorts',bottomColor:'#142e47',
   shoes:'runners',shoeColor:'#ffffff'},22,'boat'),signal,true).then(m=>{
    if(signal?.aborted){dispose(m.group);return}
    skipper=m;pilot.add(m.group);m.group.userData.ride518={speed:0};m.surf('ski',0);m.update(0,0,0)
   }).catch(()=>{})
 }
 function tick(dt,s){
  clock+=dt;
  if(!s?.boat){root.visible=false;return}
  root.visible=true;
  const {boat:b,rider:p}=s,f=sat(s.inflate??0),active=!!(s.active&&p);
  hull.position.set(b.x,b.y,b.z);
  const pitch=-.031*sat(b.speed/7)+.006*sin(clock*3.21);
  hull.rotation.set(pitch,b.yaw,b.bank||0,'YXZ');
  water.position.copy(hull.position);water.rotation.y=b.yaw;wake(clock,b);
  rider.visible=active;lines.cable.visible=active;pilot.visible=active;
  if(guest)guest.group.visible=!!(active&&s.ambient);
  if(!active)return;
  seat.position.x=s.seat??0;
  const strapped=s.land<.5;
  for(const harness of [seat,mate])harness.children[0].visible=strapped;
  lines.cable.visible=strapped;chute.sail.visible=strapped;
  cross.visible=!!s.duo&&strapped;mate.visible=!!s.duo;
  mate.position.x=-seat.position.x;
  if(s.ambient){
   visitor();
   if(guest){
    guest.group.userData.mount673={side:0,lift:f,bank:p.bank||0,land:s.land,leg:s.leg};
    guest.update(dt,0,0)
   }
  }
  crew();
  if(skipper){
   const state=skipper.group.userData.ride518;
   state.speed=b.speed;state.lean=b.bank||0;
   skipper.surf('ski',clock);skipper.update(dt,0,0)
  }
  rider.position.set(p.x,p.y,p.z);rider.rotation.set(0,p.yaw,p.bank||0,'YXZ');
  const {sail}=chute;
  const open=ease((f-.07)/.93),flutter=sin(clock*2.12);
  const radius=(.075+.925*open)*(1+.005*flutter);
  sail.scale.set(radius,.14+.86*open,radius);
  sail.position.set(.081*sin(clock*1.4)*open,2.68+3.79*f+.043*flutter*open,-.19-.63*open);
  // Raise the skirt above the harness first, then pitch into the tow.
  sail.rotation.set(-(.04+.48*ease(p.y/20))*open+.022*sin(clock*1.91),0,.023*sin(clock*1.45),'YXZ');
  hull.updateMatrixWorld(true);rider.updateMatrixWorld(true);
  lines.update(rider,hull,chute,s.tow??1,seat,s.duo?mate:seat)
 }
 signal?.addEventListener('abort',()=>dispose(root),{once:true});
 return {tick}
}

// Stay behind the rider along the smoothed course tangent. A level
// horizon is independent of bank, driver steering, and the boat's final pivot.
export function frameSail673(cam,flight,radius){
 const {rider:r,inflate:f}=flight,narrow=cam.aspect<.9;
 const heading=r.heading??r.yaw,air=ease((r.y-1)/22);
 const normal=narrow?4.35:3.95,zoom=Math.pow((radius||normal)/normal,.82);
 const wide=4.74/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+2.44;
 const distance=(5.8+f*(Math.max(16.85,wide)-5.8))*zoom;
 // Clear the Beach Rentals roof at the end of the boom on launch.
 // Ease to the cruising angle with altitude, even at full zoom-out.
 const lift=cos(heading)>0?ease((9-r.y)/8):0;
 const framing=f*ease((zoom-.34)/.59);
 const tilt=.155+.195*air+(.45-1.9*framing/distance)*lift;
 const targetY=r.y+1.21+2.29*framing;
 const back=distance*cos(tilt);
 cam.position.set(r.x-back*sin(heading),targetY+distance*sin(tilt),r.z-back*cos(heading));
 cam.lookAt(r.x,targetY,r.z);
 cam.updateMatrixWorld()
}
