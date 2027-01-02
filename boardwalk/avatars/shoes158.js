// Appearance only. Match the equipped slot before consulting the basic cut.
// Prize keys and Vault display names are disjoint, even for retired designs.
const basic=new Map([
 ['hightops','High-tops'],
 ['platform','Platform sneakers'],
 ['lightup','Light-up sneakers'],
 ['boots','Work boots'],
 ['combat','Combat boots'],
 ['cowboy','Cowboy boots'],
 ['chelsea','Chelsea boots'],
 ['loafers','Loafers'],
 ['heels','Heels'],
 ['flats','Flats'],
]);
const designs=new Map([
 ['Beach Grass Espadrilles',['N031','flats','9c8a50 d8bc76 fed686 161732',0]],
 ['Boardwalk High Tops',['N032','hightops','124586 3cb5c2 fff6d3 161732',0]],
 ['Harbor Rain Boots',['N036','boots','e89523 fce246 4b3a2c 161732',0]],
 ['Gull Feet Slippers',['N073','clogs','f07c24 fbea84 e54123 161732',0]],
 ['Bubblegum Platforms',['N103','platform','fa5085 80f5dd fff6ef 842f69',0]],
 ['Hot Butter Skaters',['N128','skate','dc4727 ffc445 fff8da 482438',0]],
 ['Lagoon Loafers',['N129','loafers','137b75 ffd767 ff93b1 123c50',0]],
 ['Permafrost High Tops',['N130','hightops','1874ae 49f6fc e1faff 203967',0]],
 ['Quack Pack Boots',['N131','boots','ffc531 ff7423 fffbd4 205f91',0]],
 ['High Tide Tap Shoes',['N149','dress','075372 31e7ff ffcd60 161732',0]],
 ['Crab Walk Sandals',['P041','sandals','5a143a fa3f31 fff345 161732',1]],
 ['Kickflip Slip-Ons',['P042','skate','1b1e51 45faba e356fa 161732',1]],
 ['Marquee Platforms',['P044','platform','160e2d df7d1f ffff85 161732',1]],
 ['Pit Lane Sneakers',['P046','sneakers','29142c ff2731 fdc849 161732',1]],
 ['Razor Reef Cleats',['P047','runners','083157 5b85e6 5ff2ff 161732',1]],
 ['Rhythm Step Runners',['P048','runners','40105d ff27ae fefad9 161732',1]],
 ['Left On Read',['P088','sneakers','232244 4c77ff 61ffaa 161732',2]],
 ['Batwing Platforms',['P110','platform','342f66 ff60a1 ad99ff 170f2a',2]],
 ['Shark Tooth Clogs',['P113','clogs','1679aa 53f5da f8f6d5 11304e',2]],
 ['Zero Gravity Boots',['P114','combat','5624a0 49e8de fdba65 14124a',2]],
 ['Davy Jones Dress Boots',['P143','chelsea','21385a f5b638 edebe3 0e1026',3]],
 ['Flame Walkers',['P144','flame','371020 e22a1e efd144 101328',3]],
 ['Solar Flare Sneakers',['P145','sneakers','be2637 ff8a23 fff188 3c173f',3]],
 ['Toadstool Stompers',['P146','combat','168760 ff704d fdf1a0 123935',3]],
 ['Iceberg Light Ups',['iceberg-light-ups','lightup','5df7ff 0e48ec fdfcff 102057',0.65]],
 ['Cove Club Skaters',['cove-club-skaters','skate','0e777a 6af2d4 fff1ca 103854',0.65]],
 ['Stormline High Tops',['stormline-high-tops','hightops','482883 f774bf 73e6ff 141e40',0.65]],
]);
const prizes=new Set([...designs.values()].filter(r=>r[3]===.65).map(r=>r[0]));
const color=value=>/^#[a-f0-9]{6}$/i.test(value)?value:null;
export function shoeCut158(cut){
 const open=['clogs','slides','sandals'].includes(cut);
 const inset158=cut==='heels'||cut==='flats';
 const tall158=['boots','combat','cowboy','chelsea','flame'].includes(cut);
 return {cut,open,inset158,tall158,grade158:true,source158:tall158||inset158||cut==='loafers'||cut==='lightup'}
}
export function savedShoes158(look){
 const name=look?.wear?.shoes;
 if(name){
  const info=designs.get(name);
  if(!info)return null;
  const [sku,cut,palette,glow]=info;
  const trim=palette.split(' ').map(c=>'#'+c);
  const pattern=shoeCut158(cut),dye=sku[0]==='P'?color(look.vaultDyes21?.[sku]):null;
  return {...pattern,sku,name,slot:'shoes',source:'saved',edition:cut,trim,glow,dye,
   color:'#ffffff',ink:!pattern.open,printed158:cut!=='flame'}
 }
 const cut=look?.shoes;
 if(!basic.has(cut))return null;
 return {...shoeCut158(cut),sku:'shoes/'+cut,name:basic.get(cut),slot:'shoes',source:'classic',
  color:color(look.shoeColor)||'#ffffff',accent:color(look.accent)||'#ffffff'}
}
export function shoeFit158(kind,key){
 if(kind==='shoes')return basic.has(key);
 if(kind==='prize')return prizes.has(key);
 return kind==='vault'&&designs.has(key)&&!prizes.has(designs.get(key)[0])
}
export function shoeRow158(row){
 if(row?.slot!=='shoes'||row.shop==='city')return false;
 if(row.basic24)return basic.has(row.basic24);
 const key=row.key||row.sku,sku=designs.get(row.name)?.[0];
 return !!sku&&(!key||key===sku)
}
