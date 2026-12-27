import {marine} from './marine5163.js?v=18cdd21ccb';
import {mythic} from './mythic5163.js?v=18cdd21ccb';
import {decor515} from './decor515.js?v=18cdd21ccb';
// Display models are built once per slot, in tabletop coordinates. Use a
// separate vertex batch for each moving part, never an image-facing plane.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=18cdd21ccb';
const turn=2*Math.PI, sides=[-1,1];
const gold=0xf6bd59,navy=0x172538,trim=0x3c5066,glass=0x447599,white=0xfff3cd,steel=0xb6c9d4;
function oval(b,x,y,z,w,h,d,c,n=12){
 const p=(i,j)=>[x+w*Math.cos(i*turn/n)*Math.sin(j*Math.PI/8),y+h*Math.cos(j*Math.PI/8),z+d*Math.sin(i*turn/n)*Math.sin(j*Math.PI/8)];
 for(let j=0;j<8;j++)for(let i=0;i<n;i++)b.panel(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),c)
}
function hoops(b,x,y,z,r,thick,c,vertical=false,n=20){
 const point=i=>vertical?[x+r*Math.cos(i*turn/n),y+r*Math.sin(i*turn/n),z]:[x+r*Math.cos(i*turn/n),y,z+r*Math.sin(i*turn/n)];
 for(let i=0;i<n;i++)b.tube(...point(i),...point(i+1),thick,thick,c,6)
}
function helicopter(root){
 const shell=batch(),rotor=batch(),fan=batch();
 // Cross sections along the fuselage, twin tinted windows and a gold
 // coach stripe that follows the upper edge of the lower cowling.
 const cuts=[[-.98,.49,.018,.018],[-.865,.52,.102,.17],[-.69,.563,.19,.253],[-.492,.601,.26,.292],[-.46,.601,.269,.298],[-.246,.6,.285,.31],[-.208,.6,.285,.31],[.012,.607,.261,.277],[.054,.608,.25,.265],[.191,.629,.19,.197],[.32,.68,.073,.083],[.93,.764,.029,.034]];
 const P=(i,j)=>{const [x,y,h,d]=cuts[i],a=j*turn/32;return [x,y+Math.sin(a)*h,Math.cos(a)*d]};
 for(let i=1;i<cuts.length;i++)for(let j=0;j<32;j++){
  const k=(j>=8&&j<24)?(47-j)%32:j;
  const pane=(i===2||i===3||i===5||i===7)&&(k===31||k<=(i<=3?6:3));
  const col=pane?(k===3||k===2?0x86bed7:k>5?0x243f5c:glass):k===30?gold:(k<8?trim:navy);
  shell.panel(P(i-1,j),P(i,j),P(i,j+1),P(i-1,j+1),col)
 }
 oval(shell,-.965,.49,0,.026,.027,.037,navy);
 oval(shell,-.235,.842,0,.297,.104,.17,trim);
 for(const s of sides){
  const z=s*.228;
  shell.tube(-.75,.19,z,.216,.19,z,.023,.023,navy);
  shell.tube(-.75,.19,z,-.83,.238,z,.023,.016,steel);
  for(const x of [-.6,.045])shell.tube(x,.19,z,x+.065,.442,s*.145,.023,.018,trim);
  shell.box(-.271,.55,s*.313,.052,.012,.014,gold);
  shell.tube(-.11,.846,.14*s,.119,.865,.141*s,.054,.043,steel);
  shell.tube(.116,.865,.141*s,.125,.866,.14*s,.034,.033,navy);
  oval(shell,.137,.65,.236*s,.02,.02,.02,s===1?0xe44328:0x39eba8)
 }
 shell.tube(.678,.73,0,.924,.995,0,.083,.03,trim);
 shell.tube(.915,.986,0,.935,1.02,0,.031,.024,0xff4d42);
 shell.tube(.745,.755,0,.90,.524,0,.057,.02,navy);
 hoops(shell,.812,.724,0,.137,.022,trim,true,22);
 shell.tube(-.27,.93,0,-.27,1.036,0,.04,.031,steel);
 oval(shell,-.27,1.026,0,.09,.043,.09,navy);
 shell.mesh(root);
 for(const s of sides){
  rotor.box(s*.41,0,0,.8,.014,.062,navy);rotor.box(0,0,s*.41,.062,.014,.8,navy);
  rotor.box(.809*s,0,0,.036,.015,.063,gold);rotor.box(0,0,.809*s,.063,.015,.036,gold);
  fan.box(0,s*.057,0,.019,.114,.01,white);fan.box(s*.057,0,0,.114,.019,.01,white)
 }
 const main=rotor.mesh(root),tail=fan.mesh(root);
 main.name='Main rotor';tail.name='Tail rotor';
 main.position.set(-.27,1.027,0);tail.position.set(.812,.724,.056);
 root.scale.setScalar(.499);root.position.set(.039,-.034,0);
 return t=>{main.rotation.y=t*8.2;tail.rotation.z=-t*14.7;root.rotation.z=.027*Math.sin(2.1*t)}
}
function vehicle(root,key){
 const body=batch(),wheel=batch(),truck=/truck|ambulance|motorhome|van|buggy/.test(key);
 const taxi=key.includes('taxi'),race=/race|rod/.test(key);
 const red=taxi?gold:/ambulance/.test(key)?white:truck?0x338aaa:0xed4532;
 const axle=truck?.205:.14;
 body.box(0,axle+.106,0,1.48,.198,.643,red);
 body.box(.015,axle+.05,0,1.52,.062,.658,navy);
 body.box(-.07,axle+.198,0,1.24,.09,.624,red);
 if(/motorhome|van|ambulance|semi/.test(key)){
  body.box(.295,axle+.40,0,.885,.422,.665,red);
  body.box(.3,axle+.4,0,.842,.057,.672,0xfe812a)
 }
 const x=truck?-.285:.052,l=truck?.57:.76,h=truck?.32:.196;
 body.box(x,axle+.24+h/2,0,l,h,.535,glass);
 body.box(x,axle+.24+h,0,l,.054,.57,red);
 if(taxi)body.box(x,axle+.29+h,0,.11,.077,.24,white);
 if(race)body.box(.656,axle+.41,0,.18,.045,.755,navy);
 for(const s of sides){
  body.box(-.745,axle+.154,.21*s,.024,.064,.142,white);
  body.box(.746,axle+.153,.21*s,.023,.068,.138,0xf85432);
  body.box(x+.05,axle+.24+h/2,.271*s,.032,h,.029,navy);
  body.box(x-l*.5,axle+.24+h/2,.264*s,.038,h,.03,red);
  body.box(x-l*.41,axle+.29,.312*s,.076,.048,.107,navy);
  if(race)body.box(.638,axle+.306,.192*s,.033,.21,.037,navy);
  for(const a of sides){
   const c=a*.49;
   wheel.tube(c,axle,s*.255,c,axle,s*.371,axle,axle,0x161e2a,16);
   wheel.tube(c,axle,s*.372,c,axle,s*.383,axle*.63,axle*.63,steel,12);
   wheel.tube(c,axle,s*.384,c,axle,s*.395,axle*.33,axle*.33,navy)
  }
 }
 body.mesh(root);wheel.mesh(root);root.scale.setScalar(.68);
 return t=>{root.rotation.z=.015*Math.sin(t*3)}
}
function crown(root,key){
 const b=batch(),c=/coral/.test(key)?0xff8365:gold;
 const gems=/sand/.test(key)?0x35bebe:/deep/.test(key)?0x4283e2:0xe13242;
 b.tube(0,.055,0,0,.244,0,.376,.39,c,16);
 for(const y of [.07,.232])hoops(b,0,y,0,.39,.024,white);
 for(let i=0;i<10;i++){
  const a=i*turn/10;
  const p=(i,y,r)=>[Math.sin(i)*r,y,Math.cos(i)*r];
  const top=p(a,i%2?.456:.59,.462);
  const l=p(a-turn/20,.21,.385),r=p(a+turn/20,.21,.385);
  const base=p(a,.182,.416);
  b.tri(l,base,top,c);b.tri(base,r,top,0xd68a28);
  oval(b,...top,.041,.043,.041,white,7);oval(b,...p(a,.173,.397),.047,.062,.047,gems,7)
 }
 b.mesh(root);return ()=>{}
}
function gem(root,key){
 const b=batch(),c=({ruby:0xe93a69,emerald:0x20b686,sapphire:0x1b63eb,amethyst:0x9353d2,topaz:0xffab31,opal:0xfad2e5})[key]||0x55d8f3;
 const p=(i,y,r)=>[Math.cos(i*turn/10)*r,y,Math.sin(i*turn/10)*r];
 for(let i=0;i<10;i++){
  const l=p(i,.407,.48),r=p(i+1,.407,.48),a=p(i+.5,.587,.31),d=p(i+1.5,.587,.31);
  b.tri(l,r,[0,0,0],i%2?c:0x85daef);b.tri(l,r,a,i%3?c:white);
  b.tri(r,a,d,i%2?c:0xbcedff);b.tri(a,d,[0,.619,0],c)
 }
 b.mesh(root);return t=>root.rotation.z=.1*Math.sin(t*1.24)
}
export function miniature(root,title){
 const special=decor515(root,title);
 if(special)return special;
 const key=String(title||'').toLowerCase().replace(/[-_]/g,' ');
 const sea=marine(root,key)||mythic(root,key);if(sea)return sea;
 if(/^(jumbo jet|private jet|seaplane|space shuttle)$/.test(key))return aircraft(root,key);
 if(/^(sailboat|speedboat|luxury yacht|diamond mega yacht|cruise ship|pirate ship|ghost ship|golden galleon|ferry boat)$/.test(key))return vessel(root,key);
 if(key==='treasure chest')return chest(root);
 if(key.includes('helicopter'))return helicopter(root);
 if(/^(sports car|monster off road truck|race car|motorhome|fire truck|limousine|hot rod|pickup truck|ambulance|golden taxi|semi truck|beach buggy|surf van)$/.test(key))return vehicle(root,key);
 if(/crown|tiara/.test(key))return crown(root,key);
 if(/^(diamond|ruby|emerald|sapphire|amethyst|topaz|opal)$/.test(key))return gem(root,key);
 return null
}

