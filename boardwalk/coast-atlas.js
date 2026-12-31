import {signCanvas,signTexture,lightThroughHaze} from './sign-resolution.js';
import {bezel,letter} from './label-art.js';
// A single surface atlas shared by all five assets. Standard's height,
// roughness and metalness samplers read R, G and B respectively, so those
// three data maps can share one canvas and one GPU allocation.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';

const kinds=['wood','paint','shingle','fabric','metal','glass','rubber','rope','stone','leaf','glow','sand'];
const tau=Math.PI*2, clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
function surface(w,h){
 const el=document.createElement('canvas');
 el.width=w;el.height=h;
 return el.getContext('2d',{alpha:false})
}
function texture(ctx,name,color=false){
 const t=new T.CanvasTexture(ctx.canvas);t.name=name;
 if(color)t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=2;return t
}
function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// Close-up grain follows the long edge of a board. The physical channels
// describe the same scratches, weave and knots as the pigment layer.
function finish(kind,w,h,albedo,pbr){
 const rand=rng(12971+kinds.indexOf(kind)*783),A=albedo.data,D=pbr.data;
 const bands=Array.from({length:h+4},()=>rand()-.5);
 const knots=Array.from({length:3},()=>[.13+.74*rand(),.09+.82*rand(),.7+rand()]);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const u=x/w,v=y/h,dust=rand()-.5,wear=rand(),line=bands[y];
  let value=234+9*dust,bump=128,rough=191,metal=0,red=0,blue=0;
  if(kind==='wood'||kind==='paint'){
   let k=0,grain=v+.009*Math.sin(u*11+v*17)+.013*Math.sin(u*6+v*30);
   for(const [a,b,s] of knots){
    const dx=(u-a)*5/s,dy=(v-b)*10/s,r=dx*dx+dy*dy;
    if(r<1){grain+=.032*dy*(1-r)**2;k+=(1-r)*(10+24*Math.cos(21*r))+(r<.08?42:0)}
   }
   const fine=Math.sin(525*grain+1.3*Math.sin(grain*72)),broad=Math.sin(94*grain+Math.sin(12*u));
   const f=fine*6+broad*8+bands[Math.max(0,Math.min(h,Math.floor(grain*h)))]*19+dust*13-k;
   const edge=Math.min(u,1-u,v,1-v),chip=(.030-edge)*12+Math.max(0,-f-9)*.01;
   if(kind==='paint'){
    const bare=wear<chip;
    value=bare?174+f*.42:240+f*.38;
    bump=bare?80:134+.6*f;rough=bare?215:154+f;
    if(bare){red=26;blue=-29}
   }else{
    value=222+f;red=9;blue=-12;
    bump=133+f*1.4;rough=204+f*.54
   }
  }else if(kind==='shingle'){
   const row=Math.floor(v*5),s=v*5-row,t=(u*7+.5*(row%2))%1;
   const joint=Math.min(t,1-t)<.025&&s>.09;
   const variation=11*Math.sin(23*row+45*Math.floor(u*7+.5*(row%2)));
   value=(joint?130:s<.04?101:s<.12?165:s>.947?252:219)+variation+dust*25;
   bump=joint?62:s<.04?39:104+92*s+dust*28;rough=220+dust*17
  }else if(kind==='fabric'){
   const pleat=Math.sin(tau*u*2+.3*Math.sin(v*5)),weave=(x%3===0?7:0)+(y%3===0?6:0);
   value=232+pleat*11-weave+5*dust;
   bump=114+19*pleat+2*weave;rough=235+weave
  }else if(kind==='metal'){
   const brushed=28*line+8*dust-(wear<.012?44:0);
   value=229+brushed+7*Math.sin(5*v);bump=124+brushed*.63;rough=102+brushed;metal=139+brushed
  }else if(kind==='glass'){
   const glare=(u+.72*v)%1;
   value=172+48*v+(glare>.31&&glare<.48||glare>.51&&glare<.544?38:0);
   bump=128+1.3*dust;rough=52+4*dust;metal=38;blue=26
  }else if(kind==='rubber'){
   const rib=Math.sin(tau*18*u+Math.abs(v-.5)*11)>.65;
   value=224+23*dust-(rib?25:0);bump=(rib?92:149)+dust*22;rough=224
  }else if(kind==='rope'){
   const braid=Math.sin(tau*(u*14+v*2)+.14*dust);
   value=212+braid*25+line*24;bump=130+braid*56+dust*23;rough=225
  }else if(kind==='skin'){
   const pores=3.6*dust+1.3*Math.sin(tau*v*13)*Math.cos(tau*u*11);
   value=249+pores;red=4;blue=-3;bump=128+pores*2;rough=158+pores*4
  }else if(kind==='stone'){
   const mottled=Math.sin(u*24+v*6)*Math.sin(v*29-u*7)*13+30*dust;
   value=219+mottled;bump=130+2.3*mottled;rough=230
  }else if(kind==='leaf'){
   const vein=Math.abs(u-.5)<.034?23:0;
   value=198+38*v+vein+7*Math.sin(36*v+Math.abs(u-.5)*9);
   bump=130+vein+8*dust;rough=157
  }else if(kind==='glow'){
   value=239+16*Math.sin(Math.PI*u);bump=128+line*3;rough=74
  }else{
   const ripple=Math.sin(tau*(v*8+.31*Math.sin(u*8)+v*Math.sin(u*4)));
   value=234+13*dust+10*ripple;bump=124+28*ripple+29*dust;rough=244
  }
  A[i]=clamp(value+red);A[i+1]=clamp(value);A[i+2]=clamp(value+blue);A[i+3]=255;
  D[i]=clamp(bump);D[i+1]=clamp(rough);D[i+2]=clamp(metal);D[i+3]=255
 }
}

