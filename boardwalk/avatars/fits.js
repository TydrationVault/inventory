import {savedTop159,savedBottom159,apparelFit159,apparelRow159} from './vault159.js';
import {starterFit159,starter159} from './starter159.js';
import {citySlot158,cityGear158,citySeparate158} from './city-archive158.js';
import {savedShoes158,shoeFit158,shoeRow158} from './shoes158.js';
import {gearCity131,gearFits131,savedShoes131,gearRow131} from './gear-stock131.js';
import {archiveSlot131,archiveSaved131,archiveFit131,archiveRow131} from './archive-apparel131.js';
// Keep this file free of render dependencies. Shop, wardrobe and worn previews
// all consult the same allow-list. A blocked fit never changes the owned item.
import {accessories36} from '../accessories36.js';
import {accessoryFit158,accessoryRow158} from './accessory-fit158.js';
import {savedTop158,savedBottom158,apparelFit158,apparelRow158} from './fitted158.js';
const bySku=new Map([...accessories36,...gearCity131,...cityGear158].map(p=>[p.sku,p]));
const fittedCityShoes=new Set(["boardstep","clayshoe","coralarch","coveglow","dunesandal","emberstep","fibresandal","jetshoe","mosswalk","pineslip","reefdive","sandshoe","tansole","tideslip","twillstep","weavesole"]);
export const shoe70=sku=>fittedCityShoes.has(sku)||!!bySku.get(sku)?.last115;
const cityTops=new Set(["cvalder","cvaloha","cvarch","cvauroric","cvbay","cvbluff","cvbrass","cvbreak","cvburrow","cvcalm","cvcedar","cvclay","cvcliff","cvcoast","cvcoral","cvcord","cvcove","cvcrest","cvcrop","cvcropcoat","cvcut","cvcypress","cvdaisy","cvdash","cvdawn","cvdive","cveddy","cvember","cvevening","cvferry","cvfield","cvfires","cvflat","cvfrond","cvfrost","cvgale","cvgiant","cvglacier","cvglow","cvgorge","cvgrove","cvgrovefield","cvharbor","cvharvest","cvhaze","cvheadland","cvice","cvjet","cvkite","cvknot","cvlagoon","cvledge","cvloft","cvmire","cvmoon","cvnight","cvocean","cvorchid","cvpalm","cvpeach","cvphoton","cvpier","cvpine","cvplum","cvpoint","cvpool","cvpuff","cvrain","cvray","cvrays","cvreed","cvrelay","cvridge","cvrise","cvrockpool","cvsage","cvsail","cvsailwind","cvsandkey","cvshady","cvshelter","cvsky","cvsnow","cvspray","cvspruce","cvsquall","cvsqualllit","cvstone","cvstormline","cvsugar","cvsummit","cvsunbeam","cvsunkiss","cvsunray","cvsurf","cvsurfside","cvswell","cvtile","cvtrek","cvtropicline","cvtwin","cvwake","cvwalnut","cvwash","cvwest","cvwinter","cvwood","cvxray","cvyard"]);
const cityBottoms=new Set(["cvbamboo","cvbank","cvbeach","cvbeam","cvbroad","cvcitrus","cvcloud","cvcomet","cvcurl","cvday","cvdenim","cvdock","cvdune","cvdunepath","cvdusk","cvearth","cveaves","cvfern","cvgrey","cviced","cvinlet","cvlava","cvmist","cvpetal","cvrake","cvreef","cvrelax","cvrock","cvrockface","cvrunnel","cvsalt","cvsand","cvsandbar","cvseagrass","cvshoal","cvslate","cvstorm","cvstrand","cvsunset","cvtide","cvturn","cvwalk","cvwashed","cvwork","cvworkman"]);
const duo106=new Set(["cvapple","cvcanyon","cvcarve","cvcoralsuit","cvcotton","cvdew","cviris","cvisle","cvknotted","cvlace","cvlake","cvlily","cvmango","cvmidnight","cvnoon","cvnova","cvprim","cvsandlace","cvshade","cvshale","cvskylark","cvsuit","cvsummer","cvtiers","cvtoast","cvtropic"]);
export const twoSlotCity=sku=>duo106.has(sku)||citySeparate158(sku);
const citySets=new Set(["cvapple","cvcanyon","cvcarve","cvcoralsuit","cvcotton","cvdew","cviris","cvisle","cvknotted","cvlace","cvlake","cvlily","cvmango","cvmidnight","cvnoon","cvnova","cvprim","cvsandlace","cvshade","cvshale","cvskylark","cvsuit","cvsummer","cvtiers","cvtoast","cvtropic","galaxyfit","spacewalk"]);
export const garmentSlot703=sku=>citySets.has(sku)||archiveSlot131(sku)==='set'?'set':cityBottoms.has(sku)?'bottom':cityTops.has(sku)?'top':citySlot158(sku);
const supported=new Set(['hat','glasses','back','keychain','neck']);
const clips=new Map([['snackclip','treat'],['crispclip','treat'],['bagclip','waste'],['glowclip','waste']]);
const handheld=new Set(['laser-pointer','bubble-jet','pocket-phone','glow-wand','slate-tablet','pulse-saber','sea-scooter','rc-car']);
export const gearStock=sku=>bySku.get(sku?.sku??sku);
export function gearStatus(sku,body,hair=0){
 sku=sku?.sku??sku;
 const item=bySku.get(sku),garment=garmentSlot703(sku),slot=garment||(shoe70(sku)?"shoes":item?.slot)||clips.get(sku)||(handheld.has(sku)?'held':null);
 const fits=(body==='male'||body==='female')&&(!!garment||shoe70(sku)||supported.has(slot)||clips.has(sku)||handheld.has(sku));
 return {sku,slot,fits,reason:fits?'':'Coming soon',requires:slot==='keychain'?'back':null}
}
export function fits(sku,body,hair=0){return gearStatus(sku,body,hair).fits}

