// Neutral cloth and metal samples. The tint lives on the garment, never
// on the shared map. R = microheight, G = roughness, B = metal response.
import {CanvasTexture,SRGBColorSpace,RepeatWrapping} from './three.js?v=18a1fb25';
const samples=new Map();
const specs={
 cotton:[.94,0,.00062], denim:[.84,.01,.00095], knit:[.92,0,.00145],
 neoprene:[.68,0,.00041], quilt:[.58,.06,.0017], leather:[.61,.015,.00094],
 webbing:[.76,0,.001], rope:[.83,0,.0015], chrome:[.36,.88,.00016],
 gold:[.29,.91,.00012], black:[.8,.025,.00039],
 ripstop:[.63,.04,.00072],mesh:[.83,0,.0016]
};
export const kinds34=Object.keys(specs);
const clamp=x=>Math.max(0,Math.min(1,x));
const cos=u=>Math.cos(u*Math.PI*2),wave=u=>.5-.5*cos(u);
function texture(size,name,srgb){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d',{alpha:false}),pixels=ctx.createImageData(size,size);
 const map=new CanvasTexture(canvas);
 map.name='Boardwalk / '+name;map.userData.shared34=true;
 if(srgb)map.colorSpace=SRGBColorSpace;
 map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=2;
 return {pixels:pixels.data,finish(){ctx.putImageData(pixels,0,0);map.needsUpdate=true;return map}}
}
// Integer periods make every tile repeatable. Seeded fibres do not swim
// when an item is refit, recolored, viewed in another room or shared.
export function surfaces34(kind='cotton'){
 if(!Object.hasOwn(specs,kind))kind='cotton';
 if(samples.has(kind))return samples.get(kind);
 const [roughness,metalness,bumpScale]=specs[kind];
 const size=globalThis.matchMedia?.('(pointer: coarse)').matches?128:256;
 const tone=texture(size,kind,true),channels=texture(size,kind+' / relief',false);
 const rgb=tone.pixels,packedPixels=channels.pixels;
 let seed=kinds34.indexOf(kind)+124;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<size;y++){
  const v=y/size,brush=rand()-.5;
  for(let x=0;x<size;x++){
   const u=x/size,grain=rand()-.5,i=4*(y*size+x);
   let h=.5,a=.94,r=.9;
   switch(kind){
    case 'denim':{
     const ridge=wave(21*u-12*v+.023*cos(5*v));
     h=.24+.46*ridge+.16*wave(32*v)+.12*grain;
     a=.87+.104*ridge+.04*grain+.028*cos(32*v);break
    }
    case 'knit':{
     const rib=wave(10*u),loop=wave(16*v+.34*Math.abs(cos(5*u)));
     h=.15+.57*rib+.19*loop+.06*grain;a=.82+.16*rib+.037*loop;break
    }
    case 'neoprene':
     h=.46+.11*cos(24*u)*cos(28*v)+.11*grain;
     a=.936+.036*grain+.025*cos(24*u)*cos(28*v);break;
    case 'quilt':{
     const puff=wave(3*(u+v))*wave(3*(u-v));
     const seam=Math.min(wave(3*(u+v)),wave(3*(u-v)))<.018;
     h=seam?.12+.14*wave(36*u):.42+.49*Math.sqrt(puff);
     a=seam?.77:.91+.08*puff+.028*grain;r=.8+.18*puff;break
    }
    case 'leather':{
     const grainCell=wave(13*u+.25*cos(8*v)+.09*cos(17*v))*wave(9*v+.28*cos(7*u)+.03*grain);
     const stitch=Math.abs(cos(u))>.941&&Math.abs(cos(u))<.97&&wave(15*v)>.25;
     h=stitch?.91:.5+.25*grainCell+.19*grain;
     a=stitch?1:.881+.092*grainCell+.067*grain;r=.9-.17*grainCell;break
    }
    case 'rope':{
     const braid=wave(7*u+5*v+.33*cos(4*u-6*v));
     h=.17+.55*braid+.14*wave(28*u+20*v);a=.81+.18*braid+.033*grain;break
    }
    case 'ripstop':{
     const reinforced=Math.min(wave(4*u),wave(4*v))<.021;
     const threads=cos(32*u)*cos(32*v);
     h=(reinforced?.84:.45)+.083*threads+.08*grain;
     a=(reinforced?.845:.956)+.026*threads+.028*grain;
     r=reinforced?.78:.92+.036*grain;break
    }
    case 'mesh':{
     const pocket=wave(10*u+5*v)*wave(10*u-5*v);
     h=.76-.6*pocket+.052*grain;a=.961-.36*pocket+.031*grain;
     r=.84+.14*pocket;break
    }
    case 'webbing':{
     const cross=wave(15*u+wave(12*v)*.4);
     h=.18+.39*cross+.32*wave(30*v);a=.847+.12*cross+.06*wave(30*v);break
    }
    case 'chrome':case 'gold':
     h=.48+.24*brush+.05*grain;r=.81+.24*brush+.08*grain;
     a=.963+.058*brush+.012*cos(v*4);break;
    case 'black':
     h=.47+.17*grain;a=.931+.023*grain;r=.92+.13*grain;break;
    default:{
     const twill=cos(14*u)*cos(14*v);
     h=.48+.23*twill+.14*cos(28*u)+.07*grain;
     a=.94+.041*twill+.041*grain;break
    }
   }
   const c=255*clamp(a);
   rgb[i]=rgb[i+1]=rgb[i+2]=c;rgb[i+3]=255;
   packedPixels[i]=h*255;packedPixels[i+1]=r*255;packedPixels[i+2]=(.55+.24*(h-.5))*255;
   packedPixels[i+3]=255
  }
 }
 // Three samples the red channel for height and green for roughness.
 // Binding the same packed texture to both slots halves relief storage.
 const map=tone.finish(),packed=channels.finish();
 const result=Object.freeze({map,bumpMap:packed,roughnessMap:packed,roughness,metalness,bumpScale});
 samples.set(kind,result);return result
}
export function tier34(item){return item?.price>=8000?2:item?.price>=3000?1:0}
export function surfaceKind34(item={},role='fabric'){
 const tier=tier34(item);
 if(role==='hardware')return tier?'gold':item.shop==='paws'?'black':'chrome';
 if(Object.hasOwn(specs,item.fabric34))return item.fabric34;
 const s=item.part34||item.slot,cut=[item.cut,item.name,item.sku,item.area26].join(' ').toLowerCase();
 if(s==='neck'&&/chain|pendant/.test(cut)||s==='charm')return tier?'gold':'chrome';
 if(s==='glasses'||s==='bowl'||s==='groom')return /steel|brush|metal/.test(cut)?'chrome':'black';
 if(s==='leash'||s==='toy'&&/rope/.test(cut))return /rope|braid/.test(cut)?'rope':'webbing';
 if(s==='collar'||s==='harness')return tier&&/leather|designer|trail|pearl|yacht|night/.test(cut)?'leather':'webbing';
 if(s==='bed'||/quilt|puff|padded|down |coatgold/.test(cut))return 'quilt';
 if(/denim|jeans|chambray|overalls/.test(cut))return 'denim';
 if(s==='shoes'||/leather|moto|boots|rancher/.test(cut))return tier?'leather':'neoprene';
 if(s==='back')return tier===2?'leather':'webbing';
 if(/knit|fleece|hoodie|sweater|ribbed|sweatshirt|beanie/.test(cut))return 'knit';
 if(/rash|surf|wet ?suit|swim|dive|neoprene|boardshort|guard|beachwear/.test(cut))return 'neoprene';
 return 'cotton'
}
