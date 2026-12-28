import {shoreDepth} from './shore-depth20.js';
// Recovery launch, fixed navigation lights and the submerged expedition.
// All visible geometry is in the original waterline / deck frames.
import {coastalKit} from './coast-kit.js';
import {flags,houseboat} from './ocean-layout.js';
import {floatInstances} from './sea-motion.js';
import {launch,ripples} from './coast-boats.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1],{sin,cos}=Math;
const ink='paint:#132f46',blue='paint:#095c75',teal='paint:#18a29c',red='paint:#df3435',
 scarlet='paint:#fd5c36',rust='paint:#983b2e',white='paint:#fff6d6',grey='paint:#bbc9c5',
 yellow='paint:#ffca22',orange='paint:#ff7f24',gold='metal:#ffbf54',steel='metal:#b9ccda',
 brass='metal:#cf8d4f',iron='metal:#3c5567',tar='rubber:#192931',ash='metal:#72848a',
 pine='wood:#ecb676',teak='wood:#c17a4e',oak='wood:#995d3a',blackwood='wood:#583d39',
 glass='glass:#3c879d',salt='rope:#f1cf94',dark='rope:#233c50',lens='glow:#ffe88b',
 flag='fabric:#ff3737',linen='fabric:#fff6da';
const line=(b,p,q,r,m,n=6)=>b.tube(...p,...q,r,r,m,n);
const part=(root,name,x,y,z)=>coastalKit(root).build(name,x,y,z);

