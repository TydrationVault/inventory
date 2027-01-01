// Balloon Pop: the carnival shooting gallery on the bay beside the gateway.
// Local Z=0 is the public edge, as at the other fair stands. The street view
// and live play share one set of balloons, rails, wheels and rifles.
import {pierY} from './promenade-layout.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh,InstancedBufferAttribute} from './coast-instances.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {carnivalEntry,themes,striped,marquee,star,button,bow,parcel,penguin,octopus} from './coast-fair.js';
import {COUNT,COLOURS,RAILS,WHEELS,GOLD,BLACK,BOARD,hang,place,railAt,wheelAt} from './pop-sim.js';
const {sin,cos,PI:pi}=Math,tau=2*pi,both=[-1,1];
export const PLANE=-2.02,COUNTER=1.047,GUN_X=-.15,MUZZLE=[0,.043,.955];
export const GRIP=[0,-.052,.292],FORE=[0,-.020,.600];
const brass='metal:#ffbe56',iron='metal:#33404f',steel='metal:#c9d8df',cream='paint:#fff2c9',
 oak='wood:#d98b4f',pine='wood:#f0b471',walnut='wood:#6d3621',navy='paint:#123a55',
 red='paint:#d63a2f',lemon='paint:#ffd23c',orange='paint:#ff6a13',coal='rubber:#1b222c',
 rope='rope:#f3deb6',glass='glow:#ffe2a2',cloth='fabric:#fff5d5';

