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
  // Sunset, twin sand forts and curling breakers stay in the cached
  // standings texture. The image is refreshed only on a contest change.
  const grad=(y,h,...colors)=>{
   const q=g.createLinearGradient(0,y,0,y+h);
   colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q
  };
  const fill=(x,y,w,h,r,tint)=>{
   g.fillStyle=tint;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  };
  const poly=(tint,...pts)=>{
   g.fillStyle=tint;g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()
  };
  const circle=(x,y,r,tint)=>{g.fillStyle=tint;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  fill(0,0,W,H,0,grad(0,H,'#006494','#092457','#02152d'));
  fill(11,11,W-22,H-22,26,grad(0,H,'#fff6b2','#fcb438','#ff7951'));
  fill(18,18,W-36,H-36,19,grad(0,180,'#009bba','#043869','#071e43'));
  for(const side of [-1,1]){
   g.save();g.translate(side<0?145:W-145,121);g.scale(-side,1);
   circle(0,-4,79,'#064f79');circle(0,-4,73,grad(-75,145,'#fff6b1','#ff9962','#fc3961'));
   for(let j=0;j<3;j++)fill(-67,7+j*10,134,3,1,'#ffedb4');
   fill(-3,-79,5,60,2,'#fff5c8');
   poly('#ff3956',[1,-80],[42,-70],[1,-59]);
   for(const x of [0,-40,40]){
    const y=x?-13:-40,r=x?17:21;
    poly('#d35e30',[x-r-6,43],[x-r,y],[x+r,y],[x+r+6,43]);
    poly('#ffca55',[x-r-6,43],[x-r,y],[x+r-7,y],[x+r,43]);
    fill(x-r-3,y,2*r+6,8,1,'#fff0ad');
    for(const i of [-1,0,1])fill(x+i*(r-2)-5,y-8,10,10,1,'#ffdf7b');
    fill(x-5,y+15,9,17,4,'#8f3f34')
   }
   fill(-12,9,24,45,12,'#582b3a');
   for(let k=0;k<3;k++){
    const y=38+k*9;
    g.beginPath();g.moveTo(-106,y-4);
    g.bezierCurveTo(-63,y+40,25,y-37,112,y+3);
    g.bezierCurveTo(18,y-12,-63,y+57,-106,y-4);
    g.fillStyle=['#fffddd','#2befe0','#118dbf'][k];g.fill()
   }
   for(const [x,y,r] of [[-88,-56,8],[86,-42,12],[95,-62,5],[-78,-37,4]]){
    poly('#fff7c7',[x-r,y],[x-r*.24,y-r*.24],[x,y-r*1.28],[x+r*.24,y-r*.24],[x+r,y],[x+r*.24,y+r*.24],[x,y+r*1.28],[x-r*.24,y+r*.24])
   }
   g.restore()
  }
  g.save();
  const title='SAND SCULPTURES';
  g.font='1000 107px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.lineJoin='round';g.strokeStyle='#031631';g.lineWidth=13;
  g.strokeText(title,W/2,91,1020);
  g.fillStyle='#d6562e';g.fillText(title,W/2,94,1020);
  g.fillStyle=grad(45,79,'#fffdec','#ffe578','#ffb427');g.fillText(title,W/2,86,1020);
  g.restore();
  fill(W/2-247,137,494,55,27,'#44f3da');
  g.fillStyle='#002544';lettering(g,faces,W/2,167,455,39);
  if(!leaders.length){
   for(const side of [-1,1])for(let i=0;i<3;i++)
    circle(W/2+side*(510+i*28),277,8-2*i,i?'#ff9266':'#ffdc8b')
  }
  leaders.forEach((row,i)=>{
   const w=Math.min(644,(W-64)/leaders.length),x=W/2+w*(i-leaders.length/2);
   const gold=i===0?'#ffde88':'#d1f2f7';
   g.fillStyle=i===0?'#824124':'#064366';
   g.beginPath();g.roundRect(x+10,205,w-20,148,18);g.fill();g.lineWidth=4;g.strokeStyle=i===0?'#ffce64':'#2bc5cc';g.stroke();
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
   g.fillStyle='#fff7db';lettering(g,empty,W/2,280,957,73,'Arial')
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
   view.set(p.x+i*(marquee.width/2+.01),p.y+panel.position.y+j*(marquee.height/2+.01),p.z+(cam.position.z<p.z?-.12:.12)).project(cam);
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
   const front=(entry?.facing??0)*Math.PI/8;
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
    const [x,z]=sandDisplays[i];mini.position.set(x,.25,z);mini.rotation.y=(i%2?1:-1)*.15;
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
