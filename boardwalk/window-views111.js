import * as T from './three.js?v=18a1fb25';

// Orthographic captures of the lit displays, divided at the actual rack,
// mannequin, plinth, checkout, wall and ceiling planes. Each face is in
// metres inside the real room, so glass, door leaves, passers-by and other
// buildings all occlude it normally. One static indexed batch per shop.
// axis (front, left/right, ceiling/floor), centre xyz, size wh, atlas xywh.
const layers={
 paws:[
  [1,4.15,1.261,-35.99,12.04,2.521,5,5,518,109],
  [0,0,2.4,-44.09,9.98,4.8,533,5,320,154],
  [2,0,4.49,-36.5,9.94,15.3,5,124,160,245],
  [-1,-4.15,1.261,-32.91,6.26,2.521,175,124,270,109],
  [1,3.98,3.586,-35.99,12.04,2.12,455,169,386,68],
  [1,1.18,1.365,-34.97,5.21,2.73,175,243,214,112],
  [-1,1.66,1.365,-34.97,5.21,2.73,399,247,214,112],
  [-1,-4.86,1.66,-39.43,5.46,3.3,623,247,175,106],
  [1,3.831,1.261,-35.99,12.04,2.521,175,369,289,61],
  [-2,-2.694,0.038,-39.101,4.51,3.94,623,363,127,111],
  [-1,-3.98,3.586,-32.91,6.26,2.12,5,440,201,68],
  [1,4.827,1.261,-35.99,12.04,2.521,216,440,229,48],
  [-1,-3.831,1.261,-32.91,6.26,2.521,455,440,151,61],
  [-2,0.12,0.038,-33.785,4.2,1.78,760,363,118,50],
  [0,-4.31,1.32,-29.08,1.37,2.58,760,423,55,104],
  [0,4.31,1.32,-29.08,1.37,2.58,825,423,55,104],
  [-1,-4.827,1.261,-32.91,6.26,2.521,616,484,119,48],
  [-2,2.705,0.038,-33.142,5.18,1.327,216,498,146,38],
  [0,1.42,1.365,-32.38,0.925,2.73,372,498,43,126],
  [0,-4.415,1.25,-29.81,1.152,2.5,425,511,49,105],
  [0,4.415,1.25,-30,1.152,2.5,484,511,49,105],
  [-2,1.42,2.661,-34.97,5.25,0.933,5,518,126,23],
  [0,-3.27,0.2,-42,1.59,0.39,543,511,39,10],
  [0,-4.415,1.25,-33.3,1.152,2.5,425,511,49,105],
  [0,-4.415,1.25,-36.07,1.152,2.5,425,511,49,105],
  [0,4.415,1.25,-32.92,1.152,2.5,484,511,49,105],
  [0,4.415,1.25,-36.1,1.152,2.5,484,511,49,105],
  [0,4.415,1.25,-38.86,1.152,2.5,484,511,49,105],
  [0,4.415,1.25,-42.04,1.152,2.5,484,511,49,105]
 ],
 city:[
  [1,4.15,1.261,-35.8785,12.417,2.521,5,5,584,119],
  [0,0,2.4,-44.09,9.98,4.8,5,134,320,154],
  [-1,-4.15,1.261,-33.7325,8.125,2.521,335,134,382,119],
  [2,0,4.49,-36.5,9.94,15.3,727,5,160,245],
  [1,3.98,3.586,-35.8785,12.417,2.12,335,263,448,77],
  [0,0,1.233,-42.32,4.15,2.45,5,298,233,138],
  [1,3.831,1.261,-35.8785,12.417,2.521,248,350,373,76],
  [-1,-3.98,3.586,-33.7325,8.125,2.12,248,436,293,77],
  [-1,-3.831,1.261,-33.7325,8.125,2.521,631,350,244,76],
  [-1,-3.34,1.42,-40.4,4.75,2.84,551,436,162,97],
  [1,4.827,1.261,-35.8785,12.417,2.521,5,523,249,51],
  [-1,-4.827,1.261,-33.7325,8.125,2.521,723,436,163,51],
  [0,-4.415,1.25,-29.71,1.152,2.5,723,497,56,120],
  [0,4.415,1.25,-29.71,1.152,2.5,789,497,56,120],
  [0,-4.31,1.32,-29.08,1.37,2.58,264,523,55,104],
  [0,4.31,1.32,-29.08,1.37,2.58,329,523,55,104],
  [0,-4.085,1.415,-38.091,1.808,2.83,394,523,55,85],
  [-1,-3.29,3.61,-40.385,2,2.1,459,523,64,68],
  [0,-4.415,1.25,-30.81,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-31.91,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-33.01,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-34.11,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-35.21,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-36.31,1.152,2.5,723,497,56,120],
  [0,-4.415,1.25,-37.81,1.152,2.5,723,497,56,120],
  [0,4.415,1.25,-31,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-32.29,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-33.58,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-34.87,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-36.16,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-37.45,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-39,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-40.55,1.152,2.5,789,497,56,120],
  [0,4.415,1.25,-42.1,1.152,2.5,789,497,56,120]
 ],
 tech:[
  [-1,-4.843,1.687,-35,10.11,2.345,5,5,546,127],
  [1,4.597,1.687,-35,10.11,2.345,5,142,546,127],
  [0,0,2.39,-44.15,12.44,4.78,5,279,411,158],
  [2,0,4.49,-36.5,12.4,15.3,561,5,199,245],
  [-1,-4.537,1.61,-35,10.17,3.212,426,279,346,110],
  [1,4.237,1.61,-35,10.17,3.212,426,399,346,110],
  [-1,-5.817,1.66,-35,10.17,2.261,5,447,387,86],
  [1,5.817,1.66,-35,10.17,2.261,402,519,387,86],
  [0,5.205,1.611,-29.915,1.967,3.211,799,5,89,145],
  [-1,-6.166,3.891,-36.51,15.13,1.393,5,543,364,34],
  [1,6.166,3.891,-36.51,15.13,1.393,5,587,364,34],
  [0,0,0.98,-41.792,4.66,1.96,379,615,168,71],
  [0,-5.355,1.611,-29.915,1.667,3.211,799,160,76,145],
  [0,5.205,1.611,-34.911,1.967,3.211,799,315,69,113],
  [0,-2.09,1.802,-34.98,1.45,1.465,799,438,82,83],
  [0,2.09,1.802,-34.98,1.45,1.465,799,531,82,83],
  [0,-5.355,1.611,-34.911,1.667,3.211,557,615,59,113],
  [0,-2.09,1.802,-36.294,1.45,1.465,626,615,79,80],
  [2,5.205,2.751,-35,1.9,10.1,715,615,33,172],
  [2,-5.355,2.751,-35,1.6,10.1,758,615,28,172],
  [0,-2.09,0.586,-33.931,1.417,1.14,796,624,74,60],
  [0,2.09,0.586,-33.931,1.417,1.14,5,631,74,60],
  [1,1.409,0.572,-35.52,3.15,1.109,89,631,76,27],
  [-1,-1.409,0.572,-35.52,3.15,1.109,175,631,76,27],
  [1,-2.786,0.574,-35.52,3.15,1.109,261,631,76,27],
  [-1,2.786,0.574,-35.52,3.15,1.109,89,668,76,27],
  [-1,-1.598,4.668,-36.5,15.55,0.199,175,696,249,4],
  [-1,-4.184,4.668,-36.5,15.55,0.199,5,710,249,4],
  [1,1.598,4.668,-36.5,15.55,0.199,264,710,249,4],
  [1,4.184,4.668,-36.5,15.55,0.199,5,724,249,4],
  [-2,-1.13,0.025,-36.5,14.43,0.079,5,738,318,2],
  [-2,1.13,0.025,-36.5,14.43,0.079,333,738,318,2]
 ]
};

