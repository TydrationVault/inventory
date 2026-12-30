import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {icon} from './catch-art.js';
import {HZ} from './tidal-sim.js';
const modes=['Easy','Medium','Hard','Extreme'],colors=['#50fbc4','#62cdff','#ffcb5c','#ff5f80'];
const glide=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
export function raceTime(ticks){
 const c=Math.round(ticks*100/HZ);
 return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+'.'+String(c%100).padStart(2,'0')
}
export function records(scene,signal){
 // No per-frame texture uploads. Paint on an actual ranking change only.
 const c=document.createElement('canvas');c.width=1152;c.height=756;
 const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(6.74,4.424),new T.MeshBasicMaterial({map:tex}));
 screen.position.set(97.96,3.82,38.95);screen.rotation.y=-Math.PI/2;scene.add(screen);
 const back=new T.Mesh(screen.geometry,new T.MeshBasicMaterial({color:0x09254b}));
 back.rotation.y=Math.PI/2;back.position.copy(screen.position);back.position.x+=.05;scene.add(back);
 let rows=null,next=0,busy=null,failed=false,again=false;
 function paint(){
  ctx.fillStyle='#041326';ctx.fillRect(0,0,1152,756);
  const edge=ctx.createLinearGradient(0,0,1152,0);edge.addColorStop(0,'#1af2ff');edge.addColorStop(.7,'#549bff');edge.addColorStop(1,'#ff2856');
  ctx.strokeStyle=edge;ctx.lineWidth=10;ctx.strokeRect(16,16,1120,724);
  const line=(x,y,txt,font,color,align,w=990)=>{
   ctx.fillStyle=color;ctx.font=font+' sans-serif';ctx.textAlign=align;ctx.fillText(txt,x,y,w)
  };
  line(576,85,'T Y D A L   R U S H    /    A L L   T I M E','900 34px','#8fe6ff','center');
  line(576,186,'FASTEST TIMES','italic 1000 99px','#fff','center');
  for(const [i,label] of modes.entries()){
   const y=224+123*i,p=rows?.find(r=>r.tier===i);
   ctx.fillStyle=i%2?'#0c2446':'#123359';ctx.fillRect(44,y,1064,112);
   ctx.fillStyle=colors[i];ctx.fillRect(44,y,10,112);
   line(80,y+73,label,'900 44px',colors[i],'left');
   line(308,y+73,p?p.name:rows?'Set the pace':failed?'Offline':'…','bold 49px','#fff','left',486);
   line(1079,y+74,p?raceTime(p.ticks):'—','900 58px','#ffdf85','right',253)
  }
  tex.needsUpdate=true
 }
 paint();
 signal.addEventListener('abort',()=>{scene.remove(screen,back);tex.dispose();screen.geometry.dispose();back.material.dispose();screen.material.dispose()},{once:true});
 function load(fresh=false){
  if(busy){if(fresh)again=true;return busy}
  if(!globalThis.bwRushRanks6816||!fresh&&performance.now()<next)return;
  next=performance.now()+60000;
  busy=(async()=>{
   try{
    const data=await globalThis.bwRushRanks6816();
    if(!signal.aborted&&(JSON.stringify(data)!==JSON.stringify(rows)||failed)){rows=data;failed=false;paint()}
   }catch{if(!signal.aborted&&!failed){failed=true;paint()}}
   finally{busy=null;if(again&&!signal.aborted){again=false;load(true)}}
  })();return busy
 }
 function fill(el,tier){
  const rank=el.querySelector('.ranks16');
  if(!rank)return;
  rank.replaceChildren();
  for(const [i,row] of (rows||[]).filter(r=>r.tier===tier).entries()){
   const b=document.createElement('div');
   for(const text of [i+1,row.name,raceTime(row.ticks)]){
    const span=document.createElement('span');span.textContent=text;b.append(span)
   }
   rank.append(b)
  }
  if(!rank.children.length)rank.textContent=failed?'Couldn’t load times. Try again shortly.':rows?'Be the first to finish on '+modes[tier]+'.':'Loading times…'
 }
 return {load,fill}
}
function cupGeometry(){
 const vertices=[],index=[],colors=[];
 function surface(n,m,point,color){
  const first=vertices.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=2*Math.PI*j/m;
   vertices.push(...point(i,u));
   const c=new T.Color(color(i,u));colors.push(c.r,c.g,c.b);
   if(i*j){const a=first+i*(m+1)+j;index.push(a,a-1,a-m-2,a,a-m-2,a-m-1)}
  }
 }
 const profile=[[0,-.185],[.122,-.185],[.128,-.166],[.117,-.155],[.106,-.103],[.105,-.091],[.059,-.083],[.026,-.056],[.026,.091],[.054,.106],[.063,.13],[.124,.161],[.177,.246],[.193,.341],[.212,.348],[.211,.37],[.187,.37],[.152,.244],[.081,.181],[0,.17]];
 surface(profile.length-1,40,(i,u)=>[profile[i][0]*Math.sin(u),profile[i][1],profile[i][0]*Math.cos(u)],(i,u)=>i>=2&&i<5?0x19264b:i>16?0xbf6507:i===15||i===6||Math.sin(5*u)>.84?0xfff5b9:Math.sin(4*u)<-.53?0xe48107:0xffcb31);
 for(const s of [-1,1])surface(18,8,(i,u)=>{
  const a=Math.PI*i/18;
  return [s*(.15+.151*Math.sin(a)+.019*Math.cos(u)*Math.sin(a)),.236+(.101+.02*Math.cos(u))*Math.cos(a),.019*Math.sin(u)]
 },()=>0xffc52c);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vertices),3));geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));geo.setIndex(index);geo.computeVertexNormals();return geo
}
export function awardView(tier,ticks,amount,gear){
 return '<div class="champ16" role="dialog" aria-label="TYDAL RUSH victory"><div class="score16"><small>TYDAL RUSH &nbsp; / &nbsp; '+modes[tier]+'</small><h2>NICE JOB!</h2><strong>'+raceTime(ticks)+'</strong></div><div class="won16">'+
  (gear?'<div class="prizes16"><b>Tidal Sovereign set unlocked</b><div>'+['Crown','Cape'].map(n=>'<figure><img alt="Blue and red Tidal Sovereign '+n+'" src="'+icon('tidal-'+n.toLowerCase())+'"><figcaption>'+n+'</figcaption></figure>').join('')+'</div></div><button class="hot" data-do="closet">See in My Inventory</button>':'<strong>+'+Number(amount)+' tickets</strong>')+
  '<button data-do="close">Return to the gate</button></div></div>'
}
export function ceremony(scene,player,now){
 const root=new T.Group();scene.add(root);
 const cup=new T.Mesh(cupGeometry(),new T.MeshLambertMaterial({vertexColors:true,emissive:0x583100,side:T.DoubleSide}));
 const n=540,confetti=new InstancedMesh(new T.PlaneGeometry(.057,.115),new T.MeshBasicMaterial({side:T.DoubleSide}),n);
 const tmp=new T.Group(),palette=[0x0aeafa,0xff2850,0xffdf50,0xffffff,0x629bff,0xff6ebc].map(x=>new T.Color(x));
 const parts=Array.from({length:n},(_,i)=>{
  confetti.setColorAt(i,palette[i%6]);
  return [(i%2?1:-1),Math.random()*2.9,6+Math.random()*4,Math.random()-.5,Math.random()*.28+(i<300?0:i<450?.96:2.3)]
 });
 confetti.frustumCulled=false;
 root.add(cup,confetti);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'white');grad.addColorStop(.23,'#ffffff77');grad.addColorStop(1,'#fff0');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const glow=new T.CanvasTexture(c),lamps=[];
 for(let i=0;i<7;i++){
  const lamp=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glow,color:i===6?0xffeea0:i%2?0xff1641:0x3fe7ff,transparent:true,depthWrite:false,blending:2}));
  lamps.push(lamp);root.add(lamp)
 }
 const pose={win:true,mix:0,lift:0},cam0=new T.Vector3(),q0=tmp.quaternion.clone();
 let first=true;
 return {pose,tick(t){
  const age=(t-now)/1000;
  pose.mix=glide(age/.45);pose.lift=glide((age-.35)/.66)+.028*Math.sin(3.8*age)
 },draw(cam,r,t,lastRaceLens){
  const a=(t-now)/1000;
  if(first){cam0.copy(lastRaceLens.position);q0.copy(lastRaceLens.quaternion);first=false}
  const u=glide(a/1.15),pan=.36*Math.sin(a*.68-.62),dist=(cam.aspect<.86?4.6:4.25)*.5317/Math.tan(cam.fov*Math.PI/360);
  cam.position.set(r.x-dist*Math.cos(pan),r.y+1.45+.24*Math.cos(a*.58),r.z+dist*Math.sin(pan));
  cam.lookAt(r.x,r.y+1.02,r.z-.12);cam.position.lerp(cam0,1-u);cam.quaternion.slerp(q0,1-u);cam.updateMatrixWorld();
  player.model.grip(cup.position);cup.rotation.y=-Math.PI/2-pan;cup.scale.setScalar(pose.mix*.84);
  confetti.position.set(r.x,r.y,r.z);confetti.visible=a<5.1;
  if(confetti.visible){
   parts.forEach(([s,v,h,w,delay],i)=>{
    const k=a-delay,y=.47+k*(h-5.06*k);
    tmp.scale.setScalar(k<0||y<0?0:1);
    tmp.position.set(w*3.9*k+.2,y,s*(1.98-v*k)+.22*Math.sin(7*k+i));
    tmp.rotation.set(i+5*k,k*9+i*.1,i+k*4);
    tmp.updateMatrix();confetti.setMatrixAt(i,tmp.matrix)
   });confetti.instanceMatrix.needsUpdate=true
  }
  lamps.forEach((l,i)=>{
   l.quaternion.copy(cam.quaternion);
   if(i===6){l.position.copy(cup.position);l.position.y+=.26;l.scale.setScalar(.76);l.material.opacity=.34+.18*Math.sin(6*a);return}
   l.position.set(r.x+.72,r.y+1.23,r.z+(i%2?1:-1)*(1.28+.13*i));
   l.rotateZ((i%2?1:-1)*(.4+.32*Math.sin(a*2+i)));
   l.scale.set(.52,6.85,1);l.material.opacity=(.6+.27*Math.sin(5*a+i))*pose.mix
  })
 },dispose(){
  scene.remove(root);glow.dispose();for(const m of root.children){m.geometry.dispose();m.material.dispose();m.dispose?.()}
 }}
}
