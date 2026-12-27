// Sail craft use the original local axes. The bow points to -Z and the
// helm sits aft of the mast. Moving a hull never changes a mission anchor.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
import {waveVertex518,roomTime518} from './waves518.js';

const pi=Math.PI,sides=[-1,1],{sin,cos}=Math;
const white='paint:#fff6d9',navy='paint:#173f5c',blue='paint:#197bb0',teal='paint:#159d9f',
 coral='paint:#ed5944',red='paint:#aa3432',gold='metal:#f6bf53',steel='metal:#bdcacf',
 tar='rubber:#243a46',hemp='rope:#edcd92',dark='rope:#304b57',oak='wood:#ae6036',
 teak='wood:#e3a969',pine='wood:#ffd293',canvas='fabric:#fff3d2',amber='fabric:#ffb934',
 ink='fabric:#174a64',aqua='fabric:#2fbdc4',poppy='fabric:#ef493c',lamp='glow:#fff6b2';
const rope=(b,a,c,r=.009,m=hemp,n=5)=>b.tube(...a,...c,r,r,m,n);

// Local craft can be discarded independently when a peer goes ashore.
// Keep the station atlas alive and release each instance buffer with its mesh.
export function launch(b,moving=false){
 const group=b.finish(),shared=avatarFinish().material;
 let paint;
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material===shared)o.material=paint??=shared.clone();
  o.material.userData.coastShared=true;
  if(o.isInstancedMesh)o.geometry.addEventListener('dispose',()=>o.dispose());
  if(moving&&o.castShadow){
   const before=o.onBeforeShadow;
   o.onBeforeShadow=(...args)=>{
    before(...args);
    if(!args[0].shadowMap.autoUpdate)o.geometry.setDrawRange(0,0);
   };
  }
 });
 return group;
}

