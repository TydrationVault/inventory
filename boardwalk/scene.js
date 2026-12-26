import {lift517} from './land.js?v=18f5be870a';
import {signInk} from './tackle.js?v=18f5be870a';
import {upgradeCoast} from './architecture.js?v=18f5be870a';
import {centerZ} from './dock.js?v=18f5be870a';
import * as T from './three.js?v=18a1fb25';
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
 const triangles=upgradeCoast(xyz,c,normals,new Uint32Array(bytes,8+n*12,m));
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
 // Paint the blank pier arch on both sides.
 const sign=document.createElement('canvas');sign.width=1024;sign.height=288;
 const ctx=sign.getContext('2d');ctx.fillStyle='#0c3650';ctx.fillRect(0,0,1024,288);
 ctx.lineWidth=7;ctx.strokeStyle='#ffd880';ctx.strokeRect(10,10,1004,268);
 ctx.textAlign='center';ctx.fillStyle='#ffe29c';ctx.font='bold 55px Georgia,serif';
 ctx.fillText('T Y D R A T I O N',512,84);ctx.font='bold 119px Georgia,serif';ctx.fillText('Boardwalk',512,218);
 const ink=signInk(sign);
 for(const side of [-1,1]){const plaque=new T.Mesh(new T.PlaneGeometry(3.35,.92),ink);
  plaque.position.set(0,8.55+lift517(2.77),2.77+side*.214);plaque.rotation.y=side<0?Math.PI:0;scene.add(plaque)}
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
  gl_FragColor=vec4(mix(vec3(.03,.28,.39),vec3(.44,.94,.93),.42+.28*n+.28*w),1.);return;
 }
 float shore=q.y-33.09;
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
 gl_FragColor=vec4(mix(sand+ray*.23+.042*sin(p.y*13.+sin(p.x*2.)),vec3(.015,.24,.33),smoothstep(3.,32.,d)),1.);
 }`}));
 reef.add(bed);
 const pts=[],rgb=[];let seed=175;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<240;i++){
  const x=rnd()*138-69,z=39+48*rnd(),c=new T.Color([0x208478,0x40ae88,0xe37457,0xdfae57][i%4]);
  for(let j=0;j<7;j++){
   const h=.24+rnd()*.85,a=x+rnd()-.5,b=z+rnd()-.5,y=seabed(b)-.1;
   pts.push(a-.1,y,b,a+.1,y,b,a+rnd()-.5,y+h,b+.1);
   for(let k=0;k<3;k++)rgb.push(c.r,c.g,c.b)
  }
 }
 const grass=new T.BufferGeometry();
 grass.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
 grass.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));
 // Fade the reef into the water column at oblique angles.
 const weed=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 weed.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 plant;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplant=position;');
  s.fragmentShader='varying vec3 plant;\n'+s.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   if(cameraPosition.y>=-.04){
    float falloff=smoothstep(4.,28.,distance(plant,cameraPosition));
    gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.74,.87,.91),vec3(.03,.253,.35),falloff);
   }`);
 };
 reef.add(new T.Mesh(grass,weed));
 const fish=new T.SphereGeometry(.23,7,5),shoal=Array.from({length:48},(_,i)=>{
  const o=new T.Mesh(fish,new T.MeshLambertMaterial({color:i%2?0xffbb38:0x30deed}));
  o.scale.set(1.35,.58,.36);reef.add(o);return o
 });
 const haze=new T.Color(0x086481);
 const veil=new T.Mesh(new T.SphereGeometry(32,24,12),new T.MeshBasicMaterial({color:haze,side:T.BackSide,fog:false}));reef.add(veil);
 const daylight=scene.fog.color.clone();
 update.depth517=(camera,t)=>{
  const sub=camera.position.y<-.04&&camera.position.z>33;
  veil.visible=sub;scene.fog.color.copy(sub?haze:daylight);scene.fog.density=sub?.063:.0088;

  veil.position.copy(camera.position);
  for(let i=0;i<shoal.length;i++){
   const a=i*.9+t*.23,k=i%9;
   const o=shoal[i];o.position.set(53*Math.sin(k*13)+8*Math.sin(a*.12+k)+i%4, -2.4-k*.41+.39*Math.sin(a),47+4*k+3*Math.sin(a*.32));o.rotation.z=.16*Math.sin(a*5);o.visible=sub||camera.position.distanceToSquared(o.position)<625;
  }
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
