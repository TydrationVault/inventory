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
  return {n,names,joints,parent,order:joints,T,R,S,ibm,clips:{},hips:0,skin:true,url:'coast-human-5165',limits:[0,1.80]}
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
  const spine=y=>y<1090?blend(0,1,ease((y-970)/120)):y<1210?blend(1,2,ease((y-1090)/120)):y<1355?blend(2,3,ease((y-1210)/145)):blend(3,4,ease((y-1400)/104));
  section('torso',1,[[1470,0,0,77,70],[1441,0,-3,156,87],[1403,0,-2,181,103],[1350,0,4,177,113],[1300,0,1,166,108],[1238,0,-1,148,98],[1170,0,-2,142,96],[1090,0,0,143,100],[1020,0,0,154,102],[950,0,-4,163,102],[891,0,-6,150,92],[840,0,-2,95,65]],28,spine,(q,x,z)=>{
   q[2]+=max(0,z)*(6*bell(q[1]-1345,42)-5*bell(x,.1));q[3]-=.042*abs(x)**4
  });
  section('neck',1,[[1626,0,0,45,51,.82],[1602,0,-2,52,55,.82],[1566,0,-4,55,58,.81],[1541,0,-6,56,59,.87],[1510,0,-8,58,61,.93],[1490,0,-9,63,65,.94],[1472,0,-9,76,70,.95],[1450,0,-7,113,74,.94],[1434,0,-6,148,77,.9],[1412,0,-5,140,72,.89]],28,y=>y>1500?blend(4,5,ease((y-1500)/106)):blend(3,4,ease((y-1400)/100)),(q,x,z)=>{
   q[2]+=max(z,0)*(2.5*bell(q[1]-1517,11)+3*bell(abs(x)-.52-(q[1]-1520)*.0025,.16));
   q[3]-=.066*max(0,z)*bell(q[1]-1555,43)
  });
  for(const s of [1,-1]){
   const arm=s===1?9:14,fore=arm+1,hand=arm+2,leg=s===1?18:23;
   const elbow=y=>y>1300?blend(arm-1,arm,.51+.49*ease((1460-y)/101)):y>1040?blend(arm,fore,ease((1237-y)/126)):blend(fore,hand,ease((989-y)/66));
   section('arms',s,[[1460,153,-3,7,10],[1450,164,-3,40,35],[1437,173,-4,55,52],[1414,181,-4,61,61],[1388,190,-3,60,62],[1365,196,-2,57,60],[1335,205,0,53,57],[1305,213,3,50,57],[1272,222,4,48,55],[1241,232,3,43,49],[1215,239,2,39,43],[1194,245,3,38,39],[1177,250,4,39,39],[1161,254,9,40,40],[1140,258,13,42,43],[1119,262,19,42,44],[1092,267,25,40,42],[1061,272,31,35,38],[1028,279,37,30,34],[1006,283,41,27,32],[989,286,44,25,31],[978,288,46,24,31]],20,elbow,(q,x,z)=>{
    const y=q[1];q[2]+=3.7*bell(y-1300,47)*max(0,z)**3-4.3*bell(y-1173,18)*max(0,-z)**4;
    q[0]+=2*bell(y-1127,54)*x*x+1.5*bell(y-1380,37)*x;q[3]-=.06*max(0,-x)**3+.048*bell(y-1182,13)*max(0,z)
   });
   // Ulnar styloid, heel of palm, thumb pad and deeply set metacarpals.
   section('hands',s,[[1070,270,28,25,26,.77],[1043,276,34,27,30,.82],[1022,280,38,27,32,.91],[1007,283,41,26.1,30,.98],[989,286,44,25,31,.93],[978,288,46,24,31],[966,290,48,23.8,31],[961,291,49,24.6,32.1,.95],[955,292,50,23.5,31.6,.93],[949,293,51,23.2,32.5],[940,294,54,23.5,34.4],[927,295,58,22.1,39.5],[914,297,62,20.9,42.4],[899,298,66,18.6,42.8],[884,299,68,16.4,42.1],[875,299,70,15.1,40,.94],[869,298,71,12.6,37,.91],[865,298,72,8,31,.9],[864,298,72,1,24,.85]],26,elbow,(q,x,z)=>{
    const y=q[1],pads=bell(y-918,26)*bell(z-.55,.42);
    q[0]-=4.1*pads*max(0,-x);q[0]+=1.4*bell(y-883,23)*cos(z*12)*max(0,x);
    q[1]+=6*max(0,-z)*ease((905-y)/33);q[3]-=.06*pads+.038*bell(y-955,3)
   });
   // Four independent finger rays, shorter little finger and divergent
   // thumb. Curved resting fingers can flex individually around props.
   for(let k=0;k<5;k++){
    const thumb=k===4,z0=[100.7,80.1,59.8,41.8,95][k],y0=[890,889,889,894,942][k],
      length=[88,97,91,76,76][k],width=[10.4,10.8,10.1,8.8,12.4][k],spread=[5,1,-3,-8,32][k],
      rings=[[0,1.08,.92],[.16,1.045,.96],[.23,1,1],[.34,.93,1],[.47,.927,1],[.50,.96,.935],[.54,.95,1],[.65,.82,1],[.735,.80,1],[.755,.83,.94],[.79,.802,1],[.89,.77,1],[.943,.683,1],[.977,.46,1],[1,.015,.96]];
    section('hands',s,rings.map(([t,b,h])=>{
     const x=thumb?294-18*t-8*t*t:300-(k-1.4)**2*.9+1.9*sin(t*3.35)-t*t*(11+k*1.45);
     const z=z0+spread*(thumb?sin(t*1.43)-.55*(1-t)**3:t);
     return [y0-length*t,x,z,b*width*(thumb?1.05:1),b*width,h]
    }),10,()=>blend(hand,hand,0),(q,x,z,a,l)=>{
     if(l>9&&l<14&&x>.53){q[0]+=1;q[3]=.975}
     if(thumb){q[0]-=bell(q[1]-916,15)*2;q[1]+=z*(l>4?6:10)}
     q[3]-=.052*max(0,-x)
    },(y,l)=>[k+1,y0*.001,length*.001,rings[l][0]])
   }
   const thigh=y=>y>=764?blend(0,leg,ease((962-y)/168)):y>=230?blend(leg,leg+1,ease((640-y)/171)):blend(leg+1,leg+2,ease((159-y)/94));
   section('legs',s,[[935,91,0,76,85],[870,91,-2,81,93],[805,95,1,81,89],[760,99,4,76,82],[729,102,6,70,77],[689,104,7,66,74],[652,107,9,61,69],[613,108,12,58,64],[588,109,13,55,59],[562,110,15,51,56],[542,111,13,50,53],[516,112,10,47,51],[490,113,6,47,51],[445,114,0,52,58],[406,115,-7,55,64],[376,116,-10,55,65],[350,116,-10,54,63],[316,117,-8,49,55],[270,118,-4,41,46],[213,119,-2,34,39],[162,120,-2,31,36],[132,120,-3,32,37],[110,120,0,35,38],[85,120,5,33,37],[48,120,10,31,33]],22,thigh,(q,x,z)=>{
    const y=q[1];q[0]+=3*bell(y-666,70)*x**2-4.4*bell(y-601,42)*max(0,-x);
    q[2]+=6.2*bell(y-560,24)*max(0,z)**4+2*bell(y-341,117)*max(0,z)**9-5*bell(y-386,54)*max(0,-x)*max(0,-z);
    q[3]-=.069*bell(y-530,16)*max(0,z)+.038*bell(y-560,37)*max(0,-z)+.065*max(0,-x)
   });
   section('feet',s,[[98,120,0,32,31],[74,122,16,38,65],[54,124,53,43,110],[35,125,66,46,124],[20,125,65,45,122],[10,125,64,41,114],[7,125,60,5,20]],18,(_,x,z)=>blend(leg+2,leg+3,ease((z-.24)/.55)))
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
  athletic:[1.006,.961,.929,.952,1.015,1.006,1.03,.964,1.022,1.07],
  broad:   [1.09,1.086,1.099,1.073,1.073,1.05,1.03,1.052,1.081,1.145],
  curvy:   [1.02,.972,.964,1.077,1.107,1.047,1.013,1.036,1.056,1.036]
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
   Shoulder:pair(1-.16*fem),Arm:pair(1-.195*fem),ForeArm:pair(1-.15*fem),Hand:pair(1-.117*fem),Neck:pair(1-.193*fem)};
  cfg.sex.Spine=pair(1-.12*fem,1-.105*fem);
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
  const rows=[[1463,138,0,8,18],[1457,151,0,33,39],[1444,160,0,49,54],[1428,169,-1,59,64],[1407,177,-2,64,67],[1384,186,-2,64,66],[1356,198,0,59,64],[1321,209,1,57,63],[1295,217,2,55,62]];
  if(short)rows.push([1285,220,3,55,62],[1283,221,3,56,63],[1270,224,3,56,62],[1268,224,3,52,58],[1271,224,3,40,46]);
  else rows.push([1260,227,3,52,58],[1229,235,3,48,53],[1211,241,2,47,50],[1199,244,2,49,51],[1186,247,3,47,50],[1176,250,5,46,49],[1159,254,9,48,51],[1136,258,14,48,50],[1110,263,21,46,49],[1076,269,28,43,45],[1054,274,32,41,44],[1039,276,34,42,43],[1030,278,36,41,41],[1027,279,36,37,39],[1025,280,37,37,39],[1009,283,40,36,38],[1006,283,40,36,38],[1004,283,40,32,34],[1007,283,40,23,28]);
  // Follow the pelvis at the waistband as the arms and chest counter-rotate.
  const pelvis=order.indexOf('Hips');
  for(let j=0;j<p.length;j+=3){
   if(p[j+1]>1.14||Math.abs(p[j])>.214||arm(j/3))continue;
   const t=ease((1.14-p[j+1])/.14);
   p[j]*=1+.026*t;p[j+2]*=1+.062*t;
   if(pelvis<0||t<.02)continue;
   const q=4*j/3,weights=new Map([[pelvis,t]]);
   for(let k=q;k<q+4;k++)weights.set(bone[k],(weights.get(bone[k])||0)+(1-t)*wt[k]);
   const list=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);
   const total=list.reduce((sum,v)=>sum+v[1],0);
   for(let k=0;k<4;k++){bone[q+k]=list[k]?.[0]??0;wt[q+k]=(list[k]?.[1]||0)/total}
  }
  const limit=p.length/3,circ=20;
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
     const seam=.85*max(0,x)**12;
     const fold=(1.9*sin(a*3+y*.047)+.86*sin(a*7-y*.026))*bell(y-1174,97);
     const X=sign*(cx+x*(w+drape+seam+fold))*.001;
     const Y=(y+x*(-9*bell(y-1435,53)+6*bell(y-1167,68))+z*3.5*bell(y-1187,81))*.001;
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
