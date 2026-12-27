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
 function rows(points,t){
  const n=points.length-1,u=clamp(t)*n,i=min(n-1,u|0),a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(n,i+2)],s=u-i;
  return b.map((b,j)=>b+.5*s*(c[j]-a[j]+s*(2*a[j]-5*b+4*c[j]-d[j]+s*(-a[j]+3*b-3*c[j]+d[j]))))
 }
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
 // Height, transverse radius, front and occipital limits, fullness of the cheeks.
 const planes=[
  [-15,.4,69,68,.1],[-13,16,82,50,.12],[-9,28,89,32,.14],[-3,40,93,10,.18],
  [4,51,94,-10,.2],[13,61,92,-30,.23],[22,68,93,-47,.24],[31,71,96,-62,.22],
  [42,73,96,-76,.19],[53,76,93,-89,.16],[66,80,92,-100,.17],[81,85,91,-109,.21],
  [96,87,92,-115,.22],[109,86,92,-119,.22],[120,86,96,-121,.21],[132,88,99,-122,.18],
  [149,90,98,-120,.16],[170,91,94,-114,.13],[190,87,87,-104,.1],[208,77,74,-92,.07],
  [224,62,59,-77,.04],[235,44,40,-58,.03],[241,24,17,-37,.02],[244,.5,-11,-12,0]
 ];
 function anatomy(cfg){
  const c=cfg.c,f=c.body==='fem'?1:c.body==='neutral'?.5:0;
  const jaw=c.face==='heart'?-6:c.face==='square'?5:c.face==='round'?1.8:0;
  const shape=new Map();
  function profile(y){
   let q=shape.get(y);if(q)return q;
   let i=1;while(i<planes.length-1&&planes[i][0]<y)i++;
   const u=(i-1+(y-planes[i-1][0])/(planes[i][0]-planes[i-1][0]))/(planes.length-1);
   let [,w,a,b,h]=rows(planes,u);
   w+=(jaw-6*f)*G((y-17)/35)*smooth((y+15)/14);
   a-=f*(1.8*G((y-124)/19)+2.1*G((y-4)/14));
   h+=.012*jaw*G((y-32)/25);
   q=[w,a,b,h];shape.set(y,q);return q
  }
  // The eye sockets, bridge, tip and ala are sculpted into the skin.
  function features(x,y){
   x=abs(x);
   const socket=G((x-35)/22),root=G(x/(11.2-f));
   const bridge=(14-2.3*f)*G((y-84)/27)+(16-2.8*f)*G((y-66)/10);
   const wing=(10-f)*G((x-13.2+f*1.6)/5.9)*G((y-61)/7);
   const septum=4*G(x/4)*G((y-57)/5);
   const brow=(4.3-1.85*f)*G((y-123-.04*x)/9)*G((x-32)/28);
   const cheek=(4.3+1.35*f)*G((x-50)/24)*G((y-80)/21);
   const hollow=(1.5-.65*f)*G((x-63)/15)*G((y-49)/20);
   const fold=1.28*G((x-(18+.62*(57-y)))/4.5)*G((y-44)/14);
   const philtrum=(1.4*G((x-4.5)/2.3)-.7*G(x/2))*G((y-49)/7.2);
   return bridge*root+wing+septum+brow-(6.7-f)*socket*G((y-104)/14)+cheek-hollow-fold+philtrum
    -1.88*G((x-30)/5)*G((y-35)/5)-2.5*G(x/17)*G((y-17)/4.8)+1.7*G(x/24)*G((y-5)/9)
  }
  function section(a,y){
   const [w,p,b,h]=profile(y),k=cos(a),x=w*sin(a);
   const z=(p+b)*.5+(p-b)*.5*k*(1+h*(1-k*k));
   return [x,y,z+(k>0?features(x,y)*smooth(k/.52):0)]
  }
  const depth=(x,y)=>section(asin(clamp(x/profile(y)[0],-.999,.999)),y)[2];
  return {f,profile,section,depth}
 }
 function skinMesh(cfg,A){
  const {section,profile,f}=A,skin=cfg.skin,mesh=surface();
  const g=canvas(512,256),u=a=>.5+a/T,v=y=>(248-y)/268,red=[.79,.24,.18];
  g.fillStyle=css(skin);g.fillRect(0,0,512,256);
  function color(x,y,w,h,dye,opacity){
   const theta=asin(clamp(x/profile(y)[0],-.99,.99));
   const X=u(theta)*512,Y=v(y)*256;
   g.save();g.translate(X,Y);g.scale(w,h);
   const wash=g.createRadialGradient(0,0,0,0,0,1);
   wash.addColorStop(0,css(dye));wash.addColorStop(1,css(dye).replace('rgb','rgba').replace(')',',0)'));
   g.globalAlpha=opacity;g.fillStyle=wash;g.fillRect(-1,-1,2,2);g.restore()
  }
  for(const s of [-1,1]){
   color(44*s,77,38,24,red,.13+.044*f);
   color(38*s,105,38,23,[.17,.056,.053],.23);
   color(34*s,98,26,12,[.29,.096,.089],.16);
   color(38*s,123,25,9,[.28,.081,.05],.15);
   color(66*s,139,33,19,[.32,.093,.05],.14);
   color(11*s,57,10,7,[.2,.055,.03],.18);
   color(27*s,35,7,8,[.3,.11,.09],.26);
   color(65*s,52,18,32,[.31,.099,.07],.085)
  }
  color(0,65,16,12,red,.15);color(0,19,20,7,[.17,.04,.02],.15);
  color(0,155,54,41,[1,.88,.79],.065);color(0,9,41,24,[.18,.095,.07],.10);
  if(cfg.c.hat!=='none')color(0,160,173,52,[.11,.048,.044],.22);
  const rand=random();
  for(let i=0;i<1250;i++){
   g.fillStyle=i%2?'rgba(255,236,198,.043)':'rgba(56,19,12,.038)';
   g.fillRect(149+rand()*215,54+rand()*180,1,1)
  }
  // Variable density keeps silhouettes smooth and concentrates detail around
  // the nostrils, nasolabial fold and the orbital rims.
  const half=[0,.039,.079,.12,.16,.2,.246,.31,.39,.48,.59,.705,.82,.94,1.07,1.22,1.39,1.57,1.75,1.95,2.18,2.42,2.66,2.9,PI];
  const angles=half.slice(1).reverse().map(a=>-a).concat(half);
  const levels=[-15,-13,-9,-5,0,5,10,14,17,20,23,27,31,35,39,42,46,50,53,55,57,59,61,63,65,67,70,74,78,83,88,93,97,101,105,109,113,117,121,125,130,137,145,155,168,181,193,204,215,224,230,235,239,242,244];
  mesh.patch(angles.length-1,levels.length-1,(_,t,i,j)=>{
   const a=angles[i],y=levels[j];
   return [...section(a,y),u(a),v(y)]
  },false,true);
  return mesh.finish(g.canvas)
 }
 // Separate pinna, antihelix, helix and concha on both sides of the head.
 function ears(mesh,sw,A){
  for(const s of [-1,1]){
   mesh.patch(20,9,(u,v)=>{
    const a=T*u,x=cos(a),y=sin(a),r=v*1.75;
    const ring=sin(r),edge=cos(r);
    const width=17.7+2*y,fold=4*G((r-.63)/.2)-4.6*G((r-.92)/.19)+3*G((r-1.24)/.18);
    const relief=fold*smooth(v*5)+6.7*edge;
    const X=x*ring*width+3.5*y*ring;
    return [s*(89+X+relief*.42),89+31*y*ring,-10-X*.60-6*y*ring+relief,
     value(.82+.16*ring+.05*fold-.24*G(v/.25)),sw]
   },s===1);
   mesh.patch(18,5,(u,v)=>{
    const a=T*u,x=cos(a),y=sin(a),k=cos(v*1.65);
    const X=k*(17.7*x+3.5*y);
    return [s*(89+X),89+31*k*y*1.01,-12-X*.6-6*y*k-6*sin(v*1.65),value(.79+.14*k),sw]
   },s===1)
  }
 }
 const smile={
  smile:[28.6,4.5,0,0,0],neutral:[27,.3,0,0,0],smirk:[28,2.9,0,0,3.5],
  grin:[30,5.3,3.8,3.8,0],teeth:[31,6,6,6,0],laugh:[32,6.25,9.5,5,0],
  frown:[27,-3.9,0,0,0],open:[19,1,13,2.1,0],pout:[21,0,0,0,0],whistle:[19,.4,4,0,0],
  tongue:[28,4,9,2,0],bite:[25,.95,2.3,2.3,1.1],fangs:[29,4,6,3.2,0],braces:[31,5.8,7,7,0]
 };
 function lips(cfg,A,mesh,lip,base,inner,teeth,metal){
  const {f,depth}=A,c=cfg.c,[w,lift,open,tooth,tilt]=smile[c.mouth]||smile.smile;
  function point(t){
   const x=(t*2-1),q=abs(x),k=1-x*x,b=sqrt(k),X=x*w;
   const curve=32.3+lift*x*x+tilt*x-.39*cos(6*x)*k;
   const lo=curve-.53*open*k,hi=lo+open*k;
   const pout=c.mouth==='pout'||c.mouth==='whistle'?1.4:1;
   const cupid=1.5*G((q-.25)/.16)-.6*G(q/.19);
   const lower=lo-k*(6.5+1.1*f)*pout-1.12*b;
   const upper=hi+k*((4.6+.9*f)*pout+cupid)+1.09*b;
   return {k,b,X,lo,hi,lower,upper,pout}
  }
  for(const top of [false,true])mesh.patch(28,5,(t,v)=>{
   const {X,b,lo,hi,lower,upper,pout}=point(t);
   const y=top?lerp(hi,upper,v):lerp(lo,lower,v);
   const rise=.84+1.97*G((v-.37)/.43)+.72*(1-v);
   return [X,y,depth(X,y)+.47+rise*pout*b,value(.79+.2*sin(v*PI)+.08*!top-.25*G(v/.17)),lip]
  },!top);
  mesh.patch(28,4,(t,v)=>{
   const {X,b,lo,hi}=point(t),y=lerp(lo-1.2*b,hi+1.1*b,v);
   return [X,y,depth(X,y)+.56+2.36*b,value(.89+.14*v),inner]
  });
  if(tooth)mesh.patch(22,2,(t,v)=>{
   const {X,k,b,lo,hi}=point(.07+.86*t);
   const fang=c.mouth==='fangs'?2*G((abs(t-.5)-.31)/.048):0;
   const y=hi-min(hi-lo,tooth*k+fang)*(1-v);
   return [X,y,depth(X,y)+.72+2.49*b,value(.95-.14*cos(t*PI*9)**2-.1*v),teeth]
  });
  if(c.mouth==='braces'||c.mouth==='tongue')mesh.patch(16,3,(t,v)=>{
   const {X,k,b,lo,hi}=point(.2+.6*t),tongue=c.mouth==='tongue',y=lo+((tongue?.06:.45)+v*(tongue?.42:.23))*k*open;
   return [X,y,depth(X,y)+.89+2.55*b,value(.78+.23*sin(v*PI)),tongue?lip:metal]
  });
  for(const s of [-1,1])mesh.patch(14,3,(t,v)=>{
   const x=s*(6+9.1*t),y=57.5+2*t+(1-2*v)*1.68*sin(t*PI);
   return [x,y,depth(x,y)+.56,value(1+.23*v),inner]
  },s===1)
 }
 function brows(cfg,A,mesh,hair){
  const {f,depth}=A,kind=cfg.c.brows;
  const thick=kind==='thick'?1.32:kind==='thin'?.57:1;
  const browWidth=(7.88-1.87*f)*thick;
  for(const s of [-1,1])mesh.patch(20,5,(t,v)=>{
   const x=s*(14.5+t*(49-f*1.8));
   const arch=kind==='straight'?2:kind==='arched'?10:6.2+f*1.9;
   const steep=kind==='angry'?-7:kind==='raised'?6:0;
   const edge=smooth(t*12+.33)*(1-t**2.7);
   const y=121.2+3*f+arch*sin(PI*t*.91)-4*t**5+steep*(1-t)+(v-.5)*browWidth*edge+.29*sin(t*55);
   return [x,y,depth(x,y)+1+1.46*sin(PI*v),value(1.12+.19*sin(PI*v)+.175*sin(t*52+v*2)),hair]
  },s<0)
 }
 function iris(cfg,shut){
  const g=canvas(256,128),skin=cfg.skin;
  const eye=hex(cfg.c.eyeColor||'#573823');
  
  function disc(x,y,r,color){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=color;g.fill()}
  const fill=g.createLinearGradient(0,0,0,128);
  fill.addColorStop(0,css(shut?skin:[.88,.84,.82],.82));
  fill.addColorStop(.45,css(shut?skin:[.97,.94,.92]));
  fill.addColorStop(.9,css(shut?skin:[.87,.81,.78],.87));
  g.fillStyle=fill;g.fillRect(0,0,256,128);
  if(shut)return g.canvas;
  const iris=g.createRadialGradient(128,64,10,128,64,48);
  iris.addColorStop(0,css(eye,.48));iris.addColorStop(.36,css(eye,1.28));iris.addColorStop(.66,css(eye,.9));iris.addColorStop(.87,css(eye,.58));iris.addColorStop(1,'#241d22');
  disc(128,64,48,iris);
  const rand=random();
  for(let i=0;i<116;i++){
   const a=T*i/116,r=28+rand()*14;
   g.strokeStyle=i%2?'rgba(255,241,185,.22)':'rgba(20,9,5,.36)';
   g.beginPath();g.moveTo(128+cos(a)*20,64+sin(a)*20);g.lineTo(128+cos(a)*r,64+sin(a)*r);g.stroke()
  }
  disc(128,64,23,'#160e15');
  const skyLight=g.createLinearGradient(0,34,0,87);skyLight.addColorStop(0,'#9abcd151');skyLight.addColorStop(1,'#bde8ff00');
  disc(128,64,40,skyLight);
  const shade=g.createLinearGradient(0,0,0,64);shade.addColorStop(0,'rgba(28,11,11,.91)');shade.addColorStop(1,'rgba(39,17,19,0)');
  g.fillStyle=shade;g.fillRect(0,0,256,64);
  disc(112,51,cfg.c.eyes==='sparkle'?15:8,'#fffef3');disc(142,79,4,'#ecfcffb3');
  if(cfg.c.eyes==='sparkle')disc(159,57,6,'#eafaff');
  return g.canvas
 }
 function eyes(cfg,A,shut){
  const {f,depth}=A,kind=cfg.c.eyes,long=kind==='lashes',female=f>.5;
  const eye=surface(),lid=surface(),{g,swatch}=atlas();
  const lash=swatch(mix(hex(cfg.c.hairColor),[.078,.04,.035],.65));
  const crease=swatch(mix(cfg.skin,[.19,.065,.056],.48));
  const skin=swatch(mix(cfg.skin,[.47,.203,.165],.13));
  const low=swatch(mix(cfg.skin,[.53,.168,.13],.30));
  const lift=kind==='almond'?2.3:kind==='happy'?1.6:1.07;
  const height=(kind==='wide'?1.24:kind==='round'?1.16:kind==='almond'?.86:kind==='sleepy'?.46:kind==='hooded'?.73:kind==='cool'?.64:kind==='angry'?.81:1)+f*.065;
  const center=35.6,rx=(kind==='round'?15.55:16.6)+.9*f;
  for(const s of [-1,1]){
   const closed=shut||kind==='happy'||kind==='wink'&&s===1;
   function eyeLine(t){
    const q=t*2-1,h=1-q*q,b=sqrt(h),x=s*(center+rx*q);
    const mid=103+q*lift+2.1*(kind==='angry'?q:0);
    const top=mid+height*6.8*h**.78*(1-.07*q);
    const bot=mid-height*4.72*h**.86*(1+.085*q);
    const wink=mid+(kind==='happy'?4:-2.85)*h;
    return {x,b,h,bot:closed?wink-.25*b:bot,top:closed?wink+.25*b:top}
   }
   function cornea(x,y,h){
    return depth(x,y)+1.4+h*(7.45-.045*(y-104)**2)
   }
   if(!closed)eye.patch(22,8,(t,v)=>{
    const {x,bot,top,h}=eyeLine(t),y=lerp(bot,top,v);
    return [x,y,cornea(x,y,h),.5+(x-s*(center-1.9))/41,.5-(y-104.4)/20.5]
   },s<0);
   for(const upper of [true,false]){
    const reverse=upper?s<0:s>0;
    function lidPoint(t,v){
     const {x,bot,top,b,h}=eyeLine(t),start=upper?top:bot;
     const dh=upper?(closed?16:9.2):(closed?8:6.4);
     const y=start+(upper?1:-1)*v*(dh*b+.06);
     const z=lerp(cornea(x,start,h)+.4,depth(x,y)-.62,smooth(v))+sin(v*PI)*(upper?1.15:.9);
     return [x,y,z]
    }
    lid.patch(22,6,(t,v)=>[...lidPoint(t,v),value((upper?.91:.96)+.14*sin(v*PI)-.13*G((v-.63)/.21)*upper),skin],reverse);
    if(upper&&!closed)lid.patch(19,1,(t,v)=>{
     const [x,y,z]=lidPoint(.04+.92*t,.48+.09*v);
     return [x,y,z+.64,value(1.18),crease]
    },reverse);
    const width=upper?(long?3.1:female?2.08:1.45):closed?.64:.68;
    lid.patch(22,2,(t,v)=>{
     const {x,bot,top,b,h}=eyeLine(t),start=upper?top:bot;
     const y=start+(upper?1:-1)*width*(v-.32)*(b+.15);
     return [x,y,cornea(x,start,h)+1.09,value(.92+.16*v),upper?lash:low]
    },reverse);
    if(upper&&(long||female)&&!closed){
     for(let j=0;j<(long?12:6);j++)lid.patch(1,2,(u,v)=>{
      const t=.65+j*(long?.027:.052)+.024*(u-.5)*(1-v),{x,top,h}=eyeLine(t);
      return [x+s*v*(long?5.2:2.9),top+v*v*(long?4:2.4),cornea(x,top,h)+.94+3*v,value(.9+v*.12),lash]
     },reverse)
    }
   }
  }
  const a=lid.finish(g.canvas);
  if(shut||kind==='happy'){
   return a
  }
  // Share one atlas per open/closed state to keep blinking at one draw.
  const b=eye.finish(iris(cfg,false)),ctx=canvas(256,256);
  ctx.drawImage(b.img,0,0);ctx.drawImage(a.img,0,128,128,128);
  const comb=(x,y)=>{const r=new x.constructor(x.length+y.length);r.set(x);r.set(y,x.length);return r};
  for(let i=0;i<a.uv.length;i+=2){a.uv[i]*=.5;a.uv[i+1]=.5+.5*a.uv[i+1]}
  for(let i=1;i<b.uv.length;i+=2)b.uv[i]*=.5;
  return {pos:comb(a.pos,b.pos),idx:comb(a.idx,b.idx.map(i=>i+a.pos.length/3)),uv:comb(a.uv,b.uv),nrm:comb(a.nrm,b.nrm),skin:false,img:ctx.canvas}
 }
 // Directional fine fibres are drawn once, in UV space. They remain attached
 // to the locks as the player turns the head and when headwear is fitted.
 function fibres(color,short=false){
  const g=canvas(512,256),rand=random();
  g.fillStyle=css(color);g.fillRect(0,0,512,256);
  for(let i=0;i<(short?3600:1600);i++){
   const x=rand()*512,y=rand()*344-88,l=short?4+rand()*9:39+rand()*158;
   const drift=short?1.5:5;
   g.globalAlpha=.09+.22*rand();g.lineWidth=.45+rand()*.95;
   g.strokeStyle=i%3===0?css(mix(color,[1,.89,.76],.30)):css(color,.46);
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+drift,y+l*.3,x-drift,y+l*.6,x,y+l);g.stroke()
  }
  g.globalAlpha=1;
  const wash=g.createLinearGradient(0,0,0,256);
  for(const [p,c] of [[0,'#1009054a'],[.27,'#1009050d'],[.52,'#ffefcf15'],[.74,'#1009050f'],[1,'#130a0840']])wash.addColorStop(p,c);
  g.fillStyle=wash;g.fillRect(0,0,512,256);
  return g.canvas
 }
 function lock(mesh,keys,n=9,w=7,freq=1){
  mesh.patch(w,n,(u,v)=>{
   const [x,y,z,r,h]=rows(keys,1-v),a=u*T;
   return [x+r*sin(a),y,z+h*cos(a),(.11+.78*u)*freq,1-v]
  },false,true)
 }
 function beard(cfg,A){
  const {section,depth}=A,style=cfg.c.facial;
  const b=surface(),color=hex(cfg.c.hairColor);
  const stubble=style==='stubble',viking=style==='viking',long=style==='longbeard'||viking;
  const goatee=['circle','goatee','soulpatch'].includes(style);
  const bareLip=['goatee','soulpatch','chinstrap','sideburns'].includes(style);
  const width=goatee?(style==='soulpatch'?.184:.52):1.44;
  const whiskers=['mustache','handlebar'].includes(style);
  if(!whiskers){
   for(const s of [-1,1]){
    const side=style==='sideburns',start=side?.995:0;
    const limit=side?1.27:width;
    function cut(t,v){
     const a=lerp(start,limit,t),turn=a/width;
     const soul=style==='soulpatch';
  
     const fade=.19+.81*smooth((1-t)*9);
     const cuff=style==='chinstrap'?18:0;
     let top=side?102:goatee?18+10*t:19.1-2.35*G((a-.26)/.095)+43*smooth((a-.16)/.82)+53*smooth((a-.876)/.218)-cuff*G((a-.8)/.46);
     let low=side?50:soul?7:-15+10*t*t+27*t**4;
     if(!goatee&&!side){low+=21*smooth((a-1.20)/.27);top-=41*smooth((a-1.185)/.21)}
     if(goatee&&!soul)low=-14+9*t**1.4;
     top+=.68*sin(a*45)+.51*sin(23*a)-8*smooth((t-.915)/.086);
     const y=lerp(low,top,v),[x0,_,z0]=section(a,y);
     const jaw=long?13.8:stubble?.91:4.95;
     const fall=long?30:stubble?.28:4.02;
     const q=(.45+.55*sin(PI*v))*fade;
     const length=q*(1-.65*t)*G((v-.05)/.51);
     const d=.61+jaw*q*(1+.12*sin(a*24+v*3))*(.33+.67*smooth((1-v)*3));
     const wrap=side||soul?0:(1-smooth(v*5))*(1-t*t*t);
     const extra=goatee?0:smooth((a-1.05)/.4)*smooth((y-42)/33)*10;
     return [s*(x0+sin(a)*d+sin(t*PI)*6*wrap),y-fall*length,z0+cos(a)*d+extra-4*wrap,t*.59+.04,.89-v*.79]
    }
    b.patch(side?7:28,side?6:16,cut,s<0);
    if(!side&&style!=='soulpatch')b.patch(28,4,(t,v)=>{
      const [x,y,z,u]=cut(t,0);
      const span=(goatee?9:32)*(1-.52*t);
      return [x*(1-.1*v),y+.116*span*v+v**2*(goatee?3.3:12)-sin(PI*v)*(long?8:1.3),z-span*v,u,.89+.096*v]
    },s>0);
   }
  }
  if(!bareLip)for(const s of [-1,1]){
   const handle=style==='handlebar',connected=!whiskers&&!stubble;
   b.patch(18,5,(t,v)=>{
    const x=(handle?42:33)*t;
    const bottom=39.1+2.95*G((x-9)/9)-(connected?21:stubble?13:8)*smooth((t-.61)/.39)+(handle?13*t**10:0);
    const top=52.6-3.5*G(t/.12)-6*t**1.45-(connected?10:stubble?7:7)*t**5+(handle?12*t**10:0);
    const y=lerp(bottom,top,v),z=depth(x,y)+1.26+(stubble?.2:2.77)*sin(v*PI)*(1+.17*sin(t*27));
    return [s*x,y,z+.7,t*.58,.89-v*.79]
   },s<0)
  }
  if(viking)for(const d of [-1,1]){
   const points=Array.from({length:9},(_,i)=>[d*8*cos(i*PI*.68),-22-i*9,84+d*7*sin(i*PI*.68),13-1.4*i,13-1.4*i]);
   lock(b,points,22,8)
  }
  const img=fibres(stubble?mix(color,cfg.skin,.6):color,true),g=img.getContext('2d');
  const edge=g.createLinearGradient(0,19,0,stubble?107:61);edge.addColorStop(0,css(cfg.skin));edge.addColorStop(1,css(cfg.skin).replace('rgb','rgba').replace(')',',0)'));
  g.globalAlpha=stubble?.96:.84;g.fillStyle=edge;g.fillRect(0,0,512,129);
  g.fillStyle=css(color);g.globalAlpha=stubble?.2:.52;
  const rand=random();for(let i=0;i<460;i++)g.fillRect(rand()*380,21+rand()*32,1,4+12*rand());
  return b.finish(img)
 }
 function hair(cfg,A,hat){
  const style=cfg.c.hair,mesh=surface(),{section,f}=A;
  const short=['buzz','buzzline','fade','cornrows'].includes(style),straight=['bob','wavy','long','mullet'].includes(style);
  const curly=['afro','curlyfade','curly'].includes(style),puff=style==='afro';
  const bangs=['sidepart','swoop','emo','quiff','pixie','short','crop'].includes(style);
  const side=style==='sidepart'||style==='pixie'||style==='swoop'||style==='emo';
  const tie=['manbun','topknot','bun','spacebuns','ponytail','pigtails','braids'].includes(style);
  function edge(a){
   const q=abs(a);
   return 170+6*sin(a*2)**2-15*G((q-.8)/.22)-66*smooth((q-.83)/.37)-23*G((q-1.17)/.094)
     +17*G((q-1.59)/.31)-72*smooth((q-1.67)/.72)+1.24*sin(a*10-.4)+.8*sin(a*17)
     +f*5+(style==='fade'||style==='curlyfade'?13:0)
  }
  const tone=hex(cfg.c.hairColor),height=hat?211:244;
  mesh.patch(curly&&!hat?82:58,curly&&!hat?22:15,(u,v)=>{
   const a=(u-.5)*T,q=abs(a);
   const z=sin(v*PI*.5);
   const line=edge(a);
   const y=lerp(hat?min(line,147):line,height,z);
   const wave=cos(9*a+z*3.5)+.6*cos(17*a-z*2)+.45*sin(a*31+6*z);
   const frizz=sin(a*24+v*17)*sin(v*43+cos(a*13));
   const brush=style==='cornrows'?3.38*cos(21*a):wave*(short?.31:1.18);
   const volume=hat?3.6:short?1.4:tie?5.1:straight?8.2:9.7;
   const split=style==='mohawk'?32*G(sin(a)/.27):0;
   const styleLift=curly&&!hat?(puff?50:style==='curly'?22:17)+frizz*7:0;
   const top=smooth((y-94)/111),ridge=(1.5+volume+brush+styleLift*top+split)*smooth(v*11+.25);
   const [x,_,Z]=section(a,y),h=min(.998,smooth((y-137)/108));
   const length=ridge*sqrt(1-h*h);
   const lift=hat?0:style==='quiff'?18:style==='spiky'?8:short?0:6;
   const bulk=hat?0:short?0:style==='mohawk'?8:tie?5:straight?8:9.7;
   const crest=style==='mohawk'&&!hat?34*G(x/23):0;
   const Y=y+h*lerp(ridge+lift,1.5+bulk+lift+(puff?50:curly?19:0)+crest,smooth((v-.68)/.32))+(!hat&&style==='spiky'?sin(a*14+v*4)*12*G((y-205)/28):0);
   const U=.012+.976*u+.013*sin(a*3+v*3);
   if(v===1&&!hat)return [0,Y,-11,U,.01];
   return [x+length*sin(a),Y,Z+length*cos(a),U,.995-v*.985]
  },false,true);
  if(!hat&&bangs){
   const swept=style==='emo'?42:style==='swoop'?25:style==='pixie'?21:style==='crop'?16:style==='short'?10:style==='quiff'?0:13;
   // The hairline turns under at the temples so that its edge sits in skin.
   mesh.patch(36,9,(u,v)=>{
    const a=(u-.5)*2.30,peak=side?G((a-.33)/.45):G(a/.78);
    const x=side?a-.5*smooth(v):a-.25*smooth(v);
    const start=edge(a)-swept*peak-3.7*sin(14*a+.18)*peak-(style==='short'?6*G((a-.36)/.43):0);
    const y=lerp(start,225,v),[X,_,Z]=section(x,y);
    const length=style==='short'?14:style==='crop'?16:style==='pixie'?16:21.8;
    const d=(1.1+length*sin(PI*v)**.59+2.88*sin(a*22+2*v)+(style==='quiff'?18:0)*G((v-.53)/.25))*sin(PI*u)**.48;
    return [X+d*sin(x),y+5.7*sin(v*PI),Z+d*cos(x),.016+.95*u,.97-.89*v]
   })
  }
  if(straight){
   const wave=style==='wavy',bob=style==='bob',mullet=style==='mullet';
   const length=bob?-22:mullet?-82:wave?-167:-193;
   mesh.patch(44,18,(u,t)=>{
    const v=1-t,start=mullet?1.72:1.09,edge=start+(.18+.26*f)*v**2;
    const a=edge+(T-2*edge)*u,waveBend=wave?9*sin(v*13+cos(a)):0;
    const spread=sin(v*PI*.86),fall=smooth(v*2);
    const ripple=2.9*sin(a*21+v*3.1)+2*sin(a*9+v*4.7);
    const R=(hat?86:92)+24*spread+ripple+waveBend+11*G((v-.24)/.155)-20*G(v/.11);
    const y=lerp(hat?173:204,length,v)+v**6*(12*sin(a*4)+5*cos(a*9)+18*abs(sin(a)));
    return [R*sin(a)+v*waveBend,y,-15-56*fall*v+cos(a)*(R+19),.01+.98*u,.01+.98*v]
   });
   if(!mullet)for(const s of [-1,1]){
    const x=wave?18:0;
    const keys=[[s*73,hat?152:172,35,7,8],[s*90,132,45,17,22],[s*98,79,52,16,24],[s*(97+x*.3),30,58,16,22]];
    if(bob)keys.push([s*91,4,61,14,20],[s*79,-17,62,8,10],[s*75,-25,61,.5,1]);
    else keys.push([s*(98-x*.42),-17,91,16,22],[s*(91+x*.34),-62,125,15,21],[s*(85+x),-108,139,11,17],[s*(74+x*.5),-148,143,.5,.5]);
    lock(mesh,keys,19,10)
   }
  }
  if(tie){
   const raised=!hat&&['bun','manbun','topknot','spacebuns'].includes(style);
   const pony=style==='ponytail',braid=style==='braids',double=braid||style==='pigtails'||style==='spacebuns';
   for(const s of double?[-1,1]:[0]){
    const Y=hat?108:raised?style==='topknot'?255:style==='manbun'?201:232:166,X=s*(raised?72:88),Z=hat?-103:raised?style==='topknot'?-22:style==='manbun'?-97:-58:-102;
    if(raised||(!double&&!pony)){
     const radius=style==='topknot'?30:44;
     lock(mesh,[[X,Y+radius,Z,.1,.1],[X,Y+.7*radius,Z,.72*radius,.72*radius],[X,Y,Z,radius,radius],[X,Y-.7*radius,Z,.72*radius,.72*radius],[X,Y-radius,Z,.1,.1]],12,16);
    }else{
     const w=pony?47:29;
     if(braid){
      for(const q of [-1,1])lock(mesh,Array.from({length:14},(_,i)=>[s*(76+1.9*i)+q*8*cos(i*1.72),Y+13-i*23,Z+q*8*sin(i*1.72)-36*i/14+27*G(i/1.3),17-i*.95,16-i*.98]),32,7)
     }else lock(mesh,[[X*.69,Y+23,Z*.71,w*.42,w*.8],[X,Y,Z,w*.67,w],[X*1.17,Y-28,Z-38,w,w],[X*1.25,Y-83,Z-68,w*1.2,w*1.16],[X*1.1+6,Y-149,Z-96,w,w],[X*1.3-2,Y-223,Z-93,w*.68,w*.6],[X*1.21+7,Y-284,Z-87,.5,.5]],21,12)
    }
   }
  }
  if(style==='locs'||style==='twists'){
   for(let j=0;j<18;j++){
    const a=(j+.5)*T/18,cut=style==='twists'?45:119,d=sin(a),e=cos(a),h=hat?164:197;
    const Y=edge(a>PI?a-T:a)-cut*(1-.81*smooth(e*1.55))*(1-.23*sin(a*4))+max(0,e)*5;
    lock(mesh,[[d*73,h,e*78-12,9,7],[d*94,h-29,e*111-12,11,11],[d*108,(Y+h)*.5,e*124-12,9,10],[d*109,Y+12*sin(a*7),e*123-12,7,7],[d*108,Y-8+12*sin(a*7),e*126-12,.6,.6]],9,5)
   }
  }
  const img=fibres(tone,short),g=img.getContext('2d');
  if(style==='buzzline'){
   g.strokeStyle=css(cfg.skin,.92);g.globalAlpha=.85;g.lineWidth=3;g.beginPath();g.moveTo(159,194);g.bezierCurveTo(147,180,123,176,97,181);g.stroke()
  }
  if(style==='cornrows'){
   g.strokeStyle=css(cfg.skin,.77);g.lineWidth=3;
   for(let j=0;j<21;j++){
    const x=6+500*(j+.5)/21;
    g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+7,82,x-6,160,x,255);g.stroke()
   }
  }
  if(style==='curlyfade'||style==='fade'){
   const fade=g.createLinearGradient(0,146,0,262);
   fade.addColorStop(0,css(tone).replace('rgb','rgba').replace(')',',0)'));fade.addColorStop(1,css(cfg.skin,.88));
   g.globalAlpha=.78;g.fillStyle=fade;g.fillRect(0,136,512,120)
  }
  return mesh.finish(img)
 }
 const cache=new Map();
 function make(cfg,hat){
  const c=cfg.c,A=anatomy(cfg),parts=[];
  function part(slot,kind,m,shine=.044){
   parts.push({slot,k:slot+'/'+kind,A:m,t:[white,white],e:{bone:'Head',twoSided:true},shine})
  }
  part('face/skull',c.face,skinMesh(cfg,A));
  const detail=surface(),{g,swatch}=atlas(),skin=cfg.skin,shade=hex(c.hairColor);
  const lip=lipShades[c.lips]?hex(lipShades[c.lips]):mix(skin,[.61,.16,.20],.27+.25*A.f);
  ears(detail,swatch(mix(skin,[.74,.205,.133],.11)),A);
  lips(cfg,A,detail,swatch(lip),swatch(skin),swatch(mix(skin,[.12,.02,.03],.79)),swatch([.93,.895,.847]),swatch([.52,.55,.62]));
  brows(cfg,A,detail,swatch(mix(shade,[.11,.052,.022],.17)));
  part('face/detail',c.mouth,detail.finish(g.canvas));
  part('face/eyes',c.eyes,eyes(cfg,A,false),.078);
  part('face/closed',c.eyes,eyes(cfg,A,true));
  if(c.facial!=='none')part('face/facial',c.facial,beard(cfg,A),.066);
  if(c.hair!=='none')part('hair',c.hair,hair(cfg,A,hat),.109);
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
   if(cache.size>=24)cache.delete(cache.keys().next().value);
   cache.set(key,pieces)
  }
  for(const p of cfg.parts)fit(p,c,hat);
  for(const p of pieces)if(!cfg.parts.some(q=>q.slot===p.slot))cfg.parts.push({...p})
 }
})();
