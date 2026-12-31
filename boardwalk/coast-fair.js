import {pierY} from './promenade-layout.js';
import {shopBuilt} from './layout.js?v=0728212e06';
// Positions are relative to each station. Local Z=0 is the public edge,
// the timber back meets the rail at -2.50 and all targets rest on y=1.045.
import * as T from './three.js?v=18a1fb25';

const pi=Math.PI,tau=pi*2,both=[-1,1],sin=Math.sin,cos=Math.cos;
const brass='metal:#ffbe56',bronze='metal:#bc6c2b',silver='metal:#d5edf5',
 rope='rope:#f8dfb5',cloth='fabric:#fff5d5',cream='paint:#fff2c9',
 oak='wood:#d98b4f',pine='wood:#f4bb77',walnut='wood:#733923',
 navy='paint:#112944',red='paint:#df4134',coral='paint:#ff763f',
 glass='glow:#ffe2a2',lemon='paint:#ffd565',coal='rubber:#192439';
const themes={
 rings:{dark:'#5c152f',base:'#ad2839',bright:'#f24b39'},
 cans:{dark:'#0a353e',base:'#116866',bright:'#15b8a0'},
 hoops:{dark:'#122b53',base:'#244f92',bright:'#4087c4'},
 balloons:{dark:'#123a55',base:'#c2322f',bright:'#e8483a'},
 prizes:{dark:'#5b2453',base:'#95376e',bright:'#ea6998'}
};

// A live world requests its stands before the compressed scenery arrives.
// Preview cameras can do it in the reverse order. Both share one atlas.
const registry=Symbol.for('boardwalk.carnival');
// Shared with the Balloon Pop gallery in pop-stand.js.
export {entry as carnivalEntry,themes,striped,marquee,hardwood,star,button,bow,parcel,penguin,octopus};
function entry(scene){
 return scene[registry]??={pending:[],kit:null}
}
export function attachCarnival(scene,kit){
 const q=entry(scene);
 q.kit=kit;
 for(const build of q.pending)build(kit);
 q.pending.length=0;
 kit.signal?.addEventListener('abort',()=>{delete scene[registry]},{once:true})
}
export function carnivalStand(scene,k,group,bulbs){
 const q=entry(scene),display=group.userData.display;
 if(k.id==='rings'){
  const plate=new T.Group();plate.name='Ring Toss • moving targets';
  group.add(plate);group.userData.plate=plate
 }
 function mount(kit){
  const hue=themes[k.id];
  const palette={ink:'paint:'+hue.dark,base:'paint:'+hue.base,trim:'paint:'+hue.bright,
   stripe:'fabric:'+hue.bright,shadow:'fabric:'+hue.base};
  const fresh=label=>kit.build(k.name+' • '+label,k.x,pierY,k.z);
  const fit=k.id==='prizes'?k.width/shopBuilt:1;
  function join(b,parent){
   const parts=b.finish(fit);parts.position.set(0,0,0);parent.add(parts)
  }
  const b=fresh('counter'),lights=[];
  if(k.id==='rings'){
   // The ring camera rises through this canopy to view all nine targets.
   const roof=fresh('carousel');carousel(roof,palette);
   marquee(roof,k,palette,lights,3.33);
   join(roof,display);
   const plate=fresh('bottle circles');targets(plate,palette);
   join(plate,group.userData.plate);
   ringStand(b,palette)
  }else if(k.id==='cans'){
   tinStand(b,palette);marquee(b,k,palette,lights,3.27)
  }else if(k.id==='hoops'){
   ballStand(b,palette);marquee(b,k,palette,lights,3.64)
  }else{
   prizeStand(b,k,palette,lights)
  }
  if(k.id!=='prizes')rewardCabinets(b,k.id,palette);
  join(b,group);
  if(fit!==1)for(const l of lights)l[0]*=fit;
  group.userData.updateLamps=bulbs(k.id==='rings'?display:group,lights)
 }
 if(q.kit)mount(q.kit);else q.pending.push(mount)
}

