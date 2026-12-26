import * as T from './three.js?v=18a1fb25';
import {batch,sign,signInk} from './tackle.js?v=7f56554600';
import {podiums,welcome as welcomePoint} from './beach.js?v=7f56554600';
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
 for(let i=0;i<podiums.length;i++){
  const [x,z]=podiums[i],r=i?1.16:1.66,h=i?.19:.44;
  b.tube(x,.006,z,x,h-.085,z,r,r-.025,i?cyan:dark,48);
  b.tube(x,h-.085,z,x,h-.04,z,r-.025,r-.035,i?cream:gold,48);
  b.tube(x,h-.04,z,x,h,z,r-.035,r-.04,i?cyan:dark,48);
  b.tube(x,h,z,x,h+.055,z,r-.04,r-.1,0xf7cd88,48);
 }
 // Face the sand and sea. Keep the bylines in world space for billboarding.
 b.mesh(base);
 const marquee=batch();
 fixtures.position.set(podiums[0][0],0,podiums[0][1]);fixtures.rotation.y=Math.PI;
 for(const x of [-2,2]){
  marquee.tube(x,0,.85,x,3.85,.85,.078,.057,wood);
  marquee.tube(x,3.82,.85,x,4,.85,.093,.014,gold);
  marquee.tube(x,.1,.85,x,.61,.85,.11,.11,cyan)
 }
 marquee.box(0,3.33,.85,4.64,.8,.15,dark);
 sign(fixtures,4.63,.79,0,3.33,.765,'Sand Sculptures');
 for(let i=0;i<13;i++){
  const x=-1.86+i*.31;
  marquee.tri([x-.147,2.9,.851],[x+.147,2.9,.851],[x,2.6,.851],[0xff644d,cream,cyan][i%3])
 }
 marquee.mesh(fixtures);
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
 function face(cam){
  for(const item of last){
   const n=item?.plate;if(!n)continue;
   const d=n.position.distanceTo(cam.position);
   n.visible=item.obj.visible&&d<24;
   if(n.visible){
    n.quaternion.copy(cam.quaternion);
    n.scale.setScalar(Math.min(1.2,Math.max(.68,d*.154)))
   }
  }
 }
 function update(data,light=false){
  const entries=data?.on?data.entries||[]:[],winner=data?.on?data.winner:null;
  const wording=winner?'★ '+String(winner.username||'Featured winner').slice(0,22):'Build & vote';
  if(wording!==title){
   clear(label);title=wording;sign(label,2.22,.36,0,.29,-1.716,title)
  }
  const slots=light?4:podiums.length-1;
  const start=entries.length>slots?Math.floor(Date.now()/45000)*slots%entries.length:0;
  for(let i=0;i<podiums.length;i++){
   const entry=i?(i<=Math.min(slots,entries.length)?entries[(start+i-1)%entries.length]:null):winner;
   const key=entry?.id||(!i?'sample':i>slots?null:'');
   const username=String(entry?.username||'').trim().slice(0,36);
   if(last[i]?.key===key&&last[i].username===username)continue;
   if(last[i]?.plate)remove(last[i].plate);
   if(last[i]?.obj)remove(last[i].obj);
   last[i]={key,username};
   // Unclaimed slots carry a tiny shell or turtle, never a username or vote action.
   if(!key){
    if(i>slots)continue;
    const mini=sculpture(i%2?[[10,0,0,6,8,1,i===1?4:1]]:[[6,-2,-1,4,6,15,5],[8,3,4,2,4,2,2]]);
    const [x,z]=podiums[i];mini.position.set(x,.25,z);mini.rotation.y=(i%2?1:-1)*.15;
    last[i].obj=mini;art.add(mini);continue
   }
   // An example, never a vote target, on an otherwise empty feature platform.
   const design=entry?.design||sandExample;
   const obj=sculpture(design),[x,z]=podiums[i];
   obj.position.set(x,i?.25:.5,z);obj.rotation.y=i?(x<podiums[0][0]?.13:-.13):0;
   obj.scale.setScalar(i?.71:1.02);last[i].obj=obj;art.add(obj);
   if(username)last[i].plate=byline(obj,username)
  }
  if(light){for(let i=1;i<last.length;i++)if(last[i]?.obj)last[i].obj.visible=i<=4;}
  else for(const item of last)if(item?.obj)item.obj.visible=true
 }
 function remove(o){o.traverse(v=>{v.geometry?.dispose();v.material?.map?.dispose();v.material?.dispose()});o.removeFromParent()}
 function clear(g){for(const o of [...g.children])remove(o)}
 update(null);return {update,face}
}
