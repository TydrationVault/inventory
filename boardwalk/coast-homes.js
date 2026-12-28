// The stoops are part of the scripted walk-in, entirely landward of the
// public sidewalk. Keep the survey marks, the rig and the models together.
export const stoops=[
 null,
 {y:.5,z:-2.411,w:.703,h:2.42,rise:1,run:1.6},
 {y:.5,z:-2.64,w:.585,h:2.32,rise:1,run:1.6},
 {y:.6,z:-3.052,w:.92,h:2.54,rise:1.32,run:2.6}
];
const pearl='paint:#fff4d9',white='paint:#fffef3',teak='wood:#c38450',oak='wood:#995531',
 brass='metal:#ffc468',iron='metal:#1c3942',lit='glow:#ffdb8d',glass='glass:#70bddc',
 base='stone:#d4b089',sandstone='stone:#ffebcb',ink='paint:#203442';
const {PI,cos,sin}=Math,S=[-1,1];
const mix=(a,b,t)=>a.map((q,i)=>q+t*(b[i]-q));
function timber(b,a,d,w,color){
 const [x,y,z]=mix(a,d,.5),u=d[0]-a[0],v=d[1]-a[1],t=d[2]-a[2];
 if(Math.abs(t)<.00001)b.box(x,y,z,Math.hypot(u,v),w,w,color,0,0,Math.atan2(v,u));
 else if(Math.abs(u)<.00001)b.box(x,y,z,w,w,Math.hypot(t,v),color,-Math.atan2(v,t));
 else b.tube(...a,...d,w*.59,w*.59,color,6)
}

// Tile in metres so a long roof and a dormer share the same shingle scale.
function pitch(b,a,c,d,e,runs,rows,tiles){
 b.caster(true);
 for(let i=0;i<runs;i++){
  const l=mix(a,c,i/runs),r=mix(a,c,(i+1)/runs);
  const L=mix(d,e,i/runs),R=mix(d,e,(i+1)/runs);
  for(let j=0;j<rows;j++)b.quad(mix(l,L,j/rows),mix(r,R,j/rows),mix(r,R,(j+1)/rows),mix(l,L,(j+1)/rows),tiles)
 }
 b.caster(false);
 timber(b,a,c,.16,white);
}
function ridge(b,x,y,z,w,d,h,tiles,siding){
 // Front gable with exposed rake trim, crossed bargeboards and a drip edge.
 const peak=y+h,back=z-d,r=w*.5;
 for(const s of S){
  const a=[x+r*s,y,z],c=[x+r*s,y,back],f=[x,peak,z],g=[x,peak,back];
  pitch(b,...(s<0?[a,c,f,g]:[c,a,g,f]),Math.ceil(d/2.36),Math.ceil(Math.hypot(r,h)/1.94),tiles);
  for(const k of [z,back]){
   timber(b,[x+s*(r+.09),y-.076,k],[x,peak,k],.19,white);
   timber(b,[x+s*r,y-.21,k-.025],[x,peak-.19,k-.025],.095,teak)
  }
 }
 for(const k of [z-.37,back+.37]){
  b.tri([x-r,y-.04,k],[x+r,y-.04,k],[x,peak-.04,k],siding);
  b.box(x,y-.06,k,w-.1,.17,.16,white);
  for(let i=1;i<h/.24;i++)b.box(x,y+i*.24,k+.011,Math.max(.02,(w-.12)*(1-i*.24/h)),.017,.023,siding)
 }
 b.box(x,peak+.025,z-d/2,.185,.145,d+.21,teak)
}
function hip(b,x,y,z,w,d,h,top,tiles){
 const l=x-w/2,r=x+w/2,k=z-d,
  e=[[l,y,z],[r,y,z],[r,y,k],[l,y,k]],
  cap=[x-top/2,y+h,z-d/2],end=[x+top/2,y+h,z-d/2],
  peak=[cap,end,end,cap];
 for(let j=0;j<4;j++){
  const n=(j+1)%4;
  pitch(b,e[j],e[n],peak[j],peak[n],Math.ceil((j%2?d:w)/2.62),Math.ceil(Math.hypot(j%2?(w-top)/2:d/2,h)/1.71),tiles);
  timber(b,e[j],peak[j],.135,teak)
 }
 b.box(x,y+h+.025,z-d/2,top+.15,.15,.156,oak);
 b.box(x,y-.09,z-d/2,w-.15,.146,d-.15,pearl)
}
function body(b,x,y,z,w,h,d,clad){
 b.caster(true);b.box(x,y+h/2,z-d/2,w,h,d,clad);b.caster(false);
 b.box(x,y+.08,z-d/2,w+.11,.16,d+.12,base);
 for(const side of S)b.box(x+side*(w/2-.05),y+h/2,z+.021,.17,h,.17,white);
 // The bevel of each clapboard catches sun without a full hidden solid.
 for(let i=.29;i<h-.05;i+=.26)b.quad(
  [x-w/2,y+i,z+.004],[x+w/2,y+i,z+.004],[x+w/2,y+i+.028,z+.04],[x-w/2,y+i+.028,z+.04],clad)
}

