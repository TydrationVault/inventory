import * as T from './three.js?v=18a1fb25';
import {discovery22,spots22,indoor22,reserved22} from './discover22.js';

// One small, shared atlas and plane. Both strings, neon and the pointer are
// baked once, so the live badges require no text layout or canvas uploads.
function artwork(){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');
 function silhouette(){
  g.beginPath();g.moveTo(100,32);g.lineTo(412,32);
  g.arcTo(480,32,480,100,68);g.lineTo(480,114);g.arcTo(480,182,412,182,68);
  g.lineTo(294,182);g.lineTo(256,222);g.lineTo(218,182);g.lineTo(100,182);
  g.arcTo(32,182,32,114,68);g.lineTo(32,100);g.arcTo(32,32,100,32,68);g.closePath();
 }
 const rim=g.createLinearGradient(0,32,0,196);
 rim.addColorStop(0,'#fff9c3');rim.addColorStop(.4,'#ffdc48');rim.addColorStop(1,'#ff9657');
 g.lineJoin='round';g.shadowBlur=20;g.shadowColor='#ffb73b';
 silhouette();g.lineWidth=26;g.strokeStyle='#082a44';g.stroke();g.fillStyle='#082a44';g.fill();
 g.shadowBlur=0;g.strokeStyle=rim;g.lineWidth=12;g.stroke();
 const fill=g.createLinearGradient(0,47,0,178);
 fill.addColorStop(0,'#fff9b5');fill.addColorStop(.53,'#ffdf59');fill.addColorStop(1,'#ffa93e');
 g.textAlign='center';g.font='italic 1000 116px system-ui,sans-serif';
 g.fillStyle='#c05d24';g.fillText('NEW',252,153,262);
 g.fillStyle=fill;g.fillText('NEW',252,146,262);
 for(const x of [88,424]){
  g.save();g.translate(x,106);g.fillStyle='#7affeb';g.shadowColor='#50f9ff';g.shadowBlur=11;
  g.beginPath();g.moveTo(0,-33);
  for(let i=0;i<4;i++){g.quadraticCurveTo(5,-6,25,0);g.rotate(Math.PI/2);g.lineTo(0,-33)}
  g.fill();g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return map
}

const project=new T.Vector3();
const isOpen=id=>!id||globalThis.BWActivities?.open?.(id)!==false;
const containsStore=p=>Math.abs(p.x+22.5)<10.23&&p.z< -28.46&&p.z> -44.54;
const byDistance=(a,b)=>a.rank-b.rank;
function intersects(box,list,gap=5){
 for(const q of list)if(q.l<box.r+gap&&q.r>box.l-gap&&q.t<box.b+gap&&q.b>box.t-gap)return true;
 return false
}
function anchors(scene,marks){
 const group=new T.Group();group.name='New on the Boardwalk';scene.add(group);
 const texture=artwork(),material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,fog:false,toneMapped:false});
 const geo=new T.PlaneGeometry(1,.5);
 const data=marks.map((site,index)=>{
  const badge=new T.Mesh(geo,material);badge.visible=false;badge.name=site.name+' • NEW';badge.renderOrder=765;
  badge.userData.discovery=site.id;group.add(badge);
  return {site,index,badge,box:{},sign:{}}
 });
 return {group,data,dispose(){group.removeFromParent();geo.dispose();material.dispose();texture.dispose()}}
}

