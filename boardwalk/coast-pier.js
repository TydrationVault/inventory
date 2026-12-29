import {hangLights} from './coast-strings.js';
import {pierPlan,arcadeRails,arcadePiles,trainerDeck} from './layout.js?v=0728212e06';
// Replacement piers. Keep the collision and interaction coordinates in
// land, dock and fishing-route as the source of all walking heights.
import {pierY,rampHeight as deck,rampEnd,underpassStart,pierStairs} from './promenade-layout.js';
import {entranceWidth} from './land.js?v=2612271115';
import {pierPiles} from './beach.js?v=7f56554600';
import {centerZ,radius,railR,pileR,steps,turn,polar,seatR,seatArc,curvedSeats,planterPositions} from './dock.js?v=7f56554600';
import {buildHarbor,fishingPier,buildLadders,course,decking,pile,rail,span,baluster,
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

// Each slat is cut on the same radius as the seat. The inner edge uses
// shorter cuts so there are no open seams when viewed from the water.
function curvedBench(b){
 const p=(a,r,h)=>[r*Math.sin(a),h,seatR-r*Math.cos(a)];
 function slat(r,h,d,t,m){
  const n=7,span=seatArc/n;
  for(let j=0;j<n;j++){
   const a=(2*j+1-n)*span;
   b.box(...p(a,r*Math.cos(span),h),2*(r+d*.5)*Math.sin(span),t,d,m,0,-a)
  }
 }
 for(const j of [-1,0,1]){
  const a=j*seatArc*.857;
  for(const s of sides){
   b.box(...p(a,seatR+.187*s,.201),.077,.394,.089,navy,0,-a);
   b.box(...p(a,seatR+.187*s,.039),.138,.071,.137,iron,0,-a)
  }
  b.box(...p(a,seatR,.393),.106,.082,.553,navy,0,-a);
  b.box(...p(a,seatR+.287,.699),.063,.643,.066,navy,0,-a);
  if(j){
   b.box(...p(a,seatR-.226,.574),.059,.241,.063,blue,0,-a);
   b.box(...p(a,seatR,.703),.132,.07,.542,pine,0,-a);
   b.box(...p(a,seatR,.662),.103,.035,.515,gold,0,-a)
  }
  for(let i=0;i<3;i++){
   const r=seatR+.171+i*.022,h=.614+i*.148;
   b.tube(...p(a,r,h),...p(a,r-.016,h),.017,.017,gold,6)
  }
 }
 for(let j=-2;j<=2;j++)slat(seatR+.096*j,.449,.089,.062,j%2?pine:oak);
 slat(seatR-.229,.362,.067,.113,cedar);
 for(let i=0;i<3;i++)slat(seatR+.209+i*.022,.614+i*.148,.067,.128,i%2?oak:pine);
 slat(seatR+.254,1.004,.117,.049,blue);
 slat(seatR+.186,.997,.02,.019,gold)
}
function planter(b){
 const soil='stone:#694335',deep='leaf:#198e67',fern='leaf:#4cb863',lime='leaf:#b5d455';
 // Tapered cedar tub with three enamel hoops and a rolled lip.
 b.tube(0,.028,0,0,.521,0,.302,.391,navy,12);
 for(let i=0;i<12;i++){
  const a=i*pi/6,rad=.348;
  b.box(rad*Math.sin(a),.281,rad*Math.cos(a),.155,.473,.057,i%2?pine:oak,0,a)
 }
 for(const [y,r] of [[.06,.385],[.394,.393],[.511,.418]])
  b.tube(0,y-.033,0,0,y+.024,0,r,r,y>.45?blue:navy,12);
 b.tube(0,.471,0,0,.492,0,.404,.404,gold,12);
 b.tube(0,.533,0,0,.54,0,.373,.373,soil,12);
 // Broad creased leaves with a different silhouette on each whorl.
 for(let i=0;i<18;i++){
  const a=i*2.4,u=Math.cos(a),v=Math.sin(a),j=i%3;
  const reach=[.507,.364,.268][j],h=[.262,.421,.532][j];
  const point=(r,dy,d=0)=>[r*u-d*v,.54+dy,r*v+d*u];
  const bottom=point(.037,0),ridge=point(.71*reach,h),tip=point(reach,.674*h);
  for(const s of sides){
   const edge=point(.607*reach,.805*h,s*(.076+j*.012));
   b.tri(bottom,ridge,edge,s<0?deep:fern);
   b.tri(ridge,tip,edge,s<0?fern:lime)
  }
 }
 for(let i=0;i<5;i++){
  const a=i*2.4,x=.26*Math.cos(a),z=.266*Math.sin(a),h=.946+.074*(i%3);
  b.tube(0,.52,0,x,h,z,.013,.009,deep,4);
  const petals=i%2?'leaf:#ff7252':'leaf:#f2a533';
  for(let j=0;j<5;j++){
   const leaf=k=>[x+.099*Math.cos(k),h+.044,z+.099*Math.sin(k)];
   b.tri([x,h,z],leaf(j*1.256),leaf(j*1.256+.93),petals)
  }
  b.ball(x,h+.035,z,.03,.033,.028,cream,5)
 }
}

// A closed cedar stairway from the raised deck to the sand. The treads,
// stringers and sloping rails follow pierStairs in promenade-layout.js.
function stairway(b,s){
 const {z,half,from,to,risers:n}=pierStairs,top=deck(z),run=(to-from)/n,w=2*half;
 const L=Math.hypot(to-from,top),roll=-s*Math.atan2(top,to-from),mid=s*(from+to)/2;
 for(let i=0;i<n;i++){
  const x=s*(from+(i+.5)*run),h=top*(1-(i+.5)/n);
  b.caster(true);
  b.box(x,h/2-.03,z,run+.004,h+.02,w-.17,i%3?cedar:'wood:#ba6f3a');
  b.caster(false);
  for(const j of [-1,1])b.box(x+j*run/4,h-.012,z,run/2-.009,.038,w-.13,['wood:#dea367','wood:#dc995a','wood:#e7a968','wood:#d59a64'][(2*i+(j+1)/2+(i>>2))%4]);
  b.box(x+s*(run/2-.02),h-.006,z,.046,.036,w-.12,pine);
  if(i%4===1)b.box(x+s*(run/2-.045),h+.0135,z,.03,.006,w-.5,amber)
 }
 for(const t of [-1,1]){
  const Z=z+t*(half-.09);
  b.box(mid,top/2-.04,Z,L,.2,.12,navy,0,0,roll);
  b.box(mid,top/2+.005,Z+t*.063,L-.05,.03,.012,gold,0,0,roll);
  for(const H of [.332,.61,.984]){
   const cap=H>.9;
   b.box(mid,top/2+H,Z,L+.02,cap?.095:.068,cap?.15:.074,cap?pine:oak,0,0,roll)
  }
  for(let i=0;i<=3;i++){const f=i/3;baluster(b,s*(from+(to-from-.08)*f),top*(1-f*(to-from-.08)/(to-from)),Z)}
  b.box(s*(to-.08),1.03,Z,.17,.028,.17,amber);
  b.box(s*from,top+1.03,Z,.17,.028,.17,amber)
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
   const h=.573;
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
  rail(b,x,rampEnd,x,pierStairs.z-pierStairs.half+.09,deck(rampEnd));
  rail(b,x,pierStairs.z+pierStairs.half-.09,x,59,deck(rampEnd));
  stairway(b,s);
  rail(b,x,59,x,66,pierY);
  pile(b,pierPlan.pile*s,64.81,deck(64.81));
 }
 b.finish()
}

function arcade(kit){
 const b=kit.build('Pier • games and fishing');
 const {edge,laserEdge}=pierPlan;
 decking(b,-edge,edge,66,96);
 decking(b,-laserEdge,-edge,90.6,95.6);
 decking(b,edge,trainerDeck.edge,trainerDeck.start,trainerDeck.end);
 for(const section of arcadeRails)rail(b,...section);
 for(const [x,z] of arcadePiles)pile(b,x,z);
 for(const s of sides){
  b.box(s*(pierPlan.front-.53),pierY+.008,81,.078,.016,29.92,gold);
  b.box(s*(pierPlan.front-.63),pierY+.008,81,.064,.016,29.92,navy);
  for(const z of [67,71,75,79,83,87,91,95]){
   b.box(s*(pierPlan.front-.583),pierY+.019,z,.104,.01,.29,amber);
   b.box(s*(pierPlan.front-.583),pierY+.019,z-.261,.104,.01,.076,gold)
  }
  // Seating faces the lane from the intervals between neighboring booths.
  for(const z of [73,s>0?80.2:81])b.repeat('Arcade benches',s*pierPlan.bench,pierY,z,-s*pi/2,bench)
 }
 fishingPier(b);
 b.finish()
}

// Clip the two end boards of each row against the actual 50-sided apron.
// The central rectangles still share the instanced plank geometry.
function roundDeck(b){
 const ring=Array.from({length:steps/2+1},(_,i)=>polar(radius,i*turn,pierY));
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
 b.tube(0,pierY-.50,centerZ,0,pierY-.079,centerZ,radius,radius,dark,steps);
 b.box(0,pierY-.275,97.696,2*pierPlan.stem,.397,3.392,dark);
 b.caster(false);
 const length=centerZ+radius-96,n=Math.round(length/.366);
 for(let i=0;i<n;i++){
  const z=96+length*i/n+.004,Z=96+length*(i+1)/n-.004;
  const w=edge(z),W=edge(Z),cut=Math.max(0,Math.min(w,W)-1.257-i%3*.18);
  if(cut>.01)course(b,-cut,cut,z-.004,Z+.004,pierY,pierY,i);
  for(const s of sides){
   const a=[s*(cut+.005),pierY,z],A=[s*(cut+.005),pierY,Z];
   const c=[s*w,pierY,z],C=[s*W,pierY,Z];
   b.quad(a,A,C,c,[oak,pine,'wood:#d3884c'][i%3]);
   b.quad(c,C,[C[0],pierY-.099,Z],[c[0],pierY-.099,z],cedar)
  }
 }
 for(let i=0;i<steps;i++){
  const a=i*turn,t=a+turn;
  if(i%2===0){
   const [x,,z]=polar(pileR,a,0);pile(b,x,z)
  }
  if(i<3||i>=steps-3)continue;
  for(const [r,R,m] of [[radius-1.06,radius-.95,navy],[radius-.95,radius-.885,gold]]){
   b.quad(polar(r,a,pierY+.009),polar(r,t,pierY+.009),polar(R,t,pierY+.009),polar(R,a,pierY+.009),m)
  }
  const [x,,z]=polar(railR,a,0),[X,,Z]=polar(railR,t,0);
  const u=(x+X)/2,v=(z+Z)/2;
  b.box(u,pierY-.193,v,2*radius*Math.sin(turn/2)+.042,.162,.493,navy,0,-(a+t)/2);
  if(i===12||i===37)continue;
  baluster(b,x,pierY,z,-a);span(b,x,pierY,z,X,pierY,Z);
  if(i===11||i===36||i===46)baluster(b,X,pierY,Z,-t);
  if(i%2===0)b.box(u,pierY+.988,v,.192,.07,.18,amber,0,-(a+t)/2)
 }
 for(const q of curvedSeats)b.repeat('Laminated oak seats',q.x,q.y,q.z,-q.arc,curvedBench);
 for(const [x,y,z] of planterPositions)b.repeat('Flower barrels',x,y,z,Math.atan2(x,z-centerZ),planter);
}

// Marquetry at the original quest origin. The inner surface is cut into
// timber sectors around the sixteen rays. Metal ticks follow the bezel.
function compass(b){
 const teal='paint:#12928e',pale='paint:#97dfce',goldLeaf='metal:#ffda72';
 const dot=(r,a,h=pierY+.018)=>polar(r,a,h);
 function ring(r,R,m,h=pierY+.016,n=64){
  for(let i=0;i<n;i++){
   const a=2*pi*i/n,t=2*pi*(i+1)/n;
   b.quad(dot(r,a,h),dot(r,t,h),dot(R,t,h),dot(R,a,h),m)
  }
 }
 b.tube(0,pierY+.002,centerZ,0,pierY+.009,centerZ,3.606,3.606,dark,64);
 ring(3.529,3.6,gold);ring(3.326,3.529,navy);ring(3.275,3.326,goldLeaf);
 ring(2.966,3.275,teal);ring(2.926,2.966,cream);
 for(let i=0;i<64;i++){
  const a=i*pi/32,len=i%4?.069:.138;
  b.quad(dot(3.437-len/2,a-.005,pierY+.021),dot(3.437-len/2,a+.005,pierY+.021),
   dot(3.437+len/2,a+.005,pierY+.021),dot(3.437+len/2,a-.005,pierY+.021),i%4?gold:amber);
  if(i%2===0&&i%16)b.tri(dot(3.248,a-.024,pierY+.021),dot(i%4?3.091:3.003,a,pierY+.021),
   dot(3.248,a+.024,pierY+.021),i%4?cream:goldLeaf)
 }
 for(let i=0;i<16;i++){
  const a=i*pi/8,d=pi/16,h=pierY+.014;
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
 // Cardinal letters are individual brass inlays in the enamel ring.
 // The joints leave the dial legible even when the texture atlas downsizes.
 const letters=[
  [[-1,-1],[-1,1],[1,-1],[1,1]],
  [[1,1],[-1,1],[-1,-1],[1,-1],null,[-1,0],[.62,0]],
  [[1,1],[-.65,1],[-1,.65],[-1,.26],[-.55,0],[.55,0],[1,-.26],[1,-.65],[.65,-1],[-1,-1]],
  [[-1.29,1],[-.83,-1],[0,.33],[.83,-1],[1.29,1]]
 ];
 for(let i=0;i<4;i++){
  const a=i*pi/2,line=letters[i];
  const vertex=([u,v],x,z)=>[3.118*Math.sin(a)-.097*u+x,pierY+.025,centerZ-3.118*Math.cos(a)+.119*v+z];
  for(let k=1;k<line.length;k++){
   const p=line[k-1],q=line[k];if(!p||!q)continue;
   const side=Math.atan2(.119*(q[1]-p[1]),-.097*(q[0]-p[0]));
   const x=.024*Math.sin(side),z=-.024*Math.cos(side);
   b.quad(vertex(p,x,z),vertex(q,x,z),vertex(q,-x,-z),vertex(p,-x,-z),cream)
  }
 }
 b.tube(0,pierY+.014,centerZ,0,pierY+.027,centerZ,.308,.299,gold,24);
 b.tube(0,pierY+.027,centerZ,0,pierY+.031,centerZ,.216,.215,navy,24);
 b.tube(0,pierY+.031,centerZ,0,pierY+.036,centerZ,.117,.113,amber,12)
}

export function buildPier(kit){
 approach(kit);
 arcade(kit);
 const plaza=kit.build('Pier • compass landing');
 roundDeck(plaza);compass(plaza);
 plaza.finish();
 buildHarbor(kit);buildLadders(kit);hangLights(kit)
}
