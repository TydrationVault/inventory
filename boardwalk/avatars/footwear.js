import {seatTrim158} from './trim158.js';
import {shoeCut158} from './shoes158.js';
import {cityFull158} from './city-archive158.js';
import {archivePair,hardwareFit,bootParts} from './owned-shoes.js';
import {rigidSocket} from './socket-fit.js';
import {draft115,pair115} from '../last115.js';
import {cityLast} from './open-footwear.js';
import {gearStock,shoe70} from './fits.js';
import * as T from '../three.js?v=18a1fb25';
import {plan17,fit17,loom} from '../city-gear17.js';
import {fitShoes36} from '../gear-coast36.js';
import {entry} from '../store-layout6817.js';
import {coastOutfit,castOutfit} from '../coast-avatars.js';
import {finish34} from '../pbr34.js';
import {LAYER,shoeInk} from '../wardrobe.js?v=c4d75a3f08';
import {vs,fs} from './footwear-shaders.js';
const V=(...a)=>new T.Vector3(...a),M=()=>new T.Matrix4();
// Private resources belong to each actor. Geometry and the neutral RGB dye
// swatch are shared while in use, including across different player colors.
const pairs=new Map(),bodies=new WeakMap(),tuckedBodies=new WeakMap();
// Build a private fitted pair from the store's court41. The City mesh and
// swatch belong to the catalog and are also used by the Classic wardrobe.
function tailor(A,female,pine,starter){
 const g=new T.BufferGeometry();
 // court41 emits the shell and piping first, then the eyelet pairs,
 // lace tapes and diagonal cords. Resample those same eyelets and tapes
 // at the shorter intervals of the original sneakers. Both layers of
 // crossed tape share the same draw call as the cut leather upper.
 const count=pine?3:4,rows=pine?5:6;
 const rim=1696,tape=108,strip=78,end=tape+strip,stride=end+44;
 const per=A.pos.length/6,indices=A.idx.length/2,plain=3120*3;
 const size=rim+rows*end+(rows-1)*strip;
 const valid=per===rim+count*stride-44&&indices===plain+count*900+(count-1)*240;
 const src=valid?size:per;
 const xyz=new Float32Array(6*src),uv=new Float32Array(4*src),tags=new Uint8Array(2*src);
 const ids=new Uint16Array(8*src),weights=new Float32Array(8*src),faces=[];
 for(let j=0;j<2;j++){
  const from=per*j,to=src*j,cut=valid?rim:per;
  xyz.set(A.pos.subarray(3*from,3*(from+cut)),3*to);
  uv.set(A.uv.subarray(2*from,2*(from+cut)),2*to);
  tags.set(A.dye34.subarray(from,from+cut),to);
  const start=indices*j;
  for(let i=start;i<start+(valid?plain:indices);i++)faces.push(A.idx[i]+to-from);
  if(!valid)continue;
  const first=from+rim;
  for(let k=0;k<rows;k++){
   const base=to+rim+k*end+Math.max(0,k-1)*strip;
   for(let sub=0;sub<=(k?1:0);sub++){
    const offset=sub?end-tape:0;
    for(let i=sub?tape:0;i<end;i++){
     // The tape passes alternately over and under, ending at the
     // same pair of punched eyelets as its neighbor.
     const along=i<tape?0:i<tape+26?Math.floor((i-tape)/2)/12:Math.floor((i-tape-26)/4)/12;
     const row=(k-(k&&i>=tape?(sub?1-along:along):0))*(count-1)/(rows-1);
     const lo=Math.min(Math.floor(row),count-2),mix=row-lo;
     const a=first+lo*stride-(lo?44:0)+i,b=a+stride-(lo?0:44),v=base+offset+i;
     for(let n=0;n<3;n++)xyz[3*v+n]=A.pos[3*a+n]*(1-mix)+A.pos[3*b+n]*mix;
     const lift=i<tape?0:Math.sin(Math.PI*along)*(sub?-.00115:.002);
     xyz[3*v+1]+=lift;xyz[3*v+2]+=lift*.56;
     const color=sub?first+end*2:a;
     uv[2*v]=A.uv[2*color];uv[2*v+1]=A.uv[2*color+1];tags[v]=A.dye34[color]
    }
    const p=start+plain;
    for(let i=p+(sub?540:0);i<p+900;i++)faces.push(A.idx[i]-first+base+offset)
   }
  }
 }
 // Both native shoes are narrower through the instep than the stock
 // court last. Shape each section about its own toe-out axis. The raised
 // front lip and arched sole leave contact points at heel and forefoot.
 const smooth=T.MathUtils.smoothstep;
 for(let i=0;i<2*src;i++){
  const j=3*i,X=xyz[j],sign=X<0?-1:1,y=xyz[j+1],z=xyz[j+2];
  const x=sign*X-.12-.04*z,ax=Math.abs(x);
  const ankle=1-smooth(z,.018,.070),front=smooth(z,.044,.100),tip=smooth(z,.126,.180);
  const arch=smooth(z,-.037,.027)*(1-smooth(z,.029,.109));
  const width=female?.880-.115*arch-.061*smooth(z,.105,.163):.919-.068*arch+.070*smooth(z,.084,.154);
  const throat=smooth(y,.049,.088)*ankle,center=1-smooth(ax,.014,.046);
  const rocker=2.16*Math.max(0,z-.128)**2;
  const h=y-rocker,part=smooth(h,.017,.092),upper=smooth(h,.017,.048);
  const heel=(1-smooth(z,-.049,.005))*ankle;
  const tongue=smooth(z,.009,.057)*(1-smooth(z,.050,.088))*center;
  const dip=(female?.018:.020)*ankle+(female? .014:.006)*front;
  const welt=(female?.0012:.0028)*(1-front)+.001*tip;
  const rise=(female?.007:.005)*tip+.0023*arch;
  const collar=heel*(female?.014:0)+(pine?.006:0)*(1-front);
  const shape=part*(collar-dip+(female?.010:.005)*tongue)-upper*((female?.009:.010)*front+.004*smooth(ax,.022,.048))*(1-.42*tip);
  xyz[j]=sign*(.12+.04*z+x*(width+(1-width)*.70*throat));
  // Retain room over the metatarsals and taper towards the toe.
  // The welt and outsole keep their original contact and bend.
  const vamp=smooth(z,.047,.112)*(1-.62*smooth(z,.143,.190));
  const ease=(female?.019:.015)*vamp*smooth(h,.021,.044);
  xyz[j+1]=y+rise+welt*Math.min(h/.019,1)+shape+ease;
  xyz[j+2]=z+.0021*heel*part-(female?.021:.012)*part*(1-ankle)*(1-front);
  if(starter){
   // Cup the bare ankle with the low pair's turned-back padded collar.
   // Keep the tongue clear of the original jean cuff on deep landings.
   const rise=smooth(y,.042,.093)*(1-smooth(z,.012,.065));
   const band=Math.floor((i%src)/40),roll=valid&&band>=20&&band<=22?(band===20?.45:1):0;
   xyz[j]-=sign*x*(rise*.135+roll*.125);
   xyz[j+2]+=smooth(-z,.006,.041)*(.0055*rise+roll*.006);
   if(!female){
    xyz[j+2]+=.0045*smooth(y,.064,.091)*smooth(z,.026,.049)*(1-smooth(z,.058,.087));
    const front=xyz[j+2];
    xyz[j+1]-=.011*smooth(xyz[j+1],.064,.091)*smooth(front,.026,.049)*(1-smooth(front,.058,.087))
   }
  }
  ids[4*i]=+(sign<0)
 }
 for(const [k,a,n] of [['position',xyz,3],['uv',uv,2],['dye34',tags,1],['ids',ids,4],['weights',weights,4]])g.setAttribute(k,new T.BufferAttribute(a,n));
 g.setIndex(faces);g.computeVertexNormals();
 return g
}

