// Fixed scenery only. Coco, the drinks and the three working menu boards
// are still mounted by tiki.js in the same coordinate system.
import {tikiSpot} from './hub-layout.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const cedar='wood:#a7552d',palm='wood:#e2a259',honey='wood:#f9c36b',oak='wood:#bf733e',dark='wood:#673525';
const ocean='paint:#125363',jade='paint:#109487',mint='paint:#59d9bb',sun='paint:#ffbb46';
const coral='paint:#ed5643',cream='paint:#fff3c7',gold='metal:#edb152',rope='rope:#edbf79';

import {lodge} from './tiki-lodge140.js';
import {roofSkin} from './tiki-thatch140.js';
import {beach} from './tiki-beach140.js';
import {lathe as profile,plank,timber,bamboo} from './tiki-joinery140.js';

function seat(b){
 // Each splayed leg meets the foot rail below a piped, woven seat.
 for(let j=0;j<3;j++){
  const a=j*tau/3+.262,c=Math.cos(a),s=Math.sin(a);
  timber(b,[c*.147,.667,s*.147],[c*.189,-.001,s*.189],.05,.054,oak,.01)
 }
 b.torus(0,.233,0,.172,.017,gold,pi/2,0,0,8);
 profile(b,0,0,10,[[.608,0],[.608,.182,dark],[.651,.209,dark],[.67,.214,oak],
  [.693,.212,honey],[.731,.211,coral],[.753,.181,'fabric:#fa7251'],[.753,0,'fabric:#1caaa1']])
}

function bar(b){
 plank(b,0,.932,1.953,5.996,.957,.901,dark);
 for(let i=-13;i<=13;i++)plank(b,.222*i,.934,2.408,.211,.884,.056,i%3?jade:'paint:#167b75');
 for(const y of [.559,1.345])plank(b,0,y,2.442,6.047,.066,.052,honey);
 for(let i=-7;i<=7;i++){
  const x=.392*i;
  for(const s of sides){
   const diamond=(w,h,y,d,m)=>b.tri([x-w,y,d],[x+w,y,d],[x,y+s*h,d],m);
   diamond(.19,.241,.949,2.442,i%2?sun:cream);
   diamond(.13,.162,.949,2.448,i%2?ocean:coral);
   diamond(.054,.071,.949,2.454,honey)
  }
 }
 // Bright outer lip and a broad, weathered top, at drink service height.
 plank(b,0,1.429,1.912,6.082,.111,1.108,cedar);
 for(let j=0;j<4;j++)plank(b,0,1.508,1.502+.276*j,6.111,.075,.27,[oak,palm,oak,palm][j]);
 plank(b,0,1.457,2.47,6.106,.043,.033,gold);
 for(const s of sides){
  plank(b,s*2.694,.911,.341,.609,.924,2.18,dark);
  for(let j=0;j<10;j++)plank(b,s*3.013,.943,-.69+.216*j,.045,.803,.205,j%2?oak:palm);
  plank(b,s*2.704,1.413,.311,.681,.126,2.104,cedar);
  plank(b,s*2.704,1.508,.311,.704,.074,2.101,palm);
  for(const y of [.553,1.294])plank(b,s*3.04,y,.291,.043,.092,2.233,jade);
  for(const [x,z] of [[2.4,2.78],[.9,2.78],[3.4,1.4]])b.repeat('Tiki stool',s*x,.45,z,s*.22,seat)
 }
 // Match Coco's original perch height and foot pivots.
 for(const [lo,hi,r,R,m] of [[.451,.542,.32,.267,ocean],[.529,1.051,.115,.106,cedar],
  [1.02,1.093,.365,.37,oak],[1.087,1.117,.372,.372,sun]]){
  b.tube(0,lo,1.19,0,hi,1.19,r,R,m,10)
 }
 for(const s of sides){
  b.ball(s*.149,1.146,1.283,.115,.045,.159,sun,7);
  b.tube(s*.149,1.144,1.193,s*.149,1.316,1.193,.055,.061,'paint:#ff9823',6)
 }
}