// Three long, separate cuts share an unused strip of the sand tile.
// Grain, bleaching, splits and knots line up in the pigment and relief.
function cedar(w,h,index,A,D){
 const rand=rng(5319+index*531);
 const knot=[.23,.61,1.24][index],ring=[.53,.37,.62][index];
 const bands=Array.from({length:128},()=>rand()-.5);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const u=x/w,v=y/h,noise=rand()-.5;
  const a=(u-knot)*(index?13:21),c=(v-ring)*(index?5.3:3.2),k=a*a+c*c;
  const ridges=v+.025*Math.sin(12*u+v*7+index)+.037*Math.sin(5*u+index*11)-.121*c*Math.exp(-k);
  const lines=94*ridges+.96*Math.sin(34*ridges);
  const side=Math.min(u,1-u);
  const split=side<.23&&Math.abs((ridges*5+index)%1-.48)<.08*(1-side/.23);
  const stain=16*Math.sin(lines)+6*Math.cos(lines*1.79)+20*noise+32*bands[Math.max(0,Math.min(127,Math.floor(ridges*127)))];
  const mark=(k<1?(1-k)*(22+34*Math.sin(25*k))+(k<.08?33:0):0)+(split?76:0);
  const chalk=10*Math.sin(v*7.3+u*5.1)+18*(rand()<.036?1:0);
  const value=216+stain-mark+chalk;
  A[i]=clamp(value+9);A[i+1]=clamp(value);A[i+2]=clamp(value-6+chalk);A[i+3]=255;
  D[i]=clamp(132+stain*.68-mark);D[i+1]=clamp(205-stain*.61+mark*.64);D[i+2]=0;D[i+3]=255
 }
}

