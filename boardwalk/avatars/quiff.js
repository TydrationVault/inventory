import {strands} from './strands.js';

function guides({curl,rand}){
 const {sin,cos,abs}=Math;
 // The front sections rise from the hairline, tip forward then curve
 // back. Shorter sections continue in the same direction to the crown.
 for(let k=0;k<5;k++)for(let j=0;j<10;j++){
  const s=(j-4.5)/4.5,x=s*52+sin(k*1.5+j)*6,a=abs(s);
  const h=1730-17*a*a+6*k,z=46-k*30-23*a*a,d=rand()*13;
  const height=59-29*a*a-8*k+d+13*cos(j*1.75);
  const row=[[x-7,h-12,z-6],[x-14,h+6,z+9],[x-12,h+height*.49,z+26+k*2.1],
   [x+6*sin(j*1.7),h+height*.73,z+34],[x+10+8*cos(j),h+height*.91,z+31-d*.36],
   [x+19-11*sin(k+j),h+height+4,z+10+d*.79+11*cos(j*3.1)]];
  curl(row,10+rand()*4,7+rand()*4,false,.96+.51*rand(),false,{steps:11,sides:7,far:6});
  if(j%3)curl(row.map(([x,y,z],i)=>[x-5+sin(i)*3,y+3,z+2+i]),2.9,1.54,false,1.31,true,{steps:9})
 }
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const k=j/8,z=25-15*j,y=1717+sin(5*k)*9-14*k**3,a=rand()*9,x=side*(66-18*k*k);
   const row=[[x*.75,y+14,z-18],[x*.99,y+19,z-2],[x*1.06,y+19+a,z+18],
    [x*1.07,y+26+a,z+27],[x*1.09,y+37+a,z+30]];
   curl(row,12+rand()*3,8+rand()*2,true,1.04+rand()*.32);
   curl(row.slice(1).map(([x,y,z],i)=>[x+3*side,y+3*cos(i),z+3]),2,1.5,true,1.26,true)
  }
  for(let j=0;j<3;j++){
   const x=side*(11+j*11),z=49-j*j*1.5;
   curl([[x-5,1717,z-5],[x-9,1724,z+15],[x+7,1746,z+27],[x+33,1765,z+21],[x+39,1786-8*j,z+7]],12,10,false,1.14)
  }
 }
 for(let j=0;j<12;j++){
  const x=(j-5.5)*11,s=x/65,z=-102+s*s*36,y=1730+s*s*11+7*sin(j*2.8);
  const row=[[x*.72-6,y+3,z+26],[x*.88-9,y+9,z+4],[x-2,y-3,z-2],
   [x+7,y-19,z-10],[x+7+sin(j*.61)*11,y-27-11*rand(),z-3]];
  curl(row,11+rand()*4,7.8+rand()*3,true,1.02+rand()*.3)
 }
}
const fade=`
 varying vec3 clipRest;
 uniform vec4 clipSkin;
 uniform vec4 clipColor;
 float fadeBlend=0.;
 vec3 lowFade(vec3 c){
  vec3 p=clipRest;
  if(p.y<1550.||p.y>1750.)return c;
  float x=abs(p.x),y=p.y,z=p.z;
  // Follow the rim of the ear down to a lower, rounded nape.
  float ear=smoothstep(1592.,1625.,y)*smoothstep(53.,67.,x)*(1.-smoothstep(27.,42.,z));
  float back=(1.-smoothstep(-45.,-23.,z))*smoothstep(1550.,1584.,y);
  float overlap=max(ear,back);
  if(overlap<.001)return c;
  float y0=1658.-48.*smoothstep(32.,88.,-z)-.011*pow(max(0.,z+11.),2.);
  float cut=clamp((y-y0)*.020+.04,0.,1.);
  vec3 stock=texture2D(map,vMapUv).rgb;
  float pigment=max(1.-smoothstep(.125,.39,dot(stock,vec3(.3,.6,.1))),back);
  float collar=(1.-smoothstep(1600.,1620.,y))*smoothstep(1575.,1590.,y)*(1.-smoothstep(-31.,-18.,z));
  pigment=max(pigment,collar);
  overlap=max(overlap,collar);
  vec3 t=vec3(x,y*.76,z);
  vec3 q=fract(floor(t*2.35)*.1031);q+=dot(q,q.yzx+33.33);
  float fibre=fract((q.x+q.y)*q.z)-.5;
  float lengthAt=clamp(cut+.094*fibre,.0,1.);
  vec3 skin=mix(vec3(.81,.368,.226),clipSkin.rgb*.95,clipSkin.a);
  skin*=1.+.053*fibre;
  vec3 dye=mix(vec3(.066,.024,.010),clipColor.rgb,clipColor.a);
  float broken=.78+.042*sin(1.7*z+.26*y)+.06*cos(1.5*x-.37*y)+.51*fibre;
  float blend=smoothstep(.0,.97,lengthAt)*.90+.10+.069*fibre;
  vec3 under=mix(skin,dye*broken,blend*mix(1.,smoothstep(1584.,1613.,y),back));
  float feather=1.-smoothstep(y0+31.,y0+68.,y);
  fadeBlend=clamp(feather*overlap*pigment,0.,1.);
  vec3 result=mix(c,under,fadeBlend);
  // The original scan blends the sideburn into the jaw. Preserve the
  // natural edging and turn the taper down and forward over that line.
  float bridge=(1.-smoothstep(1611.,1657.,y));
  float front=1.-smoothstep(7.-2.*bridge,11.-1.5*bridge,abs(z-(4.+4.*bridge))+fibre*3.2);
  float burn=front*smoothstep(52.,61.,x)*smoothstep(1606.,1620.,y);
  burn*=1.-smoothstep(1683.,1701.,y);
  vec3 tuft=mix(c,dye*broken,.88);
  return mix(result,tuft,burn*.93);
 }
`;
const cut={fade,style:'quiff',guides,seed:69447,amplitude:1.32};
export function quiff(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
