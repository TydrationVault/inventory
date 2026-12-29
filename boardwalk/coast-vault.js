// A bank vault on a four-tier apron. The bearing centre faces the
// walkway and stays fixed when the featured player or camera changes.
import * as T from './three.js?v=18a1fb25';
const tau=2*Math.PI,both=[-1,1],cos=Math.cos,sin=Math.sin;
const navy='paint:#132f52',blue='paint:#245d79',dark='metal:#182739',steel='metal:#708da0',
 rim='metal:#d4e7e3',gold='metal:#ffc357',honey='metal:#f1923c',bronze='metal:#995728',
 aqua='glass:#65faff',pink='glass:#fc56c1',light='glow:#ffe7a6';
export const axis=2.514;
function circle(b,x,y,z,h,r,R,m,n=44){
 b.tube(x,y,z,x,y,z+h,r,R,m,n)
}
function bolt(p){
 circle(p,0,0,0,.045,.055,.054,dark,6);
 circle(p,0,0,.045,.018,.041,.038,rim,6);
 p.box(0,0,.064,.054,.009,.006,steel)
}
function footing(b){
 const side=3.68,depth=3.61;
 const point=(a,r,y)=>[r*side*sin(a),y,-1.54+r*depth*cos(a)];
 // Separate risers, bronze nosings and striped stone treads. The outer
 // semicircle matches the stage solid used by movement and the camera.
 for(let j=0;j<4;j++){
  const r=1-j*.064,y=j*.18;
  for(let i=0;i<48;i++){
   const a=(i/48-.5)*Math.PI,c=a+Math.PI/48;
   const wall=(Y,H,R,S,m)=>b.quad(point(a,R,y+Y),point(c,R,y+Y),point(c,S,y+H),point(a,S,y+H),m);
   wall(.002,.128,r,r,j%2?navy:blue);
   wall(.126,.156,r,r-.003,gold);
   wall(.156,.18,r-.003,r-.013,bronze);
   wall(.18,.18,r-.013,j<3?r-.067:.013,i%2?'stone:#87a7a9':'stone:#9bb9bc');
   if(!(i%2)&&j%2){
    const m=(a+c)/2;
    b.repeat('Vault • riser lights',...point(m,r,.074+y),m,p=>{
     circle(p,0,0,-.067,.112,.042,.04,gold,7);
     circle(p,0,0,.046,.018,.029,.029,light,7)
    })
   }
  }
  b.box(0,y+.092,-1.575,r*7.334,.183,.071,dark)
 }
 b.box(0,.359,-1.644,6.94,.714,.097,navy)
}
// Open sky between two swept induction rails. No lintel crosses
// the safe's drop path. The full front edge stays behind the screen,
// even when its far edge swings toward the rail at an oblique angle.
// A closed, bevelled shell faces the horizon. The inset dial is on
// the seaward face and the opening case remains free to descend.
function seawall688(b){
 const edge='metal:#254065',seam='glow:#18c9ff';
 const outline=[[0,.65],[2.48,.65],[2.78,1.56],[2.78,3.79],[2.32,4.42],[1.67,4.64],[0,4.64]];
 for(const side of both){
  const pt=(i,z)=>[outline[i][0]*side,outline[i][1],z];
  for(let i=0;i<outline.length-1;i++){
   for(const z of [-1.62,-1.38])b.tri([side*.82,2.59,z],pt(i,z),pt(i+1,z),i%2?navy:dark);
   b.quad(pt(i,-1.62),pt(i+1,-1.62),pt(i+1,-1.38),pt(i,-1.38),edge);
   if(i>0)b.tube(...pt(i,-1.632),...pt(i+1,-1.632),.034,.034,gold,7)
  }
  b.tri([side*.82,2.59,-1.62],pt(6,-1.62),pt(0,-1.62),dark);
  b.tri([side*.82,2.59,-1.38],pt(6,-1.38),pt(0,-1.38),navy);
  for(const [y,len] of [[2.13,.52],[2.38,.72],[2.63,.89],[2.88,.72],[3.13,.52]]){
   const x=side*(1.53+len*.5);
   b.box(x,y,-1.648,len,.163,.056,edge);
   b.box(x,y,-1.681,len-.06,.052,.034,seam)
  }
  for(const y of [1.59,3.80])b.box(side*1.874,y,-1.23,1.543,.135,.48,edge)
 }
 for(const [z,r,m] of [[-1.70,1.406,edge],[-1.738,1.307,gold],[-1.782,1.24,dark],[-1.82,1.074,blue],[-1.85,1.013,navy]])
  circle(b,0,2.63,z,.086,r,r,m,48);
 b.torus(0,2.63,-1.867,1.089,.038,seam,0,0,0,48);
 for(let i=0;i<16;i++){
  const a=i*tau/16;
  circle(b,1.174*sin(a),2.63+1.174*cos(a),-1.818,.067,.036,.041,i%4?gold:seam,6)
 }
 circle(b,0,2.83,-1.892,.058,.358,.35,gold,32);
 b.quad([-.163,2.65,-1.881],[.163,2.65,-1.881],[.307,2.04,-1.881],[-.307,2.04,-1.881],gold)
}
function gate(b,personal){
 if(!personal)seawall688(b);
 const ion='glow:#29ceff',goldRay='glow:#ffbd32',alloy='metal:#3a586c',black='metal:#0a1c35';
 const lane=(p,q,r,R,m)=>b.tube(...p,...q,r,R,m,8);
 for(const sign of both){
  const p=(x,y,z)=>[sign*x,y,z];
  const rail=(x,y,X,Y,z,r,R,m)=>lane(p(x,y,z),p(X,Y,z),r,R,m);
  const span=personal?2.55:2.80;
  const foot=personal?1.62:2.65;
  // The first two links are splayed at the sill, the third cants
  // back up to the outer edge. Each light follows the metal fold.
  const points=[[foot,.69],[span,1.56],[span,3.89],[span-.395,4.53]];
  for(let j=0;j<3;j++){
   const [x,y]=points[j],[X,Y]=points[j+1];
   rail(x,y,X,Y,-.846,.137,.137,black);
   rail(x,y,X,Y,-.727,.075,.075,alloy);
   rail(x,y,X,Y,-.649,.036,.036,ion);
   rail(x+.156,y,X+.156,Y,-.804,.031,.031,goldRay)
  }
  for(const [x,y] of points){
   circle(b,sign*x,y,-.986,.328,.164,.164,black,8);
   circle(b,sign*x,y,-.658,.047,.114,.099,gold,8);
   circle(b,sign*x,y,-.611,.031,.055,.046,ion,8)
  }
  for(let i=0;i<5;i++){
   const y=1.87+i*.14;
   rail(span+.125,y,span+.32,y+.099,-.824,.028,.028,i===4?goldRay:ion)
  }
  b.box(sign*foot,.782,-.857,.56,.124,.554,black);
  b.box(sign*foot,.858,-.857,.472,.033,.455,goldRay)
 }
 b.box(0,.842,-.228,2.49,.224,1.67,black);
 b.box(0,.958,-.228,2.607,.055,1.737,gold);
 b.box(0,.839,.616,2.147,.052,.038,ion)
}
const pinX=1.178,lockRing='Vault • sliding deadbolts';
const gunmetal='metal:#424658',polished='metal:#fff8e5',enamel='metal:#252b3a';
const nickel='metal:#bdc5d1',blueSteel='metal:#70798e',glint='metal:#e2ebff';
// Rolled octagonal corner bevels. Build the real inner and outer returns
// separately so the open door reveals a chamber, never a painted surface.
function profile(b,x,y,layers){
 const points=([w,h,c,z])=>[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]].map(([u,v])=>[x+u,y+v,z]);
 let prev=points(layers[0]);
 for(const layer of layers.slice(1)){
  const next=points(layer);
  for(let j=0;j<8;j++){
   const k=(j+1)%8;
   b.quad(prev[j],prev[k],next[k],next[j],layer[4])
  }
  prev=next
 }
}
function housing(b){
 const W=1.393,H=1.519;
 profile(b,0,0,[[1.32,1.44,.211,-1.08],[W,H,.255,-.925,blueSteel],
  [W,H,.255,.316,gunmetal],[1.37,1.492,.238,.381,nickel],[1.319,1.442,.213,.422,polished],
  [1.17,1.342,.162,.422,steel],[1.123,1.289,.136,.391,bronze],
  [1.076,1.238,.118,.395,gold],[1.036,1.196,.085,.327,dark],
  [1.036,1.196,.085,-.973,enamel],[1.32,1.44,.211,-1.08,steel]]);
 b.box(0,0,-1.056,2.371,2.843,.071,navy);
 for(const s of both){
  for(let j=-1;j<=1;j++)b.box(j*.657,s*1.127,-.382,.508,.045,.962,steel);
  for(const k of both){
   b.repeat('Vault • case rivets',s*1.203,k*1.301,.42,0,bolt);
   b.box(s*1.036,k*.981,-.335,.057,.16,1.258,brassFinish);
  }
  for(const i of [-1,0,1]){
   const y=s*.689+i*.166;
   b.tube(pinX,y-.083,.577,pinX,y+.083,.577,.121,.121,i?nickel:gold,18)
  }
  b.box(pinX,s*.689,.472,.264,.492,.159,blueSteel);
  for(const y of [s*.689-.245,s*.689+.245])
   b.tube(pinX,y-.019,.577,pinX,y+.019,.577,.105,.105,polished,16)
 }
}
const brassFinish='metal:#d9a065';
function doorFace(b){
 const x=-pinX;
 profile(b,x,0,[[.98,1.16,.116,-.217],[1.066,1.234,.131,-.157,steel],
  [1.066,1.234,.131,.051,gunmetal],[1.037,1.202,.121,.101,nickel],
  [1.008,1.173,.109,.123,polished],[.956,1.122,.097,.123,brassFinish],
  [.927,1.091,.087,.097,dark],[.909,1.074,.072,.057,blueSteel]]);
 b.box(x,0,-.067,1.829,2.158,.253,gunmetal);
 b.box(x,0,-.21,1.929,2.27,.036,enamel);
 for(const s of both){
  b.box(x,s*1.042,.066,1.69,.021,.02,steel);
  b.box(x+s*.876,0,.068,.018,2.034,.02,steel);
  b.box(-.135,s*.689,.069,.292,.178,.174,steel);
  b.box(-.124,s*.689,.166,.234,.092,.027,polished);
  // Cut steel tracks and independent rectangular plungers inside the door.
  for(let i=0;i<4;i++){
   const y=(i-1.5)*.508;
   b.box(x+s*.782,y,-.24,.36,.148,.092,blueSteel);
   b.repeat(lockRing,x+s*1.025,y,-.049,0,p=>{
    p.tube(-.161,0,0,.161,0,0,.075,.075,nickel,12);
    for(const k of both)p.tube(k*.132,0,0,k*.17,0,0,.076,.07,polished,12)
   })
  }
  b.box(x+s*.458,0,-.242,.094,2.03,.088,nickel);
  b.tube(x+s*.251,0,-.3,x+s*.855,0,-.3,.058,.058,brassFinish,10)
 }
 for(let i=0;i<4;i++)circle(b,x,0,-.299-i*.018,.034,.44-i*.088,.427-i*.088,[steel,bronze,navy,gold][i],28);
 // Combination bezel above the lowered handwheel, as on the regular site safe.
 circle(b,x,.739,.053,.072,.253,.236,dark,40);
 b.torus(x,.739,.124,.212,.024,brassFinish,0,0,0,40);
 for(let i=0;i<32;i++){
  const a=tau*i/32;
  b.box(x+.177*sin(a),.739+.177*cos(a),.132,.009,i%4?.028:.052,.013,polished,0,0,-a)
 }
 circle(b,x,-.23,.057,.045,.262,.251,enamel,32);
 circle(b,x,-.23,.102,.054,.211,.171,nickel,32);
 circle(b,x,-.23,.156,.192,.132,.121,steel,24)
}
function dialFace(b){
 circle(b,0,0,0,.116,.146,.134,steel,36);
 circle(b,0,0,.116,.034,.134,.113,glint,32);
 circle(b,0,0,.15,.007,.11,.106,blueSteel,32);
 b.box(0,.082,.16,.019,.055,.016,polished)
}
function wheelFace(b){
 // The original website's 637,719 three-spoke wheel in open 3D, including
 // the hollow channel, raised satin rim, hub and solid rounded grip ends.
 for(let j=0;j<3;j++){
  const a=j*tau/3,dx=sin(a),dy=cos(a);
  b.tube(.089*dx,.089*dy,-.066,.548*dx,.548*dy,.021,.044,.071,nickel,20);
  b.tube(.159*dx,.159*dy,-.006,.521*dx,.521*dy,.086,.012,.017,polished,8);
  b.ball(.534*dx,.534*dy,.013,.073,.072,.075,steel,10)
 }
 for(const [z,r,d,m] of [[-.039,.548,.063,gunmetal],[.004,.553,.068,nickel],
  [.037,.586,.019,glint],[.056,.545,.021,polished],[.041,.49,.014,steel]])
  b.torus(0,0,z,r,d,m,0,0,0,56);
 circle(b,0,0,-.122,.184,.132,.149,blueSteel,32);
 circle(b,0,0,.062,.032,.149,.131,polished,36);
 circle(b,0,0,.094,.012,.129,.108,nickel,36);
 circle(b,0,0,.106,.02,.056,.051,steel,6)
}
function deadboltDrive(door){
 const pins=door.getObjectByName(lockRing),pose=new T.Group();
 let last=-1;
 const move=amount=>{
  if(amount===last)return;
  last=amount;
  for(let i=0;i<8;i++){
   pose.position.set(-pinX+(i<4?-1:1)*(1.025-.214*amount),((i%4)-1.5)*.508,-.049);
   pose.updateMatrix();pins.setMatrixAt(i,pose.matrix)
  }
  pins.instanceMatrix.needsUpdate=true
 };
 move(0);pins.computeBoundingSphere();return move
}
// A low-profile backlight behind the lock. The whole ring sits
// aft of the rear panel, leaving the working hinges unobstructed.
function chase(b){
 for(let i=0;i<60;i++){
  if(i%10===0)continue;
  const a=tau*i/60,t=a+tau*.014,r=1.83;
  b.tube(r*sin(a),r*cos(a),0,r*sin(t),r*cos(t),0,.028,.028,
    i%10===1?'glow:#ffc64b':'glow:#129dff',6)
 }
}
// Both public and personal pier openings use identical articulated hardware.
export function vaultLock(part,body,depth=.577){
 part('Vault • original case',housing,body);
 const door=part('Vault • laminated door',doorFace,body,pinX,0,depth);
 const wheel=part('Vault • capstan',wheelFace,door,-pinX,-.23,.385);
 const dial=part('Vault • combination dial',dialFace,door,-pinX,.739,.139);
 return {door,wheel,dial,retract:deadboltDrive(door)}
}
export function vaultMachine(kit,anchor,personal){
 const stage=new T.Group();stage.rotation.y=Math.PI;anchor.add(stage);
 stage.name=personal?'Private safe':'The Vault • bank';
 function part(name,make,parent,x=0,y=0,z=0){
  const p=anchor.position,b=kit.build(name,p.x,p.y,p.z);
  b.caster(false);make(b);
  const mesh=b.finish();parent.add(mesh);mesh.position.set(x,y,z);return mesh
 }
 part('Vault • stepped portal',b=>{
  if(personal){
   // Bring the private pedestal down to deck level. Its half-height
   // platform sits alongside the fixed tiers while preserving the sightline.
   for(const [y,h,r,R,m] of [[-.99,.155,2.12,2.14,navy],[-.835,.138,2.14,2.081,gold],
    [-.697,.49,2.074,1.894,blue],[-.207,.132,1.892,2.07,aqua],[-.075,.081,2.07,2.14,gold],
    [0,.667,2.14,1.917,navy]])b.tube(0,y,0,0,y+h,0,r,R,m,32);
   b.tube(0,.658,0,0,.736,0,1.988,1.941,gold,32)
  }else footing(b);
  gate(b,personal)
 },stage);
 const body=new T.Group();body.position.y=axis;stage.add(body);
 const lock=vaultLock(part,body);
 const halo=part('Vault • running lights',chase,stage,0,axis+.184,-1.24);
 return {stage,body,...lock,halo}
}
