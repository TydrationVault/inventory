// Fit the original Vault loads to the same webbing, clips and back contact
// samples as the current inventory. Measurements describe the carrying
// panel, never the width of an ornament, wing tip or moving part.
const loads=new Map([
 ['Day Trip Sack',               ['N001',221,251,'#b86947']],
 ['Prize Counter Pack',          ['N138',244,298,'#204071']],
 ['Captain’s Paper Fleet',       ['N147',188,159,'#538bb6']],
 ['Jumbo Juice Box',             ['P001',240,310,'#a8197d']],
 ['Midnight Courier Pack',       ['P004',174,205,'#112947']],
 ['Last Ride of the Night',      ['P074',200,239,'#241262']],
 ['Cathedral of the Deep',       ['P121',171,281,'#260c56']],
 ['Interdimensional Snack Machine',['P122',224,329,'#3c115f']],
 ['Phoenix Wings',               ['P134',196,245,'#a53418']]
]);
export const isLegacyPack158=name=>loads.has(name);

// Keep the original animation channel in the artist's local coordinates.
// Skinning the load itself would shear its moving hardware as shoulders turn.
const action=`
uniform vec4 step158;
attribute vec4 motion516;
vec3 cargo158(vec3 p){
 float k=motion516.x;
 if(k<.5)return p;
 float t=step158.x,run=step158.y,phase=1.7*t+.6*run;
 vec3 a=motion516.yzw,v=p-a;
 if(k<1.5){
  float c=cos(phase),s=sin(phase);
  v.xy=mat2(c,-s,s,c)*v.xy;
 }else if(k<3.5)v.x+=a.x*sin(1.9*t+run*sin(t*6.283));
 else if(k<7.5)v.y*=.95+.05*sin(phase+a.x*16.)+run*.12;
 else if(k<10.5)v.y+=.02*sin(2.*t)+run*.016;
 else if(k<12.5){
  float r=.68+.43*step158.z+.18*run;
  v.x*=r;
  // Keep the coral's roots on the panel while the reef opens.
  v.z=(v.z+.261)*r-.261;
 }else if(k<13.5)v.y-=.073*fract(.61*t);
 return v+a;
}
`;
const trim=`
uniform vec4 step158;
uniform vec3 dye158;
varying vec3 rest158;
`;
const pigment=`
vec3 ink158=texture2D(map,vMapUv).rgb;
if(dye158.x>=0.){
 float y=dot(ink158,vec3(.26,.59,.15));
 float hi=smoothstep(.54,.96,max(ink158.r,max(ink158.g,ink158.b)));
 ink158=mix(dye158*(.73+.58*y)+.042*y,ink158,.72*hi);
}
vec2 thread158=(rest158.xy+rest158.z*vec2(.77,.26))*3450.;
float fiber158=1.-smoothstep(.85,2.7,max(fwidth(thread158.x),fwidth(thread158.y)));
diffuseColor.rgb*=pow(clamp(ink158,0.,1.),vec3(2.2))*(1.+.042*fiber158*sin(thread158.x)*cos(thread158.y));
`;
const enamel=`
if(step158.w>0.){
 float t=step158.x+.62*step158.y*(1.6+step158.w);
 float level=step158.w;
 float edge=pow(clamp(1.-abs(normal.z),0.,1.),3.);
 float pulse=.5+.5*sin((vMapUv.x+.62*vMapUv.y)*19.-t*3.);
 float flash=.5+.5*cos(vMapUv.y*71.+vMapUv.x*23.-t*4.);
 float glint=pow(flash,8.)*smoothstep(.70,.99,pulse);
 float strength=smoothstep(.55,.96,max(ink158.r,max(ink158.g,ink158.b)));
 vec3 halo=mix(diffuseColor.rgb,vec3(1.),.19);
 vec3 pearl=.035*(.5+.5*cos(t+vec3(.0,2.1,4.2)+vMapUv.x*8.));
 totalEmissiveRadiance+=halo*strength*(.12+.18*pulse+.29*glint+.24*step158.z)*(.7+.23*level)
  +(pearl+halo*(.24+.12*pulse))*edge*(.5+.19*level);
}
`;

