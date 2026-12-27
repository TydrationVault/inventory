// Fixed scenery only. Coco, the drinks and the three working menu boards
// are still mounted by tiki.js in the same coordinate system.
import {tikiSpot} from './hub-layout.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const cedar='wood:#a7552d',palm='wood:#e2a259',honey='wood:#f9c36b',oak='wood:#bf733e',dark='wood:#673525';
const ocean='paint:#125363',jade='paint:#109487',mint='paint:#59d9bb',sun='paint:#ffbb46';
const coral='paint:#ed5643',cream='paint:#fff3c7',gold='metal:#edb152',rope='rope:#edbf79';

// Joined profiles avoid a buried cap at every change of colour or radius.
// The first row sets the base. Later rows tint the strip below them.
function profile(b,x,z,n,rows){
 const point=([h,r],a)=>[x+r*Math.sin(a),h,z+r*Math.cos(a)];
 for(let i=0;i<n;i++){
  const a=tau*i/n,c=tau*(i+1)/n;
  let left=point(rows[0],a),right=point(rows[0],c);
  for(let j=1;j<rows.length;j++){
   const row=rows[j],u=point(row,a),v=point(row,c);
   if(row[1]===0)b.tri(left,right,u,row[2]);
   else b.quad(left,right,v,u,row[2]);
   left=u;right=v
  }
 }
}

function deck(b){
 // The 45 cm top and the two break points of the ramp match surface().
 for(let i=0;i<22;i++){
  const t=(i-10.5)*6.08/22;
  b.box(0,.413,t,8.1,.074,6.08/22-.008,[palm,oak,palm,cedar,palm][i%5])
 }
 b.box(0,.251,0,7.97,.262,5.98,dark);
 for(const s of sides){
  b.box(s*4.007,.284,0,.08,.194,6.057,oak);
  b.box(0,.274,3.005*s,8.001,.214,.067,cedar);
  for(const x of [-3.813,-2.331,-.966,.966,2.331,3.813]){
   b.box(x,.151,s*2.885,.215,.46,.213,dark);
   b.box(x,.284,s*3.041,.052,.053,.015,gold)
  }
 }
 const angle=Math.atan2(.423,2.36),length=Math.hypot(2.36,.423);
 for(let i=0;i<10;i++){
  const k=(i+.5)/10;
  b.box(0,.45-.423*k-.044,3.04+2.36*k-.008,1.599,.088,length/10-.008,i%2?oak:palm,angle)
 }
 for(const s of sides){
  b.box(s*.731,.089,4.19,.121,.167,length*.988,dark,angle);
  for(const t of [.14,.87])b.box(s*.705,.45-.423*t,3.04+2.36*t,.037,.014,.046,gold,angle)
 }
}

// Fold each dry palm leaflet along its midrib. Overlapping courses widen
// from the ridge towards the eaves and curled tips cast their own shadows.
function thatch(b){
 const tones=['leaf:#ffca6b','leaf:#f4a342','leaf:#e5a752','leaf:#efb85a','leaf:#ffd787'];
 let seed=117;
 const rand=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296};
 for(const s of sides)for(const end of [false,true]){
  const point=(u,v,h=0)=>{
   const x=1.03+3.485*v,z=3.511*v;
   const y=5.88-v*(1.685-.146*v)+h;
   return end?[x*s,y,z*u]:[x*u,y,z*s]
  };
  for(let i=0;i<5;i++){
   const a=i/5,c=(i+1)/5;
   b.quad(point(-1,a),point(-1,c),point(1,c),point(1,a),cedar)
  }
  for(let i=0;i<6;i++){
   const top=i*.154,limit=i===5?1:top+.213;
   const n=Math.ceil((end?7*limit:2.06+6.97*limit)/.298);
   for(let j=0;j<n;j++){
    const mid=-1+(2*j+1)/n,w=1.067/n;
    const low=limit-.021*rand(),tip=low-.029-.015*rand(),curl=.096+rand()*.073;
    const a=mid-w,d=mid+w;
    const p=point(a,top,.014),q=point(mid,top,.036),r=point(d,top,.014);
    const l=point(a,tip,.082),m=point(mid,tip,.128),h=point(d,tip,.082);
    const f=point(mid+(rand()-.5)*w,low,.1-curl);
    const color=tones[Math.floor(rand()*tones.length)];
    b.quad(p,l,m,q,color);b.quad(q,m,h,r,color);
    b.tri(l,f,m,color);b.tri(m,f,h,color)
   }
  }
 }
 // Bundles lashed along the crown and reinforced hips.
 b.tube(-1.19,5.878,0,1.19,5.878,0,.086,.086,palm);
 b.tube(-4.1,4.252,.082,4.1,4.252,.082,.079,.079,oak);
 for(let j=-2;j<=2;j++)b.tube(.469*j-.048,5.878,0,.469*j+.048,5.878,0,.091,.091,rope);
 for(const s of sides){
  b.tube(-4.34,4.25,s*3.087,4.34,4.25,s*3.087,.11,.11,cedar);
  b.tube(s*4.066,4.252,-3.34,s*4.066,4.252,3.34,.11,.11,oak);
  for(const x of [-4.37,-2.78,-1.4,0,1.4,2.78,4.37])
   b.tube(x,4.241,s*3.42,x*.229,5.775,0,.073,.062,palm,6);
  for(const z of [-2.26,-1.11,0,1.11,2.26])
   b.tube(s*4.39,4.237,z,s*1.055,5.779,0,.073,.063,palm,6)
  // Tie the three existing menu hangers into the bamboo roof supports.
  const hooks=[[s*2.825,3.62],[s*4.3,1.795],[s*4.3,-1.795]];
  for(const [x,z] of hooks){
   b.tube(x,4.74,z,x*.928,4.251,z*.921,.046,.071,oak,6);
   b.tube(x,4.678,z,x,4.739,z,.057,.055,rope,6)
  }
 }
}

