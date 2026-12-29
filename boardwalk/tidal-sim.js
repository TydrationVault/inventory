// The exact same course is used by the renderer, the fixed-step runner and
// authoritative replay. No rendering code or local clocks belong here.
export const WATER=1.30;
export const HZ=120;
export const RATES=Object.freeze([.72,1,1.18,1.36]);
export const FEES=Object.freeze([10,25,50,100]);
export const REWARDS=Object.freeze([50,125,250,0]);
export const LIMITS=Object.freeze([180,120,79,54]);
export const GATE=Object.freeze({x:100,z:30.2,y:.027});
export const START=Object.freeze({x:110,y:9.5,z:30.2,yaw:0});
const {min,max,hypot,sin,cos,PI,abs,sqrt}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
const pads=[],stages=[];
function pad(kind,x,z,y,w,d=w,more={}){
 const rx=kind==='blade'?hypot(w,d)*.5:w*.5;
 const rz=kind==='blade'?rx:d*.5+(kind==='shuttle'?1.65:0);
 const p={i:pads.length,kind,x,z,y,w,d,rx:rx+.08,rz:rz+.08,...more};
 pads.push(p);return p
}
function hub(x,z,y,yaw,size=3.6){
 return pad('hub',x,z,y,size,size,{yaw})
}
function stage(name){
 const p=pads[pads.length-1];
 p.stage=stages.length+1;
 stages.push({name,x:p.x,y:p.y,z:p.z,pad:p.i})
}
// Three separated lanes run through an 80 × 52 m basin. Keep the inner
// lanes clear of the outer walls even at full shuttle/sweeper extension.
const inner=12.44,center=27.4,outer=42.4;
hub(START.x,START.z,START.y,START.yaw,4);
for(let j=0;j<3;j++){
 pad('piston',j===1?109.31:110.95,25.22-4.32*j,9.23,2.12,2.12,{phase:2.45*j,round:true})
}
hub(110.6,inner,9.28,PI/2,4);
stage('Piston Steps');
for(let j=0;j<4;j++)pad('ball',116.75+6*j,inner,9.48,3.78,3.78,{phase:1.42*j,round:true});
hub(141.06,inner,9.22,PI/2,4);
stage('Crimson Bounce');
for(let j=0;j<2;j++)pad('turn',146.4+5.45*j,inner,9.28,4.04,4.04,{omega:j?-2.1:2.1,round:true});
stage('Rip Current');
pad('spring',156.74,inner,9.22,3.28,2.7);
hub(164.95,inner,9.68,PI,4);
stage('Launch Bay');
pad('sweep',164.95,19.84,9.41,7.35,7.35,{round:true});
hub(164.95,center,9.42,-PI/2,4.5);
stage('Sweep Shift');
pad('wall',156.85,center,9.42,11.73,2.04);
stage('Fist Bump');
pad('beam',144.24,center,9.31,12.59,1.38);
stage('Wrecking Crew');
for(let j=0;j<3;j++)pad('roller',135.23-4.275*j,center,9.58+.29*j,2.44,2.24,{omega:j===1?3:-3});
hub(121.875,center,10.18,PI,3.96);
stage('Log Jam');
pad('slide',121.875,34.9,9.16,2.22,11.06);
hub(121.875,outer,8.14,PI/2,3.96);
stage('Slipstream');
for(let j=0;j<3;j++)pad('shuttle',127.25+5.41*j,outer,8.55+.37*j,2.66,2.24,{phase:1.88*j});
stage('Switchback');
for(let j=0;j<2;j++)pad('blade',143.56+5.69*j,outer,9.39,4.12,1.65,{omega:j?-1.84:1.84});
stage('Barrel Roll');
pad('sweep',157.275,outer,9.21,8.61,8.61,{round:true});
stage('Double Trouble');
pad('finish',166.15,outer,9.11,4.96,4.38);
export const PADS=pads,STAGES=stages;
// Five by nine tiles on the finish platform. A touch on the green lip
// is safe, but only a grounded step onto the checks completes the run.
export const FINISH_TILE=.352;
export function onChecks(r){
 const p=pads[pads.length-1];
 return r.grounded&&r.support===p.i&&abs(r.x-p.x)<=2.5*FINISH_TILE&&
  abs(r.z-p.z)<=4.5*FINISH_TILE&&abs(r.y-p.y)<.001
}

