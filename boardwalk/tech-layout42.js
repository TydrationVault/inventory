// Same world coordinates for the room, shop prompts and solid geometry.
// All dimensions are in metres. The two central aisles meet at checkout.
const X=-59, a=6.35;
export const tech42={name:'Tyde Tech',x:X,z:-36.5,half:a,door:[X,-27.95],desk:[X,-42.45],waypoint:[X,-29.85]};
export const techFloor42=(x,z)=>Math.abs(x-X)<=a&&z>=-44.5&&z<=-27.33;
export const techFixtures42=[
 // center offset, z, width, depth, height, department, display SKUs
 [-5.355,-32.1,1.60,4.28,3.18,'Play',['pulse-saber','glow-wand']],
 [-5.355,-37.5,1.60,5.04,3.18,'Play',['laser-pointer','bubble-jet']],
 [ 5.205,-32.1,1.90,4.28,3.18,'Rides',['sea-scooter','tydal-sovereign']],
 [ 5.205,-37.5,1.90,5.04,3.18,'Rides',['volt-bike']],
 [-2.09,-35.52,1.40,3.14,1.15,'Devices',['pocket-phone','slate-tablet']],
 [ 2.09,-35.52,1.40,3.14,1.15,'Play',['rc-car']],
 [0,tech42.desk[1],4.52,1.14,1.1,'All',[]]
].map(([dx,z,w,d,h,section,keys])=>({x:X+dx,dx,z,w,d,h,section,keys}));
export const techTargets42=techFixtures42.map(({x,z,section,w,d})=>({x,z,section,w,d}));
export function nearTech42(x,z){
 if(!techFloor42(x,z)||z> -28.49)return null;
 let nearest=null,dist=1.94;
 for(const t of techTargets42){
  const dx=Math.max(0,Math.abs(x-t.x)-t.w/2),dz=Math.max(0,Math.abs(z-t.z)-t.d/2);
  const r=dx*dx+dz*dz;
  if(r<dist){nearest=t;dist=r}
 }
 // Open the whole catalogue from the door or main aisle when requested.
 return nearest||{x:X,z:-29.85,section:'All'}
}
export const techSolids42=[
 [X-a,X+a,-55,-44.4,0,7.9],
 ...[-1,1].flatMap(s=>[
   [X+s*a-.13,X+s*a+.13,-44.5,-28.31,0,7.9],
   [X+s*4.08-2.30,X+s*4.08+2.30,-28.71,-28.27,0,4.92]
 ]),
 ...techFixtures42.map(({x,z,w,d,h})=>[x-w/2,x+w/2,z-d/2,z+d/2,0,h])
];
export const techRoof42=[
 [X-a-.12,X+a+.12,-44.5,-28.38,4.8,7.92],
 [X-a-.12,X+a+.12,-28.71,-27.43,3.54,7.92]
];
