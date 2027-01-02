// Collect the stock lei along the closed cable's actual cross sections.
// Cable points follow the wearer while each petal, clasp and pendant
// follows its own station rigidly. The second strand sits lower and wider.
import {loom,palette} from '../city-gear17.js';
import {garland26} from '../surf-jewelry26.js';
export function garlands158(row){
 const chains=[];
 let active;
 const tracing={
  cord(points,...args){
   if(points.length===65){
    active={b:loom(),marks:[]};
    chains.push(active)
   }
   active.b.cord(points,...args)
  },
  mark(){
   const start=active.b.mark();
   active.marks.push(start/3);
   return start
  }
 };
 for(const name of ['orb','gem','ribbon','bands','web','cushion'])tracing[name]=(...args)=>active.b[name](...args);
 garland26(tracing,row,palette(row.sku,row.color));
 const flowers=['leaf','double','petal'].includes(row.cut);
 const n=flowers?(row.cut==='double'?26:22):32;
 return chains.map(({b,marks},layer)=>{
  const {geometry,material:sample}=b.show().children[0];
  const end=geometry.attributes.position.count,drop=marks[n]??end;
  const ring=Array.from({length:64},(_,i)=>({a:i*6,b:i*6+6,parts:[[i*6,i*6+6]]}));
  ring[0].parts.push([384,390]);
  const jewels=marks.slice(0,n).map((a,i)=>[a,marks[i+1]??drop,(i+layer*.48)*64/n]);
  const design={ring,jewels,end,drop,level:layer?-.043:row.cut==='shell'?.049:flowers?.008:-.019,
   spread:flowers?(layer?.037:.016):.007,gap:flowers?.012:.007,width:.042,height:.12,seat:.014,slope(){},sway(){}};
  return {design,geometry,material:sample}
 })
}