// Two irregular ribbons on the same wave field and clock as the sea.
// Positions are evaluated in world space, even on a pitching sailboat.
export function ripples(parent,stations,y=0){
 const positions=[],uv=[],indices=[];
 const edge=[...stations.map(([z,w])=>[w,z]),...stations.slice().reverse().map(([z,w])=>[-w,z])];
 const half=(stations[0][0]+stations.at(-1)[0])/2;
 for(let i=0;i<=edge.length;i++){
  const [x,z]=edge[i%edge.length],k=i*2;
  const step=(i%edge.length)/edge.length*2*pi;
  const flare=.56+.074*sin(step*4+.2);
  for(let j=0;j<2;j++){
   const r=j?flare:-.024;
   positions.push(x+Math.sign(x)*r*(.74+.28*Math.abs(sin(step))),y,z+Math.sign(z-half)*r*cos(step)**2);
   uv.push(step,j);
  }
  if(i)indices.push(k-2,k,k-1,k,k+1,k-1);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 const material=avatarFinish().material.clone();
 material.userData.coastShared=true;
 material.vertexColors=false;material.transparent=true;material.depthWrite=false;
 material.forceSinglePass=true;material.fog=true;
 const clock={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms.seaClock=clock;
  shader.vertexShader=waveVertex518+'\nuniform float seaClock;varying vec2 atHull;\n'+shader.vertexShader
   .replace('#include <begin_vertex>',`
    vec3 transformed=position;
    atHull=uv;
   `)
   .replace('#include <project_vertex>',`
    vec4 p=modelMatrix*vec4(transformed,1.);
    p.y=.043+waveHeight518(p.xz,seaClock);
    vec4 mvPosition=viewMatrix*p;
    gl_Position=projectionMatrix*mvPosition;
   `);
  shader.fragmentShader='uniform float seaClock; varying vec2 atHull;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    float u=atHull.x, d=atHull.y;
    float phase=.7*seaClock;
    float fleck=.5+.5*cos(21.*u+phase+2.*sin(13.*u-phase));
    float radial=d+.048*sin(13.*u-phase)+.027*cos(8.*u+phase);
    float line=abs(radial-.23-.056*sin(phase*2.+4.*u));
    float lace=abs(radial-.62-.09*cos(phase+7.*u));
    diffuseColor=vec4(.66,.96,.98,(1.-smoothstep(.016,.115,line))*(.34+.46*fleck)+
      (1.-smoothstep(.012,.081,lace))*.47*fleck);
   `)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=.92;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <normal_fragment_maps>','')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vec3(.022,.042,.053);');
 };
 material.customProgramCacheKey=()=>'coast-hull-ripple';
 const mesh=new T.Mesh(geo,material);
 mesh.name='Waterline • reflected ripples';
 mesh.onBeforeRender=()=>{clock.value=roomTime518()%86400};
 parent.add(mesh);return mesh;
}

// Sections follow the sweep of the original gunwale. The cockpit sole
// sits below the foredeck, with a separate bilge under the waterline.
const stations=[[-2.1,.038],[-1.94,.207],[-1.6,.449],[-1.19,.62],[-.74,.744],[-.33,.798],
 [.12,.824],[.54,.82],[.95,.783],[1.34,.724],[1.681,.636],[1.986,.524],[2.109,.424]];
const rise=z=>.09*Math.max(0,(Math.abs(z)-.43)/1.68)**2;
const sole=z=>z<-.739?1.337:1.032;
function body(b,yacht,paint){
 const tone=[navy,navy,paint,paint,white,yacht?gold:coral,white,tar,oak,teak,white];
 for(const s of sides){
  const ring=([z,w])=>{
   const p=(v,h)=>[s*v*w,h,z],r=rise(z);
   return [p(0,.005),p(.43,.287),p(.677,.658),p(.849,.887),p(.928,1.059+r),
    p(.966,1.132+r),p(.983,1.19+r),p(1,1.247+r),p(1.027,1.288+r),
    p(1.018,1.344+r),p(.898,1.343+r),p(.879,1.024)];
  };
  for(let i=1;i<stations.length;i++){
   const a=ring(stations[i-1]),c=ring(stations[i]);
   for(let j=0;j<tone.length;j++)b.quad(a[j],c[j],c[j+1],a[j+1],tone[j]);
  }
  for(const q of [stations[0],stations.at(-1)]){
   const edge=ring(q);
   for(let i=0;i<9;i++){
    const a=edge[i],c=edge[i+1];
    b.quad([0,a[1],a[2]],a,c,[0,c[1],c[2]],tone[i]);
   }
  }
 }
 // Individually cut teak boards. The gunwale conceals the outer edges.
 for(let i=1;i<stations.length;i++){
  const [a,w]=stations[i-1],[c,W]=stations[i],h=sole((a+c)/2);
  const Y=z=>h+(h>1.3?rise(z):0);
  const steps=3;
  for(let j=0;j<steps;j++){
   const p=(v,s)=>[s*(w+(W-w)*v)*.89,Y(a+(c-a)*v),a+(c-a)*v];
   const u=j/steps,v=(j+1)/steps,d=v-.023;
   b.quad(p(u,-1),p(d,-1),p(d,1),p(u,1),[teak,'wood:#d79455','wood:#edb474'][(i+j)%3]);
   b.quad(p(d,-1),p(v,-1),p(v,1),p(d,1),'wood:#703c29');
  }
 }
 b.quad([-.681,1.018,-.74],[.681,1.018,-.74],[.681,1.348,-.74],[-.681,1.348,-.74],oak);
 b.caster(false);
 // Stainless guard lines turn into the stern rail. Leave the cockpit
 // entrances unroped on both sides of the little day sailor.
 for(const s of sides){
  let last;
  for(const i of [1,3,5,7,9,11]){
   const [z,w]=stations[i],x=w*s*.94,h=1.342+rise(z);
   b.repeat('Guard stanchions',x,h,z,0,q=>{
    q.tube(0,0,0,0,.305,0,.013,.012,steel,6);
    q.tube(0,0,0,0,.05,0,.038,.024,gold,6);
    q.tube(0,.284,0,0,.32,0,.023,.02,steel,5);
   });
   if(last&&(i!==7||yacht)){
    for(const d of [.147,.299])rope(b,[last[0],last[1]+d,last[2]],[x,h+d,z],d>.2?.012:.006,d>.2?steel:hemp);
   }
   if(i===1||i===11)rope(b,[x,h+.299,z],[0,h+.315,i===1?-2.057:2.089],.014,steel);
   last=[x,h,z];
  }
  for(const i of [3,9]){
   const [z,w]=stations[i],x=w*s*.894,h=1.346+rise(z);
   b.tube(x,h,z,x,h+.059,z,.025,.02,steel,6);
   rope(b,[x,h+.054,z-.081],[x,h+.054,z+.081],.016,steel);
  }
  // Padded cockpit benches with a cream welt.
  b.box(.516*s,1.222,.461,.193,.369,1.814,white);
  b.box(.516*s,1.417,.461,.209,.048,1.819,navy);
  b.box(.516*s,1.446,.461,.198,.02,1.791,teal);
 }
 // Keel, counter and transom-mounted rudder.
 b.box(0,.635,2.169,.064,.819,.196,oak);
 b.box(0,1.081,2.133,.086,.587,.092,steel);
 for(const h of [.762,1.196])b.box(0,h,2.145,.111,.053,.189,gold);
}

function helm(b){
 b.box(0,1.269,.981,.546,.476,.306,oak);
 b.box(0,1.529,.981,.77,.092,.46,navy);
 b.box(0,1.584,.981,.738,.045,.439,'fabric:#317a88');
 b.tube(0,1.038,.452,0,1.792,.452,.057,.047,steel);
 b.tube(0,1.79,.401,0,1.79,.551,.052,.059,gold);
 b.torus(0,1.79,.504,.257,.024,oak,0,0,0,20);
 b.torus(0,1.79,.504,.227,.008,gold,0,0,0,20);
 for(let j=0;j<8;j++){
  const a=j*pi/4,x=cos(a),y=sin(a);
  rope(b,[.044*x,1.79+.044*y,.5],[.265*x,1.79+.265*y,.5],.012,gold);
  b.tube(.266*x,1.79+.266*y,.5,.331*x,1.79+.331*y,.5,.014,.021,oak,6);
 }
 for(const s of sides)b.tube(.295*s,1.79,.5,.369*s,1.79,.5,.037,.03,tar);
}

function rig(b,step,yacht){
 const z=-.758;
 b.tube(0,1.338,z,0,7.679,z,.048,.033,oak,9);
 for(const h of [1.38,1.545,step,4.619,6.992,7.541])b.tube(0,h,z,0,h+.073,z,.057,.054,steel);
 b.tube(-.551,4.619,z,.551,4.619,z,.019,.019,steel,6);
 for(const s of sides){
  rope(b,[0,7.492,z],[.539*s,4.638,z],.009,dark);
  rope(b,[.539*s,4.638,z],[.749*s,1.357,-.391],.01,dark);
  rope(b,[0,4.6,z],[s*.73,1.357,-.391],.007,hemp);
  b.tube(s*.523,4.618,z,s*.543,4.618,z,.023,.023,s===1?'paint:#1cc584':coral);
  b.tube(s*.746,1.356,-.39,s*.688,1.668,-.425,.019,.015,steel);
 }
 rope(b,[0,7.439,z],[0,1.45,-2.073],.011,dark);
 rope(b,[.039,7.487,z+.032],[.064,1.468,z+.08],.009,hemp);
 b.tube(0,7.55,z,0,7.663,z,.043,.045,lamp);
 // A tapered wind pennant, with the seam sewn around the mast.
 b.quad([0,7.315,z],[0,7.632,z],[.19,7.599,z+.224],[.198,7.367,z+.224],yacht?poppy:amber);
 b.tri([.19,7.599,z+.224],[.198,7.367,z+.224],[.344,7.531,z+.69],yacht?poppy:amber);
}

// Cloth is cut on a triangular grid. Its belly deepens across the centre
// of the sail and vanishes at the seams. The amber patch is part of this
// same surface, so it cannot float off the leech in profile.
function canvasPanel(b,base,length,peak,jib,patch){
 const bands=[0,.043,.124,.161,.291,.454,.62,.67,.75,.83,.937,1];
 const dye=jib?[ink,aqua,canvas,canvas,canvas,canvas,amber,canvas,poppy,canvas,canvas]:
  [ink,aqua,ink,canvas,canvas,canvas,amber,poppy,ink,canvas,canvas];
 const span=v=>length*(1-v);
 const point=(u,v,offset=0)=>{
  const twist=.114+.078*v,crease=.019*sin(13*u+5*v)+.012*sin(28*u-6*v);
  return [sin(pi*u)*(1-v)*(twist+crease)+offset,base+(peak-base)*v,(jib?-.068:.063)+u*span(v)];
 };
 const columns=jib?4:8;
 for(let i=1;i<bands.length;i++){
  const a=bands[i-1],c=bands[i];
  for(let j=0;j<columns;j++){
   const u=j/columns,v=(j+1)/columns;
   b.quad(point(u,a),point(v,a),point(v,c),point(u,c),dye[i-1]);
  }
  rope(b,point(1,a),point(1,c),.009,hemp,4);
 }
 for(const h of [-1,1]){
  for(const v of [.161,.454,.83]){
   for(let i=0;i<4;i++)b.quad(point(i/4,v,h*.004),point((i+1)/4,v,h*.004),
    point((i+1)/4,v+.004,h*.004),point(i/4,v+.004,h*.004),hemp);
  }
 }
 for(let i=0;i<6;i++)rope(b,point(i/6,0),point((i+1)/6,0),.011,hemp,4);
 if(!patch)return;
 for(const s of sides){
  const at=(x,y,lift=.012)=>{
   const v=.161+(y-.5)*.15,u=(.908+(x-.5)*.79)/span(v);
   return point(u,v,s*lift);
  };
  for(let j=0;j<5;j++)b.quad(at(j/5,0),at((j+1)/5,0),at((j+1)/5,1),at(j/5,1),amber);
  const stitch=(x,y,X,Y)=>b.quad(at(x,y,.021),at(X,Y,.021),at(X+.021,Y+.024,.021),at(x+.021,y+.024,.021),'rope:#703528');
  for(let j=0;j<6;j++){
   const u=.063+j*.15;
   for(const d of [.064,.923]){
    stitch(u,d,u+.082,d);
    stitch(d,u,d,u+.086);
   }
  }
 }
}

function cabin(b){
 // A low doghouse, companionway hatch, coaming and tinted side ports.
 b.box(0,1.4,-.271,1.013,.696,1.002,white);
 b.box(0,1.753,-.255,1.063,.079,1.016,teak);
 b.box(0,1.816,-.164,.463,.042,.643,navy);
 b.box(0,1.842,-.164,.412,.023,.578,'glass:#67b8c9');
 for(const s of sides){
  const x=.514*s;
  for(const z of [-.589,-.273,.043]){
   b.box(x,1.596,z,.024,.158,.264,navy);
   b.box(x+s*.014,1.607,z,.013,.118,.214,'glass:#5587a1');
  }
  const edge=s*.352;
  for(const z of [-.569,.149])rope(b,[edge,1.78,z],[edge,1.851,z],.019,steel);
  rope(b,[edge,1.851,-.569],[edge,1.851,.149],.014,oak);
 }
 b.box(0,1.411,.241,.507,.571,.041,oak);
 b.box(0,1.514,.268,.401,.27,.026,'glass:#3d5e72');
}

function boat(parent,name,x,y,z,yaw,kind){
 const yacht=kind==='yacht',dry=kind==='dry',moving=kind==='moving';
 const step=moving?2.71:yacht?2.279:2.127;
 const b=coastalKit(parent).build(name,x,y,z);
 body(b,yacht,yacht?red:kind==='east'?teal:blue);
 rig(b,step,yacht);
 if(yacht)cabin(b);
 helm(b);
 const swing=moving?.769:yacht?.427:.082;
 const foot=-.758,boom=[sin(swing)*2.367,step,foot+cos(swing)*2.367];
 rope(b,[0,step,foot],boom,.032,oak,8);
 rope(b,[0,7.348,foot],boom,.008,dark);
 if(dry){
  // Before the player repairs Kai's sail, canvas is reefed over the boom.
  for(let j=0;j<6;j++){
   const at=t=>[sin(swing)*t,step+.049,foot+cos(swing)*t];
   const l=.079+j*.36;
   rope(b,at(l),at(l+.351),.068,j%2?canvas:'fabric:#faf9ee',7);
   rope(b,at(l+.35),at(l+.369),.074,dark,7);
  }
 }else{
  // Two rigidly connected cloth panels in their own sail coordinate frame.
  const turn=(s,dx=0)=>{
   const transform=([x,y,z])=>[dx+cos(s)*x+sin(s)*z,y,foot+cos(s)*z-sin(s)*x];
   return {
    quad:(a,c,d,e,m)=>b.quad(transform(a),transform(c),transform(d),transform(e),m),
    tube:(x,y,z,X,Y,Z,...rest)=>b.tube(...transform([x,y,z]),...transform([X,Y,Z]),...rest)
   };
  };
  canvasPanel(turn(swing),step+.061,2.273,7.006,false,moving);
  canvasPanel(turn(-.048),1.857,-1.079,6.798,true,false);
 }
 const ship=launch(b,moving);
 ship.rotation.y=yaw;
 if(yacht)ship.scale.set(2.41,1.835,2.47);
 if(!dry)ripples(ship,stations.map(([z,w])=>[z,w*.856]),moving?.76:.92);
 return ship;
}

export function fleetModels(scene){
 boat(scene,'Eastern sloop',78,-.9,86,3.66319,'east');
 boat(scene,'Western sloop',-28,-.9,101,2.44169,'west');
 boat(scene,'Harbour yacht',-53,-.9,98.89,-2.814,'yacht');
 // Kai's red motor launch still has its original transom and tank rack.
 const redBoat=new T.Group();redBoat.name='Recovery launch • waterline';
 redBoat.position.set(54,0,113);redBoat.rotation.y=-.515;scene.add(redBoat);
 ripples(redBoat,[[-6.87,1.88],[-5.65,2.145],[-3,2.22],[1.02,2.24],[3,2.102],[4.4,1.81],[5.75,1.48],[7.19,.697],[8.03,.059]]);
 const dry=new T.Group();dry.name='Kai’s dinghy';dry.position.set(75,0,61.86);scene.add(dry);
 boat(dry,'Kai’s boat • on the cradle',.101,0,-.211,-.089,'dry');
 return dry;
}

export function sailRepair(parent){
 const mast=coastalKit(parent).build('Kai’s mainsail',75.168,0,60.895);
 mast.caster(false);
 canvasPanel(mast,2.189,2.273,6.947,false,true);
 const sail=launch(mast);
 sail.rotation.y=-.007;
 sail.visible=false;
 return sail;
}

export function sailingModel(craft){
 return boat(craft,'Kai’s boat • under sail',.101,0,-.211,-.089,'moving');
}
