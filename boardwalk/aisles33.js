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
import {sections37} from './trail37.js';
const title37=Object.fromEntries(sections37);
for(const p of products.filter(p=>p.shop==='paws')){
 aisles33.push({...p,name:title37[p.department],y:.04,hit19:[2.72,.46,.85]})
}
const side37=(dx,front,rows)=>wall('paws',dx,front,rows.map(([k,w])=>[k,title37[k],w]));
side37(-4.333,-29.78,[['travel',3.49],['boots',2.77]]);
side37(4.333,-29.97,[['life',2.92],['apparel',3.18],['beds',2.76],['tents',3.18]]);
