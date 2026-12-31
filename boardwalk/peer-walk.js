// Someone else's walk, played back from their position packets.
// Packets never arrive evenly. Reaching each one and waiting for the next
// made a runner stop and start several times a second. Follow the same
// waypoints at a steady measured pace instead, a fraction of a second
// behind, and only stop where the other player really stopped.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function peerWalk(){
 const line=[],pool=[];
 let pace=0,run=0,span=0,every=.1,spread=.02,speed=0,going=false,since=0;
 const take=()=>pool.pop()||{x:0,z:0,yaw:null,jump:null};
 function shift(){const n=line.shift();pool.push(n);return n}
 return {
  // True while there is still ground to cover from earlier packets.
  get busy(){return line.length>0},
  get last(){return line[line.length-1]},
  clear(){while(line.length)shift();pace=run=span=speed=0;going=false},
  // Something else decides the facing now, such as the fishing rail.
  face(){for(const n of line)n.yaw=null},
  // `from` is the previous target, or where the avatar stands at rest.
  add(from,x,z,elapsed,moving,yaw,jump){
   const d=Math.hypot(x-from.x,z-from.z);
   if(!going&&!line.length){run=span=pace=speed=0;since=0;elapsed=Math.min(elapsed,every)}
   if(moving&&going){
    const t=clamp(elapsed,.02,.4);
    spread+=(Math.min(.2,Math.abs(t-every))-spread)*.18;
    every+=(clamp(t,.05,.3)-every)*.1
   }
   if(d>.004){run=run*.82+d;span=span*.82+clamp(elapsed,.02,.4);pace=clamp(run/span,.4,16)}
   going=moving;
   if(d<.0005&&!line.length&&jump==null)return false;
   const n=take();n.x=x;n.z=z;n.yaw=yaw;n.jump=jump;n.y=null;line.push(n);
   return true
  },
  // Moves p. Calls reached(node) at each waypoint. Returns the yaw to face.
  step(p,dt,reached){
   if(!line.length){speed=0;return null}
   let left=0,x=p.x,z=p.z;
   for(const n of line){left+=Math.hypot(n.x-x,n.z-z);x=n.x;z=n.z}
   since+=dt;
   const hold=clamp(every+spread*2.2,.1,.32),want=pace*hold;
   // Gather a short lead before the first step. A single small nudge
   // must not wait for a second packet that will never come.
   if(!speed&&going&&left<want*.75&&since<hold)return line[0].yaw;
   let aim=pace;
   if(going)aim*=clamp(1+.55*(left/Math.max(.02,want)-1),.6,1.45);
   else aim*=clamp(left/Math.max(.02,want),1,1.6);
   // After a gap, get back up to pace like a runner, not like a spring.
   speed=speed?speed+Math.min((aim-speed)*(1-Math.exp(-dt*7)),dt*15):pace;
   // Running short: ease off rather than stop dead and start again.
   if(going)speed=Math.min(speed,Math.max(.25,left/.09));
   // Arrive on a whole step. A sliver of movement reads as a new start.
   if(!going){const n=Math.max(1,Math.round(left/(speed*dt)));speed=left/n/Math.max(.001,dt)}
   let go=speed*dt+1e-7,yaw=line[0].yaw;
   while(line.length){
    const n=line[0],dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz);
    yaw=n.yaw;
    if(d>go){p.x+=dx/d*go;p.z+=dz/d*go;break}
    p.x=n.x;p.z=n.z;go-=d;reached?.(n);shift()
   }
   if(!line.length&&!going)speed=0;
   return yaw
  }
 }
}
