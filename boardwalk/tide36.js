import {clothes36} from './tide-clothes36.js';
import {accessories36} from './accessories36.js';

// Stable shop identities live separately from the display text and body fit.
// No SKU exists for any individual piece of a featured outfit.
export const bundles36=[
 {sku:'spacewalk',name:'EVA Astronaut Suit',bundle36:'eva',price:16000,color:'#f2f5fa',
  pieces:['Gold visor helmet','Pressure suit','Life-support pack','Moon boots']},
 {sku:'galaxyfit',name:'Cosmic Galaxy Streetwear',bundle36:'cosmic',price:17500,color:'#38288d',
  pieces:['Galaxy bucket hat','Oversized sweater','Galaxy pants','Galaxy sneakers']}
].map((p,i)=>({...p,shop:'city',fit26:'unisex',department33:'featured',slot:'set',
 rail35:i+1,design:0,cut:i?'sweater':'puffer',fabric34:i?'knit':'neoprene'}));
export const stock36=[...clothes36,...accessories36.filter(p=>!p.retired36),...bundles36];
export const sections36=[
 ['mshorts','Boardshorts & Hybrid Shorts','BOARD & HYBRID','shorts'],
 ['mtees','Tees & Tanks','TEES & TANKS','shirt'],
 ['mshirts','Shirts & Flannels','SHIRTS & FLANNELS','shirt'],
 ['mknit','Hoodies, Sweaters & Fleece','KNITS & FLEECE','shirt'],
 ['mjackets','Jackets','JACKETS','shirt'],
 ['mpants','Pants','PANTS','pants'],
 ['wtees','Tops & Graphic Tees','TOPS & TEES','shirt'],
 ['wknit','Sweaters, Hoodies & Fleece','KNITS & FLEECE','shirt'],
 ['wdresses','Dresses & Rompers','DRESSES & ROMPERS','dresses'],
 ['wbottoms','Bottoms','BOTTOMS','shorts'],
 ['wjackets','Jackets','JACKETS','shirt'],
 ['wswim','Swimwear & Cover-Ups','SWIM & COVER-UPS','dresses'],
 ['head','Hats & Beanies','HATS & BEANIES','head'],
 ['glasses','Sunglasses','SUNGLASSES','glasses'],
 ['bags','Bags, Backpacks & Attachable Keychains','PACKS & CHARMS','back'],
 ['shoes','Footwear','FOOTWEAR','shoes']
].map(([key,title,banner,icon],i)=>({key,title,banner,icon,group:i<6?'Men’s':i<12?'Women’s':'Accessories'}));
export const section36=Object.fromEntries(sections36.map(s=>[s.key,s]));
