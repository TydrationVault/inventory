// Keep this file free of render dependencies. Shop, wardrobe and worn previews
// all consult the same allow-list. A blocked fit never changes the owned item.
import {accessories36} from '../accessories36.js';
const bySku=new Map(accessories36.map(p=>[p.sku,p]));
export const shoe70=sku=>sku==='pineslip'||sku==='coveglow';
const supported=new Set(['hat','glasses','back','keychain']);
const clips=new Map([['snackclip','treat'],['crispclip','treat'],['bagclip','waste'],['glowclip','waste']]);
const handheld=new Set(['laser-pointer','bubble-jet','pocket-phone','glow-wand','slate-tablet','pulse-saber','sea-scooter','rc-car']);
export const gearStock=sku=>bySku.get(sku?.sku??sku);
export function gearStatus(sku,body,hair=0){
 sku=sku?.sku??sku;
 const item=bySku.get(sku),slot=(shoe70(sku)?"shoes":item?.slot)||clips.get(sku)||(handheld.has(sku)?'held':null);
 const fits=(body==='male'||body==='female')&&(shoe70(sku)||supported.has(slot)||clips.has(sku)||handheld.has(sku));
 return {sku,slot,fits,reason:fits?'':'Coming soon',requires:slot==='keychain'?'back':null}
}
export function fits(sku,body,hair=0){return gearStatus(sku,body,hair).fits}
