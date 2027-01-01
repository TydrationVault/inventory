// The information desk uses the same fitted wardrobe, blink, wave, and
// distance-aware staff rig as the town. Keep her uniform stable across shifts.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {staff32} from './staff32.js';

import {styleVisitor} from './visitor-closet24.js';
const uniform={
 body:'fem',build:'average',height:.99,skin:'#e7ae87',face:'heart',
 hair:'wavy',hairColor:'#f4d17e',eyes:'lashes',eyeColor:'#3d918b',brows:'arched',
 mouth:'teeth',lips:'natural',voice22:'female',top:'polo',topColor:'#078f97',
 accent:'#ffcb64',bottom:'shorts',bottomColor:'#163f63',shoes:'sneakers',shoeColor:'#fff8e7',
 earrings:'hoops',bracelet:'beads',jewelColor:'#ffc965',
 city17:[{sku:'cvpalm',color:'#078f97'},{sku:'cvwashed',color:'#1c4462'},{sku:'jetshoe',color:'#fff4db'}]
};

// Turn a tapered stem and raised dot from one profile. Each face catches
// light all around the boardwalk, including from the beach below the rail.
function beacon(){
 const profile=[
  [0,.0],[.046,.006],[.084,.024],[.106,.049],[.121,.082],[.125,.124],
  [.122,.154],[.109,.185],[.088,.213],[.052,.231],[0,.24],
  [0,.315],[.055,.315],[.076,.32],[.087,.332],[.093,.354],
  [.16,.966],[.161,.996],[.154,1.026],[.132,1.045],[.102,1.052],[0,1.056]
 ];
 const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32);
 const shades=profile.map(([,h],i)=>new T.Color(
  i===0||i===1||i===11||i===12?0x955021:
  h<.065||i===13||i===14?0xe88c1d:
  h>.995||i===9?0xfff3a4:0xffdc26
 ));
 const c=[];
 for(let ring=0;ring<=32;ring++)for(const shade of shades)c.push(shade.r,shade.g,shade.b);
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.22,
  emissive:0xffc000,emissiveIntensity:.7,toneMapped:false});
 const marker=new T.Mesh(geo,mat);
 marker.name='Welcome • first visit';
 return marker
}

export function guide45(scene,x,y,z,signal){
 if(signal.aborted)return ()=>{};
 const root=new T.Group(),marker=beacon(),still=matchMedia('(prefers-reduced-motion: reduce)');
 root.name='Boardwalk guide';root.position.set(x,y,z);root.add(marker);scene.add(root);
 marker.position.y=3.43;
 let model,animate,pending=false,retry=0,elapsed=0,entered=false,wave=-1,lastWave=-10;
 async function mount(){
  pending=true;
  try{
   const actor=await person(styleVisitor(uniform,47,'guide'),signal);
   if(signal.aborted){dispose(actor.group);return}
   actor.group.name='Australian guide';
   actor.group.position.z=-.15;
   actor.group.rotation.y=Math.PI;
   actor.group.traverse(m=>{m.castShadow=false});
   animate=staff32(actor,signal);model=actor;
   root.add(actor.group);actor.update(0,0,0)
  }catch(e){
   if(!signal.aborted){
    retry=performance.now()+10000;
    console.warn('Welcome booth guide',e)
   }
  }finally{pending=false}
 }
 signal.addEventListener('abort',()=>dispose(root),{once:true});
 return function tick(time,dt,near,interacted,cam){
  if(signal.aborted)return;
  const dist2=cam?(cam.position.x-x)**2+(cam.position.z-z)**2:0;
  marker.visible=!interacted;
  if(marker.visible){
   const pulse=still.matches?1:.5+.5*Math.cos(time*4.4);
   marker.position.y=3.44+(still.matches?0:.052*Math.sin(time*2.3));
   marker.material.emissiveIntensity=.16+.83*pulse;
   marker.material.color.setScalar(.63+.37*pulse)
  }
  const visible=near||dist2<50*50||cam?.userData.telescope518;
  if(!model){
   if(visible&&!pending&&performance.now()>=retry)mount();
   return
  }
  model.group.visible=!!visible;
  if(!visible){entered=false;return}
  if(near&&!entered&&!still.matches&&time-lastWave>5){wave=time;lastWave=time}
  entered=!!near;
  elapsed+=dt;
  if(!near&&elapsed<1/24)return;
  const age=time-wave;
  model.act(wave>=0&&age<1.86&&!still.matches?'wave':null,age);
  animate(cam,Math.min(elapsed,.15));elapsed=0
 }
}
