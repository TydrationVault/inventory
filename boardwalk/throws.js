// Input and landing model in the stand's local frame. The ten-thousandth
// quantization is shared with game_finish. No coordinates can award tickets.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*1e4)/1e4;
export function swipe(dx,up,milliseconds,height){
 // Normalize by gesture length, not the screen's physical pixel density.
 // A straight stroke of one unit in ~220 ms reaches the middle row.
 const unit=clamp(.225*height,88,210);
 if(up<unit*.18)return null;
 const reach=up/unit,speed=reach*220/clamp(milliseconds,115,530);
 return {x:round(clamp(dx/unit,-.88,.88)),y:round(clamp(.77*(1-reach),-.89,.89)),
  p:round(clamp(.5+.155*(speed-1),.15,.84))}
}
export function shotFor(id,x,y,power){
 // The official basketball contract takes lateral aim and a single
 // depth value. Combine vertical aim and timing BEFORE simulating the arc.
 const hoop=id==='hoops';
 return {x:round(x),y:hoop?0:round(y),p:round(hoop?clamp(.5+(power-.5)*1.12+(y-1.65)*.45,0,1):power)}
}

// Gentle hand movement in metres at the bottles. The clocks run throughout
// the round, including between attempts. No adjustment on release.
export function ringShot(x,y,power,seconds,gain=1,tank=false){
 const dx=.136*Math.sin(seconds*.83)+.037*Math.sin(seconds*1.31+.9);
 const dz=.149*Math.sin(seconds*.71+1.27)+.041*Math.sin(seconds*1.06-.32);
 if(tank)return shotFor('dunk',clamp(x+gain*dx,-1.4,1.68),clamp(y+gain*dz,.12,1.75),power);
 return shotFor('rings',clamp(x+gain*dx,-.88,.88),clamp(y+gain*dz,-.89,.89),power)
}

// Cross section of a horizontal ring (R=.174, tube=.023) outside a bottle.
// The height of the supporting contact is the inverse of its lathed profile.
// A miss can rest on two shoulders but it cannot pass sideways into a neck.
export function support(distance){
 if(distance<.242)return .684;
 if(distance<.245)return .496;
 if(distance<.291)return .481-(distance-.245)*.068/.046;
 if(distance<.295)return .413-(distance-.291)*.033/.004;
 if(distance<.302)return .380-(distance-.295)*.308/.007;
 return .023
}
export function ringContact(h,stacked,offset,rests=[]){
 const r=Math.hypot(h.x-h.u,h.z-h.v),caught=!h.spent&&r<=.106000000001;
 // Bounce a ring off the closed center even on a perfectly centered shot.
 if(h.spent)return {x:h.x,y:.684,z:h.z,vx:1.05,vy:1.25,vz:.98,caught,offset,bed:.023,rests,u:h.u,v:h.v,seconds:0,rest:false,glass:true,wood:false};
 const near=!caught&&r<.242;
 const bed=.023+stacked*.049;
 const pulse=near?1.08:0;
 return {x:h.x,y:.684,z:h.z,
  vx:near?(h.x-h.u)*pulse/r:0,vy:near?1.03:-2.75,vz:near?(h.z-h.v)*pulse/r:0,
  caught,offset,bed,rests,u:h.u,v:h.v,seconds:0,rest:false,glass:near||caught,wood:false}
}
export function dropRing(q,dt,cue){
 // Bound the contact solve independently of the renderer's FPS. Each pass
 // handles at most 4.2 ms so a dropped frame can't skip a shoulder.
 while(dt>1e-9&&!q.rest){
  const t=Math.min(1/240,dt);dt-=t;q.seconds+=t;
  const x0=q.x,z0=q.z,y0=q.y;
  q.vy-=9.81*t;q.y+=q.vy*t;
  q.x+=q.vx*t;q.z+=q.vz*t;
  let floor=.023,plastic=false;
  if(q.caught){
   // Once threaded, the body guides the ring inward. Constrain its inner
   // edge against the shoulder as the glass widens below the neck.
   const r=Math.hypot(q.x-q.u,q.z-q.v),clear=.106-.061*clamp((.51-q.y)/.098,0,1);
   const k=Math.min(Math.exp(-6*t),clear/Math.max(1e-8,r));
   q.x=q.u+(q.x-q.u)*k;q.z=q.v+(q.z-q.v)*k;
   floor=q.bed
  }else{
   // Reject horizontal penetration, including a step from a narrow gap
   // into a shoulder. Treat resting rings as finite, stackable obstacles.
   let nx=0,nz=0;
   if(q.z<-.89){q.z=-.89;q.vz=Math.abs(q.vz)*.4;cue('woodHit')}
   if(q.z>1.14){q.z=1.14;q.vz=-Math.abs(q.vz)*.4}
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const dx=q.x-i*.54-q.offset,dz=q.z-j*.55,r=Math.hypot(dx,dz),s=support(r);
    if(s>floor){floor=s;nx=r?dx/r:1;nz=r?dz/r:0}
   }
   for(const ring of q.rests){
    const dx=q.x-ring.x,dz=q.z-ring.z,r=Math.hypot(dx,dz);
    if(r<.394&&floor<ring.y+.049){
     plastic=true;floor=ring.y+.049;nx=r?dx/r:1;nz=r?dz/r:0
    }
   }
   if(floor>q.y&&floor>.023){
    // Redirect a glancing hit; cancel inward speed into a neighbouring post.
    const vn=Math.min(0,q.vx*nx+q.vz*nz)-2.1*t;
    q.vx-=1.28*vn*nx;q.vz-=1.28*vn*nz;
    if(floor>y0+1e-8){
     q.x=x0;q.z=z0;floor=y0
    }
    if(plastic&&!q.plastic){q.plastic=true;cue('ring')}
    if(!plastic&&!q.glass){q.glass=true;cue('glass')}
   }
  }
  if(q.y<=floor){
   q.y=floor;
   if(floor===.023||q.caught){
    if(!q.wood){q.wood=true;cue(q.caught&&floor>.024?'ring':'woodHit')}
   }
   q.vy=Math.max(0,-q.vy*(q.caught?.19:.27));q.vx*=.86;q.vz*=.86;
   if(q.vy<.09&&Math.hypot(q.vx,q.vz)<.09)q.rest=true
  }
 }
 return q
}

// A light ring gains height before crossing the front row, slowing almost
// vertically over the chosen row. A heavier basketball only decelerates on
// approach. Sample all three paths from the exact hand and release time.
export function arc(out,from,to,t,gravity,duration,id){
 const u=id==='rings'?t*t*(3-2*t):id==='hoops'?t*(1+t*(1-t)):t;
 out.x=from.x+(to.x-from.x)*u;
 out.z=from.z+(to.z-from.z)*u;
 out.y=from.y+(to.y-from.y)*t+.5*gravity*duration*duration*t*(1-t);
 return out
}
