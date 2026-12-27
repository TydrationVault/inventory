import * as T from './three.js?v=18a1fb25';
import {playerAsset} from './player-asset.js?v=0728212e06';

// All three models share the same 14 source finishes. The separate UV stream
// follows the exact triangle order of villas-5164, so existing sight lines,
// entrances, balcony anchors, room cutaways and animation stay in place.
let surfaces=null,streaming=0;
const waiting=new Map();
const compact=()=>globalThis.navigator?.deviceMemory<=4||globalThis.matchMedia?.('(pointer:coarse)')?.matches;
export async function loadVillaSurfaces(signal){
 if(surfaces)return surfaces;
 streaming++;
 try{return await readSurfaces(signal)}
 finally{
  streaming--;
  if(surfaces||!streaming)for(const [resource,{release,apply}] of waiting){
   release();
   if(surfaces){apply();resource.needsUpdate=true}
  }
 }
}
// The door, camera and pet controls can run immediately, even if the
// finishes are still streaming. Drop pending updates on leave or preview.
function later(resource,apply){
 if(!streaming)return;
 const release=()=>{
  resource.removeEventListener('dispose',release);
  waiting.delete(resource)
 };
 resource.addEventListener('dispose',release);
 waiting.set(resource,{release,apply})
}
async function readSurfaces(signal){
 const asset=await playerAsset('surfaces',new URL('finishes.bin',import.meta.url),signal);
 if(!asset.ok)throw Error('Villa finishes unavailable.');
 const buffer=await new Response(asset.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 signal?.throwIfAborted();
 const view=new DataView(buffer),bytes=new Uint8Array(buffer);
 if(view.getUint32(0,true)!==0x354c4f53)throw Error('Invalid villa finish pack.');
 let at=8+view.getUint32(4,true);
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(8,at)));
 if(spec.parts.length!==3||spec.images.length!==14)throw Error('Incomplete villa materials.');
 const data=spec.parts.map(([n,spans])=>{
  if(n%3||n<1||n>165000)throw Error('Incompatible villa geometry.');
  const ao=bytes.slice(at,at+n),uv=new Float32Array(3*n);at+=n;
  let offset=0;
  for(const [id,count] of spans){
   const end=offset+count;
   if(count%3||end>n||id< -1||id>15)throw Error('Bad material range.');
   for(;offset<end;offset++){
    if(id>=0&&id<14){
     uv[offset*3]=view.getInt16(at,true)/4096;
     uv[offset*3+1]=view.getInt16(at+2,true)/4096;
     at+=4
    }
    uv[offset*3+2]=id
   }
  }
  if(offset!==n)throw Error('Truncated villa materials.');
  return {ao,uv}
 });
 const side=compact()?512:1024,atlas=document.createElement('canvas');atlas.width=atlas.height=4*side;
 const g=atlas.getContext('2d',{alpha:false});
 g.imageSmoothingQuality='high';
 // Draw a wrapped gutter around every tile to keep the mip levels clean.
 const pad=side/128,width=side-2*pad;
 const work=spec.images.map((n,i)=>{const blob=new Blob([bytes.subarray(at,at+n)],{type:'image/webp'});at+=n;return {blob,i}});
 if(at!==bytes.length)throw Error('Incorrect villa atlas length.');
 async function decode(){
  while(work.length){
   signal?.throwIfAborted();
   const {blob,i}=work.pop(),src=URL.createObjectURL(blob);
   try{
    const im=new Image();im.src=src;await im.decode();
    const x=(i%4)*side,y=(i>>2)*side;
    g.save();g.beginPath();g.rect(x,y,side,side);g.clip();
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     g.drawImage(im,x+pad+a*width,y+pad+b*width,width,width)
    }
    g.restore()
   }finally{URL.revokeObjectURL(src)}
  }
 }
 await Promise.all([decode(),decode()]);
 signal?.throwIfAborted();
 if(!surfaces){
  const texture=new T.CanvasTexture(atlas);
  texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;texture.anisotropy=4;
  surfaces={data,texture,refs:0};
  signal?.addEventListener('abort',()=>{
   if(surfaces?.texture===texture&&!surfaces.refs){texture.dispose();surfaces=null}
  },{once:true})
 }
 return surfaces
}
function textured(geometry,material,coords,room=false){
 const current=surfaces;
 if(!current)return;
 geometry.setAttribute('villaTile',new T.BufferAttribute(coords,3));
 // Keep one draw for an entire storey. The shader repeats UVs within each
 // atlas tile. Explicit gradients prevent seams where the coordinates wrap.
 material.onBeforeCompile=shader=>{
  shader.uniforms.villaRoom={value:room};
  shader.uniforms.villaFinish={value:current.texture};
  shader.vertexShader='attribute vec3 villaTile; varying vec3 villaUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n villaUV=villaTile;');
  shader.fragmentShader='uniform bool villaRoom; uniform sampler2D villaFinish; varying vec3 villaUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 tileU=villaUV.xy;
   vec2 tileD=vec2(0.24609375);
   vec2 du=dFdx(tileU)*tileD, dv=dFdy(tileU)*tileD;
   if(villaUV.z>-.5 && villaUV.z<13.5){
    float id=floor(villaUV.z+.5);
    vec2 first=.25*vec2(mod(id,4.),floor(id*.25))+.001953125;
    vec3 sampleRGB=textureGrad(villaFinish,first+fract(tileU)*tileD,du,dv).rgb;
    if(villaRoom){
     if(id==5.) sampleRGB=mix(vec3(.40,.25,.13),sampleRGB,.56);
     if(id==4.) sampleRGB=mix(vec3(.73),sampleRGB,.76);
    }
    diffuseColor.rgb*=sampleRGB;
   }
  `)
 };
 current.refs++;
 function release(){
  material.removeEventListener('dispose',release);
  if(--current.refs===0){
   current.texture.dispose();
   if(surfaces===current)surfaces=null
  }
 }
 material.addEventListener('dispose',release)
}
// The architect's real panels retain the furniture behind them. A shallow
// grazing reflection tracks camera elevation without a second render pass.
function panes(parent,positions,ids,tint=.46){
 if(!ids.length)return;
 const geo=new T.BufferGeometry(),xyz=new Float32Array(ids.length*3);
 for(let i=0;i<ids.length;i++){
  const p=ids[i]*3;
  xyz[i*3]=positions[p];xyz[i*3+1]=positions[p+1];xyz[i*3+2]=positions[p+2]
 }
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.computeVertexNormals();
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tint:{value:tint}},
  vertexShader:`varying vec3 ray; varying vec3 normalWorld;
  void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   ray=w.xyz-cameraPosition; normalWorld=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*w;
  }`,
  fragmentShader:`uniform float tint; varying vec3 ray; varying vec3 normalWorld;
  void main(){
   vec3 dir=normalize(ray),n=normalize(normalWorld);
   vec3 reflected=reflect(dir,n);
   float edge=pow(clamp(1.-abs(dot(dir,n)),0.,1.),3.);
   vec3 sea=mix(vec3(.045,.176,.23),vec3(.134,.34,.427),smoothstep(-.56,.12,reflected.y));
   vec3 sky=mix(vec3(.86,.636,.493),vec3(.33,.572,.745),smoothstep(.04,.65,reflected.y));
   float wave=.88+.12*cos(180.*reflected.y+6.*sin(14.*reflected.x));
   float glow=pow(max(0.,dot(reflected,normalize(vec3(-.52,.135,1.)))),33.);
   vec3 pane=mix(sea,sky,smoothstep(-.05,.22,reflected.y));
   pane+=vec3(1.,.83,.57)*glow*wave*.46;
   gl_FragColor=vec4(pane,tint+.29*edge+.12*glow);
  }`
 });
 const m=new T.Mesh(geo,glass);m.name='Glazed windows';parent.add(m)
}
export function finishFacade(mesh,tier){
 if(!surfaces)return;
 const {ao,uv}=surfaces.data[tier-1],geo=mesh.geometry,c=geo.attributes.color.array;
 if(c.length!==uv.length||c.length!==3*ao.length)return;
 const stone=[],windows=[];
 for(let i=0;i<ao.length;i++){
  const k=3*i,slot=uv[k+2];
  if(slot===14){windows.push(i);continue}
  stone.push(i);
  const light=1.045-.69*ao[i]/31;
  if(slot===15){
   c[k]=1.22;c[k+1]=.764;c[k+2]=.336
  }else if(slot<0){
   for(let j=0;j<3;j++)c[k+j]*=light
  }else{
   c[k]=c[k+1]=c[k+2]=light
  }
 }
 geo.setIndex(stone);
 textured(geo,mesh.material,uv);
 panes(mesh,geo.attributes.position.array,windows)
}
// Rooms and the live rooftop use the villa's own finishes at room scale.
// Wall paint, swatches and furniture highlights multiply the texture.
const materials=new Map();
for(const [key,list] of [
 [3,[0x975434,0x9b643e,0x915e36,0x522b14,0xb37a51]],
 [5,[0xcf945d,0x865033]],
 [4,[0xe8e5db,0xfff4dd]],
 [8,[0xd6d2bf,0xfff5de,0xe9d6b6,0xe4d8c3,0xf2ddc4]],
 [9,[0xdbcfb8,0x414753,0xebe3d1,0x9ed9bd,0xed8ca8,0x59c7bd,0xf0ede5,0xf1dbb7]],
 [6,[0xbfb29e]],
 [7,[0x678388]]
])for(const c of list)materials.set(c,key);
export function roomTile(color){return color===0xffffff?8:materials.get(color)??-1}
const baseline=[
 [1,1,1],[.22,.09,.03],[1,1,1],[.174,.049,.012],[.733,.733,.733],[.4,.25,.13],[.42,.24,.11],
 [.38,.27,.16],[.78,.77,.72],[.308,.19,.11]
];
export function finishRoom(geo,mat,coords){
 if(!coords?.length)return;
 if(!surfaces){
  // The room builder recycles its scratch buffer after this call.
  if(!streaming)return;
  const copy=new Float32Array(coords);
  return later(mat,()=>{
   finishRoom(geo,mat,copy);
   geo.attributes.color.needsUpdate=true
  })
 }
 const rgb=geo.attributes.color.array;
 for(let i=0;i<rgb.length;i+=3){
  const key=coords[i+2];
  if(key<0)continue;
  const neutral=baseline[key];
  for(let j=0;j<3;j++)rgb[i+j]/=neutral[j]
 }
 textured(geo,mat,coords instanceof Float32Array?coords:new Float32Array(coords),true)
}
export function planeFinish(tex,g,key,l,r,a,b,scale,alpha){
 if(!surfaces)return later(tex,()=>planeFinish(tex,g,key,l,r,a,b,scale,alpha));
 const image=surfaces.texture.image,tile=image.width/4,pad=tile/128;
 g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=alpha;
 g.beginPath();g.rect(l,a,r-l,b-a);g.clip();
 for(let z=a;z<b;z+=scale)for(let x=l;x<r;x+=scale)
  g.drawImage(image,(key%4)*tile+pad,(key>>2)*tile+pad,tile-2*pad,tile-2*pad,x,z,scale,scale);
 g.restore()
}
export function finishRoof(mesh){
 if(!surfaces)return;
 const g=mesh.geometry,coords=[],attrs=g.attributes,c=attrs.color.array,p=attrs.position.array,n=attrs.normal.array;
 const swatches=[0xfff5de,0xe9d6b6,0xe4d8c3,0xf2ddc4,0xb37a51].map(hex=>[new T.Color(hex),roomTile(hex)]);
 for(let i=0;i<p.length;i+=3){
  const slot=swatches.find(([v])=>Math.abs(c[i]-v.r)+Math.abs(c[i+1]-v.g)+Math.abs(c[i+2]-v.b)<.001)?.[1]??-1;
  const h=Math.abs(n[i+1])>.7;
  coords.push((!h&&Math.abs(n[i])>.7?p[i+2]:p[i])/1.55,(h?p[i+2]:-p[i+1])/1.55,slot)
 }
 finishRoom(g,mesh.material,coords)
}

// Slim glazed balustrades use the cut model's actual rail dimensions.
// Model them separately from the existing upper metal lip. The metal shoes
// and upright clips stay solid through the glass even in an oblique view.
export function glassGuard(b,parent,left,right,y,front,back){
 const positions=[],ids=[],finish=0x56666b;
 const edge=(x,z,a,c)=>{
  const n=Math.ceil(Math.hypot(x-a,z-c)/1.33),dx=(a-x)/n,dz=(c-z)/n;
  for(let i=0;i<=n;i++){
   const px=x+dx*i,pz=z+dz*i;
   if(dx||(z===front?i>0:i<n)){
    b.box(px,y+.506,pz,.046,1.012,.046,finish);
    b.box(px,y+.074,pz,.093,.149,.093,finish);
    b.box(px,y+.16,pz,.094,.019,.094,0xffc879);
    b.box(px,y+.985,pz,.079,.075,.079,finish)
   }
   if(i===n)break;
   const k=positions.length/3;
   positions.push(px,y+.08,pz,px+dx,y+.08,pz+dz,px+dx,y+1,pz+dz,px,y+1,pz);
   ids.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k,k+3,k+2,k)
  }
  b.box((x+a)*.5,y+.055,(z+c)*.5,Math.abs(a-x)+.065,.089,Math.abs(c-z)+.065,finish)
 };
 edge(left,back,left,front);edge(left,front,right,front);edge(right,front,right,back);
 panes(parent,positions,ids,.255)
}
// The distant terrace and the playable suite are alternate views. Their
// glazing and rail share the same group visibility switch, so no distant
// furniture can appear inside a room or obstruct the player camera.
export function penthouse(b,parent,y){
 const {box,tube}=b,ink=0x263746,oak=0xb37a51,paint=0xf2ddc4;
 const width=7.25,z=-3.06;
 box(0,y+2.09,-11.45,17.1,4.18,5.8,paint);
 for(const side of [-1,1]){
  box(side*7.9,y+2.09,-5.81,1.3,4.18,5.5,paint);
  box(side*width,y+1.98,z,.12,3.96,.13,ink);
  for(let i=0;i<8;i++){
   box(side*(width-.085-i*.109),y+1.992,z-.32-i%2*.042,.131,3.824,.08,i%2?0xd3c6ac:0xe9d6b6)
  }
 }
 box(0,y+4.053,-5.81,14.5,.26,5.52,0xe9d6b6);
 box(0,y+.032,-5.81,14.5,.063,5.52,oak);
 for(const h of [.08,3.097,3.909])box(0,y+h,z,14.5,.078,.13,ink);
 for(let i=-3;i<=3;i++)box(i*width*.25,y+1.98,z,.065,3.875,.12,ink);
 // L-shaped banquette, table, console and pendants behind the glazing.
 box(3.95,y+.268,-5.28,4.36,.391,1.075,0x0f777d);
 box(3.95,y+.791,-5.718,4.36,.714,.225,0x126267);
 for(const x of [2.411,5.577]){
  box(x,y+.72,-5.392,.734,.558,.184,x<4?0xe99a63:0xf7de8c)
 }
 box(4.77,y+.299,-4.362,2.75,.091,.581,0xe9d6b6);
 for(const x of [3.72,5.82])box(x,y+.174,-4.362,.07,.34,.41,ink);
 box(-3.97,y+.552,-5.918,4.45,.993,.864,oak);
 box(-3.97,y+1.074,-5.918,4.61,.076,1.023,0xfff5de);
 for(const x of [-5.59,-3.97,-2.35]){
  tube(x,y+3.985,-5.736,x,y+2.716,-5.736,.018,.018,ink,6);
  tube(x,y+2.724,-5.736,x,y+2.38,-5.736,.08,.326,0xf0b458,12);
  tube(x,y+2.39,-5.736,x,y+2.31,-5.736,.264,.211,0xffecaa,12)
 }
 for(const [x,w,k] of [[-3.97,3.82,0x196971],[2.43,1.64,0x317580],[4.81,1.64,0x5f8390]]){
  box(x,y+2.102,-8.502,w,1.861,.073,oak);
  box(x,y+2.102,-8.458,w-.12,1.742,.025,k)
 }
 panes(parent,[-width,y,z,width,y,z,width,y+3.915,z,-width,y+3.915,z],[0,1,2,0,2,3],.589)
}

// The roof overhang below the terrace shelters a planted service screen,
// kept outside the cutaway so it is still there from the balcony camera.
export function terraceScreen(b,y){
 const {box,tri}=b,steel=0x283846;
 for(const [x,w] of [[-5.6,3.26],[0,7.24],[5.6,3.26]]){
  box(x,y-1.405,-3.185,w,1.778,.095,steel);
  box(x,y-2.224,-2.11,w,.145,1.964,0x7a644e);
  const count=Math.round(w/.189);
  for(let i=0;i<count;i++)box(x+w*((i+.5)/count-.5),y-1.396,-3.051,.118,1.764,.146,0xb37a51);
  box(x,y-1.921,-1.568,w,.492,.936,0xe4d8c3);
  box(x,y-1.696,-1.568,w+.034,.071,.968,0xfff5de);
  box(x,y-1.666,-1.568,w-.116,.026,.817,0x562e19);
  box(x,y-.567,-1.938,w-.207,.066,.128,0xffedbe);
  for(let i=0;i<Math.round(w*2);i++){
   const cx=x-w*.5+.282+i*.48,cz=-1.578+.133*Math.sin(i*12.4),h=.714+.246*Math.sin(i*2.357+x);
   for(let j=0;j<7;j++){
    const a=i*.31+2.399*j,dx=Math.sin(a),dz=Math.cos(a),r=.266+.021*j;
    const pos=(t,wide,dy)=>[cx+t*r*dx-wide*dz,y-1.663+h*dy,cz+t*r*dz+wide*dx];
    const bottom=pos(0,0,0),tip=pos(1,0,.934-.052*j),ridge=pos(.625,0,.932-.066*j);
    for(const side of [-1,1]){
     const edge=pos(.58,side*.087,.753-.066*j),shade=side===1?[0x669746,0x5c994d,0x387c56]:[0x2a673f,0x3e7f37,0x275f40];
     tri(bottom,edge,ridge,shade[j%3]);tri(ridge,edge,tip,shade[j%3])
    }
   }
  }
 }
}
