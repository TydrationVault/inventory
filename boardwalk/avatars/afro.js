// A lifted wash-and-go with a close nape. All anchors are in the
// woman's head bind frame, in millimetres from the Boardwalk origin.
const {min,max,abs,cos,sin,sqrt,PI}=Math,tau=2*PI;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
// Across the bangs, temple, ear and nape. Columns fan out from the
// tucked root edge, clear the brow, then angle back to the crown.
const loft=[
 [[0,1608,86],[0,1609,116],[0,1625,139],[0,1661,151],[0,1726,125],[0,1769,61],[0,1786,8],[0,1791,-21]],
 [[42,1599,77],[51,1605,105],[62,1617,126],[68,1659,135],[63,1723,116],[43,1769,60],[17,1787,8],[0,1791,-21]],
 [[70,1579,67],[83,1584,88],[103,1588,103],[125,1644,100],[115,1713,84],[74,1765,42],[31,1785,-9],[0,1791,-21]],
 [[84,1545,45],[96,1546,65],[124,1543,79],[158,1621,67],[153,1700,40],[101,1753,12],[46,1783,-17],[0,1791,-21]],
 [[89,1534,25],[101,1518,46],[141,1512,46],[177,1598,27],[168,1686,6],[116,1754,-8],[57,1777,-28],[0,1791,-21]],
 [[87,1518,-3],[106,1498,11],[144,1497,-3],[181,1574,-18],[177,1675,-27],[115,1754,-32],[54,1780,-37],[0,1791,-21]],
 [[73,1491,-26],[94,1474,-25],[131,1470,-43],[176,1563,-75],[168,1668,-91],[110,1752,-71],[55,1782,-51],[0,1791,-21]],
 [[56,1482,-55],[73,1454,-72],[99,1454,-111],[146,1552,-136],[137,1669,-148],[92,1746,-113],[41,1783,-62],[0,1791,-21]],
 [[41,1471,-55],[44,1450,-81],[68,1440,-135],[105,1550,-172],[97,1664,-190],[66,1743,-142],[34,1780,-73],[0,1791,-21]],
 [[23,1474,-68],[27,1448,-91],[40,1437,-156],[56,1547,-201],[54,1661,-212],[37,1746,-172],[16,1782,-79],[0,1791,-21]],
 [[0,1475,-69],[0,1451,-94],[0,1441,-155],[0,1549,-215],[0,1664,-225],[0,1744,-177],[0,1782,-83],[0,1791,-21]]
];
// When covered, curls remain loose only from the back rim downward.
const tuck=[
 [[0,1610,92],[0,1614,102],[0,1625,104],[0,1641,92],[0,1654,61],[0,1661,16],[0,1660,-23]],
 [[52,1597,78],[61,1599,91],[63,1617,87],[55,1632,78],[39,1656,48],[19,1662,11],[0,1660,-23]],
 [[69,1577,76],[77,1581,79],[83,1598,75],[78,1631,57],[57,1654,37],[23,1658,0],[0,1660,-23]],
 [[82,1544,48],[94,1546,64],[95,1576,59],[96,1620,49],[73,1649,24],[30,1658,-15],[0,1660,-23]],
 [[86,1535,26],[98,1534,43],[103,1558,35],[107,1603,24],[83,1646,13],[42,1659,-21],[0,1660,-23]],
 [[86,1526,5],[97,1512,10],[118,1516,7],[111,1589,5],[88,1640,-7],[44,1654,-23],[0,1660,-23]],
 [[80,1498,-28],[103,1478,-24],[129,1488,-35],[112,1589,-32],[89,1633,-35],[46,1652,-33],[0,1660,-23]],
 [[50,1487,-55],[77,1448,-50],[121,1467,-84],[109,1586,-77],[88,1634,-76],[42,1651,-55],[0,1660,-23]],
 [[36,1477,-62],[61,1431,-81],[103,1455,-141],[85,1589,-115],[68,1631,-106],[37,1654,-71],[0,1660,-23]],
 [[20,1477,-72],[32,1427,-100],[62,1440,-180],[49,1599,-139],[42,1626,-128],[21,1651,-79],[0,1660,-23]],
 [[0,1475,-71],[0,1426,-104],[0,1446,-190],[0,1600,-147],[0,1628,-138],[0,1652,-80],[0,1660,-23]]
];
function build(T,far,code){
 const headphones=code===3,hat=code===1||code===2;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const points=[],normals=[],indices=[],uv=[],colors=[],sway=[];
 const rand=seed(27944);
 const knit=code===2;
 const rim=knit?1548:1597;
 const add=(p,n,u,v,shade,alpha=1)=>{
  if(knit){
   const rear=ease((-p.z-72)/77),low=ease((p.y-1491)/58);
   p.z+=max(0,-p.z-127)*rear*low;
   p.z-=(max(0,p.z+144)*ease((p.y-1517)/26)*(1-ease((p.y-1560)/23))*ease((-p.z-97)/23)*(1-ease((abs(p.x)-19)/51)));
   const k=ease((p.y-1498)/46),rx=p.x/108,rz=(p.z+15)/130;
   const scale=1-(1-1/max(1,sqrt(rx*rx+rz*rz)))*k;
   p.x*=scale;p.z=(p.z+15)*scale-15;
  }
  if(headphones){
   const ear=(1-ease((abs(p.z+11)-43)/44))*(1-ease((p.y-1550)/81));
   p.x+=(min(1,102/max(1,abs(p.x)))-1)*p.x*ear;
   p.y+=ear*ease((1482-p.y)/36)*13
  }
  const drape=hat?1-ease((p.y-rim+39)/38):1;
  const lift=ease((abs(p.x)+abs(p.z+20)*.6+abs(p.y-1593)*.5-108)/88)*drape;
  points.push(p.x*.001,p.y*.001,p.z*.001);
  normals.push(n.x,n.y,n.z);
  uv.push(u,v);colors.push(shade,shade*.975,shade*.952,alpha);
  if(!far)sway.push(.003*n.x*lift,.006*lift,.003*lift*n.z)
 };
 const curve=arr=>new T.CatmullRomCurve3(arr,false,'catmullrom',.48);
 const roots=(hat?tuck:loft).map(c=>curve(c.map(v=>V(...v))));
 const sym=far?38:76,m=far?11:22;
 const at=(i,j)=>i*(sym+1)+j;
 const rows=[];
 function ripple(x,y,z){
  return 2*sin(x*.095-y*.021-z*.042)+3.5*cos(x*.063+y*.046+z*.077)+2.8*cos(x*.048+y*.087-z*.053)+2*sin(x*.173+y*.092-z*.141)
 }
 for(let i=0;i<=m;i++){
  const t=i/m,path=curve(roots.map(c=>c.getPoint(t))),row=[];rows.push(row);
  for(let j=0;j<=sym;j++){
   const a=j/sym,b=1-abs(1-2*a),side=a>.5?-1:1;
   const p=path.getPoint(b);p.x*=side;
   const f=hat?1-ease((p.y-rim+36)/34):1;
   const v=V(p.x,p.y-(hat?1548:1607),p.z+26).normalize();
   const pulse=ripple(p.x,p.y,p.z);
   if(!hat){
    const bang=ease((p.z-23)/57)*(1-ease((p.y-1555)/172));
    p.z-=7*bang+4*ease((p.z-54)/60);
    p.y+=bang*(15+6*sin(p.x*.061)-3*cos(p.x*.117));
    p.y+=6*ease((p.x-28)/50)*bang;
    const loft=ease((p.y-1512)/160);
    p.x+=loft*(11*sin(t*4)+7*cos(b*2.3));
    p.y+=loft*(6*cos(p.x*.028)+6*sin(p.x*.045));
   }
   const swell=ease(t/.23);
   p.addScaledVector(v,pulse*swell*f);
   if(hat){
    const press=ease((p.y-(knit?1536:1577))/55);
    const hairline=ease((p.z-28)/38)*(1-ease((p.y-1551)/62));
    p.y+=12*hairline;
    p.z-=hairline*11;
    p.x+=Math.sign(p.x)*4*hairline;
    const q=ease((-p.z-28)/98);
    p.y-=(knit?29:10)*press;
    p.z+=q*(knit?8:3)*press;
    p.x*=1-.085*press
   }
   row.push(p);
   const gain=.41+.31*swell+.16*sin(.1*p.x-.092*p.y+.12*p.z)+.15*rand()+.018*pulse;
   add(p,v,a*11,t*5,gain,0);
   if(i&&j){
    const k=at(i-1,j-1);
    indices.push(k,k+1,k+sym+1,k+1,k+sym+2,k+sym+1);
   }
  }
 }
 // Volume-graded bundles of curled fibres. Each grows along a bent
 // four-section guide, with individual fine tips breaking the outline.
 for(let i=0;i<m;i++)for(let j=0;j<sym;j++){
  const a=rows[i][j],b=rows[i][j+1],c=rows[i+1][j],d=rows[i+1][j+1];
  const area=(a.distanceTo(b)+c.distanceTo(d))*(a.distanceTo(c)+b.distanceTo(d))*.25;
  const count=Math.floor(area/(far?633:231)+rand());
  for(let k=0;k<count;k++){
   const r=rand(),q=rand(),t=(i+r)/m;
   const p=V().lerpVectors(a,b,q).lerp(V().lerpVectors(c,d,q),r);
   const width=(23+rand()*13)*(far?1.67:1)*(.4+.6*ease((t-.04)/.19));
   const free=hat?ease((rim-p.y-4)/44):ease(t/.17);
   if((hat&&free<.16)||t<.058)continue;
   const n=V(p.x,p.y-(hat?1548:1607),p.z+26).normalize();
   const knot=V(.3-rand(),rand()-.4,rand()-.5).normalize();
   const side=V().crossVectors(n,knot).normalize();
   const next=V().crossVectors(n,side);
   const depth=(11+rand()*16)*(.28+.72*free);
   const tint=.74+.57*rand()+.027*ripple(p.x,p.y,p.z);
   const start=points.length/3,u=rand(),vv=rand(),bend=rand()-.5;
   for(let h=0;h<=(far?1:2);h++){
    const s=h/(far?1:2),along=V().copy(p).addScaledVector(n,s*(depth+9)-9);
    along.addScaledVector(next,bend*33*s*s);
    along.addScaledVector(side,sin(6*s+u*7)*4);
    along.y-=5*s*s;
    for(const sign of [-1,1]){
     const point=V().copy(along).addScaledVector(side,sign*width*(.53-.12*s));
     if(!hat&&point.z>65){
      const brow=ease((point.z-65)/40)*ease((1592-point.y)/33)*(1-ease((abs(point.x)-56)/38));
      point.y+=19*brow
     }
     if(hat){
      const line=rim-(knit?9:8)+max(0,point.z*.13);
      if(point.y>line)point.y=line+(point.y-line)*.14;
      if(point.z>30){
       point.x+=Math.sign(point.x)*max(0,87-abs(point.x))*ease((point.z-30)/37);
       if(abs(point.x)<95)point.z-=.48*(point.z-30)
      }
     }
     const normal=V().copy(n).addScaledVector(side,sign*.58).addScaledVector(next,.27*s).normalize();
     add(point,normal,u+sign*width*.0035,vv+s*.193,tint*(.47+.78*s),.035+.97*s)
    }
    if(h){
     const k=start+(h-1)*2;
     indices.push(k,k+1,k+2,k+1,k+3,k+2)
    }
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,a,n] of [['position',points,3],['normal',normals,3],['uv',uv,2],['color',colors,4]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
 g.setIndex(indices);
 if(!far){
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[new T.Float32BufferAttribute(sway,3)]
 }
 return g
}
function fibres(T){
 const can=document.createElement('canvas');
 const size=512,ctx=can.getContext('2d');can.width=can.height=size;
 const rand=seed(6789);
 ctx.fillStyle='#202020';
 ctx.fillRect(0,0,size,size);
 for(let i=0;i<564;i++){
  const x=rand()*512,y=rand()*512,angle=rand()*tau,r=6+rand()*15;
  const w=rand()*3.4+1.1,brightness=rand()*158+52;
  const phase=tau*rand(),winding=rand()*.65+1.04;
  for(const u of [-512,0,512])for(const v of [-512,0,512]){
   if(x+u< -51||x+u>563||y+v< -51||y+v>563)continue;
   ctx.beginPath();
   for(let j=0;j<=35;j++){
    const s=j/35,t=phase+s*tau*winding;
    const h=cos(t)*r+r*1.23*(s-.5),k=r*.82*sin(t)+r*.31*cos(t*2);
    ctx.lineTo(x+u+h*cos(angle)-k*sin(angle),y+v+h*sin(angle)+k*cos(angle))
   }
   ctx.strokeStyle='rgba(32,32,32,.53)';ctx.lineWidth=w+1.7;ctx.stroke();
   ctx.strokeStyle='rgba('+brightness+','+brightness+','+brightness+',.85)';
   ctx.lineWidth=w;ctx.stroke()
  }
 }
 const tex=new T.CanvasTexture(can);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=2;
 return tex
}
let grain,users=0;const builds=new Map();
export function afro(T,anchor,group,far,{hat,profile}={}){
 const code=hat?.userData.earcups?3:hat?.userData.knit703&&!hat.userData.crown108?2:hat?1:0;
 const key=code+(far?4:0);
 let entry=builds.get(key);
 if(!entry){
  entry={geometry:build(T,far,code),users:0}; builds.set(key,entry)
 }
 entry.users++; users++;
 const mat=new T.MeshStandardMaterial({map:grain||(grain=fibres(T)),side:T.DoubleSide,roughness:.79,vertexColors:true});
 mat.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
   float wool=texture2D(map,vMapUv).r;
   float tuft=vColor.a;
   if(tuft>0.&&wool<.064+.242*tuft*tuft)discard;
   diffuseColor.rgb*=.18+1.69*wool+1.88*wool*wool;
  `).replace('#include <color_fragment>',`diffuseColor.rgb*=vColor.rgb;`).replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;
  `)
 };
 mat.customProgramCacheKey=()=>'rounded-coils';
 const mesh=new T.Mesh(entry.geometry,mat);
 mesh.name='Natural coils';mesh.castShadow=false;mesh.receiveShadow=true;
 anchor.add(mesh);
 function setColor(color){mat.color.set(/^#[\da-f]{6}$/i.test(color)?color:'#713821')}
 setColor(profile?.island70?.hairColor);
 let lift=0,vel=0,closed=false;
 function update({dt,speed,progress}){
  if(far||closed)return;
  if(!(dt>0)||dt>.16){lift=vel=mesh.morphTargetInfluences[0]=0;return}
  const goal=Math.min(1,Math.max(0,speed||0)*.225)*sin((progress||0)*tau*2+1.4);
  const count=Math.ceil(dt*100),step=dt/count;
  for(let i=0;i<count;i++){vel+=step*(317*(goal-lift)-20*vel);lift=max(-1,min(1,lift+step*vel))}
  mesh.morphTargetInfluences[0]=lift
 }
 function dispose(){
  if(closed)return;
  closed=true;mesh.removeFromParent();mat.dispose();
  if(!--entry.users){entry.geometry.dispose();builds.delete(key)}
  if(!--users){grain.dispose();grain=null}
 }
 return {mesh,setColor,update,dispose}
}
