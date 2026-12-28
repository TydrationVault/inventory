// Moving street platforms share the vehicle mesh survey. Everything here
// stays below the normal player speed / leash limits, using the standard
// movement and pet samples. No rental, race state or rewards are involved.
import {sidewalkEdge} from './promenade-layout.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const streetZ=z=>z>=-27.15&&z<=-17.95;
export const aboveStreet21=p=>streetZ(p.z)&&Math.abs(p.x)<=sidewalkEdge&&p.y>.04;
export function motorTop21(model,x){
 const {roof0,roof1,back,front,top,shoulder}=model;
 if(x>=roof0&&x<=roof1)return top;
 const edge=x<roof0?back:front,end=x<roof0?roof0:roof1;
 if(x<back||x>front)return shoulder(x);
 return shoulder(edge)+(top-shoulder(edge))*(x-edge)/(end-edge)
}
function place(car,x,z,out){
 const p=car.group.position,r=car.group.rotation.y,c=Math.cos(r),s=Math.sin(r);
 out.x=p.x+c*x+s*z;out.z=p.z-s*x+c*z
}
export function streetRide21(){
 const pet={},at={},floor=[0,'street',true];
 let car=null,lx=0,lz=0,hop=null,side=1,contact=false;
 function clear(){car=hop=null;contact=false}
 return {
  clear,
  get carrier(){return car},
  get exiting(){return !!hop},
  get onTop(){return contact?floor:null},
  get dog(){return hop||car?pet:null},
  // Advance the rider from the previous car-local contact before applying
  // keyboard/stick intent. This also follows lateral movement at taxi stops.
  carry(p,air,dt,gravity,valid){
   contact=false;
   if(hop&&!air.flying){clear();return}
   if(car){
    place(car,lx,lz,at);
    // A correction / owner relocation must never carry a player across town.
    const safe=!car.off&&Math.hypot(at.x-p.x,at.z-p.z)<1.85;
    if(safe&&Math.abs(at.x)<sidewalkEdge-4&&valid(at.x,at.z)){
     p.x=at.x;p.z=at.z;return
    }
    // Street geometry ends well before the hidden traffic wrap. Leave the
    // vehicle on this side of town with a short ballistic hop to the verge.
    const dir=car.dir,x=clamp(p.x+dir*2.16,3-sidewalkEdge,sidewalkEdge-3);
    let z=dir>0?-26.42:-18.24;
    if(!valid(x,z)||!valid(x-dir,z))z=dir>0?-26.05:-18.45;
    const v=2.45;
    hop={x:p.x,z:p.z,dx:x-p.x,dz:z-p.z,dir,from:{...pet},elapsed:0,
     duration:(v+Math.sqrt(v*v+2*gravity*air.y))/gravity};
    car=null;
    air.v=v;air.flying=true;air.onProp=air.glide=false;air.age=air.land=0;
    p.jump=(p.jump+1)%10000
   }
   if(!hop)return;
   const h=hop,t=clamp((h.elapsed+=dt)/h.duration,0,1);
   p.x=h.x+t*h.dx;p.z=h.z+t*h.dz;
   pet.x=h.from.x+(h.x+h.dx-h.dir-h.from.x)*t;
   pet.z=h.from.z+(h.z+h.dz-h.from.z)*t;
   pet.y=h.from.y*(1-t)+4*t*(1-t)*.81;
   pet.exit=true
  },
  // Called before side collision. Permit landing only with the feet
  // above the actual roof, windscreen or hood. Rising through doors is
  // never a way to board. Keep a small margin at the edge on dismount.
  test(vehicle,x,z,air,dt,gravity){
   if(!air)return false;
   if(hop)return true;
   const same=vehicle===car;
   const m=vehicle.model,top=vehicle.group.position.y+motorTop21(m,x);
   const over=Math.abs(x)<=m.length-.035&&Math.abs(z)<=(x<m.roof0||x>m.roof1?.84:.745);
   if(!same&&(!air.flying||air.y<top-.075))return false;
   if(!over)return same||air.y>=top-.075;
   const reaching=air.flying&&air.v-gravity*dt<=0&&air.y+dt*(air.v-.5*gravity*dt)<=top+.00001;
   if(!same&&!reaching)return true;
   if(!same)side=z>0?-1:1;
   car=vehicle;lx=x;lz=z;
   if(z*side>.115)side=-side;
   // The dog rides on the flatter roof, even when its owner takes the hood.
   const dogX=x<(m.roof0+m.roof1)/2?m.roof1-.32:m.roof0+.34;
   place(car,dogX,side*.46,pet);
   pet.y=vehicle.group.position.y+m.top;
   pet.r=Math.PI/2+vehicle.group.rotation.y;pet.exit=false;
   floor[0]=top;contact=true;
   return true
  },
  finish(){if(car&&!contact)clear()}
 }
}
