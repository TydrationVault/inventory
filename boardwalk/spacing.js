// Raw room samples are read-only. The collision pass runs *after* interpolation,
// so a delayed packet cannot briefly draw one player inside another.
const separation=1.02, clearance=separation+.003;
const square=separation*separation;
const near=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const before=(a,b)=>a.priority-b.priority||(a.id<b.id?-1:a.id>b.id?1:0);

function overlap(list,limit,x,z,y){
 for(let j=0;j<limit;j++){
  const q=list[j].position,dx=x-q.x,dz=z-q.z;
  if((y===undefined||Math.abs(q.y-y)<1.9)&&dx*dx+dz*dz<square)return q
 }
}

export function separate(list,valid,stacked=false){
 // Give an angler first claim, then a standing player. For equal priorities
 // every peer uses the same ordering, even when their join order differs.
 list.sort(before);
 for(let i=1;i<list.length;i++){
  const p=list[i].position,y=stacked?p.y:undefined,q=overlap(list,i,p.x,p.z,y);if(!q)continue;
  const place=(x,z)=>{
   if(overlap(list,i,x,z,y))return false;
   if(stacked){
    const floor=valid(x,z,y);
    if(!floor||Math.abs(floor[0]-y)>.66)return false
   }else if(!valid(x,z))return false;
   p.x=x;p.z=z;return true
  };
  const dx=p.x-q.x,dz=p.z-q.z,r=Math.hypot(dx,dz);
  // Preserve sideways momentum. A head-on approach simply stops.
  if(r>.001&&place(q.x+clearance*dx/r,q.z+clearance*dz/r))continue;
  // At the railing prefer the last clear footing to jumping over a group.
  const a=list[i];
  if(a.priority===2&&Number.isFinite(a.lastX+a.lastZ)&&Math.hypot(p.x-a.lastX,p.z-a.lastZ)<.45&&place(a.lastX,a.lastZ))continue;
  // Simultaneous reconnects, rails and tight groups need alternate directions.
  const base=r>.001?Math.atan2(dz,dx):i*2.39996323;
  search:for(let ring=1;ring<=3;ring++){
   for(let j=0;j<24;j++){
    const theta=base+((j+1)>>1)*(j%2?1:-1)*Math.PI/12;
    if(place(q.x+ring*clearance*Math.cos(theta),q.z+ring*clearance*Math.sin(theta)))break search
   }
  }
 }
}

// One mark per player. On an exact tie the same ID wins in each client.
// The room still decides which poses get relayed; the database owns the cast.
export function fishingAccess(me,id,others,spots,shop,isFishing,active=-1){
 const counter=(me.x-shop.x)*(shop.s??1)>=-.12&&near(me,shop)<=2.8;
 const spot=spots.findIndex((p,i)=>!p.retired&&(!p.quest||i===active)&&near(p,me)<=1.08);
 if(spot<0)return {shop:counter,spot:-1,occupied:false};
 const p=spots[spot],d=near(p,me);
 for(const a of others.values()){
  const range=Math.min(near(p,a.target),near(p,a.position));
  if(range>1.1)continue;
  if(isFishing(a.kind)||range<d-.003||Math.abs(d-range)<=.003&&a.id<id)
   return {shop:false,spot:-1,occupied:true}
 }
 return {shop:false,spot,occupied:false}
}

export function castYaw(target,spots){
 let best=Infinity,yaw=target.yaw;
 for(const p of spots){
  const d=near(target,p);
  if(d<best){best=d;yaw=p.yaw}
 }
 return yaw
}