function posts(b){
 for(const s of sides)for(const dir of [-1,0,1]){
  const x=3.85*s,z=2.85*dir;
  const stem=[[.449,.194]];
  for(const y of [.709,1.277,1.861,2.622,3.288,4.139]){
   stem.push([y,.186,y===2.622?dark:y<1?cedar:palm],[y+.061,.188,y>3.5||y<1?rope:cedar],
    [y+.087,.149,honey])
  }
  stem.push([4.381,.139,palm]);
  profile(b,x,z,8,stem);
  b.tube(x,3.658,z,x-s*.783,4.341,z,.066,.071,oak,6);
  if(!dir)continue;
  b.tube(x,3.661,z,x,4.337,z-dir*.793,.065,.073,oak,6);
  // Small hand-carved faces between the nodes, with inset eyes and teeth.
  for(const k of sides){
   b.box(x+k*.082,2.443,z+dir*.144,.155,.053,.051,honey,0,0,k*.358);
   b.box(x+k*.078,2.374,z+dir*.148,.082,.048,.04,mint,0,0,k*.128);
   b.box(x+k*.05,2.109,z+dir*.154,.066,.049,.036,cream);
   b.box(x+k*.064,2.051,z+dir*.147,.135,.044,.029,coral,0,0,k*.22)
  }
  b.tri([x,2.432,z+dir*.191],[x-.049,2.202,z+dir*.19],[x+.049,2.202,z+dir*.19],sun);
  for(const h of [.926,1.475,2.765,3.448]){
   b.tri([x-.129,h,z+dir*.187],[x+.129,h,z+dir*.187],[x,h+.229,z+dir*.187],jade);
   b.tri([x-.066,h+.038,z+dir*.19],[x+.066,h+.038,z+dir*.19],[x,h+.166,z+dir*.19],honey)
  }
 }
}

function lantern(b){
 const m='glow:#ffb750';
 profile(b,0,0,8,[[-.269,.014],[-.25,.118,dark],[-.211,.13,dark],
  [-.11,.177,m],[-.084,.184,rope],[0,.197,m],[.084,.184,m],
  [.11,.177,rope],[.211,.13,m],[.25,.118,dark],[.269,0,dark]]);
 b.tube(0,-.268,0,0,-.412,0,.015,.053,coral,7)
}

function seat(b){
 // Each splayed leg meets the foot rail below a piped, woven seat.
 for(let j=0;j<3;j++){
  const a=j*tau/3+.262,c=Math.cos(a),s=Math.sin(a);
  b.tube(c*.147,.667,s*.147,c*.189,-.001,s*.189,.036,.029,oak,6)
 }
 b.torus(0,.233,0,.172,.017,gold,pi/2,0,0,8);
 profile(b,0,0,10,[[.608,.001],[.608,.182,dark],[.669,.212,dark],
  [.693,.212,honey],[.753,.181,'fabric:#fa7251'],[.753,0,'fabric:#1caaa1']])
}

