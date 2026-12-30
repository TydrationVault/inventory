// Dress AI only. Select real catalog records before building each shared rig.
// Players, saved wardrobes and shop displays never use this selector.
import {roomTime518} from './waves518.js';
import {stock36} from './tide36.js';
const stock=stock36.filter(p=>!p.bundle36&&!p.retired36);
const session=Math.floor(roomTime518()/21600);
const wheels={
 walk:1,arena:2,atv:3,surf:4,shore:5,staff:6,boat:7,guard:8,trainer:9,fishing:10
};
const styles=['mtees','mshirts','mknit','mjackets'],ladies=['wtees','wknit','wjackets','wtees'];
// Offset combinations with each six-hour shift. Visitors already in the
// room retain their rigs. New visitors get the next rotation at spawn.
export function styleVisitor(base,id,role='walk',shift=session){
 const fem=base.body==='fem',fit=fem?'female':'male',k=wheels[role]||0;
 const water=['surf','boat','guard'].includes(role),sport=role==='atv'||water,
  staff=['staff','guard','trainer','boat','fishing'].includes(role);
 const index=shift*17+id*7+k*11+(fem?1:0);
 const city17=[];
 function put(group,slot,n,test=()=>true,tint){
  const pool=stock.filter(r=>r.department33===group&&(r.fit26==='unisex'||r.fit26===fit)&&r.slot===slot&&test(r));
  if(!pool.length)throw Error('No visitor outfit for '+group+'/'+slot);
  const item=pool[(index+n)%pool.length];
  city17.push({sku:item.sku,color:tint||item.color});
  return item
 }
 const light=water||role==='shore'||role==='arena';
 const department=fem?'wtees':'mtees',slot=(id+shift+k)%4;
 const outer=role==='fishing'?'mknit':role==='trainer'?'wtees':light||sport?department:(fem?ladies:styles)[slot];
 const top=put(outer,'top',3,r=>!light||['tank','tee'].includes(r.cut),staff?base.topColor:undefined);
 const bottom=put(fem?'wbottoms':light||role==='walk'&&slot<2?'mshorts':'mpants','bottom',id+6,
   r=>!light||r.cut==='shorts',staff?base.bottomColor:undefined);
 const shoes=put('shoes','shoes',id*2+5,r=>water?['sandals','slides'].includes(r.cut):
  role==='atv'||staff||role==='arena'?!['slides','sandals'].includes(r.cut):true);
 const hat=role==='trainer'||role==='fishing'||role==='boat'||!sport&&index%3===1;
 const specs=water||role==='shore'||!staff&&index%5===2;
 if(hat)put('head','hat',7,r=>!staff||['dad','trucker'].includes(r.cut),staff?base.hatColor:undefined);
 if(specs)put('glasses','glasses',10);
 if(role==='walk'&&index%3===0)put('bags','back',4);
 // Discard old vault layers before plan17 resolves these SKUs onto the body.
 return {...base,hat:'none',glasses:'none',neck:'none',wear:{},city17,
  top:top.cut,bottom:bottom.cut,shoes:shoes.cut,topColor:city17[0].color,bottomColor:city17[1].color,shoeColor:shoes.color}
}
