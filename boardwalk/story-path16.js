// The compass points straight to the goal. Ground arrows follow walkable surfaces.
import {goldLine24,breath24} from './gold-line24.js';
import {houseRoute24} from './house-route24.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {sandRise} from './coast-tide.js';
import {surface} from './land.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
export const introductions=['kai-01','mack-01','juniper-01','dot-01','coco-01','rook-01','pip-01','marlow-01','rosie-01'];
const firstSteps=['kai-01','mack-01','juniper-01','juniper-02','dot-01','coco-01','rook-01'];
const teachers=introductions.map(id=>id.split('-')[0]);
export function recommendation(by,done=[],lastId){
 // Offers are eligibility-checked by the server. A locked or timed story is
 // never a reason to stall the tour. Don't change the player's tracked quest.
 const count=new Map(teachers.map(p=>[p,0])),finished=new Set(done||[]);
 for(const id of finished){
  const p=id.split('-')[0];count.set(p,(count.get(p)||0)+1)
 }
 const open=[...by.values()].filter(q=>q.state==='open'&&!finished.has(q.id));
 const main=open.filter(q=>!q.optional),pool=main.length?main:open;
 // The first decorating lesson follows the home visit, even though both
 // are Juniper's. Later recommendations rotate between different people.
 for(const id of firstSteps){
  const next=pool.find(q=>q.id===id);
  if(next)return next
 }
 const prev=lastId?.split('-')[0],start=teachers.indexOf(prev)+1;
 const rank=q=>(teachers.indexOf(q.person)-start+teachers.length)%teachers.length;
 const fresh=pool.filter(q=>q.person!==prev),choices=fresh.length?fresh:pool;
 for(const id of introductions){
  const first=choices.find(q=>q.id===id);if(first)return first
 }
 return choices.sort((a,b)=>(count.get(a.person)||0)-(count.get(b.person)||0)||rank(a)-rank(b)||a.n-b.n)[0]||null
}
export function trail16(root,env,town){
 const {m}=env,shape=new T.PlaneGeometry(.64,.64),c=document.createElement('canvas');
 c.width=c.height=128;
 const g=c.getContext('2d');
 g.scale(2,2);g.translate(32,32);
 g.lineJoin=g.lineCap='round';
 g.beginPath();g.moveTo(-19,8);g.lineTo(0,-8);g.lineTo(19,8);
 g.strokeStyle='#492d13';g.shadowBlur=13;g.shadowColor='#ffbd18';g.lineWidth=10;g.stroke();
 g.shadowBlur=0;g.strokeStyle='#ffbe23';g.lineWidth=7;g.stroke();
 g.strokeStyle='#fff9cd';g.lineWidth=3;g.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const mesh=new InstancedMesh(shape,mat,1),pose=new T.Group();
 markerLayer(mesh,810);
 mesh.name='Harbor Book • walking directions';
 mesh.frustumCulled=mesh.visible=mesh.castShadow=false;
 root.add(mesh);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const line=goldLine24(root,(x,z,y,under,a,b,u)=>{
  if(a.water||b.water)return y+(b.jump?Math.sin(Math.PI*u)*1.3:0);
  if(under)return sandRise(x,z);
  const f=surface(x,z,y);
  return f?f[0]+(f[1]==='sand'?sandRise(x,z):0):y
 });
 const indoor=goldLine24(root);
 return function(t,quiet,npc){
  const to=town.aim148,key=town.guideKey18,home=town.room;
  mesh.visible=false;
  // A temporary destination borrows only the route line. It never
  // enables the underlying story or persists a quest preference.
  const directed=!!town.stop125&&town.stop125===key&&!home;
  if(quiet||town.minimized65||town.guideOff17&&!directed||town.entering||window.hall516?.inside){line.hide();indoor.hide();return}
  if(home){
   line.hide();
   const goal=town.questPath27?.on!==false&&window.quests517?.indoor24?.('house');
   if(goal)indoor.draw(t,m,houseRoute24(home,m,goal));else indoor.hide();
   return
  }
  indoor.hide();
  if(!to||!Number.isFinite(to.x+to.z))return line.hide();
  const path=town.path24||to.path24;
  if(town.questPath27?.on===false&&!directed)line.hide();else line.draw(t,m,path||[m,to],key);
  if(!env.cam||!key||npc||key==='surfer'||key==='fishTour66'||path?.length===1)return;
  const end=path?.at(-1)||to,dx=end.x-m.x,dz=end.z-m.z,d=Math.hypot(dx,dz);
  if(d<=1.8)return;
  const u=path?1:Math.min(1,9/d),x=m.x+dx*u,z=m.z+dz*u;
  const ground=end.y??surface(x,z,m.y)?.[0]??0;
  mat.opacity=breath24(t,reduce.matches);
  pose.position.set(x,ground+1.65,z);
  const size=faceMarker(pose,env.cam,.45,26,48);
  pose.position.y+=size*.16;pose.rotateZ(Math.PI);
  pose.updateMatrix();mesh.setMatrixAt(0,pose.matrix);
  mesh.count=1;mesh.visible=mesh.instanceMatrix.needsUpdate=true
 }
}
