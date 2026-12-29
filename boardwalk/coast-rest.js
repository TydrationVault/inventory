// Shore Street rest stops. All props stay behind the promenade's curb
// and out of the crossing lanes. The seat tops match the 48 cm sit pose.
export const streetSeats=[[-38,-14.18],[-12,-14.71]].map(([x,z])=>
 ({kind:'bench',x,z,y:0,angle:0,label:'Sit by the sea'}));
// The rear edge of the pergola rests against the Shore Street railing.
// Keep the display, collision, art, rental prompt and map on one datum.
export const bikePavilion=Object.freeze({x:8.5,z:-15.9});
export const bikeLaunch=Object.freeze([bikePavilion.x,-13.42]);
const {x:bx,z:bz}=bikePavilion;
const postZ=[bz-1.36,bz+1.36];
const ends=[-1,1],shadePosts=[
 [-39.57,-14.65,3.13],[-36.43,-14.65,2.85],[-39.57,-11.84,2.66],[-36.43,-11.84,3.13]
];
const bikePosts=ends.flatMap(s=>postZ.map(z=>[bx+s*1.68,z,2.75]));
export const restBases=[
 // Charging plinths, displayed e-bikes and ticket terminals under the pergola.
 [bx-1.27,bx+1.27,bz-1.13,bz+1.13,0,1.49,'wood'],
 ...streetSeats.map(({x,z})=>[x-1.02,x+1.02,z-.325,z+.325,0,.974]),
 ...[...shadePosts,...bikePosts].map(([x,z,h])=>[x-.14,x+.14,z-.14,z+.14,0,h]),
 ...ends.map(s=>[-12+s*1.88-.534,-12+s*1.88+.534,-15.25,-14.36,0,2.13])
];
export const restShades=[[-39.57,-36.43,-14.65,-11.84,2.29,3.12],[bx-1.958,bx+1.958,bz-1.66,bz+1.66,2.58,3.39]];
const blue='paint:#1a515c',cream='paint:#fff3d2',brass='metal:#cd9147',iron='metal:#365567',oak='wood:#b26232',wood='wood:#e4a364';
function bench(p){
 for(const s of ends){
  for(const a of ends){
   p.box(s*.838,.197,a*.21,.105,.398,.106,blue);
   p.box(s*.838,.035,a*.21,.142,.07,.14,iron)
  }
  p.box(s*.838,.38,0,.11,.102,.639,iron);
  p.box(s*.838,.681,-.25,.082,.558,.083,blue,-.104);
  p.box(s*.838,.536,.218,.072,.206,.072,blue);
  p.box(s*.838,.663,.018,.115,.064,.543,oak);
  for(const z of [-.157,.23])p.tube(s*.838,.687,z,s*.838,.703,z,.017,.017,brass)
 }
 for(let i=0;i<5;i++)p.box(0,.449,i*.124-.248,2.025,.062,.115,i%2?wood:oak);
 for(let i=0;i<4;i++){
  const y=.549+i*.117,z=-.19-i*.013;
  p.box(0,y,z,2.025,.104,.052,i%2?oak:wood,-.104);
  for(const s of ends)p.tube(.838*s,y,z+.023,.838*s,y,z+.034,.016,.016,brass)
 }
 p.box(0,.969,-.238,2.042,.029,.091,brass)
}
function rack(p){
 // A pair of striped longboards, both noses rounded and tied to the rack.
 for(const s of ends){
  const x=s*.212,k=s>0?1:.895,skin=s>0?'paint:#f27044':'paint:#28aca9';
  const at=(t,v)=>[x+v*(.092+.097*Math.sin(Math.PI*t)**.62),.246+k*t*1.764,.108-.15*t];
  for(let j=0;j<14;j++){
   const a=j/14,b=(j+1)/14;
   for(const d of ends){
    const m=j===3||j===4||j===10?cream:skin;
    p.quad(at(a,0),at(a,d),at(b,d),at(b,0),m);
    p.tube(...at(a,d),...at(b,d),.022,.022,cream,5)
   }
  }
  for(const t of [0,1])p.ball(...at(t,0),.111,.096,.029,cream);
  p.tube(x,.245,.119,x,.246+k*1.764,-.029,.013,.013,wood);
  p.box(s*.435,.62,-.177,.085,1.152,.093,blue)
 }
 p.box(0,.164,0,1.018,.318,.685,oak);
 p.box(0,.294,0,1.04,.07,.727,wood);
 p.box(0,.89,-.189,.992,.114,.117,oak);
 p.box(0,.93,.149,.983,.051,.061,wood);
 for(const s of ends)p.box(.435*s,.93,0,.064,.066,.385,blue);
 for(let i=0;i<17;i++){
  const x=.44*Math.sin(i*7.54),h=.096+.154*Math.abs(Math.sin(i*2.63));
  p.tri([x-.046,.315,.245],[x+.045,.315,.245],[x+.082*Math.sin(i),.325+h,.276+.06*Math.cos(i)],i%2?'leaf:#608844':'leaf:#a4ba56')
 }
}
function posts(b,uprights){
 for(const [x,z,h] of uprights){
  b.caster(true);b.box(x,h/2,z,.147,h,.147,oak);
  b.caster(false);b.box(x,.14,z,.238,.28,.238,blue);
  for(const y of [.29,h-.23,h])b.box(x,y,z,.182,.052,.182,brass)
 }
}
export function buildRest(kit){
 const b=kit.build('Shore Street • sail shades and surf seats',0,0,0);
 b.caster(false);
 for(const {x,z} of streetSeats)b.repeat('Ocean-facing slatted seat',x,0,z,0,bench);
 for(const s of ends)b.repeat('Longboard planter',-12+s*1.88,0,-14.8,0,rack);
 posts(b,shadePosts);
 // Tensioned shadecloth between opposite high and low corners.
 const point=(u,v)=>[-39.49+u*2.98,
  (1-v)*(2.94-.28*u)+v*(2.47+.47*u)-.25*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),-14.57+v*2.65];
 b.caster(true);
 for(let i=0;i<9;i++)for(let j=0;j<5;j++)b.quad(point(i/9,j/5),point((i+1)/9,j/5),point((i+1)/9,(j+1)/5),point(i/9,(j+1)/5),i%2?'fabric:#fff2ce':'fabric:#ed704d');
 b.caster(false);
 for(const s of [0,1]){
  b.tube(...point(s,0),...point(s,1),.027,.027,cream);
  b.tube(...point(0,s),...point(1,s),.027,.027,cream)
 }
 const rest=b.finish();
 buildBikePavilion(kit);
 return rest
}

