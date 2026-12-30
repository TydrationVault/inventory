import {Vector3} from './three.js?v=18a1fb25';
import {spots22} from './discover22.js';
import {raceBoard} from './rush-marquee26.js';
import {promenadeY} from './promenade-layout.js';
import {welcome,welcomeRise,welcomeWidth,rentals} from './beach.js';
import {schoolSpot} from './school-layout.js';

// Match the print planes, not just the discovery triggers (often at the
// counter or on the roof). Keep all reservations in CSS pixels.
const a=raceBoard;
const faces=[
 [-59,5.815,-27.893,11.04,2.85],[-43,5.674,-24.921,9.56,3.127],
 [a.x,a.y,a.z,a.w+.56,a.h+.56,1],
 [welcome.x,promenadeY+welcomeRise+1.414,welcome.z,welcomeWidth,1.12],
 [schoolSpot.x-.43,3.985,schoolSpot.z-2.825,5.33,1.12],
 [schoolSpot.x-.15,1.723,schoolSpot.z+3.088,2.4,.55],
 [rentals.x,2.66,rentals.z-1.964,3.28,1.1],
 [rentals.x,2.6,rentals.z+1.821,3.28,1.06]
];
const custom=new Set(['arena','welcome','school','rentals','juniper','dot','trainer','kai','scope','coconut64',
 'kayak','surfboard','surf_lesson','volley','cannon','launch','fishing','sand']);
for(const s of spots22){
 if(s.ocean||custom.has(s.id))continue;
 if(s.id==='city'||s.id==='paws')faces.push([s.x,5.24,-28.127,9.42,2.03]);
 else if(s.id==='parasail'||s.id==='tube')faces.push([s.x,3.1,s.z,4.42,1.76]);
 else{
  // Kiosks and archways use the shared sign spans from the map.
  const height=Math.min(3.15,s.width*.35);
  faces.push([s.x,s.top-height/2,s.z,s.width,height,s.axis])
 }
}

export function signBounds32(){
 const p=new Vector3(),pool=faces.map(()=>({}));
 return (cam,w,h,labels)=>{
  for(let i=0;i<faces.length;i++){
   const [x,y,z,width,height,axis]=faces[i];
   p.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
   if(p.z>=width*.5||p.z< -cam.far-width*.5)continue;
   let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
   // The angled kiosks can face either direction. Reserve their silhouette.
   for(let j=0;j<(axis===2?8:4);j++){
    const u=j&1?width/2:-width/2,v=j&2?height/2:-height/2;
    p.set(x+(axis===1?0:u),y+v,z+(axis===1?u:axis===2?(j&4?width/2:-width/2):0));
    p.applyMatrix4(cam.matrixWorldInverse);
    if(p.z>=-cam.near)continue;
    p.applyMatrix4(cam.projectionMatrix);
    const sx=(1+p.x)*w*.5,sy=(1-p.y)*h*.5;
    l=Math.min(l,sx);r=Math.max(r,sx);t=Math.min(t,sy);b=Math.max(b,sy)
   }
   if(r<0||l>w||b<0||t>h||r-l<4||b-t<3)continue;
   const box=pool[i];
   box.l=l;box.r=r;box.t=t;box.b=b;box.sign32=true;
   labels.push(box)
  }
 }
}
