import {anatomyMask117,buildState} from './builds.js';
// Optical centres, bridge and ear bends in unscaled head bind space (mm).
// City equipment has priority over the active Vault or Pier layer, then basics.
const cuts=new Map([['nerd','Thick frames'],['shades','Shades'],['round','Round'],['aviator','Aviators'],['visor','Visor'],['star','Stars']]);
export function savedFrames(p,worn){
 if(worn==='Prism Visor')return {name:worn,slot:'glasses',basic:'visor',sku:'prism-visor',color:'#381d79'};
 if(worn==='Midnight Shades')return {name:worn,slot:'glasses',basic:'shades',sku:'N092',color:'#0a0c15'};
 if(worn)return null;
 const name=cuts.get(p?.glasses);
 if(!name)return null;
 return {name,slot:'glasses',basic:p.glasses,sku:'glasses/'+p.glasses,
  color:/^#[\da-f]{6}$/i.test(p.glassesColor)?p.glassesColor:'#121318'}
}
export function fitFrames(T,item,female,far){
 const k=item.basic,star=k==='star',visor=k==='visor',avi=k==='aviator',thick=k==='nerd',sun=k==='shades';
 const midnight=item.sku==='N092',prism=item.sku==='prism-visor';
 const round=k==='round',cx=female?39:34.5,cy=female?1550:1659,depth=female?112:88;
 const W=cx-(round?10:star?3:7.6),H=round?W:star?W*1.05:visor?23:avi?W*.795:midnight?W*.79:W*.734;
 const frame=new T.Group();frame.name=item.name;frame.userData.sku=item.sku;
 frame.position.y=cy*.001;
 const paint=new T.Color(item.color),metal=new T.Color(midnight?'#dda638':prism?'#7afaff':'#b7b5ae'),pad=new T.Color('#d1b99a');
 const tint=new T.Color(midnight?'#0b111d':sun?'#141922':avi?'#383940':star?item.color:'#c0e3f8');
 const facets=prism?['#381d79','#e51e76','#f8c059','#fffcf7','#7afaff','#381d79'].map(c=>new T.Color(c)):null;
 const wrap=x=>depth-(female?16:23)*(x/(cx+W))**2;
 const bend=far?4:8,pieces=[];
 function layer(name,material){
  const pos=[],rgb=[],idx=[];
  function row(points,color,connect=0,closed=true){
   const start=pos.length/3,n=points.length;
   for(let i=0;i<n;i++){
    const [x,y,z]=points[i],c=typeof color==='function'?color(points[i],i):color;
    pos.push(x*.001,y*.001,z*.001);rgb.push(c.r,c.g,c.b);
    if(connect&&(closed||i+1<n)){
     const a=start+i,b=start+(i+1)%n;
     if(connect>0)idx.push(a-n,b-n,b,a-n,b,a);else idx.push(a-n,b,b-n,a-n,a,b)
    }
   }
  }
  pieces.push(()=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name=item.name+' '+name;mesh.userData.sku=item.sku;
   frame.add(mesh)
  });
  return row
 }
 const rim=layer('rims',new T.MeshStandardMaterial({vertexColors:true,metalness:avi?.49:.13,roughness:avi?.26:.35,side:T.DoubleSide}));
 const glass=layer('lenses',new T.MeshStandardMaterial({vertexColors:true,transparent:!visor&&!sun&&!star,opacity:avi?.62:visor||sun||star?1:.165,
  side:T.DoubleSide,depthWrite:visor||sun||star,metalness:visor?.29:.09,roughness:.19}));
 const power=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),tau=2*Math.PI;
 const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
 // Sweep rounded, bevelled acetate around a closed lens or along the
 // spine of a tapered temple. The temple curves down behind the pinna.
 function band(path,t,wide,hue,loop=false){
  const n=path.length,pt=i=>path[loop?(i+n)%n:Math.min(n-1,Math.max(0,i))];
  for(let i=0;i<=(loop?n:n-1);i++){
   const [x,y,z]=pt(i),a=pt(i-1),b=pt(i+1),s=i/(n-1);
   const tangent=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
   const normal=(loop?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).cross(tangent).normalize();
   const up=tangent.cross(normal),end=loop?1:Math.min(1,.22+Math.min(i,n-1-i)*.9);
   const r=end*(typeof t==='function'?t(s):t),h=end*(typeof wide==='function'?wide(s):wide);
   rim(steps(bend,u=>{
    const w=r*power(Math.cos(tau*u),.71),v=h*power(Math.sin(tau*u),.71);
    return [x+normal.x*w+up.x*v,y+normal.y*w+up.y*v,z+normal.z*w+up.z*v]
   }),typeof hue==='function'?hue(s):hue,i?1:0);
  }
 }
 const colorAt=([x,y])=>{
  if(prism){
   const t=Math.max(0,Math.min(.999,(x/(cx+W)+1)*.5+y*.0025)),stops=[0,.25,.43,.52,.75,1];
   let k=0;while(t>stops[k+1])k++;
   const color=facets[k].clone().lerp(facets[k+1],(t-stops[k])/(stops[k+1]-stops[k]));
   return color.multiplyScalar(.91+.18*y/H)
  }
  if(visor){
   const a=Math.abs(x)/(W+cx),v=new T.Color('#56e6de').lerp(new T.Color('#4e73da'),Math.min(1,2*a));
   return v.lerp(new T.Color('#ec459e'),Math.max(0,2*a-1)).multiplyScalar(.83+.18*y/H)
  }
  return tint.clone().multiplyScalar(1-(avi?.4:.19)*y/H)
 };
 const width=thick?3.55:sun?2.65:star?1.82:avi?1.11:1.55;
 const span=cx+W;
 for(const dir of (visor?[1]:[-1,1])){
  const edge=steps(star?(far?20:80):(far?24:64),u=>{
   const a=u*tau,e=avi?.78:round?1:star?1:visor?.4:midnight?.665:.435;
   let v=power(Math.sin(a),e),h=power(Math.cos(a),e);
   if(star){
    const j=Math.floor(u*10),r=u*10-j;
    const axis=(i,fn)=>fn(i*tau/10+Math.PI/2)*(i%2?.49:1);
    const interp=fn=>(1-r)*axis(j,fn)+r*axis(j+1,fn);
    h=interp(Math.cos);v=interp(Math.sin)
   }
   const x=visor?span*h:dir*(cx+W*h*(avi?1+.14*v:1)-(avi?3.3:0)*v);
   const y=H*v+(avi?1.8*h:0)+(visor&&v<0?21*Math.exp(-((x/11)**2)):0);
   return [x,y,wrap(x)+y*.055]
  });
  band(edge,width,avi?1.49:width*.91,prism?u=>u<.5?paint:metal:paint,true);
  const count=prism?(far?4:11):far?2:5;
  for(let j=0;j<=count;j++){
   const q=j/count,mid=visor?0:dir*cx;
   glass(edge.map(([x,y])=>{
    const xx=mid+q*(x-mid);
    return [xx,q*y,wrap(xx)+q*y*.055+1.25*(1-q*q)]
   }),colorAt,j?dir:0)
  }
 }
 for(const dir of [-1,1]){
  const y=star?H*.31:avi?H*.43:H*.5,ear=female?89:78;
  const x=star?cx+.91*W:span-(avi?2.1:round?3.4:.9);
  const base=wrap(x)+y*.055,tip=female?-19:-44;
  const path=[[x-2,y,base],[x,y,base],[x+3,y-.1,base-1],[x+5,y-.3,base-4],[x+6,y-.55,base-8],
    [ear-1,y*.82,base*.72],[ear,y*.52,base*.46],[ear-.2,2,tip+33],[ear-1,-.6,tip+21],
    [ear-2,-4,tip+13],[ear-4,-11,tip+5],[ear-6,-16,tip+1],[ear-7,-17,tip]];
  const rail=path.map(([x,y,z])=>[dir*x,y,z]);
  band(rail,u=>avi?1.08:1.54,u=>(avi?1.26:thick?4:2.7)*(u<.4?1:.69),u=>u>.2&&u<.31?metal:paint);
  if(!far){
   const r=avi?1:1.39;
   band(rail.slice(1,5),r+.4,r+1.25,metal);
   const p=depth-3;
   const support=visor?[[8,-8,p],[9,-9,p-1],[10,-12,p-2],[12,-14,p-3]]:
    [[7,7,p+3.5],[6.9,4,p+2],[7,1,p],[7.3,-2,p-2],[8,-5,p-3],[9,-8,p-4],[10,-10,p-6]];
   band(support.map(([x,y,z])=>[dir*x,y,z]),1.47,2.2,avi?pad:paint)
  }
 }
 if(!visor){
  const half=star?cx-W*.4:cx-W+2.5;
  const bridge=(height,bow,w)=>band(steps(13,u=>{const x=(u*13/6-1)*half;return [x,height+bow*(1-(x/half)**2),wrap(x)+.5]}),w,w,midnight?metal:paint);
  bridge(star?3:6,star?1.6:3.5,avi?1.18:width);
  if(avi)band([[-cx*.71,H-.5,depth-1],[-cx*.48,H,depth],[0,H+.35,depth+.7],[cx*.48,H,depth],[cx*.71,H-.5,depth-1]],1.15,1.2,paint)
 }
 for(const build of pieces)build();
 return frame
}

