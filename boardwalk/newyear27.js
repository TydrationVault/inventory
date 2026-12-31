// New Year's Eve 2026. A one-minute hologram countdown over the ocean and a
// one-minute firework show, at midnight Eastern, Central and Pacific.
// Everything is a pure function of the shared room clock: every player sees
// the same number and the same shell at the same moment, late arrivals join in
// the middle, and nothing is sent to or asked of the server.
// Loaded by newyear27-gate.js for a few minutes around each show only.
import * as T from './three.js?v=18a1fb25';
const {PI,sin,cos,min,max,floor,sqrt,pow}=Math;
export const COUNT=60,SHOW=60,TAIL=9;
const RISE=Math.tan(11.3*PI/180),WATER=-.42,ANCHOR={x:0,y:66,z:300};
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=u=>(u=clamp(u),u*u*(3-2*u));

// ---------------------------------------------------------------- the show
// Palettes are linear light and run hot: the additive core burns to white and
// the falling edge keeps the colour, as burning metal salts do.
const hue={gold:[1,.62,.17],amber:[1,.42,.08],silver:[.86,.93,1],red:[1,.11,.07],green:[.16,1,.28],
 blue:[.15,.36,1],violet:[.62,.2,1],aqua:[.1,.86,1],pink:[1,.24,.56],lemon:[1,.9,.28],white:[1,.96,.88]};
