// Shared illuminated showroom. Dimensions are relative to the store centre, in metres.
// The floor and its reflected strip lights share the same fixture positions.
import * as T from './three.js?v=18a1fb25';
const runs=[1.94,3.98],rings=[-34.78,-38.25];
export function showroom26({scene,signal,X,b,paw=false}){
 const ice=paw?'glow:#5bffd4':'glow:#81fbff',milk='glow:#fffdf5',sunset=paw?'glow:#ffb568':'glow:#ff7864';
 const night=paw?'paint:#144355':'paint:#152d47',shell=paw?'paint:#fff0d9':'paint:#edf9ff',brass='metal:#d6ac73';
 const {box,tube,torus}=b;
 for(const side of [-1,1]){
  for(const [i,d] of runs.entries()){
   const x=side*d;
   box(x,4.746,-36.5,.298,.101,14.96,night);
   box(x,4.682,-36.5,.187,.055,14.85,i?ice:milk);
   box(x+side*.225,4.737,-36.5,.025,.083,14.91,brass)
  }
  // Cove lighting above the sales wall, with deep lacquered fascias.
  box(side*4.92,4.468,-36.5,.177,.656,15.55,night);
  box(side*4.808,4.18,-36.5,.071,.071,15.58,ice);
  box(side*4.863,3.955,-36.5,.147,.248,15.55,shell);
  box(side*4.341,2.368,-44.095,.159,4.632,.18,night);
  box(side*4.341,2.368,-43.991,.067,4.553,.044,ice);
  box(side*3.076,3.081,-44.09,.044,1.563,.054,sunset);
  box(side*1.873,.568,-41.867,.035,.89,.055,ice);
  // Luminous fins above the windows carry the shelf colour into the cove.
  for(let i=0;i<11;i++){
   const z=-29.51-i*1.364;
   box(side*4.493,4.669,z,.844,.138,.067,night);
   box(side*4.475,4.59,z,.83,.035,.047,milk)
  }
 }
 // Two suspended halo fixtures over the central aisle.
 for(const z of rings){
  for(const [r,y,glow] of [[1.28,4.29,milk],[.91,4.123,ice]]){
   torus(0,y+.053,z,r,.043,night,Math.PI/2,0,0,56);
   torus(0,y,z,r,.038,glow,Math.PI/2,0,0,56);
   for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3,x=r*Math.sin(a),u=z+r*Math.cos(a);
    tube(x,y+.05,u,x,4.8,u,.009,.009,brass,5)
   }
  }
 }
 box(0,.115,-41.864,3.795,.053,.059,ice);
 box(0,.957,-41.862,3.795,.032,.057,milk);
 box(0,4.709,-36.5,2.643,.084,15.682,shell);
 for(let j=-4;j<=4;j++)box(j*.269,4.652,-36.5,.027,.049,15.691,'paint:#bfd6df');
 porcelain(scene,signal,X,paw)
}