// Finish the open throat with separately modelled parts: a stuffed collar
// that meets the ankle, a padded tongue, tied laces with aglets and a heel
// pull. They share the pair's buffers, dye swatches and single draw call.
const RIM746=20;
function dress746(g,female,slip=false,runner=false){
 const {position:p,uv,dye34}=g.attributes,n=p.count/2,I=g.index.array;
 // Measure on the foot stored first, in its own toe-out frame.
 const side=p.getX(0)<0?-1:1;
 const at=i=>{const z=p.getZ(i);return V(side*p.getX(i)-.12-.04*z,p.getY(i),z)};
 const swatch=i=>[uv.getX(i),uv.getY(i),dye34.getX(i)];
 const cloth=swatch(400),tape=slip?swatch(240):swatch(1696+150),metal=swatch(1696);
 const pos=[],map=[],tag=[],tris=[];
 function vertex(v,[a,b,c]){pos.push(v.x,v.y,v.z);map.push(a,b);tag.push(c);return pos.length/3-1}
 // Sweep an elliptical section. frame() returns centre, two radii vectors.
 function sweep(count,seg,frame,color,loop=false){
  const first=pos.length/3;
  for(let i=0;i<count;i++){
   const {c,u,v}=frame(i);
   for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2;vertex(c.clone().addScaledVector(u,Math.cos(a)).addScaledVector(v,Math.sin(a)),color)}
  }
  for(let i=0;i<count-(loop?0:1);i++)for(let k=0;k<seg;k++){
   const a=first+i*seg+k,b=first+i*seg+(k+1)%seg,j=first+((i+1)%count)*seg,c=j+k,d=j+(k+1)%seg;
   tris.push(a,b,c,b,d,c)
  }
  if(!loop)for(const [row,flip] of [[0,true],[count-1,false]]){
   const mid=vertex(frame(row).c,color),o=first+row*seg;
   for(let k=0;k<seg;k++){const a=o+k,b=o+(k+1)%seg;flip?tris.push(mid,b,a):tris.push(mid,a,b)}
  }
 }
 const ring=Array.from({length:40},(_,i)=>at(RIM746*40+i));
 const front=ring.reduce((a,b)=>b.y>a.y?b:a),lip=front.y,lipZ=front.z;
 // Collar: follow the opening around the heel, from eyestay to eyestay.
 const back=ring.map((v,i)=>({v,i})).filter(({v})=>v.z<(female?.027:.033));
 back.sort((a,b)=>a.i-b.i);
 const smooth=T.MathUtils.smoothstep;
 const pad=(i,color,grow,drop)=>{
  const {v}=back[i],prev=back[Math.max(0,i-1)].v,next=back[Math.min(back.length-1,i+1)].v;
  const along=next.clone().sub(prev).normalize();
  const inward=V(-v.x,0,-.002-v.z).addScaledVector(along,-along.dot(V(-v.x,0,-.002-v.z))).setY(0).normalize();
  const end=smooth(Math.min(i,back.length-1-i),-.8,4.5);
  // Fill exactly the space left around the fitted ankle on this last.
  const angle=Math.atan2(v.x/.0195,(v.z+.001)/.0225);
  const ankle=V(.0195*Math.sin(angle),0,-.001+.0225*Math.cos(angle));
  const space=Math.hypot(v.x-ankle.x,v.z-ankle.z);
  const wide=T.MathUtils.clamp((space+.0016)/1.86,.0042,.0098)*grow*(.55+.45*end);
  const up=V(0,1,0);
  return {c:v.clone().addScaledVector(inward,wide*.86).addScaledVector(up,-.0010-drop),u:inward.multiplyScalar(wide),v:up.multiplyScalar((.0060+.22*wide)*grow*(.45+.55*end))}
 };
 sweep(back.length,12,i=>pad(i,cloth,1,0),cloth);
 // A narrow bound edge along the padding, just inside the topline.
 sweep(back.length,6,i=>{
  const {c,u,v}=pad(i,cloth,1,0);
  return {c:c.clone().addScaledVector(u,-.72).addScaledVector(v,.80),u:u.multiplyScalar(.21),v:v.multiplyScalar(.17)}
 },cloth);
 // Tongue: a stuffed panel leaning from under the laces to the shin.
 const tall=female?.009:.012,rows=16,tongue=pos.length;
 sweep(rows,22,i=>{
  const t=i/(rows-1),rise=lip-.034+(tall+.034)*t,round=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-.70)/.305),2.4)));
  const z=lipZ-.0065-.0135*t*t+.0025*t;
  return {c:V(0,rise,z),u:V((.0190+.0045*t)*(.30+.70*round),0,0),v:V(0,.0014,.0046*(.35+.65*round))}
 },cloth);
 // Wrap the panel around the front of the shin.
 for(let i=tongue;i<pos.length;i+=3)pos[i+2]-=15*pos[i]*pos[i];
 // Read the surface under the bow, including the crossed laces.
 const tops=[];
 for(let i=0;i<I.length;i+=3){
  if(I[i]>=n)continue;
  const a=at(I[i]),b=at(I[i+1]),c=at(I[i+2]);
  if(Math.max(a.y,b.y,c.y)<.035||Math.min(a.z,b.z,c.z)>.12||Math.max(a.z,b.z,c.z)<.02)continue;
  tops.push([a,b,c])
 }
 function surface(x,z){
  let y=.03;
  for(const [a,b,c] of tops){
   const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-12)continue;
   const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d,v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d;
   if(u<0||v<0||u+v>1)continue;
   y=Math.max(y,u*a.y+v*b.y+(1-u-v)*c.y)
  }
  return y
 }
 function cord(points,color,w=.00235,h=.00125,seg=8){
  sweep(points.length,seg,i=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dir=b.clone().sub(a).normalize();
   const across=V(dir.z,0,-dir.x);if(across.lengthSq()<1e-8)across.set(1,0,0);across.normalize();
   const up=dir.clone().cross(across).normalize();
   return {c:points[i],u:across.multiplyScalar(w),v:up.multiplyScalar(h)}
  },color)
 }
 const z0=lipZ+(female?.0125:.0115),y0=surface(0,z0)+.0022;
 const drape=(x,z,lift)=>V(x,Math.max(surface(x,z)+.0014,y0-.62*Math.abs(x))+lift,z);
 if(!slip){
 for(const s of [-1,1]){
  // Loops spread sideways and fall over the quarter panels.
  const loop=[];
  for(let i=0;i<=16;i++){
   const t=i/16,r=Math.pow(Math.sin(Math.PI*t),.82);
   loop.push(drape(s*.0270*r,z0+.0078*Math.sin(2*Math.PI*t)+.0045*r,.0026*r+.0010))
  }
  cord(loop,tape);
  const tail=[];
  for(let i=0;i<=8;i++){const t=i/8;tail.push(drape(s*(.0015+.0175*t+.004*Math.sin(Math.PI*t)),z0+.0265*t,.0011))}
  cord(tail,tape);
  // The plastic tip carries on in the direction of the lace.
  const last=tail[8],step=last.clone().sub(tail[7]).normalize();
  cord([last.clone().addScaledVector(step,-.0008),last.clone().addScaledVector(step,.0052)],metal,.00108,.00108)
 }
 cord([V(-.0034,y0+.0013,z0+.0004),V(-.0012,y0+.0026,z0),V(.0012,y0+.0026,z0),V(.0034,y0+.0013,z0-.0004)],tape,.0042,.0027,10);
 }
 // Webbing pull stitched to the back seam.
 const heel=ring.reduce((a,b)=>b.z<a.z?b:a),hy=heel.y,hz=heel.z;
 if(!runner&&!slip)cord([V(0,hy-.017,hz-.0088),V(0,hy-.008,hz-.0072),V(0,hy+.001,hz-.0054),V(0,hy+.0072,hz-.0030),V(0,hy+.0080,hz-.0004),V(0,hy+.0048,hz+.0016),V(0,hy-.001,hz+.0022)],tape,.0044,.0009);
 // Copy each new part to both feet. Mirroring reverses the winding.
 const extra=pos.length/3,size=2*(n+extra),dst=new T.BufferGeometry();
 const add=(k,itemSize,fill)=>{
  const src=g.attributes[k].array,out=new src.constructor(size*itemSize);
  for(let j=0;j<2;j++){
   const to=j*(n+extra);
   out.set(src.subarray(j*n*itemSize,(j+1)*n*itemSize),to*itemSize);
   for(let i=0;i<extra;i++)fill(out,(to+n+i)*itemSize,i,j)
  }
  dst.setAttribute(k,new T.BufferAttribute(out,itemSize))
 };
 const foot=j=>p.getX(j*n)<0?-1:1;
 add('position',3,(a,o,i,j)=>{const x=pos[3*i],z=pos[3*i+2];a[o]=foot(j)*(.12+.04*z+x);a[o+1]=pos[3*i+1];a[o+2]=z});
 add('uv',2,(a,o,i)=>{a[o]=map[2*i];a[o+1]=map[2*i+1]});
 add('dye34',1,(a,o,i)=>{a[o]=tag[i]});
 add('ids',4,(a,o,i,j)=>{a[o]=+(foot(j)<0)});
 add('weights',4,()=>{});
 const faces=[];
 for(const v of I)faces.push(v<n?v:v+extra);
 for(let j=0;j<2;j++){
  const o=j*(n+extra)+n;
  for(let i=0;i<tris.length;i+=3)foot(j)>0?faces.push(o+tris[i],o+tris[i+1],o+tris[i+2]):faces.push(o+tris[i],o+tris[i+2],o+tris[i+1])
 }
 dst.setIndex(faces);dst.computeVertexNormals();g.dispose();
 return dst
}

