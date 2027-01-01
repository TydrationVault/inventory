// Immutable SKU and factory palette. A paid copy is still keyed by its
// original primary dye, independent of subsequent free color changes.
const designs=[
 ['tidethong','Tideline Leather Flip-Flops',1200,'thong','64361e','b98057','b78359','leather'],
 ['coastlow','Coastal Canvas Skate Lows',1800,'canvas','c9953d','fbf5e9','f0e9d7','canvas'],
 ['waveeva','Breaker Wave EVA Slides',1400,'slide','60c9c7','ef8676','58c8c2','eva'],
 ['reefzip','Reef Breaker Water Booties',2200,'reef','23272d','24afc0','1c2025','neoprene'],
 ['corkduo','Coastline Cork Two-Strap Sandals',2100,'cork','875033','c28f53','b98959','leather'],
 ['pierdeck','Pier-Side Two-Tone Boat Shoes',2500,'deck','374a60','915637','f5efde','leather'],
 ['walkhigh','Boardwalk High-Top Skates',2400,'high','cc726c','fdf6e7','f8f2e4','canvas'],
 ['dunejute','Dune Grass Woven Espadrilles',1600,'jute','d5bd97','efdfbe','b79567','jute'],
 ['amphimesh','Amphibious Mesh Water Shoes',1950,'aqua','818d92','e4783d','424b52','mesh'],
 ['cabanabraid','Cabana Woven Huaraches',2300,'braid','955530','c38653','945932','leather'],
 ['ripstrap','Ripcurrent Sport Sandals',1850,'sport','666e51','24291f','414437','webbing'],
 ['sandtrail','Sandbar Suede Trail Runners',2800,'trail','7a998a','b06c4b','e6d6b9','suede'],
 ['tidalspiral','Tidal Tie-Dye Espadrille Slip-ons',1750,'spiral','e6a2ac','85d4db','bf996a','canvas'],
 ['breakboot','Breakwater Neoprene Chelsea Boots',2600,'chelsea','28394e','17253a','1e2939','neoprene'],
 ['retrosuede','Retro 90s Suede Skate Lows',2200,'retro','b78047','365743','ad6e37','suede']
];
export const coast115=designs.map(([sku,name,price,last115,upper,trim,sole,fabric34],i)=>{
 const open115=['thong','slide','braid','cork','sport'].includes(last115);
 return {sku,name,price,last115,open115,fabric34,shop:'city',slot:'shoes',area26:'shoes',department33:'shoes',
  custom35:true,accessory36:true,fit26:'unisex',rail35:i+1,design:i+1,color:'#'+upper,trim115:'#'+trim,sole115:'#'+sole,
  cut:open115?last115==='slide'?'slides':'sandals':['high','chelsea','reef'].includes(last115)?'hightops':last115==='trail'?'runners':'sneakers'}
});
export const lasts115=new Map(coast115.map(p=>[p.sku,p]));
