// Room-only detail pass. All mounts are relative to the same local axes
// as the room's collision boxes, table displays and authenticated models.
import * as T from './three.js?v=18a1fb25';
import {vaultLock} from './coast-vault.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
import {coastInk,weather} from './coast-finish.js';
import {furniture} from './interiors5164.js?v=0728212e06';

const tau=2*Math.PI,both=[-1,1],cream='fabric:#fff0d2',coral='fabric:#ec7655',
 teal='fabric:#18889a',ocean='fabric:#134565',pistachio='fabric:#95d3bd',
 wood='wood:#955332',oak='wood:#df9d58',ink='paint:#17344a',white='paint:#fff3d8',
 aqua='paint:#2b9294',brass='metal:#efad54',silver='metal:#cbd8da',
 black='rubber:#202634',shine='glow:#fff0a3',glass='glass:#2c515c';
const swatches=new Map();
for(const [tile,colors] of [
 ['metal',[0xe59b38,0xffda7c,0xe6a841,0x638598,0x5a7282,0x384553,0xb3baba]],
 ['fabric',[0xe97957,0xf1dbb7,0x7fccc0]],
 ['glow',[0xfff5c4,0xffedaa,0xffefbd]],
 ['leaf',[0x51a585,0x267d67]]
])for(const c of colors)swatches.set(c,tile);
export function roomFinish(color,id){
 return swatches.get(color)||([,,, 'wood','stone','wood','wood','glass','paint','fabric'][id]||'paint')
}
// Carry height, roughness and metalness underneath the imported villa art.
// Its own UVs, optional streamed pigment and the paint swatches stay intact.
export function roomSurface(geo,coords,finishes){
 const {material,tiles}=avatarFinish(),mat=material.clone(),size=coords.length/3;
 const uv=new Uint16Array(size*2);
 for(let i=0;i<size;i++){
  const [u,v,w,h]=tiles.get(finishes[i]);
  const a=coords[3*i],b=coords[3*i+1];
  uv[2*i]=Math.round(65535*(u+w*(.5+.48*Math.sin(a*3.54+b*.28))));
  uv[2*i+1]=Math.round(65535*(v+h*(.5+.48*Math.sin(b*4.81+a*.21))))
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2,true));geo.computeVertexNormals();
 mat.userData.coastShared=true;mat.emissiveIntensity=.86;mat.bumpScale=.005;
 return mat
}
export function roomInk(tex,finish='paint',options={}){
 const mat=coastInk(tex,{roughness:.84,bumpScale:.002,emissiveIntensity:.12,...options});
 const [u,v,w,h]=avatarFinish().tiles.get(finish);
 mat.roughnessMap.offset.set(u,v);mat.roughnessMap.repeat.set(w,h);
 return mat
}
// Leave skinned wardrobe pieces and their animated custom shaders intact.
export function collectible(root,kind='paint'){
 weather(root,kind);
 root.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial)o.material.emissiveIntensity=.19});
 return root
}
export function freeRoom(root){
 const seen=new Set();
 root.traverse(m=>{
  if(!m.isMesh)return;
  if(m.isInstancedMesh)m.dispose();
  seen.add(m.geometry);
  const art=m.material;
  if(!art.userData.coastShared&&art.map)seen.add(art.map);
  if(art.uniforms?.map?.value?.isTexture)seen.add(art.uniforms.map.value);
  seen.add(art)
 });
 for(const resource of seen)resource.dispose()
}

