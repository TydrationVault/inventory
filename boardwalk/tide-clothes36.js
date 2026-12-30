// Binding cuts select compatible authored skeletons. Each layout carries
// 15 permanent print numbers. Color and price can change independently.
export const clothes36=[];
const drift={
 soot:'35383a', night:'252e3b', ash:'758188', pine:'385953', sea:'2b7076',
 chalk:'eadeca', shell:'f5ecdf', stone:'bca588', reef:'287e8c', dune:'cfab79',
 gold:'e7a657', clay:'aa6044', poppy:'c45348', sun:'e87967', plum:'784052',
 rust:'874e37', sage:'86a68d', kelp:'52634c', moss:'868465', fog:'a7bdc3',
 cloud:'c0ced2', rose:'cf9184', orchid:'977c91', pool:'6ab6b5', bay:'416989',
 deep:'253f59', wave:'38648d', iris:'6e7baa', cocoa:'623a2e', smoke:'59534c'
};
// A cut is always built in bind space before the avatar's measurements,
// skeleton transforms and sleeve clearances are applied.
const styles={
 board:['shorts','shorts','neoprene'],scallop:['shorts','shorts','neoprene'],hybrid:['shorts','shorts','webbing'],
 wash:['top','tee','cotton'],pocket:['top','tee','cotton'],graphic:['top','tee','cotton'],surfTank:['top','tank','cotton'],
 plaid:['outer','flannel','cotton'],camp:['top','polo','cotton'],cord:['outer','flannel','knit'],
 pullover:['outer','hoodie','knit'],quarter:['outer','sweater','quilt'],baja:['outer','hoodie','knit'],
 canvas:['outer','jacket','cotton'],vest:['outer','tank','quilt'],wind:['outer','zipup','webbing'],shacket:['outer','denim','cotton'],
 knee:['pants','jeans','denim'],chino:['pants','chinos','cotton'],sweat:['pants','sweats','knit'],
 croplaid:['top','flannel','cotton'],boxy:['top','tee','cotton'],rib:['top','tank','knit'],breeze:['top','polo','cotton'],
 chunky:['outer','sweater','knit'],cardi:['outer','zipup','knit'],ombre:['outer','sweater','knit'],big:['outer','hoodie','knit'],
 maxi:['dresses','tank','cotton','longskirt'],tiered:['dresses','tank','cotton','miniskirt'],romper:['dresses','polo','cotton','shorts'],
 cutoffs:['shorts','shorts','denim'],linen:['shorts','shorts','cotton'],wide:['pants','baggy','cotton'],jog:['pants','joggers','knit'],
 puff:['outer','puffer','quilt'],utility:['outer','denim','cotton'],sherpa:['outer','jacket','quilt'],
 bikini:['set','tank','neoprene','shorts'],onepiece:['set','tank','neoprene','shorts'],rash:['top','sweater','neoprene'],
 cover:['dresses','blouse','knit','miniskirt']
};
function section(department33,n,rows){
 for(const [i,[suffix,name,shape36,c,price,trim]] of rows.entries()){
  const [area26,cut,fabric34,bottom]=styles[shape36];
  const slot=bottom?'set':area26==='pants'||area26==='shorts'?'bottom':'top';
  const parts36=bottom?{top:cut,bottom}:{[slot]:cut};
  clothes36.push({sku:'cv'+suffix,shop:'city',name,slot,cut,parts36,area26,department33,price,
   color:'#'+drift[c],fit26:n<6?'male':'female',cloth36:true,shape36,fabric34,
   design:i+1,print36:320+n*16+i+1,rail35:i+1,...(trim?{trim36:'#'+drift[trim]}:{})})
 }
}
section('mshorts',0,[
 ['runnel','Runnel stretch boardshorts','board','sea',3200,'chalk'],
 ['turn','Copper turn scallop trunks','scallop','clay',2400,'chalk'],
 ['sand','Sand line 19″ heather hybrids','hybrid','stone',3850],
 ['reef','Reef bands boardshorts','board','deep',3600,'pool'],
 ['mist','Sea mist scallop trunks','scallop','fog',2350,'deep'],
 ['slate','Slate walk 19″ hybrids','hybrid','ash',3300],
 ['fern','Fern cove boardshorts','board','kelp',4250],
 ['sandbar','Sandbar retro trunks','scallop','gold',2650,'shell'],
 ['rake','Raked dune 19″ hybrids','hybrid','moss',3950],
 ['shoal','Red shoal stretch shorts','board','poppy',3700,'night'],
 ['storm','Storm swell retro trunks','scallop','soot',2900,'sun'],
 ['inlet','Inlet heather hybrids 19″','hybrid','deep',4350],
 ['tide','Tidal fade boardshorts','board','wave',4200],
 ['citrus','Citrus reef trunks','scallop','pool',3150,'chalk'],
 ['beam','Beacon light boardshorts','board','night',8250,'pool']
]);
section('mtees',1,[
 ['cove','Dusk cove graphic tee','graphic','soot',2150],
 ['jet','Jetty pocket tee','pocket','shell',1450],
 ['wash','Salt rinse vintage tee','wash','sea',1950],
 ['swell','Swell line tank','surfTank','deep',1600],
 ['rise','Dunetop sunrise tee','graphic','clay',2400],
 ['sandkey','Sand key vintage tee','wash','stone',1800],
 ['pine','Pine shelf pocket tee','pocket','pine',1750],
 ['pool','Tide pool surf tank','surfTank','pool',1450],
 ['frond','Fan palm graphic tee','graphic','chalk',2200],
 ['plum','Plum wash vintage tee','wash','plum',1900],
 ['ferry','Last ferry tank','surfTank','smoke',1850],
 ['sail','Loose sail pocket tee','pocket','fog',1850],
 ['ray','Long ray graphic tee','graphic','gold',2350],
 ['knot','Drift stripe surf tank','surfTank','sage',1700],
 ['xray','Glow break graphic tee','graphic','night',8000]
]);
section('mshirts',2,[
 ['bluff','Clay bluff superfleece flannel','plaid','rust',4600],
 ['grove','Grove woven camp shirt','camp','sage',3150],
 ['fires','Fireside cord overshirt','cord','dune',4950],
 ['spruce','Spruce check superfleece','plaid','pine',5200],
 ['aloha','Beach bloom button-up','camp','bay',3400],
 ['harbor','Harbor corduroy overshirt','cord','deep',4600],
 ['wood','Timber plaid flannel','plaid','stone',4350],
 ['kite','Kite stripe woven shirt','camp','fog',3300],
 ['walnut','Walnut cord overshirt','cord','cocoa',4850],
 ['wake','Ocean wake superfleece','plaid','wave',5350],
 ['shady','Shade palm camp shirt','camp','night',3800],
 ['cypress','Cypress cord shirt','cord','kelp',4200],
 ['cliff','Cliff plaid superfleece','plaid','plum',4800],
 ['sunray','Sun ray woven shirt','camp','shell',3200],
 ['stormline','Storm light cord overshirt','cord','soot',9000]
]);
section('mknit',3,[
 ['west','West wind pullover hoodie','pullover','pine',3850],
 ['ledge','Sand ledge sherpa quarter-zip','quarter','chalk',5100,'pine'],
 ['point','South point Baja pullover','baja','clay',4350],
 ['coast','Coast wash surf hoodie','pullover','bay',4200],
 ['alder','Alder sherpa quarter-zip','quarter','kelp',5250,'night'],
 ['flat','Low tide Baja knit','baja','pool',4800],
 ['pier','Pier sun pullover hoodie','pullover','soot',4500],
 ['arch','Rock arch quarter-zip fleece','quarter','rust',5300,'chalk'],
 ['ember','Ember stripe Baja hoodie','baja','gold',4300],
 ['calm','Calm sea washed hoodie','pullover','sage',3950],
 ['gale','Gale sherpa quarter-zip','quarter','deep',5600,'clay'],
 ['surf','Drift ash Baja knit','baja','ash',4750],
 ['rays','Sun haze surf hoodie','pullover','chalk',4200],
 ['summit','Summit zip sherpa','quarter','fog',5700,'deep'],
 ['glow','Luminous tide pullover','pullover','night',9600]
]);
section('mjackets',4,[
 ['yard','Yard hooded canvas jacket','canvas','dune',6450,'shell'],
 ['trek','Trek quilted vest','vest','pine',5050,'chalk'],
 ['squall','Squall colorblock windbreaker','wind','wave',4850,'fog'],
 ['burrow','Burrow heavy shirt-jacket','shacket','moss',6150,'chalk'],
 ['stone','Stone hooded work coat','canvas','smoke',6550,'stone'],
 ['eddy','Eddy puffer vest','vest','bay',5150,'night'],
 ['dawn','Dawn pullcord windbreaker','wind','sun',4750,'chalk'],
 ['grovefield','Timberline shirt-jacket','shacket','rust',6200,'chalk'],
 ['night','Night shift hooded canvas','canvas','night',6750,'ash'],
 ['relay','Ridgeline quilted vest','vest','clay',5300,'soot'],
 ['sailwind','Sail wash windbreaker','wind','cloud',5100,'deep'],
 ['field','Field check heavy overshirt','shacket','pine',6650,'shell'],
 ['mire','Mire hooded workwear jacket','canvas','kelp',6850,'stone'],
 ['gorge','Gorge quilted vest','vest','soot',5600,'deep'],
 ['squalllit','Laser rain windbreaker','wind','deep',10500,'pool']
]);
section('mpants',5,[
 ['rock','Rock pool double-knee pants','knee','stone',4950],
 ['earth','Earth tone relaxed chinos','chino','rust',4100],
 ['dusk','Dusk fleece sweatpants','sweat','soot',3500],
 ['dock','Dockyard double-knee canvas','knee','kelp',5150],
 ['walk','Salt walk relaxed chinos','chino','chalk',3850],
 ['grey','Grey sea sweatpants','sweat','ash',3200],
 ['work','Rail work double-knee jeans','knee','deep',5350],
 ['dunepath','Dune path chino pants','chino','moss',3950],
 ['day','Day off fleece pants','sweat','pine',3400],
 ['rockface','Rockface double-knee pants','knee','soot',5450],
 ['relax','Windfall relaxed chinos','chino','fog',4200],
 ['beach','Cold beach sweatpants','sweat','plum',3300],
 ['workman','Trailhead double-knee pants','knee','clay',5200],
 ['eaves','Rain eaves relaxed chinos','chino','night',4400],
 ['comet','Comet stripe glow sweats','sweat','deep',8650]
]);
section('wtees',6,[
 ['cut','Beach grass cropped flannel','croplaid','sage',3500],
 ['spray','Salt spray boxy surf tee','boxy','rose',1450],
 ['reed','Reed rib tank','rib','chalk',1450],
 ['palm','Palm breeze button-down','breeze','pine',3350],
 ['headland','Headland cropped plaid','croplaid','rust',3700],
 ['twin','Twin palms vintage tee','boxy','soot',2400],
 ['daisy','Daisy ribbed tank','rib','gold',1850],
 ['evening','Evening breeze woven shirt','breeze','cloud',3250],
 ['rain','Rain check cropped flannel','croplaid','bay',3650],
 ['sunbeam','Sunbeam boxy vintage tee','boxy','shell',2250],
 ['tile','Seaglass rib tank','rib','pool',1950],
 ['sunkiss','Sunkissed button-down','breeze','sun',3150],
 ['crop','Dusty rose cropped plaid','croplaid','plum',3800],
 ['shelter','Shelter wave boxy tee','boxy','fog',2550],
 ['moon','Moonlit cove glow tee','boxy','night',8000]
]);
section('wknit',7,[
 ['ocean','Ocean haze ombré pullover','ombre','bay',4700],
 ['ridge','Ridge zip cardigan','cardi','sage',4400,'chalk'],
 ['loft','Soft loft chunky rib knit','chunky','chalk',4250],
 ['giant','High water fleece hoodie','big','plum',4900],
 ['coral','Coral dusk ombré knit','ombre','sun',4950],
 ['break','Beach break zip cardigan','cardi','soot',4750,'gold'],
 ['brass','Brass bell rib sweater','chunky','gold',4500],
 ['bay','Bay fog oversized hoodie','big','fog',4500],
 ['sugar','Sugar sand ombré pullover','ombre','stone',4550],
 ['sky','Sky edge zip cardigan','cardi','wave',4850,'shell'],
 ['clay','Red clay chunky sweater','chunky','clay',4650],
 ['rockpool','Rockpool fleece hoodie','big','sea',4900],
 ['haze','Mauve haze ombré sweater','ombre','orchid',5250],
 ['snow','Snow cap chunky knit','chunky','shell',4500],
 ['auroric','Northern lights zip cardigan','cardi','night',9350,'pool']
]);
section('wdresses',8,[
 ['lace','Wildflower maxi dress','maxi','pine',5850],
 ['tiers','Peach tiered sundress','tiered','sun',4250],
 ['isle','Island linen romper','romper','stone',4900],
 ['prim','Primrose floral maxi','maxi','plum',5950],
 ['cotton','Cotton cloud mini dress','tiered','shell',4550],
 ['mango','Mango grove beach romper','romper','gold',4250],
 ['lake','Lake bloom maxi dress','maxi','deep',6200],
 ['skylark','Skylark tiered sundress','tiered','fog',4800],
 ['iris','Iris beach romper','romper','iris',4750],
 ['dew','Morning dew floral maxi','maxi','sage',6300],
 ['toast','Sand toast tiered mini','tiered','dune',4500],
 ['shale','Shale linen romper','romper','soot',5350],
 ['lily','Water lily maxi dress','maxi','pool',6350],
 ['apple','Coral bloom sundress','tiered','poppy',4900],
 ['nova','Luminous petals maxi','maxi','night',9800]
]);
section('wbottoms',9,[
 ['denim','Washed high-rise cutoffs','cutoffs','bay',3550],
 ['strand','Strand linen shorts','linen','chalk',2950],
 ['broad','Wide tide coastal pants','wide','clay',4200],
 ['curl','Wave curl fleece joggers','jog','ash',3350],
 ['salt','Salt fade denim cutoffs','cutoffs','fog',3750],
 ['petal','Petal linen beach shorts','linen','rose',2950],
 ['bamboo','Bamboo wide-leg pants','wide','moss',4500],
 ['bank','Offshore fleece joggers','jog','plum',3650],
 ['lava','Lava high-rise cutoffs','cutoffs','soot',3950],
 ['seagrass','Seagrass linen shorts','linen','sage',2400],
 ['cloud','Cloud walk wide-leg pants','wide','shell',4550],
 ['dune','Dune pull-on joggers','jog','stone',3600],
 ['washed','Indigo high-rise shorts','cutoffs','deep',4200],
 ['sunset','Sunset linen shorts','linen','clay',3050],
 ['iced','Ice seam glow joggers','jog','night',8450]
]);
section('wjackets',10,[
 ['puff','Sea loft quilted puffer','puff','fog',6200,'shell'],
 ['cropcoat','Sun cliff utility crop','utility','clay',5050,'stone'],
 ['ice','Winter surf sherpa coat','sherpa','kelp',6900,'shell'],
 ['peach','Peach quilted jacket','puff','rose',6550,'chalk'],
 ['sage','Sage crop utility jacket','utility','sage',5150,'shell'],
 ['cord','Mooring sherpa lined coat','sherpa','smoke',7350,'chalk'],
 ['harvest','Harvest quilted puffer','puff','gold',6250,'night'],
 ['cedar','Cedar cropped field coat','utility','rust',5250,'chalk'],
 ['winter','Winter moon sherpa coat','sherpa','deep',7100,'stone'],
 ['frost','Dune frost quilt jacket','puff','chalk',6550,'bay'],
 ['dive','Washed crop utility jacket','utility','bay',5550,'shell'],
 ['lagoon','Lagoon fleece lined coat','sherpa','sea',6950,'shell'],
 ['orchid','Orchid quilted puffer','puff','orchid',6850,'plum'],
 ['dash','Dash cropped field jacket','utility','soot',5700,'chalk'],
 ['glacier','Icefall radiant puffer','puff','night',11000,'iris']
]);
section('wswim',11,[
 ['tropic','Coral coast bikini','bikini','sun',2950],
 ['suit','Dawn patrol one-piece','onepiece','deep',4100,'pool'],
 ['tropicline','Tropic line rash guard','rash','sea',3600,'fog'],
 ['shade','Palm shade knit cover-up','cover','shell',3750],
 ['summer','High summer bikini','bikini','gold',3150],
 ['canyon','Canyon tide surf suit','onepiece','clay',4350,'chalk'],
 ['crest','Crest paneled rash guard','rash','wave',3500,'deep'],
 ['sandlace','Dune lace cover-up','cover','stone',4100],
 ['carve','Ocean carve bikini','bikini','sea',3200],
 ['noon','High noon one-piece','onepiece','soot',4550,'sun'],
 ['surfside','Pale swell rash guard','rash','fog',3450,'pine'],
 ['knotted','Evening knit cover-up','cover','orchid',4350],
 ['midnight','Midnight shore bikini','bikini','night',3500],
 ['coralsuit','Coral arc surf suit','onepiece','rose',4450,'plum'],
 ['photon','Glow current rash guard','rash','deep',8800,'pool']
]);
