// Immutable SKU and factory palette. A paid copy is still keyed by its
// original primary dye, independent of subsequent free color changes.
const designs=[
 ['tidethong','Tideline Leather Flip-Flops',1200,'thong','8f4b29','ebbe86','b57c4d','leather'],
 ['coastlow','Coastal Canvas Skate Lows',1800,'canvas','e6ab39','fff4de','f2ead4','canvas'],
 ['waveeva','Breaker Wave EVA Slides',1400,'slide','35d4c5','ff806c','45dfcc','eva'],
 ['reefzip','Reef Breaker Water Booties',2200,'reef','222e3d','10c6de','19212b','neoprene'],
 ['corkduo','Coastline Cork Two-Strap Sandals',2100,'cork','93512d','dcab61','c89861','leather'],
 ['pierdeck','Pier-Side Two-Tone Boat Shoes',2500,'deck','263c53','ad6a39','f0e5cf','leather'],
 ['walkhigh','Boardwalk High-Top Skates',2400,'high','e57969','f9efdb','f3e8d5','canvas'],
 ['dunejute','Dune Grass Woven Espadrilles',1600,'jute','dec697','f2e2c3','ba8b54','jute'],
 ['amphimesh','Amphibious Mesh Water Shoes',1950,'aqua','687885','ff7934','374555','mesh'],
 ['cabanabraid','Cabana Woven Huaraches',2300,'braid','ab5c30','df9551','aa6b3c','leather'],
 ['ripstrap','Ripcurrent Sport Sandals',1850,'sport','606c3f','252e28','3c4233','webbing'],
 ['sandtrail','Sandbar Suede Trail Runners',2800,'trail','66a79f','d28357','e2cba6','suede'],
 ['tidalspiral','Tidal Tie-Dye Espadrille Slip-ons',1750,'spiral','f19aac','76c8f1','dab67f','canvas'],
 ['breakboot','Breakwater Neoprene Chelsea Boots',2600,'chelsea','223853','13243b','1a222f','neoprene'],
 ['retrosuede','Retro 90s Suede Skate Lows',2200,'retro','bb7f42','45735a','ac6d35','suede']
];
export const coast115=designs.map(([sku,name,price,last115,upper,trim,sole,fabric34],i)=>{
 const open115=['thong','slide','braid','cork','sport'].includes(last115);
 return {sku,name,price,last115,open115,fabric34,shop:'city',slot:'shoes',area26:'shoes',department33:'shoes',
  custom35:true,accessory36:true,fit26:'unisex',rail35:i+1,design:i+1,color:'#'+upper,trim115:'#'+trim,sole115:'#'+sole,
  cut:open115?last115==='slide'?'slides':'sandals':['high','chelsea','reef'].includes(last115)?'hightops':last115==='trail'?'runners':'sneakers'}
});
export const lasts115=new Map(coast115.map(p=>[p.sku,p]));
