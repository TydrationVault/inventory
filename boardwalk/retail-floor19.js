import {swap34,hasModel34,dropModel34} from './models34.js';
import {shelf34,finish34,tier34,surfaceKind34} from './pbr34.js';
import {kinds34} from './weave34.js';
import {aisles33} from './aisles33.js';
import {collection26,cityDepartment33} from './city-stock26.js';
import {pawsStock33,pawsDepartment33} from './paws-stock33.js';
import {textiles26} from './textiles26.js';
import {diamond20} from './pendant20.js';
import * as T from './three.js?v=18a1fb25';
import {products,mirrors,entry} from './store-layout6817.js';
import {displayCity19,folded19} from './retail-fashion19.js';
import {petDisplay} from './retail-pets19.js';
const {sin,cos,PI,abs}=Math,tau=2*PI,ink='metal:#172b39',gold='metal:#e3ba74',linen='paint:#fff4db',oak='wood:#c69062',light='glow:#ffebb0',silver='metal:#becdd0',iron='metal:#354252',aqua='paint:#31bba7',white='paint:#f6ecdf',walnut='wood:#916142';
const colors=['#ff8546','#6bd5c7','#d75178','#314986','#ffa955','#955dba','#6e994b','#fcd3b5'];
export function lettering19(scene,signal,X,paw){
 // Label, trim and inlaid rugs share one atlas and one draw call.
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=2048;
 const ctx=atlas.getContext('2d'),v=[],uv=[],ix=[];
 const add=(x,y,z,w,h,a,b,W,H,angle,flat)=>{
  const i=v.length/3;
  for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
   v.push(X+x+(j-.5)*w*cos(angle),y+(flat?0:(k-.5)*h),z-(flat?(k-.5)*h:(j-.5)*w*sin(angle)));
   uv.push((a+3+j*(W-6))/1024,1-(b+3+(1-k)*(H-6))/2048)
  }
  ix.push(i,i+1,i+2,i,i+2,i+3)
 };
 let count=0;
 function sign(text,x,y,z,w,h,bg,fg,angle=0){
  const n=count++,a=n%2*512,b=Math.floor(n/2)*72;
  if(n>=(paw?42:56))throw Error('Retail lettering overflow');
  ctx.save();ctx.translate(a,b);
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,72);
  const scale=512*h/(72*w);
  ctx.translate(256,36);ctx.scale(scale,1);
  const room=472/scale;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 48px sans-serif';
  ctx.fillStyle=fg;ctx.fillText(text,0,2,room);ctx.restore();
  add(x,y,z,w,h,a,b,512,72,angle,false)
 }
 function cloth(i){
  const a=i*512;
  const base=i?'#165868':'#cf714c',accent='#afeacc';
  ctx.save();ctx.translate(a,1536);
  ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
  ctx.strokeStyle='#ffe3a6';ctx.lineWidth=4;
  for(const v of [17,23,44])ctx.strokeRect(v,v,512-v*2,512-v*2);
  ctx.fillStyle='#ffe7c0';
  const oval=(x,y,r,h,tilt=0)=>{ctx.beginPath();ctx.ellipse(x,y,r,h,tilt,0,tau);ctx.fill()};
  for(let j=0;j<4;j++){
   for(let k=0;k<22;k++)oval(63+k*18.4,33,3.2,4.4);
   ctx.translate(512,0);ctx.rotate(PI/2)
  }
  ctx.fillStyle=accent;
  {
   for(let u=0;u<3;u++)for(let v=0;v<3;v++){
    ctx.save();ctx.translate(129+u*128,129+v*128);ctx.rotate((u+v)%2===0?-.3:.3);
    oval(-13,14,18,16);oval(13,14,18,16);oval(0,2,21,19);
    for(const s of [-1,1]){oval(s*12,-30,9,12,s*.117);oval(s*34,-14,8.5,11,s*.44)}
    ctx.restore()
   }
  }
  for(let j=0;j<512;j+=3){
   ctx.fillStyle='rgba(30,17,23,.115)';ctx.fillRect(0,j,512,1);
   ctx.fillStyle='rgba(255,255,255,.115)';ctx.fillRect(j,0,1,512)
  }
  ctx.restore()
 }
 if(paw){cloth(0);cloth(1)}
 function rug(x,z,w,h,i=0){add(x,.038,z,w,h,i*512,1536,512,512,0,true)}
 if(paw){rug(-2.694,-39.101,3.94,4.51,1);rug(.12,-33.785,1.78,4.2);rug(2.705,-33.142,1.327,5.18,1)}

 return {sign,finish(){
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const labels=new T.BufferGeometry();labels.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));
  labels.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));labels.setIndex(ix);
  const type=new T.Mesh(labels,new T.MeshBasicMaterial({map}));scene.add(type);
  signal.addEventListener('abort',()=>{type.removeFromParent();labels.dispose();map.dispose();type.material.dispose()},{once:true});
  return type
 }}
}
// The fitting rooms reflect the actual posed avatar. Borrow geometry, live
// bone uniforms and materials. No additional WebGL context or render target.
export function fitRooms19({scene,player,m,signal}){
 let source,parts=[],partsCount=0,mounted=0;
 const glass=new T.Group();glass.matrixAutoUpdate=false;glass.visible=false;scene.add(glass);
 signal.addEventListener('abort',()=>{glass.removeFromParent();glass.clear();parts=[];source=null},{once:true});
 return ()=>{
  const g=player?.model?.group,d=m.x+21.59,fit=mirrors.find(q=>Math.abs(q.z-m.z)<.717);
  glass.visible=false;
  if(!g||!fit||d<.03||d>1.39||m.y>.32){if(source){glass.clear();source=null;parts=[]}return}
  const count=g.children.reduce((n,c)=>n+Number(!!c.userData.model34),0);
  if(g!==source||partsCount!==g.children.length||mounted!==count){
   mounted=count;
   source=g;partsCount=g.children.length;glass.clear();parts=[];
   g.traverse(a=>{
    if(!a.isMesh||a.layers.mask===0)return;
    const copy=new T.Mesh(a.geometry,a.material);
    copy.matrixAutoUpdate=false;copy.frustumCulled=false;
    glass.add(copy);parts.push([a,copy])
   })
  }
  g.updateWorldMatrix(true,true);
  for(const [a,b] of parts){
   b.visible=a.visible;b.matrix.copy(a.matrix);
   for(let parent=a.parent;parent&&parent!==g;parent=parent.parent){
    b.matrix.premultiply(parent.matrix);b.visible&&=parent.visible
   }
   b.matrixWorldNeedsUpdate=true
  }
  // A slight compression keeps the reflection inside the 80 cm wall cavity.
  glass.matrix.copy(g.matrixWorld);
  const M=glass.matrix.elements;
  M[0]*=-.78;M[4]*=-.78;M[8]*=-.78;
  M[12]=fit.x-.136-(M[12]-fit.x)*.35;
  glass.matrixWorldNeedsUpdate=true;glass.visible=true
 }
}
function palm(b,x,z,k=1){
 const {tube,torus,quad}=b;
 tube(x,.022,z,x,.443*k,z,.169*k,.246*k,'paint:#ca6845',15);
 tube(x,.442*k,z,x,.455*k,z,.226*k,.225*k,'wood:#513024',15);
 for(const h of [.13,.21,.418])torus(x,k*h,z,k*(.172+h*.17),.017*k,h>.4?gold:linen,PI/2);
 for(let j=0;j<13;j++){
  const t=j*2.4,X=sin(t),Z=cos(t),u=.266+.17*(j%3),v=.596+.28*(j%4);
  const pt=(a,s=0)=>{
   const reach=k*u*(a+.32*a*a),width=k*.081*sin(a*PI)*s;
   return [x+X*reach-Z*width,.447*k+k*v*sin(a*1.997)-abs(s)*.025,z+Z*reach+X*width]
  };
  for(let i=0;i<8;i++){
   const a=i/8,f=a+.125;
   for(const s of [-1,1]){
    const p=pt(a),q=pt(f),r=pt(f,s),w=pt(a,s),c='leaf:'+['#2a8a53','#68a747','#26684c','#88bc63'][(j+(s+1)/2)%4];
    quad(p,q,r,w,c);quad(w,r,q,p,c)
   }
  }
 }
}
function cabinet(b,s,z,d,city=false){
 const {box}=b;
 const panel=city?'paint:#9fbdcb':'paint:#277676',shell=city?'paint:#dbe6ef':'paint:#fff6dd',led=city?'glow:#4cefff':'glow:#71ffde';
 box(4.91*s,1.64,z,.151,3.231,d,panel);
 for(let k=0;k<Math.floor(d/.17);k++)
  box(4.82*s,1.644,z-d*.5+.109+k*.17,.054,3.175,.14,city?'paint:#c9dae4':'paint:#b7dbc8');
 for(const j of [-1,1]){
  box(s*4.474,1.245,z+j*(d-.038)*.5,.88,2.478,.05,iron);
  box(s*4.027,1.269,z+j*(d-.038)*.5,.03,2.232,.03,led)
 }
 for(const y of [.165,2.438]){
  box(s*4.368,y,z,1.031,.09,d,shell);
  box(s*3.87,y-.042,z,.054,.047,d,led)
 }
}
function surfArt(b,x,z,w,h,k){
 const col=['#eb6637','#00abac','#f7bd4a','#b34860'][k%4];
 b.ball(x,h*.51+.04,z,w*.45,h*.49,.102,'paint:'+col,24);
 b.ball(x,h*.51+.04,z+.015,w*.344,h*.461,.095,linen,24);
 b.ball(x,h*.51+.04,z+.031,w*.217,h*.436,.086,'paint:'+col,24);
 b.box(x,h*.51+.04,z+.119,.024,h*.85,.018,oak);
 b.box(x,h*.347,z+.124,w*.696,.085,.021,ink,0,0,.277);
 b.box(x,h*.392,z+.124,w*.705,.05,.021,gold,0,0,.277);
 b.tube(x,h*.182,z+.099,x,h*.12,z+.27,.067,.014,ink)
}
export function retail19({b,scene,signal,X,id,paw,sign,models,kit}){
 const {box,tube,ball,torus}=b;
 const list=products.filter(p=>p.shop===id),theme=paw?'#8fffd0':'#76f7ff',trim=paw?'paint:#125463':'paint:#1b2a41',lamp='glow:'+theme;
 const banner=(s,z,label,w=3.59)=>{
  box(s*4.638,3.375,z,.508,.622,w+.16,trim);
  box(s*4.369,3.092,z,.046,.029,w+.02,lamp);
  sign(label,s*4.371,3.393,z,w,Math.min(.494,w*2.8/label.length),'#112939',theme,-s*PI/2)
 };
 const tag=(s,z,name,d,h=2.714,w=4.481)=>{
  box(w*s,h,z,.063,.294,d,trim);
  if(w>4)for(const j of [-1,1])tube(w*s,h+.125,z+j*d*.404,s*4.426,3.135,z+j*d*.404,.011,.011,gold,7);
  sign(name,(w-.039)*s,h,z,d-.018,.266,'#142c3c','#fff6e5',-s*PI/2)
 };
 // Warm uplights in fluted ash along the register wall.
 for(let j=0;j<51;j++)box(-4.825+.193*j,2.34,-44.245,.125,4.65,.149,paw?walnut:'paint:#254559');
 for(const h of [2.337,3.832])box(0,h,-44.096,5.994,.05,.053,lamp);
 for(const s of [-1,1]){
  palm(b,4.557*s,-29.087,1.22);
  palm(b,s*2.448,-43.71,1.36);
  if(!paw)surfArt(b,s*3.574,-43.964,.852,3.457,0);
  else{
   // Sculpted brass paw medallions inlaid with sea glass, either side of checkout.
   const x=s*3.65;
   torus(x,2.77,-43.981,.515,.034,gold,0,0,0,36);
   torus(x,2.77,-43.949,.467,.018,lamp,0,0,0,36);
   ball(x,2.655,-43.954,.217,.148,.064,lamp,18);
   for(let j=0;j<4;j++){
    const a=.33+j*.826;
    ball(x+.302*cos(a),2.692+.326*sin(a),-43.948,.072,.092,.055,j%3?light:lamp)
   }
   for(let j=-2;j<=2;j++)box(x+.166*j,1.17,-43.974,.033,1.87-.12*abs(j),.076,j%2?gold:lamp)
  }
 }
 // Place the visible bounds of a garment or pet item on its shelf. All axes
 // use the same scale, including for composite garments with several meshes.
 function place(f,x,y,z,width,height,depth,hang=false){
  f.position.set(0,0,0);f.updateMatrixWorld(true);
  const min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity),v=new T.Vector3();
  f.traverse(part=>{
   if(!part.isMesh)return;
   const attr=part.geometry.attributes.position;
   for(let j=0;j<attr.count;j++){
    v.fromBufferAttribute(attr,j).applyMatrix4(part.matrixWorld);min.min(v);max.max(v)
   }
  });
  const k=Math.min(width/(max.x-min.x),height/(max.y-min.y),depth/(max.z-min.z));
  f.scale.setScalar(k);
  f.position.set(X+x-.5*k*(min.x+max.x),y-k*(hang?max.y:min.y),z-.5*k*(min.z+max.z))
 }
 function shelf(s,y,z,length){
  box(4.325*s,y-.04,z,1.006,.08,length,paw?linen:'paint:#e3eff6');
  box(3.817*s,y-.046,z,.035,.051,length,gold);
  box(3.794*s,y-.05,z,.021,.024,length-.04,lamp)
 }
 const figure=(p,x,y,z,yaw,scale,tint=p.color)=>{
  const f=displayCity19(p.sku,tint);f.userData.stock34={...p,color:tint};f.position.set(X+x,y,z);f.rotation.y=yaw;
  f.scale.setScalar(scale);scene.add(f);models.push(f);return f
 };
 const pet=(p,x,y,z,yaw=0,scale=1,tint=p.color)=>{
  if(p.sku==='charm'){
   const f=diamond20(tint);f.userData.stock34={...p,color:tint};f.userData.display19='paws';
   f.position.set(X+x,y+.217*scale,z);f.scale.setScalar(.193*scale);
   f.rotation.set(.08,-PI/2+.09,0);scene.add(f);models.push(f);return
  }
  const frames=kit.build(p.name,0,0,0,true);petDisplay(frames,{...p,color:tint,wall35:true},0,0);
  const g=frames.finish();g.translate(0,-1.185,0);
  const f=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  f.userData.stock34={...p,color:tint};f.name=p.name;f.position.set(X+x,y,z);f.rotation.y=yaw;f.scale.setScalar(scale);scene.add(f);models.push(f);return f
 };
 b.caster(false);
 if(paw){
  petStore({b,list,banner,pet,tag,sign,X,trim,lamp,theme,scene,models,shelf,place});return
 }
 const size=Object.values(entry).filter(p=>p.shop==='city').length;
 box(0,2.037,-44.12,4.263,.438,.058,trim);
 sign(size+' STYLES   •   CUSTOM COLORS',0,2.04,-44.084,4.22,.421,'#13283e','#8bffff');
 // Keep the four original mannequins in their plinths with individual
 // nameplates. The suspended header is clear of the walkable centre lane.
 for(const s of [-1,1])tube(1.68*s,3.38,-34.63,1.68*s,4.79,-34.63,.018,.018,gold);
 box(0,3.162,-34.63,3.97,.713,.101,trim);
 for(const h of [2.806,3.516])box(0,h,-34.63,4.002,.026,.121,lamp);
 for(const s of [-1,1]){
  sign('FEATURED SETS',0,3.276,-34.63+s*.058,3.91,.404,'#112939','#fff4c3',s>0?0:PI);
  sign('COMPLETE BUNDLES ONLY',0,2.956,-34.63+s*.058,3.91,.218,'#112939',theme,s>0?0:PI)
 }
 for(const p of list){
  const dx=p.x-X,z=p.z;
  if(p.slot==='set'){
   for(const [h,H,r,col] of [[.039,.098,.598,ink],[.098,.124,.586,lamp],[.125,.188,.563,'paint:#ccdae3'],[.189,.211,.549,iron]])
    tube(dx,h,z,dx,H,z,r,r,col,32);
   torus(dx,.212,z,.517,.009,light,PI/2,0,0,32);
   figure(p,dx,p.y,z,p.yaw,1);
   for(const t of [-1,1])tube(dx+t*.473,.099,z+.366,dx+t*.473,.348,z+.623,.012,.011,gold,7);
   box(dx,.283,z+.616,1.214,.249,.071,ink);
   sign(p.name,dx,.285,z+.655,1.204,.233,'#10273b','#feffff');
  }
 }
 const shelves={
  head:['knitport','knitlight','hatfrontier','hatpine','knitdune','hatpoint'],
  accessory:['lensflare','lensslate','leioahu','tiara'],
  shoes:['shoebloom','shoearco','shoecoast','shoegreen','shoeskate','shoeglow'],
  back:['bagestuary','bagdrift','bagreef','bagnight']
 };
 const samples={tee:'shorebreak',tank:'tankaloha',long:'shoreneon',dressshirt:'shoreplaid',outer:'shellcollege',sweat:'shorecord',wetsuit:'wetreef',
  shorts:'shortlava',pants:'pantwave',skirts:'skirtpeony',dresses:'dresspalm'};
 const dyes={tank:'#bc7149',outer:'#354967',skirts:'#cfa560'};
 for(const q of aisles33){
  if(q.shop!=='city'||q.department==='featured')continue;
  const {department:key,z,yaw}=q,s=Math.sign(q.x-X),w=q.hit19[2]*2;
  const range=collection26.filter(p=>cityDepartment33(p)===key);
  cabinet(b,s,z,w-.024,true);banner(s,z,q.name.toUpperCase(),w-.174);
  tag(s,z,(range.length+list.filter(p=>cityDepartment33(p)===key).length)+' STYLES',w*.68,2.755,4.286);
  if(shelves[key]){
   const ids=shelves[key],rows=ids.length/2;
   for(let i=0;i<rows;i++){
    const y=.375+1.96/rows*i;
    shelf(s,y,z,w-.154);
    for(let j=0;j<2;j++){
     const p=entry[ids[i*2+j]],u=z+(j-.5)*.654;
     const f=figure(p,0,0,0,yaw+(j-.5)*.49,1);
     place(f,s*4.223,y+.008,u,.713,1.96/rows-.128,.587);
     if(p.slot==='neck'){
      tube(4.22,y,u,4.22,y+.035,u,.177,.172,gold,16);
      ball(4.235,y+.294,u,.096,.305,.128,trim,14);
      tube(4.237,y+.235,u,4.237,y+.63,u,.127,.061,trim,14)
     }
    }
   }
   continue
  }
  // A pair of brass hangers on each return, with coordinated folded stock.
  const p=entry[samples[key]],secondary=key==='dressshirt'?entry.shorealoha:range.find(i=>i.sku!==p.sku);
  const bottoms=['pants','shorts','skirts'].includes(key);
  tube(4.765*s,2.317,z,3.886*s,2.317,z,.023,.023,gold,8);
  for(const [x,sku] of [[4.565*s,secondary],[4.122*s,p]]){
   torus(x,2.317,z,.046,.008,gold,0,PI/2);
   tube(x,2.289,z,x,2.215,z,.009,.009,gold,6);
   for(const a of [-1,1])tube(x,2.225,z,x,2.092,z+a*.27,.019,.019,oak,8);
   tube(x,2.094,z-.264,x,2.094,z+.264,.018,.018,walnut,7);
   if(bottoms)for(const v of [-1,1])box(x,2.064,z+v*.164,.048,.114,.042,gold);
   const tone=sku===p?dyes[key]||p.color:sku.color;
   place(figure(sku,0,0,0,yaw,1,tone),x,bottoms?2.074:2.149,z,.389,key==='wetsuit'?1.54:1.221,w-.217,true)
  }
  shelf(s,.413,z,w-.15);
  for(let i=0;i<(key==='wetsuit'?1:4);i++){
   const f=folded19([dyes[key]||p.color,secondary.color,range[3].color,range[4%range.length].color][i],bottoms,i);
   f.position.set(X+4.266*s,.459+.088*i,z);f.rotation.y=yaw+.053*sin(i*3.8+z);
   scene.add(f);models.push(f)
  }
 }
 banner(-1,-40.385,'FITTING  ROOMS',4.03);
 for(const q of mirrors){
  const z=q.z;
  for(const s of [-1,1]){
   box(-4.103,1.301,z+s*1.137,1.736,2.596,.092,'paint:#aec6d5');
   box(-3.229,1.312,z+s*1.137,.036,2.589,.064,lamp);
   box(-3.226,2.57,z+s*1.137,.049,.057,.095,ink);
   box(-4.134,1.249,z+s*.96,.046,2.24,.031,light);
   for(let i=0;i<4;i++){
    const h=z+s*(1.051-i*.057);
    tube(-3.324+.044*sin(i*2.4),.111,h,-3.324+.04*sin(i*2.4),2.555,h,.044,.044,i%2?'fabric:#e99169':'fabric:#e56947',10)
   }
  }
  tube(-3.334,2.548,z-1.123,-3.334,2.548,z+1.123,.026,.026,gold);
  for(const h of [.126,2.362])box(-4.134,h,z,.052,.03,1.966,light);
  box(-4.953,1.2,z,.044,2.46,2.139,'metal:#759ba8');
  box(-4.591,.014,z,.73,.021,2.151,oak);
  const sheen=new T.Mesh(new T.PlaneGeometry(1.903,2.214),new T.MeshBasicMaterial({transparent:true,opacity:.166,color:0x8eccff,depthWrite:false}));
  sheen.position.set(q.x,1.249,z);sheen.rotation.y=PI/2;scene.add(sheen);models.push(sheen);
  tag(-1,z,'TRY IT ON',1.528,2.684,3.37)
 }
}
function petStore({b,list,banner,pet,tag,sign,X,trim,lamp,theme,scene,models,shelf,place}){
 const {box,tube,ball,torus}=b;
 const by=k=>list.find(p=>p.sku===k);
 const departments=aisles33.filter(p=>p.shop==='paws');
 const bay=key=>departments.find(q=>q.department===key);
 const stock=key=>pawsStock33.filter(p=>pawsDepartment33(p)===key);
 for(const q of departments){
  const s=Math.sign(q.x-X),w=q.hit19[2]*2;
  if(abs(q.x-X)<3)continue;
  if(q.department!=='groom')cabinet(b,s,q.z,w-.025);
  banner(s,q.z,q.name.toUpperCase(),w-.182)
 }
 banner(-1,-39.804,'ROSIE    /    TRAINING',4.391);
 // The play wall has open wicker baskets and elevated demo shelves.
 for(const [i,k] of ['tennis','chew'].entries()){
  const p=by(k),z=bay('toys').z+(i-.5)*1.32;
  tag(-1,z,i?'TUG & CHEW':'FETCH',1.17);
  for(const h of [.351,1.287,1.952]){
   box(-4.337,h,z,1.084,.063,1.302,linen);box(-3.812,h-.029,z,.061,.044,1.302,light)
  }
  // Basket rim, reed stake and woven banding.
  tube(-4.297,.388,z,-4.297,.891,z,.319,.473,'rope:#c89352',20);
  for(let j=0;j<8;j++)torus(-4.297,.404+j*.069,z,.321+j*.022,.023,j%2?'rope:#e9aa61':'rope:#f0c784',PI/2,0,0,20);
  for(let n=0;n<18;n++){
   const c=cos(n*tau/18),s=sin(n*tau/18);
   tube(-4.297+.32*c,.414,z+.32*s,-4.297+.478*c,.903,z+.478*s,.017,.016,walnut,5)
  }
  for(let j=0;j<7;j++){
   const h=.883+(j===6?.112:0),a=tau*j/6;
   const r=j===6?0:.272;
   if(i===0)ball(-4.297+r*cos(a),h,z+r*sin(a),.131,.131,.131,'fabric:'+(j%2?colors[j]:p.color),10);
   else if(j<3)pet(p,-4.509+j*.184,h+.052,z,.09*j,.761,j%2?p.color:colors[2*i+j-1])
  }
  const toys=stock('toys');
  place(pet(i?by('rope'):toys[4],0,0,0,PI),-4.27,1.327,z,.692,.482,1.08);
  for(let j=0;j<3;j++)place(pet(toys[3*i+j],0,0,0,PI),-4.26,1.991,z+(j-1)*.398,.613,.343,.323)
 }
 // Three tiers of treats, ceramics and travel dishes, with brushed brass lips.
 for(const key of ['treat','bowls','apparel','beds']){
  const q=bay(key),s=Math.sign(q.x-X),w=q.hit19[2]*2;
  const items=stock(key),beds=key==='beds',coats=key==='apparel';
  if(coats)items.unshift(...items.splice(8,4));
  if(key==='treat')items.unshift(by('treat'));
  if(beds)items.unshift(by('bed'));
  const n=coats?4:2,rows=coats||beds?2:3;
  tag(s,q.z,({beds:'REST & RELAX',treat:'TRAINING SNACKS',bowls:'FOOD & WATER',apparel:'COATS & KNITS'})[key],w*.82);
  for(let i=0;i<rows;i++){
   const y=.318+i*(2.058/rows);
   shelf(s,y,q.z,w-.153);
   if(coats)tube(s*4.294,y+.801,q.z-w*.5+.058,s*4.294,y+.801,q.z+w*.5-.058,.017,.017,gold,8);
   for(let j=0;j<n;j++){
    const u=(w-.21)/n,z=q.z+(j-(n-1)*.5)*u;
    const p=items[(i*n+j)%items.length];
    const f=pet(p,0,0,0,coats&&p.style33>8?-PI/2+.28:s===1?0:PI,1,i*n+j>=items.length?colors[2*j+i]:p.color);
    if(coats)place(f,4.295*s,y+.835,z,.828,.783,u-.069,true);
    else place(f,4.295*s,y+.004,z,.828,2.058/rows-.174,u-.069)
   }
  }
 }
 // Free-standing sea glass pegboard. Products hang from open brass hooks.
 const cx=1.42;
 box(cx,1.323,-34.97,.081,2.578,5.165,'paint:#217678');
 for(const h of [.102,2.65]){
  box(cx,h,-34.97,.897,.122,5.232,linen);box(cx,h+.052,-34.97,.901,.039,5.241,lamp)
 }
 for(const v of [-1,1]){
  const face=-34.97+v*2.568;
  box(cx,1.344,face,.812,2.64,.103,trim);
  for(const a of [-1,1]){
   box(cx+a*.36,1.373,face+v*.056,.025,2.379,.031,gold);
   box(cx+a*.401,1.381,face,.042,2.405,.066,lamp)
  }
  box(cx,.567,-34.97+v*2.624,.59,.742,.013,trim);
  ball(cx,.511,-34.97+v*2.641,.163,.114,.017,lamp);
  for(let i=0;i<4;i++){const a=.311+i*.837;ball(cx+.206*cos(a),.578+.19*sin(a),-34.97+v*2.639,.042,.06,.021,lamp)}
  for(const [i,txt] of ['WALK','IN','STYLE'].entries())sign(txt,cx,2.157-i*.307,face+v*.065,.638,.272,'#132c3e',i===1?'#ffdd90':theme,v===1?0:PI);
  for(const y of [1.241,2.415])box(cx,y,face+v*.067,.485,.015,.031,lamp);
  box(cx+.35*v,2.599,-34.97,.049,.034,4.984,lamp);
  box(cx+.448*v,.076,-34.97,.024,.027,5.188,gold);
  for(const k of ['collar','harness','leash']){
   const p=by(k);
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)
    box(cx+.043*v,.58+.192*i,p.z-.596+j*.291,.013,.036,.036,ink);
   const variants=[p,...stock(k)];
   if(k==='collar')variants.push(by('designer'));
   if(k!=='leash')variants.sort((a,b)=>Number(!a.rail35&&(a.style33||0)>0&&a.price<8000&&a.sku!=='tidetrek')-Number(!b.rail35&&(b.style33||0)>0&&b.price<8000&&b.sku!=='tidetrek'));
   for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
    const z=p.z+j*.501,y=1.832-i*.951;
    const item=variants[(i*3+j+1+(v===1?3:0))%variants.length];
    tube(cx,y,z,cx+v*.364,y,z,.02,.019,gold,8);
    tube(cx+v*.341,y-.002,z,cx+v*.34,y+.039,z,.018,.018,gold,8);
    const f=pet(item,0,0,0,k==='leash'?0:v*PI/2+.27);
    if(k==='collar')f.rotation.x=.56;
    place(f,cx+v*.265,y+.029,z,.373,.635,.432,true)
   }
   box(cx+.069*v,1.059,p.z,.044,.027,1.494,lamp);
   box(cx+.053*v,2.281,p.z,.019,.424,1.502,trim);
   sign(bay(k).name.toUpperCase(),cx+.065*v,2.287,p.z,1.366,.352,'#132c3e',theme,PI*v/2)
  }
 }
 // Diamond in the centre, flanked by the new jewellery on velvet busts.
 const charms=stock('charm'),jewels=bay('charm');
 tag(1,jewels.z,'FINE JEWELLERY',2.061);
 for(let i=0;i<2;i++){
  const y=.476+1.001*i;
  shelf(1,y,jewels.z,2.489);
  for(let j=-1;j<=1;j++){
   const z=jewels.z+j*.779,x=4.271;
   for(const [h,H,r,R,col] of [[0,.035,.325,.329,gold],[.035,.139,.329,.301,'fabric:#452c51'],[.139,.165,.303,.302,gold]])
    tube(x,y+h,z,x,y+H,z,r,R,col,20);
   ball(x,y+.375,z,.201,.29,.237,'fabric:#382741',16);
   torus(x,y+.467,z,.224,.012,gold,PI/2,0,0,18);
   if(!i&&!j)pet(by('charm'),x-.247,y+.262,z,0,.692);
   else place(pet(charms[i?3+j:j<0?0:1],0,0,0),x-.23,y+.224,z,.127,.271,.282)
  }
 }
 // Hydrotherapy basin, recessed stainless liner, sprayer and backsplash.
 const steel='metal:#bcd1d4',rim='metal:#e2edf4';
 const bath=by('bath'),clip=by('trim');
 for(const p of [bath,clip]){
  const z=p.z;
  box(4.957,1.302,z,.08,2.553,2.009,'paint:#bed7cc');
  for(let j=0;j<9;j++)for(let i=0;i<6;i++)
    box(4.901,.621+j*.197,z-.804+i*.313,.043,.188,.301,(i+j)%2?'glass:#e8f7ef':'glass:#8dd9c5');
  box(4.447,1.977,z,.802,.085,1.884,oak);
  box(4.05,1.945,z,.038,.032,1.867,light);
  for(let j=0;j<7;j++){
   const h=.201+.126*(j%3)/2,u=z-.751+j*.239;
   tube(4.312,2.03,u,4.312,2.03+h,u,.09,.085,'paint:'+colors[j]);
   tube(4.312,2.03+h,u,4.312,2.093+h,u,.036,.038,ink);
   tube(4.312,2.096,u,4.312,2.161,u,.093,.09,linen)
  }
  for(const s of [-1,1])for(const q of [-1,1]){
   const top=p===bath?.54:.801;
   tube(4.28+.39*s,.06,z+.771*q,4.28+.39*s,top,z+.771*q,.041,.041,steel);
   ball(4.28+.39*s,.081,z+.771*q,.077,.063,.071,ink)
  }
 }
 box(4.28,.52,bath.z,1.10,.076,1.89,steel);
 box(4.28,.583,bath.z,.963,.06,1.764,'glow:#72cadd');
 for(const s of [-1,1]){
  box(4.28,.692,bath.z+s*.916,1.09,.372,.052,steel);
  box(4.28+.516*s,.678,bath.z,.051,.34,1.823,steel);
  tube(4.28+.516*s,.865,bath.z-.914,4.28+.516*s,.865,bath.z+.914,.033,.033,rim);
  tube(4.28-.528,.865,bath.z+s*.91,4.28+.531,.865,bath.z+s*.91,.035,.035,rim);
  box(4.28-.547,.67,bath.z+s*.851,.023,.201,.034,iron)
 }
 // Fresnel foam on the surface. Each soap film is a single orientable
 // quad with a view-dependent rim and highlights. One draw for the basin.
 const position=[],uv=[],index=[],radius=[];
 for(let j=0;j<86;j++){
  const a=j*2.39996,r=.023+.049*((j*.38196)%1),h=.048*cos(2.48*a);
  const center=[.365*sin(a)+.029*cos(8*a),.654+h,-.702*cos(2*a)+.067*sin(a)];
  for(let v=0;v<4;v++){
   position.push(...center);uv.push(v&1?1:-1,v&2?1:-1);radius.push(r)
  }
  const u=4*j;index.push(u,u+1,u+2,u+1,u+3,u+2)
 }
 const foam=new T.BufferGeometry();
 for(const [attr,data,n] of [['position',position,3],['uv',uv,2],['radius',radius,1]])
  foam.setAttribute(attr,new T.BufferAttribute(Float32Array.from(data),n));
 foam.setIndex(index);
 const soap=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
  vertexShader:`attribute float radius;
   uniform float clock;
   varying vec2 at;varying float seed;
   void main(){
    at=uv;seed=radius*186.;
    float phase=clock*.19+seed;
    vec3 p=position;
    float scale=.94+.06*sin(phase*6.);
    if(seed>11.){
     float t=fract(phase);
     p.y+=t*.476;
     p.x+=sin(phase*6.28)*.061;
     p.z+=cos(phase*6.28)*.045;
     scale*=1.-smoothstep(.74,1.,t);
    }else p.y+=.013*sin(phase*4.);
    vec4 pt=modelViewMatrix*vec4(p,1.);
    pt.xy+=uv*radius*scale;
    gl_Position=projectionMatrix*pt;
   }`,
  fragmentShader:`varying vec2 at;varying float seed;
   void main(){
    float r=length(at);if(r>1.)discard;
    float f=smoothstep(.64,.99,r),g=1.-smoothstep(.08,.29,length((at-vec2(-.4,.47))*vec2(.77,1.28)));
    g+=1.-smoothstep(.02,.125,length(at-vec2(.49,-.57)));
    vec3 col=.83+.17*cos(vec3(.04,2.,4.1)+at.y*3.84+seed);
    gl_FragColor=vec4(col+g,(.124+.632*f+g)*(1.-smoothstep(.951,1.,r)));
   }`
 });
 const suds=new T.Mesh(foam,soap);
 suds.userData.clock20=soap.uniforms.clock;
 suds.position.set(X+4.28,0,bath.z);scene.add(suds);models.push(suds);
 // Curved rubber hose and wall sprayer.
 for(let i=0;i<18;i++){
  const bend=j=>[4.753-.233*sin(PI*j/18),1.553-.594*sin(PI*j/18),-31.804+j*.082];
  tube(...bend(i),...bend(i+1),.018,.018,iron,7)
 }
 tube(4.914,1.553,-30.328,4.753,1.553,-30.328,.078,.041,steel);
 tube(4.754,1.553,-31.804,4.929,1.553,-31.804,.063,.091,steel);
 tube(4.75,1.569,-31.78,4.528,1.394,-31.67,.041,.034,steel);
 tube(4.751,1.535,-31.79,4.582,1.504,-31.773,.055,.107,rim);
 tube(4.581,1.504,-31.773,4.55,1.49,-31.773,.101,.102,iron);
 for(let j=0;j<8;j++)ball(4.535-.021*cos(j*PI/4),1.486+.069*cos(j*PI/4),-31.773+.067*sin(j*PI/4),.009,.011,.011,silver,6);
 tube(4.634,1.741,-33.635,4.76,1.866,-33.635,.021,.023,gold);
 for(let i=-1;i<=1;i++)tube(4.916,1.158,-30.774+i*.231,4.723,1.154,-30.774+i*.231,.041,.054,steel);
 // Raised grooming table, dryer, comb and slicker brushes.
 box(4.28,.773,clip.z,1.125,.081,1.889,steel);
 box(4.28,.823,clip.z,1.113,.033,1.854,'rubber:#15777e');
 for(const z of [-33.801,-32.315])tube(4.764,.811,z,4.764,1.87,z,.021,.021,steel);
 tube(4.764,1.866,-33.802,4.764,1.866,-32.315,.023,.023,gold);
 tube(4.634,1.667,-33.678,4.634,1.667,-33.337,.14,.102,ink);
 tube(4.634,1.667,-33.332,4.634,1.667,-33.177,.101,.061,aqua);
 tube(4.634,1.567,-33.52,4.636,1.346,-33.551,.051,.063,aqua);
 for(let j=0;j<3;j++){
  const z=-32.866+j*.189;
  tube(4.673,1.454,z,4.673,1.839,z,.029,.024,walnut);
  torus(4.673,1.824,z,.046,.012,gold,0,PI/2);
  ball(4.666,1.394,z,.056,.121,.076,j===1?aqua:oak,12);
  for(let i=0;i<5;i++)tube(4.633,1.331+i*.031,z,4.547,1.331+i*.031,z,.011,.011,white,6)
 }
 // Grooming services stay directly above their original stations.
 const polish=[by('nails'),by('sparkle')];
 for(const [i,p] of polish.entries()){
  const z=[bath,clip][i].z;
  for(const side of [-1,1])box(4.492,2.414,z+.875*side,.623,.071,.033,gold);
  shelf(1,2.497,z,1.898);
  for(let j=-1;j<=1;j++)place(pet(j===0?p:stock('groom')[i*2+(j+1)/2],0,0,0),4.234,2.501,z+j*.573,.565,.47,.453)
 }
 // Rosie's agility mat stays clear all the way to the trainer. Practice
 // hoop and ground poles are stowed at the edges, off the approach.
 // Raised sun, breakers and paw prints form a relief above the agility course.
 const wall=-4.91,z0=-39.804;
 box(wall,1.834,z0,.109,2.393,4.372,trim);
 for(const v of [-1,1]){
  box(wall+.069,1.834,z0+v*2.153,.032,2.376,.031,gold);
  box(wall+.069,1.834+v*1.141,z0,.032,.031,4.31,gold)
 }
 for(let i=0;i<9;i++){
  const y=1.58+i*.132,t=(y-2.044)/.65;
  box(wall+.084,y,z0-.865,.028,.111,1.28*Math.sqrt(1-t*t),i<4?'glow:#ff9669':light)
 }
 for(let i=0;i<3;i++)for(let j=0;j<27;j++){
  const pt=n=>[wall+.113,1.078+i*.154+.089*sin(n*.52+i*.66),z0-2.034+n*.15];
  tube(...pt(j),...pt(j+1),.033,.033,i%2?lamp:linen,6)
 }
 for(let i=0;i<4;i++){
  const z=z0+.126+i*.463,y=1.831+i*.239+.134*cos(PI*i);
  ball(wall+.102,y,z,.027,.098,.117,lamp);
  for(let j=0;j<4;j++){
   const a=j*.727+.902;
   ball(wall+.115,y+.159*sin(a),z+.168*cos(a),.026,.044,.038,light)
  }
 }
 const hx=-4.594;
 for(const z of [-38.651,-37.231]){
  tube(hx,.065,z,hx,1.454,z,.031,.03,ink);
  tube(hx,.072,z-.235,hx,.072,z+.235,.06,.06,aqua)
 }
 torus(hx,.812,-37.946,.671,.057,lamp,0,PI/2,0,24);
 for(const x of [-3.774,-3.224,-2.674]){
  tube(x,.042,-42.001,x,.34,-42.001,.127,.023,'paint:#f38229');
  tube(x,.14,-42.001,x,.2,-42.001,.101,.078,linen)
 }
}