// Keep lit materials local. The coastal kit shares its atlas and instancing
// shader with every building, including the shop on the other side of the wall.
export function displayLight26(group,signal,paw=false,name=paw?'Salty Paws':'City N Surf'){
 for(const child of group.children){
  if(!child.isMesh)continue;
  const src=child.material,mat=src.clone();
  child.material=mat;mat.name=name+' • light coves';
  mat.customProgramCacheKey=()=>child.isInstancedMesh?'cove-26-trim':'cove-26-shell';
  mat.onBeforeCompile=shader=>{
   src.onBeforeCompile(shader);
   shader.vertexShader='varying vec3 local26;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #ifdef USE_INSTANCING
     local26=(instanceMatrix*vec4(transformed,1.)).xyz;
    #else
     local26=transformed;
    #endif
    #include <project_vertex>`);
   shader.fragmentShader='varying vec3 local26;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    // Shelf lighting is local to the front edge of each display bay.
    float x=abs(local26.x),y=local26.y,z=local26.z;
    float inside=smoothstep(28.6,29.,-z)*(1.-smoothstep(4.79,4.84,y));
    float racks=smoothstep(3.68,4.22,x)*smoothstep(29.4,30.,-z)*(1.-smoothstep(42.,42.5,-z));
    float strip=exp(-abs(y-2.392)*3.7)+.58*exp(-abs(y-4.15)*2.9);
    if(local26.x>0. && z>-37.33 && y<1.9)strip+=.52*exp(-abs(fract((y-.488)/.623+.5)-.5)*6.);
    vec3 light=vec3(.215,.259,.267)+racks*strip*vec3(.31,.68,.83);
    light+=max(0.,y-3.65)*vec3(.15,.17,.19);
    float led=smoothstep(.12,.84,texture2D(emissiveMap,vEmissiveMapUv).r);
    totalEmissiveRadiance=diffuseColor.rgb*(inside*light+led*1.42);
   `)
  };
  signal.addEventListener('abort',()=>mat.dispose(),{once:true})
 }
}

function porcelain(scene,signal,X,paw){
 const mat=new T.ShaderMaterial({toneMapped:false,vertexShader:`
  varying vec3 p;
  void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   p=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
  }`,fragmentShader:`
  varying vec3 p;
  const vec3 aqua=${paw?"vec3(.16,.95,.74)":"vec3(.15,.81,.96)"},ivory=vec3(1.,.96,.88);
  float softBand(float d,float r){
   return 1.-smoothstep(0.,r+fwidth(d),abs(d));
  }
  void main(){
   vec2 tile=p.xz-vec2(${X.toFixed(3)},-36.5);
   float x=abs(tile.x),z=abs(tile.y);
   vec3 eye=cameraPosition-p;
   float fresnel=pow(1.-clamp(normalize(eye).y,0.,1.),3.);
   // Analytic planar reflections of fixed lights. No second camera, cube
   // map, per-frame allocations or scene redraw on a phone.
   vec2 slope=-eye.xz/max(eye.y,.075);
   vec2 ceiling=tile+slope*4.64;
   float halo=0.;
   ${rings.map(z=>`{
    vec2 q=tile-vec2(0.,${(z+36.5).toFixed(3)});
    halo+=softBand(length(q+slope*4.28)-1.28,.155)+.78*softBand(length(q+slope*4.11)-.91,.127);
   }`).join('')}
   float span=1.-smoothstep(7.22,7.55,abs(ceiling.y));
   vec3 reflection=ivory*softBand(abs(ceiling.x)-${runs[0]},.27)+aqua*softBand(abs(ceiling.x)-${runs[1]},.25);
   reflection=reflection*span+halo*vec3(.65,.84,.94);
   float plinth=${paw?'length(max(abs(tile-vec2(1.42,1.53))-vec2(.32,2.53),0.))+.41':'length(vec2(x-1.38,abs(tile.y-.015)-1.735))'};
   float edge=max(0.,3.845-x);
   float shade=.38+.62*smoothstep(.42,.91,plinth);
   shade*=.51+.49*smoothstep(0.,.66,edge);
   shade*=.62+.38*smoothstep(0.,.52,length(max(abs(tile-vec2(0.,-5.95))-vec2(1.91,.515),0.)));
   vec2 joint=abs(fract(tile/1.26+.5)-.5)*1.26;
   vec2 gap=1.-smoothstep(vec2(0.),vec2(.004)+fwidth(tile),joint);
   float seam=max(gap.x,gap.y);
   float vein=sin(2.3*tile.x+1.74*tile.y+.78*sin(1.9*tile.y)+.18*sin(tile.x*8.));
   vec3 stone=${paw?"vec3(.642,.571,.481)":"vec3(.434,.533,.606)"}+.022*vein+vec3(.055,.023,.014)*smoothstep(.76,.99,vein);
   // Slim brass inlays and a caustic wash below the continuous shelf edge.
   stone=mix(stone,vec3(.62,.385,.16),softBand(x-2.387,.023)*(1.-smoothstep(4.85,5.,z)));
   vec3 floorColor=stone*shade+aqua*.22*exp(-abs(x-3.74)*4.)*(1.-smoothstep(5.,6.3,z));
   floorColor+=reflection*(.37+.45*fresnel)*shade;
   gl_FragColor=vec4(floorColor*(1.-.22*seam),1.);
   #include <colorspace_fragment>
  }`});
 const tile=new T.Mesh(new T.PlaneGeometry(10.16,15.97),mat);
 tile.name=(paw?'Salty Paws':'City N Surf')+' • polished porcelain';
 tile.rotation.x=-Math.PI/2;tile.position.set(X,.013,-36.5);scene.add(tile);
 signal.addEventListener('abort',()=>{tile.removeFromParent();tile.geometry.dispose();mat.dispose()},{once:true})
}
