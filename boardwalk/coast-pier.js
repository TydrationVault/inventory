import {hangLights} from './coast-strings.js';
import {pierPlan,arcadeRails,arcadePiles} from './layout.js?v=0728212e06';
// Replacement piers. Keep the collision and interaction coordinates in
// land, dock and fishing-route as the source of all walking heights.
import {rampHeight as deck,rampEnd,underpassStart} from './promenade-layout.js';
import {entranceWidth} from './land.js?v=2612271115';
import {pierPiles} from './beach.js?v=7f56554600';
import {centerZ,radius,railR,steps,turn,polar} from './dock.js?v=7f56554600';
import {buildHarbor,fishingPier,swimLadder,course,decking,pile,rail,span,baluster,
 oak,cedar,pine,navy,blue,iron,gold,cream,amber,dark} from './harbor518.js';

const sides=[-1,1],pi=Math.PI;

// +Z is the seat front. Stand the back against the rail and face inward.
function bench(b){
 for(const s of sides){
  const x=s*.667;
  for(const d of sides){
   b.box(x,.222,d*.132,.068,.46,.062,navy,d*.11);
   b.box(x,.029,d*.155,.101,.051,.089,iron)
  }
  b.box(x,.448,0,.078,.073,.402,navy);
  b.box(x,.681,-.147,.061,.567,.063,navy,-.121);
  b.box(x,.565,.138,.047,.216,.06,navy);
  b.box(x,.671,.008,.091,.061,.361,oak);
  b.box(x,.643,.149,.084,.04,.062,gold)
 }
 b.box(0,.217,0,1.346,.065,.065,blue);
 for(let i=-1;i<=1;i++)b.box(0,.499,i*.126,1.534,.053,.119,i?pine:oak);
 for(let j=0;j<3;j++){
  const y=.641+.133*j;
  b.box(0,y,-.098-(y-.6)*.121,1.623,.117,.054,j===2?pine:oak,-.121);
  for(const s of sides)b.box(.663*s,y,-.067-(y-.6)*.121,.031,.031,.012,gold)
 }
}

function approach(kit){
 const b=kit.build('Pier • sand crossing');
 b.caster(false);
 // Every change of grade or width terminates one plank course.
 const cuts=[-1,1,7,underpassStart,rampEnd,59,66];
 let row=0;
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],length=cuts[j]-a,n=Math.round(length/.379);
  const end=cuts[j],w=entranceWidth(a),W=entranceWidth(end);
  const y=deck(a),Y=deck(end);
  // The joist follows both the change of grade and the tapered entrance.
  b.caster(true);
  b.quad([-w,y-.077,a],[-W,Y-.077,end],[W,Y-.077,end],[w,y-.077,a],dark);
  b.quad([-w,y-.311,a],[w,y-.311,a],[W,Y-.311,end],[-W,Y-.311,end],cedar);
  b.caster(false);
  for(const s of sides){
   const x=s*w,X=s*W;
   b.quad([x,y-.321,a],[X,Y-.321,end],[X,Y-.059,end],[x,y-.059,a],navy);
   b.quad([x,y-.199,a],[X,Y-.199,end],[X,Y-.16,end],[x,y-.16,a],gold);
   // Keep the low part of the incline closed to players and ATVs.
   // Conforming cedar boards finish exactly where the underpass begins.
   if(end<=underpassStart){
    for(let i=0;i<n;i++){
     const z=a+length*i/n+.003,Z=a+length*(i+1)/n-.003;
     const u=s*(entranceWidth(z)-.068),v=s*(entranceWidth(Z)-.068);
     b.quad([u,-.03,z],[v,-.03,Z],[v,deck(Z)-.28,Z],[u,deck(z)-.28,z],
      i%3===0?'wood:#c27c43':i%3===1?cedar:'wood:#ba6f3a')
    }
    const pitch=-Math.atan2(length,X-x);
    b.box((x+X)/2,.026,(a+end)/2,Math.hypot(X-x,length),.096,.156,dark,0,pitch)
   }
  }
  for(let i=0;i<n;i++){
   const z=a+i*length/n,Z=a+(i+1)*length/n;
   const width=entranceWidth((z+Z)*.5);
   course(b,-width,width,z,Z,deck(z),deck(Z),row++)
  }
 }
 const lip=deck(underpassStart)-.31;
 b.caster(true);
 b.box(0,lip/2-.016,underpassStart-.081,2*pierPlan.stem-.116,lip+.032,.158,navy);
 b.caster(false);
 for(let i=-8;i<=8;i++)b.box(.346*i,lip/2,underpassStart,.334,lip,.018,i%3?cedar:'wood:#b77543');
 b.box(0,lip-.09,underpassStart,6.06,.176,.116,dark);
 // The paired edge bents leave the full middle of the underpass clear.
 // Their feet, including the wide ATV crossing, match the collision list.
 for(const [x,z] of pierPiles){
  b.caster(true);
  b.box(x,1.347,z,.36,2.994,.36,cedar);
  b.caster(false);
  b.box(x,.202,z,.369,.163,.369,iron);
  b.box(x,2.194,z,.381,.134,.381,blue);
  b.box(x,2.244,z,.386,.036,.386,gold);
  b.box(x,2.792,z,.468,.161,.472,iron);
  for(const s of sides){
   const h=z===59&&s>0?.373:.573;
   b.box(x,2.377+h/2,z+s*.664,.196,.214,Math.hypot(h,1.272),oak,-s*Math.atan(h/1.272));
   b.box(x+s*.194,2.444,z,.044,.072,.072,gold)
  }
 }
 for(const z of [13,17,21,25,29,33,37,41,45,49,53,57,59])
  b.box(0,deck(z)-.319,z,2*pierPlan.stem-.2,.149,.204,cedar);
 for(const s of sides){
  const x=pierPlan.rail*s;
  // Both axes and the height change along the first return. Run a
  // local X beam along its true three-dimensional direction.
  for(const [a,c] of [[-1,1],[1,7]]){
   const u=s*(entranceWidth(a)-.1),v=s*(entranceWidth(c)-.1);
   const dy=deck(c)-deck(a),h=Math.hypot(c-a,v-u);
   for(const H of [.331,.612,.984]){
    const cap=H>.9;
    b.box((u+v)/2,(deck(a)+deck(c))/2+H,(c+a)/2,Math.hypot(h,dy)+.015,
     cap?.098:.064,cap?.163:.074,cap?pine:oak,0,-Math.atan2(c-a,v-u),Math.atan2(dy,h))
   }
  }
  for(const z of [-1,1,3.97,5.5])baluster(b,s*(entranceWidth(z)-.1),deck(z),z);
  rail(b,x,7,x,rampEnd,deck(7),deck(rampEnd));
  rail(b,x,rampEnd,x,59,deck(rampEnd));
  rail(b,x,59,x,66,deck(59),2);
  pile(b,pierPlan.pile*s,64.81,deck(64.81));
 }
 b.finish()
}