function bar(b){
 b.box(0,.932,1.953,5.996,.957,.901,dark);
 for(let i=-13;i<=13;i++)b.box(.222*i,.934,2.408,.211,.884,.056,i%3?jade:'paint:#167b75');
 for(const y of [.559,1.345])b.box(0,y,2.442,6.047,.066,.052,honey);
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
 b.box(0,1.429,1.912,6.082,.111,1.108,cedar);
 for(let j=0;j<4;j++)b.box(0,1.508,1.502+.276*j,6.111,.075,.27,[oak,palm,oak,palm][j]);
 b.box(0,1.457,2.47,6.106,.043,.033,gold);
 for(const s of sides){
  b.box(s*2.694,.911,.341,.609,.924,2.18,dark);
  for(let j=0;j<10;j++)b.box(s*3.013,.943,-.69+.216*j,.045,.803,.205,j%2?oak:palm);
  b.box(s*2.704,1.413,.311,.681,.126,2.104,cedar);
  b.box(s*2.704,1.508,.311,.704,.074,2.101,palm);
  for(const y of [.553,1.294])b.box(s*3.04,y,.291,.043,.092,2.233,jade);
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
 profile(b,x,z,6,[[y,r],[y+.171*h,r,tint],[y+.459*h,r,i%3?cream:mint],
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
 b.box(0,.885,-2.589,4.45,.874,.58,dark);
 for(let i=-9;i<=9;i++)b.box(.23*i,.87,-2.889,.216,.729,.042,i%3?jade:ocean);
 for(const x of [-2.228,0,2.228]){
  b.box(x,1.963,-2.724,.118,3.017,.158,cedar);
  for(const y of [1.395,2.151,2.907])b.box(x,y,-2.71,.142,.083,.219,rope)
 }
 for(let i=0;i<3;i++){
  const y=1.32+.756*i;
  b.box(0,y,-2.602,4.562,.086,.636,palm);
  for(const s of sides)b.box(0,y+.025,-2.602+s*.311,4.583,.078,.049,cedar);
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
 b.box(0,3.478,-2.759,4.659,.131,.361,dark);
 for(const s of sides){
  b.box(1.41*s,3.805,-2.81,.086,.646,.095,cedar);
  b.box(1.41*s,3.785,-2.741,.09,.14,.19,rope)
 }
 b.box(0,3.812,-2.928,3.488,.71,.116,oak);
 b.sign('TIKI BAR',0,3.812,-2.993,3.376,.597,'#0b484b','#ffd679',pi);
 // Fruit baskets on the opposite side from the three playable drink samples.
 for(const j of [0,1]){
  const x=-2.363+j*.843;
  b.tube(x,1.546,2.019,x,1.707,2.019,.247,.367,oak,10);
  b.tube(x,1.673,2.019,x,1.714,2.019,.371,.375,rope,10);
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   b.ball(x+.202*Math.cos(a),1.782,2.019+.202*Math.sin(a),.126,.136,.128,
    j?'paint:#a1d632':'paint:#ff9828',7)
  }
  b.ball(x,1.939,2.019,.147,.132,.143,j?'paint:#bfe337':'paint:#ffab22',7);
  b.tri([x,2.067,2.028],[x+.16,2.166,2.041],[x+.116,2.063,2.075],'leaf:#3d9c48')
 }
 for(const s of sides)b.repeat('Coconut',s*2.689,1.547,.245,s*.67,coconut)
}

function grasses(b){
 // Bent blades and broader split leaves gather at the shaded deck edge.
 function tuft(b){
  const x=0,z=0,k=1;
  for(let i=0;i<11;i++){
   const a=i*2.399+k,s=Math.sin(a),c=Math.cos(a),r=.138+.142*(.5+.5*Math.sin(i*11+k));
   const h=.25+.42*(1-r/.319)+.087*Math.sin(k+i*5),w=i%3?.029:.069;
   const p=[x+.026*s,-.012,z+.026*c];
   const l=[x+r*.49*s-c*w,h*.733,z+r*.49*c+s*w];
   const m=[x+r*.37*s,h*.782,z+r*.37*c];
   const d=[x+r*.49*s+c*w,h*.733,z+r*.49*c-s*w];
   const t=[x+r*s,h,z+r*c],color=['leaf:#7baa41','leaf:#bcca4c','leaf:#268d67'][i%3];
   b.tri(p,l,m,color);b.tri(p,m,d,color);b.tri(l,t,m,color);b.tri(m,t,d,color)
  }
 }
 for(const s of sides){
  for(const [x,z,k] of [[3.972,2.909,1],[3.681,3.045,2],[4.033,1.666,5],[4.025,-2.62,6],
   [3.793,-3.034,3],[2.581,-3.011,4],[2.201,-3.06,2],[4.046,-.18,5]])
   b.repeat('Tiki grass',s*x,0,z,k*s,tuft,.85+k*.052)
 }
}

export function buildTiki(kit){
 const b=kit.build('Tiki Bar',tikiSpot.x,0,tikiSpot.z);
 deck(b);posts(b);thatch(b);bar(b);stock(b);grasses(b);
 for(const s of sides){
  for(const [x,y,z] of [[3.47,3.302,3.051],[3.132,3.345,-2.957],[2.67,3.498,.082]]){
   b.tube(s*x,y+.22,z,s*x,4.303,z,.014,.014,rope,5);
   b.repeat('Tiki lantern',s*x,y,z,0,lantern)
  }
 }
 b.finish()
}
