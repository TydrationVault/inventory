// This lookup resolves an equipped, retired City design. It never adds to
// the stock tables or changes the eligibility of a purchase.
import {entry} from '../store-layout6817.js';

const anchorSets=new Set(['princess','farmer','hipcity']);
// Explicit cuts remain opt-in. A future retirement must not turn on an
// untested pattern simply because it has moved off the active rack.
const archive={
 top:`
  tee tank jacket hoodie surfaloha surfpalm surfgold surfreef surfrace surfcitrus surforchid surfpop surffern
  surfice surfsand surfshell surffire surfnight surfbuoy tankaloha tankleaf tankdawn tankswell tankgrid
  tankcove tanklily tankcandy tankwild tankpier tankdune tankpearl tanksunkiss tankzodiac tankcrew coatbloom
  coatbreeze coatflare coatloop coatboost coatlime coatplum coatglaze coatjungle coatpool coatpacific
  coatsail coatdusk coatorbit coatyacht clubsands clubreef clubdesert clubtide clubnight clubgold clubdusk
  clubjelly clubtrail clubjet clubchill clubshell sleeveguard sleeveturtle sleevedrift sleevedive sleevemoon
  sleeveglide sleevesail sleeveberry sleevepine sleevewake sleeveclay sleevecream sleeveport sleevestorm
  sleevecounty tailorguava tailorreef tailorclub tailornavy tailorgala tailorcitron tailorlilac tailorpunch
  tailorgrove tailorocean tailorlodge tailorpearl tailorwine tailordinner tailorsteel fleececove fleeceocean
  fleececamp fleeceleague fleececity fleecesunny fleecemist fleecepalm fleecemoss fleecedraft fleececoffee
  fleeceyacht fleeceridge fleecelunar fleecedock shellrescue shellcollege shellgold shelldenim shellpit
  shellshore shellhaze shellrace shoreplaid shorecord shorealoha shoreneon shoresurge shorebreak`,
 bottom:`
  shorts jeans skirt shortlava shortfern shortsunny shortcove shortspeed shortzest shortplum shortpink
  shortisle shortfoam shortcoast shortsand shorttide shortnova shortport pantfloral panthike pantstar
  pantsalt pantlap pantpunch pantsilk pantsoda pantleaf pantwave pantsand pantsail pantsun pantcosmo pantcup
  skirtpeony skirtreef skirtgold skirttide skirtrace skirtzest skirtpetal skirtpop skirtcove skirtmaui
  skirttapa skirtshell skirtheat skirtnova skirtsail`,
 set:`
  princess farmer hipcity dressflower dresspalm dresshoney dressblue dresslido dresscove dresslily dresspop
  dresseden dresswave dressbeach dresspearl dressamber dressmoon dressclub wetslate wetreef wettide wetsolar`,
 shoes:`
  flips sneakers slides shoebloom shoegreen shoefire shoecoast shoeskate shoeglow shoeiris shoepop shoecove
  shoesky shoetan shoebay shoearco shoespark shoenavy`,
 hat:`
  cap straw tiara hatlido hatkeno hatpico hattiki hatchamp hatsol hatflora hatrave hatkeys hatfrost hatwest
  hatpearl hatbay hatsky hatmarina hatpoint hatpine hatfrontier hatdenim hatmesa hatrescue knitport knitdune
  knitfern knitslate knittide knitsnow knitlight knitheat`,
 glasses:`
  shades lensflare lensslate lensjet lensdune lenspolar lenstide`,
 back:`
  school mini packflora packscout packsolar packflow packgrid packpop packiris packtaffy packpalm packaqua
  packwoven packshell packride packcosmo packdock bagestuary bagdrift bagreef bagnight bagoverland bagtide
  bagcloud bagshuttle bagbeacon bagjetty bagsalt bagstudio bagpeak baghike bagdawn bagquay bagmist bagbreak
  bagsail bagcurrent`,
 neck:`
  leioahu leilagoon leiember leitide leilava leisun leimaui leisunset leileaf leiblue leiwood leimoon leisea
  leiroyal leifin`
};
const garments=new Map();
const packSize={mini:[.219,.261,.102],surfpack:[.283,.424,.147],school:[.327,.372,.143],leather:[.327,.372,.143]};
export const cityGear158=[];
for(const [slot,ids] of Object.entries(archive))for(const sku of ids.trim().split(/\s+/)){
 const stock=entry[sku];
 if(!stock?.retired36||stock.shop!=='city'||stock.slot!==slot)continue;
 const cut=stock.cut||(sku==='flips'?'sandals':sku);
 const item={...stock,city158:true,cut};
 if(slot==='back'){
  if(packSize[cut])Object.assign(item,{retiredPack:true,cargoSize:packSize[cut]});
  else if(!stock.custom35)continue;
 }else if(slot==='shoes')item.last115=true;
 else if(slot==='top'||slot==='bottom'||slot==='set'){
  garments.set(sku,item);continue
 }
 cityGear158.push(item)
}
export const citySlot158=sku=>garments.get(sku)?.slot||null;
export const cityCrop158=sku=>garments.get(sku)?.cut==='croptop';
export const citySeparate158=sku=>citySlot158(sku)==='set'&&!anchorSets.has(sku);
export const cityFull158=sku=>anchorSets.has(sku);