// Read only the chosen layer. Never infer a Vault unlock from an outfit default.
const vaultShorts728=new Map([
 ['Dockhand Drawstrings',['N083','#dc4727']],
 ['Riptide Board Shorts',['N087','#1679aa']],
 ['Sunset Swim Trunks',['N009','#f2695b']],
 ['Taffy Cutoffs',['N010','#50a0bb']]
]);
const fittedPants736=new Map([
 ['Cabana Stripe Chinos',['N116','chinos','#137b75',0]],
 ['Painted Canyon Jeans',['P097','jeans','#ad4433',2]],
 ['Afterglow Wrap Pants',['P006','chinos','#3c1a43',1]]
]);
const starterPants736=new Map([['jeans','Jeans'],['chinos','Chinos'],['ripped','Ripped jeans'],['baggy','Baggy jeans']]);
const joggers={sku:'laserline-joggers',name:'Laserline Joggers',slot:'bottom',cut:'joggers',color:'#182357',source:'wheel'};
export function savedShorts728(look){
 const row131=starter159(look,'bottom')||archiveSaved131(look,'bottom')||savedBottom158(look)||savedBottom159(look);if(row131)return row131;
 const name=look.wear?.bottom;
 if(name){
  if(name===joggers.name)return {...joggers};
  const pants=fittedPants736.get(name);
  if(pants){
   const [sku,cut,color,glow]=pants,dye=glow&&look.vaultDyes21?.[sku];
   return {sku,cut,color,glow,dye:/^#[a-f0-9]{6}$/i.test(dye)?dye:null,name,slot:'bottom',source:'vault'}
  }
  const info=vaultShorts728.get(name);
  return info?{sku:info[0],name,slot:'bottom',source:'vault',color:info[1]}:null
 }
 if(starterPants736.has(look.bottom))return {sku:'bottom/'+look.bottom,name:starterPants736.get(look.bottom),
  cut:look.bottom==='ripped'?'jeans':look.bottom,slot:'bottom',source:'classic',color:/^#[a-f0-9]{6}$/i.test(look.bottomColor)?look.bottomColor:'#0e2a5c'};
 if(look.bottom==='skirt')return {sku:'bottom/skirt',name:'Skirt',slot:'bottom',source:'classic',color:/^#[0-9a-f]{6}$/i.test(look.bottomColor)?look.bottomColor:'#0e2a5c'};
 if(look.bottom==='miniskirt')return {sku:'bottom/miniskirt',name:'Mini skirt',slot:'bottom',source:'classic',color:/^#[0-9a-f]{6}$/i.test(look.bottomColor)?look.bottomColor:'#0e2a5c'};
 if(look.bottom!=='shorts')return null;
 return {sku:'bottom/shorts',name:'Shorts',slot:'bottom',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.bottomColor)?look.bottomColor:'#0e2a5c'}
}

const hoodies734=new Map([
 ['Jelly Jam Windbreaker',{sku:'N112',cut:'zipup',color:'#7424b2',source:'vault'}],
 ['Laserline Jacket',{sku:'laserline-jacket',cut:'zipup',color:'#17255e',source:'wheel'}],
 ['Salt Marsh Anorak',{sku:'N079',cut:'zipup',color:'#296153',source:'vault'}],
 ['Sandcastle Engineer Smock',{sku:'N080',color:'#287691',source:'vault'}],
 ['Sea Patrol Fleece',{sku:'N135',color:'#1679aa',source:'vault'}],
 ['Moon Jelly Hoodie',{sku:'moon-jelly-hoodie',color:'#5849ab',source:'wheel'}],
 ['Thunder Run Racing Jacket',{sku:'N137',color:'#25375f',source:'vault',cut:'jacket'}],
 ['Varsity Wave Jacket',{sku:'N114',color:'#115bb1',source:'vault',cut:'jacket'}],
 ['Striped Jacket',{sku:'striped-jacket',color:'#e83b51',source:'prize',cut:'jacket'}],
 ['Velvet Rope Blazer',{sku:'P059',color:'#180b28',source:'vault',cut:'suit',glow:1}],
 ['Duck Patrol Raincoat',{sku:'N111',color:'#ffc531',source:'vault',cut:'puffer'}],
 ['Iceberg Puffer',{sku:'iceberg-puffer',color:'#fcfeff',source:'wheel',cut:'puffer'}],
 ['Blackwater Officer Coat',{sku:'P147',color:'#21385a',source:'vault',cut:'suit',glow:3}],
 ['Firebird Flight Suit',{sku:'P148',color:'#be2637',source:'vault',cut:'zipup',glow:3}],
 ['After Hours Biker',{sku:'N107',color:'#342f66',source:'vault',cut:'leather'}],
 ['Emberwing Jacket',{sku:'P116',color:'#be2637',source:'vault',cut:'leather',glow:2}]
]);
export function savedHoodie734(look){
 const row131=starter159(look,'top')||archiveSaved131(look,'top')||savedTop158(look)||savedTop159(look);if(row131)return row131;
 const name=look.wear?.top;
 if(name){
  const row=hoodies734.get(name);
  if(row?.cut){
   const dye=row.glow&&look.vaultDyes21?.[row.sku];
   return {...row,name,slot:'top',dye:/^#[a-f0-9]{6}$/i.test(dye)?dye:null,
    lining:row.sku==='P059'?'#fffdfa':/^#[a-f0-9]{6}$/i.test(look.shirtColor)?look.shirtColor:'#ffffff'}
  }
  return row?{...row,name,slot:'top'}:null
 }
 if(look.top==='jacket'||look.top==='leather'||look.top==='suit')return {sku:'top/'+look.top,name:look.top==='jacket'?'Bomber jacket':look.top==='suit'?'Blazer':'Leather jacket',slot:'top',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.topColor)?look.topColor:'#2f6fdb',
  accent:/^#[0-9a-f]{6}$/i.test(look.accent)?look.accent:'#ffffff',
  lining:/^#[0-9a-f]{6}$/i.test(look.shirtColor)?look.shirtColor:'#ffffff'};
 if(look.top==='tank'||look.top==='tee'||look.top==='croptop')return {sku:'top/'+look.top,name:look.top==='tank'?'Tank top':look.top==='croptop'?'Cropped top':'T-shirt',slot:'top',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.topColor)?look.topColor:'#6297bd',
  accent:/^#[0-9a-f]{6}$/i.test(look.accent)?look.accent:'#ffffff'};
 if(look.top!=='hoodie')return null;
 return {sku:'top/hoodie',name:'Hoodie',slot:'top',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.topColor)?look.topColor:'#2f6fdb',
  accent:/^#[0-9a-f]{6}$/i.test(look.accent)?look.accent:'#ffffff'}
}

// An equipped Vault or prize pair takes priority. Keep the original
// character shoes when the player has never chosen a starter pair.
const inked=new Map([
 ['24K Sneakers',{sku:'P109',cut:'hightops',glow:2,gilded:true}],
 ['Moon Jelly Runners',{sku:'N105',cut:'runners'}],
 ['Glowstep High Tops',{sku:'glowstep-high-tops',cut:'hightops',glow:.65}],
 ['Walk the Plankton',{sku:'P130',cut:'runners',glow:3}]
]);
export function savedSneakers(look){const row158=savedShoes158(look);if(row158)return row158;
 const row131=savedShoes131(look);if(row131)return row131;
 const name=look.wear?.shoes,pair=inked.get(name);
 if(pair){
  const dye=(pair.sku==='P130'||pair.gilded)&&look.vaultDyes21?.[pair.sku];
  return {...pair,name,slot:'shoes',source:'saved',ink:!pair.gilded,color:'#ffffff',dye:/^#[0-9a-f]{6}$/i.test(dye)?dye:null}
 }
 if(!name&&look.shoes==='dress')return {sku:'shoes/dress',name:'Dress shoes',cut:'sneakers',slot:'shoes',source:'classic',oxford:true,
  color:/^#[0-9a-f]{6}$/i.test(look.shoeColor)?look.shoeColor:'#ffffff'};
 if(!look.wear?.shoes&&['runners','skate'].includes(look.shoes))
  return {sku:'shoes/'+look.shoes,name:look.shoes==='runners'?'Running shoes':'Skate slip-ons',slot:'shoes',source:'classic',
   color:/^#[0-9a-f]{6}$/i.test(look.shoeColor)?look.shoeColor:'#ffffff'};
 if(!look.wear?.shoes&&['sandals','slides','clogs'].includes(look.shoes))
  return {sku:'shoes/'+look.shoes,name:look.shoes==='sandals'?'Sandals':look.shoes==='clogs'?'Clogs':'Slides',slot:'shoes',source:'classic',open:true,
   color:/^#[0-9a-f]{6}$/i.test(look.shoeColor)?look.shoeColor:'#ffffff'};
 if(look.wear?.shoes||look.shoes!=='sneakers')return null;
 return {sku:'shoes/sneakers',name:'Sneakers',slot:'shoes',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.shoeColor)?look.shoeColor:'#ffffff'}
}

// These cuts have been individually fitted to both Island rigs.
// Restrict UI exceptions to these exact saved layers and City products.
const accessories131=new Map([
 ["Aurora Halo", ["hat", "aurora-halo"]],
 ["Balloon Pin", ["neck", "balloon-pin"]],
 ["Carnival Sunglasses", ["glasses", "carnival-sunglasses"]],
 ["Lotus Bucket Hat", ["hat", "lotus-bucket-hat"]],
 ["Solar Jackpot Crown", ["hat", "solar-jackpot-crown"]],
 ["Sunkiss Heart Shades", ["glasses", "sunkiss-heart-shades"]],
 ["Astronaut Bucket", ["hat", null]],
 ["Axolotl Headband", ["head", null]],
 ["Backstage Pass Chain", ["neck", null]],
 ["Beach Glass Mosaic", ["bracelet", null]],
 ["Beach Radio Headset", ["head", null]],
 ["Boardwalk Rodeo Hat", ["hat", null]],
 ["Buoy Parade Necklace", ["neck", null]],
 ["Butter Me Up Bucket", ["hat", null]],
 ["Cooler Lid Cap", ["hat", null]],
 ["Disco Shrimp Drops", ["earrings", null]],
 ["Dune Daisy Clips", ["head", null]],
 ["Equalizer Goggles", ["glasses", null]],
 ["Funnel Cake Fascinator", ["hat", null]],
 ["Garden Plot Sunhat", ["hat", null]],
 ["Glacier Horns", ["hat", null]],
 ["Glowstick Corsage", ["bracelet", null]],
 ["House Lights Top Hat", ["hat", null]],
 ["King of the Sandbar", ["hat", null]],
 ["Knot Club Bandana", ["head", null]],
 ["Lap Timer", ["watch", null]],
 ["Last Call Chronograph", ["watch", null]],
 ["Low Tide Hourglass", ["watch", null]],
 ["Lucky Seven Watch", ["watch", null]],
 ["Lunch Break Dial", ["watch", null]],
 ["Mini Golf Bangle", ["bracelet", null]],
 ["Moonlight Cat Eyes", ["glasses", null]],
 ["Moonlit Maracas", ["earrings", null]],
 ["Neon Visor", ["glasses", null]],
 ["Orbiting Saturn Halo", ["hat", null]],
 ["Paddleboat Specs", ["glasses", null]],
 ["Pearl Drops", ["earrings", null]],
 ["Photo Booth Bow", ["head", null]],
 ["Pier Clock Watch", ["watch", null]],
 ["Pier Heartbreakers", ["glasses", null]],
 ["Pier Porter Cap", ["hat", null]],
 ["Pinchy Crab Cap", ["hat", null]],
 ["Postcard Panorama", ["glasses", null]],
 ["Rooftop Trilby", ["hat", null]],
 ["Room Key Pendant", ["neck", null]],
 ["Rubber Duck Crown", ["hat", null]],
 ["Sand Dollar Specs", ["glasses", null]],
 ["Sandpiper Fascinator", ["head", null]],
 ["Shutter Speed Shades", ["glasses", null]],
 ["Speed Trap Shades", ["glasses", null]],
 ["Summer Camp Braid", ["bracelet", null]],
 ["Sun Tea Visor", ["hat", null]],
 ["Sunken Treasure Scarf", ["head", null]],
 ["Sunny Side Watch", ["watch", null]],
 ["Swim Team Headband", ["head", null]],
 ["The Ferris Hairband", ["head", null]],
 ["Ticket Booth Readers", ["glasses", null]],
 ["Ticket Tornado Cap", ["hat", null]],
 ["Tide Knot Choker", ["neck", null]],
 ["Twin Tide Pools", ["earrings", null]],
 ["Wind Sock Scarf", ["neck", null]]
]);
const prizeKeys131=new Set(Array.from(accessories131.values(),v=>v[1]).filter(Boolean));
export function unisex731(kind,key){if(starterFit159(kind,key)||shoeFit158(kind,key)||accessoryFit158(kind,key)||kind==='city'&&gearStatus(key,'male').fits)return true;
 if(kind==='prize'&&prizeKeys131.has(key)||kind==='vault'&&accessories131.has(key)&&!accessories131.get(key)[1])return true;
 if(gearFits131(kind,key)||archiveFit131(kind,key)||apparelFit158(kind,key)||apparelFit159(kind,key)||accessoryFit158(kind,key))return true;
 if(kind==='prize')return key===joggers.sku||key==='striped-jacket'||key==='laserline-jacket'||key==='glowstep-high-tops'||key==='iceberg-puffer';
 return kind==='shoes'?['sneakers','sandals','slides','runners','skate','clogs','dress'].includes(key):kind==='city'?!!garmentSlot703(key):
  kind==='vault'?vaultShorts728.has(key)||fittedPants736.has(key)||hoodies734.has(key)||inked.has(key):kind==='top'?(key==='hoodie'||key==='tank'||key==='tee'||key==='croptop'||key==='jacket'||key==='leather'||key==='suit'):kind==='bottom'&&(key==='shorts'||key==='skirt'||key==='miniskirt'||starterPants736.has(key))
}
export function fittedBottom731(row){
 if(!row)return false;if(shoeRow158(row)||accessoryRow158(row))return true;
 if(accessoryRow158(row))return true;
 const accessory=accessories131.get(row.name);
 if(accessory&&!row.basic24&&row.shop!=='city'&&row.slot===accessory[0]&&(!row.key||row.key===accessory[1]))return true;
 if(gearRow131(row)||archiveRow131(row)||apparelRow158(row)||apparelRow159(row))return true;
 if(row.shop==='city')return false;
 if(row.slot==='bottom'&&!row.basic24&&row.name===joggers.name)return !row.key||row.key===joggers.sku;
 if(row.slot==='shoes'){
  if(row.basic24)return unisex731('shoes',row.basic24);
  const pair=inked.get(row.name);
  return !!pair&&(!row.key||row.key===pair.sku)
 }
 if(row.slot==='top'){
  if(row.basic24)return unisex731('top',row.basic24);
  const hoodie=hoodies734.get(row.name);
  return !!hoodie&&(!row.key||row.key===hoodie.sku)
 }
 return row.slot==='bottom'&&
  (row.basic24?unisex731('bottom',row.basic24):!row.key&&(vaultShorts728.has(row.name)||fittedPants736.has(row.name)))
}
