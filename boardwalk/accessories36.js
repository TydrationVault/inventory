// Design identity is independent of the selected dye, attachment or preview.
import {coast115} from './collection115.js';
export const accessories36=[...coast115];
function stock(slot,area26,department33,lines){
 for(const [index,[sku,name,cut,color,price,fabric34,edition35,frame126]] of lines.entries()){
  accessories36.push({sku,name,slot,cut,color:'#'+color,price,fabric34,edition35,area26,department33,
   ...(frame126?{frame126:sku}:{}),design:index+1,shop:'city',accessory36:true,custom35:true,fit26:'unisex',rail35:slot==='keychain'?[3.5,5.5,7.5,9.5,11.5,13.5][index]:index+1})
 }
}
stock('hat','head','head',[
 ['sagecap','Tideline washed dad hat','dad','698277',1500,'cotton','sun'],
 ['spraymesh','Break spray mesh trucker','trucker','224352',2250,'webbing','ocean'],
 ['strayhat','Sandbar straw sun hat','straw','c59d68',3900,'rope','brass'],
 ['watchknit','Beacon fisherman beanie','beanie','9e413c',1500,'knit','dock'],
 ['waxbucket','Mist waxed bucket hat','bucket','738287',3250,'cotton','silver'],
 ['duskcrown','Nightfall glow trucker','trucker','354568',8000,'webbing','night'],
 ['hempcap','Driftwood twill dad hat','dad','9b795e',2050,'cotton','dune'],
 ['dockfold','Smoky rib fisherman beanie','beanie','304446',2400,'knit','rib'],
 ['coralfield','Rosy canvas bucket hat','bucket','c47866',2550,'cotton','coral'],
 ['dawnmat','First light woven sun hat','straw','e6cda7',4750,'rope','rose'],
 ['seadial','Seaglass patch trucker','trucker','457376',3100,'webbing','spray'],
 ['brinycap','Marsh needlecord dad hat','dad','413e39',3350,'cotton','salt'],
 ['foamfold','Frost fold beanie','beanie','afbbb2',2700,'knit','watch'],
 ['panamabraid','Black sand braided straw hat','straw','8b7659',5750,'rope','salt'],
 ['nightswatch','Polar sky LED knit','beanie','19556f',8000,'knit','night'],
 ['mossbrim','Rainforest field bucket hat','bucket','505d45',4600,'webbing','forest']
]);
stock('glasses','accessory','glasses',[
 ['lookingglass','Driftwood retro keyholes','keyhole','734f38',1500,'black','cedar'],
 ['amberway','Canyon tortoise square frames','way','744427',3800,'black','smoke'],
 ['pilotblue','Horizons aviators','aviator','bea16b',5450,'chrome','mist'],
 ['surfshield','Wind line polarized wraps','sport','25343a',4450,'black','polar'],
 ['saltspec','Foam acetate keyholes','keyhole','afafa0',3150,'black','smoke'],
 ['sunray','Sundown mirror aviators','aviator','604934',5800,'chrome','flare'],
 ['seaglow','Sea aurora LED wraps','sport','194750',8000,'black','tide'],
 ['coralway','Red tide tortoise square frames','way','8a4c36',4600,'black','plum'],
 ['noirjet','Volcanic polarized wraps','sport','171e20',3500,'black','jet'],
 ['pilotdawn','Sunlit metal aviators','aviator','ac9768',6250,'gold','cedar'],
 ['mossframe','Kelp tortoise square frames','way','3b472d',4800,'black','moss'],
 ['coolclip','Ink blue keyholes','keyhole','132536',3250,'black','mist'],
 ['indigoray','Polar night aviators','aviator','36496a',8000,'chrome','tide'],
 ['cypresslens','Coast trail polarized sport','sport','3d4d43',4900,'black','flare'],
 ['eveningsky','Carbon shell square frames','way','343636',5400,'black','polar'],
 ['blufflens','Chestnut sunset keyholes','keyhole','945848',3650,'black','plum'],
 // Dedicated lens and frame profiles. Earlier design numbers stay stable.
 ['walkclassic', 'Boardwalk Classics', 'classic', '151719', 1350, 'black', 'smoke', true],
 ['cobaltsport', 'Cobalt Coast Sport Shades', 'sport', '202733', 1600, 'black', 'polar', true],
 ['tidalslate', 'Tidal Slate Rectangles', 'rectangle', '252933', 1450, 'black', 'mist', true],
 ['anchorsquare', 'Anchor Matte Square Shades', 'square', '222525', 1500, 'black', 'moss', true],
 ['driftround', 'Driftwood Tortoise Rounds', 'round', '824329', 1750, 'black', 'cedar', true],
 ['pierkeyhole', 'Pier-Side Keyhole Rounds', 'keyhole', '15171b', 1550, 'black', 'smoke', true],
 ['ripchunky', 'Ripcurrent Chunky Blacks', 'chunky', '191b20', 1650, 'black', 'polar', true]
]);
stock('back','back','bags',[
 ['riptidepack','Ripstop canvas backpack','canvas','476f67',4250,'cotton','stone'],
 ['terrasling','Clay crossbody sling','sling','b46d4e',3350,'cotton','ridge'],
 ['seafoamroll','Seafoam rolltop backpack','roll','7d938f',5500,'webbing','azure'],
 ['canyonday','Red cliffs canvas daypack','canvas','9d5844',4700,'cotton','rust'],
 ['baymicro','Sand pocket mini backpack','mini','cfac8c',1750,'cotton','sand'],
 ['turtleboard','Sea turtle board carrier','board','36586b',6000,'neoprene','sea'],
 ['currentbag','Current LED crossbody','sling','254253',9100,'neoprene','line'],
 ['bluehike','Blue rock hiking pack','alpine','425d77',6900,'webbing','blue'],
 ['basinpack','Alluvial trail pack','hike','6c765b',3750,'webbing','basin'],
 ['spruceclip','Rainfall crossbody sling','sling','456454',3850,'webbing','spruce'],
 ['slatepack','Dark water dry pack','dry','39494f',5200,'neoprene','slate'],
 ['downpack','Shore pine quilted mini','puff','98a293',3950,'quilt','olive'],
 ['midnightroll','Midnight sea LED rolltop','roll','23344f',11200,'webbing','midnight'],
 ['duneskit','Dune explorer canvas pack','canvas','bda17c',4750,'cotton','beach'],
 ['aurorapack','Swell glow board carrier','board','305968',12500,'neoprene','night'],
 ['estuaryfin','Bayside fin backpack','fin','244443',5800,'neoprene','fin']
]);
stock('keychain','back','bags',[
 ['turtletag','Sea turtle keychain','turtle','589781',2950,'leather','lagoon'],
 ['compasstag','Brass compass keychain','compass','183c52',4500,'gold','bearing'],
 ['shakatag','Shaka hand keychain','shaka','eb9264',1500,'leather','shaka'],
 ['longboardtag','Mini surfboard keychain','surf','eb7552',500,'cotton','board'],
 ['belayclip','Paracord clip keychain','rope','6b7f59',1050,'rope','tide'],
 ['glowtag','Sea light glow keychain','surf','3cacc3',8000,'neoprene','light']
]);
stock('shoes','shoes','shoes',[
 ['dunesandal','Sand ridge leather sandals','sandals','956442',3300,'leather','tan'],
 ['tideslip','Pier canvas slip-ons','skate','567870',1750,'cotton','canvas'],
 ['jetshoe','Jetty low sneakers','sneakers','303b44',3800,'cotton','jet'],
 ['weavesole','Woven grass beach slides','slides','b9925b',2550,'rope','sand'],
 ['boardstep','Bleached canvas slip-ons','skate','d6c6a9',2650,'cotton','sand'],
 ['clayshoe','Coral court sneakers','sneakers','c37a67',3700,'cotton','coral'],
 ['fibresandal','Marine braided sandals','sandals','547979',1500,'rope','sea'],
 ['tansole','Canyon leather slides','slides','764731',4150,'leather','tan'],
 ['coralarch','Sunbeam coastal runners','runners','5e7389',6100,'webbing','surf'],
 ['mosswalk','Pine suede slip-ons','skate','4f5942',4250,'leather','pine'],
 ['sandshoe','Daybreak high sneakers','hightops','d1bc9d',5900,'cotton','sand'],
 ['pineslip','Salt grass deck slip-ons','skate','41515a',3650,'denim','ink'],
 ['coveglow','Moon pool LED sneakers','sneakers','255f78',9750,'neoprene','blue'],
 ['twillstep','Hemp stripe sandals','sandals','5a4942',2700,'rope','cocoa'],
 ['reefdive','Reef trail sneakers','runners','797d50',5850,'webbing','olive'],
 ['emberstep','Ember line glow slip-ons','skate','88473d',8500,'cotton','coral']
]);
for(const p of accessories36)if(p.slot==='shoes'&&!p.last115)p.retired36=true;
