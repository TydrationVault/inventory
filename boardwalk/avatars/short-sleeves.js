// Use the existing CC0 hm08 surface for limb and clavicle skin.
// Source, credits and licensing are recorded in boardwalk/human5167.txt.
import {anatomy5165} from '../anatomy5165.js';
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const bell=(x,s)=>Math.exp(-(x*x)/(s*s));
// Keep one index per nearby point on a distant arm. Protect tight folds,
// bind-space wrist and throat joins with a finer physical tolerance.
function distant(g,cut,collar=false,openShoulder=false,fold=null){
 const first=1872+(typeof collar==='number'?collar:collar?430:0);
 const p=g.attributes.position,src=g.index.array;
 const set=new Map(),index=[],from=[];
 function slot(i){
  if(!cut){
   // Opposite sides of a moving underarm can be only millimetres
   // apart. Keep these distinct instead of welding the fold shut.
   if(fold?.[i])return -i-1;
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Keep the axilla on the same side of the arm joint. Here a
   // nearby chest and bicep point can travel in opposite directions.
   if(openShoulder&&y>1.165&&Math.abs(x)>.085&&Math.abs(x)<.253){
    const u=g.attributes.skinWeight,j=g.attributes.skinIndex;
    let slot=0;
    for(let q=1;q<4;q++)if(u.getComponent(i,q)>u.getComponent(i,slot))slot=q;
    const bone=j.getComponent(i,slot);
    return (8+bone)*8388608+Math.round(x*101)+128*(Math.round(z*101)+128*Math.round(y*101))
   }
   const scale=y<1.018?102:Math.abs(x)<.093&&y>1.383?114:y<1.09||y>1.172&&Math.abs(x)<.163?56:82;
   return (scale===102?1:scale===114?2:scale===82?4:3)*8388608+Math.round(x*scale)+128*(Math.round(z*scale)+128*Math.round(y*scale))
  }
  // Fold alternate body rows into their neighbours. Keep the original
  // neck, pocket and armhole pitch and both edges of the turned hem.
  if(i<1872){
   const ring=i/48|0,column=i%48;
   const row=[0,0,2,3,4,5,5,7,7,9,9,11,11,13,13,15,15,17,17,19,19,21,21,23,23,25,25,27,27,27,30,30,32,32,34,35,35,37,37][ring];
   return 48*row+column-(column%2&&column!==7&&column!==17&&column!==31&&column!==41?1:0)
  }
  // The camp collar and the flannel's stand precede both sleeves.
  // Preserve those turned edges as well as the separate button strips.
  if(i<first)return i;
  const count=cut==='tank'?38:32,rows=count===38?7:cut==='flannel'?32:17;
  const j=i-first,side=Math.floor(j/(count*rows));
  if(side>1)return i;
  const layer=(j/count|0)%rows;
  const r=rows===32?(layer<26?layer-layer%2:layer):count===38?[0,0,2,2,2,5,6][layer]:[0,0,2,2,4,4,6,6,8,8,10,10,12,12,14,14,16][layer];
  return first+(side*rows+r)*count+j%count-j%2
 }
 const remap=new Int32Array(p.count).fill(-1);
 function map(i){
  if(remap[i]>=0)return remap[i];
  const id=slot(i);
  if(!set.has(id)){set.set(id,from.length);from.push(cut?id:i)}
  return remap[i]=set.get(id)
 }
 for(let i=0;i<src.length;i+=3){
  const a=map(src[i]),b=map(src[i+1]),c=map(src[i+2]);
  if(a!==b&&a!==c&&b!==c)index.push(a,b,c)
 }
 function clone(a){
  const n=a.itemSize,arr=new a.array.constructor(from.length*n);
  for(let i=0;i<from.length;i++)for(let j=0;j<n;j++)arr[i*n+j]=a.array[from[i]*n+j];
  if(!cut&&n===3){
   const count=new Uint16Array(from.length);
   for(let i=0;i<remap.length;i++){
    const k=remap[i];if(k<0||p.getY(i)<1.021||from[k]===i)continue;
    const t=1/(++count[k]+1);for(let q=0;q<3;q++)arr[3*k+q]+=t*(a.array[3*i+q]-arr[3*k+q])
   }
  }
  return new a.constructor(arr,n,a.normalized)
 }
 for(const [name,a]of Object.entries(g.attributes))g.setAttribute(name,clone(a));
 for(const [name,attrs]of Object.entries(g.morphAttributes))g.morphAttributes[name]=attrs.map(clone);
 g.setIndex(index)
}
// The last row of the scan's rib cage can jump almost a full bone
// weight across one edge. Relax just this crease in bind space along
// connected edges. Blend all four matched joint weights with the skin
// so the transition stays smooth when the arm rotates.
const axillaMesh=new WeakMap();
function easeAxilla(a,used,pos,joints,weights,idx,rib,city){
 // hm08 has one topology per rig. The extended torso on City cuts
 // changes the local indexing, so keep a separate stencil for each.
 let variants=axillaMesh.get(a);
 if(!variants)axillaMesh.set(a,variants=new Map());
 let layout=variants.get(city);
 if(!layout){
  const byVertex=new Array(used.size);
  const nodes=[],fold=new Uint8Array(used.size);
  for(const [i,n] of used){
   const y=a.pos[i*3+1],x=Math.abs(a.pos[i*3]);
   if(y>1.225&&y<1.437&&x>.068&&x<.258)fold[n]=1;
   if(y<1.244||y>1.415||x<.086||x>.21||joints[n*4]!==rib)continue;
   const w=soft((x-.086)/.044)*soft((.21-x)/.044)*soft((y-1.244)/.059)*soft((1.415-y)/.067);
   const node={i:n,w,adj:[],v:new Float32Array(7)};
   nodes.push(node);
   byVertex[n]=node
  }
  for(let k=0;k<idx.length;k+=3)for(let j=0;j<3;j++){
   const i=idx[k+j],node=byVertex[i];
   if(!node)continue;
   const n=idx[k+(j+1)%3];
   if(joints[n*4]===rib&&joints[n*4+1]===joints[i*4+1])node.adj.push(n)
  }
  for(const n of nodes)n.w*=.64/Math.max(1,n.adj.length);
  layout={nodes,fold};variants.set(city,layout)
 }
 const {nodes,fold}=layout;
 // Scratch is consumed synchronously before the next scheduling point.
 for(let pass=0;pass<5;pass++){
  for(const {i,adj,v,w} of nodes){
   for(let k=0;k<7;k++){
    const buf=k<3?pos:weights,size=k<3?3:4,start=k<3?k:k-3;
    const base=buf[i*size+start];
    let sum=0;
    for(const n of adj)sum+=buf[n*size+start]-base;
    v[k]=base+w*sum
   }
  }
  for(const {i,v} of nodes){
   for(let j=0;j<3;j++)pos[3*i+j]=v[j];
   for(let j=0;j<4;j++)weights[4*i+j]=v[j+3]
  }
 }
 return fold
}
export async function anchorSkin(T,body,sk,arms,short,far,signal,separate,cityCut=null,pause124){
 const coveredArms=cityCut==='flannel',loose=cityCut==='loose';
 const f=body==='female',tank=short==='tank',crop=short==='croptop'||cityCut==='bikini';
 const waist=crop&&['Hips','Spine02','Spine01','Spine'].map(n=>sk.bones.findIndex(b=>b.name===n));
 const a=await anatomy5165.body({body:f?'fem':'masc'});
 signal?.throwIfAborted?.();
 // Visitors share the existing fitting scheduler. Keep interactive
 // player fittings synchronous and all geometry math in the same order.
 let deadline=0;
 async function resume(){
  await pause124();
  signal?.throwIfAborted?.();
  deadline=performance.now()+3
 }
 if(pause124)await resume();
 const pos=[],color=[],weights=[],joints=[],idx=[],used=new Map();
 const jid=n=>sk.bones.findIndex(b=>b.name===n);
 const join=['Left','Right'].map(side=>[jid(side+'Shoulder'),jid(side+'Arm'),jid(side+'ForeArm'),jid(side+'Hand')]);
 const rib=jid('Spine'),neck=jid('neck');
 const torso=crop&&new Set();
 if(crop)for(let i=0;i<a.idx.length;i+=3){
  if(pause124&&!(i&255)&&performance.now()>=deadline)await resume();
  const zone=a.area[i/3];
  if(zone==='hips'||zone==='torso')for(let j=0;j<3;j++)torso.add(a.idx[i+j])
 }
 const p=new T.Vector3(),u=p.clone(),l=p.clone(),q=p.clone();
 function vertex(i){
  if(used.has(i))return used.get(i);
  const n=pos.length/3;
  used.set(i,n);
  p.fromArray(a.pos,i*3);
  const {x,y,z}=p,ax=Math.abs(x),s=x<0?-1:1;
  if(crop&&torso.has(i)&&(!tank||y<1.233)){
   // Continue the original body surface through the hip line. Match
   // crotch and rib weights to the lower edge of the cotton pattern.
   const h=f?.862+1.046*(y-.970):.903+1.166*(y-.970);
   const u=soft((h-.944)/.206),edge=soft((h-(f?1.011:1.035))/.105);
   const span=f?.765+.109*u-.058*edge:.821+.189*u-.035*edge;
   const depth=f?.675+.176*u-.103*edge:.747+.152*u-.056*edge;
   const front=soft((z+.018)/.100);
   const tuck=f&&separate?.045*(1-soft((h-.955)/.116))*front*(1-soft(ax/.090)):
     cityCut&&separate?.021*soft((1.046-h)/.073)*front:0;
   // Independent waistbands flex upwards at the crotch on a deep
   // squat. Keep several centimetres of overlap, tapering the hidden
   // torso into the waistband instead of extending to the seat.
   const inset=cityCut&&separate?Math.max(0,.957-h):0;
   const fold=soft(inset/.053);
   pos.push(x*span*(1-.11*fold),h+.58*inset,z*depth*(1-.21*fold)-tuck-(f?.022:.042));
   const k=y<1.087?0:y<1.210?1:2;
   const w=soft((y-[1,1.087,1.210][k])/[.088,.123,.135][k]);
   // Stitch the lower back to the same pelvic curve used by the
   // cropped shell. Below a separate waistband both layers must
   // follow the hip as the spine bends forward on a cycle.
   const rear=f?soft((1.118-h)/.168)*soft(-z/.056):0;
   const rise=separate?soft((1.049-h)/.085):0;
   // The exposed abdomen follows the same pelvic seam as the
   // facing when the rider bends at the waist.
   const ride=cityCut&&cityCut!=='bikini'&&separate?soft((1.158-h)/.150)*soft((z+.031)/.128):0;
   const seat=cityCut?Math.max(rear,rise,ride):0;
   joints.push(waist[k],waist[k+1],seat?waist[0]:0,0);
   weights.push((1-w)*(1-seat),w*(1-seat),seat,0);
   const shade=(.6+.39*a.uv[2*i])*(1-.13*soft((y-1.113)/.058)-.045*(1-u));
   color.push(shade,shade,shade);
   return n
  }
  const {arm,lower}=arms[x<0?1:0];
  const [shoulder,upper,elbow,hand]=join[x<0?1:0];
  let armWeight=0;
  for(let r=4*i;r<4*i+4;r++)if(a.jidx[r]>=8&&a.jidx[r]<18)armWeight+=a.wts[r];
  let amount=soft((ax-.087)/.087+(1.424-y)*1.46)*Math.min(1,armWeight*1.2);
  if(tank&&cityCut!=='bikini'&&y>1.253&&y<1.380){
   // The last shared row on the rib cage follows the rotating arm less
   // than the inside of the bicep. Ease only the lower side of the fold.
   const settle=soft((.162-ax)/.018)*soft((1.380-y)/.052)*soft((y-1.253)/.044);
   amount*=1-(cityCut?(f?.75:.62):.28)*settle
  }
  const shoulderW=amount;
  const bicep=soft((ax-.118)*7.4+(1.454-y)*5.0);
  const bend=amount*soft((1.243-y+.10*z)/.136);
  const palm=soft((.995-y)/.058);
  const throat=soft((y-1.464)/.075)*(1-soft((ax-.045)/.038));
  // Taper the hidden end of a bare arm well inside the sleevecap.
  // Both "arms" and "upperArm" include faces above the sleeve hem.
  // Use the same taper and cutoff for both so the hidden edge cannot
  // pierce the rear facing when an arm swings behind the torso.
  const taper=loose?.72*soft((y-1.190)/.070):.72*soft((y-(f?1.234:1.243))/.058);
  const r=(f?.803:.954)*(tank?1:1-taper);
  arm(p,u,r);lower(p,l,r+.03);
  const spine=f?.848+1.036*(y-.970):.886+1.177*(y-.970);
  const fold=soft((1.396-y)/.146);
  q.set(x*(f?.799:1.050)*(1-.19*fold),spine-.017*soft((y-1.410)/.093),
   z*(f?.777:.904)*(1-.35*fold)-(f?.019:.036));
  q.lerp(u.lerp(l,bend),amount);
  const socket=soft((y-1.407)/.102)*(1-soft((ax-.051)/.053));
  q.x*=1-(f?.22:.145)*socket;
  q.z+=((f?.011:.01)-z*(f?.1:.17))*socket;
  q.y-=.018*socket;
  if(!f&&y>1.505){
   const rear=soft((-z-.008)/.048);
   const limit=soft((y-1.532)/.056);
   q.x*=1-.39*limit;
   q.z-=.42*limit*(q.z+.038);
   q.y+=.034*soft((y-1.488)/.057);
   q.z+=.010*rear*soft((y-1.486)/.045)
  }
  if(y>1.343&&y<1.494&&!f){
   const chest=soft((.111-ax)/.05)*soft((z+.031)/.048)*soft((1.486-y)/.062);
   q.z-=chest*(tank?.006:.046)
  }
  if(tank&&y>1.253&&y<1.429){
   const armhole=soft((ax-.060)/.047)*(1-soft((ax-.150)/.055))*soft((y-1.253)/.058)*(1-soft((y-1.34)/.066));
   q.x*=1-.029*armhole;
   q.z-=(q.z+(f?.020:.037))*.13*armhole;
   // Follow the exposed rib cage to the underarm. Do not collapse
   // the front of the chest into the back when turning the binding.
   const rib=soft((y-1.253)/.066)*soft((1.429-y)/.057)*(1-amount);
   q.z+=(cityCut==='bikini'?0:f?.020:.004)*rib*soft((z-.009)/.040);
   q.x+=s*(f?.005:.001)*rib*soft((ax-.069)/.045)
  }
  if(cityCut&&tank){
   // Let the ribcage run through the lower turn of the armhole.
   const side=soft((ax-.068)/.064)*(1-soft((ax-.14)/.038));
   const spread=side*bell(y-1.286,.086)*(1-amount);
   if(cityCut==='bikini')q.x+=s*(f?.019:.022)*spread;
   else{
    // Seat the rib cage just inside the turned facing. The cut of the
    // shorter rig sits closer to the lower fold at both ends of the seam.
    q.x+=s*(f?-.005:.004)*spread;
    q.z-=(q.z+(f?.020:.035))*(f?.18:.06)*spread
   }
  }
  if(tank){
   const cap=soft((y-1.386)/.054)*soft((ax-.041)/.06)*(1-soft((ax-.135)/.058));
   q.y-=cap*(f?.003:.007);
   q.z-=cap*(q.z+(f?.020:.037))*.092;
   // hm08 labels the entire clavicle saddle as neck. Sink only its
   // upper edge under the original portrait, leaving both deltoids
   // connected in posture and in motion.
   const tuck=soft((y-1.457)/.052)*(1-soft((ax-.075)/.046));
   q.x*=1-.48*tuck;
   q.z-=(q.z+(f?.016:.032))*.56*tuck;
   q.y+=soft((y-1.400)/.048)*(1-soft((ax-.050)/.066))*(f?.018:.004);
   // The upper arm and torso have different origins on the stock
   // skeleton. Retarget the shoulder girdle in one continuous frame
   // before transitioning into the natural hanging arm.
   const shoulder=soft((y-1.326)/.101)*soft((ax-.046)/.056)*(1-soft((ax-(f?.147:.166))/.074));
   const ridge=soft((ax-.058)/.047);
   q.x+=(x*(f?.714:.892)-q.x)*shoulder;
   q.y+=(y+(f?-.061:.007)-ridge*(f?.003:.0)-q.y)*shoulder;
   q.z+=(z*(f?.754:.893)-(f?.024:.029)-q.z)*shoulder;
   const tucked=soft((ax-.073)/.051)*(1-amount)*soft(((f?1.279:1.368)-q.y)/.068);
   q.x*=1-tucked*(f?.211:.145);
   q.z-=(q.z+(f?.019:.032))*.140*tucked;
   const neck=soft((y-1.382)/.062)*(1-soft((ax-.048)/.044));
   const rise=soft((y-1.427)/.072);
   const round=(f?.054:.066)-rise*(f?.020:.025);
   const k=round/Math.max(.001,Math.hypot(x,z+.009));
   q.x+=(x*k-q.x)*neck;
   q.z+=((z+.009)*k*(f?.895:.880)-(f?.016:.030)-q.z)*neck;
   q.y+=(y-(f?.110:.009)-q.y)*neck;
   const peak=soft((q.y-(f?1.357:1.415))/.036)*soft((Math.abs(q.x)-(f?.082:.088))/.036);
   q.y-=peak*(f?.008:.009);
   if(f)q.y-=.026*soft((q.y-1.326)/.068)*bell(Math.abs(q.x)-.062,.029)
  }
  if(y<1.062){
   const {wrist,fore}=arms[x<0?1:0];
   const along=q.clone().sub(wrist).dot(fore);
   const center=wrist.clone().addScaledVector(fore,along);
   const fade=soft((along+.086)/.068);
   q.lerp(center,fade*(f?.18:.21)+.48*soft((along+.001)/.028));
   q.x-=s*(f?.010:.005)*fade;
   q.z-=(f?.001:.003)*fade;
   if(!f){
    const radius=q.distanceTo(center);
    const join=.0225-.009*soft((along-.013)/.031);
    if(radius>.001)q.lerp(center,.91*fade*(1-join/radius))
   }
  }
  if(y<1.074){
   joints.push(elbow,hand,0,0);
   weights.push(1-palm,palm,0,0)
  }else if(amount>.999&&bend>0){
   joints.push(upper,elbow,0,0);weights.push(1-bend,bend,0,0)
  }else{
   joints.push(rib,shoulder,upper,neck);
   weights.push((1-shoulderW)*(1-throat),shoulderW*(1-bicep),shoulderW*bicep,throat*(1-shoulderW))
  }
  pos.push(q.x,q.y,q.z);
  const tone=tank?soft((q.y-(f?1.282:1.407))/.069)*(1-soft((Math.abs(q.x)-.034)/.044)):0;
  const shade=Math.min(.995,.61+.39*a.uv[2*i])*(1-.145*tone);
  const warmth=bell(y-1.17,.04)*soft((-z+.018)/.05);
  color.push(shade,shade*(1-.09*warmth),shade*(1-.12*warmth));
  return n
 }
 for(let i=0;i<a.idx.length;i+=3){
  if(pause124&&!(i&255)&&performance.now()>=deadline)await resume();
  const A=a.idx[i],B=a.idx[i+1],C=a.idx[i+2],region=a.area[i/3];
  const y=(a.pos[A*3+1]+a.pos[B*3+1]+a.pos[C*3+1])/3;
  if(crop&&region==='torso'&&y>(separate?.964:.944)&&y<1.228||
     !coveredArms&&(region==='hands'&&y>.930||(region==='arms'||region==='upperArm')&&(tank||y<(loose?1.252:1.278)))||
     tank&&(region==='torso'&&y>(cityCut?1.18:1.252)||region==='neck'&&y<1.526))idx.push(vertex(A),vertex(B),vertex(C))
 }
 if(pause124&&performance.now()>=deadline)await resume();
 const crease=tank&&cityCut!=='bikini'?easeAxilla(a,used,pos,joints,weights,idx,rib,!!cityCut):null;
 if(crease&&pause124&&performance.now()>=deadline)await resume();
 const g=new T.BufferGeometry();
 if(tank)g.userData.open129=true;
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(joints),4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.setIndex(idx);g.computeVertexNormals();
 if(tank)blendClavicle(g,f,true);
 if(!f){
  const {position,normal}=g.attributes;
  const radial=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<position.count;i++){
   if(position.getY(i)>1.165)continue;
   const {wrist,fore}=arms[+(position.getX(i)<0)];
   radial.fromBufferAttribute(position,i).sub(wrist);
   const along=radial.dot(fore);
   if(along<-.045||radial.lengthSq()>.012)continue;
   radial.addScaledVector(fore,-along).normalize();
   n.fromBufferAttribute(normal,i).lerp(radial,.96*soft((along+.045)/.035)).normalize();
   normal.setXYZ(i,n.x,n.y,n.z)
  }
 }
 if(crop&&separate&&cityCut&&cityCut!=='bikini')g.userData.cityWaist=true;
 try{
  if(far){
   if(pause124&&performance.now()>=deadline)await resume();
   distant(g,null,false,tank&&!!cityCut,crease)
  }
  // Keep the garment cut in a separate task from the skin surface.
  if(pause124)await resume()
 }catch(error){g.dispose();throw error}
 return g
}
// The waistband sits higher on linen shorts and denim cutoffs. Follow
// the recessed fly with the hidden skin of the raised midriff. A skirt
// has a shallower pleated back than the independent shorts worn inside.
function tuckWaist(g,man,female){
 const item=man.parent.children.find(o=>o.userData.shorts728)?.userData.item34;
 const high=female&&(item?.shape36==='linen'||item?.shape36==='cutoffs');
 const pleat=!female&&(item?.sku==='bottom/skirt'||item?.sku==='bottom/miniskirt');
 if(!high&&!pleat)return;
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
  if(y<.87||y>1.084||a>.18)continue;
  if(high&&z>0){
   const fly=soft((y-.938)/.064)*soft((1.084-y)/.067)*soft((.090-a)/.076);
   p.setZ(i,z-.053*fly)
  }else if(pleat&&z<-.021){
   const back=soft((1.054-y)/.083)*soft((-.021-z)/.066);
   p.setXYZ(i,x*(1-.149*back),y,z+.054*back)
  }
 }
}
export function bindSkin(T,g,man,female,spec){
 if(g.userData.open129)tuckClavicle(man.geometry,female);
 if(g.userData.cityWaist)tuckWaist(g,man,female);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide});
 const mesh=new T.SkinnedMesh(g,mat);
 mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 mesh.castShadow=man.castShadow;mesh.receiveShadow=man.receiveShadow;
 mesh.name='SleeveSkin';if(g.userData.open129)mesh.userData.open129=true;man.add(mesh);
 function setSkin(s={}){
  mat.color.set(typeof s.skinColor==='string'&&/^#[a-f0-9]{6}$/i.test(s.skinColor)?s.skinColor:female?0xfab794:0xef9d7f)
 }
 setSkin(spec);
 return {mesh,setSkin,dispose(){mesh.removeFromParent();mat.dispose();g.dispose()}}
}
export function farShell(g,short,collar=false){distant(g,short,collar)}
// Stitch together the two upper jeans panels, including a turned edge
// and two rows of topstitching where the cropped hem uncovers the rise.
export function hipPanel(T,man,female,far,jeans){
 const p=[],c=[],id=[],wt=[],idx=[];
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 const cols=far?20:40;
 const rows=female?
 [[8,.795,.695,.625,.41],[7,.826,.801,.733,.90],[6,.853,.788,.733,.91],[5,.876,.779,.754,.91],[4,.893,.764,.765,.89],[3,.897,.758,.760,.65],[3,.899,.774,.770,.96],[2,.915,.777,.772,.92],[1,.926,.788,.792,.94],[0,.929,.813,.812,1],[0,.931,.798,.794,.74],[0,.895,.603,.491,.36]]:
 [[8,.813,.743,.649,.41],[7,.833,.867,.744,.87],[6,.858,.868,.798,.96],[5,.878,.853,.781,.94],[4,.906,.805,.782,.97],[3,.924,.777,.749,.58],[3,.927,.792,.774,.93],[2,.941,.792,.768,.91],[1,.955,.803,.772,.97],[0,.959,.828,.795,1],[0,.96,.813,.76,.59],[0,.926,.62,.516,.38]];
 for(const [r,[k,h,width,depth,shade]] of rows.entries()){
  for(let j=0;j<cols;j++){
   const sign=j*2<cols?1:-1,n=6+Math.min(j,cols-j)*(40/cols);
   const offset=3*(k*32+n);
   const x=-sign*jeans.pos[offset],z=jeans.pos[offset+2];
   const seam=soft((z-.052)/.031)*bell(x-.027,.009);
   const crease=female?.0023*bell(Math.abs(x)-.071,.008):0;
   const fold=bell(h-.857,.043)*(.002*Math.cos(42*x+114*z)+crease);
   const ease=female?1-.078*soft((.857-h)/.048):1;
   p.push(width*ease*x,h-.045*z+.0027*Math.cos(48*x),z*depth*ease+.003*seam+fold-(female?.016:.032));
   const v=shade*(1-.15*seam);
   c.push(v,v,v);id.push(hips,0,0,0);wt.push(1,0,0,0);
   if(r){
    const a=(r-1)*cols+j,b=(r-1)*cols+(j+1)%cols;
    idx.push(a,b,a+cols,a+cols,b,b+cols)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,n] of [['position',p,3],['color',c,3],['skinWeight',wt,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(id),4));
 g.setIndex(idx);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:female?0x141f42:0xffffff,vertexColors:true,roughness:.87,side:T.DoubleSide});
 const denim=!female&&man.material.map;
 const projection=denim?'denim':'twill';
 mat.customProgramCacheKey=()=>'cropRise/'+projection;
 mat.onBeforeCompile=shader=>{
  if(denim)shader.uniforms.stockDenim={value:denim};
  shader.vertexShader='varying vec3 rise;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrise=position;');
  shader.fragmentShader='varying vec3 rise;\n'+(denim?'uniform sampler2D stockDenim;\n':'')+shader.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>',
   'float u=rise.x+.47*rise.z,h=rise.y+.045*rise.z-.0027*cos(48.*rise.x);',
   'float grain=sin(1947.*u+1775.*h)*sin(1520.*h-642.*u);',
   'float maskRise=1.-smoothstep(.0005,.0026,fwidth(h));',
   denim?'vec2 tileRise=1.-abs(2.*fract(vec2(u,h)*vec2(7.,5.))-1.);':'',
   denim?'vec2 centerRise=textureSize(stockDenim,0).x<1000?vec2(.39233,.80609):vec2(.10854,.65456);':'',
   denim?'diffuseColor.rgb*=textureLod(stockDenim,centerRise+.022*(tileRise-.5),.4).rgb*1.09;':'',
   'float highRise='+(female?'.93':'.96')+'-h;',
   'float thread=1.-smoothstep(.0007,.0017,min(abs(highRise-.004),abs(highRise-.027)));',
   'float stitch=thread*(.60+.40*sin(u*1160.));',
   'float fly=(1.-smoothstep(.0007,.0028,abs(rise.x-.026)))*smoothstep(.014,.04,rise.z);',
   'diffuseColor.rgb*=1.-.26*thread-.41*fly+maskRise*(.12*grain+.54*stitch);'
  ].join('\n'))
 };
 const mesh=new T.SkinnedMesh(g,mat);
 mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 mesh.name='Trouser rise';man.add(mesh);
 return {mesh,dispose(){mesh.removeFromParent();g.dispose();mat.dispose()}}
}
// Keep the armcaps, collar and cuffs. Regrade only panel rows below
// the chest and move their weight into the corresponding spine joints.
export function cropPattern(tee,female){
 const pos=tee.pos.slice(),jidx=tee.jidx.slice(),wts=tee.wts.slice();
 for(let i=0;i<35*48;i++){
  const y=pos[3*i+1],b=Math.min(1,(1.248-y)/.261);
  if(y>=1.248)continue;
  const h=y+b*(female?.182:.151);
  pos[3*i]*=1-b*(female?.131:.146);
  pos[3*i+1]=h;
  pos[3*i+2]*=1-b*(female?.188:.174);
  const k=h<1.087?0:h<1.210?1:2;
  const w=soft((h-[1,1.087,1.210][k])/[.088,.123,.135][k]);
  jidx.set([k,k+1,0,0],4*i);wts.set([1-w,w,0,0],4*i)
 }
 return {...tee,pos,jidx,wts}
}
export function dress(T,g,short,female,mat,far,city=false){
 const p=g.attributes.position,cut=g.attributes.cutYard,shade=g.attributes.shade706;
 const seam=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  const y=cut.getY(i),x=p.getX(i),z=p.getZ(i),a=Math.abs(x);
  const band=soft((1.14-y)/.143);
  const cuff=soft((y-1.33)/.135);
  const back=soft((-z-.02)/.054);
  p.setX(i,x*(1+(female?.023:.038)*band));p.setZ(i,z+.065*band*(z+(female?.011:.039)));
  const needle=i<1872?Math.floor(i/48):-1;
  shade.setX(i,.987-.11*bell(y-.999,.005)-.12*bell(y-1.317,.066)*bell(a-(female?.122:.159),.042));
  if(needle>=0&&needle<4)seam[i]=[.97,.8,.33,0][needle];
  if(needle>=35)seam[i]=1;
  if(needle>=29&&needle<33)seam[i]=.25;
  if(needle<0){
   if(short==='tank')seam[i]=1;
   else if(i<2960&&Math.floor((i-1872)%544/32)>9)seam[i]=.69
  }
  if(i<1872){
   const center=1-soft((a-.052)/.065);
   const turn=soft((y-1.370)/.102)*center;
   if(!female){
    p.setY(i,p.getY(i)-.036*turn*back);
    p.setZ(i,p.getZ(i)+turn*(.039*back+.026*(1-back)))
   }
   if(short==='tank'){
    const angle=soft((a-.037)/.050);
    const shape=angle*cuff;
    const socket=bell(y-1.363,.073)*soft((a-.046)/.047);
    p.setX(i,p.getX(i)*(1+(female?.290:.220)*shape)+(x<0?-1:1)*socket*(female?.010:.008));
    p.setY(i,p.getY(i)+(female?.022:-.003)*shape-.002*cuff);
    p.setZ(i,p.getZ(i)+shape*(back?-.005:.009))
   }
  }
 }
 if(short==='tank'){
  if(city)scoop(p,female);
  gradeOpen(p,female);
  easeTank(p,female,city);
  rollBinding(g,female,city,1872,true)
 }
 if(!city)g.computeVertexNormals();
 if(far)return;
 g.setAttribute('binding',new T.BufferAttribute(seam,1));
 const setup=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/cotton/'+short;
 mat.onBeforeCompile=function(shader,r){
  setup.call(this,shader,r);
  shader.vertexShader='attribute float binding;varying float borderKnit;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;borderKnit=binding;');
  shader.fragmentShader='varying float borderKnit;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   {
    vec3 mm=${city?'lay26':'tailorRest'}*1000.;
    float k=mm.x+.49*mm.z;
    float detail=1.-smoothstep(.75,2.6,fwidth(k));
    float cuff=clamp(borderKnit,0.,1.);
    float rib=sin(2.56*k+.11*mm.y);
    float weave=sin(2.86*k+.92*abs(sin(2.5*mm.y)));
    float tack=1.-smoothstep(.09,.32,abs(cuff-.47));
    diffuseColor.rgb*=1.-.13*cuff-.16*tack+detail*(.12*mix(.36*weave,rib,cuff)+tack*(.08+.09*sin(1.77*k)));
    roughnessFactor=mix(roughnessFactor,.88+.025*cuff,.7);
   }
   #include <normal_fragment_maps>
  `)
 }
}

// Soften the top corners of the City's curved armholes before turning
// the rib binding. Pull in the back of the strap and distribute the bend
// along the seam instead of raising a point next to each shoulder.
function rimPoint(sign,j){
 const ring=j<10?4:j<19?j-6:j<29?13:42-j;
 const col=j<10?7+j:j<19?17:j<29?36-j:7;
 return ring*48+(48+sign*col)%48
}
function scoop(p,female){
 // Roll the binding round the collarbone. Grade all four turned
 // edges with the matching shoulder row, not just the visible lip.
 for(let j=0;j<48;j++){
  const t=j*Math.PI/24,c=Math.cos(t),s=Math.sin(t);
  const front=Math.max(0,c),rear=Math.max(0,-c);
  const h=(female?1.401:1.475)-(female?.087:.069)*front*front+.006*rear;
  // Follow the underarm crease down to the side seam without
  // leaving a wide, square corner on the lower armhole rim.
  for(let row=8;row<21;row++){
   const i=row*48+j,turn=bell(row-13,3.45);
   const side=soft((Math.abs(s)-.67)/.24);
   p.setX(i,p.getX(i)*(1-.064*turn*side));
   p.setY(i,p.getY(i)+(female?.018:.020)*turn*side)
  }
  const delta=h-p.getY(j);
  for(const row of [0,1,2,3,4,5,6,35,36,37,38]){
   const i=row*48+j,w=row>=35?1:1-soft(row/7);
   const spread=female?.012:.008;
   p.setX(i,p.getX(i)+w*spread*s);
   p.setY(i,p.getY(i)+w*delta);
   p.setZ(i,p.getZ(i)+w*(.004*front-.009*rear))
  }
 }
}
function bindStraps(p,female,knit=false){
 const smooth=new Float32Array(38*3);
 for(const sign of [1,-1]){
  const rim=Array.from({length:38},(_,j)=>rimPoint(sign,j));
  if(!knit)for(let i=0;i<38;i++){
   const k=rim[i];
   const high=bell(i-5,4);
   p.setY(k,p.getY(k)-(female?.006:.015)*high);
   p.setX(k,p.getX(k)+sign*.012*high)
  }
  for(let n=0;n<(knit?3:4);n++){
   for(let i=0;i<38;i++){
    const a=rim[(i+37)%38]*3,b=rim[i]*3,c=rim[(i+1)%38]*3;
    for(let j=0;j<3;j++)smooth[3*i+j]=p.array[b+j]*.46+.27*(p.array[a+j]+p.array[c+j])
   }
   for(let i=0;i<38;i++)p.setXYZ(rim[i],smooth[3*i],smooth[3*i+1],smooth[3*i+2])
  }
 }
}

// Shape the complete panel before rolling the edge so the visible
// binding and the cloth follow the same curve, even from far away.
function easeTank(p,female,city){
 const armpit=female?(city?1.234:1.216):(city?1.313:1.293);
 for(let i=0;i<1872;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
  if(y<armpit-.145)continue;
  const arm=soft((a-(female?.048:.066))/(female?.054:.066));
  const shoulder=soft((y-(female?1.323:1.396))/.058);
  const back=soft((-z-.007)/.042);
  const front=soft((z+.001)/.050)*bell(y-armpit-.045,.075)*arm;
  const hollow=bell(y-armpit-.064,.049)*arm;
  const side=bell(y-armpit,.068)*arm*(1-back);
  const drop=shoulder*arm*((female?.002:.001)+.003*back);
  p.setXYZ(i,x-Math.sign(x)*((female?(city?.003:.006):.002)*side+(female?.005:.003)*hollow),
   y-drop+shoulder*(1-arm)*(female?.006:.001)+.004*front,
   z-(female?(city?.012:.017):.009)*front+(female?.001:.005)*back*shoulder*arm)
 }
}

// A collar can insert extra rows before the two bound armholes.
// Leave everything following those 532 vertices, including trims, alone.
export function turnArmholes(g,female,city=true,first=1872,softKnit=false){
 // The swim cut has a higher armhole than the underlying tank.
 // Shape the adjacent side panel with it to keep the rear turn clear
 // of the lower deltoid while the arm swings.
 if(softKnit&&!city){
  const p=g.attributes.position;
  for(let r=8;r<19;r++)for(let c=0;c<48;c++){
   const i=48*r+c,u=Math.min(c,48-c),x=p.getX(i);
   const arc=bell(r-13,2.65)*soft((u-6)/4)*soft((19-u)/4);
   p.setX(i,x+Math.sign(x)*(female?.008:.004)*arc);
   p.setY(i,p.getY(i)-(female?.009:.006)*arc)
  }
 }
 rollBinding(g,female,city,first,softKnit)
}
function rollBinding(g,female,city,first,softKnit){
 const {position:p,shade706:shade}=g.attributes;
 if(city||softKnit)bindStraps(p,female,softKnit);
 for(let i=first;i<first+2*266;i++){
  const side=p.getX(i)<0?-1:1,k=(i-first)%266,row=Math.floor(k/38);
  const j=k%38;
  const start=rimPoint(side,j);
  const w=g.attributes.skinWeight,I=g.attributes.skinIndex;
  const x=p.getX(start),y=p.getY(start),z=p.getZ(start);
  const floor=soft((j-11)/5)*soft((36-j)/6);
  const t=[.005,.043,.083,.095,.112,.64,1][row];
  const turn=[.0006,.0021,.0011,-.0004,-.003,-.013,-.022][row];
  const pull=Math.PI/4+2*Math.PI*j/38;
  const ax=side*((female?.136:.182)-.013*floor);
  const ay=(female?1.312:1.383)+Math.sin(pull)*(female?.037:.046)-(city?.036*floor:0);
  const az=(female?-.021:-.028)+Math.cos(pull)*(female?.025:.029);
  if(softKnit){
   // Roll a narrow strip of cotton over the cut edge. Sending the
   // entire inner facing to the centre of the arm filled the opening
   // with a solid triangular panel under the arm.
   const dx=ax-x,dy=ay-y,dz=az-z;
   const r=[.0005,.0018,.0026,.0025,.0017,-.0005,-.003][row]/Math.max(.001,Math.hypot(dx,dy,dz));
   const fold=[.0007,.0012,.0006,-.0006,-.0015,-.0021,-.0024][row];
   p.setXYZ(i,x+r*dx+side*fold,y+r*dy+fold*Math.sin(pull),z+r*dz+fold*Math.cos(pull))
  }else{
   p.setX(i,x+(ax-x)*t+side*turn);
   p.setY(i,y+(ay-y)*t+turn*Math.sin(pull));
   p.setZ(i,z+(az-z)*t+turn*Math.cos(pull));
  }
  I.setXYZW(i,I.getX(start),I.getY(start),I.getZ(start),I.getW(start));
  w.setXYZW(i,w.getX(start),w.getY(start),w.getZ(start),w.getW(start));
  shade.setX(i,[.76,.96,.92,.76,.95,.68,.53][row])
 }
}

// Grade the scoop around the clavicle and shoulder of each bind pose.
// The inner and outer seam curves use the same knots as the cut. A
// fixed radial scale would leave the neckline hovering over the skin.
// Millimetres in the garment's local coordinates, front centre to nape.
const yoke129=[[
 [0,1390,67],[29,1394,65],[54,1407,57],[63,1422,46],[65,1437,31],[66,1449,15],[67,1460,-14],[68,1470,-37],[72,1478,-63],[68,1478,-89],[59,1474,-103],[39,1470,-108],[0,1469,-109]
],[
 [0,1350,98],[41,1355,94],[79,1369,82],[111,1391,61],[128,1418,39],[130,1442,16],[131,1454,-21],[130,1459,-48],[128,1457,-82],[117,1447,-107],[87,1433,-124],[47,1424,-133],[0,1422,-135]
],[
 [0,1304,67],[22,1309,63],[39,1322,58],[46,1341,47],[48,1358,31],[49,1371,13],[49,1380,-10],[50,1386,-31],[52,1389,-55],[53,1386,-74],[42,1378,-86],[25,1374,-91],[0,1373,-93]
],[
 [0,1277,96],[32,1281,93],[60,1292,82],[85,1310,65],[99,1337,43],[101,1362,23],[102,1386,-2],[102,1390,-28],[100,1387,-54],[93,1368,-77],[72,1353,-92],[40,1344,-100],[0,1340,-102]
]];
function gradeOpen(p,female){
 const inner=yoke129[female?2:0],outer=yoke129[female?3:1];
 for(let j=0;j<48;j++){
  const u=Math.min(j,48-j)/2,k=u|0,sign=j>24?-1:1;
  const sample=(row,axis)=>.001*(u===k?row[k][axis]:
    (9*(row[k][axis]+row[k+1][axis])-(row[k-1]||row[k])[axis]-(row[k+2]||row[k+1])[axis])/16);
  const x0=sample(inner,0)*sign,y0=sample(inner,1),z0=sample(inner,2);
  const x1=sample(outer,0)*sign,y1=sample(outer,1),z1=sample(outer,2);
  for(let r=-4;r<5;r++){
   const i=(r<0?r+39:r)*48+j,t=[.23,.08,-.014,-.027,0,.117,.324,.651,1][r+4];
   const depth=[.010,.007,.004,.002,0,-.0008,0,0,0][r+4],angle=j*Math.PI/24;
   const lift=Math.sin(angle)**2;
   p.setXYZ(i,x0+t*(x1-x0)-depth*.33*Math.sin(angle),y0+t*(y1-y0)-depth*lift,
    z0+t*(z1-z0)-depth*Math.cos(angle))
  }
  for(let r=5;r<23;r++){
   const i=r*48+j,x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
   const front=soft((z+.034)/.054),shoulder=soft((a-.042)/.055);
   const w=soft((y-(female?1.035:1.111))/.16);
   const mid=female?-.018:-.027;
   const take=female?.206*front+.025*(1-front):.124*(1-front);
   const under=bell(r-13,3.8)*soft((a-.067)/.051);
   const fold=soft((y-(female?1.19:1.28))/.090)*shoulder;
   const X=x*(1-.069*under-.022*fold),Y=y+.028*under,Z=z-w*(z-mid)*take-fold*(female?.009:.003)*front;
   const t=Math.min(1,(r-4)/6);
   p.setXYZ(i,x1+t*(X-x1),y1+t*(Y-y1)-(female?.009:.011)*(1-t)*(r-4),z1+t*(Z-z1)+.001*(1-t)*(r-4))
  }
 }
}

// The supplied avatar already carries a neck and a concealed chest.
// Ease that underlay into the new skin at the base of the neck.
function tuckClavicle(g,f){
 const p=g.attributes.position;
 blendClavicle(g,f,false);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  // The fused portrait also contains a few corners of the old
  // collar. Curve the lateral tips into the exposed neck above the
  // shoulder, leaving the back of the hair and the jaw untouched.
  const ax=Math.abs(x);
  if(f&&y>1.343&&y<1.428&&ax>.041&&ax<.10&&z>-.023&&z<.054){
   const w=soft((1.428-y)/.026)*soft((y-1.343)/.032)*soft((z+.023)/.020)*
    soft((.054-z)/.021)*soft((.1-ax)/.034);
   p.setX(i,x-Math.sign(x)*Math.max(0,ax-.0415)*w)
  }
  if(y<1.14||y>(f?1.36:1.470)||ax>.170)continue;
  const w=soft(((f?1.36:1.47)-y)/.041)*(1-soft((Math.abs(x)-.118)/.050));
  p.setXYZ(i,x*(1-.40*w),y,z-.43*w*(z+(f?.016:.030)))
 }
}

function blendClavicle(g,f,anchor){
 const {normal:n,position:p,color,cuffPigment}=g.attributes;
 const join=f?1.355:1.459;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i);
  if(y<join-.100||y>join+.075)continue;
  const x=p.getX(i),z=p.getZ(i)+(f?.016:.031),rad=Math.hypot(x,z);
  if(rad>.097||rad<.003)continue;
  const w=soft((y-join+.105)/.046)*soft((join+.075-y)/.023)*soft((.097-rad)/.030);
  if(!w)continue;
  const lift=.1+.32*soft((join-.011-y)/.041);
  const nx=n.getX(i)*(1-w)+w*x/rad,ny=n.getY(i)*(1-w)+lift*w,nz=n.getZ(i)*(1-w)+w*z/rad;
  const inv=1/Math.max(.001,Math.hypot(nx,ny,nz));
  n.setXYZ(i,nx*inv,ny*inv,nz*inv);
  if(anchor){
   const shade=.78+.22*soft((y-(f?1.255:1.385))/(f?.15:.163));
   color.setXYZ(i,color.getX(i)*(1-w)+w*.827*shade,color.getY(i)*(1-w)+w*.96*shade,color.getZ(i)*(1-w)+w*.92*shade)
  }else cuffPigment.setX(i,Math.max(w,cuffPigment.getX(i)))
 }
}
