// Built into the coast tile buffers, including the lettering, so the
// extended docks add no texture allocations or additional materials.
import {fingers,moor} from './fishing-route5166.js?v=18cdd21ccb';
import {pierPiles} from './beach.js?v=7f56554600';
import {metalType} from './metal-type.js?v=7f56554600';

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

 // The central thoroughfare remains clear all the way to the compass.
 // Additional spans above open sand. The backing and girders follow
 // lift517() in architecture.js, with unobstructed sand below them.
 for(const [a,b,A,B] of [[7.015625,8,2+1.15*(7.015625-1)/7,3.15],[8,34.015625,3.15,3.15]]){
  face(oak,[-4,A,a],[-4,B,b],[4,B,b],[4,A,a]);
  for(const s of [-1,1]) {
   const x=s*3.9;
   if(a===8)rail(x,a,x,b,3.15);
   else for(const h of [.32,.6,.97]){
    const c=h>.9?rope:sea;
    face(c,[x,A+h,a],[x,A+h+.073,a],[x,B+h+.073,b],[x,B+h,b]);
    face(c,[x,A+h,a],[x,B+h,b],[x,B+h+.073,b],[x,A+h+.073,a])
   }
  }
 }
 // Beach bents carry the outside girders. The sloping knees sit above
 // head height. No cross timber extends into a walking or driving lane.
 for(let z=9;z<59;z+=4)box(0,2.93,z,7.79,.281,.188,cedar);
 box(0,2.9,59,7.79,.23,.24,cedar);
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
 deck(-13.25,13.25,start,96);
 deck(-6.2,6.2,96,99);
 for(const s of [-1,1]){
  rail(3.9*s,start+.1,13.13*s,start+.1);
  rail(13.13*s,start+.1,13.13*s,s===1?86.10:95.9);
  if(s===1)rail(13.13,89.9,13.13,95.9);
  rail(13.13*s,95.9,6.08*s,95.9);
  rail(6.08*s,95.9,6.08*s,100.24);
  for(const z of [66.45,73.5,80.5,87.5,95.5]){
   pile(s*12.8,z);pile(s*4.55,z)
  }
  box(s*5.27,2.009,81,.078,.016,29.92,brass);
  box(s*5.17,2.009,81,.064,.016,29.92,ink)
 }

 // T-shaped fishing pier. No cross-rail between the shop and the bays.
 deck(13.25,28,86,90);
 deck(28,33,77,99);
 rail(13.13,86.1,28.12,86.1);
 rail(13.13,89.9,23.12,89.9);rail(24.88,89.9,28.12,89.9);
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
 for(const z of [86.4,89.6])for(const x of [17,22,26])pile(x,z);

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

 // Flapped sun canopies and raised letters on both approaches to the huts.
 function hut(x,z,name,paint){
  box(x,.47,z,3.96,.94,1.97,paint);
  box(x,.14,z,4,.1,2,ink);
  box(x,.97,z,4,.108,2,oak);
  for(const u of [-1.88,1.88])for(const v of [-.884,.884])box(x+u,1.91,z+v,.124,1.83,.122,cedar);
  box(x,2.78,z,4.26,.14,.06,cedar);
  for(const s of [-1,1]){
   for(let i=0;i<12;i++){
    const X=x-2.33+i*.389,C=i%2?cream:paint;
    const a=[X,2.88,z],b=[X,2.51,z+s*1.34],c=[X+.39,2.51,z+s*1.34],d=[X+.39,2.88,z];
    face(C,a,b,c,d);face(C,d,c,b,a);
    box(X+.1945,2.435,z+s*1.34,.389,.15,.043,C)
   }
   box(x,2.946,z+s*1.33,4.18,.77,.10,ink);
   for(const y of [2.594,3.298])box(x,y,z+s*1.386,4.17,.048,.031,brass);
   // Trim only, no hidden side walls for the relief type.
   const tx=([u,h,d])=>[x+s*u,h,z+s*d];
   const type={panel(a,b,c,d,C){
    if(a[2]!==b[2])return;
    const [A,B,D,E]=[a,b,c,d].map(tx);
    if(a[0]===b[0])face(C,B,D,E);
    else if(c[0]===d[0])face(C,A,B,D);
    else face(C,A,B,D,E)
   }};
   metalType(type,name,0,2.948,1.388,name==='MARINA'?2.45:3.76,.422,.01,.14,true);
   // Each counter carries its own livery, visible from the beach and sea.
   const badge=(c,...pts)=>face(c,...pts.map(([u,h])=>tx([u,h,.991])));
   if(name==='ATV RENTALS'){
    for(let j=0;j<3;j++)for(let i=0;i<18;i++){
     const u=(i-9)*.213,h=.226+j*.213;
     badge((i+j)%2?cream:ink,[u,h],[u+.213,h],[u+.213,h+.213],[u,h+.213])
    }
   }else if(name==='MARINA'){
    for(let i=-3;i<=3;i++){
     const u=i*.526;
     badge(i%2?cream:red,[u-.223,.858],[u,.346],[u+.223,.858])
    }
   }else{
    for(let j=0;j<2;j++)for(let i=0;i<36;i++){
     const u=i*.107-1.926,v=u+.107,h=.392+j*.217;
     const wave=x=>h+.095*Math.sin(x*6);
     badge(j?cream:ink,[u,wave(u)],[v,wave(v)],[v,wave(v)+.108],[u,wave(u)+.108])
    }
   }
  }
  for(let i=-1;i<=1;i++){
   const X=x+.971*i;
   box(X,1.277,z,.623,.54,.48,ink);
   box(X,1.309,z,.632,.427,.489,paint);
   box(X,1.572,z,.647,.093,.5,brass)
  }
 }
 hut(center+1,41,'MARINA',0x246da0);
 hut(-63,33,'ATV RENTALS',0xe77f27);
 hut(65,42,'SURF SCHOOL',0x0b928c)
}
