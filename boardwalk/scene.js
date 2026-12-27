import {avenue} from './esplanade.js?v=2612271115';
import {metalType} from './metal-type.js?v=7f56554600';
import {moveFleet} from './voyage5163.js?v=2612271115';
import {lightPier} from './lanterns.js?v=2612271115';
import {lift517,pierGate} from './land.js?v=2612271115';
import {batch} from './tackle.js?v=2612271115';
import {upgradeCoast} from './architecture.js?v=2612271115';
import {centerZ} from './dock.js?v=7f56554600';
import * as T from './three.js?v=18a1fb25';
// A fluted iron pair sits directly over the tapered handrails. The enamel
// arch is built at its actual span so the raised letters keep their proportions.
function entrance(scene){
 const {x:r,z,sill}=pierGate,deck=2+lift517(z),group=new T.Group(),frame=batch();
 group.position.z=z;group.name='Boardwalk • gateway';scene.add(group);
 const ink=0x092942,steel=0x165978,edge=0x318ba1,brass=0xeeb35d,shadow=0x9f5c27;
 for(const side of [-1,1]){
  const x=r*side;
  const band=(y,w,h,color)=>frame.box(x,y,0,w,h,w,color);
  // The plinth wraps around the deck fascia down to the joist.
  band(deck-.16,.55,.42,ink);band(deck+.24,.50,.55,steel);
  band(deck+.055,.576,.09,brass);band(deck+.47,.57,.082,ink);band(deck+.55,.475,.08,brass);
  band((deck+sill)/2,.39,sill-deck,steel);
  for(const k of [-1,1]){
   frame.box(x,(deck+sill)/2,k*.197,.232,sill-deck-1.35,.029,ink);
   frame.box(x,(deck+sill)/2,k*.218,.054,sill-deck-1.48,.021,edge);
   frame.box(x+k*.196,(deck+sill)/2,0,.024,sill-deck-1.35,.252,ink)
  }
  band(sill-.39,.44,.089,brass);band(sill-.203,.505,.261,steel);
  band(sill-.068,.60,.106,brass);
  // An arced knee on each end of the lintel.
  for(let j=0;j<10;j++){
   const pt=(i,h,a)=>[side*(r-.16-1.23*(1-Math.cos(i*Math.PI/20))),sill-1.35+1.28*Math.sin(i*Math.PI/20)+h,a];
   for(const k of [-1,1]){
    frame.panel(pt(j,0,k*.119),pt(j,.154,k*.119),pt(j+1,.154,k*.119),pt(j+1,0,k*.119),steel);
    frame.panel(pt(j,.018,k*.122),pt(j,.066,k*.122),pt(j+1,.066,k*.122),pt(j+1,.018,k*.122),brass)
   }
   for(const h of [0,.154])frame.panel(pt(j,h,-.119),pt(j,h,.119),pt(j+1,h,.119),pt(j+1,h,-.119),ink)
  }
 }
 frame.box(0,sill,0,2*r+.63,.168,.65,ink);
 frame.box(0,sill+.088,0,2*r+.55,.06,.58,brass);
 const span=r+.17,curve=x=>sill+1.383+.953*(1-(x/span)**2);
 // Closed arch with a raised stepped cap, seen from both ends.
 for(let j=0;j<36;j++){
  const a=span*(j/18-1),b=span*((j+1)/18-1);
  for(const k of [-1,1]){
   function stripe(y,Y,z){
    frame.panel([a,curve(a)+y,k*z],[b,curve(b)+y,k*z],[b,curve(b)+Y,k*z],[a,curve(a)+Y,k*z],y===0?steel:brass)
   }
   frame.panel([a,sill,k*.222],[b,sill,k*.222],[b,curve(b),k*.222],[a,curve(a),k*.222],ink);
   stripe(0,.127,.264);stripe(.083,.127,.27);stripe(-.079,-.043,.228)
  }
  for(const [h,d,c] of [[.127,.27,steel],[0,.264,shadow]]){
   frame.panel([a,curve(a)+h,-d],[b,curve(b)+h,-d],[b,curve(b)+h,d],[a,curve(a)+h,d],c)
  }
 }
 for(const s of [-1,1]){
  const x=s*span;
  frame.box(x,(curve(x)+sill)/2+.066,0,.15,curve(x)-sill+.13,.54,steel);
  frame.box(x,sill+.774,0,.034,1.314,.564,brass)
 }
 const iron=frame.mesh(group);iron.name='Boardwalk • rail piers';iron.castShadow=true;
 for(const side of [-1,1]){
  const face=new T.Group(),type=batch();group.add(face);
  face.position.set(0,sill,.225*side);face.rotation.y=side===1?0:Math.PI;
  // Gold and teal compass roses at each end of the arch.
  for(const k of [-1,1]){
   const x=k*(r-.315),y=.785;
   type.tube(x,y,0,x,y,.053,.257,.257,0xd79641,24);
   type.tube(x,y,.053,x,y,.061,.219,.219,0x133a53,24);
   for(let j=0;j<8;j++){
    const p=(a,h,z)=>[x+h*Math.sin(a*Math.PI/4),y+h*Math.cos(a*Math.PI/4),z];
    const tip=p(j,j%2?.18:.326,.072);
    type.tri(p(j-.5,.087,.073),tip,p(j,0,.108),j%2?0x27858b:0xd8933f);
    type.tri(p(j+.5,.087,.073),tip,p(j,0,.108),j%2?0x8aebe3:0xffedab)
   }
   // Tapered gold rules follow the line of the brand name.
   for(const h of [1.64,1.733]){
    type.tri([k*1.71,h-.021,.02],[k*1.71,h+.021,.02],[k*(h>1.7?2.93:3.26),h,.02],0xf6c373)
   }
  }
  metalType(type,'TYDRATION',0,1.699,.006,3.019,.231,.054,.397,true);
  metalType(type,'BOARDWALK',0,.811,.006,7.68,.851,.098,.123,false);
  type.mesh(face,true).name='Boardwalk • relief sign'
 }
}
export async function coast(scene,renderer,signal){
 const resp=await fetch(new URL('coast.bin',import.meta.url),{signal});
 if(!resp.ok)throw Error('Scenery unavailable');
 const bytes=await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 signal.throwIfAborted();
 const [n,m]=new Uint32Array(bytes,0,2);
 if(!n||!m||bytes.byteLength!==8+n*12+m*4)throw Error('Incomplete scenery');
 const pos=new Int16Array(bytes,8,n*3),colors=new Uint8Array(bytes,8+n*9,n*3);
 const xyz=new Float32Array(n*3),c=new Float32Array(n*3);
 for(let i=0;i<c.length;i++){xyz[i]=pos[i]/128;c[i]=Math.pow(colors[i]/255,2.2)}
 const normals=new Int8Array(bytes,8+n*6,n*3);
 const oldCoast=upgradeCoast(xyz,c,normals,new Uint32Array(bytes,8+n*12,m));
 const triangles=avenue(scene,lightPier(scene,xyz,oldCoast));
 moveFleet(xyz,c,normals,triangles,scene);
 // The sea is transparent. Carry the timber piles down through the sloping sand.
 const seabed=z=>-Math.min(9,Math.max(0,(z-33.09)*.39))-.035;
 for(let i=0;i<xyz.length;i+=3){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
  if(z>35&&Math.abs(x)<17&&(y===0||Math.abs(y+.23)<.001))xyz[i+1]=seabed(z)-.15;
  if(y<0&&y>-.014&&z===34)xyz[i+2]=33.1
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
 geo.setAttribute('color',new T.BufferAttribute(c,3));
 geo.setIndex(new T.BufferAttribute(triangles,1));
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 loc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position;');
  s.fragmentShader='varying vec3 loc;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if (loc.y<.012 && loc.z> -6.0){
    vec3 p3=fract(floor(loc.xzx*38.)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    float grain=fract((p3.x+p3.y)*p3.z);
    float pixel=max(fwidth(loc.x),fwidth(loc.z));
    diffuseColor.rgb *= (.99+(grain-.5)*.10*(1.-smoothstep(.008,.04,pixel)))*(1.-.27*smoothstep(29.5,34.,loc.z));
  }
  float pierRise=abs(loc.x)<=5.01?1.15*clamp(min((loc.z-1.)/7.,(39.-loc.z)/7.),0.,1.):0.;
  if (abs(loc.y-2.)<.012 && loc.z>=44. && dot(loc.xz-vec2(0.,${centerZ}.),loc.xz-vec2(0.,${centerZ}.))<224.95){
    // Long staggered timber boards. Filter the seams and timber grain as
    // their projected width shrinks to avoid flicker in the distance.
    float row=floor(loc.z*3.);
    float u=loc.x*.23+.621*row;
    vec2 f=fract(vec2(u,loc.z*3.));
    vec2 edge=min(f,1.-f)*vec2(4.348,.3333);
    vec2 px=max(fwidth(loc.xz),vec2(.001));
    vec2 joint=1.-smoothstep(vec2(.001),vec2(.0065)+px,edge);
    joint*=min(vec2(1.),.010/px);
    vec3 key=fract(vec3(row,floor(u),row+floor(u))*.1031);
    key+=dot(key,key.yzx+33.33);
    float tone=fract((key.x+key.y)*key.z);
    float flow=f.y*.82+sin(loc.x*2.4+row)*.027;
    float grain=sin(flow*31.+tone*5.+2.*sin(loc.x*1.3+flow*9.))*.029
                 +sin(flow*114.+tone*53.+sin(loc.x*3.8+tone*4.))*.017;
    diffuseColor.rgb*=vec3(1.04,.99,.94)*(.88+tone*.19+grain*(1.-smoothstep(.005,.03,px.y))-.42*max(joint.x,joint.y));
  }else if(abs(loc.x)<=5.01 && loc.z>=-1. && loc.z<44. && abs(loc.y-2.-pierRise)<.044){
    // Keep plank joints aligned with the .8 m mesh courses. Vary grain across each half-board.
    float across=(loc.z+.98)*2.5;
    float row=floor(across);
    float u=loc.x*.225+row*.618;
    vec2 f=fract(vec2(u,across)), px=max(fwidth(loc.xz),vec2(.0001));
    vec2 edge=min(f,1.-f)*vec2(4.444,.4);
    vec2 seams=(1.-smoothstep(vec2(.001),vec2(.009)+px,edge))*min(vec2(1.),.012/px);
    float tone=fract(sin(dot(vec2(row,floor(u)),vec2(15.13,37.76)))*1371.54);
    float grain=f.y*62.+sin(loc.x*2.3+row)*.95+sin(f.y*28.+loc.x)*.72;
    float flow=(sin(grain)*.033+sin(grain*2.1+tone*8.)*.022)*(1.-smoothstep(.004,.028,px.y));
    diffuseColor.rgb*=vec3(1.04,.99,.94)*(.88+.18*tone+flow-.47*max(seams.x,seams.y));
  }else if(abs(loc.y-2.)<.012){
    vec2 g=loc.z< -1.?loc.xz:loc.zx;
    diffuseColor.rgb*=vec3(1.05,.98,.96);
    float b=fract(g.x*3.);
    float px=max(fwidth(g.x),.0001);
    float seam=(1.-smoothstep(0.,.014+px*3.,min(b,1.-b)))*min(1.,.009/px);
    float shade=.048*sin(floor(g.x*3.)*231.7)*(1.-smoothstep(.07,.25,px));
    float grain=.023*sin(g.x*180.+3.*sin(g.y*3.))*(1.-smoothstep(.008,.023,px));
    diffuseColor.rgb*=.96-.19*seam+shade+grain;
  }`);
 };
 // Split the static coast by triangle centroid. Shared vertex buffers, one index
 // range and an exact enclosing sphere per cell. Long ground faces stay separate.
 const cells=new Map(),index=geo.index.array;
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,d=index[i+2]*3;
  const x0=Math.min(xyz[a],xyz[b],xyz[d]), x1=Math.max(xyz[a],xyz[b],xyz[d]);
  const z0=Math.min(xyz[a+2],xyz[b+2],xyz[d+2]), z1=Math.max(xyz[a+2],xyz[b+2],xyz[d+2]);
  const y0=Math.min(xyz[a+1],xyz[b+1],xyz[d+1]), y1=Math.max(xyz[a+1],xyz[b+1],xyz[d+1]);
  const cell=(x1-x0>18||z1-z0>18)?-1:(32+Math.floor((x0+x1)/32))*64+32+Math.floor((z0+z1)/32);
  let group=cells.get(cell);
  if(!group){group={indices:[],lo:new T.Vector3(x0,y0,z0),hi:new T.Vector3(x1,y1,z1)};cells.set(cell,group)}
  const {lo,hi,indices}=group;
  lo.x=Math.min(lo.x,x0);lo.y=Math.min(lo.y,y0);lo.z=Math.min(lo.z,z0);
  hi.x=Math.max(hi.x,x1);hi.y=Math.max(hi.y,y1);hi.z=Math.max(hi.z,z1);
  indices.push(index[i],index[i+1],index[i+2]);
 }
 geo.computeBoundingSphere();
 let start=0;
 for(const {indices,lo,hi} of cells.values()){
  index.set(indices,start);
  const tile=new T.BufferGeometry();
  for(const key in geo.attributes)tile.setAttribute(key,geo.attributes[key]);
  tile.setIndex(geo.index);tile.setDrawRange(start,indices.length);start+=indices.length;
  tile.boundingSphere=geo.boundingSphere.clone();
  tile.boundingSphere.center.addVectors(lo,hi).multiplyScalar(.5);
  tile.boundingSphere.radius=.5*lo.distanceTo(hi)+.02;
  const land=new T.Mesh(tile,mat);land.castShadow=land.receiveShadow=true;scene.add(land);
 }
 const light=new T.DirectionalLight(0xffca98,2.22);
 light.position.set(-51,58,76);light.target.position.set(0,0,7);
 light.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 Object.assign(light.shadow.camera,{left:-89,right:89,top:82,bottom:-82,near:1,far:215});
 light.shadow.camera.updateProjectionMatrix(); light.shadow.mapSize.set(2048,2048);light.shadow.bias=-.00032;light.shadow.normalBias=.087;
 scene.add(light,light.target,new T.HemisphereLight(0xfff3ff,0xffccbd,1.60));
 scene.fog=new T.FogExp2(0xffd7bf,.0088);
 entrance(scene);
 const uniform={time:{value:0},lightMode:{value:false}};
 const vert=`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 const sky=new T.Mesh(new T.SphereGeometry(240,32,16),new T.ShaderMaterial({
 uniforms:uniform,side:T.BackSide,depthWrite:false,vertexShader:vert,fragmentShader:`
 uniform bool lightMode;
 varying vec3 wp;
 float rng(vec2 a){return fract(sin(dot(a,vec2(15.91,81.16)))*15171.);}
 float clouds(vec2 p){
  vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
  return mix(mix(rng(i),rng(i+vec2(1,0)),q.x),mix(rng(i+vec2(0,1)),rng(i+1.),q.x),q.y);
 }
 void main(){
 vec3 d=normalize(wp-cameraPosition);float h=max(0.,d.y);
 vec3 col=mix(vec3(1.,.85,.69),vec3(.99,.66,.60),smoothstep(0.,.13,h));
 col=mix(col,vec3(.47,.62,.86),smoothstep(.1,.34,h));
 col=mix(col,vec3(.11,.28,.56),smoothstep(.32,.75,h));
 vec2 q=d.xz/max(.06,d.y)*.88;
 float band=clouds(q)*.58+clouds(q*2.6)*.27;
 if(lightMode)band+=.085;
 else band+=clouds(q*6.)*.12+clouds(14.*q)*.05;
 float e=smoothstep(.025,.14,h)*smoothstep(.48,.82,band);
 col=mix(col,mix(vec3(1.,.85,.70),vec3(1.,.74,.77),smoothstep(.15,.4,h)),e*.83);
 float r=distance(d,normalize(vec3(-.49,.099,.865)));
 col+=vec3(.46,.24,.085)*exp(-4.8*r)+vec3(.65,.51,.3)*exp(-16.*r);
 col=mix(col,vec3(1.,1.,.9),1.-smoothstep(.043,.045,r));
 gl_FragColor=vec4(col,1.);}`}));
 sky.renderOrder=100;scene.add(sky);
 // A fine grid where swimmers are, with longer intervals out to the skyline.
 const waterGrid=new T.PlaneGeometry(620,290,192,116),grid=waterGrid.attributes.position;
 for(let i=0;i<grid.count;i++){
  const u=grid.getX(i)/310,v=(145-grid.getY(i))/290;
  grid.setXY(i,85*u+225*u**9,145-(74*v+216*v**9));
 }
 const ocean=new T.Mesh(waterGrid,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 uniforms:uniform,vertexShader:`
 varying vec3 wp;uniform float time;
 void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=wp.xz;
  float roll=.047*sin(p.y*1.72+p.x*.28+1.83*time)+.026*sin(p.y*1.17-p.x*.65+1.48*time)
           +.013*cos(p.y*2.8+p.x*1.14+2.3*time);
  wp.y+=roll*smoothstep(33.1,35.7,p.y)*(1.-smoothstep(80.,122.,p.y));
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,fragmentShader:`
 varying vec3 wp;uniform float time;uniform bool lightMode;
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.3,87.9)))*12584.21);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 float t=time; vec2 q=wp.xz;float dist=length(wp-cameraPosition);
 float n=noise(q*vec2(1.8,6.)+vec2(t*.38,t*1.12));
 float w=lightMode ? .64*n+.18+.16*sin(q.y*3.2+t*.9) : noise(q*vec2(.65,2.)+vec2(-.1*t,.65*t)+n*.45);
 if(cameraPosition.y<-.035){
  if(q.y-32.95+.50*sin(t*1.04+q.x*.37)+.28*w<0.)discard;
  vec3 tint=mix(vec3(.02,.235,.357),vec3(.60,1.,.98),.29+.33*n+.34*w);
  vec3 eye=normalize(wp-cameraPosition);
  tint+=vec3(.58,.53,.32)*pow(max(0.,dot(eye,normalize(vec3(-.45,.76,.46)))),16.);
  gl_FragColor=vec4(mix(tint,vec3(.062,.428,.548),smoothstep(3.,26.,dist)),1.);return;
 }
 #ifdef OPEN_WATER12
 // Preserve the shallow shore, seabed, and the detailed water already on
 // the map. Outside the chart, continue the same swells to the horizon.
 if(abs(q.x)<310.&&q.y>=31.&&q.y<321.)discard;
 float shore=40.;
 #else
 float shore=q.y-33.09;
 #endif
 float wash=shore+.30+.22*sin(t*1.17+.27*q.x+sin(.4*q.x))+.15*(n+w-.65);
 if(wash<0.)discard;
 vec3 eye=normalize(cameraPosition-wp);
 float gaze=clamp(eye.y,0.,1.);
 float clarity=smoothstep(.025,.54,gaze);
 float depth=smoothstep(0.,23.,shore);
 // Tilt the reflection with both swells and smaller crossing wavelets.
 float a=cos(q.y*1.72+q.x*.28+1.83*t),b=cos(q.y*1.17-q.x*.65+1.48*t);
 float fine=1.-smoothstep(15.,66.,dist);
 float f=lightMode?n:noise(q*vec2(3.4,13.5)+vec2(-.86,1.43)*t+1.56*w);
 vec2 slope=vec2(.013*a-.017*b,.081*a+.03*b)
    +vec2(w-.5,n-.5)*.22+fine*vec2(f-.5,f+n-1.)*.14;
 vec3 r=reflect(-eye,normalize(vec3(-slope.x,1.,-slope.y)));
 float fresnel=pow(1.-gaze,3.);
 float ridge=pow(clamp(w*.45+n*.36+f*.19,0.,1.),4.);
 vec3 color=mix(vec3(.035,.755,.716),vec3(.02,.292,.475),depth);
 color+=vec3(.046,.088,.10)*(.34*a+.3*b+.75*(n+w-1.));
 vec3 sky=mix(vec3(1.,.74,.55),vec3(.38,.67,.87),smoothstep(-.09,.28,r.y));
 color=mix(color,sky,.10+fresnel*.35);
 color+=ridge*vec3(.25,.46,.48)*fine;
 vec3 sun=normalize(vec3(-.49,.099,.865));
 float gold=clamp(dot(r,sun),0.,1.);
 float shine=pow(gold,300.)*.66+pow(gold,1600.);
 color+=vec3(1.,.72,.38)*(shine+.23*pow(gold,24.));
 float haze=smoothstep(38.,139.,dist);
 color=mix(color,vec3(1.,.85,.69),haze);
 // Longer sight lines lose contrast. Keep the background opaque at the outer grid.
 float opacity=mix(.24,.61,depth)+.42*(1.-clarity)+.5*shine+.16*ridge;
 opacity=mix(min(opacity,1.),1.,max(smoothstep(23.,60.,dist),smoothstep(65.,103.,q.y)));
 if(shore<5.){
  float lace=.48*n+.32*w+.2*f;
  float edge=1.-smoothstep(.03,.155+.18*lace,wash);
  float swell=shore*2.+1.8*t+.49*sin(q.x*.93)+.34*sin(q.x*1.95)+.8*w;
  float foam=edge+.93*smoothstep(.39,.76,lace)*pow(.5+.5*cos(swell),9.)*(1.-smoothstep(.1,4.5,shore));
  color=mix(color,vec3(.958,1.,.995),min(1.,foam)); opacity=max(opacity,min(.91,.89*foam));
 }
 #ifdef OPEN_WATER12
 opacity=1.;
 #endif
 gl_FragColor=vec4(color,opacity);}`}));
 ocean.material.forceSinglePass=true;
 ocean.rotation.x=-Math.PI/2;ocean.position.set(0,.022,176);ocean.renderOrder=-1;scene.add(ocean);
 const update=t=>uniform.time.value=t;
 const bottom=new T.PlaneGeometry(250,108,120,108);bottom.rotateX(-Math.PI/2);
 const attr=bottom.attributes.position;
 for(let i=0;i<attr.count;i++){const z=attr.getZ(i)+87;attr.setZ(i,z);attr.setY(i,seabed(z))}
 const reef=new T.Group();scene.add(reef);
 const bed=new T.Mesh(bottom,new T.ShaderMaterial({uniforms:uniform,vertexShader:vert,fragmentShader:`
 varying vec3 wp;uniform float time;
 void main(){
 vec2 p=wp.xz;float d=distance(wp,cameraPosition);
 float light=sin(p.x*3.+time)+sin(p.y*3.+sin(p.x+time*.3))+cos(p.x*4.-p.y*2.-time);
 float ray=pow(max(0.,1.-abs(light)*.6),5.);
 vec3 sand=mix(vec3(.86,.74,.49),vec3(.13,.55,.56),smoothstep(33.,56.,p.y));
 if(cameraPosition.y>=-.04){
   float depth=smoothstep(33.,53.,p.y);
   sand=mix(sand,vec3(.035,.45,.49),depth*.83);
   sand+=vec3(.09,.14,.11)*ray+.035*sin(p.y*12.+2.5*sin(p.x*1.2+p.y*.37));
   gl_FragColor=vec4(mix(sand,vec3(.03,.253,.35),smoothstep(5.,31.,d)),1.);return;
 }
 float ripple=sin(p.y*12.4+1.6*sin(p.x*2.)+.3*sin(p.y*4.));
 float grain=fract(17.33*fract(19.27*fract(dot(floor(wp.xz*284.),vec2(.32811,.01777)))));
 sand*=.91+.10*grain+.067*ripple;
 float cool=smoothstep(34.,53.,p.y);
 sand=mix(sand,vec3(.14,.51,.51),cool*.26);
 gl_FragColor=vec4(mix(sand+ray*.19,vec3(.021,.314,.44),smoothstep(2.,23.,d)),1.);
 }`}));
 reef.add(bed);
 // Ribbon kelp with rooted stems and a flexible, phase-shifted tip.
 const pts=[],rgb=[],motion=[],indices=[];let seed=175;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function v(x,y,z,c,tone,s){
  pts.push(x,y,z);rgb.push(c.r*tone,c.g*tone,c.b*tone);motion.push(s);return motion.length-1
 }
 for(let i=0;i<335;i++){
  const x=rnd()*138-69,z=39+48*rnd(),c=new T.Color([0x208478,0x46b083,0x42bd8b,0xad724d,0xa8c054][i%5]),size=.54+rnd()*.98;
  for(let j=0;j<8;j++){
   const h=size*(.26+rnd()*.78),a=x+rnd()*.76-.38,b=z+rnd()*.76-.38,y=seabed(b)-.07,k=rnd()*6.28,lean=.14+rnd()*.38;
   for(let row=0;row<=5;row++){
    const f=row/5,w=(.012+.057*Math.sin(.4+f*2.72))*size,sway=lean*f*f+.044*Math.sin(f*5.3);
    const X=a+sway*Math.cos(k),Z=b+sway*Math.sin(k),u=Math.sin(k+f),q=Math.cos(k+f);
    const p=v(X-w*u,y+h*f,Z+w*q,c,.22+.98*f,h*f),r=v(X+w*u,y+h*f,Z-w*q,c,.16+.62*f,h*f);
    if(row)indices.push(p-2,r-2,p,r-2,r,p)
   }
  }
  // Flat sandstone clusters break the smooth slope. Place the basal ring below the sand.
  if(i%3)continue;
  for(let b=0;b<5;b++){
   const X=x+rnd()*2-1,Z=z+rnd()*2-1,Y=seabed(Z)-.02,w=.17+rnd()*.56,h=(.3+rnd()*.7)*w;
   const tint=new T.Color(b%2?0x517b74:0x6a8f8a);
   const start=motion.length;
   for(let k=0;k<4;k++){
    for(let j=0;j<8;j++){
     const a=j*.785398,wave=w*[.9,1,.71,.08][k]*(.88+rnd()*.24);
     const p=v(X+wave*Math.cos(a)+k*.04,Y+h*[-1,.21,.73,.9][k]+.04*rnd(),Z+.72*wave*Math.sin(a),tint,.23+.27*k+rnd()*.13,0);
     const n=start+k*8+(j+1)%8;
     if(k)indices.push(p-8,n-8,p,n-8,n,p);
     if(k===3&&j>1)indices.push(start+24,p,p-1)
    }
   }
  }
 }
 const grass=new T.BufferGeometry();
 const beds=new Map();
 for(let i=0;i<indices.length;i+=3){
  const p=indices[i]*3,id=Math.floor(pts[p]/18)*32+Math.floor(pts[p+2]/18);
  if(!beds.has(id))beds.set(id,[]);
  beds.get(id).push(indices[i],indices[i+1],indices[i+2])
 }
 for(const [key,array,size] of [['position',pts,3],['color',rgb,3],['sway',motion,1]])
  grass.setAttribute(key,new T.BufferAttribute(new Float32Array(array),size));
 const weed=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 weed.onBeforeCompile=s=>{
  s.uniforms.time=uniform.time;
  s.vertexShader='uniform float time;attribute float sway;varying vec3 plant;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=sway*sway*(.121*sin(1.67*time+position.z*2.+position.x+.52*sway)+.091);
   plant=transformed;`);
  s.fragmentShader='varying vec3 plant;\n'+s.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   if(cameraPosition.y>=-.04){
    float falloff=smoothstep(4.,28.,distance(plant,cameraPosition));
    gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.74,.87,.91),vec3(.03,.253,.35),falloff);
   }`);
 };
 const fronds=[];
 for(const [id,triangles] of beds){
  const geo=new T.BufferGeometry();
  for(const [key,attr] of Object.entries(grass.attributes))geo.setAttribute(key,attr);
  geo.setIndex(triangles);geo.computeBoundingSphere();
  const x=Math.floor(id/32),z=id-32*x;
  geo.boundingSphere.center.set(x*18+9,-5,z*18+9);geo.boundingSphere.radius=15;
  const tile=new T.Mesh(geo,weed);reef.add(tile);fronds.push(tile)
 }
 const swim=reefSchool(reef,uniform);
 const haze=new T.Color(0x085a79);
 const veil=new T.Mesh(new T.SphereGeometry(32,48,24),new T.ShaderMaterial({
   uniforms:uniform,side:T.BackSide,vertexShader:vert,fragmentShader:`
   varying vec3 wp;uniform float time;
   void main(){
    vec3 v=normalize(wp-cameraPosition);
    float u=smoothstep(-.18,.19,v.y);
    float sun=dot(v,normalize(vec3(-.45,.76,.46)));
    float bend=atan(v.z+.1,v.x-.15)+v.y*.42;
    float beam=pow(max(0.,sin(bend*31.+time*.04+sin(7.*bend))),4.);
    vec3 col=mix(vec3(.021,.314,.44),vec3(.062,.428,.548),u);
    col+=vec3(.13,.27,.26)*u*(.72*max(0.,sun)+.13*beam);
    gl_FragColor=vec4(col,1.);
   }`}));reef.add(veil);
 const daylight=scene.fog.color.clone();
 let outerSea12;
 update.depth517=(camera,t,flying=false)=>{
  if(flying){
   // World-space wave coordinates keep the ocean still as the horizon
   // mesh follows the camera. No new tiles are allocated while travelling.
   if(!outerSea12){
    const material=ocean.material.clone();
    material.uniforms=uniform;material.defines={OPEN_WATER12:1};
    material.forceSinglePass=true;
    outerSea12=new T.Mesh(new T.PlaneGeometry(740,740),material);
    outerSea12.name='Open ocean';outerSea12.rotation.x=-Math.PI/2;
    outerSea12.renderOrder=-2;scene.add(outerSea12)
   }
   sky.position.copy(camera.position);
   outerSea12.position.set(camera.position.x,-.09,camera.position.z)
  }else sky.position.set(0,0,0);
  if(outerSea12)outerSea12.visible=flying;
  const sub=camera.position.y<-.04&&camera.position.z>33;
  veil.visible=sub;scene.fog.color.copy(sub?haze:daylight);scene.fog.density=sub?.063:.0088;

  veil.position.copy(camera.position);
  for(const tile of fronds)tile.visible=tile.geometry.boundingSphere.center.distanceToSquared(camera.position)<1849;
  swim(camera,t,sub);
 };
 update.setLight=on=>{
  if(on===uniform.lightMode.value)return;
  uniform.lightMode.value=on;
  const res=on?1024:2048;
  light.shadow.map?.dispose();light.shadow.map=null;
  light.shadow.mapSize.set(res,res);
  renderer.shadowMap.needsUpdate=true
 };
 return update;
}

// Reef fish share one indexed mesh per species. Distances are in body lengths.
// Stations run from the caudal peduncle to the lips (x, centre, height, beam).
function reefSchool(parent,seaLevel){
 const reef=new T.Group();reef.name='Reef fish';parent.add(reef);
 const stock=[],tau=Math.PI*2;
 let seed=11127;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function model(species){
  const deep=species===2,swift=species===0,h=deep?1.52:swift?.77:1;
  const pos=[],idx=[],details=[];
  const pt=(x,y,z,type=0,r=0,s=0)=>{pos.push(x,y*h,z);details.push(type,r,s);return pos.length/3-1};
  const N=16,stations=[
   [-.354, .018,.025,.017],[-.313,.017,.034,.021],[-.249,.018,.057,.029],
   [-.188,.015,.093,.043],[-.101,.009,.133,.062],[0,.007,.156,.079],
   [.092,.006,.16,.083],[.17,.003,.148,.081],[.24,.001,.122,.076],
   [.304,-.004,.095,.066],[.351,-.009,.073,.054],[.402,-.013,.048,.039],
   [.444,-.023,.029,.023],[.46,-.025,.015,.014],[.465,-.025,.002,.003]
  ];
  for(let i=0;i<stations.length;i++){
   const [x,y,a,b]=stations[i];
   for(let j=0;j<N;j++){
    const q=tau*j/N,sa=Math.sin(q),cx=deep?x-(x>.25?(x-.25)*.23:0):x;
    const v=pt(cx,y+a*sa,b*Math.cos(q),0,x,y+a*sa);
    const next=i*N+(j+1)%N;
    if(i)idx.push(v-N,next-N,v,next-N,next,v)
   }
  }
  // Each soft fin spans several folded rays. The forked tail bends with the spine.
  function ribs(lines,type=1){
   for(let j=0;j<lines.length;j++){
    const [x,y,z,X,Y,Z]=lines[j],fold=j%2?.006:0;
    const a=pt(x,y,z,type,0,j),b=pt(X*.46+x*.54,Y*.46+y*.54,Z*.46+z*.54+fold,type,.46,j);
    const c=pt(X,Y,Z,type,1,j);
    if(j)idx.push(a-3,a,b,a-3,b,b-3,b-3,b,c,b-3,c,c-3)
   }
  }
  const l=swift?.649:deep?.551:.59;
  for(let sign of [-1,1]){
   const y=a=>a*sign*(deep?.8:swift?1.13:1)+.018;
   ribs([[-.305,y(.027),0,-l,y(.183),0],[-.326,y(.024),0,-l+.012,y(.152),0],[-.342,y(.019),0,-l+.037,y(.104),0],[-.348,y(.014),0,-l+.072,y(.065),0],[-.348,y(.01),0,-l+.099,y(.025),0],[-.35,.018,0,-l+.10,.018,0]]);
   const a=deep?.125:swift?.146:.097;
   ribs([[a,.003,sign*.077,a-.025,.028,sign*.095],[a,-.007,sign*.077,-.08,-.043,sign*.164],[a,-.024,sign*.077,-.042,-.082,sign*.143],[a,-.043,sign*.073,.015,-.084,sign*.127],[a-.01,-.06,sign*.067,.055,-.063,sign*.081]],2);
   ribs([[.13,-.111,sign*.037,.096,-.16,sign*.05],[.083,-.126,sign*.03,.002,-.209,sign*.055],[.058,-.139,sign*.023,.001,-.185,sign*.042],[.024,-.133,sign*.014,-.015,-.14,sign*.022]]);
  }
  const tip=deep?-.033:.03;
  ribs([[.174,.134,0,.165,.156,0],[.115,.135,0,tip,.26,0],[.056,.151,0,tip-.035,.237,0],[0,.144,0,-.081,.189,0],[-.076,.128,0,-.151,.166,0],[-.127,.106,0,-.204,.142,0],[-.158,.083,0,-.255,.11,0],[-.19,.062,0,-.278,.059,0],[-.24,.036,0,-.276,.045,0]]);
  ribs([[-.009,-.126,0,-.068,-.194,0],[-.058,-.117,0,-.167,-.179,0],[-.113,-.095,0,-.212,-.115,0],[-.165,-.072,0,-.234,-.089,0],[-.191,-.058,0,-.255,-.042,0]]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
  geo.setAttribute('details',new T.BufferAttribute(new Float32Array(details),3));
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();geo.boundingSphere.radius+=.05;
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:seaLevel.time,species:{value:species},aspect:{value:h}},
   vertexShader:`
   uniform float time,species;
   attribute vec3 details;
   varying vec3 loc,normalW,wp;
   void main(){
    loc=details;
    float t=time*(8.4+1.4*species)+modelMatrix[3].z*1.1;
    vec3 p=position,n=normal;
    float sway=t+position.x*6.1,tail=max(0.,.24-p.x);
    p.z+=.26*tail*tail*sin(sway)+.008*sin(t+1.);
    n.x-=n.z*(1.58*tail*tail*cos(sway)-.52*tail*sin(sway));
    if(details.x>1.5)p.z+=sign(position.z)*.037*details.y*sin(t*.5);
    wp=(modelMatrix*vec4(p,1.)).xyz;
    normalW=normalize(mat3(modelMatrix)*n);
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`
   uniform float time,species,aspect;
   varying vec3 loc,normalW,wp;
   void main(){
    vec3 N=normalize(normalW)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-wp);
    vec3 gold=vec3(.97,.69,.16),mid=vec3(.07,.43,.55),bone=vec3(.85,.98,.92),ink=vec3(.026,.092,.16);
    vec3 albedo;
    float x=loc.y,y=loc.z;
    if(loc.x<.5){
     float edge=clamp(fwidth(x)+fwidth(y),.002,.032);
     float back=smoothstep(-.105,.121,y);
     if(species<.5){
      albedo=mix(bone,vec3(.045,.28,.45),back);
      albedo=mix(albedo,gold,(1.-smoothstep(.012,.014+edge,abs(y-.017-.015*sin(x*9.))))*(1.-smoothstep(.19,.26,x)));
     }else if(species<1.5){
      albedo=mix(vec3(1.,.79,.27),vec3(.93,.29,.045),back);
      float band=abs(sin(85.*(y+.12*x*x-.012*cos(6.*x))));
      albedo=mix(albedo,vec3(.22,.76,.94),.96*(1.-smoothstep(.21,.31+edge*26.,band))*smoothstep(-.13,-.035,y)*(1.-smoothstep(.26,.34,x)));
      albedo=mix(albedo,bone,.93*(1.-smoothstep(-.125,-.04,y)));
     }else{
      float band=abs(cos((x-.32+.78*y*y)*19.8));
      albedo=mix(mix(bone,vec3(.17,.72,.84),back),ink,smoothstep(.68,.76+edge*4.,band)*.92);
      albedo=mix(albedo,gold,smoothstep(.27,.42,x));
     }
     vec2 scale=vec2(x*58.,y*aspect*80.);
     float shimmer=.5+.5*cos(scale.y*6.283+1.75*cos(scale.x*6.283));
     albedo*=1.+(shimmer-.5)*.19*(1.-smoothstep(.004,.013,edge))*(1.-smoothstep(.18,.28,x));
     float gill=abs(x-.208-y*.26-y*y*4.2);
     albedo*=1.-.4*(1.-smoothstep(.002,.003+edge,gill))*(1.-smoothstep(.084,.115,abs(y)));
     float r=length(vec2(x-.34,(y-.016)*aspect));
     albedo=mix(albedo,ink,1.-smoothstep(.032,.035+edge*.5,r));
     albedo=mix(albedo,gold,1.-smoothstep(.025,.026+edge*.45,r));
     albedo=mix(albedo,ink*.37,1.-smoothstep(.018,.019+edge*.4,r));
     albedo+=vec3(1.)*(1.-smoothstep(.004,.006+edge*.45,length(vec2(x-.349,(y-.025)*aspect))));
     albedo*=1.-.64*smoothstep(.378,.408,x)*(1.-smoothstep(.002,.003+edge,abs(y+.028+.057*(x-.456))));
    }else{
     vec3 base=species>1.5?vec3(.06,.52,.81):gold;
     albedo=mix(base*.73,base,smoothstep(.15,.65,x))*(.83+.16*cos(y*6.283));
     albedo=mix(albedo,ink,smoothstep(.83,1.,x)*.78);
    }
    vec3 light=normalize(vec3(-.48,.92,-.21));
    float shine=pow(max(0.,dot(N,normalize(V+light))),15.);
    float ripple=sin(5.*wp.x+time)+cos(4.*wp.z-time)+.45*sin(17.*wp.y+wp.z*3.);
    albedo=albedo*(.83+.27*max(0.,dot(light,N))+.16*exp(-2.5*abs(ripple)))+vec3(.52,.84,.99)*.43*shine;
    float d=length(cameraPosition-wp),fog=1.-exp(-.0048*d*d);
    if(cameraPosition.y>-.04)fog=max(fog,.32);
    gl_FragColor=vec4(mix(albedo,vec3(.03,.355,.474),fog),1.);
   }`});
  return {geo,mat}
 }
 const models=[0,1,2].map(model);
 for(let row=0;row<4;row++)for(let col=0;col<7;col++){
  const species=(col+row*2)%3,{geo,mat}=models[species],phase=rnd()*tau,speed=.119+.049*rnd();
  const ox=18*(col-3)+rnd()*2-1,oz=42.8+12*row+rnd()*2;
  for(let i=0;i<5;i++){
   const body=new T.Mesh(geo,mat);
   body.name=['Yellowtail','Striped grunt','Spadefish'][species];
   body.scale.setScalar([1.04,.67,.75][species]*(.84+.36*rnd()));
   reef.add(body);
   stock.push({body,ox,oz,phase:phase+i*.134,speed,radius:5.4+1.2*(i%3),depth:.83+row*1.18+rnd()*.86+(i%3)*.55,lean:rnd()*tau})
  }
 }
 return function swim(camera,t,under){
  const p=camera.position;reef.visible=p.z>11&&Math.abs(p.x)<94;
  if(!reef.visible)return;
  for(const {body,ox,oz,phase,speed,radius,depth,lean} of stock){
   body.visible=Math.abs(p.x-ox)<34&&Math.abs(p.z-oz)<31;
   if(!body.visible)continue;
   const u=t*speed+phase,a=radius*Math.cos(u),b=radius*.47*Math.sin(u);
   const x=ox+a,z=oz+b,y=Math.max(-depth+.33*Math.sin(.74*t+lean),.43-Math.min(9,(z-33.09)*.39));
   body.position.set(x,y,z);
   // Slip to either side of the piles as a school passes below the pier.
   const q=Math.hypot(x,z-centerZ);
   if(Math.abs(q-15.48)<1.7){
    const theta=Math.round(Math.atan2(x,centerZ-z)*25/tau)*tau/25;
    const dx=x-15.48*Math.sin(theta),dz=z-centerZ+15.48*Math.cos(theta);
    const away=Math.max(0,1-Math.hypot(dx,dz)/1.65);
    // Fixed side for the entire pass prevents flicker at the centreline.
    const side=(oz>z-dz?1:-1)*Math.sin(away*1.57);
    body.position.z+=side;
   }
   body.rotation.set(.1*Math.sin(u),Math.atan2(-.47*a,-b/.47),.133*Math.cos(.74*t+lean),'YZX');
   body.visible=p.distanceToSquared(body.position)<(under?580:265)
  }
 }
}
