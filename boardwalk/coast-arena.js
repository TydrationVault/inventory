import {signCanvas,signTexture,printLayer} from './sign-resolution.js';
import {letter} from './label-art.js';
// All dimensions are in arena metres. The stage and hall crowd still own
// their own poses and LODs. No spot in the rig creates a real light.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {coastInk,weather} from './coast-finish.js';
import {avatarFinish} from './coast-atlas.js';

const sides=[-1,1],pi=Math.PI,tau=2*pi;
const bronze='metal:#bc7848',brass='metal:#fdca76',steel='metal:#5c8097',
 iron='metal:#344e68',navy='paint:#132b44',dark='paint:#081927',blue='paint:#195a8d',
 garnet='paint:#ad334d',gold='glow:#ffc869',lit='glow:#ffefc3',cloth='fabric:#19537a',
 ruby='fabric:#aa2448',stone='stone:#344655',slate='stone:#526b7e',black='rubber:#172133';

// Arena rooms can be closed and re-opened without destroying the pier.
// The atlas owns its material and surfaces for the lifetime of the world.
let shared;
function build(parent,name){
 shared=avatarFinish().material;
 return coastalKit(parent).build(name)
}
export function venueShared(m){
 return m===shared||m.userData?.coastShared||m.map&&m.map===shared?.map
}
export function disposeVenueMaterial(m){if(m!==shared)m.dispose()}
export function finishBatch(b,parent,kind){
 const mesh=b.staticMesh(parent);
 weather(mesh,kind);
 if(kind==='glow')mesh.material.emissiveIntensity=.81;
 return mesh
}
const tint=new Map();
function lacquer(n,kind){
 if(typeof n==='string')return n;
 const value=typeof n==='number'?n:n.getHex();
 const k=kind+value;
 if(!tint.has(k))tint.set(k,kind+':#'+value.toString(16).padStart(6,'0'));
 return tint.get(k)
}
// The routed marquee letters, fins and trim are generated at their
// existing coordinates, but now belong to one instanced PBR building.
function skin(b,kind){
 return {
  box:(x,y,z,w,h,d,c)=>b.box(x,y,z,w,h,d,lacquer(c,kind)),
  tube:(x,y,z,X,Y,Z,r,R,c,n)=>b.tube(x,y,z,X,Y,Z,r,R,lacquer(c,kind),n),
  panel:(a,c,d,e,m)=>b.quad(a,c,d,e,lacquer(m,kind))
 }
}
function arch(b,x,y,z,w,h,t,light=gold,depth=.18){
 const n=24;
 const p=(j,a,d)=>[x+(w+a)*Math.cos(j*pi/n),y+(h+a)*Math.sin(j*pi/n),z+d];
 for(let j=0;j<n;j++){
  const k=j+1,m=j%2?iron:steel;
  b.quad(p(j,0,0),p(k,0,0),p(k,t,0),p(j,t,0),m);
  b.quad(p(j,0,-depth),p(k,0,-depth),p(k,0,0),p(j,0,0),brass);
  b.quad(p(j,t,-depth),p(k,t,-depth),p(k,t,0),p(j,t,0),bronze);
  for(const a of [.022,t-.026])b.quad(p(j,a,.006),p(k,a,.006),p(k,a+.016,.006),p(j,a+.016,.006),a<.03?light:brass);
  if(j%2===1)b.quad(p(j-.041,.036,.009),p(j+.041,.036,.009),p(j+.041,t-.043,.009),p(j-.041,t-.043,.009),bronze)
 }
 b.quad(p(11.81,-.044,.021),p(12.19,-.044,.021),p(12.36,t+.031,.021),p(11.64,t+.031,.021),brass)
}
function beacon(b){
 b.box(0,5.146,-.222,.438,10.28,.606,stone);
 for(const y of [.243,3.948,8.619,9.854])b.box(0,y,-.166,.521,.163,.754,brass);
 b.box(0,7.006,.079,.247,5.32,.078,iron);
 b.box(0,6.292,.122,.092,3.873,.041,gold);
 for(let j=-1;j<=1;j++)b.box(.123*j,9.233,.113,.059,.967,.051,lit);
 b.box(0,10.214,-.18,.365,.767,.423,navy);
 b.tube(0,10.525,-.18,0,10.702,-.18,.224,.158,bronze,8);
 b.tube(0,10.702,-.18,0,11.306,-.18,.15,.133,lit,8);
 for(const s of sides)b.box(s*.133,10.995,-.102,.044,.677,.044,brass);
 b.tube(0,11.306,-.18,0,11.406,-.18,.214,.171,brass,8);
 b.tube(0,11.407,-.18,0,11.838,-.18,.171,.025,bronze,8)
}
function bearing(b){
 b.tube(0,0,0,0,.18,0,.415,.396,iron,12);
 for(const s of sides)b.box(.31*s,.34,0,.078,.47,.17,steel)
}
function medallion(b){
 // Embossed trident and stepped fan, echoing the boxing club canvas.
 for(const s of sides)for(let i=0;i<6;i++){
  const h=1.933-i*.303,x=s*(1.199+i*.27);
  b.box(x,10.043+h*.5,-.266,.257,h,1.376,iron);
  b.box(x,10.011+h*.5,.436,.121,h,.061,gold);
  b.box(x,10.028+h,.044,.27,.071,.889,brass)
 }
 b.tube(0,10.707,-.746,0,10.707,.522,1.369,1.369,iron,36);
 b.tube(0,10.707,.516,0,10.707,.622,1.236,1.236,navy,36);
 b.torus(0,10.707,.599,1.252,.049,brass,0,0,0,36);
 b.torus(0,10.707,.63,1.117,.023,gold,0,0,0,36);
 const tooth=(x,y,w,h)=>b.tri([x,y+h,.681],[x-w,y,.681],[x+w,y,.681],lit);
 tooth(0,11.219,.186,.446);
 b.box(0,10.658,.667,.147,1.264,.088,brass);
 for(const s of sides){
  tooth(.537*s,10.818,.179,.413);
  b.tube(.535*s,10.846,.661,.472*s,10.514,.661,.061,.071,brass,8);
  b.tube(.472*s,10.514,.661,0,10.366,.661,.071,.081,brass,8);
  for(let j=0;j<2;j++)b.box(s*.428,10.037+j*.151,.671,.51,.048,.046,gold,0,0,s*.469)
 }
}
// Victory figures on the two plinths. One shared statuette mesh, including
// the gloves, stepped base, championship belt and its enamel medallion.
function champion42(b){
 const bronze='metal:#ca812c',gilt='metal:#ffcb58',pale='metal:#ffe497';
 const {box,ball,tube}=b;
 box(0,.113,0,.97,.226,.78,navy);box(0,.235,0,1.01,.062,.826,brass);
 box(0,.432,0,.842,.332,.684,slate);box(0,.631,0,.93,.082,.77,bronze);
 box(0,.414,.352,.472,.18,.036,brass);box(0,.674,0,.904,.04,.74,gilt);
 for(const s of sides){
  const x=s*.186,z=s*.101;
  ball(x,.76,.092+z,.113,.101,.171,bronze);
  tube(x,.798,z,x*1.04,1.216,z,.074,.119,gilt);
  ball(x*1.04,1.202,z,.12,.12,.123,gilt);
  tube(x,1.207,z,s*.107,1.608,0,.108,.145,gilt);
  tube(x*.983,1.393,z*.54,s*.113,1.631,0,.165,.17,bronze);
  tube(x*.983,1.39,z*.54,x*.965,1.42,z*.51,.168,.166,pale);
  ball(s*.271,2.094,.004,.157,.142,.145,gilt);
  tube(s*.26,2.042,.01,s*.472,2.231,.014,.138,.105,gilt);
  ball(s*.475,2.227,.017,.113,.112,.115,bronze);
  tube(s*.473,2.243,.011,s*.556,2.516,.136,.11,.074,gilt);
  tube(s*.541,2.459,.114,s*.562,2.518,.135,.101,.1,pale);
  ball(s*.559,2.627,.142,.137,.172,.121,gilt);
  ball(s*.467,2.573,.221,.068,.112,.074,bronze);
  ball(s*.112,2.036,.111,.161,.115,.091,gilt)
 }
 tube(0,1.583,0,0,2.111,0,.177,.292,gilt,12);
 tube(0,1.576,0,0,1.71,0,.214,.217,bronze,12);
 ball(0,1.643,.212,.1,.087,.033,pale);
 tube(0,2.105,0,0,2.286,0,.11,.088,bronze);
 ball(0,2.389,.023,.153,.199,.163,gilt,12);
 ball(0,2.474,0,.161,.137,.167,bronze);
 tube(0,2.336,.178,0,2.407,.156,.026,.041,pale,6)
}
function gala42(b){
 const warm='glow:#ffe3a1',golden='metal:#f5b84a',claret='fabric:#891533',velvet='fabric:#c52a3a';
 const {box,tube,ball,tri,quad}=b;
 // A flush carpet bridges the curb and the existing animated door track.
 box(0,.013,.774,4.52,.019,2.838,claret);
 box(0,.024,.747,4.228,.015,2.83,velvet);
 for(const s of sides){
  for(const x of [1.956,2.02,2.181])box(s*x,.034,.764,x>2.1?.058:.023,.007,2.79,golden);
  for(const z of [1.301,2.194]){
   tube(s*2.61,.012,z,s*2.61,.105,z,.147,.097,bronze,12);
   tube(s*2.61,.106,z,s*2.61,.962,z,.047,.036,golden);
   for(const y of [.187,.86])tube(s*2.61,y,z,s*2.61,y+.047,z,.055,.061,golden);
   ball(s*2.61,.982,z,.081,.081,.081,golden)
  }
  const link=j=>[s*2.61,.895-.215*Math.sin(j*pi/8),1.301+.893*j/8];
  for(let i=0;i<8;i++)tube(...link(i),...link(i+1),.044,.044,claret);
  b.repeat('Gilded champions',s*7.613,0,.968,-s*.29,champion42);
  // Deep-set burgundy standards with a chevron hem and embroidered star.
  const x=6.299*s;
  box(x,6.94,.702,1.375,3.623,.12,claret);
  // Soft fluting catches light across the cloth, behind the embroidered hem.
  for(let j=0;j<36;j++){
   const point=(i,y)=>[x+.602*(i/18-1),y,.787+.019*Math.sin(i*pi/6)];
   quad(point(j,5.138),point(j+1,5.138),point(j+1,8.751),point(j,8.751),velvet)
  }
  tube(x-.878,8.827,.735,x+.878,8.827,.735,.066,.066,golden);
  for(const k of sides){
   tube(x+.613*k,8.747,.803,x+.613*k,5.18,.803,.024,.024,gold);
   tube(x+.613*k,5.18,.803,x,4.824,.803,.024,.024,gold);
   ball(x+.87*k,8.827,.735,.087,.087,.087,golden,14);
   for(const y of [5.51,5.79])tube(x+.491*k,y,.807,x,y-.258,.807,.023,.023,golden)
  }
  tri([x,4.745,.759],[x+.686,5.141,.759],[x-.686,5.141,.759],claret);
  const ray=i=>[x+(i%2?.17:.43)*Math.sin(i*pi/5),7.08+(i%2?.17:.43)*Math.cos(i*pi/5),.814];
  for(let i=0;i<10;i++)tri([x,7.08,.873],ray(i+1),ray(i),i%2?golden:warm);
  // Rooftop ventilator banks and raised brass flashing.
  for(const z of [-6.17,-11.81]){
   const u=s*6.011;
   box(u,9.868,z,2.181,.306,3.184,iron);
   for(const k of sides){
    const v=z+k*.742;
    tube(u,10.019,v,u,10.066,v,.617,.617,black,24);
    b.torus(u,10.083,v,.606,.046,brass,pi/2,0,0,24);
    for(let i=-4;i<5;i++)box(u,10.114,v+i*.114,Math.sqrt(.598**2-(i*.114)**2)*2,.034,.064,steel)
   }
  }
  // Gold-trimmed return walls and roof rails remain on the existing shell.
  for(const y of [1.03,8.96,9.184])box(s*8.682,y,-9,.07,.08,17.81,golden);
  for(const z of [-2,-5.54,-9.08,-12.62,-16.16]){
   box(s*8.674,4.978,z,.28,8.435,.541,iron);
   box(s*8.828,5.02,z,.057,7.921,.081,golden)
  }
  for(const z of [-4.64,-13.122]){
   box(s*8.69,6.861,z,.142,4.067,1.544,velvet);
   for(const k of sides)box(s*8.77,6.861,z+k*.726,.05,4.01,.051,golden)
  }
  for(const y of [9.47,9.88]){
   box(s*8.51,y,-9,.082,.064,17.77,golden);box(s*6.48,y,-17.94,4.122,.074,.074,golden)
  }
  for(let i=0;i<16;i++)box(s*8.51,9.61,-.31-i*1.171,.098,.672,.097,brass);
  // Flagstaffs run down to the solid roof. Cloth is animated separately.
  for(const z of [-3.66,-15.33]){
   tube(s*7.212,9.47,z,s*7.212,12.281,z,.063,.039,brass);
   ball(s*7.212,12.295,z,.086,.086,.086,golden);
   tube(s*7.212,9.525,z,s*7.212,9.977,z,.193,.137,iron)
  }
  // Angled proscenium sides catch the marquee lights from either end of the street.
  for(const y of [4.13,4.24,5.109,5.244,7.021]){
   tube(4.66*s,y,2.372,5.514*s,y,.89,.057,.057,golden,8)
  }
  for(const [lo,hi,mat] of [[4.14,5.189,ivory42],[5.189,7.026,navy]]){
   const a=[4.66*s,lo,2.372],p=[5.514*s,lo,.89],q=[5.514*s,hi,.89],r=[4.66*s,hi,2.372];
   if(s>0)quad(a,p,q,r,mat);else quad(p,a,r,q,mat)
  }
  for(let j=0;j<8;j++)for(const y of [4.18,5.19,7.021]){
   const k=j/8;
   ball(s*(4.66+.854*k),y,2.372-1.482*k,.057,.058,.057,warm,6)
  }
 }
 // A protruding box-office marquee, twin chaser rows and inset lightbox.
 box(0,5.53,1.512,9.326,2.927,1.713,navy);
 box(0,4.684,2.381,9.16,.895,.057,ivory42);
 for(const y of [4.102,5.2,7.026]){
  box(0,y,2.404,9.462,.188,.123,golden);
  for(let j=-22;j<=22;j++)tube(j*.208,y,2.458,j*.208,y,2.537,.052,.054,warm,8)
 }
 for(const s of sides)for(let i=0;i<12;i++)ball(s*4.607,4.35+i*.224,2.42,.058,.058,.058,warm,6);
 // Fluted crown and stepped fan. Preserve the central trident over the new sign.
 for(let i=-9;i<=9;i++){
  const x=i*.511,h=4.047-Math.abs(i)*.285,z=1.123-.036*Math.abs(i);
  box(x,7.043+h*.5,z,.487,h,.453,Math.abs(i)%2?iron:navy);
  box(x,7.043+h*.5,z+.244,.067,h,.052,golden);
  box(x,7.043+h,z,.491,.112,.542,gold)
 }
 for(let i=-2;i<=2;i++){
  const h=2.65-.497*Math.abs(i);
  box(i*.403,10.326+h*.5,.667,.389,h,1.41,iron);
  box(i*.403,10.326+h*.5,1.391,.126,h,.068,gold);
  box(i*.403,10.31+h,.686,.41,.107,1.459,golden)
 }
}
const ivory42='glow:#fff2bf';