// yaw is the direction of travel, measured from negative Z.
// Rotation around the renderer's Y axis has the opposite sign.
export function courseYaw(r){return r.lane}
export function padPose(p,t,out={}){
 let x=p.x,y=p.y,z=p.z,rot=0,sx=0,sz=0;
 switch(p.kind){
  case 'piston':y+=.44*sin(3.7*t+p.phase);break;
  case 'ball':y+=.13*sin(2.55*t+p.phase);break;
  case 'turn':case 'blade':rot=t*p.omega;break;
  case 'spring':sx=.2+.105*sin(4.16*t);break;
  case 'roller':rot=t*p.omega;break;
  case 'slide':sz=-2.04/p.d;sx=.105*sin(2.92*t);break;
  case 'shuttle':z+=1.65*sin(1.92*t+p.phase);sx=.18*cos(1.92*t+p.phase);break;
 }
 out.x=x;out.y=y;out.z=z;out.rot=rot;out.sx=sx;out.sz=sz;
 return out
}
// All moving strike surfaces are parameterized by the shared race clock.
export const SWEEPS=[
 {x:164.95,z:19.84,y:10.06,len:3.5,speed:2.54,phase:.22},
 {x:157.275,z:outer,y:9.88,len:4.1,speed:-2.86,phase:1.2},
 {x:157.275,z:outer,y:9.88,len:4.1,speed:-2.86,phase:1.2+PI}
];
export const PUNCHES=[161.075,157.01,152.95].map((x,i)=>({x,y:10.46,z:center+2.26,phase:i*2.26}));
export const SWINGS=[147.075,141.29].map((x,i)=>({x,y:14.36,z:center,phase:i*2.1,rate:i?2.57:2.33}));
export const sweepAngle=(h,t)=>h.phase+t*h.speed;
export const punchZ=(h,t)=>h.z-2.91*clamp((cos(t*3.91+h.phase)+.09)*1.46,0,1);
export const swingAngle=(h,t)=>1.018*sin(h.rate*t+h.phase);
export const SWING_LENGTH=4.08;

export function createRunner(tier=1){
 return {...START,rate:RATES[tier]??1,vx:0,vy:0,vz:0,grounded:true,stage:0,finished:false,wet:false,hit:null,pad:0,
  total:pads.length-1,support:0,timeOn:0,buffer:0,coyote:0,jumpHeld:false,lane:0,events:[],
  target:{x:pads[1].x,y:pads[1].y,z:pads[1].z}}
}
const poseA={},poseB={};
function height(p,k,x,z,margin){
 let dx=x-k.x,dz=z-k.z;
 if(p.round){
  const d=dx*dx+dz*dz;
  if(p.kind==='ball'){
   const radius=p.w/2;
   if(d>(1.49+margin)**2)return -100;
   return k.y+sqrt(max(0,radius*radius-d))-radius
  }
  if(d>(p.w/2+margin)**2)return -100;
 }else{
  if(p.kind==='blade'){
   const c=cos(k.rot),s=sin(k.rot);
   [dx,dz]=[c*dx-s*dz,s*dx+c*dz]
  }
  if(abs(dx)>p.w/2+margin||abs(dz)>p.d/2+margin)return -100;
  if(p.kind==='roller'){
   if(abs(dz)>.84+margin)return -100;
   return k.y+sqrt(max(0,(p.d/2)**2-dz*dz))-p.d/2
  }
 }
 return k.y+k.sx*dx+k.sz*dz
}

function strike(r,kind,vx,vy,vz){
 r.hit={kind,vx,vy,vz};r.vx=vx;r.vy=vy;r.vz=vz;
 r.grounded=false;r.support=-1;r.events.push('hit')
}
function contacts(r,t){
 for(const h of SWEEPS){
  const x=r.x-h.x,z=r.z-h.z;
  if(abs(x)>h.len+.55||abs(z)>h.len+.55||r.y>h.y+.17||r.y+1.72<h.y-.19)continue;
  const a=sweepAngle(h,t),c=cos(a),s=-sin(a),k=clamp(x*c+z*s,0,h.len);
  if(hypot(x-k*c,z-k*s)<.427){
   const speed=Math.sign(h.speed)*(5.9+1.21*k);
   return strike(r,'sweep',speed*s,5.84,-speed*c)
  }
 }
 for(const h of PUNCHES){
  if(abs(r.x-h.x)>.827||r.y>h.y+.55||r.y+1.69<h.y-.55)continue;
  if(r.z>punchZ(h,t)-.56&&r.z<h.z+.39)return strike(r,'punch',-1.42,4.92,-8.15)
 }
 for(const h of SWINGS){
  if(abs(r.x-h.x)>1.22)continue;
  const a=swingAngle(h,t),zz=h.z+SWING_LENGTH*sin(a),yy=h.y-SWING_LENGTH*cos(a);
  const dy=yy-clamp(yy,r.y+.26,r.y+1.5);
  if(hypot(r.x-h.x,dy,r.z-zz)<1.157){
   return strike(r,'pendulum',-1.88,5.81,(cos(t*h.rate+h.phase)>0?1:-1)*7.66)
  }
 }
}

