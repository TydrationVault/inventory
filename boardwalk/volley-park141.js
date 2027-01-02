import * as T from './three.js?v=18a1fb25';
import {center,yaw,plazaZ,board,palms} from './beach-park141.js';
import {recliner,parasol} from './coast-hub.js';
import {fanPalm} from './shore-games.js';
import {plazaGarden} from './volley-garden141.js';
import {makeGround} from './volley-stands141.js';
import {pierPressure141} from './statue141.js';

// A single persistent board. It changes only on a scored landing, a
// handoff to a real player or the beginning of the next set.
function scoreDisplay(parent,signal){
 const key=Symbol.for('boardwalk.volleyScore141'),scene=parent.parent;
 const canvas=document.createElement('canvas');
 canvas.width=768;canvas.height=384;
 const c=canvas.getContext('2d',{alpha:false});
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshBasicMaterial({map,toneMapped:false});
 const geo=new T.PlaneGeometry(2.846,1.452);
 const face=new T.Mesh(geo,material);
 const [x,z,a]=board;
 face.rotation.y=a;face.position.set(x+.113*Math.sin(a),1.88,z+.113*Math.cos(a));
 face.name='Beach scores • Blue vs Coral';parent.add(face);
 let last='';
 const label=(s,x,y,w,font,color)=>{
  c.font=font;c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.fillText(s,x,y,w)
 };
 const apply=(left,right)=>{
  const id=left==null?-1:left*32+right;
  if(id===last)return;
  last=id;
  const bg=c.createLinearGradient(0,0,0,384);
  bg.addColorStop(0,'#1f4052');bg.addColorStop(1,'#091e2e');c.fillStyle=bg;c.fillRect(0,0,768,384);
  const gold='#ffde96',ivory='#fff1cd';
  label('BOARDWALK   •   VOLLEYBALL',384,46,703,'bold 43px Georgia',ivory);
  c.fillStyle=gold;c.fillRect(25,80,718,3);
  for(const s of [-1,1]){
   const x=384+s*180;
   c.fillStyle=s<0?'#166899':'#bf472b';c.fillRect(x-163,104,326,52);
   c.fillStyle='#0b1b23';c.fillRect(x-163,161,326,149);
   label(s<0?'BLUE':'CORAL',x,131,302,'bold 34px Arial',ivory);
   const points=s<0?left:right;
   label(points==null?'–':String(points).padStart(2,'0'),x,239,284,'bold 143px monospace',gold)
  }
  label(left==null?'OPEN COURT':'4 ON 4     •     RALLY SCORE',384,350,675,'bold 27px Arial','#b2d6df');
  map.needsUpdate=true
 };
 apply();scene[key]=apply;
 signal?.addEventListener('abort',()=>{
  if(scene[key]===apply)delete scene[key];
  geo.dispose();material.dispose();map.dispose()
 },{once:true})
}

export async function park141(kit,pause){
 const create=tag=>kit.build('Beach walk • '+tag,center[0],0,center[1]);
 const finish=batch=>{const root=batch.finish();root.rotation.y=yaw;root.updateMatrix();return root};
 const crowd=create('Boardwalk Volleyball');
 makeGround(crowd);
 for(const side of [-1,1]){
  const a=Math.PI,x=side*11.16,z=9.42;
  crowd.repeat('Coastal awning • '+(side<0?'lagoon':'sunrise'),x,0,z,a,b=>parasol(b,side<0?'fabric:#1a7796':'fabric:#db6250'));
  for(const k of [-1,1])crowd.repeat('Sea-stripe loungers',x+k*.832*Math.cos(a)+.52*Math.sin(a),0,
    z-k*.832*Math.sin(a)+.52*Math.cos(a),a,recliner)
 }
 const court=finish(crowd);
 scoreDisplay(court,kit.signal);
 if(pause)await pause(kit.signal);
 const mall=create('Memorial gardens');
 mall.caster(false);
 plazaGarden(mall);
 for(const [x,z,a,k] of palms)mall.repeat('Memorial • fan palms',x,Math.abs(z-plazaZ)<5?.302:-.003,z,a,fanPalm,k);
 const garden=finish(mall);
 if(pause)await pause(kit.signal);
 const monument=pierPressure141();
 monument.position.set(0,.033,plazaZ);garden.add(monument);
 const shadows=[];
 monument.traverse(o=>{if(o.castShadow)shadows.push(o)});
 kit.signal?.addEventListener('abort',()=>monument.traverse(o=>{
  if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
 }),{once:true});
 return lite=>{for(const o of shadows)o.castShadow=!lite}
}