function aircraft(root,key){
 const b=batch(),space=key.includes('shuttle'),jumbo=key.includes('jumbo'),sea=key.includes('sea');
 const paint=space?navy:sea?0xdc4442:0x3085b2;
 oval(b,0,.4,0,.855,.155,.155,white,24);
 for(const sign of sides){
  const s=sign;
  b.tri([-.39,.4,0],[.361,.4,.83*s],[.323,.4,0],steel);
  b.tri([.361,.4,.83*s],[.466,.4,.819*s],[.325,.4,0],steel);
  b.tube(.361,.4,.824*s,.446,.49,.846*s,.026,.018,paint);
  b.tri([.5,.429,0],[.826,.434,.353*s],[.78,.434,0],paint);
  if(!space)for(const d of jumbo?[.315,.54]:[.369]){
   const x=d-.47;
   b.tube(x,.328,s*d,x+.253,.328,s*d,.074,.053,paint,10);
   b.tube(x-.003,.328,s*d,x-.012,.328,s*d,.054,.05,navy)
  }
  if(sea)for(const a of sides){
   b.tube(a*.26,.375,s*.087,a*.27,.17,s*.195,.018,.018,navy);
   if(a===1)oval(b,0,.135,s*.196,.557,.056,.068,paint)
  }
  oval(b,-.648,.464,.062*s,.114,.035,.038,glass);
  for(let i=0;i<(space?2:jumbo?13:6);i++){
   const x=-.49+i*.078;
   oval(b,x,.43,s*.151*Math.sqrt(1-(x/.85)**2),.02,.021,.012,glass,7)
  }
 }
 b.tube(.595,.427,0,.781,.729,0,.103,.032,paint);
 b.tube(.778,.723,0,.798,.75,0,.033,.019,gold);
 b.mesh(root);root.scale.setScalar(.57);root.position.y=.02;
 return t=>root.rotation.x=.13*Math.sin(t*1.5)
}
function vessel(root,key){
 const b=batch(),sail=/sail|pirate|galleon|ghost/.test(key),historic=sail&&key!=='sailboat';
 const hull=key.includes('gold')?gold:historic?0x81432b:navy;
 const top=historic?0xe7b059:white;
 for(const s of sides){
  for(const [y,z,c] of [[.051,.155,hull],[.236,.266,top]]){
   const dy=y<.1?.185:.04,z2=y<.1?.266:.283,x=y<.1?-.677:-.88;
   b.panel([.69,y,z*s],[-.44,y,z*s],[-.45,y+dy,z2*s],[.693,y+dy,z2*s],c);
   b.panel([-.44,y,z*s],[x,y,0],[x-.203,y+dy,0],[-.45,y+dy,z2*s],c);
   b.tri([-.45,y+dy,0],[x-.203,y+dy,0],[-.45,y+dy,z2*s],c)
  }
  for(let j=0;j<7;j++)oval(b,-.359+j*.153,.182,s*.237,.026,.026,.014,gold,7)
 }
 b.box(.121,.26,0,1.15,.043,.561,top);b.box(.679,.15,0,.032,.2,.403,hull);
 b.box(.1,.052,0,1.17,.014,.312,hull);
 if(sail){
  for(const x of historic?[-.29,.26]:[0]){
   b.tube(x,.26,0,x,1.1,0,.025,.012,hull);
   b.tri([x,1.08,0],[x+.235,1.052,0],[x,.975,0],0xe55448);
   if(historic){
    for(let i=0;i<8;i++){
     const edge=(i,s)=>[x-.1*Math.sin(i*Math.PI/8),.421+i*.066,s*(.32-i*.013)];
     b.panel(edge(i,1),edge(i,-1),edge(i+1,-1),edge(i+1,1),key.includes('ghost')?0x80cec9:0xffefcf)
    }
   }else{
    b.tri([x-.026,.37,0],[x-.486,.37,0],[x-.026,.948,0],0xf8b03d);
    b.tri([x+.023,.349,0],[x+.48,.349,0],[x+.023,1.03,0],white)
   }
  }
 }else{
  const levels=key==='cruise ship'?4:key.includes('yacht')?2:1;
  for(let i=0;i<levels;i++){
   const w=.89-i*.122;
   b.box(.125,.336+i*.104,0,w,.116,.424,white);
   b.box(.12,.354+i*.104,0,w+.012,.048,.435,glass)
  }
  b.tube(.22,.3,0,.22,.58+levels*.1,0,.026,.012,steel);
  oval(b,.22,.58+levels*.1,0,.046,.046,.046,white)
 }
 b.mesh(root);root.scale.setScalar(.61);root.position.x=.06;
 return t=>root.rotation.x=.095*Math.sin(1.8*t)
}
function chest(root){
 const b=batch(),lid=batch();
 b.box(0,.204,0,.918,.37,.564,0x984527);
 b.box(0,.4,0,.916,.055,.588,gold);
 b.box(0,.432,0,.81,.018,.479,navy);
 for(const x of [-.363,.363]){
  b.box(x,.214,0,.071,.416,.585,gold);
  for(const s of sides)for(const y of [.082,.217,.348])oval(b,x,y,.299*s,.015,.015,.008,white,6);
 }
 for(let i=0;i<21;i++)oval(b,(i%7-3)*.103,.439+.025*Math.sin(i),((i/7|0)-1)*.129,.068,.041,.068,i%5?gold:0x4edcd6,7);
 for(const [x,w,c] of [[0,.918,0xa84e29],[-.366,.073,gold],[.366,.073,gold]]){
  const p=(i,s)=>[x+s*w*.5,Math.sin(i*Math.PI/12)*(c===gold?.252:.231),.286+Math.cos(i*Math.PI/12)*(c===gold?.296:.281)];
  for(let i=0;i<12;i++){
   lid.panel(p(i,1),p(i+1,1),p(i+1,-1),p(i,-1),c);
   if(c!==gold)for(const s of sides)lid.tri(p(i,s),p(i+1,s),[x+s*w*.5,0,.286],c)
  }
 }
 lid.box(0,.002,.578,.152,.149,.032,gold);
 oval(lid,0,.01,.598,.027,.036,.009,navy);
 b.mesh(root);
 const cap=lid.mesh(root);cap.position.set(0,.432,-.286);
 root.scale.setScalar(.91);
 return t=>{cap.rotation.x=-.44-.39*Math.sin(t*1.29)}
}
