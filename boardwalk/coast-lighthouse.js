import {lightStation} from './ocean-layout.js';
// West shoal. The footprint, water exclusion, lamp focus and peak match
// the lighthouse that shipped with the deeper beach.
const iron='metal:#132c3a',steel='metal:#43647a',bronze='metal:#ebac50',gold='metal:#ffce69';
const scarlet='paint:#ca3826',trim='paint:#fff1cc',glass='glass:#285471',amber='glow:#ffce60';
const tau=Math.PI*2,half=Math.PI/2;
const point=(r,y,a)=>[r*Math.sin(a),y,r*Math.cos(a)];
const radius=y=>2.14-.0915*(y-1.27);
function landing(b){
 b.tube(0,-9.3,0,0,.39,0,3.48,3.41,'stone:#565057',24);
 for(let i=0;i<21;i++){
  const a=tau*i/21;
  const p=point(3.11,.18+.137*Math.sin(i*57),a);
  b.repeat('Breakwater stones',...p,a,u=>{
   u.ball(0,0,0,.606,.61,.461,'stone:#736963',7);
   u.ball(.29,-.21,.035,.327,.47,.423,'stone:#958373',6)
  },[.98+.09*Math.cos(i*23),.73+.24*Math.sin(i*47),1])
 }
 b.tube(0,.31,0,0,1.04,0,3.15,3.1,'stone:#867667',32);
 b.tube(0,1.018,0,0,1.112,0,3.19,3.19,iron,32);
 b.tube(0,1.11,0,0,1.27,0,3.15,3.15,'stone:#d0b798',32);
 for(let i=0;i<28;i++){
  const a=i*tau/28;
  b.repeat('Jetty dressed blocks',...point(3.075,.755,a),a,u=>{
   u.box(0,0,0,.662,.493,.125,'stone:#bea283');
   u.box(0,.235,.036,.664,.076,.142,'stone:#edd1a0')
  })
 }
 for(let i=0;i<14;i++){
  const a=(i+.5)*tau/14;
  b.repeat('Bronze mooring cleats',...point(2.946,1.27,a),a,u=>{
   u.tube(0,0,0,0,.146,0,.074,.062,iron);
   u.box(0,.157,0,.294,.047,.076,bronze)
  })
 }
}
function windowFrame(p){
 // Sloped like the masonry. Glazing sits behind the proud sill and
 // eyebrow, with a brass divided light and angled stone reveals.
 p.box(0,0,.008,.396,.741,.046,iron,-.091);
 p.box(0,0,.035,.283,.606,.028,glass,-.091);
 for(const side of [-1,1]){
  p.box(side*.216,0,.046,.082,.788,.149,trim,-.091);
  p.box(0,side*.394,.06-side*.036,.536,.098,.204,trim);
  p.box(0,side*.394+.059,.069-side*.036,.571,.035,.214,steel)
 }
 p.box(0,0,.059,.028,.662,.036,bronze,-.091);
 p.box(0,.066,.056,.307,.028,.04,bronze);
 p.box(0,-.351,.097,.437,.025,.135,bronze)
}
function tower(b){
 // Three-dimensional running bond. Each voussoir is flush with the
 // taper. Mortar lines stay continuous around the cylindrical shell.
 for(let band=0;band<5;band++){
  const y=1.27+2*band;
  const color=band%2?['stone:#d63828','stone:#ec4737','stone:#df3b2b']:['stone:#fff6dd','stone:#fff3d5','stone:#f9e9ce'];
  b.tube(0,y,0,0,y+2,0,radius(y)-.022,radius(y+2)-.022,band%2?'stone:#96312a':'stone:#dfcaaa',32);
  for(let row=0;row<7;row++){
   const lo=y+row*2/7+.006,hi=lo+2/7-.012,count=band>=3?24:32;
   for(let j=0;j<count;j++){
    const a=tau*(j+.5*(row%2))/count+.003,A=a+tau/count-.006;
    b.quad(point(radius(lo),lo,a),point(radius(lo),lo,A),point(radius(hi),hi,A),point(radius(hi),hi,a),color[(row*13+j*j+j%7)%3])
   }
  }
  for(let k=0;k<4;k++){
   if(!band&&!k)continue;
   const a=k*half;
   b.repeat('Recessed lightwell',...point(radius(y+.886),y+.886,a),a,windowFrame)
  }
  const h=y+1.948;
  b.tube(0,h,0,0,h+.047,0,radius(h)+.015,radius(h)+.025,band%2?scarlet:trim,32)
 }
 b.box(0,2.064,2.08,.868,1.59,.158,iron,-.091);
 for(let i=0;i<7;i++)b.box((i-3)*.098,2.058,2.175,.091,1.47,.103,'paint:#226577',-.091);
 for(const s of [-1,1]){
  b.box(s*.46,2.091,2.123,.12,1.659,.293,trim,-.091);
  b.box(0,2.051+s*.604,2.25-s*.055,.721,.073,.044,iron)
 }
 b.box(0,2.933,2.068,1.228,.137,.479,scarlet);
 b.box(0,1.308,2.399,1.132,.09,.452,'stone:#c4ae90');
 b.torus(0,2.331,2.23,.123,.024,bronze,-.091);
 b.tube(0,2.331,2.21,0,2.331,2.23,.103,.103,glass,12);
 b.ball(.226,1.967,2.271,.053,.052,.055,bronze)
}
function gallery(b){
 b.tube(0,11.27,0,0,11.639,0,1.26,1.91,iron,32);
 b.tube(0,11.63,0,0,11.796,0,1.93,1.93,steel,32);
 b.tube(0,11.795,0,0,11.84,0,1.929,1.929,bronze,32);
 for(let i=0;i<24;i++){
  const a=tau*i/24;
  b.repeat('Gallery stanchions',...point(1.864,11.84,a),a,u=>{
   u.tube(0,0,0,0,.854,0,.032,.025,iron);
   u.tube(0,.012,0,0,.089,0,.062,.058,bronze);
   u.ball(0,.846,0,.051,.046,.051,bronze,6)
  });
  if(i%2===0)b.repeat('Catwalk bracket',...point(1.882,11.622,a),a,u=>{
   u.tube(0,0,0,0,-.762,-.612,.048,.058,iron,6);
   u.box(0,-.045,0,.154,.109,.098,bronze)
  })
 }
 for(const h of [12.156,12.432,12.69])b.torus(0,h,0,1.864,h>12.5?.04:.021,h>12.5?bronze:iron,half,0,0,32);
 b.tube(0,11.84,0,0,12.19,0,1.09,1.09,scarlet,24);
 for(const h of [12.165,13.74])b.tube(0,h,0,0,h+.094,0,1.135,1.135,iron,24);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  b.repeat('Lantern mullions',...point(1,12.23,a),a,u=>{
   u.box(0,.76,0,.063,1.52,.074,iron);
   for(const h of [.058,1.454])u.box(0,h,0,.117,.104,.101,bronze)
  })
 }
 for(const h of [12.58,13.419])b.torus(0,h,0,1.01,.019,iron,half,0,0,24);
 b.tube(0,13.793,0,0,13.951,0,1.384,1.384,iron,32);
 for(let j=0;j<7;j++){
  const y=i=>13.947+.95*Math.sin(i*half/7),r=i=>1.38*Math.cos(i*half/7);
  b.tube(0,y(j),0,0,y(j+1),0,r(j),r(j+1),j%2?scarlet:'paint:#e84d34',32)
 }
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  b.repeat('Copper dome seams',0,13.947,0,a,u=>{
   const q=j=>[0,.955*Math.sin(j*half/7),1.383*Math.cos(j*half/7)];
   for(let j=0;j<7;j++)u.tube(...q(j),...q(j+1),.012,.012,bronze,4)
  })
 }
 b.tube(0,14.81,0,0,15.338,0,.106,.052,iron);
 b.ball(0,15.315,0,.089,.095,.089,gold)
}
export function buildLighthouse(kit){
 const b=kit.build('West Lighthouse',lightStation.x,0,lightStation.z);
 landing(b);tower(b);gallery(b);b.finish();
 const bulb=kit.build('Rotating Fresnel lens',lightStation.x,13.05,lightStation.z);
 bulb.caster(false);
 bulb.tube(0,-.825,0,0,.729,0,.51,.51,amber,20);
 for(let j=0;j<12;j++){
  const a=j*tau/12;
  bulb.repeat('Curved lantern glass',...point(.899,-.064,a),a,u=>{
   u.box(0,0,0,.441,1.492,.035,'glass:#74bdd1')
  });
  if(j===0||j===6)continue;
  for(const h of [-.21,.21])bulb.box(.92*Math.sin(a),h-.047,.92*Math.cos(a),.42,.294,.021,'glow:#ffcf65',0,a)
 }
 for(const s of [-1,1]){
  bulb.ball(0,-.045,s*.866,.46,.644,.122,'glow:#fff4a6',12);
  for(const r of [.189,.324,.429])bulb.torus(0,-.045,s*(.989-r*.06),r,.018,gold,0,0,0,20)
 }
 const rotor=bulb.finish();
 // Integer revolutions per day, synchronized with the water reflection.
 return t=>{rotor.rotation.y=t*tau/12}
}
