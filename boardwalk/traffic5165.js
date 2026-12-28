// Traffic yields to walkers. Each scene owns its own car positions, so
// roadside clearances never affect rooms, minigames or remote world state.
import {streetRide21} from './street-surf21.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
const tau=Math.PI*2,black=0x11171f,trim=0x202c38,steel=0xadbdc4,tyre=0x19212a,glass=0x21394f;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=n=>(n=clamp(n),n*n*(3-2*n));
function wheel(parent,x,r){
 const b=batch();
 for(const s of [-1,1]){
  const axle=(from,to,a,c,t,n=18)=>b.tube(0,0,from*s,0,0,to*s,a,c,t,n);
  axle(.624,.682,r-.031,r,tyre);axle(.682,.858,r,r,0x11151a);
  axle(.858,.891,r,r-.029,tyre);
  axle(.891,.893,r*.702,r*.68,steel);
  axle(.894,.898,r*.61,r*.61,trim);
  for(let i=0;i<7;i++){
   const pt=(a,R,Z)=>[R*r*Math.cos(tau*a/7),R*r*Math.sin(tau*a/7),s*Z];
   b.panel(pt(i-.2,.12,.921),pt(i-.035,.65,.906),pt(i+.25,.648,.904),pt(i+.16,.125,.921),i%2?0xd1d5da:0x93acba)
  }
  axle(.908,.927,.081,.071,steel,10);axle(.927,.934,.053,.051,trim,10)
 }
 const mesh=b.mesh(parent);mesh.position.set(x,r,0);mesh.receiveShadow=true;return mesh
}
function automobile(scene,type,color,contact){
 const group=new T.Group();group.name='Shore Street • '+type;scene.add(group);
 const van=type==='Shuttle',suv=type==='Wagon',tall=van||suv;
 const r=van?.362:suv?.347:.315,a=van?1.516:suv?1.4:1.336,f=a+.89,h=tall?.994:.881,top=van?1.815:suv?1.669:1.418;
 const b=batch(),back=tall?-f+.151:-f+.38,front=f-.834;
 const roof0=van?-f+.344:suv?-f+.564:-1.032,roof1=van?.46:suv?.454:.289;
 const wheels=[wheel(group,-a,r),wheel(group,a,r)];
 const belt=0x172739,light=batch(),tail=batch(),brakes=batch();
 // Rim-to-rim rocker panel with moulded fenders and open wheel wells.
 const R=r+.072,xs=[-f,-f+.092,-f+.27];
 for(const axle of [-a,a]){
  for(let j=0;j<=10;j++)xs.push(axle-R*Math.cos(Math.PI*j/10));
  if(axle<0)xs.push(-.106)
 }
 xs.push(f-.214,f-.067,f);
 const shoulder=x=>h-.113*clamp((x-1.4)/.94)**1.6-.056*clamp((-x-1.6)/.75)**2;
 function edge(k,i,s){
  const x=xs[k],X=Math.abs(x),delta=Math.abs(X-a);
  const yy=delta<R+.0001?r+Math.sqrt(Math.max(0,R*R-delta*delta)):.216;
  const y=shoulder(x),width=.926-.155*clamp((X-f+.282)/.282)**2;
  return [x,[yy,yy+.044,y-.068,y-.026,y][i],s*(width+[0,.011,0,-.036,-.088][i])]
 }
 const bodyShade=new T.Color(color).multiplyScalar(.654).getHex();
 for(let i=1;i<xs.length;i++){
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const arch=Math.abs(Math.abs((xs[i]+xs[i-1])*.5)-a)<R;
   b.panel(edge(i-1,j,s),edge(i,j,s),edge(i,j+1,s),edge(i-1,j+1,s),[arch?trim:bodyShade,color,bodyShade,color][j])
  }
  b.panel(edge(i-1,4,-1),edge(i,4,-1),edge(i,4,1),edge(i-1,4,1),color)
 }
 b.box(0,.346,0,2*f-.081,.241,1.45,black);
 // Two-tone glazing, windscreen posts, shoulder strips and pillars.
 const roof=(X,s,y=0)=>[X,top+y,.699*s],sill=(X,s)=>[X,shoulder(X),.842*s];
 const interpolate=(p,q,t)=>p.map((v,i)=>v*(1-t)+q[i]*t);
 for(const s of [-1,1]){
  b.panel(sill(back,s),sill(front,s),roof(roof1,s),roof(roof0,s),glass);
  const at=(u,y,offset=0)=>{
   const p=interpolate(sill(back,s),sill(front,s),u),q=interpolate(roof(roof0,s),roof(roof1,s),u);
   const m=interpolate(p,q,y);m[2]+=s*offset;return m
  };
  for(const [bottom,upper,c] of [[0,.069,belt],[.069,.094,steel],[.097,.535,0x233c51],[.535,.89,0x355774],[.89,.95,black],[.95,1,color]]){
   b.panel(at(0,bottom,.014),at(1,bottom,.014),at(1,upper,.014),at(0,upper,.014),c)
  }
  for(const [u,w,c] of [[0,.035,color],[.52,.034,black],[.963,.037,color],...(tall?[[.218,.031,trim]]:[])])
   b.panel(at(u,0,.02),at(u+w,0,.02),at(u+w,1,.02),at(u,1,.02),c);
  for(const [u,y] of [[.18,h-.142],[.553,h-.142]]){
   const x=back+u*(front-back);
   b.box(x,y,s*.931,.198,.042,.032,steel);
   b.box(x-.173,(h+.252)/2,s*.931,.012,h-.252,.007,bodyShade);
  }
  // A pair of thin reflected streaks follow the window rake.
  for(const u of [.106,.364,.749])for(const d of [0,.031]){
   const j=u+d;
   b.panel(at(j,.573,.0156),at(j+.014,.573,.0156),at(j+.049,.887,.0156),at(j+.035,.887,.0156),0x45677e)
  }
  b.box(-.03,.344,s*.94,2*a-2*R,.072,.022,trim);
  b.box(.876,h+.107,s*.891,.157,.07,.182,trim);
  b.box(.913,h+.153,s*1.002,.147,.129,.212,color);
  b.box(.836,h+.153,s*1.002,.011,.093,.177,steel);
  if(tall){
   b.tube(roof0+.24,top+.061,s*.546,roof1-.142,top+.061,s*.546,.028,.03,steel,6);
   for(const x of [roof0+.24,roof1-.142])b.box(x,top+.028,s*.546,.118,.068,.068,trim)
  }
  b.box(s*f,.413,0,.131,.131,1.647,trim);
  b.box(s*(f+.012),.514,0,.116,.057,1.655,color);
  b.box(s*f,.29,0,.094,.076,1.53,bodyShade);
  b.box(s*(f+.068),.47,0,.026,.178,.395,0xf6f4d6);
  for(let i=-2;i<=2;i++){
   const u=i*.054;
   b.box(s*(f+.084),.47,u,.009,.076,.03,0x27404b);
   b.box(s*(f+.091),.487,u,.009,.022,.011,0xf6f4d6)
  }
  b.box(s*(f+.085),.533,0,.009,.013,.352,0x4888ad)
 }
 b.panel(roof(roof0,-1),roof(roof1,-1),roof(roof1,1),roof(roof0,1),color);
 for(const s of [-1,1]){
  const x=s*f;
  b.box(x,.559,0,.055,shoulder(x)-.319,1.549,color);
  const lo=s===1?front:back,hi=s===1?roof1:roof0;
  const p=(side,t)=>interpolate(sill(lo,side),roof(hi,side),t);
  for(const [l,H,col] of [[0,.093,black],[.093,.459,0x27445e],[.459,.904,0x41657a],[.904,.975,trim],[.975,1,color]])
   b.panel(p(-1,l),p(1,l),p(1,H),p(-1,H),col);
  for(const e of [-1,1]){
   b.tube(...sill(lo,e),...roof(hi,e),.045,.034,color,6);
   b.box(x+s*.027,.694,e*.586,.056,.157,.359,black);
   if(s===1){
    light.box(x+.061,.715,e*.583,.019,.052,.341,0xfff2c0);
    light.box(x+.061,.669,e*.719,.019,.074,.057,0xffc76c)
   }else{
    b.box(x-.059,.692,e*.588,.019,.117,.336,0xac1935);
    tail.box(x-.073,.715,e*.589,.015,.043,.319,0xf4433e);
    brakes.box(x-.073,.664,e*.589,.015,.045,.319,0xff4742)
   }
  }
 }
 b.box(f+.035,.676,0,.04,.183,.852,black);
 for(let i=0;i<3;i++)b.box(f+.062,.614+.061*i,0,.014,.014,.807,steel);
 b.tube(f+.054,.678,0,f+.085,.678,0,.063,.049,steel,9);
 b.box(-f-.039,.696,0,.019,.028,.86,steel);
 if(suv)b.box(roof0,top,0,.205,.058,1.41,color);
 const shell=b.mesh(group);shell.receiveShadow=true;
 light.mesh(group,true);tail.mesh(group,true);const brake=brakes.mesh(group,true);
 const shadow=contact(6.62,2.86,.69);shadow.position.y=.015;group.add(shadow);
 let door;
 if(van){
  const gate=batch(),inside=batch();
  inside.box(-.54,.624,-.955,.858,.775,.018,black);
  inside.box(-.54,.351,-.975,.864,.103,.091,steel);
  inside.panel([-.972,h,-.961],[-.108,h,-.961],[-.108,top-.105,-.765],[-.972,top-.105,-.765],black);
  // Seat backs and a lit step are visible as the door slides open.
  for(let i=0;i<2;i++){
   const x=-.762+.397*i;
   inside.box(x,.677,-.979,.32,.51,.031,0x233448);
   inside.box(x,1.075,-.956,.198,.192,.03,0x2a3b51);
   inside.box(x,.474,-1.01,.338,.079,.018,0x435668)
  }
  inside.mesh(group);
  gate.box(-.54,.618,-.979,.89,.763,.032,color);
  gate.panel([-.985,h,-.992],[-.095,h,-.992],[-.095,top-.07,-.789],[-.985,top-.07,-.789],glass);
  gate.box(-.54,h-.043,-1,.89,.042,.033,steel);
  gate.box(-.253,h-.168,-1,.196,.037,.038,steel);
  gate.box(-.54,.311,-1,.89,.056,.025,trim);
  door=gate.mesh(group)
 }
 return {group,r,roof0,roof1,front,back,shoulder,length:f,width:van?1.06:.98,top,step(distance,stop,open){
  for(const axle of wheels)axle.rotation.z=(axle.rotation.z-distance/r)%tau;
  brake.visible=stop;
  if(door){door.position.z=-.061*smooth(open*4);door.position.x=-.955*smooth((open-.15)/.85)}
 }}
}
// Camera line-of-sight test for pedestrians and seaside props only.
export function between(cam,me,p,rx,rz,h){
 if(!me||!cam)return false;
 const q=cam.position;
 let lo=0,hi=1;
 for(let k=0;k<3;k++){
  const a=k===0?q.x:k===1?q.z:q.y,b=k===0?me.x:k===1?me.z:me.y+.97;
  const x=k===0?p.x:k===1?p.z:p.y+h*.5;
  const r=k===0?rx:k===1?rz:h*.5;
  if(Math.abs(b-a)<.00001){if(Math.abs(x-a)>r)return false;continue}
  const u=(x-r-a)/(b-a),v=(x+r-a)/(b-a);
  lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  if(hi<lo)return false
 }
 return true
}
// World reads this before publishing movement and placing the camera.
export const streetTraffic=new WeakMap();
function streetClearance(cars){
 const radius=.43,ride=streetRide21();
 let lift=0;
 return {
  ride,
  // Slide the local capsule against the closest point on a moving,
  // oriented car. Keep the player's progress parallel to the door.
  slide(q,valid,oldX,oldZ,air,dt,gravity){
   if(ride.exiting)return;
   if(q.z< -26.5||q.z> -16.6){ride.clear();return}
   for(const vehicle of cars){
    const {group,model,off}=vehicle;
    const p=group.position,dx=q.x-p.x,dz=q.z-p.z;
    if(off||Math.abs(dx)>3.3||Math.abs(dz)>2.2)continue;
    const c=Math.cos(group.rotation.y),s=Math.sin(group.rotation.y);
    const x=dx*c-dz*s,z=dx*s+dz*c,L=model.length,W=model.width;
    if(ride.test(vehicle,x,z,air,dt,gravity))continue;
    const u=x-clamp(x,-L,L),v=z-clamp(z,-W,W),d=Math.hypot(u,v);
    if(d>=radius)continue;
    let a,b;
    if(d>.00001){a=u*(radius/d-1);b=v*(radius/d-1)}
    else if(L-Math.abs(x)<W-Math.abs(z)){a=(x<0?-1:1)*(L+radius)-x;b=0}
    else{a=0;b=(z<0?-1:1)*(W+radius)-z}
    const tx=q.x+c*a+s*b,tz=q.z-s*a+c*b;
    if(valid(tx,tz)){q.x=tx;q.z=tz}
    else if(valid(oldX,oldZ)){q.x=oldX;q.z=oldZ}
   }
   ride.finish()
  },
  // Raise just the camera boom when looking through a roof. Do not hide
  // the car or modify the player's chosen pitch and zoom.
  tilt(eye,dx,dz,range,pitch,dt){
   let want=0;
   if(eye.z>=-27.5&&eye.z<-12)for(const {group,model,off} of cars){
    if(off)continue;
    const p=group.position,x=p.x-eye.x,z=p.z-eye.z;
    if(Math.abs(x)>range+4||Math.abs(z)>range+3)continue;
    const along=x*dx+z*dz;
    const reach=model.length*Math.abs(dx)+model.width*Math.abs(dz);
    if(along+reach<0||along-reach>range+1)continue;
    const side=Math.abs(x*dz-z*dx)-model.length*Math.abs(dz)-model.width*Math.abs(dx);
    const fade=smooth(1-side/1.45)*smooth(range+1-along+reach);
    const distance=Math.max(.42,along-reach,Math.hypot(Math.max(0,Math.abs(x)-model.length),Math.max(0,Math.abs(z)-model.width)));
    const clear=clamp(Math.atan2(model.top+.13-eye.y,distance),0,1.09);
    want=Math.max(want,(clear-pitch)*fade)
   }
   lift+=(want-lift)*(1-Math.exp(-dt*(want>lift?17:7)));
   return Math.min(lift,Math.max(0,1.09-pitch))
  }
 }
}
export function transport(scene,contact,parties){
 const end=118;
 const cars=[
  [1,-85,7.4,'Sport',0xc64431],[1,-21,8.12,'Wagon',0x3d647a],
  [1,21,7.66,'Sport',0xe8e5dd],[1,89,8.24,'Wagon',0x205d59],
  [-1,-49,7.98,'Sport',0x3f5496],[-1,6,7.24,'Wagon',0xdda036],
  [-1,18.94,7.76,'Shuttle',0x196e80,parties[0]],
  [-1,62,7.81,'Shuttle',0xf4eadd,parties[1]],
  [-1,-91,7.4,'Shuttle',0xd17231,parties[2]],
 ].map(([dir,x,cruise,type,c,party],i)=>{
   const model=automobile(scene,type,c,contact),group=model.group;
   const lane=-22-dir*1.92;
   group.position.set(x,-.02,lane);group.rotation.y=dir>0?0:Math.PI;
   return {model,group,dir,lane,cruise,party,stopped:0,armed:!party||party.ready,off:false,speed:i===6?0:cruise}
 });
 const street=streetClearance(cars);
 streetTraffic.set(scene,street);
 let advanced;
 // World advances the cars ahead of moving-platform collision. A standalone
 // visitor scene may still run this routine in its own animation loop.
 return street.drive=(dt,me,others,time)=>{
  if(time!=null&&advanced===time)return;
  advanced=time;
  for(const car of cars){
   const {model,group,dir,lane,party,cruise}=car;
   const p=group.position;
   if(car.off){
    if(party&&!party.ready||cars.some(c=>c!==car&&!c.off&&c.dir===dir&&Math.abs(c.group.position.x+end*dir)<11))continue;
    car.off=false;car.armed=true;p.x=-end*dir;car.speed=cruise
   }
   let gap=Infinity;
   const pedestrian=q=>{
    if(!q||q.y>.32||q.z> -17.18||q.z< -26.82||Math.abs(q.z-p.z)>2.16)return;
    const d=(q.x-p.x)*dir;
    if(d>0)gap=Math.min(gap,d-3.8);
    else if(d>=-model.length-.44&&Math.abs(q.z-p.z)<model.width+.56)gap=0
   };
   if(street.ride.carrier!==car&&!street.ride.exiting)pedestrian(me);
   if(others)for(const actor of others.values())pedestrian(actor.pivot?.position);
   for(const next of cars)if(next!==car&&!next.off&&next.dir===dir){
    const d=(next.group.position.x-p.x)*dir;
    if(d>0)gap=Math.min(gap,d-6.57)
   }
   const dock=car.armed&&party?.ready?Math.max(0,p.x-party.stop):Infinity;
   const clear=Math.max(0,Math.min(gap,dock)),goal=Math.min(cruise,Math.sqrt(6.34*clear),clear*3.4);
   car.speed+=clamp(goal-car.speed,-6.2*dt,2.52*dt);
   const step=Math.min(car.speed*dt,clear);
   if(!clear)car.speed=0;
   p.x+=dir*step;
   let open=0;
   if(party){
    const dist=p.x-party.stop;
    const inset=!car.armed&&!car.merging?0:smooth(1-Math.abs(dist)/(dist<0?7.8:9.48));
    p.z=lane+.933*inset;
    if(dist< -8)car.merging=false;
    group.rotation.y=Math.PI-.16*inset*(1-inset)*4*(dist<0?-1:1);
    if(dock<.035&&gap>.01||car.stopped){
     p.x=party.stop;car.speed=0;
     car.stopped+=dt;
     const j=car.stopped;
     if(j>=.56&&j-dt<.56)party.serve();
     const close=1.12+party.size*.76;
     open=smooth(j/.49)*smooth((close+.59-j)/.56);
     if(j>close+.68){car.stopped=0;car.armed=false;car.merging=true}
    }
   }
   model.step(step,goal<car.speed-.3||car.speed<.25,open);
   // The wrap point is more than 50 metres past the playable street.
   car.off=p.x*dir>end;
   group.visible=!car.off
  }
 }
}
