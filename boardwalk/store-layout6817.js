// Doors face +Z. All inventory, billing and display locations derive from this table.
export const stores={paws:{name:'Salty Paws',x:-27.6},city:{name:'City N Surf',x:-17.4}};
export const products=[
 ['tennis','Tennis ball',250,'toy','#b2e635'],['chew','Fetch bone',620,'toy','#ff854e'],
 ['treat','Training treat pouch',400,'treat','#f2b242'],['collar','Coastal collar',1450,'collar','#14c6c8'],
 ['bath','Sea foam bath',1500,'groom','#72dcfc'],['trim','Summer fur trim',3000,'groom','#ffa468'],
 ['nails','Paw polish',2200,'groom','#f085cd'],['sparkle','Show dog sparkle',5000,'groom','#ffe578'],
 ['designer','Monogram collar',8000,'collar','#c66d39'],['harness','Glow harness',13500,'harness','#57fbfb'],
 ['charm','Diamond charm',21000,'charm','#fcbd36'],['bed','Velvet pet bed',17500,'bed','#bd607c'],
 ['tee','Coast tee',500,'top','#28aeab'],['tank','Ribbed tank',750,'top','#ff9278'],
 ['shorts','Board shorts',1550,'bottom','#0b7be7'],['flips','Flip-flops',850,'shoes','#fda518'],
 ['shades','Tinted shades',1150,'glasses','#e93d7b'],['cap','City cap',1750,'hat','#216d99'],
 ['straw','Straw sun hat',2600,'hat','#e99f44'],['tiara','Crystal tiara',3500,'hat','#a98bea'],
 ['jacket','Varsity jacket',8500,'top','#b51f51'],['hoodie','Harbor hoodie',5900,'top','#6066e9'],
 ['jeans','Straight jeans',4500,'bottom','#33609d'],['skirt','Pleated skirt',4900,'bottom','#f988ac'],
 ['school','Sport school pack',4000,'back','#3261d2'],['mini','Mini fashion pack',5800,'back','#ed5594'],
 ['surfpack','Surf dry bag',7100,'back','#15ad99'],['leather','Leather city pack',10000,'back','#b46936'],
 ['princess','Princess set',17000,'set','#db77be'],['farmer','Farmer set',17000,'set','#4678be'],
 ['beachgirl','Beach Girl set',17000,'set','#ff8059'],['hipcity','Hip City set',17000,'set','#503bbc']
].map(([sku,name,price,slot,color],i)=>{
 const shop=i<12?'paws':'city',j=i-12;
 let dx,dz,y=.18,yaw=0;
 if(shop==='paws'){
  dx=i<4?-4.37:4.37;dz=i<4?-30.65-i*1.74:-30.65-(i-4)*1.51;y=.91;yaw=dx<0?1.57:-1.57
 }else if(j<12){
  dx=j<6?-4.29:4.29;dz=-30.28-(j%6)*1.37;yaw=dx<0?1.42:-1.42
 }else if(j<16){
  dx=4.49;dz=-38.72-(j-12)*1.12;y=1.17;yaw=-1.57
 }else{
  dx=j<18?-1.38:1.38;dz=j%2?-38.25:-34.78;yaw=dx<0?.35:-.35
 }
 return {sku,name,price,slot,color,shop,x:stores[shop].x+dx,z:dz,y,yaw}
});
export const entry=Object.fromEntries(products.map(p=>[p.sku,p]));
export const desks=Object.entries(stores).map(([shop,{x}])=>({shop,x,z:-42.45,desk:true,y:1}));
export const fixtures=desks.map(({x,z})=>[x-1.94,x+1.94,z-.54,z+.54]);
for(const {x} of Object.values(stores)){
 fixtures.push([x-5,x-3.7,x===stores.paws.x?-36.2:-37.9,-29.62],[x+3.7,x+5,-42.1,-29.62])
}
for(const p of products)if(p.slot==='set')fixtures.push([p.x-.6,p.x+.6,p.z-.6,p.z+.6]);
fixtures.push([-22.38,-21.47,-42.26,-38.25]);
