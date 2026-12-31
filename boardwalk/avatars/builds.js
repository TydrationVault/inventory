import {bandWeights,wristFinish,handFrames,handSection} from './hands.js';
import {earFields733,shapeEar733} from './ears733.js';
import { sculptEyes731 } from './eyes731.js';
// Body shapes for both authored skins. All dimensions are in metres in the
// supplied GLB bind space. Shape state is private to the rendered actor.
const preset=(name,build,muscle,chest=0,arms=0,waist=0,hips=0,legs=0,shoulders=0,height=0)=>
 Object.freeze({name,build,muscle,height,shoulders,chest,arms,waist,hips,legs,glutes:0});
export const builds=Object.freeze([
 preset('Slim',-84,-6,-10,-4,-13,-8,-9,-15),
 preset('Average',0,0),
 preset('Athletic',-12,64,19,10,-25,3,14,20),
 preset('Muscular',17,95,35,29,-31,6,26,43),
 preset('Broad',55,19,38,18,25,26,23,80),
 preset('Curvy',33,-7,37,3,-63,82,37,-8),
 preset('Full',91,-13,20,17,33,41,23,16)
]);
const stateByMesh=new WeakMap(),variantsBySource=new WeakMap();
const clamp=(v,l=-1,h=1)=>Math.min(h,Math.max(l,v));
function ramp(x,a,b){
 if(a<b){if(x<=a)return 0;if(x>=b)return 1}
 else {if(x>=a)return 0;if(x<=b)return 1}
 const t=(x-a)/(b-a);
 return t*t*(3-2*t)
}
function hill(x,a,b,c){
 return x<b?ramp(x,a,b):1-ramp(x,b,c)
}
function mix(a,b,t){return a+(b-a)*t}
// The authored standing heights are 1.80 m and 1.70 m. The entire
// skeleton, equipment and stride use one uniform scale. The old height
// slider is left exact (including out-of-range saves) until a new inch
// value is selected. Never scale just the vertical axis.
function statureScale(body,spec,legacy){
 const inches=spec.stature;
 if(!Number.isInteger(inches)||inches<48||inches>77)return legacy;
 return inches*.0254/(body==='female'?1.70:1.80)
}
function fields(body,spec){
 const female=body==='female',n=k=>clamp(Math.round(+spec[k]||0)/100);
 const b=n('build'),m=n('muscle'),s=n('shoulders'),w=n('waist'),h=n('hips'),glutes=n('glutes'),c=n('chest'),l=n('legs'),a=n('arms');
 const strong=Math.max(0,m),soft=Math.max(0,-m),full=Math.max(0,b),lean=Math.max(0,-b),bulk=full-.74*lean;
 // Saturate combined values smoothly. Retain useful fine adjustment at
 // the ends of a preset without multiplying its maximum by another slider.
 const volume=(v,lo,hi)=>{const limit=v<0?lo:hi;return limit*Math.tanh(v/limit)};
 const waist=volume(.26*bulk-.045*strong+.02*soft+.17*w,.29,.39);
 const chest=volume(.156*bulk+.092*m+.14*c,.245,.283);
 const hip=volume(.18*bulk+.03*strong+.145*h,.224,.265);
 const leg=volume(.19*bulk+.116*strong-.042*soft+.20*l,.245,.34);
 const arm=volume(.174*bulk+.139*strong-.052*soft+.185*a,.224,.316);
 const shoulder=volume(.081*bulk+.066*m+.024*c+.044*s,.085,.149);
 const neck=volume(.105*bulk+.058*m+.021*c,.124,.154);
 const hand=volume(.049*b+.036*m+.024*a,.073,.087);
 const mid=(female?.151:.185)*waist,ribs=(female?.129:.174)*chest,seat=(female?.196:.174)*hip;
 const stride=(female?.028:.032)*s;
 const occlusion=Math.max(mid,seat*.91,ribs)+(female?.047:.062)*arm;
 const spread=occlusion*(female?.83:.72);
 const socket=stride*(s<0?.40:1)*(1-clamp(6*occlusion,0,.50));
 const outward=clamp(spread+socket,Math.max(-.012,spread-.012),female?.077:.079);
 const faceShape=n('faceShape'),jaw=n('jaw'),cheeks=n('cheeks'),nose=n('nose'),eyes=n('eyes'),eyebrows=n('eyebrows'),lips=n('lips'),ears=n('ears');
 const forehead=n('forehead'),jawAngle=n('jawAngle'),chin=n('chin'),cheekbones=n('cheekbones'),noseTip=n('noseTip'),noseWidth=n('noseWidth'),noseLength=n('noseLength'),noseBridge=n('noseBridge'),lipShape=n('lipShape'),lipSize=n('lipSize');
 const detail730=!!(forehead||jawAngle||chin||cheekbones||noseTip||noseWidth||noseLength||noseBridge||lipShape||lipSize);
 const eyeShape=n('eyeShape'),eyeSize=n('eyeSize'),eyeAngle=n('eyeAngle'),eyelids=n('eyelids'),browShape=n('browShape'),browThickness=n('browThickness');
 const orbit=!!(eyeShape||eyeSize||eyeAngle||eyelids||browShape||browThickness);
 const auricle=earFields733(spec);
 const faceActive=!!(auricle||orbit||detail730||faceShape||jaw||cheeks||nose||eyes||eyebrows||lips||ears);
 const key=[b,m,s,c,a,w,h,l,glutes,faceShape,jaw,cheeks,nose,eyes,eyebrows,lips,ears,forehead,jawAngle,chin,cheekbones,noseTip,noseWidth,noseLength,noseBridge,lipShape,lipSize,eyeShape,eyeSize,eyeAngle,eyelids,browShape,browThickness,auricle?.key||''].join(',');
 return {female,s,auricle,glutes,orbit,eyeShape,eyeSize,eyeAngle,eyelids,browShape,browThickness,detail730,forehead,jawAngle,chin,cheekbones,noseTip,noseWidth,noseLength,noseBridge,lipShape,lipSize,faceActive,faceShape,jaw,cheeks,nose,eyes,eyebrows,lips,ears,full,lean,strong,soft,bulk,waist,chest,hip,leg,arm,hand,shoulder,neck,c,w,h,
  scale:statureScale(body,spec,1+n('height')*.15),armOffset:outward-stride,key,neutral:!s&&!glutes&&!faceActive&&!b&&!m&&!c&&!a&&!w&&!h&&!l}
}

