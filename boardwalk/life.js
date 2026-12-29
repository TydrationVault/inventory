import {seaside} from './shore518.js?v=2612271115';
import {visitors} from './visitors5165.js?v=2612271115';
// Boardwalk 5.9.1. These are local scenery actors. They have no accounts,
// nameplates, input listeners, network messages or occupancy in the room.
import * as T from './three.js?v=18a1fb25';
import {picnic} from './beach.js?v=7f56554600';
import {person,dispose} from './person.js?v=18cdd21ccb';

function contact(width,depth,alpha){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){float a=1.-smoothstep(.19,.5,length(st-.5));gl_FragColor=vec4(.068,.05,.062,'+alpha+'*a);}'});
 const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),material);
 mesh.rotation.x=-Math.PI/2;
 mesh.position.y=.028;
 return mesh;
}

// The compressed pack is baked from the same scene as coast.bin. Load only the
// four beach sectors. The road and cars are now built at runtime.
async function scenery(signal){
 const response=await fetch(new URL('life.bin',import.meta.url),{signal});
 if(!response.ok)throw Error('Scenery pack unavailable');
 const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 signal.throwIfAborted();
 const data=new DataView(bytes),models=[];
 if(data.getUint32(0)!==0x54593539)throw Error('Invalid scenery pack');
 let offset=4;
 for(let i=0;i<4;i++){
  const [n,t,q]=new Uint16Array(bytes,offset,3);offset+=6;
  if(!n||!t||!q||offset+n*12+t*6>bytes.byteLength)throw Error('Truncated scenery pack');
  const points=new Int16Array(bytes,offset,3*n);
  const normal=new Int8Array(bytes,offset+6*n,3*n);
  const colors=new Uint8Array(bytes,offset+9*n,3*n);
  const triangles=new Uint16Array(bytes,offset+12*n,3*t);
  offset+=12*n+6*t;
  const pos=new Float32Array(n*3),rgb=new Float32Array(n*3);
  for(let j=0;j<pos.length;j++){pos[j]=points[j]/q;rgb[j]=(colors[j]/255)**2.2}
  // The west shelters now come from the same paired lounger batch as
  // the east. Keep only the picnic towel and the first beach toy here.
  if(i===1)for(let j=0;j<pos.length;j+=3){
   if(pos[j]<-38)continue;
   pos[j]+=picnic[0]+33;pos[j+2]+=picnic[1]-26.5
  }
  // Move each complete accessory with its matching solid and sitter.
  if(i===2||i===3)for(let j=0;j<pos.length;j+=3){
   const x=pos[j],z=pos[j+2];
   if(i===3&&z<17){pos[j]+=26;pos[j+2]+=33}
   if(i===2&&x<18){pos[j]+=61;pos[j+2]+=24}
   if(i===2&&x>=18&&x<26){pos[j]+=25;pos[j+2]+=7}
   if(i===2&&x>=26)pos[j+2]+=3; // Keep the sand toy off the crosswalk.
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  // Replace only the static Surf School rack. Kai's moving board
  // and the other three beach sectors stay on their own transforms.
  let count=triangles.length;
  {
   count=0;
   for(let k=0;k<triangles.length;k+=3){
    const at=triangles[k]*3;
    if(pos[at]>33&&pos[at]<56&&pos[at+2]>=15||pos[at]< -5&&pos[at]>-17&&pos[at+2]>10&&pos[at+2]<44)continue;
    if(i===2?false:i===0?points[at+2]/q<24:i===1?points[at]/q< -38:points[at+2]/q<17)continue;
    triangles[count++]=triangles[k];triangles[count++]=triangles[k+1];triangles[count++]=triangles[k+2]
   }
  }
  geo.setIndex(new T.BufferAttribute(triangles.subarray(0,count),1));
  models.push(geo)
 }
 return models
}

export async function life(scene,signal,audio){
 const shore=seaside(scene,signal,person,dispose,contact);
 const drive=visitors(scene,signal,contact,audio,shore.talk);
 try{
  const models=await scenery(signal);
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  for(const model of models){
   const mesh=new T.Mesh(model,paint);
   mesh.receiveShadow=true;mesh.castShadow=false;mesh.name='Beach accessories';scene.add(mesh)
  }
 }catch(e){signal.throwIfAborted();console.warn('Beach furniture unavailable',e.message)}
 function update(time,dt,cam,me,others,aim,quiet=false,self=null){
  shore(time,dt,cam,me,aim,quiet);
  drive(time,dt,cam,me,others,quiet,self)
 }
 update.vaultCheer654=drive.vaultCheer654;
 update.sprayWalkers673=drive.sprayWalkers673;
 return update
}