function bottle(b,x,y,z,i){
 const tint=['glass:#38c8bc','glass:#ffc134','glass:#ea5253','glass:#8ccd38','glass:#67a2ff'][i%5];
 const h=.344+.062*(i%3),r=.081+.009*(i%2);
 const cap=i%2?gold:coral;
 profile(b,x,z,10,[[y,r],[y+.171*h,r,tint],[y+.459*h,r,i%3?cream:mint],
  [y+.591*h,r,tint],[y+.72*h,.033,tint],[y+.942*h,.036,tint],[y+h,.043,cap],[y+h,0,cap]])
}
function coconut(b){
 profile(b,0,0,7,[[0,.084],[.109,.164,cedar],[.189,.166,oak],
  [.254,.131,oak],[.27,.089,cream],[.269,0,dark]]);
 b.tube(.026,.272,0,.13,.5,-.049,.012,.012,coral,5);
 b.tube(-.092,.284,.029,-.092,.284,.055,.071,.071,'paint:#9ddc37',6)
}
function bottles(b){
 // Reuse whole rows to keep five different glass colours in one draw.
 for(let j=0;j<5;j++)bottle(b,(j-2)*.391,0,j%2?.047:-.047,j)
}
function stock(b){
 // Tiered drinks cabinet and a double-sided slatted island.
 plank(b,0,.885,-2.589,4.45,.874,.58,dark);
 for(let i=-9;i<=9;i++)plank(b,.23*i,.87,-2.889,.216,.729,.042,i%3?jade:ocean);
 for(const x of [-2.228,0,2.228]){
  plank(b,x,1.963,-2.724,.118,3.017,.158,cedar);
  for(const y of [1.395,2.151,2.907])plank(b,x,y,-2.71,.142,.083,.219,rope)
 }
 for(let i=0;i<3;i++){
  const y=1.32+.756*i;
  plank(b,0,y,-2.602,4.562,.086,.636,palm);
  for(const s of sides)plank(b,0,y+.025,-2.602+s*.311,4.583,.078,.049,cedar);
  for(const s of sides){
   const Z=-2.536;
   if(i===0){
    for(let j=0;j<3;j++)b.repeat('Coconut',s*(.449+j*.533),y+.043,Z,j*s*.51,coconut);
    bottle(b,s*1.991,y+.043,Z,i+2)
   }else{
    b.repeat('Tiki bottles',s*1.062,y+.043,Z,i+s===2?pi:0,bottles,[1,i===2?1.08:1,1])
   }
  }
 }
 plank(b,0,3.478,-2.759,4.659,.131,.361,dark);
 for(const s of sides){
  plank(b,1.41*s,3.685,-2.81,.086,.486,.095,cedar);
  plank(b,1.41*s,3.785,-2.741,.09,.14,.19,rope)
 }
 plank(b,0,3.705,-2.928,3.488,.491,.116,oak);
 b.sign('TIKI BAR',0,3.705,-2.993,3.376,.412,'#0b484b','#ffd679',pi);
 // Fruit baskets on the opposite side from the three playable drink samples.
 for(const j of [0,1]){
  const x=-2.363+j*.843;
  profile(b,x,2.019,16,[[1.546,.205],[1.571,.263,oak],[1.63,.328,cedar],[1.685,.366,oak],[1.709,.377,rope],[1.722,.348,palm],[1.674,0,dark]]);
  for(let i=0;i<6;i++){
   const a=i*tau/5;
   const X=x+(i===5?0:.202*Math.cos(a)),Z=2.019+(i===5?0:.202*Math.sin(a));
   const y=i===5?1.94:1.772,m=j?'paint:#99c93e':'paint:#f18420';
   profile(b,X,Z,14,[[y-.119,0],[y-.096,.075,m],[y-.055,.115,m],[y+.024,.124,m],
    [y+.087,.086,m],[y+.111,.054,m],[y+.122,.018,m],[y+.117,0,cedar]]);
   b.tri([X,y+.117,Z],[X+.058,y+.141,Z-.038],[X+.111,y+.127,Z+.027],'leaf:#618d33')
  }
 }
 for(const s of sides)b.repeat('Coconut',s*2.689,1.547,.245,s*.67,coconut)
}

export async function buildTiki(kit,pause){
 const b=kit.build('Tiki Bar',tikiSpot.x,0,tikiSpot.z);
 lodge(b);
 if(pause)await pause(kit.signal);
 bar(b);stock(b);beach(b);
 if(pause)await pause(kit.signal);
 const group=b.finish();roofSkin(kit,group)
}
