import {T,V,group,mesh,bake,canvas,beam,panel,contour,sweep,iron,brass,cream,cos,sin,PI} from './craft.js';
import {cap,r,level} from './greens.js';
import {sample} from './shot.js';
export function golfball(parent,color='#fffefa'){
 let m=group(parent),map=canvas(768,384,(g,w,h)=>{
  g.fillStyle='white';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
   let y=(i+.5)*h/16,n=Math.round(32*sin((i+.5)*PI/16));
   for(let j=0;j<n;j++){
    g.save();g.translate((j+(i%2)/2)*w/n,y);g.scale(32/n,1);
    let t=g.createRadialGradient(0,0,1,0,0,10.5);t.addColorStop(0,'#222');t.addColorStop(.88,'#777');t.addColorStop(1,'#fff');g.fillStyle=t;g.fillRect(-11,-11,22,22);g.restore()
   }
  }
 });map.colorSpace='';
 const b=mesh(m,dimpleMesh(),new T.MeshStandardMaterial({color,roughness:.37,bumpScale:.00047,bumpMap:map}));
 const shade=mesh(m,new T.CircleGeometry(.026,32),new T.MeshBasicMaterial({color:0x152b16,opacity:.48,transparent:true,depthWrite:false}),0,-r+.0012,0);shade.rotation.x=-PI/2;
 m.userData.roll=(dx,dz,air)=>{b.rotation.x=dz/r;b.rotation.z=-dx/r;shade.visible=!air};return m
}
export function putter(p){
 const k=group(p);k.name='Pier milled blade';
 const silver='#c5d5db:metal',steel='#798d93:metal';
 panel(k,steel,-.019,.017,0,.037,.029,.117,.006);
 for(let s of [-1,1])panel(k,silver,-.029,.017,s*.045,.034,.031,.031,.005);
 panel(k,silver,-.004,.018,0,.008,.028,.118,.002);panel(k,iron,-.0003,.018,0,.001,.022,.09,.0004);
 for(let i=-5;i<=5;i++)panel(k,steel,.00031,.018+.00163*i,0,.00015,.00024,.089,.00007);
 panel(k,cream,-.02,.0317,0,.025,.0007,.0026,.00025);
 sweep(k,silver,[[-.027,.026,-.041],[-.027,.057,-.046],[-.005,.069,-.047],[-.005,.108,-.058]],.006,10);
 beam(k,silver,[-.005,.105,-.057],[-.005,.913,-.251],.004,.0067,16);
 beam(k,iron,[-.005,.646,-.187],[-.005,.92,-.252],.012,.016,18);
 for(let i=0;i<=36;i++){const a=.647+.0074*i,b=-.187-(a-.647)*.24;beam(k,i<2||i>34?brass:'#34444d',[-.005,a,b],[-.005,a+.0015,b-.00036],.0126+i*.0001,.0126+i*.0001,12)}
 return bake(k)
}
const axisX=V(1,0,0),axisZ=V(0,0,1),Q=()=>new T.Quaternion();
function turn(b,child,d){
 const v=b.getWorldQuaternion(Q()),a=child.position.clone().applyQuaternion(v).normalize(),adj=Q().setFromUnitVectors(a,d.normalize());
 b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(adj).multiply(v));b.updateWorldMatrix(false,true)
}
export function grip(actor,side,target,dir,up){
 const bone=actor.bones,name=side+'Hand',hand=bone[name],arm=bone[side+'Arm'],fore=bone[side+'ForeArm'],sign=side==='Left'?1:-1;
 const basis=(a,b)=>{let y=a.clone().normalize(),x=y.clone().cross(b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))};
 let local=basis(bone[name+'Middle1'].position,bone[name+'Index1'].position.clone().sub(bone[name+'Pinky1'].position));
 let goal=basis(dir,up).multiply(local.invert());
 const wrist=target.clone().sub(V(-sign*.025,.098,-.023).multiplyScalar(actor.height/1.8).applyQuaternion(goal));
 const a=arm.getWorldPosition(V()),k=fore.getWorldPosition(V()).distanceTo(a),l=hand.getWorldPosition(V()).distanceTo(fore.getWorldPosition(V())),v=wrist.sub(a),d=cap(v.length(),.08,k+l-.0004),z=v.normalize();
 let pole=V(sign*.83,-.42,-.69).applyQuaternion(actor.group.getWorldQuaternion(Q()));pole.addScaledVector(z,-pole.dot(z)).normalize();
 let along=(k*k+d*d-l*l)/(2*d),off=pole.multiplyScalar(Math.sqrt(Math.max(0,k*k-along*along))).addScaledVector(z,along);
 const down=z.multiplyScalar(d).sub(off);turn(arm,fore,off);turn(fore,hand,down);
 hand.quaternion.copy(fore.getWorldQuaternion(Q()).invert().multiply(goal));
 for(let n of ['Index','Middle','Ring','Pinky','Thumb'])for(let i=1;i<=3;i++){
  let b=bone[name+n+i];if(!b)continue;
  b.quaternion.multiply(Q().setFromAxisAngle(axisX,(n==='Thumb'?[0,-.18,-.43,-.39]:[0,-.72,-1.11,-.68])[i]))
 }
 hand.updateWorldMatrix(true,true)
}
export async function newActor(look={},signal){
 const {createAvatar}=await import('../avatars/actor.js');
 const a=await createAvatar({...look,island70:{body:'male',hair:2,facial:'stubble',...look.island70}},signal,{pause124:()=>new Promise(r=>setTimeout(r,0))});
 for(let i=0;i<8;i++)a.update(.033,0,0,null);
 return a
}
export function address(parent,actor){
 const base=group(parent),A=actor.group,b=actor.bones,scale=actor.height/1.8;
 base.add(A);A.position.set(0,0,-.555*scale);A.rotation.set(0,0,0);
 const pivot=group(base,-r,1.19*scale,0),club=putter(pivot);club.scale.setScalar(scale);club.position.y=-1.19*scale+.001;
 const restore=Object.values(b).filter(o=>o?.isBone).map(o=>[o,o.quaternion.clone(),o.position.clone()]);
 function pose(rad=0){
  for(let [o,q,p] of restore){o.quaternion.copy(q);o.position.copy(p)}
  pivot.rotation.z=rad;
  base.updateWorldMatrix(true,true);
  const bend=(bone,amount,axis=axisX)=>{
   const orig=bone.getWorldQuaternion(Q());
   const q=Q().setFromAxisAngle(axis.clone().applyQuaternion(A.getWorldQuaternion(Q())),amount);
   bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q).multiply(orig));bone.updateWorldMatrix(true,true)
  };
  bend(b.Spine02,.42);bend(b.Spine01,.17);bend(b.Spine,.08);bend(b.neck,.38);bend(b.Spine,rad*.48,axisZ);
  for(let side of ['Left','Right']){
   let s=side==='Left'?1:-1;
   bend(b[side+'UpLeg'],.136);bend(b[side+'UpLeg'],s*.095,axisZ);
   bend(b[side+'Leg'],-.265);bend(b[side+'Foot'],.129);
   const gripY=s>0?.852:.764;
   grip(actor,side,club.localToWorld(V(-.005,gripY,-.187-.24*(gripY-.647))),V(-s*.51,-.21,.79).transformDirection(club.matrixWorld),V(0,1,-.24).transformDirection(club.matrixWorld))
  }
  A.updateWorldMatrix(true,true)
 }
 function place(h,pos,angle){
  const [x,y,z]=h.pos(...pos,h.floor(...pos)+.009);
  base.position.set(x,y,z);base.rotation.y=-(h.a+angle);pose(0)
 }
 return {base,pose,place,club,actor}
}
export function swing(t,power){
 const q=power/100,b=.073+.44*q,n=.37+.24*q;
 if(t< -n-.24)return 0;
 const smooth=t=>t*t*(3-2*t);
 if(t<-.24)return -b*smooth(cap((t+n+.24)/n));
 if(t<0)return -b*(1-((t+.24)/.24)**1.95);
 if(t<.24)return b*(1-(1-t/.24)**2)*.94;
 return b*.94*(1-smooth(cap((t-.24)/.63)))
}
export function ballAt(ball,h,p){
 const [,x,y,z]=p;
 ball.position.set(...h.pos(x,z,y+.009));ball.userData.roll(x,z,y-h.floor(x,z)>r+.014)
}
export function handover(actor,clerk,putter,t){
 const board=putter.parent,u=cap((t-.08)/.68),v=u*u*(3-2*u)
 const retreat=cap((t-.58)/.42),b=retreat*retreat*(3-2*retreat)
 const extension=cap((t-.43)/.19)
 const target=V(.005+.12*b,1.326+.093*sin(v*PI)-.367*b,15.153+.523*v+1.114*b)
 putter.rotation.set(-1.32*(1-b),0,0)
 const handoff=V(-.005,.795,-.222)
 putter.position.copy(target).sub(handoff.clone().applyQuaternion(putter.quaternion))
 putter.updateWorldMatrix(true,true)
 const tilt=V(0,1,-.24).transformDirection(putter.matrixWorld)
 for(let [player,receiving] of [[actor,true],[clerk,false]]){
  const R=player.group.getWorldQuaternion(Q()),g=player.group.localToWorld(V(-.247,1.016,.24))
  const reach=receiving?cap((t-.08)/.35):1-extension
  const dest=putter.localToWorld(handoff.clone().add(V(0,receiving?-.052:.051,receiving?.0125:-.0125)))
  grip(player,'Right',g.lerp(dest,reach),V(.28,-.14,.82).applyQuaternion(R),tilt)
 }
}
function dimpleMesh(){
 const g=new T.SphereGeometry(r,144,72),v=g.attributes.position;
 for(let i=0;i<v.count;i++){
  let a=V().fromBufferAttribute(v,i),t=Math.acos(cap(a.y/r,-1,1))/PI*16,b=Math.floor(t),n=Math.round(32*sin((b+.5)*PI/16)),u=Math.atan2(a.z,a.x)*n/(2*PI)-(b%2)/2,d=Math.hypot(t-b-.5,u-Math.round(u));
  a.multiplyScalar(1-.0092*Math.max(0,1-(d/.423)**2));v.setXYZ(i,a.x,a.y,a.z)
 }
 g.computeVertexNormals();return g
}