// The road sign between these sites must stay outside the measured
// bounds of both structures. Finish each mesh at its own site.
function buildBikePavilion(kit){
 const b=kit.build('E-Bike Rentals • roadside pavilion',0,0,0);
 posts(b,bikePosts);
 b.caster(true);
 for(const z of postZ)b.box(bx,2.694,z,3.833,.189,.126,blue);
 for(const s of ends){
  b.box(bx+s*1.68,2.694,bz,.129,.19,3.172,oak);
  for(const z of postZ)b.tube(bx+s*1.68,2.149,z,bx+s*1.139,2.64,z,.062,.062,wood)
 }
 for(let i=-6;i<=6;i++)b.box(bx+i*.298,2.849,bz,.155,.131,3.28,i%2?oak:wood);
 // Roadside rental pavilion. Repeat the display on the promenade side.
 for(const s of ends){
  const face=bz+s*1.575;
  b.box(bx,2.976,face,3.83,.847,.125,blue);
  for(const y of [2.567,3.384])b.box(bx,y,face,3.914,.063,.168,brass);
  // Access faces the promenade. The street side is fenced.
  if(s<0)continue;
  const kiosk=bx+1.062*s;
  b.box(kiosk,.594,bz+s*.835,.289,1.17,.376,blue);
  b.box(kiosk,1.264,bz+s*.889,.375,.407,.384,iron);
  b.box(kiosk,1.28,bz+s*1.085,.289,.261,.021,'paint:#55ebe9');
  b.box(kiosk,1.077,bz+s*1.085,.187,.039,.027,brass);
  for(const d of ends)b.box(kiosk+d*.126,.58,bz+s*1.021,.017,.941,.018,brass);
 }
 b.box(bx,.16,bz,2.54,.32,2.22,blue);
 b.box(bx,.322,bz,2.59,.051,2.25,brass);
 for(let i=-7;i<=7;i++)b.box(bx+i*.166,.365,bz,.155,.041,2.204,i%2?wood:oak);
 return b.finish()
}