// The sleeves follow the rest rig from the deltoid through the bent elbow
// to the cuff. Cross sections are perpendicular to the local limb axes.
function sleeve(o,p,x,y,z){
 const f=p.female;
 const ex=f?.237:.309,ey=f?1.15:1.184,ez=f?-.041:-.077;
 const ux=f?.454:.501,uy=f?-.889:-.841,uz=f?-.062:-.204;
 const vx=f?.539:.589,vy=f?-.807:-.795,vz=f?.248:.172;
 const a=x-ex,b=y-ey,c=z-ez;
 const u=a*ux+b*uy+c*uz,v=a*vx+b*vy+c*vz;
 const t=ramp((u+v)*.5,-.071,.071),dist=mix(u,v,t);
 const x0=ex+mix(u*ux,v*vx,t),y0=ey+mix(u*uy,v*vy,t),z0=ez+mix(u*uz,v*vz,t);
 const L=f?.234:.254;
 const biceps=hill(dist,-L*1.44,-L*.56,.052);
 const forearm=hill(dist,-.092,.071,L*1.08);
 const cap=hill(dist,-L-.109,-L,-.043);
 const arm=p.arm*(.71+.211*biceps+.169*forearm+.147*cap)+p.strong*(.032*biceps+.019*forearm);
 const pad=cap*(.009*p.strong+.013*p.bulk+.006*p.c+.005*p.s);
 const width=arm*(x-x0)+pad;
 const capEdge=ramp(x,f?.123:.171,f?.182:.24);
 const round=capEdge*(f?.022:.019)*(Math.max(0,p.arm)+.11*p.full);
 const lift=arm*(y-y0)+cap*(.010*p.strong+.005*p.bulk-round);
 const depth=arm*(z-z0)+p.strong*.007*biceps;
 // Keep the palm centres and socket axes invariant. Add volume at the edge
 // of the hand and back of the knuckles, leaving the contact pad in place.
 const hand=ramp(dist,L-.055,L+.027);
 const wx=x-(f?.364:.46),wy=y-(f?.96:.983),wz=z-(f?.019:-.034);
 const axis=f?(-.918*wx-.361*wy-.111*wz):(-.912*wx-.413*wy+.014*wz);
 const spread=p.hand*axis;
 o.x=mix(width,spread*(f?-.918:-.912),hand);
 o.y=mix(lift,spread*(f?-.361:-.413),hand);
 o.z=mix(depth,p.hand*Math.min(.003,wz-(f?.018:0)),hand)
}
// Shape the face in bind space. Measurements are millimetres from the
// original eye line. Apply only smooth displacements to preserve the
// mesh's skin weights, the painted expressions and both sets of UVs.
function sculpt730(q,p,side,x,d,z){
 const f=p.female;
 if(d< -90||d>144||x>92||z< -24)return;
 if(p.forehead&&d< -17){
  // Change the slope above the brow. Roll back to the forehead/hair seam
  // so the original temples and framing locks stay continuous.
  const cap=hill(d,f?-88:-80,f?-57:-51,f?-27:-18);
  const skin=ramp(z,f?42:8,f?83:49)*(1-ramp(x,24,f?59:63));
  const s=p.forehead*cap*skin;
  q.z+=.0073*s;
  q.x+=side*.0016*ramp(x,0,43)*s
 }
 if(x<36&&d> -18&&d<62&&(p.noseTip||p.noseWidth||p.noseLength||p.noseBridge)){
  // The bridge and tip have separate axes. Rotate the cartilage around
  // the alar crease, and lengthen the entire lower nose from the root.
  const edge=1-ramp(x,5,24),skin=ramp(z,f?76:48,f?98:75);
  const tip=ramp(z,f?93:73,f?116:96)*edge*hill(d,10,36,54);
  const wing=hill(d,8,39,59)*skin;
  const mix=1-.13*Math.abs(p.nose)-
   .19*ramp(Math.abs(p.noseTip)+Math.abs(p.noseWidth)+Math.abs(p.noseLength)+Math.abs(p.noseBridge),1,4);
  if(p.noseTip){
   const s=p.noseTip*tip*mix;
   q.y+=.0042*s;
   q.z+=(d-31)*.000148*s
  }
  if(p.noseWidth){
   const s=p.noseWidth*wing*ramp(x,0,15)*(1-ramp(x,16,35))*mix;
   q.x+=side*.0036*s
  }
  if(p.noseLength){
   const s=p.noseLength*skin*(1-ramp(x,10,30))*hill(d,0,38,62)*mix;
   q.y-=.0046*s;
   q.z+=.0008*s
  }
  if(p.noseBridge){
   const s=p.noseBridge*skin*hill(d,-17,13,37)*(1-ramp(x,3,18))*mix;
   q.z+=.0048*s;
   q.x+=side*.0013*s*ramp(x,0,12)
  }
 }
 if(x<36&&d>37&&d<94&&(p.lipShape||p.lipSize)){
  // Work about the painted lip seam. The outer corners, smile line and
  // moustache follow the existing mouth width independently.
  const edge=1-ramp(x,12,f?34:31),line=(f?66.6:64.4)-(f?6.6:3)*ramp(x,5,31);
  const offset=d-line;
  const pad=ramp(z,f?70:52,f?97:76)*edge*(1-ramp(Math.abs(offset),5,22));
  if(p.lipSize){
   const s=p.lipSize*pad;
   q.y-=.00032*offset*s;
   q.z+=.0019*s
  }
  if(p.lipShape){
   const cupid=hill(x,1,9,21)-.57*(1-ramp(x,0,7));
   const s=p.lipShape*pad*(1-.15*Math.abs(p.lipSize));
   q.y+=.0021*cupid*hill(offset,-18,-6,5)*s;
   q.z+=.0012*hill(offset,-8,4,17)*(1-ramp(x,4,15))*s
  }
 }
 if(d<11)return;
 // Mandibular angle, distinct from the lateral width of the jaw. Move
 // the rear underside more than the chin, away from the hoop and neck.
 if(p.jawAngle){
  const angle=hill(d,f?38:40,f?81:86,f?134:139);
  const ridge=ramp(x,f?16:14,f?49:47)*(1-ramp(x,f?56:62,f?76:78));
  const s=p.jawAngle*angle*ridge*ramp(z,f?19:-22,f?54:12)*
   (1-.20*Math.abs(p.jaw)-.14*p.full);
  q.y-=(f?.0068:.0083)*(s<0?.76:1)*s;
  q.x+=side*.0021*s;
  q.z-=.0011*s
 }
 if(p.chin){
  // The chin pad follows the lower jaw while the lower lip is fixed.
  const pad=hill(d,f?73:70,f?101:108,143)*(1-ramp(x,5,f?43:46));
  const s=p.chin*pad*ramp(z,f?23:14,f?78:63)*
   (1-.17*Math.abs(p.faceShape)-.10*p.full);
  q.z+=(f?.0077:.0090)*s;
  q.y-=.0032*s;
  q.x-=side*.0016*s*ramp(x,0,18)
 }
 if(p.cheekbones&&d<78){
  // Accentuate the zygomatic arch and ease into the hollow under it.
  // Keep the lid and the mouth corner stable.
  const band=hill(x,12,f?49:43,f?84:76)*ramp(z,f?38:2,f?76:44);
  const arch=hill(d,f?13:11,f?36:33,f?68:67);
  const inset=hill(d,41,62,77)*ramp(x,29,52)*Math.max(0,p.cheekbones);
  const s=p.cheekbones*band*(1-.22*Math.abs(p.cheeks)-.12*p.full)*(p.cheekbones<0?.76:1);
  q.y+=.0021*arch*s;
  q.x+=side*(.0039*arch-.0009*inset)*s;
  q.z+=(.0043*arch-.0008*inset)*s
 }
}
// Face is one surface with the original beard, ear accessories and hair.
// Shape the lower face using the eye line and nose tip of each bind pose.
// Keep the brow, eyes, lip corners and temple attachments in place.
function lowerFace(q,p,x,y,z){
 const f=p.female,side=x<0?-1:1,ax=Math.abs(x)*1000,depth=z*1000;
 const d=(f?1551:1660)-1000*y;
 if(p.detail730)sculpt730(q,p,side,ax,d,depth);
 if(p.orbit)sculptEyes731(q,p,side,ax,d,depth);
 if(p.auricle)shapeEar733(q,f,p.auricle,side,ax,y*1000,depth);
 if(d< -52||d>148||ax>113||depth< -54)return;
 // Preserve the painted features as complete patches. Spacing translates
 // each eye with its lid, and brow height stops below the hairline.
 if(p.eyes){
  const sideMask=ramp(ax,3,f?20:18)*(1-ramp(ax,f?48:46,f?67:63));
  const upper=ramp(d,f?-28:-20,f?-12:-9)*(1-ramp(d,f?12:10,f?32:29));
  const field=ramp(depth,f?57:29,f?83:57)*(1-ramp(depth,f?90:78,f?99:91));
  q.x+=side*(f?.0028:.0026)*p.eyes*upper*sideMask*field;
 }
 if(p.eyebrows){
  const h=ramp(d,f?-49:-39,f?-33:-26)*(1-ramp(d,f?-24:-17,f?-9:-6));
  const band=ramp(ax,3,15)*(1-ramp(ax,48,f?66:63));
  const slope=f?.40*Math.max(0,ax-19):0;
  const surface=ramp(depth,f?59:39,f?86:60)*(1-ramp(depth+slope,f?102:80,f?109:89));
  q.y+=.0029*p.eyebrows*h*band*surface;
 }
 if(p.lips){
  const edge=ramp(ax,0,23)*(1-ramp(ax,29,53));
  const region=hill(d,42,f?66:64,87)*ramp(depth,f?52:39,f?83:63);
  q.x+=side*.0032*edge*region*p.lips
 }
 if(p.ears){
  const near=ramp(ax,f?70:66,f?85:82)*hill(d,f?3:1,f?22:29,f?42:57)*(1-ramp(ax,f?88:90,f?97:106));
  const zBand=f?hill(depth,-10,2,18):hill(depth,-40,-17,4);
  q.x+=side*.0031*p.ears*near*zBand
 }

 if(d<8||d>148||ax>80||depth< -22)return;
 const mask=ramp(depth,f?-5:-18,f?36:26)*(1-ramp(ax,f?40:47,f?64:71));
 const sideFace=ramp(ax,4,42);
 // Maintain lip width as jaw and cheek volume change. Share the
 // deformation budget for the three controls at extreme combinations.
 const lip=hill(d,33,63,92)*(1-ramp(ax,15,47));
 const scale=(1-.23*ramp(Math.abs(p.faceShape)+Math.abs(p.jaw)+Math.abs(p.cheeks),1.05,3))*
  (1-.23*p.full-.09*p.lean-.08*p.strong);
 const local=mask*scale*(1-.90*lip);
 if(p.faceShape){
  const s=p.faceShape*mask*scale;
  const chin=hill(d,48,f?103:114,148);
  const taper=hill(d,11,58,119)*sideFace;
  q.y-=(f?.0077:.0084)*chin*s;
  q.x-=side*.0024*taper*s*(1-.86*lip);
  q.z+=.0011*chin*s
 }
 if(p.jaw){
  const s=local*p.jaw;
  const angle=hill(d,40,f?84:90,127);
  const edge=ramp(ax,11,41);
  q.x+=side*(f?.0060:.0068)*angle*edge*s;
  q.z+=.0022*hill(d,64,f?95:106,133)*(1-ramp(ax,10,42))*s
 }
 if(p.cheeks){
  const s=p.cheeks*hill(d,11,37,71)*local*sideFace;
  q.x+=side*.0044*s;
  q.y+=.0009*s;
  q.z+=(f?.0049:.0046)*s
 }
 if(p.nose){
  const width=1-ramp(ax,6,25);
  const bridge=ramp(depth,f?89:66,f?108:88);
  const s=width*hill(d,10,f?34:35,53)*bridge*p.nose;
  q.z+=(f?.0045:.0054)*s;
  q.x+=.15*x*s
 }
}