export function actionProgress(key,alias){
 const f=window.bwActionPose;
 if(!f||!(f.key===key||f.kind===key||alias&&(f.key===alias||f.kind===alias)))return 0;
 const v=Math.min(1,Math.max(0,Number(f.progress)||0));
 return v*v*(3-2*v)
}
function streamer(b,x,y,z,w,h){
 const p=(i,u)=>[x-w*i/8,y-h*u-.076*w*i/8,z+.093*w*sin(i*.953)];
 for(let i=0;i<8;i++){
  const j=i+1,a=i/8*.863,c=j/8*.863;
  for(const [l,r,t,d,m] of [[0,0,a,c,flag],[a,c,a+.137,c+.137,linen],[a+.137,c+.137,1,1,flag]])
   b.quad(p(i,l),p(j,r),p(j,d),p(i,t),m)
 }
}
function ladder(b,x,z,from,to,span,n){
 for(const s of sides){
  const a=x+s*span*.5;
  line(b,[a,from-.122,z],[a,to+.538,z],.036,steel,8);
  line(b,[a,to+.538,z],[a,to+.538,z+.342],.036,steel,8);
  line(b,[a,to+.538,z+.342],[a,to,z+.342],.036,steel,8);
  b.tube(a,to,z+.342,a,to+.053,z+.342,.072,.056,tar,8)
 }
 for(let j=0;j<n;j++){
  const y=from+(to-from)*j/n;
  b.box(x,y,z,span+.024,.051,.137,steel);
  b.box(x,y+.027,z,span-.06,.013,.111,tar)
 }
}
function floatRing(b){
 b.torus(0,0,0,.286,.069,red,0,0,0,20);
 b.torus(0,0,0,.383,.014,salt,0,0,0,20);
 for(let i=0;i<4;i++){
  const a=i*pi/2;
  b.box(sin(a)*.304,cos(a)*.304,0,.113,.184,.147,white,0,0,-a)
 }
}
function fender(b){
 b.tube(0,-.256,0,0,.249,0,.103,.103,white,9);
 for(const s of sides){
  b.tube(0,.245*s,0,0,.338*s,0,.105,.036,blue,9);
  b.tube(0,.198*s,0,0,.225*s,0,.108,.108,teal,9)
 }
 line(b,[0,.338,0],[0,.994,0],.016,salt,5)
}
function port(b){
 b.tube(0,0,0,0,0,.061,.131,.121,brass,12);
 b.tube(0,0,.06,0,0,.07,.093,.093,glass,12)
}
function transceiver(b){
 b.tube(0,0,0,0,.124,0,.087,.07,ink);
 b.tube(0,.124,0,0,.78,0,.021,.011,steel,5);
 b.tube(0,.78,0,0,.841,0,.024,.022,lens,6)
}
function bridge(b){
 b.caster(true);
 b.box(0,1.994,.487,2.887,1.28,4.372,white);
 b.box(0,3.091,.193,2.701,1.217,3.55,ink);
 b.box(0,3.786,.199,3.357,.214,4.239,white);
 b.caster(false);
 b.box(0,3.883,.199,3.417,.083,4.252,red);
 b.box(0,2.549,.445,3.006,.128,4.298,scarlet);
 b.box(0,2.606,.231,2.94,.04,3.889,steel);
 for(const s of sides){
  for(let i=0;i<4;i++){
   const z=-1.12+.868*i;
   b.box(s*1.356,3.133,z,.034,.816,.803,glass);
   b.box(s*1.376,3.535,z,.027,.049,.79,steel);
   b.box(s*1.382,3.104,z-.22,.015,.729,.078,'glass:#8ecbd8',.217)
  }
  for(const z of [-1.217,.006,1.211,2.23])b.repeat('Brass scuttles',s*1.445,2.023,z,s*pi/2,port);
  line(b,[s*1.584,3.674,-1.812],[s*1.584,1.299,-1.812],.038,steel);
  line(b,[s*1.584,3.674,2.114],[s*1.584,1.299,2.114],.038,steel);
  line(b,[s*1.463,1.861,-1.733],[s*1.466,1.861,2.782],.026,steel);
  for(const z of [-1.361,.584,1.783])b.box(s*1.51,3.616,z,.236,.061,.07,brass);
  for(let i=-1;i<=1;i++){
   const x=i*.85,z=.193+s*1.787;
   b.box(x,3.113,z,.788,.794,.044,glass);
   b.box(x+.103,3.155,z+s*.027,.091,.731,.012,'glass:#81ced8',0,0,-.267);
   if(s>0)line(b,[x-.319,2.76,z+.062],[x+.144,3.241,z+.062],.019,tar)
  }
  b.box(s*1.593,3.899,.933,.179,.117,.241,s>0?teal:scarlet);
  b.box(s*1.598,3.973,.935,.15,.051,.18,lens)
 }
 // Companionway on the working deck with ladder to the flying bridge.
 b.box(.392,2.133,-1.735,1.013,1.661,.078,ink);
 b.box(.392,2.114,-1.791,.916,1.539,.058,white);
 b.box(.392,2.482,-1.837,.657,.581,.061,glass);
 b.box(.077,1.937,-1.861,.191,.044,.051,brass);
 ladder(b,-.881,-2.091,1.54,3.902,.445,8);
 b.repeat('Rescue rings',1.051,2.653,-1.844,pi,floatRing);
 b.repeat('Rescue rings',0,2.02,2.758,0,floatRing);
 // A-frame radar mast, cable stays, scanner and diving pennant.
 for(const s of sides){
  line(b,[s*.666,3.894,-.784],[s*.15,5.443,-.803],.063,steel);
  line(b,[s*.666,3.894,-.784],[s*.107,5.302,-1.221],.023,dark);
  b.repeat('Radio aerials',s*1.233,3.927,-1.36,0,transceiver);
  b.box(s*.67,3.976,.749,1.158,.076,1.576,ink);
  for(let j=0;j<6;j++)b.box(s*.67,4.016,.069+j*.268,1.105,.019,.246,glass)
 }
 b.box(0,5.383,-.805,1.927,.097,.17,white);
 b.tube(0,5.385,-.814,0,5.571,-.814,.261,.266,ink,14);
 b.box(0,5.657,-.822,1.292,.203,.263,white,0,.38);
 b.tube(0,3.95,-1.226,0,6.334,-1.226,.039,.022,steel);
 b.ball(0,6.357,-1.226,.072,.065,.072,lens,8);
 streamer(b,-.009,6.304,-1.225,1.011,.439)
}
// Keep the stern and tank rack at the recovery mission marker. A low
// open console with a raked windshield replaces the second wheelhouse.
function rescueConsole(b){
 b.caster(true);
 b.box(0,1.777,.788,1.581,.962,1.107,white);
 b.box(0,2.227,.721,1.69,.166,1.228,red);
 b.caster(false);
 b.box(0,2.654,1.206,1.594,.779,.049,glass,.27);
 b.box(0,3.026,1.103,1.66,.041,.076,steel);
 for(const s of sides){
  line(b,[s*.808,2.302,1.305],[s*.808,3.031,1.104],.031,steel);
  line(b,[s*.808,3.031,1.104],[s*.808,2.306,.307],.024,steel);
  line(b,[s*.849,1.671,.122],[s*.849,2.331,.123],.048,steel);
  line(b,[s*.849,2.33,.123],[s*.85,2.33,.974],.032,steel);
  b.box(s*.799,2.351,.955,.098,.07,.128,s<0?red:teal);
  b.repeat('Spare scuba tanks',s*1.11,1.708,-1.81,pi,tank);
  b.repeat('Spare scuba tanks',s*1.421,1.708,-1.812,pi,tank);
  b.box(s*1.276,1.371,-1.815,.72,.097,.353,steel);
  b.box(s*1.276,1.862,-1.961,.751,.097,.05,ink);
  b.box(s*1.276,1.625,2.3,.786,.612,1.061,scarlet);
  b.box(s*1.276,1.952,2.3,.819,.121,1.105,white);
  b.box(s*1.276,1.901,1.731,.179,.194,.034,steel)
 }
 b.box(.389,2.428,.49,.51,.319,.087,ink);
 b.box(.389,2.425,.443,.41,.245,.021,glass);
 b.torus(-.39,2.229,-.098,.249,.033,iron,0,0,0,18);
 line(b,[-.39,2.229,-.129],[-.39,2.229,.301],.062,brass);
 for(let i=0;i<3;i++){
  const a=tau*i/3;
  line(b,[-.39,2.229,-.098],[-.39+.242*cos(a),2.229+.242*sin(a),-.098],.014,steel)
 }
 b.box(0,1.611,-.866,1.486,.598,.633,ink);
 b.box(0,1.973,-.866,1.54,.158,.676,'fabric:#f6deab');
 b.box(0,2.131,-1.177,1.54,.426,.155,'fabric:#f6deab',-.12);
 line(b,[-1.321,1.308,-2.328],[-1.321,3.837,-2.328],.039,steel);
 streamer(b,-1.33,3.801,-2.328,1.048,.612);
 b.ball(-1.321,3.854,-2.328,.084,.07,.084,lens,9)
}
export function recoveryHull(parent,western=false){
 const b=western?part(parent,'West point • houseboat',houseboat.x,0,houseboat.z):
  part(parent,'Deep recovery • diving tender',54,0,113);
 const paint=western?blue:red;
 const stations=[[-6.57,2.045],[-5.38,2.156],[-3.09,2.221],[.24,2.231],[2.94,2.113],[4.81,1.966],[5.92,1.555],[7.31,.683],[8.03,.071]];
 const rise=z=>.193*Math.max(0,z/8)**2;
 const rows=(s,[z,w])=>{
  const p=(r,h)=>[s*w*r,h,z],h=rise(z);
  return [p(0,-1.35),p(.421,-1.08),p(.787,-.443),p(.851,.023),p(.878,.129),
   p(.943,.752+h),p(.96,.842+h),p(.98,1.081+h),p(1,1.166+h),p(.998,1.261+h),p(.907,1.305+h),p(0,1.305+h)]
 };
 b.caster(true);
 for(const s of sides)for(let i=1;i<stations.length;i++){
  const a=rows(s,stations[i-1]),d=rows(s,stations[i]);
  [ink,ink,rust,white,paint,white,paint,tar,white,teak,pine].forEach((m,k)=>b.quad(a[k],d[k],d[k+1],a[k+1],m));
  if(i===1||i===stations.length-1){
   const side=i===1?a:d;
   for(let k=0;k<11;k++)b.tri(side[k],side[k+1],[0,.386,side[k][2]],k<3?ink:paint)
  }
 }
 b.caster(false);
 for(let i=-10;i<=10;i++)b.box(i*.171,1.309,-1.622,.159,.019,9.863,i%2?teak:pine);
 for(const s of sides){
  let prev=null;
  for(const [z,w] of stations){
   const x=s*w*.963,y=1.307+rise(z);
   line(b,[x,y,z],[x,y+.762,z],.031,steel);
   if(prev)for(const h of [.29,.753])
    line(b,[x,y+h,z],[prev.x,prev.y+h,prev.z],h>.5?.037:.017,h>.5?steel:salt);
   prev={x,y,z}
  }
  b.tube(1.704*s,1.28,-5.719,1.704*s,1.506,-5.719,.106,.13,iron,9);
  b.tube(1.704*s,1.507,-5.719,1.704*s,1.554,-5.719,.163,.161,steel,9);
  for(const [z,w] of [[-4.79,2.188],[-2.58,2.222],[.189,2.234],[2.079,2.17]])
   b.repeat('Rope-hung fenders',s*w,1.073,z,0,fender);
  for(const z of [-4.159,3.438])b.repeat('Rescue rings',s*1.979,1.701,z,s*pi/2,floatRing);
  b.box(s*1.347,1.584,-3.763,.649,.529,2.226,ink);
  b.box(s*1.347,1.861,-3.763,.697,.047,2.276,white);
  b.box(s*1.347,1.918,-3.763,.69,.082,2.188,'fabric:#d84b43');
  for(let j=0;j<3;j++)b.box(s*1.347,1.667,-4.493+j*.717,.727,.118,.144,steel)
 }
 b.box(0,1.449,4.407,1.256,.231,1.457,ink);
 b.box(0,1.569,4.407,1.279,.075,1.384,steel);
 b.box(0,1.617,4.407,1.101,.044,1.201,glass);
 for(let i=0;i<3;i++)b.box(0,.751+i*.221,-6.784+i*.102,.726,.097,.252,teak);
 if(western)bridge(b);
 else rescueConsole(b);
 const ship=launch(b);
 if(western){
  ship.rotation.set(0,houseboat.yaw,0,'YXZ');
  ripples(ship,stations.map(([z,w])=>[z,w*.85]));
 }else{
  // The recovery hull is 35 cm to port of the wake datum.
  ship.rotation.set(0,-.515,0,'YXZ');
  ship.position.x-=.35*cos(.515);ship.position.z-=.35*sin(.515)
 }
 return ship
}

