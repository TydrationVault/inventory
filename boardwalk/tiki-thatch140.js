// Palm-leaf shingles tied in overlapping courses. A common cut-out fringe
// preserves individual straw tips at the eaves even on the canvas awnings.
import * as T from './three.js?v=18a1fb25';
const {sin,cos,PI,ceil}=Math;
function palmLeaf(){
 const c=document.createElement('canvas'),w=c.width=896,h=c.height=384;
 const g=c.getContext('2d',{willReadFrequently:true}),data=g.createImageData(w,h);
 let seed=7343;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Bundles of split leaves have a shaded root and bleached tips. Store
 // fibres at true texel resolution without rasterising thousands of paths.
 const strands=Array.from({length:w},(_,i)=>({
  len:h*(.78+r()*.195+.023*sin(i*.18)+.012*cos(i*.073)),tone:.77+.34*r()+.036*sin(i*.21),
  spark:.05*r(),phase:r()*PI*2
 }));
 for(let j=0,k=0;j<h;j++){
  const f=j/h,gain=.74+.38*Math.sin(f*1.87)-.14*Math.max(0,f-.72);
  for(let i=0;i<w;i++,k+=4){
   const u=(w+i+Math.round(3.1*sin(PI*2*i/w*13+f*2.11)*f+cos(f*3.8+PI*2*i/w*4)*3*f))%w;
   const t=strands[u],l=strands[(u+1)%w];
   const s=gain*(.67*t.tone+.33*l.tone+.127*(r()-.5)+.039*sin(8*f+t.phase))+.05*sin(.87*u+f)*sin(.14*u);
   data.data[k]=209*s;data.data[k+1]=153*s+4;data.data[k+2]=93*s+27*t.spark;
   data.data[k+3]=j<t.len?255:0
  }
 }
 g.putImageData(data,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 t.wrapS=T.RepeatWrapping??1000;t.name='Hand-tied nipa • split dried leaf';return t
}
export function roofSkin(kit,group){
 const pos=[],uv=[],idx=[];
 function course(n,rows,width,fn){
  const start=pos.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/rows;
   pos.push(...fn(u,v));
   uv.push(width*u,1-v);
   const h=start+j*(n+1)+i;
   if(i&&j)idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
  }
 }
 function hip(x,z,a,b,base,h,topA,topB,count){
  // Ridge cap carried across the two steepest pitches, with folded edges.
  const wide=topA>topB,r=(wide?topA:topB)+.147,d=(wide?topB:topA)+.307;
  course(15,8,1.41,(u,v)=>{
   const i=(2*u-1)*r,t=(v*2-1)*d;
   const y=base+h+.098-.243*(1-sin(PI*v))-.071*(2*u-1)**6;
   return wide?[x+i,y,z+t]:[x+t,y,z+i]
  });
  for(let side=0;side<4;side++){
   const front=side%2===0,sign=side<2?1:-1;
   const across=front?a:b,crown=front?topA:topB;
   const edge=front?b:a,run=edge-(front?topB:topA);
   const point=(u,k,v)=>{
    const t=2*u-1;
    const w=t*(across-(across-crown)*k+.11+.017*(1-v));
    const height=base+k*h-.112*sin(k*PI)+.059*t*t*(1-k)+.05*(1-v*v)-.037*v**5+.021*sin(21*u+6*k)+.009*sin(43*u-11*k);
    const d=sign*(edge-run*k+.056+.08*v*v);
    return front?[x+sign*w,height,z+d]:[x+d,height,z-sign*w]
   };
   const p=(u,k,v)=>point(u,Math.min(.997,k),v);
   // Continuous lining beneath the rows. The last strip folds around
   // the eave to show real thickness against the sky.
   course(20,4,across,(u,v)=>{const q=p(u,.998-v*.998,0);q[1]-=.126;return q});
   course(20,2,across,(u,v)=>{const q=p(u,0,v);q[1]-=.075;return q});
   for(let j=0;j<count;j++){
    const bot=j/count,top=(j+1)/count;
    const width=across-(across-crown)*bot;
    course(Math.max(5,ceil(width*6)),3,width*.89,(u,v)=>p(u,top-(v*1.26-.026)/count,v))
   }
  }
 }
 hip(0,-.89,3.97,3.42,7.14,1.99,.79,.05,5);
 // Half-height apron in front of the open balcony. No hidden roof
 // behind it obstructs the staircase or the upper walking surface.
 for(let j=0;j<3;j++){
  course(36,3,4.1,(u,v)=>{
   const t=(j+v*1.16)/3,x=2*u-1;
   return [x*(3.67+.34*t),4.56-.515*t-.101*sin(PI*t)+.053*(1-v*v)+.011*sin(53*u)+.047*x*x,2.18+1.59*t]
  })
 }
 // Gable projecting out of the ridge and over the balcony.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  course(16,3,2.4,(u,v)=>{
   const t=(j+v*1.2)/4;
   return [s*(1.97*t-.062),9.07-1.72*t-.18*sin(t*PI)+.085*(1-v*v)+.092*u*u,-.48+u*3.42]
  })
 }
 hip(6.04,-1.18,1.98,2.89,3.323,.99,.03,1,3);
 hip(9.09,-3.99,1.02,.88,2.21,.55,.28,.025,2);
 for(let j=0;j<2;j++){
  course(32,3,3.9,(u,v)=>{
   const t=(j+v*1.17)/2,a=u*2*PI;
   const r=(1.28+.028*sin(8*a))*t;
   return [6.05+r*sin(a),4.07-1.01*t-.15*sin(PI*t)+.066*(1-v*v),2.95+r*cos(a)]
  })
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const t=palmLeaf(),m=new kit.Standard({map:t,bumpMap:t,bumpScale:.017,roughness:.93,alphaTest:.33,side:T.DoubleSide});
 const o=new T.Mesh(g,m);o.name='Nipa palm • overlapping thatch and parasol';o.castShadow=o.receiveShadow=true;group.add(o);
 kit.signal?.addEventListener('abort',()=>{o.removeFromParent();g.dispose();m.dispose();t.dispose()},{once:true})
}
