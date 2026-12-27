// One atlas for timber, hardware, woven canvas, plants and the warm shade
// lamps. Each repeated assembly has its own shared instance buffer.
import {paths,cabins,umbrellas,seats} from './hub-layout.js';
const pi=Math.PI,tau=pi*2,sides=[-1,1];
const pine='wood:#eeb475',blond='wood:#f6cd8b',teak='wood:#a96943',oak='wood:#cc8651';
const brass='metal:#d49e55',iron='metal:#384958',mint='paint:#1ab7a6',marine='paint:#134861';
const cream='fabric:#fff1ce',coral='fabric:#ff694b',turquoise='fabric:#1bafae',saffron='fabric:#ffb532';
const cord='rope:#f2c183',lit='glow:#ffdf9c';

function walkway(b,[l,r,t,d]){
 const alongZ=d-t>r-l,length=alongZ?d-t:r-l,width=alongZ?r-l:d-t;
 const count=Math.ceil(length/.296),pitch=length/count;
 const segment=(u,v,w,h,material,y=.004,thick=.046)=>{
  const x=alongZ?l+u:l+v,z=alongZ?t+v:t+u;
  b.box(x,y,z,alongZ?w:h,thick,alongZ?h:w,material)
 };
 for(let i=0;i<count;i++){
  const v=(i+.5)*pitch,m=[pine,blond,oak,pine,oak,pine,blond][i%7];
  segment(width/2,v,width-.147,pitch-.009,m);
  if(!(i%2))for(const u of [.144,width-.144])segment(u,v,.029,.029,iron,.028,.004)
 }
 for(const u of [.034,width-.034]){
  segment(u,length/2,.064,length-.006,teak);
  segment(u,length/2,.017,length-.006,blond,.028,.004)
 }
}

function recliner(b){
 // The canvas stretches from a sloping backrest into a low seat, over
 // a folding hardwood frame. Lower cross members clear the sand.
 const tilt=.781;
 for(const s of sides){
  const x=s*.333;
  b.box(x,.352,.063,.055,.069,1.892,teak);
  b.box(x,.68,-.616,.053,.062,.852,pine,tilt);
  b.box(x,.508,.083,.045,.052,.578,pine);
  b.box(x,.433,.361,.048,.166,.055,teak);
  for(const end of sides)b.box(x,.191,.109+end*.44,.05,.563,.061,oak,end*.843);
  b.tube(x-.021,.378,-.325,x+.023,.378,-.325,.046,.046,brass,6)
 }
 for(const z of [-.62,.596,.96])b.box(0,.316,z,.647,.063,.074,oak);
 for(let j=-3;j<=3;j++){
  const m=j%2?cream:turquoise;
  b.box(j*.09,.396,.35,.089,.044,1.34,m);
  b.box(j*.09,.701,-.596,.089,.044,.846,m,tilt)
 }
 // Coral head cushion and contrasting piped seams.
 b.box(0,.923,-.716,.545,.109,.223,coral,tilt);
 for(const x of [-.212,.212])b.box(x,.929,-.711,.025,.113,.228,cream,tilt)
}

function parasol(b,main){
 b.tube(0,-.012,0,0,2.815,0,.061,.043,pine,9);
 b.tube(0,.019,0,0,.206,0,.08,.077,marine,8);
 b.tube(0,2.023,0,0,2.184,0,.075,.081,brass,8);
 // Slightly scalloped panels and tensioned ribs. The centre vent is
 // raised above the spokes so the silhouette holds up from the stairs.
 for(let j=0;j<12;j++){
  const point=(k,r,y)=>[r*Math.cos((j+k)*tau/12),y,r*Math.sin((j+k)*tau/12)];
  const m=j%2?cream:main;
  const middle=k=>point(k,.879,k===.5?2.637:2.596);
  const tip=k=>point(k,k===.5?1.503:1.461,k===.5?2.435:2.408);
  for(const k of [0,.5]){
   b.tri([0,2.775,0],middle(k),middle(k+.5),m);
   b.quad(middle(k),tip(k),tip(k+.5),middle(k+.5),m)
  }
  b.quad(tip(0),point(0,1.461,2.301),point(.5,1.5,2.244),tip(.5),m);
  b.quad(tip(.5),point(.5,1.5,2.244),point(1,1.461,2.301),tip(1),m);
  b.tri([0,2.873,0],point(0,.356,2.747),point(1,.356,2.747),m);
  b.tube(...point(0,.035,2.128),...point(0,.816,2.588),.014,.011,teak,4);
  b.tube(...point(0,.817,2.588),...tip(0),.012,.01,pine,4)
 }
 b.tube(0,2.823,0,0,2.91,0,.077,.05,brass,8)
}

function drape(b,s,d){
 const x=s*1.387,z=d*1.217;
 // The ties gather broad woven pleats around the real timber posts.
 const rows=[[.044,.231],[.627,.156],[1.203,.069],[1.641,.202],[2.083,.392],[2.399,.538]];
 const point=([h,r],k)=>[x+s*(.058-k*r/6),h,z+d*(.065+.048*(k%2))];
 for(let i=1;i<rows.length;i++)for(let k=0;k<6;k++){
  const a=rows[i-1],c=rows[i];
  b.quad(point(a,k),point(a,k+1),point(c,k+1),point(c,k),k===5?turquoise:k%2?cream:'fabric:#f6dca5')
 }
 b.tube(x,1.168,z,x,1.237,z,.124,.123,cord,8);
 b.tube(x+s*.054,1.177,z+d*.102,x+s*.133,1.013,z+d*.116,.014,.036,saffron,6)
}