// Face ornaments use inlaid polygonal stars, bezels and enamel insets.
function star(b,x,y,z,r,m,angle=0){
 for(let i=0;i<10;i++){
  const tip=j=>[x+sin(angle+j*pi/5)*r*(j%2?.47:1),y+cos(angle+j*pi/5)*r*(j%2?.47:1),z];
  b.tri([x,y,z],tip(i),tip(i+1),m)
 }
}
function button(b,x,y,z,r,m,n=12){
 b.tube(x,y,z-.029,x,y,z,r,r,m,n)
}
function band(b,x,y,z,r,R,m,start=0,end=tau,n=24){
 for(let i=0;i<n;i++){
  const at=(j,d)=>[x+sin(start+(end-start)*j/n)*d,y,z+cos(start+(end-start)*j/n)*d];
  b.quad(at(i,r),at(i,R),at(i+1,R),at(i+1,r),m)
 }
}
function festoonLight(b){
 b.tube(0,.008,-.048,0,.008,-.013,.056,.046,bronze,6);
 b.ball(0,.008,0,.045,.053,.043,glass,6)
}
// Retain the centre throwing corridor and carriage travel. These two side
// cabinets are behind the bottle plate, can ramp or basketball return.
function rewardCabinets(b,id,p){
 const y=id==='hoops'?1.617:id==='cans'?1.835:1.382;
 const z=id==='cans'?-1.702:-1.884;
 for(const s of both){
  const x=s*1.631;
  for(let j=0;j<3;j++){
   const h=y+j*.477;
   b.box(x,h,z,.857,.063,.468,walnut);
   b.box(x,h-.012,z+.234,.878,.088,.052,brass);
   b.box(x,h-.011,z+.261,.79,.045,.009,p.trim);
   if(!j)continue;
   b.box(x,h-.061,z+.161,.685,.022,.069,glass);
   const prize=h-.443;
   b.repeat('Prizes • stitched bears',x+(j===1?-.179:.181),prize,z,-s*.26,bear,.68);
   if(id==='hoops'||j===1&&id==='cans'){
    const X=x+(j===1?.194:-.194);
    b.repeat('Prizes • signed basketballs',X,prize+.152,z,.23*s,ball=>{
     ball.ball(0,0,0,.15,.15,.15,coral,11);
     ball.torus(0,0,0,.15,.008,navy,pi/2,0,0,16);
     ball.torus(0,0,0,.15,.007,navy,0,pi/2,0,16)
    })
   }else b.repeat('Prizes • tied presents',x+(j===1?.19:-.19),prize,z,s*.065,parcel,.813)
  }
  for(const k of both){
   b.box(x+k*.416,y+.473,z-.079,.054,1.011,.256,p.ink);
   b.box(x+k*.416,y+.473,z+.059,.025,1.019,.036,p.trim)
  }
 }
 b.box(0,.967,.037,4.432,.103,.116,walnut);
 b.box(0,1.018,.033,4.465,.047,.126,pine);
 b.box(0,.922,.086,4.443,.024,.033,brass);
 for(const s of both)for(const i of [0,1,2]){
  const x=s*(.669+.599*i);
  b.tube(x,.814,-.053,x,.952,.081,.036,.04,bronze,7);
  button(b,x,.975,.109,.028,brass,7)
 }
}
function rafters(b,k,p,height){
 const z=k.id==='hoops'?.429:k.id==='cans'?.533:.59;
 const rim=height-.433;
 // Bracketed fascia and spaced rafters under a deeper leading edge.
 for(let i=-4;i<=4;i++){
  const x=i*.514;
  b.box(x,rim-.012,(z-.685)/2,.085,.128,z+.685,walnut);
  b.box(x,rim-.035,z,.10,.099,.054,brass);
  if(Math.abs(i)===4)b.tube(x,rim-.385,-.14,x,rim-.053,z-.012,.043,.056,oak,7)
 }
 b.box(0,rim+.039,z-.031,4.443,.096,.113,p.ink);
 b.box(0,rim-.014,z+.027,4.443,.028,.019,brass);
 // Support the raised marquee without a second label on the return.
 for(const s of both)b.box(s*1.782,rim+.23,z-.123,.087,.572,.091,p.base)
}

function marquee(b,k,p,points,y){
 const overhang=k.id==='rings'?.59:k.id==='cans'?.533:k.id==='hoops'?.429:k.id==='balloons'?.533:0;
 if(overhang)rafters(b,k,p,y);

 const length=k.id==='cans'?3.86:3.68;
 const sign=(x,Y,z,w,h,a=0)=>b.sign(k.name.toUpperCase(),x,Y,z,w,h,themes[k.id].dark,'#fff2c9',a);
 b.caster(false);
 b.box(0,y,overhang-.183,length+.282,.698,.234,p.ink);
 b.box(0,y,overhang-.07,length+.121,.643,.034,brass);
 sign(0,y,overhang-.046,length+.076,.602);
 for(const s of both){
  const x=s*(length/2+.128);
  b.box(x,y,overhang-.171,.145,.598,.252,p.base);
  for(let i=-1;i<=1;i++)button(b,x,y+i*.185,overhang-.027,.046,brass,7);
  b.box(0,y+s*.343,overhang-.143,length+.282,.053,.209,brass);
  if(k.id==='rings'||k.id==='prizes')continue;
  // Fit the end plates outside the folded awning and rear siding.
  b.box(s*2.252,y-.297,-1.31,.084,.355,1.99,p.ink);
  sign(s*2.301,y-.297,-1.31,1.94,.332,s*pi/2);
  // The route in from the shore and the return from the Vault both
  // have a readable projecting end sign, bolted into the corner posts.
  for(const z of [-2.155,-.465])b.box(s*2.145,y-.46,z,.181,.527,.127,p.base)
 }
 if(k.id!=='rings'&&k.id!=='prizes'){
 b.box(0,y-.36,-2.537,3.196,.536,.118,p.ink);
 sign(0,y-.36,-2.605,3.127,.493,pi);
 }
 const n=k.id==='cans'?16:14;
 const point=i=>{
  const t=i/n;return [(t-.5)*(length+.168),y+.394+.11*(1-4*t*(1-t)),overhang-.081]
 };
 for(let i=0;i<=n;i++){
  const [x,Y,z]=point(i);
  if(i)b.tube(...point(i-1),x,Y,z,.014,.014,coal,5);
  b.repeat('Porcelain bulb sockets',x,Y,z,0,festoonLight);
  points.push([x,Y+.008,z+.042,.158,.68*i,0xffb046])
 }
 for(const s of both)b.tube(s*(length/2+.084),y+.332,overhang-.086,s*(length/2+.084),y+.56,overhang-.086,.025,.021,brass,6)
}

