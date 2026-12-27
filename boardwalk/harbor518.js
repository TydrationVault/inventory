import {pierPlan,arcadeRails,arcadePiles} from './layout.js?v=0728212e06';
// Built into the coast tile buffers, including the lettering, so the
// extended docks add no texture allocations or additional materials.
import {fingers,moor} from './fishing-route5166.js?v=18cdd21ccb';
import {pierPiles} from './beach.js?v=7f56554600';

const oak=0xc08b58,cedar=0x7e4831,ink=0x153954,sea=0x247195,
 brass=0xefb05a,rope=0xf5d8a6,cream=0xfff2d7,red=0xd2473c;
const tau=2*Math.PI;

export function buildHarbor({face,box,post}){
 // Blue cap rails, hand-oiled oak and narrow brass inlays.
 function rail(x,z,X,Z,y=2){
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x),n=Math.ceil(w/2.8);
  for(let i=0;i<=n;i++){
   const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
   box(u,y+.49,v,.135,1,.135,sea);
   box(u,y+.885,v,.156,.079,.156,brass)
  }
  for(const h of [.32,.60,.97])box((x+X)/2,y+h,(z+Z)/2,w+.03,h>.9?.093:.047,h>.9?.15:.052,h>.9?rope:sea,a)
 }
 function deck(x,X,z,Z,y=2){
  box((x+X)/2,y-.156,(z+Z)/2,X-x,.312,Z-z,oak);
  box((x+X)/2,y-.324,(z+Z)/2,X-x+.042,.128,Z-z+.042,ink)
 }
 function pile(x,z,y=2){
  const bottom=-Math.min(9.4,(z-60)*.4+.3);
  box(x,(y+bottom-.32)/2,z,.274,y-bottom-.32,.274,cedar);
  box(x,y-.473,z,.364,.18,.364,sea)
 }

 // Every change of grade ends a span. The deck face is continuous
 // with the tapered entrance. Rails follow the same fall towards the sea.
 const {stem,edge,laserEdge,rail:guard,railEdge}=pierPlan;
 for(const [a,b,A,B] of [[7.015625,8,2+1.15*(7.015625-1)/7,3.15],[8,59,3.15,3.15],[59,66.015625,3.15,2]]){
  face(oak,[-stem,A,a],[-stem,B,b],[stem,B,b],[stem,A,a]);
  for(const s of [-1,1]){
   const x=s*guard;
   if(A===B){rail(x,a,x,b,A);continue}
   const count=Math.ceil((b-a)/2.8);
   for(let i=1;i<=count;i++){
    const y=A+(B-A)*i/count,z=a+(b-a)*i/count;
    box(x,y+.49,z,.135,1,.135,sea);
    box(x,y+.885,z,.156,.079,.156,brass)
   }
   for(const h of [.32,.6,.97]){
    const c=h>.9?rope:sea,w=h>.9?.074:.031,H=h>.9?.09:.046;
    const l=x-w,r=x+w,y=A+h-H/2,Y=B+h-H/2;
    face(c,[l,y,a],[l,Y,b],[l,Y+H,b],[l,y+H,a]);
    face(c,[r,y,a],[r,y+H,a],[r,Y+H,b],[r,Y,b]);
    face(c,[l,y+H,a],[l,Y+H,b],[r,Y+H,b],[r,y+H,a]);
    face(c,[l,y,a],[r,y,a],[r,Y,b],[l,Y,b])
   }
  }
 }
 for(const s of [-1,1])pile(s*pierPlan.pile,64.81,2.195);
 // Beach bents carry the outside girders. The sloping knees sit above
 // head height. No cross timber extends into a walking or driving lane.
 for(let z=9;z<59;z+=4)box(0,2.93,z,2*stem-.21,.281,.188,cedar);
 box(0,2.9,59,2*stem-.21,.23,.24,cedar);
 for(const [x,z] of pierPiles){
  box(x,1.347,z,.36,2.994,.36,cedar);
  box(x,.202,z,.372,.153,.372,ink);
  box(x,2.154,z,.378,.105,.378,sea);
  box(x,2.222,z,.382,.033,.382,brass);
  // The last pair of knees follows the descending span at the water.
  for(const s of [-1,1]){
   const u=x+Math.sign(x)*.043,a=z+s*.061,b=z+s*1.215;
   const h=z===59&&s>0?2.61:2.81;
   const left=u-.103,right=u+.103;
   const l=[left,2.27,a],r=[right,2.27,a],L=[left,2.48,a],R=[right,2.48,a];
   const e=[left,h,b],f=[right,h,b],E=[left,h+.21,b],F=[right,h+.21,b];
   const timber=(...pts)=>face(0x956043,...(s<0?pts.reverse():pts));
   timber(l,r,f,e);timber(L,E,F,R);timber(l,e,E,L);timber(r,R,F,f);timber(e,f,F,E)
  }
 }
 const start=66.015625;
 deck(-edge,edge,start,96);
 deck(-laserEdge,-edge,90.6,95.6);
 deck(-stem,stem,96,99);
 for(const section of arcadeRails)rail(...section);
 for(const [x,z] of arcadePiles)pile(x,z);
 for(const s of [-1,1]){
  box(s*2.87,2.009,81,.078,.016,29.92,brass);
  box(s*2.77,2.009,81,.064,.016,29.92,ink)
 }

 // The fishing T joins the open space between the two shop counters.
 deck(edge,28,86,90);
 deck(28,33,77,99);
 rail(railEdge,86.1,28.12,86.1);
 rail(railEdge,89.9,23.12,89.9);rail(24.88,89.9,28.12,89.9);
 for(const z of [77.12,98.88]){
  rail(28.12,z,28.12,z<86?86.10:89.90);
  rail(28.12,z,32.87,z)
 }
 // Low gunwale at the marks keeps the cast arc clear.
 for(const z of [79,82,85,91,94,97]){
  box(32.91,2.098,z,.176,.196,2.68,ink);
  box(32.91,2.213,z,.176,.038,2.68,brass)
 }
 for(const z of [77.43,83,88,93,98.57])for(const x of [28.42,32.58])pile(x,z);


 // Marina. Ramp uses the same grade and break points as deckLevel().
 const H=moor.height;
 const center=moor.x-7,left=center-1.5,right=center+1.5;
 deck(left,right,60,78.1,H);
 for(let z=60.35;z<78.08;z+=.35){
  face(cedar,[left+.01,H+.004,z],[left+.01,H+.004,z+.013],[right-.01,H+.004,z+.013],[right-.01,H+.004,z])
 }
 for(const [z,X] of fingers){
  const end=z===67?moor.stern:z+1.1;
  deck(right,X,z-1.1,end,H);
  pile(X-.25,z,H);pile(center-.4,z,H);
  // A single upward face per seam instead of buried edges and backs.
  for(let x=right+.12;x<=X-.12;x+=.36){
   const y=H+.005,a=z-1.08,b=end-.02;
   face(cedar,[x,y,a],[x,y,b],[x+.014,y,b],[x+.014,y,a])
  }
  for(const s of [-1,1]){
   box(X-.11,H+.022,z+s*.8,.126,.044,.33,brass);
   box(X-.11,H+.052,z+s*.8,.098,.020,.256,cream)
  }
 }
 face(oak,[left,0,54],[left,H,60],[right,H,60],[right,0,54]);
 for(let i=1;i<24;i++){
  const z=54+i/4,y=H*i/24+.004;
  face(cedar,[left,y,z],[left,y+.002,z+.014],[right,y+.002,z+.014],[right,y,z])
 }
 for(const s of [-1,1]){
  const x=center+s*1.5;
  const a=[x,-.24,54],b=[x,0,54],c=[x,H,60],d=[x,H-.24,60];
  face(cedar,...(s===1?[a,b,c,d]:[d,c,b,a]));
  for(let i=0;i<=3;i++)box(x,(H*i/3+.88)/2,54+i*2,.115,H*i/3+.88,.115,ink);
  for(const h of [.4,.85])face(brass,[x,h,54],[x,h+.08,54],[x,h+.08+H,60],[x,h+H,60]);
  for(const h of [.4,.85])face(brass,[x,h,54],[x,h+H,60],[x,h+.08+H,60],[x,h+.08,54])
 }

 // Paired bright grab rails, amber grip tape and submerged steps.
 function ladder(x,z,top,s=0){
  const piece=(u,y,v,w,h,d,c)=>s?box(x+s*v,y,z+u,d,h,w,c):box(x+u,y,z+v,w,h,d,c);
  for(const side of [-1,1]){
   const u=.51*side;
   piece(u,(top-.34)/2,.166,.101,top+1.82,.105,cream);
   piece(u,top+.705,-.153,.122,.125,.74,brass);
   piece(u,top+.344,-.47,.111,.72,.116,cream);
   for(const y of [top-.13,top+.42])piece(u,y,.166,.12,.147,.126,red)
  }
  for(let y=top-.16;y> -1.09;y-=.32)piece(0,y,.166,1.032,.084,.19,brass);
  for(let k=-2;k<=2;k++)piece(k*.14,top+.015,-.598,.078,.025,.27,cream)
 }
 ladder(-16,115,2,-1);ladder(16,115,2,1);ladder(24,90,2);ladder(center,78.1,H);

 // A masonry base and striped conical tower distinguish the western
 // lighthouse from the low quest beacon in Kai's channel.
 const x=-52,z=118;
 const drum=(a,b,r,R,c,n=16)=>post(x,z,a,b,r,R,c,n);
 drum(-9.3,.74,3.6,3.47,0x584d48);drum(.74,1.09,3.54,3.54,ink);
 drum(1.09,1.27,3.54,3.54,rope);
 for(let k=0;k<5;k++){
  const y=1.27+2*k,r=2.14-k*.183;
  drum(y,y+2,r,r-.183,k%2?red:cream);
  for(const s of [-1,1]){
   box(x+s*(r-.074),y+.81,z,.14,.682,.30,ink);
   box(x,y+.81,z+s*(r-.074),.30,.682,.14,ink)
  }
 }
 drum(11.27,11.66,1.28,1.93,ink);drum(11.66,11.84,1.93,1.93,brass);
 drum(11.84,12.19,1.09,1.09,red);drum(12.19,13.79,.972,.972,0xffde78);
 for(let j=0;j<12;j++){
  const a=tau*j/12,s=Math.sin(a),c=Math.cos(a);
  box(x+s,12.99,z+c,.088,1.68,.088,ink,a);
  box(x+s*1.86,12.27,z+c*1.86,.054,.88,.054,ink,a);
  box(x+Math.sin(a+tau/24)*1.8,12.69,z+Math.cos(a+tau/24)*1.8,.988,.065,.059,ink,-a-tau/24)
 }
 drum(13.79,13.95,1.38,1.38,ink);drum(13.95,14.89,1.41,.12,red);drum(14.89,15.41,.109,.05,brass);
}
