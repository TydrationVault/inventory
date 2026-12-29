import {seaside} from './shore518.js?v=2612271115';
import {visitors} from './visitors5165.js?v=2612271115';
// Boardwalk 5.9.1. These are local scenery actors. They have no accounts,
// nameplates, input listeners, network messages or occupancy in the room.
import * as T from './three.js?v=18a1fb25';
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

// Furniture and beach textiles now share the instanced hub geometry.
export async function life(scene,signal,audio){
 const shore=seaside(scene,signal,person,dispose,contact);
 const drive=visitors(scene,signal,contact,audio,shore.talk);
 function update(time,dt,cam,me,others,aim,quiet=false,self=null){
  shore(time,dt,cam,me,aim,quiet);
  drive(time,dt,cam,me,others,quiet,self)
 }
 update.vaultCheer654=drive.vaultCheer654;
 update.sprayWalkers673=drive.sprayWalkers673;
 return update
}