function random(seed){let s=seed>>>0;return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// kind: peony, mum (long trails), willow, ring, palm, glitter, two (colour change)
export function shells(){
 const r=random(20270101),out=[],pick=a=>a[floor(r()*a.length)];
 const add=(t,x,z,y,R,kind,a,b=a,extra={})=>out.push({t,x:x*1.12,z,y:y-1,r:R*1.3,kind,a,b,crackle:kind==='glitter',whistle:false,...extra});
 // Midnight: the whole horizon at once.
 for(let i=0;i<9;i++){const x=-184+46*i;add(.12+.035*Math.abs(i-4),x,236+18*(i%2),82+13*(i%3),i%2?46:56,i%2?'peony':'mum',i%2?pick(['red','blue','green','violet']):'gold','white')}
 for(let i=0;i<6;i++)add(1.55+.12*i,-150+60*i,215,58+8*(i%2),34,'glitter','silver','gold');
 // Verse: conversation from side to side.
 const pairs=[['red','gold'],['aqua','violet'],['green','lemon'],['pink','white'],['blue','silver'],['amber','gold']];
 for(let i=0;i<22;i++){
  const t=3.4+i*.56,[a,b]=pairs[i%6],side=i%2?1:-1;
  add(t,side*(60+r()*105),210+r()*62,66+r()*34,36+r()*16,pick(['two','peony','mum','ring']),a,b,{whistle:i%3===0});
  add(t+.3,-side*(18+r()*70),226+r()*50,52+r()*24,24+r()*9,pick(['peony','glitter','ring']),b,a)
 }
 // Chorus: palms and rings marching along the horizon and back.
 for(let i=0;i<9;i++){add(16+i*.42,-176+44*i,246,74+9*sin(i*1.7),42,'palm','gold','amber');add(20.2+i*.42,176-44*i,228,60+9*cos(i*1.3),33,'ring',pairs[i%6][0],pairs[i%6][1])}
 for(let i=0;i<24;i++)add(24.2+i*.31,-170+340*r(),205+75*r(),58+44*r(),30+r()*22,pick(['two','mum','peony','glitter']),...pick(pairs),{whistle:i%4===1});
 // Keep colour behind the marches so the sky never empties.
 for(let i=0;i<34;i++)add(15.6+i*.47,-185+370*((i*.382+.2)%1),236+40*r(),46+44*r(),26+r()*16,pick(['peony','two','mum','peony']),...pick(pairs));
 // The key lifts: a slow gold curtain with colour inside it.
 for(let i=0;i<7;i++)add(32+.05*i,-168+56*i,252,96+6*(i%2),60,'willow','gold','amber');
 for(let i=0;i<24;i++)add(33.2+i*.38,-140+280*r(),210+40*r(),52+34*r(),28+r()*16,pick(['peony','two','ring']),...pick(pairs));
 for(let i=0;i<8;i++){const x=-175+50*i;add(42.6+.33*i,x,240,72,40,'two',pairs[i%6][0],pairs[i%6][1]);add(45.6+.3*i,-x,222,56,32,'glitter','silver','lemon')}
 // Finale: twelve seconds with no gaps, then the last gold crown.
 for(let i=0;i<72;i++)add(47.6+i*.146,-196+392*((i*.618+.13)%1),205+90*r(),54+52*r(),34+r()*24,pick(['peony','mum','two','two','glitter','ring']),...pick(pairs));
 for(let i=0;i<9;i++)add(58.35+.06*Math.abs(i-4),-192+48*i,248,104+8*(i%2),68,'willow','gold','lemon');
 for(let i=0;i<5;i++)add(58.9,-120+60*i,216,70,50,'mum','white','silver');
 return out.sort((a,b)=>a.t-b.t)
}
const vertex=`
attribute vec3 burst;attribute vec4 clock;attribute vec3 tint,fade;attribute vec4 trait;
uniform float now,pixels,wake;
varying vec3 vColor;varying float vHot;
void main(){
 // clock: burst time, life, delay along its trail, rise time. trait: drag, gravity, sparkle, size.
 float t=now-clock.x-clock.z,life=clock.y,show=0.,size=trait.w;vec3 p=position,c=tint;
 vHot=0.;
 if(clock.w>0.){
  // A shell climbing from its barge with a short burning tail.
  float u=(now-(clock.x-clock.w)-clock.z)/clock.w;
  if(u>0.&&u<1.){float k=1.-pow(1.-u,1.9);p=mix(vec3(position.x-burst.x*9.,${WATER.toFixed(2)},position.z),position,k);p.x+=sin(u*21.+burst.y*40.)*.35;show=(1.-u*.55)*exp(-clock.z*7.);vHot=.35;c=mix(vec3(1.,.7,.35),vec3(1.,.42,.1),clock.z*2.);}
 }else if(t>0.&&t<life&&now>clock.x){
  float k=trait.x,g=trait.y,q=1.-exp(-k*t);
  p+=burst*q/k;p.y-=g*(t/k-q/(k*k));p.x+=t*t*.55;
  float a=t/life;
  c=mix(tint,fade,smoothstep(.30,.52,a));
  show=pow(1.-a,1.35)*(clock.z>0.?exp(-clock.z*2.1)*.62:1.);
  float flick=fract(sin(dot(vec2(floor(now*19.),burst.x*13.7+burst.y*7.1),vec2(12.99,78.23)))*43758.5);
  show*=mix(1.,step(.58,flick)*(1.6+a),trait.z*smoothstep(.22,.4,a));
  vHot=exp(-t*5.)*.9;
  if(p.y<${WATER.toFixed(2)})show=0.;
 }
 vec4 mv=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float s=size*pixels/max(1.,-mv.z);
 // Keep a spark at least a pixel wide and trade the rest for brightness.
 float soft=step(20.,size);
 gl_PointSize=show>.004?clamp(s,2.2,soft>0.?620.:40.):0.;
 vColor=c*show*wake*(soft>0.?1.:min(1.6,.6+s*.32));vHot=soft>0.?-1.:vHot;
 if(show<=.004)gl_Position=vec4(2.,2.,2.,1.);
}`;
const fragment=`
varying vec3 vColor;varying float vHot;
void main(){
 vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;
 if(vHot<0.){float w=1.-sqrt(d);gl_FragColor=vec4(vColor*(w*w*.30+pow(w,7.)*.9),1.);return;}
 float core=exp(-d*9.),glow=exp(-d*2.2)*(1.-d);
 vec3 c=vColor*(glow*.95+core*2.1)+vec3(1.)*core*max(vColor.r,max(vColor.g,vColor.b))*(.10+vHot);
 gl_FragColor=vec4(c,1.);
}`;
function pyrotechnics(list,quality){
 const pos=[],burst=[],clock=[],tint=[],fade=[],trait=[],r=random(77),v=[0,0,0];
 const push=(s,bx,by,bz,delay,life,k,g,spark,size,a,b,rise=0)=>{pos.push(s.x,s.y,s.z);burst.push(bx,by,bz);clock.push(s.t,life,delay,rise);tint.push(...a);fade.push(...b);trait.push(k,g,spark,size)};
 for(const s of list){
  const kind=s.kind,big=clamp((s.r-20)/45),A=hue[s.a],B=hue[s.b];
  // Climb.
  for(let j=0;j<(quality>.7?12:6);j++)push(s,r()-.5,r(),0,j*.035,1,1,0,0,2.1-.1*j,A,A,1.15+.25*big);
  const stars=floor((kind==='ring'?64:kind==='palm'?22:kind==='willow'?120:kind==='mum'?130:kind==='glitter'?230:150)*(.75+.5*big)*(.35+.65*quality));
  const trail=kind==='willow'?floor(12*quality)+3:kind==='palm'?floor(17*quality)+4:kind==='mum'?floor(7*quality)+2:kind==='glitter'?1:floor(3*quality)+2;
  const life=kind==='willow'?5.1:kind==='palm'?3.1:kind==='mum'?2.9:kind==='glitter'?3.0:2.35;
  const k=kind==='willow'?1.15:kind==='palm'?1.5:kind==='mum'?1.9:2.35,g=kind==='willow'?7.4:kind==='palm'?8.6:4.6;
  const tiltA=r()*PI,tiltB=.35+r()*.8,off=r()*2*PI;
  for(let i=0;i<stars;i++){
   if(kind==='ring'){const a=2*PI*i/stars,x=cos(a),y=sin(a);v[0]=x*cos(tiltA)-y*sin(tiltA)*cos(tiltB);v[1]=x*sin(tiltA)+y*cos(tiltA)*cos(tiltB);v[2]=y*sin(tiltB)}
   else{const y=1-2*(i+.5)/stars,a=i*2.399963+off,q=sqrt(1-y*y);v[0]=q*cos(a);v[1]=y;v[2]=q*sin(a);if(kind==='palm'){v[1]=v[1]*.55+.42}}
   const speed=s.r*k*(kind==='ring'?1:kind==='palm'?.8+.25*r():.93+.11*r())*(kind==='two'&&i%3===0?.55:1);
   const a=kind==='two'&&i%3===0?B:A,b=kind==='peony'?A:kind==='two'&&i%3===0?A:B,L=life*(.82+.25*r());
   for(let j=0;j<trail;j++)push(s,v[0]*speed,v[1]*speed,v[2]*speed,j*(kind==='willow'?.07:kind==='palm'?.036:.042),L,k,g,kind==='glitter'?1:kind==='willow'?.55:.12,(kind==='willow'?2.3:kind==='palm'?4.4:kind==='glitter'?2.4:3.0)*(j?1-.55*j/trail:1),a,b)
  }
  // The flash of the bursting charge.
  push(s,0,.01,0,0,.30,2,0,0,s.r*1.9,[1.6,1.5,1.35],[1,.8,.5]);
  // The glow it throws on its own smoke.
  push(s,0,.01,0,0,life*.82,2,2.2,0,s.r*3.3,A.map(v=>v*.62),B.map(v=>v*.4))
 }
 const geo=new T.BufferGeometry();
 for(const [n,a,q] of [['position',pos,3],['burst',burst,3],['clock',clock,4],['tint',tint,3],['fade',fade,3],['trait',trait,4]])geo.setAttribute(n,new T.BufferAttribute(new Float32Array(a),q));
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,60,240),420);
 // Shells are stored in burst order, so only the part that can be alive is drawn.
 const from=[],to=[];let c=0;for(const s of list){from.push(c);while(c<pos.length/3&&clock[4*c]===s.t)c++;to.push(c)}
 return {geo,starts:list.map(s=>s.t),from,to,count:pos.length/3}
}

