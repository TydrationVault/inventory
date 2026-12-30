// One immutable record per silhouette/print, independent of display slots
// and the player's selected dye. Keys are stable lowercase shop IDs.
const swatches=['f65e64','12878a','fa8d44','3058ad','171d33','f8cb53','ad80ec','da4289','318567','27bdea','b28768','f8e6cd','953b35','353766','476886'];
const stock={
 head:['hat','hat',[
 ['lido','Lido hibiscus cap','cap',1900],['keno','Reef bucket','bucket',2300],['pico','Laguna trucker','trucker',1950],
 ['tiki','Current snapback','flat',2200],['champ','Pit lane visor','visor',1800],['sol','Sunburst wide brim','sun',3100],
 ['flora','Orchid beach crown','flora',3800,'female'],['rave','Neon wave visor','visor',2150],['keys','Tropic fedora','fedora',2750],
 ['frost','Ice pop beanie','beanie',2200],['west','Dune ranch hat','western',2900],['pearl','Pearl ribbon boater','boater',3100],
 ['bay','Bay patrol cap','sailor',2600],['sky','Starlit pom hat','pom',2800],['marina','Regatta bucket','bucket',2300]
 ]],
 accessory:['lei','neck',[
 ['oahu','Oahu hibiscus lei','petal',1800],['lagoon','Sea glass plumeria lei','petal',2000],['ember','Fire lily lei','petal',1900],
 ['tide','Blue orchid lei','petal',2400],['lava','Kukui nut strand','nut',1750],['sun','Sunflower lei','petal',2100],
 ['maui','Maui double lei','double',3400],['sunset','Sunset blossom lei','double',3500],['leaf','Maile leaf lei','leaf',1900],
 ['blue','Lagoon scallop choker','shell',1950],['wood','Koa surf pendant','surf',2600],['moon','Pearl moon chain','moon',3200],
 ['sea','Starfish charm cord','star',2800],['royal','Royal shell strand','shell',3000],['fin','Silver fin chain','fin',2500]
 ]],
 top:['surf','top',[
 ['aloha','Hibiscus button-up','polo',2300],['palm','Palm cabana shirt','polo',2400],['gold','Golden hour tee','tee',1550],
 ['reef','Reef line rash guard','sweater',2300],['race','Race check jersey','jersey',2300],['citrus','Citrus island crop','croptop',1700,'female'],
 ['orchid','Orchid button-up','polo',2400],['pop','Cherry pop crop','croptop',1900,'female'],['fern','Fern camp shirt','polo',2100],
 ['ice','Pipeline rash guard','sweater',2100],['sand','Tapa knit tee','vneck',1600],['shell','Puka shell blouse','blouse',2000,'female'],
 ['fire','Retro sunset tee','tee',1700],['night','Night dive jersey','jersey',2100],['buoy','Regatta polo','polo',1900]
 ]],
 tank:['tank','top',[
 ['aloha','Aloha tank','tank',1200],['leaf','Palm racer tank','tank',1250],['dawn','Daybreak muscle tank','tank',1450],
 ['swell','Swell rib tank','tank',1350],['grid','Checkmate tank','tank',1600],['cove','Lemonade tank','tank',1450],
 ['lily','Water lily tank','tank',1300],['candy','Sorbet tank','tank',1250],['wild','Mangrove tank','tank',1550],
 ['pier','Tide pool tank','tank',1600],['dune','Dune weave tank','tank',1250],['pearl','Shoreline tank','tank',1650],
 ['sunkiss','Sunkissed tank','tank',1650],['zodiac','Cosmic glow tank','tank',1900],['crew','Crew club tank','tank',1350]
 ]],
 outer:['coat','top',[
 ['bloom','Hibiscus windbreaker','zipup',4800],['breeze','Palm resort jacket','jacket',5200],['flare','Solar surf hoodie','hoodie',4100],
 ['loop','Rip current anorak','zipup',5200],['boost','Circuit leather','leather',6400],['lime','Citrus zip hoodie','zipup',4700],
 ['plum','Orchid denim','denim',5300],['glaze','Candy stripe hoodie','hoodie',4150],['jungle','Rainforest shell','jacket',5750],
 ['pool','Waterline hoodie','hoodie',5100],['pacific','Pacific poncho knit','sweater',4200],['sail','Shell resort blazer','suit',6800],
 ['dusk','Dusk rider bomber','jacket',5300],['orbit','Midnight puffer','puffer',5900],['yacht','Yacht club zip','zipup',5200]
 ]],
 shorts:['short','bottom',[
 ['lava','Lava flower boards','shorts',1900],['fern','Waikiki trunks','shorts',1950],['sunny','Sunrise court shorts','bball',2150],
 ['cove','Foam runner shorts','shorts',1900],['speed','Checker surf trunks','shorts',2100],['zest','Lemon zest shorts','shorts',1850],
 ['plum','Orchid volley shorts','bball',2050],['pink','Sundae swim shorts','shorts',1900],['isle','Canopy boardshorts','shorts',2000],
 ['foam','Splash swim trunks','shorts',2000],['coast','Baja court shorts','bball',2000],['sand','Sand dollar trunks','shorts',2150],
 ['tide','Sunset boardshorts','shorts',2250],['nova','Supernova court shorts','bball',2400],['port','Pier flag shorts','shorts',1900]
 ]],
 pants:['pant','bottom',[
 ['floral','Aloha chinos','chinos',2800],['hike','Palm cargo pants','cargo',3450],['star','Sun splice joggers','joggers',2950],
 ['salt','Swell track pants','track',2700],['lap','Victory lap pants','track',3100],['punch','Lime punch cargos','cargo',3450],
 ['silk','Orchid leggings','leggings',2700,'female'],['soda','Sherbet sweats','sweats',2350],['leaf','Rainforest camo','camo',3400],
 ['wave','Reef wash jeans','ripped',3700],['sand','Tapa stripe chinos','chinos',3100],['sail','Puka lounge pants','baggy',2850],
 ['sun','Dusk flare denim','jeans',3900],['cosmo','Astral skinnies','skinny',3400],['cup','Sailing track pants','track',3200]
 ]],
 back:['pack','back',[
 ['flora','Hana flower satchel','mini',4300],['scout','Palm scout pack','school',5200],['solar','Solar rolltop','surfpack',5500],
 ['flow','Foam crest pack','school',4600],['grid','Checker bike sling','mini',4900],['pop','Lemon picnic pack','leather',5900],
 ['iris','Orchid duffel','surfpack',5900],['taffy','Candy heart sling','mini',4700],['palm','Canopy day pack','leather',6500],
 ['aqua','Tidal dive pack','surfpack',6200],['woven','Rattan weekender','leather',6500],['shell','Puka shell purse','mini',4900],
 ['ride','Sundown skate pack','school',6300],['cosmo','Stargazer pack','surfpack',6900],['dock','Regatta day bag','school',5400]
 ]],
 shoes:['shoe','shoes',[
 ['bloom','Hibiscus sandals','sandals',1650],['green','Palm beach slides','slides',1700],['fire','Sunbeam runners','runners',3200],
 ['coast','Breakwater highs','hightops',3800],['skate','Checker slip-ons','skate',2750],['glow','Citrus platform kicks','platform',3450],
 ['iris','Orchid flats','flats',2350,'female'],['pop','Sorbet clogs','clogs',2200],['cove','Canopy loafers','loafers',2600],
 ['sky','Pool deck sandals','sandals',1550],['tan','Woven mule slides','slides',1850],['bay','Shell trim heels','heels',3100,'female'],
 ['arco','Sundown trainers','sneakers',3400],['spark','Cosmic high-tops','hightops',4200],['navy','Yacht club slip-ons','skate',2900]
 ]],
 skirts:['skirt','bottom',[
 ['peony','Hibiscus wrap skirt','skirt',2350],['reef','Palm sarong','longskirt',3100],['gold','Sunray mini','miniskirt',2150],
 ['tide','Ripple wrap skirt','skirt',2500],['race','Pit lane mini','miniskirt',2100],['zest','Citrus maxi','longskirt',3450],
 ['petal','Orchid pleats','skirt',2800],['pop','Candy stripe mini','miniskirt',2300],['cove','Fern beach skirt','longskirt',3150],
 ['maui','Foam pleats','skirt',2550],['tapa','Baja border maxi','longskirt',3100],['shell','Shell edge mini','miniskirt',2500],
 ['heat','Horizon skirt','skirt',3100],['nova','Cosmic maxi','longskirt',3900],['sail','Regatta pleats','skirt',2750]
 ]],
 dresses:['dress','set',[
 ['flower','Hibiscus sundress','blouse',5700],['palm','Island maxi dress','tank',6700],['honey','Sunray dress','vneck',5300],
 ['blue','Swell sundress','tank',5450],['lido','Lido check dress','blouse',5950],['cove','Citrus maxi dress','tank',6100],
 ['lily','Orchid tea dress','blouse',5850],['pop','Candy sundress','tank',5400],['eden','Botanical maxi','blouse',6100],
 ['wave','Lagoon wrap dress','vneck',5700],['beach','Baja resort dress','tank',5900],['pearl','Puka pearl sundress','blouse',6800],
 ['amber','Sunset maxi dress','vneck',6650],['moon','Starlight dress','blouse',7100],['club','Sailing club dress','polo',5600]
 ]]
};
export const collection26=Object.entries(stock).flatMap(([area26,[prefix,slot,rows]])=>rows.map(([id,name,cut,price,fit26],index)=>({
 shop:'city',sku:prefix+id,name,price,slot,area26,cut,design:index+1,color:'#'+swatches[index],
 fit26:fit26||(['dresses','skirts'].includes(area26)?'female':'unisex')
})));

