// The SKU is the receipt identity. Style numbers are stable per department,
// shared by the window display, the fitting room and the moving companion.
const ranges={
 collar:[
  ['surfcollar','Boardwalk stripe collar',1950,'21bdb1'],
  ['reefcheck','Reef check collar',2450,'ee765e'],
  ['palmcollar','Palm frond collar',2900,'158567'],
  ['regattaband','Regatta rope collar',3400,'276997'],
  ['nightcollar','Moonbeam reflective collar',4900,'875bc9'],
  ['pearlcollar','Pearl dot collar',6200,'dd84a8'],
  ['pulseband','Pulse LED collar',8400,'24dad7'],
  ['emberband','Ember chase collar',9800,'ff5632'],
  ['auroraband','Aurora wave collar',12800,'9c65fe']
 ],
 harness:[
  ['trailvest','Ridgeline trail harness',3850,'e86d38'],
  ['racestrap','Circuit cross harness',4900,'b53c51'],
  ['sailstrap','Mariner rope harness',6200,'346991'],
  ['tropicharness','Tropics quilt harness',7600,'189899'],
  ['starstrap','Starbeam LED harness',11250,'9064df'],
  ['tidetrek','Tide trek padded harness',4650,'77b8ab'],
  ['glacierstrap','Glacier glow harness',9900,'5ecaff'],
  ['solarstrap','Solar pulse harness',14750,'ff9151']
 ],
 leash:[
  ['boardlead','Boardwalk striped lead',1700,'fa8145'],
  ['ropelead','Dockside braided lead',2600,'2c8093'],
  ['hikelead','Summit hiking leash',3650,'738b42'],
  ['showlead','Rose gold show lead',4550,'c05480'],
  ['nightlead','Moonbeam LED lead',6550,'376ede']
 ],
 apparel:[
  ['lifecoat','Surf patrol life vest',3650,'ff6f32'],
  ['palmshirt','Aloha palm shirt',2450,'168f8b'],
  ['regattaknit','Regatta sweater',3250,'225799'],
  ['raincoat','Harbor rain slicker',3900,'f2b735'],
  ['divevest','Riptide rash vest',2850,'363e66'],
  ['cableknit','Cottage cable knit',2950,'ac4c53'],
  ['sunshirt','Daybreak sun shirt',1850,'f78864'],
  ['starcape','Night sky cape',7500,'3d327f'],
  ['pierjacket','Breakwater dog jacket',4200,'254569'],
  ['trailjacket','Pine trail dog jacket',5300,'647966'],
  ['arcticjacket','Arctic glow dog jacket',8900,'48cfe4'],
  ['polarjacket','Aurora LED dog jacket',12500,'ad6dff']
 ],
 bed:[
  ['canvasnest','Boardwalk canvas bed',4800,'129387'],
  ['dunecushion','Dune quilt cushion',6300,'b57a50'],
  ['yachtbed','Yacht club bolster',8900,'364d87'],
  ['petalbed','Hibiscus nest',11200,'da669c'],
  ['starbed','Starlight lounger',13800,'7356d8']
 ],
 bowl:[
  ['ceramicdish','Pearl glaze bowl',650,'5eacbe'],
  ['steeldish','Dockside steel bowl',1150,'59647a'],
  ['surfplate','Lifeguard stripe bowl',1550,'e24a4c'],
  ['treatdish','Paw print feeder',2100,'f09e37'],
  ['traveldish','Foldaway trail bowl',1200,'45bb94']
 ],
 toy:[
  ['reefball','Reef stripe ball',400,'31a7de','tennis'],
  ['starball','Sunburst ball',720,'fb9b2e','tennis'],
  ['beachball','Cabana beach ball',900,'ea596f','tennis'],
  ['coralbone','Coral squeaky bone',890,'f4676a','chew'],
  ['lifebone','Lifeguard fetch bone',1100,'277eba','chew'],
  ['tiderope','Tide braid tug rope',1320,'24b2b1','rope'],
  ['trailrope','Campfire tug rope',1600,'e87b42','rope']
 ],
 charm:[
  ['sunmedal','Sunburst medallion',1750,'f78939'],
  ['pawmedal','Enamel paw tag',2100,'207f87'],
  ['seastar','Starfish pendant',2950,'ec7070'],
  ['hearttag','Sweetheart charm',3750,'dc537e'],
  ['moonpearl','Moon pearl drop',7150,'9a90e1']
 ],
 groom:[
  ['softbrush','Soft bristle brushing',850,'dfaa75'],
  ['shorecomb','Shoreline conditioning comb',1250,'298bac'],
  ['breezemist','Sea breeze spritz',2450,'7ce9d4'],
  ['glowmist','Firefly shimmer mist',3800,'f2b354']
 ],
 treat:[
  ['snackpack','Hike snack pouch',675,'42ae93'],
  ['cookiejar','Surf biscuit tin',950,'eb874a'],
  ['pawpack','Paw print treat bag',1250,'d86386']
 ]
};
import {trailStock37} from './trail37.js';
export const pawsStock33=Object.entries(ranges).flatMap(([slot,list])=>list.map(([sku,name,price,color,kind33],i)=>({
 retired36:true,shop:'paws',sku,slot,name,price,color:'#'+color,style33:i+1,...(kind33?{kind33}:{})
}))).concat(trailStock37);
const stock=new Map(pawsStock33.map(p=>[p.sku,p]));
export const pawsDepartment33=p=>p.department33||({bed:'beds',bowl:'bowls',toy:'toys'}[p.slot]||p.slot);
export const toyKind33=sku=>stock.get(sku)?.kind33||sku;
export const style33=p=>p?.style33||stock.get(p?.sku)?.style33||0;

export const jacket35=p=>p?.slot==='apparel'&&(!!p.trail37||[1,4,9,10,11,12].includes(style33(p)));