// The site ships a trimmed three.js. Repeat a small mesh with per-copy values.
function copies(source,n,values){
 const g=new T.BufferGeometry(),v=source.attributes.position.count,I=source.index.array,idx=new Uint16Array(I.length*n);
 for(let i=0;i<n;i++)for(let j=0;j<I.length;j++)idx[i*I.length+j]=I[j]+i*v;
 const lay=(a,q)=>{const out=new Float32Array(n*v*q);for(let i=0;i<n;i++)out.set(a.array,i*v*q);return new T.BufferAttribute(out,q)};
 g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('position',lay(source.attributes.position,3));g.setAttribute('uv',lay(source.attributes.uv,2));
 for(const [name,a,q] of values){const out=new Float32Array(n*v*q);for(let i=0;i<n;i++)for(let j=0;j<v;j++)for(let k=0;k<q;k++)out[(i*v+j)*q+k]=a[i*q+k];g.setAttribute(name,new T.BufferAttribute(out,q))}
 source.dispose();return g
}
// ----------------------------------------------------------- the hologram
function face(){
 const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d');
 const map=new T.CanvasTexture(c);map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;
 let was;
 const text=(s,y,size,weight=800,gap=0,limit=960)=>{
  g.font=`${weight} ${size}px "Arial Narrow","Roboto Condensed",Arial,sans-serif`;if('letterSpacing' in g)g.letterSpacing=gap+'px';
  const w=g.measureText(s).width,k=min(1,limit/w);g.save();g.translate(512,y);g.scale(k,1);g.lineJoin='round';
  // red: the filled letter, green: its bright rim, blue: soft spill.
  g.shadowColor='rgb(0,0,255)';g.shadowBlur=26;g.fillStyle='rgb(150,0,120)';g.fillText(s,0,0);g.shadowBlur=0;
  g.globalCompositeOperation='lighter';g.strokeStyle='rgb(0,255,0)';g.lineWidth=max(2.5,size*.017);g.strokeText(s,0,0);g.restore()
 };
 function draw(key,lines){
  if(was===key)return;was=key;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,1024,640);
  g.textAlign='center';g.textBaseline='alphabetic';for(const l of lines)text(...l);map.needsUpdate=true
 }
 return {map,
  count(n){draw('c'+n,[[n>=60?'1:00':n>9?'0:'+n:String(n),n>9?372:392,n>9?430:470,900,0],['COUNTDOWN TILL',490,92,800,7],["NEW YEAR'S",594,100,900,9]])},
  hail(){draw('hny',[['2027',372,440,900,10],['HAPPY NEW YEAR!',540,142,900,5]])}
 }
}
const holoVertex=`varying vec2 vUv;varying float vDepth;attribute float layer;uniform float now,pop;
void main(){vUv=uv;vDepth=layer;vec3 p=position;p.xy*=1.+layer*.012+pop*.07;p.z+=layer*1.9;
 p.x+=sin(p.y*1.7+now*3.)*.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const holoFragment=`varying vec2 vUv;varying float vDepth;uniform sampler2D map;uniform float now,power,hot,pop,shatter;
