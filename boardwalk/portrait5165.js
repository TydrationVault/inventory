import {groom5166} from './groom5166.js?v=18cdd21ccb';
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
 // Chin through crown in head-joint millimetres. Cubic slopes are measured
 // against height, preserving tangents between unequal profile intervals.
 const planes=[
  [-15,.4,69,68,.1],[-13,14,81,47,.105],[-8,25,89,28,.115],[-1,36,92,4,.125],
  [7,47,91,-19,.144],[16,56,90,-39,.168],[27,62.5,92.5,-57,.184],[40,67,93,-74,.19],
  [53,72,92,-89,.178],[68,77,92,-101,.19],[82,81,92,-110,.213],
  [97,83,92,-115,.24],[110,83,92,-119,.237],[121,84,95,-121,.23],[132,87,98,-122,.204],
  [149,90,98,-120,.16],[170,91,94,-114,.13],[190,87,87,-104,.1],[208,77,74,-92,.07],
  [224,62,59,-77,.04],[235,44,40,-58,.03],[241,24,17,-37,.02],[244,.5,-11,-12,0]
 ];
 const slopes=planes.map((p,i)=>{
  const a=planes[max(0,i-1)],b=planes[min(planes.length-1,i+1)];
  return p.map((_,j)=>(b[j]-a[j])/(b[0]-a[0]))
 });
 function anatomy(cfg){
  const c=cfg.c,f=c.body==='fem'?1:c.body==='neutral'?.5:0;
  const [jaw,cheeks,bridge,nose]=({square:[5.3,1.1,1,.4],heart:[-5,1.5,.25,-.7],round:[3.5,3,-1.3,1.1],long:[-2.1,-2.1,1.3,-.3]})[c.face]||[0,0,0,0];
  const shape=new Map();
  function profile(y){
   let q=shape.get(y);if(q)return q;
   let i=1;while(i<planes.length-1&&planes[i][0]<y)i++;
   const a=planes[i-1],b=planes[i],step=b[0]-a[0],u=clamp((y-a[0])/step);
   const h0=u*u*(3-2*u),h1=step*u*(1-u)*(1-u),h2=step*u*u*(u-1);
   const evalAt=j=>lerp(a[j],b[j],h0)+h1*slopes[i-1][j]+h2*slopes[i][j];
   let w=evalAt(1),front=evalAt(2),back=evalAt(3),breadth=evalAt(4);
   w+=(jaw+.94-4.96*f)*G((y-21)/35)*smooth((y+15)/14)+cheeks*G((y-63)/30)+2.24*(1-f)*G((y-48)/29);
   front-=f*(1.85*G((y-124)/19)+2.2*G((y-4)/14));
   breadth+=.009*jaw*G((y-32)/26);
   q=[w,front,back,breadth];shape.set(y,q);return q
  }
  const [w,lift,open,tooth,tilt]=smile[c.mouth]||smile.smile;
  const pout=c.mouth==='pout'||c.mouth==='whistle'?1.34:1;
  function lipLine(x){
   const u=clamp(x/w,-1,1),q=abs(u),k=1-u*u,b=sqrt(k);
   const cupid=1.1*G((q-.27)/.19)-.55*G(q/.18);
   const line=32.3+lift*u*u+tilt*u-.51*cos(7*u)*k+.07*G(q/.11)-.7*q*q;
   const lo=line-.55*open*k,hi=line+.45*open*k;
   const top=hi+(5.67+.88*f)*k*pout+.67*b+cupid*k;
   const bottom=lo-(8.33+1.02*f)*k*pout-.67*b;
   return {lo,hi,bottom,top,k,b}
  }
  const ala=13.45-1.4*f+nose;
  function features(x,y){
   const side=x<0?-1:1,a=abs(x);
   let z=0;
   if(y>34&&y<179){
    // Orbital rim and malar plane wrap around the outside of the socket.
    const ex=(a-34.8)/22,ey=y-106.5-.062*(a-35);
    const rim=G(ex/1.23),socket=G(ex)*G(ey/15);
    z+=(4.37-1.7*f)*rim*G((ey-17+.006*(a-35)**2)/9.7);
    z-=socket*(7.62-f);
    z+=3.85*G(ex/.74)*G(ey/9.4);
    z+=(3.3+f)*G((a-48)/24)*G((y-82-.21*(a-39))/19);
    z-=0.80*G((a-31)/17)*G((y-93+.23*(a-34))/3.8);
    z-=1.15*G((a-68)/14)*G((y-116)/16);
    z+=1.25*G(a/10)*G((y-120)/12);
    if(a<45&&y<148){
     // Broad radix, bony bridge and a rounded projecting tip, with
     // separate lateral cartilage, alar crease and underside.
     const half=10.4-f+1.03*G((y-110)/14)+.53*G((y-72)/8);
     const ridge=(16.95-2.2*f+bridge)*G((y-74)/32)*smooth((y-54)/12);
     const tip=(8.55-1.46*f)*G((y-65.9)/10.22);
     z+=ridge*G(a/half)+tip*G((a-1.74)/(10.32-.57*f));
     z+=3.0*G((a-10.5)/5.2)*G((y-76)/15);
     z+=(11.36-.79*f)*G((a-ala)/6.4)*G((y-62)/7.2);
     z-=1.44*G((a-ala-5.9)/2.9)*G((y-62)/6.8);
     z+=6.85*G(a/4.3)*G((y-57.8)/5.25);
     z-=2.34*G((a-ala+.95)/4.5)*G((y-57.8-.26*(a-ala))/2.6);
     z+=1.55*G(a/23)*G((y-66)/18)
    }
   }
   if(y<105){
    z-=(1.64-.64*f-.26*cheeks)*G((a-55)/16)*G((y-48-.38*(a-50))/23);
    z+=2.2*G((a-53)/19)*G((y-32)/18);
    z-=0.82*G((a-(19+.51*(58-y)+side*.6))/4.6)*G((y-44)/15);
    z+=1.04*G((a-4.5)/2.5)*G((y-47)/8.1)-.95*G(x/2.8)*G((y-47)/7.3);
    z+=2.3*G(a/28)*G((y-34)/18)-1.7*G((a-w)/4.7)*G((y-32.4-lift-side*tilt)/5.5);
    z-=1.88*G(a/17)*G((y-18)/5);
    z+=2.25*G(a/24)*G((y-5)/10);
    if(y<57&&y>6&&a<w){
     const {top,bottom,hi,lo,b,k}=lipLine(x);
     const upper=G((y-lerp(hi,top,.44))/(1.64+2.93*b)),lower=G((y-lerp(lo,bottom,.42))/(1.44+3.2*b));
     z+=pout*k*(3.57*upper+3.94*lower);
     z-=b*(.82*G((y-hi)/1.35)+.69*G((y-lo)/1.28));
     if(open)z-=3.9*k*smooth((y-lo+1.8)*.5)*smooth((hi-y+1.8)*.5)
    }
   }
   return z
  }
  function section(a,y){
   const [w,p,b,h]=profile(y),k=cos(a),x=w*sin(a);
   const z=(p+b)*.5+(p-b)*.5*k*(1+h*(1-k*k));
   return [x,y,z+(k>0?features(x,y)*smooth(k/.52):0)]
  }
  const depth=(x,y)=>section(asin(clamp(x/profile(y)[0],-.999,.999)),y)[2];
  return {f,profile,section,depth,lipLine,w,lift,open,tooth,tilt,ala}
 }

 // Allocate most of the atlas to the front 120 degrees. Both pigment and
 // geometry use the same x/y to angular mapping, including asymmetrical smiles.
 function skinMesh(cfg,A){
  const {section,profile,f,lipLine,w,lift,tilt,ala}=A,skin=cfg.skin,c=cfg.c,mesh=surface();
  const g=canvas(512,512),u=a=>.5+(abs(a)<1.18?a*.321:Math.sign(a)*(.37878+(abs(a)-1.18)*.12122/(PI-1.18))),v=y=>(247-y)/266;
  const X=(x,y)=>512*u(asin(clamp(x/profile(y)[0],-.999,.999))),Y=y=>512*v(y);
  const shade=mix(skin,[.065,.021,.025],.76),warm=mix(skin,[.76,.17,.11],.43),light=mix(skin,[1,.86,.73],.45);
  const inner=mix(skin,[.055,.013,.028],.93),rand=random(3591);
  g.fillStyle=css(skin);g.fillRect(0,0,512,512);
  function wash(x,y,w,h,color,alpha,angle=0){
   const dx=(X(x+1,y)-X(x-1,y))*.5;
   g.save();g.translate(X(x,y),Y(y));g.rotate(-angle);g.scale(w*clamp(dx,1.1,3.9),h*512/266);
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
  wash(0,63,24,14,warm,.31);
  wash(0,94,10,34,light,.31);
  wash(-1,67,6,4.2,light,.45);
  for(const s of [-1,1]){
   wash(65*s,143,24,40,shade,.12);
   wash(50*s,81,32,24,warm,.31+.07*f,s*.2);
   wash(53*s,92,22,11,light,.16,s*.13);
   wash(59*s,51,17,35,shade,.125,-s*.33);
   wash(36*s,110,37,26,shade,.23);
   wash(27*s,106,20,14,shade,.27,s*.18);
   wash(38*s,107,25,17,mix(shade,[.14,.10,.23],.32),.16);
   wash(31*s,97,22,8,shade,.11,s*-.26);
   wash(44*s,124,32,17,shade,.27);
   wash(23*s,114,15,12,shade,.2);
   wash(19*s,101,10,11,warm,.2);
   wash(14*s,88,7,18,shade,.156,-s*.13);
   wash(18*s,64,5.3,10,shade,.28,s*.2);
   wash(ala*s,63,5.2,5.3,light,.38);
   wash(10*s,57.7,11,6.3,shade,.34,s*.17);
   wash((ala-.92)*s,58.1,5.6,3.5,inner,.69,s*.31);
   stroke(19,t=>[s*(ala-5.2+7.58*t),56.45+2.1*t+1.46*sin(t*PI)],inner,.78,2.67);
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
  // Soft roots, directional hairs and tapered tails.
  const kind=c.brows,hair=mix(hex(c.hairColor),[.11,.05,.027],.26);
  const density=kind==='thick'?1.36:kind==='thin'?.58:1;
  for(const s of [-1,1]){
   function brow(t,h){
    const x=12.5+t*(48-1.38*f),arch=kind==='straight'?1.6:kind==='arched'?9.5:4.3+2*f;
    const angle=kind==='angry'?-6.25:kind==='raised'?6:0;
    const y=123+2.5*f+arch*sin(PI*t*.96)-3.3*t**5+angle*(1-t)+.38*s;
    const width=(8.51-1.43*f)*density*(1-t**2.12)*(.64+.36*smooth(t*7));
    return [s*x,y+width*h]
   }
   for(let j=0;j<11;j++)stroke(25,t=>brow(.055+t*.9,j/10-.5),hair,.16,1.49);
   for(let i=0;i<210;i++){
    const pos=rand()*.94,drift=.034+rand()*(.09+pos*.09),h=rand()-.6,bright=.72+.72*rand();
    stroke(6,t=>brow(min(1,pos+t*drift),h+t*(.51-.44*pos)+.08*sin(t*PI)),hair.map(q=>q*bright),(.29+.54*rand())*smooth(pos*16),.62+.35*rand())
   }
  }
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
  const half=[0,.025,.05,.075,.10,.125,.15,.175,.2,.225,.25,.28,.312,.347,.385,.425,.467,.511,.557,.61,.67,.74,.82,.91,1,1.1,1.18,1.30,1.44,1.6,1.78,1.97,2.16,2.35,2.54,2.74,2.94,PI];
  const angles=half.slice(1).reverse().map(a=>-a).concat(half);
  const levels=[-15,-13,-9,-5,0,5,10,14,17,19,21,23,25,27,28.5,30,31.5,33,34.5,36,37.5,39,41,43,46,49,52,54,55.4,56.8,58.2,59.6,61,62.5,64,65.5,67.2,69,71,74,78,83,87,91,94,97,100,103,106,109,112,115,118,121,125,130,136,144,155,168,181,193,204,215,224,230,235,239,242,244];
  mesh.patch(angles.length-1,levels.length-1,(_,t,i,j)=>{
   const a=angles[i],y=levels[j];
   return [...section(a,y),u(a),v(y)]
  },false,true);
  return mesh.finish(g.canvas)
 }

 // Continuous pinna. Its outer lip turns back into the rear surface, with a
 // shallow scapha around the bifurcating antihelix and a recessed concha.
 function ears(mesh,sw,A){
  const offset=84.1;
  for(const sign of [-1,1]){
   function point(t,r,back){
    const sx=cos(t),sy=sin(t),u=r*sx,v=r*sy;
    const x=u*(17.5+4.3*v)+2.2*v+.8*G((v+.75)/.22);
    const canal=G((u+.12)/.32)*G((v+.072)/.37);
    const root=G((u+.36)/.26)*G((v-.37)/.24);
    const outer=G((r-.82)/.157)*smooth((v+1)*2.7);
    const fold=G((u-.32+.51*v*v)/.185)*G((v-.065)/.61);
    const crus=G((v-.36-.28*u)/.112)*G((u-.04)/.47);
    const lobe=G((v+.73)/.23),tragus=G((u+.59)/.23)*G((v+.14)/.23);
    const shell=sqrt(max(0,1-r*r));
    const relief=back?-5.9*shell:(5.6+2.9*outer+5.1*fold+3.78*crus+2.6*lobe+5.1*tragus-5.7*canal-2.8*root)*shell+3.32*outer*smooth((1-r)*9);
    const z=-7-x*.89-5.5*v+relief*.445,shade=back?.83+.07*r:.91+.11*outer+.04*fold-.28*canal-.18*root+.08*lobe;
    return [sign*(offset+x*.465+relief*.84+.79*max(v,0)-2.63*max(-v,0)+1.34*u),89.5+29*v,z,value(shade),sw]
   }
   mesh.patch(28,12,(t,v)=>point(T*t,v,false),sign>0,true);
   mesh.patch(28,5,(t,v)=>point(T*t,v,true),sign<0,true)
  }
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
   const y=lerp(lo,hi,v),z=depth(x,y);
   return {x,y,z,k,lo,hi}
  }
  mesh.patch(42,8,(t,v)=>{
   const {x,y,z,k}=point(t,v);
   return [x,y,z+.73+.42*(1-k),value(.79+.25*v),inner]
  });
  if(tooth)mesh.patch(62,5,(t,v)=>{
   const u=.065+.87*t,{x,k,hi,lo}=point(u,1);
   const gap=cos(PI*t*7)**12,fang=c.mouth==='fangs'?2*G((abs(t-.5)-.31)/.048):0;
   const y=hi-min(hi-lo,tooth*k+fang-.29*gap*k)*(1-v);
   return [x,y,depth(x,y)+1.26+.2*k,value(.93-.15*gap-.12*v-.12*(1-k)),teeth]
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
  fill.addColorStop(0,'#ded8cf');fill.addColorStop(.64,'#d7cec5');fill.addColorStop(.86,'#b08e85');fill.addColorStop(1,'#9e6d64');
  g.fillStyle=fill;g.fillRect(0,0,256,128);
  const iris=g.createRadialGradient(128,64,9,128,64,47);
  iris.addColorStop(0,css(eye,.56));iris.addColorStop(.36,css(eye,1.32));iris.addColorStop(.695,css(eye,1.03));iris.addColorStop(.84,css(eye,.59));iris.addColorStop(.91,'#18151c');iris.addColorStop(1,'#17141a');
  disc(128,64,47,iris);
  for(let i=0;i<193;i++){
   const a=T*i/193,r=28+rand()*15,l=14+rand()*11;
   g.strokeStyle=i%2?'rgba(247,207,132,.175)':'rgba(22,9,3,.26)';
   g.beginPath();g.moveTo(128+cos(a)*l,64+sin(a)*l);g.lineTo(128+cos(a+.04)*r,64+sin(a+.04)*r);g.stroke()
  }
  disc(128,64,20.5,'#090b0f');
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
  const {f,depth}=A,kind=cfg.c.eyes,long=kind==='lashes';
  const eye=surface(),lid=surface(),{g,swatch}=atlas();
  const lash=swatch(mix(hex(cfg.c.hairColor),[.075,.035,.029],.57));
  const crease=swatch(mix(cfg.skin,[.16,.054,.047],.62));
  const skin=swatch(mix(cfg.skin,[.25,.092,.071],.25));
  const tear=swatch(mix(cfg.skin,[.62,.25,.214],.61));
  const low=swatch(mix(cfg.skin,[.51,.18,.15],.28));
  const lift=kind==='almond'?2.18:kind==='happy'?1.68:.96;
  const height=(kind==='wide'?1.29:kind==='round'?1.18:kind==='almond'?.8:kind==='sleepy'?.46:kind==='hooded'?.71:kind==='cool'?.63:kind==='angry'?.77:.91)+f*.064;
  const center=34.7,rx=(kind==='round'?14.56:15.58)+.74*f;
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
    return [x,y,cornea(x,y,h),.5+(x-s*(center-.35))/34,.5-(y-107.35)/17]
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
  const key=[c.skin,c.body,c.face,c.hairColor,c.brows,c.eyes,c.eyeColor,c.mouth,c.lips,c.hat!=='none'].join('|');
  const face=faces.get(key);
  if(face)parts.push(...face);
  else{
   part('face/skull',c.face,skinMesh(cfg,A));
   const detail=surface(),{g,swatch}=atlas(),skin=cfg.skin;
   ears(detail,swatch(mix(skin,[.74,.205,.133],.085)),A);
   lips(cfg,A,detail,swatch(mix(skin,[.72,.17,.22],.45)),swatch(mix(skin,[.14,.03,.04],.94)),swatch([.94,.90,.85]),swatch([.57,.64,.7]));
   part('face/detail',c.mouth,detail.finish(g.canvas));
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
  const limited=c.hair==='none'||['buzz','buzzline','fade'].includes(c.hair);
  const factors={
   glasses:[.86,1,.925],earrings:[.913,1,1],hat:hat?[limited?.77:.805,1,limited?.87:.905]:[.945,1,.96],
   head:[.941,1,.964]
  };
  const factor=factors[p.slot];if(!factor)return;
  const size=p.e.size??1;
  p.e={...p.e,size:factor.map((v,i)=>v*(Array.isArray(size)?size[i]:size))};
  if(p.slot==='glasses'){
   const [x,y,z]=p.e.pos||[0,0,0];p.e.pos=[x,y+.002,z];
   // Only the temples bend inward behind the ears. Preserve the lenses and
   // clone the local vertices so shared accessory models stay unchanged.
   const pos=p.A.pos.slice();
   for(let i=0;i<pos.length;i+=3){
    if(abs(pos[i])<.073)continue;
    const arm=smooth((.078-pos[i+2])/.084);
    pos[i]*=1-.065*arm;
    pos[i+1]+=.0045*arm;
   }
   p.A={...p.A,pos};
  }
  if(p.slot==='earrings'){
   const [x,y,z]=p.e.pos||[0,0,0];p.e.pos=[x,y,z+.006]
  }
 }
 return function portrait5165(v){
  const cfg=v.cfg,c=cfg.c;
  const hat=cfg.hide.includes('hair-top');
  cfg.parts=cfg.parts.filter(p=>p.k?.startsWith('premium/')||!(p.slot==='hair'||p.slot.startsWith('face/')));
  const key=[c.skin,c.body,c.face,c.hair,c.hairColor,c.brows,c.eyes,c.eyeColor,c.mouth,c.lips,c.facial,c.hat,hat].join('|');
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
