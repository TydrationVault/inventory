// Local +Z faces the sea. The carpentry, foot contact, cameras, visitors,
// player motion and seat replication all use these measurements in metres.
export const tikiOrigin={x:22,z:11};
export const floor=.45,loft=4.31,flight={x:-4.55,w:1.62,top:-2.39,bottom:2.94,count:22};
const F=flight,pi=Math.PI;
export const stairs=[
 [0,2.86,4.21,5.07,.027,floor,3],
 [-6.61,1.83,4.21,5.06,0,floor,3],
 [6.52,1.85,4.21,5.06,0,floor,3],
 [10.29,3.32,3.93,4.65,0,.294,2],
 [F.x,F.w,F.top,F.bottom,floor,loft,F.count]
];
export const deck=[13.76,30.05,6.86,15.21];
export function tikiFloor(x,z,y,shoe=false){
 if(x<13.75||z<6.85||x>34.22||z>16.16)return null;
 x-=22;z-=11;
 if(z>=4.21||x>8.6||x<-3.72&&x>-5.38){
  for(const [mid,w,top,bottom,low,high,n] of stairs){
   if(z<top||z>bottom||Math.abs(x-mid)>w*.5)continue;
   const t=(bottom-z)/(bottom-top);
   return low+(high-low)*(shoe?(Math.min(n-1,Math.floor(t*n))+.5)/n:t)
  }
 }
 if(z>5.07&&z<=5.16&&Math.abs(x)<=1.43)return .038;
 if(x>=8.38&&x<=12.19&&z>=.52&&z<=3.93)return .294;
 if(x< -8.24||x>8.05||z< -4.14||z>4.21)return null;
 if(x>=-5.36&&x< -3.74&&z<F.top)return loft;
 if(y>loft-.32&&x>=-3.8&&x<3.72&&z<=2.22)return loft;
 return floor
}
export const tables=[[-6.82,-2.57],[-6.82,.33],[6.05,-2.53],[6.05,.36],[6.05,2.95]];
export const couches=[[-1.26,-3.46,0],[1.43,-3.46,0],[2.99,-.62,-pi/2]];
export const bonfire=[-10.48,2.35];
export const logs=[[-11.83,2.35,pi/2],[-10.48,3.76,pi],[-9.13,2.35,-pi/2]];
export const palms=[[-11.9,-4.77,-1.1,.92],[-8.3,-4.77,.86,1.16],[11.17,-4.85,.36,.84]];
export const hammocks=palms.slice(0,2).map(([x,z])=>[(x-10)/2,(z-1)/2,Math.atan2(-10-x,-1-z)]);
export const borders=[
 [-8.16,-4.07,8.13,pi/2],[-8.16,-4.07,16.13,0],[7.97,-4.07,8.13,pi/2],
 [-5.6,4.09,4,0],[1.6,4.09,3.83,0],[-8.16,4.09,.52,0],[7.59,4.09,.38,0]
];
// A rail measured in -X/-Z runs can use the same joinery in either direction.
export const upperRails=[
 [-3.57,2.12,7.14,0],[3.57,-4.02,6.14,pi/2],[-5.27,-4.02,8.84,0],
 [-5.27,-4.02,1.63,pi/2],[-3.67,-2.28,4.4,pi/2]
];
export const gardens=[[-3.18,4.48,2.95],[3.18,4.48,2.95],[-7.99,3.08,1.25],[7.01,1.78,1.32],[-7.86,1.91,.48]];
export const lanterns=[
 [-3.35,3.21,3.34],[3.35,3.21,3.34],[-2.9,3.31,-2.86],[2.9,3.31,-2.86],
 [-2.63,6.37,1.68],[2.63,6.37,1.68],[0,6.37,-2.81],
 [-6.84,2.86,-2.5],[-6.84,2.86,.39],[6,2.78,-2.54],[6,2.78,.38],[6.05,2.83,2.95]
];
export const solids=[],roofs=[],tikiSeats=[];
const rect=(x,z,w,d,b,t,m)=>solids.push([22+x-w/2,22+x+w/2,11+z-d/2,11+z+d/2,b,t,m]);
const canopy=(x,z,w,d,y,h)=>roofs.push([22+x-w/2,22+x+w/2,11+z-d/2,11+z+d/2,y,h]);
const seat=(x,z,angle,y,seatHeight,half,label,recline=false)=>tikiSeats.push({
 x:22+x,z:11+z,angle,y,half,seatHeight,kind:'bench',recline,label,tiki:true
});
rect(0,1.912,6.11,1.108,floor,1.546,'wood');
rect(0,-2.604,4.56,.646,floor,3.55);
rect(0,1.19,.61,.51,floor,2.72);
for(const s of [-1,1]){
 rect(s*2.704,.311,.704,2.101,floor,1.545,'wood');
 for(const z of [-3.77,0,2.85])rect(s*3.53,z,.31,.31,floor,loft);
 for(const [x,z] of [[2.4,2.78],[.9,2.78],[3.4,1.4]])
  rect(s*x,z,.355,.355,floor,1.203,'wood');
 for(const x of s<0?[-7.96,-5.59]:[4.27,7.8])
  for(const z of [-3.87,1.58])rect(x,z,.19,.19,floor,3.14);
 for(const [x,z] of [[3.39,-3.8],[3.39,1.88]])
  rect(s*x,z,.25,.25,loft,7.4)
}
for(const [x,z,len,a,y] of [...borders.map(r=>[...r,floor]),...upperRails.map(r=>[...r,loft])]){
 const u=Math.abs(a)<.1?len:0,v=Math.abs(a)<.1?0:len;
 rect(x+u/2,z+v/2,u+.09,v+.09,y,y+1.18)
}
// The upper floor is a real, finite slab. Treating it as a roof would
// reject the avatar while walking on it. A landing shares the rear bay.
rect(0,-.96,7.32,6.36,4.04,loft,'wood');
rect(-4.51,-3.395,1.7,1.49,4.04,loft,'wood');
for(const x of [-5.35,-3.75])rect(x,.29,.095,5.23,.43,5.36);
rect(-4.55,-4.05,1.55,.14,0,loft);
rect(0,-4.02,7.02,.15,loft,7.27);
canopy(0,3.02,7.19,1.56,3.86,4.45);
canopy(0,3.71,6.4,.25,2.86,4.32);
canopy(0,-.84,8.11,7.24,7.15,9.8);
canopy(-6.88,-1.19,2.82,5.99,3.14,3.55);
canopy(6.04,-1.18,4.04,6.13,3.17,4.05);
canopy(6.05,2.95,2.56,2.54,3.05,4.12);
for(const [x,z] of tables){
 const turn=x<0;
 rect(x,z,turn?.73:1.11,turn?1.11:.73,floor,floor+.78,'wood');
 for(const s of [-1,1]){
  const X=turn?x:x+.88*s,Z=turn?z-.88*s:z;
  rect(X,Z,turn?.82:.41,turn?.41:.82,floor,floor+.45,'wood');
  seat(X,Z,turn?(1-s)*pi/2:-s*pi/2,floor,.45,.13,'Sit for a drink');
  tikiSeats.at(-1).tucked=.41
 }
}
for(const [x,z,a] of couches){
 rect(x,z,a?.81:2.06,a?2.06:.81,loft,loft+.45,'wood');
 rect(x-.34*Math.sin(a),z-.34*Math.cos(a),a?.2:2.06,a?2.06:.2,loft,loft+1.08);
 seat(x,z,a,loft,.45,.64,'Sit on the balcony')
}
for(const [x,z] of [[-1.27,-1.97],[1.58,-1.97]]){
 rect(x,z,1.18,.6,loft,loft+.43,'wood')
}
for(const [x,z,a] of logs){
 rect(x,z,a===pi?1.46:.43,a===pi?.43:1.46,0,.45,'wood');
 seat(x,z,a,0,.45,.41,'Sit by the fire');
 tikiSeats.at(-1).tucked=.73
}
rect(...bonfire,1.34,1.34,0,1.97);
for(const [x,z,a] of hammocks){
 for(let i=-2;i<=2;i++)rect(x+.43*i*Math.sin(a),z+.43*i*Math.cos(a),.49,.49,0,1.1);
 seat(x,z,a,0,.418,0,'Relax in a hammock',true)
}
for(const [x,z,w] of gardens)rect(x,z,w,.51,z>4.22?0:floor,1.1);
rect(-9.14,-.06,1.14,.47,0,2.19);
rect(9.09,-3.99,1.74,1.45,0,2.3);
rect(10.28,.67,3.71,.26,0,2.42);
for(const s of [-1,1]){
 rect(10.29+s*1.78,2.26,.18,3.24,0,1.0);
 rect(10.29+s*1.21,1.42,.75,.77,.294,1.21,'wood')
}
const stage={x:32.29,z:13.63,kind:'dance',label:'Dance on stage'};
export const tikiStage=p=>Math.abs(p.x-stage.x)<1.46&&Math.abs(p.z-stage.z)<1.23&&Math.abs(p.y-.294)<.08?stage:undefined;
// The balcony is a ceiling only while feet are on the floor below.
// Include the overhang and the two low side menus in jump clearance.
export function tikiCeiling(x,z,base){
 if(base>=3.89||x<18.32||x>25.81||z<6.82||z>13.31)return Infinity;
 return (Math.abs(Math.abs(x-22)-3.29)<.356&&Math.abs(z-9.506)<1.31?2.689:3.88)-base
}
