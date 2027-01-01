// The dunk tank: a steel and glass tank with a trapdoor seat, a sprung
// bullseye and Bubbles, the clown who sits over it. Local +Z faces the
// public like every other stand. FREE PLAY: nothing here can award a ticket.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {pierY} from './promenade-layout.js';
import {layoutSpeech,speak,clearSpeech} from './social.js?v=95408f1d';
import {bulbs} from './fair-stage.js?v=0728212e06';
import {coastAtlas} from './coast-atlas.js';
import {dunkClown,site,beats} from './dunk-clown.js';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,both=[-1,1];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
// Tank walls, bullseye and stage in metres. games.js judges on these numbers.
export const tank=Object.freeze({left:-1.66,right:.44,front:-.34,back:-2.34,base:.30,glass:1.64,roof:3.24});
export const bull=Object.freeze({x:1.17,y:1.93,z:-.62,radii:Object.freeze([.225,.195,.165,.14])});
const steel='metal:#b9cbd6',brass='metal:#ffbe56',iron='metal:#5d7180',navy='paint:#12355a',red='paint:#d8382c',cream='paint:#fff2cf',
 gold='paint:#f7ae2d',teal='paint:#0f8f8c',oak='wood:#d98b4f',pine='wood:#f0b878',walnut='wood:#7c4326',canvasA='fabric:#e0432f',canvasB='fabric:#fff1d0',coal='rubber:#1d2836',lamp='glow:#ffe2a2';

export const lines={
 idle:['Step right up! My socks are too dry!','I bet you throw like a sleepy seagull!','Is that your arm or a pool noodle?','I have been dry since breakfast. Prove me wrong!','Psst! The target is the round thing!',
  'My grandma hits harder, and she throws muffins!','Free throws! Free insults!','I ironed these trousers just for you!','You look like a fine person who misses a lot!','Do not worry. The fish are friendly!'],
 start:['Ooh, a challenger! I am shaking. That is just the breeze!','Five balls? You will need fifty!','Wait, let me get comfy up here!','Ready when you are, noodle arm!'],
 aim:['Look out! Behind you! A discount!','Your shoelace is untied! Both of them!','Do not think about bananas!','Left! No, right! No, lunch!','I can see your aim from here. It is adorable!','Ah-ah-ahhh... choo! Did you blink?','Quick, what is seven times pineapple?'],
 miss:['Missed me by a whole Tuesday!','Was that a throw or a goodbye?','The ocean is behind me. You could hit that!','I have seen soup with better aim!','Ha! Still dry! Dry as my jokes!','Throw the next one with your eyes open!'],
 near:['Whoa! I felt my seat hiccup!','Too close! Let us be friends!','Hey! That one had my name on it!','My knees just honked!'],
 cage:['Boing! That is why I have a cage!','Rude! The target is over there!','You aimed at my nose, admit it!'],
 weak:['That ball took a nap on the way!','Did you throw it or mail it?'],
 dunk:['Blub! Who put an ocean in here?','Brrr! My underpants are swimming!','I meant to do that!','Pfft! There is a shrimp in my wig!','Okay, okay! Lucky shot!','Glub! I tasted a shoe. It was mine!'],
 fall:['Wait, wait, waaaait!','Not the wig! Not the wiiiig!','Oh, bananaaaas!','Mommyyyyy!'],
 sweep:['Five for five? I need a towel and a lawyer!'],
 end:['Same time tomorrow? Bring a towel!','Come back when I am dry. So, never!','Good arm! I still say noodle!']
};
function pick(){
 const last={};
 return kind=>{const all=lines[kind];let i=Math.floor(Math.random()*all.length);if(all.length>1&&i===last[kind])i=(i+1)%all.length;last[kind]=i;return all[i]}
}

