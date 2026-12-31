import {entry as cityEntry34} from './store-layout6817.js';
import {tier34} from './pbr34.js';
import {anatomy5165} from './anatomy5165.js?v=519c85d9ec';

// The procedural palettes have a fixed alpha band per row. Build the same
// one-hot mask directly instead of reading a newly painted GPU surface.
export function rowMask39(w,h,bands){
 const d=new Uint8Array(w*h*3);
 for(let y=0;y<h;y++){
  const channel=bands[Math.floor(y*bands.length/h)];
  for(let x=0,k=3*y*w+channel;x<w;x++,k+=3)d[k]=255
 }
 return {w,h,d}
}
export function maskOf(A) {
    const im = A.img; if (!im) return null; const c = document.createElement("canvas"), w = c.width = im.naturalWidth || im.width, h = c.height = im.naturalHeight || im.height, g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); let d; try { d = g.getImageData(0, 0, w, h); } catch (e) { return null; }
    const p = d.data; let any = false; const o = new Uint8Array(w * h * 3); for (let i = 0, k = 0; i < p.length; i += 4, k += 3) { const a = p[i + 3] / 255; if (a >= .75) o[k] = 255; else { any = true; if (a >= .375) o[k + 1] = 255; else o[k + 2] = 255; } }
    return any ? { w, h, d: o } : null;
  }