// Static collection models can share vertex data across an entire wall. Keep
// unlike materials (glass, the signage atlas, kit trim) in their own passes.
// Batch by bay to let the camera cull a section while shopping in another.
export function batchMerch19(scene,models,signal){
 const chunks=new Map(),loose=[];
 for(const f of models){
  const [x,z]=[f.position.x,f.position.z];
  const sku=f.userData.stock34;
  if(sku&&hasModel34(sku)){
   // Leave an individual cage only for an override. Static procedural
   // merchandise below still draws as one batch per visible wall section.
   const ms=[];f.traverse(m=>{if(m.isMesh)ms.push(m)});
   for(const m of ms)finish34(m.material,sku,'fabric',m);
   f.userData.load34=()=>swap34(f,sku,{signal});
   loose.push(f);continue
  }
  if(f.material?.transparent||f.userData.clock20){loose.push(f);continue}
  const key=(x< -22.5?'paws':'city')+' / '+Math.round((x+22.5)/3.3)+' / '+(z< -36.17?'back':'front');
  let bin=chunks.get(key);
  if(!bin){bin={parts:[],count:0,faces:0};chunks.set(key,bin)}
  f.updateMatrixWorld(true);
  f.traverse(item=>{
   if(!item.isMesh)return;
   const g=item.geometry;
   if(!g.index||!g.attributes.color||!g.attributes.normal)throw Error('Incomplete shop display: '+item.name);
   bin.count+=g.attributes.position.count;bin.faces+=g.index.count;
   bin.parts.push({g,sku,M:item.matrixWorld.elements,normal:item.normalMatrix.getNormalMatrix(item.matrixWorld).elements,material:item.material,print:item.userData.swatch33})
  });
  f.removeFromParent()
 }
 models.length=0;models.push(...loose);
 for(const [name,{count,faces,parts}] of chunks){
  const p=new Float32Array(count*3),n=new Int8Array(count*3),c=new Uint16Array(count*3);
  const skin=new Uint8Array(count*3);
  const idx=count>65535?new Uint32Array(faces):new Uint16Array(faces);
  // Carry each garment's local print coordinates through batching. This
  // keeps the actual catalogue graphics in one draw per section.
  const printed=parts.some(part=>part.print);
  const lay=printed?new Int16Array(count*4):null,dye=printed?new Uint8Array(count*3):null;
  let offset=0,face=0;
  for(const {g,M,normal,material,print,sku} of parts){
   const cloth=kinds34.indexOf(surfaceKind34(sku)),level=tier34(sku),mask=g.attributes.dye34;
   const {position:a,normal:b,color:q}=g.attributes;
   for(let j=0;j<a.count;j++){
    const i=(offset+j)*3;
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j),nx=b.getX(j),ny=b.getY(j),nz=b.getZ(j);
    skin[i]=cloth;skin[i+1]=level;skin[i+2]=mask?.getX(j)||0;
    if(print){
     const j4=(offset+j)*4;
     lay[j4]=Math.round(x*8192);lay[j4+1]=Math.round((y+print.y)*8192);lay[j4+2]=Math.round((z+print.z)*8192);
     lay[j4+3]=print.design;
     dye[i]=Math.round(print.rgb.r*255);dye[i+1]=Math.round(print.rgb.g*255);dye[i+2]=Math.round(print.rgb.b*255)
    }
    const ox=normal[0]*nx+normal[3]*ny+normal[6]*nz;
    const oy=normal[1]*nx+normal[4]*ny+normal[7]*nz;
    const oz=normal[2]*nx+normal[5]*ny+normal[8]*nz;
    const inv=127/(Math.hypot(ox,oy,oz)||1);
    n[i]=Math.round(ox*inv);n[i+1]=Math.round(oy*inv);n[i+2]=Math.round(oz*inv);
    for(let k=0;k<3;k++){
     p[i+k]=M[k]*x+M[4+k]*y+M[8+k]*z+M[12+k];
    }
    c[i]=Math.round(q.getX(j)*65535);c[i+1]=Math.round(q.getY(j)*65535);c[i+2]=Math.round(q.getZ(j)*65535)
   }
   const indices=g.index.array;
   for(let j=0;j<indices.length;j++)idx[face++]=indices[j]+offset;
   offset+=a.count;g.dispose();material.dispose()
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(p,3));mesh.setAttribute('normal',new T.BufferAttribute(n,3,true));
  mesh.setAttribute('color',new T.BufferAttribute(c,3,true));mesh.setIndex(new T.BufferAttribute(idx,1));
  mesh.setAttribute('finish34',new T.BufferAttribute(skin,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79});
  if(printed){
   mesh.setAttribute('swatch33',new T.BufferAttribute(lay,4));
   mesh.setAttribute('dye33',new T.BufferAttribute(dye,3,true))
  }
  mat.customProgramCacheKey=()=>printed?'retail33-print':'retail33-solid';
  mat.onBeforeCompile=shader=>{
   if(printed){
    const vars='varying vec4 lay33; varying vec3 ink33;\n';
    shader.vertexShader=vars+'attribute vec4 swatch33; attribute vec3 dye33;\n'+
     shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlay33=swatch33;ink33=dye33;');
    shader.fragmentShader=vars+textiles26+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(lay33.w>.5&&lot34.z<.5){
      float id33=floor(lay33.w+.5);
      vec3 tint33=sRGBTransferOETF(vec4(diffuseColor.rgb,1.)).rgb;
      vec3 print33=print26(tint33,lay33.xyz/8192.,id33,id33>=144.&&id33<176.?tint33:ink33);
      diffuseColor.rgb=sRGBTransferEOTF(vec4(print33,1.)).rgb;
     }`)
   }
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=outgoingLight*.78+diffuseColor.rgb*vec3(.35,.38,.4);
    #include <opaque_fragment>`)
  }
  shelf34(mat);
  const model=new T.Mesh(mesh,mat);
  model.name='Street displays / '+name;mesh.computeBoundingSphere();
  model.userData.display19=name.startsWith('city')?'city':'paws';
  scene.add(model);models.push(model)
 }
}
