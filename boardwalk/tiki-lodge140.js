import {stairs,borders,upperRails,loft,lanterns,tables,couches,flight} from './tiki-layout140.js';
import {timber,plank,bamboo,guard,carving,pendant,lathe,teak,heart,edge,nut,cane,reed,fiber,brass,coal,chalk,coral,lagoon} from './tiki-joinery140.js';
const {PI,sin,cos,abs}=Math,both=[-1,1],boards=[teak,'wood:#ae734b','wood:#9c6748','wood:#b9835a','wood:#9b6140'];
function boardsAt(b,left,right,rear,front,y){
 const count=Math.round((front-rear)/.202),pitch=(front-rear)/count,mid=(left+right)/2,span=right-left;
 for(let j=0;j<count;j++){
  const z=rear+(j+.5)*pitch;
  // Stagger splices over a joist and leave an expansion seam.
  const n=Math.ceil(span/4.2);
  for(let i=0;i<n;i++){
   const edge=k=>left+k*span/n+(k===0||k===n?0:(j%3-1)*.46);
   const a=edge(i),d=edge(i+1);
   plank(b,(a+d)/2,y-.039,z,d-a-.004,.078,pitch-.004,boards[(3*i+7*j)%5])
  }
 }
 if(y<1)for(const z of [rear+.07,front-.07])plank(b,mid,.106,z,span,.226,.119,heart);
 if(y<1)for(const x of [left+.1,right-.1])plank(b,x,.157,(front+rear)/2,.096,.325,front-rear,nut);
 for(const x of [left+.074,right-.074])plank(b,x,y-.157,(front+rear)/2,.142,.176,front-rear,heart);
 for(const z of [rear+.056,front-.056]){
  plank(b,mid,y-.169,z,span,.182,.112,nut);
  plank(b,mid,y-.252,z,span+.038,.041,.147,edge)
 }
}
function terraces(b){
 boardsAt(b,-8.24,8.05,-4.14,4.21,.45);
 boardsAt(b,-3.74,3.72,-4.14,2.22,loft);
 boardsAt(b,-5.36,-3.74,-4.14,flight.top,loft);
 boardsAt(b,8.38,12.19,.52,3.93,.294);
 for(const z of [-4,4.07])for(let i=-4;i<=4;i++)bamboo(b,[i*1.99,0,z],[i*1.99,.34,z],.138,heart);
 b.repeat("Coco • flush sill",0,.024,5.1,0,p=>plank(p,0,0,0,2.86,.043,.12,teak));
 for(const r of borders)guard(b,...r,.45);
 for(const r of upperRails)guard(b,...r,loft);
 for(const [x,w,front,foot,base,y,n] of stairs){
  const rise=(y-base)/n,going=(foot-front)/n;
  for(let j=0;j<n;j++){
   const z=foot-going*(j+.5),h=base+rise*(j+.5);
   plank(b,x,h-.028,z,w,.056,going+.014,boards[(j*7+2)%5]);
   plank(b,x,h-(rise+.044)/2,z+going*.5-.034,w-.046,rise-.036,.054,nut);
   plank(b,x,h-.038,z+going*.5+.006,w+.004,.02,.019,edge)
  }
  for(const s of both){
   const q=x+s*(w/2-.03);
   timber(b,[q,base-.105,foot],[q,y-.105,front],.105,.24,heart);
   if(n<4)continue;
   // The stringers and handrails are skew cut at the landing.
   timber(b,[q,base+.867,foot],[q,y+.867,front],.098,.091,edge);
   timber(b,[q,base+.135,foot],[q,y+.135,front],.075,.068,nut);
   for(let j=0;j<=n;j++){
    const z=foot-j*going,h=base+rise*j,r=j%5===0?.062:.035;
    bamboo(b,[q,h-.051,z],[q,h+(j%5===0?.988:.86),z],r,j%5===0?nut:cane);
    if(j%5===0)bamboo(b,[q,h+.788,z],[q,h+.91,z],r*1.23,fiber)
   }
  }
 }
 // Close the riser return below the stringer but leave the stair
 // side open above it, so the camera clears the rail on ascent.
 const {x,w,top,bottom}=flight;
 for(const s of both){
  const q=x+w*s*.495;
  for(let j=0;j<22;j++){
   const t=(j+.5)/22,z=bottom-(bottom-top)*t;
   timber(b,[q,.45,z],[q,.45+(loft-.45)*t,z],.226,.042,boards[j%5])
  }
 }
}
function pavilion(b){
 for(const s of both){
  for(const z of [-3.77,0,2.85]){
   const x=3.53*s;
   bamboo(b,[x,.436,z],[x,4.173,z],.142,teak,10);
   if(z===2.85)b.repeat('Ocean post • carved mahogany',x,.435,z,-s*.17,carving,[1,1.89,1]);
   for(const y of [3.51,3.59,3.67])bamboo(b,[x,y,z],[x,y+.064,z],.151,fiber,9);
   timber(b,[x,3.19,z],[x-s*.77,4.034,z],.139,.149,heart)
  }
  for(const z of [-3.8,1.88]){
   const x=3.39*s;
   bamboo(b,[x,loft,z],[x,7.43,z],.126,nut,10);
   timber(b,[x,6.19,z],[x-s*.93,7.12,z],.135,.132,edge);
   timber(b,[x,6.19,z],[x,7.12,z+(z>0?-1.1:1.1)],.135,.132,edge)
  }
  timber(b,[s*3.39,7.09,-4.25],[s*3.39,7.09,2.44],.191,.196,nut);
  if(s===1)for(const z of [-3.81,1.92])plank(b,0,7.084,z,7.8,.213,.18,heart);
  if(s===1)for(const z of [-3.83,.19,2.88])plank(b,0,3.978,z,7.41,.173,.169,nut);
  timber(b,[s*3.52,3.922,-4.17],[s*3.52,3.884,3.57],.151,.184,heart);
  for(let j=0;j<9;j++){
   const z=-3.94+.706*j;
   timber(b,[s*3.876,7.051,z],[s*.48,8.81,-.92+(z+.92)*.07],.083,.138,nut)
  }
 }
 // Knee braces carry the balcony apron out from the bar posts.
 for(const x of [-3.51,3.51])timber(b,[x,3.22,2.85],[x,3.833,3.59],.114,.116,teak);
 for(let j=-7;j<=7;j++){
  const x=j*.485;
  timber(b,[x,4.415,2.02],[x,3.779,3.674],.085,.119,nut)
 }
 plank(b,0,3.846,3.688,7.79,.167,.16,heart);
 // Upper back wall of diagonally bookmatched split palm.
 for(let j=-23;j<=23;j++){
  const x=j*.149;
  plank(b,x,5.67,-4.01,.145,2.78,.121,j%3?teak:edge)
 }
 for(const z of [-4.11,-3.89]){
  for(let i=-3;i<3;i++){
   const a=i*1.115,d=a+1.115;
   timber(b,[a,4.44,z],[d,5.68,z],.061,.127,heart);
   timber(b,[a,6.92,z],[d,5.68,z],.061,.127,heart)
  }
  plank(b,0,5.679,z,6.85,.126,.082,nut)
 }
 // Carved king-post gable sitting proud of the ocean eave.
 for(const s of both){
  b.tri([0,7.17,2.756],[s*1.84,7.17,2.756],[0,8.886,2.756],heart);
  timber(b,[s*2.13,7.046,2.86],[0,9.012,2.86],.14,.183,nut);
  timber(b,[s*1.7,7.21,2.814],[0,8.759,2.814],.09,.063,reed);
  timber(b,[s*2.23,7.025,2.85],[s*1.94,7.11,2.85],.141,.145,nut);
  for(let i=1;i<=6;i++){
   const a=i*.212,c=(7-i)*.132;
   timber(b,[s*.096,7.197,2.807],[s*a,7.21+c,2.807],.068,.068,i%2?teak:cane)
  }
  for(let i=0;i<6;i++){
   const p=(t,h)=>[s*(i+t)*.28,h,2.972];
   b.tri(p(.06,7.102),p(.94,7.102),p(.5,7.229),i%2?edge:coral)
  }
 }
 timber(b,[0,7.16,2.877],[0,8.88,2.877],.107,.106,nut);
 plank(b,0,7.171,2.846,4.03,.18,.235,nut);
}
function awnings(b){
 for(const side of both){
  const [a,d]=side<0?[-7.96,-5.59]:[4.27,7.8];
  for(const x of [a,d]){
   timber(b,[x,3.116,-4.2],[x,3.116,1.84],.142,.158,heart);
   for(const z of [-3.87,1.58]){
    bamboo(b,[x,.45,z],[x,3.23,z],.105,teak);
    for(const h of [.58,.67,2.94,3.024])bamboo(b,[x,h,z],[x,h+.066,z],.121,fiber);
    timber(b,[x,2.55,z],[x+(x===a?.63:-.63),3.12,z],.118,.102,nut);
    timber(b,[x,2.55,z],[x,3.12,z+(z<0?.59:-.59)],.118,.102,nut)
   }
  }
  for(let i=0;i<=9;i++){
   const z=-4.07+i*.64;
   timber(b,[a-(side<0?.207:.062),side<0?3.202:3.094,z],[d+(side<0?.207:.062),side<0?3.202:3.094,z],.115,.13,teak)
  }
 }
 for(let i=0;i<=6;i++)timber(b,[-8.04+.419*i,3.311,-4.21],[-8.04+.419*i,3.311,1.87],.091,.112,nut);
 // Cloth ribbons sag between the pergola purlins.
 for(let i=0;i<3;i++){
  const x=-7.64+i*.85;
  for(let j=0;j<9;j++){
   const p=(q,t)=>[x+q*.337,3.298-.054*sin(PI*t),-4.067+.64*(j+t)];
   for(let t=0;t<1;t+=.25)b.quad(p(-1,t),p(1,t),p(1,t+.25),p(-1,t+.25),i===1?'fabric:#eacda2':'fabric:#f5e3ba')
  }
 }
 bamboo(b,[6.05,1.207,2.95],[6.05,4.154,2.95],.063,nut);
 for(let i=0;i<8;i++){
  const a=PI*i/4;
  timber(b,[6.05,3.837,2.95],[6.05+1.28*cos(a),2.943,2.95+1.28*sin(a)],.044,.049,nut)
 }
}
function dining(b){
 for(let j=0;j<5;j++)plank(b,0,.738,(j-2)*.145,1.14,.079,.142,j%2?teak:edge);
 for(const s of both){
  plank(b,.398*s,.632,0,.071,.16,.654,heart);
  for(const t of both){
   timber(b,[s*.46,0,t*.288],[s*.38,.662,t*.2],.074,.078,nut);
   timber(b,[s*.953,0,t*.31],[s*.83,.39,t*.291],.073,.07,heart)
  }
  plank(b,s*.887,.311,0,.27,.126,.706,nut);
  for(const t of both)plank(b,s*.887+t*.106,.412,0,.207,.076,.868,edge);
 }
 plank(b,0,.219,0,.93,.094,.098,teak);
 lathe(b,.307,-.176,9,[[.775,.068],[.803,.075,heart],[.929,.097,lagoon],[.956,.108,brass],[.96,0,coal]]);
 for(let j=0;j<8;j++){
  const a=PI*j/4,p=(u,r,h)=>[.307+r*sin(a)+u*cos(a),h,-.176+r*cos(a)-u*sin(a)];
  b.quad(p(0,0,.954),p(-.042,.06,1.047),p(0,.126,1.196-.041*(j%3)),p(.042,.063,1.06),j%2?'leaf:#478037':'leaf:#76974a')
 }
}
// Cushion profiles bulge between piping and the stitched centre channel.
function cushion(b,x,y,z,w,h,d,m,a){
 const rim=[[0,.84],[.075,.977],[.19,1],[.49,1.021],[.53,1.022],[.82,1],[.936,.965],[1,.79]];
 const lines=rim.map(([u,r])=>Array.from({length:20},(_,i)=>{
  const co=cos(i*PI/10),si=sin(i*PI/10),f=k=>Math.sign(k)*abs(k)**.38;
  const v=(u-.5)*h,t=f(si)*r*d*.5;
  return [x+f(co)*w*r*.5,y+v*cos(a)-t*sin(a),z+t*cos(a)+v*sin(a)]
 }));
 for(let j=1;j<lines.length;j++)for(let i=0;i<20;i++){
  const k=(i+1)%20,p=lines[j-1],q=lines[j];
  b.quad(p[i],p[k],q[k],q[i],j===4?'fabric:#f1d29a':m);
  if(j===1)b.tri(p[i],p[k],[x,y-.493*h*cos(a),z-.493*h*sin(a)],m);
  if(j===lines.length-1)b.tri(q[i],q[k],[x,y+.513*h*cos(a),z+.513*h*sin(a)],m)
 }
}
function lounge(b){
 for(const s of both){
  for(const t of both)timber(b,[s*.901,0,t*.314],[s*.875,.35,t*.284],.09,.089,nut);
  plank(b,0,.264,s*.339,2.037,.151,.115,teak);
  for(let i=0;i<2;i++)plank(b,s*.938,.622-i*.176,0,.09,.071,.785,edge);
  timber(b,[s*.94,.207,.32],[s*.94,.655,.31],.087,.082,nut);
  timber(b,[s*.94,.21,-.3],[s*.94,1.093,-.39],.084,.081,nut);
  cushion(b,s*.444,.382,.044,.877,.146,.712,'fabric:#dca76f',0);
  cushion(b,s*.447,.74,-.234,.88,.654,.243,s<0?'fabric:#28746b':'fabric:#cd5f42',-.18)
 }
 for(let j=0;j<5;j++)plank(b,0,.49+.13*j,-.381,1.98,.121,.062,nut)
}
export function lodge(b){
 terraces(b);pavilion(b);awnings(b);
 for(const [x,z] of tables)b.repeat('Limewood • café settings',x,.45,z,x<0?PI/2:0,dining);
 for(const [x,z,a] of couches)b.repeat('Calico • island settee',x,loft,z,a,lounge);
 for(const x of [-1.27,1.58]){
  for(const s of both)for(const t of both)bamboo(b,[x+s*.51,loft,-1.97+t*.208],[x+s*.45,loft+.382,-1.97+t*.193],.05,heart);
  for(let j=-1;j<2;j++)plank(b,x,loft+.394,-1.97+j*.199,1.18,.072,.191,j?edge:teak)
 }
 for(const [x,y,z] of lanterns){
  const p=z>2.9&&x>5?.18:0;
  bamboo(b,[x+p,y+.265,z],[x+p,y>6?7.246:x<-5?3.207:x>5?3.56:4.04,z],.015,heart,5);
  b.repeat('Pendant • woven raffia',x+p,y,z,0,pendant,y<3?.69:.95)
 }
}
