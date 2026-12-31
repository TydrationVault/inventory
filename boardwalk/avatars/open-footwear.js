// Keep the player's selected dye on the upper. Skin and inset soles have
// separate swatches. No dynamically generated copy of a player profile.
import * as T from '../three.js?v=18a1fb25';
import {anatomy5165} from '../anatomy5165.js?v=519c85d9ec';

const {cos,sin,PI,min,max,abs,pow,exp}=Math,ss=T.MathUtils.smoothstep;
export async function openLast(body,row,far){
 const female=body==='female',foot=await anatomy5165.body({body:female?'fem':'masc'});
 return ()=>cut(foot,female,row.sku==='shoes/sandals',far,row.sku)
}
function cut(body,female,thong,far,sku){
 const pos=[],uv=[],ids=[],weights=[],ix=[],points=[[],[]];
 // Table columns carry the wearer's leather, skin, strap shadow, welt,
 // tread and stitching respectively. Rows hold local occlusion.
 const swatch=document.createElement('canvas');swatch.width=24;swatch.height=64;
 const ctx=swatch.getContext('2d');
 const colors=[[252,251,250,1],[255,255,255,.5],[142,126,119,1],[211,179,134,.23],[53,47,43,.23],[242,224,192,.23]];
 colors.forEach(([r,g,b,a],col)=>{
  for(let i=0;i<64;i++){
   const k=.33+.67*i/63;
   ctx.fillStyle='rgba('+r*k+','+g*k+','+b*k+','+a+')';ctx.fillRect(4*col,i,4,1)
  }
 });
 const vertex=(side,x,y,z,col,shade=1)=>{
  const i=pos.length/3,s=side?-1:1,t=ss(z,49,155);
  const a=s*(.12+x*.001);
  pos.push(a,y*.001,z*.001);
  uv.push((col+.5)/6,max(.008,min(.992,(shade-.33)/.67)));
  ids.push(side,side+2,0,0);weights.push(1-t,t,0,0);
  if(y<32&&col!==1)points[side].push({v:new T.Vector3(a,y*.001,z*.001),toe:t});
  return i
 };
 // The shared CC0 foot includes the toes, nails, arches and ankle bones.
 // Map the metatarsal line into each last before applying toe flexion.
 const remap=new Map(),p=body.pos;
 function footPoint(i){
  if(remap.has(i))return remap.get(i);
  let x=abs(p[3*i])*1000,y=p[3*i+1]*1000,z=p[3*i+2]*1000;
  const side=+(p[3*i]<0),heel=1-ss(z,-22,62);
  x-=(female?128:124)+2*ss(z,0,115);
  x*=female?.97:1.013;
  z-=(female?7:4)*heel;
  const angle=ss(y,76,148);
  x=x*(1-.66*angle);
  z=z*(1-.69*angle);
  const fore=ss(z,40,163);
  y=19+(y-(female?6.9:7.8))*(female?.92:.865)+.0022*max(0,z-130)**2;
  y-=max(0,y-114)*.52;
  const shin=ss(y,67,109);
  const shade=.939-.09*ss(-y,-51,-22)-.084*(1-min(1,body.uv[2*i]));
  const n=vertex(side,x,y,z,1,shade+.01*shin-.02*fore);
  remap.set(i,n);return n
 }
 for(let i=0;i<body.idx.length;i+=3){
  const a=body.idx[i],b=body.idx[i+1],c=body.idx[i+2];
  if(max(p[3*a+1],p[3*b+1],p[3*c+1])>.166)continue;
  ix.push(footPoint(a),footPoint(b),footPoint(c))
 }
 for(let side=0;side<2;side++){
  // Bevelled edge around an asymmetric footbed, broader at the ball
  // than the heel, toe spring and a slight roll at the back.
  function sweep(m,n,path,reverse=false){
   const start=pos.length/3;
   for(let i=0;i<=m;i++)for(let j=0;j<n;j++){
    const a=vertex(side,...path(i/m,2*PI*j/n,i,j));
    if(i){
     const b=start+i*n+(j+1)%n;
     if(reverse!==!!side)ix.push(a-n,a,b-n,b-n,a,b);else ix.push(a-n,b-n,a,b-n,b,a)
    }
   }
  }
  const lift=z=>.0022*max(0,z-130)**2+.002*max(0,-32-z)**2;
  const edge=[ [.01,1,4],[.93,0,4],[.988,1,4],[1,4,4],[1,5,4],[.995,6,2],[1,7,2],
    [1,13,0],[.995,14,0],[.982,15,2],[.96,16,3],[.95,19,3],[.92,20,3],[.885,20,3],[.88,19,3],[.01,19,3] ];
  sweep(edge.length-1,far?32:64,(t,a,i)=>{
   const [r,h,c]=edge[i],u=cos(a),v=sin(a);
   const z=56+130*r*Math.sign(u)*pow(abs(u),.855)-3*r*v*ss(u,.45,1);
   const toe=ss(z,42,132),s=(female?44:46)+10*toe-4*exp(-(((z-14)/31)**2));
   const x=r*s*Math.sign(v)*pow(abs(v),.77)+3*ss(z,0,65)-9*ss(z,113,187);
   return [x,h+lift(z),z,c,i===14?.79:i===5?.66:i>10?.96:.89]
  },true);
  const tape=(path,w,h,c,steps)=>{
   sweep(steps,far?6:10,(t,a)=>{
    const [x,y,z]=path(t),[ax,ay,az]=path(min(1,t+.01)),[bx,by,bz]=path(max(0,t-.01));
    const tangent=new T.Vector3(ax-bx,ay-by,az-bz).normalize();
    const right=new T.Vector3(0,1,0).cross(tangent);
    if(right.lengthSq()<.00001)right.set(1,0,0);
    right.normalize();
    const up=tangent.cross(right);
    const r=w*Math.sign(cos(a))*pow(abs(cos(a)),.55),s=h*Math.sign(sin(a))*pow(abs(sin(a)),.55);
    return [x+right.x*r+up.x*s,y+right.y*r+up.y*s,z+right.z*r+up.z*s,c,.9+.095*sin(a)]
   })
  };
  if(thong){
   tape(t=>[-17,18+t*40,130+3*t],3.5,3.5,2,3);
   for(const d of [-1,1]){
    const path=t=>[-17+(d*37+17)*t+11*d*sin(PI*t*.88),56+30*sin(PI*.90*t)-53*pow(t,5),133-106*t];
    tape(path,9,3.4,0,far?13:26);
    if(!far)for(const edge of [-1,1]){
     tape(t=>{const [x,y,z]=path(t);return [x+6.5*edge,y+3.1,z+edge*d*2.3]},.54,.54,5,32)
    }
   }
  }else{
   // Shape both edges of the padded band to the slope of the instep.
   function pad(u,v,r){
    const t=u*PI,arch=sin(t),z=78+v*32-7*arch;
    return [3-(43+7*arch+r+2*v)*cos(t),15+pow(arch,.68)*((female?78:87)+r-23*v+3*cos(t)),z]
   }
   const folds=[[-1,0],[-1,3],[-.97,5],[-.94,5.6],[-.86,4.5],[-.72,5.3],[-.49,5.7],[-.17,5.9],[.17,5.9],[.49,5.7],[.72,5.3],[.86,4.5],[.94,5.6],[.97,5],[1,3],[1,0],[.98,-1],[.3,-1],[-.3,-1],[-.98,-1]];
   sweep(far?14:32,folds.length,(u,a,i,j)=>[...pad(u,...folds[j]),j<2||j>13?2:0,j===4||j===11?.77:.99]);
   if(!far)for(const d of [-1,1])tape(t=>pad(t,d*.86,5.05),.43,.5,5,34)
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,array,n] of [['position',pos,3],['uv',uv,2],['weights',weights,4],['ids',ids,4]])g.setAttribute(key,new T.Float32BufferAttribute(array,n));
 g.setIndex(ix);g.computeVertexNormals();
 const tex=new T.Texture(swatch);tex.flipY=false;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 return {g,tex,item34:{sku,slot:'shoes',color:'#ffffff',cut:thong?'sandals':'slides'},points,users:0,finish}
}
function finish(mat){
 const base=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=> 'coastal-open-soles-1';
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    {
     float skinMask=step(.17,coord.x)*(1.-step(.33,coord.x));
     vec3 rest=tailorRest*1000.;
     float grain=sin(rest.x*1.92+rest.y*2.37)*sin(rest.z*2.61-rest.y*.83);
     float nearDetail=1.-smoothstep(.57,2.,max(fwidth(rest.x),fwidth(rest.z)));
     float bottom=step(.67,coord.x)*(1.-step(.82,coord.x))*step(rest.y,6.);
     float tread=smoothstep(.66,.88,cos(rest.z*1.12+.29*abs(abs(rest.x)-120.)));
     diffuseColor.rgb*=mix(1.+nearDetail*(.065*grain-.45*tread*bottom),1.08,skinMask);
     roughnessFactor=mix(.64+.05*grain*nearDetail,.85,skinMask);
    }
   `);
 }
}
