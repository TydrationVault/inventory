import {liveRows,portrait,drawFace,votes} from './sand-scores.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {batch,sign,signInk} from './tackle.js?v=2612271115';
import {podiums,sandSign,welcome as welcomePoint} from './beach.js?v=7f56554600';
import {sandExample,sculpture} from './sand-model.js?v=18f5be870a';

const gold=0xffb846, dark=0x133b50, cyan=0x25878b, cream=0xffe4a0, wood=0xa35a37;
export function sandBeach(scene){
 const base=new T.Group(),art=new T.Group(),fixtures=new T.Group();
 scene.add(base);base.add(art,fixtures);
 const b=batch(), props=batch();
 // Narrow wayfinding board on the gate's side, outside the walkable lane.
 const welcome=new T.Group();welcome.position.set(welcomePoint.x,2,welcomePoint.z);scene.add(welcome);
 for(const x of [-.69,.69]){
  props.box(x,1,0,.074,2,.094,wood);props.tube(x,1.95,0,x,2.08,0,.08,.016,gold)
 }
 props.box(0,1.5,0,1.74,.63,.09,dark);
 sign(welcome,1.76,.62,0,1.5,-.05,'Welcome Center');
 sign(welcome,1.48,.30,0,.95,-.05,'Map · Tour');
 props.mesh(welcome);
 // Batch the bases and marquee in one frame facing the sea. Keep
 // sculptures and bylines in world space so the labels can face the camera.
 fixtures.position.set(podiums[0][0],0,podiums[0][1]);fixtures.rotation.y=Math.PI;
 // Fit the retaining boards between the two stair stringers, wholly
 // inside the existing promenade edge. Share the exhibit's static batch.
 const left=fixtures.position.x+10.9,right=fixtures.position.x+42.3;
 const back=fixtures.position.z+1.016,step=(right-left)/10;
 b.panel([left,0,back],[left,1.98,back],[right,1.98,back],[right,0,back],0x603721);
 for(let i=0;i<10;i++){
  const x=left+i*step,X=x+step;
  for(let j=0;j<8;j++){
   const y=.242*j,Y=y+.226,z=back-.01;
   const c=[0xb7794b,0xb27346,0xc38956,0xb7804c][(i*3+j)%4];
   b.panel([x,y,z],[x,Y,z],[X,Y,z],[X,y,z],c)
  }
 }
 for(let i=0;i<=10;i++){
  const x=left+.084+i*(right-left-.168)/10;
  b.box(x,.938,back-.055,.161,1.877,.114,0x835135)
 }
 for(let i=0;i<podiums.length;i++){
  const x=fixtures.position.x-podiums[i][0],z=fixtures.position.z-podiums[i][1];
  const r=i?1.16:1.66,h=i?.19:.44;
  b.tube(x,.006,z,x,h-.085,z,r,r-.025,i?cyan:dark,32);
  b.tube(x,h-.085,z,x,h-.04,z,r-.025,r-.035,i?cream:gold,32);
  b.tube(x,h-.04,z,x,h,z,r-.035,r-.04,i?cyan:dark,32);
  b.tube(x,h,z,x,h+.055,z,r-.04,r-.1,0xf7cd88,32);
 }
 // Both sides share one texture. Refresh the artwork only when scores,
 // public names or portraits change. Empty rounds never show an old leader.
 const marquee=b,canvas=document.createElement('canvas');
 canvas.width=1536;canvas.height=422;
 const W=5.36,H=1.47,Y=3.67,Z=fixtures.position.z-sandSign[1];
 for(const x of [-2,2]){
  marquee.tube(x,0,Z,x,4.49,Z,.085,.066,wood);
  marquee.tube(x,4.42,Z,x,4.64,Z,.109,.012,gold);
  marquee.tube(x,.1,Z,x,.61,Z,.11,.11,cyan);
  for(const y of [.61,2.87,4.46])marquee.tube(x,y-.035,Z,x,y+.035,Z,.102,.102,gold)
 }
 marquee.box(0,Y,Z,W+.12,H+.12,.15,0x632f1a);
 for(const side of [-1,1]){
  marquee.box(0,Y+side*(H/2+.012),Z,W+.08,.046,.205,gold);
  marquee.box(side*(W/2+.012),Y,Z,.046,H+.06,.205,gold)
 }
 const ink=signInk(canvas),panel=new T.Mesh(new T.PlaneGeometry(W,H),ink);
 panel.name='Sand Sculptures · Live standings';
 panel.position.set(0,Y,Z-.09);panel.rotation.y=Math.PI;fixtures.add(panel);
 for(let i=0;i<13;i++){
  const x=-1.86+i*.31;
  marquee.tri([x-.147,2.88,Z],[x+.147,2.88,Z],[x,2.64,Z],[0xff644d,cream,cyan][i%3])
 }
 const stands=marquee.staticMesh(fixtures);
 stands.name='Sand Sculptures · Podiums and leaderboard';
 stands.castShadow=stands.receiveShadow=true;
 let drawn='',faces,leaders=[],headshots=[];
 function display(){
  const g=canvas.getContext('2d'),background=g.createLinearGradient(0,0,0,422);
  background.addColorStop(0,'#0b4658');background.addColorStop(1,'#04182f');
  g.fillStyle=background;g.fillRect(0,0,1536,422);
  g.strokeStyle='#f9bd60';g.lineWidth=4;g.strokeRect(13,13,1510,396);
  g.fillStyle='#ffdfa0';g.font='bold 94px Georgia';g.textAlign='center';
  g.fillText('Sand Sculptures',768,113,1070);
  for(const side of [-1,1]){
   const x=768+side*605;
   g.fillRect(x-100,77,200,4);
   g.save();g.translate(x,79);g.rotate(Math.PI/4);g.fillRect(-14,-14,28,28);g.restore()
  }
  g.font='bold 44px Arial';g.fillStyle='#88f1da';g.fillText(faces,768,178);
  leaders.forEach((row,i)=>{
   const w=Math.min(644,1491/leaders.length),x=768+w*(i-leaders.length/2);
   const gold=i===0?'#ffde88':'#d1f2f7';
   g.fillStyle=i===0?'#785129':'#143c54';
   g.beginPath();g.roundRect(x+10,205,w-20,178,23);g.fill();
   g.textAlign='center';g.font='bold 66px Georgia';g.fillStyle=gold;g.fillText(row.rank,x+50,315);
   drawFace(g,x+150,294,66,row,headshots[i]);
   g.textAlign='left';g.font='bold 54px Arial';g.fillStyle='#fff8df';
   const chars=Array.from(row.username||'');
   g.fillText(chars.length>13?chars.slice(0,12).join('')+'…':row.username,x+239,285,w-269);
   g.font='bold 45px Arial';g.fillStyle=gold;g.fillText(votes(row.votes),x+239,342,w-269)
  });
  if(!leaders.length){
   g.fillStyle='#fff5dc';g.font='bold 72px Georgia';
   g.fillText(faces==='CONTEST PAUSED'?'Check back soon':faces==='VOTING OPEN'?'Cast the first vote':faces==='NEW ROUND'?'Build the first sculpture':'Build & vote',768,322)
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
  Promise.all(leaders.map(portrait)).then(images=>{
   if(drawn===snapshot){headshots=images;display()}
  })
 }
 const label=new T.Group();fixtures.add(label);
 const last=[];let title='';
 // Create only one camera-facing plate per visible public entry. Use text
 // rasterization rather than markup, and never label the sample sculpture.
 function byline(obj,name){
  const c=document.createElement('canvas');c.height=96;
  const g=c.getContext('2d');g.font='bold 56px Arial,sans-serif';
  c.width=Math.min(800,Math.max(168,Math.ceil(g.measureText(name).width)+72));
  g.font='bold 56px Arial,sans-serif';
  g.beginPath();g.roundRect(3,3,c.width-6,90,44);
  g.fillStyle='#08283c';g.fill();g.lineWidth=4;g.strokeStyle='#ffda8b';g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6de';
  g.fillText(name,c.width*.5,51,c.width-50);
  const plate=new T.Mesh(new T.PlaneGeometry(c.width/320,.30),signInk(c,{alphaTest:.4}));
  const body=obj.children[0];body.geometry.computeBoundingBox();
  plate.name='Sand by '+name;
  plate.position.copy(obj.position);
  plate.position.y+=body.geometry.boundingBox.max.y*obj.scale.y+.38;
  art.add(plate);return plate
 }
 // Viewed end-on, several names can occupy the same patch of screen.
 // Compare the five possible labels in camera space, nearest first.
 const labels=[],view=new T.Vector3();
 let lightMode=false;
 function face(cam){
  const distance2=fixtures.position.distanceToSquared(cam.position);
  if(waiting&&distance2<24*24)loadFaces();
  // The opaque timber sign only needs its camera-facing print drawn.
  const side=cam.position.z<sandSign[1]?1:-1;
  panel.position.z=Z+.09*side;panel.rotation.y=side<0?Math.PI:0;
  // Skip small lettering and detail that is unreadable at phone resolution.
  label.visible=!lightMode||distance2<32*32;
  welcome.visible=!lightMode||welcome.position.distanceToSquared(cam.position)<50*50;
  const projection=cam.projectionMatrix.elements;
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
   item.x=view.x/item.depth;item.y=view.y/item.depth;
   item.w=width*n.scale.x/(2*item.depth);
   item.h=.18*n.scale.y/item.depth;
   if((Math.abs(item.x)+item.w)*projection[0]>1||(Math.abs(item.y)+item.h)*projection[5]>1)continue;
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
  const wording=(data&&!data.on)?'Contest paused':winner?'Champion · ' +String(winner.username||'Featured winner').slice(0,22):'Build & vote';
  if(wording!==title){
   clear(label);title=wording;sign(label,2.22,.36,0,.29,-1.716,title)
  }
  const slots=podiums.length-1;
  const start=entries.length>slots?Math.floor(Date.now()/45000)*slots%entries.length:0;
  for(let i=0;i<podiums.length;i++){
   const entry=i?(i<=Math.min(slots,entries.length)?entries[(start+i-1)%entries.length]:null):winner;
   const key=entry?.id||(!i?'sample':'');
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
    const [x,z]=podiums[i];mini.position.set(x,.25,z);mini.rotation.y=(i%2?1:-1)*.15;
    last[i].obj=mini;art.add(mini);continue
   }
   // An example, never a vote target, on an otherwise empty feature platform.
   const design=entry?.design||sandExample;
   const obj=sculpture(design),[x,z]=podiums[i];
   obj.position.set(x,i?.25:.5,z);obj.rotation.y=front;
   obj.scale.setScalar(i?.71:1.02);last[i].obj=obj;art.add(obj);
   if(i&&username)last[i].plate=byline(obj,username)
  }
 }
 function remove(o){o.traverse(v=>{v.geometry?.dispose();v.material?.map?.dispose();v.material?.dispose()});o.removeFromParent()}
 function clear(g){for(const o of [...g.children])remove(o)}
 update(null);return {update,face}
}