function cabana(b){
 for(const s of sides){
  b.box(s*1.387,2.455,0,.126,.151,2.693,teak);
  b.box(0,2.466,s*1.217,3.063,.145,.122,oak);
  for(const d of sides){
   const x=s*1.387,z=d*1.217;
   b.box(x,1.258,z,.149,2.527,.149,pine);
   b.box(x,.211,z,.173,.422,.173,marine);
   b.box(x,.438,z,.177,.053,.177,brass);
   b.box(x-s*.193,2.239,z,.07,.599,.076,teak,0,0,s*.749);
   drape(b,s,d)
  }
  // Segmented canvas ridge. Amber lamps use the shared emissive atlas.
  b.box(0,2.735,s*.697,3.105,.049,1.462,cream,s*.242);
  b.box(0,2.458,s*1.394,3.115,.227,.035,turquoise);
  b.box(0,2.381,s*1.409,3.131,.036,.015,saffron);
  for(let j=-5;j<=5;j++)
   b.box(.275*j,2.762,s*.704,.132,.012,1.421,coral,s*.242);
  b.tube(0,2.234,s*1.212,0,2.45,s*1.212,.014,.014,cord,6);
  b.tube(0,2.244,s*1.212,0,2.334,s*1.212,.139,.038,marine,8);
  b.ball(0,2.208,s*1.212,.084,.094,.084,lit,8)
 }
 b.tube(-1.563,2.911,0,1.563,2.911,0,.057,.057,teak,8);
 for(const s of sides){
  const x=s*1.521;
  b.tri([x,2.551,-1.397],[x,2.899,0],[x,2.551,1.397],cream);
  b.box(x,2.519,0,.061,.098,2.794,turquoise)
 }
}

function tuft(b){
 const leaf=['leaf:#9cb946','leaf:#d5ca59','leaf:#499658','leaf:#75b76e'];
 // Fold each blade into a narrow spine. Two offset fans give dense
 // clusters without allocating separate objects for any of the leaves.
 for(let i=0;i<16;i++){
  const a=i*2.4,c=Math.cos(a),s=Math.sin(a),v=i%2?-.108:.128;
  const h=.441+.237*Math.sin(i*11.6),w=.027+.021*(i%3),r=.372-.231*h;
  const p=(d,y,f)=>[v+c*d-s*f,y,s*d+c*f];
  const o=p(.044,-.016,0),l=p(r*.426,h*.732,-w),m=p(r*.329,h*.756,0),q=p(r*.426,h*.732,w);
  const tip=p(r,h,0),main=leaf[i%4];
  b.tri(o,l,m,main);b.tri(o,m,q,main);b.tri(l,tip,m,main);b.tri(m,tip,q,main)
 }
}
function fringes(b){
 let seed=1513;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function patch(x,z,n,dx,dz){
  for(let j=0;j<n;j++){
   const v=j/(n-1)-.5;
   const X=x+dx*v+.22*(rand()-.5),Z=z+dz*v+.22*(rand()-.5),yaw=tau*rand(),scale=.66+.52*rand();
   if(paths.some(([l,r,a,b])=>X>=l-.34&&X<=r+.34&&Z>=a-.34&&Z<=b+.34))continue;
   b.repeat('Beach oat clusters',X,0,Z,yaw,tuft,scale)
  }
 }
 for(const [x,z] of cabins){
  patch(x,z-1.384,8,2.88,0);
  for(const d of sides)patch(x+d*1.477,z,6,0,1.871)
 }
 for(const [x,z,dx,dz] of [[56.65,24.22,.1,4.6],[60.05,22.4,.14,2.5],[65.7,30.93,3.9,.24],
   [68.72,37.58,2.17,.11],[72.89,33.95,.11,3.27],[75.59,27.63,3.2,.13],
   [64.23,40.67,3.16,.24],[82.62,40.83,2.02,.34],[52.1,46.52,2.7,.15],[58.24,35.04,3.72,.13]
  ])patch(x,z,9,dx,dz);
 for(const [x,z] of umbrellas)patch(x,z-.84,5,1.802,0);
 for(const [x,z,dx,dz] of [
  [27.1,9.283,.14,2.49],[25.592,15.741,2.361,.16],[17.1,14.3,1.427,.072],
  [30.317,13.11,.091,2.312],[33.709,14.31,1.12,.078],[39.478,15.442,.951,.11],
  [48.283,8.783,.088,2.547],[52.621,15.947,1.667,.06],[54.337,13.753,.13,2.25],
  [34.102,21.483,.05,2.09],[37.76,22.362,.451,.112],[40.829,8.403,.09,1.867]
 ])patch(x,z,5,dx,dz)
}

export function buildHub(kit){
 const b=kit.build('Beach walk • Coco and Kai');
 b.caster(false);
 for(const path of paths)walkway(b,path);
 for(const [x,z] of seats)b.repeat('Folding loungers',x,0,z,0,recliner);
 for(const [x,z] of cabins)b.repeat('Cabana',x,0,z,0,cabana);
 for(const [i,[x,z]] of umbrellas.entries()){
  const cool=i===1||i===2||i===5;
  b.repeat(cool?'Lagoon parasols':'Sunset parasols',x,0,z,i*.216,p=>parasol(p,cool?turquoise:coral))
 }
 fringes(b);
 return b.finish()
}