// Layered profiles give each upholstered piece a rolled top edge, welt,
// rounded ends and an inset base, including the underside seen on stairs.
function cushion(b,x,y,z,w,h,d,r,fabric,piping){
 r=Math.min(w*.47,d*.47,r);
 const round=Math.min(h*.29,r*.76);
 const ring=(Y,inset)=>{
  const p=[];
  for(let corner=0;corner<4;corner++)for(let i=0;i<=3;i++){
   const a=(corner+i/3)*tau/4;
   p.push([x+(corner===0||corner===3?1:-1)*(w*.5-r)+(r-inset)*Math.cos(a),Y,
    z+(corner<2?1:-1)*(d*.5-r)+(r-inset)*Math.sin(a)])
  }
  return p
 };
 const lo=y-h*.5,hi=y+h*.5,top=[x,hi+.006,z],bottom=[x,lo,z];
 let prior=ring(lo,round);
 for(let i=0;i<16;i++)b.tri(bottom,prior[i],prior[(i+1)%16],fabric);
 for(const [Y,inset,color] of [[lo+round,0,fabric],[hi-round,0,fabric],
  [hi-.56*round,-.003,piping],[hi,round,fabric]]){
  const next=ring(Y,inset);
  for(let i=0;i<16;i++){
   const j=(i+1)%16;b.quad(prior[i],next[i],next[j],prior[j],color)
  }
  prior=next
 }
 for(let i=0;i<16;i++)b.tri(top,prior[(i+1)%16],prior[i],fabric)
}
function bolster(b,x,y,z,size,color){
 cushion(b,x,y,z,size,size*.9,.175,.084,color,cream);
 for(const side of both){
  b.box(x+side*size*.32,y,z+.09,.022,size*.8,.006,cream);
  b.box(x+side*size*.23,y,z+.091,.009,size*.8,.006,cream)
 }
 b.ball(x,y,z+.096,.027,.027,.012,cream,8)
}
function lamp(b,r=.24,h=.28){
 // Pleated tapered liner. Amber bulb is emissive, without an extra light.
 const n=28,p=(i,t)=>{
  const angle=i*tau/n,a=r*(1-.54*t)*(i%2?.91:1);
  return [a*Math.cos(angle),t*h,a*Math.sin(angle)]
 };
 for(let i=0;i<n;i++)b.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),i%2?cream:'fabric:#efbc7d');
 for(const k of [0,1])b.torus(0,k*h,0,r*(1-.54*k)*.958,.009,brass,tau*.25,0,0,18);
 b.tube(0,.009,0,0,.016,0,r*.884,r*.884,shine,18);
 b.ball(0,.03,0,r*.43,r*.32,r*.43,shine,10);
 b.tube(0,h,0,0,h+.052,0,r*.247,r*.223,brass,10)
}
function kettle(b,x,y,z,size=1){
 const point=(angle,r)=>[x+Math.cos(angle)*r*size,y+(.132+Math.sin(angle)*r)*size,z];
 b.tube(x,y,z,x,y+.022*size,z,.097*size,.097*size,black,14);
 b.ball(x,y+.098*size,z,.123*size,.105*size,.123*size,aqua,14);
 b.tube(x,y+.175*size,z,x,y+.203*size,z,.083*size,.049*size,brass,14);
 b.ball(x,y+.211*size,z,.03*size,.023*size,.03*size,ink,8);
 b.tube(x-.079*size,y+.074*size,z,x-.184*size,y+.186*size,z,.055*size,.027*size,silver,9);
 for(let i=0;i<10;i++)b.tube(...point(i*tau/20,.147),...point((i+1)*tau/20,.147),.013*size,.013*size,black,6)
}
function books(b,x,y,z){
 for(let i=0;i<3;i++){
  const d=.179-i*.008;
  b.box(x+i*.014,y+.024+i*.05,z,.289,.047,d,[ink,oak,aqua][i]);
  b.box(x+i*.014,y+.024+i*.05,z+d/2,.245,.029,.006,white);
  b.box(x+i*.014-.12,y+.024+i*.05,z+d/2+.004,.007,.038,.005,brass)
 }
}
function cutlery(b,x,y,z){
 b.tube(x,y,z,x,y+.012,z,.091,.144,white,16);
 b.torus(x,y+.016,z,.119,.005,aqua,tau*.25,0,0,16);
 b.tube(x,y+.015,z,x,y+.037,z,.068,.082,white,12);
 for(const side of both){
  b.tube(x+side*.169,y+.011,z+.117,x+side*.169,y+.012,z-.06,.007,.005,silver,6);
  b.box(x+side*.169,y+.011,z-.084,.021,.009,.068,side<0?brass:silver)
 }
}
function bowl(b,x,y,z){
 b.tube(x,y,z,x,y+.083,z,.105,.212,white,16);
 b.torus(x,y+.087,z,.205,.011,aqua,tau*.25);
 for(let i=0;i<6;i++){
  const a=i*tau/5,r=i===5?0:.121;
  const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=y+(i===5?.172:.113);
  b.ball(X,Y,Z,.071,.061,.063,['paint:#ef7030','paint:#ffb432','paint:#afc953'][i%3],8);
  b.tube(X,Y+.043,Z,X+.009,Y+.092,Z,.007,.005,wood,5)
 }
}

