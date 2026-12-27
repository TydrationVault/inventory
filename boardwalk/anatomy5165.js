export const anatomy5165=(()=>{
 const {sin,cos,PI,abs,max,min,exp,hypot}=Math;
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t)), bell=(x,w)=>exp(-(x*x)/(w*w));
 const blend=(a,b,t)=>[a,b,0,0,1-t,t,0,0];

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
  return {n,names,joints,parent,order:joints,T,R,S,ibm,clips:{},hips:0,skin:true,limits:[0,1.80]}
 }
 // Retargeted MakeHuman hm08 mesh, weights and adult targets (CC0).
 // Source attribution and rest-pose details in human5167.txt.
 let basePromise,models;
 function decode(bytes){
  let o=4;
  function read(T,n){
   const len=n*T.BYTES_PER_ELEMENT;
   const a=o%T.BYTES_PER_ELEMENT?new T(bytes.slice(o,o+len)):new T(bytes,o,n);o+=len;return a
  }
  if(new DataView(bytes).getUint32(0)!==0x4d483037)throw Error('Human mesh header');
  const U8=n=>read(Uint8Array,n);
  function piece(A,isFace){
   const [count,length]=read(Uint32Array,2);
   A.pos=Float32Array.from(read(Int16Array,count*3),x=>x/16000);
   A.nrm=Float32Array.from(read(Int8Array,count*3),x=>x/126);
   A.shade=U8(count);
   if(!isFace){
    A.jidx=U8(count*4);A.wts=Float32Array.from(U8(count*4),x=>x/255);
    A.grasp=Float32Array.from(U8(count*4),(x,i)=>i%4===0?x:i%4===1?.8+x*.001:i%4===2?x*.001:x/255);
    const regions=['torso','hips','legs','feet','upperArm','arms','hands','neck'];
    A.area=Array.from(U8(length/3),i=>regions[i]);
    A.uv=new Float32Array(count*2);
    for(let i=0;i<count;i++){
     const y=A.pos[i*3+1],z=A.pos[i*3+2],x=abs(A.pos[i*3]);
     const ao=1-(1-A.shade[i]/255)*(1-ease((y-1.475)/.081));
     // Warm occlusion at the underside of the jaw and between the knuckles.
     const neck=y>1.45?.11*bell(y-1.522,.032)*ease((z+.02)/.08):0;
     A.uv[i*2]=min(.995,max(.012,(ao-neck-.29)/.72));
     A.uv[i*2+1]=.5
    }
    const img=document.createElement('canvas');img.width=256;img.height=4;
    const ctx=img.getContext('2d');
    for(let j=0;j<256;j++){
     const t=.29+.71*j/255;ctx.fillStyle='rgb('+255*t+','+255*t**1.19+','+255*t**1.23+')';ctx.fillRect(j,0,1,4)
    }
    A.img=img
   }
   A.idx=read(Uint16Array,length);return A
  }
  const pair={};
  for(const sex of ['masc','fem']){
   const b=skeleton();b.url='hm08-5167-'+sex;
   pair[sex]=piece(b,false);
   if(sex==='fem')smoothTorso(b);
   b.cranium=piece({skin:false},true);b.cranium.R=read(Uint16Array,127*97)
  }
  if(o!==bytes.byteLength)throw Error("Human mesh length");
  models=pair
 }
 async function body(c){
  if(!models){
   if(!basePromise)basePromise=fetch('boardwalk/shore-human5167.bin?v=5167b').then(r=>{
    if(!r.ok)throw new Error("Human mesh "+r.status);return r.arrayBuffer()
   }).then(decode).catch(e=>{basePromise=null;throw e});
   await basePromise
  }
  return models[c?.body==='fem'?'fem':'masc']
 }
 // Smooth the exposed midriff once in bind space. Use the same spine
 // weights across each horizontal section to avoid ripples when twisting.
 function smoothTorso(b){
  const p=b.pos,idx=b.idx,blend=new Float32Array(p.length/3);
  for(let i=0;i<blend.length;i++){
   const k=i*3,x=p[k],y=p[k+1],z=p[k+2];
   const f=blend[i]=ease((y-1.005)/.062)*ease((1.288-y)/.069)*ease((.188-abs(x))/.04);
   if(!f)continue;
   const navel=z>0?bell(x,.006)*bell(y-1.122,.008):0;
   b.uv[2*i]=b.uv[2*i]*(1-f)+f*(.965-.18*navel);
   if(f>.98){
    const lo=y<1.0868?0:1,t=lo?ease((y-1.0868)/.122):ease((y-.9759)/.1109);
    b.jidx.set([lo,lo+1,0,0],i*4);
    b.wts.set([1-t,t,0,0],i*4)
   }
  }
  // Relax radial bumps without moving the belt or the hem vertically.
  const sums=new Float32Array(p.length);
  for(let pass=0;pass<3;pass++){
   sums.fill(0);
   for(let i=0;i<idx.length;i++){
    const j=idx[i];if(!blend[j])continue;
    const a=j*3,r=idx[i%3===2?i-2:i+1]*3;
    sums[a]+=p[r];sums[a+1]++;sums[a+2]+=p[r+2]
   }
   for(let i=0;i<p.length;i+=3){
    if(!sums[i+1])continue;
    for(const k of [i,i+2])p[k]+=.34*blend[i/3]*(sums[k]/sums[i+1]-p[k])
   }
  }
  const n=normals(p,idx);
  for(let k=0;k<n.length;k++)b.nrm[k]+=(n[k]-b.nrm[k])*blend[Math.floor(k/3)]
 }
 function skull(c){return models[c.body==='fem'?'fem':'masc'].cranium}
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
  cfg.sex={...cfg.sex,sh:1+(socket-1)*1.48-.268*fem,hp:1+(hips-1)*.72+.058*fem,
   Shoulder:pair(1-.16*fem),Arm:pair(1-.125*fem),ForeArm:pair(1-.121*fem),Hand:pair(1-.117*fem),Neck:pair(1-.193*fem)};
  cfg.sex.Spine=pair(1-.125*fem,1-.116*fem);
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
 return {body,fit,normals,sleeves,skull}
})();
