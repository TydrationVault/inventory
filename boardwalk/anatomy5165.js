// Original procedural human meshes for Boardwalk players and visitors.
// Measurements below are millimetres. Joint anchors remain compatible with
// the wardrobe's bind coordinates and the fishing, surf and emote handles.
export const anatomy5165=(()=>{
 const {sin,cos,PI,abs,max,min,exp,hypot}=Math;
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t)), bell=(x,w)=>exp(-(x*x)/(w*w));
 const blend=(a,b,t)=>[a,b,0,0,1-t,t,0,0];
 let cached;
 function skeleton(){
  const names=[],joints=[],parent=[],xyz=[],n=28;
  const add=(name,p,x,y,z)=>{joints.push(names.length);names.push(name);parent.push(p);xyz.push([x*.001,y*.001,z*.001])};
  add('Hips',-1,0,975.9,0);add('Spine',0,0,1086.8,0);add('Spine1',1,0,1208.8,0);add('Spine2',2,0,1353,0);
  add('Neck',3,0,1486.1,0);add('Head',4,0,1554.7,8.5);add('HeadTop_End',5,0,1804.4,1.6);add('headfront',5,0,1659.8,125.3);
  for(const [s,d] of [['Left',1],['Right',-1]]){
   const i=names.length;
   add(s+'Shoulder',3,70*d,1430.6,0);add(s+'Arm',i,186.7*d,1419.5,0);add(s+'ForeArm',i+1,250.4*d,1175.5,8);
   add(s+'Hand',i+2,292*d,957.1,50);add(s+'HandMiddle4',i+3,300*d,872.2,71)
  }
  for(const [s,d] of [['Left',1],['Right',-1]]){
   const i=names.length;
   add(s+'UpLeg',0,93.3*d,953.7,0);add(s+'Leg',i,110*d,554.5,15);
   add(s+'Foot',i+1,120*d,110.9,0);add(s+'ToeBase',i+2,130*d,44.4,120);add(s+'Toe_End',i+3,136*d,44.4,180)
  }
  const f=k=>new Float32Array(n*k),T=f(3),R=f(4),S=f(3).fill(1),ibm=f(16);
  xyz.forEach((pos,i)=>{
   for(let j=0;j<3;j++){T[3*i+j]=pos[j]-(xyz[parent[i]]?.[j]||0);ibm[16*i+j*5]=1;ibm[16*i+12+j]=-pos[j]}
   R[4*i+3]=ibm[16*i+15]=1
  });
  return {n,names,joints,parent,order:joints,T,R,S,ibm,clips:{},hips:0,skin:true,url:'breakwater-human-5166',limits:[0,1.80]}
 }
 function body(){
  if(cached)return cached;
  const A=skeleton(),p=[],u=[],j=[],w=[],i=[],area=[],grasp=[];
  const img=document.createElement('canvas');img.width=256;img.height=4;
  const ctx=img.getContext('2d');
  for(let k=0;k<256;k++){
   const a=.52+.48*k/255;ctx.fillStyle='rgb('+255*a+','+255*a*a**.18+','+255*a*a**.21+')';ctx.fillRect(k,0,1,4)
  }
  const triangle=(region,a,b,c)=>{
   i.push(a,b,c);
   area.push(region==='arms'&&p[a*3+1]>1.29?'upperArm':region)
  };
  // Each section is a smooth oval swept along a curved centreline. Wrist
  // and palm share the same vertices; interpolate the skin weights at bends.
  function section(region,s,rows,sides,skin,sculpt,flex){
   let last;
   for(let l=0;l<rows.length;l++){
    const [y,cx,cz,rx,rz,shade=1]=rows[l],start=p.length/3;
    for(let k=0;k<sides;k++){
     const th=2*PI*k/sides,dx=sin(th),dz=cos(th);
     let q=[cx+rx*dx,y,cz+rz*dz,shade];
     if(sculpt)sculpt(q,dx,dz,th,l);
     p.push(s*q[0]*.001,q[1]*.001,q[2]*.001);
     u.push(min(.997,max(.002,(q[3]-.52)/.48)),.5);
     const b=skin(y,dx,dz);
     j.push(...b.slice(0,4));w.push(...b.slice(4));
     grasp.push(...(flex?flex(y,l):[0,0,0,0]));
     if(l){
      const a=last+k,b=last+(k+1)%sides,c=start+k,d=start+(k+1)%sides;
      if(s===1){triangle(region,a,c,b);triangle(region,b,c,d)}
      else{triangle(region,a,b,c);triangle(region,b,d,c)}
     }
    }
    last=start
   }
  }
  // The skin uses a sternum, clavicle and shoulder girdle instead of a
  // straight transition from the neck to arm. Work in the rig's bind pose.
  const spine=y=>y<1090?blend(0,1,ease((y-970)/120)):y<1210?blend(1,2,ease((y-1090)/120)):y<1355?blend(2,3,ease((y-1210)/145)):blend(3,4,ease((y-1400)/104));
  const front=z=>max(0,z),rear=z=>max(0,-z);
  section('torso',1,[[1486,0,-5,52,55],[1467,0,-6,84,69],[1450,0,-4,132,76],[1436,0,-5,155,83],[1417,0,-6,174,97],[1391,0,-5,174,105],[1367,0,-2,175,107],[1344,0,1,171,110],[1313,0,-1,164,103],[1295,0,-2,158,101],[1265,0,-3,156,97],[1210,0,-4,145,92],[1167,0,-4,133,90],[1132,0,-1,130,91],[1100,0,3,134,96],[1058,0,3,140,99],[1010,0,0,151,102],[975,0,-5,162,106],[924,0,-8,163,109],[891,0,-9,154,96],[857,0,-1,120,83],[818,0,0,83,31]],32,spine,(q,x,z)=>{
   const y=q[1],line=bell(x,.09),pec=bell(y-1352,51)*bell(abs(x)-.47,.39),back=bell(y-1357,56)*bell(abs(x)-.6,.28);
   q[2]+=front(z)*(9*pec-6*line+4*bell(y-1424-abs(x)*21,8))-rear(z)*(7*back-7*line);
   q[3]-=.049*abs(x)**4+.06*front(z)*bell(y-1304,12)+.045*line
  });
  section('neck',1,[[1604,0,-4,49,49,.72],[1577,0,-8,55,55,.74],[1554,0,-11,54,56,.79],[1533,0,-12,54,56,.87],[1518,0,-11,55,57,.92],[1502,0,-9,58,59,.94],[1485,0,-8,62,62,.97],[1471,0,-8,73,67],[1456,0,-6,98,70],[1441,0,-6,133,75],[1426,0,-7,134,73,.95],[1406,0,-8,113,64,.84]],32,spine,(q,x,z)=>{
   const y=q[1],cord=bell(abs(x)-.5-(y-1500)*.005,.14);
   q[2]+=front(z)*(3*bell(y-1513,12)+4*cord-3*bell(y-1461,9)*bell(x,.3));
   q[3]-=.06*front(z)*(1-cord)*bell(y-1550,52)+.055*bell(y-1446,10)
  });
  for(const s of [1,-1]){
   const arm=s===1?9:14,fore=arm+1,hand=arm+2,leg=s===1?18:23;
   const elbow=y=>y>1300?blend(arm-1,arm,.34+.66*ease((1465-y)/106)):y>1040?blend(arm,fore,ease((1245-y)/139)):blend(fore,hand,ease((992-y)/73));
   section('arms',s,[[1455,144,-5,10,21],[1447,156,-5,41,39],[1432,166,-4,54,52],[1413,178,-5,60,59],[1396,185,-4,59,61],[1374,192,-2,57,60],[1350,201,-2,53,57],[1328,209,1,49,54],[1306,216,3,47,52],[1284,222,4,46,53],[1265,227,3,44,51],[1240,233,0,41,48],[1221,238,0,38,42],[1206,241,0,36,39],[1187,246,2,36,38],[1176,250,4,37,38],[1166,253,6,38,40],[1145,257,11,40,43],[1126,261,17,41,44],[1105,266,21,39,43],[1080,270,26,35,40],[1050,275,33,30,37],[1024,280,38,26,34],[1008,283,41,24,32],[992,286,44,22,31],[980,288,46,22,31],[966,290,48,21,30]],24,elbow,(q,x,z)=>{
    const y=q[1],cub=bell(y-1176,16),bicep=bell(y-1289,44),tricep=bell(y-1311,68);
    q[2]+=4.4*bicep*front(z)**3-3.2*tricep*rear(z)**3-4.8*cub*rear(z)**4-4.3*cub*front(z)**3;
    q[0]+=x*(2.2*bell(y-1114-21*z,44)-1.5*bell(y-1349+z*35,21));
    q[3]-=.074*rear(x)**3+.086*cub*front(z)+.034*bell(y-1228,49)
   });
   // Narrow carpal tunnel, flared knuckles, cambered palm. Ridge height
   // follows the metacarpals and tapers into the first finger phalanges.
   section('hands',s,[[1040,277,35,26,32,.8],[1012,282,40,24,31,.92],[995,285,43,22,31,.96],[979,288,46,21.8,31],[966,290,48,22,31],[958,291,49,22,31.7,.94],[953,292,50,20.2,31.5,.94],[944,293,52,20.8,34],[934,294,55,21,36],[919,296,60,19.7,39],[903,298,63,17.3,40],[890,298,65,15,40],[881,297,66,14,39,.98],[875,296,66,13,38,.94],[870,295,67,11,36,.89],[866,294,68,5,31,.8],[865,294,68,1,21,.8]],36,elbow,(q,x,z)=>{
    const y=q[1],thenar=bell(y-921,23)*bell(z-.55,.44),ridge=cos((q[2]-76)*.321)*bell(y-888,28);
    q[0]+=front(x)*(ridge*1.35-4.1*z*z)-rear(x)*(thenar*5.4+3.8*bell(y-890,26)*bell(z+.59,.31)-2.2*bell(z,.2));
    q[1]+=9*rear(z)**2*ease((905-y)/33)+1.35*ridge;
    q[3]-=.052*thenar+.065*bell(y-955,3)+.061*rear(x)*bell(y-900,20)+.025*(1-ridge)
   });
   // Each digit leaves the palm on a separate ray. Bend the three finger
   // segments independently in the relaxed pose and preserve prop grips.
   for(let k=0;k<5;k++){
    const thumb=k===4,y0=[888,886,887,894,946][k],length=[86,93,88,74,78][k],width=[10,10.1,9.7,8.35,12][k];
    const bend=[.18,.25,.32,.41,0][k],spread=[4,.4,-1.5,-3,0][k];
    const rings=[0,.11,.183,.219,.25,.32,.42,.475,.498,.535,.58,.68,.718,.753,.78,.812,.84,.882,.937,.967,.99,1];
    const rows=rings.map(t=>{
     let x,y,z;
     if(thumb){
      x=287-36*t+8*t*t+1.5*sin(PI*t);z=68+57*sin(1.66*t)-6*t*t;
      y=y0-length*t+12*t*(1-t)
     }else{
      const a=max(0,t-.19),b=max(0,t-.5),d=max(0,t-.75);
      x=298-[2.5,.4,1.2,4][k]-length*(.036*t+bend*(.49*a+1.04*b+.54*d))+1.6*bell(t-.22,.13);
      z=[95.5,75.1,55.5,37.3,0][k]+spread*t+3.5*sin(PI*t*.84);
      y=y0-length*t+length*bend*bend*(b+1.4*d)
     }
     const r=width*(1.05-.3*t+.081*bell(t-.49,.072)+.045*bell(t-.75,.05))*Math.sqrt(max(.0006,1-(max(0,t-.90)/.10)**2));
     return [y,x,z,r*(thumb?1.15:1.02),r*(thumb?1.04:1),.98-.075*bell(t-.185,.029)-.066*bell(t-.51,.022)-.047*bell(t-.75,.015)]
    });
    section('hands',s,rows,16,()=>blend(hand,hand,0),(q,x,z,a,l)=>{
     const t=rings[l],nail=bell(t-.891,.085)**2*ease((x-.38)/.41);
     q[0]+=.54*nail-1.1*rear(x)*bell(t-.91,.07)+.76*front(x)*bell(t-.485,.06);
     q[3]-=.1*rear(x)*bell(t-.19,.14)+.08*ease((x-.26)/.62)*bell(t-.823,.016)-.091*nail;
     if(thumb){q[2]+=front(z)*1.5;q[0]+=3.5*bell(t-.4,.26)}
    },(y,l)=>[k+1,y0*.001,length*.001,rings[l]])
   }
   const thigh=y=>y>761?blend(0,leg,ease((967-y)/184)):y>=230?blend(leg,leg+1,ease((638-y)/174)):blend(leg+1,leg+2,ease((161-y)/93));
   section('legs',s,[[940,90,1,72,82],[895,91,-1,83,95],[831,94,-2,83,94],[792,97,0,79,88],[746,101,3,74,81],[709,104,6,71,77],[680,105,9,67,74],[647,107,10,63,68],[622,108,12,60,63],[596,109,13,55,59],[580,109,14,53,57],[565,110,15,52,55],[553,110,14,52,54],[538,111,11,51,52],[523,111,9,49,49],[503,112,8,48,50],[484,113,5,48,54],[453,114,0,51,57],[426,115,-5,53,63],[395,115,-10,55,66],[370,116,-11,54,65],[339,116,-9,51,62],[310,117,-7,46,55],[268,118,-4,39,47],[234,119,-3,36,42],[186,119,-1,31,36],[157,120,-2,30,35],[136,120,-2,31,36],[114,120,-1,34,38],[86,121,3,33,37],[48,122,11,30,34]],28,thigh,(q,x,z)=>{
    const y=q[1],patella=bell(y-556,24)*front(z)**4,shin=bell(y-356,125)*front(z)**10;
    q[0]+=4*bell(y-682,77)*front(x)-4.6*bell(y-600,38)*rear(x)-3.3*bell(y-409,55)*rear(z)*rear(x);
    q[2]+=6.4*patella+3*shin+4.5*bell(y-545,25)*rear(z)-5*bell(y-397-22*x,70)*rear(z);
    q[3]-=.088*bell(y-524,14)*front(z)+.044*bell(y-565,35)*rear(z)+.074*rear(x)+.037*bell(y-389,83)*rear(z)*bell(x,.2);
   });
   section('feet',s,[[112,120,1,32,34],[90,121,10,36,49],[71,122,24,37,72],[55,124,57,43,109],[43,125,68,49,122],[33,125,69,49,126],[21,125,67,47,124],[11,125,64,43,114],[6,124,57,11,22]],20,(_,x,z)=>blend(leg+2,leg+3,ease((z-.24)/.55)),(q,x,z)=>{q[0]-=9*x*rear(z);q[1]+=7*rear(x)*bell(q[2]-42,37)})
  }
  A.pos=Float32Array.from(p);A.idx=Uint16Array.from(i);A.uv=Float32Array.from(u);A.jidx=Uint8Array.from(j);A.wts=Float32Array.from(w);
  A.grasp=Float32Array.from(grasp);A.area=area;A.img=img;A.nrm=normals(A.pos,A.idx);
  return cached=A
 }
 function normals(p,i){
  const out=new Float32Array(p.length);
  for(let n=0;n<i.length;n+=3){
   const a=i[n]*3,b=i[n+1]*3,c=i[n+2]*3;
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2];
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
   for(const v of [a,b,c]){out[v]+=nx;out[v+1]+=ny;out[v+2]+=nz}
  }
  for(let j=0;j<out.length;j+=3){
   const d=hypot(out[j],out[j+1],out[j+2])||1;
   out[j]/=d;out[j+1]/=d;out[j+2]/=d
  }
  return out
 }
 // Each fit has its own chest, waist, pelvis, thigh, calf, upper arm and
 // forearm section. Place shoulder sockets and hip joints with the profile.
 const cuts={
  slim:    [.875,.837,.852,.884,.898,.884,.92,.865,.90,.895],
  average: [.959,.942,.928,.95,.954,.949,.96,.947,.96,.96],
  athletic:[1.072,.99,.904,.955,1.074,1.029,1.067,1.018,1.05,1.145],
  broad:   [1.122,1.132,1.153,1.104,1.12,1.073,1.087,1.081,1.117,1.19],
  curvy:   [1.05,.997,.939,1.107,1.127,1.047,1.013,1.036,1.056,1.036]
 };
 function fit(cfg){
  const a=cuts[cfg.c.build]||cuts.average;
  const [chest,ribs,waist,hips,thigh,calf,fore,upper,depth,socket]=a;
  const fem=cfg.c.body==='fem'?1:cfg.c.body==='neutral'?.5:0;
  const pair=(w,d=w)=>[w,d];
  cfg.b={Spine2:pair(chest,depth),Spine1:pair(ribs,depth*.6+ribs*.4),Spine:pair(waist,.69*waist+.31*depth),
    Hips:pair(hips,hips*.81+.19),UpLeg:pair(thigh),Leg:pair(calf),Shoulder:pair(upper),Arm:pair(upper,upper*1.02),
    ForeArm:pair(fore),Hand:pair(.7+.3*fore),Neck:pair(.58+.42*chest)};
  cfg.sex={...cfg.sex,sh:1+(socket-1)*1.48-.31*fem,hp:1+(hips-1)*.72+.058*fem,
   Shoulder:pair(1-.16*fem),Arm:pair(1-.162*fem),ForeArm:pair(1-.15*fem),Hand:pair(1-.117*fem),Neck:pair(1-.193*fem)};
  cfg.sex.Spine=pair(1-.17*fem,1-.143*fem);
  cfg.sex.Hips=pair(1+.018*fem,1+.025*fem);
  if(cfg.shortSleeve||cfg.cover.includes('arms'))cfg.cover.push('upperArm');
  cfg.eb={skin:true,tint:'skin'};
 }
 // Keep the original jacket panels, embroidery and pockets. Replace the
 // overlapping cap and two tube sections with a single articulated sleeve.
 const tailored=new WeakMap();
 function sleeves(piece){
  const A=piece.A,short=/^top\/(tee|vneck|jersey|polo)\b/.test(piece.k);
  if(!A?.skin||(!short&&!piece.e.covers?.includes('arms'))||!piece.k.startsWith('top/'))return;
  if(tailored.has(A)){piece.A=tailored.get(A);return}
  const p=Array.from(A.pos),u=Array.from(A.uv),idx=[],bone=Array.from(A.jidx),wt=Array.from(A.wts);
  const order=A.joints.map(j=>A.names[j].split(':').pop()),armIndices=order.map(n=>/Arm$/.test(n));
  const arm=v=>armIndices[bone[v*4]]&&p[v*3+1]>.94;
  const groups=[[],[]];
  for(let n=0;n<A.idx.length;n+=3){
   const a=A.idx[n],b=A.idx[n+1],c=A.idx[n+2];
   if([a,b,c].every(arm))groups[+(p[a*3]>0)].push(a,b,c);
   else idx.push(a,b,c)
  }
  if(groups.some(v=>v.length<75))return;
  const knit=/hoodie|zipup|sweater/.test(piece.k),extra=/puffer/.test(piece.k)?11:knit?4:0;
  const rows=[[1465,106,0,18,34],[1458,129,0,38,51],[1449,148,0,49,62],[1440,157,-1,54,68],[1428,164,-1,59,69],[1412,170,-2,64,70],[1393,181,-2,60,68],[1373,190,-2,57,65],[1351,199,-1,54,62],[1334,205,0,53,61],[1312,212,1,53,61],[1295,217,2,53,60]];
  if(short)rows.push([1285,220,3,55,62],[1283,221,3,56,63],[1270,224,3,56,62],[1268,224,3,52,58],[1271,224,3,40,46]);
  else rows.push([1260,227,3,52,58],[1229,235,3,48,53],[1211,241,2,47,50],[1199,244,2,49,51],[1186,247,3,47,50],[1176,250,5,46,49],[1159,254,9,48,51],[1136,258,14,48,50],[1110,263,21,46,49],[1076,269,28,43,45],[1054,274,32,41,44],[1039,276,34,42,43],[1030,278,36,41,41],[1027,279,36,37,39],[1025,280,37,37,39],[1009,283,40,36,38],[1006,283,40,36,38],[1004,283,40,32,34],[1007,283,40,23,28]);
  // Follow the pelvis at the waistband as the arms and chest counter-rotate.
  const pelvis=order.indexOf('Hips');
  for(let j=0;j<p.length;j+=3){
   if(Math.abs(p[j])>.214||arm(j/3))continue;
   const y=p[j+1],x=p[j],z=p[j+2],u=abs(x);
   // An eased chest and waist with fabric tension at the side seams.
   if(y>1.02&&y<1.445){
    const fold=bell(y-1.102,.086)*(.003*cos(88*y+28*u)+.0018*sin(106*y-53*u));
    const chest=bell(y-1.334,.071)*bell(u-.083,.063);
    const rib=bell(y-1.19,.098);
    p[j+2]+=Math.sign(z)*(.006*chest-.003*rib+fold)*ease(abs(z)/.05);
    p[j]*=1-.033*rib+.018*chest+fold*2
   }
   if(y>1.14)continue;
   const t=ease((1.14-p[j+1])/.14);
   p[j]*=1+.026*t;p[j+2]*=1+.062*t;
   if(pelvis<0||t<.02)continue;
   const q=4*j/3,weights=new Map([[pelvis,t]]);
   for(let k=q;k<q+4;k++)weights.set(bone[k],(weights.get(bone[k])||0)+(1-t)*wt[k]);
   const list=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);
   const total=list.reduce((sum,v)=>sum+v[1],0);
   for(let k=0;k<4;k++){bone[q+k]=list[k]?.[0]??0;wt[q+k]=(list[k]?.[1]||0)/total}
  }
  const limit=p.length/3,circ=28;
  for(const sign of [-1,1]){
   const upper=order.indexOf((sign<0?'Right':'Left')+'Arm'),fore=order.indexOf((sign<0?'Right':'Left')+'ForeArm'),shoulder=order.indexOf((sign<0?'Right':'Left')+'Shoulder');
   if(min(upper,fore,shoulder)<0)return;
   const original=[...new Set(groups[+(sign>0)])];
   for(let r=0;r<rows.length;r++){
    const [y,cx,cz,w,h]=rows[r],base=p.length/3;
    for(let k=0;k<circ;k++){
     const a=2*PI*k/circ,x=sin(a),z=cos(a);
     const cuff=r>=rows.length-5;
     const drape=(cuff?.1:1)*extra;
     const seam=1.04*max(0,x)**18-.58*max(0,x)**9;
     const cloth=(1.2*sin(5*a+.068*y)+.91*cos(3*a-.083*y))*bell(y-1067,103)+1.45*bell(y-1341-9*z,18)*sin(3*a+1.1);
     const fold=cloth+(2.35*sin(a*3+y*.047)+.86*sin(a*7-y*.026))*bell(y-1174,97);
     const X=sign*(cx+x*(w+drape+seam+fold)-3*bell(y-1374,62))*.001;
     const Y=(y+x*(-7*bell(y-1438,48)+6*bell(y-1167,68))+z*3.5*bell(y-1187,81))*.001;
     const Z=(cz+z*(h+drape+fold))*.001;
     p.push(X,Y,Z);
     // Preserve the source fabric swatch and its separate cuff on this side.
     let pick=original[0],gap=Infinity;
     for(const v of original){
      const d=(p[v*3]-X)**2+(p[v*3+1]-Y-(cuff?.018:0))**2+(p[v*3+2]-Z)**2;
      if(d<gap){pick=v;gap=d}
     }
     // Constant swatches get a clean, continuous band. Textured editions
     // still follow the original wrap and retain the item's artwork.
     if(!piece.design516&&!piece.pierId&&!/flannel/.test(piece.k)){
      const ySwatch=cuff?1.052:1.323;
      let cost=100;
      for(const v of original){
       const err=abs(p[v*3+1]-ySwatch)+.35*abs(p[v*3+2]-.056);
       if(err<cost){cost=err;pick=v}
      }
     }
     u.push(u[2*pick],u[2*pick+1]);
     const b=y>1300?blend(shoulder,upper,.26+.74*ease((1468-y)/103)):blend(upper,fore,ease((1250-y)/150));
     bone.push(...b.slice(0,4));wt.push(...b.slice(4));
     if(!r)continue;
     const u0=base+k,v0=base+(k+1)%circ;
     if(sign>0)idx.push(u0-circ,u0,v0-circ,v0-circ,u0,v0);
     else idx.push(u0-circ,v0-circ,u0,v0-circ,v0,u0)
    }
   }
  }
  const pos=Float32Array.from(p),nrm=normals(pos,idx);
  nrm.set(A.nrm.subarray(0,limit*3));
  const B={...A,pos,nrm,uv:Float32Array.from(u),idx:Uint16Array.from(idx),jidx:Uint8Array.from(bone),wts:Float32Array.from(wt),area:null,map:null,g:null};
  if(A.motion516){B.motion516=new Float32Array(bone.length);B.motion516.set(A.motion516)}
  tailored.set(A,B);piece.A=B
 }
 return {body,fit,normals,sleeves}
})();
