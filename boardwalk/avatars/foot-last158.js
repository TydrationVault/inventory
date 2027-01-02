// Grade the original leather, boot and dress-shoe meshes in each ankle
// frame. All reads are from Classic's immutable source. Texture coordinates,
// metalwork, tongue panels and raised ornament stay on the authored last.
import * as T from '../three.js?v=18a1fb25';
import {shoeSource158,shoeInk} from '../wardrobe.js';
const smooth=T.MathUtils.smoothstep, clamp=T.MathUtils.clamp;
function assemble(pos,uv,idx,motion){
 const n=pos.length/3,ids=new Uint16Array(n*4),weights=new Float32Array(n*4);
 const g=new T.BufferGeometry(),points=[[],[]],tags=new Uint8Array(n);
 for(let i=0;i<n;i++){
  const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2],side=+(x<0),toe=smooth(z,.049,.155);
  ids[4*i]=side;ids[4*i+1]=side+2;weights[4*i]=1-toe;weights[4*i+1]=toe;
  if(y<.036)points[side].push({v:new T.Vector3(x,y,z),toe});
  if(y<.017)tags[i]=2
 }
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 for(const [key,a,n] of [['ids',ids,4],['weights',weights,4],['dye34',tags,1]])g.setAttribute(key,new T.BufferAttribute(a,n));
 if(motion)g.setAttribute('motion516',new T.Float32BufferAttribute(motion,4));
 g.computeVertexNormals();
 return {g,points}
}
// A curved midpoint interpolates the two tangent planes. Keep separate UV
// islands separate, and retain a flat bearing surface at both ends of the sole.
function round(p,uv,index,n,move){
 const map=new Map(),tri=[];
 function edge(i,j){
  const key=Math.min(i,j)*65536+Math.max(i,j);
  if(map.has(key))return map.get(key);
  const id=p.length/3;map.set(key,id);
  const a=i*3,b=j*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2];
  const h=v=>n[v]*dx+n[v+1]*dy+n[v+2]*dz;
  const l=h(a),r=h(b);
  for(let t=0;t<3;t++){
   const k=.105*(r*n[b+t]-l*n[a+t]),m=(p[a+t]+p[b+t])*.5;
   p.push(t===1&&m<.002?m:m+clamp(k,-.004,.004))
  }
  uv.push((uv[2*i]+uv[2*j])*.5,(uv[2*i+1]+uv[2*j+1])*.5);
  if(move)for(let t=0;t<4;t++)move.push((move[4*i+t]+move[4*j+t])*.5);
  return id
 }
 for(let j=0;j<index.length;j+=3){
  const a=index[j],b=index[j+1],c=index[j+2],x=edge(a,b),y=edge(b,c),z=edge(c,a);
  tri.push(a,x,z,x,b,y,z,y,c,x,y,z)
 }
 return tri
}
// The legacy upper is closed by a flat cover under the ankle. Keep the
// same 12-point opening and turn its binding down inside the footwear.
// Each size takes its taper from the actual rim instead of the calf mesh.
function turn158(p,uv,motion,raw,source,far,cut){
 const n=source.pos.length/6;
 const rim=({boots:156,combat:156,chelsea:156,flame:228,lightup:156,loafers:180,heels:180,flats:120})[cut];
 if(!rim)return [far?Array.from(raw.idx):round(p,uv,raw.idx,raw.nrm,motion),null];
 const faces=[],flats=cut==='heels'||cut==='flats';
 for(let j=0;j<raw.idx.length;j+=3){
  const i=raw.idx[j];
  if(i<2*n&&i%n>=rim&&i%n<rim+12)continue;
  faces.push(i,raw.idx[j+1],raw.idx[j+2])
 }
 const indices=far?faces:round(p,uv,faces,raw.nrm,motion);
 const shade=new Array(p.length/3).fill(1);
 const rows=flats?[[1,0,1],[.968,.001,.9],[.91,.0006,.64],[.856,-.004,.41],[.68,-.021,.12],[.08,-.028,.06]]:
  [[1,0,1],[.968,.002,.91],[.915,.0016,.76],[.85,-.002,.33],[.805,-.01,.215],[.736,-.028,.135],[.47,-.043,.08],[.08,-.049,.066]];
 for(let side=0;side<2;side++){
  const start=rim+side*n,sign=Math.sign(p[start*3]);
  const k=p.length/3;
  for(let layer=0;layer<rows.length;layer++)for(let i=0;i<12;i++){
   const j=start+i,x=p[j*3]-sign*.120,y=p[j*3+1],z=p[j*3+2];
   const [a,h,s]=rows[layer];
   p.push(sign*.12+x*a,Math.max(.01,y+h),z*a+(1-a)*(flats?.019:0));
   uv.push(uv[j*2],uv[j*2+1]);shade.push(s);
   if(motion)motion.push(0,0,0,0);
   if(layer){
    const v=k+layer*12+i,t=k+layer*12+(i+1)%12;
    indices.push(v-12,v,t-12,t-12,v,t)
   }
  }
 }
 return [indices,shade]
}
export async function gradeLast158(row,female,far,signal){
 const {cut}=row;
 // A cancelled preview must not abort another player's shared file.
 let source;
 for(let i=0;i<2&&!source;i++){
  signal?.throwIfAborted?.();
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
  try{source=await shoeSource158(cut,controller.signal)}
  catch(error){signal?.throwIfAborted?.();if(i)return null}
  finally{clearTimeout(timer)}
 }
 signal?.throwIfAborted?.();
 let raw=row.printed158?shoeInk(source,row.name,!far):source;
 const p=Array.from(raw.pos),uv=Array.from(raw.uv),motion=raw.motion516&&Array.from(raw.motion516);
 const boot=row.tall158,thin=row.inset158||cut==='loafers';
 const flesh=row.inset158?(cut==='heels'?192:132):0;
 if(row.sku==='N031'){
  // The original alpha-128 panel is the wearer's instep. Leave the
  // espadrille stripes on the canvas, outside the ankle opening.
  const img=document.createElement('canvas');img.width=raw.img.width;img.height=raw.img.height;
  const c=img.getContext('2d');c.drawImage(raw.img,0,0);raw={...raw,img};c.save();
  c.globalCompositeOperation='copy';c.beginPath();c.rect(0,0,12,12);c.clip();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(0,0,12,12);c.restore()
 }
 const height=({flats:.86,heels:.855,loafers:.68,lightup:.65,cowboy:.68,combat:.684,flame:.674,boots:.72,chelsea:.716})[cut];
 for(let i=0;i<p.length;i+=3){
  const sign=Math.sign(p[i]),z=p[i+2],x=Math.abs(p[i])-.120-.04*z,y=p[i+1];
  const front=smooth(z,.074,.18),neck=smooth(y,.047,.15),instep=smooth(z,-.015,.060)*(1-smooth(z,.068,.144));
  const arch=smooth(z,-.028,.014)*(1-smooth(z,.019,.090));
  const toe=smooth(z,.126,.194),vamp=smooth(y,.032,.080)*front;
  const shaft=boot?smooth(y,.098,.188):0;
  const width=(female?.623:.661)+(thin?.024:0)-.13*arch*(1-neck)-.084*neck+.034*shaft;
  let Z=z*(thin?.941:.913)-neck*(thin?.009:.006)-shaft*z*.157;
  const W=x*width*(1-.069*front)-.005*toe;
  const heelLift=.007*arch*(1-smooth(y,.041,.088)),rocker=(thin?.004:.009)*toe*toe;
  const trim=boot?.018*instep*(1-shaft)*smooth(y,.038,.108):0;
  let Y=y*height+heelLift+rocker-.007*vamp-trim;
  if(cut==='combat'&&female)Y-=.024*smooth(y,.133,.271);
  if(cut==='flame'&&female)Y-=.023*smooth(y,.23,.314);
  if(cut==='combat'&&i/3%(source.pos.length/6)>=244&&i/3%(source.pos.length/6)<364)Z+=.0052*smooth(y,.10,.18);
  const ring=i/3%(source.pos.length/6);
  if(cut==='heels'){
   // Clear the arch between the back strap and the toe box. The heel
   // stays planted while the outside edge scoops below the instep.
   const pitch=1-smooth(z,-.025,.111);
   Y+=.008*pitch*smooth(y,.001,.041);
   if(ring>=120&&ring<192)Y-=(.010+.014*arch)*smooth(y,.024,.079);
   if(ring>=252)Y+=.003*arch
  }
  if(flesh&&ring>=flesh&&ring<flesh+60){
   const t=smooth(Math.floor((ring-flesh)/12),0,3);
   p[i]=sign*(.12+.04*Z+W*(.981-.42*t));
   p[i+1]=Y*(1-.35*t);
   p[i+2]=Z*(1-.41*t)+.012*t;
   if(row.sku==='N031'){uv[i/3*2]=6/raw.img.width;uv[i/3*2+1]=6/raw.img.height}
   continue
  }
  // Draw the ankle lining well inside the shaft and tuck its upper
  // surface down along the grain. The calf can roll inside the opening.
  const edge=boot?.072:cut==='lightup'?.064:.057;
  const dip=smooth(Y,edge,edge+.042)*(1-smooth(Math.hypot(W/.039,Z/.057),.68,1.04));
  Y-=.033*dip;
  p[i]=sign*(.120+.04*Z+W);
  p[i+1]=Math.max(.0002,Y);
  p[i+2]=Z
 }
 const [indices,shade]=turn158(p,uv,motion,raw,source,far,cut);
 const {g,points}=assemble(p,uv,indices,motion);
 if(shade)g.setAttribute('turn158',new T.Float32BufferAttribute(shade,1));
 const tex=new T.Texture(raw.img);
 tex.flipY=false;
 if(row.printed158)tex.anisotropy=4;
 else{tex.minFilter=T.LinearFilter;tex.generateMipmaps=false}
 tex.needsUpdate=true;
 return {g,points,tex,item34:{sku:row.sku,slot:'shoes',cut,name:row.name},users:0,finish:mat=>finish158(mat,!!shade)}
}
function finish158(mat,turned){
 const key=mat.customProgramCacheKey(),base=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>key+'/leather158/'+Number(turned);
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  if(turned){
   shader.vertexShader='attribute float turn158;varying float binding158;\n'+shader.vertexShader.replace('tailorRest=position;','tailorRest=position;binding158=turn158;');
   shader.fragmentShader='varying float binding158;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n diffuseColor.rgb*=binding158;')
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   {
    vec3 q=rest34*1000.;
    float h=q.y,z=q.z,x=abs(abs(q.x)-120.-.04*z);
    float f=max(.12,max(fwidth(h),fwidth(z)));
    float welt=abs(h-18.-7.*smoothstep(124.,181.,z));
    float heel=abs(z+26.-.16*h);
    float facing=abs(z+.91*h-132.);
    float seam=min(heel,min(facing,welt));
    float leather=1.-smoothstep(.2,.7,abs(dye.a-1.));
    float light=smoothstep(.24,.76,cos(z*1.49+h*.89+x*1.75));
    float stitch=light*(1.-smoothstep(.55,1.68,abs(seam-3.1)));
    float edge=1.-smoothstep(.4,2.1,seam);
    float grain=sin(q.x*2.34+z)*cos(h*2.37+z*.91)*.057;
    float close=1.-smoothstep(.52,3.6,f);
    float sole=(1.-smoothstep(5.,12.,h))*smoothstep(.30,.89,cos(.92*z+.32*x));
    diffuseColor.rgb*=1.+close*(leather*(grain-.32*edge+.38*stitch)-.36*sole);
    roughnessFactor=mix(roughnessFactor,.58+.08*edge,leather);
   }`)
 }
}
// One atlas and one draw call for both the bare instep and printed
// straps. Keep skin in its own column, independent of any Vault dye.
export function openInk158(g,swatch,row,female,far){
 const art=shoeInk({pos:[],nrm:[],uv:[],idx:[],skin:true},row.name,!far);
 const img=document.createElement('canvas'),w=art.img.width;
 img.width=w*2;img.height=w;
 const c=img.getContext('2d');c.imageSmoothingEnabled=false;
 c.drawImage(swatch,0,0,w,w);c.drawImage(art.img,w,0,w,w);
 const {uv,position:p}=g.attributes;
 for(let i=0;i<p.count;i++){
  const x=uv.getX(i);
  if(x>.17&&x<.33){uv.setX(i,x*.5);continue}
  uv.setXY(i,.5+.5*clamp((p.getZ(i)+.10)*816,1,254)/256,clamp(228-p.getY(i)*1300,1,228)/256)
 }
 if(art.pos.length){
  const n=p.count,extra=art.pos.length/3;
  for(const [key,k] of [['position',3],['uv',2],['ids',4],['weights',4],['motion516',4]]){
   const v=new Float32Array((n+extra)*k);
   if(g.attributes[key])v.set(g.attributes[key].array);
   g.setAttribute(key,new T.BufferAttribute(v,k))
  }
  const a=g.attributes;
  for(let i=0;i<extra;i++){
   const j=n+i,s=Math.sign(art.pos[3*i]),x=Math.abs(art.pos[3*i])-.112;
   const z=art.pos[3*i+2]*(row.sku==='N073'?.95:.86),y=art.pos[3*i+1]*(row.sku==='N073'?.85:.67);
   const t=smooth(z,.049,.155);
   a.position.setXYZ(j,s*(.12+.04*z+x*(female?.76:.82)),y,z);
   a.uv.setXY(j,.5+art.uv[2*i]*.5,art.uv[2*i+1]);
   a.ids.setXYZW(j,+(s<0),2+(s<0),0,0);a.weights.setXYZW(j,1-t,t,0,0);
   if(art.motion516)a.motion516.setXYZW(j,art.motion516[4*i],s*.12+(art.motion516[4*i+1]-s*.112)*.81,art.motion516[4*i+2]*.67,art.motion516[4*i+3]*.86)
  }
  g.setIndex([...g.index.array,...Array.from(art.idx,i=>i+n)]);
  g.deleteAttribute('normal');g.computeVertexNormals()
 }
 return img
}
