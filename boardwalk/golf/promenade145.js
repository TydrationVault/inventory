// Local +x heads uphill. The two putting platforms have no accumulated grade.
export const alleys=[-36.9,-21.45,-5.9,5.9,21.45,36.9],rows=[-26.7,-16.4,-4.4,4.4,16.4,26.7]
const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t)
export const grade=x=>3.24*smooth((x+4.3)/8.6)
export const creek=x=>(.66*Math.sin(.38*x)+.35*Math.sin(.75*x+.4)+.16*Math.cos(1.83*x))*smooth((45-x)/6)
const verge=x=>.79+.112*Math.sin(x*1.43)+.068*Math.cos(2.28*x)+.62*Math.exp(-((x+3)**2)/2.3)+.84*Math.exp(-((x-39.6)**2)/1.8)+.65*Math.exp(-((x+39.3)**2)/1.8)
export const bank=x=>.81+(verge(x)-.81)*smooth((45-x)/.68)
export const span=x=>alleys.some(k=>Math.abs(k-x)<.46)
export const crossing=(x,z)=>alleys.some(k=>Math.abs(k-x)<.965&&Math.abs(z-creek(k))<1.33)
export const stair=x=>.054+.162*(x< -4.3?0:x<-.7?1+Math.floor((x+4.3)/.36):x<.7?10:x<4.3?11+Math.floor((x-.7)/.36):20)
export const rim=x=>.53*Math.sin(.29*x)+.167*Math.cos(.66*x)
export const walkAxis=(x,z)=>z+(z===-4.4?1.26*Math.exp(-((x+31.3)**2)/9):0)-(z===-16.4?2.16*smooth((Math.abs(x)-20)/3.6):0)+(Math.abs(z)>25?.53:1)*rim(x)
export const aisleAxis=(x,z)=>x-(x===5.9?.88*Math.exp(-((z+9)**2)/4.5):0)+.37*Math.sin(.498*z+x)*smooth((Math.abs(z)-1.75)*.37)
export function laneWalk(x,z){
 if(Math.abs(x)<5.9&&Math.abs(z-5.8)<1.7)return true
 return alleys.some(k=>Math.abs(aisleAxis(k,z)-x)<.81)&&Math.abs(z)<27.3||
 rows.some(k=>Math.abs(walkAxis(x,k)-z)<.73)&&Math.abs(x)>=5.9&&Math.abs(x)<=36.9||
 x< -36.6&&x>=-45.17&&(Math.abs(z+17)<4.9||Math.abs(z-5.8)<1.65)
}