// Sample a signed model's actual horizontal surfaces in local coordinates.
// In particular, pillows, trays and seat pads follow different tier heights.
function topAt(faces,x,z,limit=Infinity){
 let h=-Infinity;
 for(const [a,b,c] of faces){
  const dx=b[0]-a[0],dz=b[2]-a[2],ux=c[0]-a[0],uz=c[2]-a[2],d=dx*uz-dz*ux;
  if(Math.abs(d)<1e-8)continue;
  const f=((x-a[0])*uz-(z-a[2])*ux)/d,g=((z-a[2])*dx-(x-a[0])*dz)/d;
  if(f<-.0001||g<-.0001||f+g>1.0001)continue;
  const y=a[1]+(b[1]-a[1])*f+(c[1]-a[1])*g;
  if(y<limit&&y>h)h=y
 }
 return h
}
function upholstery(b,tier,piece,faces){
 const top=(x,z,max)=>topAt(faces,x,z,max);
 const aft=tier===3?ocean:teal;
 if(piece==='sofa'||piece==='terrace'||piece==='lounge'){
  const w=piece==='sofa'?[0,2.8,3.2,3][tier]:2.6;
  const color=piece==='terrace'?cream:piece==='lounge'?pistachio:aft;
  const y=top(0,.139,.72);
  if(y<.19)return;
  const d=(w-.479)/3;
  for(let i=-1;i<=1;i++){
   cushion(b,d*i,y+.017,.113,d-.014,.115,.675,.078,color,cream);
   cushion(b,d*i,y+.207,-.227,d-.021,.398,.174,.084,color,cream);
   for(const s of both)b.ball(d*(i+s*.168),y+.238,-.136,.022,.022,.011,cream,6)
  }
  for(const s of both){
   const end=(w*.5-.123)*s,a=top(end,.051,.91);
   if(a>y+.046)cushion(b,end,a+.011,.051,.191,.083,.711,.067,color,cream);
   bolster(b,s*(w*.5-.522),y+.238,.003,.394,s===1?coral:teal)
  }
 }else if(piece==='bed'){
  const y=top(0,.506,1.06);
  if(y<.145)return;
  cushion(b,0,y+.018,.574,2.065,.113,.757,.099,aft,cream);
  for(const s of both){
   for(let n=0;n<3;n++)b.box(0,y+.085,.574+s*(.273-n*.038),1.934,.006,.021,n===1?coral:cream);
   const p=top(s*.463,-.589,1.06);
   if(p>.156)cushion(b,.463*s,p+.022,-.589,.863,.157,.42,.132,cream,pistachio);
   const q=top(s*.396,-.311,1.17);
   if(q>.152)bolster(b,.396*s,q+.143,-.311,.347,s>0?coral:teal);
   if(tier===1)continue;
   const x=s*1.36,t=top(x,-.834);
   if(t<.14||t>.744)continue;
   if(s<0){books(b,x,t,-.838);continue}
   b.tube(x,t,-.834,x,t+.026,-.834,.109,.107,ink,12);
   b.tube(x,t+.026,-.834,x,t+.174,-.834,.033,.024,brass,10);
   b.tube(x,t+.172,-.834,x,t+.324,-.834,.142,.079,cream,16);
   b.tube(x,t+.163,-.834,x,t+.18,-.834,.143,.143,shine,16)
  }
 }else if(piece==='chair'||piece==='stool'){
  const y=top(0,0,piece==='chair'?.626:.82);
  if(y>.216)cushion(b,0,y+.014,0,.388,.067,.367,.064,piece==='chair'?teal:coral,cream)
 }else if(piece==='dining'){
  const x=tier===3?.728:.476;
  for(const d of both)for(const j of both){
   const h=top(x*d,.236*j);
   if(h>.5&&h<.859)cutlery(b,x*d,h+.004,.236*j)
  }
 }else if(piece==='island'){
  const y=top(.736,0);
  if(y>.5&&y<1.064)bowl(b,.736,y,0)
 }else if(piece==='kitchen'){
  // Leave the original extractor, cooktop and sink intact.
  kettle(b,.756,.916,.105,.82);
  for(const x of [-1.077,-.466,.15,2.009]){
   b.box(x,1.516,.307,.39,.015,.035,shine)
  }
 }else if(piece==='coffee'||piece==='loungeTable'){
  // Center remains clear for its floating collectible.
  const y=top(.36,0);
  if(y>.245&&y<.62){
   const r=piece==='coffee'?.404:.371;
   for(let i=0;i<16;i++){
    const a=i*tau/16;
    b.ball(r*Math.cos(a),y+.005,r*Math.sin(a),.011,.007,.011,brass,6)
   }
  }
 }
}