export function arenaFront(parent){
 const b=build(parent,'Arena • Shore Street marquee');
 return {shell:skin(b,'paint'),lights:skin(b,'glow'),finish(){
  b.caster(false);
  for(const s of sides){
   b.repeat('Marquee beacons',8.455*s,0,.639,0,beacon);
   b.repeat('Searchlight bases',s*3.51,10.22,-.34,0,bearing);
   b.repeat('Searchlight bases',s*6.77,9.68,-.34,0,bearing);
   arch(b,5.469*s,2.91,.727,1.931,.892,.133,gold,.35);
   for(const x of [3.043,7.94]){
    for(const h of [.921,3.783])b.box(s*x,h,.525,.681,.084,.396,brass);
    b.box(s*x,.375,.632,.624,.497,.274,slate)
   }
   for(let j=0;j<4;j++){
    const x=5.47*s;
    b.box(x,1.06+j*.197,.397,3.905,.052,.089,j===0?brass:steel)
   }
   for(let i=0;i<3;i++){
    const x=s*(6.72-i*.339);
    b.box(x,8.547+.14*i,.452,.231,.132,.461,brass)
   }
   b.box(s*2.55,1.366,.43,.108,2.716,.139,bronze);
   b.box(s*2.55,1.385,.505,.036,2.656,.019,lit);
   for(let j=0;j<3;j++)b.box(s*(2.697+j*.115),1.768,.547,.061,3.48,.192,j===0?brass:iron)
  }
  arch(b,0,2.757,.769,2.532,1.107,.18,lit,.378);
  for(let i=0;i<6;i++)b.box(0,8.442+.112*i,.438,11.357-.851*i,.052,.449,i%2?iron:brass);
  for(let i=-8;i<=8;i++)b.box(i*.519,4.717,.317,.391,.172,.211,i%2?brass:iron);
  gala42(b);
  b.repeat('Marquee crest',0,-1.975,1.107,0,medallion);
  return b.finish()
 }}
}

