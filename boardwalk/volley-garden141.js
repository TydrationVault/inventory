// Pier Pressure memorial. The stone setts, curved beds and benches all
// follow the same offsets as the walking surface in beach-park141.
import {plazaZ as z,plazaRadius,bedPoint,courtyard} from './beach-park141.js';
import {timber,plank,lathe,brass,teak,edge,heart} from './tiki-joinery140.js';
import {heliconia} from './tiki-beach140.js';
const {PI,cos,sin,round,max,min,hypot}=Math,T=PI*2,sides=[-1,1];
const slate='stone:#777675',shadow='stone:#aa9484',bluestone='stone:#687880',tile=['stone:#ded1c1','stone:#e4d1b7','stone:#cdbca7','stone:#ddc8b6','stone:#e1c8af'];
const bronze='metal:#5b4434',dark='metal:#384449',gold='metal:#caa16b',glow='glow:#ffdc91';
function bench(b){
 const slat=['wood:#995535','wood:#b46438','wood:#a75d37'];
 // Laminated mahogany following a continuous curved seat pan.
 for(let i=0;i<10;i++){
  const k=i<5?i:i-5;
  const v=i<5?.236-k*.105:-.242-k*.027,h=i<5?.442-.019*sin(k*PI/4):.523+.105*k;
  timber(b,[-1.265,h,v],[1.265,h,v],i<5?.095:.046,i<5?.042:.094,slat[i%3],.01);
  for(const x of [-.936,.936]){
   const [y1,z1,y2,z2]=i<5?[h+.017,v,h+.024,v]:[h,v+.022,h,v+.027];
   b.tube(x,y1,z1,x,y2,z2,.014,.013,gold,6)
  }
 }
 const ribbon=(x,points,r,m)=>{
  for(let i=1;i<points.length;i++){
   const [y,z]=points[i-1],[Y,Z]=points[i],len=hypot(y-Y,z-Z);
   const t=r*(Y-y)/len,u=r*(Z-z)/len;
   for(const s of sides)b.quad([x+s*r,y+u,z-t],[x+s*r,Y+u,Z-t],[x+s*r,Y-u,Z+t],[x+s*r,y-u,z+t],m);
   for(const s of sides)b.quad([x-r,y+u*s,z-t*s],[x+r,y+u*s,z-t*s],[x+r,Y+u*s,Z-t*s],[x-r,Y+u*s,Z-t*s],m)
  }
 };
 for(const x of [-.936,.936]){
  ribbon(x,[[.037,.251],[.21,.148],[.339,.121],[.384,.053],[.384,-.11],[.344,-.16],[.25,-.177],[.037,-.296]],.033,dark);
  ribbon(x,[[.397,.268],[.374,.03],[.383,-.187],[.41,-.249],[.496,-.287],[.929,-.395]],.027,dark);
  for(const v of [-.296,.251])plank(b,x,.027,v,.144,.045,.118,bronze);
  const arm=[[.4,.237],[.617,.237],[.651,.229],[.676,.21],[.69,.18],[.704,.051],[.701,-.16],[.689,-.29]];
  ribbon(x,arm,.022,dark);
  timber(b,[x,.727,.187],[x,.721,-.237],.07,.03,edge)
 }
}
function understory(b){
 // A low mat of sea grape leaves with hibiscus blooms above them. Both
 // halves of a leaf follow its petiole, rolled tips and folded veins.
 const tones=['leaf:#286544','leaf:#63983f','leaf:#418345','leaf:#75a851','leaf:#499252'];
 for(let j=0;j<13;j++){
  const a=j*2.3999,d=.49-.023*j,f=.19+.023*j;
  const p=(t,u)=>{
   const w=u*(.119+.034*sin(j*7))*sin(PI*t*.91);
   const r=d*t;
   return [r*cos(a)+w*sin(a),f*(2.23*t-1.46*t*t)+.023*u*u*sin(PI*t),r*sin(a)-w*cos(a)]
  };
  for(const s of sides){
   const m=tones[(j+(s===1?2:0))%5];
   b.tri(p(0,0),p(.48,s),p(.48,0),m);
   b.quad(p(.48,0),p(.48,s),p(.81,s*.78),p(.81,0),m);
   b.tri(p(.81,0),p(.81,s*.78),p(1,0),m)
  }
 }
 for(let k=0;k<2;k++){
  const x=k?.214:-.135,z=k?-.118:.186,y=k?.25:.319;
  for(let j=0;j<5;j++){
   const a=j*T/5+k;
   const p=(d,w,h)=>[x+d*cos(a)+w*sin(a),y+h,z+d*sin(a)-w*cos(a)];
   for(const s of sides)b.quad(p(0,0,0),p(.064,s*.056,.045),p(.107,s*.04,.052),p(.123,0,.044),
    k?'leaf:#fb6447':'leaf:#ffeca0');
  }
  b.tri([x-.038,y+.029,z],[x+.043,y+.025,z+.023],[x,y+.044,z-.043],'leaf:#ff9917')
 }
}
function paving(b){
 const at=(a,r,h)=>[plazaRadius*r*cos(a),h,z+plazaRadius*r*sin(a)];
 const loops=15;
 for(let row=0;row<loops;row++){
  const r=row/loops,R=(row+1)/loops,n=max(9,round(112*R)),edge=row===loops-1||row===4||row===11;
  for(let j=0;j<n;j++){
   const a=T*(j+row*.5)/n,d=T/n,mid=a+d/2;
   const dot=(t,p)=>at(a+t*d,p,.032);
   const mat=edge?(row===4?'stone:#b09171':row===11?bluestone:slate):tile[(j*7+row*3+Math.floor(j/3))%5];
   b.quad(at(a,r,.018),at(a+d,r,.018),at(a+d,R,.018),at(a,R,.018),shadow);
   if(row===0)b.tri(dot(.5,0),dot(.99,R-.0013),dot(.01,R-.0013),mat);
   else b.quad(dot(.009,r+.001),dot(.991,r+.001),dot(.991,R-.001),dot(.009,R-.001),mat);
   if(row===loops-1){
    b.quad(at(a,1,.032),at(a+d,1,.032),at(a+d,1,-.042),at(a,1,-.042),slate);
    if(j%4===0){
     const p=(q,r)=>at(mid+q,r,.036);
     b.quad(p(-.014,.963),p(0,.943),p(.014,.963),p(0,.986),gold)
    }
   }
  }
 }
 // Two concentric bands under the plinth and a compass star in the apron.
 for(let i=0;i<48;i++){
  const p=(t,r)=>[r*cos((i+t)*T/48),.036,z+r*sin((i+t)*T/48)];
  b.quad(p(.01,1.917),p(.99,1.917),p(.99,2.168),p(.01,2.168),i%2?bluestone:slate);
  b.quad(p(0,2.175),p(1,2.175),p(1,2.225),p(0,2.225),gold);
  if(i%3===0){
   const top=p(0,i%6?2.61:2.99);
   b.tri(p(-.75,2.225),p(0,2.386),top,slate);
   b.tri(p(0,2.386),p(.75,2.225),top,gold)
  }
 }
 for(const s of sides){
  // Stone joints follow the diagonal planting pockets around the compass.
  for(const quadrant of sides){
   const pos=(t,u,h)=>{
    const [x,v]=bedPoint(s,quadrant,t,u);
    return [x,h,v]
   };
   for(let i=0;i<11;i++){
    const p=(u,h,t)=>pos((i+t)/11,u,h);
    b.quad(p(-1,.307,0),p(1,.307,0),p(1,.307,1),p(-1,.307,1),'stone:#755037');
    for(const k of sides){
     b.quad(p(k,-.012,0),p(k,-.012,1),p(k,.352,1),p(k,.352,0),i%2?slate:bluestone);
     b.quad(p(k*1.045,.35,0),p(k*1.045,.35,1),p(k*1.036,.403,1),p(k*1.036,.403,0),tile[2]);
     b.quad(p(k*1.036,.403,.009),p(k*1.036,.403,.991),p(k*.75,.403,.991),p(k*.75,.403,.009),tile[i%5])
    }
    if(!i||i===10){
     const t=i===0?0:1;
     b.quad(p(-1,0,t),p(1,0,t),p(1,.4,t),p(-1,.4,t),bluestone)
    }
    const [x,,v]=p(.31*sin(i),0,.46);
    if(i%2===0)b.repeat('Courtyard • red ginger',x,.312,v,i*s*1.36,heliconia,.93+.24*cos(i*7));
    const [u,,w]=p(-.47*cos(i*2),0,.65);
    b.repeat('Courtyard • sea grape and hibiscus',u,.309,w,s*2.3999*i,understory,.78+.18*sin(i))
   }
  }
  for(let i=0;i<5;i++){
   const a=T*(i/5-.5)*.32;
   b.repeat('Courtyard • red ginger',s*(1.68+.25*cos(a)),.035,z+1.34*sin(a),a,heliconia,.51)
  }
  for(let k=0;k<4;k++){
   b.repeat('Courtyard • sea grape and hibiscus',s*(1.937+.084*cos(k)),.026,z-.73+.484*k,s*2.4*k,understory,.634)
  }
  // Brass-capped pennants, stitched borders follow the sail's folds.
  const x=2.91*s,w=z-4.67;
  lathe(b,x,w,9,[[.024,.114],[.134,.114,bluestone],[.18,.087,gold],[.23,.057,bronze],[4.797,.034,dark],
   [4.854,.044,gold],[4.889,.074,gold],[4.938,.071,gold],[4.983,.043,gold],[4.992,0,gold]]);
  for(let j=0;j<10;j++){
   const p=(q,r)=>{
    const t=(j+q)*.1;
    return [x+s*(.035+t*1.52),4.21-.212*t*t+(r-.5)*(1-t)*1.05+.068*sin(t*5.1),w+.187*t+.133*sin(t*6.1+r)]
   };
   for(const [v,V,m] of [[0,.072,'fabric:#e8ba6a'],[.072,.414,'fabric:#153a5c'],[.414,.552,'fabric:#f5ecd2'],[.552,.928,'fabric:#195c84'],[.928,1,'fabric:#e8ba6a']])
    b.quad(p(0,v),p(1,v),p(1,V),p(0,V),m)
  }
 }
}
export function plazaGarden(b){
 paving(b);
 for(const [x,v,a] of courtyard)b.repeat('Promenade • bent iron and mahogany bench',x,.032,v,a,bench)
}