export function roomDetails(group,tier,pt,angle,face){
 // No second renderer or independent lighting. This room owns the batches
 // it creates, never the shared atlas used by the street and the avatar.
 const kit=coastalKit(group),detail=kit.build('Interiors • crafted fittings');
 const palette=new Map(),sampled=new Set(),fittings=[];
 detail.caster(false);
 const add=(key,x,y,z,draw,s=1)=>detail.repeat(key,...pt(x,y,z),angle(),draw,s);
 let capture=false,faces,scale=1;
 const world=p=>pt(p[0]*scale[0],p[1]*scale[1],p[2]*scale[2]);
 const original=furniture(tier,(x,y,z)=>[x,y,z],(color,a,b,c)=>{
  if(capture)faces.push([a,b,c]);
 face(color,world(a),world(b),world(c))
 });
 return {
  safe(x,y,z){
   const housing=new T.Group();housing.name='In-wall Vault';
   housing.position.set(...pt(x,y,z));housing.rotation.y=angle();
   // Its face is 1.60 m wide. Keep all moving hardware between the
   // steel lining and the front wall plane, including the hub cap.
   housing.scale.set(.51,.51,.125);
   group.add(housing);fittings.push(housing);
   const lock=vaultLock((name,make,parent,x,y,z)=>{
    const b=kit.build(name);b.caster(false);make(b);
    const mesh=b.finish();parent.add(mesh);mesh.position.set(x,y,z);return mesh
   },housing,0);
   return t=>{
    const lift=.5-.5*Math.cos(t*.72);
    lock.wheel.rotation.z=lift*Math.PI*.75;
    lock.retract(lift)
   }
  },
  stairs(x,z){
   for(let j=0;j<21;j++){
    add('OD_Stair_Treads',x+(j+.5)*.28,3.8*(j+1)/21,z,b=>{
     b.box(0,-.025,0,.28,.05,1.1,oak);
     b.box(-.131,-.023,0,.017,.04,1.097,brass);
     b.box(-.082,.001,0,.021,.003,.95,ink)
    })
   }
  },
  gallery(){
   add('Gallery • five illuminated plinths',0,0,0,b=>{
    for(const [y,h,r,R,m] of [
     [.01,.078,.439,.437,ink],[.088,.033,.437,.405,brass],
     [.121,.045,.405,.367,oak],[.166,.033,.366,.354,shine],
     [.199,.62,.346,.316,ink],[.819,.076,.318,.389,oak],
     [.895,.037,.39,.409,brass],[.932,.031,.41,.41,shine],
     [.963,.071,.43,.426,ink],[1.034,.017,.412,.411,brass],
     [1.051,.008,.404,.403,shine],[1.059,.012,.353,.353,aqua]
    ])b.tube(0,y,0,0,y+h,0,r,R,m,32);
    for(let j=0;j<18;j++){
     const c=Math.cos(j*tau/18),s=Math.sin(j*tau/18);
     b.tube(c*.346,.199,s*.346,c*.316,.827,s*.316,.013,.012,brass,6)
    }
    // Rear gooseneck reading light above the rotating collection.
    for(const x of [-.178,.178]){
     b.tube(x,.88,-.343,x,2.313,-.444,.018,.018,brass,8);
     b.tube(x,2.313,-.444,x,2.388,-.016,.018,.018,brass,8)
    }
    b.box(0,2.394,-.016,.564,.061,.201,brass);
    b.box(0,2.354,-.016,.504,.025,.164,shine)
   })
  },
  furnish(key,s=1){
   // The authenticated catalog owns this geometry. A missing or unowned
   // item never causes an alternate model to be granted or installed.
   capture=!sampled.has(key);faces=[];scale=Array.isArray(s)?s:[s,s,s];
   original(key);
   sampled.add(key);
   add('Detail • '+key,0,0,0,b=>upholstery(b,tier,key,faces),s);
   faces=null
  },
  lamp(x,y,z,r,h){
   add('Light • '+r,x,y,z,b=>lamp(b,r,h))
  },
  rug(x,z,w,d){
   add('Textiles • '+w+' × '+d,x,.012,z,b=>{
    for(const side of both){
     b.box(side*(w*.5-.007),-.003,0,.014,.013,d,cream);
     b.box(0,-.003,side*(d*.5-.006),w,.013,.012,cream);
     const n=Math.round(w*11);
     for(let i=0;i<n;i++)b.box((i+.5)*w/n-w*.5,0,side*(d*.5+.028),.045,.006,.066,i%2?cream:pistachio)
    }
   })
  },
  frame(x,y,z,w,h,lit,monitor){
   for(const d of both){
    for(const j of both){
     add('Frame • brass corners',x+d*(w*.5+.079),y+j*(h*.5+.079),z+.118,b=>{
      b.box(0,0,0,.052,.052,.019,brass,0,0,tau/8);
      b.tube(0,0,.008,0,0,.018,.014,.012,white,7)
     })
    }
   }
   if(monitor){
    // Only the permanent seascape doubles as the framed media display.
    // Never draw anything over a player's own artwork or its label.
    add('Bedroom • media console',x,y,z+.131,b=>{
     b.box(0,-h/2-.046,0,w+.099,.073,.048,ink);
     b.box(0,-h/2-.041,.027,.065,.008,.009,shine);
     for(const d of both){
      b.box(d*(w/2+.052),0,0,.073,h+.041,.047,black);
      for(let i=-3;i<=3;i++)b.box(d*(w/2+.052),i*.098,.027,.043,.012,.008,silver)
     }
    })
   }else if(lit)add('Frame • picture light',x,y+h/2+.154,z+.108,b=>{
    b.tube(0,0,-.016,0,.035,.178,.014,.014,brass,7);
    b.tube(-.169,.035,.177,.169,.035,.177,.035,.035,brass,8);
    b.box(0,.005,.174,.294,.021,.054,shine)
   })
  },
  sideboard(){
   add('Sideboard • books',0,.861,.473,b=>{
    books(b,-.176,0,0);
    b.tube(.203,0,0,.203,.146,0,.071,.098,white,14);
    b.tube(.203,.146,0,.203,.22,0,.098,.043,aqua,14);
    b.tube(.203,.22,0,.203,.276,0,.043,.051,brass,12)
   })
  },
  stove(x){
   add('Kitchen • oven',x,0,.787,b=>{
    b.box(0,.432,0,.514,.511,.038,ink);
    b.box(0,.432,.022,.446,.383,.016,glass);
    for(const y of [.317,.416,.509])b.box(0,y,.033,.357,.012,.009,silver);
    for(const i of [-1,0,1])b.tube(i*.126,.71,-.025,i*.126,.71,.016,.035,.034,silver,12);
    b.box(0,.801,.009,.424,.026,.041,brass)
   });
   add('Kitchen • kettle',x-.176,1.061,.412,b=>kettle(b,0,0,0,.92))
  },
  shelf(x,y,z){add('Reading nook • bound volumes',x,y,z,b=>books(b,0,0,0))},
  finish(){
   const g=detail.finish();
   for(const root of [g,...fittings])root.traverse(m=>{
    if(!m.isMesh)return;
    const source=m.material;
    if(!palette.has(source)){
     const mat=source.clone();
     mat.onBeforeCompile=source.onBeforeCompile;
     mat.userData.coastShared=true;mat.emissiveIntensity=1.03;
     palette.set(source,mat)
    }
    m.material=palette.get(source)
   });
   return tone=>{for(const m of palette.values())m.color.copy(tone)}
  }
 }
}