// Curved upholstery follows a separate shell and cushion. The edge stitching
// and hoop at the back are part of the shared die, never a mesh per ticket.
function seat(b){
 const front='fabric:#206191',seam='fabric:#ca9854';
 function back(i,j,d){
  const u=i/8-.5,v=j/2;
  return [.777*u,.429+.69*v-.091*u*u*(1+v),-.267-.084*v+.258*u*u+d+.027*Math.sin(v*pi)]
 }
 for(let i=0;i<8;i++){
  const k=i+1;
  for(let j=0;j<2;j++){
   b.quad(back(i,j,.018),back(k,j,.018),back(k,j+1,.018),back(i,j+1,.018),front);
   b.quad(back(k,j,-.059),back(i,j,-.059),back(i,j+1,-.059),back(k,j+1,-.059),navy)
  }
  b.quad(back(i,2,.018),back(k,2,.018),back(k,2,-.059),back(i,2,-.059),seam);
  const top=(idx,t,y)=>[.091*idx-.364,.486+y+.035*Math.sin(idx*pi/8),t];
  b.quad(top(i,.254,0),top(k,.254,0),top(k,-.264,0),top(i,-.264,0),front);
  b.quad(top(i,.296,-.039),top(k,.296,-.039),top(k,.254,0),top(i,.254,0),cloth);
  b.quad(top(i,.296,-.11),top(k,.296,-.11),top(k,.296,-.039),top(i,.296,-.039),navy)
 }
 for(const s of sides){
  const j=s<0?0:8,u=s<0?-.059:.018,v=s<0?.018:-.059;
  b.quad(back(j,0,u),back(j,0,v),back(j,2,v),back(j,2,u),navy);
  b.box(s*.293,.235,-.061,.068,.412,.148,iron);
  b.box(s*.363,.573,-.171,.048,.298,.058,steel);
  b.box(s*.363,.655,.024,.085,.05,.481,black)
 }
 b.box(0,.42,-.004,.722,.08,.562,navy)
}
// Restore the canonical installation from immutable seat matrices whenever
// the camera changes. Upload only visible instances to the existing draws.
function galleryCulling42(group){
 const batches=[],eye=new T.Vector3();
 for(const m of group.children){
  if(!m.isInstancedMesh||!['Folding arena seats','Suspended spots','Brass rail posts'].includes(m.name))continue;
  const origin=m.instanceMatrix.array.slice(),offset=m.name==='Suspended spots'?0:.61;
  if(m.instanceMatrix.setUsage)m.instanceMatrix.setUsage(35048);
  batches.push({m,origin,offset})
 }
 const last=new Float32Array(18);last.fill(Infinity);
 return cam=>{
  if(!cam)return;
  cam.updateMatrixWorld();
  const p=cam.projectionMatrix.elements,a=cam.matrixWorldInverse.elements;
  let dirty=last[16]!==p[0]||last[17]!==p[5];
  for(let i=0;i<16;i++)dirty=dirty||Math.abs(last[i]-a[i])>.0003;
  if(!dirty)return;
  last.set(a);last[16]=p[0];last[17]=p[5];
  for(const {m,origin,offset} of batches){
   const target=m.instanceMatrix.array;
   let n=0,update=false;
   for(let i=0;i<origin.length;i+=16){
    eye.set(origin[i+12],origin[i+13]+offset,origin[i+14]).applyMatrix4(cam.matrixWorldInverse);
    if(eye.z>1.25||Math.abs(eye.x)*p[0]+eye.z>1.25*(1+p[0])||Math.abs(eye.y)*p[5]+eye.z>1.25*(1+p[5]))continue;
    if(target[n]!==origin[i]||target[n+2]!==origin[i+2]||target[n+12]!==origin[i+12]||target[n+13]!==origin[i+13]||target[n+14]!==origin[i+14]){
     for(let j=0;j<16;j++)target[n+j]=origin[i+j];
     update=true
    }
    n+=16
   }
   if(update)m.instanceMatrix.needsUpdate=true;
   m.count=n/16;m.visible=n>0
  }
 }
}
function baluster(b){
 b.box(0,.416,0,.071,1.09,.071,steel);
 b.box(0,.891,0,.112,.067,.112,brass)
}
function stageLamp(b){
 // Open backs are hard against the upper beams. The amber lens
 // sits inside the tapered reflector, tilted inward towards the ring.
 const p=(j,r,y)=>[r*Math.cos(j*pi/8),y+.25*r*Math.sin(j*pi/8),.102-y*.25+r*Math.sin(j*pi/8)];
 for(let j=0;j<16;j++){
  b.quad(p(j,.202,-.062),p(j+1,.202,-.062),p(j+1,.202,-.093),p(j,.202,-.093),brass);
  b.quad(p(j,.123,.368),p(j+1,.123,.368),p(j+1,.202,-.062),p(j,.202,-.062),j%2?iron:dark);
  b.tri(p(j,.202,-.093),p(j+1,.202,-.093),p(0,0,-.128),lit)
 }
}
function gantry(b){
 for(const y of [13.4,14.7])b.box(0,y,0,65.4,.16,.24,iron);
 for(let j=0;j<62;j++)b.box(j-30.5,14.05,0,.072,1.642,.069,steel,0,0,j%2?.656:-.656);
 for(const x of [-21,-9,9,21])b.box(x,14.983,0,.109,1.203,.095,steel)
}
function hoop(b){
 // One radial section of the triangular lighting ring. The three
 // longitudinal chords and diagonal webs meet at the same nodes.
 const step=tau/48;
 const p=(r,h)=>[-r*Math.sin(step),h,r*Math.cos(step)];
 for(const [h,r] of [[13.87,8.08],[13.87,8.66],[14.59,8.39]])
  b.tube(0,h,r,...p(r,h),.054,.054,steel,6);
 for(const r of [8.08,8.66])b.tube(0,13.87,r,...p(8.39,14.59),.028,.028,steel,5);
 b.tube(0,13.86,8.081,0,13.86,8.661,.038,.038,brass,5)
}
function portal(b){
 // The ring-facing arch is above the lintel. Keep arches and pedestals
 // outside the existing 6 m entrance, clear of both counter approaches.
 for(const s of sides){
  b.box(s*3.391,1.706,-.054,.215,3.415,.273,stone);
  b.box(s*3.391,.269,-.053,.276,.538,.313,slate);
  for(const y of [.523,2.877,3.209])b.box(s*3.391,y,-.053,.275,.078,.304,brass);
  b.box(s*3.392,1.682,.092,.046,2.268,.033,gold)
 }
 arch(b,0,3.222,.134,3.295,.899,.139,lit,.228)
}
function scoreFrame(b){
 b.box(0,0,-.189,8.387,1.958,.316,dark);
 for(const s of sides){
  b.box(0,s*.929,-.124,8.483,.088,.254,brass);
  b.box(0,s*.862,-.117,8.18,.046,.296,gold);
  b.box(s*4.343,0,-.168,.42,1.715,.387,steel);
  for(let j=-2;j<=2;j++)b.box(s*4.357,j*.277,.038,.221,.138,.037,j===0?brass:lit);
  b.tube(s*3.443,.948,-.172,s*3.443,8.188,-.172,.051,.051,steel,6);
  b.box(s*3.443,1.127,-.177,.173,.371,.188,bronze)
 }
}
function scores(room,small){
 const c=signCanvas(768,156);
 const g=c.getContext('2d');
 if(!g)return ()=>{};
 const geo=new T.PlaneGeometry(8.1,1.653),ink=coastInk(c,{bumpScale:0,emissiveIntensity:.61});
 for(const s of sides){
  const m=new T.Mesh(geo,ink);m.position.set(0,7.28,s>0?20.6:-18.172);
  m.rotation.y=s>0?pi:0;m.name='Live fight board';room.add(m)
 }
 const names=['BLUE CORNER','RED CORNER'],lastNames=['',''],health=[-1,-1];
 let lastEnd=-1,next=0;
 function draw(t,event,api){
  if(t<next&&!event?.end)return;
  next=t+.111;
  const pair=event?.fighters,live=!!(pair?.[0]&&pair?.[1]),end=event?.end||0;
  let changed=end!==lastEnd;
  for(let i=0;i<2;i++){
   const f=pair?.[i];
   const hp=live&&Number.isFinite(f.hp)?Math.max(0,Math.min(100,Math.ceil(f.hp))):-1;
   let label=names[i];
   if(live&&typeof f.hero==='string')label=String(api?.name?.(f.hero)||label).split(',')[0];
   if(hp!==health[i]||label!==lastNames[i])changed=true;
   lastNames[i]=label;health[i]=hp
  }
  if(!changed)return;
  lastEnd=end;
  g.fillStyle='#081328';g.fillRect(0,0,768,156);
  g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<2;i++){
   const x=i===0?165:603,bright=i?'#ff705e':'#69e1ff';
   g.fillStyle=i?'#631633':'#0a406d';g.fillRect(x-164,2,328,152);
   g.fillStyle=bright;g.fillRect(x-164,2,328,6);
   g.fillStyle='#fff2d4';g.font='900 34px Arial';letter(g,lastNames[i],x,38,292,34,g.fillStyle);
   g.fillStyle=bright;g.font='900 46px Arial';
   const hp=health[i];
   const line=end?(end===3?'DRAW':end===i+1?'WINNER':'FINAL'):hp>=0?hp+'%':'READY';
   letter(g,line,x,92,289,42,g.fillStyle);
   g.fillStyle='#141b31';g.fillRect(x-145,128,290,13);g.fillStyle=bright;
   const width=hp<0?290:2.9*hp;
   g.fillRect(i?x+145-width:x-145,128,width,13)
  }
  g.fillStyle='#ffcd72';g.font='900 49px Georgia';letter(g,'VS',384,78,82,55,g.fillStyle);
  ink.map.needsUpdate=true
 }
 draw(-1,null);return draw
}
// Bake folds into the installed banner geometry. No per-frame deformation.
export function drape(mesh){
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i);
  p.setZ(i,Math.sin(u*6*pi)*.053*(1+.41*(1-v)));
  p.setY(i,p.getY(i)-.078*Math.sin(u*pi)*(1-v))
 }
 g.computeVertexNormals();
 mesh.material.side=T.DoubleSide
}
export function arenaDeck(room,small){
 const b=build(room,'Arena • club galleries');
 b.caster(false);
 for(const z of [-27,-22,-15,-8,0,8,15,22,27])b.repeat('Roof girders',0,0,z,0,gantry);
 for(let j=0;j<48;j++){
  const a=j*pi/24;
  b.repeat('Spotlight truss',0,0,0,pi/2-a,hoop);
  b.repeat('Suspended spots',8.41*Math.cos(a),13.49,8.41*Math.sin(a),-pi/2-a,stageLamp,1.104)
 }
 const gate=build(room,'Arena • mezzanine entrance');
 gate.caster(false);portal(gate);
 const door=gate.finish();door.rotation.y=pi;door.position.z=21.97;
 for(const s of sides){
  b.repeat('Scoreboard surrounds',0,7.28,s>0?20.6:-18.172,s>0?pi:0,scoreFrame);
  for(let j=-5;j<=5;j++)for(let k=-1;k<=1;k++){
   b.repeat('Suspended spots',j*5.86+k*.49,13.06,s*29.35,s>0?pi:0,stageLamp);
   b.repeat('Suspended spots',s*30.68,13.05,j*5.48+k*.49,-s*pi/2,stageLamp)
  }
 }
 const fightBoard=scores(room,small);
 return {
  chair(x,y,z,yaw){b.repeat('Folding arena seats',x,y,z,yaw,seat)},
  post(x,y,z){b.repeat('Brass rail posts',x,y,z,0,baluster)},
  cull:null,finish(){this.cull=galleryCulling42(b.finish());return fightBoard}
 }
}

