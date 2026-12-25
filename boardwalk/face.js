// Face parts in the existing Head joint's local coordinates (millimetres).
// All replacement data is per avatar. Never edit a cached GLB or saved choice.
export const refineFace=(()=>{
const white=[1,1,1];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgb=c=>'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v*255)))).join(',')+')';
function surface(cols,rows,vertex,img){
 const pos=[],nrm=[],uv=[],idx=[];
 for(let i=0;i<=cols;i++){
  for(let j=0;j<=rows;j++){
   const [x,y,z,nx,ny,u,v]=vertex(i/cols,j);
   pos.push(x*.001,y*.001,z*.001);nrm.push(nx,ny,1);uv.push(u,v);
   if(i<cols&&j<rows){
    const a=i*(rows+1)+j,b=a+rows+1;
    idx.push(a,b,a+1,a+1,b,b+1)
   }
  }
 }
 return {pos:new Float32Array(pos),nrm:new Float32Array(nrm),uv:new Float32Array(uv),idx:new Uint16Array(idx),skin:false,img}
}
function palette(colors){
 const c=document.createElement('canvas');c.width=8;c.height=colors.length*8;
 const g=c.getContext('2d');
 colors.forEach((v,i)=>{g.fillStyle=rgb(v);g.fillRect(0,i*8,8,8)});
 return c
}
// Half-width, corner lift, opening, tooth band, asymmetry.
const expressions={
 smile:[31,5.2,0,0,0], neutral:[29,.8,0,0,0], smirk:[30,3,0,0,3.3],
 grin:[32,5.6,4.1,4.1,0], teeth:[32.6,6.3,5.9,5.9,0], laugh:[32.7,6.5,8.5,4.8,0],
 frown:[28,-3.6,0,0,0], open:[21,1.3,12.5,2.1,0], pout:[22,0,0,0,0]
};
function lips(cfg,part,shape){
 const [width,lift,opening,teeth,tilt]=shape,fem=cfg.c.body==='fem';
 const skin=cfg.skin,desired=part.t[0];
 const natural=mix(skin,[.65,.195,.25],fem?.49:.35);
 const lip=cfg.c.lips==='natural'?natural:desired;
 const edge=mix(lip,skin,.43),shade=mix(lip,[.13,.03,.04],.22);
 const line=lip.map((v,i)=>v*[.42,.25,.31][i]);
 const soft=mix(lip,skin,.14);
 const enamel=[.91,.865,.81];
 const tooth=opening?enamel:line;
 const colors=[edge,lip,soft,shade,line,line,line,tooth,tooth,line,shade,lip,edge];
 const img=palette(colors);
 // A rounded upper lip with a shallow Cupid's bow and a fuller lower lip.
 return surface(28,colors.length-1,(s,row)=>{
  const t=s*2-1,u=Math.abs(t),x=t*width,b=1-u*u;
  const profile=Math.sqrt(b),corners=lift*t*t+tilt*t;
  const curve=32.4+corners-.6*Math.cos(6*t)*b;
  const bow=1.25*Math.exp(-(((u-.27)/.16)**2))-.7*Math.exp(-((u/.13)**2));
  const fullness=fem?1:.78;
  const lower=6.6*fullness*b,upper=(4.7*fullness+bow)*b;
  const gap=opening*b,band=teeth*b,lo=curve-gap*.58,hi=lo+gap;
  const seam=1.12*profile;
  const Y=[lo-lower-seam,lo-lower*.76-seam,lo-lower*.44-seam,lo-seam,lo-.76*seam,lo,hi-band,hi-band+Math.min(.12*b,band),hi,hi+.56*seam,hi+seam,hi+.58*upper+seam,hi+upper+seam];
  const Z=[.8,2.25,2.85,2.2,2,1.8,1.9,1.95,1.98,2.1,2.45,2.8,.8];
  const slopes=[-.3,-.17,.18,.38,0,0,0,0,0,0,-.24,.19,.35];
  const y=Y[row],depth=97.65-.00565*x*x-.011*(y-34)**2;
  return [x,y,depth+.65+Z[row]*profile,.012*x,slopes[row],.5,(row+.5)/colors.length]
 },img)
}
// A recessed almond shape, with the upper lid resting over the irises.
function eyes(cfg,part){
 const c=cfg.c,wide=c.eyes==='wide',round=c.eyes==='round',long=c.eyes==='lashes',female=c.body==='fem';
 const iris=part.t[1],shadow=[.09,.055,.075],height=wide?1.19:round?1.08:c.eyes==='almond'?.88:1;
 const img=document.createElement('canvas');img.width=256;img.height=128;
 const g=img.getContext('2d');
 const grad=g.createLinearGradient(0,18,0,101);
 grad.addColorStop(0,'#e9d9cb');grad.addColorStop(.45,'#f2e9e6');grad.addColorStop(1,'#999292');g.fillStyle=grad;g.fillRect(0,0,256,128);
 function disc(x,y,r,col){
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 const ir=g.createRadialGradient(128,68,18,128,68,59);
 ir.addColorStop(0,rgb(mix(iris,shadow,.4)));ir.addColorStop(.58,rgb(mix(iris,[.95,.81,.62],.18)));
 ir.addColorStop(.8,rgb(iris));ir.addColorStop(.9,rgb(mix(iris,shadow,.7)));ir.addColorStop(1,'#241a24');
 disc(128,68,59,ir);disc(128,68,32,'#181320');
 const shade=g.createLinearGradient(0,52,0,100);shade.addColorStop(0,'#23131400');shade.addColorStop(1,'#211324aa');g.fillStyle=shade;g.fillRect(0,52,256,60);
 disc(110,81,11,'#fffaf0');disc(145,47,4,'#ffe9c698');
 g.fillStyle=female?'#371e25':'#472826';g.fillRect(0,110,256,18);
 g.fillStyle=rgb(mix(cfg.skin,shadow,.53));g.fillRect(0,0,256,13);
 // Build both eyes in one mesh, preserving the original draw count.
 const steps=24;
 const rows=12;
 const mesh=surface(steps*2+1,rows,(s,row)=>{
  const i=Math.round(s*(steps*2+1)),sign=i>steps?1:-1,t=(sign>0?i-steps-1:i)/steps*2-1;
  const b=1-t*t,q=Math.sqrt(b),o=t*sign;
  const x=39.4*sign+t*23.1;
  const center=101+o*1.25;
  const base=center-5.1*b*height,top=center+8.55*b*height;
  const y=row===0?base-.92*q:row===12?top+q*(long?3.6:female?2.55:1.75):base+(top-base)*Math.max(0,Math.min(8,row-2))/8;
  const z=83.6-8.3*o+b*8.9-.016*(y-102)**2+.6;
  const v=row<=1?.06:row>=11?.94:(68+(y-103.35)*4.8)/128;
  return [x,y,z,sign*(.31+o*.46),(y-102)*.032,(128+5*(t*23.1+sign*1.2))/256,v]
 },img);
 // Drop the strip between the eyes.
 mesh.idx=mesh.idx.filter((_,i)=>Math.floor(i/(rows*6))!==steps);
 return mesh
}

function relaxedBrows(part){
 const old=part.A,pos=new Float32Array(old.pos);
 for(let i=0;i<pos.length;i+=3){
   const x=Math.abs(pos[i]);
   const f=Math.max(0,Math.min(1,(x-.019)/.056));
   const middle=.126+.006*Math.sin(f*Math.PI);
   pos[i+1]=middle+(pos[i+1]-middle)*.7+.0055*(1-f)**2;
   pos[i+2]+=.00045
 }
 return {...old,pos,g:undefined}
}
return function refineFace(cfg){
 for(const p of cfg.parts){
  if(p.faceRefined||p.k?.startsWith('premium/'))continue;
  if(p.slot==='face/mouth'&&Object.prototype.hasOwnProperty.call(expressions,cfg.c.mouth)){
   p.A=lips(cfg,p,expressions[cfg.c.mouth]);p.t=[white,white];p.shine=.035
  }else if(p.slot==='face/brows'&&['normal','arched'].includes(cfg.c.brows)){
   p.A=relaxedBrows(p)
  }else if(p.slot==='face/eyes'&&['normal','wide','round','lashes','almond'].includes(cfg.c.eyes)){
   p.A=eyes(cfg,p);p.t=[white,white];p.shine=.015
  }else continue;
  p.faceRefined=true
 }
}
})();
