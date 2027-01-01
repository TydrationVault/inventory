// Appearance records for existing purchases only. A slot is resolved by
// the name selected on the saved outfit, never by the contents of the bag.
const pairs=new Map([
 ['Deck Canvas Lows',{sku:'N033',cut:'skate',edition:'skate',trim:['#e14936','#997050','#fff2da','#161732']}],
 ['Driftwood Sandals',{sku:'N034',cut:'sandals',edition:'sandals',trim:['#864133','#d37a42','#e4ce9b','#161732'],open:true}],
 ['Foam Float Slides',{sku:'N035',cut:'slides',edition:'slides',trim:['#46b9ce','#ffffff','#14458c','#161732'],open:true}],
 ['Reef Walkers',{sku:'N037',cut:'clogs',edition:'clogs',trim:['#173658','#62ce93','#45f0df','#161732'],open:true}],
 ['Flip Flop Flippers',{sku:'N072',cut:'sandals',edition:'sandals',trim:['#3376bf','#f3db31','#23d4cc','#161732'],open:true}],
 ['Lobster Pot Moccasins',{sku:'N074',cut:'skate',edition:'loafers',trim:['#97403c','#f58a25','#ffe7a2','#161732']}],
 ['Skate Night Quads',{sku:'N075',cut:'hightops',edition:'hightops',trim:['#512a91','#f15caa','#7bfbff','#161732']}],
 ['Cloud Runners',{sku:'N104',cut:'runners',edition:'runners',trim:['#ebe9e3','#2779dd','#acd5e8','#161732']}],
 ['Pepperoni High Tops',{sku:'N106',cut:'hightops',edition:'hightops',trim:['#e94b39','#ffb831','#fff2cd','#161732']}],
 ['Two Left Feet',{sku:'N143',cut:'skate',edition:'loafers',trim:['#6c342e','#ffa853','#fff0cd','#161732'],glow:.65}],
 ['Laser Tag High Tops',{sku:'P043',cut:'hightops',edition:'hightops',trim:['#1a183a','#fe235c','#35f8ff','#161732'],glow:1}],
 ['Night Ferry Loafers',{sku:'P045',cut:'skate',edition:'loafers',trim:['#132144','#45feab','#ff3d5a','#161732'],glow:1}],
 ['Rocket Pop Trainers',{sku:'P049',cut:'skate',edition:'skate',trim:['#20247e','#fe4053','#45f2ff','#161732'],glow:1}],
 ['Tide Gauge Boots',{sku:'P050',cut:'hightops',edition:'boots',trim:['#142665','#069ae4','#6effff','#161732'],glow:1}],
 ['Holo High-Tops',{sku:'P069',cut:'hightops',edition:'hightops',trim:['#392582','#55dadd','#dd69d5','#161732'],glow:1}],
 ['Pier Pressure Pogo Boots',{sku:'P089',cut:'hightops',edition:'boots',trim:['#2b136e','#dc42fd','#6affde','#161732'],glow:2}],
 ['Flashpoint Trainers',{sku:'P111',cut:'runners',edition:'runners',trim:['#25375f','#f7dd20','#68e4ff','#161732'],glow:2}],
 ['High Noon Spurs',{sku:'P112',cut:'hightops',edition:'cowboy',trim:['#ad4433','#fbb741','#fff0b8','#161732'],glow:2}],
 ['Sunflare Runners',{sku:'sunflare-runners',cut:'runners',edition:'runners',trim:['#fc4c1b','#fff186','#ffda1f','#161732'],glow:.65}],
]);
const packs=new Map([
 ['Rattan Lunch Basket','N002'],
 ['Towel Sling','N003'],
 ['Boogie Buddy','N049'],
 ['Missing Picnic Pack','N050'],
 ['Karaoke Night Case','P002'],
 ['Manta Messenger Bag','P003'],
 ['Pinball Pack','P005'],
 ['Emergency Beach Day','P073'],
]);
export const gearCity131=[
 {sku:'leather',name:'Leather city pack',color:'#b46936',fabric34:'leather',slot:'back',cut:'leather',retiredPack:true,cargoSize:[.327,.372,.143]},
 {sku:'surfpack',name:'Surf dry bag',color:'#15ad99',fabric34:'webbing',slot:'back',cut:'surfpack',retiredPack:true,cargoSize:[.283,.424,.147]}
];
const ink=(look,sku)=>{
 const value=sku.startsWith('P')&&look?.vaultDyes21?.[sku];
 return typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:null
};
export function savedShoes131(look){
 const name=look?.wear?.shoes,row=pairs.get(name);
 return row?{...row,name,source:'saved',slot:'shoes',ink:!row.open,color:row.open?row.trim[0]:'#ffffff',dye:ink(look,row.sku)}:null
}
export function savedPack131(profile,wear=profile?.wear){
 const name=wear?.back,sku=packs.get(name);
 if(!sku)return null;
 const dye=ink(profile,sku);
 return {sku,name,slot:'back',cargo131:true,color:dye}
}
export function gearFits131(kind,key){
 if(kind==='vault')return packs.has(key)||pairs.has(key)&&key!=='Sunflare Runners';
 if(kind==='prize')return key==='sunflare-runners';
 return kind==='city'&&gearCity131.some(p=>p.sku===key)
}
export function gearRow131(row){
 if(!row)return false;
 const key=row.key||row.sku;
 if(row.slot==='back'&&gearFits131('city',key))return true;
 const id=row.slot==='shoes'?pairs.get(row.name)?.sku:row.slot==='back'?packs.get(row.name):null;
 return !!id&&(!key||id===key)
}
