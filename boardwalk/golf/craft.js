import * as T from '../three.js';
export {T};
export const PI=Math.PI,tau=2*PI,sin=Math.sin,cos=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z);
export function group(p,x=0,y=0,z=0,ry=0){let o=new T.Group;o.position.set(x,y,z);o.rotation.y=ry;p?.add(o);return o}
export function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export function canvas(w,h,paint,tile=false){
 let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(tile)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const cache=new Map();
export function mat(c){
 if(c?.isMaterial)return c;
 if(!cache.has(c)){
 let k=c.split(':'),m=k[1]==='lit'?new T.MeshBasicMaterial({color:k[0]}):new T.MeshStandardMaterial({color:k[0],metalness:k[1]==='metal'?.62:0,roughness:k[1]==='metal'?.29:.84});
 m.side=T.DoubleSide;cache.set(c,m)
 }return cache.get(c)
}
export function mesh(p,g,c,x=0,y=0,z=0){
 const o=new T.Mesh(g,mat(c));o.position.set(x,y,z);p.add(o);o.receiveShadow=true;o.castShadow=true;return o
}
export function surface(p,c,m,n,fn){
 const P=[],U=[],I=[];
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
 let a=i/m,b=j/n,[x,y,z,u=a,v=b]=fn(a,b,i,j);P.push(x,y,z);U.push(u,v);
 let k=i*(n+1)+j;if(i&&j)I.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return mesh(p,g,c)
}
export function contour(p,c,x,y,z,profile,n=18,aspect=1,noise=0){
 const m=surface(p,c,profile.length-1,n,(a,b,i)=>{
  const [v,R,d=0]=profile[i],t=b*tau,r=R*(1+noise*(sin(3*t+i*.17)+.57*cos(7*t+i*.88)+.31*sin(5*t-i*.7)));
  return [r*cos(t),v+noise*.15*sin(4*t)*R,d+r*sin(t)*aspect]
 });m.position.set(x,y,z);return m
}
export function beam(p,c,a,b,r=.04,R=r,n=9){
 const v=V(...b).sub(V(...a)),d=v.length(),s=Math.min(d*.12,.014);
 const m=contour(p,c,...a,[[0,0],[0,r*.87],[s,r],[d-s,R],[d,R*.87],[d,0]],n);
 m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m
}
export function sweep(p,c,pts,r,n=20,s=7){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,s,false),c)
}
export function panel(p,c,x,y,z,w,h,d,b=.016){
 const e=Math.min(b,w*.24,h*.24,d*.24),s=new T.Shape,a=w/2-e,r=h/2-e,t=e*.72;
 s.moveTo(-a+t,-r);s.lineTo(a-t,-r);s.quadraticCurveTo(a,-r,a,-r+t);s.lineTo(a,r-t);s.quadraticCurveTo(a,r,a-t,r);s.lineTo(-a+t,r);s.quadraticCurveTo(-a,r,-a,r-t);s.lineTo(-a,-r+t);s.quadraticCurveTo(-a,-r,-a+t,-r);
 return mesh(p,new T.ExtrudeGeometry(s,{bevelSegments:1,curveSegments:2,depth:d-2*e,bevelSize:e,bevelThickness:e}),c,x,y,z-d/2+e)
}
export function badge(p,x,y,z,w,h,top,lower='',bg='#482a1c',ink='#ffdf99'){
 const map=canvas(lower?1024:256,256,(g,W,H)=>{
 g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#d09554';g.lineWidth=6;g.strokeRect(6,6,W-12,H-12);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+(lower?91:176)+'px Georgia';g.fillText(top,W/2,lower?83:130,W-36);
 if(lower){g.fillStyle='#ffde90';g.font='bold 63px sans-serif';g.fillText(lower,W/2,185,W-40)}
 });
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
// Collapse stationary sculpted components to indexed batches, preserving material, shading and UVs.
export function bake(p){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),batches=new Map,old=[];
 p.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.userData.skip)return;
  const g=o.geometry,ma=o.material;
  if(!g.attributes.position||Array.isArray(ma))return;
  const keyed=!ma.map&&!ma.isShaderMaterial&&!ma.userData.unique;
  let mode=o.userData.survey
  for(let b=o.parent;b&&!mode;b=b.parent)mode=b.userData.survey
  mode=mode||'solid'
  const key=mode+'|'+(keyed?(ma.isMeshBasicMaterial?'glow':ma.metalness?'metal' :'clay'):ma.uuid);
  let b=batches.get(key);
  if(!b){
   let material=keyed?ma.clone():ma;
   if(keyed){material.color.set(0xffffff);material.vertexColors=true}
   batches.set(key,b={mode,keyed,material,P:[],N:[],U:[],C:[],I:[]})
  }
  let M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(M),v=new T.Vector3;
  if(!g.attributes.normal)g.computeVertexNormals();
  const {position,normal,uv}=g.attributes,start=b.P.length/3;
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(M);b.P.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,i).applyMatrix3(norm).normalize();b.N.push(v.x,v.y,v.z);
   if(keyed)b.C.push(ma.color.r,ma.color.g,ma.color.b);else b.U.push(uv?.getX(i)||0,uv?.getY(i)||0)
  }
  for(let i=0,n=g.index?.count||position.count;i<n;i++)b.I.push(start+(g.index?g.index.getX(i):i));old.push(o)
 });
 for(let o of old){o.removeFromParent();o.geometry.dispose()}
 for(let b of batches.values()){
  const g=new T.BufferGeometry();for(let [k,w,n] of [['position',b.P,3],['normal',b.N,3],['color',b.C,3],['uv',b.U,2]])if(w.length)g.setAttribute(k,new T.Float32BufferAttribute(w,n));
  g.setIndex(b.I);mesh(p,g,b.material).userData.survey=b.mode
 }
 for(let child of [...p.children])if(child.isGroup&&!child.children.length)child.removeFromParent();return p
}
export function dispose(p){
 const m=new Set(),t=new Set();p.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material?.isMaterial)m.add(o.material)});
 for(let a of m){if(a.map)t.add(a.map);a.dispose()}for(let v of t)v.dispose();p.removeFromParent()
}
export const walnut='#68381e',cedar='#ae6738',tan='#e6ae69',brass='#d69b49:metal',iron='#24333d:metal',cream='#fbdda1',teal='#115073',ink='#122c39',bulb='#ffdc87:lit';
export function grain(style){
 if(stagedTiles.has(style)){const map=new T.Texture(stagedTiles.get(style));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96})}
 let rnd=rng(137),map=canvas(1024,1024,(g,w)=>{
  const tile=style==='stone',wood=style==='wood',green=style==='turf',sand=style==='sand';
  if(tile){
   g.fillStyle='#776254';g.fillRect(0,0,w,w);
   let sites=Array.from({length:14},(_,i)=>Array.from({length:14},(_,j)=>[(i+rnd()*.8)*w/14,(j+rnd()*.8)*w/14,rnd()]));
   for(let x=-1;x<=14;x++)for(let y=-1;y<=14;y++){
    let get=(i,j)=>{let [u,v,c]=sites[(i+14)%14][(j+14)%14];return [u+Math.floor(i/14)*w,v+Math.floor(j/14)*w,c]};
    let [a,b,t]=get(x,y),poly=[[-130,-130],[130,-130],[130,130],[-130,130]];
    for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
     if(i===x&&j===y)continue;const [u,v]=get(i,j),l=u-a,k=v-b,D=(l*l+k*k)*.5,L=([X,Y])=>X*l+Y*k-D;let out=[];
     poly.forEach((p,f)=>{let q=poly[(f+1)%poly.length],A=L(p),B=L(q);if(A<=0)out.push(p);if(A*B<0)out.push([p[0]+(q[0]-p[0])*A/(A-B),p[1]+(q[1]-p[1])*A/(A-B)])});poly=out
    }
    if(poly.length<3)continue;g.beginPath();for(let [u,v] of poly)g.lineTo(a+u,b+v);g.closePath();g.fillStyle='hsl('+(24+t*8)+',21%,'+(51+t*22)+'%)';g.fill();
    g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#dac2a6';g.stroke();g.lineWidth=2.6;g.strokeStyle='#877260';g.stroke()
   }
  }else{g.fillStyle=wood?'#b27648':green?'#5a962d':sand?'#e5bf96':'#436328';g.fillRect(0,0,w,w)}
  if(wood)for(let i=0;i<512;i++){g.strokeStyle=rnd()<.5?'#47291235':'#ffc89343';g.lineWidth=rnd()*3;g.beginPath();let y=rnd()*w;for(let x=0;x<=w;x+=10)g.lineTo(x,y+sin(x*.018+y)*2+sin(x*.009)*3);g.stroke()}
  const im=g.getImageData(0,0,w,w);for(let i=0;i<im.data.length;i+=4){
   let x=(i/4)%w,y=Math.floor(i/4/w),m=(rnd()-.5)*(green?62:tile?19:24)+sin(x*.0184+sin(y*.012))*sin(y*.03068)*5+sin(x*.1288)*sin(y*.135)*3;
   if(green)m+=5*cos(y*.025);for(let j=0;j<3;j++)im.data[i+j]+=m
  }g.putImageData(im,0,0)
 },true);
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96})
}
const stagedTiles=new Map()
export async function preloadTiles(sand=true){
 for(const key of ['wood','stone','turf','rough',...(sand?['sand']:[])]){
  if(stagedTiles.has(key))continue
  const el=new Image();el.src=new URL(key+'.webp',import.meta.url).href
  try{await el.decode();stagedTiles.set(key,el)}catch{} // procedural fallback is always available
 }
}
