import {signInk} from './tackle.js?v=95408f1d';
import {upgradeCoast} from './architecture.js?v=14bd4bd3';
import {centerZ} from './dock.js?v=5e737daa';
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
  }else if (abs(loc.y-2.)<.012){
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
  plaque.position.set(0,8.55,2.77+side*.214);plaque.rotation.y=side<0?Math.PI:0;scene.add(plaque)}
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
 const ocean=new T.Mesh(new T.PlaneGeometry(620,290),new T.ShaderMaterial({
 uniforms:uniform,vertexShader:vert,fragmentShader:`
 varying vec3 wp;uniform float time;uniform bool lightMode;
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.3,87.9)))*12584.21);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 float t=time; vec2 q=wp.xz;float dist=length(wp-cameraPosition);
 float n=noise(q*vec2(1.8,6.)+vec2(t*.38,t*1.12));
 float w=lightMode ? .64*n+.18+.16*sin(q.y*3.2+t*.9) : noise(q*vec2(.65,2.)+vec2(-.1*t,.65*t)+n*.45);
 float e=q.y-32.95+.50*sin(t*1.04+q.x*.37)+.28*w;
 if(e<0.)discard;
 vec3 c=mix(vec3(.22,.76,.74),vec3(.055,.29,.49),smoothstep(0.,38.,e));
 c+=vec3(.12,.11,.1)*(n+w-.89);
 float f=smoothstep(.71,.92,n*.35+w*.65);
 vec3 rd=normalize(wp-cameraPosition);
 float sun=pow(max(0.,dot(normalize(rd.xz),normalize(vec2(-.49,.865)))),55.);
 // Amber trail under the sun and broken reflections off the ripples.
 float sparkle=smoothstep(.48,.78,.6*w+.4*n);
 c=mix(c,vec3(.99,.66,.58),.33*smoothstep(18.,78.,dist));
 c+=vec3(.39,.45,.48)*f+sun*vec3(1.,.62,.32)*(.22+1.19*sparkle);
 if(!lightMode && abs(q.x)<24. && abs(q.y-60.)<24.){
  float quay=length(q-vec2(0.,60.));
  float line=sin(atan(q.x,q.y-60.)*22.+n*1.4+w);
  c+=vec3(.83,.46,.17)*smoothstep(.71,.99,line)*sparkle*(1.-smoothstep(16.,24.,quay));
 }
 c=mix(c,vec3(.95,1.,.98),1.-smoothstep(.06,.52,e-.24*n));
 c=mix(c,vec3(1.,.85,.69),smoothstep(46.,152.,dist));gl_FragColor=vec4(c,1.);}`}));
 ocean.rotation.x=-Math.PI/2;ocean.position.set(0,.022,176);ocean.renderOrder=90;scene.add(ocean);
 const update=t=>uniform.time.value=t;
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
