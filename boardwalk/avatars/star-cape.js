// P133. Keep the original linked stars, clasp and gem mesh, all 22 atlas
// strips and the animated prestige26 shader. Only its drape is refitted.
import * as T from '../three.js?v=18a1fb25';
import {coastOutfit} from '../coast-avatars.js';
import {trainNormals26,sparks26} from '../starlight26.js';
import {acquireJewelry} from './wristwear.js';
const V=()=>new T.Vector3();
const smooth=T.MathUtils.smoothstep;
const pose=`
 uniform float bias;
 attribute vec3 worn;
 attribute vec3 wornNormal;
 void coastalPose(out vec3 pos,out vec3 n){
  pos=worn;n=wornNormal;
 }
`;
function starFabric(src,dye){
 const tex=src.material.map.clone();
 tex.anisotropy=4;tex.flipY=false;tex.colorSpace='';tex.needsUpdate=true;
 const flags={STARS26:1,STAR_CAPE26:1};
 const uniforms={glow516:{value:new Float32Array([3,0,0,0])},lining516:{value:V()},bias:{value:0},
  base:{value:new T.Vector3(1,1,1)},accent:{value:new T.Vector3(1,1,1)}};
 if(typeof dye==='string'&&/^#[\da-f]{6}$/i.test(dye)){
  flags.VAULT_DYE21=1;uniforms.vaultDye21={value:new T.Vector3(...dye.slice(1).match(/../g).map(x=>parseInt(x,16)/255))}
 }
 const m=coastOutfit('back',tex,flags,T.DoubleSide,uniforms,pose,'uniform vec4 glow516;uniform vec3 lining516;');
 m.customProgramCacheKey=()=>'cape-stars-fitted';
 return m
}
// Original train widths at each authored horizontal seam. Rounded back pleats
// and the gem's relief survive because the fit works from the original XYZ.
const rows=[[.146,.09,.082],[.102,.196,.157],[.046,.234,.182],[-.067,.26,.187],
 [-.224,.294,.192],[-.462,.337,.23],[-.705,.376,.275],[-.9,.405,.318],
 [-1.02,.426,.35],[-1.09,.438,.365]];
