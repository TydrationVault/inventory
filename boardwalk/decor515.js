// Souvenirs of the pier. Local units get fitted into the actual display,
// never stretched to fill it. One vertex batch per rigid or moving part.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=18cdd21ccb';
const names=["Peppermint Lightstation","Bluefin Beach Cruiser","Seabreeze Jukebox","Pistachio Sundae Cart","Sandpiper Instant Camera","Mango Skate Deck","Moonpool Aquarium","Bubblegum Gumball Stand","Pelican Postbox","Pier Patrol Lifering","Pineapple Cooler","Cabana Beach Chair","Hibiscus Ukulele","Harbor Camp Lantern","Marina Record Player","Puffin Planter","Coral Reef Snorkel Set","Tangerine Gumdrop Clock","Lucky Noodle Bowl","Turtle Tea Service","Cherry Cola Cooler","Sand Dollar Pinwheel","Cove Pocket Telescope","Saltwater Snow Cone","Boardwalk Crab Shack","Afterglow Surfboard","Jellybean Claw Machine","Copper Diving Helmet","Cotton Candy Balloon","Captain Coral Gramophone","Ocean Express Engine","Tropical Vinyl DJ Deck","Sapphire Pinball Table","Toffee Ferris Wheel","Tidepool Bonsai","Ember Pizza Oven","Pearl Bubble Submarine","Sailor Cat Figurine","Marshmallow Camper","Storm Chaser Biplane","Blue Lagoon Waterfall","Golden Waffle Cafe","Kite Festival Arch","Starlight Floor Piano","Beachside Tiki Torch","Laguna Discus Fountain","Reefside Observation Dome","Crescent Moon Harp","Phoenix Incense Burner","Sunken Temple Idol","Cloud Nine Airship","Nebula Star Projector","Tidal Trident Throne","Lantern Festival Pagoda","Solar Ray Manta","Deep Sea Pipe Organ","Clockwork Seahorse","Violet Voltage Guitar","Rocket Pier Launchpad","Frostfire Hourglass","Sunset Reef Dragon","High Tide Roller Coaster","Crown Reef Octopus","Coral Cathedral","Pearlescent Peacock","Eclipse Gate","World Tree of Tides","Aetherfall Sky Palace","Kraken Bell Tower","Celestial Koi Pair","Sovereign Sun Compass","Whale of the Cosmos","Prismatic Lighthouse","Leviathan Pearl Reliquary","Heart of the Boardwalk"];
const {PI,sin,cos}=Math,tau=2*PI;
const ink=0x101931,steel=0x41516c,blue=0x2261d0,sky=0x64dbff,sea=0x00a8a9,ice=0xb9fbff,foam=0xfff3d7,
 fire=0xef452f,peach=0xff9563,gold=0xffb62e,sun=0xffed81,leaf=0x2fbe65,lime=0xb2ea54,
 violet=0x6733ba,orchid=0xb55bfc,pink=0xff538c,plum=0x632650,red=0xb82342,
 oak=0xad592f,cacao=0x5a2b21,copper=0xe37f38;
