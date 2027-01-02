// The same centre lines are used for the visible inlay, route and landing tests.
export const alleys=[-22.03,-7.42,7.19,21.64],rows=[-29.63,-20.72,-10.96,10.54,20.35,29.56]
export const creek=x=>.54*Math.sin(.38*x)+.34*Math.sin(.75*x+.4)+.16*Math.cos(1.83*x)
export function bank(x){
 // Unobstructed landing zones on the two rock-free reaches.
 const t=Math.min(1,Math.max(0,(1.2-Math.abs(Math.abs(x)-11.24))/.56))
 const width=.78+.13*Math.sin(x*1.43)+.075*Math.cos(2.28*x)+.35*Math.exp(-((Math.abs(x)-14)**2/4))
 return width+(.615-width)*t*t*(3-2*t)
}
// Keep the walking guide clear of the handrails even between adjacent
// route samples. The physical span still extends to both plank edges.
export const span=x=>alleys.some(k=>Math.abs(k-x)<.46)
export const crossing=(x,z)=>alleys.some(k=>Math.abs(k-x)<.965&&Math.abs(z-creek(k))<1.33)
export function laneWalk(x,z){
 return alleys.some(k=>Math.abs(k-x)<.87)&&z>-29.67&&z<29.6||
 rows.some(k=>Math.abs(k-z)<.79)&&x>=alleys[0]&&x<=alleys.at(-1)||
 z>28.86&&z<36.76&&Math.abs(Math.abs(x-1)-4.46)<.88||
 z>=35.64&&z<36.95&&x>=-3.94&&x<=5.94
}