function drape(mesh,src,u){
 const P=src.attributes.position;
 const {worn:pos,wornNormal:norm,normal:base}=mesh.geometry.attributes;
 const Edge=u.edge737.value,Seam=u.seam737.value,B=u.badge737.value;
 const edge=V(),seam=V(),q=V(),axis=V(),n=V(),r=V();
 const badge=[V(),V()],pointEnd=V();
 const radius=[.105,.149,.160,.166],offset=[-.122,-.044,.023,.087],liftY=[.122,.14,.138,.084];
 const scale=u.extent737.value;
 const points=[];
 for(let i=0;i<P.count;i++){
  const a=P.getX(i),b=P.getY(i),c=P.getZ(i);
  const shoulder=i>=920&&i<1136;
  if(shoulder){
   const local=(i-920)%108;
   points.push({arm:true,a,b,c,j:a>0?1:0,strap:local<32?Math.floor(local/8):4});
   continue
  }
  let row=0;while(row<rows.length-2&&b<rows[row+1][0])row++;
  const u0=rows[row],u1=rows[row+1],t=(u0[0]-b)/(u0[0]-u1[0]);
  const half=u0[1]+t*(u1[1]-u0[1]),back=u0[2]+t*(u1[2]-u0[2]);
  const d=Math.max(0,.146-b),h=Math.min(1,d/1.23);
  const col=Math.min(16,Math.max(0,(a-.038*h)/half*8+8)),l=Math.min(15,Math.floor(col));
  points.push({a,b,c,x:(col-8)/8,l,w:col-l,d:d*.864*scale,h,
   bias:scale*.75*(-c-back+.05*((col-8)/8)**2),grow:smooth(d,.012,.245),fall:smooth(d,0,.46)})
 }
 return (time,walk,run,lift,low,water,name,rush)=>{
  const n0=u.rear737.value,x0=u.across737.value;
  const settling=1-smooth(Edge[8].y,.85,1.18),spread=walk*(.5+.5*run);
  const wind=u.wind130.value,flow=wind.x;
  for(let j=0;j<2;j++){
   const k=j*4,o=badge[j];
   o.copy(B[k]).add(B[k+1]).add(B[k+2]).add(B[k+3]).multiplyScalar(.25);
   let out=Infinity;for(let l=k;l<k+4;l++)out=Math.min(out,B[l].dot(n0));
   o.addScaledVector(n0,out-o.dot(n0)-.005);
  }
  for(let i=0;i<points.length;i++){
   const p=points[i];
   if(p.arm){
    const {a,b,c,j,strap}=p,s=j?1:-1;
    const count=Math.min(3,strap),o=badge[j];
    if(strap===4){
     q.copy(o).addScaledVector(x0,(a-s*.158)*scale*.81).addScaledVector(n0,(.094-c)*.84);
     q.y+=(b-.083)*scale*.83
    }else{
     if(count===0)q.copy(Edge[j?14:2]).addScaledVector(n0,.008);
     const shoulder=8+j*6;
     if(count===1)q.copy(B[shoulder+1]).lerp(B[shoulder+2],.25);
     if(count===2)q.copy(B[shoulder+4]).lerp(B[shoulder+5],.08);
     if(count===1||count===2){
      for(let m=count===1?0:3;m<(count===1?3:6);m++)q.y=Math.max(q.y,B[shoulder+m].y);
      q.y+=.004*scale
     }
     if(count===3)q.copy(o).addScaledVector(n0,.002);
     q.addScaledVector(x0,(a-s*radius[count])*.62*scale)
      .addScaledVector(n0,(offset[count]-c)*.7);
     q.y+=(b-liftY[count])*.48*scale
    }
   }else{
    const {a,x,l,w,d,h,fall,grow,bias}=p;
    edge.copy(Edge[l]).lerp(Edge[l+1],w);seam.copy(Seam[l]).lerp(Seam[l+1],w);
    const f=Math.sin(12*x+h*3+time*2),wave=time*4-h*5+x*2;
    const phase=time*7.65-8.15*h+.92*x+.44*Math.sin(time*2.7+x);
    const bend=Math.sin(phase)+.34*Math.sin(1.83*phase+2.72*x);
    let free=h*fall;
    const billow=rush*fall,trail=Math.min(1.55,.10+.29*spread+.53*lift+.28*low+.046*Math.sin(wave)*h+billow*.45+
     flow*(.39+.38*smooth(h,0,.73)+.081*bend+.044*x*x)+.11*wind.z*h);
    const sway=.013*f+.019*Math.sin(wave)*h;
    const drag=Math.max(-.008,n.copy(seam).sub(edge).dot(n0))*smooth(d,0,.115);
    const floor=u.floor737.value-edge.dot(n0);
    const rest=drag+(Math.max(drag,floor)-drag)*smooth(d,.058-.070*settling,.318-.173*settling);
    const depth=.010+.033*smooth(d,0,.055)+d*Math.sin(trail)+rest+Math.max(-.027,bias)-fall*sway;
    q.copy(edge).addScaledVector(n0,depth)
     .addScaledVector(x0,(a*.89*scale-(edge.dot(x0)-Edge[8].dot(x0)))*grow+.021*h*h*Math.sin(wave*.64)*fall);
    q.y-=d*Math.cos(trail);
    if(u.pad737){
     const pad=u.pad737.value,back=u.back737.value,load=u.load737.value;
     const relax=1-.47*settling;
     const half=(scale<1?.228:.253)*relax;
     pointEnd.set(x*half,-pad.y,pad.z);
     
     // Land the lowest stitched fold of the structured cape on the
     // frame rim. Without this pin its long original cells cut across
     // the load even when both ends of every edge are clear of it.
     const seamLength=.608*.864*scale;
     const t=Math.min(d/seamLength,1),loose=Math.max(0,d-seamLength);
     q.copy(edge).applyMatrix4(load).lerp(pointEnd,t);
     q.z-=.020+.017*Math.sin(Math.PI*t)-.006*x*x;
     const touch=1-smooth(q.y,pad.y-.026,pad.y+.07);
     const crease=smooth(Math.abs(q.x),pad.x-.021,pad.x+.13);
     const trim=pad.z+.0012*f-crease*(.012+.004*f);
     q.z+=(trim-q.z)*smooth(d,.008,.117)*touch;
     q.z=Math.max(q.z,trim-.045*smooth(q.y,pad.y-.087,pad.y+.039));
     q.z=Math.max(q.z,pad.z-.005-.043*smooth(q.y,pad.y-.079,pad.y+.039));
     q.applyMatrix4(back);
     const sprint=smooth(spread,.52,.95),clear=smooth(u.reach737.value-q.dot(n0),.13,.40)*(1-settling);
     let sweep=Math.max(1.51*clear,.27+.31*spread+.77*sprint+.52*lift+.31*billow+.22*low);
     sweep=Math.min(1.52,sweep)+.046*sprint-(.18+.55*sprint)*loose*loose+.023*Math.sin(wave);
     free=smooth(loose,0,.51);
     sweep+=flow*free*(.108*bend-.074);
     sweep+=(.146-sweep)*settling;
     const fan=smooth(loose,0,.49),gathered=(.24+.76*smooth(loose,.28,.50))*settling;
     const targetX=a*.89*scale*(1-settling+gathered)+.019*h*h*Math.sin(wave*.64);
     q.addScaledVector(x0,(targetX-q.dot(x0)+Edge[8].dot(x0))*fan);
     q.addScaledVector(n0,loose*Math.sin(sweep)+fan*(Math.max(-.027,bias)-sway)+.002*f*t);
     q.y-=loose*Math.cos(sweep)+fan*.035*x*x;
     q.addScaledVector(n0,Math.max(0,u.floor737.value+.037-q.dot(n0))*(1-settling)*smooth(loose,0,.096));
    }
    q.addScaledVector(x0,free*free*(wind.y+.042*flow*Math.sin(phase*.61)));
    q.y+=flow*free*(.011*Math.sin(1.36*phase+3.1*x)+.018*x*bend);
    const ground=.020+.005*Math.sin(17*x)+.005*Math.cos(10*x),end=Math.max(0,ground-q.y);
    q.addScaledVector(n0,end*.95);
    q.y=Math.max(ground+.007*Math.sin(end*26)*smooth(end,0,.08),q.y);
   }
   pos.setXYZ(i,q.x,q.y,q.z);
   axis.fromBufferAttribute(base,i);
   r.copy(x0).multiplyScalar(axis.x).addScaledVector(n0,-axis.z);r.y=axis.y;
   norm.setXYZ(i,r.x,r.y,r.z)
  }
  pos.needsUpdate=norm.needsUpdate=true;mesh.material.uniforms.glow516.value[1]=time
 }
}
export function starlit(holder,u,dye,far){
 const handle=acquireJewelry('premium/cape-of-stars');
 let closed=false;
 const ready=handle.asset.then(src=>{
  if(closed)return;
  const g=src.geometry.clone(),A=g.attributes;
  const pos=A.position.array,nrm=A.normal.array,uv=A.uv.array;
  g.setAttribute('normal',new T.BufferAttribute(trainNormals26({pos,nrm,uv}),3));
  g.setAttribute('worn',A.position.clone());g.setAttribute('wornNormal',A.normal.clone());
  const m=starFabric(src,dye);
  const mesh=new T.Mesh(g,m);mesh.name='Cape of Stars';mesh.userData.sku='P133';
  mesh.frustumCulled=false;holder.add(mesh);
  const v={life:0},update=drape(mesh,src.geometry,u);
  if(!far&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   sparks26(holder,[{mesh,x:{slot:'back',design516:'P133',A:{pos:A.worn.array}}}],v);
  return (time,...args)=>{v.life=time;update(time,...args)}
 });
 return {ready,dispose(){
  closed=true;handle.release();
  for(const obj of holder.children){
   obj.geometry.dispose();obj.material.map?.dispose();obj.material.dispose()
  }
 }}
}
