import {buildState,garmentBase,releaseGarment} from './builds.js';

// The supplied faces are continuous painted scans, including the lips
// and eyelids. Keep those surfaces sealed. Move the lip corners toward
// the cheekbone, compress the lower eyelid, and soften the lower jaw.
// All distances below are in millimetres relative to each scan's eyes.
const cache=new WeakMap();
function ease(x,a,b){
 if(x<=a)return 0;
 if(x>=b)return 1;
 const t=(x-a)/(b-a);return t*t*(3-2*t)
}
const arch=(x,a,b,c)=>x<b?ease(x,a,b):1-ease(x,b,c);
function muscles(f,rest,rim,budget){
 let job=cache.get(rest);
 if(job&&job.version!==rest.version)job=null;
 if(job?.ready)return job.ready;
 // Build the first mask over the opening frames while the gesture
 // eases in. The two base scans share this work between wearers.
 if(!job){
  job={ids:[],deltas:[],ranges:[],next:0,version:rest.version};
  cache.set(rest,job)
 }
 const {ids,deltas,ranges}=job;
 const vertices=rest.array,deadline=budget?performance.now()+.45:Infinity;
 for(let i=job.next;i<rest.count;i++){
  if(budget&&i>job.next&&!(i%256)&&performance.now()>deadline){
   job.next=i;return null
  }
  const d=(f?1551:1660)-1000*vertices[3*i+1];
  if(d< -51||d>129)continue;
  const z=1000*vertices[3*i+2],rx=1000*vertices[3*i];
  const x=Math.abs(rx),s=Math.sign(rx);
  if(x>=65||z<(f?58:28))continue;
  const skin=ease(z,f?58:28,f?88:61)*(1-ease(x,46,65))*(rim?1-rim.getX(i):1);
  if(!skin)continue;
  const smile=arch(d,34,f?65:63,92)*arch(x,0,f?31:28,54);
  const cheek=arch(d,2,31,65)*arch(x,14,40,65);
  const chin=ease(d,56,92)*(1-ease(d,98,129))*(1-ease(x,15,57));
  const eye=x-(f?36:30),lid=(1-ease(Math.abs(eye),6,f?26:21))*arch(d,f?-28:-19,2,f?32:24);
  const brow=arch(d,f?-51:-39,f?-30:-20,f?-11:-5)*ease(x,5,19)*(1-ease(x,47,61));
  if(!(smile||cheek||chin||lid||brow))continue;
  const a=.001*skin;
  ids.push(3*i);
  deltas.push(
   s*a*(4.4*smile+.85*cheek),a*((f?4.1:5.6)*smile+2.8*cheek),
   a*(2.35*cheek-1.7*smile),
   a*lid*(d*(f?.28:.32)+1.95),a*brow*(f?3.9:3.4),a*chin
  );
  // Reuse the scan's fixed order. Include short gaps to avoid issuing
  // individual GPU writes for every duplicate at a UV seam.
  if(ids.length===1||3*i-ids[ids.length-2]>672)ranges.push({start:3*i,count:3});
  else ranges[ranges.length-1].count=3*(i+1)-ranges[ranges.length-1].start;
 }
 const ready={indices:new Uint32Array(ids),data:new Float32Array(deltas),ranges};
 cache.set(rest,{ready,version:rest.version});
 return ready
}
export function expression132(man,body){
 const female=body==='female';
 // Haircuts that expose the forehead have a separate sewn portrait.
 const mesh=(female&&man.parent?.getObjectByName('Repaired portrait'))||man;
 let src,pose,table,g=0,l=0,b=0,j=0,pg=0,pl=0,pb=0,pj=0;
 function reset(){
  if(pose){
   if(mesh.geometry===pose)mesh.geometry=src;
   releaseGarment(src,pose)
  }
  src=pose=table=null;g=l=b=j=pg=pl=pb=pj=0
 }
 function update(action,p,dt){
  let grin=0,lid=0,brow=0,jaw=0;
  const u=ease(p,0,.13)*(1-ease(p,.79,1));
  if(action==='laugh'){
   const t=p*2.65;
   const beat=arch(t,.33,.60,.82)+arch(t,.82,.97,1.15)+arch(t,1.15,1.33,1.54)+
    .9*arch(t,1.54,1.70,1.92)+.7*arch(t,1.92,2.10,2.35);
   grin=u*(.79+.21*beat);lid=u*(.64+.36*beat);
   brow=u*(.57-.43*beat);jaw=u*(1.6+3*beat)
  }else if(action==='cheer'){
   grin=u*.88;lid=u*.46;brow=u*.83;jaw=u*2.35
  }else if(action==='dance'){
   const pulse=.5+.5*Math.cos(Math.PI*4*(4.2*p-.35));
   grin=u*(.58+.18*pulse);lid=.48*grin;brow=u*(.50-.27*pulse);jaw=grin*1.8
  }else if(action==='wave'||action==='thumbs'||action==='clap'){
   grin=u*(action==='clap'?.54:.67);lid=.47*grin;brow=u*(.29+.45*arch(p,.04,.23,.50));jaw=grin
  }else if(action==='point'){
   brow=u*.65;lid=.12*u;grin=.15*u
  }
  if(!grin&&!brow&&!pose){g=l=b=j=0;return}
  if(!table){
   src=mesh.geometry;
   const base=mesh===man?buildState(man)?.src:src;
   table=muscles(female,(base||src).attributes.position,src.attributes.joinAlpha,dt>0&&p<.14);
   if(!table)return
  }
  // A cut short laugh can hand off directly to another gesture.
  const w=dt>0?1-Math.exp(-dt*31):1;
  g+=(grin-g)*w;l+=(lid-l)*w;b+=(brow-b)*w;j+=(jaw-j)*w;
  if(!grin&&!brow&&Math.max(g,l,b,j)<.012){reset();return}
  // A held smile and small subpixel movements need no buffer refresh.
  if(Math.abs(g-pg)<.005&&Math.abs(l-pl)<.008&&Math.abs(b-pb)<.009&&Math.abs(j-pj)<.035)return;
  if(!pose){
   pose=garmentBase(src,['position']);
   mesh.geometry=pose
  }
  pg=g;pl=l;pb=b;pj=j;
  const attr=pose.attributes.position,out=attr.array,rest=src.attributes.position.array;
  const {indices,data,ranges}=table;
  for(let k=0,n=0;k<indices.length;k++,n+=6){
   const i=indices[k];
   out[i]=rest[i]+g*data[n];
   out[i+1]=rest[i+1]+g*data[n+1]+l*data[n+3]+b*data[n+4]-j*data[n+5];
   out[i+2]=rest[i+2]+g*data[n+2]-.28*j*data[n+5]
  }
  attr.clearUpdateRanges();
  for(const r of ranges)attr.updateRanges.push(r);
  attr.needsUpdate=true
 }
 return {update,reset,dispose:reset}
}