function anatomy(q,p,x,y,z){
 if(p.inseam){
  // Bring the inside of the wide trouser cuff in along its local axis
  // while leaving the shoes and outside silhouette in place.
  const side=Math.sign(x),ax=Math.abs(x),across=ax+.096*y;
  const cloth=(1-ramp(across,.086,.185))*ramp(y,.153,.173)*ramp(ax,0,.019);
  const seam=(.043-.016*ramp(y,.26,.58))*(1-ramp(y,.646,.807));
  q.x=x+side*cloth*seam;q.y=y;q.z=z;return
 }
 if(y<.238||y>1.65||p.female&&!p.faceActive&&y>=1.548){
  q.x=x;q.y=y;q.z=z;
  if(p.faceActive&&y>1.65)lowerFace(q,p,x,y,z);
  return
 }
 const f=p.female,ax=Math.abs(x),side=x<0?-1:1;
 let dx=0,dy=0,dz=0;
 if(y<.985){
  // Shape the outside seam of each trouser leg more than the inseam.
  // Preserve the hem, shoe fit and room for the opposing leg in stride.
  const seat=ramp(y,.60,f?.933:.926),bend=f?.542:.508;
  const axis=(f?.182:.187)-.096*y;
  const z0=-.062+.044*ramp(y,.26,.59);
  const calf=hill(y,.238,bend-.131,bend+.022),quad=hill(y,bend-.043,.688,.874);
  const taper=ramp(y,.238,bend-.089);
  const width=Math.max(p.leg,-.092-.153*ramp(y,bend-.092,.708))*(.61+.25*calf+.30*quad)+p.strong*(.041*calf+.062*quad);
  const u=ax-axis;
  const seam=.40+.60*ramp(u,-.078,.029);
  const legX=(u*width*seam+.012*Math.max(p.leg,-.092-.153*ramp(y,bend-.092,.708)))*ramp(ax,.001,.056)*taper;
  const legZ=(width*(z-z0)+p.strong*(.008*quad-.007*calf))*taper;
  const sideHip=ax*p.hip*(.934+.11*ramp(z,-.104,.038));
  const back=1-ramp(z,-.102,.038);
  const seatZ=(z+.027)*p.hip*(.68+.51*back)-.012*p.h*back;
  dx=mix(legX,sideHip,seat);
  dz=mix(legZ,seatZ,seat)
 }
 if(y>.848&&y<(f?1.475:1.567)){
  // The side, front and back respond independently. In front, the upper
  // chest and lower abdomen have separate peaks. On the back the scapula
  // and waist transition gradually into the existing clothing.
  const y0=f?.876:.859,ym=f?1.085:1.068,yc=f?1.243:1.269,ys=f?1.36:1.408;
  const mid=ramp(y,y0,ym),rib=ramp(y,ym,yc),shoulder=ramp(y,yc,ys);
  const neck=ramp(y,ys,f?1.467:1.556);
  const belt=mix(p.hip,p.waist,mid);
  const sideChest=mix(belt,p.chest,rib);
  const sideWidth=mix(sideChest,p.shoulder,shoulder);
  const front=ramp(z,-.046,.067),back=1-ramp(z,-.102,.038);
  const belly=hill(y,y0-.087,ym-.025,yc+.022);
  const pec=hill(y,ym+.018,yc+.031,ys+.084);
  const backZ=(z+.027)*p.hip*(.68+.51*back)-.012*p.h*back;
  const waistZ=(z+.029)*p.waist*(.71+.25*front);
  const chestZ=(z+.031)*p.chest*(.80+.36*front);
  const torsoZ=mix(mix(mix(backZ,waistZ,mid),chestZ,rib),(z+.032)*p.shoulder,shoulder);
  const center=1-.43*ramp(ax,.04,.165);
  const stomach=.031*p.full-.008*p.lean+.011*p.soft-.004*p.strong+.012*p.w;
  const chest=.012*p.strong+.009*p.c+.005*p.bulk;
  const trunkX=ax*(sideWidth+.03*p.strong*hill(y,ym,1.31,ys+.084))*(1-neck);
  const trunkY=(.012*p.strong+.005*p.bulk)*shoulder*(1-neck);
  const trunkZ=(torsoZ+front*center*(belly*stomach+pec*chest)-back*pec*.009*p.strong)*(1-neck);
  const t=ramp(y,.848,.973);
  dx=mix(dx,trunkX,t);dy=trunkY;dz=mix(dz,trunkZ,t)
 }
 // A local change in projection through the back of the seat. Taper into
 // the upper thigh and the waist, keeping the centre seam and outer hips.
 // The fitted layers use this same bind-space field and normal derivative.
 if(p.glutes&&y>.603&&y<1.143&&z<-.004&&ax<.25){
  const arc=hill(y,.603,f?.864:.868,1.143);
  const outer=1-ramp(ax,.078,.245);
  const rear=ramp(-z,.004,.146);
  const rise=.82+.18*hill(ax,.002,f?.074:.068,.166);
  const g=p.glutes*arc*outer*rear;
  const fullness=1+.13*p.hip+.06*p.leg;
  dz-=g*rise*fullness*(g>0?(f?.031:.030):.018);
  dy+=g*.006*hill(y,.695,.824,1.003);
  dx+=g*.006*hill(ax,.014,.114,.222)
 }
 // Face and neck. Keep the brow, eyes, mouth and hairlines invariant.
 const jaw=f?1.468:1.574;
 if(y>jaw-.152&&y<jaw+.080){
  const neck=hill(y,jaw-.152,jaw-.059,jaw+.004)*(1-ramp(ax,.064,.102))*(1-ramp(-z,.060,.117));
  const cheeks=hill(y,jaw-.047,jaw+.012,jaw+.069)*ramp(z,f?-.034:-.051,.039)*(1-ramp(ax,.074,.111));
  const chin=hill(y,jaw-.072,jaw-.026,jaw+.008)*ramp(z,.028,.076);
  dx+=ax*(neck*p.neck+cheeks*(.145*p.full-.092*p.lean+.058*p.strong)*ramp(ax,.011,.052));
  dy-=chin*(.004*p.full+.002*p.soft);
  dz+=(z+.018)*neck*p.neck+cheeks*ramp(ax,.019,.051)*(.004*p.full-.002*p.lean)+chin*(.003*p.strong+.002*p.full)
 }
 if(y>.748&&y<(f?1.44:1.52)){
  const edge=f?.148+.46*Math.max(0,1.19-y)-.189*Math.max(0,y-1.19):.218+.56*Math.max(0,1.16-y)-.248*Math.max(0,y-1.16);
  const band=(f?.041:.049)+.03*ramp(y,1.10,1.35);
  const mask=ramp(ax,edge-band,edge+band)*ramp(y,.748,.814)*(1-ramp(y,f?1.351:1.428,f?1.44:1.52));
  if(mask){
   sleeve(q,p,ax,y,z);
   dx=mix(dx,q.x,mask);dy=mix(dy,q.y,mask);dz=mix(dz,q.z,mask)
  }
 }
 q.x=x+side*dx;q.y=y+dy;q.z=z+dz;
 if(p.faceActive&&y>1.40)lowerFace(q,p,x,y,z)
}

