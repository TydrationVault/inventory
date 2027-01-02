// Resolve the original starter slots on the wearer. Saved rewards, City
// layers and explicit slot clears keep precedence over the base outfit.
const tops=new Map(Object.entries({
 vneck:'V-neck',polo:'Polo',zipup:'Zip hoodie',sweater:'Sweater',
 jersey:'Jersey',denim:'Denim jacket',puffer:'Puffer',flannel:'Flannel',
 blouse:'Blouse',dress:'Dress'
}));
const pants=new Map(Object.entries({
 skinny:'Skinny jeans',joggers:'Joggers',sweats:'Sweatpants',track:'Track pants',
 cargo:'Cargo',camo:'Camo cargo',plaid:'Plaid pants',leggings:'Leggings',
 overalls:'Overalls',bball:'Basketball shorts',longskirt:'Long skirt'
}));
const hex=(value,fallback)=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:fallback;
export function starterFit159(kind,key){
 return kind==='top'?tops.has(key):kind==='bottom'&&pants.has(key)
}
export function starter159(look,slot){
 if(!look||look.wear?.[slot])return null;
 const k=look[slot];
 if(!starterFit159(slot,k))return null;
 const top=slot==='top';
 const row={slot,sku:slot+'/'+k,name:(top?tops:pants).get(k),starter159:k,source:'classic',
  color:hex(look[slot+'Color'],top?'#6297bd':'#0e2a5c'),accent:hex(look.accent,'#ffffff')};
 if(top)return {...row,cut:k==='dress'?'blouse':k,ownedTop:k!=='puffer'&&k!=='zipup',lining:hex(look.shirtColor,'#ffffff')};
 const cut=k==='cargo'||k==='camo'||k==='plaid'||k==='overalls'?'jeans':k;
 return {...row,cut:cut==='bball'||cut==='longskirt'?null:cut}
}
