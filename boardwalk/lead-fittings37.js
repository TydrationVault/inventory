// Hardware stays rigid. Only webbing between the ferrules is simulated.
import * as T from './three.js?v=18a1fb25';
import {finish34,tier34} from './pbr34.js';
import {batch} from './tackle.js';
const ink=0x192933, rubber=0x344450, cream=0xffead3, tau=2*Math.PI;
export function fittings37(loop,snap,item,color,style,mode){
 const tier=tier34(item);
 const gold=style===4?0xffaf92:tier===2?0xffdb75:tier===1?0xe99e56:0xc7d3df;
 const grip=batch(),bolt=batch(),waist=mode==='waist',reel=mode==='retract';
 const tip=new T.Vector3(0,mode==='traffic'?-.114:-.158,0);
 const mount=(part,parent,role)=>{
  const o=part.mesh(parent);
  o.material.dispose();
  o.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  finish34(o.material,item,role,o);
  return o
 };
 const band=(point,w,h,col,count)=>{
  const row=i=>[point(i,0,0),point(i,w,0),point(i,w,h),point(i,0,h)];
  let a=row(0);
  for(let i=1;i<=count;i++){
   const b=row(i);
   for(let j=0;j<4;j++)grip.panel(a[j],a[(j+1)%4],b[(j+1)%4],b[j],col);
   a=b
  }
 };
 const cable=(part,p,q,r,tint)=>part.tube(...p,...q,r,r,tint,7);
 if(waist){
  const pt=(i,w,h)=>[(.202+w)*Math.cos(tau*i/52),h-.028,(.164+w)*Math.sin(tau*i/52)];
  band(pt,.011,.056,color,52);
  for(let i=0;i<52;i++)for(const h of [.006,.050])
   cable(grip,pt(i,.011,h),pt(i+.84,.011,h),.0013,cream);
  grip.box(0,0,.171,.089,.054,.024,ink);
  for(const x of [-.035,.035])grip.box(x,0,.18,.013,.058,.017,rubber);
  grip.box(0,0,.185,.035,.029,.006,gold);
  // Sliding side D-ring on a broad reinforced patch at the left hip.
  grip.box(.211,0,-.022,.023,.071,.071,ink);
  grip.box(.226,0,-.022,.008,.05,.06,color);
  for(let i=0;i<12;i++){
   const p=j=>[.228+.026*Math.sin(j*tau/24),0,-.022+.024*Math.cos(j*tau/24)];
   cable(grip,p(i),p(i+1),.004,gold)
  }
  tip.set(.253,0,-.022)
 }else{
  // The knuckles always close around a 16 mm radius padded grip.
  grip.tube(-.071,0,0,.071,0,0,.016,.016,ink,16);
  for(const d of [-1,1]){
   grip.tube(.058*d,0,0,.072*d,0,0,.017,.017,gold,16);
   grip.tube(.047*d,0,0,.058*d,0,0,.016,.018,rubber,16)
  }
  for(let i=-5;i<=5;i++)grip.tube(i*.008-.001,0,0,i*.008+.001,0,0,.0164,.0164,rubber,12);
  const height=reel?.096:-tip.y-.011;
  const pt=(i,w,h)=>[(.066+w)*Math.cos(i*tau/56),-(height+w)*Math.sin(i*tau/56),h-.014];
  band(pt,.009,.028,color,28);
  for(let i=0;i<28;i++)for(const h of [.003,.025])
   cable(grip,pt(i,.009,h),pt(i+.73,.009,h),.0011,tier?cream:rubber);
  if(reel){
   // Injection moulded spool housing, brake button and roller fairlead.
   const disc=(z,d,r,c)=>grip.tube(0,-.123,z,0,-.123,d,r,r,c,30);
   disc(-.026,.026,.061,ink);
   for(const s of [-1,1]){
    disc(.025*s,.032*s,.055,color);disc(.032*s,.035*s,.039,rubber);
    disc(.035*s,.036*s,.034,gold);disc(.036*s,.037*s,.029,ink)
   }
   grip.box(.062,-.064,0,.037,.024,.037,ink);
   grip.box(.063,-.048,0,.029,.011,.029,gold);
   grip.box(0,-.184,0,.045,.025,.035,ink);
   grip.tube(-.018,-.196,0,.018,-.196,0,.006,.006,gold,10);
   tip.set(0,-.198,0)
  }else{
   grip.box(0,-height,0,.04,.018,.034,ink);
   grip.box(0,-height-.01,0,.03,.011,.022,gold)
  }
 }
 // Hollow steel spring jaw, thumb catch, return spring and swivel ferrule.
 const jaw=j=>[.012*Math.cos(j*tau/20),.012+.017*Math.sin(j*tau/20),0];
 for(let i=0;i<20;i++)cable(bolt,jaw(i),jaw(i+1),.0031,gold);
 bolt.tube(0,.025,0,0,.046,0,.006,.007,gold,12);
 bolt.tube(0,.044,0,0,.062,0,.009,.009,gold,12);
 bolt.tube(.010,.004,0,.01,.025,0,.002,.002,ink,8);
 bolt.tube(.006,.028,0,.016,.021,0,.003,.004,gold,10);
 for(const y of [.041,.047,.056,.062])bolt.tube(0,y-.001,0,0,y+.001,0,.0105,.0105,gold,12);
 mount(grip,loop,'fabric');mount(bolt,snap,'hardware');
 let spool=null;
 if(reel){
  const dial=batch();
  for(let i=0;i<6;i++)dial.tube(0,0,-.038,.023*Math.sin(i*tau/6),.023*Math.cos(i*tau/6),-.038,.002,.003,gold,6);
  dial.tube(0,0,-.04,0,0,.04,.008,.008,gold,12);
  for(let i=0;i<6;i++)dial.tube(0,0,.038,.023*Math.sin(i*tau/6),.023*Math.cos(i*tau/6),.038,.002,.003,gold,6);
  spool=mount(dial,loop,'hardware');
  spool.position.y=-.123
 }
 return {tip,spool}
}