// Each striped panel has a turned-under hem and a separate piped edge.
function valance(b,x,X,y,z,m,depth=.125){
 const mid=(x+X)/2;
 b.quad([x,y,z],[X,y,z],[X,y+.121,z-.014],[x,y+.121,z-.014],m);
 for(let j=0;j<7;j++){
  const v=(i,d)=>[mid+cos(i*pi/7)*(X-x)*.5,y-sin(i*pi/7)*d,z];
  b.tri([mid,y,z],v(j,depth),v(j+1,depth),m);
  b.quad(v(j,depth),v(j,depth+.018),v(j+1,depth+.018),v(j+1,depth),brass)
 }
}
function striped(b,p,profile,count,drop,hem){
 const X=2.227;
 for(let i=0;i<count;i++){
  const l=X*(2*i/count-1),r=X*(2*(i+1)/count-1);
  const m=i%2?cloth:p.stripe;
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],d=profile[j];
   b.quad([l,...a],[r,...a],[r,...d],[l,...d],m)
  }
  valance(b,l,r,profile[0][0]-.11,profile[0][1]+.014,m,hem*(i%2?.84:1));
  for(const s of both)if((s<0&&i===0)||(s>0&&i===count-1)){
   const x=s*X;
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],d=profile[j];
    b.quad([x,...a],[x,...d],[x,drop,d[1]],[x,drop,a[1]],p.shadow)
   }
  }
 }
}
function hardwood(b,frame,count=10,inset=0){
 b.caster(false);
 for(let j=0;j<count;j++){
  const depth=2.452/count,z=-.025-(j+.5)*depth;
  b.box(0,1.023-inset,z,4.411,.044,depth-.005,[oak,'wood:#d38246','wood:#eeae64','wood:#df9557'][j%4])
 }
 for(const s of both){
  b.box(0,.956,-1.25+s*1.183,4.477,.097,.113,frame);
  b.box(s*2.175,.959,-1.25,.143,.127,2.458,frame)
 }
 b.box(0,.996,-.044,4.464,.027,.077,brass)
}
function tray(b,x,r,p){
 b.tube(x,1.046,-.47,x,1.103,-.47,r+.072,r+.044,p.ink,14);
 b.tube(x,1.102,-.47,x,1.107,-.47,r+.038,r+.038,coal,16);
 b.torus(x,1.109,-.47,r+.029,.013,brass,pi/2,0,0,14)
}
function pedestal(b,h,x,z,p){
 b.tube(x,.126,z,x,h,z,.087,.072,p.base,10);
 for(const y of [.17,.884,1.187,h-.241,h-.122]){
  b.tube(x,y-.024,z,x,y+.052,z,.112,.115,p.ink,10);
  b.tube(x,y+.047,z,x,y+.072,z,.125,.117,brass,10)
 }
 for(let i=0;i<5;i++)button(b,x,1.459+i*.251,z+.086,.032,glass,7)
}
function raisedStar(b,x,y,z,r,p){
 button(b,x,y,z,r,brass,16);
 button(b,x,y,z+.007,r*.86,p.ink,16);
 star(b,x,y,z+.011,r*.69,cream)
}
function targets(b,p){
 b.caster(false);
 b.box(0,1.0465,-1.24,2.02,.003,2.055,p.ink);
 for(const s of both){
  b.box(0,1.049,-1.24+s*.996,1.963,.001,.016,brass);
  b.box(s*.976,1.049,-1.24,.016,.001,1.987,brass)
 }
 // Bottle centers and free lateral drift are set by fair-stage and games.
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const x=i*.54,z=-1.24+j*.55;
  band(b,x,1.049,z,.001,.201,i||j?p.base:'paint:#e99b26');
  band(b,x,1.049,z,.201,.221,brass);
  band(b,x,1.049,z,.15,.156,cream)
 }
}