function structure(b,lights){
 const {left:l,right:r,front:f,back:k,base,glass,roof}=tank,mid=(l+r)/2,w=r-l,d=f-k,zc=(f+k)/2;
 // Wet timber deck on a painted plinth, one step up from the pier.
 for(let i=0;i<11;i++)b.box(0,.105,-.115-i*.232,3.54,.05,.224,i%3?oak:'wood:#c97c43');
 for(const x of both)b.box(x*1.76,.075,-1.27,.07,.15,2.56,navy);
 for(const z of [0,-2.55])b.box(0,.075,z,3.59,.15,.07,navy);
 b.box(0,.140,.012,3.58,.022,.062,brass);
 // Tank base with a recessed panel and a gutter lip.
 b.box(mid,.215,zc,w+.10,.17,d+.10,navy);
 b.box(mid,.215,f+.058,w-.12,.105,.012,gold);b.sign('CLOWNS ONLY',mid,.215,f+.066,.82,.085,'#12355a','#fff2c9');
 for(const s of both)for(let i=0;i<4;i++)b.tube(mid+s*(.52+i*.135),.215,f+.055,mid+s*(.52+i*.135),.215,f+.071,.026,.021,i%2?red:cream,12);
 b.box(mid,base+.005,zc,w-.02,.03,d-.02,'paint:#6fc4cd');
 // Welded angle posts, rims and gusset plates.
 for(const x of [l,r])for(const z of [f,k]){
  b.box(x,(roof+.13)/2,z,.072,roof-.13,.072,steel);
  for(const y of [base+.04,glass+.03,roof-.05]){b.box(x,y,z,.098,.10,.098,iron);for(const s of both)b.tube(x+s*.022,y,z+.046,x+s*.022,y,z+.056,.010,.008,brass,6)}
 }
 for(const [y,h] of [[base+.03,.06],[glass+.03,.075],[roof,.09]]){
  for(const z of [f,k])b.box(mid,y,z,w,h,.062,steel);
  for(const x of [l,r])b.box(x,y,zc,.062,h,d,steel)
 }
 b.box(mid,glass+.074,f+.008,w+.05,.014,.09,brass);
 // Clear acrylic is separate. Rubber gaskets hold its edges.
 for(const x of [l+.045,r-.045])b.box(x,(base+glass)/2+.02,f+.006,.018,glass-base-.05,.03,coal);
 for(const y of [base+.067,glass-.012])b.box(mid,y,f+.006,w-.10,.018,.03,coal);
 // Safety cage: open diamonds low, wide bars at his eye line.
 const bar=(x,y,z,X,Y,Z,t=.005)=>b.tube(x,y,z,X,Y,Z,t,t,iron,5);
 const y0=glass+.07,y1=roof-.04,cells=9,cw=w/cells;
 for(let i=1;i<cells;i++)bar(l+i*cw,y0,f,l+i*cw,y1,f);
 for(let j=1;j<6;j++)bar(l,y0+(y1-y0)*j/6,f+.007,r,y0+(y1-y0)*j/6,f+.007);
 for(const x of [l,r]){for(let i=1;i<8;i++)bar(x,y0,k+d*i/8,x,y1,k+d*i/8);for(let j=1;j<6;j++)bar(x,y0+(y1-y0)*j/6,k,x,y0+(y1-y0)*j/6,f)}
 // Caged work lamps under the roof, shining down on the board.
 for(const x of [mid-.42,mid+.42]){b.tube(x,roof-.02,-1.15,x,roof-.09,-1.15,.075,.095,iron,14);b.ball(x,roof-.095,-1.15,.066,.040,.066,lamp,12);b.torus(x,roof-.09,-1.15,.088,.010,brass,pi/2,0,0,18)}
 // Painted sunburst back boards, seen through the water and the bars.
 b.box(mid,(base+roof)/2,k-.045,w-.02,roof-base,.045,walnut);
 for(let i=0;i<12;i++)b.box(l+w*(i+.5)/12,(glass+roof)/2,k-.017,w/12-.006,roof-glass-.13,.012,i%2?cream:red);
 b.box(mid,(base+glass)/2,k-.017,w-.08,glass-base-.06,.012,'paint:#3fb3c0');
 for(let i=0;i<5;i++)b.tube(l+.35+i*.36,.62+.22*(i%2),k-.009,l+.35+i*.36,.62+.22*(i%2),k-.002,.075,.07,i%2?'paint:#7fd3da':'paint:#a9e4e6',14);
 // Welded ladder on the back wall.
 const {ladderX:lx,ladderZ:lz,rung,floor}=site;
 for(const s of both){
  b.tube(lx+s*.205,base+.02,lz,lx+s*.205,2.78,lz,.019,.019,steel,9);b.ball(lx+s*.205,2.785,lz,.026,.026,.026,brass,8);
  for(const y of [.62,1.8,2.68])b.tube(lx+s*.205,y,lz,lx+s*.205,y,k,.013,.013,iron,7)
 }
 for(let i=1;floor+i*rung<2.72;i++){b.tube(lx-.205,floor+i*rung-.018,lz,lx+.205,floor+i*rung-.018,lz,.017,.017,steel,9)}
 // Beam and hinge brackets behind the seat.
 b.box(mid,site.seat-.055,-1.86,w-.05,.085,.075,steel);
 for(const s of both)b.tube(site.x+s*.21,site.seat-.03,-1.835,site.x+s*.31,site.seat-.03,-1.835,.024,.024,brass,10);
 // Trip rod from the bullseye pivot back to the latch.
 b.tube(r+.05,bull.y,-.80,r+.05,site.seat-.03,-1.80,.015,.015,brass,8);
 for(const z of [-.80,-1.80])b.box(r+.045,bull.y,z,.085,.13,.11,iron);
 // Striped canvas backstop with a rolled hem and laced eyelets.
 const sx=.60,ex=1.72;
 for(const x of [sx-.03,ex+.02])b.tube(x,.13,-1.62,x,2.92,-1.62,.030,.030,steel,9);
 b.tube(sx-.06,2.86,-1.62,ex+.05,2.86,-1.62,.026,.026,steel,9);b.tube(sx-.03,.30,-1.60,ex+.02,.30,-1.60,.022,.022,steel,8);
 for(let i=0;i<7;i++)for(let j=0;j<6;j++){
  const x=sx+(ex-sx)*i/7,X=sx+(ex-sx)*(i+1)/7,sag=v=>-1.60-.10*sin(pi*v),A=j/6,B=(j+1)/6,at=v=>.32+2.50*v;
  b.quad([x,at(A),sag(A)],[X,at(A),sag(A)],[X,at(B),sag(B)],[x,at(B),sag(B)],i%2?canvasB:canvasA)
 }
 for(let i=0;i<=7;i++)b.torus(sx+(ex-sx)*i/7,2.845,-1.60,.034,.006,'rope:#f8dfb5',0,pi/2,0,10);
 // Post that carries the target arm's guard, with a padded foot.
 b.tube(1.72,.13,-.80,1.72,2.55,-.80,.032,.028,steel,10);b.tube(1.72,.13,-.80,1.72,.19,-.80,.075,.055,iron,12);b.ball(1.72,2.57,-.80,.042,.042,.042,brass,10);
 // Header: rafters, a scalloped canvas eave and the painted board.
 b.box(0,roof+.075,-1.27,3.50,.07,2.42,walnut);
 for(const x of [-1.70,1.70])b.box(x,roof+.03,-1.2,.075,.12,2.5,gold);
 for(const z of [-.80])b.box(1.10,roof-.02,z,1.30,.07,.07,steel);
 b.tube(1.72,2.55,-.80,1.72,roof+.05,-.80,.022,.022,steel,8);
 for(let i=0;i<14;i++){
  const x=-1.75+3.5*i/14,X=x+.25,m=i%2?canvasB:canvasA,y=roof+.10,Z=.02;
  b.quad([x,y,Z],[X,y,Z],[X,y+.15,-.42],[x,y+.15,-.42],m);b.quad([x,y+.15,-.42],[X,y+.15,-.42],[X,y+.20,-2.5],[x,y+.20,-2.5],m);
  for(let j=0;j<6;j++){const c=n=>[(x+X)/2-cos(n*pi/6)*.125,y-.045-sin(n*pi/6)*.085,Z+.004];b.tri([(x+X)/2,y-.045,Z+.004],c(j),c(j+1),m)}
  b.quad([x,y-.045,Z+.004],[X,y-.045,Z+.004],[X,y,Z],[x,y,Z],m)
 }
 const sy=roof+.50;
 b.caster(false);
 b.box(0,sy,-.17,3.42,.56,.10,navy);b.box(0,sy,-.115,3.32,.49,.018,brass);b.sign('DUNK THE CLOWN',0,sy,-.101,3.24,.43,'#a8231d','#fff2c9');
 for(const s of both){b.box(s*1.735,sy,-.15,.07,.62,.15,gold);b.box(0,sy+s*.30,-.15,3.5,.05,.15,gold)}
 b.box(0,sy,-.228,3.2,.44,.02,navy);b.sign('DUNK THE CLOWN',0,sy,-.241,2.9,.36,'#12355a','#fff2c9',pi);
 for(let i=0;i<=12;i++){const x=-1.62+3.24*i/12,y=sy+.375+.05*(1-(x/1.62)**2);b.tube(x,y-.05,-.15,x,y,-.13,.030,.026,'metal:#bc6c2b',6);b.ball(x,y+.025,-.12,.034,.038,.034,lamp,6);lights.push([x,y+.025,-.08,.15,.62*i,0xffb046])}
 // Bunting looped below the eave.
 const flags=[red,cream,teal,gold];
 for(let i=0;i<13;i++){
  const p=t=>[-1.62+3.24*t,roof+.02-.17*(1-(2*((t*2)%1)-1)**2)-.02,.045],a=p(i/13+.0001),c=p((i+1)/13-.0001),m=[(a[0]+c[0])/2,(a[1]+c[1])/2-.19,.05];
  b.tube(...a,...c,.006,.006,'rope:#f8dfb5',4);b.tri(m,c,a,flags[i%4]);b.tri(m,a,c,flags[i%4])
 }
 // Ball rack: turned legs, a sloping tray and spare balls in a crate.
 const rx=1.17,rz=-.20;
 for(const x of both)for(const z of [-.13,.13])b.tube(rx+x*.44,.13,rz+z,rx+x*.44,.80-z*.35,rz+z,.026,.032,oak,8);
 b.box(rx,.40,rz,.92,.035,.30,pine);
 b.box(rx,.80,rz,1.02,.03,.36,walnut,.33);b.box(rx,.775,rz+.185,1.04,.085,.03,red,.33);b.box(rx,.90,rz-.165,1.04,.085,.03,red,.33);
 for(const s of both)b.box(rx+s*.515,.84,rz,.03,.09,.37,red,.33);
 b.box(rx,.665,rz+.165,.90,.16,.02,navy);b.sign('5 BALLS',rx,.665,rz+.177,.60,.13,'#12355a','#ffd36b');
 const ball=q=>{q.ball(0,0,0,.05,.05,.05,'paint:#fbf3df',10);q.torus(.018,0,0,.047,.0028,'paint:#c9352c',0,1.15,0,12);q.torus(-.018,0,0,.047,.0028,'paint:#c9352c',0,-1.15,0,12)};
 for(let i=0;i<16;i++){const row=i%2,c=i>>1;b.repeat('Dunk Tank • throwing balls',rx-.42+c*.12+row*.02,.868+row*.036,rz+.075-row*.105,i*1.7,ball)}
 for(let i=0;i<9;i++)b.repeat('Dunk Tank • throwing balls',rx-.36+(i%5)*.18+(i>4?.09:0),.468+(i>4?.065:0),rz+(i%2?.05:-.05),i*2.3,ball)
}
// Flat copies of several geometries as one, drawn in the order given.
function fuse(parts){
 const names=Object.keys(parts[0].geo.attributes),out=new T.BufferGeometry();
 const total=parts.reduce((n,p)=>n+p.geo.attributes.position.count,0),idx=[];
 for(const name of names){
  const a=parts[0].geo.attributes[name];
  out.setAttribute(name,new T.BufferAttribute(new a.array.constructor(total*a.itemSize),a.itemSize,a.normalized))
 }
 let v=0;
 for(const {geo,at=[0,0,0]} of parts){
  for(const name of names)out.attributes[name].array.set(geo.attributes[name].array,v*out.attributes[name].itemSize);
  const p=out.attributes.position.array,n=geo.attributes.position.count;
  for(let i=v;i<v+n;i++){p[i*3]+=at[0];p[i*3+1]+=at[1];p[i*3+2]+=at[2]}
  for(const i of geo.index.array)idx.push(v+i);
  v+=n
 }
 out.setIndex(idx);out.computeBoundingSphere();return out
}
function wave(mat,uniforms){
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  const code=`uniform float dunkTime,dunkStir;
   float lap(vec2 p){float r=length(p-vec2(${site.x.toFixed(2)},-1.30));
    return .006*sin(p.x*9.+dunkTime*2.1)+.005*sin(p.y*11.-dunkTime*1.7+p.x*4.)+dunkStir*(.085*sin(r*15.-dunkTime*12.)*exp(-r*.8)+.030*sin(p.x*21.+dunkTime*9.)*sin(p.y*17.-dunkTime*8.));}`;
  // lid: 1 on the open surface, 0 on the four clear sides. tone: opacity.
  s.vertexShader=code+'\nattribute vec2 body79;varying vec2 dunkAt,vBody79;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`
   float e79=.02,h79=lap(position.xz);vec3 objectNormal=normal;
   if(body79.x>.5)objectNormal=normalize(vec3(h79-lap(position.xz+vec2(e79,0.)),e79,h79-lap(position.xz+vec2(0.,e79))));`)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n dunkAt=position.xz;vBody79=body79;if(position.y>1.)transformed.y+=h79;');
  s.fragmentShader='uniform float dunkTime,dunkStir;varying vec2 dunkAt,vBody79;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float rim79=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);
   float net79=pow(.5+.5*sin(dunkAt.x*15.+1.5*sin(dunkAt.y*9.+dunkTime*1.3)+dunkTime),7.)*(.45+.55*sin(dunkAt.y*17.-dunkTime*1.1+2.*sin(dunkAt.x*7.)));
   outgoingLight+=diffuseColor.rgb*(rim79*.55+net79*mix(.10,.30,vBody79.x))+vec3(.8,.95,1.)*dunkStir*.16*net79;
   diffuseColor.a=min(.92,vBody79.y+rim79*.30+dunkStir*.12);
   #include <opaque_fragment>`)
 };
 mat.customProgramCacheKey=()=>'dunk-water-all'
}
export function dunkTank(scene,k,prefs={}){
 const group=new T.Group(),display=new T.Group();
 group.name=k.name;group.position.set(k.x,pierY,k.z);group.rotation.y=k.yaw;
 display.name='Display';group.userData.display=display;group.add(display);scene.add(group);
 const seat=new T.Group(),arm=new T.Group(),disc=new T.Group(),live=new T.Group();
 seat.position.set(site.x,site.seat-.03,-1.835);arm.position.set(tank.right+.05,bull.y,-.80);disc.position.set(bull.x-arm.position.x,0,.155);
 arm.add(disc);live.add(seat,arm);group.add(live);
 const garbage=[],own=o=>{garbage.push(o);return o};
 const registry=Symbol.for('boardwalk.carnival'),q=scene[registry]??={pending:[],kit:null};
 const lifetime=new AbortController();let lamps=null,parked=null,spare=null;
 function mount(kit){
  const join=(b,parent)=>{const parts=b.finish();parts.position.set(0,0,0);parent.add(parts);return parts};
  const lights=[],b=kit.build(k.name+' • tank',k.x,pierY,k.z);structure(b,lights);join(b,group);
  // Each moving part is one mesh. From across the pier the same three are
  // drawn as a single still one.
  const atlas=coastAtlas().material,still=[];
  const piece=(name,parent,at,make)=>{
   const c=kit.build('',0,0,0,true);make(c);const geo=own(c.finish()),mesh=new T.Mesh(geo,atlas);
   mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);still.push({geo,at})
  };
  const hinge=arm.position,eye=[hinge.x+disc.position.x,hinge.y,hinge.z+disc.position.z];
  piece('Dunk seat',seat,seat.position.toArray(),c=>{
   for(let i=0;i<4;i++)c.box(0,.012,.075+i*.113,.60,.036,.106,i%2?pine:oak);
   for(const x of [-.22,.22]){c.box(x,-.018,.235,.045,.026,.46,iron);c.tube(x-.03,0,0,x+.03,0,0,.030,.030,iron,10)}
   c.box(0,.012,.47,.61,.040,.022,brass)
  });
  piece('Dunk arm',arm,hinge.toArray(),c=>{
   c.tube(0,-.10,0,0,.10,0,.036,.036,iron,12);c.tube(0,0,.0,bull.x-hinge.x+.03,0,.055,.024,.020,steel,10);c.tube(bull.x-hinge.x,0,.05,bull.x-hinge.x,0,.145,.030,.030,iron,10);
   // A real wound return spring round the pivot.
   for(let i=0;i<44;i++){const p=n=>[.050*cos(n*.62),.105+n*.0042,.050*sin(n*.62)];c.tube(...p(i),...p(i+1),.0065,.0065,brass,5)}
  });
  piece('Dunk bullseye',disc,eye,c=>{
   const R=bull.radii[0];
   c.tube(0,0,-.03,0,0,-.002,R+.012,R+.012,iron,36);c.torus(0,0,0,R+.004,.012,brass,0,0,0,40);
   [[1,red],[.80,cream],[.60,red],[.40,cream],[.21,gold]].forEach(([s,m],i)=>c.tube(0,0,-.004,0,0,.002+i*.0022,R*s,R*s,m,36))
  });
  parked=new T.Mesh(own(fuse(still)),atlas);parked.name='Dunk seat and target, far';parked.receiveShadow=true;parked.visible=false;group.add(parked);
  group.traverse(n=>{if(n.name==='Dunk Tank • throwing balls')spare=n});
  lamps=bulbs(group,lights)
 }
 if(q.kit)mount(q.kit);else q.pending.push(mount);

 // ---- water, glass and spray ----
 const {left:l,right:r,front:f,back:bz,base,glass}=tank,inL=l+.045,inR=r-.045,inF=f-.03,inB=bz+.02,W=inR-inL,D=inF-inB,cx=(inL+inR)/2,cz=(inF+inB)/2;
 const uniforms={dunkTime:{value:0},dunkStir:{value:0}};
 // All the water is one mesh. Its faces are stored back to front, the order
 // they blend in. Bubbles belong in the middle, so two halves take over
 // while there are any.
 const cut=prefs.light?18:34,body=[[inB+.012,.30,W,cx,0],[cz,.26,D,inL,pi/2],[cz,.26,D,inR,-pi/2],null,[inF,.24,W,cx,0]].map(row=>{
  let g,tone=.50,lid=0;
  if(row){const [z,t,w,x,ry]=row;tone=t;g=new T.PlaneGeometry(w,site.water-base-.02,24,1);g.rotateY(ry);g.translate(x,(site.water+base+.02)/2,z)}
  else{lid=1;g=new T.PlaneGeometry(W,D,cut,cut);g.rotateX(-pi/2);g.translate(cx,site.water,cz)}
  const n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=lid;a[i*2+1]=tone}
  g.setAttribute('body79',new T.BufferAttribute(a,2));return {geo:g}
 });
 const waterMat=own(new MeshStandardMaterial({color:0x2fb9c9,roughness:.10,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide}));
 waterMat.forceSinglePass=true;wave(waterMat,uniforms);
 const wholeGeo=own(fuse(body)),seam=3*24*2*3,slice=(from,to)=>{
  const g=own(new T.BufferGeometry());for(const n in wholeGeo.attributes)g.setAttribute(n,wholeGeo.attributes[n]);
  g.setIndex(new T.BufferAttribute(wholeGeo.index.array.slice(from,to),1));g.boundingSphere=wholeGeo.boundingSphere;return g
 };
 const pool=(name,g,order)=>{const o=new T.Mesh(g,waterMat);o.name=name;o.renderOrder=order;group.add(o);return o};
 const whole=pool('Dunk water',wholeGeo,1),rear=pool('Dunk water, rear',slice(0,seam),1),fore=pool('Dunk water, front',slice(seam),3);
 rear.visible=fore.visible=false;for(const {geo} of body)geo.dispose();
 const acrylic=own(new MeshStandardMaterial({color:0xe6fbff,roughness:.05,transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide}));
 acrylic.forceSinglePass=true;
 const paneGeo=own(new T.PlaneGeometry(W+.04,glass-base-.06)),mid=(glass+base)/2+.02;
 const panesGeo=own(fuse([{geo:paneGeo,at:[cx,mid,f+.004]},...[l,r].map(x=>{const g=own(new T.PlaneGeometry(D,glass-base-.06));g.rotateY(pi/2);return {geo:g,at:[x,mid,cz]}})]));
 const pane=new T.Mesh(panesGeo,acrylic);pane.name='Dunk acrylic';pane.renderOrder=6;group.add(pane);
 // Reflections on the clear front, then sheets of water running down it.
 const runs={run:{value:9},day:{value:1},fade:{value:1}};
 const glazeMat=own(new T.ShaderMaterial({uniforms:runs,transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float run,day,fade;
  float h(float n){return fract(sin(n*91.7)*4373.5);}
  void main(){
   float d=v.x*1.35+v.y;
   float shine=.10*(smoothstep(.50,.52,d)*(1.-smoothstep(.72,.74,d))+.6*smoothstep(.78,.79,d)*(1.-smoothstep(.83,.84,d)));
   float wet=0.;
   for(int i=0;i<2;i++){
    float n=i==0?26.:43.,c=floor(v.x*n),x=fract(v.x*n)-.5+.16*sin(v.y*23.+c*5.),s=h(c+float(i)*37.);
    float head=1.08-run*(.25+.65*s)+.1*s,tail=smoothstep(head,head+.02,v.y)*(1.-smoothstep(head+.05,head+.62,v.y));
    wet+=tail*(1.-smoothstep(.09,.24*(.4+s),abs(x)))*step(.25,s);
   }
   float sheet=(1.-smoothstep(0.,.55,run))*(.35+.65*smoothstep(.2,.9,.5+.5*sin(v.x*97.+1.6*sin(v.y*5.-run*8.)+3.*sin(v.x*23.))));
   gl_FragColor=vec4(vec3(.86,.96,1.)*(.35+.65*day),fade*min(.75,shine+wet*.55*(1.-smoothstep(1.6,3.4,run))+sheet*.30));
  }`}));
 const glaze=new T.Mesh(paneGeo,glazeMat);glaze.name='Dunk reflections';glaze.position.set(cx,mid,f+.008);glaze.renderOrder=7;group.add(glaze);
 // Puddles on the deck and on the planks in front of it.
 const puddleMap=(()=>{const el=document.createElement('canvas');el.width=512;el.height=256;const c=el.getContext('2d');
  for(let i=0;i<70;i++){const a=i*2.4,x=256+180*cos(a)*Math.sqrt((i%23)/23),y=128+82*sin(a)*Math.sqrt((i%23)/23),s=14+(i*37%38);const g=c.createRadialGradient(x,y,s*.5,x,y,s);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,s*1.5,s*.7,0,0,tau);c.fill()}
  return own(new T.CanvasTexture(el))})();
 const puddleMat=own(new MeshStandardMaterial({color:0x4a2c1b,alphaMap:puddleMap,transparent:true,opacity:.62,depthWrite:false,roughness:.10,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 const puddle=new T.Mesh(own(fuse([[.05,.135,-.16,1.1,.30],[.2,.012,.62,2.5,1.0]].map(([x,y,z,w,h])=>{const g=own(new T.PlaneGeometry(w,h));g.rotateX(-pi/2);return {geo:g,at:[x-.6,y,z]}}))),puddleMat);
 puddle.name='Dunk puddles';puddle.receiveShadow=true;group.add(puddle);
 // One pool of drops serves the crown, the spray and the shake-off.
 const drops=prefs.light?70:150,dropGeo=own(new T.SphereGeometry(.017,8,6)),dropMat=own(new MeshStandardMaterial({color:0xcdf6ff,roughness:.08,transparent:true,opacity:.78,emissive:0x3a7a88,emissiveIntensity:.35}));
 const spray=own(new T.InstancedMesh(dropGeo,dropMat,drops));spray.frustumCulled=false;spray.count=0;spray.renderOrder=8;group.add(spray);
 const P=new Float32Array(drops*3),U=new Float32Array(drops*3),life=new Float32Array(drops),size=new Float32Array(drops);let next=0;
 const bubbleMat=own(new MeshStandardMaterial({color:0xf2ffff,roughness:.05,transparent:true,opacity:.55,depthWrite:false,emissive:0x5ba9b4,emissiveIntensity:.3})),fizz=own(new T.InstancedMesh(dropGeo,bubbleMat,46));
 fizz.frustumCulled=false;fizz.count=0;fizz.renderOrder=2;group.add(fizz);
 const M=new T.Matrix4(),pos=new T.Vector3(),scl=new T.Vector3(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 function throwDrop(x,y,z,vx,vy,vz,s){const i=next++%drops;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;U[i*3]=vx;U[i*3+1]=vy;U[i*3+2]=vz;life[i]=1.5;size[i]=s}
 function burst(n,power){for(let i=0;i<n;i++){const a=Math.random()*tau,v=power*(.35+.65*Math.random()),out=.25+.85*Math.random();throwDrop(site.x+.20*cos(a),site.water+.03,-1.32+.20*sin(a),out*v*.52*cos(a),v*(1.05-.22*out),out*v*.62*sin(a)+.25,.6+1.5*Math.random()*Math.random())}}
 // Crown: a thin wall of water that rises, frays and falls back.
 const crownGeo=own(new T.CylinderGeometry(1,.72,1,40,5,true));crownGeo.translate(0,.5,0);
 const crownU={age:{value:9},day:runs.day},crownMat=own(new T.ShaderMaterial({uniforms:crownU,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 v;varying float fr;uniform float age;void main(){v=uv;float a=uv.x*6.2831853;vec3 p=position;
   fr=.62+.24*sin(a*9.+1.)+.14*sin(a*17.);p.y*=fr;p.xz*=1.+.35*uv.y*uv.y+.05*sin(a*13.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 v;varying float fr;uniform float age,day;void main(){float s=.5+.5*sin(v.x*120.+3.*sin(v.y*9.+v.x*31.));
   float a=(.30+.45*s)*(1.-smoothstep(.35,1.,v.y+age*.5*s))*(1.-smoothstep(.45,.85,age));gl_FragColor=vec4(mix(vec3(.45,.82,.90),vec3(.97,1.,1.),s*.7+.3*v.y)*(.35+.65*day),a);}`}));
 const crown=new T.Mesh(crownGeo,crownMat);crown.position.set(site.x,site.water-.03,-1.32);crown.renderOrder=5;crown.visible=false;group.add(crown);

 // ---- state ----
 const say=pick(),voice={speech:null,anchor:null,bubble:'Sunset Bubble'},speakers=[voice],B=new T.Vector3();
 let clown=null,loading=false,failed=0,retry=0,active=false,level=0,seatA=0,seatV=0,armA=0,armV=0,scale=1,stir=0,crownAge=9,runAge=9,clock=0,nextLine=4,pending=null,lineDue=0,sound=null,shook=false,lastFall=-1,seen=false,root2=null,far=false,stay=0,mx=0,mz=0,skip=0,late=0;
 const honk=(cue)=>{if(sound)sound.launch674?.(cue,group.position,active)};
 function tell(kind,delay=0){pending=kind;lineDue=clock+delay}
 function line(kind){
  if(!root2||!seen)return;
  speak(root2,voice,say(kind));
  // Short jokes: long enough to read, gone before the next one.
  if(voice.speech){voice.speech.duration=2100+voice.speech.bubble.textContent.length*42;voice.speech.bubble.dataset.dunk=''}
 }
 const gesturesFor={idle:['wave','both','ears','point','laugh'],aim:['both','ears','shrug','wave','point'],miss:['laugh','ears','shrug'],near:['duck'],cage:['duck'],weak:['shrug'],start:['both'],end:['wave'],dunk:[],sweep:['shrug']};
 function perform(kind){
  line(kind);const set=gesturesFor[kind];
  if(clown&&set.length)clown.gesture(set[Math.floor(Math.random()*set.length)],kind==='near'||kind==='cage'?1.15:2.3);
  if(kind==='idle'||kind==='aim'||kind==='start')honk('dunk-honk');else if(kind==='miss'||kind==='weak')honk('dunk-laugh')
 }
 async function load(){
  if(loading||clown||lifetime.signal.aborted||failed>2)return;loading=true;
  try{
   const c=await dunkClown(group,lifetime.signal,!!prefs.light);
   if(lifetime.signal.aborted)c.dispose();else clown=c
  }catch(e){if(!lifetime.signal.aborted){failed++;retry=clock+20;console.warn('Dunk tank clown',e.message)}}
  finally{loading=false}
 }
 const api={
  get ready(){return !clown||clown.ready},get radius(){return bull.radii[level]},get level(){return level},
  get close(){return !!clown?.close},
  active(on){active=on;if(on){nextLine=clock+5;tell('start',.5)}else{nextLine=clock+6;tell('end',.3)}},
  setLevel(n){level=clamp(Math.trunc(n)||0,0,bull.radii.length-1)},
  taunt(){if(!pending&&clown?.ready)tell('aim')},
  result(hit,shot,sweep){
   if(hit){armV=-17;honk('dunk-bell');if(clown)clown.drop();seatV=-22;honk('dunk-slide');pending=null;line('fall');if(voice.speech)voice.speech.duration=1150;tell(sweep?'sweep':'dunk',beats.surface+.45);nextLine=clock+beats.done+3.2;return}
   if(shot==='near'){armV=-2.4;honk('dunk-ping')}
   tell(shot,.12);nextLine=clock+5
  },
  timing:beats
 };
 api.prepare138=async full=>{
  await load();
  if(full&&!lifetime.signal.aborted)await clown?.prepare138?.()
 };
 group.userData.dunk=api;
 function splash(){
  stir=1;crownAge=0;runAge=0;burst(prefs.light?46:105,3.7);honk('dunk-splash');sound?.punchSplash676?.(group.position)
 }
 function update(dt,t,m,cam,root,w,h,labels,audio,hidden){
  clock+=dt;sound=audio;root2=root;
  const dist=m?Math.hypot(m.x-k.x,m.z-k.z):999,eye=cam?cam.position.distanceTo(group.position):999;
  const near=!hidden&&Math.min(dist,eye)<62;
  seen=near&&Math.min(dist,eye)<44;
  // What the player can make out: metres from the lens, less any zoom.
  const look=active?0:Math.min(dist,eye/Math.max(1,cam?.zoom||1));
  const busy=clown?clown.falling>=0:seatA<-.01;
  far=!busy&&look>(far?18.5:20);
  live.visible=!parked||!far;if(parked)parked.visible=far;if(spare)spare.visible=look<(spare.visible?58:56);
  // Clear sheets with a tenth of an opacity melt away before they vanish.
  const clear=clamp((20-look)/5);
  acrylic.opacity=.09*clear;puddleMat.opacity=.62*clear;runs.fade.value=clear;pane.visible=puddle.visible=glaze.visible=clear>0;
  if(!near){if(voice.speech)clearSpeech(voice);if(clown){clown.show(false);clown.detail(false,dt)}spray.count=fizz.count=0;spray.visible=fizz.visible=crown.visible=false;return}
  lamps?.(t,prefs.light);
  if(!clown&&!loading&&dist<48&&clock>retry)load();
  uniforms.dunkTime.value=t%1000;stir=Math.max(0,stir-dt*.55);uniforms.dunkStir.value=stir*stir;
  runAge+=dt;runs.run.value=Math.min(9,runAge);
  // Unlit water takes its level from the scene's own daylight.
  let sum=0;for(const o of scene.children)if(o.isLight)sum+=o.intensity*(.3*o.color.r+.6*o.color.g+.1*o.color.b);
  runs.day.value=clamp(sum/3.2,.12,1);
  // Trapdoor and target are sprung bodies, stepped finely on slow frames.
  const falling=clown?clown.falling:-1,open=falling>=0&&falling<beats.top-.45||!clown&&seatV<-1;
  for(let left=Math.min(dt,.1);left>0;left-=.004){
   const d=Math.min(.004,left),goal=open?-1.50:0;
   seatV+=((goal-seatA)*(open?420:70)-seatV*(open?11:12))*d;seatA=Math.max(-1.62,seatA+seatV*d);if(seatA>.0&&!open){seatA=0;seatV*=-.2}
   armV+=(-armA*130-armV*5.2)*d;armA=clamp(armA+armV*d,-.95,.25)
  }
  seat.rotation.x=-seatA;arm.rotation.y=-armA;
  const want=bull.radii[level]/bull.radii[0];scale+=(want-scale)*Math.min(1,dt*6);disc.scale.set(scale,scale,1);
  if(clown){
   // The full avatar is for someone who steps up or stops to watch him.
   // Walking past along the pier keeps the small one.
   const pace=m&&dt>0?Math.hypot(m.x-mx,m.z-mz)/dt:0;if(m){mx=m.x;mz=m.z}
   stay=dist<9&&pace<1.4?stay+dt:0;
   clown.detail(active||dist<4.6||stay>.45||clown.close&&dist<16,dt);
   clown.show(true);clown.lamp(.42*(1-runs.day.value));
   // Past thirty metres twenty-five poses a second carry the same motion.
   late+=dt;skip=look>30&&!busy&&late<.04?1:0;
   if(!skip){clown.update(late,t,eye<62);late=0}
   const fall=clown.falling;
   if(lastFall<beats.splash&&fall>=beats.splash)splash();
   if(lastFall<beats.surface&&fall>=beats.surface){stir=Math.max(stir,.62);burst(18,1.7);honk('dunk-pop')}
   if(fall>beats.surface+.52&&fall<beats.surface+1.12||fall<0&&lastFall>=0||clock<shook){
    if(fall<0&&lastFall>=0)shook=clock+.8;
    const o=clown.headAt(B);group.worldToLocal(o);for(let i=0;i<(prefs.light?1:3);i++){const a=Math.random()*tau;throwDrop(o.x+.12*cos(a),o.y-.05,o.z+.12*sin(a),2.1*cos(a),1.2*Math.random(),2.1*sin(a),.35+.4*Math.random())}
   }
   if(clown.wet>.25&&fall<0&&Math.random()<dt*7*clown.wet)throwDrop(site.x+(Math.random()-.5)*.5,site.seat-.05-.35*Math.random(),-1.15,0,0,0,.45);
   if(fall>=beats.ladder&&fall<beats.top&&Math.random()<dt*24)throwDrop(site.ladderX+(Math.random()-.5)*.34,1.6+.3*Math.random(),-1.7,0,0,0,.5);
   lastFall=fall
  }
  // Spray
  let n=0;
  for(let i=0;i<drops;i++)if(life[i]>0){
   const j=i*3;life[i]-=dt;U[j+1]-=9.81*dt;P[j]+=U[j]*dt;P[j+1]+=U[j+1]*dt;P[j+2]+=U[j+2]*dt;
   const inside=P[j]>inL&&P[j]<inR&&P[j+2]>inB&&P[j+2]<inF;
   if(P[j+1]<(inside?site.water:.02)&&U[j+1]<0){life[i]=0;if(inside)stir=Math.max(stir,.16);continue}
   if(P[j+2]<inB+.03&&U[j+2]<0)U[j+2]*=-.2;
   if(P[j+1]<tank.roof&&P[j+1]>site.water&&inside&&(P[j]+U[j]*dt<inL||P[j]+U[j]*dt>inR))U[j]*=.5;
   dir.set(U[j],U[j+1],U[j+2]);const v=dir.length();turn.setFromUnitVectors(up,v>.01?dir.multiplyScalar(1/v):up);
   const s=size[i]*Math.min(1,life[i]*4);M.compose(pos.set(P[j],P[j+1],P[j+2]),turn,scl.set(s,s*(1+Math.min(1.5,v*.28)),s));spray.setMatrixAt(n++,M)
  }
  spray.count=n;spray.visible=n>0;if(n)spray.instanceMatrix.needsUpdate=true;
  // Air dragged under, a rush at first and then a string of bubbles.
  const under=lastFall-beats.splash,air=under>=0?under<1.25?1:Math.max(0,1-(under-1.25)/1.2):0,amount=Math.round(46*air);
  turn.identity();
  for(let i=0;i<amount;i++){
   const s=(i*.6180339)%1,q=(under*(.75+.8*s)+s*1.7)%1,y=mix(base+.12,site.water-.02,q),spread=.30+.10*s;
   M.compose(pos.set(clamp(site.x+spread*cos(i*2.4+q*2)+.02*sin(under*9+i),inL+.03,inR-.03),y,clamp(-1.24+spread*sin(i*2.4+q*2),inB+.03,inF-.03)),turn,scl.setScalar((.35+1.1*s)*(.6+.6*q)));fizz.setMatrixAt(i,M)
  }
  fizz.count=amount;fizz.visible=rear.visible=fore.visible=amount>0;whole.visible=!amount;if(amount)fizz.instanceMatrix.needsUpdate=true;
  crownAge+=dt;crown.visible=crownAge<.9;
  if(crown.visible){const u=crownAge/.9,rise=sin(pi*Math.min(1,.12+u*.95));crownU.age.value=crownAge;crown.scale.set(.30+.42*ease(u*1.6),.95*Math.max(.02,rise),.30+.36*ease(u*1.6))}
  // Talk
  if(pending&&clock>=lineDue){const kind=pending;pending=null;if(kind==='dunk'||kind==='sweep'||clown?.ready)perform(kind)}
  else if(!pending&&clown?.ready&&clock>nextLine){
   if(active){nextLine=clock+Math.max(3.6,6.6-1.0*level)+Math.random()*2;perform('aim')}
   else if(dist<13){nextLine=clock+9+Math.random()*7;perform('idle')}
   else nextLine=clock+1
  }
  if(voice.speech){
   if(!clown||!seen||!cam)voice.anchor=null;
   else{
    clown.headAt(B);const d=cam.position.distanceTo(B);B.project(cam);
    voice.anchor=Math.abs(B.x)<1&&Math.abs(B.y)<1&&B.z<1?[w*.5*(1+B.x),h*.5*(1-B.y),active?4:d]:null
   }
   layoutSpeech(speakers,w,h,labels)
  }
 }
 return {group,update,dispose(){
  if(lifetime.signal.aborted)return;lifetime.abort();clearSpeech(voice);clown?.dispose();clown=null;for(const g of garbage)g.dispose()
 }}
}
