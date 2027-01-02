// Use the original dye swatches and stamped cloth on the saved head mount.
import {shapeHeaddress} from './crown.js';
import {headPattern} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs,vs} from './footwear-shaders.js';

const stock=new Set(['snapback', 'bucket', 'tophat', 'beret', 'durag', 'bandana', 'headband', 'catears', 'hardhat', 'chef', 'party', 'santa', 'propeller', 'viking', 'crown', 'halo','headset','cap','backcap','trucker','beanie','fedora','cowboy']);
const editions=new Map([
 ["Last Ferry Knit Cap", "hat/beanie"],
 ["Morning Paper Cap", "hat/beret"],
 ["Paper Boat Admiral", "hat/cap"],
 ["Sundae Sombrero", "hat/cowboy"],
 ["Tackle Box Bucket", "hat/bucket"],
 ["Extra Cheese Chef Hat", "hat/chef"],
 ["Storm Chaser Headset", "hat/headset"],
 ["Fly Agaric Bonnet", "hat/beanie"],
 ["Jellyfish Bucket Hat", "hat/bucket"],
 ["Maraschino Beret", "hat/beret"],
 ["Sunset Sheriff Stetson", "hat/cowboy"],
 ["All Aboard Cap", "hat/cap"],
 ["Break Point Visor", "hat/cap"],
 ["Signal Buoy Beanie", "hat/beanie"],
 ["Bass Bin Earmuffs", "hat/headset"],
 ["Perfect Game Hairpins", "hat/-"],
 ["Thunder Headphones", "premium/thunder-headphones"],
 ["Popcorn Panic", "hat/tophat"],
 ["The Fry Heist", "hat/bucket"],
 ["Frost Festival Crown", "hat/crown"],
 ["Ghost Captain Tricorn", "hat/fedora"],
 ["Pina Colada Fedora", "hat/fedora"],
 ["Tiny Frog Friend", "hat/backcap"],
 ["The Lighthouse Is Occupied", "hat/bucket"],
 ["The Moon Has Visitors", "hat/-"],
 ["Sunwing Diadem", "hat/crown"],
 ["Kitsune Cat Ears", "hat/catears"],
 ["Cove Club Cap", "hat/cap"],
 ["Stormline Beanie", "hat/beanie"],
 ["Angler Hat", "premium/angler-hat"],
 ['Garden Plot Sunhat','hat/bucket'],
 ['Sandpiper Fascinator','hat/-'],
 ['Orbiting Saturn Halo','hat/halo'],
 ["Pier Porter Cap","hat/cap"],
 ["Sun Tea Visor","hat/cap"],
 ["Dune Daisy Clips","hat/-"],
 ["Knot Club Bandana","hat/bandana"],
 ["Swim Team Headband","hat/headband"],
 ["Cooler Lid Cap","hat/snapback"],
 ["Beach Radio Headset","hat/headset"],
 ["Sunken Treasure Scarf","hat/durag"],
 ["Butter Me Up Bucket","hat/bucket"],
 ["Pinchy Crab Cap","hat/cap"],
 ["Rubber Duck Crown","hat/cap"],
 ["Astronaut Bucket","hat/bucket"],
 ["King of the Sandbar","hat/bucket"],
 ["Boardwalk Rodeo Hat","hat/cowboy"],
 ["Funnel Cake Fascinator","hat/beret"],
 ["House Lights Top Hat","hat/tophat"],
 ["Rooftop Trilby","hat/fedora"],
 ["Ticket Tornado Cap","hat/trucker"],
 ["Axolotl Headband","hat/headband"],
 ["Photo Booth Bow","hat/-"],
 ["The Ferris Hairband","hat/headband"],
 ["Glacier Horns","hat/viking"],
 ["Aurora Halo","hat/halo"],
 ["Lotus Bucket Hat","hat/bucket"],
 ["Solar Jackpot Crown","hat/crown"],
 ['Reef Snapback','premium/reef-snapback'],
 ['Frostbite Beanie','premium/frostbite-beanie'],
 ['Golden Sand Crown','premium/golden-sand-crown'],
 ["Admiral's Golden Hat",'premium/admirals-golden-hat'],
 ['Coconut Cabana','hat/fedora'],
 ['Shark Bite Snapback','hat/snapback'],
 ['Comet Headset','hat/headset'],
 ['Halo of First Light','premium/halo-of-first-light'],
 ['Crown of the Deep','premium/crown-of-the-deep'],
 ['Ringmaster Hat','premium/ringmaster-hat'],
 ['Neon Loop Cap','hat/snapback'],
 ['Midnight Bat Beanie','hat/beanie']
]);
const pose='uniform float bias;void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}';
const vector=hex=>new Float32Array(hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255));