// The carousel is sewn in radial, not cylindrical, panels. Each seam
// follows the slope to its corner and picks up the trim below the eaves.
function carousel(b,p){
 const peak=[0,4.538,-1.272],rim=3.042;
 b.caster(true);b.box(0,2.99,-1.25,4.413,.137,2.422,p.ink);b.caster(false);
 for(const s of both)for(const side of [true,false]){
  const count=side?7:13;
  const point=i=>{
   const f=i/count-.5;
   return side?[2.23*s,rim,-.974+3.072*f]:[4.46*f,rim,-.974+1.536*s]
  };
  for(let i=0;i<count;i++){
   const a=point(i),c=point(i+1),m=i%2?cloth:p.stripe;
   const mid=t=>t.map((v,j)=>v+(peak[j]-v)*.56-(j===1?.146:0));
   b.quad(a,c,mid(c),mid(a),m);b.tri(mid(c),mid(a),peak,m);
   if(!side&&s>0)valance(b,a[0],c[0],rim-.117,a[2]+.008,m,.128)
  }
 }
 b.tube(0,4.48,-1.272,0,4.66,-1.272,.262,.093,brass,12);
 b.ball(0,4.731,-1.272,.088,.112,.088,brass);
 for(const s of both){
  b.tube(s*1.89,3.421,-1.281,s*1.89,4.238,-1.281,.021,.016,brass);
  b.tri([s*1.89,4.172,-1.281],[s*1.89,3.811,-1.281],[s*1.295,3.997,-1.281],p.stripe);
  star(b,s*1.73,3.994,-1.275,.107,cloth);b.ball(s*1.89,4.254,-1.281,.041,.057,.042,glass,7)
 }
}
function ringStand(b,p){
 // Chamfered paneled plinth, spindles, a crown badge and pair of
 // bright cross-braces behind the rack of soda bottles.
 b.caster(true);b.box(0,.504,-1.312,4.284,.958,2.314,p.base);
 b.box(0,2.015,-2.411,4.312,2.113,.162,p.ink);b.caster(false);
 b.box(0,.145,-1.277,4.386,.244,2.389,p.ink);
 for(let i=-8;i<=8;i++){
  b.box(.223*i,.564,-.133,.203,.602,.052,i%2?p.base:p.trim);
  b.box(.223*i,.564,-.102,.128,.477,.029,p.base)
 }
 for(const y of [.19,.831])b.box(0,y,-.112,4.29,.049,.12,brass);
 b.box(0,.51,-.091,1.38,.641,.056,p.ink);
 raisedStar(b,0,.523,-.026,.289,p);
 for(const s of both){
  for(const d of [0,1]){
   b.box(s*(.47+d*.31),.524,-.049,.184,.184,.036,d?brass:cream,0,0,pi/4);
   b.box(s*(.47+d*.31),.524,-.025,.106,.106,.019,p.base,0,0,pi/4)
  }
  b.box(s*2.061,.518,-.123,.189,.711,.096,p.ink);
  for(const z of [-.172,-2.335])pedestal(b,3.009,s*2.089,z,p);
  tray(b,s*1.605,.224,p);
  const a=s*1.617;
  b.box(a,2.01,-2.303,.659,1.742,.05,p.base);
  b.torus(a,2.011,-2.241,.258,.035,brass,0,0,0,16);
  b.torus(a,1.743,-2.203,.205,.028,p.trim,0,0,0,16);
  for(const y of [1.311,2.631])star(b,a,y,-2.253,.103,lemon);
  b.box(s*2.113,1.196,-1.257,.119,.32,2.058,p.base);
  b.box(s*2.113,1.363,-1.257,.144,.054,2.06,brass);
  // The radial burst stays behind both playable shelves and HUD.
  for(let i=0;i<6;i++){
   const h=1.372+i*.278;
   b.tri([0,1.39,-2.32],[s*1.252,h,-2.32],[s*1.252,h+.137,-2.32],p.base)
  }
 }
 hardwood(b,p.ink)
}