// Latex: thin at the shoulders, thicker and darker at the neck, a window and
// a bulb row reflected in the gloss. No environment map is needed.
function latex(night,double=false){
 const m=new MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:0,side:double?T.DoubleSide:T.FrontSide});
 m.name='Glossy latex';
 m.onBeforeCompile=s=>{
  s.uniforms.lampPop=night;
  s.vertexShader='attribute float mark;varying float vMark;varying vec3 vLatex;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMark=mark;vLatex=position;');
  s.fragmentShader='uniform float lampPop;varying float vMark;varying vec3 vLatex;\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
  diffuseColor.rgb*=mix(1.,.62,smoothstep(.78,1.24,vLatex.y));
  if(vMark>1.5&&vLatex.z>0.){
   float arm=abs(abs(vLatex.x)-abs(vLatex.y*.9)),wide=fwidth(arm)+.012;
   float mask=(1.-smoothstep(.115-wide,.115+wide,arm))*(1.-smoothstep(.62,.66,length(vLatex.xy)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.92,.88),mask);
  }`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {
   vec3 n=normalize(normal),v=normalize(vViewPosition),r=reflect(-v,n);
   float rim=pow(1.-abs(dot(n,v)),2.4);
   // Light passing through the stretched skin, then the reflections.
   totalEmissiveRadiance+=diffuseColor.rgb*(.09+.30*rim+lampPop*(.34+.35*rim));
   vec2 w=r.xy-vec2(-.40,.62);
   float pane=smoothstep(.19,.11,abs(w.x+.12*w.y))*smoothstep(.17,.10,abs(w.y))*(1.-.75*smoothstep(.022,.008,abs(w.x)));
   float row=smoothstep(.075,.02,abs(r.y-.30-.14*r.x*r.x))*smoothstep(.10,.03,abs(fract(r.x*3.2)-.5))*step(.0,r.z);
   float floorGlow=smoothstep(-.42,-.86,r.y)*.10;
   totalEmissiveRadiance+=vec3(1.,.97,.92)*(pane*(.62-.30*lampPop)+floorGlow)+vec3(1.,.80,.46)*row*(.14+.72*lampPop);
   if(vMark>.5&&vMark<1.5)totalEmissiveRadiance+=vec3(.55,.36,.06)*(rim+.35*smoothstep(.2,.9,r.y));
  }`)
 };
 m.customProgramCacheKey=()=>'pop-latex'+double;
 return m
}
// Unit balloon, neck up. One radius wide, 1.16 tall either way, then the
// tied neck, the knot and the rolled lip.
function balloonShape(n=16,turns=11){
 const rows=[];
 for(let i=0;i<=turns;i++){
  const a=pi*i/(turns*12.4/11),h=-cos(a)*1.16,taper=1-.17*Math.max(0,h)**2;
  rows.push([Math.max(.001,sin(a)*taper),h])
 }
 rows.push(...(n>9?[[.15,1.20],[.075,1.26],[.12,1.31],[.115,1.36],[.06,1.385],[.15,1.47],[.12,1.475]]:[[.09,1.28],[.14,1.47]]));
 const p=[],index=[];
 for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
  const a=i*tau/n;p.push(rows[j][0]*sin(a),rows[j][1],rows[j][0]*cos(a));
  if(i&&j){const k=j*(n+1)+i;index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 g.setIndex(index);g.computeVertexNormals();
 const nn=g.attributes.normal;
 for(let j=0;j<rows.length;j++){ // close the seam
  const a=j*(n+1),b=a+n,x=nn.getX(a)+nn.getX(b),y=nn.getY(a)+nn.getY(b),z=nn.getZ(a)+nn.getZ(b),l=Math.hypot(x,y,z)||1;
  nn.setXYZ(a,x/l,y/l,z/l);nn.setXYZ(b,x/l,y/l,z/l)
 }
 return g
}
// A torn, curling scrap of latex.
function scrapShape(){
 const p=[],index=[],edge=[.35,1,.82,.5];
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const u=(i-1)*edge[j]*(i?1:.8),v=j/1.5-1;p.push(u,v,.42*u*u+.34*v*v);
  if(i&&j){const k=j*3+i;index.push(k-4,k-3,k,k-4,k,k-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 g.setIndex(index);g.computeVertexNormals();return g
}
// Side profile [forward, up] extruded across X with softened edges.
function slab(b,pts,w,m){
 const n=pts.length;let cz=0,cy=0;
 for(const [z,y] of pts){cz+=z/n;cy+=y/n}
 const skin=pts.map(([z,y])=>[cz+(z-cz)*.93,cy+(y-cy)*.80]);
 for(let i=0;i<n;i++){
  const j=(i+1)%n,[z,y]=pts[i],[Z,Y]=pts[j],[a,c]=skin[i],[A,C]=skin[j],e=w*.58;
  b.quad([e,y,z],[e,Y,Z],[-e,Y,Z],[-e,y,z],m);
  b.quad([w,c,a],[w,C,A],[e,Y,Z],[e,y,z],m);b.tri([w,cy,cz],[w,C,A],[w,c,a],m);
  b.quad([-e,y,z],[-e,Y,Z],[-w,C,A],[-w,c,a],m);b.tri([-w,cy,cz],[-w,c,a],[-w,C,A],m)
 }
}
// An invented fairground pump rifle. +Z is the muzzle and the origin is the
// middle of the butt plate. Bright paint, star badge, TOY plate, orange tip.
function rifle(b){
 b.caster(false);
 const wood='wood:#b5562a',dark='wood:#8c3d1d',shell='paint:#1c6f86',lip='paint:#f7e3ae';
 slab(b,[[.012,-.082],[.012,.052],[.10,.057],[.235,.040],[.262,-.012],[.16,-.047]],.021,wood);
 slab(b,[[.215,.041],[.335,.050],[.345,.004],[.300,-.022],[.225,-.028]],.0185,wood);
 slab(b,[[.262,-.012],[.322,-.004],[.306,-.098],[.268,-.112],[.247,-.098]],.0165,dark);
 b.box(0,-.015,.004,.038,.134,.017,coal);for(let i=-3;i<4;i++)b.box(0,-.015+i*.017,-.006,.033,.006,.006,coal);
 slab(b,[[.315,-.012],[.315,.066],[.338,.078],[.520,.078],[.534,.064],[.534,-.008],[.50,-.018]],.0195,shell);
 b.box(0,.030,.424,.0405,.006,.196,lip);b.box(0,.079,.43,.018,.006,.17,iron);
 for(const s of both){
  b.tube(s*.0194,.047,.365,s*.0212,.047,.365,.0135,.0135,brass,12);b.tube(s*.021,.047,.365,s*.0222,.047,.365,.0085,.0085,red,10);
  b.tube(s*.019,.006,.50,s*.0215,.006,.50,.005,.005,steel,7);
  b.sign('TOY',s*.0206,.049,.455,.108,.030,'#f7e3ae','#c2322f',s*pi/2);
  b.sign('6 MM BB',s*.0206,.009,.43,.100,.018,'#1c6f86','#fff2c9',s*pi/2)
 }
 // Guard, trigger, tether ring.
 let last=null;for(let i=0;i<=7;i++){const a=pi*i/7,p=[0,-.014-.040*sin(a),.374-.043*cos(a)];if(last)b.tube(...last,...p,.0042,.0042,brass,5);last=p}
 b.tube(0,-.012,.372,0,-.040,.362,.004,.003,steel,5);b.torus(0,-.034,.522,.012,.003,steel,0,pi/2,0,10);
 // Barrel over magazine tube, sliding fore-end with finger grooves.
 b.tube(0,.043,.52,0,.043,.872,.0128,.0122,iron,12);b.tube(0,.012,.52,0,.012,.80,.0112,.0112,iron,10);
 b.tube(0,.012,.80,0,.012,.818,.0135,.0125,brass,10);b.box(0,.028,.79,.020,.052,.018,brass);
 slab(b,[[.555,-.020],[.548,.026],[.568,.033],[.724,.031],[.735,.022],[.728,-.017],[.70,-.024],[.58,-.026]],.0235,wood);
 for(let i=0;i<6;i++)for(const s of both)b.box(s*.0232,.004,.585+i*.023,.003,.034,.006,dark);
 b.tube(0,.043,.866,0,.043,.951,.0172,.0185,orange,14);b.torus(0,.043,.951,.0125,.0055,orange,0,0,0,14);b.tube(0,.043,.9505,0,.043,.953,.0078,.0078,coal,10);
 b.tube(0,.043,.872,0,.043,.880,.0195,.0195,orange,14);
 // Open notch and a bright bead.
 for(const s of both)b.box(s*.0055,.092,.352,.004,.020,.008,iron);b.box(0,.084,.352,.019,.008,.014,iron);
 b.tube(0,.060,.886,0,.079,.884,.0032,.0022,iron,6);b.ball(0,.081,.884,.0048,.0048,.0048,lemon,7)
}
function whale(b){
 const m='fabric:#3f9fd2';
 b.ball(0,.165,0,.215,.165,.185,m,11);b.ball(0,.115,.045,.176,.105,.158,cloth,10);
 b.tube(0,.20,-.13,0,.33,-.27,.075,.032,m,8);
 for(const s of both){b.ball(s*.078,.365,-.285,.078,.026,.047,m,8);b.ball(s*.205,.085,.03,.075,.022,.052,m,7);
  b.ball(s*.106,.185,.142,.018,.022,.014,coal,7);b.ball(s*.112,.192,.153,.006,.006,.005,cloth,5)}
 b.tube(0,.32,0,0,.40,0,.008,.008,'fabric:#a7e2ff',5);for(const s of both)b.ball(s*.035,.41,0,.032,.018,.018,'fabric:#a7e2ff',6)
}
function turtle(b){
 const skin='fabric:#7dbb52';
 b.ball(0,.150,0,.200,.135,.190,'fabric:#2f7d55',11);b.ball(0,.085,.012,.205,.055,.198,'fabric:#e5c477',10);
 for(let i=0;i<6;i++){const a=i*pi/3;b.ball(.115*sin(a),.218,.108*cos(a),.045,.03,.045,'fabric:#59a36c',7)}b.ball(0,.268,0,.055,.024,.055,'fabric:#59a36c',7);
 b.ball(0,.205,.225,.092,.086,.086,skin,10);
 for(const s of both){b.ball(s*.038,.232,.297,.014,.018,.011,coal,6);b.ball(s*.175,.045,.12,.070,.045,.075,skin,7);b.ball(s*.165,.045,-.12,.062,.042,.065,skin,7)}
}
function crab(b){
 const m='fabric:#ef5a3c';
 b.ball(0,.150,0,.205,.130,.140,m,11);b.ball(0,.115,.055,.158,.082,.095,'fabric:#ffd9b0',9);
 for(const s of both){
  b.tube(s*.065,.25,.03,s*.075,.345,.045,.013,.011,m,6);b.ball(s*.076,.36,.05,.033,.036,.032,cloth,7);b.ball(s*.078,.362,.079,.014,.018,.009,coal,6);
  b.tube(s*.17,.17,.05,s*.255,.255,.075,.026,.022,m,6);b.ball(s*.275,.305,.085,.062,.066,.042,m,8);b.ball(s*.315,.365,.09,.024,.042,.024,m,6);b.ball(s*.250,.375,.09,.022,.034,.022,m,6);
  for(let i=0;i<3;i++)b.tube(s*.16,.085,.05-i*.055,s*.245,.012,.07-i*.07,.022,.014,m,5)
 }
}
function netTexture(){
 const el=document.createElement('canvas');el.width=el.height=128;const c=el.getContext('2d');
 c.lineCap='round';
 for(const [w,s] of [[9,'#6d5c3f'],[5.5,'#ece0c0']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();
  for(const o of [-128,0,128]){c.moveTo(o-8,-8);c.lineTo(o+136,136);c.moveTo(o+136,-8);c.lineTo(o-8,136)}c.stroke()}
 c.fillStyle='#fff6da';for(const [x,y] of [[0,0],[128,0],[0,128],[128,128],[64,64]]){c.beginPath();c.arc(x,y,9,0,tau);c.fill()}
 const t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function netting(parent){
 const p=[],uv=[],index=[];
 // [corner, across, up]: both sides, and the slack curtain over the board.
 const sheet=(A,B,C,D,n,sagX,sagZ,cols,rows)=>{
  const base=p.length/3;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/n,k=16*u*(1-u)*v*(1-v);
   for(let q=0;q<3;q++)p.push((A[q]*(1-u)+B[q]*u)*(1-v)+(D[q]*(1-u)+C[q]*u)*v+(q===0?sagX:q===2?sagZ:0)*k);
   uv.push(u*cols,v*rows);
   if(i&&j){const k=base+j*(n+1)+i;index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
 };
 for(const s of both)sheet([s*2.07,1.12,-.18],[s*2.07,1.12,-2.2],[s*2.07,2.86,-2.2],[s*2.07,2.86,-.18],5,s*.05,0,17,15);
 sheet([-1.40,1.07,-1.72],[1.40,1.07,-1.72],[1.40,1.20,-2.16],[-1.40,1.20,-2.16],4,0,.03,24,4);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map:netTexture(),alphaTest:.45,side:T.DoubleSide}));
 mesh.name='Balloon Pop • safety netting';mesh.receiveShadow=true;parent.add(mesh);return mesh
}
function booth(b,p,k,lights){
 // Paneled counter with a stepped plinth, planked top and a brass bumper.
 b.caster(true);b.box(0,.50,-.33,4.30,.95,.50,p.base);
 b.box(0,1.86,-2.40,4.32,2.52,.13,p.ink);b.box(0,2.96,-1.28,4.46,.13,2.43,p.ink);
 for(const s of both)b.box(s*2.12,.55,-1.42,.10,1.06,1.86,p.base);
 b.caster(false);
 b.box(0,.10,-1.4,4.1,.05,1.8,walnut);b.box(0,.62,-2.32,4.1,1.1,.03,navy);
 b.box(0,.105,-.30,4.42,.20,.60,p.ink);b.box(0,.208,-.02,4.42,.022,.05,brass);
 for(let i=-7;i<=7;i++){
  const m=i%2?cream:p.trim;b.box(i*.283,.565,-.066,.262,.66,.035,m);b.box(i*.283,.565,-.046,.198,.58,.012,i%2?'paint:#f6dfa8':p.base)
 }
 for(const y of [.246,.900]){b.box(0,y,-.060,4.36,.055,.070,p.ink);b.box(0,y,-.021,4.36,.014,.014,brass)}
 // The crest is a painted trio of balloons over a star field.
 button(b,0,.575,-.014,.330,brass,28);button(b,0,.575,-.004,.305,p.ink,28);
 for(let i=0;i<16;i++){const a=i*tau/16;button(b,.282*sin(a),.575+.282*cos(a),.004,.011,glass,6)}
 for(const [x,y,m] of [[-.105,.615,'paint:#f6c21c'],[.105,.615,'paint:#1f7fd6'],[0,.690,'paint:#e8483a']]){
  b.ball(x,y,-.010,.079,.094,.030,m,16);b.ball(x-.026,y+.034,.016,.018,.024,.005,cream,7);
  b.tri([x-.012,y-.108,.004],[x+.012,y-.108,.004],[x,y-.088,.006],m);b.tube(x,y-.105,.003,0,.405,.003,.0035,.0035,rope,4)
 }
 for(const s of both){star(b,s*.62,.575,-.034,.115,brass);star(b,s*.62,.575,-.030,.082,cream);star(b,s*1.75,.575,-.034,.115,brass);star(b,s*1.75,.575,-.030,.082,cream)}
 b.sign('3 ROUNDS  -  30 BBS EACH',-1.185,.575,-.037,.80,.19,'#123a55','#ffe6a4');b.sign('SPARE THE BLACK ONES',1.185,.575,-.037,.80,.19,'#123a55','#ffe6a4');
 for(let i=0;i<4;i++)b.box(0,1.022,-.075-i*.152,4.40,.050,.148,[oak,pine,'wood:#e09a58','wood:#cf8146'][i]);
 b.box(0,1.018,.012,4.42,.060,.026,brass);b.box(0,.975,-.315,4.36,.05,.60,walnut);
 // Turned posts with brass collars.
 for(const s of both)for(const z of [-.12,-2.30]){
  const x=s*2.115;b.box(x,1.98,z,.135,1.90,.135,p.base);
  for(const y of [1.10,1.60,2.30,2.80]){b.box(x,y,z,.176,.055,.176,p.ink);b.box(x,y+.034,z,.184,.014,.184,brass)}
  if(z>-1)for(let i=0;i<3;i++)button(b,x,1.72+i*.23,z+.078,.036,glass,8)
 }
 for(const s of both)b.tube(s*2.07,2.45,-.12,s*1.62,2.90,-.12,.036,.030,oak,8);
 // Canopy, then a pleated inner lining so the underside is not bare.
 striped(b,p,[[2.985,.511],[3.62,-.52],[3.70,-.72],[3.86,-1.55],[3.80,-1.86],[3.157,-2.492]],13,2.93,.105);
 for(let i=0;i<13;i++){const x=(i-6)*.336;b.quad([x-.168,2.895,-.10],[x+.168,2.895,-.10],[x+.168,2.885,-2.30],[x-.168,2.885,-2.30],i%2?cloth:p.stripe)}
 b.box(0,3.725,-.66,4.47,.045,.09,brass);
 marquee(b,k,p,lights,3.33);
 // The range: planked target wall with a scalloped, bulb-lit frame.
 const mid=(BOARD.low+BOARD.high)/2000,h=(BOARD.high-BOARD.low)/1000;
 for(let i=0;i<9;i++)b.box((i-4)*.304,mid,-2.262,.298,h+.02,.10,i%2?'paint:#17617b':'paint:#1b6d88');
 for(let i=0;i<9;i++)for(const y of [BOARD.low/1000+.05,BOARD.high/1000-.05])button(b,(i-4)*.304,y,-2.206,.010,steel,6);
 for(const s of both){b.box(s*1.395,mid,-2.20,.075,h+.14,.17,cream);b.box(s*1.395,mid,-2.105,.030,h+.12,.022,red)}
 for(const y of [BOARD.low/1000-.03,BOARD.high/1000+.035]){b.box(0,y,-2.20,2.86,.075,.17,cream);b.box(0,y,-2.105,2.80,.030,.022,red)}
 // BB trough under the wall with spent yellow shot.
 b.box(0,1.075,-1.98,2.78,.02,.40,steel,.28);b.box(0,1.075,-1.775,2.80,.085,.022,p.ink);
 for(let i=0;i<34;i++)b.repeat('Spent BBs',-1.32+(i*.6180339%1)*2.64,1.071+(i*7%5)*.004,-1.805-(i*13%7)*.009,i,g=>g.ball(0,0,0,.0105,.0105,.0105,lemon,6));
 // Rails run in brass brackets; the balloons hang from travelling hooks.
 for(const {y} of RAILS){
  const Y=y/1000+.158;b.tube(-1.36,Y,-2.09,1.36,Y,-2.09,.0135,.0135,steel,9);
  for(const x of [-1.31,-.44,.44,1.31]){b.box(x,Y+.004,-2.15,.034,.064,.12,brass);b.tube(x,Y,-2.108,x,Y,-2.072,.026,.026,brass,9)}
 }
 for(const y of [2330,2015,1700])b.repeat('Brass balloon hooks',0,y/1000+.128,-2.06,0,hook);
 for(const w of WHEELS){
  const X=w.x/1000,Y=w.y/1000;b.tube(X,Y,-2.21,X,Y,-2.14,.075,.060,iron,14)
 }
 // Prize shelves either side: original plush, presents and one big bow.
 const row=[[octopus,whale,crab],[turtle,penguin,parcel],[whale,crab,octopus]],size=[.80,.78,.80];
 const label=new Map([[octopus,'Prizes • stitched octopus'],[whale,'Prizes • stitched whale'],[crab,'Prizes • stitched crab'],[turtle,'Prizes • stitched turtle'],[penguin,'Prizes • stitched penguin'],[parcel,'Prizes • tied parcels']]);
 for(const s of both){
  const X=s*1.755;
  for(let j=0;j<4;j++){
   const y=1.115+j*.565;
   b.box(X,y,-2.03,.62,.036,.54,j%2?pine:oak);b.box(X,y-.002,-1.752,.64,.060,.030,p.trim);b.box(X,y,-1.733,.60,.012,.010,brass);
   if(j<3){
    if(j)b.box(X,y-.032,-1.80,.50,.018,.040,glass);
    const make=row[j][s>0?0:1],other=row[j][s>0?2:0];
    b.repeat(label.get(make),X-.145,y+.018,-1.96+.02*j,s*-.14,make,size[j]*.80);
    b.repeat(label.get(other),X+.150,y+.018,-2.02,s*-.22,other,size[j]*.74)
   }
  }
  for(const d of both)b.box(X+d*.318,1.96,-2.03,.030,1.74,.54,p.ink);
  bow(b,X,2.845,-1.70,.20)
 }
 // On the counter: cradles for three rifles, a tin of BBs, a bell.
 for(const x of [GUN_X,.62,1.32])for(const [z,h] of [[-.075,.060],[-.42,.068]]){
  // A brass yoke on a turned foot, its cradle sleeved in red rubber.
  b.tube(x,COUNTER,z,x,COUNTER+.012,z,.034,.030,walnut,14);b.tube(x,COUNTER+.012,z,x,COUNTER+.017,z,.022,.018,brass,12);
  b.tube(x,COUNTER+.015,z,x,COUNTER+h,z,.0065,.0065,brass,8);
  const q=i=>{const a=pi*(1+i/8);return [x+.028*cos(a),COUNTER+h+.031+.028*sin(a),z]};
  for(let i=0;i<8;i++)b.tube(...q(i),...q(i+1),.0072,.0072,'rubber:#b3342b',7);
  for(const s of both){b.tube(x+s*.028,COUNTER+h+.031,z,x+s*.031,COUNTER+h+.050,z,.0062,.0050,brass,7);b.ball(x+s*.0315,COUNTER+h+.053,z,.0072,.0072,.0072,brass,7)}
 }
 for(const [x,z] of [[-1.05,-.26],[.98,-.40]]){
  b.tube(x,COUNTER,z,x,COUNTER+.105,z,.056,.056,red,16);b.tube(x,COUNTER+.032,z,x,COUNTER+.076,z,.0568,.0568,cream,16);
  b.torus(x,COUNTER+.105,z,.055,.005,brass,pi/2,0,0,16);b.tube(x,COUNTER+.088,z,x,COUNTER+.092,z,.052,.052,'paint:#e8b51f',12);
  for(let i=0;i<13;i++){const a=i*2.4,r=.012*Math.sqrt(i);b.repeat('Spent BBs',x+r*sin(a),COUNTER+.097,z+r*cos(a),0,g=>g.ball(0,0,0,.0105,.0105,.0105,lemon,6))}
 }
 b.tube(-1.55,COUNTER,-.28,-1.55,COUNTER+.022,-.28,.058,.052,walnut,14);b.ball(-1.55,COUNTER+.024,-.28,.045,.040,.045,brass,14);b.tube(-1.55,COUNTER+.06,-.28,-1.55,COUNTER+.076,-.28,.007,.010,steel,7);
 // Steel eyes hold the three safety tethers.
 for(const x of [GUN_X+.11,.73,1.43]){b.tube(x,COUNTER,-.44,x,COUNTER+.008,-.44,.018,.018,steel,9);b.torus(x,COUNTER+.017,-.44,.012,.0035,steel,0,0,0,9)}
 // Warm bulbs round the frame and across the canopy lip.
 for(let i=0;i<=10;i++)for(const y of [BOARD.low/1000-.03,BOARD.high/1000+.035])lights.push([(i/5-1)*1.33,y,-2.085,.070,i*.7,0xffb95c]);
 for(let i=1;i<6;i++)for(const s of both)lights.push([s*1.395,BOARD.low/1000+h*i/6,-2.085,.070,i*.7+2,0xffb95c]);
 for(let i=0;i<=8;i++)lights.push([(i/4-1)*2.0,2.86,-.055,.105,i*.8,0xffb95c]);
 for(let i=0;i<=8;i++){b.tube((i/4-1)*2.0,2.895,-.055,(i/4-1)*2.0,2.868,-.055,.014,.016,brass,6);b.ball((i/4-1)*2.0,2.848,-.055,.020,.026,.020,glass,6)}
 for(const s of both)for(let i=0;i<3;i++)lights.push([s*2.115,1.72+i*.23,-.03,.10,i,0xffb95c])
}
function hook(b){b.torus(0,0,0,.011,.0028,brass,0,0,0,9);b.tube(0,0,-.012,0,0,-.10,.0042,.0042,brass,5)}
function wheel(b,p){
 // Wedges alternate behind a brass rim; clips hold each neck.
 for(let i=0;i<12;i++){const a=(i-.5)*pi/6,c=(i+.5)*pi/6,q=(r,t)=>[r*sin(t),r*cos(t),0];
  b.quad(q(.055,a),q(.055,c),q(.415,c),q(.415,a),i%2?cream:p.trim)}
 b.torus(0,0,.004,.418,.017,brass,0,0,0,36);b.torus(0,0,.006,.235,.007,brass,0,0,0,28);
 for(let i=0;i<6;i++){const a=i*pi/3;b.tube(.05*sin(a),.05*cos(a),.012,.40*sin(a),.40*cos(a),.012,.0085,.0065,steel,6);
  const r=.226;b.tube(r*sin(a),r*cos(a),.01,r*sin(a),r*cos(a),.115,.0052,.0042,brass,5);b.torus(r*sin(a),r*cos(a),.115,.011,.003,brass,0,0,0,8);
  button(b,.418*sin(a+pi/6),.418*cos(a+pi/6),.026,.013,glass,7)}
 b.tube(0,0,-.01,0,0,.040,.062,.054,p.ink,16);b.tube(0,0,.04,0,0,.050,.040,.034,brass,14);b.tube(0,.072,.02,0,.072,.115,.0052,.0042,brass,5)
}
// Everything that holds still is one mesh. Parts come out of the coast kit as
// joinery, instanced boards and repeated props; their vertices are written out
// in the stand's own frame with the same pigment, atlas tile and normal the
// shader would have used, so the picture is the same with a single draw.
const shadowCount=o=>{if(!o.castShadow)return 0;const g=o.geometry;o.onBeforeShadow();const n=g.drawRange.count;o.onAfterShadow();return n};
function collect(out,root,parts){
 const m=new T.Matrix4(),inv=new T.Matrix4(),one=new T.Matrix4(),v=new T.Vector3();
 root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
 for(const part of parts)part.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,I=g.index.array,tile=g.attributes.coastTile;
  // Joinery lists its shadow casters first and its smallest hardware last.
  const cast=o.isInstancedMesh?0:shadowCount(o);let split=I.length,drop=300;
  if(o.isInstancedMesh){if(/^(Spent BBs|Brass balloon hooks)$/.test(o.name))split=0}
  else for(let i=Math.max(3,cast+3);i<I.length;i+=3)if(I[i-3]-I[i]>drop){drop=I[i-3]-I[i];split=i}
  for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){
   m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(c,one);m.multiply(one)}
   const e=m.elements,base=out.p.length/3,sx=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],sy=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],sz=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];
   const ink=o.instanceColor?.array,R=ink?ink[3*c]:1,G=ink?ink[3*c+1]:1,B=ink?ink[3*c+2]:1;
   for(let i=0;i<P.count;i++){
    v.fromBufferAttribute(P,i).applyMatrix4(m);out.p.push(v.x,v.y,v.z);
    const x=N.getX(i)/sx,y=N.getY(i)/sy,z=N.getZ(i)/sz;
    v.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).normalize();
    out.n.push(Math.round(v.x*32767),Math.round(v.y*32767),Math.round(v.z*32767));
    let u=U.getX(i),w=U.getY(i);if(tile){u=tile.array[4*c]+tile.array[4*c+2]*u;w=tile.array[4*c+1]+tile.array[4*c+3]*w}
    out.u.push(Math.round(u*65535),Math.round(w*65535));
    out.c.push(Math.round(C.getX(i)*R*65535),Math.round(C.getY(i)*G*65535),Math.round(C.getZ(i)*B*65535))
   }
   for(let i=0;i<I.length;i++)(i<cast?out.cast:i<split?out.main:out.fine).push(base+I[i])
  }
 });
 return out
}
// The trimmed three.js keeps its Sphere to itself; any geometry carries one.
function sphere(x,y,z,r){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3),3));g.computeBoundingSphere();const s=g.boundingSphere;s.center.set(x,y,z);s.radius=r;return s}
const sheet=()=>({p:[],n:[],u:[],c:[],cast:[],main:[],fine:[]});
function geometry(out,index=[...out.cast,...out.main,...out.fine]){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(out.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(out.n),3,true));
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(out.u),2,true));g.setAttribute('color',new T.BufferAttribute(new Uint16Array(out.c),3,true));
 g.setIndex(new T.BufferAttribute(out.p.length>196605?new Uint32Array(index):new Uint16Array(index),1));g.computeBoundingSphere();return g
}
export function balloonStand(scene,k,bulbs){
 const group=new T.Group();group.name=k.name;group.position.set(k.x,pierY,k.z);group.rotation.y=k.yaw;scene.add(group);
 const night={value:0},skin=latex(night),shape=balloonShape(),plainShape=balloonShape(9,6);
 const make=(geo,mat,n,name)=>{
  const mesh=new InstancedMesh(geo,mat,n);mesh.name='Balloon Pop • '+name;mesh.frustumCulled=false;mesh.castShadow=false;mesh.count=0;mesh.visible=false;group.add(mesh);
  const free=()=>{geo.removeEventListener('dispose',free);mesh.dispose()};geo.addEventListener('dispose',free);return mesh
 };
 const balloons=make(shape,skin,COUNT,'latex balloons');balloons.receiveShadow=true;
 const marks=new InstancedBufferAttribute(new Float32Array(COUNT),1);shape.setAttribute('mark',marks);plainShape.setAttribute('mark',marks);
 shape.addEventListener('dispose',()=>plainShape.dispose());
 const range=sphere(0,2,-2.05,1.95);balloons.boundingSphere=range;balloons.frustumCulled=true;
 // Soft contact shade on the planks, thrown down and to one side.
 const el=document.createElement('canvas');el.width=el.height=64;const ctx=el.getContext('2d'),grad=ctx.createRadialGradient(32,32,6,32,32,32);
 grad.addColorStop(0,'#000000a8');grad.addColorStop(.55,'#00000060');grad.addColorStop(1,'#00000000');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const shade=make(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,depthWrite:false,fog:false}),COUNT,'contact shade');shade.boundingSphere=range;shade.frustumCulled=true;
 const scraps=make(scrapShape(),latex(night,true),96,'torn latex');scraps.geometry.setAttribute('mark',new InstancedBufferAttribute(new Float32Array(96),1));
 const bbGeo=new T.SphereGeometry(1,10,7),shot=make(bbGeo,new T.MeshBasicMaterial({color:0xffe23d}),8,'BBs');
 const tail=new T.CylinderGeometry(1,.05,1,7,1,true);tail.rotateX(pi/2);tail.translate(0,0,-.5);
 const streak=make(tail,new T.MeshBasicMaterial({color:0xffd93b,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}),8,'tracers');
 const net=netting(group),d=new T.Object3D(),tint=new T.Color(),at={x:0,y:0},zero=new T.Matrix4().makeScale(0,0,0);
 const wheels=[],carriages=[],glows=[];let gun=null,step=null,material=null,shown=hang(1,20261231),live=false,clock=0,wait=0;
 // What is worth drawing from here. Steps are crossed a tenth later on the way
 // back, so nothing flickers at an edge. lens: metres as the camera's zoom
 // makes them look.
 let body=null,idleShape=null,liveShape=null,far=0,lamps=null,lens=1e9,metres=1e9,seen=0;const at3=new T.Vector3(),show8=[true,true,true,true,true];
 const inside=(i,d,limit)=>show8[i]=d<limit*(show8[i]?1.05:.95);
 function detail(){
  const d=live?0:lens;
  tether.visible=inside(0,d,20);
  const small=inside(1,d,34);for(const g of carriages)g.visible=small;
  shade.visible=inside(2,d,48);net.visible=inside(3,d,48);
  balloons.visible=inside(4,d,75);balloons.geometry=small?shape:plainShape;
  if(lamps)lamps.visible=live||metres<70;
  if(body){body.geometry=live?liveShape:idleShape;if(!live)idleShape.setDrawRange(0,small?Infinity:far);
   for(const w of wheels)w.visible=live;if(gun)gun.visible=live}
 }
 function paint(){
  for(const b of shown){
   marks.array[b.i]=b.kind;
   tint.set(b.kind===GOLD?0xffc02a:b.kind===BLACK?0x15171c:COLOURS[b.colour]);balloons.setColorAt(b.i,tint)
  }
  marks.needsUpdate=true;balloons.instanceColor.needsUpdate=true
 }
 function pose(round,ms,sway){
  balloons.count=shade.count=COUNT;
  for(const b of shown){
   if(!b.live&&!b.hold){balloons.setMatrixAt(b.i,zero);shade.setMatrixAt(b.i,zero);continue}
   place(b,round,ms,at);
   const r=b.r/1000,x=at.x/1000,y=at.y/1000;
   // Swing about the knot. On a wheel the necks point to the hub.
   let a=.055*sin(sway*1.7+b.i*2.1)+.02*sin(sway*3.9+b.i),neck=0;
   if(b.wheel!=null)neck=pi-(b.u*pi/3+wheelAt(b.wheel,round,ms));
   else if(b.rail!=null&&round)a-=.10*cos(sway*1.2+b.rail*pi);
   const turn=neck+a*(b.wheel!=null?.5:1),len=1.36*r;
   d.position.set(x-len*sin(neck)+len*sin(turn),y+len*(cos(neck)-cos(turn)),PLANE);
   d.rotation.set(.05*sin(sway*1.3+b.i*1.4),0,turn);d.scale.setScalar(r);d.updateMatrix();balloons.setMatrixAt(b.i,d.matrix);
   d.position.set(d.position.x+.030,d.position.y-.045,-2.204);d.rotation.set(0,0,turn);d.scale.set(r*2.9,r*3.2,1);d.updateMatrix();shade.setMatrixAt(b.i,d.matrix)
  }
  balloons.instanceMatrix.needsUpdate=shade.instanceMatrix.needsUpdate=true;
  for(let j=0;j<wheels.length;j++)wheels[j].rotation.z=-wheelAt(j,round,ms);
  for(let j=0;j<carriages.length;j++)carriages[j].position.x=railAt(j,round,ms)/1000
 }
 // Fixed pools. Nothing is allocated for a shot, a pop or a bounce.
 const V=()=>new T.Vector3(),bits=Array.from({length:96},()=>({life:0,p:V(),v:V(),r:V(),w:V(),s:1})),shots=Array.from({length:8},()=>({on:0,t:0,a:V(),b:V(),v:V(),p:V(),q:V(),done:null}));
 let next=0,turnShot=0;
 function burst(b,x,y,seed){
  tint.set(b.kind===GOLD?0xffc02a:b.kind===BLACK?0x22252c:COLOURS[b.colour]);
  for(let i=0;i<12;i++){
   const q=bits[next],a=i*2.39996+seed,s=.5+((i*7+3)%5)*.16;
   scraps.setColorAt(next,tint);next=(next+1)%bits.length;
   q.life=.95+.05*(i%6);q.p.set(x/1000+.05*sin(a),y/1000+.05*cos(a),PLANE+.03);
   q.v.set(sin(a)*s*1.7,cos(a)*s*1.7+.5,.35+s*.9);q.r.set(a,a*2,a*3);q.w.set(9*s,-13*s,11*sin(a));q.s=b.r/1000*(.26+.05*(i%4))
  }
  scraps.instanceColor.needsUpdate=true
 }
 function launch(from,x,y,done){
  const s=shots[turnShot];turnShot=(turnShot+1)%shots.length;
  if(s.on===1&&s.done)s.done();
  s.on=1;s.t=0;s.a.copy(from);s.b.set(x/1000,y/1000,PLANE);s.p.copy(from);s.done=done
 }
 // After a miss the BB clicks off the planks and drops into the trough.
 function bounce(x,y,seed){
  const s=shots.find(s=>!s.on);if(!s)return;
  s.on=2;s.t=0;s.p.set(x/1000,y/1000,-2.19);s.v.set(.5*sin(seed*2.4),.5+.3*cos(seed),1.15);s.done=null
 }
 function effects(dt,flight){
  let any=0;
  for(let i=0;i<bits.length;i++){
   const q=bits[i];
   if(q.life<=0){scraps.setMatrixAt(i,zero);continue}
   any=1;q.life-=dt;const drag=Math.exp(-dt*2.6);q.v.multiplyScalar(drag);q.v.y-=6.2*dt;q.p.addScaledVector(q.v,dt);
   if(q.p.z<-2.19)q.p.z=-2.19;q.r.addScaledVector(q.w,dt);
   d.position.copy(q.p);d.rotation.set(q.r.x,q.r.y,q.r.z);d.scale.setScalar(q.s*Math.min(1,q.life*4));d.updateMatrix();scraps.setMatrixAt(i,d.matrix)
  }
  scraps.count=any?bits.length:0;scraps.visible=!!any;if(any)scraps.instanceMatrix.needsUpdate=true;
  let on=0;
  for(let i=0;i<shots.length;i++){
   const s=shots[i];shot.setMatrixAt(i,zero);streak.setMatrixAt(i,zero);
   if(!s.on)continue;
   on=1;s.t+=dt;s.q.copy(s.p);
   if(s.on===1){
    const f=Math.min(1,s.t/flight);s.p.lerpVectors(s.a,s.b,f);s.p.y+=.030*4*f*(1-f)*.5;
    d.position.copy(s.p);d.rotation.set(0,0,0);d.scale.setScalar(.0125);d.updateMatrix();shot.setMatrixAt(i,d.matrix);
    const reach=Math.min(.75,s.p.distanceTo(s.a));
    if(reach>.02){d.lookAt(s.p.x+s.b.x-s.a.x,s.p.y+s.b.y-s.a.y,s.p.z+s.b.z-s.a.z);d.scale.set(.0085,.0085,reach);d.updateMatrix();streak.setMatrixAt(i,d.matrix)}
    if(f>=1){s.on=0;const done=s.done;s.done=null;done?.()}
   }else{
    s.v.y-=9.8*dt;s.p.addScaledVector(s.v,dt);
    d.position.copy(s.p);d.rotation.set(0,0,0);d.scale.setScalar(.0105);d.updateMatrix();shot.setMatrixAt(i,d.matrix);
    if(s.p.y<1.08||s.t>1.2)s.on=0
   }
  }
  shot.count=streak.count=on?shots.length:0;shot.visible=streak.visible=!!on;
  if(on)shot.instanceMatrix.needsUpdate=streak.instanceMatrix.needsUpdate=true
 }
 // A red safety cord from the counter eye to the ring under the rifle.
 const N=30,S=5,cord=new T.BufferGeometry(),cp=new Float32Array((N+1)*(S+1)*3),cn=new Float32Array(cp.length),ci=[];
 for(let j=1;j<=N;j++)for(let i=1;i<=S;i++){const q=j*(S+1)+i;ci.push(q-S-2,q-S-1,q,q-S-2,q,q-1)}
 cord.setAttribute('position',new T.BufferAttribute(cp,3));cord.setAttribute('normal',new T.BufferAttribute(cn,3));cord.setIndex(ci);
 const tether=new T.Mesh(cord,new T.MeshLambertMaterial({color:0xd8402f}));tether.name='Balloon Pop • tether';cord.boundingSphere=sphere(0,1.3,0,1.3);group.add(tether);
 const end=V(),eye=V().set(GUN_X+.11,COUNTER+.018,-.44);
 function lash(){
  if(!gun)return;gun.updateMatrix();end.set(0,-.046,.522).applyMatrix4(gun.matrix);
  const dx=end.x-eye.x,dy=end.y-eye.y,dz=end.z-eye.z,len=Math.hypot(dx,dy,dz),sag=Math.max(.02,.34-.42*len);
  for(let j=0;j<=N;j++){
   const f=j/N,w=4*f*(1-f);
   const x=eye.x+dx*f+.05*w*sin(f*9),y=Math.max(COUNTER+.006,eye.y+dy*f-sag*w),z=eye.z+dz*f;
   for(let i=0;i<=S;i++){const b=i*tau/S,q=(j*(S+1)+i)*3;cn[q]=cos(b);cn[q+1]=sin(b);cn[q+2]=0;cp[q]=x+.0036*cos(b);cp[q+1]=y+.0036*sin(b);cp[q+2]=z}
  }
  cord.attributes.position.needsUpdate=cord.attributes.normal.needsUpdate=true
 }
 const rest={p:V().set(GUN_X,COUNTER+.096,.135),q:new T.Quaternion().setFromAxisAngle(V().set(0,1,0),pi)};
 function lay(){if(gun){gun.position.copy(rest.p);gun.quaternion.copy(rest.q);gun.scale.setScalar(1);lash()}}
 function mount(kit){
  const hue=themes[k.id],p={ink:'paint:'+hue.dark,base:'paint:'+hue.base,trim:'paint:'+hue.bright,stripe:'fabric:'+hue.bright,shadow:'fabric:'+hue.base};
  const part=(label,build,parent=group)=>{const b=kit.build(k.name+' • '+label,k.x,pierY,k.z);build(b);const g=b.finish();g.position.set(0,0,0);parent.add(g);return g};
  const lights=[];
  const parts=[part('gallery',b=>booth(b,p,k,lights))];parts[0].traverse(o=>{if(!material&&o.isMesh)material=o.material});
  const turning=WHEELS.map(w=>{const g=part('wheel',b=>wheel(b,p));g.position.set(w.x/1000,w.y/1000,-2.135);return g});
  const travelling=RAILS.map(r=>part('carriage',b=>{for(let i=-2;i<=2;i++){const x=i*.43,y=r.y/1000;b.box(x,y+.160,-2.075,.050,.036,.030,p.trim);b.tube(x,y+.150,-2.062,x,y+.134,-2.030,.004,.004,brass,5);b.torus(x,y+.126,-2.022,.011,.003,brass,0,0,0,8)}}));
  const model=part('toy rifle',rifle);
  for(const x of [.62,1.32]){const g=model.clone();g.position.set(x,rest.p.y,rest.p.z);g.quaternion.copy(rest.q);group.add(g);parts.push(g)}
  const block=part('step',b=>{b.box(0,.5,0,.74,1,.56,walnut);b.box(0,.965,0,.80,.07,.62,oak);b.box(0,.965,.318,.80,.06,.018,brass)});
  // The gallery is brighter inside at night than the open deck. Its copy of
  // the shared finish keeps every patch the coast has made to it.
  const from=material,c=from.clone();c.name=from.name+' • gallery';
  // Warm light from the bulb rows, strongest on faces that look up or out.
  c.onBeforeCompile=(s,r)=>{
   from.onBeforeCompile.call(from,s,r);s.uniforms.lampPop=night;
   s.fragmentShader='uniform float lampPop;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*vec3(.52,.385,.25)*lampPop*(.40+.22*dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)+.16*normal.z);
     #include <opaque_fragment>`)
  };
  c.customProgramCacheKey=()=>from.customProgramCacheKey()+'-pop';
  glows.push([from,c]);
  const solid=(name,geo,parent=group,cast=0)=>{
   const mesh=new T.Mesh(geo,c);mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);
   if(cast){let was;mesh.castShadow=true;mesh.onBeforeShadow=()=>{const g=mesh.geometry;was=g.drawRange.count;g.setDrawRange(0,cast)};mesh.onAfterShadow=()=>mesh.geometry.setDrawRange(0,was)}
   return mesh
  };
  const own=(name,o,cast)=>{const q=collect(sheet(),o,[o]),g=new T.Group();g.name=k.name+' • '+name;solid(name,geometry(q),g,cast?q.cast.length:0);group.add(g);return g};
  for(const o of turning){const g=own('wheel',o);g.position.copy(o.position);wheels.push(g)}
  for(const o of travelling)carriages.push(own('carriage',o));
  gun=own('toy rifle',model);gun.name='Toy air rifle';
  step=own('step',block,true);step.visible=false;
  // At rest the wheels and the nearest rifle belong to the one mesh as well.
  model.position.copy(rest.p);model.quaternion.copy(rest.q);
  const fixed=collect(sheet(),group,parts),cast=fixed.cast.length,main=fixed.main.length,fine=fixed.fine.length;
  const quiet=[...fixed.cast,...fixed.main,...fixed.fine];
  collect(fixed,group,[...turning,model]);
  const index=[...fixed.cast,...fixed.main];far=index.length;index.push(...fixed.fine);
  if(fixed.cast.length!==cast||main+fine>fixed.main.length+fixed.fine.length)throw Error('Balloon Pop gallery');
  idleShape=geometry(fixed,index);liveShape=new T.BufferGeometry();
  for(const n in idleShape.attributes)liveShape.setAttribute(n,idleShape.attributes[n]);
  liveShape.setIndex(new T.BufferAttribute(new idleShape.index.array.constructor(quiet),1));liveShape.boundingSphere=idleShape.boundingSphere;
  let closing=false;const shut=other=>()=>{if(closing)return;closing=true;other.dispose()};
  idleShape.addEventListener('dispose',shut(liveShape));liveShape.addEventListener('dispose',shut(idleShape));
  body=solid(k.name+' • gallery',idleShape,group,cast);
  body.onBeforeRender=(_,__,cam)=>{
   if(!cam.isPerspectiveCamera)return;
   metres=at3.setFromMatrixPosition(cam.matrixWorld).distanceTo(group.position);
   lens=metres*1.963/cam.projectionMatrix.elements[5];seen=20;detail()
  };
  for(const o of [...parts,...turning,...travelling,model,block])o.removeFromParent();
  kit.signal?.addEventListener('abort',()=>{for(const [,c] of glows)c.dispose();glows.length=0},{once:true});
  lay();const before=group.children.length;group.userData.updateLamps=bulbs(group,lights);lamps=group.children.length>before?group.children[before]:null;detail()
 }
 const q=carnivalEntry(scene);if(q.kit)mount(q.kit);else q.pending.push(mount);
 paint();pose(1,0,0);
 group.userData.pop={group,lash,rest,lay,burst,launch,bounce,effects,pose,get gun(){return gun},get step(){return step},
  show(list){shown=list;paint()},
  active(v){live=v;detail();if(!v){shown=hang(1,20261231);paint();pose(1,clock*1000,clock);effects(9,1);lay();if(step)step.visible=false}},
  idle(dt,t,m){
   if(material)night.value=Math.max(0,Math.min(1,(material.emissiveIntensity-.19)/1.32));
   for(const [from,c] of glows)c.emissiveIntensity=from.emissiveIntensity;
   if(live)return;
   // Idle motion is only worth its uploads while someone can see it: near by
   // and drawn in the last few frames. It carries on from where it stopped.
   if(seen>0)seen--;
   const away=Math.min(m?Math.hypot(m.x-k.x,m.z-k.z):0,lens);
   if(!seen||away>26)return;
   clock+=Math.min(.05,dt||0);wait-=dt;if(wait>0)return;wait=away<9?0:.05;
   pose(1,clock*1000,clock)
  }};
 return group
}
