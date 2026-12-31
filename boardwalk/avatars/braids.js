import {strands} from './strands.js';
// Cornrows are fed from alternating sides of each part. The last
// stitches extend past the nape, tapering into fine, loose tips.
function guides({surface,curl,T,rand,far,V}){
 const {PI,sin,cos}=Math;
 const rows=[
  [[8,1712,47],[10,1722,47],[12,1740,32],[17,1754,8],[18,1759,-19],[17,1756,-51],
   [15,1747,-73],[14,1728,-93],[13,1703,-105],[12,1672,-111],[10,1648,-105],[10,1627,-95],
   [10,1612,-91],[11,1590,-94],[9,1570,-92],[11,1561,-93]],
  [[26,1711,43],[32,1719,42],[39,1730,28],[45,1739,6],[48,1744,-19],[46,1742,-49],
   [42,1734,-74],[40,1718,-86],[37,1695,-96],[34,1672,-105],[32,1645,-102],[29,1624,-91],
   [26,1601,-86],[27,1589,-90],[28,1574,-89],[29,1569,-86]],
  [[41,1706,31],[49,1714,34],[57,1714,23],[65,1718,3],[69,1716,-17],[68,1711,-41],
   [66,1704,-58],[63,1693,-75],[58,1674,-86],[54,1655,-88],[49,1634,-86],[45,1619,-83],
   [41,1596,-76],[39,1588,-80],[42,1577,-78],[44,1571,-82]]
 ];
 // A separate surface follows the roots, right to the nape. At the
 // temples the surface turns down to follow the natural hairline.
 for(const sign of [-1,1]){
  const guides=rows.map(row=>new T.CatmullRomCurve3(row.map(([x,y,z])=>V(sign*x,y,z))));
  const boundary=[[43,1698,28],[52,1693,30],[57,1680,21],[64,1671,7],[71,1667,-13],[69,1660,-39],
   [66,1653,-58],[60,1646,-70],[56,1638,-73],[49,1622,-71],[44,1609,-65],[44,1608,-64]];
  const edge=new T.CatmullRomCurve3(boundary.map(([x,y,z])=>V(sign*x,y,z)));
  const pts=[],faces=[],w=far?21:77,h=far?17:41;
  for(let row=0;row<=h;row++){
   const t=row/h,P=guides.map((g,i)=>g.getPoint(t*(.718-i*.033)));
   const arc=new T.CatmullRomCurve3([P[0].clone().setX(-P[0].x),...P,edge.getPoint(t)]);
   for(let i=0;i<=w;i++){
    const u=i/w,j=pts.length,b=3.5*u+.5;
    const p=arc.getPoint(b*.25),gap=Math.abs(Math.sin(Math.PI*(b-.5)));
    p.addScaledVector(V(p.x,p.y-1670,p.z+19).normalize(),-2.2-2.0*(1-gap)-4.0*t**9-8*u**20);
    if(!i)p.x=0;
    const tuck=(1-t)**18;
    p.y-=tuck*6.0;p.z-=tuck*6.5;p.x*=1-tuck*.048;
    const sheen=.47+.34*gap-.10*Math.pow(1-gap,3)+rand()*.15+.119*Math.sin(90*t+gap*2);
    pts.push([...p.toArray(),.06+.76*t+.03*gap,u,sheen]);
    if(row<h&&i<w){
     const next=j+w+1;
     if(sign===1)faces.push(j,j+1,next,j+1,next+1,next);
     else faces.push(j,next,j+1,j+1,next,next+1)
    }
   }
  }
  surface(pts,faces)
 }
 for(const sign of [-1,1])for(const [i,row] of rows.entries()){
  const base=row.map(([x,y,z],k)=>[x*sign,y+(!k?3:0),z-(!k?5:0)]);
  const guide=new T.CatmullRomCurve3(base.map(pt=>V(...pt)),false,'centripetal');
  function width(t){return (.03+1.06*Math.min(1,t*5.2))*(1-.63*Math.max(0,t-.69)*3.2)*(1-Math.pow(t,32))}
  if(far){curl(base,8,7,false,1.18,false,{steps:28,far:28,farSides:6,width});continue}
  const freq=19-i;
  const lanes=[[],[],[]];
  for(let j=0;j<=freq*5;j++){
   const t=j/(freq*5),root=guide.getPoint(t),tan=guide.getTangent(t),
    up=V(root.x,(root.y-1675),root.z+22).normalize(),
    cross=V().crossVectors(up,tan).normalize();
   up.crossVectors(tan,cross).normalize();
   for(let n=0;n<lanes.length;n++){
    const phase=2*PI*(n/3+freq*t),side=cos(phase)*width(t),above=sin(phase*2)*width(t);
    lanes[n].push(root.clone().addScaledVector(cross,side*4.4).addScaledVector(up,2.35*above).toArray())
   }
  }
  for(const lane of lanes)curl(lane,4.2,3.4,false,1.22+rand()*.31,true,{steps:95,sides:5,width})
 }
}
const clippers=`
 varying vec3 clipRest;
 void shorten(inout vec3 point){
  vec3 p=point*1000.;
  clipRest=p;
  if(p.y<1580.)return;
  float a=abs(p.x),y=p.y,z=p.z;
  float edge=smoothstep(1701.,1727.,y)*smoothstep(19.,43.,z);
  p.z-=edge*12.;
  float side=smoothstep(1645.,1683.,y)*smoothstep(37.,71.,a);
  side*=smoothstep(-118.,-58.,z)*(1.-smoothstep(31.,57.,z));
  p.x-=sign(p.x)*side*.93*max(0.,a-69.+.24*max(0.,z));
  float nape=(1.-smoothstep(-101.,-49.,z))*smoothstep(1584.,1638.,y);
  p.z+=nape*.84*max(0.,-z-101.+.0041*a*a+.0031*pow(max(0.,y-1690.),2.)+.0052*pow(max(0.,1670.-y),2.));
  float lower=(1.-smoothstep(-61.,-36.,z))*smoothstep(1554.,1591.,y)*(1.-smoothstep(1590.,1645.,y));
  p.z+=lower*.59*max(0.,-p.z-61.+.0052*a*a);
  p.x-=lower*.083*p.x;
  float fringe=smoothstep(1688.,1717.,y)*smoothstep(43.,71.,z);
  p.z-=fringe*38.;
  p.x-=fringe*.15*p.x;
  p.y+=smoothstep(1688.,1700.,y)*(1.-smoothstep(1710.,1725.,y))*smoothstep(54.,64.,z)*19.;
  p.y-=smoothstep(1703.,1795.,y)*55.;
  float crown=smoothstep(1669.,1691.,y);
  // Preserve the natural occipital contour as the shaved nape meets
  // the shorter cap. The old shell had extra bulk above the ears.
  float roundNape=smoothstep(1606.,1633.,y)*(1.-smoothstep(1640.,1676.,y))*smoothstep(51.,88.,-z);
  p.z+=roundNape*3.4;
  float behind=smoothstep(1609.,1625.,y)*(1.-smoothstep(1658.,1689.,y))*smoothstep(24.,67.,-z);
  p.x-=behind*p.x*.044;
  float napeWidth=1.-.116*pow(clamp((1669.-y)/51.,0.,1.),2.);
  vec2 arc=(p.xz-vec2(0.,-24.))/vec2(68.,77.);
  float edgeNape=smoothstep(1593.,1653.,y)*smoothstep(36.,64.,-z);
  p.xz=mix(p.xz,vec2(0.,-24.)+vec2(68.,77.)*arc*min(1.,napeWidth/max(.01,length(arc))),edgeNape);
  crown*=max(smoothstep(1687.,1712.,y), 1.-smoothstep(30.,61.,z));
  vec3 m=vec3(0.,1672.,-24.);
  vec3 q=p-m;
  float r=length(q/vec3(65.,69.,76.));
  p=m+q*mix(1.,min(1.,.92/max(.001,r)),crown);
  point=p*.001;
 }
`;
const cut={style:'braids',guides,clippers,seed:1111,length:94,amplitude:.47};
export function braids(T,anchor,group,far,gear){
 const result=strands(T,anchor,group,far,gear,cut);
 const {geometry,material:m}=result.mesh;
 const w=far?21:77,h=far?17:41;
 if(!geometry.getAttribute('parting')){
  const data=new Float32Array(geometry.attributes.position.count);
  for(let row=1;row<h;row++)for(let i=0;i<w;i++){
   const edge=Math.min(1,row*.21,(h-row)*.13),distance=Math.abs(Math.sin(Math.PI*3.5*i/w));
   const value=(1-Math.min(1,distance/(far?.42:.31)))*edge;
   const n=row*(w+1)+i;
   data[n]=data[n+(w+1)*(h+1)]=value
  }
  geometry.setAttribute('parting',new T.BufferAttribute(data,1))
 }
 m.onBeforeCompile=function(shader){
  const std=new Float32Array(4);
  shader.uniforms.braidTone={get value(){return shader.uniforms.tintSkin705?.value||std}};
  shader.vertexShader='attribute float parting; varying float scalpLine;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n scalpLine=parting;');
  shader.fragmentShader='uniform vec4 braidTone; varying float scalpLine;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 scalp=mix(vec3(.81,.37,.22),braidTone.rgb,braidTone.a);
   diffuseColor.rgb=mix(diffuseColor.rgb,scalp*.62,scalpLine*.89);`)
 };
 m.customProgramCacheKey=()=>'/stitch-braid-1';
 return result
}
