import * as T from './three.js?v=18a1fb25';

// Static casts of the Arena's own rigged heroes. Freeze the performance
// offline so the street never needs a second pair of rigs or skin maps.
export function casts(buffer){
 const view=new DataView(buffer),geos=[];
 let p=0;
 while(p<view.byteLength){
  const count=view.getUint32(p,true),indices=view.getUint32(p+4,true);p+=8;
  const vertices=new Float32Array(3*count),normals=new Int8Array(3*count),wash=new Uint8Array(3*count);
  for(let i=0;i<count;i++,p+=10){
   for(let c=0;c<3;c++){
    vertices[3*i+c]=view.getInt16(p+2*c,true)/12000;
    normals[3*i+c]=view.getInt8(p+c+6);
    wash[3*i+c]=view.getUint8(p+9)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  geo.setAttribute('color',new T.BufferAttribute(wash,3,true));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer,p,indices),1));
  geo.computeBoundingSphere();geos.push(geo);p+=indices*2
 }
 return geos
}
export function gilding(){
 const metal=new T.MeshStandardMaterial({color:0xe8a952,metalness:.74,roughness:.34,vertexColors:true});
 // Broad, warm marquee reflections under the eaves, cool sky and dark
 // horizon. Use the same BRDF & scene illumination as the rest of the street.
 metal.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 R130=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float strip130=exp(-18.*abs(R130.y-.39));
   float rim130=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   vec3 sky130=mix(vec3(.15,.092,.055),vec3(.52,.46,.4),smoothstep(-.04,.48,R130.y));
   sky130+=vec3(1.28,1.05,.72)*strip130+.32*rim130;
   outgoingLight+=sky130*diffuseColor.rgb*.84;
   #include <opaque_fragment>`)
 };
 return metal
}
let ready;
async function fetchCasts(){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const res=await fetch(new URL('./champions130.bin',import.meta.url));
   if(res.ok){
    const shapes=casts(await res.arrayBuffer());
    if(shapes.length===2)return shapes
   }
  }catch{}
  await new Promise(resolve=>setTimeout(resolve,400*3**attempt))
 }
 ready=null;return []
}
export async function champions130(group){
 const shapes=await(ready??=fetchCasts());
 if(!shapes.length)return;
 const gold=gilding();
 for(let j=0;j<2;j++){
  const side=j?-1:1,hero=new T.Mesh(shapes[j],gold);
  hero.name=j?'Bruce':'Poseidon';
  hero.position.set(side*7.613,.69,1.127);hero.rotation.y=-side*.29;
  hero.receiveShadow=true;hero.updateMatrix();hero.matrixAutoUpdate=false;
  group.add(hero)
 }
}