// Profiles describe construction, independent of the print or catalog ID.
// The bind shape already includes the tailor's ease. Keep a small outer
// allowance and transfer the seat displacement down loose panels.
function profileFor(mesh,row,bottom){
 if(mesh.name==='Calves703'||mesh.name==='SleeveSkin')return null;
 if(!bottom)return 'fitted';
 const kind=row?.parts36?.bottom||mesh.userData.item34?.cut||row?.cut||'';
 if(/skirt|dress/.test(kind)||/skirt|dress/.test(mesh.name))return 'flared-skirt';
 if(mesh.userData.item34?.swim||/bikini|onepiece|leggings/.test(row?.shape36))return 'fitted';
 return 'relaxed-hang'
}
function deformBodyPoint(q,p,x,y,z,profile){
 if(!p.neutral)anatomy(q,p,x,y,z);
 else {q.x=x;q.y=y;q.z=z}
 if(!profile)return;
 const ax=Math.abs(x),side=x<0?-1:1;
 const rise=ramp(y,.261,.58);
 const skirt=profile==='flared-skirt',loose=profile==='relaxed-hang';
 // Keep the complete lining and bottom edge on the same profile, even
 // below the ankle cutoff for anatomy. Never inherit negative leg taper.
 if(skirt&&y<.914){
  const t=1-ramp(y,.681,.914),flare=.049+.072*(1-ramp(y,.18,.81));
  const back=1-ramp(z,-.128,-.01);
  const center=p.female?-.015:-.032;
  const wide=1+.94*p.hip+flare;
  const deep=1+.93*p.hip+flare+back*(.086*p.h+.192*p.glutes);
  q.x=mix(q.x,x*wide,t);q.z=mix(q.z,center+(z-center)*deep,t);
  q.y=mix(q.y,y,t)
 }
 if(loose&&y<.913){
  const rear=1-ramp(z,-.09,-.008),outer=ramp(ax,.07,.171);
  const carry=(1-ramp(y,.686,.913))*rise;
  const width=(p.female?.173:.163)*p.hip+.006;
  const back=.139*p.hip+.012*p.h+.030*p.glutes+.030;
  q.x+=side*carry*outer*Math.max(0,width-side*(q.x-x));
  q.z-=carry*rear*Math.max(0,back+q.z-z);
  q.z+=carry*ramp(z,.003,.085)*Math.max(0,.084*p.hip+.004-(q.z-z));
  // The rig rotates the legs inward from bind to standing. Offset
  // the inner panels by that convergence without moving the rise.
  const seam=(1-ramp(y,.585,.765))*ramp(y,.43,.572);
  const inside=seam*(1-ramp(ax,.03,.09))*ramp(ax,0,.009);
  q.x+=side*inside*Math.max(0,.046-side*q.x)
 }
 if(y<=.238)return;
 const allowance=.0024*rise*(1-ramp(y,1.411,1.542));
 const legMix=skirt?0:1-ramp(y,.732,.882),dx=ax-legMix*(.187-.096*y);
 const dz=z+.028-.010*legMix,k=allowance/Math.sqrt(dx*dx+dz*dz+.0003);
 const sleeveMask=ramp(ax,p.female?.15:.21,p.female?.19:.253)*ramp(y,.8,.99);
 q.x+=side*dx*k*(1-sleeveMask)*mix(ramp(ax,0,.006),ramp(ax,.021,.082),legMix);
 q.z+=dz*k*(1-sleeveMask)
}
// Reuse the visible index set. A covered actor can retain a full GLB
// position buffer while only a fraction of its triangles are drawable.
const visible=new WeakMap();
function activeOffsets(g){
 const I=g.index;
 if(!I)return null;
 if(!visible.has(I)){
  const mask=new Uint8Array(g.attributes.position.count),used=[];
  for(const n of I.array)mask[n]=1;
  for(let i=0;i<mask.length;i++)if(mask[i])used.push(i*3);
  visible.set(I,new Uint32Array(used))
 }
 return visible.get(I)
}
// Derive normals from the differential of each fitted local patch. This
// preserves authored seams, the UV topology and the tangents of the fabric.
function resculpt(src,g,p,wear,hand,profile,drag=false){
 const A=src.attributes,B=g.attributes,X=A.position.array,Y=B.position.array;
 const N=A.normal?.array,M=B.normal?.array,T=A.tangent?.array,U=B.tangent?.array;
 const v={x:0,y:0,z:0},u={...v},w={...v},eps=.00012;
 Y.set(X);if(!drag){if(M)M.set(N);if(U)U.set(T)}
 if(!drag&&hand?.arm&&B.color){
  B.color.array.set(A.color.array);B.color.needsUpdate=true
 }
 function shape(out,x,y,z){
  if(hand&&y>.687&&y<1.122&&Math.abs(x)>(p.female?.267:.339)&&handSection(out,x,y,z,p.female,hand)){
   deformBodyPoint(out,p,out.x,out.y,out.z,profile)
  }else deformBodyPoint(out,p,x,y,z,profile)
 }
 const offsets=activeOffsets(src),count=offsets?.length??X.length/3;
 // The scan-to-palm correction is independent of all body measurements.
 // Keep the corrected bind points for subsequent input frames only.
 const prep=hand&&drag?(hand.bind??=new Float64Array(X.length)):null;
 const seed=prep&&!hand.seeded;
 if(seed)hand.seeded=true;
 if(!p.neutral||hand||profile)for(let k=0;k<count;k++){
  const i=offsets?offsets[k]:k*3,j=i/3*4;
  const x=X[i],y=X[i+1],z=X[i+2];
  if(p.inseam?y<=.153||y>=.807:y<=.238||y>=(p.forehead?1.756:p.faceActive?1.720:p.female?1.548:1.65))continue;
  if(prep&&y>.687&&y<1.122&&Math.abs(x)>(p.female?.267:.339)){
   if(seed){
    v.x=x;v.y=y;v.z=z;
    handSection(v,x,y,z,p.female,hand);
    prep[i]=v.x;prep[i+1]=v.y;prep[i+2]=v.z
   }
   deformBodyPoint(v,p,prep[i],prep[i+1],prep[i+2],profile)
  }else shape(v,x,y,z);
  if(v.x===x&&v.y===y&&v.z===z)continue;
  Y[i]=v.x;Y[i+1]=v.y;Y[i+2]=v.z;
  if(!N||drag)continue;
  const a=N[i],b=N[i+1],c=N[i+2];
  let tx,ty,tz;
  // UV splits carry independent tangents. A reshaped patch must
  // orthogonalize them against the welded normal before transporting
  // the normal, or a printed seam becomes a lighting discontinuity.
  if(T){
   const dot=a*T[j]+b*T[j+1]+c*T[j+2];
   tx=T[j]-a*dot;ty=T[j+1]-b*dot;tz=T[j+2]-c*dot
  }
  if(!T||tx*tx+ty*ty+tz*tz<.0001){
   if(Math.abs(a)<.78){tx=0;ty=c;tz=-b}
   else {tx=-c;ty=0;tz=a}
  }
  shape(u,x+eps*tx,y+eps*ty,z+eps*tz);
  shape(w,x+eps*(b*tz-c*ty),y+eps*(c*tx-a*tz),z+eps*(a*ty-b*tx));
  const ax=u.x-v.x,ay=u.y-v.y,az=u.z-v.z,bx=w.x-v.x,by=w.y-v.y,bz=w.z-v.z;
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  const f=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
  if(Number.isFinite(f)){M[i]=nx*f;M[i+1]=ny*f;M[i+2]=nz*f}
  if(T){const r=1/Math.sqrt(ax*ax+ay*ay+az*az);if(Number.isFinite(r)){U[j]=ax*r;U[j+1]=ay*r;U[j+2]=az*r}}
  if(hand&&y>.815&&y<1.113&&Math.abs(x)>(p.female?.267:.339))wristFinish(g,p,hand,i,j)
 }
 for(const k of ['position','normal','tangent']){
  if(!B[k]||drag&&k!=='position')continue;
  B[k].needsUpdate=true;
  if(!wear||g===wear||wear.attributes[k]===B[k])continue;
  // Live equipped editor. Preserve every split edge at the trouser cuff.
  const dst=wear.attributes[k],n=B[k].itemSize;
  if(!dst||dst.count<B[k].count)continue;
  for(let i=0,j=0;i<X.length;i+=3,j+=n){
   if(X[i+1]<=.238||X[i+1]>=1.756)continue;
   for(let s=0;s<n;s++)dst.array[j+s]=B[k].array[j+s]
  }
  dst.needsUpdate=true
 }
 g.boundingBox=g.boundingSphere=null;
 if(wear)wear.boundingBox=wear.boundingSphere=null
}
// Called once on the source asset before it is shared or fitted.
export function drape708(geometry){
 resculpt(geometry,geometry,{inseam:true})
}
export function garmentBase(src,attrs){return own(src,attrs)}
export function releaseGarment(src,g){release(src,g)}
function own(src,attrs=['position','normal','tangent']){
 const g=new src.constructor();
 g.setIndex(src.index);
 for(const [name,attr] of Object.entries(src.attributes))g.setAttribute(name,
  attrs.includes(name)?attr.clone():attr);
 for(const {start,count,materialIndex} of src.groups)g.addGroup(start,count,materialIndex);
 g.setDrawRange(src.drawRange.start,src.drawRange.count);
 return g
}
function release(src,g){
 if(g.index===src.index)g.setIndex(null);
 for(const [name,attr] of Object.entries(src.attributes))if(g.attributes[name]===attr)g.deleteAttribute(name);
 g.dispose()
}
// Cache the clearance by skeleton, including for a live editor preview.
// Width comes from the fitted trouser seam, thigh and hand, in metres.
const resting710=new WeakMap();
let helpers710;
function handClearance710(bone,p){
 if(!bone)return;
 const hip=(p.female?.202:.187)*p.hip;
 const seam=.083*p.leg+.052*p.hip+.004*p.strong;
 const width=Math.max(hip,seam,p.chest*.09)+.04*p.hand+.012*p.strong+.032*Math.max(0,p.arm)+.009*Math.max(0,-p.s);
 resting710.set(bone,width+.002)
}
export function fitBody(man,body,spec,{mutable=false,garment=false,stockWrist108=null}={}){
 const src=man.geometry;
 let p=fields(body,spec),entry,variants,active=true;
 const frames=handFrames(man.skeleton),stock={frames,stock:true,long:stockWrist108};
 const key=p.key+'/'+(+!!stockWrist108?.[0]+2*!!stockWrist108?.[1]);
 if(!garment){
  if(mutable){entry={g:own(src),users:0}}
  else {
   variants=variantsBySource.get(src);
   if(!variants){variants=new Map();variantsBySource.set(src,variants)}
   entry=variants.get(key);
   if(!entry){entry={g:own(src),users:0};variants.set(key,entry)}
  }
  if(!entry.users++){
   bandWeights(entry.g,stock);
   resculpt(src,entry.g,p,null,stock)
  }
  man.geometry=entry.g;
  man.boundingBox=man.boundingSphere=null
 }
 const hips=man.skeleton?.getBoneByName?.('Hips');
 handClearance710(hips,p);
 const state={src,version:0,map(q,profile){deformBodyPoint(q,p,q.x,q.y,q.z,profile)}};
 if(entry||garment)stateByMesh.set(man,state);
 const stack=[];
 state.surface=source=>{
  const layer=stack.find(o=>o.src===source);
  return (layer?.dst||(source===src&&entry?.g))?.attributes.position
 };
 function dress(meshes,shell,bottoms,row){
  if(!garment)return;
  state.shell=shell;
  for(const mesh of meshes){
   const src=mesh.geometry;
   const hand=mesh===man?(src.attributes.cuffPigment?{frames,long:src.userData.fullWrist108}:stock):
    mesh.name==='SleeveSkin'?{frames,arm:true}:null;
   const profile=mesh===man?null:profileFor(mesh,row,bottoms?.includes(mesh));
   if(!mutable&&p.neutral&&!hand&&!profile)continue;
   const dst=own(src,hand?.arm?['position','normal','tangent','color']:undefined);
   dst.morphTargetsRelative=src.morphTargetsRelative;
   dst.morphAttributes=src.morphAttributes;
   if(hand)bandWeights(dst,stock);
   stack.push({mesh,src,dst,hand,profile});
   mesh.geometry=dst;
   resculpt(src,dst,p,null,hand,profile);
   mesh.boundingSphere=mesh.boundingBox=null
  }
 }
 function undress(){
  for(const {mesh,src,dst} of stack){
   mesh.geometry=src;
   dst.morphAttributes={};
   release(src,dst)
  }
  stack.length=0
 }
 let pending=false;
 function set(next,drag=false){
  if(!active||!mutable)return false;
  const prior=p;p=fields(body,next);handClearance710(hips,p);
  if(prior.key===p.key&&(!pending||drag))return true;
  pending=drag;state.drag=drag;state.face=p.faceActive||prior.faceActive;
  if(garment){
   for(const {mesh,src,dst,hand,profile}of stack){
    resculpt(src,dst,p,null,hand,profile,drag);mesh.boundingSphere=mesh.boundingBox=null
   }
  }else resculpt(src,entry.g,p,man.geometry,stock,null,drag);
  state.version++;
  man.boundingBox=man.boundingSphere=null;
  return true
 }
 function dispose(){
  if(!active)return;
  active=false;
  if(hips)resting710.delete(hips);
  undress();stateByMesh.delete(man);
  if(!entry)return;
  if(man.geometry===entry.g){man.geometry=src;man.boundingBox=man.boundingSphere=null}
  if(--entry.users)return;
  variants?.delete(key);
  release(src,entry.g)
 }
 return {get scale(){return p.scale},get armOffset(){return p.armOffset},set,dress,undress,dispose}
}
export const buildState=man=>stateByMesh.get(man);

