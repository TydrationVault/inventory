// The three editions have their own skinned models, with raised coloured
// embroidery instead of a flat apparelPrint atlas. Keep the original CTM
// triangles and ink. Lay the front, back, cuff and collar panels separately.
const clamp=x=>Math.max(0,Math.min(1,x));
const fabric=new WeakMap();
function transfer(source,sku,far){
 let pair=fabric.get(source);
 if(!pair)fabric.set(source,pair=[]);
 if(pair[+far])return pair[+far];
 const royal=sku==='P119',koi=sku==='P070';
 const {idx,pos:p,uv}=source,img=document.createElement('canvas');
 const scale=far?1:3;
 img.width=256*scale;img.height=512*scale;
 const ctx=img.getContext('2d',{willReadFrequently:true});
 const {width:w,height:h}=source.img;
 ctx.drawImage(source.img,0,0);
 const pixels=ctx.getImageData(0,0,w,h).data;
 function ink(i){
  const x=Math.min(w-1,Math.floor(w*uv[2*i])),y=Math.min(h-1,Math.floor(h*uv[2*i+1]));
  const j=4*(y*w+x);
  return 'rgb('+pixels[j]+','+pixels[j+1]+','+pixels[j+2]+')'
 }
 ctx.scale(scale,scale);
 function stripe(i,x,y,width,height){ctx.fillStyle=ink(i);ctx.fillRect(x,y,width,height)}
 stripe(90,0,0,256,512);
 for(let side=0;side<2;side++){
  const off=side*256;
  stripe(10,0,off+198,256,20);
  if(royal)stripe(1200,0,off+200,256,4);
  if(!royal&&!koi)stripe(948,0,off+208,256,3);
  if(koi){
   stripe(1052,0,off+150,256,36);stripe(1092,0,off+156,256,22);
   stripe(1124,0,off+164,256,4)
  }
  for(const x of [0,195]){
   stripe(256,x,off,61,224);
   stripe(royal?432:515,x,off+188,61,33);
   stripe(royal?462:544,x,off+202,61,6);
   if(!royal){
    stripe(334,x,off+78,61,7);stripe(372,x,off+92,61,5)
   }else{
    stripe(854,x,off,61,52);
    for(let j=0;j<3;j++)stripe(888+j*12,x+21+j*8,off+51,3,23)
   }
  }
 }
 // Unwrap the two reliefs in source order. Adjacent triangles share a
 // half-texel of pigment at the edge to prevent hairline canvas cracks.
 ctx.lineWidth=.55;ctx.lineJoin='round';
 const draw=(k,end,side)=>{
  for(let t=0;t<idx.length;t+=3){
   const a=idx[t];
   if(a<k||a>=end)continue;
   const y=side?256:0;
   ctx.beginPath();
   for(let j=0;j<3;j++){
    const v=3*idx[t+j];
    const x=128+355*p[v],vtex=y+351*(1.57-p[v+1]);
    if(j)ctx.lineTo(x,vtex);else ctx.moveTo(x,vtex)
   }
   ctx.closePath();ctx.strokeStyle=ctx.fillStyle=ink(a);ctx.fill();ctx.stroke()
  }
 };
 if(koi){draw(936,1048,0);draw(1144,1307,0);draw(1307,1498,1);draw(1498,1548,0)}
 else if(royal){draw(776,851,0);draw(923,968,0);draw(1040,1198,0);draw(1422,1468,1)}
 else{draw(1064,1256,0);draw(968,1064,0);draw(1256,1360,1)}
 stripe(royal?725:881,0,233,40,23);
 stripe(royal?1206:koi?1121:1050,40,233,32,23);
 stripe(royal?1250:10,72,233,32,23);
 stripe(royal?1265:10,104,233,32,23);
 return pair[+far]=img
}