// A pressed-metal shooting gallery with a folded, sawtooth canopy and a
// triangular stack of punched tins on the top of the nameboard.
function tinStand(b,p){
 b.caster(true);
 b.box(0,.49,-1.263,4.45,.932,2.415,p.base);
 b.box(0,1.976,-2.402,4.386,2.11,.184,p.ink);
 b.box(0,2.96,-1.279,4.464,.133,2.431,p.ink);
 b.caster(false);
 striped(b,p,[[2.983,.511],[3.717,-.594],[3.583,-.783],[3.303,-.804],
  [3.914,-1.791],[3.968,-1.937],[3.157,-2.492]],11,2.928,.099);
 for(const [y,z] of [[3.723,-.594],[3.975,-1.937]]){
  b.box(0,y,z,4.467,.04,.086,brass)
 }
 for(let i=-3;i<=3;i++){
  const x=i*.612;
  b.box(x,.514,-.049,.581,.638,.057,i%2?p.ink:p.trim);
  b.box(x,.514,-.015,.525,.597,.026,p.base);
  b.box(x,.511,-.004,.293,.293,.01,p.ink,0,0,pi/4);
  star(b,x,.518,.006,.123,i%2?brass:cream)
 }
 for(const y of [.122,.896]){
  b.box(0,y,-.058,4.47,.118,.115,p.ink);
  b.box(0,y,-.011,4.464,.027,.035,brass)
 }
 for(const s of both){
  const x=s*2.108;
  for(const z of [-.16,-2.341]){
   b.box(x,1.485,z,.166,2.963,.184,bronze);
   for(const y of [.168,.893,1.267,2.689])b.box(x,y,z,.214,.106,.225,p.ink)
  }
  b.tube(x,2.367,-.147,x-s*.533,2.921,-.146,.046,.038,brass);
  b.box(x,1.243,-1.26,.107,.387,2.196,p.ink);
  b.box(x,1.442,-1.26,.115,.051,2.196,p.trim);
  // Contoured metal ball feed falls towards the two real return cups.
  const X=s*1.659;
  b.box(X,1.392,-1.539,.419,.061,1.449,bronze,.349);
  b.box(X,1.126,-.872,.363,.163,.102,walnut);
  b.box(X,1.342,-2.173,.365,.584,.123,p.ink);
  for(const t of both)b.box(X+t*.198,1.462,-1.515,.028,.135,1.455,brass,.349);
  for(let j=0;j<3;j++){
   const z=-1.087-.256*j,y=1.392-(z+1.539)*.364+.159;
   b.ball(X,y,z,.117,.117,.117,j===1?cream:coral,9)
  }
  tray(b,s*1.605,.106,p);
  const a=s*1.396;
  for(const [i,r] of [.471,.383,.263,.162,.076].entries())button(b,a,2.182,-2.279+i*.009,r,[p.base,cream,red,cream,brass][i],20);
  for(let i=0;i<6;i++)button(b,x,1.573+.18*i,-.044,.042,glass,7)
 }
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.204;
  b.box(x,1.822,-2.297,.174,1.491,.039,j%2?p.base:'paint:#11605f')
 }
 // Enamel crown and rolled upper and lower lips on the tin silhouette.
 for(const [x,y] of [[-.19,3.833],[.19,3.833],[0,4.224]]){
  b.tube(x,y-.185,.379,x,y+.184,.379,.156,.156,red,10);
  for(const s of both)b.tube(x,y+s*.171-.014,.379,x,y+s*.171+.014,.379,.172,.172,silver,10);
  star(b,x,y,.541,.092,cream)
 }
 hardwood(b,p.ink,8,.007);
 b.box(0,1.04,-1.214,2.234,.004,1.92,p.ink);
 b.box(0,1.043,-1.214,2.17,.003,1.86,p.base);
 for(const s of both){
  b.box(0,1.045,-1.214+s*.856,2.013,.001,.023,cream);
  b.box(s*.991,1.045,-1.214,.024,.001,1.71,cream)
 }
 band(b,0,1.046,-1.244,.689,.709,cream)
}

