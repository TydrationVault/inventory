import {anatomy5165} from './anatomy5165.js?v=519c85d9ec';
import {groom5166} from './groom5166.js?v=519c85d9ec';
// Head-local anatomy, in millimetres. All surfaces share the same skull
// profile and bind to the Head joint, including the scalp under headwear.
export const portrait5165=(()=>{
 const {PI,sin,cos,abs,exp,sqrt,max,min,hypot,asin}=Math,T=2*PI;
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,u)=>a+(b-a)*u;
 const G=x=>exp(-x*x),smooth=t=>clamp(t)**2*(3-2*clamp(t));
 const white=[1,1,1];
 const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const css=(rgb,t=1)=>"rgb("+rgb.map(v=>Math.round(clamp(v*t)*255)).join(",")+")";
 function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext("2d")
 }
 function random(seed=197){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216}
 function surface(){
  const P=[],I=[],U=[],seams=[];
  function patch(n,m,vertex,rev=false,join=false){

   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y,z,u,v]=vertex(i/n,j/m,i,j);
    const a=P.length/3,b=a+1,c=a+n+1,d=c+1;
    P.push(x*.001,y*.001,z*.001);U.push(u,v);
    if(join&&i===0)seams.push([a,a+n]);
    if(i<n&&j<m){
     if(rev)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c)
    }
   }
  }
  function finish(img){
   const N=new Float32Array(P.length);
   for(let j=0;j<I.length;j+=3){
    const i=3*I[j],b=3*I[j+1],c=3*I[j+2],X=P[b]-P[i],Y=P[b+1]-P[i+1],Z=P[b+2]-P[i+2],x=P[c]-P[i],y=P[c+1]-P[i+1],z=P[c+2]-P[i+2];
    for(let k=0;k<3;k++){const q=3*I[j+k];N[q]+=Y*z-Z*y;N[q+1]+=Z*x-X*z;N[q+2]+=X*y-Y*x}
   }
   for(const [a,b] of seams)for(let j=0;j<3;j++)N[3*a+j]=N[3*b+j]=N[3*a+j]+N[3*b+j];
   for(let i=0;i<N.length;i+=3){
    const r=hypot(N[i],N[i+1],N[i+2]);
    if(r)for(let j=0;j<3;j++)N[i+j]/=r;else N[i+2]=1
   }
   return {pos:new Float32Array(P),nrm:N,idx:new Uint16Array(I),uv:new Float32Array(U),skin:false,img}
  }
  return {patch,finish}
 }
 function atlas(){
  const g=canvas(128,128);let line=0;
  return {g,swatch(color){
   const y=line++*8;
   for(let i=0;i<128;i++){g.fillStyle=css(color,i/80);g.fillRect(i,y,1,8)}
   return (y+4)/128
  }}
 }
 const value=x=>clamp(x*.625,.01,.99);
 const lipShades={nude:"#c98a74",pink:"#e8738f",red:"#c8102e",berry:"#8a1f4a",coral:"#f2715a",plum:"#5e2340",black:"#26161c"};
 function anatomy(cfg){
  const c=cfg.c,f=c.body==='fem'?1:0;
  const nose=({square:.4,heart:-.7,round:1.1,long:-.3})[c.face]||0;
  const [w,lift,open,tooth,tilt]=smile[c.mouth]||smile.smile;
  const pout=c.mouth==='pout'||c.mouth==='whistle'?1.34:1;
  function lipLine(x){
   const u=clamp(x/w,-1,1),q=abs(u),k=1-u*u,b=sqrt(k);
   const cupid=1.1*G((q-.27)/.19)-.55*G(q/.18);
   const line=32.3+(lift+(f&&c.mouth==='smile'?2.2:0))*u*u+tilt*u-.51*cos(7*u)*k+.07*G(q/.11)-.7*q*q;
   const lo=line-.55*open*k,hi=line+.45*open*k;
   const top=hi+(5.67+.88*f)*k*pout+.67*b+cupid*k;
   const bottom=lo-(8.33+1.02*f)*k*pout-.67*b;
   return {lo,hi,bottom,top,k,b}
  }
  // Keep the bridge under eyewear fixed. Model the nose tip, nostril
  // width, tip elevation and lower bridge independently in joint space.
  const profile=({button:[-2.12,-5.65,2.12,-3.1],straight:[-.6,3.5,-1.25,4.75],
   broad:[3.05,1.32,-.84,-1.19],upturned:[-.66,2.54,4.08,-2.74]})[c.nose]||[0,0,0,0];
  const ala=13.45-1.4*f+nose+profile[0];
  function sculpt(x,y,z){
   const [flare,projection,lift,bridge]=profile;
   const wing=G((y-64)/11.1)*G(x/21.3),tip=G((y-66)/11.68)*G(x/12.1);
   const root=G((y-83)/15)*G(x/9.4);
   return [x+x*flare*wing/8.4,y+lift*(.82*tip+.18*wing),
     z+projection*tip+bridge*root+.45*flare*wing*G((abs(x)-12.1)/6.6)]
  }
  const {R}=anatomy5165.skull(c);
  function section(a,y){
   const t=(clamp((y+10)*.5,0,126)),i=min(125,t|0),v=t-i;
   const u=abs(a-T*Math.floor(.5+a/T))*96/PI,j=min(95,u|0),b=u-j;
   const d=lerp(lerp((R[(i)*97+j]/32),(R[(i)*97+j+1]/32),b),lerp((R[(i+1)*97+j]/32),(R[(i+1)*97+j+1]/32),b),v)*(y>=242?sqrt(max(0,(244-y)/2)):1);
   return [d*sin(a),y,d*cos(a)-11]
  }
  function depth(x,y){
   let a=0,b=1.52;
   for(let i=0;i<11;i++){
    const h=.5*(a+b);
    if(section(h,y)[0]<abs(x))a=h;else b=h
   }
   return section((a+b)/2,y)[2]
  }
  return {f,section,depth,lipLine,w,lift,open,tooth,tilt,ala,sculpt}
 }
 // Front depth field, in joint-local millimetres. Groom contours and
 // expressions use the deformed surface, including the nose and chin.
 const heads=new Map();
 function headShape(c,A){
  const id=[c.body,c.face,c.nose,c.mouth].join('/');
  let q=heads.get(id);
  if(!q){
   const B=anatomy5165.skull(c),pos=B.pos.slice(),idx=B.idx,uv=new Float32Array(pos.length*2/3);
   const depth=new Float32Array(201*281).fill(-300);
   const [jaw,cheek,bridge]=({square:[6.5,1.5,1.2],heart:[-4.9,1.9,-.78],round:[4,4.6,-1.6],long:[-3,-3,1.2]})[c.face]||[0,0,0];
   for(let i=0,k=0;i<pos.length;i+=3,k+=2){
    let x=pos[i]*1000,y=pos[i+1]*1000,z=pos[i+2]*1000;
    const near=B.seam.has(i/3)?0:smooth((z+18)/63),t=clamp(x/A.w,-1,1);
    if(A.f){
     const cheekPad=near*G((abs(x)-45)/23)*G((y-72)/21);
     x+=1.4*cheekPad*x/45;z+=2.1*cheekPad
    }
    x+=near*x/60*(jaw*G((y-23)/31)+cheek*G((y-69)/33));
    // Smooth orbital ridge, zygomatic arch and chin. The fixed
    // eyelid row, nostrils, lip line and neck seam retain their contact.
    const cheekbone=G((abs(x)-48)/18)*G((y-81)/15);
    const temple=G((abs(x)-64)/13)*G((y-106)/27);
    const brow=G((abs(x)-31)/22)*G((y-128)/9);
    const chin=G(x/22)*G((y-11)/8);
    const attached=near*smooth((y+3)/12)*smooth((161-y)/21);
    x+=attached*(x/64)*(1.56*cheekbone-1.23*temple);
    z+=near*bridge*G(x/15)*G((y-82)/32)+attached*(1.74*cheekbone+.92*brow+1.36*chin);
    
    y+=near*G((y-32)/18)*(A.lift*t*t+A.tilt*t)*smooth((A.w+12-abs(x))/12);
    if(z>48&&y>39&&y<124&&abs(x)<40&&c.nose&&c.nose!=='normal')[x,y,z]=A.sculpt(x,y,z);
    pos[i]=x*.001;pos[i+1]=y*.001;pos[i+2]=z*.001;
    uv[k]=(110+x)/220;uv[k+1]=(250-y)/290;
   }
   // Duplicate UVs on the rear hemisphere so no face pigment can
   // appear underneath the hair or on the back of a shaved head.
   const back=new Map(),I=idx.slice(),U=Array.from(uv),P=Array.from(pos),N=Array.from(B.nrm);
   {
    const n=anatomy5165.normals(pos,idx);
    for(let k=0;k<N.length;k+=3){
     const mask=A.f*smooth((pos[k+2]-.025)/.04)*G((abs(pos[k])-.04)/.034)*G((pos[k+1]-.087)/.041);
     const center=smooth((pos[k+2]-.044)/.022)*G(pos[k]/.026)*G((pos[k+1]-.076)/.028);
     for(let a=k;a<k+3;a++){
      const cheek=lerp(N[a],.55*n[a]+(a===k+2?.45:0),mask);
      const morph=smooth((pos[k+2]-.011)/.055)*smooth((.164-pos[k+1])/.037);
      N[a]=lerp(cheek,n[a],max(center,(A.f?.39:.82)*morph))
     }
     const h=hypot(N[k],N[k+1],N[k+2])||1;
     for(let a=k;a<k+3;a++)N[a]/=h
    }
   }
   for(let i=0;i<idx.length;i+=3){
    const a=3*idx[i],b=3*idx[i+1],d=3*idx[i+2];
    if(pos[a+2]+pos[b+2]+pos[d+2]<.056){
     for(let t=i;t<i+3;t++){
      const j=idx[t],k=j*3;
      if(!back.has(j)){
       back.set(j,P.length/3);
       P.push(pos[k],pos[k+1],pos[k+2]);N.push(N[k],N[k+1],N[k+2]);
       U.push(.007,.56)
      }
      I[t]=back.get(j)
     }
     continue
    }
    const X=pos[a]*1000+100,Y=pos[a+1]*1000+25,Z=pos[a+2]*1000;
    const bx=pos[b]*1000+100,by=pos[b+1]*1000+25,cx=pos[d]*1000+100,cy=pos[d+1]*1000+25;
    const dx=bx-X,dy=by-Y,ex=cx-X,ey=cy-Y,det=dx*ey-dy*ex;
    if(abs(det)<1e-6)continue;
    const u=max(0,Math.ceil(min(X,bx,cx))),v=max(0,Math.ceil(min(Y,by,cy)));
    const r=min(200,max(X,bx,cx)),h=min(280,max(Y,by,cy));
    for(let y=v;y<=h;y++)for(let x=u;x<=r;x++){
     const f=((x-X)*ey-(y-Y)*ex)/det,g=((y-Y)*dx-(x-X)*dy)/det;
     if(f>=-1e-5&&g>=-1e-5&&f+g<=1.00001){
      const i=y*201+x;depth[i]=max(depth[i],Z*(1-f-g)+pos[b+2]*1000*f+pos[d+2]*1000*g)
     }
    }
   }
   q={pos:Float32Array.from(P),nrm:Float32Array.from(N),uv:Float32Array.from(U),idx:I,skin:false,depth};
   if(heads.size>=12)heads.delete(heads.keys().next().value);heads.set(id,q)
  }
  const fallback=A.depth,D=q.depth;
  A.depth=(x,y)=>{
   const i=Math.floor(x+100),j=Math.floor(y+25),p=i+201*j;
   if(i<0||i>=200||j<0||j>=280||min(D[p],D[p+1],D[p+201],D[p+202])<-200)return fallback(x,y);
   const t=x+100-i;
   return lerp(lerp(D[p],D[p+1],t),lerp(D[p+201],D[p+202],t),y+25-j)
  };
  return q
 }
 function skinMesh(cfg,A,Q){
  const {f,lipLine,w,lift,tilt,ala}=A,skin=cfg.skin,c=cfg.c;
  const g=canvas(512,512),X=x=>512*(110+x)/220,Y=y=>512*(250-y)/290;
  const shade=mix(skin,[.065,.021,.025],.76),warm=mix(skin,[.76,.17,.11],.43),light=mix(skin,[1,.86,.73],.45);
  const inner=mix(skin,[.055,.013,.028],.93),rand=random(3591);
  g.fillStyle=css(skin);g.fillRect(0,0,512,512);
  function wash(x,y,w,h,color,alpha,angle=0){
   const dx=(X(x+1,y)-X(x-1,y))*.5;
   g.save();g.translate(X(x,y),Y(y));g.rotate(-angle);g.scale(w*clamp(dx,1.1,3.9),h*512/290);
   const grad=g.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,css(color));grad.addColorStop(1,css(color).replace('rgb','rgba').replace(')',',0)'));
   g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  function stroke(n,curve,color,alpha,width=1){
   g.beginPath();g.globalAlpha=alpha;g.strokeStyle=css(color);g.lineWidth=width;g.lineCap="round";
   for(let i=0;i<=n;i++){
    const [x,y]=curve(i/n);
    g.lineTo(X(x,y),Y(y))
   }
   g.stroke();g.globalAlpha=1
  }
  wash(0,158,66,41,light,.19);
  wash(0,7,43,26,shade,.15);
  wash(0,6,20,13,light,.28);
  wash(0,18,20,5.2,shade,.28);
  wash(0,35,40,24,light,.15);
  wash(0,53,18,7,shade,.14);
  const noseRise=A.sculpt(0,66,96)[1]-66;
  wash(0,63+noseRise,24,14,warm,.31);
  wash(0,94,10,34,light,f?.17:.31);
  wash(-1,67,6,4.2,light,.45);
  for(const s of [-1,1]){
   wash(65*s,143,24,40,shade,.12);
   wash(50*s,81,32,24,warm,.31+.07*f,s*.2);
   wash(53*s,92,22,11,light,.16,s*.13);
   wash(59*s,51,17,35,shade,f?.05:.155,-s*.33);
   wash(36*s,110,37,26,shade,f?.041:.185);
   wash(27*s,106,20,14,shade,f?.033:.149,s*.18);
   wash(38*s,107,25,17,mix(shade,[.14,.10,.23],.32),f?.02:.16);
   wash(31*s,97,22,8,f?light:shade,f?.17:.11,s*-.26);
   wash(44*s,124,32,17,shade,f?.061:.20);
   wash(23*s,114,15,12,shade,f?.042:.2);
   wash(19*s,101,10,11,warm,.2);
   wash(14*s,88,7,18,shade,.156,-s*.13);
   wash(18*s,64,5.3,10,shade,.28,s*.2);
   wash(ala*s,63+.31*noseRise,5.2,5.3,light,.38);
   wash(10*s,57.7,11,6.3,shade,.34,s*.17);
   wash((ala-.92)*s,58.1+.47*noseRise,5.6,3.5,inner,.48,s*.31);
   stroke(19,t=>[s*(ala-5.2+7.58*t),56.45+.47*noseRise+2.1*t+1.46*sin(t*PI)],inner,.78,2.67);
   wash(5.3*s,47,3.3,8,light,.145,s*-.12);
   wash(w*s,32.5+lift+s*tilt,6,5,shade,.37);
   wash((w-1)*s,32.55+lift+s*tilt,2.7,2.5,inner,.48);
   wash(24*s,47,5.7,17,shade,.108,s*.52);
   stroke(24,t=>[s*(23+26*t),96.6-1.9*sin(t*PI)+1.6*t],shade,.105,1.15)
  }
  if(c.hat!=='none')wash(0,155,145,63,shade,.18);
  // Pigment follows the two raised lip volumes. The soft outer transition
  // shares the face normals, so no cutout edge appears at profile angles.
  const lip =lipShades[c.lips]?hex(lipShades[c.lips]):mix(skin,[.61,.15,.163],.40+.141*f);
  const path=(a,b)=>t=>{
   const x=(2*t-1)*w,{top,bottom,hi,lo}=lipLine(x);
   return [x,b===0?lerp(lo,bottom,a):lerp(hi,top,a)]
  };
  for(const top of [0,1]){
   for(let i=21;i>=0;i--){
    const r=i/18,color=top?mix(lip,shade,.13):mix(lip,light,.05);
    stroke(60,path(r,top),color,.77*(1-smooth((r-.72)/.49)),1.9);
   }
  }
  stroke(72,t=>{const x=(2*t-1)*w;return [x,lipLine(x).hi]},mix(inner,lip,.37),.85,2.17);
  if(!A.open)stroke(72,t=>{const x=(2*t-1)*w;return [x,lipLine(x).hi]},mix(inner,lip,.35),.64,1.14);
  if(A.open)stroke(72,t=>{const x=(2*t-1)*w;return [x,lipLine(x).lo]},inner,.86,1.83);
  wash(-4,lipLine(-4).bottom+2.9,12,2.2,light,.43);
  for(let i=0;i<57;i++){
   const x=(rand()*2-1)*w*.84,{lo,hi,bottom,top}=lipLine(x),b=i%2;
   stroke(2,t=>[x+.54*t,b?lerp(hi,top,t):lerp(lo,bottom,t)],i%3?shade:light,.1,.6)
  }
  g.save();g.globalAlpha=1;g.setTransform(512/220,0,0,-512/290,256,250*512/290);
  groom5166.pigment(cfg,A,g);g.restore();
  for(const s of [-1,1]){
   wash(57*s,58,15,24,shade,.059,-s*.4);
   if(!f)wash(53*s,28,28,21,mix(shade,[.18,.24,.32],.55),.093,-s*.4);
   for(let i=0;i<29;i++){
    const x=24+30*rand(),y=61+25*rand();
    wash(s*x,y,2.25+rand()*5,1+rand()*4,i%2?light:warm,.028+rand()*.059)
   }
   for(let i=0;i<4;i++){
    stroke(18,t=>[s*(21+31*t),98-1.3*i-2*sin(t*PI)+3*t*t+.22*sin(6*t+i)],shade,.048,.74);
    stroke(12,t=>[s*(46+15*t),106-i*.9-1.89*t+i*t],shade,.053,.59)
   }
  }
  // Small, deterministic pigment variation and pores soften plastic highlights.
  for(let i=0;i<5200;i++){
   const x=90+332*rand(),y=140+317*rand();
   g.fillStyle=i%2?'rgba(255,223,199,.087)':'rgba(56,19,12,.108)';
   g.fillRect(x,y,1,1)
  }
  for(let i=0;i<260;i++){
   const x=(rand()-.5)*125,y=75+(rand()-.5)*28;
   g.globalAlpha=.042+.12*rand();g.fillStyle=css(shade);
   g.beginPath();g.arc(X(x,y),Y(y),.36+rand()*.93,0,T);g.fill()
  }
  // A perforated trucker crown reveals the upper scalp. Continue the
  // hairline beneath the mesh without drawing whole tufts through it.
  let uv=Q.uv;
  if(c.hat!=='none'&&c.hair!=='none'&&c.hair!=='bald'){
   const pigment=hex(c.hairColor);
   uv=Q.uv.slice();g.globalAlpha=1;
   for(let col=0;col<48;col++){
    g.fillStyle=css(pigment,.71+.19*rand());g.fillRect(454+col,8,1,14)
   }
   for(let k=0,j=0;k<Q.pos.length;k+=3,j+=2){
    if(Q.pos[k+1]<.161)continue;
    uv[j]=(.91+.046*rand());uv[j+1]=.029
   }
  }
  return {pos:Q.pos,uv,idx:Q.idx,nrm:Q.nrm,skin:false,img:g.canvas}
 }
 const smile={
  smile:[28.6,4.5,0,0,0],neutral:[27,.3,0,0,0],smirk:[28,2.9,0,0,3.5],
  grin:[30,5.3,3.8,3.8,0],teeth:[31,6,6,6,0],laugh:[32,6.25,9.5,5,0],
  frown:[27,-3.9,0,0,0],open:[19,1,13,2.1,0],pout:[21,0,0,0,0],whistle:[19,.4,4,0,0],
  tongue:[28,4,9,2,0],bite:[25,.95,2.3,2.3,1.1],fangs:[29,4,6,3.2,0],braces:[31,5.8,7,7,0]
 };
 function lips(cfg,A,mesh,lip,inner,teeth,metal){
  const {w,depth,lipLine,open,tooth}=A,c=cfg.c;
  if(!open)return;
  // The oral opening sits below the lip rims. Each strip follows its own
  // dental arch and the corner taper, including the expression-specific teeth.
  function point(t,v){
   const x=w*(2*t-1),{lo,hi,k}=lipLine(x);
   const y=lerp(lo,hi,v),z=max(depth(x,y),depth(x,hi),depth(x,lo));
   return {x,y,z,k,lo,hi}
  }
  mesh.patch(42,8,(t,v)=>{
   const {x,y,z,k}=point(t,v);
   return [x,y,z+.73+.42*(1-k),value(.79+.25*v),inner]
  });
  if(tooth)mesh.patch(62,5,(t,v)=>{
   const u=.065+.87*t,{x,k,hi,lo,z}=point(u,1);
   const gap=cos(PI*t*7)**12,fang=c.mouth==='fangs'?2*G((abs(t-.5)-.31)/.048):0;
   const y=hi-min(hi-lo,tooth*k+fang-.29*gap*k)*(1-v);
   return [x,y,max(z,depth(x,y))+1.58+.2*k,value(.93-.15*gap-.12*v-.12*(1-k)),teeth]
  });
  if(c.mouth==='braces'||c.mouth==='tongue')mesh.patch(24,4,(t,v)=>{
   const tongue=c.mouth==='tongue',{x,y,z}=point(.19+.62*t,tongue?.03+v*.49*sin(t*PI):.41+v*.22);
   return [x,y,z+1.93,value(.72+.27*sin(v*PI)),tongue?lip:metal]
  });
 }

 function iris(cfg){
  const g=canvas(256,128),rand=random(631),eye=hex(cfg.c.eyeColor||'#573823');
  function disc(x,y,r,color){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=color;g.fill()}
  const fill=g.createRadialGradient(128,65,10,128,66,119);
  fill.addColorStop(0,'#ded8cf');fill.addColorStop(.64,'#dcd5ce');fill.addColorStop(.86,'#b08e85');fill.addColorStop(1,'#9e6d64');
  g.fillStyle=fill;g.fillRect(0,0,256,128);
  const iris=g.createRadialGradient(128,64,9,128,64,47);
  iris.addColorStop(0,css(eye,.56));iris.addColorStop(.36,css(eye,1.32));iris.addColorStop(.695,css(eye,1.03));iris.addColorStop(.84,css(eye,.59));iris.addColorStop(.91,'#18151c');iris.addColorStop(1,'#17141a');
  disc(128,64,47,iris);
  for(let i=0;i<193;i++){
   const a=T*i/193,r=28+rand()*15,l=14+rand()*11;
   g.strokeStyle=i%2?'rgba(247,207,132,.175)':'rgba(22,9,3,.26)';
   g.beginPath();g.moveTo(128+cos(a)*l,64+sin(a)*l);g.lineTo(128+cos(a+.04)*r,64+sin(a+.04)*r);g.stroke()
  }
  disc(128,64,21.5,'#090b0f');
  const sky=g.createLinearGradient(0,27,0,86);sky.addColorStop(0,'#c6d8e05f');sky.addColorStop(1,'#deeeff00');disc(128,64,42,sky);
  const shade=g.createLinearGradient(0,24,0,106);
  shade.addColorStop(0,'rgba(33,19,15,.78)');shade.addColorStop(.6,'rgba(51,28,22,.045)');shade.addColorStop(.87,'rgba(56,26,22,0)');shade.addColorStop(1,'rgba(43,17,16,.23)');
  g.fillStyle=shade;g.fillRect(0,0,256,128);
  disc(112,56,11,'#dfecff36');
  disc(112,55,cfg.c.eyes==='sparkle'?12:6.9,'#fffef7');disc(120,57,2.9,'#fafefce3');disc(145,78,3.7,'#d7f3ffb3');
  if(cfg.c.eyes==='sparkle')disc(157,56,6.2,'#fff');
  return g.canvas
 }
 function eyes(cfg,A,shut){
  const f=A.f,depth=(x,y)=>88.5-(abs(x)-34)*.297-.008*(abs(x)-34)**2+f*.6,kind=cfg.c.eyes,long=kind==='lashes';
  const eye=surface(),lid=surface(),{g,swatch}=atlas();
  const lash=swatch(mix(hex(cfg.c.hairColor),[.075,.035,.029],f?.83:.57));
  const crease=swatch(mix(cfg.skin,[.16,.054,.047],.62));
  const skin=swatch(mix(cfg.skin,[.25,.092,.071],.25));
  const tear=swatch(mix(cfg.skin,[.62,.25,.214],.61));
  const low=swatch(mix(cfg.skin,[.51,.18,.15],.28));
  const lift=kind==='almond'?2.18:kind==='happy'?1.68:.96;
  const height=(kind==='wide'?1.29:kind==='round'?(f?1.06:1.19):kind==='almond'?.8:kind==='sleepy'?.46:kind==='hooded'?.71:kind==='cool'?.63:kind==='angry'?.77:.93)+f*.051;
  const center=34.7,rx=(kind==='round'?(f?15.24:14.56):15.58)+.74*f;
  for(const s of [-1,1]){
   const closed=shut||kind==='happy'||kind==='wink'&&s===1;
   function eyeLine(t){
    const q=2*t-1,h=1-q*q,b=sqrt(h),x=s*(center+rx*q);
    const mid=106.5+q*lift+2.7*(kind==='angry'?q:0)+.16*s;
    const top=mid+height*5.05*h**.86*(1-.19*q)-.75*G((t-.07)/.057);
    const bot=mid-height*4.25*h**.96*(1+.22*q)-.7*G((t-.06)/.06);
    const wink=mid+(kind==='happy'?3.7:-2.7)*h;
    return {x,b,h,bot:closed?wink-.12*b:bot,top:closed?wink+.12*b:top}
   }
   function cornea(x,y,h){return depth(x,y)+.56+h*(3.3-.033*(y-106.8)**2)}
   if(!closed)eye.patch(24,8,(t,v)=>{
    const {x,bot,top,h}=eyeLine(t),y=lerp(bot,top,v);
    return [x,y,cornea(x,y,h),.5+(x-s*(center-.68))/34,.5-(y-107.25)/(f?18.5:17)]
   },s<0);
   if(!closed)lid.patch(7,3,(t,v)=>{
    const {x,bot,top,h}=eyeLine(.003+.099*t),y=lerp(bot,top,v);
    return [x,y,cornea(x,y,h)+.32,value(.9+.18*sin(v*PI)),tear]
   },s<0);
   for(const upper of [true,false]){
    const reverse=upper?s<0:s>0;
    function lidPoint(t,v){
     const {x,bot,top,b,h}=eyeLine(t),start=upper?top:bot;
     const dh=upper?(closed?14.3:9.1):(closed?7.45:7.9);
     const y=start+(upper?1:-1)*v*(dh*b+.28);
     const bulge=(closed?1.02:upper?.74:.47)*G((v-.19)/.255);
     const fold=upper&&!closed?1.12*G((v-.51)/.18):.12*G((v-.7)/.13);
     const z=depth(x,y)+lerp(.71+h*(3.3-.033*(start-106.8)**2),-.21,smooth(v))+b*(bulge-fold);
     return [x,y,z]
    }
    lid.patch(24,8,(t,v)=>[...lidPoint(t,v),value((upper?.88:1.12)+.06*G((v-.21)/.25)-.19*G((v-.52)/.12)*upper*!closed),skin],reverse);
    if(upper&&!closed){
     lid.patch(26,2,(t,v)=>{
      const q=.045+.87*t,[x,y,z]=lidPoint(q,.47+.1*v*sin(t*PI));
      return [x,y,z+.33,value(.97+.1*v),crease]
     },reverse);
    }
    const width=upper?(long?2.17:1.06+.45*f):closed?.36:.54;
    lid.patch(26,2,(t,v)=>{
     const {x,bot,top,b,h}=eyeLine(t),start=upper?top:bot;
     const y=start+(upper?1:-1)*width*(v-.32)*(b+.11);
     return [x,y,cornea(x,start,h)+1.16,value(.98+.16*v),upper?lash:low]
    },reverse);
    if(upper&&!closed){
     for(let j=0;j<(long?15:9);j++)lid.patch(1,2,(u,v)=>{
      const t=.53+j*(long?.029:.048)+.017*(u-.5)*(1-v),{x,top,h}=eyeLine(t);
      return [x+s*v*(long?4.6:1.8),top+v*v*(long?3.5:1.19),cornea(x,top,h)+.98+2.28*v,value(.91+v*.12),lash]
     },reverse)
    }
   }
  }
  const a=lid.finish(g.canvas);
  if(shut||kind==='happy')return a;
  const b=eye.finish(iris(cfg)),ctx=canvas(256,256);
  ctx.drawImage(b.img,0,0);ctx.drawImage(a.img,0,128,128,128);
  const comb=(x,y)=>{const r=new x.constructor(x.length+y.length);r.set(x);r.set(y,x.length);return r};
  for(let i=0;i<a.uv.length;i+=2){a.uv[i]*=.5;a.uv[i+1]=.5+.5*a.uv[i+1]}
  for(let i=1;i<b.uv.length;i+=2)b.uv[i]*=.5;
  return {pos:comb(a.pos,b.pos),idx:comb(a.idx,b.idx.map(i=>i+a.pos.length/3)),uv:comb(a.uv,b.uv),nrm:comb(a.nrm,b.nrm),skin:false,img:ctx.canvas}
 }

 const cache=new Map(),faces=new Map();
 function make(cfg,hat){
  const c=cfg.c,A=anatomy(cfg),parts=[];
  function part(slot,kind,m,shine=.044){
   parts.push({slot,k:slot+'/'+kind,A:m,t:[white,white],e:{bone:'Head',twoSided:true},shine})
  }
  // Reuse the same sculpt across hair, beard and accessory changes.
  const key=[c.skin,c.body,c.face,c.hairColor,c.nose,c.brows,c.browThickness,c.eyes,c.eyeColor,c.mouth,c.lips,c.facial,c.hat!=='none',c.hair==='none'||c.hair==='bald'].join('|');
  const Q=headShape(c,A),face=faces.get(key);
  if(face)parts.push(...face);
  else{
   part('face/skull',c.face,skinMesh(cfg,A,Q));
   const detail=surface(),{g,swatch}=atlas(),skin=cfg.skin;

   lips(cfg,A,detail,swatch(mix(skin,[.72,.17,.22],.45)),swatch(mix(skin,[.14,.03,.04],.94)),swatch([.94,.90,.85]),swatch([.57,.64,.7]));
   if(A.open)part('face/detail',c.mouth,detail.finish(g.canvas));
   part('face/eyes',c.eyes,eyes(cfg,A,false),.078);
   part('face/closed',c.eyes,eyes(cfg,A,true));
   if(faces.size>=8)faces.delete(faces.keys().next().value);
   faces.set(key,parts.slice())
  }
  groom5166(cfg,A,hat,part,surface);
  return parts
 }
 function fit(p,c,hat){
  if(p.A.skin||p.e?.bone!=='Head')return;
  if(p.slot==='hat'||p.slot==='glasses')return groom5166.fit(p,c,hat);
  const factor={earrings:[.88,.94,.76],head:[.941,1,.964]}[p.slot];
  if(!factor)return;
  const size=p.e.size??1;
  p.e={...p.e,size:factor.map((v,i)=>v*(Array.isArray(size)?size[i]:size))};
  if(p.slot==='earrings'){
   const [x,y,z]=p.e.pos||[0,0,0];p.e.pos=[x,y+.007,z-.012]
  }
 }
 return function portrait5165(v){
  const cfg=v.cfg,c=cfg.c;
  const hat=cfg.hide.includes('hair-top');
  cfg.parts=cfg.parts.filter(p=>p.k?.startsWith('premium/')||!(p.slot==='hair'||p.slot.startsWith('face/')));
  const key=[c.skin,c.body,c.face,c.hair,c.hairColor,c.nose,c.brows,c.browThickness,c.eyes,c.eyeColor,c.mouth,c.lips,c.facial,c.hat,hat].join('|');
  let pieces=cache.get(key);
  if(!pieces){
   pieces=make(cfg,hat);
   if(cache.size>=18)cache.delete(cache.keys().next().value);
   cache.set(key,pieces)
  }
  for(const p of cfg.parts)fit(p,c,hat);
  for(const p of pieces)if(!cfg.parts.some(q=>q.slot===p.slot))cfg.parts.push({...p})
 }
})();
