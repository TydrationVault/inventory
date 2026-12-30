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
 // Two bands. A continuous scalp field winds around the head. The lower
 // band is four independent fibre patches, stretched along each guide.
 const maps=new Map(),patterns=new Map(),cuts=new Map();
 function grain(type){
  if(patterns.has(type))return patterns.get(type);
  const w=512,h=256,values=new Float32Array(w*h),rnd=seed(8083),under=type==='shaved'||type==='line',curl=type==='curl',beard=type==='beard';
  const bands=Array.from({length:w},()=>rnd()-.5);
  for(let j=0,k=0;j<h;j++){
   const t=(j%128)/127,lock=j>=128;
   for(let i=0;i<w;i++,k++){
    const x=i/512,a=i%128/128,u=x*T;
    const drift=(curl?2:1)*(sin(t*7+u*3)+1.47*cos(t*5.3-u*5)+.7*sin(t*11+u*4));
    const l=i+drift*(lock?1.04:1.77),v=u+drift*.023;
    // Bilinear sampling along a curved fibre avoids stair-stepped stripes.
    const fibre=k=>{
     const base=Math.floor(k);
     return mix(bands[base&511],bands[(base+1)&511],smooth(k-base))
    };
    const strand=fibre(l)+.42*fibre(2.22*l+2*t)+.44*fibre(.5*l);
    const wave=.09*sin(33*v+4.3*t)+.068*cos(99*v+sin(4*t+u))+.04*sin(18*v);
    const wick=clamp(1.35-1.54*abs(.5-a));
    const flash=bell((t-.396-.1*sin(4*v)-.026*cos(21*v))/.142);
    const bounce=bell((t-.215+.042*cos(v*6))/.071);
    const sheen=.79+.21*smooth(t*6)+.096*bounce+.193*flash-.074*t**5;
    const noise=(rnd()-.5);
    values[k]=!lock&&(under||beard)?(.88+.193*strand+.47*noise+.049*cos(l*2-j*.76)):
     (lock?(.82+.18*wick)*sheen:.784+.12*sin(t*3.5+.21*cos(u*7)))*(1+.77*wave+.264*strand+.043*noise)
   }
  }
  patterns.set(type,values);return values
 }
 function atlas(cfg,type,fade){
  const c=cfg.c,key=[type,c.hairColor,fade,c.skin].join();
  if(maps.has(key))return maps.get(key);
  const rgb=[1,3,5].map(i=>parseInt(c.hairColor.slice(i,i+2),16));
  const image=document.createElement('canvas');image.width=512;image.height=256;
  const g=image.getContext('2d'),map=g.createImageData(512,256),pixels=map.data,rnd=seed();
  const bands=grain(type);
  for(let j=0,k=0;j<256;j++){
   const t=j/127,beard=type==='beard',skin=cfg.skin;
   for(let i=0;i<512;i++,k++){
    const f=bands[k],spec=max(f-.8,0)**1.35;
    const noise=(rnd()-.5)*.071;
    const d=j>=128?0:beard?fade+(.94-fade)*smooth((.281-t+noise)/.278)
      :fade*smooth((t-.32+noise)/.70)+(1-fade)*.69*smooth((t-.84+noise)/.168);
    const edge=1-.065*bell((t-.74)/.22);
    const root=j<128&&!beard&&fade>.3?smooth((t+noise*.41-.827)/.118):0;
    for(let n=0;n<3;n++){
     const col=rgb[n]*(.045+.91*f)+spec*(44-2*n)*(1-rgb[n]/255)+(beard?2.21:5.24)*f;
     pixels[4*k+n]=mix(col*edge,skin[n]*255,clamp(mix(d*(.81+.16*f),1,root)))
    }
    pixels[4*k+3]=255
   }
  }
  g.putImageData(map,0,0);
  if(type==='line'){
   g.strokeStyle='rgb('+cfg.skin.map(x=>Math.round(x*228)).join(',')+')';g.lineWidth=2.33;
   g.beginPath();g.moveTo(163,90);g.bezierCurveTo(142,78,122,76,87,91);g.stroke()
  }
  if(maps.size>=23)maps.delete(maps.keys().next().value);
  maps.set(key,image);return image
 }

 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const norm=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)};
 // Parallel transported, flattened spline bundles. The broad axis turns
 // around the scalp. Weight and taper are independent at each knot.
 function comb(mesh,rnd){
  return function lock(knots,n=12,m=8,shape=0,guide=null){
   // Use length along the curve for UVs. Keep the final rows closer
   // together so tapered ends form a soft radius under directional light.
   const tips=knots.at(-1)[3]<1&&knots.length>=6&&n>=11&&shape===0;
   if(tips)n+=2;
   const extent=[0],path=[];
   for(let j=0;j<=n;j++){
    const t=j/n,p=at(knots,tips?t+.34*t*t*(1-t):t);
    path.push(p);
    if(j){
     const q=path[j-1];
     extent.push(extent[j-1]+hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]))
    }
   }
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
    t=extent[j]/max(.001,extent[n]);
    const a=(u-.5)*T,spiral=shape===1?sin(a*2+t*32+phi):shape===2?sin(a*4+t*29+phi):sin(a*3+phi+t*4);
    const bevel=shape===1?.112:shape===2?.081:.037;
    const width=sin(a)*max(.03,r)*(1+bevel*spiral),thick=cos(a)*max(.03,h)*(1+bevel*1.61*spiral);
    const U=(tile+.04+.92*u+.014*sin(phi+4*t)+(shape===1?.013:0)*sin(t*35))/4;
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
  const part=is('swoop')?-41:is('pixie')?23:is('mullet')?5:loose?-5:-20;
  const burns=['beard','stubble','sideburns','viking','chinstrap','longbeard'].includes(c.facial);
  // Trace the hairline from the glabella to the nuchal ridge. Both profile
  // sides turn around the pinna; cap styles terminate inside its sweatband.
  function line(a){
   a-=T*Math.floor(a/T+.5);
   const q=abs(a);
   return 177+3.8*bell((q-.32)/.23)-17*bell((q-.846)/.236)-54*smooth((q-.807)/.358)
    -(burns?35:faded?21:27)*bell(((q-1.215)/.125)**2)+7*bell((q-1.58)/.25)
    -90*smooth((q-1.77)/.89)+2.97*cos(7*a)*smooth((q-2.21)/.77)+1.14*sin(21*a-.16)+.77*sin(40*a+.3)+f*4
    +(faded?4+7*smooth((q-1.63)/.78):0)
  }
  const depth=hat?(short?2.38:faded?3.63:6.22):short?2.8:tied?4.9:braided?3.5:faded?5:flow?10:twisted?9:8;
  const up=round?24:curl?8:is('quiff','spiky')?8:flow?8:tied?5:0;
  function scalp(a,y,raise=0){
   const [x,_,z]=section(a,y),edge=line(a),root=smooth((y-edge+1)/13);
   const cap=smooth((y-126)/117),band=smooth((y-115)/91),high=smooth((y-140)/19);
   const side=hat||short?depth:faded?depth*(.55+band*1.9):depth;
   const ridges=cos(a*19+5*band)+.56*sin(a*26-4*band)+.48*sin(a*43+4*band);
   const tuft=curl&&!hat?(round?26:7)*band+3.69*sin(a*35+17*cap)*sin(cap*39+2*sin(a*12))*band:0;
   const groove=flow&&!hat?bell((x-part)/8.6)*5.6*smooth((z+52)/92):0;
   const fadeSkin=(faded||short)&&abs(sin(a))<.94&&cos(a)<0;
   const sink=fadeSkin?1.66*smooth((edge+8-y)/8):0;
   const r=max(1.23,(side+tuft+min(side*.122,1)*ridges)*root)+raise-sink;
   const d=sqrt(max(0,1-cap*cap))*(r-(hat?high*max(0,r-2):0));
   const h=y+cap*(hat?0:mix(r+(curl?0:up)-groove,depth+up,smooth((y-220)/23)));
   return [x+d*sin(a),h,z+d*cos(a)]
  }
  mesh.patch(134,22,(u,v)=>{
   const a=(u-.5)*T,edge=line(a),y=mix(edge,hat?195:244,sin(v*PI*.5));
   const [x,h,z]=scalp(a,y);
   const rear=smooth((abs(a)-1.74)/.79);
   const lift=smooth((y-edge+1)/(hat?65:83));
   const taper=smooth((y-93+30*rear)/(hat?76:125));
   const base=burns?.317*bell((abs(a)-1.18)/.15):0;
   const k=faded?clamp(.47*lift+.53*taper+base):v;
   return [v===1&&!hat?0:x,h,v===1&&!hat?-10:z,.012+u*.976+.028*sin(a*2)*sin(v*PI),.489-.479*k]
  },false,true);
  // Wispy broken perimeter in front of the ear and around the nape. Keep
  // all fibres anchored so the shape remains compact at profile angles.
  if(!short&&!braided&&!faded)for(let j=0;j<142;j++){
    const a=T*(j+rnd()*.84)/142-PI,q=abs(a),edge=line(a);
    if(edge>146&&hat||edge>111&&q>1.3)continue;
    const vibrato=rnd()*.48,drop=.25+rnd()*2.7;
    const K=[];
    for(let i=0;i<=4;i++){
      const t=i/4,h=edge+mix(18,-drop,t);
      const b=a+sin(a)*(.035+.089*vibrato)*t+.0037*sin(t*7+j);
      const p=scalp(b,h,mix(.1,-.61,t));
      K.push([...p,(1-t)*.78+.05,(1-t)*.65+.047])
    }
    lock(K,4,3)
  }

  // A soft part curves from the front hairline toward the crown. Sweep
  // overlapping locks across the temporal plane and under the next row.
  if(flow&&!hat){
   const pixie=is('pixie'),mullet=is('mullet');
   for(const s of [-1,1]){
    const wide=part*s<0;
    for(let j=0;j<16;j++){
     const t=(j+rnd()*.38)/16.13,p=sin(t*PI),z=87-159*t,y=179+59*sin(t*PI*.83)-6*t;
     const lift=wide?8:3,drop=is('swoop')&&wide?19:pixie?6:wide?4:2;
     const lag=rnd()*5,front=bell(t/.32),w=9.3+5*p;
     const sx=part*(1-t*.36)+s*(.91+2*rnd())+1.52*sin(t*6);
     const K=[
      [sx,y-2,z-10,3,1.5],
      [sx+s*(10+5*t),y+15+lift+3*p,z+6+4*front,w*.8,7],
      [sx*.58+s*(39-3*t),y+12+lift-7*t-drop*front,z+7+4*front+lag,w+4,8.34],
      [s*(66-30*t),168+55*p+23*t-drop*front,73-159*t-5*p,w+3,10],
      [s*(81-37*t),142+47*p+37*t,47-154*t-4*p,w+2,9],
      [s*(85-54*t),121+41*p+37*t+lag,7-110*t-17*p,w*.94,8],
      [s*(76-45*t),116+40*t+lag,-24-90*t-8*p,w*.76,4],
      [s*(70-42*t),113+33*t+lag,-53-48*t-11*p,.068,.068]
     ];
     for(const [id,k] of K.entries()){
      const crown=sin(PI*id/(K.length-1)),phase=t*18+id*1.14;
      k[1]+=crown*(2.86*sin(phase)+2.09*cos(.81*phase+j));
      k[0]+=crown*2.49*cos(phase);
      k[2]+=crown*(2.18*sin(phase+.53)+.82*sin(phase*1.8));
     }
     if(pixie||mullet)for(const k of K){k[0]*=.964;k[3]*=.895;k[4]*=.88}
     lock(K,18,7);
     if(j<8)for(let h=0;h<2;h++){
      const lug=K.map(([x,y,z,w,d],i)=>{
       const mag=clamp((i+.2)/4),near=1-smooth((i-3)/4);
       return [x+s*((7.69+h)*mag+1.87*sin(t*14+i*1.4)),y+(7.9+2*h)*(1-mag*.68)+1.04*cos(2*i+j),
        z+(6.6+h)*near-2*mag,(.62+.33*h)*near+.08,.48*near+.08]
      });
      lock(lug,16,3)
     }
    }
    for(let j=0;j<7;j++){
     const q=is('swoop')&&wide?12:0,i=j*.52;
     const K=[[s*(42+i*4),184+3*i,68,1,1],[s*(61+i*3),164-q+3*i,75-i*8,5.9,4],
      [s*(76+i*4),142-q+4*i,56-i*6,5,3.31],[s*(82+i*2),124-q+2*i,32-i*5,3,2],
      [s*(77+i*2),111-q+4*i,20-i*3,.76,.49],[s*78,112-q+3*i,18-i*3,.1,.1]];
     if(j===0)for(const k of K){k[3]*=.48;k[4]*=.62}
     lock(K,13,6)
    }
   }
  }
  // Follow the occipital profile down to the nape, diffusing the tips
  // against the skin. Long styles continue as a loose curtain of strands.
  // Each loose bundle has a rounded core and two finer, independently
  // curved ribbons. Curl the ends back into the silhouette at unequal lengths.
  function layered(knots,n,side,section,back){
   const last=knots.length-1,bob=kind==='bob',wave=kind==='wavy';
   const curl=bob?7:wave?10:6,phase=section*2.39;
   const guide=knots.map(([x,y,z,w,h],i)=>{
    const t=i/last,u=smooth((t-.59)/.41),v=smooth((t-.86)/.14),bend=sin(phase+t*6);
    const amount=back?.61:1;
    const rise=(bob?6.5:12.5)*(.52+.48*cos(phase))*u;
    const r=max(.24,w*(1-.16*u)+(bob?1.16:.82)*v);
    return [x+side*amount*(u*curl*bend-3.4*v),y+rise,z+(back?1:-1)*(v*curl+.37*u*curl*bend),
      r,max(.21,h*(1-.15*u)+.61*v)]
   });
   lock(guide,n,8);
   const count=back?1:2;
   for(let band=0;band<count;band++){
    const sign=band?-1:1;
    const curve=guide.slice(back?3:2).map(([x,y,z,w,h],i,q)=>{
     const t=i/(q.length-1),blossom=smooth(t*3),tip=smooth((t-.66)/.34);
     const roll=sin(phase+sign*3.6*t)+.43*cos(phase*.75+7*t);
     const offset=.48*sign*blossom*w+tip*(4.6*roll+sign*2);
     const lift=(back?-1:1)*(.86*h*blossom+tip*3.25*roll);
     const d=(.23+.095*sin(phase+t*6))*max(w,3.5)*sin(t*PI);
     return [x+(back?1:side)*offset,y-tip*(bob?3:8)*(1+.75*sign*cos(phase)),
      z+lift,.11+d,.085+d*.48]
    });
    lock(curve,bob?10:13,4)
   }
  }
  if(flow||is('emo')||(hat&&!tied&&!short&&!faded&&!twisted&&!curl&&!braided)){
   const long=loose||is('mullet'),bob=is('bob'),wave=is('wavy'),mullet=is('mullet');
   const start=mullet?2.06:loose?1.58:1.816,count=long?34:26;
   for(let i=0;i<count;i++){
    const a=start+(T-start*2)*(i+.5)/count+.031*(rnd()-.5),s=sin(a),side=abs(s);
    const y0=hat?163:222+rnd()*12,shift=2*rnd()-1;
    const y1=long?(bob?-15:mullet?-68:-182)+(bob?7:13)*shift+side*(bob?9:19):line(a)+(4+rnd()*9);
    if(y0-y1<22)continue;
    const K=[];
    for(let j=0;j<=9;j++){
     const t=j/9,y=mix(y0,y1,t),v=t*PI,k=sin(v);
     const angle=a+.036*sin(v+i*.67)+.045*shift*t+(long?-.15:.087)*s*t;
     const wavelet=(wave?10:2.73)*sin(14*t+i*.31)*k;
     const h=long?max(y,109):y;
     const [X,Y,Z]=scalp(angle,h,1+wavelet+2.73*sin(v)+shift*2.14);
     const f=long?smooth((134-y)/103):0;
     const x=X+f*sin(angle)*(5+wavelet)+.65*shift,z=Z-f*6-max(0,-y)*.51+f*side**7*11;
     const w=(long?14:7.5)*min(.45+4*t,1)*(1-t**3.8);
     K.push([x,Y+y-h,z,max(w,.13),max(.11,w*(long?.59:.47))])
    }
    if(long)layered(K,17,Math.sign(s),i,true);else lock(K,11,6)
   }
   if(loose)for(const s of [-1,1])for(let j=0;j<10;j++){
    const v=j/9,o=wave?1:0,z=61-74*v,dx=6.5*v,y=hat?158:190;
    const q=.6*sin(5*v)+.31*s,lift=6*cos(5*v+s),rndShift=6*(rnd()-.5);
    const K=[[s*66,y,z-12,5,4],[s*(77+dx),154+lift,z-8,10,6],
     [s*(82+dx),132+lift,z+4,10,7],[s*(88+dx),101+lift,z+8,11,7],
     [s*(88+6*o+dx),71+lift,z+6,11,7],[s*(92+9*o+dx),39+lift,z+15,11,7]];
    if(bob)K.push([s*(87+dx),8+14*v,z+22,9,6],[s*(73+dx),-17+13*v+rndShift,z+19,.25,.2]);
    else K.push([s*(92+dx-8*o),-9+lift,z+40,11,7],[s*(93+dx+10*o),-47+lift,z+58,11,7],
     [s*(83+dx-9*o),-93+lift,z+83,10,6],[s*(79+dx+8*o),-125+lift,z+96,7,4],
     [s*(73+dx),-174+v*34+rndShift,z+101,.12,.08]);
    for(const [id,k] of K.entries()){
     const u=id/(K.length-1);
     k[0]+=(o?5:1.66)*sin(u*13+q+.27*j)*smooth(u*4);
     k[2]+=(o?5:1.54)*cos(u*11+q+.54*j)*smooth(u*4)
    }
    layered(K,bob?16:21,s,j,false)
   }
   // Wisps continue from the part to the sides rather than finishing
   // at the temple as a single straight border.
   if(loose&&!hat)for(const s of [-1,1])for(let j=0;j<7;j++){
    const v=j/6,o=wave?1:0;
    const K=[[s*23,200,78,1.1,.94],[s*(53+12*v),191,83-24*v,6,3.8],
      [s*(71+12*v),164+6*v,69-27*v,6,3.61],[s*(78+10*v),132+6*v,61-32*v,5,3.58],
      [s*(81+10*v),107,66-34*v,5,3.5],[s*(85+9*v),73,74-39*v,4,2.7],
      [s*(87+4*v+5*o),42,80-38*v,2.9,1.43],[s*(87+6*v-3*o),15,79-35*v,.12,.09]];
    if(j===0||j===2)for(const k of K){k[3]*=.21;k[4]*=.21}
    lock(K,19,6)
   }
  }

  // Short cuts use the same head sections as longer styles, with the
  // fringe swept forward in layers and tucked into the temporal hairline.
  if(is('short','crop','emo','quiff')&&!hat){
   const emo=is('emo'),quiff=is('quiff'),crop=is('crop');
   for(let j=0;j<3;j++)for(let i=0;i<16;i++){
    const t=2*(i+.62*rnd()+.21)/16-1,v=abs(t),u=j*.5;
    const bend=emo?28:quiff?29:crop?9:19;
    const drop=emo?43:quiff?-10:crop?24:1;
    const x=64*t,r=sqrt(1-.64*t*t),wave=3.19*sin(t*7.1+.31*j)+1.18*cos(t*13.7);
    const shift=sin((t-.34)*2.5),tilt=rnd()*7-3.4;
    const brushed=!crop&&!emo;
    const tip=brushed?182+.8*wave+tilt*.28-10*v*v+2*shift:
      183+wave+tilt-drop*bell((t-.11)/.86)-20*v*v+shift;
    const w=8.6+3.8*rnd(),lift=(1-v*v)*(quiff?19:6.5);
    const X=x+bend*(1-v*v)+2.3*sin(4*t);
    const K=[
      [x*.73-bend*.71,216-22*v,-76-21*u,w*.33,3.6],
      [x*.83-bend*.62,239-24*v,-35-44*u,w*.892,9],
      [x*.89-bend*.49,247-26*v+lift*.36-5*u+wave,12-58*u,w*1.32,10],
      [x*.96-bend*.37,237-25*v+lift+8*u+wave,55*r-48*u,w*1.27,11],
      [x-bend*.12,214-19*v+lift+15*u+wave,89*r-38*u,w,10],
      [x+.42*(X-x),tip+20+24*u,109*r-39*u,w*.78,7.44],
      [X,tip+6.8+25*u,102*r-21*u,w*.85,3.4],
      [X+.12*bend,tip+19*u,95*r-22*u,w*.28,.85],
      [X+.26*bend,tip-1+16*u,90*r-24*u,.09,.09]
    ];
    // At the edge turn around the temple, keeping the bulk above the
    // fade. A lower row of swept strands breaks up the fringe line.
    const bank=smooth((v-.48)/.52);
    for(let l=1;l<=6;l++){
     const a=K[l];a[1]-=bank*(l===6?2.43:7.14);
     a[0]*=1+.064*bank;
    }
    if(brushed){
     K[5][0]=x+.43*(X-x);K[5][1]+=3.41;K[5][3]*=1.14;
     K[6][0]=x+.79*(X-x);K[6][1]-=3.1;K[6][3]*=1.43;K[6][4]*=1.87;
     K[7][0]=X+.13*bend;K[7][3]*=3.14;K[7][4]*=4.84;
     K[8][1]+=5;
    }
    for(let k=5;k<=8;k++){
     const [x,y,z]=K[k],target=A.depth(x,y)+(brushed?[11,3,-6,-14]:[14,7.7,1.2,-1.4])[k-5];
     K[k][2]=mix(z,target,(1-u)*(k>=6?1:.87))
    }
    lock(K,18,7);
    if(j===0){
     for(let k=0;k<2;k++){
      const loose=K.slice(3).map(([x,y,z,w,d],idx)=>{
       const a=idx/5,h=sin(a*PI);
       return [x+(-3.92+6.71*k)*h+3.2*idx/5,y+4.9*h+1.13*cos(i+k+idx),
        z+d*.93+1.29*h,.19+.63*h,.064+.49*h]
      });
      lock(loose,11,4)
     }
    }
   }
   if(!emo&&!crop)for(const s of [-1,1]){
    for(let i=0;i<13;i++){
     const t=(i+.31*rnd())/13,angle=s*(.723+.65*t);
     const y1=max(149,line(angle)+1);
     const K=[];
     for(let j=0;j<=6;j++){
      const u=j/6,k=sin(u*PI),a=angle-.334*(1-u)*s;
      const [x,y,z]=scalp(a,mix(214,y1,u),3.62*k-4.1*u**4);
      const w=1.68+4.48*k;
      K.push([x,y,z,w*(1-u**5)+.06,.058+(1.1+1.54*k)*(1-u**4)])
     }
     lock(K,10,5)
    }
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
   // Independent ropes coil from the scalp toward the nape. A cap
   // gathers the front rows behind the ears and away from the eyes.
   const twist=is('twists'),N=twist?44:36,arc=hat?1.24:.056;
   for(let i=0;i<N;i++){
    const a=arc+(i+.46+.23*rnd())*(T-arc*2)/N,s=sin(a),d=cos(a);
    const front=smooth((d-.26)/.5),side=abs(s),phase=i*1.0483;
    const width=(twist?6.15:8.9)*(.84+.22*rnd());
    const y0=hat?157:204+30*rnd();
    const nape=twist?42+11*side+25*rnd():-11+12*side+34*rnd();
    const y1=mix(nape,141+17*rnd(),front)+(hat?24*side**4:0);
    const K=[];
    for(let j=0;j<=11;j++){
     const t=j/11,fall=smooth((t-.04)/.41);
     const y=mix(y0,y1,t),q=twist?sin(9*t+phase)*.086:sin(5*t+phase)*.059;
     const b=a+q*fall+s*fall*((hat?.39:.084)+.062*t)+.038*cos(10*t+2*i);
     const root=max(y,front>0?142:113);
     const [X,H,Z]=scalp(b,root,(hat?-6:0)+(hat?10:5.48)*fall-8.2*(twist?1:.46)*t**4);
     const turn=sin((twist?15:8)*t+phase);
     const w=width*(.59+.41*smooth(t*5))*(1-.22*t-.36*t**7);
     const R=twist?5.8:3.9;
     const x=X+turn*R*sin(b)*fall;
     const z=Z+(3*turn+7*front)*fall;
     K.push([x,H+y-root,z,w,w*.92])
    }
    const [x,y,z,w]=K[K.length-1];
    K.push([x,y-.78*w,z,.24,.21]);
    lock(K,twist?19:16,7,1)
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
    const X=s*(twirl?56:69),Y=hat?104:is('topknot')?246:is('manbun')?193:twirl?222:braid?130:184;
    const Z=hat?(pair?-68:-109):twirl?is('topknot')?-19:is('manbun')?-94:pair?-52:-74:pair?-83:-109;
    if(twirl){
     const r=is('topknot')?26:pair?32:39;
     // Gather into the centre of the bun. Short back sections sit low
     // under fitted caps so they never emerge through the crown.
     lock([[X*.45,min(Y-21,216),Z*.64,12,12],[X*.81,Y-15,Z*.85,r*.74,r*.56],
           [X,Y,Z,r*.64,r*.67]],8,7);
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
       return [X+s*(14*sin(t*PI)+17*t)+q*sin(a),Y-i*11,Z-65*sin(t*1.74)+q*cos(a),w,w*.82]
      });
      K.unshift([s*44,Y+14,-47,14,12],[s*55,Y+8,-65,17,14]);
      lock(K,38,6,1)
     }
    }else{
     for(let j=0;j<12;j++){
      const a=T*j/12,mag=pony?39:29;
      const u=mag*sin(a),v=mag*cos(a),w=mag*.43;
      layered([[X*.56,Y-4,Z+44,6,4],[X+.18*u,Y+3,Z,10,8],[X+.67*u,Y+15,Z-37+v*.52,w,w*.89],
       [X*1.17+.92*u,Y-16,Z-69+v*.72,w*1.12,w],[X*1.25+u,Y-86,Z-91+v,w,w*.84],
       [X*1.15+u*.77+5,Y-161,Z-109+v*.98,w*.81,w*.77],[X*1.08+u*.65-7,Y-229,Z-106+v*.76,w*.55,w*.42],
       [X*1.16+u*.44+7,Y-266-35*rnd(),Z-91+v*.77,.21,.16]],19,Math.sign(u),j,true)
     }
    }
   }
  }

  const type=is('buzzline')?'line':short?'shaved':curl||twisted?'curl':'wave';
  const cut=mesh.finish(atlas(cfg,type,faded?.84:short?.40:0));
  // Use the existing motion channel for tip sway. Head-bound vertices
  // stay planted. No per-frame CPU vertex updates or extra draw calls.
  if(loose||is('mullet','ponytail','braids','pigtails','locs','twists')){
   const p=cut.pos,weights=new Float32Array(p.length/3*4);
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const w=smooth((.087-p[i+1])/(is('bob')?.12:.257));
    if(w>0){weights[j]=3;weights[j+1]=w*(is('bob')?.0023:.0065)*(.78+.22*cos(p[i]*71))}
   }
   cut.motion516=weights
  }
  return cut
 }
 // Tapered facial hair follows the cheek, upper lip and underside of the
 // actual jaw. Outer fibres lean along the growth direction toward the chin.
 function whiskers(cfg,A,surface){
  const kind=cfg.c.facial,mesh=surface(),{section,depth,f}=A,rnd=seed(987),lock=comb(mesh,rnd);
  const is=(...ids)=>ids.includes(kind),stubble=is('stubble'),long=is('longbeard','viking');
  const tuft=is('soulpatch'),small=is('goatee','circle')||tuft,strip=is('chinstrap'),side=is('sideburns');
  const moustache=is('mustache','handlebar'),bare=is('goatee','soulpatch','chinstrap','sideburns');
  // The sampled radius is in rest pose. Match the face sculpt's
  // width morph before adding the offset for the length of the beard.
  const [jaw,cheekbone]=({square:[6.5,1.5],heart:[-4.9,1.9],round:[4,4.6],long:[-3,-3]})[cfg.c.face]||[0,0];
  for(const s of [-1,1]){
   if(!moustache){
    const span=side?.315:tuft?.18:small?(is('circle')?.633:.49):1.32;
    function cheek(t,v){
     const a=side?1.01+span*t:span*t;
     const top=side?105:small?19-7*bell((a-.26)/.146)+(is('circle')?12:1)*t**2:
      20.5-6.2*bell((a-.175)/.106)+32*smooth((a-.126)/.39)+7*bell((a-.323)/.119)
       +59*smooth((a-.81)/.29)-14*smooth((a-1.226)/.13)-(strip?24*bell((a-.898)/.3)+5:0);
     const low=side?53+7*t:tuft?7:-7.19+4.9*f+15*a*a+31*(a/1.32)**5+4.2*smooth((a-1.26)/.068);
     const scale=smooth((1-t)*10)*(side?smooth(8*t):1);
     const y=mix(low,top+.87*sin(t*76)+.61*sin(t*32+3*s*t),v);
     const [rest,_,z]=section(a,y),near=smooth((z+18)/63);
     const x=rest+near*rest/60*(jaw*bell((y-23)/31)+cheekbone*bell((y-69)/33));
     const d=scale*(1-.926*smooth((v-.5)/.5));
     const comb=1+.103*sin(a*36+3.1*v)+.051*sin(a*56-7.13*v);
     const rise=.69+(stubble?.41:long?11:side?2.1:3.84)*d*comb*(1-.66*smooth((y-56)/38));
     const offset=(stubble?.5:long?31:side?.18:4.6)*(1-smooth(a/1.25))*(1-v)**2*comb;
     const base=tuft||side?0:(3.8+3*smooth((a-.3)/.5))*(1-v)**2*(1-t**2);
     return [s*(x+sin(a)*rise),y-offset-base,z+cos(a)*rise+.13*offset]
    }
    const width=side?13:small?22:48;
    mesh.patch(width,17,(t,v)=>[...cheek(t,v),.02+.954*t,(.488-.477*v)*(.073+.927*smooth((1-t)*17))],s<0);
    if(!side&&!tuft)mesh.patch(width,5,(t,v)=>{
     const [x,y,z]=cheek(t,0),dist=small?19:35-19*t;
     return [x*(1-.19*v),y+v*v*(long?46:13)-1.56*sin(v*PI),z-v*dist,.02+.954*t,.473-.106*v]
    },s>0);
    if(!stubble){
     const n=tuft?8:side?19:small?30:73;
     for(let j=0;j<n;j++){
      const t=(j+.5)/n,q=side?.024:.012,v=(.79+.18*rnd()),r=(long?1.58:.82)*(.49+.68*rnd());
      const end=long?.028*rnd():rnd()*.21;
      const K=[];
      for(let l=0;l<=4;l++){
       const u=l/4,b=t-q*u+q*.36*sin(5*u+j),d=sin(PI*u)**.65;
       const [x,y,z]=cheek(clamp(b),mix(v,end,u));
       const th=.049+r*d;
       K.push([x,y,z,th,th*.72])
      }
      lock(K,long?9:6,4)
     }
    }
   }
   if(!bare){
    const handle=is('handlebar'),join=!moustache;
    function lip(t,v){
     const x=(handle?47:join?37:34)*t;
     const corner=smooth((t-.57)/.4),peak=bell((t-.28)/.24),bend=handle?15*t**6:0;
     const lower=39.7+1.8*peak-(join?26:10)*corner+bend;
     const upper=52-3.53*bell(t/.12)-6*t*t-(join?11:9)*corner+bend;
     const y=mix(lower,upper,v),h=smooth(t*9)*(1-t**6);
     const z=depth(x,y)+.82+(stubble?.36:3.5)*sin(PI*v)*h+(handle?14*t**4:0);
     return [s*x,y,z]
    }
    mesh.patch(27,7,(t,v)=>[...lip(t,v),.02+.93*t,.469-.45*v],s<0);
    if(!stubble)for(let i=0;i<29;i++){
     const t=(i+.23+rnd()*.51)/29,w=.48+.73*rnd();
     lock([[...lip(t*.85,.96),.16,.14],[...lip(t*.906,.68),w*.72,.46],[...lip(t,.31),w,.6],
       [...lip(min(1,t+.042),.022),.08,.06]],5,4)
    }
   }
  }
  if(is('viking'))for(let j=0;j<3;j++){
   const K=Array.from({length:13},(_,i)=>{
    const a=j*T/3+i*.88,d=10-i*.66;
    return [d*sin(a),-32-6*i,88+d*cos(a),d,d*.87]
   });
   lock(K,20,7,1)
  }
  return mesh.finish(atlas(cfg,'beard',stubble?.56:.123))
 }

 // Headwear preserves its own designer offsets and mirrors. Move only the
 // hard shell, leaving the original slot and attachments fully editable.
 function fit(p,c,hat){
  if(!p.e||p.A?.skin||p.e.bone!=='Head')return;
  if(p.slot==='glasses'){
   const size=p.e.size??1,f=c.body==='fem'?1:c.body==='neutral'?.5:0;
   const sports=/\/(ski|visor|sport)$/.test(p.k);
   const scale=[sports?.786:.769,sports?.835:.735,.912];
   const pos=p.A.pos.slice();
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2];
    const arm=smooth((abs(x)-.069)/.034)*smooth((.081-z)/.088);
    const hinge=smooth((abs(x)-.07)/.028)*smooth((.109-z)/.038);
    pos[i]=x*(1+.037*hinge-.052*arm);
    pos[i+1]=.101+(y-.101)*scale[1]+.0015+.006*arm;
    pos[i+2]=z+(f*.004+.002)*smooth(z/.105)-.008*arm
   }
   p.A={...p.A,pos};
   p.e={...p.e,size:scale.map((x,i)=>(i===1?1:x)*(Array.isArray(size)?size[i]:size))};
   return
  }
  const short=['none','buzz','buzzline','fade'].includes(c.hair),cap=/\/(trucker|cap|snapback|backcap)$/.test(p.k);
  const k=hat?[short?.703:.739,cap?.966:1,(short?.874:.898)-(c.body==="fem"?.029:0)]:[.945,1,.96],size=p.e.size??1,xyz=p.e.pos||[0,0,0];
  const headset=/(headset)$/.test(p.k),band=/(headband|catears)$/.test(p.k);
  if(headset||band){k[0]=headset?.807:.779;k[2]=.944}
  p.e={...p.e,size:k.map((x,i)=>x*(Array.isArray(size)?size[i]:size)),pos:[xyz[0],xyz[1]+(cap?.002:0),xyz[2]+(headset?-.014:c.body==="fem"?.003:-.003)]}
 }
 function pigment(cfg,A,g){
  const c=cfg.c,kind=c.brows,f=A.f||0,random=seed(72917);
  const hex=[1,3,5].map(i=>parseInt(c.hairColor.slice(i,i+2),16));
  const hair=hex.map((a,j)=>min(224,(f?.54:.74)*a+[21,14,12][j]*(1-a/255)));
  const css=(rgb,v)=>"rgb("+rgb.map(x=>Math.round(clamp(x*v,0,255))).join(",")+")";
  g.save();g.lineCap='round';
  const density=(kind==='thick'?1.37:kind==='thin'?.58:1)*(.44+1.12*clamp((c.browThickness??50)/100));
  for(const s of [-1,1]){
   const curve=(t,h)=>{
    const x=11.35+47.3*t,arch=kind==='straight'?1.72:kind==='arched'?8:4.6+1.95*f;
    const angle=kind==='angry'?-6.92:kind==='raised'?7:0;
    const y=125.27-1.24*f+arch*sin(PI*t*.88)-5.2*t**4+angle*(1-t)+.55*s;
    const width=(7.71-1.75*f)*density*(1-t**2.6)*(.64+.36*smooth(t*7));
    return [s*x,y+width*h]
   };
   for(let j=0;j<13;j++){
    g.beginPath();
    for(let i=0;i<=24;i++)g.lineTo(...curve(.054+.927*i/24,j/12-.44));
    g.globalAlpha=.068;g.lineWidth=1.73;g.strokeStyle=css(hair,.8);g.stroke()
   }
   for(let j=0;j<330;j++){
    const a=random()*.954,h=random()-.62,v=.038+random()*(.064+a*.115);
    const shift=(.73-.92*a)+.25*(random()-.5);
    const p=curve(a,h),r=curve(min(1,a+v),h+shift*.84),q=curve(min(1,a+v*.59),h+shift*.64+.11);
    g.beginPath();g.moveTo(...p);g.quadraticCurveTo(...q,...r);
    g.globalAlpha=(.41+.43*random())*(.27+.73*smooth(a*15));g.lineWidth=.17+.33*random();
    g.strokeStyle=css(hair,.57+.8*random());g.stroke()
   }
  }
  g.restore()
 }

 function groom5166(cfg,A,hat,part,surface){
  const c=cfg.c;
  if(c.facial&&c.facial!=='none'){
   const m=whiskers(cfg,A,surface);if(m?.pos?.length)part('face/facial',c.facial,m,.016)
  }
  if(c.hair&&c.hair!=='none'&&!cfg.hide.includes('hair')){
   const key=[c.body,c.face,c.hair,c.hairColor,c.skin,c.facial,c.mouth,c.hat,hat].join();
   let mesh=cuts.get(key);
   if(!mesh){
    mesh=styleMesh(cfg,A,hat,surface);
    if(cuts.size>35)cuts.delete(cuts.keys().next().value);
    cuts.set(key,mesh)
   }
   part('hair',c.hair,mesh,.097)
  }
 }
 groom5166.fit=fit;groom5166.pigment=pigment;return groom5166
})();