function tank(b){
 b.tube(0,-.38,0,0,-.339,0,.111,.125,tar,10);
 b.tube(0,-.339,0,0,.267,0,.125,.125,yellow,12);
 b.tube(0,.267,0,0,.348,0,.125,.052,yellow,12);
 for(const y of [-.219,.136])b.tube(0,y,0,0,y+.058,0,.129,.129,ink,12);
 b.tube(0,.344,0,0,.417,0,.042,.038,steel,8);
 line(b,[-.071,.404,0],[.066,.404,0],.018,scarlet);
 b.box(0,-.009,-.122,.104,.117,.017,white);
 b.box(0,-.009,-.135,.027,.093,.017,red);
 b.box(0,-.009,-.135,.087,.025,.016,red)
}
export function platform(parent){
 const b=part(parent,'Dive ladder and tank rack',56.86,.289,106.12);
 b.box(0,.033,0,2.73,.464,1.31,tar);
 b.caster(false);
 for(let j=-6;j<=6;j++){
  b.box(j*.2,.29,0,.188,.078,1.18,j%2?teak:pine);
  for(const z of [-.467,.467])b.box(j*.2,.331,z,.024,.008,.022,brass)
 }
 for(const s of sides){
  b.box(s*.921,.081,-.662,.76,.141,.061,steel);
  b.box(s*.921,.088,-.697,.668,.073,.017,yellow);
  line(b,[1.2*s,.29,.48],[1.2*s,1.33,.48],.044,steel);
  line(b,[1.2*s,1.33,.48],[1.2*s,1.42,1.81],.033,steel);
  b.box(1.2*s,.3,.99,.18,.17,1.15,ink);
  b.box(s*.766,.658,.212,.647,.59,.097,teal);
  b.box(s*.766,.957,.212,.689,.054,.128,steel);
  for(const x of [.61,.92])b.repeat('Twin manifold cylinders',x*s,.713,.035,0,tank)
 }
 ladder(b,0,-.655,-1.42,.329,.66,7);
 line(b,[1.11,.38,.36],[1.11,2.42,.36],.028,steel);
 streamer(b,1.103,2.413,.36,.801,.531);
 b.ball(1.11,2.443,.36,.057,.057,.057,lens,8);
 const g=launch(b);g.rotation.y=-.515;return g
}
function marker(b){
 // The marker and its compact diving pontoon share one instance.
 // Separated slats ride two air drums. Leave the central well clear.
 for(const side of sides){
  const x=side*1.08;
  b.tube(x,-.022,-.98,x,-.022,.98,.19,.19,ink,10);
  for(const z of [-.81,.75])b.tube(x,-.022,z,x,-.022,z+.06,.194,.194,yellow,10);
  for(let j=-5;j<=5;j++)b.box(x,.187,.175*j,.523,.071,.161,j%2?teak:pine);
  for(const z of [-.89,.89]){
   b.box(x,.11,z,.515,.077,.106,oak);
   line(b,[x,.223,z],[x,.329,z],.034,steel);
   line(b,[x-.101,.318,z],[x+.101,.318,z],.03,steel)
  }
  line(b,[side*1.24,.08,-.91],[side*1.24,.08,.91],.038,salt);
  b.tube(0,.04,.83*side,0,.12,.83*side,.043,.043,brass,6);
  b.box(0,.097,.89*side,1.95,.081,.099,iron)
 }
 ladder(b,0,-.98,-1.21,.149,.54,6);
 const tube=(y,h,r,R,m)=>b.tube(0,y,0,0,h,0,r,R,m,14);
 tube(-.369,.104,.431,.808,ink);
 tube(.104,.186,.831,.814,tar);
 tube(.186,.467,.808,.586,scarlet);
 tube(.467,.541,.609,.54,white);
 tube(.541,.604,.527,.459,yellow);
 tube(.595,1.499,.244,.187,red);
 tube(.993,1.246,.226,.205,white);
 tube(1.5,1.594,.351,.351,iron);
 tube(1.595,2.038,.26,.26,lens);
 tube(2.039,2.165,.352,.049,blue);
 line(b,[0,2.15,0],[0,3.316,0],.02,steel);
 streamer(b,-.013,3.304,0,.737,.409);
 for(let j=0;j<5;j++){
  const a=tau*j/5;
  line(b,[.287*sin(a),1.579,.287*cos(a)],[.287*sin(a),2.04,.287*cos(a)],.019,iron);
  line(b,[.419*sin(a),.532,.419*cos(a)],[.24*sin(a),1.455,.24*cos(a)],.035,steel)
 }
 b.torus(0,.316,0,.741,.029,salt,pi/2,0,0,16)
}
export function navigationMarkers(parent){
 const b=part(parent,'Dive flags • port and starboard',0,0,0);
 for(const [x,z,yaw] of flags)b.repeat('Dive buoys',x,0,z,yaw,marker);
 const mesh=launch(b).getObjectByName('Dive buoys');
 return floatInstances(mesh,flags,.74)
}
export function narrows(parent,tower){
 const b=part(parent,'The Narrows',tower.x,0,tower.z);
 const drum=(lo,hi,r,R,m)=>b.tube(0,lo,0,0,hi,0,r,R,m,22);
 drum(-.39,.36,1.96,1.83,iron);drum(.36,.52,1.91,1.88,white);
 const r=y=>1.27-(y-.52)*.084;
 let h=.52;
 for(const [y,t] of [[1.16,red],[1.94,white],[2.84,red],[3.62,white],[4.45,red]]){
  drum(h,y,r(h),r(y),t);h=y
 }
 b.caster(false);
 drum(.514,.653,1.382,1.37,ink);
 drum(4.41,4.57,1.305,1.42,ink);drum(4.57,4.698,1.42,1.422,brass);
 drum(4.698,4.93,.766,.766,ink);drum(4.931,6,.61,.61,lens);
 for(let i=0;i<6;i++)drum(5.02+i*.157,5.049+i*.157,.623,.628,gold);
 drum(6,6.12,.776,.85,ink);drum(6.12,6.63,.91,.09,teal);
 drum(6.63,6.981,.073,.04,gold);b.ball(0,6.97,0,.071,.07,.071,lens,8);
 for(let i=0;i<16;i++){
  const a=tau*i/16,n=tau*(i+1)/16;
  const q=(d,h,w=a)=>[d*sin(w),h,d*cos(w)];
  if(!(i%2)){
   line(b,q(.664,4.911),q(.664,6.061),.039,ink);
   line(b,q(.831,6.16),q(.133,6.615),.022,brass);
   line(b,q(1.277,4.488),q(.988,3.967),.064,ink);
   line(b,q(1.836,.131),q(1.816,.342),.049,brass)
  }
  line(b,q(1.343,4.689),q(1.343,5.327),.025,iron);
  for(const y of [5.029,5.319])line(b,q(1.343,y),q(1.343,y,n),y>5.1?.03:.014,iron)
 }
 for(const s of sides)line(b,[s*.241,.525,-1.381],[s*.241,4.547,-1.159],.03,steel);
 for(let j=0;j<12;j++)b.box(0,.767+j*.324,-1.367+.018*j,.481,.042,.082,steel);
 for(const y of [1.498,3.22])for(const s of sides)b.repeat('Beacon inspection windows',s*(r(y)-.041),y,0,s*pi/2,port,1.74);
 return launch(b)
}