float n21(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){
 vec2 u=vUv;float tear=step(.986,n21(vec2(floor(now*11.),floor(u.y*26.))));u.x+=tear*.012*(n21(vec2(floor(now*23.),3.))-.5);
 float split=.0016+.004*pop;
 vec3 a=texture2D(map,u).rgb;float rl=texture2D(map,u+vec2(split,0.)).g,rr=texture2D(map,u-vec2(split,0.)).g;
 float scan=.72+.28*sin((u.y*640.-now*34.)*.98),sweep=exp(-pow((fract(u.y+now*.17)-.5)*16.,2.));
 vec3 cool=vec3(.10,.72,1.),ice=vec3(.72,.97,1.),gold=vec3(1.,.55,.10),cream=vec3(1.,.90,.62);
 vec3 body=mix(cool,gold,hot),edge=mix(ice,cream,hot);
 float back=1.-abs(vDepth)*.34;
 vec3 c=body*(a.r*.62*scan+a.b*.42)+edge*a.g*1.35+vec3(rl*.35,0.,rr*.5)*(1.-hot);
 c*=(1.+.55*sweep+1.5*pop)*back*(abs(vDepth)<.01?1.:.30);
 float grain=n21(floor(u*vec2(220.,138.)));
 c*=step(shatter,grain+.001);
 gl_FragColor=vec4(c*power*(.95+.05*sin(now*47.)),1.);
}`;
const plain=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const additive={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false};

export function newYear27({scene,signal,light=false,phone=false,audio,notice,sky,resumeSky,lamps=[]}){
 const root=new T.Group();root.name="New Year's Eve";scene.add(root);const trash=[],own=x=>(trash.push(x),x);
 const list=shells(),fire=pyrotechnics(list,light?.18:phone?.38:1);
 const uniforms={now:{value:-1},pixels:{value:900},wake:{value:1}};
 const sparks=new T.Points(own(fire.geo),own(new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,...additive})));
 sparks.frustumCulled=true;sparks.renderOrder=30;sparks.visible=false;root.add(sparks);
 // Light on the sea below every burst. One instanced draw, stretched toward shore.
 const where=new Float32Array(list.length*4),shade=new Float32Array(list.length*4);
 list.forEach((s,i)=>{where.set([s.x,s.z-26,s.r*1.75,s.r*3.3],4*i);shade.set([...hue[s.a],s.t],4*i)});
 const pool=own(copies(new T.PlaneGeometry(1,1).rotateX(-PI/2),list.length,[['where',where,4],['shade',shade,4]]));
 const glints=new T.Mesh(pool,own(new T.ShaderMaterial({uniforms,...additive,vertexShader:`attribute vec4 where,shade;uniform float now;varying vec2 vUv;varying vec3 vC;varying vec2 vP;
