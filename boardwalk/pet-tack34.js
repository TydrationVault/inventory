// The buckle, tri-glide and forged D-ring share the carrier strap's
// four bone influences. A CPU sample of the same skin matrices locates
// the leash snap on the actual ring, including at full stride.
import * as T from './three.js?v=18a1fb25';
import {tier34,clock34} from './pbr34.js';
const V=(...a)=>new T.Vector3(...a),tau=2*Math.PI;
const fixture=new Map();
function hardware(tier,style){
 const key=tier+'/'+style;
 if(fixture.has(key))return fixture.get(key);
 const pos=[],indices=[],kind=[];
 const put=(x,y,z,k)=>{pos.push(x,y,z);kind.push(k);return kind.length-1};
 function block(x,y,z,w,h,d,k){
  // Bevel both faces, leaving a broad face to catch the light.
  const r=Math.min(w,h,d)*.22,off=kind.length;
  for(const [depth,inset] of [[-d/2,r],[-d/2+r,0],[d/2-r,0],[d/2,r]]){
   const a=w/2-inset,b=h/2-inset;
   for(const [u,v] of [[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r],[-a+r,-b]])put(x+u,y+v,z+depth,k)
  }
  for(let i=0;i<8;i++){
   for(let j=0;j<3;j++){
    const a=off+j*8+i,b=off+j*8+(i+1)%8;
    indices.push(a,b,a+8,b,b+8,a+8)
   }
   if(i>0&&i<7)indices.push(off,off+i+1,off+i,off+24,off+i+24,off+i+25)
  }
 }
 function sweep(points,r,k){
  const n=points.length,sides=8;
  for(let i=0;i<n;i++){
   const p=points[i],axis=points[(i+1)%n].clone().sub(points[(i+n-1)%n]).normalize();
   const u=V().crossVectors(axis,V(0,1,0)).normalize(),v=V().crossVectors(u,axis);
   for(let j=0;j<sides;j++){
    const s=tau*j/sides,a=put(...p.clone().addScaledVector(u,r*Math.sin(s)).addScaledVector(v,r*Math.cos(s)).toArray(),k);
    const b=j===sides-1?a-j:a+1;
    const shift=i===n-1?-i*sides:sides;
    indices.push(a,b,a+shift,b,b+shift,a+shift)
   }
  }
 }
 if(style==='buckle'){
  // Release tabs and the socket are visually and physically separate.
  block(-.012,0,.003,.012,.027,.007,0);
  block(.009,0,.003,.022,.027,.008,0);
  for(const d of [-1,1]){
   block(d*.021,0,.002,.004,.034,.006,1);
   block(d*.017,.015,.002,.011,.004,.006,1);
   block(d*.017,-.015,.002,.011,.004,.006,1);
   block(-.002,d*.011,.007,.015,.007,.006,tier?1:0)
  }
  block(-.005,0,.006,.01,.005,.004,1);
  for(let j=0;j<3;j++)block(.008+j*.003,0,.007,.0014,.012,.002,1)
 }else if(style==='slider'){
  for(const offset of [-.011,0,.011])block(offset,0,.003,.004,.039,.006,0);
  for(const side of [-1,1])block(0,side*.018,.003,.025,.004,.006,0)
 }else if(style==='pull'){
  block(0,0,.004,.019,.023,.007,1);
  block(.004,-.013,.009,.011,.026,.004,0);
  block(.004,-.026,.009,.012,.004,.004,1)
 }else if(style==='ring'){
  const loop=[V(-.016,0,.005),V(.016,0,.005)];
  for(let i=0;i<=16;i++){
   const a=i*Math.PI/16;loop.push(V(.019*Math.cos(a),0,.012+.018*Math.sin(a)))
  }
  sweep(loop,.0033,1);
  block(0,0,.004,.026,.015,.009,0);
  for(const d of [-1,1])block(d*.009,0,.009,.004,.005,.003,1)
 }else{
  // Raised wave shield with alternating metal and enamel.
  block(0,0,.002,.032,.030,.006,1);
  block(0,0,.005,.028,.026,.003,0);
  for(let i=-4;i<=4;i++)block(i*.00235,.003*Math.sin(.75*i),.007,.0025,.004,.002,1)
 }
 const geom={pos,indices,kind};
 fixture.set(key,geom);return geom
}
function locate(mesh,bind,out){
 const {bones,rig}=mesh.material?.uniforms||{};
 const {p:{x,y,z},ids,wts}=bind;
 if(bones){
  const m=bones.value;out.set(0,0,0);
  for(let i=0;i<4;i++){
   const j=ids[i]*12,w=wts[i];
   out.x+=w*(x*m[j]+y*m[j+1]+z*m[j+2]+m[j+3]);
   out.y+=w*(x*m[j+4]+y*m[j+5]+z*m[j+6]+m[j+7]);
   out.z+=w*(x*m[j+8]+y*m[j+9]+z*m[j+10]+m[j+11])
  }
 }else if(rig){
  const m=rig.value;
  out.set(x*m[0]+y*m[4]+z*m[8]+m[12],x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14])
 }else out.copy(bind.p);
 return mesh.localToWorld(out)
}
export function tack34(target,skin,item,mounts){
 const tier=tier34(item),pos=[],index=[],ids=[],weights=[],kinds=[];
 const {bones,rig}=skin.material?.uniforms||{};
 for(const {type,at,bind} of mounts){
  const data=hardware(tier,type==='front'?'ring':type),start=pos.length/3;
  for(let i=0;i<data.pos.length;i+=3){
   pos.push(...at(data.pos[i],data.pos[i+1],data.pos[i+2]).toArray());
   if(bones){ids.push(...bind.ids);weights.push(...bind.wts)}
  }
  for(const n of data.indices)index.push(start+n);
  kinds.push(...data.kind);
  if(type==='ring'||type==='front'){
   const socket={...bind,p:at(0,0,.03)};
   target.userData[type==='ring'?'eye34':'front37']=out=>locate(skin,socket,out)
  }
 }
 const g=new T.BufferGeometry();
 const attr=(name,list,n)=>g.setAttribute(name,new T.BufferAttribute(new Float32Array(list),n));
 attr('position',pos,3);attr('alloy34',kinds,1);
 if(bones){attr('ids',ids,4);attr('weights',weights,4)}
 g.setIndex(index);g.computeVertexNormals();
 const v=bones?skin.material.vertexShader:rig?
  'uniform mat4 rig['+rig.value.length/16+'];varying vec3 N;void main(){mat4 m=rig[0];N=mat3(modelMatrix*m)*normal;gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);}':
  'varying vec3 N;void main(){N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const shader=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
  ...(bones?{bones}:rig?{rig}:{}),chrome:{value:new T.Color(item.sku==='pearlcollar'||item.sku==='racestrap'?0xffb49a:item.sku==='designer'?0xffce83:0xd9e2e7).convertLinearToSRGB()},
  clipTint:{value:item.slot==='collar'&&target.material?target.material.uniforms.dye.value:new T.Color(.14,.17,.196)},clock34,lux:{value:tier===2?1:0}},
  vertexShader:'attribute float alloy34; varying float metal34;\n'+v.replace('void main(){','void main(){metal34=alloy34;'),
  fragmentShader:`varying vec3 N;varying float metal34;uniform vec3 chrome,clipTint;uniform float clock34,lux;
   void main(){
    vec3 n=normalize(mat3(viewMatrix)*N);if(n.z<0.)n=-n;
    vec3 r=reflect(vec3(0.,0.,-1.),n);
    float env=.39+.37*smoothstep(-.4,.28,r.y)+.29*exp(-abs(r.y-.47)*8.);
    float glint=pow(max(0.,dot(n,normalize(vec3(-.32,.45,1.)))),34.);
    float fresnel=pow(1.-n.z,4.);
    vec3 polished=chrome*env+.84*glint+.25*fresnel+.15*lux*vec3(.32,.73,1.)*(1.+sin(clock34*2.6+5.*n.y));
    vec3 acetal=clipTint*(.7+.22*n.y)+.16*glint+.14*fresnel;
    gl_FragColor=vec4(mix(acetal,polished,metal34),1.);
   }`});
 const clip=new T.Mesh(g,shader);clip.name='Side release buckle & D-ring';clip.frustumCulled=false;
 target.add(clip);return clip
}
