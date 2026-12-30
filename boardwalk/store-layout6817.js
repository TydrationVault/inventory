import {configure34} from './model-config34.js';
import {pawsStock33} from './paws-stock33.js';
// Doors face +Z. All inventory, billing and display locations derive from this table.
export const stores={paws:{name:'Salty Paws',x:-27.6},city:{name:'City N Surf',x:-17.4}};
const anchors=[
 ['tennis','Tennis ball',250,'toy','#b2e635'],['chew','Fetch bone',620,'toy','#ff854e'],
 ['treat','Training treat pouch',400,'treat','#f2b242'],['collar','Coastal collar',1450,'collar','#14c6c8'],
 ['bath','Sea foam bath',1500,'groom','#72dcfc'],['trim','Summer fur trim',3000,'groom','#ffa468'],
 ['nails','Paw polish',2200,'groom','#f085cd'],['sparkle','Show dog sparkle',5000,'groom','#ffe578'],
 ['designer','Monogram collar',8000,'collar','#c66d39'],['harness','Glow harness',13500,'harness','#57fbfb'],
 ['charm','Diamond charm',20000,'charm','#fcbd36'],['bed','Velvet pet bed',17500,'bed','#bd607c'],
 ['tee','Coast tee',500,'top','#28aeab'],['tank','Ribbed tank',750,'top','#ff9278'],
 ['shorts','Board shorts',1550,'bottom','#0b7be7'],['flips','Flip-flops',850,'shoes','#fda518'],
 ['shades','Tinted shades',1150,'glasses','#e93d7b'],['cap','City cap',1750,'hat','#216d99'],
 ['straw','Straw sun hat',2600,'hat','#e99f44'],['tiara','Crystal tiara',3500,'hat','#a98bea'],
 ['jacket','Varsity jacket',8500,'top','#b51f51'],['hoodie','Harbor hoodie',5900,'top','#6066e9'],
 ['jeans','Straight jeans',4500,'bottom','#33609d'],['skirt','Pleated skirt',4900,'bottom','#f988ac'],
 ['school','Sport school pack',4000,'back','#3261d2'],['mini','Mini fashion pack',5800,'back','#ed5594'],
 ['surfpack','Surf dry bag',7100,'back','#15ad99'],['leather','Leather city pack',10000,'back','#b46936'],
 ['princess','Royal Tide',17000,'set','#db77be'],['farmer','Coastal Rancher',17000,'set','#4678be'],
 ['beachgirl','Sunset Siren',17000,'set','#ff8059'],['hipcity','Metro Hype',17000,'set','#503bbc'],
 ['sneakers','Marina sneakers',3400,'shoes','#fff4e6'],['slides','Tide slides',1550,'shoes','#384bf2'],
 ['rope','Knot rope',950,'toy','#f94d5a'],['leash','Harbor leash',2200,'leash','#22b9ed']
].map(([sku,name,price,slot,color])=>{
 // Merchandising order is independent of the server catalog. Each display
 // also supplies a hit volume from its mounting surface to the top rail.
 const departments=[
  ['paws',-4.33,-30.65,1.36,.54,1.56,['tennis','chew','rope','treat']],
  ['paws',4.28,-31.04,2.02,.17,1.68,['bath','trim']],
  ['paws',4.32,-34.78,1.31,.61,1.57,['nails','sparkle']],
  ['paws',4.33,-37.40,1.31,.57,1.57,['bed','charm','designer']],
  ['paws',1.42,-33.16,1.81,.36,1.74,['collar','harness','leash']],
  ['city',-4.32,-30.28,1.10,.56,1.66,['tee','tank','hoodie','jacket']],
  ['city',-4.32,-34.82,1.11,.52,1.62,['shorts','skirt','jeans']],
  ['city',4.32,-30.32,1.06,.42,1.78,['sneakers','slides','flips','cap','straw','shades','tiara']],
  ['city',4.37,-37.99,1.18,.51,1.68,['school','mini','surfpack','leather']],
  ['city',-1.38,-34.78,3.47,.21,1.94,['beachgirl','princess']],
  ['city',1.38,-34.78,3.47,.21,1.94,['hipcity','farmer']]
 ];
 const [shop,dx,dz,step,y,h,skus]=departments.find(d=>d[6].includes(sku));
 const z=dz-skus.indexOf(sku)*step;
 const yaw=slot==='set'?(dx<0?.35:-.35):dx<0?Math.PI/2:-Math.PI/2;
 return {sku,name,price,slot,color,shop,x:stores[shop].x+dx,z,y,yaw,
  hit19:[h,slot==='set'?.5:Math.abs(dx)<2?.39:.55,slot==='set'?.5:step*.485]}
});
import {newCity26} from './city-stock26.js';
import {bundles36} from './tide36.js';
for(const row of anchors)row.retired36=true;
export const products=[...anchors.filter(p=>['collar','harness','leash'].includes(p.sku)).map(({x,z,y,yaw,shop,sku})=>({x,z,y,yaw,shop,department:sku})),...bundles36.map((p,i)=>Object.assign(p,{
 x:stores.city.x+(i?1.38:-1.38),z:-34.78,y:.211,yaw:i?-.29:.29,hit19:[2.19,.581,.653]
}))];
// Physical display anchors remain independent of the full sale catalog.
export const entry=configure34({...Object.fromEntries(anchors.map(p=>[p.sku,p])),...newCity26,...Object.fromEntries(pawsStock33.map(p=>[p.sku,p]))});
export const desks=Object.entries(stores).map(([shop,{x}])=>({shop,x,z:-42.45,desk:true,y:1}));
export const mirrors=[-39.25,-41.55].map(z=>({shop:'city',mirror:true,x:-21.59,y:.13,z,hit19:[2.29,.14,.96]}));
export const extras=[];
export const fixtures=desks.map(({x,z})=>[x-1.94,x+1.94,z-.54,z+.54]);
for(const {x} of Object.values(stores)){
 fixtures.push([x-5,x-3.7,x===stores.paws.x?-36.2:-37.9,-29.62],[x+3.7,x+5,-42.1,-29.62])
}
for(const p of products)if(p.slot==='set')fixtures.push([p.x-.6,p.x+.6,p.z-.6,p.z+.6]);
// A freestanding double-sided pegboard. The central aisle stays open
// from the front doors to the cashier.
fixtures.push([-26.67,-25.69,-37.60,-32.31]);
// Two changing alcoves with angled curtains and a recessed wall.
fixtures.push([-22.38,-21.56,-42.78,-38.11]);
for(const z of [-38.1,-40.40,-42.7])fixtures.push([-21.58,-20.71,z-.058,z+.058]);
