// A daily rack is shared by all clients. Its nine cuts are reused by the
// instanced crowd, so new looks cost no new per-guest wardrobe allocations.
import {roomTime518} from './waves518.js';
const colors=['#126574','#ec6c51','#275488','#e9a140','#734896','#19a18a','#912f4a','#31444c','#f1d493'];
const footwear=[
 ['sandals','flips'],['hightops','Glowstep High Tops'],['skate','Deck Canvas Lows'],
 ['slides','slides'],['sneakers','Pit Lane Sneakers'],['flats','Beach Grass Espadrilles'],
 ['lightup','Flashpoint Trainers'],['runners','Rhythm Step Runners'],['sandals','Driftwood Sandals']
];
const looks=[
 [{bottom:'Taffy Cutoffs',glasses:'Lemonade Shades'},'beachgirl','mini'],
 [{top:'Quarter Drop Hoodie',back:'Day Trip Sack'},'hatkeno'],
 [{top:'Palm Royale Resort Shirt'},'shorts','hatsol'],
 [{bottom:'Sunset Swim Trunks'},'tankdawn','shades'],
 [{hat:'Lotus Bucket Hat'},'tee','packflora'],
 [{bottom:'Riptide Board Shorts'},'hoodie'],
 [{top:'Beachcomber Tank',back:'Manta Messenger Bag'},'shades'],
 [{hat:'Pier Porter Cap'},'jacket'],
 [{top:'Moon Jelly Hoodie'},'packaqua']
];
const townDays=Math.floor(roomTime518()/86400);
function deal(seed,n){
 const deck=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=Math.floor(seed/4294967296*(i+1));
  [deck[j],deck[i]]=[deck[i],deck[j]]
 }
 return deck
}
const shoes=deal(townDays,9),swatches=deal(townDays+7,9);
// Shuffle coordinated outfits without replacement, keeping cuts on
// compatible body templates, even for a family entering together.
// Flats and their reward are fitted to the female rig. Swap, don't
// discard them, so all nine shoe designs remain represented every day.
const women=[0,3,4,6,8],men=[1,2,5,7];
const flats=shoes.indexOf(5);
if(men.includes(flats)){
 const to=women[swatches[flats]%women.length];
 [shoes[to],shoes[flats]]=[shoes[flats],shoes[to]]
}
const lineup=Array(9);
for(const group of [women,men]){
 const sequence=deal(townDays+group.length,group.length);
 group.forEach((n,i)=>{lineup[n]=looks[group[sequence[i]]]})
}
const packs=[
 [{bottom:'Riptide Board Shorts'},'tank','flips'],
 [{glasses:'Pool Hall Aviators'},'tee','slides'],
 [{top:'Thunder Run Racing Jacket',shoes:'Boardwalk High Tops'},'cap'],
 [{top:'Cherry Bomb Varsity',shoes:'Kickflip Slip-Ons'},'shades']
];
export function styleVisitor(base,id,role='walk'){
 const slots=base.body==='fem'?women:base.body==='masc'?men:null;
 const index=slots&&!slots.includes(id%9)?slots[id%slots.length]:id%9;
 // Riders travel in closed shoes. Surfers have light layers, no packs.
 const water=role==='surf',atv=role==='atv',arena=role==='arena';
 const [gear,...skus]=water?packs[id%2]:atv?packs[2+id%2]:lineup[index];
 const wear={...gear},shade=n=>colors[swatches[(index+n)%9]];
 const city17=skus.filter(k=>!arena||(!k.startsWith('pack')&&!['school','mini','surfpack'].includes(k)))
  .map((sku,i)=>({sku,color:shade(i*2)}));
 if(arena)delete wear.back;
 let shoesKey=water?'sandals':atv?'skate':'sneakers';
 if(!water&&!atv){
  const [key,design]=footwear[shoes[index]];
  shoesKey=key;
  // Apply shoes after a boutique set to override only its footwear.
  if(design==='flips'||design==='slides')city17.push({sku:design,color:shade(5)});
  else{
   wear.shoes=design;
   if(skus.includes('beachgirl')){
    // A full City set takes priority over a reward in the same slot.
    city17.splice(0,1,{sku:'tank',color:shade(0)},{sku:'straw',color:shade(4)})
   }
  }
 }
 return {...base,shoes:shoesKey,shoeColor:shade(5),wear,city17}
}