const candy=[pink,gold,sea,lime,violet,sky,fire];
const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i*tau/n)};
const both=fn=>{fn(-1);fn(1)};
export function decor515(root,title,wall=false){
 const id=names.indexOf(title);
 if(id<0)return null;
 let b=batch();
 const parts=[],kit=new T.Group();root.add(kit);kit.name=title;
 const B=(c,...p)=>b.box(...p,c);
 const L=(c,r,a,h,s=r,n=8)=>b.tube(...a,...h,r,s,c,n);
 const V=(c,x,y,z,r,h,s=r,n=14)=>L(c,r,[x,y,z],[x,y+h,z],s,n);
 const D=(c,x,y,z,r,d=1,s=r,n=16)=>L(c,r,[x,y,z],[x,y,z+d],s,n);
 const O=(c,x,y,z,w,h=w,d=w,n=10)=>{
  const q=(i,j)=>[x+w*cos(i*tau/n)*sin(j*PI/6),y-h*cos(j*PI/6),z+d*sin(i*tau/n)*sin(j*PI/6)];
  for(let j=0;j<6;j++)each(n,i=>b.panel(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j),c))
 };
 const path=(c,r,...p)=>{for(let i=1;i<p.length;i++)L(c,r,p[i-1],p[i])};
 const loop=(c,r,f,n=20)=>each(n,(i,t)=>L(c,r,f(t),f(t+tau/n),r,6));
 const ring=(c,x,y,z,r,w=.3)=>loop(c,w,t=>[x+r*cos(t),y+r*sin(t),z]);
 const hoop=(c,x,y,z,r,w=.3)=>loop(c,w,t=>[x+r*cos(t),y,z+r*sin(t)]);
 const jewel=(c,x,y,z,r,h=r)=>{V(c,x,y-h,z,.03,h,r,6);V(c,x,y,z,r,h,.03,6)};
 const plate=(c,x,y,z,pts,d=.7)=>{
  const p=(i,k)=>[x+pts[i][0],y+pts[i][1],z+k*d*.5];
  each(pts.length,i=>{
   const j=(i+1)%pts.length;
   for(const k of [-1,1]) b.tri([x,y,z+k*d*.5],p(i,k),p(j,k),c);
   b.panel(p(i,-1),p(j,-1),p(j,1),p(i,1),c)
  })
 };
 const star=(c,x,y,z,r,n=5)=>plate(c,x,y,z,Array.from({length:n*2},(_,i)=>{
  const a=PI*i/n,w=r*(i%2?.44:1);return [w*sin(a),w*cos(a)]}),r*.24);
 const eye=(x,y,z,r)=>{O(ink,x,y,z,r);O(foam,x-.24*r,y+.35*r,z+.75*r,r*.33)};
 const wheel=(x,y,z,r,c=gold)=>{
  ring(ink,x,y,z,r,.21*r);ring(c,x,y,z,.82*r,.08*r);D(c,x,y,z-.5,.23*r);
  each(8,(_,t)=>L(c,.075*r,[x,y,z],[x+r*cos(t),y+r*sin(t),z]))
 };
 const base=(r=5,c=ink)=>{V(c,0,0,0,r,.8,r*.9);V(gold,0,.7,0,r*.98,.3);V(c,0,1,0,r*.9,.35)};
 const spin=(x,y,z,fn,axis='y',rate=1)=>{
  const main=b;b=batch();fn();const mesh=b.mesh(kit);b=main;
  mesh.geometry.translate(-x,-y,-z);mesh.position.set(x,y,z);
  parts.push(t=>mesh.rotation[axis]=t*rate)
 };
 const foliage=(x,y,z,s)=>each(7,(i,t)=>L(i%2?leaf:lime,.65*s,[x,y,z],[x+2.7*s*cos(t),y+(3+i%3)*s,z+2.7*s*sin(t)],.05));
 const flowers=(x,y,z,c)=>{each(6,(_,t)=>O(c,x+cos(t),y+sin(t),z,.7));O(gold,x,y,z+.35,.7)};
 const parasol=(x,y,r,c)=>{
  V(cacao,x,0,0,.26,y); const p=i=>[x+r*cos(i*PI/6),y-r*.32,r*sin(i*PI/6)];
  each(12,i=>{const f=i%2?foam:c;b.tri([x,y,0],p(i),p(i+1),f);const a=p(i),d=p(i+1);b.panel(a,d,[d[0],d[1]-.65,d[2]],[a[0],a[1]-.65,a[2]],f)});
  O(gold,x,y,0,.46)
 };
 const vinyl=(x,y,r,c)=>spin(x,y,0,()=>{V(ink,x,y,0,r,.35,r,28);hoop(steel,x,y+.35,0,r*.78,.1);V(c,x,y+.36,0,r*.44,.1);V(foam,x,y+.46,0,.22,.15);B(foam,x+.5*r,y+.38,0,r*.53,.06,.18)});
 const arch=(c,x,y,z,r,w=.5)=>each(14,i=>{const p=j=>[x-r*cos(j*PI/14),y+r*sin(j*PI/14),z];L(c,w,p(i),p(i+1))});
 const spire=(x,y,h,c)=>{
  V(foam,x,y,0,1.35,h,1.16,8);V(gold,x,y+h-.5,0,1.48,.58);
  V(c,x,y+h,0,1.92,3.5,.07,8);O(gold,x,y+h+3.52,0,.34);
  for(let j=1;j<h-1;j+=2)B(blue,x,y+j,1.27,.53,1,.2)
 };
 const flames=(x,y,r)=>{for(let i=-2;i<=2;i++)L(i%2?gold:fire,r,[x+i*r*.62,y,0],[x+i*r*.96,y+r*(5-Math.abs(i)),0],.02);O(sun,x,y+r*.78,r,r*1.18,r*1.44,r*.58)};
 const wing=(x,y,z,s,c)=>each(6,i=>L(i%2?c:gold,1.16,[x,y+.4*i,z],[x+s*(5+.67*i),y+2*i-2,z-.3*i],.09));
 const crown=(x,y,z,r)=>{
  V(gold,x,y,z,r*.89,1.3,r);each(7,(i,t)=>{V(gold,x+r*.84*cos(t),y+.85,z+r*.84*sin(t),r*.45,i%2?1.7:2.3,.02,5);O(sun,x+r*.84*cos(t),y+(i%2?2.55:3.15),z+r*.84*sin(t),.21)})
 };
 switch(id){
 case 0:case 72:{
  const night=id===72,c=night?ink:fire;
  base(4.4);
  each(6,i=>{V(night?candy[i]:i%2?foam:c,0,1.2+i*1.75,0,3.1-.225*i,1.75,2.88-.225*i);if(i%2)B(ink,0,2+i*1.75,3-.23*i,.62,.91,.26)});
  V(c,0,11.6,0,3,.89);V(night?ice:sun,0,12.5,0,1.68,2.72);
  each(6,(_,t)=>V(gold,1.73*cos(t),12.4,1.73*sin(t),.15,3));
  V(c,0,15.1,0,2.64,1.97,.16);O(gold,0,17,0,.52);
  if(night)spin(0,12,0,()=>each(3,i=>loop(candy[i],.2,t=>[5*cos(t),12+2*sin(t+2*i),5*sin(t)])));
  break
 }
 case 1:
  both(s=>wheel(s*5,3,0,2.5));path(sea,.45,[-5,3,0],[-2,7,0],[0,3,0],[3.7,7,0],[-2,7,0]);path(sea,.4,[-5,3,0],[0,3,0],[-2.7,8,0]);
  path(steel,.31,[5,3,0],[3.17,9,0],[4,10,0]);B(cacao,-2.7,8,0,3,.96,1.56);B(oak,5.8,7,0,3.7,2,3);flowers(6,8.8,1,foam);break;
 case 2:
  B(red,0,5,0,10,10,5);D(red,0,10,-2.5,5,5);B(ink,0,5,2.6,8,9,.5);D(ink,0,10,2.51,4,.4);
  both(s=>V(gold,s*4.4,.6,2.6,.56,9.4));arch(gold,0,10,2.6,4.4,.56);
  each(5,i=>B(i%2?copper:gold,(i-2)*1.5,4,3,.5,6,.45));B(sky,0,9,3,6,2,.8);star(pink,0,12,3,1.4);break;
 case 3:
  B(sea,0,4,0,12,4,5);B(foam,0,6,0,13,.6,6);both(s=>wheel(4*s,2.5,2.5,2,copper));parasol(0,14,7,pink);
  each(3,i=>{V(oak,(i-1)*3,6,1,.3,1.5,1);O([lime,foam,pink][i],(i-1)*3,8,1,1.2)});break;
 case 4:
  B(foam,0,5,0,15,10,6);B(sea,0,3.5,0,15.2,6.3,6.3);
  [gold,ink,steel,blue,ink].forEach((c,i)=>D(c,0,5,3+i*.52,4-i*.62,.6));O(sky,-.6,5.5,5.6,.48);
  B(ink,5.2,8.5,3.1,3,2,.4);B(sun,5.2,8.5,3.3,2.5,1.55,.3);V(fire,-5,10,0,1.1,.8);B(foam,0,.84,5.5,7,.48,4.3);B(peach,0,1.1,5.5,6,.18,3);break;
 case 5:
  B(peach,0,3,0,11,1,5);both(s=>{L(gold,1.08,[5*s,3,0],[8*s,4,0],1.15);O(peach,7*s,3.6,0,2,.5,2.5);
   both(j=>{D(blue,5*s,1.3,1.9*j-.72,1.3,1.44);D(foam,5*s,1.3,2.61*j-.14,.55,.28)})});B(sea,0,3,0,1.4,1.14,5.13);break;
 case 6:
  B(blue,0,5,-1.7,14,10,1);B(sea,0,1,0,14,2,6);both(s=>B(gold,s*6.7,5,0,.6,10,5));B(ink,0,10,0,14,.72,5);
  foliage(-4,2,1,.76);both(s=>{const x=2.72*s,y=6.22-1.45*s;O(s>0?fire:gold,x,y,1,1.93,1.15,1);L(foam,.2,[x-1.28*s,y,1],[x-2.5*s,y,1],1.18,3);eye(x+.95*s,y+.28,1.88,.25)});break;
 case 7:
  V(fire,0,0,0,4,5,2.8);D(gold,0,2,3,1.44);B(ink,0,2.6,4,2,.46,.4);O(ice,0,8,0,3.96);
  each(27,i=>O(candy[i%7],3.56*cos(i*2.4)*sin(i*PI/27),8-3.1*cos(i*PI/27),3.56*sin(i*2.4)*sin(i*PI/27),1));
  V(fire,0,11.22,0,3.5,1.1,1);O(gold,0,12.55,0,.65);break;
 case 8:
  V(oak,0,0,0,.99,6);B(steel,0,7,0,7,4,8);D(blue,0,9,-4,3.53,8);B(ink,0,8,4,5,.7,.3);B(foam,0,7.6,4.6,4,.22,2.4);B(fire,3.65,11,1,.47,6,.58);B(fire,3.66,13,2,.52,2.36,3);star(sun,0,10,4.2,1.1);break;
 case 9:
  ring(fire,0,6,0,4.75,1.48);ring(oak,0,6,0,6.95,.22);
  each(4,(_,t)=>L(foam,1.53,[4.6*cos(t-.22),6+4.6*sin(t-.22),0],[4.6*cos(t+.22),6+4.6*sin(t+.22),0]));
  V(gold,0,5,-.2,2.1,3,1.18);O(gold,0,5,0,.5);break;
 case 10:
  O(gold,0,4,0,4,4.48,4);each(10,(_,a)=>each(3,j=>jewel(copper,3.8*cos(a),2.1+2*j,3.8*sin(a),.4,.81)));
  foliage(0,7,0,1);path(pink,.32,[0,6,0],[3,12,0],[5,12,0]);V(fire,-2,10,0,3,1.29,.2);V(oak,-2,6,0,.11,4);break;
 case 11:
  parasol(-3,12,7,sea);both(s=>{L(cacao,.32,[3+s*3,0,3],[3+s*3,8,-2]);L(cacao,.32,[3+s*3,0,-2],[3+s*3,3,3])});
  each(6,i=>{const c=i%2?foam:fire;L(c,.67,[.5+i,2,1],[.5+i,8,-2]);B(c,.5+i,2,2,1,.62,2.9)});break;
 case 12:case 57:{
  const electric=id===57;
  if(electric){B(ink,5,4,-2,7,8,5);D(steel,5,4,.53,2.75,.38);D(ink,5,4,1,1.55);each(4,i=>O(gold,3+i*1.43,7.4,.68,.3))}
  const c=electric?violet:copper;D(c,0,3,-1,3.7,2);D(c,0,7,-1,3,2);D(ink,0,6,1,1.43,.38);B(cacao,0,12,0,1.33,10,1.57);B(gold,0,16,0,2.59,3,1.55);B(ink,0,2,1,3,.52,.91);
  each(4,i=>B(sun,(i-1.5)*.28,9,1.49,.08,14,.1));if(!electric)flowers(-1.88,3,1.2,pink);else star(pink,1.79,3,1.2,1.16);break
 }
 case 13:
  base(4,copper);O(sun,0,5,0,3,4,3);both(s=>V(steel,3.4*s,1,0,.38,8));V(copper,0,8,0,4,2,2);V(ink,0,10,0,2,1);ring(gold,0,12,0,1.32,.38);break;
 case 14:case 31:{
  const pair=id===31;B(pair?ink:oak,0,1.5,0,pair?23:13,3,11);
  for(const x of pair?[-6,6]:[0]){
   vinyl(x,3,4.3,pair?pink:fire);V(gold,x+4.5,3,-3,.62,1.9);path(foam,.22,[x+4.5,4.9,-3],[x+4.5,4.9,2],[x+2.15,4,2]);
  }
  if(pair)each(4,i=>B(candy[i],0,3.26,i*1.8-3,2.3,.5,1));
  else B(gold,0,1.5,5.52,8,.39,.13);break
 }
 case 15:case 37:{
  const bird=id===15;O(bird?ink:peach,0,4,0,4,4.6,3.85);O(foam,0,3.64,1,3,3.7,3.16);
  O(bird?ink:peach,0,9,0,4.2,3.85,4);
  both(s=>{if(bird){O(foam,s*1.65,9,2.5,2,2.76,1.6);O(ink,s*3.7,4.45,0,1.29,3,1.6)}
   else{V(peach,s*2.7,11,0,1.8,3.2,.08,3);O(foam,s*1.2,8.1,3.32,1.48,1,.92)}
   eye(s*1.76,9.55,4,.58);O(bird?gold:foam,s*2,.4,1.5,1.8,.95,2)});
  if(bird){D(fire,0,8.4,3.8,1.41,2,.12,4);foliage(0,11,0,1.15)}
  else{O(pink,0,8.33,4.32,.62,.4,.38);V(blue,0,12,0,2,1.4);V(foam,0,13,0,2.5,1.86,3.6);hoop(blue,0,6,0,3.1,.82)}
  break
 }
 case 16:
  both(s=>{B(blue,3*s,1,0,4,1.5,10);D(ink,s*2.4,5,0,2.87,2);D(ice,s*2.4,5,2,2.26,.4);L(foam,.19,[s*2.4-.8,4.5,2.5],[s*2.4+.8,6.2,2.5])});
  path(fire,.72,[1,4,2],[1,2,3],[6,2,3],[6,11,3]);V(foam,6,10,3,.8,1.3);break;
 case 17:
  D(peach,0,6,-2,5,4);D(foam,0,6,2,4.35,.36);both(s=>{L(ink,.48,[3*s,3,0],[4*s,0,0]);O(fire,s*3,10,0,2.3,1.72,2)});
  each(12,(_,t)=>O(ink,3.72*cos(t),6+3.72*sin(t),2.4,.22));path(ink,.29,[-2,8,2.7],[0,6,2.7],[1.4,9,2.7]);D(gold,0,6,2.7,.46);break;
 case 18:
  V(fire,0,0,0,3.3,5,6);hoop(foam,0,5,0,6,.42);V(copper,0,4.9,0,5.7,.21);
  each(8,i=>hoop(gold,0,5.27+i*.09,0,4.3-i*.24,.22));both(s=>L(cacao,.25,[1.4*s,8.32,0],[7.8,13+s,0]));
  each(5,i=>L(gold,.18,[i-2,5,0],[i*.5-1,8.5,0]));O(foam,-3,5.8,2,1.44,.5,1.4);O(gold,-3,6.2,2,.84,.5,.8);break;
 case 19:
  O(sea,-1,3,0,4,3.28,3.5);V(leaf,-1,5,0,3,.96,2);O(gold,-1,6.41,0,.57);ring(sea,-4.7,3,0,2,.52);L(leaf,1.42,[1,3,0],[5.2,6,0],.78);
  O(leaf,-1,4,3,1.68);both(s=>eye(-1+s*.73,4.44,4.34,.32));V(sea,5,0,2,1.5,2.92,2);V(cacao,5,2.95,2,1.89,.2);break;
 case 20:
  B(fire,0,3,0,13,6,7);B(foam,0,6,0,13.5,.9,7.36);B(ink,0,6.53,0,11.5,.22,6);B(foam,0,3,3.53,7,1,.23);
  each(5,i=>{const x=2.29*(i-2),y=7.7+i%3;V(candy[i],x,6,0,1,y-6,.82);V(candy[i],x,y,0,.55,1.76);V(gold,x,y+1.63,0,.62,.46)});break;
 case 21:
  base(3,copper);V(foam,0,0,0,.29,11);spin(0,10,0,()=>{each(7,(i,t)=>{const p=j=>[6*cos(j),10+6*sin(j),0];b.tri([0,10,0],p(t),p(t+.77),candy[i]);b.tri([0,10,0],p(t+.77),[4*cos(t),10+4*sin(t),1.6],foam)});O(gold,0,10,.5,1)},'z');break;
 case 22:
  each(3,(_,t)=>L(oak,.4,[0,7,0],[4*cos(t),0,4*sin(t)]));L(copper,1.55,[-6,5.5,0],[5,11,0],2.4);L(gold,2.58,[4.2,10.6,0],[5.4,11.2,0]);L(blue,2,[5.4,11.2,0],[5.6,11.3,0]);L(ink,.84,[-6,5.5,0],[-8,4.5,0]);break;
 case 23:
  each(6,i=>V(i%2?blue:foam,0,i,0,1+i*.5,1,1.5+i*.5));each(8,(i,t)=>O(candy[i%7],2.41*cos(t),6.5,2.41*sin(t),1.83));O(pink,0,8.38,0,3);L(foam,.29,[1,8,0],[5,13,0]);break;
 case 24:case 41:{
  const crab=id===24;B(oak,0,4,0,12,8,7);B(ink,0,5,3.51,10,5,.27);B(foam,0,2.6,4,13,.8,2);B(cacao,0,8,0,14,.85,9);
  each(8,i=>B(i%2?foam:crab?sea:pink,(i-3.5)*1.7,7.6,3.44,1.7,1.14,2.2));
  if(crab){O(fire,0,10,0,3,2,1.6);both(s=>{eye(s,11.42,1,.59);path(red,.46,[2*s,10,0],[4*s,9.5,0],[5*s,11.5,0]);O(fire,5*s,11.5,0,1.54)})}
  else{B(copper,0,10,0,5,5,1);each(5,i=>{B(gold,i-2,10,.65,.4,5,.23);B(gold,0,8+i,.67,5,.4,.23)});O(foam,0,12,0,2,.98,1);O(red,0,13,0,.68)}
  break
 }
 case 25:{
  // A shaped, raised rail with a sunset inlay. Both sides are decorated.
  const outline=[[0,-9],[2,-8.4],[2.65,-4],[2.8,1],[2.52,5],[1.62,7.68],[0,10],[-1.62,7.68],[-2.52,5],[-2.8,1],[-2.65,-4],[-2,-8.4]];
  plate(gold,0,0,0,outline,1.18);plate(ink,0,0,0,outline.map(p=>p.map(t=>t*.91)),1.32);
  B(foam,0,-.4,0,.14,17,1.38);
  both(s=>{
   D(peach,0,3.36,.68*s,1.81,.16*s);
   each(5,i=>B([pink,fire,gold,sea,sky][i],0,2.7-.67*i,.93*s,4.27-i*.21,.4,.21));
   star(sun,0,6.48,s*.82,.8,4);
   each(3,i=>path([sea,sky,foam][i],.12,[-1.59,-1.7-i*1.32,s*.8],[0,-2.9-i*1.32,s*.8],[1.59,-1.7-i*1.32,s*.8]))
  });if(!wall)plate(blue,0,-6,-1,[[-.35,-1.15],[.35,-1.15],[.28,.95],[-.28,.95]],1.4);break
 }
 case 26:
  B(pink,0,2.3,0,10,4.6,8);B(plum,0,8,-4,10,8,.5);B(gold,0,13,0,10,2,8);B(red,0,13,4,9,1.5,.5);
  both(s=>both(q=>V(sea,s*4.63,4,q*3.66,.34,8)));
  each(12,i=>O(candy[i%7],(i%4-1.5)*2.13,5.63+(i%2)*.65,Math.floor(i/4)*2.14-2,1.14));
  V(steel,0,10,0,.27,2);both(s=>path(foam,.24,[0,10,0],[1.5*s,9,0],[.87*s,8,0]));B(ink,0,2.2,4,5,2.19,.4);B(gold,0,4.26,5,9,.8,2);O(fire,2,5.3,5,.62);each(3,i=>star(sun,3*i-3,13,4.34,.85,4));break;
 case 27:
  base(5,copper);O(copper,0,6,0,5);V(steel,0,10,0,2,1);D(gold,0,6,3,3.7,1.4);D(ink,0,6,4.4,3.15,1);D(sea,0,6,5.42,2.58,.38);
  both(s=>{L(gold,2.5,[s*4,6,0],[s*5.3,6,0]);B(steel,s*.98,6,6,.31,4.92,.45);B(steel,0,6+s,6,4.8,.3,.43)});
  each(10,(_,t)=>O(foam,3.39*cos(t),6+3.39*sin(t),4.5,.22));break;
 case 28:
  B(oak,0,1,0,4,2,3);each(10,(i,t)=>{O([pink,peach,foam,sea,foam][i%5],3.87*cos(t),12,3.87*sin(t),2,5.65,2);if(i%2)L(gold,.15,[1.54*cos(t),2,1.54*sin(t)],[3.8*cos(t),8,3.8*sin(t)])});O(foam,0,12,0,4,5.6,4);V(copper,0,6.33,0,2.5,2,4);break;
 case 29:
  B(cacao,0,1.5,0,11,3,9);B(gold,0,2.9,0,11.4,.56,9.4);vinyl(0,3.2,4,red);path(gold,.56,[2,3.6,1],[4,4,-4],[4,8,-4],[0,9,-4]);
  D(copper,0,9,-4,.68,4,2);D(gold,0,9,0,2,2,5.3);D(oak,0,9,2,5,1.32);D(cacao,0,9,3.33,3,.28);
  each(12,(_,t)=>O(gold,5*cos(t),9+5*sin(t),3.2,1.32,1.32,.68));break;
 case 30:
  B(red,0,3,0,17,2,6);B(sea,-5,7,0,6,7,6);B(ink,-5,11,0,7,1,7);B(sun,-5,8,3,3.5,3,.6);
  L(sea,3,[-2,6,0],[7,6,0]);L(gold,2.59,[7,6,0],[8,6,0]);V(ink,4.8,8,0,1.3,3,2);V(gold,4.8,11,0,2,.6);
  both(s=>each(3,i=>wheel(i*5-5,2,s*3,2,gold)));break;
 case 32:
  B(violet,0,4,0,10,2,15);B(blue,0,5,0,9,.44,14);B(plum,0,8,-7,10,6,1);star(gold,0,8.18,-6.3,2.51);
  both(s=>{both(k=>V(gold,s*4,0,k*6,.46,4));B(pink,s*4.65,5.51,0,.42,1,14);L(foam,.37,[s*3,6,6],[s*.77,6,5])});
  each(7,i=>V(candy[i],(i%3-1)*2.62,5,Math.floor(i/3)*3-4,1,1));break;
 case 33:
  B(red,0,.52,0,14,1,5);both(s=>both(z=>L(blue,.4,[s*4,1,z*2],[0,8,z*2])));
  spin(0,8,0,()=>{ring(gold,0,8,0,6,.42);each(10,(i,t)=>{const x=6*cos(t),y=8+6*sin(t);L(foam,.18,[0,8,0],[x,y,0]);O(candy[i%7],x,y,0,1.18,1.2,1.32)})},'z',.41);D(gold,0,8,-2.5,1.1,5);break;
 case 34:case 66:{
  const cosmic=id===66;
  V(cosmic?violet:blue,0,0,0,4,3,6);hoop(gold,0,3,0,6,.24);V(cosmic?orchid:lime,0,3,0,5.85,.29);
  path(cacao,1.07,[0,3,0],[-2,6,0],[1,9,0],[0,13,0]);
  each(7,(i,t)=>{const x=5*cos(t),h=9.14+3.72*sin(t),z=2.34*sin(2*t);L(cacao,.71,[-1,6.5,0],[x,h,z],.36);O((cosmic?[pink,orchid,peach]:[leaf,sea,lime])[i%3],x,h,z,3.1,1.76,3)});
  if(cosmic){V(ink,0,-5,0,.03,5,4,7);spin(0,9,0,()=>each(9,(i,t)=>star(i%2?sun:ice,8*cos(t),8+5*sin(t*3),8*sin(t),.86,4)))}break
 }
 case 35:
  B(cacao,0,2,0,13,4,10);O(copper,0,4,0,6.5,5,5);V(oak,3,7,0,1.42,4);D(ink,0,4,4,3.4,1);arch(oak,0,4,5,3.53,.59);B(ink,0,2.3,5,6.65,3.4,.52);
  B(oak,0,2.35,7,6,.64,6);V(gold,0,2.63,7,2.68,.55);each(6,(_,t)=>V(fire,1.52*cos(t),3.11,7+1.52*sin(t),.45,.22));break;
 case 36:case 50:{
  const air=id===50;O(air?foam:gold,0,7,0,8.5,4.71,4.52);
  if(air){B(blue,0,1,0,8,2,4);both(s=>loop(gold,.2,t=>[4*s,7+4.03*cos(t),4.02*sin(t)]))}
  else{V(gold,0,10,0,2,2);path(steel,.58,[0,12,0],[0,14,0],[3,14,0]);both(s=>L(blue,1.85,[-6,7,0],[-9,7+s*3,0],.31))}
  each(3,i=>{D(copper,(i-1)*3.3,air?1:7,air?2:4,air?.73:1.61,.52);D(ink,(i-1)*3.3,air?1:7,air?2.56:4.53,air?.5:1.23,.21)});
  spin(-9,7,0,()=>{both(s=>O(gold,-9,7+s*1.6,0,.53,1.76,.8))},'x',4);break
 }
 case 38:
  B(foam,0,5,0,13,7,6);both(s=>D(foam,6*s,5,-3,3.54,6));B(sea,0,3,0,17,3,6.3);B(ink,-4,5,3.2,4,6,.49);B(blue,3,6,3.22,6,3,.48);
  each(8,i=>B(i%2?foam:fire,i,8,5,1,.6,4));both(s=>wheel(s*6,1.5,3,1.57));break;
 case 39:
  L(fire,1.33,[-7,6,0],[6,6,0],2.35);both(s=>{B(fire,2,6+2.58*s,0,4,.67,17);B(foam,2,6+s*2.57,6.5,4.02,.69,1);V(gold,2,3,s*6,.22,6);L(ink,.23,[2,5,0],[2,1.4,s*3]);wheel(2,1.46,s*3,1.17)});
  spin(6.64,6,0,()=>O(cacao,6.64,6,0,.46,4,.55),'x',4);B(fire,-6,7.4,0,3,4,.46);break;
 case 40:case 67:
  base(6,blue);V(sky,0,1.35,0,5.86,.17);
  each(7,(i,t)=>{const x=5*cos(t);O(id===67?violet:steel,x,5,-2+1.42*sin(t),2,4.42+i%3,2);O(id===67?gold:lime,x,9+i%3,-2+1.42*sin(t),2.1,.93,2)});
  each(5,i=>{L(i%2?ice:sky,.67,[i-2,10,-.14],[i-2,2,2]);O(foam,i-2,1.84,2.43,1.14,.69,1.15)});
  if(id===67){spire(0,10,8,gold);both(s=>spire(s*4,9,5,blue))}break;
 case 42:
  both(s=>V(red,s*5,0,0,.53,11));B(cacao,0,10,0,13,1.23,1.39);
  each(3,i=>{const x=(i-1)*5,y=i===1?16:13;path(gold,.19,[x,y,0],[x-1,y-4,0],[x+1,y-7,0]);plate(candy[i],x,y,0,[[0,2.42],[2,0],[0,-3],[-2,0]]);star(foam,x,y,.5,.9,4)});break;
 case 43:
  both(s=>V(gold,s*5,0,2,.51,5));V(gold,0,0,-4,.51,5);B(ink,0,5,0,12,3,8);O(ink,0,5,-3,6,1.5,4);B(gold,0,4,5,12,.54,3);
  each(12,i=>{B(foam,i-5.5,4.62,5,.91,.61,3);if(i%3)B(ink,i-5.9,5.12,4.72,.51,.54,1.84)});
  each(9,i=>L(ink,.72,[-5,7,i-4],[5,12,i-4]));V(gold,4,6,2,.21,5.85);break;
 case 44:
  V(oak,0,0,0,2.8,8,3.75,7);both(s=>{D(gold,s*1.49,5.28,2.91,1.32);eye(s*1.49,5.31,3.93,.59)});B(cacao,0,2.2,2.95,4.13,2,.6);
  each(4,i=>B(foam,i-1.5,2.55,3.35,.82,.92,.3));hoop(gold,0,8,0,3.7,.42);flames(0,8,1.6);break;
 case 45:
  base(6,sea);V(sky,0,1.37,0,5.22,.2);V(gold,0,1,0,1.5,7,.68);V(sea,0,6,0,1,2,3.2);
  both(s=>each(10,i=>{const p=j=>[s*j*.5,8+9*sin(PI*j/13)-1.2*j,0];L(ice,.35,p(i),p(i+1))}));O(sun,0,8.42,0,1.1);break;
 case 46:
  base(6);V(foam,0,1,0,5.42,5);O(blue,0,6,0,5.6);each(10,(_,t)=>V(gold,5.33*cos(t),2,5.33*sin(t),.32,3));
  spin(0,6,0,()=>{L(ink,1.81,[1,8,1],[6,13,3]);L(gold,2.12,[5.65,12.65,2.92],[6.22,13.22,3.19])});break;
 case 47:
  base();each(22,i=>{const p=j=>[6*cos(1.1+j*.2),7+6*sin(1.1+j*.2),0];L(gold,1.06,p(i),p(i+1))});
  each(7,i=>{const x=i-3.4,h=Math.sqrt(36-x*x);V(sun,x,7-h,0,.12,h*2)});L(violet,.78,[4,2,0],[4,13,0]);star(orchid,4,13,0,2.2);break;
 case 48:case 74:
  base(5);both(s=>wing(2*s,6,0,s,id===48?fire:sun));
  if(id===48){flames(0,1,1.38);O(red,0,7,0,2,3,2);O(fire,0,11,0,2);D(gold,0,10,1,1.28,2,.11,4);both(s=>eye(.79*s,11.22,1.54,.31))}
  else{both(s=>D(red,s*1.65,9,-1.46,2.46,2.92));V(red,0,3,0,.01,6,4.32,6);star(pink,0,8,3,2,4);crown(0,11,0,2);each(8,(_,t)=>star(sun,9*cos(t),8+9*sin(t),.1,1,4))}break;
 case 49:
  each(5,i=>{B(i%2?gold:sea,0,1.3*i,0,15-2*i,1.35,15-2*i)});D(gold,0,9,-2,3.6,4);D(ink,0,9,2,2.7,.5);jewel(sun,0,9,2.9,1.58,2);
  each(9,i=>L(gold,.62,[3*cos(i*.39),9+3*sin(i*.39),0],[6*cos(i*.39),9+6*sin(i*.39),0],.04));break;
 case 51:case 65:
  base(5,id===65?ink:violet);O(id===65?ink:orchid,0,8,0,4.35);
  each(id===65?1:3,i=>spin(0,8,0,()=>{loop(i%2?sky:gold,.29,t=>[6*cos(t),8+6*sin(t),0]);star(sun,6,8,0,1.22)},i===0?'z':i===1?'x':'y',.5+i*.23));
  if(id===65){D(gold,0,8,-1.11,5,.67);ring(peach,0,8,.28,4.76,.21);each(11,(_,t)=>L(sun,.37,[4.73*cos(t),8+4.73*sin(t),.31],[5.62*cos(t),8+5.62*sin(t),.31],.01));both(s=>{V(ink,s*6,1,0,1,10,.51,5);jewel(sun,s*6,12,0,.81)})}break;
 case 52:
  B(gold,0,3,0,10,5,7);B(blue,0,5,0,9,2,6);B(blue,0,9,-2,9,10,2);both(s=>{B(gold,s*4.51,6,0,1.59,4,7);O(foam,s*4.53,8,3,1.21)});
  for(const i of [-1,0,1]){V(gold,i*3.75,4,-1,.41,12);jewel(sun,i*3.75,15,-1,1.17,i?2:4)}break;
 case 53:
  each(3,i=>{B(red,0,i*5+2,0,10-2*i,5,10-2*i);V(ink,0,i*5+4,0,10-1.61*i,3,4-i,4);both(s=>{O(gold,s*(5.3-i),i*5+3,4-i,1,1.5,1);B(sun,s*(2-i*.45),i*5+2,5-i,1,2,.44)})});jewel(gold,0,18,0,1,2);break;
 case 54:
  base(4,sea);O(gold,0,7,0,3,1.55,5);both(s=>{L(gold,3,[0,6,1],[s*9,10,-1],.08,4);eye(s*1.6,7.68,3.42,.54);L(steel,.68,[1.6*s,7,3],[3.27*s,7,7],.21)});path(ink,.33,[0,7,-4],[0,6,-7],[0,3,-10]);foliage(0,1,0,1);break;
 case 55:
  B(red,0,3,0,14,6,6);each(11,i=>{const h=10-Math.abs(5-i)*1.23;V(gold,1.2*(i-5),6,0,.58,h);V(ink,1.2*(i-5),6+h,0,.4,.15);B(foam,i-5,4,3.5,.91,.49,1.94);if(i%3)B(ink,i-5.49,4.45,3,.49,.39,1.12)});break;
 case 56:
  base(4,oak);each(16,(i,t)=>{const r=.52+.19*i;O(i%2?gold:copper,1+r*cos(t),5+r*sin(t),0,.41+i*.094)});
  path(copper,1.35,[4,5,0],[4,9,0],[2,13,0]);O(gold,1,14,0,3,2.72,2.45);L(copper,.93,[-1,13,0],[-4.5,12,0],.65);
  both(s=>eye(.67,14.52,s*2.24,.49));each(6,i=>L(fire,.81,[4,6+i,0],[7,7.52+i,0],.08));break;
 case 58:
  V(foam,0,4,0,3,9,3);V(fire,0,13,0,3,6,.02);
  D(gold,0,10,3,1.64,.45);D(blue,0,10,3.46,1.23,.3);
  each(4,(_,a)=>L(fire,2.23,[2*cos(a),6,2*sin(a)],[6*cos(a),2,6*sin(a)],.42,3));
  V(gold,0,1,0,1.32,3,2.18);each(8,(i,t)=>O(i%2?ice:foam,4*cos(t),1,4*sin(t),2.6,1.5,2.6));break;
 case 59:
  base(5,violet);each(4,(_,t)=>V(gold,4.36*cos(t),1,4.36*sin(t),.37,12));
  V(violet,0,13,0,5,.94);V(gold,0,14,0,4.92,.51);
  V(peach,0,1.36,0,3.58,5.59,.31);V(sky,0,7,0,.31,5.97,3.58);hoop(gold,0,7,0,.78);
  each(6,(_,t)=>V(foam,1.6*cos(t),14.5,1.6*sin(t),.29,.16));break;
 case 60:case 73:{
  const myth=id===73,c=myth?violet:fire;
  base(6);
  each(20,(i,t)=>{const x=4.55*cos(t),y=2+.41*i,z=4.54*sin(t);O(i%3?c:myth?sea:peach,x,y,z,1.26);if(i%2)jewel(gold,x*1.19,y+.71,z*1.19,.52,1.27)});
  O(c,3,11,0,3.3,3,3.86);O(myth?blue:copper,2,10,2.96,2.5,1.72,2.6);
  both(s=>{eye(3+s*1.59,12,2.8,.8);L(gold,1.1,[3+s*1.76,12,0],[3+4*s,17,-1],.01);O(ink,2+s*.96,10.74,5.2,.42);V(foam,2+1.47*s,7.4,4,.03,1.84,.42)});
  O(myth?ice:gold,-2,5.4,0,3);O(foam,-3.3,6.62,2.24,.7);
  if(myth)spin(0,6,0,()=>each(8,(_,t)=>star(sun,7.5*cos(t),7+3*sin(t*2),7.5*sin(t),.65,4)),'y',.54);break
 }
 case 61:
  B(ink,0,.5,0,18,1,7);both(s=>{ring(blue,0,7,s*1.5,6,.43);both(q=>L(gold,.29,[s*7,.5,2*q],[s*4,11,1.5*q]))});
  each(18,(_,t)=>L(gold,.18,[6*cos(t),7+6*sin(t),-1.5],[6*cos(t),7+6*sin(t),1.5]));
  spin(0,7,0,()=>{each(3,i=>{const t=i*.49;O(candy[i],4.65*cos(t),7+4.65*sin(t),0,1.29,1.29,2.31)})},'z',1.6);break;
 case 62:case 68:{
  const kraken=id===68,c=kraken?violet:pink;
  if(kraken){base(5.2);both(s=>V(cacao,s*4,1,0,.56,11));B(gold,0,12,0,10,1,1);V(gold,0,6,0,3.64,5,1.84);O(copper,0,6,0,.9)}
  const y=kraken?15:7;
  O(c,0,y,0,4.6,4.43,4.1);both(s=>eye(s*1.79,y+.61,3.66,.77));ring(ink,0,y-1,4.07,.65,.27);
  each(8,(i,a)=>{
   const r=i%2?6.5:5.6,X=cos(a)*r,Z=sin(a)*r;
   const arm=kraken?[[0,y-2,0],[X,11,Z],[X*.84,8,Z],[X*1.1,6,Z],[X*.75,3,Z*.78]]:[[0,y-1,0],[X*.58,2,Z*.58],[X,1,Z],[X*1.26,2,Z*1.26],[X*1.14,3.84,Z*1.14]];
   for(let j=0;j<4;j++)L(c,1.52-.26*j,arm[j],arm[j+1],1.27-.25*j);
   O(foam,...arm[4],.48)
  });
  if(!kraken)crown(0,10,0,2.16);break
 }
 case 63:
  base(6);spire(0,1,11,pink);both(s=>spire(s*4,1,8,red));B(foam,0,4,1.42,8,7,3);B(blue,0,2.8,3,3,4,.54);D(sea,0,5.5,3,1.5,.68);star(gold,0,5.5,3.81,1.25,6);break;
 case 64:
  base(4,sea);
  each(13,i=>{
   const t=(i-6)*.3,x=sin(t),h=cos(t),y=6+9*h;
   L(i%2?leaf:sea,.36,[0,4,0],[x*9,y,0],1.55);D(gold,x*9,y,0,1.36,1);D(blue,x*9,y,1,1,.44);D(ink,x*9,y,1.44,.49,.23)
  });
  O(blue,0,4,2.64,2.55,3.13,2.1);path(blue,.84,[0,4,2],[1.3,6,3],[0,9,3]);O(sky,0,9,3,1.79);both(s=>eye(s*.72,9.55,4.56,.36));D(gold,0,8.68,4.2,.84,2,.02,3);crown(0,10,3,1);break;
 case 69:
  base(6,blue);star(gold,0,7,0,2.93);D(pink,0,7,.62,.78);
  spin(0,7,0,()=>both(s=>{
   O(s===1?fire:sea,1.41*s,5.9*s+7,0,4.53,2.27,1.87);O(foam,.38*s,5.9*s+7,0,.96,2.27,1.96);L(s===1?gold:sky,.22,[1.95*s,5.9*s+7,1.79],[.04*s,5.9*s+7+s*1.29,2.33],.83,3);
   eye(4.31*s,5.9*s+7.49,1.5,.48);
   both(k=>L(gold,.19,[-2.42*s,5.9*s+7,0],[-5*s,5.9*s+7+k*1.27,0],1.16,3))
  }),'z',.48);break;
 case 70:
  base(5);ring(gold,0,9,0,6.45,.51);D(ink,0,9,-.5,6,.86);
  each(16,(i,t)=>L(i%2?sun:gold,.62,[6.46*cos(t),9+6.46*sin(t),0],[8.16*cos(t),9+8.16*sin(t),0],.02));
  star(copper,0,9,.65,5.74,8);
  spin(0,9,0,()=>{both(s=>L(s>0?sky:fire,1.29,[0,9,1.22],[0,9+6*s,1.22],.02,4));O(sun,0,9,1.22,1)},'z',.39);break;
 case 71:
  O(ice,-2,4,0,6,3.64,4);O(blue,-2,5,0,6.5,3.77,4.26);L(blue,3,[2,5,0],[8,7,0],1.25);
  both(s=>{L(blue,1.32,[8,7,0],[10,10,s*4],.38);L(violet,1.71,[0,4,s*3],[4,3,s*7],.13);eye(-5,4.88,s*3.74,.62)});
  spin(-1,10,0,()=>{each(9,(i,t)=>star(i%2?ice:sun,6*cos(t)-1,12+2.6*sin(t*2),5*sin(t),.92,4));hoop(gold,-1,12,0,5,.13)},'y',.64);break;
 default:throw Error('Missing decor '+id);
 }
 b.mesh(kit);
 kit.children[0].geometry.computeBoundingBox();
 const bounds=kit.children[0].geometry.boundingBox.clone().setFromObject(kit),size=bounds.getSize(new T.Vector3());
 const center=bounds.getCenter(new T.Vector3());
 kit.position.set(-center.x,wall?-center.y:-bounds.min.y,-center.z);
 const scale=1/Math.max(size.x,size.y,size.z);
 root.scale.setScalar(scale);
 if(id===25&&!wall)root.rotation.z=-.39;
 return time=>{for(const animate of parts)animate(time)}
}