async function original(key,stamp,near,signal){
 for(let pass=0;;pass++){
  signal?.throwIfAborted();
  const op=new AbortController(),cancel=()=>op.abort(signal.reason);
  signal?.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(()=>op.abort(),11000);
  try{
   const cut=await headPattern(key,stamp,near,op.signal);
   signal?.throwIfAborted();
   return cut
  }catch(error){
   signal?.throwIfAborted();
   if(pass)throw new Error('Headwear '+key+' failed twice: '+error.message,{cause:error})
  }finally{
   clearTimeout(timer);
   signal?.removeEventListener('abort',cancel)
  }
 }
}
// Vault color belongs to the selected design, never to a shared GLB.
const rarity=new Map([
 ["All Aboard Cap", [291, 0.65]],
 ["Break Point Visor", [28, 1]],
 ["Signal Buoy Beanie", [32, 1]],
 ["Bass Bin Earmuffs", [35, 1]],
 ["Perfect Game Hairpins", [36, 1]],
 ["Thunder Headphones", [67, 1]],
 ["Popcorn Panic", [83, 2]],
 ["The Fry Heist", [84, 2]],
 ["Frost Festival Crown", [104, 2]],
 ["Ghost Captain Tricorn", [105, 2]],
 ["Pina Colada Fedora", [106, 2]],
 ["Tiny Frog Friend", [107, 2]],
 ["The Lighthouse Is Occupied", [127, 3]],
 ["The Moon Has Visitors", [128, 3]],
 ["Sunwing Diadem", [140, 3]],
 ["King of the Sandbar",[298,1.2]],
 ["Boardwalk Rodeo Hat",[27,1]],
 ["Funnel Cake Fascinator",[29,1]],
 ["House Lights Top Hat",[30,1]],
 ["Rooftop Trilby",[31,1]],
 ["Ticket Tornado Cap",[33,1]],
 ["Axolotl Headband",[34,1]],
 ["Photo Booth Bow",[37,1]],
 ["The Ferris Hairband",[85,2]],
 ["Glacier Horns",[139,3]],
 ["Aurora Halo",[111,0.65]],
 ["Lotus Bucket Hat",[119,0.65]],
 ["Solar Jackpot Crown",[109,2.7]],
 ["Admiral's Golden Hat",[103,2]],['Crown of the Deep',[138,3]],['Halo of First Light',[141,3]],
 ['Comet Headset',[108,1.25]],['Neon Loop Cap',[101,.65]]
]);
function finish(T,A,key,color,level,dye){
 const map=new T.Texture(A.img);
 map.flipY=false;map.needsUpdate=true;map.anisotropy=4;
 const tint=vector(color),glow=new Float32Array([level,0,0,0]);
 const headset=key==='hat/headset'||key==='premium/thunder-headphones',metal=['hat/halo','hat/crown','hat/viking'].includes(key)||key==='premium/halo-of-first-light'||key==='premium/crown-of-the-deep'||key==='premium/golden-sand-crown';
 const mat=coastOutfit(metal?'head':'hat',map,metal||headset?{}:{WEAVE:1},T.DoubleSide,{
  bias:{value:0},base:{value:tint},accent:{value:tint},
  lining516:{value:vector('#ffffff')},glow516:{value:glow}
 },A.motion516?vs:pose,fs);
 if(A.motion516){
  mat.uniforms.time516={value:new Float32Array(4)};
  mat.uniforms.event516={value:new Float32Array(4)}
 }
 if(headset){mat.metalness=.22;mat.roughness=.42;mat.bumpScale=.00035}
 if(dye){
  mat.defines.VAULT_DYE21=1;
  mat.uniforms.vaultDye21={value:vector(dye)}
 }
 const compile=mat.onBeforeCompile;
 mat.onBeforeCompile=function(program,renderer){
  compile.call(this,program,renderer);
  // WebKit can sample black from the zero-area palette islands.
  program.fragmentShader=program.fragmentShader.replace('vec4 dye=texture2D(map,coord);',
   'vec2 dx=dFdx(coord),dy=dFdy(coord);vec4 dye=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,coord,0.):textureGrad(map,coord,dx,dy);')
 };
 mat.customProgramCacheKey=()=>A.motion516?'moving-headwear':'saved-headwear';
 mat.addEventListener('dispose',()=>map.dispose());
 return mat
}
// Relief is registered on the original cloth panels. The separate
// dye map, raised patches, gems and foil artwork remain untouched.
function detailing(T,mesh,key,source){
 const knit=key==='hat/beanie'||key==='premium/frostbite-beanie';
 const plain=key==='hat/cap'||key==='hat/backcap',truck=key==='hat/trucker';
 if(!knit&&!plain&&!truck&&key!=='hat/snapback'&&key!=='premium/reef-snapback')return;
 const pos=source.pos,a=new Float32Array(4*pos.length/3);
 for(let i=0,j=0,k=0;i<pos.length;i+=3,j+=4,k++){
  a[j]=pos[i]*1000;a[j+1]=pos[i+1]*1000;
  a[j+2]=(pos[i+2]*1000+6.87)*(key==='hat/backcap'?-1:1);
  a[j+3]=knit?(k<480?1:0):k>=288&&k<384?2:truck&&k<192?3:0
 }
 mesh.geometry.setAttribute('clothPanel',new T.BufferAttribute(a,4));
 const m=mesh.material,old=m.onBeforeCompile;
 m.customProgramCacheKey=()=>plain?'saved-headwear/cap':'saved-headwear/rib';
 m.onBeforeCompile=function(program,renderer){
  old.call(this,program,renderer);
  program.vertexShader='attribute vec4 clothPanel;varying vec4 stampRest;\n'+program.vertexShader
   .replace('tailorRest=position;','tailorRest=position;stampRest=clothPanel;');
  program.fragmentShader='varying vec4 stampRest;\n'+program.fragmentShader
   .replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   {
    vec3 cloth=stampRest.xyz;
    float relief=0.;
    if(stampRest.w>.5&&stampRest.w<1.5){
     // A rib and two crossing yarns per column. Attenuate all detail
     // below a pixel so the stitches never sparkle at a distance.
     vec2 row=vec2(atan(cloth.x,cloth.z)*12.0958,cloth.y*.157);
     vec2 fw=fwidth(row);
     float fibre=1.-smoothstep(.30,.95,fw.x);
     float loop=1.-smoothstep(.23,.86,max(fw.x,fw.y));
     float rib=cos(6.28318*row.x);
     float stitch=cos(6.28318*(row.y-abs(fract(row.x)-.5)*1.26));
     relief=.54*rib*fibre+.088*stitch*loop;
     diffuseColor.rgb*=1.+relief*.57;
    }else if(stampRest.w>1.5&&stampRest.w<2.5){
     vec2 v=(cloth.xz-vec2(0.,112.82))/vec2(${plain?'116.5':'131.7'},72.72);
     float u=length(v),d=(1.-u)*21.;
     float aa=1.-smoothstep(.3,1.17,fwidth(d));
     float line=(1.-smoothstep(.09,.26,abs(fract(d)-.5)))*(1.-smoothstep(3.7,4.,d));
     float stitch=smoothstep(-.55,.12,cos(86.*atan(v.x,v.y)));
     relief=.37*line*aa*stitch;
     diffuseColor.rgb*=1.+relief*.59;
    }else if(stampRest.w>2.5&&cloth.z<10.){
     vec2 q=vec2(atan(cloth.x,cloth.z)*21.,cloth.y*.19);
     vec2 diamond=vec2(q.x-q.y,q.x+q.y);
     vec2 cell=abs(fract(diamond)-.5);
     relief=.59*smoothstep(.115,.25,min(cell.x,cell.y))*(1.-smoothstep(.42,.98,length(fwidth(q))));
     diffuseColor.rgb*=1.-relief;
    }
    #ifdef USE_BUMPMAP
     normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(relief),dFdy(relief))*.00074,faceDirection);
    #endif
   }`)
 }
}
// Cups, pads and microphone retain one scale. Adjust the span in the
// spring band between the rigid ends, and move the boom past the cheek.
function earphones(mesh,f,thunder){
 mesh.userData.earcups=true;
 const {position:p,normal:n}=mesh.geometry.attributes,s=f?.893:.817;
 const ear=(f?99:76)-102.3*s,lip=f?19:16;
 for(let i=0;i<p.count;i++){
  const x=1000*p.getX(i),y=1000*p.getY(i),z=1000*p.getZ(i);
  const u=Math.min(1,Math.abs(x)/102),v=Math.min(1,Math.max(0,(z-42)/61));
  const shift=ear*Math.sign(x)*u*(1.5-.5*u*u);
  p.setXYZ(i,.001*(x*s+shift),(f?1.523:1.635)+.001*(y-85.4)*s,
   (f?-.012:-.026)+.001*(z*s+lip*v*v*(3-2*v)));
  // Thunder has a deeper spring. Shorten only its arch above
  // the rigid cups, leaving both drivers seated at the ear.
  const arch=thunder?Math.min(1,Math.max(0,(y-148)/159)):0;
  if(thunder)p.setY(i,p.getY(i)-.026*arch*arch*(3-2*arch));
  const X=n.getX(i)*s/(s+ear*1.5/102*(1-u*u)),Y=n.getY(i)*s/(s-26*6*arch*(1-arch)/159),Z=n.getZ(i)*s/(s+lip*6*v*(1-v)/61);
  const r=Math.hypot(X,Y,Z)||1;
  n.setXYZ(i,X/r,Y/r,Z/r)
 }
}
// Motion pivots in the source art are local to the stock band. The
// fitted band lives in head bind space. Transport each hinge with it,
// then restore a rigid copy of the moving piece about the new hinge.
function hinge516(g,source,female){
 const {motion516:m,position:p,normal:n}=g.attributes;
 const scale=((female?97:86)+4)/124;
 const joint=new Map();
 for(let i=0;i<m.count;i++){
  if(!m.getX(i))continue;
  const id=[m.getX(i),m.getY(i),m.getZ(i),m.getW(i)].join('/');
  let h=joint.get(id);
  if(!h){h={indices:[],nearest:Infinity};joint.set(id,h)}
  h.indices.push(i);
  const dx=(source.pos[i*3]-m.getY(i))*scale,dy=(source.pos[i*3+1]-m.getZ(i))*scale,dz=(source.pos[i*3+2]-m.getW(i))*scale;
  const d=dx*dx+dy*dy+dz*dz;
  if(d<h.nearest){
   h.nearest=d;
   h.x=p.getX(i)-dx;h.y=p.getY(i)-dy;h.z=p.getZ(i)-dz
  }
 }
 for(const {x,y,z,indices} of joint.values())for(const i of indices){
  p.setXYZ(i,x+(source.pos[i*3]-m.getY(i))*scale,y+(source.pos[i*3+1]-m.getZ(i))*scale,z+(source.pos[i*3+2]-m.getW(i))*scale);
  n.setXYZ(i,source.nrm[i*3],source.nrm[i*3+1],source.nrm[i*3+2]);
  m.setXYZW(i,m.getX(i),x,y,z)
 }
}
function trim(T,g,source,name){
 // Lay the repeating cloth around the side seam. Preserve the separate
 // relief swatches for each light, ticket and flower on the original.
 const pitch=name==='House Lights Top Hat'?88:name==='Ticket Tornado Cap'?96:name==='Lotus Bucket Hat'?100:0;
 const cooler=name==='Cooler Lid Cap';
 if(!pitch&&!cooler)return;
 const count=source.pos.length/3;
 const p=cooler?new T.BufferAttribute(source.pos.slice(),3):g.attributes.position;
 const uv=new T.BufferAttribute(source.uv.slice(),2);
 for(let i=0;i<count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(pitch&&uv.getY(i)<.915){
   const a=Math.atan2(x,z+.007);
   const turn=Math.asin(Math.sin(a))/(Math.PI*.5);
   uv.setX(i,(128+pitch*turn)/256)
  }
  // Keep the fitted cap below the cooler. The liner meets the same
  // marine-blue fabric as its shell on every side, away from the latch.
  if(cooler){
   if(uv.getY(i)<.915)uv.setXY(i,.5/16,.952);
   else p.setXYZ(i,1.10*x,y,1.30*z-.009)
  }
 }
 g.setAttribute('position',p);g.setAttribute('uv',uv)
}
export async function savedHat(T,female,far,profile,name,signal){
 const key=name?editions.get(name):stock.has(profile?.hat)?'hat/'+profile.hat:null;
 if(!key)return null;
 const color=name?'#ffffff':/^#[\da-f]{6}$/i.test(profile.hatColor)?profile.hatColor:'#d63031';
 const stamp=name&&key.startsWith('hat/')?name:null;
 const source=await original(key,stamp,!far,signal),sku=name||key;
 signal?.throwIfAborted();
 const [id,level]=rarity.get(name)||[0,0];
 const selected=[28,32,35,36,67,83,84,104,105,106,107,127,128,140,27,29,30,31,33,34,37,85,103,138,139,141].includes(id)&&profile?.vaultDyes21?.['P'+String(id).padStart(3,'0')];
 const dye=/^#[a-f0-9]{6}$/i.test(selected)?selected:null;
 return {sku,color:dye||color,create(under){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(source.pos.slice(),3));
  g.setAttribute('normal',new T.BufferAttribute(source.nrm.slice(),3));
  g.setAttribute('uv',new T.BufferAttribute(source.uv,2));
  if(source.motion516)g.setAttribute('motion516',new T.BufferAttribute(source.motion516.slice(),4));
  trim(T,g,source,name);
  // The buoy belongs on the crown under its beacon. Keep the knit
  // and the light in the same local coordinates.
  if(name==='Signal Buoy Beanie'){
   const p=g.attributes.position,m=g.attributes.motion516;
   for(let i=630;i<p.count;i++){
    p.setY(i,p.getY(i)-.033);
    if(m?.getX(i))m.setZ(i,m.getZ(i)-.033)
   }
  }
  g.setIndex(new T.BufferAttribute(source.idx,1));
  const mesh=new T.Mesh(g,finish(T,source,key,color,level,dye));
  mesh.name=mesh.userData.sku=sku;
  if(key==='premium/halo-of-first-light'||key==='hat/halo'){
   // Keep the ring in head space. Clear both the hair and the highest
   // point of a separate saved hat without deforming the jewelry.
   if(key==='premium/halo-of-first-light')mesh.name=mesh.userData.sku='P141';
   const scale=female?.864:.808;
   let crown=female?1.708:1.82;
   if(under){
    under.updateMatrix();
    const box=new T.Box3(),local=new T.Matrix4();
    under.traverse(o=>{
     if(!o.isMesh||!o.visible)return;
     local.identity();
     for(let p=o;p&&p!==under.parent;p=p.parent){p.updateMatrix();local.premultiply(p.matrix)}
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
     box.union(o.geometry.boundingBox.clone().applyMatrix4(local))
    });
    crown=Math.max(crown,box.max.y)
   }
   g.computeBoundingBox();
   mesh.scale.setScalar(scale);
   mesh.position.set(0,crown+.029-scale*g.boundingBox.min.y,female?-.01:-.017)
  }else if(key==='hat/-'){
   mesh.position.set(0,female?1.458:1.552,female?-.006:-.017);
   mesh.scale.setScalar(female?1:.89);
   mesh.userData.ornament111=true
  }else if(key==='hat/headset'||key==='premium/thunder-headphones')earphones(mesh,female,key==='premium/thunder-headphones');
  else shapeHeaddress(mesh,key,female);
  if(name==='Perfect Game Hairpins'){
   // Lay the pins along the curved temple with the heads above the fringe.
   mesh.scale.setScalar(female?.85:.74);
   mesh.rotation.y=-.51;
   mesh.position.set(female?.031:.029,female?1.475:1.591,female?.053:.026)
  }
  if(name==='Bass Bin Earmuffs'){
   const {motion516:m,position:p}=g.attributes;
   // Ear cups are remapped outside the millinery path. Both pulse
   // centres have to follow that transfer into the head's bind pose.
   for(let i=0;i<m.count;i++)if(m.getX(i)){
    const k=female?.893:.817,side=Math.sign(p.getX(i));
    m.setXYZW(i,8,side*((female?.099:.076)+.0657*k),(female?1.523:1.635)-.0074*k,(female?-.012:-.026)-.002*k)
   }
  }
  if(source.motion516&&mesh.userData.crown108)hinge516(g,source,female);
  if(!far&&!source.motion516)detailing(T,mesh,key,source);
  if(key==='hat/durag'||key==='hat/bandana'||key==='hat/propeller'||key==='premium/angler-hat'||key==='hat/bucket')mesh.userData.lowDome=true;
  if(name==='Sun Tea Visor'||name==='Break Point Visor')mesh.userData.lowDome=true;
  if((level||source.motion516)&&!far&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   const glow=mesh.material.uniforms.glow516.value;
   mesh.userData.glow=({time=0,speed=0})=>{
    glow[1]=time+id*.041;
    glow[2]=.62*Math.min(1,speed/5.3125);
    const timer=mesh.material.uniforms.time516?.value;
    if(timer){timer[0]=time;timer[1]=Math.min(1,speed/5.3125)}
   }
  }
  return mesh
 }}
}