export function recoveryGear(parent,k,p){
 const y=-shoreDepth(p.z);
 const b=part(parent,'Recovery • '+k,p.x,y,p.z);
 b.caster(false);
 if(k==='case'){
  b.box(0,.258,0,1.064,.467,.616,orange);
  for(const s of sides){
   b.box(0,.354,s*.315,1.074,.039,.022,ink);
   for(const x of sides){
    b.box(x*.306,.337,s*.328,.098,.189,.03,steel);
    b.box(x*.306,.364,s*.349,.056,.053,.019,iron);
    b.box(x*.498,.268,s*.294,.087,.477,.062,tar);
    b.box(x*.443,.498,s*.267,.174,.026,.109,steel)
   }
   b.box(0,.228,s*.315,.323,.157,.023,ink);
   for(let i=-2;i<=2;i++)b.box(i*.045,.227,s*.328,.021,.037+.019*(2-Math.abs(i)),.014,yellow)
  }
  for(const x of [-.123,.123])b.box(x,.55,0,.044,.134,.064,ink);
  b.box(0,.604,0,.27,.038,.063,tar);
  b.box(0,.621,0,.14,.019,.061,steel)
 }else if(k==='reel'){
  for(const h of [.086,.593]){
   b.tube(0,h-.04,0,0,h+.035,0,.444,.444,ink,24);
   b.torus(0,h,0,.429,.027,steel,pi/2,0,0,24)
  }
  for(let j=0;j<10;j++)b.tube(0,.11+j*.047,0,0,.149+j*.047,0,.36,.365,'rope:#ffd325',16);
  for(let j=0;j<6;j++){
   const a=pi*j/3;
   b.box(.268*sin(a),.632,.268*cos(a),.069,.029,.246,yellow,0,a);
   b.tube(.363*sin(a),.629,.363*cos(a),.363*sin(a),.673,.363*cos(a),.025,.024,brass)
  }
  b.tube(0,.634,0,0,.689,0,.132,.126,steel);
  line(b,[0,.69,0],[.278,.69,0],.031,iron);
  line(b,[.278,.696,0],[.278,.818,0],.041,tar)
 }else{
  b.tube(0,.047,0,0,.624,0,.297,.225,red,18);
  for(const h of [.132,.468])b.tube(0,h,0,0,h+.057,0,.31-.129*h,.304-.129*h,white,18);
  for(let j=0;j<8;j++){
   const a=tau*j/8;
   line(b,[.294*sin(a),.066,.294*cos(a)],[.231*sin(a),.618,.231*cos(a)],.014,iron)
  }
  b.tube(0,.622,0,0,.69,0,.249,.219,ink,18);
  b.tube(0,.665,0,0,.81,0,.112,.082,lens,16);
  // Bail handle above the recorder lens, clear of the glass.
  for(const side of sides)line(b,[.203*side,.644,0],[.104*side,.905,0],.023,steel);
  line(b,[-.104,.905,0],[.104,.905,0],.028,tar);
  b.box(0,.334,.268,.191,.136,.054,iron);
  for(let j=-1;j<2;j++)b.box(j*.052,.334,.301,.026,.073,.011,j?teal:lens)
 }
 const g=launch(b);g.rotation.y=p.x;
 const flash=part(g,'Locator lamp',0,0,0);
 flash.tube(0,.93,0,0,1.05,0,.067,.062,lens,9);
 return {g,marker:launch(flash),x:p.x,y,z:p.z,key:'lift_'+k}
}

