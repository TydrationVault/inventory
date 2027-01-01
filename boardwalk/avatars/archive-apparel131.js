// Only items with a fitted pattern and a corresponding saved design.
// The values are appearance descriptors, never inventory grants.
const ownedBottom108=new Map([
 ['Beach Cleanup Cargos',['N004','cargo','#798452']],
 ['Cliff Walk Capris',['N005','skinny','#4d90bb']],
 ['Seaside Wrap Skirt',['N007','miniskirt','#158a93']],
 ['Beacon Bell Bottoms',['N051','baggy','#223772']],
 ['Pocket Pelican Shorts',['N052','bball','#4c98c4']],
 ['Pizza Party Shorts',['N085','bball','#e94b39']],
 ['Flying Fish Boardshorts',['P011','bball','#0e477c',1]],
 ['Scuba Cargo Pants',['P014','cargo','#203753',1]],
 ['Impossible Aquarium',['P123','cargo','#022c65',3]],
 ['Iceberg Cargo Pants',['iceberg-cargo-pants','cargo','#081e57',.65,114]],
 ['Pier All Stars Shorts',['pier-all-stars-shorts','bball','#531249',.65,117]],
 ['Starfall Skirt',['starfall-skirt','skirt','#443998',.65,107]]
]);
const wheelBottom108=new Set([...ownedBottom108.values()].filter(r=>r[4]).map(r=>r[0]));
function chosenBottom108(name,look){
 const [sku,owned108,color,glow,code516]=ownedBottom108.get(name);
 const cut=['skinny','baggy','cargo'].includes(owned108)?owned108:undefined;
 const dye=sku[0]==='P'&&look.vaultDyes21?.[sku];
 return {sku,name,slot:'bottom',source:code516?'wheel':'vault',cut,owned108,color,glow,code516,dye:/^#[a-f0-9]{6}$/i.test(dye)?dye:null}
}

const tops131=new Map([
 ['First Mate Vest',{sku:'N039',cut:'polo',color:'#9b6634',source:'vault',ownedTop:true}],
 ['Harbor Henley',{sku:'N040',cut:'vneck',color:'#e9d7a1',source:'vault',ownedTop:true}],
 ['Pier Picnic Blouse',{sku:'N042',cut:'blouse',color:'#db5343',source:'vault',ownedTop:true}],
 ["Captain's Day Off",{sku:'N076',cut:'blouse',color:'#17476c',source:'vault',ownedTop:true}],
 ['Lobster Bisque Bib',{sku:'N077',cut:'tee',color:'#f6eaca',source:'vault',ownedTop:true}],
 ['Rockabilly Bowling Shirt',{sku:'N078',cut:'polo',color:'#172849',source:'vault',ownedTop:true}],
 ['Desert Sun Denim',{sku:'N110',cut:'denim',color:'#ad4433',source:'vault',ownedTop:true}],
 ['Lost Tourist Vest',{sku:'P053',cut:'polo',color:'#205451',source:'vault',glow:1,ownedTop:true}],
 ['Marina Motocross Jersey',{sku:'P054',cut:'jersey',color:'#0b2241',source:'vault',glow:1,ownedTop:true}],
 ['Midnight Diner Shirt',{sku:'P055',cut:'polo',color:'#0b2442',source:'vault',glow:1,ownedTop:true}],
 ['Cove Club Jersey',{sku:'cove-club-jersey',cut:'jersey',color:'#0e777a',source:'prize',ownedTop:true}],
]);

export const archiveSlot131=sku=>sku==='beachgirl'?'set':null;
export function archiveSaved131(look,slot){
 const name=look?.wear?.[slot];
 if(!name)return null;
 if(slot==='bottom')return ownedBottom108.has(name)?chosenBottom108(name,look):null;
 if(slot!=='top')return null;
 const row=tops131.get(name);
 if(!row)return null;
 const dye=row.glow&&look.vaultDyes21?.[row.sku];
 return {...row,name,slot,dye:/^#[a-f0-9]{6}$/i.test(dye)?dye:null,
  lining:/^#[a-f0-9]{6}$/i.test(look.shirtColor)?look.shirtColor:'#ffffff'}
}
export function archiveFit131(kind,key){
 if(kind==='city')return !!archiveSlot131(key);
 if(kind==='prize')return key==='cove-club-jersey'||wheelBottom108.has(key);
 if(kind==='vault')return (ownedBottom108.has(key)&&!ownedBottom108.get(key)[4])||tops131.get(key)?.source==='vault';
 return false
}
export function archiveRow131(row){
 if(!row||row.basic24||row.shop==='city')return false;
 const id=row.slot==='top'?tops131.get(row.name)?.sku:row.slot==='bottom'?ownedBottom108.get(row.name)?.[0]:null;
 return !!id&&(!row.key||row.key===id)
}