// Distant webbing is bound to Spine01 instead of sampled every frame.
// Move its endpoints through the same sculpt as the jacket. Keep hard
// equipment rigid and follow the surface only at the cargo anchor.
export function fitWebbing(man,web,cargo,clips,body){
 const state=buildState(man);
 if(!state)return;
 const origin=cargo.position.clone(),q=origin.clone();
 const leather=body==='female'?-.145:-.174;
 const points=Object.values(clips).map(c=>[c,c.position.clone()]);
 const runs=[];
 web.traverse(o=>{
  const attr=o.geometry?.attributes.position;
  if(attr)runs.push([attr,attr.array.slice(),o.geometry])
 });
 let version=-1;
 return function refit(){
  if(version===state.version)return;
  version=state.version;
  q.copy(origin);q.z=leather;state.map(q);
  cargo.position.set(q.x,q.y,q.z+origin.z-leather);
  for(const [clip,rest]of points)state.map(clip.position.copy(rest));
  for(const [attr,raw,g] of runs){
   for(let i=0;i<attr.count;i++){
    state.map(q.fromArray(raw,i*3));
    attr.setXYZ(i,q.x,q.y,q.z)
   }
   attr.needsUpdate=true;g.boundingBox=g.boundingSphere=null
  }
 }
}

// A shoulder translation must not separate the two palms during a clap.
// Solve in the clavicle frame, keeping the authored wrist orientation,
// elbow bend plane, finger animation and hand-contact timing.
const solvers=new WeakMap();
function clapSolver(T,bones){
 const u=new T.Vector3(),l=u.clone(),target=u.clone(),bend=u.clone(),lower=u.clone();
 const q=new T.Quaternion(),elbow=q.clone(),hand=q.clone(),upper=q.clone();
 const chains=['Left','Right'].map(side=>[bones[side+'Arm'],bones[side+'ForeArm'],bones[side+'Hand']]);
 return (arms,amount)=>{
  for(let j=0;j<2;j++){
   const [a,b,c]=chains[j];
   upper.copy(a.quaternion);elbow.multiplyQuaternions(upper,b.quaternion);hand.multiplyQuaternions(elbow,c.quaternion);
   u.copy(b.position).applyQuaternion(upper);l.copy(c.position).applyQuaternion(elbow);
   target.addVectors(u,l).addScaledVector(arms[j][1],-amount);
   const A=u.length(),B=l.length(),d=clamp(target.length(),Math.abs(A-B)+.0001,A+B-.0001);
   target.normalize();
   const along=(A*A-B*B+d*d)/(2*d);
   bend.copy(u).addScaledVector(target,-u.dot(target));
   if(bend.lengthSq()<1e-12)continue;
   bend.setLength(Math.sqrt(Math.max(0,A*A-along*along))).addScaledVector(target,along);
   lower.copy(target).multiplyScalar(d).sub(bend);
   a.quaternion.premultiply(q.setFromUnitVectors(u.normalize(),bend.normalize()));
   elbow.premultiply(q.setFromUnitVectors(l.normalize(),lower.normalize()));
   b.quaternion.copy(a.quaternion).invert().multiply(elbow);
   c.quaternion.copy(elbow).invert().multiply(hand)
  }
 }
}
export function poseBuild(T,bones,arms,amount,action,p,standingMix=0){
 const weight=action==='idle'||action==='jump'?1:
  action==='jumpWalk'||action==='jumpRun'?1-.35*ramp(p,.96,1):standingMix;
 const stride=action==='walk'||action==='run';
 if(weight>0||stride){
  const clearance=resting710.get(bones.Hips);
  if(clearance!=null){
   const spacing=arms[0][1].length();
   const gap=clearance-spacing*amount;
   // Only custom shapes can exceed this reserve. All seven presets
   // retain their original shoulder placement during normal strides.
   const extra=gap*weight+(stride?Math.max(0,gap-.012)*(1-weight):0);
   if(extra>.00001){
    // Open the shoulder angle just enough to clear the fitted hips, keeping
    // both bone lengths, shoulder width and the elbow's relaxed bend.
    const {v,dir,axis,q}=helpers710??={v:new T.Vector3(),dir:new T.Vector3(),axis:new T.Vector3(),q:new T.Quaternion()};
    for(const [a,side] of arms){
     const left=a===bones.LeftArm,b=left?bones.LeftForeArm:bones.RightForeArm;
     const h=left?bones.LeftHand:bones.RightHand;
     v.copy(h.position).applyQuaternion(b.quaternion).add(b.position).applyQuaternion(a.quaternion);
     dir.copy(side).normalize();
     axis.crossVectors(v,dir);
     const radius=axis.length();
     if(radius>.18)a.quaternion.premultiply(q.setFromAxisAngle(axis.normalize(),Math.min(.17,extra/radius)))
    }
   }
  }
 }
 if(!amount)return;
 if(action==='clap'){
  let solve=solvers.get(bones);
  if(!solve){solve=clapSolver(T,bones);solvers.set(bones,solve)}
  const hold=ramp(p,0,.115)*(1-ramp(p,.855,1));
  solve(arms,amount*hold)
 }
 for(const [bone,axis] of arms)bone.position.addScaledVector(axis,amount)
}