function reef(b){
 for(let j=0;j<7;j++){
  const a=j*2.394,h=.296+.424*(.5+.48*cos(j*1.922)),r=.277+.163*sin(j*4.74);
  const p=(v,w)=>[(r*v-w)*cos(a)-.44*w,h*v-.043,(r*v+w)*sin(a)+.29*w];
  b.tri(p(0,0),p(.57,-.043),p(.57,.036),'leaf:#277b68');
  b.tri(p(.57,-.043),p(1,0),p(.57,.036),'leaf:#63b795')
 }
 for(let i=0;i<4;i++){
  const x=.334*cos(7.6*i),z=.304*sin(3.286*i);
  b.tube(x,-.1,z,x+.032,.212+.064*i,z,.109,.063,i%2?'stone:#da6e5a':'stone:#d49b63',6)
 }
}
function crust(b){
 b.ball(0,-.09,0,.481,.266,.397,'stone:#6e8988',7);
 for(let j=0;j<4;j++){
  const x=.182*cos(j*1.971),z=.164*sin(j*1.971);
  b.tube(x,.066,z,x+.027,.186,z,.058,.041,'stone:#c7c4a5',5)
 }
}
// A short recreational dive under the western pontoon. Keep the centre
// open for descent and place the stone groynes away from rescue waypoints.
export function diveGarden(parent){
 const [x,z]=flags[0];
 const b=part(parent,'Reef • West garden',x,-9.02,z);
 b.caster(false);
 for(let i=0;i<16;i++){
  const a=i*.389,r=4.86+1.61*sin(5*a);
  const X=r*cos(a),Z=r*sin(a);
  b.repeat('Coral heads',X,0,Z,a,crust,[1.85,1.43,1.58]);
  b.repeat('Sponge fans',X-.47*cos(a),.055,Z-.47*sin(a),a,reef,1.23+.28*sin(i))
 }
 for(const side of sides){
  // Broken ship ribs and a timber heel protrude from the reef.
  for(let j=0;j<6;j++){
   const Z=1.01*j-2.5,h=1.11+.416*cos(j*2.13);
   const X=side*(2.36-.063*Z*Z);
   const knee=[X,.41,Z],top=[X+.38*side,h,Z+.058];
   line(b,[X-.624*side,-.159,Z],knee,.114,blackwood);
   line(b,knee,top,.103,oak);
   b.repeat('Sea whips',X+.45*side,.01,Z,j,reef,1.032);
   if(j<5)line(b,[X,.413,Z],[side*(2.36-.063*(Z+1.01)**2),.416,Z+1.01],.078,blackwood)
  }
 }
 return launch(b)
}
export function diveFloor(parent){
 // Pulled apart along the north side of the salvage lane. The debris
 // never occupies a recovery point or rises into the sailing channel.
 const b=part(parent,'Broken trawler • Dive trail',45,-9.02,130);
 b.caster(false);
 const kelp='wood:#587268',beam='wood:#875741',yoke='wood:#815e4e';
 for(const s of sides){
  for(let j=-6;j<=6;j++){
   if(!j)continue;
   const z=j*.768,w=1.588-.037*j*j,h=1.09+.36*cos(j*3+s)+.036*j*j;
   line(b,[0,.003,z],[s*w,.52,z],.091,blackwood,5);
   line(b,[s*w,.52,z],[s*(w+.184),h,z+.046],.113,yoke,5);
   if(j===-1||j===6)continue;
   for(let k=0;k<6;k++){
    if((j===1&&k>2)||(j===-3&&k>3)||k>=3&&j===3&&s===1)continue;
    const p=(u,v)=>[s*((1.59-.037*(j+u)**2)*(.771+v*.049)+.196),.151+.239*v+.016*(j+u)**2,z+u*.768];
    b.quad(p(0,k),p(1,k),p(1,k+.946),p(0,k+.946),(k+j)%3?beam:kelp)
   }
   if(j===-6||j===5)line(b,[s*(w+.121),1.935,z],[0,2.376,s<0?z+.27:z+.234],.081,yoke)
  }
  b.box(s*.984,.211,1.768,.112,.23,4.176,kelp,0,.104*s,.034);
  b.box(s*.231,.091,-2.92,.201,.126,3.728,oak,0,-.09*s);
  for(let j=-4;j<=4;j++){
   const z=1.293*j,x=s*(1.679+.487*cos(j*2.113));
   b.repeat('Reef sponges',x,0,z,z,reef,.784+.297*cos(x+z));
   b.repeat('Barnacle rocks',s*2.391,0,z+.243,z,crust,.709+.192*cos(z*8))
  }
 }
 line(b,[.442,0,1.992],[1.997,3.971,2.623],.153,kelp,9);
 line(b,[-.448,2.289,2.344],[2.932,2.621,2.499],.089,beam);
 for(const s of sides)line(b,[1.975,3.916,2.623],[s*.684,.831,4.321],.023,dark);
 b.tri([1.98,3.939,2.62],[2.075,3.622,2.596],[2.772,3.774,2.121],'fabric:#ac583e');
 for(let i=0;i<9;i++){
  const a=i*.723;
  b.box(2.941*cos(a),.017,5.49*sin(a),.229,.076,1.33,beam,.034,a)
 }
 const g=launch(b);g.rotation.y=.876;
 return g
}

