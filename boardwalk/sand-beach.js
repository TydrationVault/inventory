import * as T from './three.js?v=c4d8affa';
import {batch,sign} from './tackle.js?v=c4d8affa';
import {podiums} from './beach.js?v=c4d8affa';
import {sandExample,sculpture} from './sand-model.js?v=c4d8affa';

const gold=0xffb846, dark=0x133b50, cyan=0x25878b, cream=0xffe4a0, wood=0xa35a37;
export function sandBeach(scene){
 const base=new T.Group(),art=new T.Group(),fixtures=new T.Group();
 scene.add(base);base.add(art,fixtures);
 const b=batch(), props=batch();
 // Narrow wayfinding board on the gate's side, outside the walkable lane.
 const welcome=new T.Group();welcome.position.set(3.38,2,1.15);welcome.rotation.y=.52;scene.add(welcome);
 for(const x of [-.69,.69]){
  props.box(x,1,0,.074,2,.094,wood);props.tube(x,1.95,0,x,2.08,0,.08,.016,gold)
 }
 props.box(0,1.5,0,1.74,.63,.09,dark);
 sign(welcome,1.76,.62,0,1.5,-.05,'Welcome Center');
 sign(welcome,1.48,.30,0,.95,-.05,'Boardwalk tour');
 props.mesh(welcome);
 for(let i=0;i<podiums.length;i++){
  const [x,z]=podiums[i],r=i?1.16:1.66,h=i?.19:.44;
  b.tube(x,.006,z,x,h-.085,z,r,r-.025,i?cyan:dark,48);
  b.tube(x,h-.085,z,x,h-.04,z,r-.025,r-.035,i?cream:gold,48);
  b.tube(x,h-.04,z,x,h,z,r-.035,r-.04,i?cyan:dark,48);
  b.tube(x,h,z,x,h+.055,z,r-.04,r-.1,0xf7cd88,48);
 }
 for(const x of [-13,-9]){
  b.tube(x,0,13.6,x,3.85,13.6,.078,.057,wood);
  b.tube(x,3.82,13.6,x,4,13.6,.093,.014,gold);
  b.tube(x,.1,13.6,x,.61,13.6,.11,.11,cyan)
 }
 b.box(-11,3.33,13.6,4.64,.8,.15,dark);
 sign(fixtures,4.63,.79,-11,3.33,13.515,'Sand Sculptures');
 for(let i=0;i<13;i++){
  const x=-12.86+i*.31;
  b.tri([x-.147,2.9,13.61],[x+.147,2.9,13.61],[x,2.6,13.61],[0xff644d,cream,cyan][i%3])
 }
 b.mesh(base);
 const label=new T.Group();fixtures.add(label);
 const last=[];let title='';
 function update(data,light=false){
  const entries=data?.on?data.entries||[]:[],winner=data?.on?data.winner:null;
  const wording=winner?'★ '+String(winner.username||'Featured winner').slice(0,22):'Build & vote';
  if(wording!==title){
   clear(label);title=wording;sign(label,2.22,.36,-11,.29,11.108,title)
  }
  const slots=light?4:podiums.length-1;
  const start=entries.length>slots?Math.floor(Date.now()/45000)*slots%entries.length:0;
  for(let i=0;i<podiums.length;i++){
   const entry=i?(i<=Math.min(slots,entries.length)?entries[(start+i-1)%entries.length]:null):winner;
   const key=entry?.id||(!i?'sample':'');
   if(last[i]?.key===key)continue;
   if(last[i]?.obj)remove(last[i].obj);
   last[i]={key};
   if(!key)continue;
   // An example, never a vote target, on an otherwise empty feature platform.
   const design=entry?.design||sandExample;
   const obj=sculpture(design),[x,z]=podiums[i];
   obj.position.set(x,i?.25:.5,z);obj.rotation.y=i?(x<-11?1.82:-1.82):Math.PI;
   obj.scale.setScalar(i?.71:1.02);last[i].obj=obj;art.add(obj)
  }
  if(light){for(let i=1;i<last.length;i++)if(last[i]?.obj)last[i].obj.visible=i<=4;}
  else for(const item of last)if(item?.obj)item.obj.visible=true
 }
 function remove(o){o.traverse(v=>{v.geometry?.dispose();v.material?.map?.dispose();v.material?.dispose()});o.removeFromParent()}
 function clear(g){for(const o of [...g.children])remove(o)}
 update(null);return {update}
}
