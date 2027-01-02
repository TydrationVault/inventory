import {boulder} from './river.js'
import {detail,finishings} from './coast.js'
import {lagoon} from './lagoon.js'
import {T,V,group,badge,mesh,mat,surface,contour,beam,sweep,panel,PI,tau,sin,cos,rng,bake,cedar,tan,brass,iron,walnut,cream,teal,bulb,ink} from './craft.js';
import {rock,shrub,pond,lantern} from './garden.js';
function portal(p,x,y,z,w,h,d,c,span=.25){
 const arch=group(p,x,y,z);
 surface(arch,c,32,4,(u,v,i,j)=>{
  const a=u*PI,R=w+(j===1||j===2?span:0),f=j<2?d:-d;
  return [f,sin(a)*(h+R-w),cos(a)*R]
 });surface(arch,c,32,1,(u,v)=>[d*(v*2-1),sin(u*PI)*h,cos(u*PI)*w]);return arch
}
function fin(p,x,y,z,r,roll){
 let m=group(p,x,y,z);m.rotation.x=roll;
 surface(m,'#496e88',15,12,(u,v)=>{
  const t=v*tau,a=sin(PI*u)**.75;
  return [(.5*a*cos(t)-.52*u*u)*r,u*r*.98,.132*r*a*sin(t)]
 })
}
function beachRock(m,x,z,s,fx){
 pond(m,x,z,s,.83*s,fx);
 for(let i=0;i<14;i++){let a=i*tau/14;rock(m,x+cos(a)*s,.018,z+.83*s*sin(a),.262+cos(i)*.061,i)}
}
function mill(p,h,fx){
 const {x,z,H,R,n,rate}=h.rotor,wind=h.id===5;
 const rim=group(p,x,H,z);
 for(let k=0;k<n;k++){
  const b=group(rim);b.rotation.x=-k*tau/n;
  beam(b,walnut,[0,0,0],[0,-R,0],.041,.032);
  if(wind){
   for(let s of [-1,1])beam(b,cedar,[0,-.41,s*.066],[0,-R,s*.147],.018);
   for(let i=0;i<11;i++)panel(b,cream,0,-(.42+i*.097),0,.05,.079,.132+.016*i)
   for(let j=-1;j<=1;j++)beam(b,walnut,[-.034,-.389,j*.056],[-.034,-R,j*.122],.007)
   for(let j=0;j<11;j++)beam(b,walnut,[-.028,-.427-j*.098,-.075-j*.008],[-.028,-.427-j*.098,.075+j*.008],.009)
  }else{
   for(const d of [-1,1])beam(b,walnut,[d*.116,-.083,0],[d*.116,-R+.083,0],.036,.047)
   panel(b,cedar,0,-R+.103,0,.256,.18,.254)
   for(const d of [-1,1])beam(b,brass,[d*.09,-R+.104,-.129],[d*.09,-R+.104,.129],.016)
  }
 }
 for(let s of [-1,1]){
  if(!wind)for(let j of [0,.166]){
   let wheel=contour(rim,j?brass:walnut,.119*s,0,0,[[0,R-.14-j],[.045,R-.14-j],[.05,R-.053-j],[0,R-.053-j]],36);
   wheel.rotation.z=PI/2
  }
 }
 beam(rim,brass,[-.16,0,0],[.29,0,0],.137,.135,14);
 rim.userData.motion=true;fx.push(t=>rim.rotation.x=-t*rate);
 if(wind){
  beam(p,walnut,[x-.091,H,0],[3.72,H,0],.084)
  for(let k=0;k<8;k++){
   const a=tau*k/8
   beam(rim,brass,[-.177,.085*cos(a),.085*sin(a)],[-.211,.085*cos(a),.085*sin(a)],.014)
  }
 }else{
  beachRock(p,3,1.24,.835,fx);for(let d of [-1,1])beam(p,walnut,[x+d*.34,0,1.06],[x+d*.34,1.16,.52],.105);
 }
}
export function obstacles(p,h,fx,wood){
 const lane=h,off=h.offset||0
 if(off){
  p=group(p,off,0,0)
  h={...lane,line:x=>lane.line(x+off),width:x=>lane.width(x+off),floor:(x,z)=>lane.floor(x+off,z),
   posts:lane.posts?.map(([x,...other])=>[x-off,...other]),rotor:lane.rotor&&{...lane.rotor,x:lane.rotor.x-off}}
 }
 const id=h.id,rand=rng(id+77);
 if(id===18)p.position.y+=lane.floor(...lane.end)


 if(h.rotor)mill(p,h,fx);
 detail(p,h,wood,fx);finishings(p,h,wood,fx)
 if(id===2)lagoon(p,h,wood)
 if(id===6)for(const [x,z,r] of h.posts){
  let H=1+rand()*.74;
  const turn=(t,a)=>{const R=r*(1+.018*cos(11*a+z)+.026*sin(5*a-t*.8)+.023*sin(t*5+x))
   return [x+R*cos(a),t*H,z+R*sin(a),a/PI,t*1.23]}
  surface(p,wood,8,26,(u,v)=>turn(u,v*tau))
  surface(p,'#936443',1,26,(u,v)=>[x+u*r*cos(v*tau),H,z+u*r*sin(v*tau)])
  for(let i=1;i<6;i++)sweep(p,'#75452a',Array.from({length:21},(_,j)=>[x+r*.148*i*sin(j*PI/10),H+.001,z+r*.145*i*cos(j*PI/10)]),.002,21,4)
  for(let base of [H-.146,.123])contour(p,'#695441:metal',x,base,z,[[0,r],[.014,r+.013],[.085,r+.013],[.095,r]],26)
  for(let i=0;i<7;i++){
   const a=i*tau/7
   beam(p,brass,[x+r*cos(a),H-.105,z+r*sin(a)],[x+(r+.027)*cos(a),H-.105,z+(r+.027)*sin(a)],.016)
  }
 }
 if(id===7){
  beachRock(p,3,.36,1.14,fx);
 }
 if(id===8){
  let k=portal(p,3.96,.035,-.34,.62,1.33,1.15,'#423632',.317);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const t=i*PI/7;boulder(k,(j-1)*.85,1.42*sin(t)+.15,.931*cos(t),.48+.122*rand(),i+j,1.06)
  }
  for(let j of [-1,1]){
   lantern(k,j*.84,.559,.52)
   sweep(k,cedar,Array.from({length:15},(_,i)=>[j*.89,.08+1.29*sin(i*PI/14),.609*cos(i*PI/14)]),.061,22)
  }
  for(let z of [-.67,.67])beam(k,walnut,[-1.06,.32,z],[1.06,.32,z],.051)
  for(let i=0;i<6;i++)beam(k,bulb,[-.84+i*.3,1.22,0],[-.84+i*.3,1.27,0],.028)
 }
 if(id===9){
  p=group(p,0,.30,0);
  portal(p,3.52,.24,0,.447,.99,.372,tan,.48);
  for(let s of [-1,0,1]){
   let z=.826*s,v=s?0:1.61,H=s?1.78:.78;
   let k=group(p,3.54,v,z);
   contour(k,'#d5a36a',0,0,0,[[0,.458],[H-.2,.331],[H-.14,.421],[H,.421],[H,0]]);
   for(let j=0;j<9;j++){let a=j*tau/9;panel(k,cream,.325*sin(a),H+.067,.325*cos(a),.154,.181,.121).rotation.y=a}
   beam(k,walnut,[0,H,0],[0,H+.811,0],.019);
   for(let j=0;j<8;j++){
    const v=j*PI/4
    let q=group(k,-.369*cos(v),H-.469,.369*sin(v),v)
    contour(q,'#563c2d',0,0,0,[[-.116,.063],[.03,.063],[.114,.057],[.15,0]],9,.68)
   }
   surface(k,'#c6302a',8,1,(u,w)=>[.15*sin(u*3),H+.8-w*.279*(1-u),u*.482])
  }
 }
 if(id===10)shrub(p,1.8,0,-1.88,1.6,true)
 if(id===11){
  let q=group(p,2.84,.031,-1.65);
  beachRock(q,0,0,.96,fx);
  for(let k=0;k<3;k++)for(let j=0;j<5;j++)rock(q,(j-2)*.503,.56*k+.05,-.65+cos(j*3)*.078,.665+rand()*.173,k+j)
  const veil=new T.MeshStandardMaterial({color:0x88dbe4,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide,roughness:.13})
  const tm={value:0}
  veil.onBeforeCompile=s=>{
   s.uniforms.tide145=tm;s.fragmentShader='uniform float tide145;varying vec3 fallsPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float line=sin(65.*fallsPos.x+fallsPos.y*3.)*.22+sin(31.*fallsPos.y+13.*tide145+sin(fallsPos.x*22.)*3.)*.14;
     diffuseColor.rgb+=vec3(.32+line);diffuseColor.a+=line+.11;
   `)
   s.vertexShader='varying vec3 fallsPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfallsPos=position;')
  }
  fx.push(t=>tm.value=t%240)
  let falls=surface(q,veil,25,16,(u,v)=>[(v-.5)*1.09,1.69-1.64*u*u+.027*sin(14*v),-.24+.86*u+.036*sin(v*33)]);
  falls.userData.skip=true
  for(let j=0;j<16;j++){
   let drip=contour(q,'#d5fcff',.92*(rand()-.5),0,0,[[0,.01],[.11,.026]],5);
   drip.userData.skip=true;fx.push(t=>{let a=(1.42*t+.217*j)%1;drip.position.y=1.67-1.62*a*a;drip.position.z=-.182+.85*a})
  }
 }
 if(id===12)for(let i=0;i<h.posts.length;i++){
  let [x,z,r]=h.posts[i],y=i===1||i===2?1.91:.89;
  contour(p,'#a59a74',x,0,z,[[0,r*1.3],[.21,r*1.3],[.265,r],[y-.12,r*.9],[y-.085,r*1.46],[y,r*1.46],[y,0]],12,1,.052);
  shrub(p,x+.19,0,z,.64)
  if(i===2)panel(p,'#958061',x,2.035,.2,.499,.241,2.41)
 }
 if(id===13){
  let k=group(p,3,0,.52);
  const mountain=(t,a)=>{
   const r=(1.13-.87*t+.038*sin(t*PI*2))*(1+.065*sin(a*8)+.054*cos(a*5+t*3)+.043*sin(a*19-t*5)+.023*cos(a*33+t*7))
   return [cos(a)*r,.007+1.5*t+.043*t*sin(a*5),sin(a)*r]
  }
  surface(k,'#493934',22,104,(u,v)=>mountain(u,v*tau))
  surface(k,'#852b17',1,104,(u,v)=>{const [x,y,z]=mountain(1,v*tau);return [x*(1-.19*u),y-.104*u,z*(1-.19*u)]})
  for(let j=0;j<43;j++){
   const a=j*2.4,t=.135+(j%8)*.089,[x,y,z]=mountain(t,a)
   boulder(k,x*.98,y-.035,z*.98,.114+.06*sin(j+2),j,.91)
  }
  contour(k,'#ff9932:lit',0,1.423,0,[[0,.266],[.054,.211],[.08,0]],16);
  const ember=new T.ShaderMaterial({uniforms:{time:{value:0}},side:T.DoubleSide,vertexShader:`
    varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;uniform float time;
   void main(){float u=st.x*24.-time*2.7;float a=st.y-.5+.084*sin(u);
    float heat=1.-abs(a)*1.72+.26*cos(u+sin(24.*a+u))+.135*sin(u*2.8+5.*a);
    gl_FragColor=vec4(mix(vec3(.41,.061,.019),vec3(1.,.306,.005),smoothstep(.0,.62,heat))+vec3(.11,.51,.21)*smoothstep(.75,1.21,heat),1.);}`})
  for(let i=0;i<8;i++){
   const stripe=surface(k,ember,52,6,(u,v)=>{
    const a=i*PI/4+.099*sin(u*8+i)+.051*sin(u*21)+(v-.5)*(.073+.107*(1-u)+.04*sin(15*u+i))
    const [x,y,z]=mountain(1-u,a)
    return [x*1.019,y+.022+.012*sin(PI*v),z*1.019]
   })
   stripe.userData.skip=true
  }
  fx.push(t=>ember.uniforms.time.value=t%3600)
  pond(k,0,-.25,1,.925,fx,'lava');
  const glow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff4810,opacity:.36,side:T.DoubleSide})
  const a=surface(k,glow,10,32,(u,v)=>[(1.06+.52*u)*cos(v*tau),.022+.24*(1-u)**2,(1.06+.52*u)*sin(v*tau)])
  a.userData.skip=true;fx.push(t=>glow.opacity=.154+.056*sin(4*t))

 }
 if(id===14){
  let q=group(p,3,0,.57);
  for(let i=0;i<5;i++)contour(q,i%2?'#b94235':'#f3e5c9',0,i*.52,0,[[0,.71-i*.073],[.52,.637-i*.073]],24);
  contour(q,iron,0,2.6,0,[[0,.39],[.11,.609],[.16,.609],[.21,.39]],24);
  contour(q,bulb,0,2.78,0,[[0,.328],[.56,.328]],12);
  contour(q,iron,0,3.31,0,[[0,.49],[.066,.48],[.313,.1],[.504,0]],18);
  for(let j=0;j<12;j++){const x=.518*sin(j*tau/12),z=.518*cos(j*tau/12);beam(q,iron,[x,2.74,z],[x,3.14,z],.014)}
  for(let y of [2.77,3.14]){
   sweep(q,iron,Array.from({length:33},(_,i)=>[.518*sin(i*PI/16),y,.518*cos(i*PI/16)]),.017,40)
  }
  for(let j=0;j<6;j++){
   let v=j*PI/3+.4,r=.684-.057*j,u=group(q,-r*cos(v),.31+j*.344,r*sin(v),v)
   contour(u,'#233d46',0,0,0,[[-.136,.075],[.022,.075],[.108,.074],[.149,0]],9,.79)
   beam(u,brass,[-.041,-.141,-.089],[-.041,-.141,.089],.016)
  }
  let k=group(q,0,3.1,0);contour(k,brass,0,-.273,-.27,[[0,.101],[.027,.125],[.41,.106],[.439,.054]],14);const flare=new T.MeshBasicMaterial({color:0xffe2a2,transparent:true,opacity:.082,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  surface(k,flare,8,22,(u,v)=>[(.09+u*.48)*cos(v*tau),(.09+u*.48)*sin(v*tau),-.3-u*4.96]).userData.skip=true
  k.userData.motion=true;fx.push(t=>k.rotation.y=t*.91)
 }
 if(id===16){
  // Course itself arches across the lagoon. Rails follow its playing surface.
  for(let sign of [-1,1]){
   let pts=[];
   for(let i=0;i<=14;i++){let x=.92+i*.27,z=h.line(x)+sign*(h.width(x)+.063),y=h.floor(x,z);
    if(i%2===0)beam(p,walnut,[x,0,z],[x,y+.51,z],.054);pts.push([x,y+.49,z])
   }sweep(p,cedar,pts,.065);
   pond(p,2.82,-.3+sign*1.13,1.47,.67,fx)
  }
 }
 if(id===17){
  // Laid deck, belaying pins, ratlines and bolt ropes on both masts.
  const ship=group(p,3.06,.05,-.81);ship.rotation.x=.24;
  pond(p,3,-1.21,1.71,.74,fx);
  for(let i=0;i<6;i++)surface(ship,i%2?walnut:cedar,22,3,(u,v)=>{
   let t=tau*u,y=(i+v)/6;
   return [(1.156+.394*y)*cos(t),.15+.67*y+.21*cos(2*t),(.27+.324*y)*sin(t)*(1-.24*cos(t))]
  });
  surface(ship,cedar,32,4,(a,b)=>[1.54*cos(a*tau),.823+.21*cos(a*tau*2),(.59-.138*cos(a*tau))*sin(a*tau)*(2*b-1)])
  for(let sign of [-1,1]){
   for(let j=0;j<6;j++){
    let u=(j+1)*PI/7,x=1.413*cos(u),z=sign*(.497-.114*cos(u))*sin(u),y=.58+.21*cos(2*u)
    let ring=contour(ship,brass,x,y,z,[[0,.078],[.018,.097],[.05,.089],[.05,.069],[0,.069]],12);ring.rotation.x=PI/2*sign
    let glass=contour(ship,ink,x,y,z,[[.046,.065],[.047,0]],12);glass.rotation.x=PI/2*sign
   }
  }
  for(let j of [-1,1]){
   const x=j*.576;
   surface(ship,'#ddd2ae',11,8,(a,b)=>[x+(a-.5)*.87,1.458-.58*b+.08*sin(a*PI)*b,.174*sin(PI*b)*sin(a*PI)+.07*b]);
   surface(ship,'#b03e32',9,1,(a,b)=>[x+.46*a,1.97+j*.38-.16*b*(1-a),.059*sin(7*a)]);
   beam(ship,walnut,[x,.55,0],[x,2+j*.38,0],.063,.034);beam(ship,cedar,[x-.45,1.47,0],[x+.45,1.47,0],.031);
   sweep(ship,walnut,[[x-.6,.86,0],[x,2+j*.38,0],[x+.61,.89,0]],.012)
  }
 }

}
