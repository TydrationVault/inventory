// Getting on and off every public seat with the new avatars. The capsule
// really walks to the spot in front of the seat and turns around, then the
// hips travel between that spot and the cushion while both shoes stay put.
// Loungers and tucked-in chairs are entered from the side: sit on the edge,
// then swing the legs over. Each client derives the same motion from the
// existing sit event and the position stream. Nothing new is sent.
import {seatPoseAt} from './seat-layout.js';

const {PI,sin,cos,abs,min,max,hypot,atan2,exp}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const near=(a,b)=>atan2(sin(b-a),cos(b-a));
const SIT=.86,SWING=1,BACK=.86,RISE=.72,PACE=1.2;
// Distance from the hips to the front edge of each furniture model.
const fronts=new Map([[.525,.122],[.45,.239],[.465,.308]]);
export const seatFoot=(front,scale)=>max(0,front/scale-.2)+.385;

export function seatMotion({m,player,valid}){
 const tmp={};let shifted=false;
 function begin(a,q){
  const p=a.position,scale=a.model.group.scale.y;
  seatPoseAt(q,p.x,p.z,tmp);
  const yaw=tmp.angle,c=cos(yaw),n=sin(yaw);
  const s={q,phase:'go',t:0,amount:0,lie:0,out:0,yaw:yaw,final:yaw,face:a.pivot.rotation.y,w:0,v:0,stuck:0,side:0,short:0,lean:0,path:[],
   hx:p.x+tmp.dx*c+tmp.dz*n,hz:p.z-tmp.dx*n+tmp.dz*c,lastX:p.x,lastZ:p.z};
  const at=(u,v)=>[q.x+u*c+v*n,q.z-u*n+v*c];
  const clear=([x,z])=>!!valid(x,z,p.y);
  let front=fronts.get(tmp.seatHeight)??.274;
  const ahead=scale*(seatFoot(front,scale)+.042);
  let spot=[s.hx+n*ahead,s.hz+c*ahead];
  // The capsule is wider than a pair of calves. It waits at the nearest
  // clear spot and only the drawn body backs up to the front edge.
  if(!q.recline)for(let more=0;more<.46;more+=.02){
   const at=[spot[0]+n*more,spot[1]+c*more];
   if(clear(at)){spot=at;s.short=more;break}
  }
  const u=(p.x-q.x)*c-(p.z-q.z)*n,v=(p.x-q.x)*n+(p.z-q.z)*c;
  if(q.recline||!clear(spot)){
   // Prefer the side the player came from. A post or the neighbouring
   // lounger can occupy it, in which case walk around the foot end.
   const half=q.recline?.17:.12,edge=q.recline?.19:.165,deep=q.recline?0:.02;
   const close=half+scale*(seatFoot(edge,scale)+.042),reach=max(close,(q.tucked??(q.seatHeight===.446?.365:q.recline?.333:.285))+.31);
   const own=u<0?-1:1,round=max(.714,reach);
   // Try each side with the walk that leads to it.
   const free=list=>{
    let [x,z]=[p.x,p.z];
    for(const [X,Z] of list){
     const count=Math.ceil(hypot(X-x,Z-z)/.08);
     for(let i=1;i<=count;i++)if(!clear([x+(X-x)*i/count,z+(Z-z)*i/count]))return false;
     x=X;z=Z
    }
    return true
   };
   const way=g=>[...(q.recline&&v>.95&&u*g<.6?[at(g*round,v),at(g*round,.95)]:[]),at(g*reach,deep)];
   const side=[own,-own].find(g=>free(way(g)))||[own,-own].find(g=>clear(at(g*reach,deep)));
   if(side){
    s.side=side;front=edge;
    s.yaw=yaw+side*PI/2;
    [s.ex,s.ez]=at(side*half,deep);
    s.path=way(side);spot=s.path.pop();s.short=reach-close
   }else if(!clear(spot)){s.short=max(0,(p.x-spot[0])*n+(p.z-spot[1])*c);spot=[p.x,p.z]}
  }
  if(!s.side){s.ex=s.hx;s.ez=s.hz}
  [s.sx,s.sz]=spot;s.path.push(spot);
  s.back=!s.side&&abs(near(s.face,s.yaw))<1.05&&hypot(s.sx-p.x,s.sz-p.z)<1;
  s.bench={v14:true,front,seatHeight:tmp.seatHeight,recline:tmp.recline,flat:tmp.flat,side:s.side,
   amount:0,lie:0,angle:s.face,dx:0,dz:0,hx:s.hx,hz:s.hz,final:yaw,stance:1,settled:false};
  // Someone who was already sitting when this player arrived.
  if((a.elapsed||0)>2.8){s.phase='sit';s.amount=s.lean=1;s.lie=s.side?1:0;s.face=s.side?s.final:s.yaw}
  return s
 }
 function finish(a){a.model.group.userData.bench=null;a.sit14=null}
 // The drawn body leaves the capsule at a slow step, however far it is.
 function shift(s,dt,way){s.lean=min(1,max(0,s.lean+way*dt*min(3.6,.8/max(.01,s.short))))}
 function left(s,p){
  let d=0,x=p.x,z=p.z;
  for(const q of s.path){d+=hypot(q[0]-x,q[1]-z);[x,z]=q}
  return d
 }
 // Walk the real capsule, so there is nothing to slide back to later.
 function drive(s,a,dt,away){
  const p=a.position,q=s.path[0];
  const dx=q[0]-p.x,dz=q[1]-p.z,d=hypot(dx,dz);
  if(s.path.length>1&&(d<.16||s.stuck>.25)){s.stuck=0;s.path.shift();return}
  if(d<.004)return;
  const heading=s.back?1:max(.12,cos(near(s.face,atan2(dx,dz))));
  const goal=min(s.back?.85:PACE,.12+4.6*away)*(away>.42?heading:1);
  s.v+=(goal-s.v)*(1-exp(-11*dt));
  const step=min(d,s.v*dt),x=p.x+dx/d*step,z=p.z+dz/d*step;
  if(valid(x,z,p.y)){m.x=p.x=x;m.z=p.z=z;s.stuck=0;shifted=true}
  else if(valid(x,p.z,p.y)&&abs(dx)>.02){m.x=p.x=x;s.stuck+=dt*.4;shifted=true}
  else if(valid(p.x,z,p.y)&&abs(dz)>.02){m.z=p.z=z;s.stuck+=dt*.4;shifted=true}
  else s.stuck+=dt;
  a.lastX=p.x;a.lastZ=p.z
 }
 // Returns true while this file owns the avatar's seat.
 function pose(a,dt,find){
  const data=a.model.group.userData,p=a.position,self=a===player;
  const want=a.kind==='sit'&&!a.air.flying;
  let s=a.sit14;
  if(!s){
   if(!want){a.floor14=false;return false}
   // Sitting on the open ground stays there, even beside a bench.
   if(a.floor14&&a.elapsed>.5)return false;
   const q=find(p);if(!q){a.floor14=true;return false}
   s=a.sit14=begin(a,q)
  }
  // A warp, jump or fall cannot stretch the body back to the bench.
  if(a.air.flying||hypot(p.x-s.lastX,p.z-s.lastZ)>1.1||hypot(p.x-s.hx,p.z-s.hz)>3){finish(a);return false}
  s.lastX=p.x;s.lastZ=p.z;s.t+=dt;
  if(want){
   if(s.phase==='up'){s.phase=s.amount||s.lie?'sit':'go';s.t=0;s.out=0}
  }else if(s.phase!=='up'){s.phase='up';s.out=0}
  const b=s.bench;
  const fx=s.sx-sin(s.yaw)*s.short,fz=s.sz-cos(s.yaw)*s.short;
  let yaw=s.yaw,gx=fx,gz=fz,stance=1;
  if(s.phase==='go'){
   const away=left(s,p),q=s.path[0];
   const travel=!s.back&&away>.42;
   if(travel)yaw=atan2(q[0]-p.x,q[1]-p.z);
   if(self)drive(s,a,dt,away);
   const d=hypot(q[0]-p.x,q[1]-p.z),k=d>.0001?min(1,.5/d):0;
   if(away>.06){gx=p.x+(q[0]-p.x)*k;gz=p.z+(q[1]-p.z)*k}
   stance=travel?0:1;
   if(away<.06)shift(s,dt,1);
   if(!self&&s.path.length>1&&d<.35)s.path.shift();
   const there=away<.03||s.stuck>.3||s.t>(self?4:1.9);
   if(there&&s.lean>.9&&abs(near(s.face,s.yaw))<.05&&(b.settled||s.t>4)&&s.path.length===1){
    s.phase='sit';s.face=s.yaw;gx=fx;gz=fz
   }
  }
  if(s.phase==='sit'){
   shift(s,dt,1);
   if(s.amount<1)s.amount=min(1,s.amount+dt/SIT);
   else if(s.side)s.lie=min(1,s.lie+dt/SWING)
  }else if(s.phase==='up'){
   if(s.lie>0)s.lie=max(0,s.lie-dt/BACK);
   else if(s.amount>0)s.amount=max(0,s.amount-dt/RISE);
   else{
    // Bring the shoes back under the hips before the standing clip.
    s.out+=dt;stance=0;gx=p.x;gz=p.z;yaw=s.face;
    shift(s,dt,-1);
    if(!s.lean&&s.out>.09&&b.settled||s.out>1.6||(self?s.leaving:a.speed>.14||a.kind)){finish(a);return false}
   }
  }
  if(s.phase==='go'){
   let err=near(s.face,yaw);
   // Keep turning the same way through the half turn.
   if(abs(err)>2.4&&s.w*err<0)err+=err<0?2*PI:-2*PI;
   const goal=min(3.7,max(-3.7,err*8));
   s.w+=(goal-s.w)*(1-exp(-15*dt));
   s.face+=abs(s.w*dt)>abs(err)?err:s.w*dt;
   yaw=s.face+min(1.05,max(-1.05,err))
  }else{
   s.w=0;
   if(s.amount||s.lie)yaw=s.face=s.yaw+near(s.yaw,s.final)*ease(s.lie/.78)
  }
  const h=ease(s.lie/.82),x=s.ex+(s.hx-s.ex)*h-p.x,z=s.ez+(s.hz-s.ez)*h-p.z;
  const c=cos(s.face),n=sin(s.face);
  // Where the drawn body stands, relative to the capsule.
  const ox=(fx-p.x)*ease(s.lean),oz=(fz-p.z)*ease(s.lean);
  b.ox=ox*c-oz*n;b.oz=ox*n+oz*c;
  b.dx=x*c-z*n;b.dz=x*n+z*c;b.angle=s.face;b.amount=s.amount;b.lie=s.lie;
  b.rx=p.x;b.rz=p.z;b.gx=gx;b.gz=gz;b.gyaw=yaw;b.stance=stance;
  b.still=s.amount>0||s.lie>0;
  data.bench=b;
  a.pivot.rotation.y=s.face;a.face=PI-s.face;
  if(self){s.leaving=false;m.yaw=atan2(sin(a.face),cos(a.face))}
  return true
 }
 return {pose,
  // The feet are committed while the weight is on the seat. Rise first,
  // then hand the stick back as soon as the player is standing.
  hold(x,z,jump){
   if(!(x||z||jump))return false;
   const s=player.sit14;
   if(!s)return player.kind==='sit'&&player.elapsed>.3&&!!player.model?.group.userData.avatar70||player.model?.rising14>0;
   s.leaving=true;
   return s.amount>.14||s.lie>0
  },
  shifted(){const v=shifted;shifted=false;return v}}
}
