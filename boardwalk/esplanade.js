// All measurements in metres. Gaps between the six sections of ironwork
// line up with the dashed crossings, the curb ramps and the visitor routes.
import * as T from './three.js?v=18a1fb25';
import {batch,boxVisible,signInk} from './tackle.js?v=2612271115';
import {streetBeds} from './solids.js?v=0728212e06';
const ink=0x123247, blue=0x206073,brass=0xcb8842, ivory=0xffedd1, white=0xfff8ea;
const walks=[-49,-25,0,23,50.9],tau=2*Math.PI;
const road=0x373f47;

function path(parent,cx,z,w,d,y,paved){
 const m=new T.MeshLambertMaterial({color:0xffffff});
 m.customProgramCacheKey=()=>paved?'avenue-stone':'avenue-tarmac';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 survey;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurvey=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=`varying vec3 survey;
 float grit(vec2 a){
  vec3 q=fract(a.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float pavementNoise(vec2 p){
   vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(grit(a),grit(a+vec2(1.,0.)),u.x),mix(grit(a+vec2(0.,1.)),grit(a+1.),u.x),u.y);
 }
 float groove(vec2 v,vec2 size,float width){
   vec2 px=max(fwidth(v)*size,vec2(.0001));
   vec2 d=abs(fract(v+.5)-.5)*size;
   vec2 dark=(1.-smoothstep(vec2(.001),px+width,d))*min(vec2(1.),vec2(width)/px);
   return max(dark.x,dark.y);
 }
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=survey.xz;
 float aa=max(fwidth(p.x),fwidth(p.y));
 float fleck=(grit(floor(p*94.))-.5)*(1.-smoothstep(.006,.036,aa))+
             (grit(floor(p*49.))-.5)*(1.-smoothstep(.016,.092,aa))*.58;
 float d=abs(p.y+22.);
 float wear=pavementNoise(p*vec2(.6,1.4));
 `+(paved?`
 vec2 scale=vec2(1.34,.855);
 bool brick=d<4.83||d>11.82||abs(d-6.45)<.29;
 if(brick)scale=vec2(.476,.237);
 vec2 u=p/scale;u.x+=mod(floor(u.y),2.)*.5;
 float stone=grit(floor(u));
 vec3 c=mix(vec3(.49,.434,.361),vec3(.624,.558,.471),stone);
 if(brick)c=mix(vec3(.241,.128,.099),vec3(.504,.282,.174),stone);
 if(abs(d-4.83)<.058||abs(d-11.82)<.058||abs(abs(d-6.45)-.29)<.028)c=vec3(.193,.137,.103);
 diffuseColor.rgb=c*(.954+.107*wear+.135*fleck-.355*groove(u,scale,.013)-.17*smoothstep(12.14,12.74,d));
 `:`
 vec3 c=mix(vec3(.043,.054,.073),vec3(.096,.107,.117),pavementNoise(p*vec2(.14,.78)));
 float tire=abs(abs(d-1.91)-.774);
 float track=1.-smoothstep(.064,.33,tire);
 float gutter=smoothstep(3.66,3.88,d);
 c=mix(c,vec3(.217,.211,.21),gutter);
 float crack=abs(sin(p.x*.337+wear*.11+pavementNoise(p*9.)*.037));
 float nick=(1.-smoothstep(.0,.009+.5*aa,crack))*(1.-smoothstep(.014,.21,aa));
 diffuseColor.rgb=c*(.85+.23*wear+.4*fleck-.15*track-.37*nick-.29*smoothstep(3.93,4.,d));
 `));
 };
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),m);
 mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,y,z);
 mesh.receiveShadow=true;mesh.name=paved?'Esplanade • stone and brick':'Shore Street • asphalt';parent.add(mesh)
}
function paving(parent,b){
 path(parent,0,-22,430,8,-.023,false);
 path(parent,0,-13.7,430,8.6,.001,true);
 path(parent,0,-27.27,430,2.54,.003,true);
 const paint=batch();
 const stripe=(x,z,w,d,c=0xfff6dc)=>paint.panel([x-w/2,-.017,z-d/2],[x+w/2,-.017,z-d/2],[x+w/2,-.017,z+d/2],[x-w/2,-.017,z+d/2],c);
 // Double centre stripe, white shoulder line and amber reflectors. Leave
 // actual breaks in the paint at all five pedestrian crossings.
 const stops=[-198,...walks,198];
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1]+1.92,h=stops[i]-1.92;
  for(const side of [-1,1]){
   stripe((a+h)/2,-22+side*.104,h-a,.084,0xe6ac3c);
   stripe((a+h)/2,-22+side*3.44,h-a,.102,0xdfded4);
   if(a>-78||h<78)for(let x=Math.max(a+1.55,-82);x<h-1&&x<82;x+=5.5){
    paint.box(x,.002,-22+.215*side,.096,.038,.071,0xffc44c)
   }
  }
 }
 for(const x of walks){
  for(let j=-4;j<=4;j++)stripe(x,-22+j*.796,3.13,.418);
  for(const s of [-1,1]){
   stripe(x+s*1.81,-22,.114,7.41,ivory);
   stripe(x+s*3,-22+s*1.916,.204,3.34,ivory);
   const z=-22+s*4.26;
   b.box(x,.005,z,2.74,.016,.426,0xd69b5b);
   for(let k=-11;k<=11;k++)for(let q=-1;q<=1;q++)b.box(x+k*.114,.019,z+q*.117,.048,.012,.048,0xffc878)
  }
 }
 // Precast curb segments with beveled return at the lowered ramps.
 for(const s of [-1,1]){
  const z=-22+s*4;
  for(let x=-108;x<108;x+=.5){
   const edge=t=>.006+.061*Math.min(1,Math.max(0,Math.min(...walks.map(X=>Math.abs(t-X)))-1.56));
   const y=edge(x),Y=edge(x+.5),r=z-s*.097;
   b.panel([x,-.03,r],[x+.5,-.03,r],[x+.5,Y-.008,r],[x,y-.008,r],0x908982);
   b.panel([x,y-.008,r],[x+.5,Y-.008,r],[x+.5,Y,z-s*.075],[x,y,z-s*.075],0xd8cdb9);
   b.panel([x,y,z-s*.075],[x+.5,Y,z-s*.075],[x+.5,.003,z+s*.157],[x,.003,z+s*.157],x%1===0?0xc4bbaa:0xcac2b4);
   if(x%2===0)b.panel([x-.004,y+.002,z-s*.075],[x+.004,y+.002,z-s*.075],[x+.004,.007,z+s*.157],[x-.004,.007,z+s*.157],0x807970)
  }
  for(let x=-63;x<65;x+=14){
   const z1=z-s*.272;
   if(walks.some(u=>Math.abs(u-x)<2.2))continue;
   b.box(x,-.013,z1,.75,.01,.25,0x353f49);
   for(let i=-6;i<=6;i++)b.box(x+i*.056,-.006,z1,.023,.01,.219,0x687075)
  }
 }
 for(const x of [-58,-16,11.7,36.6,59]){
  const z=-21.51;
  b.tube(x,-.024,z,x,-.015,z,.34,.34,0x191e26,20);
  b.tube(x,-.014,z,x,-.011,z,.308,.302,0x525966,20);
  for(let i=-3;i<=3;i++)b.box(x,-.007,z+.073*i,i===0?.55:i===3||i===-3?.31:.462,.005,.022,0x29323d)
 }
 const markings=paint.mesh(parent);
 markings.material.polygonOffset=true;markings.material.polygonOffsetFactor=-1;markings.material.polygonOffsetUnits=-1;
 markings.receiveShadow=true
}
function railing(b){
 for(const x of [-60.1,-36,-12.1,11.9,36,59.9]){
  for(let j=-3;j<=3;j++){
   const u=x+j*2;
   b.box(u,.505,-17.6,.099,1.01,.103,ink);
   b.box(u,.064,-17.6,.156,.122,.16,blue);
   b.box(u,1.038,-17.6,.144,.073,.145,brass);
   if(j===3)continue;
   const top=(k,h)=>[u+.1+1.8*k,h+.096*Math.cos(tau*k),-17.6];
   for(let k=0;k<8;k++){
    const a=k/8,c=(k+1)/8;
    b.panel(top(a,.79),top(c,.79),top(c,.823),top(a,.823),blue);
    b.box(u+.215+k*.224,.51,-17.6,.026,.658,.022,blue)
   }
   b.box(u+1,.188,-17.6,2,.061,.064,ink);
   b.box(u+1,.976,-17.6,2,.076,.082,blue);
   b.box(u+1,1.015,-17.6,2,.025,.092,0xc89b69)
  }
 }
}
function palms(b,x,z,h,seed){
 const dx=.47*Math.cos(seed),dz=.29*Math.sin(1.6*seed),bend=t=>[x+dx*t*t,.36+h*t,z+dz*t*t];
 for(let j=0;j<13;j++){
  const t=j/13,r=.18-.067*t;
  b.tube(...bend(t),...bend(t+.078),r*.94,r*1.14,j%3===0?0x976742:0xad7954,7)
 }
 const [X,Y,Z]=bend(1);
 for(let j=0;j<16;j++){
  const a=j*2.4+seed,r=2.17+.46*Math.sin(j*7.5+seed),u=Math.cos(a),v=Math.sin(a);
  const point=(t,w=0)=>[X+u*r*t-w*v,Y+(j%3===0?1.88:1.36)*Math.sin(t*2.66)+t*(j%3===0?.42:-1.54)+.39*t*Math.cos(j*6.8)-.45*Math.abs(w),Z+v*r*t+w*u];
  for(const s of [-1,1]){
   const tint=(s<0?[0x168064,0x206444,0x2c6545]:[0x71a95b,0x559858,0x549344])[j%3];
   for(let k=0;k<8;k++){
    const t=k/8,d=t+.125;
    const width=t=>.31*s*Math.sin(t*3.14);
    b.panel(point(t),point(d),point(Math.min(1,d+.065),width(d)),point(t+.081,width(t+.06)),tint)
   }
  }
 }
}
function landscape(b){
 const palette=[0xd94839,0xffbb52,0xe75b69,0xffefe0];
 for(const [i,[x,w,h]] of streetBeds.entries()){
  const z=-16.974;
  b.box(x,.176,z,w,.34,.771,0x994e35);
  b.box(x,.348,z,w+.076,.122,.843,0xe1c3a1);
  b.box(x,.411,z,w-.108,.032,.67,0x70513c);
  b.box(x,.145,z,w+.014,.089,.803,0xb4704d);
  if(h)palms(b,x,z,h,i+1);
  for(let n=0;n<w*5;n++){
   const X=x-w*.43+n*.17,Z=z+Math.sin(n*1.83)*.18,k=.84+.22*Math.sin(n*8.91);
   for(let j=0;j<7;j++){
    const a=j*2.391+n;
    b.tri([X-.1,.424,Z],[X+.1,.424,Z+.1*Math.cos(a)],[X+.27*Math.sin(a),k-.11*Math.sin(a),Z+.29*Math.cos(a)],j%2?0x36815c:0x247452)
   }
   const tint=palette[(i+Math.floor(n/3))%4];
   for(const u of [-1,1])b.tri([X-.086,k-.024,Z+u*.043],[X+.086,k-.043,Z-u*.043],[X-.036,k+.131,Z+u*.029],tint)
  }
 }
}
function backdrop(b){
 // Vanishing points continue as blocks of hotels beyond the walkable area.
 for(const side of [-1,1]){
  for(let n=0;n<7;n++){
   const x=side*(71+n*9),h=6.7+1.15*((n*5+(side>0?2:0))%7),z=-33.53;
   b.box(x,h*.5,z,8.96,h,11,[0xf9d6a1,0xf3efe5,0xc7dedf,0xd6be95][n%4]);
   b.box(x,h,z,9.08,.31,11.16,ivory);
   for(let j=1;j<h-1;j+=2.91){
    b.box(x,j+.76,z+5.52,7.71,1.42,.086,0x517581);
    b.box(x,j,z+5.86,8.22,.14,.81,ivory);
    b.box(x-side*4.49,j+.76,z,.065,1.43,9.73,0x344b61);
    for(let u=-3;u<=3;u+=2)b.box(x+u,j+.76,z+5.601,.174,1.46,.1,ivory)
   }
   if(n<4)palms(b,x,-16.55,5.7+.91*(n%3),n)
  }
  b.box(side*161.65,.002,-13.46,190,.045,8.8,0xb9b29f);
 }
}
function signage(parent,b){
 // Double-sided visitor maps sit flush against the actual shelter glass.
 // The land-facing panels read from the road, the others from the stairs.
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=512;
 const g=canvas.getContext('2d');
 const plank=(t,x,y,w=890)=>{g.fillStyle='#fff2d5';g.font='bold 51px Georgia';g.textAlign='center';g.fillText(t,x,y,w)};
 g.fillStyle='#0d3447';g.fillRect(0,0,960,512);g.fillStyle='#166076';g.fillRect(16,100,928,396);
 plank('SHORE STREET    /    PIER WALK',480,68);
 g.fillStyle='#f4c486';g.fillRect(20,188,920,187);g.fillRect(375,375,222,78);
 g.fillStyle='#0f263b';g.fillRect(20,205,920,65);g.fillRect(20,301,920,61);g.fillRect(396,301,180,130);
 for(const [label,x,y] of [['STUDIO',125,251],['ARENA',305,251],['VILLA',495,251],['SHOPS',660,251],['COTTAGE',838,251],['KAI',133,348],['PIER',472,349],['MACK',786,348],['GAMES',481,415]])plank(label,x,y,153);
 g.fillStyle='#f6be35';g.beginPath();g.arc(629,284,13,0,tau);g.fill();
 // A limited-run travel poster faces the map from the other bay.
 const ad=document.createElement('canvas');ad.width=768;ad.height=410;
 const a=ad.getContext('2d');
 const horizon=a.createLinearGradient(0,0,0,335);
 horizon.addColorStop(0,'#bf5247');horizon.addColorStop(.72,'#ffc568');horizon.addColorStop(1,'#ffefd0');
 a.fillStyle=horizon;a.fillRect(0,0,768,410);
 a.fillStyle='#fff3c6';a.beginPath();a.arc(173,211,107,0,tau);a.fill();
 for(let j=0;j<5;j++){
  a.fillStyle=['#399b9e','#198694','#166d7f','#0b536a','#0d354c'][j];
  a.beginPath();a.moveTo(0,410);
  for(let i=0;i<=768;i+=4)a.lineTo(i,231+33*j+9*Math.sin(i*.016+j*4.2));
  a.lineTo(768,410);a.fill()
 }
 a.fillStyle='#132c46';a.beginPath();a.moveTo(33,238);a.lineTo(301,238);a.lineTo(259,261);a.lineTo(68,256);a.fill();
 a.fillRect(164,64,7,178);a.beginPath();a.moveTo(159,74);a.lineTo(49,224);a.lineTo(159,224);a.fill();
 a.fillStyle='#ffffdd';a.beginPath();a.moveTo(180,93);a.lineTo(271,224);a.lineTo(180,224);a.fill();
 a.font='bold 64px Georgia';a.fillText('TYDRATION',309,132,423);a.font='bold 84px Georgia';a.fillText('PIER',306,214);
 a.font='bold 37px Arial';a.fillText('SAIL   /   SWIM   /   DIVE',310,303,418);
 a.strokeStyle='#fff4ca';a.lineWidth=6;a.strokeRect(11,11,746,388);
 const map=signInk(canvas),poster=signInk(ad);
 for(const s of [-1,1]){
  const x=-12+s*1.36;
  b.box(x,2.14,-14.7,2.37,1.29,.161,ink);
  const obj=new T.Mesh(new T.PlaneGeometry(2.29,1.22),map);
  obj.position.set(x,2.14,-14.7+s*.087);obj.rotation.y=s<0?Math.PI:0;parent.add(obj);
  const other=new T.Mesh(obj.geometry,poster);
  other.position.set(x,2.14,-14.7-s*.087);other.rotation.y=s<0?0:Math.PI;parent.add(other)
 }
 for(const [x,y,z,w,t,d] of [[-12,3.47,-16.394,4.28,'SHORE STREET',-1],[-38,2.74,-15.19,3.34,'THE SCOOP',-1],[12,3.01,-15.68,3.1,'MORNING TIDE',-1],[-54,3.35,-16.69,3.23,'BANDSTAND',-1]]){
  const c=document.createElement('canvas');c.width=960;c.height=150;
  const a=c.getContext('2d');a.fillStyle=x===-38?'#994a3d':x===12?'#235f55':'#0b3046';a.fillRect(0,0,960,150);
  a.strokeStyle='#f7cd89';a.lineWidth=5;a.strokeRect(10,10,940,130);a.fillStyle='#fff4d9';a.font='bold 98px Georgia';a.textAlign='center';
  a.fillText(t,480,111,875);
  b.box(x,y,z,w+.09,w*.156+.09,.118,0xb98645);
  for(const k of [-1,1]){
   // Anchor every sign into the eave, including the two tapered roofs.
   const rise=x===12?.69:x===-38?.49:.43;
   b.box(x+k*w*.397,y,z+rise*.5,.066,.064,rise,ink);
   b.box(x+k*w*.397,y+.135,z+rise,.065,.313,.064,ink)
  }
  const sign=new T.Mesh(new T.PlaneGeometry(w,w*.156),signInk(c));
  sign.position.set(x,y,z+d*.064);sign.rotation.y=Math.PI;parent.add(sign)
 }
}
export function avenue(scene,idx){
 const parent=new T.Group();parent.name='Shore Street';scene.add(parent);
 const b=batch();
 paving(parent,b);railing(b);landscape(b);backdrop(b);signage(parent,b);
 const street=b.staticMesh(parent);street.castShadow=street.receiveShadow=true;
 // The long street's bounding sphere extends halfway down the beach.
 // Cull with the tight box instead when the town is behind the camera.
 street.geometry.computeBoundingBox();
 const bounds=street.geometry.boundingBox.clone().setFromObject(parent);
 const c=bounds.getCenter(new T.Vector3()),r=bounds.getSize(new T.Vector3()).multiplyScalar(.5);
 const showStreet=(cam,shadow)=>{parent.visible=shadow||boxVisible(cam,c.x,c.y,c.z,r.x,r.y,r.z)};
 let k=0;
 // Baked pavement, old paint, hedge rail and drainage stubs are replaced
 // by complete surfaces, never layered over the old crossing paint.
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i];
  if(a>=104&&a<11788||a>=11996&&a<159612)continue;
  idx[k++]=a;idx[k++]=idx[i+1];idx[k++]=idx[i+2]
 }
 return {triangles:idx.subarray(0,k),showStreet}
}
