import {batch} from './tackle.js?v=18cdd21ccb';
// One batch for nearby parcels. Only an authenticated listing creates a marker.
export function parcels(scene,signal){
 let mesh;
 function clear(){
  if(!mesh)return;
  scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null
 }
 signal.addEventListener('abort',clear,{once:true});
 return rows=>{
  clear();if(signal.aborted||!rows.length)return;
  const b=batch();
  for(const p of rows.slice(0,32)){
   const x=p.x,y=p.y+Math.min(3,p.stack||0)*.454,z=p.z;
   for(const [h,w,t,d,c] of [[.161,.48,.285,.36,0x0f4762],[.32,.506,.068,.386,0x147084],[.284,.508,.021,.39,0xf6bc50],[.036,.49,.034,.37,0xbb7634]]){
    b.box(x,y+h,z,w,t,d,c)
   }
   for(const side of [-1,1]){
    b.box(x+.147*side,y+.19,z,.042,.341,.394,0xffcf6b);
    b.tube(x,y+.364,z,x+side*.101,y+.418,z,.014,.041,0xffdb94,6)
   }
   b.box(x,y+.192,z,.51,.344,.049,0xffce67);
   b.tube(x,y+.225,z+.191,x,y+.225,z+.211,.05,.05,0xffe7a6,8)
  }
  mesh=b.mesh(scene);mesh.name='Boardwalk · nearby drops'
 }
}
