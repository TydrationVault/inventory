import {signCanvas,signSize} from './sign-resolution.js';
import {exhibit,lettering} from './coast-sand.js';
import {liveRows,portrait,drawFace,votes} from './sand-scores.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {coastInk} from './coast-finish.js';
import {sandDisplays,marquee,dais,sandTops684} from './beach.js?v=7f56554600';
import {sandExample,sculpture} from './sand-model.js?v=18f5be870a';

function displayHeight(i,model){
 const g=model.children[0].geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 sandTops684[i].y=model.position.y+model.scale.y*g.boundingBox.max.y
}
export function sandBeach(scene){
 const art=new T.Group();scene.add(art);
 const {panel,orient,champion}=exhibit(scene);
 const ink=panel.material,canvas=ink.map.image,fixtures=panel.parent;
 let drawn='',faces,leaders=[],headshots=[];
 function display(){
  const g=canvas.getContext('2d'),{width:W,height:H}=signSize(canvas);
  const background=g.createLinearGradient(0,0,0,H);
  background.addColorStop(0,'#0b4658');background.addColorStop(1,'#04182f');
  g.fillStyle=background;g.fillRect(0,0,W,H);
  g.strokeStyle='#f9bd60';g.lineWidth=4;g.strokeRect(19,19,W-38,H-38);
  g.save();g.shadowColor='#010819';g.shadowBlur=7;g.shadowOffsetY=5;
  g.fillStyle='#ffe194';lettering(g,'SAND SCULPTURES',W/2,84,1062,105,'Georgia');
  g.restore();
  for(const side of [-1,1]){
   const x=W/2+side*629;
   g.fillRect(x-75,77,150,4);
   g.save();g.translate(x,79);g.rotate(Math.PI/4);g.fillRect(-14,-14,28,28);g.restore()
  }
  g.fillStyle='#88f1da';lettering(g,faces,W/2,159,W-90,41);
  leaders.forEach((row,i)=>{
   const w=Math.min(644,(W-64)/leaders.length),x=W/2+w*(i-leaders.length/2);
   const gold=i===0?'#ffde88':'#d1f2f7';
   g.fillStyle=i===0?'#785129':'#143c54';
   g.beginPath();g.roundRect(x+10,194,w-20,157,18);g.fill();
   g.fillStyle=gold;lettering(g,row.rank,x+50,276,56,61,'Georgia');
   drawFace(g,x+136,272,56,row,headshots[i]);
   // Centre the two lines in the same padded text column. Keep portrait
   // and rank clear of the longest display names, even with wide glyphs.
   const mid=x+201+(w-237)/2;
   g.fillStyle='#fff8df';lettering(g,row.username,mid,248,w-237,52);
   g.fillStyle=gold;lettering(g,votes(row.votes),mid,307,w-237,39)
  });
  if(!leaders.length){
   const empty=faces==='CONTEST PAUSED'?'Check back soon':faces==='VOTING OPEN'?'Cast the first vote':faces==='NEW ROUND'?'Build the first sculpture':'Build & vote';
   g.fillStyle='#fff5dc';lettering(g,empty,W/2,270,W-125,71,'Georgia')
  }
  ink.map.needsUpdate=true
 }
 let waiting=false;
 function standings(data,rows){
  const top=rows.filter(r=>r.rank).slice(0,3);
  const status=!data?'SAND CONTEST':!data.on?'CONTEST PAUSED':top.length?'LIVE STANDINGS':rows.length?'VOTING OPEN':'NEW ROUND';
  const key=JSON.stringify([status,top.map(r=>[r.id,r.username,r.votes,r.avatar,r.wear])]);
  if(key===drawn)return;
  drawn=key;faces=status;leaders=top;headshots=[];waiting=!!top.length;display()
 }
 function loadFaces(){
  waiting=false;const snapshot=drawn;
  Promise.all(leaders.map(row=>portrait(row))).then(images=>{
   if(drawn===snapshot){headshots=images;display()}
  })
 }

 const last=[];let title='';
 // Use the account portrait (the same head and equipped cosmetics as the
 // voting UI). The frame remains useful offline or before the first winner.
 function championCard(row,status,img){
  const texture=champion.material.map,c=texture.image,g=c.getContext('2d');
  const {width:w,height:h}=signSize(c);
  const bg=g.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#074051');bg.addColorStop(.65,'#082039');bg.addColorStop(1,'#1b4152');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.strokeStyle='#d69c54';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24);
  g.fillStyle='#ffd680';
  const titleX=row?624:w/2;
  if(row){
   drawFace(g,161,157,124,{...row,rank:1},img);
   g.fillRect(311,47,4,219);
   lettering(g,'REIGNING CHAMPION',titleX,83,561,52,'Georgia')
  }else lettering(g,status,titleX,83,844,54,'Georgia');
  g.fillStyle='#56c7bf';g.fillRect(titleX-182,125,364,5);
  g.fillStyle='#fff7e3';
  lettering(g,row?.username||'Sand Sculptures',titleX,210,row?565:860,87,'Arial',.41);
  texture.needsUpdate=true
 }
 function championFace(row,paused){
  const status=paused?'CONTEST PAUSED':'BUILD & VOTE';
  const token=JSON.stringify([status,row?.id,row?.username,row?.avatar,row?.wear]);
  if(title===token)return;
  title=token;championCard(row,status,null);
  // A previous vote round's portrait must never overwrite the current one.
  if(row?.avatar)portrait(row,256).then(img=>{
   if(img&&title===token)championCard(row,status,img)
  })
 }
 // Create only one camera-facing plate per visible public entry. Use text
 // rasterization rather than markup, and never label the sample sculpture.
 function byline(obj,name){
  const metric=canvas.getContext('2d');metric.save();metric.font='bold 56px Arial,sans-serif';
  const w=Math.min(800,Math.max(168,Math.ceil(metric.measureText(name).width)+72));
  metric.restore();
  const c=signCanvas(w,96),g=c.getContext('2d');
  g.font='bold 56px Arial,sans-serif';
  g.beginPath();g.roundRect(6,6,w-12,84,33);
  g.fillStyle='#08283c';g.fill();g.lineWidth=4;g.strokeStyle='#ffda8b';g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6de';
  lettering(g,name,w*.5,51,w-62,56);
  const plate=new T.Mesh(new T.PlaneGeometry(w/320,.30),coastInk(c,{alphaTest:.4,emissiveIntensity:.52}));
  const body=obj.children[0];body.geometry.computeBoundingBox();
  plate.name='Sand by '+name;
  plate.position.copy(obj.position);
  plate.position.y+=body.geometry.boundingBox.max.y*obj.scale.y+.38;
  art.add(plate);return plate
 }
 // Viewed end-on, several names can occupy the same patch of screen.
 // Compare the six possible labels in camera space, nearest first.
 const labels=[],view=new T.Vector3();
 // Keep the whole bevel free of floating names. Project the four
 // corners rather than relying on a fixed screen rectangle. The same
 // bounds are used by the player name and speech layout in world.js.
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]],screen={},reserve={};
 function signBounds(cam,w,h,box=screen){
  const p=fixtures.position;
  if(p.distanceToSquared(cam.position)>38*38)return;
  let l=1,r=-1,t=1,b=-1;
  for(const [i,j] of corners){
   view.set(p.x+(cam.position.x<p.x?-.12:.12),p.y+panel.position.y+j*(marquee.height/2+.01),p.z-i*(marquee.width/2+.01)).project(cam);
   if(view.z>1||view.z< -1)return;
   l=Math.min(l,view.x);r=Math.max(r,view.x);t=Math.min(t,-view.y);b=Math.max(b,-view.y)
  }
  if(l>=1||r<=-1||t>=1||b<=-1)return;
  box.l=(1+l)*w*.5;box.r=(1+r)*w*.5;box.t=(1+t)*h*.5;box.b=(1+b)*h*.5;
  return box
 }
 let lightMode=false;
 function face(cam){
  const distance2=fixtures.position.distanceToSquared(cam.position);
  if(waiting&&distance2<24*24)loadFaces();
  // The opaque timber sign only needs its camera-facing print drawn.
  orient(cam);
  // Leave the fixed plaques to camera frustum culling. A hard range cut
  // deleted them in light mode even when zoomed in with a viewfinder.
  const projection=cam.projectionMatrix.elements;
  const reserved=signBounds(cam,2,2,reserve);
  labels.length=0;
  for(const item of last){
   // Empty stands have only a tiny shell or turtle. Keep real entries visible farther out.
   if(item?.obj)item.obj.visible=!lightMode||item.obj.position.distanceToSquared(cam.position)<(item.key?60*60:18*18);
   const n=item?.plate;if(!n)continue;
   const d=n.position.distanceTo(cam.position);
   n.visible=false;
   if(!item.obj.visible||d>=24)continue;
   view.copy(n.position).applyMatrix4(cam.matrixWorldInverse);
   if(view.z>=-cam.near)continue;
   n.quaternion.copy(cam.quaternion);
   const width=n.geometry.parameters.width+.08;
   item.depth=-view.z;
   n.scale.setScalar(Math.min(1.2,Math.max(.68,d*.154),1.84*item.depth/(projection[0]*width)));
   // A narrow post must never erase the middle of a byline. Only
   // suppress labels actually behind the posts, never the public entry.
   if(cam.position.z<fixtures.position.z){
    const t=(fixtures.position.z-cam.position.z)/(n.position.z-cam.position.z);
    const x=cam.position.x+t*(n.position.x-cam.position.x)-fixtures.position.x;
    if(Math.abs(Math.abs(x)-marquee.post)<.1+t*width*n.scale.x*.5)continue
   }
   item.x=view.x/item.depth;item.y=view.y/item.depth;
   item.w=width*n.scale.x/(2*item.depth);
   item.h=.18*n.scale.y/item.depth;
   if((Math.abs(item.x)+item.w)*projection[0]>1||(Math.abs(item.y)+item.h)*projection[5]>1)continue;
   if(reserved&&(item.x-item.w)*projection[0]+1<reserved.r&&(item.x+item.w)*projection[0]+1>reserved.l&&
     1-(item.y+item.h)*projection[5]<reserved.b&&1-(item.y-item.h)*projection[5]>reserved.t)continue;
   let i=labels.length;
   while(i&&labels[i-1].depth>item.depth){labels[i]=labels[i-1];i--}
   labels[i]=item
  }
  for(let i=0;i<labels.length;i++){
   const a=labels[i];a.plate.visible=true;
   for(let j=0;j<i;j++){
    const b=labels[j];
    if(b.plate.visible&&Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h){
     a.plate.visible=false;break
    }
   }
  }
 }
 function update(data,light=false){
  lightMode=light;
  const entries=data?.on?data.entries||[]:[],winner=data?.on?data.winner:null;
  const rows=liveRows(data),places=new Map(rows.map(r=>[r.id,r]));
  standings(data,rows);
  championFace(winner,data&&!data.on);
  const slots=sandDisplays.length-1;
  const start=entries.length>slots?Math.floor(Date.now()/45000)*slots%entries.length:0;
  for(let i=0;i<sandDisplays.length;i++){
   const entry=i?(i<=Math.min(slots,entries.length)?entries[(start+i-1)%entries.length]:null):winner;
   const key=entry?.id||(i?'':entry?JSON.stringify(entry.design):'sample');
   const score=places.get(entry?.id);
   const username=(score?.rank?'#'+score.rank+'  ':'')+String(entry?.username||'').trim().slice(0,36)+(score?.rank?'  ·  '+votes(score.votes):'');
   // Preserve the rotation chosen by the builder relative to the +Z approach.
   const front=Math.PI/2+(entry?.facing??0)*Math.PI/8;
   if(last[i]?.key===key&&last[i].username===username){
    if(key&&last[i].obj)last[i].obj.rotation.y=front;
    continue
   }
   if(last[i]?.plate)remove(last[i].plate);
   if(last[i]?.obj)remove(last[i].obj);
   last[i]={key,username};
   // Unclaimed slots carry a tiny shell or turtle, never a username or vote action.
   if(!key){
    const mini=sculpture(i%2?[[10,0,0,6,8,1,i===1?4:1]]:[[6,-2,-1,4,6,15,5],[8,3,4,2,4,2,2]]);
    const [x,z]=sandDisplays[i];mini.position.set(x,.25,z);mini.rotation.y=Math.PI/2+(i%2?1:-1)*.15;
    displayHeight(i,mini);last[i].obj=mini;art.add(mini);continue
   }
   // An example, never a vote target, on an otherwise empty feature platform.
   const design=entry?.design||sandExample;
   const obj=sculpture(design),[x,z]=sandDisplays[i];
   obj.position.set(x,i?.25:dais.top+.005,z);obj.rotation.y=front;
   // Keep the highest flag below the ranking rows at third-person eye
   // height. Scale uniformly so authored proportions and yaw stay intact.
   let scale=.71;
   if(!i){
    const body=obj.children[0].geometry;body.computeBoundingBox();
    scale=Math.min(1.19,1.55/Math.max(.01,body.boundingBox.max.y))
   }
   obj.scale.setScalar(scale);displayHeight(i,obj);last[i].obj=obj;art.add(obj);
   if(i&&username)last[i].plate=byline(obj,username)
  }
 }
 function remove(o){o.traverse(v=>{v.geometry?.dispose();v.material?.map?.dispose();v.material?.dispose()});o.removeFromParent()}
 update(null);return {update,face,signBounds}
}