function applyInk(g,row,far,female){
 const pos=g.attributes.position.array,n=pos.length/3,uv=g.attributes.uv.array,tags=g.attributes.dye34.array;
 const atlas=archivePair(row,far,female)||shoeInk({pos:[],nrm:[],uv:[],idx:[],skin:true},row.name,!far);
 if(row.edition){hardwareFit(atlas,row,female);bootParts(atlas,row,female,far);if(row.grade158)seatTrim158(atlas,g,row)}
 const high=row.cut==='hightops',plank=row.sku==='P130';
 const paint=atlas.img.getContext('2d'),s=atlas.img.width/256;
 // Solid hardware swatches for laces and eyelets, off the printed panel.
 const trim=row.trim|| (plank?['#061f51','#18f7cf','#b8fefa','#1a76af']:high?['#121331','#2ff7e3','#ff3e97','#273371']:['#301240','#54eaff','#d5faff','#7424b2']);
 paint.save();paint.resetTransform();
 for(let j=0;j<4;j++){paint.fillStyle=trim[j];paint.fillRect((160+22*j)*s,239*s,20*s,17*s)}
 paint.restore();
 for(let i=0;i<n;i++){
  const x=Math.abs(pos[i*3])-.12-.04*pos[i*3+2],y=pos[i*3+1],z=pos[i*3+2];
  let u=(z+.10)*816,v=228-y*(high?1040:1375);
  if(y<.022)v=226-y*1760;
  if(row.sku==='P069'||row.sku==='N104'){
   const holo=row.sku==='P069';
   v=y<.005?225:y<.015?205:y<.022?186:y<(holo?.04:.044)?159:y<(holo?.063:.073)?130:90;
   if(holo&&y>.106)v=49;
   if(!holo&&y>.081)v=49
  }
  if(tags[i]===1||tags[i]===2&&y>.033){
   u=170+22*(tags[i]===1?1:2);v=247
  }else if(Math.abs(x)<.023&&y>.036&&z>.042){
   u=170+22*3;v=247
  }
  uv[2*i]=T.MathUtils.clamp(u,1,254)/256;uv[2*i+1]=T.MathUtils.clamp(v,1,254)/256
 }
 if(row.sku==='N075'){
  // Lift the sole onto the wheel trucks. Keep the padded ankle in contact.
  for(let j=1;j<pos.length;j+=3)pos[j]+=.024-.012*T.MathUtils.smoothstep(pos[j],.065,.12)
 }
 if(row.sku==='P112'){
  for(let j=0;j<pos.length;j+=3){
   const z=pos[j+2],x=pos[j]-.12*Math.sign(pos[j]),k=T.MathUtils.smoothstep(z,.084,.19);
   pos[j]-=.21*x*k;
   pos[j+1]+=.008*k*k+.007*T.MathUtils.smoothstep(z,-.024,.016)*(1-T.MathUtils.smoothstep(z,.036,.097))
  }
 }
 if(atlas.pos.length){
  const extra=atlas.pos.length/3;
  for(const [key,size,suffix] of [['position',3,atlas.pos],['uv',2,atlas.uv],['ids',4],['weights',4],['motion516',4,atlas.motion516],['dye34',1]]){
   const data=new Float32Array((n+extra)*size);
   if(g.attributes[key])data.set(g.attributes[key].array);
   if(suffix)data.set(suffix,n*size);
   if(key==='ids')for(let j=0;j<extra;j++)data[(n+j)*4]=+(atlas.pos[3*j]<0);
   g.setAttribute(key,new T.BufferAttribute(data,size))
  }
  g.setIndex([...g.index.array,...Array.from(atlas.idx,i=>n+i)]);
  g.deleteAttribute('normal');g.computeVertexNormals()
 }
 return atlas.img
}
// Hardware from the shop's 24K Sneakers. Each row stores one connected
// detail of the left shoe in tenths of a millimetre. The opposite foot
// shares the motif, with reversed winding. Only the crest, side stripe,
// inset stones and tongue badge are needed from the original GLB.
const insignia=[
 [1598,1156,-359,1671,1313,-363,1818,1352,-414,1930,1243,-472,1921,1068,-494,1799,959,-464,1656,998,-403,1661,1070,201,1804,1339,234,2078,1396,182,2277,1199,84,2250,896,14,2018,714,24,1756,792,107,1855,806,774,1947,969,813,2125,994,820,2253,860,789,2236,669,744,2086,565,718,1917,626,731,1962,666,1466,1965,672,1467,1971,673,1468,1976,668,1468,1975,661,1467,1970,658,1466,1964,660,1466],
 [2076,1026,455,2076,1230,406,2076,1379,271,2076,1434,87,2076,1379,-97,2076,1230,-232,2076,1026,-281,2076,822,-232,2076,672,-97,2076,618,87,2076,672,271,2076,822,406,2140,1026,455,2140,1230,406,2140,1379,271,2140,1434,87,2140,1379,-97,2140,1230,-232,2140,1026,-281,2140,822,-232,2140,672,-97,2140,618,87,2140,672,271,2140,822,406],
 [2119,1026,370,2119,1183,332,2119,1298,228,2119,1340,87,2119,1298,-55,2119,1183,-158,2119,1026,-196,2119,869,-158,2119,754,-55,2119,712,87,2119,754,228,2119,869,332,2183,1026,370,2183,1183,332,2183,1298,228,2183,1340,87,2183,1298,-55,2183,1183,-158,2183,1026,-196,2183,869,-158,2183,754,-55,2183,712,87,2183,754,228,2183,869,332],
 [2162,1026,285,2162,1235,148,2162,1155,-73,2162,897,-73,2162,817,148,2226,1026,285,2226,1235,148,2226,1155,-73,2226,897,-73,2226,817,148],
 [2205,1026,200,2205,1145,122,2205,1099,-4,2205,952,-4,2205,907,122,2269,1026,200,2269,1145,122,2269,1099,-4,2269,952,-4,2269,907,122],
 [1037,1584,1015,1074,1725,967,1173,1829,931,1310,1867,918,1446,1829,931,1546,1725,967,1583,1584,1015,1546,1442,1064,1446,1338,1099,1310,1301,1112,1173,1338,1099,1074,1442,1064,1037,1610,1079,1074,1752,1030,1173,1855,995,1310,1893,982,1446,1855,995,1546,1752,1030,1583,1610,1079,1546,1469,1127,1446,1365,1163,1310,1327,1176,1173,1365,1163,1074,1469,1127],
 [1172,1626,1049,1270,1766,1001,1428,1712,1020,1428,1539,1079,1270,1486,1097,1172,1652,1113,1270,1792,1065,1428,1739,1083,1428,1566,1142,1270,1512,1161],
 [1990,483,240,2004,529,240,2043,529,240,2057,483,240,2057,357,240,2043,312,240,2004,312,240,1990,357,240,1990,483,360,2004,529,360,2043,529,360,2057,483,360,2057,357,360,2043,312,360,2004,312,360,1990,357,360],
 [2032,483,640,2046,529,640,2085,529,640,2099,483,640,2099,357,640,2085,312,640,2046,312,640,2032,357,640,2032,483,760,2046,529,760,2085,529,760,2099,483,760,2099,357,760,2085,312,760,2046,312,760,2032,357,760],
 [2049,483,1032,2063,529,1037,2099,529,1050,2113,483,1054,2113,357,1054,2099,312,1050,2063,312,1037,2049,357,1032,2010,483,1146,2024,529,1150,2060,529,1163,2074,483,1168,2074,357,1168,2060,312,1163,2024,312,1150,2010,357,1146],
 [1997,486,1432,2011,532,1437,2047,532,1450,2061,486,1454,2061,360,1454,2047,315,1450,2011,315,1437,1997,360,1432,1958,486,1546,1972,532,1550,2008,532,1563,2022,486,1568,2022,360,1568,2008,315,1563,1972,315,1550,1958,360,1546]
];
function jewelry(g,female){
 const {position:p}=g.attributes,count=p.count,extra=388;
 const indices=[...g.index.array];
 for(const key of ['position','uv','ids','weights','dye34']){
  const attr=g.attributes[key],size=attr.itemSize,data=new attr.array.constructor((count+extra)*size);
  data.set(attr.array);g.setAttribute(key,new T.BufferAttribute(data,size))
 }
 const {position,uv,ids,dye34}=g.attributes;
 let top=count;
 // Sample the actual outsole rather than assuming shoes have the same
 // radius at each stud. Narrower lasts have a more pronounced instep.
 function rim(z){
  let width=0;
  for(let i=120;i<160;i++){
   const a=i,b=i===159?120:i+1,l=p.getZ(a),r=p.getZ(b);
   if((z-l)*(z-r)>0||l===r)continue;
   width=Math.max(width,Math.abs(p.getX(a)+(p.getX(b)-p.getX(a))*(z-l)/(r-l))-.12-.04*z)
  }
  return width
 }
 for(const sign of [-1,1])for(const [id,shape] of insignia.entries()){
  const n=id===0?7:shape.length/6,rings=shape.length/(3*n),from=top;
  const tri=(a,b,c)=>sign<0?indices.push(from+a,from+b,from+c):indices.push(from+a,from+c,from+b);
  const slot=[0,1,6,4,2,1,2,3,3,3,3][id];
  for(let j=0;j<shape.length;j+=3){
   const a=shape[j]*.1,b=shape[j+1]*.1,c=shape[j+2]*.1;
   let x,y,z;
   if(id>=7){
    z=.001*(c-7);
    x=rim(z)+.00072*(a-[202,206.3,207.5,201.7][id-7]);
    y=.001*(11+(b-42)*.49)+2.16*Math.max(0,z-.128)**2
   }else if(id===5||id===6){
    x=(a-130)*.00048;y=.120+.00044*(b-160);
    z=(female?.066:.070)+.00056*(c-102)-5*x*x-.36*(y-.120)
   }else{
    z=c*.00066-.003;
    y=b*.00055;
    x=(female?.032:.034)+(a-200)*.00064+.17*Math.abs(z)-.08*(y-.055);
    if(id===0){
     const line=Math.floor(j/21);
     z=c*.00091;
     x=(a-[177,196,205,197][line])*.00032+rim(z)*.865;
     y=(b-66)*.00049+.027
    }
   }
   position.setXYZ(top,sign*(.12+x+.04*z),y,z);
   uv.setXY(top,(slot+.5)/8,.5);dye34.setX(top,id===4||id===6?1:2);ids.setX(top,+(sign<0));top++
  }
  for(let r=0;r<rings-1;r++)for(let i=0;i<n;i++){
   const a=n*r+i,b=n*r+(i+1)%n;tri(a,b,a+n);tri(a+n,b,b+n)
  }
  const back=(rings-1)*n;
  for(let i=2;i<n;i++){tri(0,i,i-1);tri(back,back+i-1,back+i)}
 }
 g.setIndex(indices)
}
function polish(g,row,female,far){
 const gold=row.gilded;
 const swatch=document.createElement('canvas');swatch.width=32;swatch.height=4;
 const paint=swatch.getContext('2d');
 const colors=gold?['#43220d','#d39f36','#d3c790','#ab6410','#d3b455','#9a5616','#0e1021','#f2ce66']:
  ['#131a2a','#4e3227','#805237','#0d1019','#ffffff','#303037','#1b1920','#c0af8f'];
 colors.forEach((color,i)=>{paint.fillStyle=color;paint.fillRect(4*i,0,4,4)});
 const {position:p,dye34:tags,uv}=g.attributes;
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),x=p.getX(i),y=p.getY(i),s=Math.sign(x);
  const local=x*s-.12-.04*z,k=i%(p.count/2);
  let col;
  if(gold){
   col=k<400?[0,0,0,1,1,3,3,1,2,2][Math.floor(k/40)]:k<960?
    [3,4,4,4,4,4,4,4,4,6,6,6,6,6][Math.floor((k-400)/40)]:
    tags.getX(i)===1?1:tags.getX(i)===2?0:z<.024?6:4;
   if(k>=720&&k<960)col=6;
   if(k>=960&&tags.getX(i)===2&&y>.085)col=6
  }else{
   const t=T.MathUtils.smoothstep(z,.090,.175);
   const waist=T.MathUtils.smoothstep(z,-.005,.019)*(1-T.MathUtils.smoothstep(z,.024,.102));
   const heel=1-T.MathUtils.smoothstep(z,-.008,.025);
   const upper=T.MathUtils.smoothstep(y,.022,.065);
   const toe=Math.max(0,z-.130);
   const line=T.MathUtils.smoothstep(y,.05,.102);
   const tip=Math.max(0,y-.080);
   p.setXYZ(i,s*(.12+.04*z+local*(1-.145*t-.075*waist-.09*line)),
     y*(1-.012*t)+.008*waist*(1-upper)+.002*heel*upper-.55*tip, z+toe*.20);
   col=k<400?[0,0,0,0,0,1,1,2,1,1][Math.floor(k/40)]:k<960?4:
    tags.getX(i)===1?5:tags.getX(i)===2?3:4;
   if(k>=960&&k<1696)col=4;
   if(tags.getX(i)===1||col===4&&k>=960)tags.setX(i,0)
  }
  uv.setXY(i,(col+.5)/8,.5)
 }
 if(gold&&!far)jewelry(g,female);
 g.deleteAttribute('normal');g.computeVertexNormals();
 return swatch
}
function burnish(mat,gold){
 const key=mat.customProgramCacheKey(),base=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>key+(gold?'/gilded':'/oxford');
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   {
    vec3 last=rest34*1000.;
    float z=last.z,h=last.y,x=abs(abs(last.x)-120.-.04*z);
    float grain=sin(h*1.86+z*.38)*cos((z+x)*1.71-h*.45);
    float nearDetail=1.-smoothstep(1.,4.,max(fwidth(z),fwidth(h)));
    float leather=1.-step(.5,mask34);
    float cap=abs(z-144.+.012*x*x);
    float thread=1.-smoothstep(.38,1.,abs(3.-cap));
    float over=1.-smoothstep(.13,.22,abs(fract((x+.62*h)*.28)-.5));
    float outline=(1.-smoothstep(.42,2.25,cap))*.45;
    float patina=1.+nearDetail*(.03*grain+thread*over*.20-.15*thread)-outline;
    ${gold?`
     float plating=smoothstep(.27,.58,dye.r);
     diffuseColor.rgb*=mix(1.,patina,leather);
     metalnessFactor=.41*plating;
     roughnessFactor=.55-.26*plating;
    `:`
     if(coord.x<.5||coord.x>.625)diffuseColor.rgb=pow(dye.rgb,vec3(2.2));
     else diffuseColor.rgb*=patina*(.86+.20*smoothstep(130.,185.,z));
     roughnessFactor=mix(.52,.35-.08*smoothstep(110.,170.,z),leather);
    `}
   }
  `)
 }
}
function build(sku,female,far,row){
 if(row.source158)return row.source158;
 const formal=row.gilded||row.oxford;
 const starter=row.grade158||formal||row.ink||['shoes/sneakers','shoes/runners','shoes/skate'].includes(sku);
 if(!starter&&!shoe70(sku))throw Error('Not a verified SKU');
 // fit17 replaces the entire shoe surface for closed shoes. Its only inherited datum is the name of each foot.
 const x={slot:'shoes',t:[[],[]],e:{},A:{skin:true,joints:[0,1],names:['LeftFoot','RightFoot']}};
 if(starter){
  // Use the exact untinted Classic court last and its own non-luminous
  // piping, laces, metal eyelets and rubber. Only the upper is dyed.
  const cut=row.grade158||formal||row.ink?row.cut:sku.slice(6);
  fitShoes36(loom,x,{sku:'basic-'+cut,cut:row.edition==='cowboy'?'skate':cut==='dress'?'sneakers':cut,edition35:['P049','N033'].includes(sku)?'ink':'',price:0},[.91,.7,.52]);
  x.item34={sku,slot:'shoes',cut,name:row.grade158||formal||row.ink?row.name:cut==='skate'?'Skate slip-ons':cut==='runners'?'Running shoes':'Sneakers',price:0,color:'#ffffff'}
 }else fit17({parts:[x],skin:[.91,.7,.52]},plan17({city17:[{sku,color:entry[sku].color}]}));
 const {A,item34}=x;
 if(!A.low41&&item34?.cut!=='hightops'||!item34)throw Error('Missing store item');
 // The distance model keeps its original silhouette and sole contacts.
 const last=tailor(A,female,sku==='pineslip',starter);
 // Slips have a bound panel and gussets. Only the ink edition has
 // eyelets. Use the runner opening for the padded high-top collar.
 const slip=row.grade158&&row.cut==='skate'||row.edition==='cowboy'||row.edition==='loafers'||sku==='shoes/skate'||row.gilded||!starter&&item34.cut==='skate'&&item34.edition35!=='ink';
 const g=far?last:dress746(last,female,slip,formal||row.ink||['runners','hightops'].includes(item34.cut));
 // A tiny lookup table of discrete dye swatches. Sampling its mips with
 // anisotropic filtering can return black on WebKit or bleed into other
 // swatches. Keep the full palette. The detail maps are independent.
 if(row.grade158&&row.cut==='dress')polish(g,row,female,far);
 const tex=new T.Texture(formal?polish(g,row,female,far):row.ink?applyInk(g,row,far,female):A.img);tex.flipY=false;
 if(row.ink)tex.anisotropy=4;
 else{tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}
 tex.needsUpdate=true;
 const points=[[],[]];
 const {ids,weights,position}=g.attributes;
 for(let i=0;i<position.count;i++){
  const side=+(position.getX(i)<0),toe=row.sku==='N075'?0:T.MathUtils.smoothstep(position.getZ(i),.049,.155);
  ids.setY(i,2+side);weights.setX(i,1-toe);weights.setY(i,toe);
  if(position.getY(i)<.038)points[side].push({v:V().fromBufferAttribute(position,i),toe:weights.getY(i)})
 }
 return {g,tex,item34,points,users:0}
}
// Shade the cut panels in bind coordinates, so trim and topstitch stay
// registered while the foot rolls. Fade subpixel detail at game distance.
// Dye selection, the metal eyelet response and the store glow still use
// their original channels and the existing City material.
function panels(mat){
 const key=mat.customProgramCacheKey(),base=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>key+'/court703';
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   {
   vec3 last=rest34*1000.;
   float z=last.z,h=last.y,x=abs(abs(last.x)-120.-.04*z);
   float edge=abs(h-22.-6.*smoothstep(128.,180.,z));
   float cap=z-145.+x*x*.010;
   float stay=-z-15.+.43*(h-54.)+.0035*(h-54.)*(h-54.);
   float tongue=min(24.-x+.024*(z-84.),min(147.-z-.008*x*x,z-26.));
   float quarter=abs(z+1.38*h-136.)*.61+max(0.,32.-h)+max(0.,h-85.);
   float seam=min(abs(cap),abs(stay));
   float pixel=max(.15,max(fwidth(z),fwidth(h)));
   float close=1.-smoothstep(1.,4.,pixel);
   float stitch=smoothstep(.12,.32,fract(.16*h-.072*z))*smoothstep(.05,.22,1.-fract(.16*h-.072*z));
   float thread=(1.-smoothstep(.45,1.5,abs(seam-3.)))*stitch;
   float panel=1.-smoothstep(-2.,1.,max(cap,stay));
   float trim=1.-smoothstep(1.,4.,abs(tongue));
   float recessed=(1.-smoothstep(0.,3.,seam))*.44+trim*.38;
   float shade=1.10-.22*panel-.25*smoothstep(0.,7.,tongue)-.28*(1.-smoothstep(0.,6.,edge));
   float grain=sin(h*1.86+z*.38)*cos((z+x)*1.71-h*.45);
   float detail=shade-.23*(1.-smoothstep(0.,5.,quarter))*smoothstep(26.,38.,x)-.18*(1.-smoothstep(1.,6.,seam))+close*(.055*grain+.44*thread-recessed);
   float fabric=1.-step(.5,mask34);
   float solid=1.-step(.5,abs(mask34-2.));
   float sole=1.-smoothstep(18.,25.,h);
   float rubber=mix(.65,.88,smoothstep(3.,12.,h))-.27*(1.-smoothstep(.0,2.,abs(h-7.)));
   float grit=sin(z*.97+x*1.18)*sin((x-z)*1.9);
   float lace=.64+.10*close*grit;
   diffuseColor.rgb*=mix(1.,detail,fabric)*mix(1.,mix(lace,rubber,sole),solid);
   roughnessFactor-=fabric*.15*(1.-panel);
   }
  `);
 }
}

