// Same four-metre hull and two-tone chines as the yellow beach rental.
// The hull and paddle are each one atlas-finished draw. All positions
// are relative to the shared waterline pivot (+Z is the bow).
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {weather} from './coast-finish.js';
import {kayakHull23} from './coast-rescue.js';

const sun=0xffcb37,teal=0x109999,cream=0xfff5df,ink=0x152b42,rubber=0x243943,
 rim=0x186e7e,metal=0xb7d5d4,orange=0xf65c32;
const sides=[-1,1];

function shell(parent){
 const b=batch();
 kayakHull23({quad:b.panel,tri:b.tri},0,0,sun,teal,cream);
 // Raised oval coaming, rubber footrests and a padded sling seat.
 const oval=(i,h,scale)=>[.354*scale*Math.cos(i*Math.PI/12),h,.052+.696*scale*Math.sin(i*Math.PI/12)];
 for(let i=0;i<24;i++){
  const j=i+1;
  b.panel(oval(i,.341,1),oval(j,.341,1),oval(j,.423,1),oval(i,.423,1),rim);
  b.panel(oval(i,.423,1),oval(j,.423,1),oval(j,.423,.905),oval(i,.423,.905),teal);
  b.panel(oval(i,.423,.905),oval(j,.423,.905),oval(j,.397,.905),oval(i,.397,.905),ink);
  b.tri([0,.4,.052],oval(i,.397,.905),oval(j,.397,.905),rubber)
 }
 b.box(0,.418,.186,.42,.046,.327,ink);
 b.box(0,.521,.379,.44,.221,.056,ink);
 b.box(0,.624,.381,.406,.036,.062,teal);
 for(const s of sides){
  for(let j=0;j<3;j++){
   const z=.782+.185*j;
   b.tube(s*(.234-.024*j),.395+.06*z*z,-z,-s*(.209-.023*j),.395+.06*(z+.185)**2,-z-.185,.009,.009,ink,5)
  }
  b.tube(-.09,.431,s*1.61,.09,.431,s*1.61,.018,.018,ink);
  for(const x of [-.084,.084])b.tube(x,.431,s*1.61,x,.39,s*1.578,.019,.022,ink);
  b.box(.129*s,.417,-.493,.149,.047,.192,ink);
  for(let j=0;j<3;j++)b.box(.129*s,.446,-.478-.043*j,.123,.009,.017,teal)
 }
 // Sealed aft hatch.
 b.tube(0,.437,1.004,0,.472,1.004,.188,.178,ink,18);
 b.tube(0,.471,1.004,0,.478,1.004,.146,.145,teal,18);
 b.box(0,.489,1.004,.14,.027,.034,ink);
 const hull=weather(b.staticMesh(parent),'paint');
 hull.name='Sunbreak kayak • hull';hull.rotation.y=Math.PI;
 hull.position.y=-.171;
 return hull
}
function paddle(parent){
 const b=batch();
 b.tube(-.97,0,0,.97,0,0,.018,.018,ink);
 for(const s of sides){
  b.tube(.217*s,0,0,.391*s,0,0,.021,.021,rubber);
  b.tube(.393*s,0,0,.407*s,0,0,.022,.022,metal);
  b.tube(.73*s,0,0,.747*s,0,0,.051,.042,teal);
  // Scooped asymmetric blade with contrasting tips and central spine.
  const ribs=[[.778,.024],[.92,.082],[1.12,.107],[1.206,.091],[1.24,.046]];
  for(let i=1;i<ribs.length;i++){
   const [x,r]=ribs[i-1],[X,R]=ribs[i];
   for(const k of sides)b.panel([s*x,0,0],[s*X,0,0],[s*X,k*R,.024],[s*x,k*r,.024],i===4?cream:s===1?orange:teal)
  }
  b.tube(.802*s,0,0,1.185*s,0,0,.026,.008,s===1?sun:ink)
 }
 const o=weather(b.staticMesh(parent),'paint');
 o.name='Sunbreak kayak • paddle';o.position.set(0,.77,.258);
 return o
}

export function rentalKayak23(parent){
 const base=new T.Group();base.name='Sunbreak kayak';parent.add(base);
 shell(base);
 const shaft=paddle(base),axis=new T.Vector3(1,0,0),direction=new T.Vector3();
 return {base,boat:true,kayak:true,animate(t,speed,passenger,motion){
  // Use the final two solved palm centres. The draw never runs its own
  // stroke clock and cannot drift from the local or remote rider.
  const p=motion?.paddle23;
  if(!p)return;
  shaft.position.set(p[0],p[1],p[2]);
  direction.set(p[3],p[4],p[5]);
  if(direction.lengthSq()>.001)shaft.quaternion.setFromUnitVectors(axis,direction.normalize())
 }}
}