// A single instanced casement includes lowered shutters, a copper sill,
// muntins and two reflected sky tones. The end bays rotate the whole unit.
function casement(b,x,y,z,w,h,color,angle=0,shutters=true){
 b.repeat(shutters?'Louvred windows':'Casements',x,y,z,angle,p=>{
  p.box(0,0,.05,1.167,1.124,.11,white);
  p.box(0,0,.112,1.034,1.037,.024,ink);
  p.quad([-.5,-.5,.13],[.5,-.5,.13],[.5,.5,.13],[-.5,.5,.13],glass);
  p.quad([-.5,-.5,.132],[.5,-.5,.132],[.5,-.12,.132],[-.5,.09,.132],'glass:#47798c');
  p.box(0,0,.145,.036,1,.054,white);
  for(const k of [-.14,.22])p.box(0,k,.145,1,.027,.052,white);
  p.box(0,-.58,.102,1.27,.068,.32,pearl);
  p.box(0,.582,.07,1.24,.044,.24,pearl);
  if(shutters)for(const s of S){
   const X=s*.765;
   p.box(X,0,.05,.311,1.12,.093,color);
   for(let i=0;i<10;i++){
    const v=i*.093-.462;
    p.quad([X-.119,v,.138],[X+.119,v,.138],[X+.119,v+.076,.097],[X-.119,v+.076,.097],color)
   }
   for(const v of [-.442,.442])p.box(X+s*.111,v,.117,.12,.033,.04,brass)
  }
 },[w,h,1])
}
function lantern(b,x,y,z){
 b.repeat('Brass door sconces',x,y,z,0,p=>{
  p.box(0,.023,.064,.149,.45,.127,iron);
  p.box(0,.291,.189,.062,.065,.27,iron);
  p.tube(0,.27,.291,0,.358,.291,.103,.033,brass,6);
  p.tube(0,.128,.291,0,.272,.291,.223,.083,iron,6);
  p.tube(0,-.185,.291,0,.138,.291,.139,.176,lit,6);
  p.tube(0,-.265,.291,0,-.181,.291,.069,.19,iron,6);
  for(let i=0;i<6;i++){
   const c=cos(i*PI/3),s=sin(i*PI/3);
   p.tube(.133*c,-.189,.291+.133*s,.18*c,.132,.291+.18*s,.013,.015,iron,4)
  }
 })
}
function porthole(b,x,y,z,r){
 b.tube(x,y,z,x,y,z+.126,r,r,ink,16);
 b.torus(x,y,z+.128,r,.066,white,0,0,0,18);
 b.torus(x,y,z+.148,r-.07,.026,brass,0,0,0,18);
 for(let i=-1;i<=1;i++)b.box(x,y+i*.116,z+.149,2*r-.15,.034,.073,teak,.22)
}
function railing(b,l,r,y,z,color=pearl){
 const n=Math.ceil((r-l)/.256);
 for(let i=0;i<=n;i++){
  const w=i===0||i===n?.13:.052;
  b.box(l+(r-l)*i/n,y+.487,z,w,.92,w,color)
 }
 b.box((r+l)/2,y+.97,z,r-l+.144,.096,.151,teak);
 b.box((r+l)/2,y+.14,z,r-l+.05,.089,.115,pearl)
}
function column(b,x,y,z,h,color=white){
 b.box(x,y+h/2,z,.205,h,.205,color);
 b.box(x,y+.36,z,.34,.72,.34,sandstone);
 b.box(x,y+.71,z,.418,.086,.418,teak);
 b.box(x,y+h-.148,z,.292,.295,.292,pearl);
 b.box(x,y+h-.268,z,.338,.06,.338,teak);
 for(const side of S)timber(b,[x,y+h-.9,z],[x+side*.615,y+h-.143,z],.13,color)
}
function porch(b,l,r,y,z,span,depth,cap){
 const n=Math.ceil(depth/.25);
 for(const [a,d] of [[l,-span],[span,r]]){
  const mid=(a+d)/2;
  b.caster(true);b.box(mid,y/2-.028,z-depth/2,d-a,y-.056,depth,oak);b.caster(false);
  for(let i=0;i<n;i++)b.box(mid,y-.036,z-depth*(i+.5)/n,d-a,.071,depth/n-.007,i%3?teak:'wood:#e5af75');
  b.box(mid,y-.123,z,d-a,.16,.09,pearl)
 }
 for(const s of S){
  const edge=s<0?l:r;
  railing(b,Math.min(edge,s*span),Math.max(edge,s*span),y,z-.141);
  for(const x of [edge,s*span])column(b,x,y,z-.141,cap-y)
 }
}
function duneGrass(p){
 for(let i=0;i<14;i++){
  const c=cos(2.4*i),s=sin(2.4*i),r=.18+.11*(i%3),h=.23+.42*Math.abs(sin(i*4.7));
  const tint=['leaf:#8ec156','leaf:#488e65','leaf:#c4cb64'][i%3];
  const a=[c*r*.2-s*.046,0,s*r*.2+c*.046],e=[c*r*.2+s*.046,0,s*r*.2-c*.046];
  const d=[c*r*.64-s*.029,h*.69,s*r*.64+c*.029],f=[c*r*.64+s*.029,h*.69,s*r*.64-c*.029];
  p.quad(a,e,f,d,tint);p.tri(d,f,[c*r,h,s*r],tint)
 }
 for(const i of [0,2,4]){
  const c=cos(i),s=sin(i),h=.54+.17*c;
  p.tube(c*.16,.15,s*.16,c*.23,h,s*.23,.013,.009,'leaf:#83a350',4);
  p.tube(c*.23,h,s*.23,c*.255,h+.131,s*.255,.044,.014,'leaf:#f7cc88',5)
 }
}
function garden(b,w,stoop,sign){
 // Flagstone path to the public edge, with a low curved planting border.
 const {z,run}=stoop,reach=-(z+run)+.13;
 const n=Math.ceil(reach/.355);
 for(let j=0;j<n;j++)for(let i=-1;i<=1;i++){
  b.box(i*.839,.004,-(j+.5)*reach/n,.828,.038,reach/n-.009,(i+j)%3?sandstone:base)
 }
 for(const side of S){
  const l=1.64,d=w+.86;
  b.box(side*(l+d)/2,.019,-.57,d-l,.062,.98,'sand:#dab582');
  b.box(side*(l+d)/2,.066,-.071,d-l,.103,.089,sandstone);
  const count=Math.floor((d-l)/.406);
  for(let i=0;i<count;i++){
   const x=side*(l+(i+.5)*(d-l)/count+.105*sin(1.48*i+side));
   if(Math.abs(Math.abs(x-sign)-1.62)<.218)continue;
   const s=.41+.729*Math.abs(sin(4.85*i+side));
   b.repeat('Beach oats',x,.038,-.623+.259*sin(i*4),i*1.54,duneGrass,s);
   if(i%3===2){
    for(const k of [-1,0,1]){
     const a=x+k*.102,z=-.364+k*.063,h=.46+.137*cos(k+i);
     b.tube(a,.134,z,a+.088*k,h,z,.012,.01,'leaf:#4f8650',4);
     b.tube(a+.088*k,h-.049,z,a+.116*k,h+.069,z+.011,.045,.071,i%2?'leaf:#ff9458':'leaf:#f65a4f',5)
    }
   }
  }
  // Driftwood edging and the two deeper side beds.
  b.box(side*(w+1.26),.038,-4.717,1.38,.122,9.156,'leaf:#60965c');
  b.box(side*(w+1.99),.115,-4.717,.084,.24,9.156,base);
  for(let i=0;i<8;i++)b.repeat('Beach oats',side*(w+1.29)+.31*sin(i*3),.098,-.822-i*.995,i*1.613,duneGrass,1.29+.32*cos(i*4))
 }
}
// Entry leaves are real articulated pieces, not a second model that pops
// on top of a closed front door. The vestibules remain recessed during entry.
function entry(b,tier){
 const {y,z,w,h,run,rise}=stoops[tier],lip=z+.58;
 b.box(0,y+h/2,z+.029,2*w,h,.04,ink);
 // A lighted, framed seascape at the end of the short entry hall.
 b.box(0,y+.264,z+.061,2*w,.523,.032,oak);
 b.box(0,y+.526,z+.084,2*w,.046,.041,teak);
 b.box(0,y+1.46,z+.082,1.29*w,.71,.051,brass);
 b.box(0,y+1.46,z+.116,1.18*w,.641,.028,'glass:#779aa7');
 b.box(0,y+1.297,z+.143,1.18*w,.309,.018,'paint:#225570');
 b.tri([-.241*w,y+1.392,z+.158],[0,y+1.392,z+.158],[0,y+1.723,z+.158],pearl);
 b.tri([.041,y+1.392,z+.156],[.287*w,y+1.392,z+.156],[.041,y+1.643,z+.156],teak);
 b.box(0,y+1.367,z+.168,.638*w,.037,.026,oak);
 b.box(0,y+1.896,z+.173,.926*w,.023,.11,brass);
 b.box(0,y+1.864,z+.161,.836*w,.039,.05,lit);
 b.box(0,y+h+.054,z+.292,2*w+.2,.11,.72,pearl);
 b.box(0,y-.013,z+.29,2*w+.19,.031,.63,teak);
 for(const side of S){
  const x=side*(w+.073);
  b.box(x,y+h/2,z+.29,.144,h,.59,teak);
  b.box(x,y+h/2,lip,.15,h,.15,pearl);
  b.box(x,y+h+.061,lip,.234,.137,.196,white);
  lantern(b,side*(w+.44),y+1.99,z+.075)
 }
 b.box(0,y+h+.142,lip,w*2+.5,.079,.264,teak);
 // Treads straddle the eased rise sampled by the walk-in and its dog.
 const width=tier===3?3.12:2.58,count=tier===3?4:3;
 for(let i=0;i<count;i++){
  const t=(i+.59)/count,top=y*t*t*(3-2*t);
  const pos=z+run-(i+.5)*rise/count;
  b.box(0,top*.5-.012,pos,width,top+.021,rise/count,base);
  b.box(0,top-.032,pos,width+.13,.064,rise/count+.046,teak);
  b.box(0,top-.065,pos+rise/count/2,width+.09,.022,.04,pearl)
 }
 // Short landing to the inside of the top riser.
 const a=z+run-rise;
 b.box(0,y-.053,(a+z)/2,2*(width/2+.147),.1,a-z+.003,teak);
 for(const side of S){
  if(tier===3&&side>0)continue;
  const x=side*(width/2+.102);
  timber(b,[x,.83,z+run-.054],[x,.857+y,a-.044],.105,teak);
  for(const t of [0,.5,1]){
   const h=.83+(y+.027)*t;
   b.box(x,h/2,z+run-.074-t*rise,.118,h,.118,pearl);
   b.box(x,h+.047,z+run-.074-t*rise,.137,.046,.137,brass)
  }
 }
}
function leaf(b,tier,side){
 const {h,w}=stoops[tier],x=-side*w/2;
 const paint=['','paint:#bd5e3b','paint:#176561','paint:#783d24'][tier];
 b.caster(false);
 b.box(x,h/2,0,w-.006,h,.072,paint);
 b.box(x,h*.715,.042,w*.82,h*.46,.011,brass);
 for(const j of S)for(const k of S)b.box(x+j*w*.194,h*(.716+.108*k),.053,w*.351,h*.202,.014,'glass:#5494af');
 b.box(x,h*.235,.047,w*.77,h*.36,.034,teak);
 b.box(x,h*.235,.068,w*.685,h*.328,.018,paint);
 b.box(-side*(w-.097),1.08,.105,.055,.33,.069,brass)
}
function studio(b,sign){
 const siding='paint:#62bbb3',roof='shingle:#428294',shutters='paint:#185564';
 body(b,-1.82,0,-2.411,7.62,4,8.45,siding);
 ridge(b,-1.82,4,-2.041,8.58,9.26,2.87,roof,siding);
 porthole(b,-1.82,5.1,-2.37,.563);
 // The glazed breakfast nook steps out of the turquoise gable.
 body(b,3.877,0,-1.534,3.81,3.665,7.225,'paint:#ffd496');
 hip(b,3.877,3.665,-1.139,4.655,7.953,1.712,1.54,'shingle:#c46746');
 for(const i of S)casement(b,3.877+i*.834,2.011,-1.534,1.19,1.95,shutters,0,false);
 for(let j=0;j<3;j++)casement(b,-5.63,2.133,-4.19-j*2.526,1.09,1.62,shutters,-PI/2);
 for(let j=0;j<2;j++)casement(b,5.782,1.954,-3.56-j*3.22,1.31,1.68,shutters,PI/2);
 casement(b,-3.355,2.081,-2.411,1.66,1.624,shutters);
 porch(b,-5.343,1.817,.5,-.926,1.54,1.739,3.41);
 pitch(b,[-5.763,3.428,-.549],[2.167,3.428,-.549],[-5.763,4.07,-2.726],[2.167,4.07,-2.726],3,1,'shingle:#ce7c50');
 for(let i=0;i<13;i++){
  const x=-5.441+i*.609;
  timber(b,[x,3.331,-.57],[x,3.898,-2.416],.112,pearl)
 }
 b.box(-1.84,3.282,-1.07,7.79,.206,.204,pearl);
 b.box(3.88,.75,-1.409,3.13,.297,.38,teak);
 for(let i=0;i<6;i++)b.repeat('Beach oats',2.64+i*.508,.85,-1.359,1.5*i,duneGrass,.697);
 garden(b,5.82,stoops[1],sign)
}
function cottage(b,sign){
 const blue='paint:#7499bf',shutter='paint:#284970',tiles='shingle:#405769';
 body(b,-1.991,0,-3.518,10.092,4.863,9.421,blue);
 // Steep Cape roof, twin dormer windows and a projecting side gable.
 const a=-7.58,d=4.089,front=-2.91,back=-13.482;
 pitch(b,[a,4.86,front],[d,4.86,front],[a,9.34,-8.196],[d,9.34,-8.196],5,4,tiles);
 pitch(b,[d,4.86,back],[a,4.86,back],[d,9.34,-8.196],[a,9.34,-8.196],5,4,tiles);
 b.box((a+d)/2,9.34,-8.196,d-a+.275,.18,.22,oak);
 for(const x of [-7.036,3.05])b.tri([x,4.81,front],[x,4.81,back],[x,9.34,-8.196],blue);
 for(const x of [-4.98,-.931]){
  body(b,x,5.362,-3.884,2.348,1.891,2.976,pearl);
  ridge(b,x,7.253,-3.514,2.94,3.683,1.219,tiles,blue);
  casement(b,x,6.401,-3.884,.992,1.175,shutter)
 }
 body(b,5.61,0,-2.237,5.706,5.699,11.057,blue);
 ridge(b,5.61,5.699,-1.867,6.642,11.896,3.295,tiles,blue);
 casement(b,5.61,6.699,-2.237,1.053,1.265,shutter);
 for(let i=0;i<3;i++)casement(b,3.92+i*1.69,3.787,-2.237,1.117,1.595,shutter,0,false);
 casement(b,5.61,1.512,-2.237,2.027,1.776,shutter);
 for(const s of S)for(let j=0;j<3;j++)casement(b,s<0?-7.036:8.464,2.373,-4.624-j*3.143,1.246,1.877,shutter,s*PI/2);
 body(b,0,0,-2.64,3.417,3.52,1.221,white);
 for(const x of [-5.657,-3.035])casement(b,x,2.196,-3.518,1.171,1.845,shutter);
 porch(b,-6.84,2.62,.5,-1.37,1.688,2.384,3.697);
 column(b,-4.22,.5,-1.511,3.197);
 hip(b,-2.122,3.702,-.969,10.073,4.48,1.037,6.324,tiles);
 ridge(b,.002,3.724,-.524,4.396,3.16,1.417,tiles,white);
 b.box(0,4.062,-.924,1.373,.224,.144,blue);
 for(const s of S)timber(b,[s*.503,3.798,-.826],[0,4.537,-.826],.107,teak);
 b.caster(true);b.box(-6.736,4.886,-9.385,1.37,9.77,1.376,'stone:#b85b42');b.caster(false);
 for(let i=0;i<26;i++)b.box(-6.736,4.4+i*.212,-9.385,1.396,.026,1.405,'stone:#bd805a');
 b.box(-6.736,9.683,-9.385,1.623,.267,1.671,sandstone);
 for(const s of S)b.tube(-6.736+s*.321,9.73,-9.385,-6.736+s*.321,10.246,-9.385,.218,.272,oak,8);
 garden(b,8.51,stoops[2],sign)
}
// Ocean Modern. The survey's entry centre is x=2.3. Translate the entire
// house by that amount to retain the existing crosswalk, door and walk-in.
function villa(b,sign){
 const x=v=>v-2.3,z=v=>stoops[3].z+v,sea='glass:#48809a';
 const panel=(u,h,v,w,d,m)=>b.box(x(u),h,z(v),w,.062,d,m);
 function window(u,v,h,w,t,a=0){
  b.repeat('Ocean Modern • floor-to-ceiling glazing',x(u),h,z(v),a,p=>{
   p.box(0,0,.023,1.034,1.052,.07,iron);
   p.box(0,0,.073,1,1,.027,glass);
   p.quad([-.5,-.5,.088],[.5,-.5,.088],[.5,-.119,.088],[-.5,.117,.088],sea);
   for(const i of [-1,1]){
    p.box(i*.412,0,.089,.132,.984,.009,'fabric:#fff3d7');
    p.box(i*.169,0,.114,.013,1,.062,iron);
    p.box(0,i*.501,.115,1.022,.021,.066,iron)
   }
   p.box(0,.277,.12,.99,.017,.047,iron);
   p.box(0,-.525,.092,1.05,.04,.2,teak)
  },[w,t,1])
 }
 // Recessed ground floor, floating white upper volume and sheltered carport.
 b.caster(true);
 for(const [u,h,v,w,t,d,m] of [
  [-1,.284,-5.48,14.31,.568,11.15,sandstone],[-1,2.35,-5.5,14,3.5,11,'paint:#f3e6d4'],
  [-2.5,4.25,-4.75,13,.3,12.5,white],[5.075,4.25,-5.5,2.15,.3,11,white],
  [-2.5,6,-4.75,13,3.2,12.5,pearl],[-2.5,7.8,-4.75,13.3,.4,12.8,white],
  [-2.5,4.25,-12.2,13,.3,2.4,white],[9.5,.044,-2.5,5.8,.088,7.4,base],
  [9.5,3.35,-2.5,5.8,.3,7.4,white],[9.5,1.63,-6.05,5.8,3.26,.3,sandstone],
  [3.95,2.004,1.102,.4,4,2.2,sandstone],[2.225,3.726,1.95,3.05,.15,.9,white],
  [-7.1,9.332,-.7,3.3,2.684,3.3,pearl]
 ])b.box(x(u),h,z(v),w,t,d,m);
 b.caster(false);
 for(const u of [7.05,11.95])for(const v of [-5.64,.64]){
  b.box(x(u),1.638,z(v),.226,3.1,.226,iron);
  for(let j=-1;j<=1;j++)b.box(x(u)+j*.078,1.619,z(v)+.128,.063,2.973,.052,teak)
 }
 for(let i=0;i<16;i++)b.box(x(9.5),3.157,z(.928-i*.447),5.764,.082,.11,oak);
 for(const u of [7.9,11.1])b.box(x(u),3.134,z(-2.41),.054,.053,5.94,lit);
 b.box(x(-1.15),2.346,z(.012),4.4,3.452,.023,ink);
 for(let j=0;j<33;j++)b.box(x(-3.27+j*.13),2.326,z(.071),.077,3.424,.096,j%3===0?oak:teak);
 window(-5.5,0,2.6,3.66,2.06);window(5,0,2.35,1.06,2.56);
 window(-4.4,1.5,6.05,7.46,2.16);window(2.2,1.5,6.55,2.26,1.16);
 for(const [u,v,h,w,t] of [[-8,-2.75,2.25,2.36,1.76],[-8,-7.75,2.25,4.36,2.56],
  [6,-1.9,2.35,1.26,1.06],[6,-10.1,2.45,.86,1.76],[-9,-2,6.55,2.86,.96],
  [-9,-8.35,5.95,3.56,2.36],[4,-8.1,5.95,4.06,2.36]])window(u,v,h,w,t,u<0?-PI/2:PI/2);
 for(const [u,v,h] of [[-1,-11,2.38],[-2.5,-11,5.98]]){
  for(let i=-3;i<=3;i++)window(u+i*1.828,v,h,1.74,2.76,PI)
 }
 for(const [u,w,h,v] of [[-2.5,13,4.115,1.48],[-2.5,13,7.607,1.52],[2.225,3.02,3.632,2.32],[9.5,5.744,3.181,1.16]]){
  panel(u,h,v,w,.12,teak);panel(u,h-.036,v-.04,w,.047,lit)
 }
 for(let i=0;i<20;i++)b.box(x(1.697+i*.099),5.053,z(1.56),.059,1.24,.128,i%3?oak:teak);
 b.box(x(-7.1),10.70,z(-.7),3.48,.168,3.51,teak);window(-7.1,.951,9.328,2.598,1.944);
 // Set the slatted roof deck back from the street rail, preserving a
 // clear strip in front for the shared public balcony view.
 panel(-.8,8.038,-5.7,8.4,9.4,teak);
 for(let i=0;i<38;i++)panel(-.8,8.07,-1.128-i*.247,8.4,.232,i%4?teak:'wood:#d79966');
 for(const u of [-1.1,3.3])for(const v of [-10.2,-6.4])b.box(x(u),9.556,z(v),.164,2.956,.164,oak);
 for(let i=0;i<12;i++)b.box(x(-1.114+i*.402),11,z(-8.3),.158,.175,4,teak);
 for(const v of [-6.4,-10.2])b.box(x(1.1),10.878,z(v),4.56,.151,.191,oak);
 for(const u of [-.2,1,2.2])b.repeat('Ocean Modern • sun loungers',x(u),8.108,z(-8.2),0,p=>{
  p.box(0,.207,0,.703,.092,1.996,oak);
  for(const s of S)for(const d of S)p.box(s*.31,.116,d*.824,.056,.216,.063,iron);
  p.box(0,.32,.336,.68,.151,1.318,'fabric:#48a3a5');
  p.box(0,.589,-.605,.68,.163,.979,'fabric:#fff2cd',.641)
 });
 // Upholstered roof suite and drinks table inside the pergola's shade.
 for(const [u,w,s] of [[-3.4,2.4,1],[-.6,.9,-1]]){
  const a=x(u),d=z(-4);
  b.box(a,8.387,d,.872,.235,w,oak);
  b.box(a-.38*s,8.683,d,.179,.503,w,'fabric:#167b82');
  for(const k of S)b.box(a,8.593,d+k*(w/2-.064),.894,.329,.126,'fabric:#2e7776');
  const n=w>1?3:1;
  for(let k=0;k<n;k++){
   const r=d+(k-(n-1)/2)*(w-.246)/n;
   b.box(a+.071*s,8.563,r,.706,.166,(w-.246)/n-.018,'fabric:#fff2d5');
   b.box(a-.228*s,8.774,r,.169,.323,(w-.246)/n-.02,'fabric:#64b8ae',0,0,-.14*s)
  }
  for(const j of S)for(const k of S)b.box(a+.312*j,8.193,d+.39*w*k,.061,.186,.061,iron)
 }
 b.box(x(-2),8.421,z(-4),.861,.12,.941,teak);
 b.box(x(-2),8.23,z(-4),.471,.28,.48,iron);
 for(const v of [1.442,-10.938,-13.329]){
  const h=v< -12?4.42:8.02;
  for(let i=0;i<=10;i++)b.box(x(-8.923+i*1.284),h+.521,z(v),.049,1.036,.049,iron);
  for(const y of [.124,.34,.587,.836,1.026])b.box(x(-2.503),h+y,z(v),12.894,y>1?.071:.021,.058,y>1?teak:iron)
 }
 for(const u of [-8.919,3.919])for(const y of [.164,.61,1.024])b.box(x(u),8.02+y,z(-4.75),.058,.043,12.392,y>1?teak:iron);
 garden(b,10.54,stoops[3],sign)
}
export function buildHome(kit,tier,lot,streetZ,deck,signOffset){
 const parent=lot;
 const cells=[],panels=[],{z,w,y}=stoops[tier],X=lot.position.x;
 function mount(b,owner,x=0,y=0,z=0){
  const group=b.finish();
  // The kit records the world centre before reparenting for distance LOD.
  group.position.set(x,y,z);owner.add(group);cells.push(group);return group
 }
 const b=kit.build(lot.name,X,0,streetZ);b.caster(false);
 if(tier===1)studio(b,signOffset);
 if(tier===2)cottage(b,signOffset);
 if(tier===3)villa(b,signOffset);
 entry(b,tier);mount(b,parent);
 for(const side of S){
  const gate=kit.build(lot.name+' • hinged door',X+side*w,y,streetZ+z+.632);
  leaf(gate,tier,side);panels.push(mount(gate,parent,side*w,y,z+.632))
 }
 return {panels,detach(){for(const part of cells)part.removeFromParent()}}
}