let shared;
export function avatarFinish(){return shared||(shared=createAtlas())}
export function coastAtlas(){return avatarFinish()}
function createAtlas(){
 const size=matchMedia('(pointer:coarse)').matches?768:1024;
 const color=surface(size,size),fields=surface(size,size),lit=surface(size/2,size/2);
 const W=size/4,H=size/6|0,tiles=new Map(),signs=new Map();
 const tile=(x,y,w,h,p=3)=>[(x+p)/size,1-(y+h-p)/size,(w-2*p)/size,(h-2*p)/size];
 for(const [i,kind] of kinds.entries()){
  const x=i%4*W,y=Math.floor(i/4)*H;
  const A=color.createImageData(W,H),D=fields.createImageData(W,H);
  finish(kind,W,H,A,D);
  color.putImageData(A,x,y);fields.putImageData(D,x,y);
  if(kind==='glow'){
   lit.fillStyle='#ffd78a';lit.fillRect(x/2+1,y/2+1,W/2-2,H/2-2)
  }
  tiles.set(kind,tile(x,y,W,H,5))
 }
 // Stone and skin share a row but never sample each other's texels.
 const sx=W/2,sy=2*H;
 const A=color.createImageData(sx,H),D=fields.createImageData(sx,H);
 finish('skin',sx,H,A,D);color.putImageData(A,sx,sy);fields.putImageData(D,sx,sy);
 tiles.set('stone',tile(0,sy,sx,H,5));tiles.set('skin',tile(sx,sy,sx,H,5));
 const cut=Math.floor(H*.194),top=sy+H-3*cut;
 tiles.set('sand',tile(W*3,sy,W,top-sy,5));
 for(let j=0;j<3;j++){
  const plank=color.createImageData(W,cut),fibers=fields.createImageData(W,cut),y=top+j*cut;
  cedar(W,cut,j,plank.data,fibers.data);
  color.putImageData(plank,W*3,y);fields.putImageData(fibers,W*3,y);
  tiles.set('cedar'+j,tile(W*3,y,W,cut,3))
 }
 const map=texture(color,'Salt air • paint, wood, cloth and hardware',true);
 const packed=texture(fields,'Relief • R height, G roughness, B metal');
 const emissiveMap=texture(lit,'Illuminated lettering and lantern glass',true);
 const material=new MeshStandardMaterial({
  map,bumpMap:packed,bumpScale:.008,roughness:1,roughnessMap:packed,
  metalness:1,metalnessMap:packed,vertexColors:true,side:T.DoubleSide,
  emissive:0xffebca,emissiveIntensity:.28,emissiveMap
 });
 material.name='Boardwalk • coastal finishes';
 // The large fronts and small returns use the same joinery draw.
 // Keep the heavy-letter coverage in a single R8 sheet, one byte per
 // sample. No per-board material passes or enlarged wood/normal maps.
 // UVs in the lower half are reserved for this lettering.
 const printed=material.clone();
 printed.name='Boardwalk • engraved shop signs';
 let type;
 const columns=4,rows=12,width=1024,height=256;
 function sign(text,bg,ink,aspect){
  const ratio=Math.round(aspect*8)/8;
  const key=[text,bg,ink,ratio].join('|');
  if(signs.has(key))return signs.get(key);
  if(!type){
   // Three's RedFormat constant. The game's reduced module exports
   // DataTexture but omits the format constants.
   const RedFormat=1028;
   const pixels=new Uint8Array(columns*rows*width*height);
   type=signTexture(new T.DataTexture(pixels,columns*width,rows*height,RedFormat));
   type.name='Engraving • 1024 × 256 per face';
   printed.onBeforeCompile=shader=>{
    shader.uniforms.engraving={value:type};
    // Only ink needs a depth bias. Polygon offset on the whole merged
    // building would push its walls through trim and windows as well.
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     if(uv.y<.5)gl_Position.z-=1.2e-7*gl_Position.w;
    `);
    shader.fragmentShader='uniform sampler2D engraving;\n'+shader.fragmentShader
     .replace('#include <map_fragment>',`
      #include <map_fragment>
      float glyph=0.;vec3 inkTint=vec3(0.);
      if(vMapUv.y<.5){
       // Bound the footprint to this sign's cell even at a grazing
       // angle. Fetch the uniform ink tint from its own printed centre.
       vec2 stamp=vec2(vMapUv.x,1.-vMapUv.y*2.);
       vec2 cell=stamp*vec2(4.,12.);
       vec2 limit=vec2(.05,.02);
       vec2 gradU=clamp(dFdx(stamp),-limit,limit);
       vec2 gradV=clamp(dFdy(stamp),-limit,limit);
       vec2 margin=.5-abs(fract(cell)-.5);
       float ink=textureGrad(engraving,stamp,gradU*.78,gradV*.78).r;
       glyph=smoothstep(.025,.84,ink)*smoothstep(0.,.048,min(margin.x,margin.y));
       vec2 tintUV=(floor(cell)+.5)/vec2(4.,12.);
       inkTint=textureLod(emissiveMap,vec2(tintUV.x,(1.-tintUV.y)*.5),0.).rgb;
       diffuseColor.rgb=mix(diffuseColor.rgb,inkTint,glyph);
      }`)
     .replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(vMapUv.y<.5){
       float farInk=smoothstep(10.,56.,1./gl_FragCoord.w);
       totalEmissiveRadiance=glyph*(totalEmissiveRadiance*.91+inkTint*(.18+.55*farInk));
      }`);
    lightThroughHaze(shader,'vMapUv.y<.5')
   };
   printed.customProgramCacheKey=()=>'coastal-engraving-4'
  }
  const i=signs.size,col=i%columns,row=Math.floor(i/columns);
  if(row>=rows)throw Error('Lettering atlas capacity');
  const w=size/columns,h=size/(rows*2),x=col*w,y=size*.5+row*h;
  const W=ratio*height,H=height,random=rng(594+i);
  for(const [ctx,scale] of [[color,1],[fields,1],[lit,.5]]){
   ctx.save();ctx.setTransform(scale*w/W,0,0,scale*h/H,x*scale,y*scale);
   ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
   ctx.fillStyle=ctx===color?bg:ctx===lit?ink:'rgb(103,142,34)';ctx.fillRect(0,0,W,H);
   if(ctx!==lit){
    for(let j=0;j<92;j++){
     ctx.fillStyle=ctx===color?(random()>.5?'#ffffff13':'#0000001c'):'rgb(88,172,17)';
     ctx.fillRect(random()*W,random()*H,random()*.166*W,2.44)
    }
    bezel(ctx,W,H,18,14,ctx===color?'albedo':'structure')
   }
   ctx.restore()
  }
  // Rasterize glyphs once at their final angular proportions. Copy
  // only alpha, using separate foreground and background pigments.
  const canvas=signCanvas(W,H,false,1,true),ctx=canvas.getContext('2d');
  ctx.font='900 189px "Trebuchet MS", sans-serif';
  // A condensed face for longer names preserves cap height from the path.
  const sx=Math.max(.69,Math.min(1,(W-214)/ctx.measureText(text).width));
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(sx,1);
  letter(ctx,text,0,0,(W-214)/sx,151,'white');ctx.restore();
  const bytes=ctx.getImageData(0,0,width,height).data;
  for(let j=0;j<height;j++){
   let at=((row*height+j)*columns+col)*width;
   for(let k=0;k<width;k++)type.image.data[at++]=bytes[4*(j*width+k)+3]
  }
  canvas.width=canvas.height=0;
  const uv=tile(x,y,w,h,1.11);
  signs.set(key,uv);type.needsUpdate=map.needsUpdate=packed.needsUpdate=emissiveMap.needsUpdate=true;
  return uv
 }
 return {material,printed,tiles,sign,dispose(){
  // The main material and sign shader retain the old renderer’s uniforms.
  // Do not return them to a fresh world, even on the same browser tab.
  if(shared?.material===material)shared=undefined;
  type?.dispose();printed.dispose();packed.dispose();emissiveMap.dispose();map.dispose();material.dispose()
 }}
}