// A banked basketball deck. The central 2.36 m remain unobstructed for
// the animated hoop carriage. Diamond cords only occupy the side wings.
function ballStand(b,p){
 b.caster(true);
 b.box(0,.535,-1.334,4.367,.904,2.298,p.ink);
 b.box(0,2.208,-2.426,4.355,2.401,.128,p.ink);
 b.box(0,3.29,-1.28,4.449,.146,2.424,p.base);
 b.caster(false);
 for(const y of [.126,.877]){
  b.box(0,y,-1.254,4.392,.155,2.423,p.base);
  b.box(0,y+.032,-.051,4.43,.059,.089,coral)
 }
 // Alternating pleats wrap a basketball-like rounded sports canopy.
 const shape=Array.from({length:11},(_,j)=>[3.319+.881*sin(pi*j/10),.417-2.914*j/10]);
 striped(b,p,shape,15,3.298,.087);
 for(let i=0;i<5;i++){
  const y=3.915+i*.063,w=1.361-.042*i;
  b.box(0,y,.225,w,.076,.155,coral)
 }
 const ball=(x,y,z,r)=>{
  button(b,x,y,z-.019,r+.025,p.ink,20);button(b,x,y,z,r,coral,20);
  for(const s of both){
   b.box(x,y,z+.005,r*1.987,r*.079,.008,navy,0,0,s*.786);
   for(let j=0;j<6;j++){
    const pt=i=>[x+s*r*(.47+.21*(1-cos((i-3)*.415))),y+(i-3)*r*.205,z+.006];
    b.tube(...pt(j),...pt(j+1),.026*r,.026*r,navy,4)
   }
  }
 };
 ball(0,.507,-.053,.252);
 ball(0,4.148,.345,.287);
 for(const s of both){
  const x=s*2.071;
  for(let i=0;i<5;i++){
   const u=s*(.576+i*.288);
   for(const d of both)b.box(u,.502+.097*d,-.149,.102,.267,.044,i%2?cream:coral,0,0,s*d*.661)
  }
  for(const z of [-.226,-2.34]){
   b.box(x,1.683,z,.172,3.211,.162,p.base);
   b.box(x,1.409,z,.205,.742,.215,coral);
   for(const y of [1.102,1.737,2.883,3.127])b.box(x,y,z,.221,.068,.221,p.ink)
  }
  b.box(x,1.222,-1.26,.136,.332,2.127,p.base);
  b.box(x,1.381,-1.26,.157,.057,2.127,coral);
  b.tube(x,2.751,-.201,x,3.181,-2.342,.044,.044,silver);
  // Clip each diagonal to the sloping net frame.
  for(const d of both)for(let i=-8;i<=8;i++){
   const rise=d*.87,intercept=2.178+i*.328;
   let lo=-1.025,hi=1.025;
   const bottom=(1.388-intercept)/rise,top=(2.96-intercept)/(rise+.202);
   if(d>0){lo=Math.max(lo,bottom);hi=Math.min(hi,top)}
   else{hi=Math.min(hi,bottom);lo=Math.max(lo,top)}
   if(hi-lo>.014)b.tube(x,intercept+lo*rise,lo-1.272,x,intercept+hi*rise,hi-1.272,.012,.012,rope,4)
  }
  for(let j=0;j<5;j++){
   const y=1.434+j*.339;
   b.box(s*1.587,y,-2.336,.332,.069,.038,coral,0,0,s*.339);
   button(b,x,1.941+j*.21,-.114,.04,glass,7)
  }
  tray(b,s*1.605,.165,p);
  b.box(s*1.18,1.143,-1.63,.12,.198,.42,p.ink)
 }
 for(const z of [-1.76,-1.50])b.tube(-1.18,1.143,z,1.18,1.143,z,.032,.032,silver,10);
 hardwood(b,p.ink,13,.007);
 for(const s of both){
  b.box(s*1.91,1.04,-1.203,.042,.004,2.149,cream);
  b.box(0,1.04,-1.203+s*1.071,3.859,.004,.035,cream)
 }
 b.box(0,1.041,-1.664,1.029,.004,1.246,p.base);
 for(const s of both)b.box(s*.524,1.045,-1.663,.024,.004,1.254,cream);
 b.box(0,1.045,-1.035,1.059,.003,.028,cream);
 band(b,0,1.045,-1.035,.512,.539,cream,-pi*.5,pi*.5);
 band(b,0,1.045,-2.225,1.656,1.684,cream,-pi*.5,pi*.5)
}

