// A swept crown, wrapped tie and loose waves. Measurements are in
// millimetres on the female bind head. One draw call includes the
// hairline, ribbons framing the cheeks and the tapered curls.
const {sin,cos,abs,min,max,PI,pow}=Math,tau=PI*2;
const sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u;
let fibreMap,uses=0;
function grain(T){
 if(fibreMap)return fibreMap;
 const w=1024,h=256,texels=new Uint8Array(w*h*4);
 let state=23457;
 const rand=()=>(state=Math.imul(1664525,state)+1013904223>>>0,state/4294967296);
 // Seeded fibres, grouped into fine locks with independent glints and shadows.
 const lane=Array.from({length:w},(_,i)=>.39+.62*rand()+.09*cos(93*tau*i/w)+.079*sin(41*tau*i/w)+.035*sin(119*tau*i/w));
 for(let j=0;j<h;j++){
  const t=j/h,a=tau*t;
  for(let i=0;i<w;i++){
   const u=i*tau/w;
   const x=i+4.1*sin(a+7*u)+1.8*cos(2*a+11*u)+.75*cos(3*a-19*u);
   const k=Math.floor(x),d=x-k;
   const b=mix(lane[(k+w)%w],lane[(k+1+w)%w],d*.62);
   const v=b*(.975+.145*sin(30*u+.63*cos(a+6*u)+2*a)+.085*cos(51*u-2*a)+.089*sin(21*u+3*a))+(rand()-.5)*.16;
   const p=(j*w+i)*4;
   texels[p]=min(255,255*v);texels[p+1]=min(255,245*v+11*v*v);texels[p+2]=min(255,240*v+16*v*v);texels[p+3]=255
  }
 }
 const m=fibreMap=new T.DataTexture(texels,w,h);
 m.anisotropy=4;m.wrapS=m.wrapT=T.RepeatWrapping;m.generateMipmaps=true;
 m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.needsUpdate=true;
 return m
}
// Forehead to nape. Each part line is combed back through a different
// path across the scalp, converging into the high tie behind the crown.
const seams=[
 [[0,1622,101],[0,1661,75],[0,1693,8],[0,1689,-53],[0,1662,-92],[0,1650,-114]],
 [[36,1622,96],[38,1659,66],[35,1687,6],[27,1683,-54],[17,1661,-92],[11,1648,-115]],
 [[63,1601,82],[73,1635,54],[70,1668,-4],[54,1665,-56],[34,1652,-96],[21,1643,-114]],
 [[78,1581,74],[88,1607,55],[94,1634,0],[81,1644,-53],[55,1637,-94],[28,1635,-116]],
 [[86,1552,57],[97,1581,49],[106,1603,-2],[97,1614,-54],[68,1619,-97],[31,1625,-116]],
 [[91,1536,35],[102,1565,22],[108,1581,-9],[104,1591,-54],[75,1603,-96],[32,1617,-116]],
 [[95,1552,15],[102,1558,3],[106,1567,-25],[102,1578,-64],[76,1591,-103],[31,1609,-117]],
 [[96,1551,-8],[101,1552,-21],[103,1558,-52],[90,1568,-86],[69,1581,-109],[27,1602,-119]],
 [[92,1510,-19],[94,1528,-51],[92,1539,-75],[77,1553,-101],[57,1574,-119],[23,1597,-119]],
 [[75,1485,-43],[82,1505,-79],[78,1523,-98],[62,1546,-116],[45,1573,-124],[18,1593,-118]],
 [[49,1471,-64],[55,1496,-96],[52,1519,-118],[43,1545,-124],[31,1570,-126],[10,1591,-117]],
 [[0,1471,-73],[0,1497,-109],[0,1516,-124],[0,1544,-131],[0,1569,-129],[0,1590,-117]]
];
function groom(T,far,hat,spectacles,pack,variation){
 const V=(...p)=>new T.Vector3(...p),seamsToJoin=[],po=[],idx=[],uv=[],pigment=[],wind=[],bounce=[],curl=[],tiltY=[],tiltZ=[];
 const covered=hat&&!hat.userData.earcups, knit=!!hat?.userData.knit703&&!hat.userData.crown108;
 const hanging=variation?.gravity;
 const tieY=covered?(knit?1512:1543):1621;
 const lift=covered?(knit?1543:1569):0;

 function knot(v,u,t,shine,swing=0,lag=0,face=0,trail=0){
  let x=v.x;const y=v.y;
  const side=1-ease((abs(x)-(variation?130:77))/44);
  // The loose waves and longer layers need clearance over the
  // cargo pocket and zip pulls on the widest torsos.
  const longPack=pack&&variation?.label==='Butterfly cut';
  const backLine=pack?(longPack?184+122*ease((1392-y)/172):variation?272:306):157;
  const drape=trail*side*ease((1447-y)/89);
  const start=v.z+(longPack?Math.min(.93,side)*trail*44*ease((1477-y)/103)*(1-ease((1342-y)/130)):0);
  let z=start-drape*max(0,start+backLine+5*sin(x*.071)-1.8*cos(y*.08));
  // Untied hair drapes down the back. Move the layers over the
  // backpack gradually, retaining each wave's depth all the way down.
  const loose=variation?.loose;
  if(loose&&trail&&v.z<0)trail=max(trail,ease((1496-y)/71)*ease((.6-v.z)/63));
  if(loose&&trail&&v.z<0){
   const free=ease((trail-.01)/.31),neck=ease((1490-y)/110);
   const weight=ease((1512-y)/94)*free,waist=ease((1235-y)/135);
   const bulge=pack?148*ease((1425-y)/216)+23*ease((1151-y)/90):0;
   const line=126+19*neck-19*waist+83*ease((1157-y)/172)*(pack?0:1)+20*ease((abs(x)-96)/37)*neck;
   const depth=pack?line+bulge+18*waist:line;
   const offset=3*sin(.10*x+.04*y)+5*sin(.031*x+.018*y);
   z=mix(v.z,-depth-max(0,-v.z-128)*(pack?.6:.82)+offset,weight);
   x*=1-.119*neck*free;
  }
  po.push(x*.001,y*.001,z*.001);
  pigment.push(shine,shine*(.93+.055*shine),shine*(.91+.082*shine));
  uv.push(u,t);
  // Two exact angular coefficients keep a high tie attached to the
  // skull while the loose hair clears a tilted back or swims up.
  const arm=(y-(loose?1621:tieY))*.001*trail,reach=(z+(variation?76:125))*.001*trail;
  const fall=loose&&trail?ease((1516-y)/68)*ease((trail-.019)/.29):0;
  tiltY.push(0,-reach,arm-.028*fall);tiltZ.push(0,-arm,-reach-(pack?.507:.295)*fall);
  if(far&&!hanging)return;
  wind.push(.065*swing,.006*swing,.007*swing);
  bounce.push(.001*swing,.030*swing,-.052*swing);
  curl.push(.018*lag+.006*face,.003*face,-.016*lag-.003*face)
 }
 function strip(start,r,n){
  seamsToJoin.push([start+r*(n+1),start+r*(n+1)+n]);
  if(!r)return;
  for(let j=0;j<n;j++){
   const i=start+(r-1)*(n+1)+j;
   idx.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1)
  }
 }
 const curve=ps=>new T.CatmullRomCurve3(ps.map(p=>V(...p)),false,'catmullrom',.47);
 const roots=seams.map(curve);
 const n=far?56:132,count=far?9:18;
 for(let r=0;r<=count;r++){
  const t=.58*r/count+.42*pow(r/count,1.71),route=new T.CatmullRomCurve3(roots.map(c=>c.getPoint(t)),false,'catmullrom',.47);
  for(let j=0;j<=n;j++){
   const a=j/n,side=a>.5?-1:1,b=1-abs(1-2*a);
   const v=route.getPoint(b),h=v.y;
   v.x=v.x*side+2.9*pow(1-b,3)*(1-t);
   const root=ease(t/.076),step=sin(18*tau*a+1.8*sin(8*tau*a)+1.1*t);
   const soft=sin(10*tau*a+sin(t*5)+.4*cos(20*tau*a));
   const tip=1-ease((t-.84)/.16);
   const lift=(1.5*step+1.6*soft+.63*cos(36*tau*a+.76*t)+2.2)*tip;
   const normal=V(v.x,h-1568,v.z+13).normalize();
   v.addScaledVector(normal,lift-3.2*(1-root));
   const neck=ease((-v.z-43)/69)*ease((v.y-1480)/64);
   v.z-=neck*18;
   const frontEdge=(1-ease(t/.28))*(1-ease((b-.12)/.29));
   v.z+=frontEdge*(5+1.8*cos(18*a));
   v.y-=frontEdge*(16+2.20*sin(17*a));
   v.x+=2.3*(1-ease(t/.38))*pow(1-b,6);
   const part=1-ease(b/.118);
   v.z-=1.35*part*frontEdge;
   v.y-=2.4*part*(1-ease(t/.5));
   v.y+=1.42*cos(18*a)*(1-ease(t/.27));
   if(v.y<1490&&v.z<-17)v.z+=19*ease((1490-v.y)/37);
   v.y+=1.4*sin(7*tau*a+3*t)+.82*sin(23*tau*a+1.7*t);
   // Compressed crown, swept down at the nape for an unbroken hat rim.
   if(covered){
    const side=ease((-v.z-36)/92);
    const crown=knit?1576:1609;
    const pull=ease((v.y-crown+12)/62);
    const rear=ease((t-.61)/.39)*side;
    v.x*=1-.103*pull;
    v.z-=pull*(v.z+18)*.094+3*side;
    v.z-=side*(knit?8:24)*ease((t-.22)/.50);
    v.z+=2*frontEdge;
    v.y+=18*frontEdge;
    v.y-=pull*(knit?49:27);
    v.y=mix(v.y,tieY+(v.y-(knit?1581:1600))*.68,rear*.52);
    // Preserve the roots along the occipital ridge as the upper
    // hair is tucked under the sloped band by comb70.
    if(hat.userData.crown108){
     const root=ease((-v.z-45)/57)*ease((v.y-1501)/54);
     v.z-=root*9;
     v.y+=root*14
    }
   }
   if(variation?.comb)variation.comb(v,a,t,covered,knit);
   if(covered&&hanging&&v.z< -110){
    // Bury the old single tie in the occipital curve. The two gathered
    // tails emerge from their own roots on either side of the cap.
    const band=knit?17:23;
    v.z=-110-band*Math.tanh((-110-v.z)/band)
   }
   if(!covered){
    const edge=1-ease(t/.125),brow=1-ease((b-.16)/.174);
    v.z+=edge*brow*(2.4+1.7*part);
    v.y+=edge*brow*(4.7+.45*sin(tau*a*9));
    v.y-=(1-ease(t/.048))*brow*1.1;
   }
   const shade=(.87+.28*root)*(.87+.31*tip)*(.99+.083*step+.106*soft);
   knot(v,2*a+.006*sin(6*t+8*tau*a),.97*t,shade)
  }
  strip(0,r,n)
 }
 // Fill the narrow gathering of hair inside its own wrap.
 const end=po.length/3;
 for(let j=0;j<=2;j++){
  const u=j/2;
  for(let i=0;i<=n;i++){
   const v=V().fromArray(po,(count*(n+1)+i)*3).multiplyScalar(1000);
   v.lerp(variation?V(0,1562,-129):V(0,tieY,-(covered?142:153)),u);
   knot(v,1.63*i/n,.97+u*.08,.74+.14*sin(tau*i*18/n))
  }
  strip(end,j,n)
 }
 // Form each lock with a broad, rounded front and a tucked underside.
 // Transport the ribbon's frame along its path so curls never flip.
 function ribbon(points,width,depth,seed,opt={}){
  const path=curve(points),rows=far?max(7,Math.floor(points.length*1.18)):opt.rows||points.length*3;
  const sides=far?5:opt.sides||10;
  const start=po.length/3;
  const tangent=V(),axis=V(...(opt.axis||[1,0,0])),prev=V(),b=V(),center=V(),v=V();
  const q=new T.Quaternion();
  for(let j=0;j<=rows;j++){
   const t=j/rows,tuple=t*(width.length-1),k=min(width.length-2,Math.floor(tuple)),mixing=tuple-k;
   const extent=mix(width[k],width[k+1],mixing);
   path.getPoint(t,center);
   path.getTangent(t,tangent);
   if(j===0)axis.addScaledVector(tangent,-tangent.dot(axis)).normalize();
   else axis.applyQuaternion(q.setFromUnitVectors(prev,tangent)).normalize();
   prev.copy(tangent);
   const twist=(opt.twist||0)*sin(t*5+seed);
   b.crossVectors(tangent,axis).normalize();
   const startDark=(opt.face&&t<.36?.98:.85)+.19*ease(t/.2);
   const fade=opt.fly?ease((t-.09)/.91):0;
   const wave=fade*(.28+.72*t)*(opt.flex||1),lag=fade*sin(t*6.5+(hanging?.28*seed:seed));
   for(let k=0;k<=sides;k++){
    const u=k/sides,a=u*tau+twist;
    const profile=1-.065*cos(a*3+seed)-.045*cos(a*5-.8*t);
    v.copy(center).addScaledVector(axis,extent*cos(a)*profile).addScaledVector(b,extent*depth*sin(a)*profile);
    const glow=(opt.tint||1)*startDark*(.992+.098*sin(3*a+seed+t*1.7)+.078*sin(5*a-t*4));
    knot(v,seed+.184*u+.003*sin(5*t+seed),t*1.2,glow,wave,lag,opt.face?t*t:0,opt.fly?ease((t-.17)/.33):0)
   }
   strip(start,j,sides)
  }
 }
 // Soft, irregular tapered underlayer behind the ears. Rooted in
 // the swept hair, with smaller baby hairs following the jawline.
 for(const s of [-1,1]){
  const arcs=[
   [[96,1551,-22],[94,1540,-16],[93,1525,-13],[90,1510,-17],[88,1505,-17]],
   [[98,1542,-35],[95,1530,-24],[91,1518,-19],[85,1501,-16],[78,1496,-19]],
   [[94,1536,-47],[89,1518,-32],[84,1507,-25],[80,1493,-25],[76,1488,-30]],
   [[93,1528,-58],[86,1511,-42],[81,1498,-36],[69,1481,-37],[62,1474,-35]],
   [[86,1522,-62],[79,1501,-51],[69,1489,-43],[60,1476,-46],[51,1471,-44]],
   [[79,1510,-74],[72,1491,-59],[64,1479,-53],[51,1468,-51],[46,1460,-47]],
   [[69,1502,-86],[63,1483,-71],[55,1473,-63],[48,1463,-56],[39,1454,-57]],
   [[61,1490,-91],[51,1476,-78],[45,1466,-67],[37,1459,-65],[32,1452,-61]],
   [[44,1482,-97],[37,1470,-86],[27,1462,-73],[21,1458,-66],[14,1456,-61]]
  ];
  for(let j=0;j<arcs.length;j++){
   if(far&&(j%2||j>4))continue;
   const points=arcs[j].map(([x,y,z],k)=>{
    const back=ease((j-1)/6),root=1-ease(k/4);
    return [s*(x-2+root*back*5),y+6*back+14*back*root+(.5+.5*cos(j*2+s))*k*1.83+1.7*s*sin(3*j+k*.8),z+2.4*cos(j*.56+k*.43+s)+1.5-root*back*14]
   });
   if(j===8)points.forEach((v,k)=>{v[0]*=.88;v[1]+=7;v[2]+=k*.7});
   const seed=j*.43+s*.3;
   ribbon(points,[2,6,5,3,1,.07],.4,seed,{axis:[0,1,1],rows:10,sides:5,tint:.99+.16*cos(j)});
   if(far)continue;
   ribbon(points.map(([x,y,z],k)=>[x+s*1.6,y-(.55+1.32*cos(j*2))*k,z+3.1*sin(j+k*.62)+1.8]),[1,1.4,.88,.44,.07],.61,seed+1.25,{rows:10,sides:4,tint:1.22+.09*sin(j)})
  }
 }
 const shift=tieY-1621;
 // Loose, asymmetric tendrils take root at the temples. The central
 // forehead stays open. Taper each hair from inside the swept crown.
 if(!variation?.parted)for(const s of [-1,1]){
  const outer=s>0,space=spectacles?14:0;
  const guides=[
   [[42,1621,77],[52,1613,92],[67,1592,89],[77,1572,75],
    [85,1551,65],[85,1533,64],[74,1517,72],[76,1498,79],
    [88,1478,75],[88,1458,65],[79,1441,61],[82,1424,66]],
   [[61,1600,66],[78,1589,70],[84,1576,64],[89,1553,51],
    [87,1534,46],[83,1519,52],[89,1501,54],[94,1494,46]],
   [[79,1573,37],[91,1558,38],[94,1545,32],[91,1532,30],
    [94,1518,36],[92,1509,39]]
  ];
  for(let j=0;j<(far?1:guides.length);j++){
   const pts=guides[j].map(([x,y,z],k)=>{
    if(covered&&k<4){
     const a=ease(k/3);
     y=mix(knit?1571:1598,y,a);z=mix(j?33:52,z,a);
     x=mix(65+j*7,x,a)
    }
    const t=k/(guides[j].length-1);
    return [s*(x+space*ease(k/3)+s*sin(k*.78)*2.3),y+(outer?9:-16)*t,z+(outer?-2:4)*sin(k*.56)+s*1.2]
   });
   const w=[.14,3,5,4.6,3.7,3.2,2.6,2.4,1.9,1.2,.61,.04];
   ribbon(pts,w.map(x=>x*(far?1.56:j===1?.82:j===2?.61:1)),.58,.51*s+j,{face:true,sides:6,twist:.84,tint:1.06+.13*j,rows:27-j*6});
   if(far)continue;
   for(let i=0;i<(j===0?3:1);i++){
    const a=i*2.32+j+s*.41;
    const path=pts.map(([x,y,z],k)=>{
     const t=k/(pts.length-1),wave=sin(a+6.9*t);
     return [x+s*(5.5*wave-1.6*i),y+t*11*cos(1.13*a)+sin(.77*k)*3,z+5*cos(a+8.4*t)+t*4]
    });
    ribbon(path,[.1,1.4,1.21,.89,.73,.62,.4,.05],.55,.73*i-s*.18,{face:true,tint:1.1+.17*sin(a),sides:4,rows:22-j*5})
   }
  }
 }
 if(variation){variation({ribbon,far,covered,knit,tieY,shift,pack,spectacles})}else{
 const main=[
  [0,1615,-107],[0,1644,-150],[2,1665,-164],[4,1659,-186],[-1,1630,-201],[-4,1587,-204],
  [2,1538,-198],[8,1484,-179],[2,1434,-205],[-6,1391,-205],[2,1352,-180],[6,1315,-155],[3,1278,-168],[-8,1242,-178],[-7,1212,-159]
 ];
 const total=far?8:19;
 for(let i=0;i<total;i++){
  const seed=i*2.399+.32,loose=i/total,spread=Math.sqrt((i+.8)/total);
  const turn=sin(7.7*seed);
  const points=main.map(([x,y,z],j)=>{
   const t=j/(main.length-1),free=ease((t-.045)*4.26);
   const phase=seed+.56*sin(t*7-.45)+1.64*t;
   const radius=(13+50*free+8*sin(16*t+.7))*spread*(1-.22*t);
   x+=radius*sin(phase)+free*mix(9,17,t)*sin(17*t+seed)+turn*21*t;
   y+=radius*cos(phase)*cos(1.38*free)+free*(5*sin(13*t+.65*seed)+t*t*(27+47*turn));
   z-=radius*cos(phase)*sin(1.66*free)+free*mix(8,18,t)*sin(16*t+seed)-8*t;
   y+=shift*(1-.46*t);
   z-=pack?103*ease((t-.22)/.35):0;
   if(covered){
    const lowY=[tieY,tieY+3,tieY-3,tieY-16,tieY-34,tieY-70,tieY-110,tieY-151];
    if(j<lowY.length)y=mix(y,lowY[j]+(y-main[j][1]-shift*(1-.46*t))*.33,1-ease((t-.23)/.27));
    const lowZ=[-100,-125,-153,-182,-201,-198,-190,-182];
    if(j<lowZ.length)z=mix(z,lowZ[j]+(z-main[j][2])*.58,1-ease((t-.25)/.28));
    // Let the lower waves fold outward at a low tie. Keep the tips
    // clear of the shoulder blades even when the beanie is pulled low.
    y+=(knit?57:15)*ease((t-.43)/.57);
    z+=ease((t-.12)/.38)*5;
   }
   return [x,y,z]
  });
  const heft=far?1.38:1;
  ribbon(points,[12,16,24,25,25,22,23,24,22,21,20,16,11,5,.13].map(w=>w*heft*(1+.09*turn)),.66,seed,
   {fly:true,twist:1.09,tint:.91+.34*loose+.17*turn,sides:7,rows:47})
 }
 if(!far&&!covered)for(let l=0;l<10;l++){
  const phase=l*2.39996,sign=l%2?1:-1;
  const knots=main.map(([x,y,z],j)=>{
   const t=j/(main.length-1),free=ease(t/.25);
   x+=sign*cos(phase+t*6)*mix(14,65,free)*(1-.32*t)+sign*9*sin(15*t+phase);
   y+=shift*(1-.52*t)+12*cos(phase)*(1-free)+t*t*(40+27*cos(phase));
   z+=-free*(51*sin(t*6+phase)+14*sin(t*13+phase))+9*t;
   if(pack)z-=102*ease((t-.23)/.38);

   return [x,y,z]
  });
  ribbon(knots,[1,2,1,1.5,2.4,2.0,2.2,1.8,1.7,1.5,1.2,1,.8,.48,.08],.47,phase,{fly:true,twist:1.32,tint:1.28,sides:4,rows:45})
 }
 for(let l=0;l<(far?1:3);l++){
  const knots=[];
  for(let j=0;j<13;j++){
   const u=tau*j/12+.8*l,r=covered?26+l:31+l*1.6;
   knots.push([r*sin(u),tieY+cos(u)*r*.8+l*4,-(covered?102:132)+15*cos(u)-l*7])
  }
  ribbon(knots,[6,8,7,6,6,8,7],1.08,.29*l,{tint:.69+.18*l,rows:24,sides:7,axis:[0,0,1]})
 }
 }
 // Rooted wisps follow local comb lines. Each one begins just below
 // the denser roots and tapers as it meets the swept lengths.
 if(!far&&!covered){
  let seed=18731;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0,seed/4294967296);
  function across(row,a){
   const t=(a+n)%n,i=Math.floor(t);
   const at=j=>V().fromArray(po,3*(row*(n+1)+j)).multiplyScalar(1000);
   return at(i).lerp(at(i+1),t-i)
  }
  for(let i=0;i<136;i++){
   const s=i%2?1:-1,at=s*rand()*n*.219;
   const k=rand(),drift=.47+2.45*rand(),lean=rand()-.5;
   const points=[];
   for(let j=0;j<6;j++){
    const t=j/5;
    const q=across(j,at+s*(drift*sin(PI*t)+lean*t));
    const outward=V(q.x,q.y-1568,q.z+8).normalize();
    q.addScaledVector(outward,.21+(1+3*k)*sin(PI*t)-2*t*t);
    if(j===0){q.y-=1.55+3.3*k;q.x+=s*(2.7*lean-.59);q.z+=1.6}
    points.push(q.toArray())
   }
   const d=.145+.28*rand();
   ribbon(points,[.032,d,d*1.07,d*.85,d*.42,.02],.55,11*k,{rows:7,sides:3,axis:[1,.32,.06],tint:.82+.68*rand()})
  }
 }
 const g=new T.BufferGeometry();
 const veil=new Float32Array(po.length/3);
 if(!covered)for(let r=0;r<=3;r++)for(let j=0;j<=n;j++){
  const a=j/n,b=1-abs(1-2*a);
  veil[r*(n+1)+j]=max(0,1-r*(far?1:.91))*(1-ease((b-.196)/.069));
 }
 g.setAttribute('vellus',new T.BufferAttribute(veil,1));
 for(const [name,a,n] of [['position',po,3],['uv',uv,2],['color',pigment,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
 g.setIndex(idx);g.computeVertexNormals();
 const normal=g.attributes.normal,a=V(),b=V();
 for(const [i,j] of seamsToJoin){
  a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,j)).normalize();
  normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(j,a.x,a.y,a.z)
 }
 g.morphTargetsRelative=true;
 const shapes=far&&!hanging?[tiltY,tiltZ]:[tiltY,tiltZ,wind,bounce,curl];
 g.morphAttributes.position=shapes.map(x=>new T.Float32BufferAttribute(x,3))
 return g
}
const cache=new Map();
export function ponytail(T,anchor,group,far,{hat,glasses,back,profile}={},variation=null){
 const cap=hat?.userData.knit703&&!hat.userData.crown108?2:hat&&!hat.userData.earcups?1:0;
 const key=[variation?.label||'pony',cap,+!!hat?.userData.crown108,+!!far,+!!glasses,+!!back].join('/');
 let entry=cache.get(key);
 if(!entry){
  entry={geometry:groom(T,far,hat,!!glasses,!!back,variation),users:0};cache.set(key,entry)
 }
 entry.users++;
 const map=grain(T);
 const g=entry.geometry,mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.79,bumpMap:far?null:map,bumpScale:.00031});
 uses++;
 const skin=new T.Color();
 mat.onBeforeCompile=s=>{
  s.uniforms.hairlineTone={value:skin};
  s.vertexShader='attribute float vellus;varying float hairRoots;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hairRoots=vellus;');
  s.fragmentShader='uniform vec3 hairlineTone; varying float hairRoots;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(hairRoots>.01){
    float fibre=texture2D(map,vMapUv).r;
    float grain=texture2D(map,vMapUv*vec2(.53,.41)).g;
    float edge=smoothstep(.21,1.,hairRoots+(fibre-.65)*.49+(grain-.62)*.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,hairlineTone,edge*.86);
   }
  `)
 };
 mat.customProgramCacheKey=()=>'swept91/'+Number(far);
 const mesh=new T.Mesh(g,mat);
 mesh.name=variation?.label||'High ponytail';mesh.castShadow=!far;mesh.receiveShadow=true;mesh.frustumCulled=false;
 anchor.add(mesh);
 function setColor(color,skinColor){
  skin.set(/^#[\da-f]{6}$/i.test(skinColor)?skinColor:'#F6B691');
  mat.color.set(/^#[\da-f]{6}$/i.test(color)?color:'#713821')
 }
 setColor(profile?.island70?.hairColor,profile?.island70?.skinColor);
 const inv=new T.Matrix4(),p=new T.Vector3(),last=p.clone(),velocity=p.clone(),prior=p.clone();
 const wave=mesh.morphTargetInfluences,v=[0,0,0],target=[0,0,0];
 const hips=group.getObjectByName('Hips'),point=new T.Vector3();
 const hanging=variation?.gravity;
 const vertical=hanging?new T.Vector3():null;
 let tilt=0;
 let first=true;
 function update({dt,action,progress}){
  if(hips){
   point.setFromMatrixPosition(hips.matrixWorld).applyMatrix4(inv.copy(anchor.matrixWorld).invert());
   const pitch=Math.atan2(-(point.z+.021),max(.25,1.504-point.y));
   const sit=action==='sit'?ease(((progress||0)-.08)*3):0;
   // Resolve gravity in the head frame. Let a bowed head release the
   // tails toward vertical, retaining clearance for the shoulders.
   if(hanging)vertical.set(0,-1,0).transformDirection(inv);
   const natural=hanging?-Math.atan2(vertical.z,-vertical.y):0;
   const target=hanging?max(-.054,min(.97,max(natural,pitch-.097)+.17*sit)):max(0,min(.97,(pitch-.022)*1.08+.235*sit));
   tilt=first||!(dt>0)||dt>.14?target:max(target-.085,mix(tilt,target,1-Math.exp(-18*dt)));
   wave[0]=sin(tilt);wave[1]=1-cos(tilt)
  }
  if(far){
   if(hanging){
    const a=(progress||0)*tau,drive=action==='run'?1:action==='walk'?.42:0;
    wave[2]=.39*drive*sin(a-.75);wave[3]=drive*(.41+.18*cos(2*a-.65));wave[4]=.32*drive*cos(a)
   }
   first=false;return
  }
  inv.copy(group.matrixWorld).invert();
  p.setFromMatrixPosition(anchor.parent.matrixWorld).applyMatrix4(inv);
  if(!Number.isFinite(dt)||dt<=0||dt>.14||p.distanceTo(last)>.17||first){
   for(let i=0;i<3;i++)v[i]=wave[i+2]=0;
   prior.set(0,0,0);last.copy(p);first=false;return
  }
  velocity.subVectors(p,last).divideScalar(dt);
  const a=(progress||0)*tau,drive=action==='run'?1:action==='walk'?.42:0;
  target[0]=-.0031*(velocity.x-prior.x)/dt+.47*drive*sin(a);
  target[1]=-.006*(velocity.y-prior.y)/dt+drive*(.33+.22*cos(2*a))+(back?.24:0);
  target[2]=drive*.55*cos(a+.41)+wave[2]*.37;
  if(hanging){
   target[0]+=.78*max(-.48,min(.48,vertical.x));
   target[1]+=.19*drive-(back?.19:0)
  }
  last.copy(p);prior.copy(velocity);
  const n=Math.ceil(dt*120),h=dt/n;
  for(let j=0;j<n;j++)for(let i=0;i<3;i++){
   const k=i===0?162:i===1?212:115;
   v[i]+=h*(k*(max(-.9,min(.9,target[i]))-wave[i+2])-14*v[i]);
   wave[i+2]=max(-1,min(1,wave[i+2]+h*v[i]))
  }
 }
 let dead=false;
 function dispose(){
  if(dead)return;dead=true;
  mesh.removeFromParent();mat.dispose();
  if(!--entry.users){cache.delete(key);g.dispose()}
  if(--uses===0){fibreMap.dispose();fibreMap=null}
 }
 return {mesh,update,dispose,setColor}
}