export function whatsNew20(scene,signal,root,owner){
 const history=discovery22(owner,signal),hud=reserved22(root,signal);
 const outside=anchors(scene,spots22);
 const host=root?.closest('#bw')||root;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const candidates=[],taken=[],queued=[],staticRects=[];
 const X=new T.Vector3(),Y=new T.Vector3();
 let stories,hall;
 signal.addEventListener('abort',()=>outside.dispose(),{once:true});
 function visit(list,player){
  for(const site of list){
   if(history.seen.has(site.id)||!site.test(player))continue;
   if(site.ocean?player.y>5:site.id==='atvrace'?player.y>8:player.y< -1||player.y>4.6)continue;
   // In-air travel and interior coordinates are filtered by the caller.
   history.visit(site.id)
  }
 }
 function draw(a,cam,time,visible,player,w,h,labels,pins,models){
  const group=a.group,indoor=!!models;
  group.visible=false;
  if(a.revision!==history.seen.size){
   a.revision=history.seen.size;
   a.remaining=a.data.some(row=>!history.seen.has(row.site.id))
  }
  if(!a.remaining||!visible||!history.ready()||!w||!h||document.hidden||document.getElementById('notice518')||
   host?.matches('.clear515,.lens518,.choosing18,.vl-on,.spectating518')||document.querySelector('dialog[open]'))return;
  if(!indoor&&player&&(player.y< -1||player.z>55&&player.y<.16&&Math.abs(player.x)<3.62))return;
  cam.updateMatrixWorld();
  const e=cam.projectionMatrix.elements,fx=w*.5*e[0],fy=h*.5*e[5];
  const inside=!indoor&&!!player&&containsStore(player);
  const compact=w<=650||h<535,size=compact?55:68,limit=indoor?2:compact?3:5;
  const ceiling=Math.max(8,h*.025),floor=h*(compact?.69:.74),edge=compact?8:10;
  let n=0;
  candidates.length=queued.length=taken.length=0;
  for(const {l,r,t,b} of labels)taken.push({l,r,t,b});
  for(const {l,r,t,b} of hud(w,h))taken.push({l,r,t,b});
  const protect=(x,y,z,width,height,pad=0)=>{
   project.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
   const d=-project.z;
   if(d<.1||d>95)return;
   const u=w*.5+project.x*fx/d,v=h*.5-project.y*fy/d,dx=width*.5*fx/d+pad,dy=height*.5*fy/d+pad;
   if(u+dx<0||u-dx>w||v+dy<0||v-dy>h)return;
   const box=staticRects[n]??={};n++;
   box.l=u-dx;box.r=u+dx;box.t=v-dy;box.b=v+dy;
   taken.push(box)
  };
  if(indoor){
   for(const {pivot,label} of models.values())if(pivot?.visible){
    const {x,y,z}=pivot.position;
    protect(x,y+(label?2.22:1.8),z,label?1.47:.62,.66,15)
   }
  }else{
   // Story characters, quest symbols and the introductory beacon layer all
   // take priority. These bounds are computed after the camera and poses.
   stories??=scene.children.find(o=>o.name==='Stories');
   if(stories?.visible)for(const o of stories.children)if(o.visible){
    const {x,y,z}=o.position;
    if(o.name.startsWith('Story badge'))protect(x,y,z,.62*o.scale.x,.62*o.scale.x,2);
    else if(o.isGroup&&y>1.91)protect(x,y,z,2*o.scale.x,.46*o.scale.y,2)
   }
   if(pins)for(const mark of pins)taken.push(mark)
  }
  // Only the markers in front of the player are candidates. Even visited
  // locations still reserve their physical fascia so a farther NEW label
  // cannot slide in front of a nearer shop, arch or hanging sign.
  for(const row of a.data){
   const {site:s,badge,sign}=row;
   row.was=badge.visible;badge.visible=false;
   if(!indoor&&inside!==(s.id==='trainer'))continue;
   const {x,z,top,axis,width}=s;
   project.set(x,top,z).applyMatrix4(cam.matrixWorldInverse);
   const depth=-project.z;
   if(depth<.5||depth>Math.min(cam.far-.2,s.ocean?139:84))continue;
   const u=w*.5+project.x*fx/depth,v=h*.5-project.y*fy/depth;
   if(u< -width*fx/depth||u>w+width*fx/depth||v>h)continue;
   const span=.5*width,dx=axis===1?0:span,dz=axis===0?0:span;
   X.set(x-dx,top,z-dz).applyMatrix4(cam.matrixWorldInverse);
   Y.set(x+dx,top,z+dz).applyMatrix4(cam.matrixWorldInverse);
   // Keep the badge above the higher corner of a foreshortened sign.
   const signTop=Math.min(v,h*.5-X.y*fy/Math.max(.4,-X.z),h*.5-Y.y*fy/Math.max(.4,-Y.z));
   const side=axis===2?span*fx/depth:Math.max(2,Math.abs(u-w*.5-X.x*fx/Math.max(.4,-X.z)),Math.abs(u-w*.5-Y.x*fx/Math.max(.4,-Y.z)));
   sign.l=u-side;sign.r=u+side;sign.t=signTop;sign.b=v+Math.min(3.15,top)*fy/depth;
   taken.push(sign);
   if(history.seen.has(s.id)||!isOpen(s.enabled)||u<edge||u>w-edge||v<ceiling+24||signTop>floor+20)continue;
   if(player&&(x-player.x)**2+(z-player.z)**2>(s.ocean?125:68)**2)continue;
   row.depth=depth;row.x=u;row.y=signTop;
   row.rank=depth+(row.was?-2:0)+7*Math.abs(u/w-.5);
   candidates.push(row)
  }
  if(!candidates.length)return;
  candidates.sort(byDistance);
  for(const row of candidates){
   if(queued.length>=limit)break;
   const {depth:d,x,badge,index,box,site}=row;
   const diameter=Math.max(size,Math.min(size*1.25,2.38*fx/d)),half=diameter*.5;
   if(x-half<edge||x+half>w-edge)continue;
   const bob=reduced?.matches?0:Math.sin(time*2.75+index*1.21)*2.2;
   const top=row.y-9-half;
   let y=top;
   box.l=x-half;box.r=x+half;
   // Slide upward only. A bounded lift keeps the pointer tied to the
   // destination. Reserve the full bob range so a label never flickers.
   const maxLift=site.id==='trainer'?48:(compact?98:124);
   for(let i=0;i<=taken.length;i++){
    let next=y;
    for(const q of taken){
     if(box.l<q.r+5&&box.r>q.l-5&&y+half+3>q.t-5&&y-3<q.b+5)next=Math.min(next,q.t-half-8)
    }
    if(next===y)break;
    y=next
   }
   box.t=y-3;box.b=y+half+3;
   if(box.t<ceiling||box.b>floor||top-y>maxLift||intersects(box,queued,12))continue;
   const px=(x-w*.5)*d/fx,py=(h*.5-y-half*.5-bob)*d/fy;
   badge.position.set(px,py,-d).applyQuaternion(cam.quaternion).add(cam.position);
   badge.quaternion.copy(cam.quaternion);badge.scale.setScalar(diameter*d/fx);
   badge.visible=group.visible=true;queued.push(box);taken.push(box)
  }
 }
 const update=(cam,time,visible,m,w,h,labels=[],pins)=>{
  if(m)visit(spots22,m);
  draw(outside,cam,time,visible,m,w,h,labels,pins)
 };
 update.indoor=(room,cam,time,m,visible,models,w,h)=>{
  // The Arena has a different scene, coordinate system and lifetime.
  if(!hall||hall.group.parent!==room){hall?.dispose();hall=anchors(room,indoor22)}
  if(m){history.visit('arena');visit(indoor22,m)}
  draw(hall,cam,time,visible,m,w,h,[],null,models)
 };
 update.indoor.release=()=>{hall?.dispose();hall=null};
 signal.addEventListener('abort',update.indoor.release,{once:true});
 update.visit=history.visit;
 return update
}
