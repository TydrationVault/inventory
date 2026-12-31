// A swept crown, wrapped tie and loose waves. Measurements are in
// millimetres on the female bind head. One draw call includes the
// hairline, ribbons framing the cheeks and the tapered curls.
const {sin,cos,abs,min,max,PI,pow}=Math,tau=PI*2;
const sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u;
let fibreMap,uses=0;
function grain(T){
 if(fibreMap)return fibreMap;
 const w=768,h=256,texels=new Uint8Array(w*h*4);
 let state=23457;
 const rand=()=>(state=Math.imul(1664525,state)+1013904223>>>0,state/4294967296);
 const base=Array.from({length:w},(_,i)=>.59+.41*rand()+.09*sin(i*tau/16)+.067*sin(i*tau/8));
 for(let j=0;j<h;j++){
  const t=j/h,a=tau*t;
  for(let i=0;i<w;i++){
   const u=i*tau/w;
   const x=i+2.6*sin(a+7*u)+1.23*cos(2*a+11*u)+.68*cos(3*a-18*u),k=Math.floor(x);
   const ridge=sin(25*u+.51*sin(2*a+u));
   const b=mix(base[(k+w)%w],base[(k+1+w)%w],x-k);
   const v=b*(.92+.108*sin(11*u+1.6*cos(a+u))+.063*cos(3*a+u*12)+.085*ridge)+(rand()-.5)*.079;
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
 const covered=hat&&!hat.userData.earcups, knit=!!hat?.userData.knit703;
 const tieY=covered?(knit?1512:1543):1621;
 const lift=covered?(knit?1543:1569):0;

 function knot(v,u,t,shine,swing=0,lag=0,face=0,trail=0){
  const x=v.x,y=v.y;
  const side=1-ease((abs(x)-(variation?130:77))/44);
  const backLine=pack?272:157;
  const drape=trail*side*ease((1447-y)/89);
  const z=v.z-drape*max(0,v.z+backLine+5*sin(x*.071)-1.8*cos(y*.08));
  po.push(x*.001,y*.001,z*.001);
  pigment.push(shine,shine*(.93+.055*shine),shine*(.91+.082*shine));
  uv.push(u,t);
  // Two exact angular coefficients keep a high tie attached to the
  // skull while the loose hair clears a tilted back or swims up.
  const arm=(y-tieY)*.001*trail,reach=(z+(variation?76:125))*.001*trail;
  tiltY.push(0,-reach,arm);tiltZ.push(0,-arm,-reach);
  if(far)return;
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
 const n=far?42:104,count=far?8:17;
 for(let r=0;r<=count;r++){
  const t=r/count,route=new T.CatmullRomCurve3(roots.map(c=>c.getPoint(t)),false,'catmullrom',.47);
  for(let j=0;j<=n;j++){
   const a=j/n,side=a>.5?-1:1,b=1-abs(1-2*a);
   const v=route.getPoint(b),h=v.y;
   v.x=v.x*side+4.7*pow(1-b,3)*(1-t);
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
   const part=1-ease(b/.083);
   v.z-=1.35*part*frontEdge;
   v.y-=3.65*part*(1-ease(t/.5));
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
    v.y=mix(v.y,tieY+(v.y-(knit?1581:1600))*.68,rear*.52)
   }
   if(variation?.comb)variation.comb(v,a,t,covered,knit);
   const shade=(.80+.27*root)*(.83+.38*tip)*(.975+.087*step+.10*soft);
   knot(v,1.63*a+.006*sin(6*t+8*tau*a),.97*t,shade)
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
   const wave=fade*(.28+.72*t)*(opt.flex||1),lag=fade*sin(t*6.5+seed);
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
 // The narrow locks around the temples end in separate, wispy tips.
 if(!variation?.parted)for(const s of [-1,1]){
  const side=s===1?1:0,sideways=spectacles?17:0;
  const strand=[
   [1,1613,91],[16,1618,105],[44,1604,107],[66,1577,97],[78+sideways,1551,88],
   [88+sideways,1518,76],[90+sideways,1492,68],[84+sideways,1468,74],[77+sideways,1449,81],
   [72+sideways,1419,80],[85+sideways,1404,71]
  ].map(([x,y,z],i)=>[s*(x+2.7*sin(i*.68+s)),y-(side?0:1.54*i),z+side*2.6]);
  if(covered){
   const top=knit?1583:1613;
   const line=[[63,top+6,56],[75,top-3,73],[80,top-19,83],[84,top-31,84],[86,1537,83],[89,1516,75]];
   for(let i=0;i<6;i++){
    const [x,y,z]=line[i],q=ease(i/3);
    strand[i]=[s*(x+sideways*q),y-(1-q)*10,z]
   }
  }
  ribbon(strand,covered?[4,13,12,11,9,6,5,4,3,1.5,.11]:[11,20,16,12,9,6,5,4,3,1.5,.11],.47,.52+s,{face:true,twist:.53,tint:1.16,rows:30});
  if(!far){
   const wisp=strand.map(([x,y,z],i)=>[x+s*(6*sin(.89*i)+2.5),y+(i>7?12:-3),z+sin(i*.7)*3+3]);
   ribbon(wisp,[3,9,6,5,4,3,1.4,1.2,.8,.35,.08],.42,.33+s,{face:true,tint:1.29,sides:7});
   const lock=[[23,1621,86],[50,1619,90],[79,1592,83],[94,1567,62],[96,1532,47],[88,1504,46],[91,1485,58]];
   if(covered)lock.splice(0,3,[74,lift+42,49],[84,lift+21,58],[91,lift+7,60]);
   ribbon(lock.map(([x,y,z])=>[x*s,y,z]),[3,15,11,9,6,3,.14],.64,1.2-s,{face:true,twist:1.1,tint:1.14,sides:8});
   // Soft perimeter pieces leave a few strands clear of the tied section.
   const stray=strand.map(([x,y,z],i)=>[x+s*(5*sin(i*.73)-10*ease((i-4)/5)),y-4,z+8*cos(i*.72)]);
   ribbon(stray,[1,2.1,1.7,1.5,1.4,.99,.91,.6,.5,.25,.05],.61,.09*s,{face:true,sides:5,rows:18,tint:1.27});
   if(!covered){
    const crown=[[2,1612,90],[20,1618,100],[43,1622,88],[68,1612,69],[95,1601,21],[99,1615,-26],[81,1625,-77],[50,1627,-115],[22,1625,-128]];
    ribbon(crown.map(([x,y,z],i)=>[x*s,y+side*sin(i*.6)*4,z]),[1,8,12,12,10,10,8,7,.5],.3,.12*s,{axis:[0,1,0],twist:.42,sides:8,tint:1.07})
   }
  }
 }
 if(variation){variation({ribbon,far,covered,knit,tieY,shift,pack,spectacles})}else{
 const main=[
  [0,1615,-107],[0,1644,-150],[2,1674,-179],[4,1674,-204],[-1,1643,-233],[-4,1587,-234],
  [2,1538,-204],[8,1484,-188],[2,1434,-205],[-6,1391,-205],[2,1352,-180],[6,1315,-155],[3,1278,-168],[-8,1242,-178],[-7,1212,-159]
 ];
 const total=far?6:11;
 for(let i=0;i<total;i++){
  const seed=i*2.399+.32,loose=i/total,spread=Math.sqrt((i+.8)/total);
  const turn=sin(7.7*seed);
  const points=main.map(([x,y,z],j)=>{
   const t=j/(main.length-1),free=ease(t*4);
   const phase=seed+.43*sin(t*7-.45)+1.12*t;
   const radius=(17+24*free+5*sin(16*t+.7))*spread*(1-.27*t);
   x+=radius*sin(phase)+15*free*sin(13*t+seed)+turn*18*t;
   y+=radius*cos(phase)*cos(1.38*free)+free*(7*sin(13*t+.65*seed)+pow(t,1.62)*40*(1+turn));
   z-=radius*cos(phase)*sin(1.66*free)+14*free*sin(16*t+seed)-9*t;
   y+=shift*(1-.46*t);
   z-=pack?103*ease((t-.22)/.35):0;
   if(covered){
    const lowY=[tieY,tieY+3,tieY-3,tieY-16,tieY-34,tieY-70,tieY-110,tieY-151];
    if(j<lowY.length)y=mix(y,lowY[j]+(y-main[j][1]-shift*(1-.46*t))*.33,1-ease((t-.23)/.27));
    const lowZ=[-100,-125,-153,-182,-201,-198,-190,-182];
    if(j<lowZ.length)z=mix(z,lowZ[j]+(z-main[j][2])*.58,1-ease((t-.25)/.28));
    z+=ease((t-.12)/.38)*13;
   }
   return [x,y,z]
  });
  const heft=far?1.38:1;
  ribbon(points,[15,20,23,26,26,25,25,26,25,23,22,19,14,7,.2].map(w=>w*heft*(1+.09*turn)),.66,seed,
   {fly:true,twist:1.09,tint:.91+.34*loose+.17*turn,sides:8,rows:33})
 }
 if(!far&&!covered)for(let l=0;l<6;l++){
  const phase=l*2.39996,sign=l%2?1:-1;
  const knots=main.map(([x,y,z],j)=>{
   const t=j/(main.length-1),free=ease(t/.25);
   x+=sign*cos(phase+t*6)*mix(16,52,free)*(1-.32*t)+sign*12*sin(15*t+phase);
   y+=shift*(1-.52*t)+12*cos(phase)*(1-free)+t*t*(40+27*cos(phase));
   z+=-free*(37*sin(t*6+phase)+14*sin(t*13+phase))+9*t;
   if(pack)z-=102*ease((t-.23)/.38);

   return [x,y,z]
  });
  ribbon(knots,[1,2,1,1.5,2.4,2.0,2.2,1.8,1.7,1.5,1.2,1,.8,.48,.08],.47,phase,{fly:true,twist:1.32,tint:1.28,sides:5,rows:31})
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
 const g=new T.BufferGeometry();
 for(const [name,a,n] of [['position',po,3],['uv',uv,2],['color',pigment,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
 g.setIndex(idx);g.computeVertexNormals();
 const normal=g.attributes.normal,a=V(),b=V();
 for(const [i,j] of seamsToJoin){
  a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,j)).normalize();
  normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(j,a.x,a.y,a.z)
 }
 g.morphTargetsRelative=true;
 const shapes=far?[tiltY,tiltZ]:[tiltY,tiltZ,wind,bounce,curl];
 g.morphAttributes.position=shapes.map(x=>new T.Float32BufferAttribute(x,3))
 return g
}
const cache=new Map();
export function ponytail(T,anchor,group,far,{hat,glasses,back,profile}={},variation=null){
 const cap=hat?.userData.knit703?2:hat&&!hat.userData.earcups?1:0;
 const key=[variation?.label||'pony',cap,+!!far,+!!glasses,+!!back].join('/');
 let entry=cache.get(key);
 if(!entry){
  entry={geometry:groom(T,far,hat,!!glasses,!!back,variation),users:0};cache.set(key,entry)
 }
 entry.users++;
 const g=entry.geometry,mat=new T.MeshStandardMaterial({map:grain(T),side:T.DoubleSide,vertexColors:true,roughness:.51});
 uses++;
 mat.onBeforeCompile=s=>{
  if(far)return;
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float line=vMapUv.x*6.283185*124.;
   float strand=sin(line+1.7*sin(8.*vMapUv.y+line*.03));
   float thread=sin(line*2.3+1.2*cos(6.*vMapUv.y-line*.14));
   float band=sin(line*.232+.71*sin(vMapUv.y*8.));
   diffuseColor.rgb*=1.+(.18*strand+.13*thread)*(1.-smoothstep(.7,3.2,fwidth(line)))+.16*band*(1.-smoothstep(2.,7.,fwidth(line)));
  `)
 };
 mat.customProgramCacheKey=()=>'ponytail/'+Number(far);
 const mesh=new T.Mesh(g,mat);
 mesh.name=variation?.label||'High ponytail';mesh.castShadow=!far;mesh.receiveShadow=true;mesh.frustumCulled=false;
 anchor.add(mesh);
 function setColor(color){
  mat.color.set(/^#[\da-f]{6}$/i.test(color)?color:'#713821')
 }
 setColor(profile?.island70?.hairColor);
 const inv=new T.Matrix4(),p=new T.Vector3(),last=p.clone(),velocity=p.clone(),prior=p.clone();
 const wave=mesh.morphTargetInfluences,v=[0,0,0],target=[0,0,0];
 const hips=group.getObjectByName('Hips'),point=new T.Vector3();
 let tilt=0;
 let first=true;
 function update({dt,action,progress}){
  if(hips){
   point.setFromMatrixPosition(hips.matrixWorld).applyMatrix4(inv.copy(anchor.matrixWorld).invert());
   const pitch=Math.atan2(-(point.z+.021),max(.25,1.504-point.y));
   const sit=action==='sit'?ease(((progress||0)-.08)*3):0;
   const target=max(0,min(.97,(pitch-.022)*1.08+.235*sit));
   tilt=first||!(dt>0)||dt>.14?target:max(target-.085,mix(tilt,target,1-Math.exp(-18*dt)));
   wave[0]=sin(tilt);wave[1]=1-cos(tilt)
  }
  if(far){first=false;return}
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