// The basic frames, City glasses and hand-polished range have different
// scales and hinges. Work in common bind space and leave the front intact.
// Only the arm vertices are kept, so changing an ear slider never has to
// rescan a face or rebuild a frame. Each wearer owns the mounted geometry.
const helix129=new Map();
export function seatTemples129(T,frames,item,man,female){
 const rest=(buildState(man)?.src||man.geometry).attributes.position;
 const count=rest.count;
 let indices=helix129.get(count);
 if(!indices){
  const mask=anatomyMask117(count);
  indices=[];
  if(mask)for(let i=0;i<mask.length;i++)if(mask[i]>>4===3)indices.push(i);
  helix129.set(count,indices);
 }
 const start=female?.071:.051,fold=female?.005:-.021;
 const sm=T.MathUtils.smoothstep,groups=[];
 frames.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const p=mesh.geometry.attributes.position,v=new T.Vector3(),matrix=new T.Matrix4();
  for(let o=mesh;o!==frames.parent;o=o.parent){o.updateMatrix();matrix.premultiply(o.matrix)}
  const rail=[],sx=matrix.elements[0],sy=matrix.elements[5];
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);
   if(v.z>=start||Math.abs(v.x)<.048)continue;
   const along=sm(start-v.z,0,start-fold+.007);
   const turn=sm(fold-v.z,.002,female?.025:.024);
   // The small wire hooks used to pass straight through the helix.
   // Land on its upper surface, then curve inward behind the ear.
   const lift=female?(item.basic?.006:item.frame126?.005:.004):
    (item.basic?.009:item.frame126?.004*sm(-v.z,.011,.031):item.cut==='sport'?.007:.005);
   const sweep=(female?.001:.0021)-(female?.004:.006)*turn;
   rail.push([i,p.getX(i),p.getY(i),Math.sign(v.x)*along/sx,along/sy,lift,sweep]);
  }
  if(rail.length)groups.push({p,g:mesh.geometry,rail})
 });
 const crest=position=>{
  let high=0;
  for(const i of indices)high=Math.max(high,position.getY(i));
  return high
 };
 const base=crest(rest);
 let last;
 function fit(){
  const top=crest(man.geometry.attributes.position);
  if(last===top)return;
  last=top;
  // The inner arm bears on the root, slightly below the outer curl.
  const rise=Math.max(-.003,Math.min(.014,(top-base)*(item.frame126?.69:.88)));
  for(const {g,p,rail} of groups){
   for(const [i,x,y,dx,dy,lift,sweep] of rail)
    p.setXY(i,x+dx*sweep,y+dy*(lift+rise));
   p.needsUpdate=true;g.boundingSphere=g.boundingBox=null
  }
 }
 fit();return fit
}
