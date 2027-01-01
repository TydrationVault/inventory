// Landing-side shade sails, open bleachers and tournament equipment.
// All joinery is built into the shore atlas. Repeated seats, wheels,
// rails and lights share a single copy of each shaped surface.
import {plank,timber,lathe,teak,edge,heart,brass,coal} from './tiki-joinery140.js';
import {stalls,rails,lamps,rack,cart,board,baseZ} from './beach-park141.js';
import {gardenLamp} from './volley-garden141.js';
const {cos,sin,PI,hypot}=Math,both=[-1,1],tau=PI*2;
const zinc='metal:#b6c9ce',steel='metal:#6f8591',gun='metal:#374953',copper='metal:#d68a40',
 white='fabric:#fff3df',blue='fabric:#186fae',navy='paint:#113c5d',saffron='paint:#f7b638',
 linen='paint:#fff3db',rind='rubber:#25323f',rope='rope:#d5b179',brine='paint:#1d758f';
const strut=(b,p,q,r,m=steel,n=7)=>b.tube(...p,...q,r,r,m,n);
const join=(b,points,r,m)=>{for(let i=1;i<points.length;i++)strut(b,points[i-1],points[i],r,m)};
function stand(b){
 const wood=['wood:#c68053','wood:#aa623c','wood:#be7240'];
 for(const x of [-2.749,-1.39,0,1.39,2.749]){
  // Continuous inclined stringer and knee braces under each tier.
  timber(b,[x,.31,.225],[x,1.132,-1.695],.067,.092,steel);
  for(let j=0;j<3;j++){
   const z=-.742*j,y=.384+.312*j;
   timber(b,[x,.009,z],[x,y,z],.073,.069,gun);
   timber(b,[x,y,z+.216],[x,y,z-.211],.058,.071,zinc);
   if(j)timber(b,[x,.312*j-.071,z+.129],[x,.312*j-.071,z+.529],.064,.079,steel)
  }
  plank(b,x,.014,-.727,.098,.059,2.013,gun);
  timber(b,[x,.014,-.144],[x,.868,-1.477],.05,.046,zinc)
 }
 for(let j=0;j<3;j++){
  const z=-.742*j,y=.465+.312*j;
  for(let i=0;i<4;i++){
   plank(b,0,y-.024,z+(i-1.5)*.102,6.05,.048,.095,wood[(i+j)%3]);
   if(j)plank(b,0,.312*j-.021,z+.362+(i-1.5)*.088,6,.042,.082,i%2?steel:zinc)
  }
  plank(b,0,y-.08,z+.148,6,.072,.077,j===0?navy:heart);
  for(const x of [-2.749,-1.39,0,1.39,2.749])for(const k of both)
   b.tube(x,y-.001,z+k*.151,x,y+.004,z+k*.151,.016,.012,zinc,6);
 }
 for(const x of [-2.91,-1.39,0,1.39,2.91])
  timber(b,[x,.025,-1.75],[x,1.636,-1.798],.058,.057,steel);
 for(let i=0;i<3;i++)plank(b,0,1.267+.136*i,-1.727-.006*i,6.075,.119,.063,i===2?navy:wood[i]);
 for(const s of both){
  const x=s*2.978;
  join(b,[[x,.071,.156],[x,.69,.156],[x,.755,.135],[x,.802,.079],
   [x,1.472,-1.459],[x,1.497,-1.534],[x,1.497,-1.746]],.033,zinc);
  strut(b,[x,.324,-.651],[x,1.122,-.651],.026,steel);
  strut(b,[x,.981,-1.46],[x,1.484,-1.46],.026,steel)
 }
}
function shade(b){
 const line=(u,v)=>[u*3.246,3.058+.252*Math.sin(PI*v)+.098*v-.227*(1-u*u)+.025*sin(8*PI*u)*sin(PI*v),-2.266+v*2.962];
 for(const k of both){
  const x=k*3.046;
  for(const z of [-1.68,.258]){
   lathe(b,x,z,8,[[-.024,.117],[.049,.114,steel],[.069,.093,zinc],[.271,.074,navy],[.311,.069,brass],
    [.427,.055,navy],[2.938,.047,steel],[3.019,.069,zinc],[3.06,.064,brass],[3.081,.037,gun]]);
   const p=(z+2.266)/2.962;
   strut(b,[x,3.044,z],line(.94*k,p),.041,zinc);
   strut(b,[x,2.53,z],line(.765*k,p),.028,steel);
   strut(b,[x,2.53,z],line(k*.94,p+(z<0?.209:-.209)),.028,zinc)
  }
  for(let j=0;j<8;j++)strut(b,line(k*.94,j/8),line(k*.94,(j+1)/8),.022,zinc)
 }
 // Catenary cuts along both selvages. Each patterned fabric bay has
 // its own drooped centre and sewn front apron, including underfold.
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
  const u=(i+j/6)*.5-1,v=u+1/12,m=i%2?white:blue;
  for(let k=0;k<8;k++){
   const t=k/8,d=(k+1)/8;
   b.quad(line(u,t),line(v,t),line(v,d),line(u,d),m)
  }
  for(const edge of [0,1]){
   const p=(x,h=1)=>{
    const [X,Y,Z]=line(x,edge);
    return [X,Y-h*(.151+.084*sin(PI*2*(x+1))**2),Z+h*.029*(edge?1:-1)]
   };
   b.quad(p(u,0),p(v,0),p(v,.91),p(u,.91),m);
   b.quad(p(u,.91),p(v,.91),p(v),p(u),'fabric:#0a436c');
   strut(b,line(u,edge),line(v,edge),.013,'rope:#f2e7c7',5)
  }
 }
}
function referee(b){
 // Powder-coated A-frame with bent guardrails, anti-slip platform,
 // wheeled feet and a stitched side skirt.
 const p=(x,y,z)=>[x,y,z];
 for(const s of both){
  const x=s*.419;
  join(b,[p(x,.039,-.648),p(x,1.71,-.22),p(x,2.37,-.22),p(x,2.471,-.185),p(x,2.498,-.111),
   p(x,2.498,.452),p(x,2.468,.521),p(x,2.394,.554),p(x,.032,.557)],.036,navy);
  join(b,[p(x,.022,-.648),p(x,.022,.581)],.037,gun);
  strut(b,p(x,1.641,-.313),p(x,1.641,.553),.034,zinc);
  strut(b,p(x,.33,-.552),p(x,.33,.552),.026,steel);
  b.quad(p(x,.435,-.491),p(x,.435,.514),p(x,1.578,.514),p(x,1.578,-.199),blue);
  b.quad(p(x+s*.004,.58,.47),p(x+s*.004,.58,.514),p(x+s*.004,1.495,-.142),p(x+s*.004,1.495,-.186),white);
  b.tube(x-.039,.113,-.533,x+.039,.113,-.533,.118,.118,rind,14);
  b.tube(x-.046,.113,-.533,x+.046,.113,-.533,.069,.069,zinc,12);
  b.tube(x-.054,.113,-.533,x+.054,.113,-.533,.021,.021,gun,7)
 }
 for(let i=0;i<6;i++){
  const y=.281*(i+1),z=-.651+.25*y;
  plank(b,0,y,z,.801,.051,.164,steel);
  plank(b,0,y+.03,z,.769,.015,.128,i===5?saffron:rind)
 }
 for(let i=0;i<5;i++)plank(b,0,1.689,-.088+.132*i,.799,.056,.121,i%2?teak:edge);
 strut(b,[-.421,2.363,.554],[.421,2.363,.554],.032,navy)
}
function pin(b){
 lathe(b,0,0,8,[[-.036,.084],[.095,.084,heart],[.122,.089,steel],[.137,.079,heart],[.68,.074,teak],
  [.705,.078,edge],[.773,.078,rope],[.79,.074,edge],[.864,.073,teak],[.88,.08,copper],[.91,.065,copper],[.935,0,brass]])
}
function border(b){
 const seen=new Set(lamps.map(([x,z])=>[x,z].join(':')));
 for(const [x,z,X,Z,n] of rails){
  const at=(u,y)=>[x+(X-x)*u/n,y,z+(Z-z)*u/n];
  for(let i=0;i<=n;i++){
   const u=i===n?X:x+(X-x)*i/n,v=i===n?Z:z+(Z-z)*i/n,key=[u,v].join(':');
   if(!seen.has(key)){b.repeat('Perimeter • capped pilings',u,0,v,0,pin);seen.add(key)}
   if(i<n)for(const h of [.39,.74]){
    const p=t=>at(i+t,h-.488*t*(1-t));
    for(let j=0;j<6;j++)strut(b,p(j/6),p((j+1)/6),.023,rope,5)
   }
  }
 }
 for(const [x,z] of lamps)b.repeat('Memorial • bronze promenade lamps',x,0,z,0,gardenLamp)
}
// Cosmetic insulated chest. Cast an uninterrupted rolled lip around
// rounded corners instead of stacking sharp planes at the lid.
function cooler(b){
 const panel=(h,r,w,d)=>Array.from({length:20},(_,i)=>{
  const j=Math.floor(i/5),a=(j+(i%5)/4)*PI/2;
  return [(j===0||j===3?w:-w)+r*cos(a),h,(j<2?d:-d)+r*sin(a)]
 });
 let last;
 for(const [h,r,m] of [[.008,.044],[.036,.061,gun],[.066,.07,brine],[.357,.084,brine],[.368,.089,navy],[.39,.098,linen],[.431,.098,linen],[.459,.08,linen],[.471,.061,linen]]){
  const row=panel(h,r,.35,.201);
  if(last)for(let i=0;i<20;i++)b.quad(last[i],last[(i+1)%20],row[(i+1)%20],row[i],m);
  last=row
 }
 for(let i=0;i<20;i++)b.tri(last[i],last[(i+1)%20],[0,.471,0],linen);
 for(const s of both){
  const x=s*.254;
  timber(b,[x,.286,.287],[x,.404,.296],.026,.068,rind);
  const X=.441*s;
  join(b,[[X,.332,-.129],[X+s*.064,.274,-.114],[X+s*.064,.274,.114],[X,.332,.129]],.023,zinc)
 }
}
function station(b){
 for(const s of both){
  for(const k of both)timber(b,[s*.686,0,k*.248],[s*.656,.83,k*.248],.076,.081,teak);
  plank(b,0,.746,s*.259,1.59,.093,.049,navy);
  plank(b,.68*s,.75,0,.059,.483,.086,steel)
 }
 for(let i=0;i<6;i++)plank(b,0,.826,(i-2.5)*.121,1.716,.052,.116,i%2?edge:teak);
 lathe(b,.418,0,18,[[.852,.213],[.893,.271,linen],[.933,.271,linen],[.947,.255,navy],[1.319,.253,brine],[1.337,.278,linen],
  [1.375,.278,linen],[1.389,.248,linen],[1.408,0,linen]]);
 strut(b,[.418,.982,.243],[.418,.982,.314],.021,zinc);
 strut(b,[.418,.976,.314],[.418,.93,.314],.013,rind);
 for(const [x,z] of [[-.457,-.099],[-.232,.045],[-.553,.16]]){
  const rows=[[.855,.04],[.958,.057,linen]];
  for(let j=0;j<5;j++)rows.push([.965+j*.013,.06,linen],[.971+j*.013,.056,brine]);
  rows.push([1.03,.049,linen],[1.016,.043,linen],[1.004,0,gun]);
  lathe(b,x,z,9,rows)
 }
}
function ballrack(b){
 for(const s of both){
  const X=.611*s;
  join(b,[[X,.091,-.274],[X,.879,-.274],[X,.95,-.256],[X,.97,-.211],[X,.97,.211],[X,.95,.256],[X,.883,.274],[X,.091,.274]],.022,zinc);
  for(const k of both){
   const Z=k*.274;
   b.tube(X-.027,.073,Z,X+.027,.073,Z,.076,.076,rind,10);
   b.tube(X-.03,.073,Z,X+.03,.073,Z,.038,.038,zinc,8)
  }
 }
 for(const y of [.268,.59,.858])for(const z of [-.259,.259])strut(b,[-.611,y,z],[.611,y,z],.022,zinc);
 for(const s of both){
  b.quad([-.59,.53,s*.159],[.59,.53,s*.159],[.59,.852,s*.255],[-.59,.852,s*.255],blue);
  b.quad([s*.599,.53,-.159],[s*.599,.53,.159],[s*.599,.852,.255],[s*.599,.852,-.255],navy)
 }
 b.quad([-.59,.775,-.221],[.59,.775,-.221],[.59,.775,.221],[-.59,.775,.221],navy)
}
function scoreboard(b){
 for(const s of both){
  timber(b,[s*1.249,-.031,0],[s*1.249,2.85,0],.176,.175,heart);
  lathe(b,s*1.249,0,9,[[0,.157],[.192,.148,steel],[.213,.149,zinc],[.227,.121,steel]]);
  plank(b,0,1.879+s*.824,0,3.211,.13,.197,teak);
  plank(b,1.477*s,1.879,0,.105,1.57,.191,teak);
  plank(b,0,1.879+s*.741,.086,2.937,.036,.052,brass);
  for(const k of both)b.tube(1.478*s,1.879+k*.814,.066,1.478*s,1.879+k*.814,.121,.039,.034,zinc,8)
 }
 plank(b,0,1.881,-.061,2.987,1.619,.079,navy);
 plank(b,0,2.804,0,3.34,.081,.339,heart);
 plank(b,0,2.84,0,3.36,.032,.336,copper);
 for(let j=-5;j<=5;j++)lathe(b,j*.268,0,7,[[2.846,.031],[2.887,.044,brass],[2.943,.048,'glow:#ffdc82'],[2.966,0,'glow:#ffefb7']])
}
function bin(b){
 lathe(b,0,0,12,[[-.013,.229],[.053,.251,gun],[.126,.224,steel],[.747,.261,brine],[.811,.284,navy],
  [.823,.288,zinc],[.863,.288,linen],[.891,.153,linen],[.801,.149,rind],[.8,0,rind]]);
 for(let i=0;i<12;i++)strut(b,[.222*sin(i*tau/12),.108,.222*cos(i*tau/12)],[.256*sin(i*tau/12),.748,.256*cos(i*tau/12)],.014,teak,5)
}
export function makeGround(b){
 for(const [x,z,a,covered] of stalls){
  b.repeat('Courtside • three-tier cedar stand',x,0,z,a,stand);
  if(covered)b.repeat('Aegean stripe • tensile canopy',x,0,z,a,shade)
 }
 b.repeat('Referee • folding platform',0,0,baseZ,0,referee);
 b.repeat('Match clock • bronze trim',board[0],0,board[1],board[2],scoreboard);
 b.repeat('Hydration station',cart[0],0,cart[1],cart[2],station);
 b.repeat('Match rack • salt-resistant steel',rack[0],0,rack[1],rack[2],ballrack);
 for(const s of both){
  b.repeat('Insulated chest',2.6*s,0,11.61,PI,cooler);
  b.repeat('Cedar recycling',2.62*s,0,-10.31,0,bin)
 }
 border(b)
}