// Permanent signs of the same size share one sampler and one draw. Bake
// their world transforms once. The live standings and scoreboard remain
// outside this path so score changes never upload the static lettering.
export function joinSignage(room,name,columns){
 const panels=room.children.filter(m=>m.name===name);
 if(panels.length<2)return;
 const {width:w,height:h}=panels[0].material.map.image;
 const rows=Math.ceil(panels.length/columns),c=document.createElement('canvas');
 c.width=w*columns;c.height=h*rows;
 const g=c.getContext('2d');
 if(!g)return;
 const positions=[],uv=[],index=[],v=new T.Vector3();
 for(const [i,panel] of panels.entries()){
  const col=i%columns,row=Math.floor(i/columns),start=positions.length/3;
  const {geometry,material}=panel,{position:xyz,uv:st}=geometry.attributes;
  const image=material.map.image;
  // Extrude a gutter within each tile, without growing the arena atlas
  // beyond a 4096 px texture. Keep neighbouring rows out of distant mips.
  const border=8,x=col*w,y=row*h,W=w-2*border,H=h-2*border;
  g.drawImage(image,x+border,y+border,W,H);
  g.drawImage(image,0,0,w,1,x+border,y,W,border);
  g.drawImage(image,0,h-1,w,1,x+border,y+h-border,W,border);
  g.drawImage(c,x+border,y,1,h,x,y,border,h);
  g.drawImage(c,x+w-border-1,y,1,h,x+w-border,y,border,h);
  panel.updateMatrix();
  for(let j=0;j<xyz.count;j++){
   v.fromBufferAttribute(xyz,j).applyMatrix4(panel.matrix);
   positions.push(v.x,v.y,v.z);
   uv.push((x+border+W*st.getX(j))/c.width,1-(y+border+H*(1-st.getY(j)))/c.height)
  }
  for(const k of geometry.index.array)index.push(start+k);
  panel.removeFromParent();geometry.dispose();material.map.dispose();material.dispose();
  image.width=image.height=0
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geometry.setIndex(index);geometry.computeVertexNormals();
 const ink=coastInk(c,{emissiveIntensity:name==='Section signs'?.55:.29,side:T.DoubleSide,bumpScale:.004});
 signTexture(ink.map);printLayer(ink);
 const mesh=new T.Mesh(geometry,ink);mesh.name=name;room.add(mesh)
}

// Four padded corners remain under the same visibility mask and ring
// scale as the ropes. Keep the axes and original 202 mm cushion radius.
export function turnbuckles(masks){
 const b=build(masks,'Boxing corners');
 b.caster(false);
 for(const x of sides)for(const z of sides){
  const red=x===z;
  b.repeat(red?'Red corner pads':'Blue corner pads',x*6.86,0,z*6.12,0,k=>{
   const fabric=red?ruby:cloth;
   k.tube(0,.96,0,0,2.79,0,.121,.118,iron,10);
   for(let j=0;j<3;j++){
    const y=1.5+j*.449;
    k.tube(0,y-.209,0,0,y-.16,0,.151,.202,fabric,14);
    k.tube(0,y-.16,0,0,y+.159,0,.202,.202,fabric,14);
    k.tube(0,y+.159,0,0,y+.207,0,.202,.151,fabric,14);
    for(const d of sides)k.tube(0,y+d*.149,0,0,y+d*.161,0,.204,.204,'fabric:#ffe8b5',14);
    for(const d of sides)k.box(0,y,d*.201,.034,.227,.008,red?garnet:blue)
   }
   k.tube(0,2.597,0,0,2.732,0,.145,.115,steel,12);
   k.tube(0,2.736,0,0,2.778,0,.114,.101,brass,12)
  })
 }
 b.finish()
}

// The two leaves travel behind the window returns. They never cross the
// counterweight posts. The left and right leaves use the same geometry.
export function slidingLeaves(portal){
 const leaves=sides.map(s=>{
  const b=build(portal,'Arena • sliding door');
  b.caster(false);
  const pane='paint:#1c3651';
  b.box(0,1.99,0,2.589,3.965,.083,pane);
  for(const x of [-1.248,1.248]){
   b.box(x,1.99,.05,.086,3.96,.11,bronze);
   b.box(x,1.99,.108,.022,3.94,.01,brass)
  }
  for(const y of [.082,.381,3.828])b.box(0,y,.058,2.57,.087,.105,brass);
  b.box(0,.235,.063,2.412,.221,.089,iron);
  for(const y of [.435,2.789])b.box(0,y,.104,2.51,.023,.015,gold);
  const x=-s*1.05;
  b.tube(x,1.012,.204,x,1.925,.204,.041,.041,brass,12);
  for(const y of [1.071,1.855]){
   b.tube(x,y,.053,x,y,.193,.041,.041,bronze);
   b.tube(x,y,.054,x,y,.107,.092,.092,brass,12)
  }
  return b.finish()
 });
 return {leaves,position(t){
  const u=t*t*(3-2*t);
  leaves.forEach((o,i)=>o.position.set(sides[i]*(1.296+2.562*u),0,-.262))
 }}
}

// Counter coordinates are local to each alcove. The patrons stand on +Z.
// Neither the lit shelves nor the suspended sign needs a shadow pass.
const aqua='glow:#53eafa',coral='glow:#ff7667',oak20='wood:#b1683c',plum='paint:#482034',mint='paint:#247f76';
function cup20(b){
 b.box(0,.048,0,.259,.096,.23,dark);
 b.box(0,.048,.117,.175,.046,.015,brass);
 b.tube(0,.095,0,0,.279,0,.095,.034,bronze,12);
 b.tube(0,.248,0,0,.348,0,.044,.147,brass,12);
 b.tube(0,.345,0,0,.477,0,.147,.161,brass,12);
 b.torus(0,.479,0,.158,.013,gold,pi/2);
 for(const s of sides){
  b.tube(s*.147,.448,0,s*.226,.435,0,.016,.016,brass);
  b.tube(s*.226,.435,0,s*.212,.367,0,.016,.016,brass);
  b.tube(s*.212,.367,0,s*.097,.315,0,.016,.016,brass)
 }
}
function fighter20(b){
 // A stylised boxer in a southpaw guard. Light rings pick out each
 // projection aperture on the dark case behind the figure.
 b.tube(0,.37,0,0,.693,0,.097,.161,aqua,12);
 b.tube(0,.685,0,0,.745,0,.153,.079,aqua,12);
 b.ball(0,.86,.018,.097,.134,.106,lit);
 b.tube(0,.387,0,0,.449,0,.123,.123,blue);
 for(const s of sides){
  const x=s*.14,z=s*.098;
  b.tube(.56*x,.38,0,x,.186,z,.076,.056,aqua);
  b.tube(x,.19,z,x*1.45,.054,z-.083,.059,.036,lit);
  b.ball(x*1.45,.04,z-.046,.057,.041,.089,aqua);
  b.tube(x,.669,0,1.46*x,.521,.093,.069,.054,lit);
  b.tube(1.46*x,.521,.093,.93*x,.743+z*.36,.177+z*.39,.051,.056,aqua);
  b.ball(.93*x,.777+z*.36,.177+z*.39,.086,.101,.081,aqua);
 }
}
function barSeat20(b){
 b.tube(0,.012,0,0,.079,0,.314,.204,iron,20);
 b.torus(0,.04,0,.274,.019,brass,pi/2);
 b.tube(0,.064,0,0,.673,0,.071,.052,brass,12);
 b.torus(0,.31,0,.223,.023,brass,pi/2);
 b.tube(-.244,.366,-.444,.244,.366,-.444,.027,.027,brass);
 for(const s of sides)b.tube(0,.31,0,s*.168,.366,-.444,.014,.014,bronze);
 for(const s of sides)b.tube(0,.31,0,s*.218,.31,0,.015,.015,brass);
 b.tube(0,.62,0,0,.716,0,.146,.323,bronze,18);
 b.tube(0,.705,0,0,.81,0,.312,.302,'fabric:#b43853',20);
 b.torus(0,.792,0,.304,.013,'fabric:#ffd183',pi/2);
 b.ball(0,.803,0,.309,.051,.309,'fabric:#de5a67',18)
}
function drink20(b,c){
 b.tube(0,0,0,0,.268,0,.074,.113,c,12);
 b.torus(0,.271,0,.113,.009,lit,pi/2);
 b.tube(.029,.193,0,.086,.411,0,.012,.012,lit);
 b.tube(.086,.409,0,.156,.429,0,.012,.012,coral);
 b.tube(-.09,.281,-.013,-.09,.281,.016,.063,.063,'paint:#9bd434',12);
 b.tube(-.09,.281,.017,-.09,.281,.022,.048,.048,'paint:#fffaaa',12)
}
export function concessions20(room,desk,z,fruit){
 const b=build(room,fruit?'Afterglow • juice terrace':'Trainer • champions gallery');
 b.caster(false);
 const c=fruit?coral:aqua,body=fruit?plum:dark;
 // Recessed mirrored back panels stop just inside the wall.
 b.box(0,2.076,-1.53,4.85,4.15,.388,body);
 for(const s of sides){
  b.box(s*1.46,1.918,-1.329,1.735,2.151,.045,fruit?mint:navy);
  b.box(s*2.36,1.663,-1.126,.097,3.295,.152,brass);
  b.box(s*2.358,1.66,-1.04,.033,3.238,.031,c)
 }
 for(const h of [1.253,2.028,2.886]){
  b.box(0,h,-1.035,4.655,.071,.542,fruit?oak20:steel);
  b.box(0,h-.021,-.751,4.65,.026,.034,c);
  b.box(0,h-.067,-1.213,4.65,.042,.062,fruit?gold:aqua)
 }
 if(fruit){
  // A curved, fluted front with a stone lip, inlaid toe kick and
  // pendant canopy. Its greatest projection is 0.645 metres.
  const face=x=>.524-.058*x*x;
  for(let j=-12;j<=12;j++){
   const x=j*.193,d=face(x),yaw=Math.atan(.116*x);
   b.box(x,.555,d-.367,.224,1.11,.685,plum,0,yaw);
   b.box(x,.558,d,.146,.928,.077,j%2?'wood:#86452c':oak20,0,yaw);
   b.box(x,1.135,d-.324,.242,.124,.89,'stone:#f4d6b9',0,yaw);
   for(const h of [.103,1.041,1.121])b.box(x,h,d+(h>1.09?.128:.054),.218,.032,.025,h===1.121?brass:coral,0,yaw);
   b.box(x,3.129,d-.737,.233,.123,1.975,oak20,0,yaw);
   b.box(x,3.046,d+.245,.219,.035,.043,coral,0,yaw)
  }
  for(const s of sides){
   const x=1.59*s;
   b.repeat('Afterglow • velvet barstools',x,0,1.217,0,barSeat20);
   b.tube(x,2.703,.175,x,3.12,.175,.018,.018,brass);
   b.tube(x,2.48,.175,x,2.731,.175,.247,.064,bronze,16);
   b.ball(x,2.48,.175,.134,.116,.134,lit);
   b.torus(x,2.477,.175,.238,.018,gold,pi/2)
  }
  for(let j=-4;j<=4;j++)for(let i=0;i<2;i++){
   const x=j*.504,y=i*.775+1.291,k=(j+4+i)%4;
   const color=['paint:#ed6051','paint:#e9a732','paint:#9ec959','paint:#cd4e94'][k],h=.34+.044*k;
   b.tube(x,y,-1,x,y+h,-1,.122,.115,color,12);
   b.tube(x,y+h,-1,x,y+h+.086,-1,.115,.053,color,12);
   b.tube(x,y+h+.07,-1,x,y+h+.143,-1,.052,.052,brass,10);
   b.tube(x,y+.11,-1,x,y+.245,-1,.124,.124,'paint:#ffedc5',12);
   b.ball(x,y+.175,-.876,.036,.046,.013,color)
  }
  for(let i=0;i<4;i++){
   const x=1.03+i*.31;
   b.repeat(i%2?'Lime cooler':'Pink cooler',x,1.201,face(x)-.195,0,t=>drink20(t,i%2?'paint:#90bd67':'paint:#fa7d76'))
  }
  b.tube(-1.401,1.2,.02,-1.401,1.337,.02,.291,.479,bronze,20);
  for(let j=0;j<8;j++)b.ball(-1.41+.32*Math.cos(j*pi/4),1.396,.02+.253*Math.sin(j*pi/4),.131,.136,.131,j%2?'paint:#ff9b33':'paint:#baca42',12);
  b.ball(-1.463,1.552,.01,.19,.287,.19,'paint:#ffcb52',16);
  for(let k=0;k<9;k++)b.tube(-1.463,1.778,.01,-1.463+.182*Math.cos(k),1.945+.152*Math.cos(k*2),.01+.128*Math.sin(k),.061,.002,'leaf:#4ac590');
  arch(b,0,3.14,.405,2.28,.963,.093,coral,.18);
  b.box(0,3.614,.245,3.279,.839,.223,plum);
 }else{
  // Faceted steel podium with chamfered ends, stepped fins and a pair
  // of cyan projection plinths flanking the coach.
  b.box(0,.543,-.027,4.149,1.085,.921,navy);
  b.box(0,1.123,0,4.239,.137,1.056,steel);
  for(const s of sides){
   for(let i=0;i<3;i++){
    const x=s*(2.063+i*.149);
    b.box(x,1.989,-.217,.145,4.212-i*.244,1.278,iron);
    b.box(x,1.991,.431,.039,4.171-i*.244,.032,i===1?brass:aqua);
   }
   b.box(1.431*s,.555,.447,.853,.967,.056,iron,0,0,-s*.173);
   for(let i=0;i<3;i++)b.box(s*(1.163+.231*i),.541,.489,.084,.615,.03,aqua,0,0,-s*.335);
   b.tube(s*1.4,1.187,0,s*1.4,1.272,0,.385,.326,iron,20);
   for(const y of [1.258,1.338])b.torus(s*1.4,y,0,.323,.019,aqua,pi/2);
   b.repeat('Trainer • light sculptures',s*1.4,1.407,0,-s*.53,fighter20,1.235);
   b.torus(s*1.4,2.041,-.323,.657,.016,aqua);
   for(const x of [.528,1.121,1.701])for(const h of [1.295,2.069])b.repeat('Trainer • championship cups',s*x,h,-.992,0,cup20,h>2?1.22:.955);
  }
  for(const y of [.071,1.038,1.136])b.box(0,y,y>1.09?.542:.457,4.14,.027,.036,y===.071?brass:aqua);
  b.box(0,3.588,-.398,4.734,1.05,1.863,dark);
  for(const y of [3.086,4.092])b.box(0,y,.548,4.733,.049,.039,aqua);
  for(const s of sides)b.tube(s*1.674,3.093,.578,s*2.14,3.568,.578,.028,.028,brass);
 }
 const station=b.finish();
 station.position.set(desk,0,z);station.rotation.y=pi;
 return station
}
