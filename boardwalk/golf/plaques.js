// Scale the map from the actual rail outlines and register both ends to ball coordinates.
import {T,group,surface,canvas,tau,PI,sin,cos,rng} from './craft.js'
// A plan looking down on the play surface. From the tee, the player's
// right hand (+z) is the lower edge when the line of play runs to the right.
function drawPlan(g,h){
 const {ring,apron,start,end,line,width,run,heel,ramps,loop}=h
 const outline=[[-apron,start[1]-h.toe],...ring,[-apron,start[1]+h.toe]]
 const Z=outline.map(p=>p[1]),lo=Math.min(...Z),hi=Math.max(...Z)
 const profile=ramps.length>0||!!loop
 const k=Math.min(844/(run+heel+apron),(profile?264:316)/(hi-lo))
 const X=x=>512+(x-(run+heel-apron)/2)*k
 const Y=z=>(profile?414:440)+(z-(lo+hi)/2)*k
 const point=([x,z])=>[X(x),Y(z)]
 const between=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n))
 const path=(pts,close=false)=>{
  g.beginPath()
  for(let i=0;i<pts.length;i++){
   const [x,y]=pts[i]
   if(i)g.lineTo(x,y);else g.moveTo(x,y)
  }
  if(close)g.closePath()
 }
 const fill=color=>{g.fillStyle=color;g.fill()}
 const ink=(color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 const stroke=(pts,color,w)=>{path(pts);ink(color,w)}
 const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau)}
 const wash=(x,y,u,v,c,d)=>{
  const grad=g.createLinearGradient(x,y,u,v);grad.addColorStop(0,c);grad.addColorStop(1,d);return grad
 }
 const dark='#271c14',brass='#ecb35d',light='#fff0be'
 const plan=outline.map(point),left=X(-apron),right=X(run+heel)
 g.save()
 g.lineJoin='round'
 g.lineCap='round'
 path(plan.map(([x,y])=>[x,y+6]),true);ink('#210f0994',28)
 path(plan,true);ink(dark,28);ink(brass,17);ink(light,10)
 fill(wash(0,Y(lo),0,Y(hi),'#378661','#17543c'))
 g.save();g.clip()
 // Cut every change of material at the same local cross-section as the mesh.
 const paint={wood:'#935a31',stone:'#737d76',rough:'#133d2a',sand:'#e6bb77'}
 for(const [name,a,b,u,v] of h.patches){
  if(!paint[name])continue
  const edge=(s,t,w)=>between(s,t,44,x=>[X(x),Y(line(x)+width(x)*w)])
  path(edge(a,b,u).concat(edge(b,a,v)),true);fill(paint[name]);ink('#faf4c582',2.5)
  if(name==='wood'){
   g.save();g.clip()
   for(let x=X(a)+7;x<X(b);x+=15){
    stroke([[x,250],[x,637]],'#4d2e1e',3)
    stroke([[x+3,250],[x+3,637]],'#cc8f4e',2)
   }
   g.restore()
  }
 }
 // Trace boundaries from the actual rule instead of approximating a curved
 // waterline or relying on a separate list of lake/volcano positions.
 if(h.hazard){
  const lava=h.id===13
  g.save();g.beginPath()
  for(let i=Math.floor(left);i<=right;i++){
   const x=(i-X(0))/k
   let y0=null
   for(let j=Math.floor(Y(lo));j<=Y(hi)+2;j++){
    const inside=j<=Y(hi)+1&&h.hazard(x,(j-Y(0))/k)
    if(inside&&y0===null)y0=j
    if(!inside&&y0!==null){g.rect(i,y0,1,j-y0);y0=null}
   }
  }
  g.clip()
  g.fillStyle=wash(0,Y(lo),0,Y(hi),lava?'#c03c21':'#197db2',lava?'#ff9539':'#27cbc7')
  g.fillRect(0,0,1024,768)
  for(let y=249;y<634;y+=14){
   stroke(between(80,944,148,x=>[x,y+2.25*sin(x*.123+y*.18)]),lava?'#ffdc75':'#b9f6efb5',3)
  }
  g.restore()
 }
 // A restrained highlight on each incline is paired with its side elevation.
 for(const [a,b,rise] of ramps){
  const up=rise>0
  g.fillStyle=wash(X(a),0,X(b),0,...(up?['#04181066','#ffe79744']:['#ffe79744','#04181066']))
  g.fillRect(X(a),212,X(b)-X(a),396)
 }
 if(h.shell){
  const [a,z,b,Z]=h.shell.opening
  g.fillStyle='#213634aa'
  g.fillRect(X(a),Y(z),X(b)-X(a),Y(Z)-Y(z))
  g.setLineDash([7,7])
  for(const x of [a,b])stroke([[X(x),Y(z)],[X(x),Y(Z)]],'#f0dcc2',3)
  g.setLineDash([])
 }
 if(h.rotor){
  const {x,z,R}=h.rotor
  stroke([[X(x),Y(z-R)],[X(x),Y(z+R)]],dark,17)
  g.setLineDash([9,8])
  stroke([[X(x),Y(z-R)],[X(x),Y(z+R)]],'#f4b752',9)
  g.setLineDash([])
  circle(X(x),Y(z),10);fill('#80421c');ink(light,4)
 }
 if(h.id===17){
  const a=h.offset+h.hull.x
  path(between(0,tau,72,t=>[X(a+1.54*cos(t)),Y(h.hull.z+(.59-.138*cos(t))*sin(t))]),true)
  fill('#824927');ink('#d18c48',5)
 }
 if(h.id===18){
  const [x,z]=point([h.offset+8.17,.144])
  g.beginPath();g.roundRect(x-k*.357,z-k*.56,k*.714,k*1.12,4);fill('#633214');ink(brass,4)
  g.beginPath();g.roundRect(x-k*.23,z-k*.435,k*.46,k*.87,4);fill('#ffc961')
 }
 g.restore()
 path(plan,true);ink('#47291b',3.2)
 // Leave the entrance open. The short shoulders stop where the real rails do.
 path(ring.map(point));ink('#7c4d24',9);ink(light,4)
 const buffer=(pts,w,mark)=>{
  path(pts);ink(dark,w+6);ink(mark,w);ink(light,2.6)
 }
 if(h.id===10){
  const last=h.walls.at(-1)
  buffer([...h.walls.map(point),[X(last[2]),Y(last[3])]],10,'#db7757')
 }else if(h.shell){
  for(const outline of h.shell.outlines){
   path(outline.map(point),true);fill('#74614c');ink(dark,9);ink(brass,5);ink(light,1.5)
  }
 }else for(const [a,b,c,d,m] of h.walls||[]){
  buffer([[X(a),Y(b)],[X(c),Y(d)]],10,m==='wood'?'#d98a45':m==='brick'?'#db7757':brass)
 }
 for(const [x,z,r,m] of h.posts||[]){
  const a=X(x),b=Y(z),w=r*k
  circle(a,b+3,w);fill('#261d157a');ink(dark,6)
  circle(a,b,w);fill(wash(a-w,b-w,a+w,b+w,m==='stone'?'#dccaa2':'#edaa62',m==='stone'?'#776749':'#743a1b'));ink(light,4)
  circle(a,b,w*.58);ink('#513323',3.6)
 }
 if(loop){
  const {x,R,half,neck,wings,center}=loop
  for(const {path:wall,z} of wings)buffer([[X(x),Y(z)],...wall.map(point)],7,brass)
  // Project all three axes of the helical track. The two offset throats
  // remain separate, and the upper half of the track crosses over the lower.
  const arc=q=>[X(x+R*sin(q)),Y(center(q))]
  for(const s of [-1,1]){
   const a=s===-1?0:tau,b=s===-1?PI/2:PI*1.5
   stroke([[X(x+s*neck),Y(center(a))],...between(a,b,48,arc)],'#159c85',k*(2*half-.12))
  }
  const crest=between(PI/2,PI*1.5,88,arc)
  path(crest);ink('#092d24',k*(2*half+.06));ink('#efc47f',k*2*half);ink('#098a70',k*(2*half-.12))
 }
 // The rubber tee and flag base register to the ball and the cup centres.
 const [u,v]=point(start),[x,y]=point(end)
 g.beginPath();g.roundRect(u-.24*k,v-.32*k,.48*k,.64*k,5)
 fill('#10392f');ink('#72ffe1',6)
 circle(u,v,7.8);fill('#fffbdf')
 stroke([[x,y],[x,y-61]],dark,9)
 stroke([[x,y],[x,y-61]],light,4.7)
 g.beginPath();g.moveTo(x,y-61);g.bezierCurveTo(x+14,y-69,x+20,y-52,x+38,y-59)
 g.lineTo(x+38,y-35);g.bezierCurveTo(x+20,y-27,x+14,y-45,x,y-37);g.closePath()
 fill('#e9472e');ink('#ffebbe',3)
 circle(x,y,11.5);fill('#0d1918');ink(light,5.5)
 if(profile){
  const base=680
  const trace=loop?[[left,base],...between(0,tau,90,t=>[X(loop.x+loop.R*sin(t)),base-k*loop.R*(1-cos(t))]),[right,base]]:
   between(-apron,run+heel,192,x=>[X(x),base-158*h.floor(x)])
  if(!loop){path([...trace,[right,base]],true);fill('#225448')}
  path(trace);ink(dark,14);ink('#efc478',7)
  for(const [x,y] of [trace[0],trace.at(-1)]){circle(x,y,7.5);fill(light)}
 }
 g.restore()
}
export function chart(h){
 const random=rng(314+h.id)
 return canvas(1024,768,(g,W,H)=>{
  const wood=g.createLinearGradient(0,0,0,H)
  for(const [u,c] of [[0,'#875839'],[.41,'#60351e'],[.75,'#623620'],[1,'#462315']])wood.addColorStop(u,c)
  g.fillStyle=wood;g.fillRect(0,0,W,H)
  for(let i=0;i<1900;i++){
   let y=H*random(),x=1e3*random()-128,f=18*cos(y*.019)
   g.strokeStyle=i%4?'#2c130f3a':'#d2935c3d';g.lineWidth=random()*2.7
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+60,y+f,x+231,y+f,x+370,y);g.stroke()
  }
  g.lineJoin='round'
  for(let n of [26,43]){g.strokeStyle=n===26?'#291c16':'#cf9a56';g.lineWidth=n===26?11:4;g.beginPath();g.roundRect(n,n,W-2*n,H-2*n,42);g.stroke()}
  const lettering=(txt,font,x,y,w)=>{
   g.font=font;g.textAlign='center';g.textBaseline='middle'
   for(const [j,clr] of [[4,'#c5834b'],[-4,'#29180f'],[0,'#ffdf98']]){g.fillStyle=clr;g.fillText(txt,x,y+j,w)}
  }
  const serif=' "Playfair Display",Georgia,serif'
  lettering(String(h.id),'bold 166px'+serif,170,153,183)
  lettering(h.name,'bold 81px'+serif,610,126,664)
  lettering('P A R   '+h.par,'bold 41px sans-serif',605,213,354)
  for(const s of [-1,1]){
   g.fillStyle='#e6af66'
   g.beginPath();g.moveTo(605+s*125,213);g.lineTo(605+s*145,210);g.lineTo(605+s*278,213);g.lineTo(605+s*145,216);g.closePath();g.fill()
  }
  drawPlan(g,h)
  if(!h.loop&&!h.ramps.length)lettering('SHIPWRECK   SHORES','bold 34px'+serif,512,669,760)
 })
}
export function plaque(parent,h){
 const p=group(parent),face=chart(h),brass=new T.MeshStandardMaterial({color:0xb78148,metalness:.53,roughness:.37,side:T.DoubleSide})
 const m=new T.MeshStandardMaterial({map:face,bumpMap:face,bumpScale:.0012,emissiveMap:face,emissive:0xf8d39b,emissiveIntensity:.32,roughness:.68,side:T.DoubleSide})
 // Continuously bevel the timber and the bronze outer rim from the same rounded profile.
 const profile=(u,v,z)=>[u*.47,v*.3525,z,(u+1)/2,(v+1)/2]
 const rim=(a)=>{const x=cos(a),y=sin(a),k=(x**12+y**12)**(-1/12);return [x*k,y*k]}
 for(const s of [1,-1]){
  surface(p,m,88,3,(u,v)=>{const [x,y]=rim(tau*u);let xyz=profile(v*x,v*y,.042*s);xyz[0]*=s;return xyz})
  surface(p,brass,88,4,(u,v,i,j)=>{const [x,y]=rim(tau*u),k=[1,1.009,1.019,1.021,1.021][j];return profile(x*k,y*k,s*[.042,.041,.038,.033,0][j])})
 }
 return p
}