export const tailoring7=(()=>{
 const {sin,cos,abs,min,max,PI,sqrt,exp,hypot}=Math,TAU=PI*2;
 const blend=(x,y,t)=>x+t*(y-x),sat=x=>max(0,min(1,x)),soft=x=>(x=sat(x),x*x*(3-2*x)),gauss=(x,w)=>exp(-x*x/(w*w));
 // Store one topology per cut, physique base and construction tier.
 // A material/color change never rebuilds a fitted shell.
 const tiers=new Map();
 let fabric;
 function palette(){
  if(fabric)return fabric;
  const img=document.createElement('canvas');img.width=128;img.height=128;
  const g=img.getContext('2d'),im=g.createImageData(128,128),data=im.data;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const k=4*(128*y+x),u=(x+.5)/128,i=y>>5;
   data[k]=255*u;
   data[k+1]=i===2?197*u:255*(u*(1+.06*(1-u)));
   data[k+2]=i===2?118*u:255*(u*(1+.17*(1-u)));
   data[k+3]=i===0?255:i===1?128:64
  }
  g.putImageData(im,0,0);
  return fabric={img,mask:rowMask39(128,128,[0,1,2,2])}
 }
 const dress=(piece,city)=>{
  const A=piece.A,kind=piece.k.split('/')[1]?.replace(/-(fem|masc)$/,'');
  if(!A?.skin||!kind)return;
  const shirt=piece.slot==='top',pants=piece.slot==='bottom';
  if(!shirt&&!pants)return;
  // Key the construction separately from dye. Original flannel keeps its artwork.
  const item=city&&cityEntry34[city.sku],sku=item?.sku;
  const shape=item?.shape36, fresh=!!item?.cloth36;
  const bikini=shape==='bikini',swim=bikini||shape==='onepiece',frock=shape==='maxi'||shape==='tiered'||shape==='cover';
  const mini=shape==='tiered',jumper=shape==='romper',softTop=frock||jumper;
  const shortTop=shape==='croplaid'||shape==='utility'||shape==='boxy';
  const wet=item?.area26==='wetsuit'||shape==='rash',cord=sku==='shorecord';
  const loose=sku==='shorebreak'||shape==='boxy'||shape==='wash';
  const quarter=shape==='quarter',vest=shape==='vest',sherpa=shape==='sherpa';
  const plaid=sku==='shoreplaid'||shape==='plaid'||shape==='croplaid',camp=shape==='camp'||shape==='breeze'||jumper||['shorealoha','surfaloha','surfpalm','surforchid','surffern'].includes(sku);
  const crop=kind==='croptop'&&!!item,buttonDown=city&&(kind==='flannel'||camp);
  const tier=city?tier34(item):0;
  const key=[city?tier+1:0,piece.slot,kind,wet,cord,loose,plaid,camp,crop,shape].join('/');
  if(!tiers.has(key))tiers.set(key,new WeakMap());
  const cache=tiers.get(key);
  const metal=tier?2:3;
  const top=shirt&&(crop||buttonDown||/^(puffer|denim|jacket|suit|leather|blouse|tank|tee|polo|jersey|hoodie|zipup|sweater|vneck)$/.test(kind));
  const skirt=pants&&frock;
  const legs=pants&&/^(shorts|bball|jeans|chinos|skinny|baggy|joggers|sweats|track|leggings)$/.test(kind);
  const print=piece.design516!=null||piece.pierId!=null;
  const waistOnly=pants&&/^(miniskirt|longskirt|skirt|cargo|camo|plaid|ripped)$/.test(kind);
  if(!top&&!legs&&!skirt&&!waistOnly||print||!piece.k.startsWith(piece.slot+'/')){
   if(shirt)anatomy5165.sleeves(piece);
   return
  }
  if(cache.has(A)){piece.A=cache.get(A);return}
  const names=Array.from(A.joints,j=>A.names[j].split(':').pop());
  const joint=n=>names.indexOf(n),pel=joint('Hips'),spine=joint('Spine'),rib=joint('Spine1'),chest=joint('Spine2');
  if(min(pel,spine,rib,chest)<0)return;
  const fem=piece.k.endsWith('-fem');
  const p=[],idx=[],uv=[],ids=[],wts=[],roles=[],bodySkin=y=>y<1087?[pel,spine,soft((y-1000)/88)]:y<1210?[spine,rib,soft((y-1087)/123)]:[rib,chest,soft((y-1210)/135)];
  if(waistOnly&&!skirt){
   // Shape the waistband of the original patterned skirts and cargo
   // trousers to the same pelvis/spine weights as the hem of the top.
   const pos=A.pos.slice(),jidx=A.jidx.slice(),weights=A.wts.slice();
   for(let i=0,j=0;i<pos.length;i+=3,j+=4){
    const y=pos[i+1]*1000,t=soft((y-925)/110);
    if(!t)continue;
    pos[i]*=1-.086*t;pos[i+2]*=1-.10*t;
    if(y>=975){
     const [a,b,f]=bodySkin(y);
     jidx.set([a,b,0,0],j);weights.set([1-f,f,0,0],j)
    }
   }
   const fitted={...A,pos,jidx,wts:weights,nrm:anatomy5165.normals(pos,A.idx),map:null,g:null};
   cache.set(A,fitted);piece.A=fitted;return
  }
  function vertex(x,y,z,skin,ao=1,mat=0){
   const i=p.length/3;
   p.push(.001*x,.001*y,.001*z);
   roles.push(mat===0?0:mat===2||mat===3?1:mat===5?3:2);
   const [a,b,t,c=0,q=0]=skin;
   ids.push(a,b,c,0);wts.push(1-t-q,t,q,0);
   uv.push(.02+.965*sat(ao)+(mat===4?2:0),.125+.25*(mat>=4?0:mat));
   return i
  }
  function bridge(a,b,sign=1,loop=true){
   for(let i=0;i<(loop?a.length:a.length-1);i++){
    const j=(i+1)%a.length;
    if(sign>0)idx.push(a[i],b[i],a[j],a[j],b[i],b[j]);
    else idx.push(a[i],a[j],b[i],a[j],b[j],b[i])
   }
  }
  function grid(ry,rx,sign,fn,loop=false){
   let prev;
   for(let j=0;j<ry;j++){
    const r=Array.from({length:rx},(_,i)=>fn(j,i));
    if(prev)bridge(prev,r,sign,loop);
    prev=r
   }
  }
  // Grid panel follows the shell's exact rows. Each grid row runs from
  // the centre out to the edge of that half of the garment.
  function patch(fn,s,shape,n,shade,material=0){
   const edge=[],last=shape.length-1;
   grid(shape.length,n+1,s,(j,i)=>{
    const [y,start,end,offset,ao,dy=0]=shape[j],u=i/n;
    const x=s*blend(start,end,u),v=y+dy*u,d=offset+(i&&i<n?.6:0);
    const c=(ao??1)*(typeof shade==='function'?shade(j,u):shade);
    if(i===0||j===last||i===n||j===0){
     const k=i===0?j:j===last?last+i:i===n?last+n+last-j:2*(last+n)-i;
     edge[k]=[x,v,d,c]
    }
    return fn(x,v,d,c,material)
   });
   // Give raised pockets, facing and lapels a physical edge in profile.
   const fold=edge.map(([x,y,d,c])=>fn(x,y,d,c*.85,material));
   const stitch=edge.map(([x,y,d,c])=>fn(x,y,-1.2,c*.67,material));
   bridge(fold,stitch,s)
  }
  function stud(fn,x,y,r,z,material=metal){
   const rows=[[.91,-2.5,.38],[1.22,0,.39],[1,1.1,.7],[.84,2,.99],[.65,2.7,.91],[.45,2.2,.53],[.32,2.4,.85],[0,2.7,1]];
   grid(rows.length,10,-1,(j,i)=>{
    const a=i*.2*PI,[w,h,c]=rows[j];
    return fn(x+cos(a)*r*w,y+sin(a)*r*w,z+h,c*(1-.26*max(0,-sin(a))),material)
   },true)
  }
  if(top&&bikini){
   // A full-coverage bandeau with a doubled elastane underband and
   // shoulder straps sweeping from the front binding around the arm.
   const straps=[[1346,86,113],[1363,88,111],[1389,93,102],[1418,97,91],[1445,101,79],[1460,104,66],[1470,106,51],[1477,108,33],[1481,110,11],[1479,110,-10],[1475,109,-32],[1468,107,-54],[1454,103,-71],[1421,100,-90],[1390,97,-99],[1360,95,-110],[1330,91,-115],[1300,88,-111]];
   for(const sign of [-1,1]){
    grid(straps.length,10,sign,(j,i)=>{
     const [y,x,z]=straps[j],a=i*TAU/10,dy=straps[Math.min(j+1,straps.length-1)][0]-straps[Math.max(j-1,0)][0],dz=straps[Math.min(j+1,straps.length-1)][2]-straps[Math.max(j-1,0)][2];
     const s=sin(a),t=cos(a),slope=Math.atan2(-dz,dy);
     return vertex(sign*(x+12*t),y+5*s*sin(slope),z+5*s*cos(slope)-5*t,bodySkin(y),.85+.09*s)
    },true)
   }
   const shells=[[1354,165,114,.69],[1357,171,121,.91],[1359,178,128,.98],[1354,180,130,.85],[1349,180,132,.94],[1335,181,132,.98],[1312,178,129,.97],[1288,176,125,.99],[1262,173,122,.97],[1242,172,120,.90],[1231,170,118,.76],[1228,172,120,.98],[1210,171,120,.97],[1209,168,117,.68],[1216,150,98,.43]];
   grid(shells.length,56,1,(j,i)=>{
    const [y,w,d,c]=shells[j],t=TAU*i/56,u=sin(t),front=max(0,cos(t)),edge=soft((y-1260)/96);
    const y0=y+edge*(22*gauss(abs(u)-.5,.25)*front-37*(1-front));
    const z=cos(t)*d+front*(fem?21:8)*gauss(abs(u)-.44,.322)*gauss(y-1325,64);
    return vertex(u*w,y0,z,bodySkin(y0),c)
   },true)
  }else if(top){
   const blouse=kind==='blouse',tank=kind==='tank',short=crop||/^(tee|jersey|polo|vneck)$/.test(kind),polo=kind==='polo'||buttonDown,suit=kind==='suit',denim=kind==='denim';
   const puffer=kind==='puffer'||vest,jacket=kind==='jacket'||puffer,hood=shape==='canvas'||shape!=='cardi'&&/hoodie|zipup/.test(kind),knit=hood||kind==='sweater';
   const warm=shape==='big'||shape==='baja'||shape==='chunky'||sherpa||quarter;
   const outer=suit||jacket||denim||kind==='leather',tail=suit?22:sherpa?44:0;
   const extra=swim?1:warm?10:plaid&&fresh?5:shape==='breeze'?4:puffer?13:wet?-3:loose?13:hood?7:knit?4:denim?3:jacket?5:blouse?2:0;
   // y, half-width, front depth, rear depth. Taper sleeves into the
   // shoulder, narrow at the rib cage and let the hem clear the hips.
   const rows=[
    [1490,69,70,76],[1488,76,76,82],[1482,87,82,87],[1474,106,88,92],
    [1465,131,93,99],[1454,152,99,104],[1438,171,105,109],[1418,181,110,114],
    [1397,186,115,117],[1374,188,120,119],[1352,188,125,120],[1330,186,126,120],
    [1308,183,124,119],[1289,179,120,117],[1262,173,115,115],[1231,168,111,112],
    [1203,168,113,111],[1175,166,113,110],[1150,165,113,111],[1123,165,114,112],
    [1100,166,115,113],[1080,168,117,115],[1061,171,119,117],[1043,175,121,119],
    [1029,178,123,122],[1017,181,125,124],[1011,183,126,126],[1008,182,125,125],
    [1005,184,127,128],[982,188,130,131],[975,189,131,133],[973,189,131,133],
    [970,188,130,132],[969,183,126,127],[975,171,115,116]
   ];
   const gap=y=>cord?18+34*soft((y-1220)/235)+52*soft((1110-y)/146):suit?16+62*soft((y-1120)/331):34+10*soft((y-1265)/164)+17*soft((y-1404)/88)+15*soft((1100-y)/138);
   function form(row,t){
    const [y,wx,f,b]=row,fr=max(0,cos(t)),bk=max(0,-cos(t)),s=sin(t),u=abs(s),z=cos(t);
    const front=fr**3,back=bk**3;
    const bust=gauss(y-1322,62)*gauss(u-.415,.32)*front;
    const edge=gauss(u-.67,.13)*gauss(y-1358,55);
    const upper=gauss(y-1312,118);
    const collar=soft((1489-y)/47);
    const drop=(1-collar)*(kind==='vneck'?49*front:27*front-5*back);
    const x=s*(wx+extra*collar+(fem?-3:0)*upper-(tank?14*soft((y-1255)/144):0));
    const tension=wet||swim?soft((1087-y)/110):0;
    const belt=soft((1115-y)/135);
    const crease=(2.1*sin(y*.103+3*s-2.8*z)+1.3*cos(y*.14+4*s))*gauss(y-1064,64)*(.46+.54*u);
    const fall=(1.7*cos(t*13+.003*y)+.91*sin(t*16+y*.019))*gauss(y-1205,191);
    const tucks=2.85*sin(25*u+1.3+s*2)*gauss(y-1320,86)*edge;
    // Oblique tension folds radiate from the axilla. A narrow, raised
    // twin-needle seam follows the outer rib line down into the hem.
    const fold=crease+fall+tucks+(puffer?7*cos(y*.084):0)
      +1.91*gauss(y-1226-121*u,46)*sin(.147*y-19*u)*gauss(u-.72,.19)
      +1.4*gauss(abs(z)-.13,.069)*gauss(y-1161,160);
    const head=gauss(y-1458,57)*front;
    const depth=z*((z>0?f:b)+extra*collar-tension*7+fold*(wet?.21:1)+4.1*edge)+(fem?24:5.5)*bust;
    const underarm=tank?gauss(u-.78,.19)*(11*gauss(y-1289,44)-13*gauss(y-1454,42)):gauss(u-.866,.11)*(17*gauss(y-1289,27)-16*gauss(y-1454,31));
    const cut=tank?soft((y-1300)/188)*(8+(vest?0:swim?92:51)*front+6*u-7*gauss(y-1466,26)):blouse?43*front*front*soft((y-1260)/229):0;
    const opening=plaid||camp?22:cord?36:wet?10:item?11:0;
    const yf=y-cut-drop-opening*(1-collar)*front+underarm+gauss(y-1000,105)*(-tail-7.4*front-6*back+2.4*sin(t*3+.3))+(1-collar)*2.5*u;
    const occlusion=.966-.195*head-.096*gauss(y-1292,77)*u**8-.045*belt+.009*fold;
    const ribbing=tank||blouse?soft((y-1329)/155):0;
    const scoop=tank?gauss(u-.777,.223)*gauss(y-1368,88):0;
    return {x:x+s*(fold*(wet?.22:1)-24*scoop-tension*2.6),y:yf,z:depth+ribbing*(16*front+5*z)+18*z*scoop,q:occlusion}
   }
   // Resolve the surface under pockets and button bands at arbitrary x/y.
   // Bilinear sampling of the same strips prevents floating trim in profile.
   const chestSkin=(x,y)=>{
    const s=x>0?'Left':'Right',c=soft((abs(x)-80)/79)*soft((y-1287)/123);
    return c>0?[chest,joint(s+'Shoulder'),c*.62]:bodySkin(y)
   };
   const lo=(i,m)=>(i%m+m)%m,N=48;
   const ring=rows.map(row=>Array.from({length:N},(_,k)=>form(row,TAU*k/N)));
   function surface(x,y,d,c,m=0,back=false){
    const s=x<0?-1:1,first=back?24:0,dir=back?-s:s,ax=abs(x);
    function section(l){
     const r=ring[l];let i=0;
     while(i<11&&abs(r[lo(first+dir*(i+1),N)].x)<ax)i++;
     const a=r[lo(first+dir*i,N)],b=r[lo(first+dir*(i+1),N)];
     const f=sat((ax-abs(a.x))/max(.3,abs(b.x)-abs(a.x)));
     return [blend(a.y,b.y,f),blend(a.z,b.z,f)]
    }
    let i=0,a=section(0),b;
    while(i<rows.length-3){b=section(++i);if(b[0]<=y)break;a=b}
    const z=blend(a[1],b[1],sat((a[0]-y)/max(.25,a[0]-b[0])));
    return vertex(x,y,z+d*(back?-1:1),chestSkin(x,y),c,m)
   }
   const rear=(...a)=>surface(...a,true);
   const gridRows=[],left=tank?4:5,right=13,edge=tank?7:8,wing=24-edge,seam=[];
   for(let l=0;l<rows.length;l++){
    const r=[];
    for(let i=0;i<N;i++){
     const {x,y,z,q}=ring[l][i];
     const skin=chestSkin(x,y);
     const tone=wet&&l>=24?.98:l<=1?.91:l===2?.69:l>31?.64:l===27?.73:l===28?.97:l>=29&&knit?.84:l===30?.84:l===31?.96:1;
     r.push(vertex(x,y,z,skin,q*tone))
    }
    if(l){
     const prev=gridRows[l-1];
     for(let i=0;i<N;i++){
      const j=(i+1)%N,s=i%24;
      if(l>left&&l<=right&&s>=edge&&s<wing)continue;
      idx.push(prev[i],r[i],prev[j],prev[j],r[i],r[j])
     }
    }
    gridRows.push(r)
   }
   // Turn the neck binding inward so the knit always meets the skin
   // even at narrow neck sizes and as the player looks left or right.
   const turned=[[36,36,-11,.45],[47,45,-5,.56],[57,55,1,.77],[63,60,2,.97]];
   let neckRing;
   for(const [w,h,dy,c] of turned){
    const R=Array.from({length:N},(_,k)=>{
     const t=k*TAU/N,y=ring[0][k].y+dy;
     return vertex(w*sin(t),y,h*cos(t)-7,bodySkin(y),c)
    });
    if(neckRing)bridge(neckRing,R);
    neckRing=R
   }
   bridge(neckRing,gridRows[0]);
   if(wet){
    // Turned neoprene neck seal with a narrow stitched ridge and back zip.
    const seal=[[1451,64,63,.7],[1480,72,69,.92],[1498,69,66,.97],[1501,68,66,.59],[1504,69,66,.97],[1506,65,63,.88],[1504,52,51,.68]];
    grid(seal.length,N,-1,(j,i)=>{
     const [y,w,h,shade]=seal[j],a=i*TAU/N;
     return vertex(w*sin(a),y-11*cos(a),h*cos(a)-4,bodySkin(y),shade)
    },true);
    patch(rear,-1,[[1490,-6,6,4],[1465,-6,6,5],[1415,-6,6,5],[1350,-6,6,4],[1280,-6,6,4],[1220,-6,6,4],[1165,-6,6,3]],5,(_,t)=>.41+.47*abs(2*t-1),1);
    patch(rear,-1,[[1473,-7,7,9],[1460,-7,7,10],[1441,-5,5,13]],4,.94,metal)
   }
   if(quarter||shape==='cardi'){
    // Turned stand collar. The front opens onto a gusset at the zipper.
    const collar=[[1462,78,77],[1486,81,85],[1506,83,82],[1516,81,80],[1520,82,81],[1518,73,73],[1504,58,58]];
    grid(collar.length,N-1,1,(j,i)=>{
     const [y,w,h]=collar[j],a=.098+i*(TAU-.196)/(N-2);
     return vertex(w*sin(a),y-21*max(0,cos(a))**3,h*cos(a)-3,bodySkin(y),j===3?.66:.95,quarter&&j>=4?1:0)
    })
   }
   if(outer||polo){
    // Folded stand collar joins the lapels above the neckline.
    const lift=plaid||camp?-6:denim||kind==='leather'?0:polo?-9:-6;
    const roll=[[1471,52,52,.47],[1501,62,58,.61],[1509,68,66,.88],
     [1511,73,71,.96],[1507,79,77,.91],[1485,94,88,.88],[1480,97,91,.98],
     [1478,96,90,.76],[1477,92,84,.59],[1472,80,70,.54]];
    grid(roll.length,N-5,1,(j,i)=>{
     const [y,w,h,c]=roll[j],t=.56+i*(TAU-1.12)/(N-6),end=min(i,N-6-i),out=1-soft(end/3);
     const height=y+lift*soft((y-1472)/27)-max(0,cos(t))**2*20-5*out-(hood?15*soft(.75-cos(t)):0);
     const z=h*cos(t)-7+out*max(0,cos(t))*13;
     return vertex(w*sin(t),height,z,bodySkin(height),c*(1-.075*out))
    })
   }
   // The sleeve cap grows from the actual armhole indices. The lower
   // rings follow the elbow and end with a turned-in cuff and hem.
   for(const side of [-1,1]){
    const prefix=side>0?'Left':'Right',ac=joint(prefix+'Arm'),el=joint(prefix+'ForeArm'),sh=joint(prefix+'Shoulder');
    const rim=[],at=(y,i)=>gridRows[y][lo(i*side,N)];
    for(let i=edge;i<wing;i++)rim.push(at(left,i));
    for(let i=left;i<right;i++)rim.push(at(i,wing));
    for(let i=wing;i>edge;i--)rim.push(at(right,i));
    for(let i=right;i>left;i--)rim.push(at(i,edge));
    seam.push(...rim);let last=rim;
    if(tank){
     // The armhole binding follows the shoulder socket and folds under
     // the arm. The first strip shares the torso vertices.
     for(const [t,w,tone] of [[.037,2,.75],[.075,3,.96],[.143,2,.85],[.19,1,.71],[.25,0,.76],[.71,-4,.63],[1,-6,.45]]){
      const cap=rim.map((id,j)=>{
       const a=PI/4+TAU*j/rim.length,k=id*3,ix=id*4;
       const x=abs(p[k]*1000),y=p[k+1]*1000,z=p[k+2]*1000;
       const X=blend(x,164,t),Y=blend(y,1363+sin(a)*46,t),Z=blend(z,cos(a)*35-2,t);
       const skin=[ids[ix],ac,t*.79,ids[ix+1],wts[ix+1]*(1-t*.79)];
       return vertex(X*side,Y+w*sin(a),Z+w*cos(a),skin,tone*(.92+.08*sin(a)))
      });
      if(t<.7)seam.push(...cap);
      bridge(last,cap,side);last=cap
     }
     continue
    }
    const layers=[[.14,0],[.27,0],[.42,0],[.58,0],[.76,0],[.9,0],[1,0]];
    const sleeve=short?[[1309,213,3,56,62],[1293,217,4,56,62],[1282,220,4,57,63],[1279,221,4,56,62,.72],[1276,222,4,58,64,.91],[1264,225,5,59,65,.85],[1261,226,5,58,64,.93],[1260,226,5,53,59,.6],[1265,225,5,45,52,.53],[1273,223,5,24,26,.34]]:
    [[1303,215,3,53,58],[1276,222,4,51,56],[1253,229,5,49,54],[1234,235,5,47,52],[1210,241,5,47,50],
     [1198,245,6,49,53],[1190,247,6,46,49],[1179,250,7,47,52],[1163,253,9,46,51],[1146,256,13,48,53],
     [1123,260,18,47,52],[1100,265,22,46,49],[1086,267,26,45,47],[1071,270,28,43,45],[1057,273,31,42,44],
     [1048,275,34,43,45],[1044,276,34,42,44,.82],[1041,276,34,38,40,.67],[1038,277,35,39,41,.93],
     [1034,277,35,39,41,.817],[1002,284,41,36,38,.83],[999,284,41,36,38,.95],[997,284,41,34,37,.68],[1000,284,41,26,31,.57],[1011,282,40,10,12,.36]];
    for(const layer of layers.concat(sleeve)){
     const r=[],cap=layer.length===2;
     for(let j=0;j<32;j++){
      const a=PI/4+TAU*j/32,s=sin(a),c=cos(a),outside=max(0,s),inside=max(0,-s);
      let X,Y,Z,q=1,skin;
      if(cap){
       const t=layer[0],b=rim[j]*3,ob=sin(t*PI),ext=extra*ob;
       const x=211+(55+extra)*s,y=1323+6*s-36*inside*inside,z=3+(61+extra)*c;
       const uplift=ob*(3+35*outside**1.35-4*inside);
       X=blend(abs(p[b])*1000,x,t)+(8+10*outside-7*inside)*ob+outside*ext;
       Y=blend(p[b+1]*1000,y,t)+uplift;
       Z=blend(p[b+2]*1000,z,t)+c*ob*(4+extra*.7);
       const ix=rim[j]*4,w=soft(t);
       skin=[ids[ix],ac,w,ids[ix+1],wts[ix+1]*(1-w)];
       q=.96-.16*inside-.07*gauss(t-.14,.08)
      }else{
       const [y,x,z,w,h,tone=1]=layer;
       const cuff=!loose&&y<(short?1280:1045),pad=cuff?extra*.18:extra;
       const elbow=gauss(y-1174,69);
       const roll=sin(3*a+.126*y+1.6*c)*elbow*(2.9-1.4*c);
       const gathering=sin(8*a+.03*y)*gauss(y-1074,42)*2.6;
       const fall=sin(4*a+.038*y)*gauss(y-1106,175)*1.3;
       const fold=cuff?0:(roll+gathering+fall)*(wet?.26:1);
       const adjust=short||!item?0:soft((1095-y)/87);
       const relax=loose?soft((1318-y)/58):0;
       X=x+14*relax+s*(w+pad+fold-adjust*(wet?7:5));Z=z+adjust*2+c*(h+pad+fold-adjust*(wet?7:5));
       Y=y-64*relax-13*adjust-25*inside*inside*soft((1249-y)/-51)+s*(short?7:5)+elbow*(6*c+3*sin(a*3))+3.8*c;
       q=tone*(.95-.092*inside+fold*.016);
       skin=[ac,el,soft((1250-y)/150)]
      }
      r.push(vertex(side*X,Y,Z,skin,q,kind==='jersey'&&(cap||layer[0]>=1282)?1:0))
     }
     bridge(last,r,side);if(cap&&layer[0]<.45)seam.push(...r);last=r
    }
   }
   // Round the stitched armhole corners and smooth out the tangents of
   // the shoulder cap without pulling in the cuffs, hem or pocket panels.
   const links=new Map(seam.map(i=>[i,[]]));
   for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2];
    links.get(a)?.push(b,c);links.get(b)?.push(c,a);links.get(c)?.push(a,b)
   }
   const points=p.slice();
   for(let step=0;step<(tank?7:4);step++){
    for(const [i,near] of links)for(let k=0;k<3;k++){
     let sum=0;
     for(const a of near)sum+=p[3*a+k];
     points[3*i+k]=blend(p[3*i+k],sum/near.length,.44)
    }
    for(const i of seam)for(let k=0;k<3;k++)p[3*i+k]=points[3*i+k]
   }
   // Retain individual metal teeth in the same indexed garment. All
   // rows, loops and insignia interpolate the underlying panel weights.
   if(quarter){
    const band=Array.from({length:20},(_,i)=>[1464-i*9,-13,13,5]);
    patch(surface,1,band,7,(j,u)=>.9-.24*abs(2*u-1),1);
    for(let i=0;i<28;i++){
     const x=1.34*(i%2?1:-1),y=1457-i*6;
     patch(surface,1,[[y+2,x-4,x+4,9],[y-2,x-4,x+4,9]],2,.8,metal)
    }
    patch(surface,1,[[1428,-8,8,13],[1414,-7,7,15],[1398,-5,5,17]],5,.89,metal);
    patch(surface,1,[[1414,-5,5,20],[1386,-5,5,22]],4,.9,1)
   }
   if(kind==='zipup'||jacket||kind==='leather'){
    const tracks=kind==='zipup'?[0]:[-1,1];
    for(const side of tracks){
     const rail=y=>side*(gap(y)+1.6);
     for(let j=0;j<40;j++){
      const y=997+10.4*j;
      const x=rail(y)+(side||(-1)**j)*1.5;
      grid(4,4,1,(r,k)=>surface(x+2.1*(k-1.5),y+1.85*(1.5-r),
       (side?8.3:5.5)+(k===1||k===2?1.9:0)+(r===1||r===2?1.1:0),
       [.69,.98,.93,.48][r],metal))
     }
     if(side<0)continue;
     const x=rail(1393);
     patch(surface,1,[[1408,x-6,x+6,11],[1403,x-10,x+10,14],[1390,x-8,x+8,14],[1386,x-7,x+7,12]],5,.98,metal);
     // Bent slider with an open rectangular drop loop and enamel tip.
     for(const d of [-1,1])grid(9,5,1,(r,k)=>{
      const t=r/8,a=k*TAU/5;
      return surface(x+d*7*sin(t*PI)+2.45*cos(a),1395-29*t,15+3*t+2.45*sin(a),.96,metal)
     },true);
     patch(surface,1,[[1371,x-6,x+6,19],[1367,x-7,x+7,21],[1358,x-6,x+6,19]],4,.88,3)
    }
   }
   // Independent, dye-responsive light piping. Sweep the same rest-space
   // panel as the garment so the emitter follows every shoulder motion.
   if(tier===2&&(wet||fresh||sku==='shoreneon'||sku==='shoresurge')){
    for(const side of [-1,1]){
     for(const back of [false,true]){
      const anchor=back?rear:surface,dir=back?-side:side;
      const long=wet||!hood;
      const section=long?40:25;
      grid(section,6,dir,(j,k)=>{
       const t=j/(section-1),a=k*TAU/6;
       const y=1435-t*(long?419:243);
       const x=wet?99+30*sin(t*PI):hood?104+26*sin(t*PI):120+9*sin(t*TAU)-26*t;
       return anchor(side*(x+3.15*sin(a)),y,6.2+3.15*cos(a),.99,5)
      },true)
     }
    }
    if(!hood)for(const back of [false,true]){
     const dir=back?-1:1,anchor=back?rear:surface;
     grid(44,6,dir,(j,k)=>{
      const a=k*TAU/6,x=dir*(-138+276*j/43);
      const y=wet?1332-.139*abs(x):1346-74*gauss(x,91);
      return anchor(x,y+3.2*sin(a),5+3.2*cos(a),.96,5)
     },true)
    }
   }
   if(tier===2&&jacket){
    // Raised compass patch. Its white and bronze threads stay unprinted.
    const px=-96,py=1325;
    grid(7,24,-1,(j,k)=>{
     const a=k*TAU/24,r=[29,28,26,25,22,20,0][j];
     return surface(px+cos(a)*r,py+sin(a)*r,6+min(4,j),.85+.1*(j%2),j<4?metal:3)
    },true);
    grid(2,16,-1,(j,k)=>{
     const a=k*TAU/16,r=j===1?0:k%4===0?20:k%2===0?13:7;
     return surface(px+cos(a)*r,py+sin(a)*r,11+j*2,.96,metal)
    },true);
    stud(surface,px,py,3.9,13,3);
   }
   if(tier===2&&(jacket||blouse)){
    // Double rope piping across the outer back yoke.
    for(const sign of [-1,1])grid(63,5,1,(r,k)=>{
     const t=r/62,a=k*TAU/5;
     return surface(-138+276*t,1389-47*sin(PI*t)+sign*2.3*sin(t*TAU*12)+2.34*sin(a),
       6+2.34*cos(a)+sign*2.3*cos(t*TAU*12),.96,2,true)
    },true)
   }
   if(outer||cord){
    // Inset shirt with subtle turn-out at the bottom, a rolled facing on
    // either side, a folded collar, lapels and inset brass hardware.
    const Y=[1459,1456,1452,1435,1416,1390,1369,1350,1330,1308,1289,1262,1231,1203,1175,1150,1123,1100,1080,1061,1043,1029,1017,1008,1005,982,974,970-tail*.9,968-tail*.9];
    grid(Y.length,11,1,(j,i)=>{
     const y=Y[j],t=i/5-1;
     return surface((gap(y)+2)*t,y-3*(1-t*t),cord?5:2.4,.95-.28*abs(t)**4,4)
    });
    for(const side of [-1,1]){
     const P=[[-3,-2,.35],[-3,1,.38],[0,8,.72],[2,9,.95],[4,8,.8],[6,8,.93],[17,7,.91],[18,7,.7],[19,7,.97],[21,6,.79],[23,-1,.68]];
     grid(Y.length,P.length,side,(j,i)=>{
      const [dx,z,c]=P[i],y=Y[j],f=gap(y);
      const turn=j===Y.length-1;
      return surface(side*(f+dx),y-(turn?1.1:1.6),turn?-.8:z,c*(turn?.64:1))
     });
     if(sherpa){
      const shape=[[1492,47,82,7],[1477,44,111,10],[1452,53,132,15],[1422,61,134,15],[1387,56,118,16],[1337,49,94,15],[1280,41,68,13],[1258,40,44,8]];
      patch(surface,side,shape,12,(j,u)=>.91+.075*cos(j*3+u*18),4)
     }
     if(denim||suit||kind==='leather'){
      const lapel=suit?
       [[1468,53,85,7],[1458,51,105,11],[1430,58,122,12],[1427,58,98,10],[1417,60,133,12],[1377,58,119,12],[1320,51,98,12],[1240,39,69,12],[1168,23,37,9],[1149,20,22,8]]:
       [[1490,41,73,7],[1485,38,80,9],[1473,38,93,9],[1458,37,109,12],[1441,43,118,13],[1422,53,109,14],[1402,67,101,14],[1384,84,92,10],[1381,88,89,8]];
      patch(surface,side,lapel,9,(j,u)=>.72+.25*sin(u*PI)-.075*(j===lapel.length-1))
     }
     if(denim){
      const shape=[[1322,69,138,2,.65,-5],[1320,68,139,6,.9,-5],[1307,68,139,6,.98,-5],[1250,68,139,5,.94,-3],[1241,76,131,5,.88,-2],[1233,99,108,3,.78]];
      patch(surface,side,shape,10,(j,u)=>.975-.23*abs(u*2-1)**9);
      patch(surface,side,[[1325,66,139,7,.98,-6],[1321,66,139,9,.83,-6],[1304,66,139,10,.8,-4],[1296,92,113,10,.73,-2],[1293,99,106,8,.66]],10,(j,u)=>1-.14*abs(u*2-1)**7);
      stud(surface,side*103,1305,4.25,11);
      patch(surface,side,[[1411,63,148,4,.95,-36],[1408,63,148,4,.81,-36],[1406,63,148,3,.64,-36],[1404,63,148,2,.93,-36]],12,1);
      patch(rear,side,[[1378,150,0,.5,.98,-22],[1375,150,0,1.8,.66,-22],[1371,150,0,2.35,.92,-22],[1369,150,0,.5,.66,-22]],14,1);
     }
     if(suit&&side>0){
      patch(surface,1,[[1335,85,145,1,.73,6],[1333,85,145,3,.98,6],[1321,85,145,3,.85,6],[1319,85,145,1,.72,6]],10,1)
     }
     if(!suit&&!cord){
      const hip=[[1137,127,141,1],[1132,124,140,5],[1113,116,132,4],[1091,106,122,4],[1076,98,114,4],[1054,86,102,4],[1051,86,100,1]];
      patch(surface,side,hip,6,(_,u)=>.92-.22*gauss(u-.65,.16));
      if(denim)stud(surface,side*94,1058,3.5,5)
     }
     if(side<0)for(const y of suit?[1083,1166]:[1001,1088,1175,1262,1348,1424])stud(surface,side*(gap(y)+10),y,suit?7.5:5.8,8.6,metal)
    }
   }
   if(hood){
    // A collapsed, lined hood. Each course sweeps from the inner panel
    // across the shoulder to the outside fold and back. The turned lip
    // remains open over the nape, with a double seam down the spine.
    // Reuse the eight original courses so print and far meshes still match.
    // centre height, shoulder lift, width, inside and outside depths, side depth
    const courses=[
     [1368,31,101,110,121,93],
     [1373,34,116,104,141,86],
     [1389,37,131,98,149,72],
     [1401,40,137,92,136,55],
     [1424,30,142,85,150,39],
     [1448,15,129,79,142,15],
     [1459,7,119,71,132,6],
     [1454,3,107,66,120,10]
    ];
    function laid(j,a){
     const [yc,lift,w,inside,outside,side]=courses[j],u=sin(a),v=cos(a);
     const edge=u*u,back=soft(.5-.63*v),ease=soft(j/4);
     // Let one side fall looser, gathering into the opposite shoulder.
     const x=w*u+2.5*sin(.79*j-.43)*(1-edge)+2.2*edge;
     const slump=(3*cos(4.7*u-.73)+3.2*sin(8.4*u+.6*j))*ease;
     const y=yc+lift*edge-9*soft(v)*ease+slump+6*u+back*(4.2*sin(5*u+.7*j)+1.4*u);
     const crease=(8.8*gauss(u-.33+.16*(j-3),.19)-4.4*gauss(u+.32-.09*(j-3),.20)
       +4.2*sin(10*u+.53*j))*gauss(j-3.65,2.42);
     const z=-blend(side,v>0?inside:outside,abs(v)) +back*crease+soft(v)*12;
     return [x,y,z]
    }
    grid(8,32,-1,(j,i)=>{
     const a=i*TAU/32,[x,y,z]=laid(j,a);
     const tone=[.64,.96,.97,.84,.98,.95,.99,.73][j]-.23*soft(cos(a));
     return vertex(x,y,z,chestSkin(x,y),tone,cord?4:0)
    },true);
    grid(8,5,1,(j,i)=>{
     const [x,y,z]=laid(j,PI);
     const depth=[.1,1.35,.72,1.35,.1][i];
     return vertex(x+(i-2)*1.32,y,z-depth,chestSkin(x,y),[.77,.98,.75,.98,.77][i])
    });
    const ring=[[1490,43,44,.45],[1505,58,58,.58],[1512,69,71,.71],[1518,81,86,.86],[1523,89,97,.98],[1514,101,107,.87],[1508,109,112,.74],[1501,108,111,.98],[1487,117,116,.9],[1471,116,114,.82],[1459,99,103,.67]];
    grid(ring.length,48,1,(j,i)=>{
     const [y,w,h,c]=ring[j],a=i*TAU/48;
     const face=max(0,cos(a));
     const cut=cord?86:72;
     const lift=cord?16*soft(-cos(a)):0;
     // Roll the bound edge into the shoulder fold. A narrower inner
     // radius avoids intersecting the stand collar on the canvas cut.
     const rear=soft(-2.3*cos(a)),flank=1-face*face,turn=soft((j-1)/3);
     const edgeY=y-cut*face**3+lift+4*sin(a*4)-flank*(5+4*rear)*turn;
     const edgeW=w+7*rear*turn,edgeD=h+rear*(6+7*turn);
     return vertex(edgeW*sin(a),edgeY,edgeD*cos(a)+face*(cord?19:8),bodySkin(edgeY),c*(cord?.75:1),cord?4:j===5?tier===2?5:1:0)
    },true);
    for(const s of [-1,1]){
     grid(21,8,1,(j,i)=>{
      const t=j/20,y=1459-t*(s<0?219:204),x=s*(47+20*t+3*sin(3*PI*t)),a=i*TAU/8;
      const d=(cord?16:6.5)+13*gauss(y-1450,18),r=j===20?.96:j>17?3.8:cord?4.1:3.1;
      return surface(x+sin(a)*r,y,d+cos(a)*r,.94,j>17?metal:cord?4:tier===2?5:1)
     },true)
    }
    if(cord){
     patch(surface,1,[[1338,66,143,3],[1334,66,143,6],[1329,66,143,4],[1310,66,143,4],[1287,66,143,4],[1250,66,143,4],[1242,74,135,3]],10,(j,t)=>.97-.2*abs(2*t-1)**8)
    }else if(kind==='hoodie')patch(surface,1,[[1154,-63,63,2,.78],[1150,-65,65,4,.91],[1132,-71,71,7],[1080,-128,128,7],[1039,-131,131,7],[1021,-129,129,5],[1015,-122,122,3,.75]],28,(j,u)=>.969-.25*abs(2*u-1)**8);
    else{
     // An open canvas jacket already has two separate zipper tracks.
     // Turn the third (closed) tape under its facing on the rack too.
     const tape=p.length;
     patch(surface,1,[[1450,-6,6,3],[1432,-6,6,5],[1345,-6,6,5],[1260,-6,6,5],[1165,-6,6,5],[1090,-6,6,5],[1025,-6,6,5],[972,-6,6,5]],4,(j,u)=>.5+.44*(abs(2*u-1)<.3),1);
     if(shape==='canvas')for(let k=tape+2;k<p.length;k+=3)p[k]-=.015
    }
   }else if(blouse){
    // The neckline is an opening onto the actual skin of the chest.
    // Brass studs sit in a narrow continuous front placket.
    const centre=[1412,1401,1384,1360,1330,1308,1289,1262,1231,1203,1175,1150,1123,1100,1080,1061,1043,1029,1017,1008,1005,982,970];
    patch(surface,1,centre.map(y=>[y,-9,9,3.3]),6,(_,u)=>.96-.17*abs(2*u-1)**7);
    for(const y of [1379,1314,1249,1184,1119,1054,989])stud(surface,0,y,5.8,4.4);
    for(const s of [-1,1]){
     patch(surface,s,[[1475,52,80,3],[1461,49,82,5],[1447,41,84,5],[1433,34,78,5],[1418,26,67,6],[1404,20,57,6],[1383,12,42,6],[1362,10,22,5],[1350,8,11,3]],8,(_,u)=>.85+.13*sin(PI*u))
    }
   }else if(kind==='jersey'){
    // Match the number, accent-colour sleeves and V trim on the original jersey.
    for(const back of [false,true]){
     const fn=back?rear:surface,dir=back?-1:1,h=back?34:0;
     const number=(shape)=>patch(fn,dir,shape.map(([y,x,X])=>[y+h,x,X,3]),7,.96,1);
     number([[1308,-12,17],[1273,-12,17],[1232,-12,17],[1194,-12,17],[1150,-12,17]]);
     number([[1308,-12,-10],[1278,-48,-14],[1250,-48,-28]]);
     number([[1152,-40,42],[1126,-40,42]])
    }
    for(const side of [-1,1])patch(surface,side,[[1474,46,62,4],[1464,41,57,6],[1455,36,53,6],[1451,35,51,6],[1447,33,49,6],[1442,31,47,6],[1438,29,45,5],[1419,22,38,4],[1380,0,18,4],[1364,0,2,3]],4,.98,1)
   }else if(polo||kind==='tee'){
    if(polo){
     const fold=plaid||camp?[[1474,23,85,8],[1450,28,93,13],[1435,34,106,16],[1410,46,102,16],[1395,57,95,15],[1369,78,81,10]]:[[1472,29,73,8],[1459,33,90,11],[1446,40,106,11],[1396,70,77,8]];
     for(const side of [-1,1]){
      patch(surface,side,fold,10,(_,u)=>plaid||camp?.69+.15*sin(u*PI):.88);
      if(buttonDown&&!plaid&&!camp)patch(surface,side,fold.map(([y,a,b,z])=>[y,a,a+3,z+1.8]),3,.96,1)
     }
     if(buttonDown){
      const placket=[1450,1432,1410,1387,1362,1344,1324,1304,1284,1261,1236,1216,1184,1150,1121,1097,1071,1046,1026,1012,998,979,970];
      if(plaid||camp)placket.shift();
      patch(surface,1,placket.map(y=>[y,-12,12,4.1]),6,(_,u)=>.97-.18*abs(2*u-1)**8);
      for(let j=0;j<6;j++)stud(surface,0,1026.5+j*71,5.5,5.9,metal);
      for(const side of plaid?[-1,1]:[1]){
       patch(surface,side,[[1337,58,133,4],[1334,58,133,6],[1327,58,133,5],[1316,58,133,4],[1296,58,133,4],[1273,58,133,4],[1255,60,132,4],[1237,93,99,3]],8,(j,t)=>.97-.13*abs(2*t-1)**6);
       if(plaid)patch(surface,side,[[1341,54,136,7],[1337,54,136,8],[1318,55,135,9],[1308,91,100,9]],10,(_,u)=>.88-.2*abs(u*2-1)**6);
       stud(surface,side*95,1326,4.5,plaid?11:7,metal)
      }
     }else{
      patch(surface,1,[[1440,-10,10,3],[1415,-10,10,5],[1376,-10,10,5],[1350,-10,10,4]],3,.8);
      for(const y of [1419,1391,1362])stud(surface,0,y,4,6,metal)
     }
    }else if(!loose&&(!fresh||shape==='pocket'))patch(surface,1,[[1321,61,129,3,.95,-3],[1316,61,129,5,.78,-3],[1313,61,129,4,.96,-3],[1253,62,128,4,.98,-3],[1232,93,100,2,.83,-2]],9,(j,u)=>.984-.13*abs(2*u-1)**8)
   }
  }else if(skirt){
   // Gathered band, skirt gores and turned hems share the real wearer
   // rig. The runtime's SKIRT pass follows the front leg through strides.
   const hem=shape==='maxi'?209:mini?679:552;
   const rows=[[1064,171,120,.7],[1056,173,121,.94],[1038,177,126,.88],[1033,179,128,.71],
    [1028,181,130,.98],[1004,184,133,.87],[956,192,137,.95],[919,198,141,.93],[887,201,142,.91]];
   const length=887-hem,tiers=mini?3:shape==='maxi'?4:2;
   for(let i=0;i<tiers;i++){
    const n=mini?4:8;
    for(let j=1;j<=n;j++){
     const t=(i+j/n)/tiers,fullness=mini?27:shape==='maxi'?61:22;
     rows.push([887-length*t,201+fullness*t,142+(fullness-10)*t,.97])
    }
    const [y,w,d]=rows.at(-1);
    const r=mini?8:2;
    rows.push([y-2,w+r,d+r,.84],[y-5,w+r+2,d+r+2,.96],[y-7,w+r,d+r,.76],[y-6,w-2,d-2,.64])
   }
   rows.push([hem-5,197,128,.58]);
   const n=60;
   grid(rows.length,n,1,(j,i)=>{
    const [y,w,d,c]=rows[j],t=i*TAU/n;
    const loose=soft((1030-y)/220),f=loose*(sin(t*13+y*.0009)*5+3*cos(7*t+y*.004));
    const m=(j===rows.length-4&&tier===2)?5:0;
    return vertex((w+f)*sin(t),y+loose*(4*sin(t*5)+f*.47),(d+f)*cos(t)-1,bodySkin(y),c+.009*f,m)
   },true)
  }else{
   // Split the pelvis into a pair of trouser panels at the saddle. Both
   // panels share the centreline, then skin independently down either leg.
   const shorts=kind==='shorts'||kind==='bball',sport=kind==='bball';
   const jersey=/^(joggers|track|sweats)$/.test(kind),tight=kind==='skinny'||kind==='leggings',wide=kind==='baggy';
   const beach=shape==='board'||shape==='scallop',work=shape==='knee';
   const high=shape==='cutoffs'||shape==='linen'||jumper;
   const plus=swim?0:wet?-10:wide?11:tight?-7:sport?8:kind==='sweats'?6:0;
   // height, leg centre, half-width, depth, forward shift, contact shade.
   const upper=[
    [1042,84,79,104,0],[1025,86,84,108,0],[1004,89,87,111,0],[984,91,90,115,0],
    [963,91,90,117,-1],[944,92,91,119,-2],[925,93,92,121,-3],[906,94,93,122,-4],
    [888,95,93,120,-4],[871,96,93,118,-2],[853,97,92,115,1],[833,98,91,111,4],
    [806,98,90,107,6],[780,99,89,104,8],[755,100,88,99,9],[730,101,87,95,10],
    [711,104,86,93,11],[696,104,86,92,11]
   ];
   const turn=sport?[[657,105,86,93,12],[629,105,86,94,13,.94],[624,105,86,94,13,.69],
    [619,105,87,94,13,.87],[602,105,88,95,13,.79],[597,105,88,95,13,.91],[595,105,87,94,13,.63],[600,105,75,81,13,.52],[611,105,33,36,13,.33]]:
    [[680,104,86,92,11],[677,104,86,92,11,.77],[675,104,87,93,11,.95],[672,104,87,93,11,.88],
     [660,104,88,94,11,.89],[658,104,88,94,11,.96],[656,104,87,93,11,.65],[660,104,75,80,11,.51],[669,104,45,46,11,.32],[676,104,22,26,11,.24]];
   const long=[
    [677,105,84,90,12],[651,106,80,85,12],[628,107,77,82,13],[608,108,74,78,14],
    [584,109,70,74,15],[567,110,69,73,15],[552,110,68,71,15],[533,110,68,70,14],
    [511,111,68,70,10],[489,112,68,71,6],[465,112,68,72,1],[433,113,68,72,-3],
    [398,114,67,71,-6],[352,115,63,68,-6],[317,115,61,66,-5],[288,116,59,64,-4],
    [264,117,58,63,-3],[238,117,57,62,-2],[224,118,57,62,-2],[211,118,58,63,-2],
    [197,118,56,61,-1],[187,118,57,62,-1],[181,118,56,61,-1,.81],[178,118,57,62,-1,.97],
    [159,118,58,63,-1,.87],[155,118,57,62,-1,.94],[152,118,53,58,-1,.57],[157,118,42,46,-1,.52]
   ];
   const rows=upper.concat(shorts?turn:long);
   if(swim||high||shape==='scallop'){
    // Move leg openings and change the overlap of the inseam panels.
    const h=swim?136:high?105:45;
    for(const row of rows){
     const t=soft((944-row[0])/270);
     row[0]+=t*h;row[1]-=t*5;row[2]+=t*3;row[3]+=t*8
    }
   }
   if(high||swim)for(const row of rows)row[0]+=soft((955-row[0])/-87)*(swim?8:44);
   if(shape==='wide')for(const row of rows){
    const a=soft((795-row[0])/540);row[2]+=a*20;row[3]+=a*16
   }
   for(const side of [-1,1]){
    const prefix=side>0?'Left':'Right',hip=joint(prefix+'UpLeg'),knee=joint(prefix+'Leg');
    const skin=(x,y)=>y>994?bodySkin(y):y>660?[pel,hip,soft((978-y)/165)*soft(x/69+soft((839-y)/32))]:[hip,knee,soft((638-y)/172)];
    function panel(row,i){
     const [y,x0,rx,rz,z0,q=1]=row;
     const thigh=soft((862-y)/127)*soft((y-555)/125);
     const cx=x0-3.3*thigh,cz=z0+8*thigh;
     const a=PI*(i/16-.5),t=PI*sat((i-6)/20),s=sin(a),z=cos(a);
     const transition=soft((906-y)/(swim?55:high?105:129)),add=plus*soft((965-y)/175)-(jersey?11:0)*soft((198-y)/21);
     const taper=soft((640-y)/240)*soft((y-140)/88);
     const knee=gauss(y-542,55);
     const w=rx+add-3.8*taper-3.1*knee,h=rz+add+2*thigh-3*taper-2.1*knee;
     const rise=1-soft((906-y)/109),inner=1-sat(min(i,32-i)/6);
     const seat=gauss(y-901,86)*max(0,-z),fold=gauss(y-819,85);
     const crease=4.2*sin(.114*y+side*.47+4*s)*fold*max(0,z);
     const press=gauss(s,.27)*(1-gauss(y-549,90))*2.5;
     const bend=sin(.112*y+3*s)*gauss(y-539,67)*2.35;
     const gather=3.6*sin(.16*y+4*s)*gauss(y-211,43);
     const lap=gauss(y-802,73)*gauss(s+.23,.38)*sin(.104*y+8*s);
     const welts=2.1*gauss(abs(z)-.19,.072)*soft((922-y)/64);
     const plies=(crease+press+bend+gather+welts+3*lap)*(tight?.52:1);
     const X=blend((cx+w)*sin(t),cx+(w+plies*.39)*s,transition);
     const scallop=shape==='scallop'?32*soft((760-y)/55)*soft((s-.08)/.88):swim?87*soft((882-y)/95)*soft((s+1)/1.93):0;
     const Y=y+scallop-(wet?41*soft((242-y)/74):0)-72*rise*inner*inner*(3-2*inner)+transition*(3.6*s-2*z)+bend*1.4;
     const Z=cz+blend(h*cos(t)*(1-inner),z*(h+plies),transition)-seat*5;
     const light=q*(.974-(wet?.02:.3)*gauss(y-965,26)-.127*inner-.074*soft(-s)-.11*gauss(y-868,71)*inner+plies*.012);
     return {x:X,y:Y,z:Z,c:light}
    }
    let last;
    for(let r=0;r<rows.length;r++){
     const row=rows[r],ring=Array.from({length:32},(_,i)=>{
      const {x,y,z,c}=panel(row,i);
      const strip=kind==='track'&&(i===15||i===17)||sport&&y<623&&y>598;
      const tape=beach&&(i===16||i===17||r===22||r===23)||swim&&(r===0||r===21);
      return vertex(side*x,y,z,skin(x,y),c*(i===16?.89:1),tape||strip?tier===2?5:1:0)
     });
     if(last){
      if(row[0]>=906)bridge(last.slice(6,27),ring.slice(6,27),side,false);
      else bridge(last,ring,side)
     }
     last=ring
    }
    // Cut slash pockets and belt seams along the curved outer hip.
    const follow=(x,y,d,q,m=0,back=false)=>{
     const ax=abs(x);
     function at(r){
      let i=0,L,H;
      while(i<10){
       L=panel(rows[r],back?26-i:6+i);H=panel(rows[r],back?25-i:7+i);
       if(H.x>=ax)break;
       i++
      }
      return blend(L.z,H.z,sat((ax-L.x)/max(.1,H.x-L.x)))
     }
     let j=1;
     while(j<rows.length-2&&rows[j][0]>y)j++;
     const z=blend(at(j-1),at(j),sat((rows[j-1][0]-y)/max(.1,rows[j-1][0]-rows[j][0])));
     return vertex(x,y,z+d*(back?-1:1),skin(ax,y),q,m)
    };
    if(work){
     const yokes=[[790,57,145,3],[783,55,149,6],[736,56,150,6],[708,56,151,6],[656,62,151,6],[624,66,151,6],[576,68,149,6],[532,69,150,6],[481,73,149,6],[434,76,146,6],[413,85,140,6],[407,90,136,3]];
     patch(follow,side,yokes,16,(j,t)=>.94-.15*abs(2*t-1)**12-.095*(j===1||j===10));
     for(const x of [65,139])stud(follow,side*x,771,4,8,metal)
    }
    if(!wet&&!swim&&!beach&&!jersey&&!sport){
     // Twin lockstitch and turned belt loops at the slant pocket.
     for(const d of [0,5])grid(16,3,side,(r,k)=>{
      const t=r/15,x=side*(95+68*t+d+1.3*k);
      return follow(x,964-86*t,6.8+1.1*(k%2),k===1?.92:.61,1)
     });
     if(tier){
      stud(follow,side*104,954,4.75,8);
      patch(follow,side,[[974,55,73,3],[966,53,73,8],[944,54,71,8],[934,54,71,2]],5,(j,u)=>.92-.14*abs(2*u-1)**4);
      stud(follow,side*63,943,3.8,9,metal)
     }
     if(side>0){
      const fly=[[968,16,20,2],[947,16,20,3],[926,16,20,3],[907,16,20,3],[890,14,18,3],[882,9,14,3],[877,2,8,2]];
      patch(follow,1,fly,3,(_,u)=>.94-.21*gauss(u-.34,.26))
     }
     const points=[[968,96],[946,117],[924,136],[906,149],[886,161],[873,168]];
     grid(points.length,6,side,(j,i)=>{
      const [y,x]=points[j],z=[2,4,4,3,4,2][i];
      return follow(side*(x+i*2),y,z,[.92,.98,.88,.53,.76,.96][i])
     });
     const rear=(...a)=>follow(...a,true);
     patch(rear,side,[[942,136,44,1,.78,-6],[939,136,44,4,.95,-6],[936,136,44,4,.78,-6],[930,136,44,4,.93,-6],[911,136,44,4,.96,-6],[901,136,44,4,.96,-6],[891,134,46,4,.96,-6],[881,133,48,4,.94,-5],[867,99,75,4,.89,-1],[864,91,83,2,.77]],14,(_,u)=>.98-.16*abs(2*u-1)**8);
     if(kind==='jeans'||kind==='shorts')stud(follow,side*167,883,3.7,5)
    }
   }

  }
  if(!p.length)return;
  if(crop||shirt&&(shortTop||softTop)){
   const end=bikini?1.234:softTop?1.019:shape==='boxy'?1.057:shortTop?1.106:1.135;
   const anchor=bikini?1.308:1.23;
   for(let k=1;k<p.length;k+=3){
    const y=p[k];if(y>=anchor)continue;
    // Move only the torso. Sleeves, cuffs and hands keep their length.
    if(shortTop&&abs(p[k-1])>.211)continue;
    const Y=anchor-(anchor-y)*(anchor-end)/(anchor-.96);
    p[k]=Y;
    const waist=soft((anchor-y)/(anchor-.96));
    p[k-1]*=1-waist*(bikini?.078:softTop?.067:.03);
    p[k+1]*=1-waist*(bikini?.091:softTop?.06:.038);
    const [a,b,t]=bodySkin(Y*1000),id=4*(k-1)/3;
    ids[id]=a;ids[id+1]=b;wts[id]=1-t;wts[id+1]=t;wts[id+2]=0
   }
  }
  const pos=new Float32Array(p),mesh={...A,...palette(),pos,dye34:new Uint8Array(roles),nrm:anatomy5165.normals(pos,idx),idx:new Uint16Array(idx),uv:new Float32Array(uv),jidx:new Uint8Array(ids),wts:new Float32Array(wts),map:null,area:null,g:null,motion516:null,exposeWaist36:shirt&&(shortTop||bikini)?bikini?1.49:shape==="boxy"?1.082:1.153:0,exposeLeg36:pants?(swim?.922:jumper||shape==='cutoffs'||shape==='linen'?.806:shape==='scallop'?.765:0):0};
  cache.set(A,mesh);piece.A=mesh
 };
 return dress
})();


// A neutral skeleton lets the merchandise rail reuse the worn pattern and
// material channels. Cache each cut once, independent of a shopper's dye.
const names=['Hips','Spine','Spine1','Spine2',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','UpLeg','Leg'].map(k=>s+k))];
const neutral35={skin:true,names,joints:names.map((_,i)=>i)};
export function catalogCut35(slot,kind,item){
 const piece={slot,k:slot+'/'+kind,A:neutral35};
 tailoring7(piece,item);
 if(!piece.A.pos)throw new Error('No pattern for '+kind);
 return piece.A
}