function attach(T,host,A,sku,name,dye){
 const wing=sku==='P134';
 // sew516 starts every pack with four static strap runs of twelve
 // vertices each. Replace only those old rig straps with the fitted
 // harness. Phoenix is a single GLB and keeps every feather.
 const first=wing?0:48;
 const g=new T.BufferGeometry();
 const attr=(key,values,n)=>g.setAttribute(key,new T.BufferAttribute(values.subarray(first*n),n));
 attr('position',A.pos,3);attr('normal',A.nrm,3);attr('uv',A.uv,2);
 const moving=!!A.motion516;
 if(moving)attr('motion516',A.motion516,4);
 const indices=first?A.idx.filter(n=>n>=first).map(n=>n-first):A.idx;
 g.setIndex(new T.BufferAttribute(indices,1));
 const map=new T.Texture(A.img);map.flipY=false;map.anisotropy=4;map.needsUpdate=true;
 const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:wing?.58:.78,metalness:wing?.15:.025});
 mat.addEventListener('dispose',()=>map.dispose());
 const code=Number(sku.slice(1)),premium=sku.startsWith('P');
 const level=premium?(code>=121?3:code>=73?2:1):code>=147?1.2:code>=138?.65:0;
 const step=new Float32Array([0,0,0,level]);
 const ink=new Float32Array(dye?dye.slice(1).match(/../g).map(c=>parseInt(c,16)/255):[-1,-1,-1]);
 mat.customProgramCacheKey=()=>moving?'vault-pack-move158':'vault-pack158';
 mat.onBeforeCompile=s=>{
  s.uniforms.step158={value:step};s.uniforms.dye158={value:ink};
  s.vertexShader='varying vec3 rest158;\n'+(moving?action:'')+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nrest158=position;'+(moving?'transformed=cargo158(position);':''));
  s.fragmentShader=trim+s.fragmentShader.replace('#include <map_fragment>',pigment)
    .replace('#include <emissivemap_fragment>',enamel)
 };
 const model=new T.Mesh(g,mat);model.name=name+' / Vault';model.userData.sku=sku;
 model.position.set(0,wing?.086:.052,wing?.137:.191);
 model.castShadow=host.castShadow;model.receiveShadow=host.receiveShadow;host.add(model);
 const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(calm||!moving&&!level)return;
 return (time,speed,pose)=>{
  step[0]=time+(code+(premium?0:150))*.041;
  step[1]=Math.max(0,Math.min(1,speed/5.3125));
  step[2]=pose?.startsWith('jump')?1:0
 }
}
// Distant webbing uses a rigid spine mount. Keep the two ventilated
// contact pads on that path too. Their profile follows the shoulder
// blades down to a narrower lumbar tip with an open spinal channel.
function carryPads(b,{w,h,d},female,hood){
 const depth=(female?.067:.054)-(hood?.012:0);
 const profile=[
  [-.36,0,0,.169],[-.346,.062,.44,.170],[-.316,.095,.78,.173],
  [-.26,.116,.96,.180],[-.16,.12,1,.188],[-.05,.108,.93,.19],
  [.04,.108,.94,.194],[.16,.124,1,.204],[.24,.115,.98,.211],
  [.306,.103,.86,.215],[.335,.075,.53,.218],[.351,0,0,.217]
 ];
 for(const side of [-1,1]){
  const rows=profile.map(([y,r,s,x])=>[h*y,w*r,(depth+.008)*s*.5,side*w*x,d*.5+depth*.43]);
  b.bands(rows,(j,i)=>i===3||i===9?0x2394654:0x21d2831,12,.62)
 }
}

export async function legacyPack158({far,body,man,profile,signal},name){
 const design=loads.get(name);
 if(!design)return null;
 const [sku,w,h,color]=design;
 const {gearArt158}=await import('../wardrobe.js');
 signal?.throwIfAborted();
 const A=await gearArt158('back',name,!far,signal);
 signal?.throwIfAborted();
 const ink=sku.startsWith('P')&&profile?.vaultDyes21?.[sku];
 const dye=typeof ink==='string'&&/^#[a-f0-9]{6}$/i.test(ink)?ink:null;
 return {sku,name,color:dye||color,slot:'back',custom35:true,cut:'canvas',fabric34:'webbing',
  cargoSize:[w*.001,h*.001,.105],
  craft(b,bag,colors,shape,distant){
   if(distant)carryPads(b,shape,body==='female',man.children.some(o=>o.userData.hoodDown));
   return {bind:(T,host)=>attach(T,host,A,sku,name,dye)}
  }
 }
}
