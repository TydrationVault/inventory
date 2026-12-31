import {strands} from './strands.js';
// Short brushed waves spiral from an offset crown and resolve on a
// distinct temple line. The last few millimetres blend into the taper.
function guides({surface,far,rand}){
 const {sin,cos,PI,acos,max,min}=Math;
 const points=[],faces=[],columns=far?72:144,rows=far?24:63;
 function brush(t,a,j){
  const h=cos(a),s=sin(a),k=max(0,h),rear=max(0,-h),temple=min(1,max(0,(k-.41)*5.35));
  const y=1675+9*k+23*temple-26*rear*rear+.32*sin(6*a);
  const theta=Math.min(1,t*1.065)*acos((y-1672)/85),r=sin(theta),d=(1-t)**1.48;
  const ridge=2*PI*(11.5*t+.106*sin(4*a+7*t)*r+.098*sin(8*a-4*t)*r+.08*cos(a+19*t));
  const fold=far?.25*cos(ridge):.89*sin(ridge)-.41*sin(2*ridge+.23);
  const nap=rand()-.5,q=(.86*fold+.8*nap)*min(1,t*23)-13*max(0,t-.864)*7.353;
  const x=s*(73.5+q-6.3*t**6-3*rear*t**3)*r+3*d,z=-23+(91+q)*r*h-19*d;
  const light=(.77+.17*fold+.39*nap+.041*sin(15*a+8*t))*(1-.29*t**6);
  const face=-2*k*k*t**3,arc=-8*rear*rear*t**3-(4*rear+12*rear*rear)*t**6;
  return [x,1672+(85+q)*cos(theta)-6*d-4.2*max(0,t-.9)*10,z+face-arc,j/columns+.029*t+.009*sin(10*a+33*t)+.009*nap,.07+.86*t,light]
 }
 for(let k=0;k<=rows;k++)for(let j=0;j<=columns;j++){
  const i=points.length;
  points.push(j===columns?points[i-columns].map((n,index)=>index===3?1:n):brush(k/rows,2*PI*j/columns+PI,j));
  if(k<rows&&j<columns){const next=i+columns+1;faces.push(i,next,i+1,i+1,next,next+1)}
 }
 surface(points,faces)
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
  float side=smoothstep(1654.,1678.,y)*smoothstep(37.,71.,a);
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
const fade=`
 varying vec3 clipRest;
 uniform vec4 clipSkin;
 uniform vec4 clipColor;
 float fadeBlend=0.;
 vec3 lowFade(vec3 c){
  vec3 p=clipRest;
  float x=abs(p.x),y=p.y,z=p.z;
  if(y<1560.||y>1710.)return c;
  float side=smoothstep(1594.,1620.,y)*smoothstep(51.,61.,x)*(1.-smoothstep(15.,27.,z));
  float back=smoothstep(27.,57.,-z);
  if(max(side,back)<.001)return c;
  vec3 q=fract(floor(vec3(x,y*.77,z)*2.38)*.1031);q+=dot(q,q.yzx+33.33);
  float fibre=fract((q.x+q.y)*q.z)-.5;
  vec3 skin=mix(vec3(.81,.368,.226),clipSkin.rgb*.933,clipSkin.a);
  vec3 dye=mix(vec3(.052,.021,.009),clipColor.rgb,clipColor.a);
  float edge=1652.-40.*smoothstep(29.,95.,-z)-.009*pow(max(0.,z+7.),2.);
  float a=smoothstep(edge-7.,edge+27.,y+fibre*5.);
  vec3 stock=texture2D(map,vMapUv).rgb;
  float hair=1.-smoothstep(.082,.39,dot(stock,vec3(.3,.6,.1)));
  float pigment=max(hair,back);
  float ear=1.-smoothstep(70.,76.,x)*(1.-smoothstep(1648.,1667.,y));
  float amount=max(.02,a+fibre*.055)*mix(1.,smoothstep(1584.,1617.,y),back);
  vec3 under=mix(skin*(1.+.046*fibre),dye*(.75+.33*fibre),amount);
  fadeBlend=max(side,back)*pigment*ear*smoothstep(1560.,1596.,y);
  float line=16.+.005*pow(max(0.,y-1657.),2.);
  float contour=(1.-smoothstep(2.,11.,abs(z-line)))*smoothstep(54.,63.,x);
  float bridge=smoothstep(1619.,1635.,y)*(1.-smoothstep(1652.,1670.,y))*contour;
  vec3 result=mix(mix(c,under,fadeBlend),skin*(.95+.045*fibre),bridge*.89);
  float high=smoothstep(1618.,1635.,y)*(1.-smoothstep(1683.,1698.,y));
  vec3 blend=mix(under,skin,smoothstep(-2.,6.,z-line));
  return mix(result,blend,high*contour*clipSkin.a);
 }
`;
const cut={fade,style:'ripple',guides,clippers,seed:33744,amplitude:.018};
export function ripple(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