function arcade(kit){
 const b=kit.build('Pier • games and fishing');
 const {edge,laserEdge}=pierPlan;
 decking(b,-edge,edge,66,96);
 decking(b,-laserEdge,-edge,90.6,95.6);
 for(const section of arcadeRails)rail(b,...section);
 for(const [x,z] of arcadePiles)pile(b,x,z);
 for(const s of sides){
  b.box(s*2.87,2.008,81,.078,.016,29.92,gold);
  b.box(s*2.77,2.008,81,.064,.016,29.92,navy);
  for(const z of [67,71,75,79,83,87,91,95]){
   b.box(s*2.817,2.019,z,.104,.01,.29,amber);
   b.box(s*2.817,2.019,z-.261,.104,.01,.076,gold)
  }
  // Seating faces the lane from the intervals between neighboring booths.
  for(const z of [73,s>0?80.2:81])b.repeat('Arcade benches',s*5.696,2,z,-s*pi/2,bench)
 }
 fishingPier(b);
 b.finish()
}

// Clip the two end boards of each row against the actual 50-sided apron.
// The central rectangles still share the instanced plank geometry.
function roundDeck(b){
 const ring=Array.from({length:steps/2+1},(_,i)=>polar(radius,i*turn,2));
 function edge(z){
  let x=0;
  for(let i=1;i<ring.length;i++){
   const [u,,a]=ring[i-1],[v,,c]=ring[i];
   if(z>c)continue;
   x=u+(v-u)*(z-a)/(c-a);break
  }
  return Math.max(z<=99.5?pierPlan.stem:0,x)
 }
 b.caster(true);
 b.tube(0,1.50,centerZ,0,1.921,centerZ,radius,radius,dark,steps);
 b.box(0,1.725,97.696,2*pierPlan.stem,.397,3.392,dark);
 b.caster(false);
 const n=96;
 for(let i=0;i<n;i++){
  const z=96+35*i/n+.004,Z=96+35*(i+1)/n-.004;
  const w=edge(z),W=edge(Z),cut=Math.max(0,Math.min(w,W)-1.257-i%3*.18);
  if(cut>.01)course(b,-cut,cut,z-.004,Z+.004,2,2,i);
  for(const s of sides){
   const a=[s*(cut+.005),2,z],A=[s*(cut+.005),2,Z];
   const c=[s*w,2,z],C=[s*W,2,Z];
   b.quad(a,A,C,c,[oak,pine,'wood:#d3884c'][i%3]);
   b.quad(c,C,[C[0],1.901,Z],[c[0],1.901,z],cedar)
  }
 }
 for(let i=0;i<steps;i++){
  const a=i*turn,t=a+turn;
  if(i%2===0){
   const [x,,z]=polar(15.48,a,0);pile(b,x,z)
  }
  if(i<2||i>=steps-2)continue;
  for(const [r,R,m] of [[14.94,15.05,navy],[15.05,15.115,gold]]){
   b.quad(polar(r,a,2.009),polar(r,t,2.009),polar(R,t,2.009),polar(R,a,2.009),m)
  }
  const [x,,z]=polar(railR,a,0),[X,,Z]=polar(railR,t,0);
  const u=(x+X)/2,v=(z+Z)/2;
  b.box(u,1.807,v,2.06,.162,.493,navy,0,-(a+t)/2);
  if(i===12||i===37)continue;
  baluster(b,x,2,z,-a);span(b,x,2,z,X,2,Z);
  if(i===11||i===36||i===47)baluster(b,X,2,Z,-t);
  if(i%2===0)b.box(u,2.988,v,.192,.07,.18,amber,0,-(a+t)/2)
 }
 for(const i of [5.5,10.5,20.5,29.5,39.5,44.5]){
  const [x,y,z]=polar(15.501,turn*i,2);
  b.repeat('Roundhouse benches',x,y,z,-turn*i,bench)
 }
 swimLadder(b,-16,115,2,-1);
 swimLadder(b,16,115,2,1)
}

