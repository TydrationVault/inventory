// Keep this file free of render dependencies. Shop, wardrobe and worn previews
// all consult the same allow-list. A blocked fit never changes the owned item.
import {accessories36} from '../accessories36.js';
const bySku=new Map(accessories36.map(p=>[p.sku,p]));
export const shoe70=sku=>sku==='pineslip'||sku==='coveglow';
export const garmentSlot703=sku=>sku==='cvtide'?'bottom':sku==='cvyard'?'top':null;
const supported=new Set(['hat','glasses','back','keychain']);
const clips=new Map([['snackclip','treat'],['crispclip','treat'],['bagclip','waste'],['glowclip','waste']]);
const handheld=new Set(['laser-pointer','bubble-jet','pocket-phone','glow-wand','slate-tablet','pulse-saber','sea-scooter','rc-car']);
export const gearStock=sku=>bySku.get(sku?.sku??sku);
export function gearStatus(sku,body,hair=0){
 sku=sku?.sku??sku;
 const item=bySku.get(sku),garment=garmentSlot703(sku),slot=garment||(shoe70(sku)?"shoes":item?.slot)||clips.get(sku)||(handheld.has(sku)?'held':null);
 const fits=(body==='male'||body==='female')&&(!!garment||shoe70(sku)||supported.has(slot)||clips.has(sku)||handheld.has(sku));
 return {sku,slot,fits,reason:fits?'':'Coming soon',requires:slot==='keychain'?'back':null}
}
export function fits(sku,body,hair=0){return gearStatus(sku,body,hair).fits}

// Read only the chosen layer. Never infer a Vault unlock from an outfit default.
const vaultShorts728=new Map([
 ['Dockhand Drawstrings',['N083','#dc4727']],
 ['Riptide Board Shorts',['N087','#1679aa']],
 ['Taffy Cutoffs',['N010','#50a0bb']]
]);
export function savedShorts728(look){
 const name=look.wear?.bottom;
 if(name){
  const info=vaultShorts728.get(name);
  return info?{sku:info[0],name,slot:'bottom',source:'vault',color:info[1]}:null
 }
 if(look.bottom!=='shorts')return null;
 return {sku:'bottom/shorts',name:'Shorts',slot:'bottom',source:'classic',
  color:/^#[0-9a-f]{6}$/i.test(look.bottomColor)?look.bottomColor:'#0e2a5c'}
}

// These cuts have been individually fitted to both Island rigs.
// Restrict UI exceptions to these exact saved layers and City products.
export function unisex731(kind,key){
 return kind==='city'?!!garmentSlot703(key):
  kind==='vault'?vaultShorts728.has(key):kind==='bottom'&&key==='shorts'
}
export function fittedBottom731(row){
 return row.slot==='bottom'&&row.shop!=='city'&&
  (row.basic24?row.basic24==='shorts':!row.key&&vaultShorts728.has(row.name))
}