// Regrade the two long coat panels between the original waist welt and
// curved gold edging. The turn and inside facing follow the same thigh.
function velvet159(A,source){
 const keys=['pos','jidx','wts','uv','dye34','face','idx'];
 const V=Object.fromEntries(keys.map(k=>[k,Array.from(A[k])]));
 for(const side of [-1,1]){
  const anchor=side<0?1230:1326;
  const point=(col,layer,k)=>{
   const u=col*7,j=Math.min(6,Math.floor(u)),f=u-j,i=(anchor+j+8*layer)*3+k;
   return source.pos[i]*(1-f)+source.pos[i+3]*f
  };
  const rows=18,cols=21;
  for(let face=0;face<2;face++){
   const start=V.pos.length/3;
   for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
    const u=c/cols,t=r/rows,m=t<.32?3:t<.92?2:1,f=t<.32?t/.32:t<.92?(t-.32)/.60:(t-.92)/.08;
    const read=k=>point(u,m,k)*(1-f)+point(u,m-1,k)*f;
    const depth=(.041-.0038*face+.0045*Math.cos(11*u))*Math.sin(t*1.8);
    const x=read(0)+side*(1-u)*depth,z=read(2)-u*depth;
    V.pos.push(x,read(1)+.031*(1-t),z);
    V.jidx.push(0,7,12,0);V.wts.push(1,0,0,0);
    V.uv.push((r>=rows-1?54:face?114:84)/256,248/512);
    V.dye34.push(0);V.face.push(0,0);
    if(c&&r){
     const d=start+r*(cols+1)+c,a=d-cols-2,b=a+1,k=d-1;
     if((side>0)===!face)V.idx.push(a,b,k,b,d,k);else V.idx.push(a,k,b,b,k,d)
    }
   }
  }
 }
 return {...A,...Object.fromEntries(keys.map(k=>[k,new A[k].constructor(V[k])]))}
}
export async function edition159(item,signal,far,cut,racingPanels){
 const {editionSource159}=await import('../wardrobe.js');
 const source=await editionSource159(item.edition159,signal);
 signal?.throwIfAborted();
 const img=transfer(source,item.sku,far);
 // Use the closed body beneath the open jacket facings. All three
 // originals close at the centre and feature a continuous chest motif.
 const A=racingPanels({...cut,img},cut);
 const end=4350,idx=[];
 for(let i=0;i<cut.idx.length;i+=3){
  const a=cut.idx[i],b=cut.idx[i+1],c=cut.idx[i+2];
  if(a<end&&b<end&&c<end)idx.push(a,b,c)
 }
 for(const [k,n]of Object.entries({pos:3,uv:2,face:2,dye34:1,jidx:4,wts:4}))A[k]=A[k].slice(0,end*n);
 A.idx=new Uint16Array(idx);
 if(item.sku==='P070'){
  // Leave the existing shoulder and the sleeve cap intact. Open the
  // bell of the original kimono gently from elbow to wrist.
  for(let i=2302;i<4350;i++){
   const start=i-(i-2302)%32,j=i*3;
   const t=clamp((1.23-A.pos[j+1])/.224);
   for(const k of [0,2]){
    const center=(cut.pos[3*start+k]+cut.pos[3*(start+16)+k])*.5;
    A.pos[j+k]+=.50*t*t*(A.pos[j+k]-center)
   }
  }
 }
 return item.sku==='P119'?velvet159(A,source):A
}

// Skin the long rear panels to the pelvis. Lift both toward the rearmost
// thigh during a stride so the knee can't cut through the opposite panel.
export function coat159(sample){
 const m=sample.material,base=m.onBeforeCompile;
 m.onBeforeCompile=function(shader,renderer){
  base.call(this,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`
   #include <skinning_vertex>
   #ifdef USE_SKINNING
   if(cutYard.y<.976){
    mat4 hip=bindMatrixInverse*boneMatX*bindMatrix;
    mat4 left=bindMatrixInverse*boneMatY*bindMatrix;
    mat4 right=bindMatrixInverse*boneMatZ*bindMatrix;
    vec4 L=vec4(.107,position.y,-.016,1.);
    vec4 R=vec4(-.107,position.y,-.016,1.);
    vec3 back=normalize(hip[2].xyz);
    float push=min(0.,min(dot(((left-hip)*L).xyz,back),dot(((right-hip)*R).xyz,back)));
    float sweep=1.-smoothstep(.708,.972,cutYard.y);
    float front=smoothstep(-.123,.058,cutYard.z);
    transformed+=back*push*(1.13-.53*front)*sweep;
    transformed-=hip[1].xyz*push*.29*sweep;
   }
   #endif
  `)
 }
}

// Keep the original ten enamel tips on the lined, tapered opera tails.
// Offset only their attachment frames. The face colours are the Vault
// plate's actual swatches, read from the front half of the dual atlas.
export function opera159(source,cut,tails){
 const start=cut.pos.length/3;
 const A=tails({...source,dye34:source.dye34||cut.dye34},start);
 const keys=['pos','jidx','wts','uv','dye34','idx'];
 const V=Object.fromEntries(keys.map(k=>[k,Array.from(A[k])]));
 const faces=Array.from(A.face);
 for(let i=start;i<A.pos.length/3;i++){
  V.jidx[4*i+1]=7;V.jidx[4*i+2]=12;
  const c=(i-start)%15,r=Math.floor((i-start)/15)%17;
  V.uv[2*i]=(r===16||c===14?24:8)/256;
  V.uv[2*i+1]=.476;
  faces.push(0,0)
 }
 for(let i=0;i<10;i++){
  const tip=start+52*i+16,anchor=start+(i<5?510:0)+16*15+13-(i%5)*3;
  const offset=V.pos.length/3-tip;
  for(let j=tip;j<tip+36;j++){
   for(let d=0;d<3;d++){
    const center=d===0?(i<5?-1:1)*(.158-.022*(i%5)):d===1?.801+.015*(i%5):-.172;
    V.pos.push(A.pos[3*anchor+d]+.49*(source.pos[3*j+d]-center)-(d===2?.003:0))
   }
   V.uv.push(source.uv[2*j],source.uv[2*j+1]/2);
   V.jidx.push(0,7,12,0);V.wts.push(1,0,0,0);V.dye34.push(0);faces.push(0,0)
  }
  for(let j=cut.idx.length;j<source.idx.length;j+=3){
   const a=source.idx[j];
   if(a>=tip&&a<tip+36)V.idx.push(a+offset,source.idx[j+1]+offset,source.idx[j+2]+offset)
  }
 }
 return {...A,...Object.fromEntries(keys.map(k=>[k,new A[k].constructor(V[k])])),face:new Uint8Array(faces)}
}