// Section names are independent of the legacy wardrobe slots. A shirt stays
// in the same slot after a shop refresh, including on older saved avatars.
const legacy33={
 tee:'tee',tank:'tank',shorts:'shorts',jacket:'outer',hoodie:'sweat',
 jeans:'pants',skirt:'skirts',shades:'accessory',cap:'head',tiara:'head',straw:'head'
};
export function cityDepartment33(p){
 if(p.slot==='set'&&!p.area26)return 'featured';
 if(p.department33)return p.department33;
 if(p.area26==='top'){
  if(p.cut==='sweater')return 'long';
  return p.cut==='polo'||p.cut==='blouse'?'dressshirt':'tee';
 }
 if(p.area26==='outer'&&(['sweater','hoodie'].includes(p.cut)||p.sku==='coatlime'))return 'sweat';
 return p.area26||legacy33[p.sku]||p.slot;
}

// No separate item IDs or prices for mannequin components. Each outfit
// uses a unique design code on every part, including its headwear.
export const featuredSets33={
 princess:{fit26:'female',pieces:['Tide jewel crown','Pearl blouse','Gilded ballroom skirt','Crystal heels']},
 farmer:{fit26:'male',pieces:['Rancher hat','Ranch tee','Indigo overalls','Leather work boots']},
 beachgirl:{fit26:'female',pieces:['Plumeria sun hat','Sunset crop top','Siren shorts','Resort sandals']},
 hipcity:{fit26:'male',pieces:['Metro cap','Hype varsity jacket','Metro track pants','High-top trainers']}
};