export function rescueFloat(parent,i){
 const b=part(parent,'Rescue cage '+(i+1),0,0,0);
 b.caster(false);
 for(const [y,h,r,R,m] of [[-.19,.095,.29,.49,ink],[.095,.2,.49,.5,scarlet],
  [.2,.29,.5,.475,white],[.29,.39,.475,.375,red],[.39,.47,.375,.275,ink],
  [.47,.6,.2,.18,yellow],[.6,.98,.155,.155,scarlet],[.675,.824,.159,.159,white],
  [.98,1.035,.232,.232,ink],[1.334,1.39,.232,.2,ink],[1.39,1.48,.2,.035,yellow]])
  b.tube(0,y,0,0,h,0,r,R,m,16);
 b.torus(0,.097,0,.477,.023,salt,pi/2,0,0,16);
 b.torus(0,.411,0,.332,.026,brass,pi/2,0,0,16);
 for(let j=0;j<6;j++){
  const a=tau*j/6;
  line(b,[.19*cos(a),1.033,.19*sin(a)],[.19*cos(a),1.342,.19*sin(a)],.017,steel);
  line(b,[.354*cos(a),.379,.354*sin(a)],[.181*cos(a),.964,.181*sin(a)],.016,iron)
 }
 return launch(b)
}

export function cradle(parent){
 const b=part(parent,'Kai’s cradle and sail spool',75,0,61.86);
 b.caster(false);
 for(const z of [-1.61,-.1,1.64]){
  b.box(0,.076,z,1.53,.142,.151,oak);
  for(const d of sides){
   line(b,[.64*d,.076,z],[.42*d,.65,z],.068,teak);
   b.box(.436*d,.63,z,.131,.091,.348,tar);
   b.box(.59*d,.222,z,.151,.043,.192,brass)
  }
 }
 for(const d of sides)b.box(d*.59,.137,0,.14,.13,3.9,oak);
 for(let j=0;j<4;j++)b.torus(.769,.049+j*.061,-1.237,.211,.039,salt,pi/2,0,0,13);
 b.box(.769,.145,-1.027,.043,.245,.06,teal);
 return launch(b)
}
