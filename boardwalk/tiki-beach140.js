// Low seating beside the fire, suspended hammocks, fresh foliage,
// mahogany congas, and the strings of bulbs above the dancing platform.
import {logs,bonfire,hammocks,gardens} from './tiki-layout140.js';
import {timber,plank,bamboo,lathe,carving,teak,heart,edge,nut,cane,reed,fiber,brass,coal,chalk,coral,lagoon} from './tiki-joinery140.js';
import * as T from './three.js?v=18a1fb25';
const {PI,sin,cos,abs,sqrt}=Math,tau=PI*2,both=[-1,1];
export function heliconia(b){
 const fern=['leaf:#467334','leaf:#83a837','leaf:#276336','leaf:#4d8c49','leaf:#9bb144','leaf:#327544'];
 for(let j=0;j<16;j++){
  const a=j*2.3999,h=.35+.58*(j%7)/6,d=.58-h*.46;
  const leaf=(u,t)=>{
   const w=u*(.092+.035*sin(j*17))*sin(PI*t),r=d*(t*t*.55+.45*t);
   const y=h*(1.83*t-.97*t*t)+.047*abs(u)*sin(PI*t)+.052*t*t*sin(j);
   return [r*sin(a)+w*cos(a),y,r*cos(a)-w*sin(a)]
  };
  for(let k=0;k<4;k++){
   const t=k*.25;
   for(const s of both)b.quad(leaf(0,t),leaf(s,t),leaf(s,t+.25),leaf(0,t+.25),fern[(j+(s>0?1:0))%6])
  }
 }
 // Five recurved corolla lobes, with a projecting orange stamen.
 for(let i=0;i<4;i++){
  const a=i*2.4,x=.183*sin(a),z=.195*cos(a),y=.478+.063*i;
  bamboo(b,[0,0,0],[x,y,z],.009,'leaf:#487036',4);
  for(let j=0;j<5;j++){
   const f=j*tau/5+a;
   const p=(t,u)=>{
    const w=.049*u*sin(PI*t),r=t*.105;
    const X=r*cos(f)+w*sin(f),Y=r*sin(f)-w*cos(f),H=.059*sin(PI*t*.74)-.018*u*u;
    return [x+X,y+.77*Y+.638*H,z-.638*Y+.77*H]
   };
   for(const s of both){
    b.tri(p(0,0),p(.59,s),p(.67,0),i===1?'leaf:#ffae28':'leaf:#e24524');
    b.quad(p(.67,0),p(.59,s),p(.875,s),p(1,0),i===1?'leaf:#ffdb45':'leaf:#ff7556')
   }
  }
  bamboo(b,[x,y,z],[x+.012,y+.053,z+.089],.011,'leaf:#ffc330',4)
 }
}
function flowers(b){
 for(const [x,z,w] of gardens){
  const y=z>4.22?.018:.45;
  for(const s of both){
   plank(b,x,y+.179,z+s*.244,w,.319,.06,nut);
   plank(b,x,y+.349,z+s*.24,w+.074,.055,.088,edge);
   plank(b,x+w*s*.475,y+.179,z,.075,.318,.481,heart)
  }
  plank(b,x,y+.31,z,w-.052,.027,.446,'stone:#553523');
  const count=Math.round(w/.399);
  for(let j=0;j<count;j++)b.repeat('Red ginger • bed',x-w*.5+(j+.5)*w/count,y+.307,z+.043*sin(j),j*.848,heliconia,.99+.12*sin(j*5))
 }
 for(const [x,z,k] of [[-9.41,-1.28,1.81],[-9.04,-1.17,1.36],[-11.78,-4.32,1.42],[-10.38,-1.28,1.29],[10.33,-1.56,1.83],[9.86,-1.12,1.31],[11.6,-4.72,1.67],[8.26,-.49,1.38],[8.81,-.84,1.16]])
  b.repeat('Red ginger • bed',x,.021,z,x*.14,heliconia,k)
}
function lounge(b){
 // A solid split of weathered timber. The trough is carved lengthwise
 // and the back edge follows the radius of the fire.
 const sections=[[-.198,.43],[-.157,.451],[0,.444],[.17,.451],[.208,.411],[.16,.267],[.074,.205],[-.081,.198],[-.177,.286]];
 const row=t=>sections.map(([q,h])=>[t*.758,h+.009*cos(8*t),q+.108*t*t+.018*sin(11*t)]);
 for(let j=0;j<8;j++){
  const l=row(j/4-1),r=row((j+1)/4-1);
  for(let i=0;i<l.length;i++){
   const k=(i+1)%l.length;
   b.quad(l[i],r[i],r[k],l[k],i<4?edge:i%2?nut:heart);
   if(i>0&&k>0){
    if(!j)b.tri(l[0],l[i],l[k],teak);
    if(j===7)b.tri(r[0],r[i],r[k],teak)
   }
  }
 }
 for(const s of both)bamboo(b,[s*.508,.126,-.19],[s*.471,.124,.246],.133,heart,10)
}
function fireBed(b){
 const [x,z]=bonfire;
 for(const [u,v,a] of logs)b.repeat('Sand fire • split log',u,0,v,a,lounge);
 const stone=['stone:#786761','stone:#b09580','stone:#8f7561','stone:#725d53','stone:#aa8870'];
 // Irregular tapered beach stones with deliberately mismatched seams.
 for(let j=0;j<14;j++){
  const a=j*tau/14,step=tau/14,h=.218+.067*sin(2.17*j);
  const ring=(y,r)=>Array.from({length:7},(_,i)=>{
   const t=i*tau/7+.21*j,s=a+step*.52*sin(t)*r;
   const d=.582+.024*sin(3.17*j)+cos(t)*r*(.147+.026*sin(i));
   return [x+d*cos(s),y*h+.031*cos(13*i+j),z+d*sin(s)]
  });
  const q=[ring(0,.945),ring(.57,1.035),ring(.93,.694),ring(1,.23)];
  for(let i=0;i<7;i++){
   const k=(i+1)%7,m=stone[j%5];
   for(let u=0;u<3;u++)b.quad(q[u][i],q[u][k],q[u+1][k],q[u+1][i],m);
   b.tri(q[3][i],q[3][k],[x+.582*cos(a),h,z+.582*sin(a)],m)
  }
 }
 lathe(b,x,z,18,[[.019,.574],[.098,.377,coal],[.103,.27,'glow:#d25620'],[.106,0,'glow:#ffae55']]);
 for(let i=0;i<8;i++){
  const a=i*2.4;
  bamboo(b,[x+.378*cos(a),.135,z+.378*sin(a)],[x-.179*sin(a),.272+.08*cos(a),z+.179*cos(a)],.076,i%2?coal:heart);
  b.tri([x+.31*cos(a),.235,z+.31*sin(a)],[x-.091*sin(a),.333,z+.091*cos(a)],[x+.251*cos(a),.234,z+.212*sin(a)],'glow:#ff6827')
 }
}
function sling(b){
 // The hips sit 27 cm behind centre on Boardwalk's recline rig.
 // A cupped spreader follows the slope from the shoulder to the foot.
 const colors=['fabric:#dc5945','fabric:#ffaf54','fabric:#ffe5ba','fabric:#299993','fabric:#ffda9c','fabric:#cb5936'];
 const p=(u,t)=>{
  const r=t<0?-t:t;
  return [u*(.384-.072*r*r),.415+.105*u*u+.013*cos(4*PI*u)+.41*Math.pow(Math.max(0,(-t-.23)/.77),1.28)+.133*Math.pow(Math.max(0,t),2.1),t*1.228]
 };
 for(let j=0;j<14;j++){
  const t=j/7-1;
  for(let i=0;i<20;i++){
   const u=i/10-1;
   b.quad(p(u,t),p(u+.1,t),p(u+.1,t+1/7),p(u,t+1/7),colors[i%6])
  }
  for(const s of both)bamboo(b,p(s,t),p(s,t+1/7),.011,fiber,4)
 }
 for(const s of both){
  const q=[0,s<0?1.389:1.235,s*2.06];
  for(let i=-4;i<=4;i++)bamboo(b,p(i/4,s),q,.009,fiber,4);
  for(let i=0;i<2;i++)bamboo(b,[0,q[1]+.065*i,q[2]],[0,q[1]+.061+.065*i,q[2]],.215,fiber,9)
 }
}
function quiver(b){
 // Cambered surfboards, sanded rails and a contrasting timber stringer.
 const n=18;
 for(let j=0;j<3;j++){
  const p=(a,t)=>{
   const w=(.208+.04*sin(PI*t))*(1-.73*Math.pow(t,7)-.38*Math.pow(1-t,4));
   return [-9.14+(j-1)*(.357+.062*t)+w*sin(a),.073+(1.86-j*.101)*t,-.013-.194*t+.063*t*t*t+.033*cos(a)+j*.031]
  };
  for(let i=0;i<n;i++){
   const a=i*tau/n,q=(i+1)*tau/n;
   for(let k=0;k<12;k++){
    const t=k/12,m=i===0?chalk:k===4||k===7?chalk:[lagoon,coral,cane][j];
    b.quad(p(a,t),p(q,t),p(q,t+1/12),p(a,t+1/12),m)
   }
   b.tri(p(a,1),p(q,1),p(0,1),edge)
  }
 }
 for(const s of both)bamboo(b,[-9.14+s*.588,0,.128],[-9.14+s*.588,.854,.128],.055,nut);
 timber(b,[-9.79,.64,.151],[-8.49,.64,.151],.064,.101,teak)
}
function conga(b){
 lathe(b,0,0,16,[[0,.105],[.032,.125,coal],[.05,.125,brass],[.138,.128,nut],[.391,.197,teak],
  [.578,.206,teak],[.662,.186,nut],[.687,.197,brass],[.709,.192,brass],[.737,.183,'fabric:#ca9860'],[.749,.152,'fabric:#f2d5a1'],[.751,0,'fabric:#edcf97']]);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  bamboo(b,[.209*cos(a),.487,.209*sin(a)],[.193*cos(a),.699,.193*sin(a)],.009,brass,4);
  bamboo(b,[.209*cos(a),.467,.209*sin(a)],[.209*cos(a),.523,.209*sin(a)],.023,'metal:#c79a56',5)
 }
}
function stage(b){
 const lx=8.51,rx=12.07,y=.294;
 for(let i=0;i<25;i++){
  const x=lx+i*(rx-lx)/24;
  bamboo(b,[x,y,.64],[x,2.32+.143*cos(3.4*i),.64],.075,i%3?teak:edge,6)
 }
 for(const x of [lx,rx]){
  b.repeat('Ocean post • carved mahogany',x,y,.71,0,carving,[.96,1.85,.96]);
  for(const z of [1.23,3.73])bamboo(b,[x,y,z],[x,1.25,z],.083,nut);
  for(const h of [.662,1.153])bamboo(b,[x,h,.74],[x,h,3.86],.038,edge);
  for(let j=0;j<2;j++)b.repeat('Conga • maple shell',x+(x<10?1:-1)*(.37+.466*j),y,1.39+j*.111,j*.14,conga,1.21-.274*j);
 }
 const chord=u=>[lx+u*(rx-lx),2.953-.373*sin(u*PI),.855];
 for(let i=0;i<16;i++){
  bamboo(b,chord(i/16),chord((i+1)/16),.012,coal,4);
  if(i%2)continue;
  const [x,h,z]=chord((i+.5)/16),m=['glow:#eb6543','glow:#ffbd48','glow:#7cc084','glow:#6cbbca'][i/2%4];
  lathe(b,x,z,9,[[h-.256,0],[h-.229,.056,m],[h-.167,.084,m],[h-.104,.067,m],[h-.07,.03,m],[h-.019,.032,brass],[h,.014,coal]])
 }
 // Matching holders flank an open dance space.
 for(const s of both){
  const x=10.29+1.47*s;
  for(const a of [0,2.11,4.22])bamboo(b,[x+.169*cos(a),y,1.16+.169*sin(a)],[x,y+.251,1.16],.018,coal);
  bamboo(b,[x,y+.105,1.16],[x,y+1.37,1.16],.02,'metal:#463737');
  bamboo(b,[x,y+1.369,1.15],[x-.154*s,y+1.484,1.309],.024,'metal:#704b35');
  bamboo(b,[x-.154*s,y+1.484,1.309],[x-.204*s,y+1.521,1.355],.044,'metal:#ae9c87')
 }
}
function stand(b){
 const x=9.09,z=-3.99;
 for(const s of both){
  for(const t of both)bamboo(b,[x+s*.727,0,z+t*.588],[x+s*.727,2.29,z+t*.588],.065,nut);
  for(let i=0;i<10;i++)plank(b,x+(i-4.5)*.15,.422,z+s*.599,.146,.816,.043,i%2?teak:edge);
  plank(b,x,.419,z+s*.633,1.56,.069,.067,lagoon);
  for(const y of [.106,.782,2.14])plank(b,x,y,z+s*.623,1.68,.073,.094,heart);
  plank(b,x+s*.742,.455,z,.058,.804,1.227,nut)
 }
 for(let j=0;j<6;j++)plank(b,x,.849,z+(j-2.5)*.219,1.686,.083,.215,edge);
 for(let i=0;i<5;i++){
  const q=x+(i-2)*.286,m=[lagoon,coral,reed,'paint:#196c8b',chalk][i];
  lathe(b,q,z+.225,10,[[.89,.072],[.953,.089,heart],[1,.074,edge],[1.122,.108,m],[1.18,.108,edge],[1.24,.095,m],[1.26,.073,chalk],[1.24,0,heart]]);
  bamboo(b,[q,1.219,z+.229],[q+.083,1.44,z+.216],.009,coral,4)
 }
}
export function beach(b){
 flowers(b);fireBed(b);quiver(b);stand(b);stage(b);
 for(const [x,z,a] of hammocks)b.repeat('Palm hammock • striped weave',x,0,z,a,sling)
}
// One draw of independently bending tongues, driven by Coco's clock.
// The ember bed and stones remain static in the coast batch.
export function fireLight(root){
 const p=[],uv=[],faces=[];
 for(let j=0;j<11;j++){
  const base=p.length/3,s=j*2.4,d=.286*sqrt(j/11);
  for(let k=0;k<=7;k++){
   const t=k/7;
   for(let i=0;i<7;i++){
    const a=i*tau/7,r=(.032+.079*sin(.92*PI*(.23+.821*t)))*(1-t**2);
    p.push(d*cos(s)*(1-.61*t)+r*sin(a),t*(.74-j*.021),d*sin(s)*(1-.61*t)+r*cos(a));
    uv.push(j,t);
    const n=base+k*7+i,e=base+k*7+(i+1)%7;
    if(k)faces.push(n-7,e-7,e,e,n,n-7)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(faces);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{u:{value:0}},vertexShader:`
 uniform float u;
 varying float t;
 void main(){
  t=uv.y;
  float k=uv.x*7.4+u*8.3;
  vec3 p=position;
  p.y*=1.+t*(.135*sin(k)+.103*sin(2.37*k));
  p.x+=t*t*(.099*sin(k-4.*t)+.094*sin(u*6.21));
  p.z+=t*.094*cos(1.48*k-3.*t);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 varying float t;
 void main(){
  vec3 c=mix(vec3(1.,.96,.61),vec3(1.,.62,.12),smoothstep(.12,.51,t));
  c=mix(c,vec3(1.,.16,.0),smoothstep(.29,1.,t));
  gl_FragColor=vec4(c,.93-.83*smoothstep(.26,1.,t));
 }`});
 const mesh=new T.Mesh(g,m);mesh.position.set(bonfire[0],.145,bonfire[1]);
 mesh.name='Coconut husk fire';root.add(mesh);
 return t=>{m.uniforms.u.value=t}
}