function addLine33(department33,area26,prefix,base,rows){
 rows.forEach(([suffix,name,price,cut=base,fit26='unisex',swatch],i)=>{
  collection26.push({
   shop:'city',sku:prefix+suffix,name,price,slot:area26==='head'?'hat':'top',
   area26,department33,cut,fit26,design:i+1,color:'#'+(swatch||swatches[i])
  })
 })
}
addLine33('head','head','hat','dad',[
 ['point','Break Point dad hat',1450],['pine','Pineapple trucker',2250,'trucker'],
 ['frontier','Frontier cowboy hat',4150,'western'],['denim','Washed denim dad hat',1850],
 ['mesa','Midnight cowboy hat',4950,'western'],['rescue','Rescue trucker',2350,'trucker']
]);
addLine33('tee','top','club','tee',[
 ['sands','Hot Sands tee',1200],['reef','Reef riders tee',1800],['desert','Desert surf V-neck',1600,'vneck'],
 ['tide','Tide team jersey',2250,'jersey'],['night','After Dark skate tee',1900],['gold','Golden break tee',1700],
 ['dusk','Dusk cropped tee',1600,'croptop','female'],['jelly','Jellyfish jersey',1950,'jersey'],
 ['trail','Trailhead V-neck',1550,'vneck'],['jet','Jet stream tee',1850],
 ['chill','Sandy trail tee',1650],['shell','Moon shell tee',1400]
]);
addLine33('long','top','sleeve','sweater',[
 ['guard','Lifeguard long sleeve',2200],['turtle','Reef break swim shirt',2400],['drift','Driftwood thermal',2100],
 ['dive','Deep sea rash guard',2950],['moon','Moon tide long sleeve',2200],['glide','Glide UV shirt',2650],
 ['sail','Sail loft jersey',2300],['berry','Berry ripple swim shirt',2400],['pine','Evergreen trail tee',1900],
 ['wake','Wake team rash guard',2900],['clay','Terra hiking thermal',2150],['cream','Biscuit rugby shirt',2500],
 ['port','Portside henley',2250],['storm','Storm surf thermal',2700],['county','County long sleeve',2000]
]);
addLine33('dressshirt','top','tailor','flannel',[
 ['guava','Guava Oxford shirt',2850],['reef','Reef linen shirt',3350],['club','Cabana pinstripe shirt',3150],
 ['navy','Skipper dress shirt',3500],['gala','After hours tux shirt',5200],['citron','Citrus gingham shirt',3200],
 ['lilac','Lilac silk shirt',4400],['punch','Punch party shirt',2950],['grove','Grove plaid flannel',3700],
 ['ocean','Sea breeze Oxford',3150],['lodge','Dockside check shirt',3350],['pearl','Pearl linen shirt',3600],
 ['wine','Mulled wine dress shirt',3900],['dinner','Marina dinner shirt',5400],['steel','Steel tattersall shirt',3100]
]);
addLine33('sweat','outer','fleece','sweater',[
 ['cove','Cove lifeguard sweatshirt',3350],['ocean','Ocean club pullover',3800],['camp','Campfire fleece',3500],
 ['league','League hoodie',4400,'hoodie'],['city','City lights sweatshirt',3850],['sunny','Sunside crewneck',3100],
 ['mist','Morning mist hoodie',4200,'hoodie'],['palm','Palm candy pullover',3750],['moss','Moss trail sweatshirt',3750],
 ['draft','Ocean draft hoodie',4600,'hoodie'],['coffee','Cafe knit sweater',3900],['yacht','Yacht club crewneck',4150],
 ['ridge','Ridge zip hoodie',4400,'zipup'],['lunar','Eclipse sweatshirt',3950],['dock','Dockside crewneck',3200]
]);
addLine33('outer','outer','shell','jacket',[
 ['rescue','Rip tide patrol jacket',5200,'zipup'],['college','Surf college varsity',5800],
 ['gold','Gold coast puffer',6350,'puffer'],['denim','Vintage club denim',5450,'denim'],
 ['pit','Midnight moto jacket',7200,'leather'],['shore','Beach patrol shell',4700,'zipup'],
 ['haze','Haze resort blazer',6300,'suit'],['race','Sunset racer jacket',6500]
]);
import {spring35} from './stock35.js';
spring35(collection26);
export const newCity26=Object.fromEntries(collection26.map(p=>[p.sku,p]));
