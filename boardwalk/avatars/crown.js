// Tidal Sovereign Crown. Register the actual hat/crown.glb sections (blob
// 28d5f080444af946cf6015c117ff5005b7e558be) and award 121 on the head
// mount. Measurements in mm. One shared draw per wearer, no async fetch.
import {rimProfile} from './millinery.js';
import {fs} from './footwear-shaders.js';
const cache=new Map(),tau=2*Math.PI,{sin,cos}=Math;
const colors=['#1157ed','#f21843','#8dfaff','#0b174e','#fff5d4','#160f23','#ffffff'];
function ink(T,far){
 const img=document.createElement('canvas');
 img.width=img.height=far?128:768;
 const g=img.getContext('2d'),size=img.width/256;
 g.scale(size,size);g.lineCap='round';g.lineJoin='round';
 const wash=g.createLinearGradient(0,0,0,225);
 wash.addColorStop(0,colors[0]);wash.addColorStop(1,colors[3]);
 g.fillStyle=wash;g.fillRect(0,0,256,256);
 const stripe=(x,y,w,h,k)=>{g.fillStyle=colors[k];g.fillRect(x,y,w,h)};
 for(let i=0;i<3;i++)stripe(0,139+i*6,256,4,[1,2,1][i]);
 for(const [r,k] of [[23,1],[21,3]]){
  g.fillStyle=colors[k];g.beginPath();g.ellipse(128,116,r,r,0,0,tau);g.fill()
 }
 g.save();g.translate(128,116);g.scale(.73,.73);
 g.fillStyle=colors[1];g.beginPath();g.moveTo(-22,-13);
 for(const [x,y] of [[-10,-3],[0,-21],[10,-3],[22,-13],[16,10],[-16,10]])g.lineTo(x,y);
 g.fill();g.lineWidth=4;g.strokeStyle=colors[2];
 g.beginPath();g.moveTo(-17,14);g.lineTo(17,14);g.stroke();
 g.fillStyle=colors[6];g.beginPath();
 for(let i=0;i<8;i++){const a=i*tau/8,r=i%2?3.36:8;g.lineTo(r*sin(a),-r*cos(a))}
 g.fill();g.restore();
 colors.forEach((_,i)=>stripe(i*32,242,32,14,i));
 const tex=new T.Texture(img);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=4;tex.needsUpdate=true;return tex
}
function crest(T,far){
 const p=[],uv=[],idx=[],centers=[];
 let pivot;
 function append(x,y,z,k=-1){
  p.push(x*.001,y*.001,z*.001);centers.push(pivot);
  if(k<0)uv.push((128+.58*x)/256,(226-.52*y)/256);
  else uv.push((32*k+16)/256,.975)
 }
 function weave(n,rows,x=0,z=-6.87,caps=false){
  const begin=p.length/3;
  for(const [w,d,y] of rows){
   const start=p.length/3;
   for(let i=0;i<n;i++){
    const a=tau*i/n;
    append(x+w*sin(a),typeof y==='number'?y:y[i%4],z+d*cos(a));
    if(start>begin){
     const u=start+i,v=start+(i+1)%n;
     idx.push(u-n,v-n,u,u,v-n,v)
    }
   }
  }
  if(caps){
   const end=p.length/3-n;
   for(let i=1;i<n-1;i++)idx.push(begin,begin+i+1,begin+i,end,end+i,end+i+1)
  }
 }
 weave(far?16:24,[
  [107.934,112.300,156.300],[119.599,125.736,158.797],[120.873,126.939,170.820],
  [117.185,123.196,202.750],[101.297,109.559,228.505],[72.001,77.875,247.820],
  [37.006,39.840,258.508],[10.817,11.198,261.277]
 ],0,-6.87,true);
 weave(far?16:24,[[128.223,132.935,158.863],[130.497,135.202,161.031],[130.497,135.202,183.894],[128.223,132.935,186.062]]);
 weave(32,[[125.674,131.286,180.281],[128.223,133.553,206.889],
  [139.109,142.072,[289.540,231.073,218.518,231.073]],
  [129.325,133.141,[291.182,232.716,220.161,232.716]],[116.234,122.561,181.135]]);
 for(let i=0;i<8;i++){
  const x=sin(i*tau/8),z=cos(i*tau/8);
  pivot=138.568*z;
  if(!far)weave(7,[[.521,.502,279.895],[8.976,8.650,284.989],[8.976,8.650,294.617],[.521,.502,299.711]],134.562*x,138.568*z-6.87,true);
  pivot=133.209*z;
  weave(far?4:8,[[.556,.569,183.523],[7.941,8.117,188.998],[10.955,11.198,201.173],[7.941,8.117,213.349],[.556,.569,218.824]],127.741*x,133.209*z-6.87,true)
 }
 // Pre-existing, alternating ruby and cobalt enamel fins, edge inlays,
 // opposing stones and twelve pearl tips from the award's ornament.
 function edge(k,x,y,z,r,X,Y,Z,R){
  const a=X-x,b=Y-y,c=Z-z,s=Math.hypot(a,b,c),l=Math.hypot(a,b);
  const e=l?b/l:1,f=l?-a/l:0,h=-c*f/s,g=c*e/s,j=(a*f-b*e)/s;
  const start=p.length/3,n=far?4:8;
  for(let i=0;i<n;i++){
   const t=i*tau/n,A=e*cos(t)+h*sin(t),B=f*cos(t)+g*sin(t),C=j*sin(t);
   append(x+r*A,y+r*B,z+r*C,k);append(X+R*A,Y+R*B,Z+R*C,k);
   const u=start+2*i,v=start+2*((i+1)%n);
   idx.push(u,v,u+1,v,v+1,u+1)
  }
 }
 for(let i=0;i<12;i++){
  const a=i*tau/12,b=(i+1)*tau/12,x=sin(a),z=cos(a);
  const height=i%2?264:i%6?302:337,cap=i%2?6:9;
  pivot=undefined;
  edge(1,135*x,181,140*z,8,135*sin(b),181,140*cos(b),8);
  edge(2,135*x,202,140*z,5,135*sin(b),202,140*cos(b),5);
  pivot=150*z+6.87;
  edge(i%2?0:1,132*x,194,137*z,23,158*x,height,162*z,3);
  edge(2,151*x,201,156*z,5,158*x,height,162*z,1);
  const w=i%3?9:15;
  for(const d of [1.7,-1.2])edge(i%2?1:0,152*x,208,155*z,w,152*x,208+d*w,155*z,.6);
  pivot=162*z+6.87;
  const n=far?5:10,m=far?3:6;
  for(let j=0;j<=m;j++)for(let h=0;h<n;h++){
   const t=h*tau/n,e=tau*.5*(j/m-.5),u=p.length/3,v=h===n-1?u+1-n:u+1;
   append(158*x+cap*cos(e)*sin(t),height+cap*sin(e),162*z+cap*cos(e)*cos(t),6);
   if(j)idx.push(u-n,v-n,u,v-n,v,u)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(idx);
 g.computeVertexNormals();g.computeBoundingSphere();g.userData.shared34=true;
 return {g,tex:ink(T,far),centers}
}
function curvedBill(g){
 // The source closes each face as a fan from the very tip. Bridge
 // equal-width pairs instead so the stitched bend holds across the
 // whole visor, including the join to the brow. Keep the rolled edge.
 const index=g.index.clone(),a=index.array;
 for(const base of [288,360]){
  const next=[],ring=k=>base+(k+24)%24;
  for(let j=-6;j<6;j++){
   const u=ring(j),v=ring(j+1),s=ring(12-j),t=ring(11-j);
   if(u!==s)next.push(u,v,s);
   if(v!==t)next.push(v,t,s)
  }
  let k=0;
  for(let i=0;i<a.length&&k<next.length;i+=3){
   if(a[i]!==base||Math.min(a[i+1],a[i+2])<base||Math.max(a[i+1],a[i+2])>=base+24)continue;
   a[i]=next[k];a[i+1]=next[k+(base===288?2:1)];a[i+2]=next[k+(base===288?1:2)];
   k+=3
  }
  if(k!==next.length)return
 }
 g.setIndex(index)
}
// A hat has an authored band diameter and a single, fixed size per
// skull. Lengthen the head opening at the forehead and occiput without
// stretching a patch, projecting bill or the settings above the band.
// These are wearer-owned positions and normals. UVs and swatches stay put.
export function shapeHeaddress(mesh,key,f,centers){
 const knit=key==='hat/beanie'||key==='premium/frostbite-beanie';
 const felt=key==='hat/cowboy'||key==='hat/fedora';
 const deep=key==='premium/crown-of-the-deep',gold=key==='premium/golden-sand-crown';
 const high=key==='premium/ringmaster-hat',crest=key==='tidal-crown'||deep||gold;
 const cap=key==='hat/cap'||key==='hat/backcap';
 const truck=key==='hat/trucker'||key==='hat/snapback'||key==='premium/reef-snapback';
 const rim=rimProfile(f,knit?'beanie':felt?'straw':truck?'trucker':key==='hat/cap'||key==='premium/admirals-golden-hat'?'dad':'cap');
 if(knit)mesh.userData.knit703=true;
 if(knit||felt)mesh.userData.lowDome=true;
 if(crest||high){rim.lift=crest?12:15;rim.cy+=crest?1:3}
 if(high||felt)rim.brim=.012;
 if(cap||truck)rim.brim=key==='hat/backcap'?.007:.016;
 mesh.userData.crown108=rim;
 const {position:p,normal:n}=mesh.geometry.attributes;
 if(cap||truck)curvedBill(mesh.geometry);
 const band=knit?150.7:gold?148:deep?153.3:felt?160:high?153:156;
 const wide=knit?128:gold?118:high?121:deep?126:124;
 const depth=gold?128:high?131:wide+6.35;
 const scale=(rim.x+4)/wide;
 const reach=rim.z+4-depth*scale;
 // Ease the dome towards the top button, above the face of the crest.
 const peak=cap?107:truck?117:0;
 const height=peak?Math.max(0,rim.top-peak*scale-3):0;
 const sign=key==='hat/backcap'?-1:1;
 const reef=key==='premium/reef-snapback';
 const patch=key==='hat/trucker'?591:key==='hat/cap'||key==='hat/snapback'?525:reef?711:-1;
 const end=patch<0?-1:reef?943:cap?552:patch+66;
 const seam=key==='hat/trucker'?541:72;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*1000,h=p.getY(i)*1000-band,z=p.getZ(i)*1000+(gold?5:high?6:6.87);
  // Sew the crest along the tangent to the front panel. Preserve the outlines
  // in XY and register only the depth to the fitted centre seam.
  if(i>=patch&&i<end){
   const Y=rim.cy+rim.lift+h*scale,X=x*scale;
   const slope=cap?-.285:-.261;
   const middle=p.getZ(seam)*1000+slope*(Y-p.getY(seam)*1000);
   const back=reef?(i<735||i>=759&&i<783):i<patch+8;
   const relief=reef?(i<759?1.4:i<807?2.5:i<835?3.6:4.8):
    i<patch+16?1.45:2.95;
   const lift=back?-4.5:relief+(i>=patch+16&&!reef?(z-133)*.37:0);
   p.setXYZ(i,.001*X,.001*Y,.001*(middle+lift));
   if(!back){
    const L=Math.hypot(slope,1);
    n.setXYZ(i,0,-slope/L,1/L)
   }
   continue
  }
  // A pearl or enamel setting receives a single translation, so its
  // centre follows the band without flattening its rounded surface.
  const pivot=centers?.[i]??(deep&&i>=576&&i<1032?140*cos(Math.floor((i-576)/57)*tau/8):undefined);
  const where=pivot??z;
  // The straight front and back panels receive a rigid translation.
  // Match their slopes to the rest of the ellipse at each side seam.
  const a=Math.abs(where)/depth,u=Math.min(1,Math.max(0,(a-.67)/.29));
  const t=Math.sign(where)*(a<.67?a:.67+.29*u+.41*u*u-.37*u*u*u);
  const dt=pivot!==undefined?0:(a<.67?1:a>=.96?0:(.29+.82*u-1.11*u*u)/.29)/depth;
  const v=peak?Math.min(1,Math.max(0,(h/peak-.61)/.39)):0;
  const rise=height*v*v*(3-2*v),dy=peak?height*6*v*(1-v)/(.39*peak):0;
  // Only bend the bill and its sewn binding, never the stamps or badge.
  const bill=(cap||truck)&&(i>=288&&i<384||reef&&i>=525&&i<615);
  const visor=bill?Math.max(0,sign*z-depth):0;
  const curve=bill&&sign>0?(cap?.00066:.00125):0;
  const join=bill&&sign>0&&z<depth?.186:0;
  const drop=visor*(sign<0?-.045:.24)+curve*x*x-join*(depth-z);
  const bend=rim.lift*t-3.3*(1-t*t);
  const Z=z*scale+reach*t+sign*visor*.284;
  p.setXYZ(i,.001*x*scale,.001*(rim.cy+h*scale+bend+rise-drop),.001*(rim.cz+Z));
  // Apply the inverse transpose of this same local surface mapping.
  const Y=n.getY(i)*scale/(scale+dy),X=n.getX(i)+Y*2*curve*x/scale;
  const slope=(rim.lift+6.6*t)*dt-join-(visor?sign<0?.045:.24:0);
  const N=(n.getZ(i)*scale-Y*slope)/(scale+reach*dt+(visor?.284:0));
  const length=Math.hypot(X,Y,N)||1;
  n.setXYZ(i,X/length,Y/length,N/length)
 }
 mesh.geometry.boundingBox=mesh.geometry.boundingSphere=null
}
export function sovereign(T,female,far){
 if(!cache.has(far))cache.set(far,crest(T,far));
 const {g,tex,centers}=cache.get(far);
 const material=new T.MeshStandardMaterial({map:tex,metalness:.33,roughness:.315,side:T.DoubleSide});
 const glow=new Float32Array([.65,0,0,0]);
 material.onBeforeCompile=shader=>{
  shader.uniforms.glow516={value:glow};
  shader.fragmentShader=fs+shader.fragmentShader.replace('#include <map_fragment>',`
   // Hardware swatches share a single UV. Use the native texel there
   // to avoid a zero-length anisotropic footprint on mobile WebKit.
   vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);
   vec4 ink=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,vMapUv,0.):textureGrad(map,vMapUv,dx,dy);
   diffuseColor*=ink;
  `).replace('#include <opaque_fragment>',`
   outgoingLight+=enamel516(vec3(0.),sqrt(diffuseColor.rgb),vMapUv,normal)*.63;
   #include <opaque_fragment>`)
 };
 material.customProgramCacheKey=()=>'tidal-crown';
 const mesh=new T.Mesh(g.clone(),material);mesh.geometry.userData={};mesh.name='Tidal Sovereign Crown';mesh.userData.sku='tidal-crown';
 shapeHeaddress(mesh,'tidal-crown',female,centers);
 if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)mesh.userData.glow=({time=0,speed=0})=>{
  glow[1]=time+121*.041;glow[2]=.62*Math.min(1,speed/5.3125)
 };
 return mesh
}
