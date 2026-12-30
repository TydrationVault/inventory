// New stock uses the server's existing slots, so previously paid items and
// dyes remain stable. Rank is the order of the display rail within each bay.
export function spring35(rows){
 const tones=['2c4146','896757','c7bb9e','374550','672f34','56756e','9eb9b8','222b32','647461','4a697a','a58256','cab9b0','293130','805459','798899'];
 const palette={sleeveglide:'788e91',sleevemoon:'272b31',sleeveberry:'743449',sleevedive:'405567',sleevecream:'e9ddba',sleevepine:'344d40',sleeveguard:'8b4545',tailorgrove:'564934'};
 for(const p of rows)if(p.slot==='top'){
  p.color='#'+(palette[p.sku]||tones[(p.design-1+(p.department33?.length||0))%tones.length])
 }
 function add(slot,area26,prefix,base,lines){
  for(const [i,[id,name,cut,price,color,material,dept,style]] of lines.entries()){
   rows.push({shop:'city',sku:prefix+id,slot,area26,cut,name,price,color:'#'+color,department33:dept||base,
    fabric34:material,design:i+1,fit26:'unisex',custom35:['back','glasses','hat'].includes(slot),edition35:style,
    rail35:i+1})
  }
 }
 add('top','shore','shore','dressshirt',[
  ['plaid','Headland plaid flannel','flannel',3250,'6c4d37','cotton'],
  ['cord','Fog blue hooded overshirt','hoodie',4750,'9abac4','knit','sweat'],
  ['aloha','Makani floral shirt','polo',2850,'648579','cotton'],
  ['neon','Tide line LED crew','sweater',8500,'143457','knit','long'],
  ['surge','Night swell glow hoodie','hoodie',10250,'222d43','knit','sweat'],
  ['break','Breakwater surf tee','tee',1250,'333031','cotton','tee']
 ]);
 add('set','wetsuit','wet','wetsuit',[
  ['slate','Cove full wetsuit','sweater',3600,'303a44','neoprene'],
  ['reef','Reef seam wetsuit','sweater',5750,'39827d','neoprene'],
  ['tide','Moon tide LED wetsuit','sweater',8800,'1b6594','neoprene'],
  ['solar','Solar flare glow wetsuit','sweater',11900,'e47341','neoprene']
 ]);
 add('hat','head','knit','head',[
  ['port','Dockhand cuff beanie','beanie',1450,'a63133','knit',null,'dock'],
  ['dune','Dune watch beanie','beanie',2100,'c5a67d','knit',null,'watch'],
  ['fern','Spruce rib beanie','beanie',1750,'394f42','knit',null,'rib'],
  ['slate','Swell slouch beanie','beanie',2650,'53596a','knit',null,'slouch'],
  ['tide','Pier stripe beanie','beanie',3200,'273a4a','knit',null,'stripe'],
  ['snow','Powder pom beanie','pom',3500,'ede1cc','knit',null,'pom'],
  ['light','Polar light LED beanie','beanie',8400,'2e7996','knit',null,'night'],
  ['heat','Ember glow beanie','beanie',9100,'8b3821','knit',null,'ember']
 ]);
 add('glasses','accessory','lens','accessory',[
  ['flare','Torch mirror sport shades','sport',4150,'221f22','black',null,'flare'],
  ['slate','Fog square sunglasses','shades',2850,'686e73','black',null,'slate'],
  ['jet','Jet black wrap shades','sport',3650,'181b1f','black',null,'jet'],
  ['dune','Cocoa coast sunglasses','square',3200,'573828','black',null,'dune'],
  ['polar','Polar blue shield','sport',6250,'1c2b42','black',null,'polar'],
  ['tide','Prism glow sunglasses','sport',8600,'243548','black',null,'tide']
 ]);
 add('back','back','bag','back',[
  ['estuary','Estuary rolltop backpack','roll',5600,'656d58','webbing'],
  ['drift','Drift mini backpack','mini',1950,'a78469','cotton'],
  ['reef','Reef surf backpack','fin',5400,'2a615c','neoprene'],
  ['night','Night wave LED dry bag','dry',10900,'134350','neoprene'],
  ['overland','Overland expedition pack','alpine',6250,'373f45','quilt'],
  ['tide','High tide surf duffel','duffel',4850,'c68048','webbing'],
  ['cloud','Cloud mini puffer','puff',3150,'bfaba6','quilt'],
  ['shuttle','Commuter laptop backpack','metro',3200,'425362','webbing'],
  ['beacon','Beacon LED rolltop','roll',9400,'274976','webbing'],
  ['jetty','Jetty skate sling','sling',2450,'864839','cotton'],
  ['salt','Saltwater fin carrier','fin',6100,'212736','neoprene'],
  ['studio','Sunrise camera mini','camera',4750,'a36336','leather'],
  ['peak','Ridgeline glow rucksack','alpine',11500,'bd5340','webbing'],
  ['hike','Trail day backpack','hike',3850,'667f5f','cotton'],
  ['dawn','Dawn patrol surf dry bag','dry',3750,'d7a33f','neoprene'],
  ['quay','Quayside leather satchel','satchel',5900,'654033','leather'],
  ['mist','Mist light quilted pack','puff',8700,'796392','quilt'],
  ['break','Breakers board pack','board',7300,'3c6570','webbing'],
  ['sail','Sailcloth weekender','duffel',4200,'d6cfb9','cotton'],
  ['current','Electric current surf pack','board',13400,'153440','neoprene']
 ]);
}
