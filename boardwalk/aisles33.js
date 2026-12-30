// These display volumes are shared by the retail renderer and interaction hit tests.
// Coordinates are in metres. Each bay faces the floor through the whole open side.
import {products,stores} from './store-layout6817.js';
export const aisles33=[];
function wall(shop,dx,front,sections){
 for(const [department,name,width] of sections){
  aisles33.push({shop,department,name,x:stores[shop].x+dx,z:front-width/2,
   y:.04,yaw:dx<0?Math.PI/2:-Math.PI/2,hit19:[3.64,.592,width/2-.006]});
  front-=width
 }
}

import {sections36} from './tide36.js';
// All 16 browsing zones use the same bounds in the fixture and proximity code.
// The shorter west return ends above the changing rooms.
const wall36=(group,width)=>group.map(r=>[r.key,r.title,width]);
wall('city',-4.333,-29.68,[...wall36(sections36.slice(0,6),1.10),...wall36(sections36.slice(12,13),1.50)]);
wall('city',4.333,-29.68,[...wall36(sections36.slice(6,12),1.29),...wall36(sections36.slice(13),1.55)]);
for(const p of products)if(p.shop==='city'&&p.slot==='set'){
 aisles33.push({...p,department:'featured',name:'Featured Sets',y:.09,hit19:[2.19,.581,.653]})
}
wall('paws',-4.333,-29.78,[
 ['toys','Toys & Fetch',2.76],['treat','Treats',1.52],['bowls','Bowls',1.98]
]);
wall('paws',4.333,-29.97,[
 ['groom','Grooming Spa',4.10],['apparel','Dog Apparel',2.93],
 ['beds','Beds',2.36],['charm','Charms',2.68]
]);
for(const [department,name] of [['collar','Collars'],['harness','Harnesses'],['leash','Leashes']]){
 const p=products.find(p=>p.sku===department);
 aisles33.push({shop:'paws',department,name,x:p.x,z:p.z,y:.04,yaw:p.yaw,hit19:[2.72,.46,.85]})
}
