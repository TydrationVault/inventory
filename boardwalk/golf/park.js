import {T,group,mesh,mat,surface,bake,grain,panel,cedar,bulb,walnut,beam,cos,sin,V,sweep,contour,rng,dispose} from './craft.js';
import {greens,center,level} from './holes.js';
import {green,shrub,palm,rock,lantern,clubhouse} from './garden.js';
import {obstacles} from './attractions.js';

export function createPark(scene,{world=false,progressive=false,lite=false,prebuilt=null}={}){
 const random=rng(5641);
 const root=group(scene);root.name='Shipwreck Shores';
 if(world){root.rotation.y=Math.PI/2;root.position.set(center[0],0,center[1])}
 const mats={},fx=[],holes=[],grounds=group(root),jobs=[];let outer=grounds;
 const tile=(k)=>mats[k]??=grain(k);
 let time=0;
 function path(p,x,z,w,d,h,m){return surface(p,m,48,48,(a,b)=>[x+(a-.5)*w,h,z+(b-.5)*d,w*a/4.5,d*b/4.5])}
 function* ground(){
  const chunk=()=>{bake(outer);outer=group(grounds)};outer=group(grounds);
  path(outer,0,0,43,35.6,level-.014,tile('stone'));chunk();yield;
  for(let j of [-1,1]){
   for(let i=0;i<8;i++){
    const z=i*4.72-16.7;
    if(i%3===0)palm(outer,j*21,z,.95);
    else lantern(outer,j*21,z,1.73)
   }
   chunk();yield;
   for(let i=0;i<40;i++){if(i===20){chunk();yield}let z=i*.872-17.1;shrub(outer,j*(21.18+.24*sin(i)),0,z,.78+.58*random(),i%3===1)}
   chunk();yield;
   for(let i=0;i<33;i++)shrub(outer,j*(.26+i*.646),0,-17.64,.79+.59*random(),i%4===0);
   chunk();yield;
   for(let i=0;i<21;i++)shrub(outer,j*(4.14+i*.84),0,17.41,.88+.59*random(),i%3===0);
   for(let i=0;i<7;i++){let x=3.75+j*0+i*3;
    if(i===0||i===5)lantern(outer,x*j,17.34);
   }
   for(let i=0;i<2;i++)palm(outer,(5.14+i*6)*j,-17.63,1.16);
   for(let i=0;i<3;i++)shrub(outer,(2.7+.38*i)*j,0,16.31,1.36,true);chunk();yield
  }
  for(let x of [-16,-9,-2,5,12,19]){
   lantern(outer,x,-17.58,2.88);
   let line=[];for(let j=0;j<=14&&x<18;j++){
    let v=j/14,y=2.92-.55*sin(Math.PI*v);line.push([x+7*v,y,-17.58]);
    if(j%2===1)contour(outer,bulb,x+7*v,y-.1,-17.58,[[0,0],[.052,.055],[.12,.027]],7)
   }if(line.length)sweep(outer,walnut,line,.013)
  }
  for(let i=0;i<9;i++)lantern(outer,25.34,i*4.1-14.35,1.07);

  const seat=(x,z,angle=0)=>{
   const q=group(outer,x,.08,z,angle);
   for(let i=0;i<5;i++)panel(q,cedar,0,.445,-.221+.11*i,2.12,.055,.103);
   for(let i=0;i<3;i++)panel(q,cedar,0,.635+.124*i,-.27-.025*i,2.12,.115,.053)
   for(let i of [-.79,.79]){for(let j of [-.22,.2])beam(q,'#21343a',[i,.01,j],[i,.45,j*.87],.041);
    beam(q,'#273035',[i,.04,-.17],[i,1,-.36],.035)}
  };
  function bed(x,z,w,d,k){
   let p=group(outer,x,.072,z,k);
   surface(p,tile('rough'),4,48,(a,b)=>[w*a*cos(b*6.283),.083*(1-a*a),d*a*sin(b*6.283),w*a*cos(b*6.283),d*a*sin(b*6.283)]);
   surface(p,'#b59675',48,3,(a,b,i,j)=>[(w+[0,.057,.096,.096][j])*cos(a*6.283),[.03,.056,.03,-.07][j],(d+[0,.057,.096,.096][j])*sin(a*6.283)]);
   for(let i=0;i<Math.floor(w*5);i++){
    let t=i*2.4,a=cos(t)*w*.76,b=sin(t)*d*.68;
    shrub(p,a,0,b,.88+.64*random(),i%3===1)
   }
   if(w>2)palm(p,0,0,.94);else rock(p,0,0,.62,0)
  }
  for(const k of [-1,1]){
   bed(k*6.49,9.09,3.1,1.83,-.71*k);bed(k*6.01,14.4,1.56,.86,-.4*k);
   seat(k*8.89,14.84,-k*.64);seat(k*4.93,6.18,Math.PI-.39*k);
   bed(k*11.07,4.04,2.28,.79,-k*.22);
   lantern(outer,k*4.03,11.37);lantern(outer,k*13.1,16.11);chunk();yield
  }
  bed(0,5.44,2.38,1.14,0);seat(0,7.22,0);
  for(let [x,z,a] of [[-12.8,-3.44,.2],[-5,-3.1,.9],[4,-3.43,-.17],[13,-4.42,.41],[-10.94,-11.36,.31],[1.78,-11.12,.41],[11.5,-10.65,.51],[-6.42,2.9,-.32],[6.83,3.36,.19]]){
   bed(x,z,1.55,.76,a);lantern(outer,x+1.32,z+.41)
  }
  for(let j=0;j<3;j++)panel(outer,tile('wood'),0,.042,18+j*.38,3.12,.096,.37)
  chunk();yield;clubhouse(outer,tile('wood'));bake(outer)
 }
 function build(h){
  if(holes[h.id])return;
  const p=group(root,h.X,level,h.Z,-h.a),k=group(p,-h.run/2,0,0);p.name=h.name;
  holes[h.id]=p;
  const prepared=prebuilt?.lanes?.get(h.id)
  if(prepared){for(let make of prepared.base)make(k,tile)}
  else {tile('turf');green(k,h,mats,fx)}
  const dyn=group(p,-h.run/2,0,0);dyn.name="Attraction";
  if(prepared?.model.length){for(let make of prepared.model)make(dyn,tile);return}
  obstacles(dyn,h,fx,tile('wood'));
  if(![5,7,11,13,15,16,17].includes(h.id)){bake(dyn)}else{for(let obj of [...dyn.children])if(obj.children.length>7&&h.id!==11)bake(obj)}
  if(prepared)return;
  for(let s of [-1,1]){
   const x=h.run*(s===1?.22:.68),z=h.line(x)+s*(h.width(x)+.49);
   for(let j=0;j<4;j++)shrub(k,x+(j-1.5)*.373,-.021,z+s*(.015+.236*sin(j)),.568+.49*random(),j===1);
   rock(k,x,-.003,z,.34,h.id);
   if(s===1&&h.id%2===0)lantern(k,x,-.34+z,.77)
  }
  bake(k)
 }
 const surfaceWork=ground();
 function groundStep(){if(!surfaceWork.next().done)jobs.unshift(groundStep)}
 jobs.push(...(prebuilt?prebuilt.map(fn=>()=>fn(grounds,tile)):[groundStep]),...greens.map(h=>()=>build(h)));
 function drain(){while(jobs.length)jobs.shift()()}
 if(!progressive)drain()
 return {root,holes,mats,drain,tick(t,near=0,active=0,phase=t){
   if(jobs.length&&near<82)jobs.shift()();
   root.visible=near<125;
   if(root.visible){time=t;for(let fn of fx)fn(phase);for(let i=1;i<holes.length;i++)if(holes[i])holes[i].visible=!active||Math.hypot(holes[i].position.x-greens[active-1].X,holes[i].position.z-greens[active-1].Z)<(lite?12:23)}
 },dispose:()=>dispose(root)}
}