function instance(shared,row,quiet){
 const {sku}=row,{g,tex}=shared;
 const color=row.color||shared.item34.color;
 const look=row.grade158||row.open||row.ink||row.gilded||row.source==='classic'?null:plan17({city17:[{sku,color}]});
 const item34={...shared.item34,...row.grade158?{sku,name:row.name,cut:row.cut,tall158:row.tall158,slot:"shoes"}:{},color:look?.shoeColor||color,...quiet?{noSparks34:true}:{}};
 const dye=look?look.cityPieces17.shoes.dye.main:parseInt(color.slice(1),16);
 const mat=coastOutfit('shoes',tex,row.open?{FLEX:1}:{FLEX:1,WEAVE:1},T.DoubleSide,{
  lining516:{value:V(1,1,1)},time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)},glow516:{value:new Float32Array(4)},
  bones:{value:new Float32Array(336)},base:{value:V((dye>>16&255)/255,(dye>>8&255)/255,(dye&255)/255)},accent:{value:V(.91,.7,.52)},bias:{value:LAYER.shoes}
 },vs,fs);
 // Restore the original printed City fabric in the foot's own rest coordinates.
 if(row.printCity158){
  const p=row.printCity158;
  mat.defines.CITY17=1;
  Object.assign(mat.uniforms,{cityColor:{value:V(...p.color)},cityContrast:{value:V(...p.trim)},cityCode:{value:new T.Vector2(p.id,p.slot)}})
 }
 if(row.grade158&&row.accent)mat.uniforms.accent.value.set(...row.accent.slice(1).match(/../g).map(n=>parseInt(n,16)/255));
 const mesh=new T.Mesh(g,mat);mesh.name=sku;mesh.frustumCulled=false;
 if(row.ink||row.gilded||row.grade158&&row.open&&row.edition){
  mat.uniforms.glow516.value[0]=row.glow||0;
  mat.uniforms.accent.value.setScalar(1);
  if(row.dye){
   mat.defines.VAULT_DYE21=1;
   mat.uniforms.vaultDye21={value:V(...row.dye.slice(1).match(/../g).map(x=>parseInt(x,16)/255))}
  }
  const base=mat.onBeforeCompile;
  mat.onBeforeCompile=function(shader,r){
   base.call(this,shader,r);
   shader.fragmentShader=shader.fragmentShader.replace('vec4 dye=texture2D(map,coord);',
    'vec2 dx=dFdx(coord),dy=dFdy(coord);vec4 dye=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,coord,0.):textureGrad(map,coord,dx,dy);')
  };
  mat.customProgramCacheKey=()=>'printed-sneakers'
 }
 mesh.userData.item34=item34;castOutfit(mesh,vs);
 if(row.sku==='P069'||row.sku==='P050'){
  const prior=mat.onBeforeCompile,holo=row.sku==='P069';
  mat.customProgramCacheKey=()=>holo?'iridescent-highs':'tidal-gauge';
  mat.onBeforeCompile=function(shader,r){
   prior.call(this,shader,r);
   shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    ${holo?`float shift=.26+.23*sin(glow516.y*3.+rest34.z*16.+normalize(vNormal).z);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.brg,shift);
    roughnessFactor*=.8;`:`if(rest34.y>.063&&rest34.y<.112&&rest34.z<.034){
     float edge=.083+.009*sin(glow516.y*3.+rest34.x*34.);
     float glass=1.-smoothstep(.0008,.003,abs(edge-rest34.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.88,.96),.79*glass);
     roughnessFactor*=.57;
    }`}
    `)
  }
 }
 if(row.open)shared.finish(mat);
 else{finish34(mat,item34,'fabric',mesh);if(row.gilded||row.oxford)burnish(mat,row.gilded);else if(shared.finish)shared.finish(mat);else panels(mat)}
 return mesh
}
// The two original GLBs include their shoes within the body triangles.
// Keep everything above the lower trouser cuff (male) or ankle (female).
// Split boundary faces exactly at a horizontal section, tapering the last
// ring into the closed shoe's throat. The source geometry is never modified.
function cuff(source,feet,female,tall){
 const cut=female?.139:.144,start=female?.171:.200;
 const limit=tall&&!female ? .267 : start;
 const attrs=source.attributes,src=source.index.array;
 const additions=Object.fromEntries(Object.keys(attrs).map(k=>[k,[]]));
 const edges=new Map(),tris=[],ring=new Set(),count=attrs.position.count;
 const cuts=count<10000?[cut,cut+.37*(start-cut),cut+.72*(start-cut),Infinity]:[cut,Infinity];
 const y=i=>attrs.position.getY(i);
 function split(i,j,plane){
  if(i>j)[i,j]=[j,i];
  const key=(plane*count+i)*count+j;
  if(edges.has(key))return edges.get(key);
  const u=(cuts[plane]-y(i))/(y(j)-y(i)),idx=count+edges.size;
  edges.set(key,idx);
  for(const [k,{array:a,itemSize:n}] of Object.entries(attrs))for(let p=0;p<n;p++){
   const v=a[i*n+p],w=a[j*n+p];
   additions[k].push(k==='skinIndex'||k==='tangent'&&p===3?v:v+(w-v)*u)
  }
  if(!plane)ring.add(idx);
  else{
   const all=new Map();
   for(const end of [i,j])for(let k=0;k<4;k++){
    const id=attrs.skinIndex.array[4*end+k],amount=attrs.skinWeight.array[4*end+k]*(end===i?1-u:u);
    all.set(id,(all.get(id)||0)+amount)
   }
   const top=Array.from(all).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((total,r)=>total+r[1],0);
   for(let k=0;k<4;k++){
    additions.skinIndex[4*(idx-count)+k]=top[k]?.[0]||0;
    additions.skinWeight[4*(idx-count)+k]=(top[k]?.[1]||0)/sum
   }
  }
  return idx
 }
 for(let j=0;j<src.length;j+=3){
  const a=src[j],b=src[j+1],c=src[j+2];
  const low=Math.min(y(a),y(b),y(c)),high=Math.max(y(a),y(b),y(c));
  if(low>=cuts[cuts.length-2]){tris.push(a,b,c);continue}
  if(high<cut)continue;
  for(let k=0;k+1<cuts.length;k++){
   const lo=cuts[k],hi=cuts[k+1];if(low>=hi||high<lo)continue;
   const poly=[];
   for(const [i,j] of [[a,b],[b,c],[c,a]]){
    const u=y(i),v=y(j);
    if(u>=lo&&u<hi)poly.push(i);
    if(u<lo&&v>=lo)poly.push(split(i,j,k));
    if((u<hi)!==(v<hi))poly.push(split(i,j,k+1));
    if(u>=lo&&v<lo)poly.push(split(i,j,k))
   }
   for(let i=1;i+1<poly.length;i++)tris.push(poly[0],poly[i],poly[i+1])
  }
 }
 const g=new T.BufferGeometry();g.setIndex(tris);
 for(const [k,{array:a,itemSize:n,normalized}] of Object.entries(attrs)){
  const dst=new a.constructor(a.length+additions[k].length);dst.set(a);dst.set(additions[k],a.length);
  g.setAttribute(k,new T.BufferAttribute(dst,n,normalized))
 }
 const {position:p,skinIndex:ids,skinWeight:wt}=g.attributes;
 for(let j=0;j<p.count;j++){
  const h=p.getY(j);if(h>=limit||j<count&&h<cut)continue;
  const f=feet[+(p.getX(j)<0)],v=V().fromBufferAttribute(p,j);
  const taper=Math.max(0,Math.min(1,(start-h)/(start-cut)));
  const local=v.clone().applyMatrix4(f.inverse);
  const dx=local.x,dz=local.z+(female?.017:.003),angle=Math.atan2(dx/.038,dz/.05);
  // With no separate trouser layer the original ankle surface remains visible.
  // A high boot needs that same cuff tucked into its shaft on toe-off.
  const fittedHeight=v.y+(.049*f.bindScale-v.y)*taper;
  const tuck=tall?1-T.MathUtils.smoothstep(fittedHeight,female?.158:.184,female?.192:.267):0;
  const inset=V((.023+.001*tuck)*Math.sin(angle),.049,.004-.010*tuck+(.029+.002*tuck)*Math.cos(angle)).applyMatrix4(f.fit);
  v.lerp(inset,Math.max(tuck,female?taper:taper+.204*Math.sin(Math.PI*taper)));
  p.setXYZ(j,v.x,fittedHeight,v.z);
  const foot=f.index,blend=Math.max(tuck,T.MathUtils.smoothstep(taper,.08,.52));
  const weights=new Map([[foot,blend]]);
  if(!ring.has(j))for(let k=0;k<4;k++){
   const bone=ids.array[j*4+k];weights.set(bone,(weights.get(bone)||0)+(1-blend)*wt.array[j*4+k])
  }
  const sorted=[...weights.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const total=sorted.reduce((a,b)=>a+b[1],0);
  for(let k=0;k<4;k++){ids.array[j*4+k]=sorted[k]?.[0]||0;wt.array[j*4+k]=(sorted[k]?.[1]||0)/total}
 }
 return g
}
function sockets(actor,female,shared){
 const {man,bones}=actor,sk=man.skeleton;
 return ['Left','Right'].map((side,i)=>{
  const sign=i?-1:1,idx=sk.bones.indexOf(bones[side+'Foot']),invBind=sk.boneInverses[idx];
  const origin=V().setFromMatrixPosition(invBind.clone().invert());
  const toe=V().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(bones[side+'ToeBase'])].clone().invert());
  const forward=toe.sub(origin).setY(0).normalize();
  // Foot-to-toe axis, heel and toe extents measured from the original bind surfaces.
  const scale=female?1.072:1.20,angle=Math.atan2(forward.x,forward.z)-sign*Math.atan(.04);
  origin.setY(0).addScaledVector(forward,female?.0234:.0040).addScaledVector(V(forward.z,0,-forward.x),sign*(female?.0038:.0066));
  const fit=M().makeTranslation(origin.x,0,origin.z).multiply(M().makeRotationY(angle)).multiply(M().makeScale(scale,scale,scale));
  // Scale the worn pair about the two ankle pivots independently.
  // Keep the unscaled bind frame for cuff fitting and pattern coordinates.
  const grade=shared.grade??1;
  const inverse=fit.clone().invert(),socket=fit.clone().scale(V(grade,grade,grade)).multiply(M().makeTranslation(-sign*.12,0,0));
  const points=shared.points[i],toeBone=bones[side+'ToeBase'],toeIBM=sk.boneInverses[sk.bones.indexOf(toeBone)];
  const original=[],body=man.geometry.attributes.position;
  for(let v=0;v<body.count;v++)if(body.getY(v)<.047&&body.getX(v)*sign>0)original.push(v);
  return {fit,inverse,socket,sign,index:idx,invBind,bindScale:scale,scale:scale*grade,angle,origin,points,original,foot:bones[side+'Foot'],matrix:M(),toeBone,toeIBM,toeMatrix:M()}
 })
}
// The shoe mesh is shared across actors. Pack contacts only once, and
// avoid evaluating the other joint for the rigid forefoot and heel.
// The blended zone keeps the exact foot/toe interpolation of the shader.
const soleCache124=new WeakMap();
function sole124(points){
 let sample=soleCache124.get(points);
 if(sample)return sample;
 let heel=0,tip=0;
 for(const {toe} of points){
  if(toe===0)heel+=3;
  else if(toe===1)tip+=3
 }
 const data=new Float64Array(heel+tip+4*(points.length-(heel+tip)/3));
 let back=0,front=heel,flex=heel+tip;
 for(const {v,toe} of points){
  let i;
  if(toe===0){i=back;back+=3}
  else if(toe===1){i=front;front+=3}
  else{i=flex;flex+=4;data[i+3]=toe}
  data[i]=v.x;data[i+1]=v.y;data[i+2]=v.z
 }
 sample={data,heel,ball:heel+tip};
 soleCache124.set(points,sample);
 return sample
}
// Prebind the original sole vertices to their actual influencing joints.
// At draw time each row supplies only the vertical projection for this frame.
function support(actor,g,f){
 const a=g.attributes,sk=actor.man.skeleton,parts=new Map(),basis=[],ids=[],spans=[];
 for(const id of f.original){
  const point=V().fromBufferAttribute(a.position,id),start=ids.length;
  for(let k=0;k<4;k++){
   const w=a.skinWeight.array[4*id+k];if(!w)continue;
   const b=a.skinIndex.array[4*id+k];
   if(!parts.has(b))parts.set(b,parts.size);
   const q=point.clone().applyMatrix4(sk.boneInverses[b]).multiplyScalar(w);
   ids.push(parts.get(b)*4);basis.push(q.x,q.y,q.z,w)
  }
  spans.push(ids.length-start)
 }
 const bones=Array.from(parts.keys(),i=>sk.bones[i]);
 const projection=new Float64Array(4*bones.length),local=M();
 const {data,heel,ball}=sole124(f.points);
 return inverse=>{
  for(let i=0;i<bones.length;i++){
   const m=local.multiplyMatrices(inverse,bones[i].matrixWorld).elements;
   for(let k=0;k<4;k++)projection[4*i+k]=m[4*k+1]
  }
  let old=Infinity,now=Infinity,j=0;
  for(let i=0;i<spans.length;i++){
   let y=0;
   for(let k=0;k<spans[i];k++,j++){
    const a=ids[j],p=4*j;
    y+=projection[a]*basis[p]+projection[a+1]*basis[p+1]+projection[a+2]*basis[p+2]+projection[a+3]*basis[p+3]
   }
   if(y<old)old=y
  }
  // Above the roll-off height the contact weight is exactly zero.
  if(old>=.135)return;
  const x=f.matrix.elements,z=f.toeMatrix.elements;
  const a=x[1],b=x[5],c=x[9],d=x[13],e=z[1],h=z[5],k=z[9],l=z[13];
  let i=0;
  for(;i<heel;i+=3){
   const y=a*data[i]+b*data[i+1]+c*data[i+2]+d;
   if(y<now)now=y
  }
  for(;i<ball;i+=3){
   const y=e*data[i]+h*data[i+1]+k*data[i+2]+l;
   if(y<now)now=y
  }
  for(;i<data.length;i+=4){
   const u=data[i],v=data[i+1],w=data[i+2],t=data[i+3];
   const y=(1-t)*(a*u+b*v+c*w+d)+t*(e*u+h*v+k*w+l);
   if(y<now)now=y
  }
  // Preserve the original planted sole plane, including when the foot rolls onto the toes.
  if(f.floor115&&!actor.group.userData.tide14&&old<0&&old>-.018)old=0;
  const shift=(old-now)*(1-T.MathUtils.smoothstep(old,.06,.135));
  x[13]+=shift;z[13]+=shift;return now+shift
 }
}
function send(dst,offset,matrix){
 const a=matrix.elements;
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)dst[offset+4*r+c]=a[4*c+r]
}
// A single idle-reaped worker cuts new visitor pairs. Bind bones and
// select each wearer's actual materials here, on the normal fitting path.
let maker138,retire138,serial138=0,unsupported138=false;
const jobs138=new Map();
function stop138(){
 clearTimeout(retire138);
 maker138?.terminate();
 maker138=null
}
function fail138(){
 unsupported138=true;
 stop138();
 for(const done of jobs138.values())done(null)
}
function request138(product,female,far,signal){
 signal.throwIfAborted();
 if(unsupported138||typeof Worker==='undefined')return Promise.resolve(null);
 clearTimeout(retire138);
 if(!maker138){
  try{
   const w=maker138=new Worker(new URL('./shoe-worker138.js?v=bw-c954815b760c',import.meta.url),{type:'module',name:'Boardwalk visitor shoes'});
   w.onmessage=({data})=>jobs138.get(data.id)?.(data);
   w.onerror=w.onmessageerror=e=>{
    if(maker138!==w)return;
    e.preventDefault();fail138()
   }
  }catch{fail138();return Promise.resolve(null)}
 }
 return new Promise((resolve,reject)=>{
  const id=++serial138;
  const timer=setTimeout(fail138,8000);
  const abort=()=>finish(null);
  function finish(data){
   clearTimeout(timer);jobs138.delete(id);signal.removeEventListener('abort',abort);
   if(!jobs138.size&&maker138){
    if(signal.aborted)stop138();
    else retire138=setTimeout(stop138,10000)
   }
   if(signal.aborted){reject(signal.reason);return}
   if(!data?.attrs){resolve(null);return}
   try{
    const g=new T.BufferGeometry();
    for(const [name,array,size] of data.attrs)g.setAttribute(name,new T.BufferAttribute(array,size));
    g.setIndex(new T.BufferAttribute(data.index,1));
    const points=data.soles.map(xyz=>{
     const foot=[];
     for(let i=0;i<xyz.length;i+=4)foot.push({v:V(xyz[i],xyz[i+1],xyz[i+2]),toe:xyz[i+3]});
     return foot
    });
    resolve({g,item34:product,points,grade:data.grade,users:0})
   }catch{resolve(null)}
  }
  jobs138.set(id,finish);
  signal.addEventListener('abort',abort,{once:true});
  try{maker138.postMessage({id,sku:product.sku,female,far})}catch{fail138()}
 })
}
// A starter selection is separate from the equipped City rows.
// An unsupported cut leaves every part of the avatar untouched.
export function fitFootwear(actor,items,starter){
 const {body,group,man}=actor;
 if((body!=='male'&&body!=='female')||!Array.isArray(items))return null;
 const city=items.find(p=>shoe70(p?.sku)),product=entry[city?.sku];
 // The original 16 accessory36 pairs are also retired. They require
 // their own articulated last and must not enter the print-only path.
 const retired=city?gearStock(city.sku)?.city158&&city:items.find(p=>cityFull158(p?.sku));
 if(retired){
  // A separate pair overrides the set. Keep the item's sewn trim,
  // pattern number, selected dye and the rancher's original leather.
  const stock=entry[retired.sku],sku=retired.sku;
  const look=plan17({city17:[{sku,color:retired.color||stock.color}]});
  const x={slot:'shoes',t:[],e:{}};
  fit17({parts:[x]},look);
  const cut=look.shoes,p=shoeCut158(cut);
  const row={...p,name:stock.name,sku,slot:'shoes',source:'city',color:look.shoeColor,printCity158:x.city17};
  return fitFootwear(p.open?{...actor,open:cityLast(body,{...stock,cut},actor.far)}:actor,[],row)
 }
 if(starter?.source158===true){
  const female=body==='female',far=!!actor.far,key=body+starter.sku+(far?'/far':'');
  if(pairs.has(key))return fitFootwear(actor,[],{...starter,source158:false});
  return import('./foot-last158.js').catch(()=>{
   actor.signal?.throwIfAborted?.();
   return import('./foot-last158.js?retry='+Date.now())
  }).then(async ({gradeLast158})=>{
   actor.signal?.throwIfAborted?.();
   const source=await gradeLast158(starter,female,far,actor.signal);
   if(!source)return null;
   if(pairs.has(key)||actor.signal?.aborted){source.g.dispose();source.tex.dispose()}
   actor.signal?.throwIfAborted?.();
   return fitFootwear(actor,[],{...starter,source158:source})
  })
 }
 if(product?.last115){
  const row={...product,...city,open:product.open115,customLast:true};
  const raw=row.open?cityLast(body,row,actor.far):null;
  const open=()=>draft115(product,body==='female',actor.far,raw?.());
  const signal=actor.draftSignal138;
  if(signal&&!pairs.has(body+row.sku+(actor.far?'/far':''))){
   return request138(product,body==='female',!!actor.far,signal).then(pair=>{
    signal.throwIfAborted();
    return fitFootwear({...actor,open:()=>pair||open()},[],row)
   })
  }
  return fitFootwear({...actor,open},[],row)
 }
 if(product&&['sandals','slides'].includes(product.cut)){
  const row={...product,color:city.color||product.color,open:true};
  const open=cityLast(body,row,actor.far);
  return fitFootwear({...actor,open},[],row)
 }
 const row=city||
  (starter?.grade158||starter?.customLast||starter?.ink||starter?.oxford||starter?.gilded||['shoes/sneakers','shoes/runners','shoes/skate'].includes(starter?.sku)||starter?.open&&actor.open?starter:null);
 if(!row)return null;
 const sku=row.sku,female=body==='female',base=man.geometry;
 const tall=row.tall158||row.customLast&&entry[sku]?.cut==='hightops';
 const cache=tall?tuckedBodies:bodies;
 const far=!!actor.far,key=body+sku+(far?'/far':'');
 const shared=pairs.get(key)||(row.open||row.customLast?actor.open():build(sku,female,far,row));
 pairs.set(key,shared);shared.users++;
 let mesh,fit,closed=false;
 function dispose(){
  if(closed)return;
  closed=true;
  if(mesh){
   mesh.removeFromParent();
   for(const part of mesh.children)part.material?.dispose();
   mesh.material.dispose() // castOutfit disposes the associated shadow material.
  }
  if(fit){
   if(man.geometry===fit.geometry)man.geometry=base;
   if(!--fit.users){cache.delete(base);fit.geometry.dispose()}
  }
  if(!--shared.users){pairs.delete(key);shared.g.dispose();shared.tex?.dispose()}
 }
 try{
  if(row.customLast){mesh=pair115(shared,row,vs);castOutfit(mesh,vs)}
  else mesh=instance(shared,row,far||!man.castShadow);
  mesh.castShadow=man.castShadow;mesh.receiveShadow=man.receiveShadow;
  const feet=sockets(actor,female,shared);
  fit=cache.get(base);
  if(!fit){fit={geometry:cuff(base,feet,female,tall),users:0};cache.set(base,fit)}
  fit.users++;
  for(const f of feet){f.floor115=row.customLast;f.correct=support(actor,base,f)}
  man.geometry=fit.geometry;group.add(mesh);
  const matrices=mesh.material.uniforms.bones.value,inverseRoot=M();
  // Called after the actor's bone and root transforms are current.
  function update(){
   if(closed)return;
   if(row.glow||row.grade158&&mesh.geometry.attributes.motion516){
    const time=performance.now()*.001;
    mesh.material.uniforms.glow516.value[1]=time;
    mesh.material.uniforms.time516.value[0]=time
   }
   let sole140=Infinity;
   inverseRoot.copy(group.matrixWorld).invert();
   for(let i=0;i<feet.length;i++){
    const f=feet[i];
    // Apply joint translations in a unit frame so even the offset to
    // the sole cannot be sheared. Keep the independent toe articulation.
    rigidSocket(f.matrix.copy(inverseRoot).multiply(f.foot.matrixWorld)).multiply(f.invBind).multiply(f.socket);
    rigidSocket(f.toeMatrix.copy(inverseRoot).multiply(f.toeBone.matrixWorld)).multiply(f.toeIBM).multiply(f.socket);
    rigidSocket(f.matrix,f.scale);rigidSocket(f.toeMatrix,f.scale);
    sole140=Math.min(sole140,f.correct(inverseRoot)??Infinity);
    send(matrices,i*12,f.matrix);send(matrices,24+i*12,f.toeMatrix)
   }
   // The shoe fitter can clamp the source sole to floor level. Report
   // the actual replacement contact without a second geometry scan.
   return sole140
  }
  function setSkin(spec){
   if(!row.open&&!row.inset158)return;
   const skin=/^#[0-9a-f]{6}$/i.test(spec?.skinColor)?parseInt(spec.skinColor.slice(1),16):female?0xf4a483:0xef9d7f;
   mesh.material.uniforms.accent.value.set((skin>>16)/255,(skin>>8&255)/255,(skin&255)/255)
  }
  setSkin(actor.spec);update();
  return {update,dispose,setSkin:row.open||row.inset158?setSkin:null}
 }catch(e){dispose();throw e}
}
