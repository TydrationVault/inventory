// Head-local groom. Millimetres, positive Z forward. Each cut is one indexed
// mesh. The wardrobe renderer and the world renderer use identical geometry.
export const groom5166=(()=>{
 const {PI,sin,cos,hypot,abs,max,min,exp,sqrt,asin}=Math,T=PI*2;
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
 const bell=x=>exp(-x*x),smooth=t=>clamp(t)**2*(3-2*clamp(t));
 function seed(state=817){return ()=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)/16777216}
 function at(K,t){
  const u=clamp(t)*(K.length-1),i=min(K.length-2,u|0),s=u-i;
  const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(K.length-1,i+2)];
  return b.map((x,k)=>x+.5*s*(c[k]-a[k]+s*(2*a[k]-5*x+4*c[k]-d[k]+s*(3*x-a[k]-3*c[k]+d[k]))))
 }
 // A fibre field is baked once. Root occlusion, broken anisotropic sheen,
 // and individual flyaways share UVs along the direction of each comb stroke.
 const maps=new Map(),patterns=new Map(),cuts=new Map();
 function grain(type){
  if(patterns.has(type))return patterns.get(type);
  const w=512,h=256,values=new Float32Array(w*h),rnd=seed(),under=type==='shaved',curl=type==='curl',beard=type==='beard';
  const stripe=Array.from({length:w},()=>rnd()-.5);
  for(let j=0,k=0;j<h;j++){
   const t=(j%128)/127,lock=j>=128;
   for(let i=0;i<w;i++,k++){
    const x=i/512,a=i%128/128;
    const drift=(curl?2:1)*(sin(t*8+x*13)+.88*cos(t*6.2-x*31)+.44*sin(t*11+x*22));
    const l=i+drift*(lock?1.21:2.7),v=(lock?l*.049:l*.078);
    const yarn=stripe[(l|0)&511]+.49*stripe[(2.22*l+2*t|0)&511]+.48*stripe[(.49*l|0)&511];
    const h=.10*sin(9*v+3*t)+.084*cos(17*v+sin(5*t+3*x))+.06*sin(3.19*v);
    const edge=lock?1-.49*bell((a-.12)/.11)-.50*bell((a-.88)/.11):1;
    const shine=bell((t-.44-.1*sin(v+4*x)-.04*cos(v*13.6))/.12);
    const rock=bell((t-.21+.08*cos(v*2))/.073);
    const fade=.63+.35*smooth(t*7)+.13*rock+.26*shine-.29*t**5;
    const cut=(under||beard)&&!lock;
    values[k]=cut?.90+.15*yarn+.34*(rnd()-.5)+.08*cos(l*2-j*.23):edge*(lock?.91:.87)*fade*(1+h+.33*yarn+.16*(rnd()-.5))
   }
  }
  patterns.set(type,values);return values
 }
 function atlas(cfg,type,fade){
  const c=cfg.c,key=[type,c.hairColor,fade,fade?c.skin:''].join();
  if(maps.has(key))return maps.get(key);
  const rgb=[1,3,5].map(i=>parseInt(c.hairColor.slice(i,i+2),16));
  const image=document.createElement('canvas');image.width=512;image.height=256;
  const g=image.getContext('2d'),map=g.createImageData(512,256),pixels=map.data;
  const bands=grain(type);
  for(let j=0,k=0;j<256;j++){
   const d=j>=128?0:type==='beard'?(fade>.5?.65+.20*(1-j/128):.65*smooth((37-j)/37)):fade*smooth((j-42)/79),skin=cfg.skin;
   for(let i=0;i<512;i++,k++){
    const f=bands[k],spec=max(f-.81,0)**1.45;
    for(let n=0;n<3;n++){
     const col=(rgb[n]*f+spec*(57-6*n)*(1-rgb[n]/255))*.96;
     pixels[4*k+n]=mix(col,skin[n]*255,d*(.87+.14*f))
    }
    pixels[4*k+3]=255
   }
  }
  g.putImageData(map,0,0);
  if(type==='line'){
   g.strokeStyle='rgb('+cfg.skin.map(x=>Math.round(x*223)).join(',')+')';g.lineWidth=2.7;
   g.beginPath();g.moveTo(159,100);g.bezierCurveTo(147,90,123,87,97,91);g.stroke()
  }
  if(maps.size>25)maps.delete(maps.keys().next().value);
  maps.set(key,image);return image
 }
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const norm=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)};
 // Parallel transported, flattened spline bundles. The broad axis turns
 // around the scalp. Weight and taper are independent at each knot.
 function comb(mesh,rnd){
  return function lock(knots,n=12,m=8,shape=0,guide=null){
   const path=Array.from({length:n+1},(_,j)=>at(knots,j/n));
   const tile=rnd()*4|0,phi=T*rnd(),frames=[];
   for(let j=0;j<=n;j++){
    const [x,y,z]=path[j],prev=path[max(0,j-1)],next=path[min(n,j+1)];
    const d=norm([next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]]);
    const outward=guide||[x/93,max(y-139,0)/103,(z+12)/112];
    let b=norm(cross(d,outward));
    if(j){
     const prior=frames[j-1][0];
     if(prior[0]*b[0]+prior[1]*b[1]+prior[2]*b[2]<0)b=b.map(v=>-v);
     b=norm(cross(d,cross(b.map((v,i)=>v*.57+prior[i]*.43),d)))
    }
    frames.push([b,norm(cross(b,d))])
   }
   mesh.patch(m,n,(u,t,i,j)=>{
    const [x,y,z,r,h]=path[j],[b,w]=frames[j];
    const a=(u-.5)*T,spiral=shape===1?sin(a*2+t*32+phi):shape===2?sin(a*4+t*29+phi):sin(a*3+phi+t*4);
    const bevel=shape===1?.132:shape===2?.103:.061;
    const width=sin(a)*max(.03,r)*(1+bevel*spiral),thick=cos(a)*max(.03,h)*(1+bevel*1.61*spiral);
    const U=(tile+.038+.924*u+.018*sin(phi+4*t)+(shape===1?.015:0)*sin(t*35))/4;
    return [x+width*b[0]+thick*w[0],y+width*b[1]+thick*w[1],z+width*b[2]+thick*w[2],U,.51+t*.481]
   },false,true)
  }
 }
 function styleMesh(cfg,A,hat,surface){
  const c=cfg.c,kind=c.hair,{section,f}=A,mesh=surface(),rnd=seed(2187),lock=comb(mesh,rnd);
  const is=(...ids)=>ids.includes(kind);
  const short=is('buzz','buzzline','fade'),faded=is('fade','curlyfade','short','crop','quiff','spiky','mohawk');
  const tied=is('manbun','bun','spacebuns','ponytail','pigtails','braids','topknot');
  const curl=is('curly','curlyfade','afro'),round=is('afro'),twisted=is('locs','twists');
  const loose=is('long','bob','wavy'),flow=is('sidepart','swoop','pixie','mullet')||loose;
  const braided=is('cornrows');
  function line(a){
   const q=abs(a);
   return 176+5*bell((q-.3)/.2)-16*bell((q-.84)/.25)-58*smooth((q-.84)/.32)-(faded?17:24)*bell(((q-1.155)/.12)**2)
    +9*bell((q-1.62)/.19)-80*smooth((q-1.75)/.82)+1.23*sin(19*a-.1)+.65*sin(34*a+.3)+f*5
    +(faded?5+6*smooth((q-1.53)/.75):0)
  }
  const depth=hat?3.5:short?1.75:tied?4:braided?2.5:faded?3.5:flow?9:twisted?8:8;
  const up=round?24:curl?6:is('quiff','spiky')?5:flow?5:tied?3:0;
  mesh.patch(76,17,(u,v)=>{
   const a=(u-.5)*T,edge=line(a),y=mix(hat?min(edge,151):edge,hat?216:244,sin(v*PI*.5));
   const [x,_,z]=section(a,y);
   const cap=smooth((y-137)/110),band=smooth((y-119)/79),weight=smooth(v*13+.18);
   const side=hat||short?depth:faded?depth*(.34+band*1.89):depth;
   const ridges=cos(a*15+4*v)+.56*sin(a*22-5*v)+.52*sin(a*32+2*v);
   const tuft=curl&&!hat?(round?26:7)*band+4.3*sin(a*35+17*v)*sin(v*39+2*sin(a*12))*band:0;
   const part=flow&&!hat?(1-band*.45)*bell((x+11)/11)*7*smooth((z+20)/70):0;
   const r=max(v>.02?1.85:.96,(side+tuft+min(side*.23,1.7)*ridges)*weight);
   const d=sqrt(1-cap*cap)*r;
   const h=y+cap*mix(r+(curl?0:up)-part,depth+up,smooth((v-.77)/.23));
   return [v===1&&!hat?0:x+d*sin(a),h,v===1&&!hat?-11:z+d*cos(a),.013+u*.971+.012*sin(2*a+v*3),.487-.474*(faded?max(v,smooth((y-108)/102)):v)]
  },false,true);
  // Sweep the hair away from a visible part. Individual arcs fan from the
  // forehead onto the crown and tuck behind the ears instead of following
  // latitude rings on the head.
  if(flow&&!hat){
   const pixie=is('pixie'),mullet=is('mullet'),split=is('swoop')?-38:pixie?30:is('mullet')?12:loose?-8:-17;
   for(const s of [-1,1]){
    const wide=split*s<0;
    for(let j=0;j<10;j++){
     const t=j/9,p=sin(t*PI),z=93-162*t,y=179+58*sin(t*PI*.83)-4*t;
     const lift=wide?7:3,drop=is('swoop')&&wide?18:pixie?6:wide?1:3;
     const lag=5*sin(j*1.3+s)+rnd()*6,front=bell(t/.36),w=15+5*p;
     const sx=split*(1-t*.44)+s*.84+2*sin(6*t);
     const K=[
      [sx,y-3,z-7,6,3],
      [sx*.92+s*(9+8*t),y+12+lift+4*p,z+9+7*front,w*.78,8],
      [sx*.65+s*(42+6*t),y+18+lift-10*t-drop*front,z+7+4*front+lag,w+4,10],
      [s*(76-31*t),175+53*p+20*t-drop*front,80-186*t-11*p,w+3,11],
      [s*(94-56*t),147+42*p+41*t,57-181*t-14*p,w+1,10],
      [s*(100-71*t),136+23*p+31*t+lag,19-148*t-24*p,w*.65,8],
      [s*(93-77*t),124+24*t+lag,-22-99*t-15*p,w*.34,4.1],
      [s*(76-67*t),107+21*t+lag,-53-54*t-16*p,.2,.12]
     ];
     if(pixie||mullet)for(const k of K){k[0]*=.968;k[3]*=.89;k[4]*=.88}
     lock(K,20,8)
    }
    for(let i=0;i<4;i++){
     const q=(is('swoop')&&wide?19:5)+4*sin(i*3.77);
     lock([[s*(46+i*5),180+4*i,68,1,1],[s*(76+i*4),176-q+3*i,87-i*10,7,4],[s*(91+i*4),149-q+4*i,66-i*7,5.8,3.6],[s*(93+i*3),119-q+3*i,36-i*7,3,2],[s*(78+i*3),106-q-i*3,13-i*5,.18,.11]],11,5)
    }
   }
  }
  // Soft locks lie in overlapping tapered layers along the back of the
  // head. The hat variant begins just inside the sweatband.
  if(flow||is('emo')){
   const long=loose||is('mullet'),bob=is('bob'),wave=is('wavy'),mullet=is('mullet'),pixie=is('pixie');
   const start=mullet?1.86:loose?1.15:1.70,count=long?25:20;
   for(let i=0;i<count;i++){
    const a=start+(T-start*2)*(i+.6)/count+.042*(rnd()-.5),s=sin(a),side=abs(s);
    const y0=hat?164:225+rnd()*11,shift=rnd()*2-1;
    const y1=long?(bob?-16:mullet?-82:-189)+(bob?7:13)*shift+side*(bob?10:21):line(a>PI?a-T:a)-(pixie?2:flow?10:4)+shift*7;
    const K=[];
    for(let j=0;j<=7;j++){
     const t=j/7,wavelet=(wave?11:3.4)*sin(14*t+i*.31)*sin(PI*t);
     const angle=a+.077*sin(PI*t+i*.6)+.061*shift*t+(long?-.10:.32)*s*t;
     const y=mix(y0,y1,t),fall=smooth((145-y)/115),turn=smooth((96-y)/122);
     const r=hat?77+23*smooth(t*6):53+51*smooth(t*3.5),w=17*min(.64+4*t,1)*(1-t**3.9);
     const span=r+4*shift+wavelet-(long?2:31*fall*t*t)+(loose?5*side**8*fall:0);
     const z=-11+(span+20)*cos(angle)-(long?max(0,-y)*.42:0)-fall*3+turn*side**8*18;
     K.push([sin(angle)*span,y,z,max(w,.12),max(.15,w*.61)])
    }
    lock(K,long?20:13,7)
   }
   if(loose)for(const s of [-1,1])for(let j=0;j<5;j++){
    const v=j/4,o=wave?1:0,z=71-44*v,dx=5*v,y=hat?163:193;
    const K=[[s*62,y,z-9,5,5],[s*(86+dx),142,z,14,8],[s*(93+dx*2),93,z+4,14,10],[s*(95+7*o+dx),47,z+16,12,8]];
    if(bob)K.push([s*(89+dx),8+14*v,z+19,9,6],[s*(73+dx),-22+11*v,z+20,.25,.2]);
    else K.push([s*(94+dx-11*o),-9,z+44,13,8],[s*(90+dx+11*o),-46,z+66,12,9],[s*(88+dx-9*o),-91,z+79,10,6],[s*(79+dx+10*o),-129,z+89,7,4],[s*(75+dx),-174+v*32,z+94,.12,.08]);
    lock(K,bob?12:21,7)
   }
  }
  // A cropped fringe tapers into the hairline. Each group is anchored
  // in the crown, free at the tips, and curves with the temporal plane.
  if(is('short','crop','emo','quiff')&&!hat){
   const emo=is('emo'),quiff=is('quiff'),crop=is('crop');
   for(let j=0;j<3;j++)for(let i=0;i<14;i++){
    const t=2*(i+rnd()*.45+.26)/14-1,v=abs(t),q=j*.5;
    const bend=emo?32:quiff?27:crop?8:15;
    const drop=emo?42:quiff?-3:crop?19:1;
    const x=76*t,X=x+4*sin(3*t),r=sqrt(1-.665*t*t);
    const tip=177+(rnd()-.5)*(emo?10:5)-drop*bell((t-.11)/.86)-14*v;
    const w=10+5*rnd(),lift=(1-v*v)*(quiff?20:6);
    const K=[
     [x*.68-bend*.5,220-28*v,-68-26*q,w*.36,4],
     [x*.74-bend*.48,239-21*v,-31-50*q,w*.93,10],
     [x*.79-bend*.39,248-28*v+lift*.40-6*q,16-59*q,w*1.12,10],
     [x*.86-bend*.20,237-27*v+lift+8*q,64*r-53*q,w*1.1,11],
     [X,210-23*v+lift+22*q,(97*r+2)-39*q,w,10],
     [X+bend*.31,tip+18+29*q,111*r-37*q,w*.77,7.5],
     [X+bend*.40,tip+5+25*q,104*r-28*q,w*.41,4],
     [X+bend*.48,tip+19*q,(emo||crop?99:90)*r-21*q,.15,.1]
    ];
    if(!emo){
     // Tuck tips underneath the undercut at the side of the forehead.
     for(let k=5;k<=7;k++){
      const [x,y,z]=K[k],a=asin(clamp(x/A.profile(y)[0],-.98,.98));
      const target=section(a,y)[2]+[10,5,-3][k-5]+(crop?2:0);
      K[k][2]=mix(z,target,(1-q)*(k===7?1:.65));
      if(k===6)K[k][3]*=1.63;
     }
    }
    lock(K,16,7)
   }
  }
  if(is('spiky','mohawk')&&!hat){
   const ridge=is('mohawk'),rows=ridge?14:9,n=ridge?4:8;
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=mix(1.21,ridge?-2.27:-1.07,(j+.33*rnd())/rows);
    const b=(2*(i+rnd()*.32+.32)/n-1)*(ridge?.29:.86);
    const h=(ridge?42:22)*(1.07-.5*abs(b))*(.72+.61*rnd());
    const K=[];
    for(let k=0;k<=5;k++){
     const t=k/5,r=cos(b),q=a-(ridge?.37:.34)*t,u=h*t-14*(1-t)**4;
     const w=(ridge?10:13)*(1-.98*t**2.2);
     K.push([sin(b)*(92+u)*(ridge?1-.74*t:1)+2.5*t*sin(a*6+i),135+(110+u)*cos(q)*r,-12+(119+u)*sin(q)*r,w,w*1.19])
    }
    lock(K,8,6)
   }
  }
  if(twisted){
   const twist=is('twists'),N=twist?46:40;
   for(let i=0;i<N;i++){
    const a=(i+.25)*T/N,s=sin(a),d=cos(a),front=smooth((d-.32)/.59),side=abs(s);
    if(hat&&d>.67)continue;
    const short=i%3===0,slip=2+rnd()*4,w=(twist?7.4:8.4)*(short?.86:1);
    const h0=hat?159:198+9*rnd(),fall=twist?7:80;
    const Y=mix(45-fall+27*side+34*rnd()+(short?26:0),146+16*rnd(),front);
    const K=[];
    for(let j=0;j<=7;j++){
     const t=j/7,tilt=slip*sin(6*t+i*1.388)+2.4*cos(t*15+i*17);
     const y=mix(h0,Y,t),r=mix(hat?84:78,short?99:106,smooth(t*(front>0?2.4:4.2)))-t**3*(twist?23:12)*(1-front);
     const angle=a+.155*sin(t*3+.1*i)*t+.037*cos(i*9+t*5),z=(r+15)*cos(angle)-12-8*t**2*(1-front);
     const weight=w*(1-.35*t-.56*t**6);
     K.push([r*sin(angle)+tilt,y,z+tilt*.37,weight,weight*.88])
    }
    if(!hat)K.unshift([s*52,228,d*57-13,7,5]);
    lock(K,twist?16:13,6,1)
   }
  }
  if(curl){
   const n=hat?36:round?114:87;
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,a=i*2.39996323;
    const s=sin(a),d=cos(a),v=sqrt(u),edge=line(a-T*Math.floor(a/T+.5));
    const phase=rnd()*T;
    if(hat&&(edge>145||is('curlyfade')))continue;
    const low=round?max(edge,139*smooth((d+.32)/.52)):edge;
    const h=hat?mix(157,edge,v):mix(244,is('curlyfade')?max(177,edge):low,v*v);
    const [x,y,Z]=section(a,h),b=clamp((h-130)/114),up=sqrt(1-b*b);
    const r=hat?7:round?13+23*smooth((h-85)/88):18,sz=(hat?7:round?15:13)*(.77+.38*rnd());
    const fall=round?14:10,taper=rnd()*5;
    const K=[];
    for(let j=0;j<=8;j++){
     const t=j/8,w=t*7.4+phase,dr=r-11+11*sin(t*PI)+5*sin(w);
     const p=sz*cos(w),q=sz*sin(w);
     const width=sz*(1-.89*t**3);
     K.push([x+up*s*dr+p*d-q*b*s,y+b*dr+q*up-(fall+taper)*t,Z+up*d*dr-p*s-q*b*d,width,width*.79])
    }
    lock(K,9,5,2)
   }
  }
  if(braided&&!hat){
   for(let i=-6;i<=6;i++){
    const b=i*.202;
    for(const off of [-1,1]){
     const K=[];
     for(let k=0;k<=22;k++){
      const t=k/22,a=mix(1.14,-2.40,t),q=b*(1-.46*t*t),d=sin(k*1.88+i);
      const w=4.85*(1-.72*t**11);
      const v=cos(q);
      K.push([98*sin(q)+off*d*3.1,132+(119+off*2*d)*v*cos(a),-11+(123+off*2*d)*v*sin(a),w,w])
     }
     lock(K,26,5,1)
    }
   }
  }
  if(tied){
   const pony=is('ponytail'),braid=is('braids'),pair=is('spacebuns','pigtails','braids'),twirl=is('bun','manbun','spacebuns','topknot');
   for(const s of pair?[-1,1]:[0]){
    const X=s*(twirl?69:78),Y=hat?109:is('topknot')?246:is('manbun')?193:twirl?222:braid?130:184;
    const Z=hat?-94:twirl?is('topknot')?-19:is('manbun')?-94:-68:-103;
    if(twirl){
     const r=is('topknot')?26:pair?32:39;
     for(let j=0;j<9;j++){
      const theta=T*j/9;
      lock(Array.from({length:10},(_,i)=>{
       const t=i/9,a=theta+2.1*t,b=PI*t,q=r*sin(b);
       return [X+q*sin(a),Y-r*cos(b),Z+q*cos(a),r*(.15+.31*sin(b)),r*.35]
      }),12,6)
     }
    }else if(braid){
     for(let j=0;j<3;j++){
      const K=Array.from({length:26},(_,i)=>{
       const t=i/25,a=i*.99+T*j/3,q=9*(1-.44*t),w=12-9*t**1.38;
       return [X+s*(12*sin(t*PI)+12*t)+q*sin(a),Y-i*11,Z-53*sin(t*1.74)+q*cos(a),w,w*.82]
      });
      lock(K,36,6,1)
     }
    }else{
     for(let j=0;j<12;j++){
      const a=T*j/12,mag=pony?46:32;
      const u=mag*sin(a),v=mag*cos(a),w=mag*.43;
      lock([[X*.65,Y-4,Z+39,6,4],[X+.18*u,Y+3,Z,10,8],[X+.67*u,Y+15,Z-37+v*.52,w,w*.89],
       [X*1.17+.92*u,Y-16,Z-69+v*.72,w*1.12,w],[X*1.25+u,Y-86,Z-91+v,w,w*.84],
       [X*1.15+u*.77+5,Y-161,Z-109+v*.98,w*.81,w*.77],[X*1.08+u*.65-7,Y-229,Z-106+v*.76,w*.55,w*.42],
       [X*1.16+u*.44+7,Y-266-35*rnd(),Z-91+v*.77,.21,.16]],19,7)
     }
    }
   }
  }
  const type=is('buzzline')?'line':short?'shaved':curl||twisted?'curl':'wave';
  return mesh.finish(atlas(cfg,type,faded?.84:short?.40:0))
 }
 function whiskers(cfg,A,surface){
  const kind=cfg.c.facial,mesh=surface(),{section,depth}=A,rnd=seed(987),lock=comb(mesh,rnd);
  const is=(...ids)=>ids.includes(kind),stubble=is('stubble'),long=is('longbeard','viking');
  const small=is('soulpatch','goatee','circle'),strip=is('chinstrap'),side=is('sideburns');
  const moustache=is('mustache','handlebar'),bare=is('goatee','soulpatch','chinstrap','sideburns');
  for(const s of [-1,1]){
   if(!moustache){
    function cheek(t,v){
     const a=side?1.055+.23*t:small?t*(is('soulpatch')?.19:is('circle')?.615:.56):t*1.36;
     const high=17-7*bell((a-.259)/.15)+34*smooth((a-.18)/.70)+63*smooth((a-.86)/.27);
     const top=(side?112:small?18-4*bell((a-.21)/.12)+(is('circle')?11:6)*t:high-22*smooth((a-1.215)/.145))-(strip?24*bell((a-.98)/.31):0);
     const low=side?56+8*t*t:is('soulpatch')?6:small?-13+7*t:-13+19*t*t+35*t**5;
     const Y=mix(low,top+.50*sin(t*76)+.67*sin(t*32),v),[x,y,z]=section(a,Y);
     const d=(.28+.72*smooth((1-t)*7))*(1-.51*v*v);
     const rise=(stubble?.75:long?12:side?2:4.8)*d*(1+.13*sin(a*28+v*2))*(1-.56*smooth((y-78)/28));
     const fall=(stubble?.14:long?36:side?1:5.9)*d*(1-t*t)*(1-v)**2;
     const q=smooth((a-1.07)/.24)*smooth((y-58)/24);
     return [s*(x+sin(a)*(rise+.7)),y-fall,z+cos(a)*(rise+.7)+5*q+fall*.19]
    }
    mesh.patch(side?7:30,side?7:14,(t,v)=>[...cheek(t,v),.02+.94*t,.485-.47*v],s<0);
    if(!side&&!is('soulpatch'))mesh.patch(28,4,(t,v)=>{
     const [x,y,z]=cheek(t,0),d=small?12:33;
     return [x*(1-.15*v),y+v*v*(long?44:12)-1.8*sin(v*PI),z-v*d,.02+.94*t,.48-.14*v]
    },s>0);
    if(!stubble&&!side)for(let j=0,N=small?14:33;j<N;j++){
     const t=(j+.5)/N,q=.011*rnd(),w=small?1.7:3.7;
     const K=[[...cheek(t,1),.3,.3],[...cheek(t+q,.78),w*.77,.93],[...cheek(t-q,.43),w,1.4],[...cheek(t,.16),w*.79,1.3],[...cheek(t,0),w*.46,.92]];
     const [x,y,z]=K[4],drop=(long?11:3.6)*rnd();
     K.push([x*.97,y-drop,z-1,.14,.1]);
     lock(K,7,5)
    }
   }
   if(!bare){
    const handle=is('handlebar'),join=!moustache&&!stubble;
    function lip(t,v){
     const x=(handle?46:join?37:35)*t,corner=smooth((t-.65)/.32);
     const low=39.5+2.08*bell((t-.25)/.21)-(join?26:9)*corner+(handle?16*t**7:0);
     const high=51.9-2.4*bell(t/.09)-5.2*t*t-(join?15:7)*corner+(handle?14*t**8:0);
     const y=mix(low,high,v),z=depth(x,y)+1.28+(stubble?.18:2.7)*sin(PI*v)+(handle?11*t**4:0);
     return [s*x,y,z]
    }
    mesh.patch(22,5,(t,v)=>[...lip(t,v),.02+.92*t,.48-.45*v],s<0);
    if(!stubble)for(let i=0;i<11;i++){
     const t=(i+.5)/11;
     lock([[...lip(t*.83,.99),.28,.25],[...lip(t*.91,.68),1.74,.85],[...lip(t,.3),1.87,1],[...lip(t+.04,.02),.21,.13]],5,5)
    }
   }
  }
  if(is('viking'))for(let j=0;j<3;j++){
   const K=Array.from({length:13},(_,i)=>{
    const a=j*T/3+i*.88,d=10-i*.66;
    return [d*sin(a),-36-6*i,86+d*cos(a),d,d*.87]
   });
   lock(K,20,7,1)
  }
  return mesh.finish(atlas(cfg,'beard',stubble?.51:.09))
 }
 return function groom5166(cfg,A,hat,part,surface){
  const c=cfg.c;
  if(c.facial&&c.facial!=='none')part('face/facial',c.facial,whiskers(cfg,A,surface),.036);
  if(c.hair&&c.hair!=='none'&&!cfg.hide.includes('hair')){
   const key=[c.body,c.face,c.hair,c.hairColor,c.skin,hat].join();
   let mesh=cuts.get(key);
   if(!mesh){
    mesh=styleMesh(cfg,A,hat,surface);
    if(cuts.size>35)cuts.delete(cuts.keys().next().value);
    cuts.set(key,mesh)
   }
   part('hair',c.hair,mesh,.097)
  }
 }
})();
