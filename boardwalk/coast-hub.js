// One atlas for timber, hardware, woven canvas, plants and the warm shade
// lamps. Each repeated assembly has its own shared instance buffer.
import {courtStraights,courtBends} from './court-walk6810.js';
import {sportsAndDunes} from './shore-games.js';
import {paths,stairLink,mainWalk,pathLamps,pathStuds,cabins,umbrellas,seats,towels687} from './hub-layout.js';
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

function cabana(b,style){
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
  // All three roofs share the same frame, hanging lamps and footprint.
  b.tube(0,2.234,s*1.212,0,2.45,s*1.212,.014,.014,cord,6);
  b.tube(0,2.244,s*1.212,0,2.334,s*1.212,.139,.038,marine,8);
  b.ball(0,2.208,s*1.212,.084,.094,.084,lit,8)
 }
 if(style===0){
  for(const s of sides){
   b.box(0,2.735,s*.697,3.105,.049,1.462,cream,s*.242);
   b.box(0,2.458,s*1.394,3.115,.227,.035,turquoise);
   b.box(0,2.381,s*1.409,3.131,.036,.015,saffron);
   for(let j=-5;j<=5;j++)b.box(.275*j,2.762,s*.704,.132,.012,1.421,coral,s*.242);
   const x=s*1.521;
   b.tri([x,2.551,-1.397],[x,2.899,0],[x,2.551,1.397],cream);
   b.box(x,2.519,0,.061,.098,2.794,turquoise)
  }
  b.tube(-1.563,2.911,0,1.563,2.911,0,.057,.057,teak,8);
 }else if(style===1){
  // Arched ribs, twin navy selvages and a scalloped front and back.
  const edge=(t,s,k=0)=>[t*1.567,2.551+.58*(1-t*t)-k,s*1.424];
  for(let j=0;j<12;j++){
   const a=j/6-1,c=(j+1)/6-1,m=(a+c)/2;
   const dye=j%2?turquoise:cream;
   b.quad(edge(a,-1),edge(a,1),edge(c,1),edge(c,-1),dye);
   for(const s of sides){
    b.tube(...edge(a,s),...edge(c,s),.022,.022,marine,5);
    b.quad(edge(a,s),edge(m,s),edge(m,s,.192),edge(a,s,.118),dye);
    b.quad(edge(m,s),edge(c,s),edge(c,s,.118),edge(m,s,.192),dye);
    b.tube(...edge(a,s,.118),...edge(m,s,.192),.013,.013,coral,4);
    b.tube(...edge(m,s,.192),...edge(c,s,.118),.013,.013,coral,4)
   }
  }
  for(const s of sides)b.box(s*1.55,2.46,0,.045,.206,2.85,marine);
 }else{
  // Sunny hipped shade. Sloped panels meet at a short finial.
  for(const s of sides){
   const a=[-1.57,2.552,s*1.425],c=[1.57,2.552,s*1.425];
   const left=[-.464,3.157,0],right=[.464,3.157,0],p=s>0?right:left;
   b.quad(a,c,right,left,saffron);
   b.tri([s*1.57,2.552,-1.425],[s*1.57,2.552,1.425],p,cream);
   b.tube(...a,...left,.023,.023,coral,5);
   b.tube(...c,...right,.023,.023,coral,5);
   b.box(0,2.469,1.426*s,3.14,.165,.029,coral);
   b.box(1.57*s,2.469,0,.029,.165,2.85,coral);
   b.box(0,2.398,1.442*s,3.152,.029,.018,cream);
   b.ball(s*.466,3.211,0,.063,.105,.063,brass,8)
  }
  b.tube(-.48,3.166,0,.48,3.166,0,.043,.043,teak,7)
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
// Woven cotton with double selvage, contrasting bands and short tassels.
// Two shared geometries keep the textile details out of per-frame work.
function towel687(b,main){
 b.box(0,.004,0,.904,.019,1.89,main);
 for(const s of sides){
  b.box(s*.426,.014,0,.028,.009,1.89,cream);
  for(const [z,w,m] of [[.66,.035,cream],[.76,.112,cream],[.832,.026,saffron],[.9,.039,cream]])
   b.box(0,.015,s*z,.86,.009,w,m);
  for(let i=-8;i<=8;i++)b.box(i*.051,.006,s*.986,.023,.013,.102,cream)
 }
 b.tube(-.39,.068,-.793,.39,.068,-.793,.073,.073,cream,10);
 for(const s of sides)b.tube(s*.274,.068,-.793,s*.321,.068,-.793,.076,.076,main,10)
}
// Split bamboo, dark oil cup and a basket woven over alternating canes.
// All the torch bodies share one static instance batch.
function torch688(b){
 const cherry='wood:#aa5725',cane='wood:#f1bc68',honey='wood:#e59448',
       shadow='wood:#78361e',cap='metal:#312e2b';
 const post=(y,Y,r,R,m)=>b.tube(0,y,0,0,Y,0,r,R,m,10);
 post(-.04,1.178,.054,.048,cane);
 for(const y of [.28,.72,1.12]){
  post(y-.015,y+.02,.06,.06,oak);post(y+.02,y+.03,.062,.061,blond)
 }
 post(1.138,1.189,.066,.066,cord);
 post(1.39,1.786,.108,.128,shadow);
 const at=(i,y,r)=>[r*Math.cos(tau*i/10),y,r*Math.sin(tau*i/10)];
 for(let i=0;i<10;i++){
  b.tube(...at(i,1.168,.049),...at(i,1.4,.109),.013,.016,i%2?cane:pine,4);
  b.tube(...at(i,1.4,.11),...at(i,1.787,.13),.015,.017,cane,4);
  for(let j=0;j<7;j++){
   const y=1.402+j*.052,r=.111+j*.0032;
   const p=(d,k)=>at(i+d,y+.024*d+k,r+(d===.5?.013:((i+j+d)%2?.028:-.002)));
   for(const d of [0,.5])b.quad(p(d,0),p(d,.044),p(d+.5,.044),p(d+.5,0),j%3===1?cherry:honey)
  }
 }
 post(1.375,1.411,.121,.121,cord);
 post(1.766,1.799,.15,.149,cord);
 post(1.798,1.823,.159,.159,cap);
 post(1.823,1.884,.151,.055,iron);
 post(1.884,1.904,.054,.054,brass);
 post(1.904,1.942,.028,.024,cap)
}
// Wedge-cut planks follow the radius of each bend. Trim and nail pitch
// match the straight paths without boxes overlapping at the inside edge.
function elbow(b,{x,z,k,r,half}){
 const n=Math.ceil(pi*r/.592),pitch=pi*.5/n;
 const p=(a,d,h=.027)=>[x+Math.cos(a)*(r+d),h,z+Math.sin(a)*(r+d)];
 for(let i=0;i<n;i++){
  const a=k*pi*.5+i*pitch,c=a+pitch;
  const plank=(l,w,m,g=0,h=.027)=>b.quad(p(a+g,l,h),p(c-g,l,h),p(c-g,l+w,h),p(a+g,l+w,h),m);
  plank(.074-half,2*half-.148,[pine,blond,oak,pine,oak,pine,blond][i%7],.0045/r);
  for(const s of sides){
   const d=s*(half-.034);
   plank(d-.032,.064,teak);
   plank(d-.0085,.017,blond,0,.030);
   const edge=s*half;
   b.quad(p(a,edge),p(c,edge),p(c,edge,-.017),p(a,edge,-.017),teak);
   if(!(i%2)){
    const [u,,v]=p(a+pitch*.5,s*(half-.144));
    b.box(u,.028,v,.029,.004,.029,iron)
   }
  }
 }
}
function beachLink(b){
 for(const span of courtStraights)walkway(b,span);
 for(const bend of courtBends)elbow(b,bend);

 for(const [x,z] of pathLamps)b.repeat("Split bamboo • woven tiki torches",x,0,z,0,torch688);
 walkway(b,stairLink);
 for(const span of mainWalk)walkway(b,span);
 for(const [x,z] of pathStuds){
  b.box(x,.030,z,.131,.008,.235,brass);
  b.box(x,.036,z,.083,.006,.166,lit)
 }
}
export function buildHub(kit){
 sportsAndDunes(kit,tuft);
 const b=kit.build('Beach walk • Coco and Kai');
 b.caster(false);
 beachLink(b);
 for(const [x,z,a] of seats)b.repeat('Folding loungers',x,0,z,a,recliner);
 for(const [x,z,a,k] of cabins)b.repeat(['Cabana','Lagoon arches','Mango shades'][k],x,0,z,a,p=>cabana(p,k));
 for(const [x,z,a,,cool] of umbrellas){
  b.repeat(cool?'Lagoon parasols':'Sunset parasols',x,0,z,a,p=>parasol(p,cool?turquoise:coral))
 }
 for(const [i,[x,z]] of towels687.entries()){
  const cool=i===1||i===2;
  b.repeat(cool?'Lagoon linen':'Sunset linen',x,0,z,0,p=>towel687(p,cool?turquoise:coral))
 }
 return b.finish()
}
