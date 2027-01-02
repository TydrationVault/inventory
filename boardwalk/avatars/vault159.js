// Existing Vault looks only. Never infer a saved item from a cut, palette or default.
const garment159=new Map([
 ['Shelling Overalls',['N008','bottom','jeans','#294979']],
 ['Buried Treasure Shorts',['N139','bottom','shorts','#6c352d',.65]],
 ['Arcade Token Jeans',['P007','bottom','ripped','#211b59',1]],
 ['Cabaret Fringe Skirt',['P008','bottom','miniskirt','#551041',1]],
 ['Snack Attack Trunks',['P015','bottom','shorts','#7e062a',1]],
 ['Poolside Camp Shirt',['N043','top','polo','#f3aa70']],
 ['Reef Diver Bolero',['P058','top','croptop','#681759',1]],
 ['Koi Dragon Kimono',['P070','top','jacket','#0e233e',1,'koi-dragon-kimono']],
 ['Violet Storm Bomber',['P071','top','jacket','#371e62',1,'violet-storm-bomber']],
 ['Closing Time Bowling Shirt',['P091','top','polo','#153361',2]],
 ['Royal Velvet Coat',['P119','top','jacket','#a8203a',2,'royal-velvet-coat']],
 ['Undertow Opera Coat',['P131','top','jacket','#0e1250',3]]
]);
function saved159(look,slot){
 const name=look?.wear?.[slot],entry=garment159.get(name);
 if(!entry||entry[1]!==slot)return null;
 const [sku,,pattern,color,glow,edition159]=entry;
 const hex=/^#[a-f0-9]{6}$/i,dye=sku[0]==='P'&&look.vaultDyes21?.[sku];
 const row={sku,name,slot,color,glow,source:'vault',fit158:true,vault159:true,dye:hex.test(dye)?dye:null};
 if(slot==='top')return {...row,cut:pattern,edition159,ownedTop:pattern!=='jacket',
  lining:hex.test(look.shirtColor)?look.shirtColor:'#ffffff'};
 const cut=['ripped','jeans'].includes(pattern)?'jeans':undefined;
 return {...row,owned108:cut||(pattern==='shorts'?'bball':pattern),art158:pattern,cut}
}
export const savedTop159=look=>saved159(look,'top');
export const savedBottom159=look=>saved159(look,'bottom');
export const apparelFit159=(kind,key)=>kind==='vault'&&garment159.has(key);
export function apparelRow159(row){
 if(!row||row.basic24||row.shop==='city')return false;
 const entry=garment159.get(row.name);
 return !!entry&&row.slot===entry[1]&&(!row.key||row.key===entry[0])
}
