import {cameraTop} from './terrain143.js'
import {T,group,mesh,V,PI,cos,sin} from './craft.js'
import {level} from './holes.js'
import {sample} from './shot.js'
import {address,ballAt,swing,golfball,newActor} from './golfer.js'
import {r,cap} from './greens.js'

// Project a narrow dashed stripe onto the green. A mesh keeps it readable
// where WebGL implements line width as one physical pixel.
function guideline(aim){
 const n=28,geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(n*12),3),indices=[]
 for(let i=0;i<4*n;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3)
 geo.setIndex(indices);geo.setAttribute('position',points)
 const mark=mesh(aim,geo,new T.MeshBasicMaterial({color:0xfff4cc,side:T.DoubleSide}))
 mark.frustumCulled=mark.castShadow=mark.receiveShadow=false
 let old=''
 return (h,from,a)=>{
  const id=h.id+'/'+from[0]+'/'+from[1]+'/'+a
  if(old===id)return
  old=id
  const dx=cos(a),dz=sin(a)
  let count=0,limit=Infinity
  if(h.bounds){
   // Do not project through the timber or under the rising channel.
   const gate=h.loop?(h.loop.x-from[0])/dx:-1
   if(gate>=0)limit=gate
   for(let i=0;i<h.bounds.length;i++){
    const b=h.bounds[i],det=dx*b.dz-dz*b.dx
    if(Math.abs(det)<1e-9)continue
    const x=b.ax-from[0],z=b.az-from[1]
    const run=(x*b.dz-z*b.dx)/det,side=(x*dz-z*dx)/det
    if(run>=0&&side>=0&&side<=1)limit=Math.min(limit,run-r)
   }
  }
  for(const [x,z,radius] of h.posts||[]){
   const u=x-from[0],v=z-from[1],distance=u*dx+v*dz,cross=dz*u-dx*v
   if(distance>=0&&Math.abs(cross)<radius+r)limit=Math.min(limit,distance-Math.sqrt((radius+r)**2-cross**2))
  }
  for(let j=0;j<n;j++){
   const u=.062+j*.119,end=u+.075
   const x=from[0]+dx*end,z=from[1]+dz*end
   if(end>limit||!h.enclose(x,z)||Math.hypot(x-h.end[0],z-h.end[1])<.087)break
   for(let i=0;i<4;i++){
    const t=i<2?u:end,l=i%2?.012:-.012
    const px=from[0]+dx*t-l*dz,pz=from[1]+dz*t+l*dx
    points.setXYZ(4*j+i,...h.pos(px,pz,h.floor(px,pz)+.017))
   }
   count+=6
  }
  geo.setDrawRange(0,count);points.needsUpdate=true
 }
}
// Open a small, feathered sightline only through scenery actually between
// the lens and the ball. Allows a stable view through loops, bridges and
// covered passages without teleporting the camera to the inside of a prop.
function sightline(root){
 const focus={value:V()},radius={value:0},seen=new Set()
 root.traverse(obj=>{
  const m=obj.material
  if(!m||m.userData?.golfEquipment||m.userData?.paving144||seen.has(m)||!(m.isMeshBasicMaterial||m.isMeshStandardMaterial))return
  seen.add(m)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-putt-window144'
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.pin144=focus;shader.uniforms.view144=radius
   const pre='uniform vec3 pin144; uniform float view144; varying vec3 ray144; varying vec3 to144;\n'
   shader.vertexShader=pre+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    ray144=mvPosition.xyz;
    to144=(viewMatrix*vec4(pin144,1.)).xyz;`)
   shader.fragmentShader=pre+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(view144>0.0){
     float d2=max(.001,dot(to144,to144));
     float u=dot(ray144,to144)/d2;
     if(u>0.0 && u<1.0-.013*inversesqrt(d2) && dot(ray144-to144,viewMatrix[1].xyz)>0.0){
      float aperture=view144*min(1.0,.13+u);
      vec3 offset=ray144-u*to144;
      float width2=dot(offset,offset);
      if(width2<aperture*aperture){
       float edge=smoothstep(.50,1.,width2/(aperture*aperture));
       float pattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
       if(edge<=pattern)discard;
      }
     }
    }`)
  }
  m.needsUpdate=true
 })
 return {focus:focus.value,radius}
}
export function view(root,actor,signal){
 const aperture=sightline(root)
 const local=address(root,actor),ball=golfball(root),aim=group(root),guide=guideline(aim)
 // The local rig never stands in for someone else's outfit. Re-use each
 // connected player's fetched look and bound the number of extra skeletons.
 const peers=new Map()
 let player=local,disposed=false
 function remove(entry){
  if(!entry?.rig)return
  const {base,actor}=entry.rig
  base.removeFromParent()
  actor.dispose()
 }
 function shooter(own,peer){
  if(own)return local
  if(!peer?.rec)return null
  const rec=peer.rec,key=rec.serial||rec.avatar
  let v=peers.get(rec.id)
  if(v?.key!==key||!v){
   remove(v)
   v={key};peers.set(rec.id,v)
   for(const [id,entry] of peers)if(peers.size>2&&id!==rec.id){remove(entry);peers.delete(id)}
  }
  if(!v.pending&&!v.rig&&!(performance.now()<v.retry)){
   v.pending=true
   const look=rec.serial?JSON.parse(rec.serial):{...rec.avatar,wear:rec.wear}
   newActor(look,signal).then(next=>{
    if(disposed||signal?.aborted||peers.get(rec.id)!==v){next.dispose();return}
    v.rig=address(root,next);v.rig.base.visible=false
   }).catch(()=>{v.retry=performance.now()+2500}).finally(()=>v.pending=false)
  }
  peer.posed=!!v.rig
  return v.rig
 }
 const pin=mesh(aim,new T.TorusGeometry(.066,.004,6,32),new T.MeshBasicMaterial({color:0xffeb95,side:T.DoubleSide}))
 pin.rotation.x=-PI/2
 let bearing=0,rise=0,lastHole=null,prevT=-1,previousShot
 const probe=V(),boom=V(),lens=V(),smoothEye=V(),smoothTarget=V()
 function frame(h,from,angle,power,shot,t,dt=.016,aspect=1.6,pitch=0,own=true,peer){
  const course=h.a+angle,portrait=cap((.94-aspect)/.46)
  const rig=shooter(own,peer)
  if(rig!==player)player.base.visible=false
  player=rig||local
  if(rig)player.place(h,from,angle,swing(t,power))
  const p=t<=0||!shot?[0,from[0],h.floor(...from)+r,from[1]]:sample(shot.frames,t)
  ballAt(ball,h,p,shot?.frames);aim.visible=t<-.01
  if(aim.visible)guide(h,from,angle)
  pin.position.set(...h.pos(...h.end,h.floor(...h.end)+.022))
  const blend=shot?T.MathUtils.smootherstep(t,0,.72):0
  const discontinuity=h!==lastHole||t<prevT||previousShot!==shot&&t>0
  if(discontinuity){rise=0;bearing=course}
  lastHole=h;prevT=t;previousShot=shot
  // A rolling ball reverses its horizontal velocity twice during a
  // vertical loop. Avoid steering the camera through two hairpin turns.
  let gateView=0,trip=null
  if(h.loop&&shot&&t>0)for(const run of shot.passages||[]){
   const enter=T.MathUtils.smootherstep(t,Math.max(0,run.begin-.65),Math.max(.51,run.begin+.075))
   const leave=1-T.MathUtils.smootherstep(t,run.end-.065,run.end+.67)
   if(enter*leave>gateView){gateView=enter*leave;trip=run}
  }
  if(!blend)bearing=course
  else if(trip&&t>=trip.begin-.06&&t<=trip.end){
   bearing=h.a+((trip.clear?trip.side>0:trip.side<0)&&gateView>.99?PI:(trip.side>0?PI:0))
  }
  else{
   const a=sample(shot.frames,t-.12),b=sample(shot.frames,t+.115),dx=b[1]-a[1],dz=b[3]-a[3]
   if(Math.hypot(dx,dz)>.007&&!(h.loop&&shot.holed&&t>shot.duration-1.01)){
    const change=h.a+Math.atan2(dz,dx)-bearing
    const d=Math.atan2(sin(change),cos(change))
    // Steer on the shortest arc even for a near-180 degree bank.
    bearing+=cap(d*(1-Math.exp(-dt*6)),-dt*3.6,dt*3.6)
   }
  }
  const dir=V(cos(bearing),0,sin(bearing))
  const anchor=ball.position.clone()
  const floor=h.tier+level+(h.enclose(p[1],p[3])?h.floor(p[1],p[3]):0)
  anchor.y=Math.max(floor+.048,anchor.y)
  const back=(3.36+.53*portrait)*(1-blend)+2.55*blend
  const up=(.69+.105*portrait+cap(pitch,-1,1)*(pitch<0?.28:.78))*(1-blend)+2.84*blend
  const ahead=(1.31-.34*portrait)*(1-blend)+.36*blend
  const eye=V(),target=anchor.clone().addScaledVector(dir,ahead)
  target.y+=.235*(1-blend)
  player.base.visible=!!rig
  // Keep a fixed horizontal trailing distance. Look slightly ahead along
  // the recorded shot to ease up before reaching a canopy, then settle.
  eye.copy(anchor).addScaledVector(dir,-back)
  eye.y=anchor.y+up
  // A golfer's head is almost directly over the ball. Ease around the
  // open side of the stance as the tracking camera overtakes the player.
  // Measure the ball's advance so a slow putt gets the same clearance.
  if(shot&&t>0){
   const x=p[1]-from[0],z=p[3]-from[1]
   const run=x*cos(angle)+z*sin(angle),across=z*cos(angle)-x*sin(angle)
   const step=T.MathUtils.smootherstep
   const sweep=.61*step(run,.12,1.31)*(1-step(run,2.75,4.24))*
    (1-step(Math.abs(across),.36,1.4))*cap(cos(bearing-course))
   eye.x-=sin(course)*sweep;eye.z+=cos(course)*sweep
  }
  if(trip){
   const k=gateView,g=h.loop
   const sideView=V(...h.pos(g.x+trip.side*.69,-2.46-1.13*portrait,1.58))
   const delta=p[1]-g.x,pan=delta-cap(delta,-.46,.46)
   // Follow the exit runway as soon as the ball leaves the circle, so
   // even a full-power shot cannot outrun the narrow portrait frame.
   const look=V(...h.pos(g.x+pan,0,.565))
   sideView.addScaledVector(V(cos(h.a),0,sin(h.a)),pan)
   eye.lerp(sideView,k);target.lerp(look,k)
  }
  const top=pt=>{
   probe.copy(pt).applyMatrix4(root.matrixWorld)
   return cameraTop(probe.x,probe.z)
  }
  // Dampen the moving camera boom, leaving the focus on the actual ball.
  // A hard bank can flip velocity in a single physics step.
  if(!blend||discontinuity){
   smoothEye.copy(eye);smoothTarget.copy(target)
  }else{
   smoothEye.lerp(eye,1-Math.exp(-dt*14));smoothTarget.lerp(target,1-Math.exp(-dt*24))
   boom.copy(smoothEye).sub(eye)
   eye.addScaledVector(boom,Math.min(1,.54/Math.max(.001,boom.length()))*blend)
   lens.copy(smoothTarget).sub(target)
   target.addScaledVector(lens,Math.min(1,.25/Math.max(.001,lens.length()))*blend)
  }
  const lift=Math.max(0,top(eye)-eye.y)
  let anticipate=lift
  if(shot&&t>=0){
   for(const sec of [.09,.18,.27]){
    const q=sample(shot.frames,t+sec)
    const pos=V(...h.pos(q[1],q[3],q[2])).addScaledVector(dir,-back)
    anticipate=Math.max(anticipate,(top(pos)-eye.y)*(1-sec*1.25)*(1-gateView))
   }
  }
  rise=Math.max(lift,rise+(anticipate-rise)*(1-Math.exp(-dt*(rise>anticipate?3.9:15))))
  eye.y+=rise
  aperture.focus.copy(ball.position).applyMatrix4(root.matrixWorld)
  // Keep the cup intact during the drop.
  aperture.radius.value=p[2]<floor-h.tier-level+.006?0:(.215+.095*blend)*(1-.82*gateView)
  return [eye.toArray(),target.toArray(),52+12*portrait-blend*(7+5*portrait)+12*portrait*(1-blend)*cap((650-innerHeight)/80)]
 }
 return {frame,get player(){return player},ball,aim,
  show(yes){if(!yes)aperture.radius.value=0;player.base.visible=ball.visible=aim.visible=yes},
  dispose(){disposed=true;for(const v of peers.values())remove(v);peers.clear()}
 }
}
