import * as T from './three.js?v=18a1fb25';

// Use the same WebP plates and tier effects as TyVault.load. Each metal
// surface has its own UV crop and parent joint. The shop player can still
// render independently, even when a second visitor is opening a safe.
export function shopFinishes(signal,small){
 const root=new URL('assets/web/',new URL(globalThis.TYV_ROOT||'vault-opening/',document.baseURI));
 const atlas=new Map(),units=[],resources=new Set();
 const texture=(key,crop,layers,scale=small?.5:.8)=>{
  if(!atlas.has(key)){
   // Downsample once, discard the large transparent margins of each
   // shop plate and share the result between the two physical machines.
   const task=Promise.all(layers.map(url=>new Promise((resolve,reject)=>{
    const image=new Image();image.decoding='async';
    image.onload=()=>resolve(image);image.onerror=reject;
    image.src=new URL(url+'.webp',root).href;
   }))).then(images=>{
    if(signal.aborted)return null;
    const [x,y,w,h]=crop||[0,0,images[0].width,images[0].height];
    const c=document.createElement('canvas');
    c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);
    const ctx=c.getContext('2d');
    for(const im of images)ctx.drawImage(im,x,y,w,h,0,0,c.width,c.height);
    const tex=new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;resources.add(tex);
    return tex
   }).catch(()=>null);
   atlas.set(key,task)
  }
  return atlas.get(key)
 };
 signal.addEventListener('abort',()=>{
  for(const t of resources)t.dispose();
  for(const s of units){s.geometry.dispose();s.material.dispose()}
  resources.clear();units.length=0;atlas.clear()
 },{once:true});
 return model=>{
  const {body,door,dial,wheel}=model;
  function plate(joint,name,w,h,x,y,z,lit=false){
   const s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial(
    lit?{transparent:true,blending:T.AdditiveBlending??2,depthWrite:false,toneMapped:false}:
     {alphaTest:.38,toneMapped:false}));
   s.name='Shop Vault • '+name;s.position.set(x,y,z);s.visible=false;
   if(lit)s.renderOrder=2;
   joint.add(s);units.push(s);
   return s
  }
  // The face is one printing on the steel bezel. The hinge, slab,
  // capstan and combination dial move independently of the housing.
  const plates=[
   [plate(body,'front',2.786,3.036,0,0,.429),[109,74,1036,1113],['front']],
   [plate(body,'hinges',.221,1.953,1.18,-.02,.711),[1034,281,69,721],['hinges']],
   [plate(door,'door',2.138,2.478,-1.178,0,.129),[250,194,787,898],['door','hinge-arms']],
   [plate(dial,'dial',.386,.39,0,0,.163),[555,259,168,170],['dial']],
   [plate(wheel,'wheel',1.243,1.261,0,0,.13),[421,497,432,444],['wheel']],
   [plate(body,'well',2.06,2.38,0,0,-.96),[247,190,799,908],['well']]
  ];
  const lock=plate(door,'lock-ring',1.685,1.685,-1.178,-.23,.523,true);
  const beam=plate(body,'beam',2.08,2.32,0,0,.296,true);
  const glow=plate(body,'glow',2.07,2.31,0,0,.287,true);
  const smooth=(x,a,b)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
  let look='',tier='';
  function apply(s,tex){
   if(!tex||signal.aborted)return;
   s.material.map=tex;s.material.needsUpdate=true;
   if(!s.material.transparent)s.visible=true
  }
  function change(next){
   look=next;
   const prefix=look==='premium'?'premium/':'';
   for(const [s,crop,names] of plates){
    const files=names.map(n=>prefix+n);
    texture(files.join(' '),crop,files).then(tex=>{if(next===look)apply(s,tex)})
   }
   texture(prefix+'lock-ring',null,[prefix+'lock-ring'],.46).then(tex=>{if(next===look)apply(lock,tex)})
  }
  function rarity(next){
   tier=next;
   for(const [m,key] of [[glow,'glow'],[beam,'beam']]){
    const asset=tier+'-'+key;
    m.material.map=null;
    texture(asset,null,[asset],small?.26:.42).then(tex=>{if(next===tier)apply(m,tex)})
   }
  }
  change('normal');
  return (next,shade,t,reduced)=>{
   if(next!==look)change(next);
   if(shade&&shade!==tier)rarity(shade);
   const w=t-.89;
   lock.visible=!!lock.material.map&&w>0&&t<3.4;
   if(lock.visible){
    lock.rotation.z=reduced?0:-(3.1*w+2.08*w*w);
    lock.material.opacity=.83*smooth(t,.89,1.23)*(1-smooth(t,3,3.4))
   }
   const intensity=smooth(t,4.04,4.31);
   const charge=(.06+.36*smooth(t,3.7,4.16)+.52*intensity)*smooth(t,3.58,4.18);
   const pulse=reduced?0:.08*Math.sin(t*8);
   glow.visible=!!glow.material.map&&charge>0;
   beam.visible=!!beam.material.map&&intensity>0;
   if(glow.visible)glow.material.opacity=charge*(.87+pulse);
   if(beam.visible){
    beam.material.opacity=intensity*(.91+pulse);
    beam.rotation.z=reduced?0:.026*Math.sin(t*3)
   }
  }
 }
}