function batch(name,image){
 const xyz=[],uv=[],faces=[];
 for(const [axis,x,y,z,w,h,l,t,W,H] of layers[name]){
  const first=xyz.length/3;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const dx=(u-.5)*w,dy=(v-.5)*h;
   if(axis===2)xyz.push(x+dx,y,z+dy);
   else if(axis===-2)xyz.push(x+dy,y,z+dx);
   else xyz.push(x+(axis?0:dx),y+dy,z+axis*dx);
   uv.push((l+u*W)/image.width,1-(t+(1-v)*H)/image.height)
  }
  faces.push(first,first+1,first+2,first,first+2,first+3)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.setIndex(faces);return g
}

// Complementary coverage in screen space. Both versions write depth;
// neither is blended through its own back wall, the glass or a passing rig.
// Keep each existing lighting, textile and product shader intact.
function reveal(material,detail,near){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+(near?'/room111':'/window111');
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.uniforms.detail111=detail;
  shader.fragmentShader='uniform float detail111;\n'+shader.fragmentShader.replace(
   /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/,start=>start+`
    if(detail111 ${near?'<1.':'>0.'}){
     float sample111=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(sample111 ${near?'>=':'<'} detail111)discard;
    }
   `)
 }
}

export function windowView111({scene,signal,m,cam},name,X,half){
 const detail={value:1},dressed=new WeakSet(),corner=new T.Vector3();
 const image=new Image(),view={dress,update};
 let mesh,retry;
 function dress(root){
  root.traverse(o=>{
   const mat=o.material;
   if(!mat||mat.userData?.shared34||dressed.has(mat))return;
   dressed.add(mat);reveal(mat,detail,true)
  })
 }
 const atlas=name==='city'?'./windows-city128.webp':name==='paws'?'./windows-paws138.webp':'./windows-tech111.webp';
 function load(){image.src=new URL(atlas,import.meta.url).href}
 image.decoding='async';
 image.onerror=()=>{if(!signal.aborted)retry=setTimeout(load,10000)};
 image.onload=()=>{
  if(signal.aborted)return;
  const map=new T.Texture(image);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map,alphaTest:.31,toneMapped:false});
  reveal(mat,detail,false);
  mesh=new T.Mesh(batch(name,image),mat);
  mesh.userData.window138=true;mesh.name=name+' • distant displays';mesh.position.x=X;mesh.visible=false;
  scene.add(mesh)
 };
 load();
 signal.addEventListener('abort',()=>{
  clearTimeout(retry);image.onload=image.onerror=null;
  if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()}
 },{once:true});
 function inside(p){
  return Math.abs(p.x-X)<half&&p.z< -28.49&&p.z> -44.5&&(p.y||0)<4.94
 }
 function visible(eye){
  if(eye.z< -28.68)return false;
  if(!cam)return true;
  // A shop can only be seen through its front. No distance cutoff.
  const P=cam.projectionMatrix.elements;
  let left=true,right=true,above=true,below=true,behind=true;
  for(let i=0;i<4;i++){
   corner.set(X+(i&1?1:-1)*(half+.18),i&2?3.98:-.22,-28.44).applyMatrix4(cam.matrixWorldInverse);
   const d=-corner.z+.49;
   left&&=corner.x*P[0]<-d;right&&=corner.x*P[0]>d;
   above&&=corner.y*P[5]>d;below&&=corner.y*P[5]<-d;behind&&=d<0
  }
  return !(behind||left||right||above||below)
 }
 function distance(p){
  return Math.hypot(Math.max(0,Math.abs(p.x-X)-half),p.z+28.5,Math.max(0,Math.abs((p.y||0)-1.9)-2))
 }
 function update(blocked=false){
  const eye=cam?.position||m,within=inside(eye)||inside(m);
  view.visible=within||visible(eye);
  const zoom=Math.max(1,(cam?.projectionMatrix.elements[5]||0)/2);
  const d=within||cam?.userData.telescope518?0:Math.min(distance(m),distance(eye)/zoom);
  const t=Math.min(1,Math.max(0,(14-d)/6));
  view.full=view.visible&&!blocked&&t>0;
  view.warm=view.visible&&!blocked&&d<18;
  view.fallback=view.visible&&!mesh&&!blocked;
  detail.value=mesh?(view.full?t*t*(3-2*t):0):1;
  if(mesh)mesh.visible=view.visible&&detail.value<1
 }
 return view
}