// Shelves stocked with the top hat, balloon pin and red sunglasses,
// wrapped rewards and soft toy bears. The floor plan is a recessed
// central display with two clipped projecting glass cases.
function bear(b){
 const fur='fabric:#dda062',light='fabric:#ffe1ad';
 b.ball(0,.182,0,.164,.184,.151,fur,9);
 b.ball(0,.397,.019,.189,.162,.154,fur,10);
 b.ball(0,.369,.158,.093,.067,.048,light,8);
 b.ball(0,.394,.198,.032,.023,.019,coal,7);
 for(const s of both){
  b.ball(s*.134,.521,.003,.079,.079,.053,fur,7);
  b.ball(s*.134,.523,.04,.048,.048,.018,light,6);
  b.ball(s*.078,.435,.157,.018,.021,.016,coal,6);
  b.ball(s*.149,.203,.057,.058,.122,.064,fur,7);
  b.ball(s*.095,.071,.114,.081,.079,.098,light,7);
  b.tri([0,.286,.132],[s*.093,.337,.137],[s*.086,.247,.16],red)
 }
 b.ball(0,.298,.143,.037,.037,.032,red,6)
}
function parcel(b){
 b.box(0,.157,0,.347,.307,.354,'paint:#35aeb3');
 b.box(0,.288,0,.376,.065,.38,'paint:#55cec3');
 b.box(0,.173,0,.062,.346,.383,brass);
 b.box(0,.171,0,.384,.341,.061,brass);
 for(const s of both)b.torus(s*.058,.374,0,.047,.012,brass,0,0,0,7)
}
function bow(b,x,y,z,r){
 for(const s of both){
  for(let j=0;j<11;j++){
   const point=(i,d)=>{
    const a=tau*i/11;
    return [x+r*s*(.49+.509*cos(a))*d,y+r*.37*sin(a)*(1+.37*cos(a))*d,z+r*.047*sin(a)]
   };
   b.quad(point(j,1),point(j+1,1),point(j+1,.73),point(j,.73),brass);
   b.tri([x+r*s*.4,y,z-r*.079],point(j,.73),point(j+1,.73),'fabric:#ef4d6e')
  }
  b.box(x+s*.21*r,y-.217*r,z-.102*r,.165*r,.61*r,.04*r,brass,0,0,s*.483)
 }
 b.ball(x,y,z,.162*r,.187*r,.118*r,lemon,10)
}
// Two curved display wings flank a dedicated service bay. Dot has a
// continuous raised floor behind a shallow ledge, clear to wave and turn.
function prizeStand(b,k,p,lights){
 const half=shopBuilt/2,back=-k.depth,depth=k.depth;
 const lip=.61;
 b.caster(true);
 b.box(0,.09,back/2,2*half-.14,.18,depth-.04,walnut);
 b.box(0,1.55,back+.105,2*half-.15,3.1,.19,p.ink);
 b.box(0,.496,-lip/2,2*half-.16,.986,lip-.095,p.ink);
 b.box(0,3.103,back/2,2*half-.1,.148,depth-.025,p.ink);
 b.caster(false);
 // Striped canvas vault with piped scallops. Keep the central label and
 // storyteller badge in the clear opening beneath the peaked marquee.
 const arch=i=>[3.16+1.04*sin(pi*i/10),-.019+(back+.048)*i/10];
 const count=33,dx=(2*half-.07)/count;
 for(let i=0;i<count;i++){
  const l=dx*(i-count/2),r=l+dx,m=i%2?cloth:p.stripe;
  for(let j=0;j<10;j++){
   const A=arch(j),B=arch(j+1);
   b.quad([l,...A],[r,...A],[r,...B],[l,...B],m);
   if(!i||i===count-1){
    const x=i?r:l;
    b.quad([x,...A],[x,...B],[x,3.14,B[1]],[x,3.14,A[1]],p.shadow)
   }
  }
  valance(b,l,r,3.059,-.002,m,.127)
 }
 b.box(0,4.203,back/2,2*half-.05,.054,.099,brass);
 b.box(0,3.144,back+.075,2*half-.136,.111,.158,brass);
 // Six cabinet bays with illuminated shelf lips and pinstriping.
 for(const s of both){
  for(const x of [half-.165,2.166])for(const z of [-.164,back+.257])pedestal(b,3.04,s*x,z,p);
  const edge=half-.166;
  b.box(s*edge,.553,back/2,.132,.89,depth-.27,p.base);
  b.box(s*edge,1.007,back/2,.269,.072,depth-.18,pine);
  b.box(s*edge,2.902,back/2,.086,.433,depth-.22,p.ink);
  b.sign('PRIZE SHOP',s*(edge+.056),2.9,back/2,2.34,.383,themes.prizes.dark,'#fff2c9',s*pi/2);
  b.tube(s*edge,2.354,-.19,s*(edge-.644),3.035,-.191,.05,.061,brass,8);
  for(let i=0;i<3;i++){
   const x=s*(1.34+i*1.88);
   b.box(x,1.621,back+.258,1.805,2.64,.059,p.base);
   for(const u of [-.922,.922]){
    b.box(x+u,1.63,back+.565,.073,2.68,.432,walnut);
    b.box(x+u,1.63,back+.795,.03,2.687,.028,brass)
   }
   for(let row=0;row<4;row++){
    const y=.783+.69*row;
    b.box(x,y,back+.565,1.82,.061,.579,oak);
    b.box(x,y,back+.861,1.81,.034,.025,brass);
    b.box(x,y-.037,back+.824,1.713,.019,.021,glass);
    if(row===3)break;
    for(let j=-1;j<=1;j++){
     const id=(j+row+2*i+(s>0?1:0)+3)%4,u=x+.526*j;
     const [key,make,scale]=[
      ['Stuffed bear prizes',bear,.925],['Gift parcels',parcel,1.128],
      ['Plush octopus',octopus,1],['Plush penguins',penguin,1]
     ][id];
     b.repeat(key,u,y+.033,back+.555,-j*.21,make,scale)
    }
   }
  }
  for(const h of [1.19,1.65,2.11,2.57])star(b,s*.235,h,back+.211,.146,brass);
  // Gold-trimmed raised dais for the featured rewards.
  for(const j of [0,1]){
   const x=s*(3.16+j*1.916),z=-1.384;
   b.tube(x,.18,z,x,1.042,z,.626,.566,p.base,16);
   for(const h of [.387,.812,1.023])b.tube(x,h,z,x,h+.063,z,.667,.66,brass,16);
   b.tube(x,1.087,z,x,1.124,z,.613,.597,glass,16);
   b.tube(x,1.123,z,x,1.181,z,.578,.562,p.ink,16);
   if(!j){
    if(s<0)ribbonHat(b,x,z,p);
    else prizeCup(b,x,z)
   }else if(s<0)b.repeat('Plush penguins',x,1.182,z,.212,penguin,2.3);
   else b.repeat('Stuffed bear prizes',x,1.182,z,-.194,bear,2.207);
  }
  for(const h of [.07,.879])b.box(s*half/2,h,-.032,half-.125,.075,.049,brass);
  for(let i=0;i<3;i++){
   const x=s*(i+.5)*(half-.135)/3;
   b.box(x,.484,-.038,1.961,.681,.034,p.base);
   for(const d of both)b.box(x+.859*d,.483,-.009,.047,.694,.02,p.trim);
   if(i===1)bow(b,x,.533,.064,.369);
   else for(let j=-1;j<=1;j++)raisedStar(b,x+.47*j,.484,.018,j?.125:.201,p);
   for(let j=-1;j<=1;j++){
    const X=x+.519*j;if(Math.abs(X)<.95)continue;
    const pick=(i*3+j+1+(s<0?1:0))%3;
    const [key,make]=[['Gift parcels',parcel],['Stuffed bear prizes',bear],['Plush octopus',octopus]][pick];
    b.repeat(key,X,1.046,-.319,-j*.133,make,j?.827:1.026)
   }
  }
  const x=s*1.491;
  b.tube(x,.18,-1.483,x,1.068,-1.483,.205,.134,p.ink,9);
  b.tube(x,1.045,-1.483,x,1.089,-1.483,.163,.159,brass,9);
  for(let i=-1;i<=1;i++){
   const u=x+i*.258,y=2.22-Math.abs(i)*.352+.075*i;
   b.tube(x,1.038,-1.483,u,y,-1.483,.009,.012,rope,5);
   b.ball(u,y,-1.483,.19,.246,.182,[lemon,'paint:#35dabd',red][i+1],12);
   b.ball(u-.079,y+.083,-1.328,.026,.051,.019,cream,7)
  }
  // Cascading lights on brass chains frame the central marquee.
  const point=i=>[s*(2.007+i*(half-2.155)/13),3.714-.318*sin(i*pi/13),-.104];
  for(let i=0;i<14;i++){
   const [X,y,z]=point(i);
   if(i)b.tube(...point(i-1),X,y,z,.017,.017,brass,6);
   b.repeat('Porcelain bulb sockets',X,y,z,0,festoonLight);
   lights.push([X,y+.008,z+.042,.143,i*.451,0xffb046])
  }
  b.box(s*(half-.151),3.356,-.126,.067,.817,.073,brass);
  for(let i=0;i<3;i++)raisedStar(b,s*(2.669+i*1.45),3.147,.035,.113,p)
 }
 b.box(0,.971,-.312,2*half-.055,.112,.632,walnut);
 for(let i=0;i<4;i++)b.box(0,1.021,-.085-i*.155,2*half-.056,.048,.153,i%2?oak:pine);
 b.box(0,.978,-.009,2*half-.059,.033,.043,brass);
 bow(b,0,4.147,-.236,.777);
 marquee(b,k,p,lights,3.552)
}
function penguin(b){
 b.ball(0,.259,0,.187,.244,.156,navy,10);
 b.ball(0,.261,.066,.154,.217,.111,cloth,10);
 b.ball(0,.452,0,.161,.117,.13,navy,10);
 b.tube(0,.374,.135,0,.356,.208,.056,.01,coral,7);
 for(const s of both){
  b.ball(s*.077,.43,.12,.021,.022,.018,coal,6);
  b.ball(s*.164,.239,0,.057,.132,.069,navy,7);
  b.ball(s*.091,.037,.08,.082,.037,.084,coral,7)
 }
}
function octopus(b){
 const m='fabric:#e46094';
 b.ball(0,.242,0,.196,.199,.176,m,10);
 for(let i=0;i<8;i++)b.ball(.168*cos(i*pi/4),.064,.142*sin(i*pi/4),.075,.066,.083,m,6);
 for(const s of both){
  b.ball(.077*s,.233,.159,.031,.039,.026,coal,6);
  b.ball(.084*s,.244,.181,.012,.012,.009,cloth,6)
 }
 b.ball(0,.184,.173,.035,.018,.018,red,6)
}
function ribbonHat(b,x,z,p){
 b.tube(x,1.18,z,x,1.251,z,.534,.511,navy,18);
 b.tube(x,1.25,z,x,2.055,z,.312,.395,navy,18);
 b.tube(x,1.286,z,x,1.464,z,.326,.344,red,18);
 b.tube(x,2.049,z,x,2.099,z,.396,.402,brass,18);
 b.tube(x+.235,1.361,z+.22,x+.532,2.211,z,.019,.074,p.trim);
 button(b,x,1.382,z+.359,.094,brass,10)
}
function prizeCup(b,x,z){
 b.tube(x,1.18,z,x,1.286,z,.368,.327,walnut,14);
 b.tube(x,1.285,z,x,1.392,z,.25,.095,brass,14);
 b.tube(x,1.389,z,x,1.689,z,.102,.064,brass,12);
 b.tube(x,1.686,z,x,2.176,z,.143,.386,brass,20);
 b.tube(x,2.17,z,x,2.183,z,.33,.334,bronze,20);
 b.torus(x,2.179,z,.366,.032,lemon,pi/2,0,0,20);
 for(const s of both)b.torus(x+s*.347,1.955,z,.181,.039,brass,0,0,0,18);
 star(b,x,1.954,z+.35,.118,cream)
}
