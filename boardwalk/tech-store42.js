import * as T from './three.js?v=18a1fb25';
import {signTexture,printLayer} from './sign-resolution.js';
import {tech42,techFixtures42} from './tech-layout42.js';
import {gadget42} from './tech-art42.js';
import {displayLight26} from './showroom26.js';
import {lettering19} from './retail-floor19.js';

const X=tech42.x,a=tech42.half,ink='paint:#0b1a31',slate='metal:#3f5175',
 pearl='paint:#c8e8f4',black='rubber:#141c30',petrol='paint:#123653',steel='metal:#8da7c3',
 cyan='glow:#1de9ff',ice='glow:#acffff',pink='glow:#ff68f4';
const sides=[-1,1],pi=Math.PI;
// The lightbox shares its enamel texture between the facade and checkout.
function marquee(scene,signal,inside){
 const c=document.createElement('canvas');c.width=1536;c.height=384;
 const g=c.getContext('2d'),fill=g.createLinearGradient(0,0,1440,320);
 fill.addColorStop(0,'#201839');fill.addColorStop(.32,'#122d47');fill.addColorStop(1,'#11152e');
 g.fillStyle=fill;g.fillRect(0,0,c.width,c.height);
 g.lineWidth=4;g.strokeStyle='#334769';
 for(let i=-2;i<10;i++){
  g.beginPath();g.moveTo(i*230,0);g.lineTo(i*230+172,384);g.stroke();
 }
 // Paired circuit traces, machined corner bolts and recessed lightning badge.
 for(const s of sides){
  g.save();g.translate(768,192);g.scale(s,1);
  for(const k of sides){
   g.fillStyle='#536988';g.beginPath();g.arc(724,148*k,7,0,pi*2);g.fill();
  }
  for(let i=0;i<3;i++){
   const z=94+i*27;g.strokeStyle=i===1?'#6dfafc':'#4491bc';
   g.beginPath();g.moveTo(768,z-100);g.lineTo(658-i*29,z-100);g.lineTo(547-i*29,z+7);g.lineTo(462-i*41,z+7);g.stroke();
   g.beginPath();g.arc(456-i*41,z+7,7,0,pi*2);g.stroke()
  }
  g.restore()
 }
 g.shadowColor='#19eafa';g.shadowBlur=22;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#aaffff';
 g.font='900 178px sans-serif';
 g.fillText('TYDE TECH',822,151,1000);g.fillText('TYDE TECH',822,151,1000);
 g.fillStyle='#e8ffff';g.fill(new Path2D('M241 66H316L249 141H297L181 254L213 174H160Z'));
 g.shadowColor='#b041df';g.shadowBlur=10;g.font='bold 52px sans-serif';
 g.fillText('GADGETS   /   TOYS   /   RIDES',768,287,803);
 const tex=signTexture(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;
 const material=printLayer(new T.MeshBasicMaterial({map:tex,toneMapped:false})),quad=new T.PlaneGeometry(4,1);
 const signs=[];
 for(const [parent,scale,y,z] of [[scene,2.74,5.815,-27.893],[inside,1.48,3.02,-44.075]]){
  const label=new T.Mesh(quad,material);label.name='Tyde Tech • marquee';
  label.scale.setScalar(scale);label.position.set(X,y,z);parent.add(label);signs.push(label)
 }
 signal.addEventListener('abort',()=>{for(const sign of signs)sign.removeFromParent();quad.dispose();material.dispose();tex.dispose()},{once:true})
}
function exterior(kit){
 const b=kit.build('Tyde Tech',X),{box,tube,torus}=b;
 // Recessed glass storefront and three wraparound edge lights.
 box(0,2.419,-44.47,12.72,4.89,.195,ink);
 box(0,6.213,-36.47,12.81,2.822,16.12,ink);
 box(0,-.052,-36.5,12.719,.114,16.15,slate);
 box(0,5.824,-28.281,12.803,4.071,.742,ink);
 for(const y of [3.79,4.241,7.452]){
  box(0,y,-28.099,12.93,.252,1.26,slate);
  box(0,y,-27.457,12.933,.103,.05,y===4.241?pink:cyan)
 }
 for(const s of sides){
  const x=s*a;
  box(x,2.417,-36.551,.247,4.829,16.119,ink);
  box(x,5.782,-28.076,.286,3.233,.467,slate);
  for(let i=0;i<14;i++)box(s*6.435,5.82,-29.504-i*1.084,.15,3.01,.089,slate);
  for(const y of [3.79,4.241,7.452]){
   box(s*6.353,y,-36.08,.242,.252,16.948,slate);
   box(s*6.479,y,-35.983,.049,.108,17.074,y===4.241?pink:cyan)
  }
  for(const x of [1.841,6.075]){
   box(s*x,1.793,-28.474,.164,3.586,.342,ink);
   box(s*x,1.83,-28.291,.074,3.313,.029,cyan)
  }
  for(let i=0;i<3;i++)box(s*(5.68+.197*i),5.82,-27.809,.075,2.613-.273*i,.1,i===0?cyan:slate);
  box(s*3.988,.187,-28.493,4.29,.378,.392,ink);
  box(s*3.988,.374,-28.29,4.29,.059,.061,cyan);
  box(s*3.87,1.832,-28.485,.071,3.54,.095,slate);
  box(s*6.302,1.78,-28.495,.333,3.617,.467,slate);
  for(let i=0;i<11;i++)box(s*6.316,.391+i*.28,-28.25,.252,.101,.041,i%4?ink:pink);
  // Roof photovoltaic banks, housings, fins and antenna.
  for(const z of [-31.5,-36.026]){
   box(s*2.972,7.789,z,4.52,.253,3.692,steel);
   box(s*2.972,7.93,z,4.417,.061,3.558,petrol);
   for(let j=-4;j<5;j++)box(s*2.972+j*.488,7.968,z,.025,.022,3.582,steel);
   for(let j=-3;j<4;j++)box(s*2.972,7.968,z+j*.498,4.398,.022,.023,steel)
  }
  box(s*4.221,8.01,-41.34,2.507,.833,2.48,slate);
  tube(s*4.221,8.397,-41.34,s*4.221,8.511,-41.34,.947,.947,black,24);
  torus(s*4.221,8.538,-41.34,.93,.04,steel,pi*.5,0,0,24);
  for(let i=-4;i<5;i++)box(s*4.221,8.533,-41.34+i*.179,Math.sqrt(.93**2-(i*.179)**2)*2,.047,.062,steel);
  tube(s*5.584,7.541,-39.1,s*5.584,10.111,-39.1,.063,.033,steel);
  for(const y of [8.028,8.895,9.682,10.106])box(s*5.584,y,-39.1,.355,.102,.172,y>10?pink:slate)
 }
 return b.finish()
}
// Polished smoked tile. Reflect the fixed ceiling strips analytically, so the
// shop never needs a mirror render target or a second camera.
function floor42(parent,signal){
 const geometry=new T.PlaneGeometry(12.53,15.93),mat=new T.ShaderMaterial({
 vertexShader:`varying vec3 p;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`varying vec3 p;
 void main(){
  vec2 t=p.xz-vec2(${X.toFixed(1)},-36.5);
  vec2 edge=abs(fract(t+.5)-.5);
  vec2 seam=1.-smoothstep(vec2(.001),.009+fwidth(t),edge);
  vec3 d=cameraPosition-p;
  vec2 r=t-d.xz*4.63/max(.05,d.y);
  vec3 c=vec3(.08,.116,.181)*(1.-.58*max(seam.x,seam.y));
  float dx=min(abs(abs(r.x)-1.598),abs(abs(r.x)-4.184));
  vec3 lamp=mix(vec3(.92,.184,.63),vec3(.08,.84,1.),smoothstep(-.03,.03,r.x));
  c+=.27*lamp*exp(-dx*6.)*(1.-smoothstep(7.4,7.95,abs(r.y)));
  c+=.21*vec3(.14,.79,1.)*exp(-abs(abs(t.x)-1.13)*5.);
  float shadow=length(max(vec2(0.),abs(vec2(abs(t.x)-2.09,t.y-.98))-vec2(.7,1.57)));
  c*=.37+.63*smoothstep(0.,.54,shadow);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`});
 const floor=new T.Mesh(geometry,mat);floor.rotation.x=-pi/2;floor.position.set(X,.011,-36.5);
 parent.add(floor);signal.addEventListener('abort',()=>{geometry.dispose();mat.dispose()},{once:true})
}
// Shaped anodized pedestal and precision milled worktop. Rings have a
// chamfer at both rims and a softened corner radius in plan view.
function pedestal42(b,x,z,w,d,base,h,r,mat,edge){
 const n=7,N=n*4;
 function point(j,y,inset){
  const corner=Math.floor(j/n)%4,angle=(corner+j%n/(n-1))*pi/2;
  return [x+Math.sign(Math.cos((corner+.5)*pi/2))*(w*.5-r)+(r-inset)*Math.cos(angle),y,
   z+Math.sign(Math.sin((corner+.5)*pi/2))*(d*.5-r)+(r-inset)*Math.sin(angle)]
 }
 const t=Math.min(.023,h*.26);
 for(let j=0;j<N;j++){
  const pt=(a,y,l)=>point(j+a,base+y,l);
  for(const [y,Y,i,I,m] of [[0,t,t,0,edge],[t,h-t,0,0,mat],[h-t,h,0,t,edge]]){
   b.quad(pt(0,y,i),pt(0,Y,I),pt(1,Y,I),pt(1,y,i),m)
  }
  b.tri([x,base+h,z],pt(1,h,t),pt(0,h,t),mat)
 }
}
function fixtures42(b,sign){
 const {box,tube,torus}=b;
 b.caster(false);
 for(const s of sides){
  const beam=s>0?cyan:pink;
  for(const x of [1.598,4.184]){
   box(s*x,4.742,-36.5,.41,.108,15.54,slate);
   box(s*x,4.643,-36.5,.207,.12,15.46,beam);
   box(s*x,4.584,-36.5,.059,.034,15.42,ice)
  }
  for(const z of [-30.84,-34.45,-38.06,-41.67]){
   box(s*3.02,4.561,z,5.716,.059,.063,ice);
   box(s*6.171,2.317,z,.087,4.51,.076,beam)
  }
  for(const bay of [-32.1,-37.5]){
   // Frosted pendant rings suspended over each backlit product display.
   const x=s*4.022;
   tube(x,3.803,bay,x,4.657,bay,.016,.016,steel,12);
   tube(x,3.69,bay,x,3.894,bay,.238,.068,slate,24);
   tube(x,3.667,bay,x,3.706,bay,.219,.232,ice,24);
   torus(x,3.695,bay,.238,.021,steel,pi/2,0,0,24)
  }
  for(const z of [-31.37,-39.81]){
   torus(0,s<0?4.242:4.068,z,s<0?.969:.778,.046,s<0?ice:cyan,pi/2,0,0,36);
   for(let i=0;i<3;i++){
    const x=(s<0?.969:.778)*Math.cos(i*2.094),k=z+(s<0?.969:.778)*Math.sin(i*2.094);
    tube(x,s<0?4.242:4.068,k,x,4.8,k,.015,.015,steel)
   }
  }
  box(s*1.13,.021,-36.5,.029,.011,14.43,cyan);
  for(let i=0;i<14;i++)box(s*1.261,.021,-29.55-i,.148,.011,.04,steel);
  for(let i=0;i<13;i++){
   const x=s*(3.369+i*.217);
   box(x,2.469,-44.316,.087,4.58,.1,slate);
   box(x,2.372,-44.225,.06,.687+2.41*(.5+.5*Math.cos(11*i)),.079,i%3===0?ice:beam)
  }
 }
 box(0,3.028,-44.244,6.268,1.843,.246,slate);
 for(const y of [2.168,3.891])box(0,y,-44.088,6.275,.061,.048,cyan);
 const mounts=[];
 for(const {dx:x,z,w,d,h,section,keys} of techFixtures42){
  const checkout=section==='All',side=Math.abs(x)>4,s=Math.sign(x),accent=section==='Play'?pink:cyan,
   bg='#101c38',fg=section==='Play'?'#ffa4ff':'#74ffff';
  const top=side?.572:1.081;
  pedestal42(b,x,z,w-.131,d-.117,.016,.159,.132,black,steel);
  pedestal42(b,x,z,w-.085,d-.094,.175,.044,.134,accent,accent);
  pedestal42(b,x,z,w-.079,d-.081,.219,top-.317,.167,slate,steel);
  pedestal42(b,x,z,w,d,top-.098,.098,.172,pearl,steel);
  if(!side){
   for(const k of sides){
    const edge=x+k*(w/2-.032);
    for(let n=0;n<18;n++)box(edge,.61,z+(n-8.5)*(d-.529)/18,.023,.631,.052,ink);
    for(const height of [.286,.949])box(edge,height,z,.039,.018,d-.446,steel)
   }
  }
  if(checkout){
   for(let i=-15;i<=15;i++)box(i*.138,.572,z+.564,.043,.644,.038,ink);
   box(0,.587,z+.598,2.59,.459,.088,ink);
   sign('CHECKOUT',0,.59,z+.65,2.45,.404,bg,fg);
   for(const s of sides){
    box(s*1.386,1.359,z,.098,.514,.164,steel);
    box(s*1.386,1.615,z,.946,.573,.068,black,-.119);
    box(s*1.386,1.624,z+.056,.881,.499,.042,petrol,-.119);
    for(let i=0;i<3;i++)box(s*1.386-.127*i,1.75-.089*i,z+.109,.681-.23*i,.036,.035,i===0?ice:cyan,-.119);
    box(s*1.386,1.121,z+.287,.491,.066,.192,black)
   }
   continue
  }
  if(side){
   for(const t of sides){
    const end=z+t*(d/2+.014);
    for(const u of sides)box(x+u*.54,1.59,end,.038,2.432,.03,accent);
    for(let j=0;j<5;j++)box(x,1.33+.111*j,end,.779-.097*j,.04,.037,j===0?ice:steel);
   }
   const front=x-s*(w/2+.003);
   box(x+.535*s,(h+top)/2,z,.201,h-top,d-.05,petrol);
   // Stainless mounting rails, concealed fasteners and recessed shelf lights.
   for(const k of sides)for(const y of [.783,2.619]){
    const u=z+k*(d/2-.224);
    tube(x+.409*s,y,u,x+.355*s,y,u,.057,.057,steel,14);
    box(x+.321*s,y,u,.014,.012,.061,black)
   }
   box(x,h-.207,z,w,.414,d,ink);
   sign(section.toUpperCase(),front,2.98,z,d-.113,.375,bg,fg,-s*pi/2);
   for(const t of sides){
    box(x,1.679,z+t*(d/2-.048),w,2.2,.098,slate);
    box(front,1.666,z+t*(d/2-.051),.03,2.194,.056,accent);
    box(x,2.742,z+t*(d/2-.068),w,.06,.054,ice)
   }
   for(let i=0;i<16;i++)box(x+.406*s,1.659,z+(i-7.5)*d/17,.046,2.137,.034,slate);
   for(const y of [.269,2.729])box(front,y,z,.024,.046,d,accent)
  }else{
   for(const t of sides){
    box(x,.689,z+t*d/2,w-.166,.356,.044,ink);
    sign(section.toUpperCase(),x,.69,z+t*(d/2+.027),w-.194,.294,bg,fg,t>0?0:pi)
   }
   for(const u of sides)box(x+u*(w/2-.049),1.038,z,.063,.051,d-.284,accent)
  }
  keys.forEach((key,i)=>{
   const center=z+d*((keys.length-1)/2-i)/keys.length;
   const tall=key==='pulse-saber'||key==='glow-wand',bike=key==='volt-bike',board=key==='tydal-sovereign';
   if(side){
    const r=bike?1.761:.777;
    torus(x+.371*s,1.636,center,Math.min(r,.887),.046,accent,0,pi/2,0,32);
    box(x-.096*s,.642,center,.89,.134,r*1.64,black);
    box(x-.528*s,.64,center,.045,.034,r*1.52,ice);
    if(!bike){
     const catchY=tall?.761:1.231;
     tube(x+.326*s,.721,center,x+.326*s,catchY,center,.035,.035,steel,14);
     tube(x+.349*s,catchY,center,x-.158*s,catchY,center,.033,.033,steel,14);
     tube(x-.153*s,catchY,center,x-.153*s,catchY+.08,center,.047,.054,black,14)
    }
   }else{
    tube(x,top,center,x,top+.065,center,.523,.507,black,32);
    torus(x,top+.066,center,.494,.014,accent,pi/2,0,0,36)
   }
   mounts.push({key,x:X+x-(side?s*.139:0),z:center,
    base:side?(bike?.718:tall?.752:1.071):1.164,
    max:tall||board?1.756:bike?2.873:side?1.157:section==='Play'?1.008:.631,
    tilt:tall?-.36:side||section==='Play'?0:-.24,
    roll:board?1.254:0,yaw:side?(bike?0:s*.29):section==='Play'?-.52:pi+.225})
  })
 }
 return mounts
}
// Install one real product on each stand. Load only visible, in-range stands.
// Preserve the authored materials, one-time assembly, and the moving impeller.
function merchandise(parent,mounts,cam){
 const c=new T.Vector3(),p=new T.Vector3(),size=new T.Vector3();
 const bike={x:0,y:0,z:0,yaw:pi,roll:0,crank:0};
 const mobile=matchMedia('(pointer:coarse)').matches;
 let spin=0;
 function mount(item){
  const {key,x,z,max,tilt,roll,yaw,base}=item;
  const group=gadget42(key);
  group.rotation.set(tilt,yaw,roll);
  const bounds=new T.Box3().setFromObject(group);bounds.getSize(size);bounds.getCenter(p);
  const k=max/Math.max(.01,size.x,size.y,size.z);
  group.scale.setScalar(k);group.position.set(x-p.x*k,base-bounds.min.y*k,z-p.z*k);
  parent.add(group);item.group=group
 }
 function update(dt,eye){
  spin+=dt*2.74;
  const P=cam?.projectionMatrix.elements;
  for(const item of mounts){
   const {x,z,max,base,key}=item;
   c.set(x,base+max*.42,z);
   const range=(mobile?11:15)+max*3.5+(item.group?.visible?2:0);
   let shown=c.distanceToSquared(eye)<range*range;
   if(shown&&P){
    c.applyMatrix4(cam.matrixWorldInverse);
    const extent=max+.65;
    shown=c.z<extent&&Math.abs(c.x)<extent+(extent-c.z)/P[0]&&Math.abs(c.y)<extent+(extent-c.z)/P[5]
   }
   if(shown&&!item.group)mount(item);
   const g=item.group;
   if(!g)continue;
   g.visible=shown;
   if(shown&&g.turnFan42)g.turnFan42(spin);
   if(shown&&key==='volt-bike'&&g.animate42){
    bike.roll=-spin*.35;bike.crank=bike.roll*.42;g.animate42(bike)
   }
  }
 }
 return {update,dispose(){for(const f of mounts)f.group?.dispose42()}}
}
export function techStore42({scene,signal,others,m,cam},glaze){
 const kit=scene[Symbol.for('boardwalk.shoreKit')];
 const shell=exterior(kit),interior=new T.Group(),leaves=[];
 interior.name='Tyde Tech • interior';scene.add(interior);
 displayLight26(shell,signal,false,tech42.name);marquee(scene,signal,interior);floor42(interior,signal);
 const c=kit.build('Tyde Tech • displays',X),{sign,finish}=lettering19(interior,signal,X,false,512);
 const mounts=fixtures42(c,sign),racks=c.finish();interior.add(racks);finish();
 displayLight26(racks,signal,false,tech42.name);
 for(const s of sides){
  glaze(scene,X+s*3.997,1.965,-28.52,4.138,3.144);
  const b=kit.build('Tyde Tech • sliding door',X+s*.887,0,-28.426);
  b.caster(false);
  for(const k of sides)b.box(k*.848,1.746,0,.052,3.492,.074,slate);
  for(const y of [.05,1.18,3.438])b.box(0,y,0,1.735,.076,.083,y===1.18?cyan:slate);
  b.box(-s*.786,1.475,.087,.041,.744,.061,ice);
  const door=b.finish();glaze(door,0,1.764,0,1.726,3.41);leaves.push(door)
 }
 const close=p=>p&&Math.abs(p.x-X)<2.37&&Math.abs(p.z+28.5)<2.16&&(p.y??0)<3.4;
 let opened=0;
 const samples=merchandise(interior,mounts,cam);
 signal.addEventListener('abort',()=>{samples.dispose();interior.removeFromParent();shell.removeFromParent();for(const leaf of leaves)leaf.removeFromParent()},{once:true});
 return dt=>{
  const eye=cam?.position||m,gap=Math.abs(eye.x-X);
  const near=(eye.z> -28.63||gap<a)&&Math.hypot(gap,eye.z+28.5)<(interior.visible?35:30);
  interior.visible=near||Math.abs(m.x-X)<a&&m.z< -27.2||!!cam?.userData.telescope518&&eye.z> -28.63;
  if(interior.visible)samples.update(dt,eye);
  let open=close(m);
  if(!open)for(const actor of others.values())if(close(actor.position)){open=true;break}
  if(!open&&!opened)return;
  opened+=(Number(open)-opened)*(1-Math.exp(-dt*(open?19:6)));
  if(!open&&opened<.001)opened=0;
  leaves.forEach((leaf,i)=>leaf.position.x=X+(i?1:-1)*(.887+opened*1.793))
 }
}
