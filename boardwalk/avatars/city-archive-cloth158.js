// Layers are resolved by the original City plan, including per-piece
// colours on bundled outfits. No new garment is added to the catalogue.
import {entry} from '../store-layout6817.js';
import {catalogCut35} from '../shared-tailor35.js';
import {plan17} from '../city-gear17.js';
import {swatch158} from './city-archive-print158.js';
import {releaseGarment} from './builds.js';
import {sleeve,fit,underlay,hem,raisedHem,turnedEdges,finishCityTop} from './jacket.js';

function resolve(item,slot){
 const stock=entry[item.sku];
 const color=/^#[0-9a-f]{6}$/i.test(item.color)?item.color:stock.color;
 const plan=plan17({city17:[{sku:stock.sku,color}]});
 // fit17 applies a set's secondary dye once, at the textile stage.
 return {...stock,cut:plan[slot],slot,part34:slot,city158:true,color}
}
export async function addRetiredTop158(ctx,item){
 const row=resolve(item,'top'),{cut,sku}=row;
 const {THREE:T,body,man,bones,signal,far,avatar}=ctx;
 if(row.area26==='wetsuit'){
  const {addSwim}=await import('./swim.js');
  return addSwim(ctx,row)
 }
 if(cut==='sweater'){
  const {addOuter}=await import('./city-outer.js');
  return addOuter(ctx,{...row,shape36:'chunky'})
 }
 const hood=cut==='hoodie'||cut==='zipup',suit=cut==='suit',puff=cut==='puffer';
 if(!hood&&!suit&&!puff&&cut!=='leather'&&cut!=='jacket'){
  const {addCityTop}=await import('./city-tops.js');
  return addCityTop(ctx,row)
 }
 signal?.throwIfAborted?.();
 const female=body==='female',sk=man.skeleton,source=man.geometry;
 const separate=man.parent.children.some(o=>o.userData.shorts728);
 const arms=[1,-1].map(sign=>sleeve(T,sk,female,sign));
 const sample=swatch158(row),g=sample.geometry;
 const A=catalogCut35('top',cut,row);
 fit(T,g,puff?{...A,rain:true}:A,sk,female,arms,separate,hood,!hood,suit,null,hood);
 hem(T,g,female,hood,female&&!separate,!hood,false,undefined,undefined,{sk,thick:puff?1:.55,tail:suit});
 const shirt=new T.SkinnedMesh(g,sample.material);
 shirt.name=shirt.userData.sku=sku;shirt.userData.item34=row;shirt.userData.hoodDown=hood;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=finishCityTop(shirt,row,far,avatar.light70,female);
 const lining=underlay(T,source,female,arms,separate,hood,sk,far,!hood,null,hood);
 man.geometry=lining;man.add(shirt);
 const join=turnedEdges(T,man,female,avatar.island70,!female&&!separate,!female&&hood);
 return {layers:[shirt],shell:g,update:raisedHem(T,man,bones,shirt),
  setSkin(look){join.setSkin(look)},
  dispose(){
   join.dispose?.();man.geometry=source;
   shirt.removeFromParent();g.dispose();mat.dispose();releaseGarment(source,lining)
  }}
}

// The older skirt files contain just a waistband. Grade the same length
// around the posed thighs with the City's pleated, lined and maxi blocks.
// Only the pattern block is shared. Ink and item identity stay with the SKU.
export async function bottom158(item){
 const row=resolve(item,'bottom'),k=row.cut;
 const shape={longskirt:'maxi',miniskirt:'tiered',skirt:'cover'}[k];
 if(shape){
  const set=await import('./dresses.js');
  const block=entry[{maxi:'cvlace',tiered:'cvtiers',cover:'cvshade'}[shape]];
  const source=catalogCut35('bottom',block.parts36.bottom,block);
  // The original separates sit under an untucked hem. Draw in the upper
  // yoke smoothly, keeping the folded skirt and all the original pleats.
  const panel={...source,pos:source.pos.slice()};
  for(let i=0;i<panel.pos.length;i+=3){
   const y=panel.pos[i+1],t=Math.max(0,Math.min(1,(y-.81)/.13));
   const ease=t*t*(3-2*t);
   panel.pos[i]*=1-.105*ease;
   panel.pos[i+2]*=1-.22*ease
  }
  const A=shape==='maxi'?{...panel,maxi:set}:{...catalogCut35('bottom','shorts'),panel,mini:set};
  return {item:{...row,cut:null,shape36:shape,cityBottom:true},set,A}
 }
 const cargo=k==='cargo',cut=cargo||k==='ripped'||k==='camo'?'jeans':k;
 const pattern=cargo?entry.cvrock:row;
 const A=catalogCut35('bottom',cut,pattern);
 return {A,item:{...row,cityBottom:true,shape36:cargo?'knee':k,
  cut:cut==='shorts'||cut==='bball'?null:cut}}
}
