// Visitor identities are room-clock slots. Named hosts keep the same
// portrait and uniform, independent of time, frame rate or arrival order.
import {roomTime518} from './waves518.js';
import {stock36} from './tide36.js';
const stock=stock36.filter(p=>!p.bundle36&&!p.retired36);
const roles=['walk','arena','atv','surf','shore','staff','boat','guard','trainer','fishing','guide','seats','court'];
const tones=['#e9b78e','#915736','#b87550','#d5966c','#784433','#f2c6a4','#aa6d4c','#c4835e','#613a2d','#e7a572','#bd8362','#dfa77d','#70422d'];
const roots=['#312620','#603c28','#2a211f','#c1986b','#6f4731','#382d27','#271d19','#52342a','#ae7851','#895739','#493a2d'];
// Shirt, bottom, footwear and accessory. Keep both the light and dark
// values in the same coastal color family. The catalog supplies the print.
const edits=[
 ['#edf0e9','#284360','pierdeck','#a47250'],['#377978','#e0c29b','dunejute','#283e50'],
 ['#9c5949','#363f50','coastlow','#f0ede2'],['#f2d2b8','#5a7563','dunejute','#7c5639'],
 ['#375677','#c09a76','pierdeck','#d2b89c'],['#a4bec2','#253b51','sandtrail','#ece1ce'],
 ['#67745a','#d9c6a8','retrosuede','#694f3b'],['#d59768','#303e51','coastlow','#415563'],
 ['#e2d8ca','#78483f','dunejute','#734539'],['#273b4e','#c8c4b7','pierdeck','#946f4c'],
 ['#b87671','#284e58','dunejute','#e6d9c2'],['#f3e6c9','#688780','sandtrail','#865744'],
 ['#54788a','#e5daca','dunejute','#233e56'],['#305b53','#bfa17e','retrosuede','#e2d1b2'],
 ['#b4a596','#344860','pierdeck','#614d43'],['#e3b888','#275451','dunejute','#ede8d7'],
 ['#937c89','#242f47','pierdeck','#dfd2be']
];
const mod=(n,m)=>((n%m)+m)%m;
const wheel=n=>mod(n*73+Math.floor(n/17)*5,104729);
const pick=(a,n)=>a[mod(n,a.length)];
export function wardrobe123(serial,shift){
 // Relatively prime cycles distinguish every slot even within the same
 // shared silhouette and across the transition between adjacent shifts.
 const n=serial+shift*4096,swatch=pick(edits,n);
 return {top:swatch[0],bottom:swatch[1],shoe:swatch[2],trim:swatch[3],
  skin:pick(tones,n*7),hair:pick(roots,n*3),build:mod(n*13,49)-24,stature:mod(n*7,11)}
}
export function styleVisitor(base,id,role='walk',shift=Math.floor(roomTime518()/21600)){
 const fixed=['staff','guard','trainer','fishing','boat','guide'].includes(role)||
  role==='surf'&&[20,24].includes(id)||role==='arena'&&id>40;
 if(fixed)shift=0;
 const serial=(roles.indexOf(role)+1)*128+id,n=wheel(serial+shift*4096),colors=wardrobe123(serial,shift);
 const fem=base.body==='fem',body=fem?'female':'male';
 // Walk slots feed both the small social parties and the shared rigs
 // of background visitors. The same assignment holds after a shift.
 const junior=role==='walk'&&[1,4,7,8].includes(id);
 const runner=role==='walk'&&(id===2||id===6);
 const casual=junior||runner;
 const water=['shore','surf','guard','boat','court'].includes(role),sport=runner||role==='atv'||role==='arena'||water;
 const pool=(d,match=()=>true)=>stock.filter(p=>p.department33===d&&(!p.fit26||p.fit26==='unisex'||p.fit26===body)&&match(p));
 const city17=[],put=(row,color)=>{if(row)city17.push({sku:row.sku,color:color||row.color});return row};
 const tops=fem?['wtees','wknit','wjackets','wtees']:['mtees','mshirts','mknit','mjackets'];
 const tee=fem?'wtees':'mtees';
 const outer=role==='fishing'?'mknit':fixed||sport||junior||role==='seats'?tee:pick(tops,n);
 // These two runner rigs also play the four-a-side court. Use a
 // sleeveless athletic cut and shorts at every wardrobe rotation.
 const shirt=runner?stock.find(p=>p.sku===(fem?'cvreed':'cvswell')):pick(pool(outer,r=>junior?r.cut==='tee':!sport||r.cut==='tee'||r.cut==='tank'),n)||pick(pool(tee),n);
 const pants=fem?'wbottoms':casual||water||!fixed&&n%4<2?'mshorts':'mpants';
 const trunk=runner?stock.find(p=>p.sku===(fem?'cvstrand':'cvrunnel')):pick(pool(pants,r=>!(water||casual)||r.cut==='shorts'),n+id*3)||pick(pool(pants),n);
 const upp=put(shirt,fixed&&base.topColor||colors.top),low=put(trunk,fixed&&base.bottomColor||colors.bottom);
 const shoes=put(stock.find(r=>r.sku===(runner?'sandtrail':junior?pick(['coastlow','retrosuede','sandtrail'],n):water&&role!=='boat'?pick(['tidethong','ripstrap','waveeva'],n):role==='atv'?'sandtrail':colors.shoe)));
 const hat=fixed?!!base.hat||['trainer','fishing','boat'].includes(role):!sport&&role!=='seats'&&n%5===2;
 if(hat)put(pick(pool('head',r=>['dad','trucker'].includes(r.cut)),n),fixed&&base.hatColor||colors.trim);
 if(fixed?base.glasses&&base.glasses!=='none':water&&n%3===0||role==='walk'&&!casual&&n%6===1)put(pick(pool('glasses'),n),'#303b47');
 if(role==='walk'&&!casual&&n%4===1)put(pick(pool('bags'),n),colors.trim);
 const hairColor=fixed&&base.hairColor||colors.hair;
 const build=fixed?({slim:-25,broad:22,athletic:11,curvy:15})[base.build]||0:colors.build;
 const island70={body,build,shoulders:0,muscle:junior?0:sport?19:mod(n,22),stature:(fem?61:66)+(fixed?5:colors.stature),
  hair:fixed?({ponytail:4,wavy:2,bob:3,short:0,quiff:1})[base.hair]||0:pick(fem?[0,2,3,4,6,7,9,11,13]:[0,1,2,3,5,6,7,9,10,12,14],n),
  skinColor:fixed&&base.skin||colors.skin,hairColor,browColor:hairColor,beardColor:hairColor,eyeColor:base.eyeColor||pick(['#584333','#4c6268','#596746','#654832'],n),
  facial:junior||fem||base.facial==='none'?'none':pick(['none','stubble','beard','none','trimmed'],n)};
 return {...base,hat:'none',glasses:'none',neck:'none',wear:{},city17,island70,
  top:upp?.cut,bottom:low?.cut,shoes:shoes?.cut,topColor:city17[0]?.color,bottomColor:city17[1]?.color,shoeColor:shoes?.color,
  visitor123:{serial,id,role,shift,fixed,base}}
}

// Re-evaluate for a player who stays through a change of shift or whose
// initial clock estimate is replaced by the authoritative room timestamp.
export function incoming123(look){
 const v=look.visitor123;
 if(!v?.base||v.fixed)return;
 const shift=Math.floor(roomTime518()/21600);
 if(shift!==v.shift)return styleVisitor(v.base,v.id,v.role,shift)
}