void main(){float t=now-shade.w;float s=t>0.&&t<3.4?exp(-t*1.25)*min(1.,t*18.):0.;vC=shade.rgb*s;vUv=uv*2.-1.;vec3 p=vec3(where.x+position.x*where.z*2.,${(WATER+.55).toFixed(2)},where.y+position.z*where.w*2.);vP=p.xz;gl_Position=s>.003?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,
  fragmentShader:`uniform float now;varying vec2 vUv,vP;varying vec3 vC;void main(){float d=dot(vUv,vUv);if(d>1.)discard;
 float w=sin(vP.y*1.35+sin(vP.x*.33+now*1.1)*1.7+now*1.9)*.5+.5;w*=sin(vP.x*.47-vP.y*.21-now*1.3)*.35+.65;
 gl_FragColor=vec4(vC*pow(1.-d,2.)*(.10+.62*pow(w,3.)),1.);}`})));
 glints.frustumCulled=false;glints.renderOrder=29;glints.visible=false;root.add(glints);

 // Hologram: seven stacked sheets read as one volume, over a ring of projectors.
 const holo=new T.Group();holo.position.set(ANCHOR.x,ANCHOR.y,ANCHOR.z);holo.visible=false;root.add(holo);
 const sheet=face(),W=132,H=W*.625,layers=light?3:7,depths=[...Array(layers).keys()].map(i=>(i-(layers-1)/2)/((layers-1)/2)),g=own(copies(new T.PlaneGeometry(W,H,1,24),layers,[['layer',depths,1]]));own(sheet.map);
 const hu={map:{value:sheet.map},now:{value:0},power:{value:0},hot:{value:0},pop:{value:0},shatter:{value:0}};
 const panel=new T.Mesh(g,own(new T.ShaderMaterial({uniforms:hu,vertexShader:holoVertex,fragmentShader:holoFragment,side:T.DoubleSide,...additive})));panel.frustumCulled=false;panel.renderOrder=28;holo.add(panel);
 // A second ring keeps time: it closes once around during the minute.
 const du={now:hu.now,power:hu.power,hot:hu.hot,done:{value:0}};
 const dial=new T.Mesh(own(new T.PlaneGeometry(196,196)),own(new T.ShaderMaterial({uniforms:du,side:T.DoubleSide,...additive,vertexShader:plain,fragmentShader:`uniform float now,power,hot,done;varying vec2 vUv;
void main(){vec2 q=vUv*2.-1.;float r=length(q);if(r>1.)discard;float a=fract(atan(q.x,q.y)/6.2831853+1.);
 float ring=smoothstep(.010,.0,abs(r-.93)),tick=step(.90,fract(a*60.+.05))*smoothstep(.022,.0,abs(r-.885)),five=step(.94,fract(a*12.+.03))*smoothstep(.034,.0,abs(r-.876));
 float arc=smoothstep(.017,.004,abs(r-.955))*step(a,done),head=exp(-pow((a-done)*70.,2.))*smoothstep(.05,.0,abs(r-.955));
 float outer=smoothstep(.0035,.0,abs(r-.985))*step(.4,fract(a*90.+now*.05));
 vec3 c=mix(vec3(.10,.66,1.),vec3(1.,.55,.12),hot);
 gl_FragColor=vec4((c*(ring*.32+tick*.55+five*.8+outer*.5)+mix(vec3(.75,.97,1.),vec3(1.,.9,.6),hot)*(arc+head*1.8))*power,1.);}`})));
 dial.scale.setScalar(.8);dial.renderOrder=27;holo.add(dial);
 // Beams rise from the water into the lower edge of the picture.
 const STEM=ANCHOR.y-H*.42,cone=own(new T.CylinderGeometry(58,8,STEM,40,1,true));
 const beams=new T.Mesh(cone,own(new T.ShaderMaterial({uniforms:hu,side:T.DoubleSide,...additive,vertexShader:plain,fragmentShader:`uniform float now,power,hot;varying vec2 vUv;
void main(){float s=pow(.5+.5*sin(vUv.x*150.8+now*.6),5.)*.6+pow(.5+.5*sin(vUv.x*62.8-now*.9),9.);float v=pow(1.-vUv.y,1.5)*smoothstep(0.,.05,vUv.y);
 gl_FragColor=vec4(mix(vec3(.06,.42,.86),vec3(.9,.42,.08),hot)*s*v*.34*power,1.);}`})));
 beams.position.y=-ANCHOR.y+(ANCHOR.y-H*.42)/2+WATER;beams.renderOrder=26;holo.add(beams);
 const spill=new T.Mesh(own(new T.PlaneGeometry(230,300).rotateX(-PI/2)),own(new T.ShaderMaterial({uniforms:hu,...additive,vertexShader:plain,fragmentShader:`uniform float now,power,hot,pop;varying vec2 vUv;
void main(){vec2 q=vUv*2.-1.;float d=dot(q,q);if(d>1.)discard;float w=pow(.5+.5*sin(q.y*190.+sin(q.x*31.+now)*2.1+now*2.),3.);
 gl_FragColor=vec4(mix(vec3(.05,.5,.9),vec3(1.,.5,.1),hot)*pow(1.-d,2.2)*(.07+.42*w)*(1.+pop)*power,1.);}`})));
 spill.position.set(0,-ANCHOR.y+WATER+.5,-70);spill.renderOrder=25;holo.add(spill);

 // Confetti: foil and paper tumbling down around the player for the first
 // minute of the year. Each piece stays put in the world as the camera moves.
 const N=light?1300:phone?1200:2800,cr=random(31),corner=[],seed=[],paint=[],ci=[],foil=[hue.gold,hue.gold,hue.silver,hue.red,hue.blue,hue.pink,hue.aqua,hue.violet,hue.green];
 for(let i=0;i<N;i++){const q=[cr(),cr(),cr(),cr()],c=foil[floor(cr()*foil.length)];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){corner.push(x,y,0);seed.push(...q);paint.push(...c)}ci.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3)}
 const paperG=own(new T.BufferGeometry());paperG.setIndex(ci);for(const [n,a,q] of [['position',corner,3],['seed',seed,4],['paint',paint,3]])paperG.setAttribute(n,new T.BufferAttribute(new Float32Array(a),q));
 const pu={now:{value:-1},eye:{value:new T.Vector3()}};
 const paper=new T.Mesh(paperG,own(new T.ShaderMaterial({uniforms:pu,side:T.DoubleSide,toneMapped:false,fog:false,vertexShader:`attribute vec4 seed;attribute vec3 paint;uniform float now;uniform vec3 eye;varying vec3 vC;
void main(){
 const float SPAN=32.,TALL=17.;float v=1.05+.95*seed.w,turn=TALL/v,t=now+4.-seed.y*turn,k=floor(t/turn),f=t-k*turn,born=now-f;
 float on=step(0.,t)*step(0.,now)*step(born,${(SHOW-9).toFixed(1)});
 float a=now*(2.2+3.5*seed.x)+seed.z*40.,b=now*(1.3+2.6*seed.z)+seed.x*50.;
 vec2 at=vec2(seed.x,seed.z)*SPAN+vec2(k*7.3+sin(now*1.3+seed.w*30.)*.55+now*.35,k*11.9+cos(now*1.1+seed.y*30.)*.55);
 at=mod(at-eye.xz+SPAN*.5,SPAN)-SPAN*.5;
 vec3 c=vec3(eye.x+at.x,eye.y-5.+TALL-f*v+sin(a)*.05,eye.z+at.y);
 float s=on*smoothstep(16.,13.,length(at))*smoothstep(.7,1.5,length(c-eye))*min(1.,now*3.)*min(1.,f*4.+step(k,.5)*now*3.);
 vec3 u=vec3(cos(b),0.,-sin(b)),w=vec3(sin(b)*sin(a),cos(a),cos(b)*sin(a)),n=cross(u,w);
 vec3 p=c+(u*position.x*(.046+.024*seed.w)+w*position.y*(.033+.016*seed.y))*s;
 float shine=pow(abs(dot(n,normalize(vec3(.3,.75,.55)))),14.);
 vC=paint*(.34+.5*abs(n.y)+.25*abs(n.z))+mix(paint,vec3(1.),.6)*shine*1.5;
 gl_Position=s>.01?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(pow(min(vC,vec3(1.)),vec3(.4545)),1.);}`})));
 paper.frustumCulled=false;paper.visible=false;root.add(paper);

 // Every burst also warms the beach: lift the lights the sky already set.
 const flash=new T.Color(),tintNow=new T.Color();let lift=0;
 function glow(t){
  lift=0;flash.setRGB(0,0,0);
  for(let i=0;i<list.length;i++){const s=list[i],d=t-s.t;if(d<0)break;if(d>1.6)continue;const w=(d<.05?d*20:exp1(d*3.1))*(s.r/60),c=hue[s.a];lift+=w;flash.r+=c[0]*w;flash.g+=c[1]*w;flash.b+=c[2]*w}
  if(lift<.01)return;const m=max(flash.r,flash.g,flash.b);flash.multiplyScalar(1/m);lift=min(1.25,lift*.5);
  for(const l of lamps){tintNow.copy(l.color);l.color.lerp(flash,min(.5,lift*.45));l.intensity*=1+lift*(l.isHemisphereLight?.75:.35)}
 }
 const exp1=v=>Math.exp(-v);
 let first=0,last=0,told=0,dead=false,held=false;
 const facing=new T.Vector3();
 // t: seconds since midnight. Negative while counting down.
 function tick(t,cam,height,{inside=false}={}){
  if(dead)return;
  const n=Math.ceil(-t);
  audio?.(t,inside);
  if(t>=-300&&t<-62&&told<1){told=1;notice?.('The New Year’s countdown starts over the ocean in a few minutes. Find a good spot!')}
  if(t>=-61&&t<-20&&told<2){told=2;notice?.('Look out over the ocean! The countdown has started.')}
  // Hold the sky at night, then let the sun come up once the smoke clears.
  // On the way, ease the moon clear of the picture.
  if(t>-180&&t<SHOW+TAIL+4){held=true;sky?.(1620-150*ease((t+180)/112))}
  else if(held&&t<SHOW+TAIL+28)sky?.(1470+329*ease((t-SHOW-TAIL-4)/24));
  else if(held){held=false;resumeSky?.()}
  const on=!inside&&t>-COUNT-2.4&&t<SHOW+TAIL;root.visible=on;if(!on)return;
  uniforms.pixels.value=height*cam.projectionMatrix.elements[5]*.5*1.05;hu.now.value=((t%600)+600)%600;
  // Countdown.
  const showing=t<SHOW+5;holo.visible=showing;
  if(showing){
   // A phone held upright sees a narrow slice of sky. Keep every letter in it.
   // The picture hangs at the same height in everyone's sky, above heads and signs
   // in the ordinary view, whether they stand on the pier or at the back of town.
   const fit=cam.aspect<.85?.82:1,far=max(90,Math.hypot(cam.position.x-ANCHOR.x,cam.position.z-ANCHOR.z)),size=fit*far/306*.95;
   const high=cam.position.y+far*RISE;holo.scale.setScalar(size);holo.position.y=high;
   const stem=(high-WATER)/size-H*.42;beams.scale.y=stem/STEM;beams.position.y=-(high-WATER)/size+stem/2;spill.position.y=(-high+WATER+.5)/size;
   facing.set(cam.position.x,holo.position.y,cam.position.z);if(cam.position.z<ANCHOR.z-30)holo.lookAt(facing);
   beams.rotation.set(0,0,0);
   if(t<0){
    sheet.count(min(COUNT,n));const beat=1-(n+t),hit=t<-COUNT?0:Math.exp(-beat*6.5);
    const boot=clamp((t+COUNT+2.4)/2.2);hu.power.value=boot*(boot<1?.35+.65*Math.abs(sin(boot*31)):1);
    hu.hot.value=ease((t+11)/1.2);hu.pop.value=hit*(n<=10?1:.22);hu.shatter.value=0;du.done.value=clamp((t+COUNT)/COUNT);
    const k=1+(n<=10?.13*hit:0);panel.scale.set(k,k,1);dial.visible=beams.visible=true
   }else{
    sheet.hail();hu.hot.value=1;hu.pop.value=1.6*Math.exp(-t*2.2);du.done.value=1;
    const k=1+.22*Math.exp(-t*2.6);panel.scale.set(k,k,1);
    // Stay on as a soft banner, and break into sparks at the end.
    hu.power.value=(t<4?1:1-.12*ease((t-4)/2))*(1-ease((t-SHOW-3)/2));hu.shatter.value=ease((t-SHOW-1)/3.6);
    dial.visible=t<3.5;beams.visible=true
   }
  }
  paper.visible=t>=0&&t<SHOW+TAIL;pu.now.value=t;pu.eye.value.copy(cam.position);
  // Fireworks. Draw only the shells that can still be burning.
  const show=t>-1.8;sparks.visible=glints.visible=show;
  if(show){
   uniforms.now.value=t;while(last<list.length&&fire.starts[last]-1.6<t)last++;while(first<last&&fire.starts[first]+7.2<t)first++;
   if(last&&first&&fire.starts[first]-1.6>t||last>0&&fire.starts[last-1]-1.6>t){first=last=0;while(last<list.length&&fire.starts[last]-1.6<t)last++}
   const a=first<list.length?fire.from[first]:fire.count,b=last?fire.to[last-1]:0;fire.geo.setDrawRange(a,max(0,b-a));if(t>0)glow(t)
  }
 }
 function dispose(){if(dead)return;dead=true;if(held)resumeSky?.();audio?.(null);root.removeFromParent();for(const x of trash)x.dispose?.()}
 signal?.addEventListener('abort',dispose,{once:true});
 return {tick,dispose,count:fire.count}
}