const speed=7.7,gravity=16.6;
function advance(r,dt,t,x,z){
 const oldX=r.x,oldZ=r.z,oldY=r.y,base=pads[r.support],landed=!!base;
 let carryX=0,carryZ=0;
 if(landed){
  r.timeOn+=dt;r.coyote=.082;
  // t is obstacle time. Advance the support by the same scaled interval
  // as its mesh. Gravity, input, jumps and player movement use real dt.
  const step=dt*r.rate;
  const now=padPose(base,t,poseA),before=padPose(base,t-step,poseB);
  if(base.omega&&base.kind!=='roller'){
   const dx=r.x-base.x,dz=r.z-base.z;
   const a=base.omega*step*(base.kind==='turn' ? .92 : 1),c=cos(a),s=sin(a);
   carryX=dx*(c-1)+dz*s;carryZ=dz*(c-1)-dx*s
  }else if(base.kind==='roller'){
   carryZ=-base.omega*step*.74;
  }else{
   carryX=now.x-before.x;carryZ=now.z-before.z
  }
 }else r.coyote=max(0,r.coyote-dt);
 const slide=base?.kind==='slide';
 if(slide){
  r.vz=min(8.7,r.vz+dt*(7.35+4*z));
  r.vx=clamp(r.vx+(x*8.25-poseA.sx*14)*dt,-3.9,3.9)*Math.exp(-dt*1.7)
 }else{
  const gain=1-Math.exp(-(landed?19:7.6)*dt);
  r.vx+=(speed*x-r.vx)*gain;r.vz+=(speed*z-r.vz)*gain
 }
 if(r.buffer>0&&r.coyote>0&&!slide){
  r.buffer=0;r.coyote=0;r.support=-1;r.grounded=false;
  r.vy=6.91;r.vx+=carryX/dt*.24;r.vz+=carryZ/dt*.24;r.events.push('jump')
 }
 r.buffer=max(0,r.buffer-dt);
 r.x+=r.vx*dt+carryX;r.z+=r.vz*dt+carryZ;
 // Keep the stair landing behind the start line out of timed play.
 // The two open sides still let missed jumps fall clear into water.
 if(r.pad===0&&abs(r.z-START.z)<2.25&&r.x<108.12){
  r.x=108.12;r.vx=max(0,r.vx)
 }
 r.vy-=gravity*dt;r.y+=r.vy*dt;
 let chosen=-1,top=-100;
 if(r.vy<=0){
  for(const p of pads){
   // The chute overlaps its entry lip slightly. Carry forward across
   // that seam so it cannot apply a second landing or a mid-slide jump.
   if(slide&&r.vz>0&&p.i===base.i-1)continue;
   if(abs(p.x-r.x)>p.rx||abs(p.z-r.z)>p.rz)continue;
   const h=height(p,padPose(p,t,poseA),r.x,r.z,.074);
   if(h<top||h<r.y-(p===base ? .17 : .019)||h===-100)continue;
   if(oldY+(p===base ? .28 : .16)<h)continue;
   chosen=p.i;top=h
  }
 }
 r.support=chosen;r.grounded=chosen>=0;
 if(r.grounded){
  const p=pads[chosen];
  if(base!==p){
   r.timeOn=0;
   if(!base&&r.vy<-2)r.events.push('land');
   if(p.kind==='slide')r.events.push('slide')
  }
  r.y=top;r.vy=0;
  if(chosen===r.pad+1&&(p.kind!=='finish'||onChecks(r))){
   r.pad=chosen;
   if(p.stage){r.stage=p.stage;r.events.push('stage')}
   if(p.kind==='finish'&&r.stage===stages.length){
    r.finished=true;r.events.push('finish')
   }
  }
  if(p.yaw!=null&&p.i<=r.pad)r.lane=p.yaw;
  if(p.kind==='ball'||p.kind==='spring'){
   const spring=p.kind==='spring';
   r.grounded=false;r.support=-1;r.buffer=0;r.coyote=0;
   if(spring){
    r.vx=7.74;r.vz*=.44;r.vy=9.43
   }else{
    r.vx+=(r.x-p.x)*.89;r.vz+=(r.z-p.z)*2.1;r.vy=7.05
   }
   r.events.push(spring?'spring':'bounce')
  }else if(p.kind==='turn'&&r.timeOn>.31&&hypot(r.x-p.x,r.z-p.z)>1.97){
   strike(r,'turn',r.vx+carryX/dt*1.92,4.31,r.vz+carryZ/dt*1.92)
  }else if(p.kind==='roller'&&r.timeOn>.21&&abs(r.z-p.z)>.8){
   strike(r,'roller',.65*r.vx,3.58,-Math.sign(p.omega)*6.66)
  }
 }else r.timeOn=0;
 if(!r.hit)contacts(r,t);
 if(r.y<=WATER){r.wet=true;r.events.push('splash')}
 if(r.x!==oldX||r.z!==oldZ)r.yaw=Math.atan2(r.x-oldX,oldZ-r.z)
}

export function stepRunner(r,input,dt,seconds){
 r.events.length=0;
 if(r.finished||r.wet||r.hit)return r;
 const n=max(1,hypot(input.x,input.z)),x=input.x/n,z=input.z/n;
 if(input.jump&&!r.jumpHeld)r.buffer=.159;
 r.jumpHeld=!!input.jump;
 const count=max(1,Math.ceil(dt*HZ-1e-7));
 for(let i=0;i<count&&!r.hit&&!r.wet&&!r.finished;i++)advance(r,dt/count,seconds-(count-1-i)*dt*r.rate/count,x,z);
 padPose(pads[min(r.pad+1,pads.length-1)],seconds,r.target);
 return r
}
