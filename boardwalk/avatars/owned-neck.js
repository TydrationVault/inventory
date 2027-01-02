// Dimensions and palette from each original Vault design. The cable,
// beads and moving clasp share one draw and the same neck fit as N029.
const palette={
 N030:['#1c6390','#27aaa7','#ffd998'],N069:['#017c93','#fa4e37','#feeac2'],
 N070:['#e14855','#f9aed5','#f7cd61'],N071:['#d33345','#fff4d1','#57acb1'],
 P038:['#26113e','#f441ee','#a6f743']
};
export function neckPiece(T,{sku,dye,palette158,source158}){
 const choker=sku==='N030'||sku==='P040',buoys=sku==='N069',key=sku==='N070',scarf=sku==='N071',pass=sku==='P038';
 const colors=(palette158||palette[sku]).concat(['#131430','#fff7e7','#e93e47']).map(c=>new T.Color(c));
 if(dye)colors[0].set(dye);
 const {sin,cos,PI}=Math,turn=2*PI,V=(...p)=>new T.Vector3(...p);
 const P=[],C=[],F=[],I=[],count=()=>P.length/3;
 const ring=[],jewels=[];
 let moving=0;
 function pin(p,k,metal=.02,rough=.6,shade=1){
  const c=colors[k];
  P.push(p.x*.001,p.y*.001,p.z*.001);C.push(c.r*shade,c.g*shade,c.b*shade);
  F.push(rough,metal,pass&&k!==0&&k!==3?1:0,moving)
 }
 function weld(a,b,n){
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   I.push(a+i,a+j,b+i,a+j,b+j,b+i)
  }
 }
 // Form a welt along a 3D path. Parallel transport keeps the direction
 // of the woven scarf and braid as the cable turns over the shoulder.
 function sweep(path,fn,n=8,closed=false,seed=V(0,1,0)){
  const first=count(),N=path.length,at=i=>path[closed?(i+N)%N:Math.max(0,Math.min(i,N-1))];
  for(let j=0;j<N;j++){
   const t=at(j+1).clone().sub(at(j-1)).normalize();
   seed.addScaledVector(t,-t.dot(seed)).normalize();
   const z=V().crossVectors(t,seed),i0=count();
   for(let i=0;i<n;i++){
    const a=turn*i/n,[u,v,k,m,r,h]=fn(a,j,i);
    pin(at(j).clone().addScaledVector(seed,u).addScaledVector(z,v),k,m,r,h)
   }
   if(j)weld(i0-n,i0,n)
  }
  if(closed)weld(count()-n,first,n);
  else {
   // A closed, turned end on both hanging scarf tails.
   const end=count()-n;
   for(let j=1;j<n-1;j++)I.push(first,first+j+1,first+j,end,end+j,end+j+1)
  }
 }
 const stations=72,sides=scarf?16:10;
 const cable=Array.from({length:stations},(_,i)=>{
  const a=i*turn/stations,b=(1-cos(a))*.5;
  return V(88*sin(a),b*(choker?61:176),-229*b)
 });
 sweep(cable,(a,j,i)=>{
  if(scarf){
   const x=cos(a),fold=sin(6*x+.36*j);
   return [x*18,(3.5+2*fold)*sin(a)+2.2*fold,0,.01,.89,.78+.16*fold+.09*cos(a*4)]
  }
  const fillet=.91+.09*Math.cos(4*a-.78*j);
  const width=(choker?7:pass?4.6:4.2)*fillet;
  return [cos(a)*width,sin(a)*width,1,choker?.08:pass?.42:.16,choker?.69:.4,.61+.39*fillet]
 },sides,true);
 for(let i=0;i<stations;i++){
  const a=i*sides,b=a+sides;ring.push({a,b,parts:[[a,b]]})
 }
 function lathe(center,rows,divs=12){
  for(const [j,[y,r,k,m=.12,h=.34]] of rows.entries()){
   const start=count();
   for(let i=0;i<divs;i++){
    const a=turn*i/divs;
    pin(center.clone().add(V(sin(a)*r,y,cos(a)*r)),k,m,h)
   }
   if(j)weld(start-divs,start,divs)
  }
 }
 function float(p,s,k){
  const rows=[[-15,0,2],[-15,3,2],[-12,4,2],[-11,4,k],[-9,7.3,k],[-6,9,k],[-3,9.7,k],[-2,9.8,4],
   [3,9.8,4],[4,9.6,5],[8,8.4,5],[10,6,5],[11,3.8,5],[12,3.8,2],[14,3.1,2],[14,0,2]];
  lathe(p,rows.map(([y,r,c])=>[s*y,s*r,c,.08,.28]))
 }
 if(buoys)for(const sign of [1,-1])for(let j=1;j<=4;j++){
  const i=sign*j*7,start=count();
  float(cable[(i+stations)%stations],1,j%2?1:2);
  jewels.push([start,count(),i])
 }
 // Retain the original enamel and charm silhouettes. Only the cord is
 // restrung along the measured collar, using the same 72 seats as N030.
 function art(first,last,origin,shift){
  const {idx,pos,uv}=source158,off=count()-first;
  for(let i=first;i<last;i++){
   const p=V(1000*pos[i*3],1000*pos[i*3+1],1000*pos[i*3+2]).sub(origin).add(shift);
   const swatch=Math.floor(16*uv[i*2]);
   pin(p,swatch,swatch===1?.61:.21,swatch===1?.23:.39)
  }
  for(let i=0;i<idx.length;i+=3)if(idx[i]>=first&&idx[i]<last)I.push(idx[i]+off,idx[i+1]+off,idx[i+2]+off)
 }
 if(['P040','P086','P129'].includes(sku)){
  // Each original cord section uses sixteen vertices followed by a
  // thirty-six vertex bead. Re-seat each bead without stretching it.
  const qty=choker?4:5;
  for(let side=0;side<2;side++)for(let i=0;i<qty;i++){
   if(i===qty-1&&side)continue;
   const first=(side*qty+i)*52+16,from=V();
   for(let j=first;j<first+36;j++)from.add(V().fromArray(source158.pos,j*3));
   from.multiplyScalar(1000/36);
   const seat=Math.round((qty-i-1)*36/qty)*(side?-1:1),start=count();
   art(first,first+36,from,cable[(stations+seat)%stations]);
   jewels.push([start,count(),seat])
  }
 }
 const drop=count();moving=1;
 // Rounded pressed face, rolled bezel and inset enamel. The little key
 // has a milled edge and the laminate retains the original three bars.
 function bezel(cx,cy,z,w,h,r,k,depth=2,angle=0,metal=.12){
  const start=count(),n=24,c=cos(angle),s=sin(angle);
  for(const [layer,[dz,dr]] of [[-depth*.5,-.6],[0,0],[depth*.34,-.24],[depth*.5,-.8]].entries()){
   for(let i=0;i<n;i++){
    const j=Math.floor(i/6),a=(j+i%6/5)*PI*.5;
    const x=(j===0||j===3?1:-1)*(w*.5-r)+(r+dr)*cos(a);
    const y=(j<2?1:-1)*(h*.5-r)+(r+dr)*sin(a);
    pin(V(cx+c*x-s*y,cy+s*x+c*y,z+dz),k,metal,.29)
   }
   if(layer)weld(start+(layer-1)*n,start+layer*n,n)
  }
  for(const [top,offset] of [[false,start],[true,start+3*n]]){
   const center=count();pin(V(cx,cy,z+(top?.5:-.5)*depth),k,metal,.29);
   for(let i=0;i<n;i++){
    const a=offset+i,b=offset+(i+1)%n;I.push(...(top?[center,a,b]:[center,b,a]))
   }
  }
 }
 function link(x,y,z,w,h,g,twist=0){
  const path=Array.from({length:28},(_,i)=>{
   const a=i*turn/28;
   return V(x+w*cos(a),y+h*sin(a),z+twist*sin(2*a))
  });
  sweep(path,a=>[g*cos(a),g*sin(a),2,.59,.19],8,true,V(1,0,0))
 }
 if(source158){
  const first=source158.motion516.findIndex((v,i)=>i%4===0&&v>0)/4;
  if(first<0)throw Error('Missing pendant setting');
  if(sku==='P087')link(3,-8,2,4,9,2,1.5);
  if(sku==='N142'||sku==='P086')link(0,-3,3,4,6,1.9,1.6);
  art(first,source158.pos.length/3,V(0,choker?92:-48,choker?125:152),V(0,0,3))
 }else if(choker){
  for(const s of [-1,1])link(9*s,-2,6,13,9,3.6,3.9)
 }else if(buoys){
  link(0,-5,3,4.8,8,2.1);
  float(V(0,-25,5),1.53,5)
 }else if(key){
  link(0,-5,2,5,8,2.2);
  bezel(0,-45,1,59,59,5,0,6,PI*.25);
  bezel(0,-45,5,42,42,3,1,3,PI*.25);
  link(0,-33,10,9.5,9.5,3);
  bezel(0,-54,10,5.8,27,2.2,2,4,0,.57);
  for(const y of [-59,-65])bezel(4,y,10,10,4.5,1.5,2,3.8,0,.57)
 }else if(pass){
  link(0,-5,4,6,9,2.4);
  bezel(0,-53,0,73,98,6,2,6);
  bezel(0,-53,4,65,89,4,0,3);
  bezel(0,-12,7,27,7,2,3);
  bezel(0,-30,7,19,19,9.25,2,3);
  for(let i=0;i<3;i++)bezel(0,-51-i*11,7,i===2?32:43,5,1.5,1);
  for(let i=-8;i<=8;i++)bezel(i*2.9,-88,6.5,1.9,8,.92,i%4?2:1,1)
 }else{
  // Form two distinct hanging folds, striped all the way around the tails.
  for(const s of [-1,1]){
   const path=Array.from({length:44},(_,j)=>{
    const t=j/43;
    return V(s*(7+33*t+3*sin(t*5)),-t*(s>0?106:117)+6,6+3*s+3*sin(5*t+s))
   });
   sweep(path,(a,j)=>{
    const w=cos(a),gather=sin(w*5+.066*j),edge=1-Math.pow(j/43,16)*.13;
    return [w*(16+1.9*sin(j*.31))*edge,sin(a)*(3+.75*gather)+gather*2,j>3&&j<38&&(j-4)%9<4?1:0,.005,.87,.87+.12*gather]
   },14,false,V(1,0,0))
  }
  lathe(V(0,0,9),[[-11,1,0],[-9,14,0],[-5,16,0],[-2,13,0],[3,17,0],[10,13,0],[12,1,0]].map(([y,r,k])=>[y,r,k,.01,.8]),16)
 }
 const geometry=new T.BufferGeometry();
 for(const [name,data,size] of [['position',P,3],['color',C,3],['trimNeck',F,4]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
 geometry.setIndex(I);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
 const phase={value:new Float32Array([0,1,0,1])},blink={value:.32};
 material.customProgramCacheKey=()=> 'owned-neck/110';
 material.onBeforeCompile=shader=>{
  shader.uniforms.neckPhase=phase;shader.uniforms.neckPulse=blink;
  shader.vertexShader='uniform vec4 neckPhase;attribute vec4 trimNeck;varying vec3 necklaceFinish;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   necklaceFinish=trimNeck.xyz;
   vec3 swingAxis=vec3(0.,neckPhase.w,neckPhase.z);
   vec3 nx=vec3(neckPhase.y,0.,0.)+neckPhase.x*swingAxis;
   vec3 ny=neckPhase.y*swingAxis-vec3(neckPhase.x,0.,0.);
   vec3 nz=vec3(0.,-neckPhase.z,neckPhase.w);
   mat3 swivel=mat3(nx,ny,nz)*transpose(mat3(vec3(1.,0.,0.),swingAxis,nz));
   if(trimNeck.w>.5)objectNormal=swivel*objectNormal;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   if(trimNeck.w>.5)transformed=partPivot+swivel*(transformed-partPivot);
  `);
  shader.fragmentShader='uniform float neckPulse;varying vec3 necklaceFinish;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   roughnessFactor=necklaceFinish.x;metalnessFactor=necklaceFinish.y;
   totalEmissiveRadiance+=diffuseColor.rgb*necklaceFinish.z*neckPulse;
  `)
 };
 const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const design={ring,jewels,end:count(),drop,
  gap:scarf?.012:buoys?.015:choker?.014:.007,
  level:choker?.096:scarf?.026:-.007,
  width:source158?.052:scarf?.088:(pass||key)?.063:.037,height:source158?.088:scarf?.126:pass?.106:key?.098:buoys?.053:.024,
  seat:scarf?.016:pass?.018:.011,
  slope(t){phase.value[2]=sin(t);phase.value[3]=cos(t)},
  sway({time=0,speed=0}={}){
   const angle=calm?0:-(.15+.23*Math.min(1,speed/5.3125))*sin(2*time);
   phase.value[0]=sin(angle);phase.value[1]=cos(angle);
   blink.value=calm?.3:.32+.13*sin(3*time)
  }
 };
 return {geometry,material,design}
}