// Marquetry at the original quest origin. The inner surface is cut into
// timber sectors around the sixteen rays. Metal ticks follow the bezel.
function compass(b){
 const teal='paint:#12928e',pale='paint:#97dfce',goldLeaf='metal:#ffda72';
 const dot=(r,a,h=2.018)=>polar(r,a,h);
 function ring(r,R,m,h=2.016,n=64){
  for(let i=0;i<n;i++){
   const a=2*pi*i/n,t=2*pi*(i+1)/n;
   b.quad(dot(r,a,h),dot(r,t,h),dot(R,t,h),dot(R,a,h),m)
  }
 }
 b.tube(0,2.002,centerZ,0,2.009,centerZ,3.606,3.606,dark,64);
 ring(3.529,3.6,gold);ring(3.326,3.529,navy);ring(3.275,3.326,goldLeaf);
 ring(2.966,3.275,teal);ring(2.926,2.966,cream);
 for(let i=0;i<64;i++){
  const a=i*pi/32,len=i%4?.069:.138;
  b.quad(dot(3.437-len/2,a-.005,2.021),dot(3.437-len/2,a+.005,2.021),
   dot(3.437+len/2,a+.005,2.021),dot(3.437+len/2,a-.005,2.021),i%4?gold:amber);
  if(i%2===0)b.tri(dot(3.248,a-.024,2.021),dot(i%4?3.091:3.003,a,2.021),
   dot(3.248,a+.024,2.021),i%4?cream:goldLeaf)
 }
 for(let i=0;i<16;i++){
  const a=i*pi/8,d=pi/16,h=2.014;
  const r=i%2?1.438:i%4?2.146:2.835;
  const o=[0,h,centerZ],tip=dot(r,a,h),left=dot(.798,a-d,h),right=dot(.798,a+d,h);
  const m=i%2?blue:i%4?teal:navy;
  b.tri(o,tip,left,m);
  b.tri(o,right,tip,i%2?pale:i%4?cream:i===0?'paint:#df6936':goldLeaf);
  for(const s of sides){
   const point=dot(2.926,a,h),quarter=dot(2.926,a+s*d/2,h),edge=dot(2.926,a+s*d,h);
   const root=s<0?left:right;
   b.tri(root,tip,point,i%2?pine:'wood:#f6cd8b');
   b.tri(root,point,quarter,i%2?pine:'wood:#f6cd8b');
   b.tri(root,quarter,edge,i%2?pine:'wood:#f6cd8b')
  }
 }
 b.tube(0,2.014,centerZ,0,2.027,centerZ,.308,.299,gold,24);
 b.tube(0,2.027,centerZ,0,2.031,centerZ,.216,.215,navy,24);
 b.tube(0,2.031,centerZ,0,2.036,centerZ,.117,.113,amber,12)
}

export function buildPier(kit){
 approach(kit);
 arcade(kit);
 const plaza=kit.build('Pier • compass landing');
 roundDeck(plaza);compass(plaza);
 plaza.finish();
 buildHarbor(kit);hangLights(kit)
}
