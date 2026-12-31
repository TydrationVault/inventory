// Collar-length brushed waves. An optional fitted extension to the original crown.
// Vertex coordinates are in male bind space. Loose ends have three local modes.
const sat=x=>Math.max(0,Math.min(1,x)),tau=2*Math.PI;
function fibres(T,random){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(512,512);
 const strands=Array.from({length:512},(_,k)=>.76+.45*random()+.13*Math.sin(k*.48)+.095*Math.sin(k*.191)+.058*Math.cos(k*1.72));
 for(let y=0;y<512;y++){
  const t=y/511;
  for(let x=0;x<512;x++){
   const k=4*(y*512+x),u=x/512;
   const shift=3*Math.sin(9*t+12*u)+2*Math.cos(11*t+5*u)+1.6*Math.sin(t*4+25*u);
   const l=(strands[(x+Math.round(shift))&511]+(random()-.5)*.34)*(.89+.145*Math.sin(12*t+29*u)+.055*Math.cos(18*t-10*u));
   pixels.data.set([75*l,48*l,33*l,255],k)
  }
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
let tile,users=0;
export function createFlow(T,head,bindHead,group,far=false,hood=false){
 let seed=295;
 function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 const V=(...p)=>new T.Vector3(...p),points=[],idx=[],uv=[],col=[],sway=[],lift=[],flow=[];
 const {sin,cos,abs,pow}=Math;
 function lock(knots,width,thickness,tint,phase,segments=15,sides=9){
  if(far){segments=5;sides=4}
  knots=knots.map(([a,r,y],i)=>{
    const side= Math.sign(a),temple=sat((149-abs(a))/63);
    const tuck=sat((1695-y)/85),end=sat((1605-y)/90);

    return [a+side*(temple*(5+tuck*16)+7*end+(i>2?1.2*cos(phase+i):0)),r-temple*(9+3*tuck)+end*5, y+(i?2.1:1)*sin(phase)+4*end+4*tuck*temple];
  });
  const curve=new T.CatmullRomCurve3(knots.map(([a,r,h])=>V(r*sin(a*.017453293)*.001,h*.001,r*cos(a*.017453293)*.001)),false,'catmullrom',.62);
  const start=points.length/3,base=rnd()*.52;
  for(let k=0;k<=segments;k++){
   const t=k/segments,p=curve.getPoint(t),along=curve.getTangent(t),out=V(p.x,0,p.z).normalize(),across=V().crossVectors(out,along).normalize();
   across.applyAxisAngle(along,.31*sin(phase+t*6)+.14*t);
   const up=V().crossVectors(along,across).normalize();
   const taper=(.70+.34*sin(Math.PI*t))*(1-.99*pow(t,3.05));
   const tip=pow(sat((1.702-p.y)*5.35),1.85)*(.95+.16*cos(phase));
   for(let j=0;j<=sides;j++){
    const f=j/sides,a=f*tau-Math.PI,w=sin(a),b=cos(a);
    const groove=1+.09*sin(5*a+phase+t*2.8)+.05*cos(3*a+phase);
    const pt=p.clone().addScaledVector(across,width*.001*w*taper).addScaledVector(up,thickness*.001*b*groove*taper);
    if(hood){
     // Comb the free ends up and out over the turned rear binding. This
     // extension is per wearer, so bare necklines keep their original cut.
     const t=sat((1.612-pt.y)/.106),n=sat((.011-pt.z)/.085);
     const fall=t*t*(3-2*t)*n*n*(3-2*n);
     pt.z-=.016*fall;pt.y+=.029*fall;pt.x*=1+.044*fall
    }
    points.push(...pt.toArray());uv.push(base+.62*f,1-t);
    const l=tint*(.72+.27*b+.09*sin(phase+3*a)+.075*cos(7*t+phase))*(.84+.17*sin(t*3.8));
    col.push(l,l,l);
    sway.push(.016*tip,.003*tip*sin(phase),.002*tip*cos(phase));
    lift.push(.003*tip*sin(phase),.018*tip,-.008*tip);
    flow.push(pt.x*.055*tip,.004*tip,-.020*tip);
    if(k<segments&&j<sides){
     const i=start+k*(sides+1)+j,m=i+sides+1;
     idx.push(i,m,i+1,i+1,m,m+1)
    }
   }
  }
 }
 // Underlayers, longer nape, lapped occipital waves and temple locks.
 for(const side of [-1,1]){
  for(let j=0;j<7;j++){
   const a=81+15.2*j+(side<0?3:0),z=(j/6),d=rnd(),w=6+5*d,h=1543-28*z-11*d;
   lock([[a,78+40*z,1720],[a+3,94+41*z,1670],[a+8,86+37*z,1622],[a+3,91+26*z,1585],[a+w,108+33*z,h+19],[a+18,118+43*z,h]].map(([a,r,h])=>[a*side,r,h]),25+d*3,12+d*2,.91,d*6,10,7)
  }
  for(let j=0;j<8;j++){
   const d=rnd(),a=71+j*13.9+(side<0?5:0),z=Math.sin(j*Math.PI/14),e=rnd()*12-5,h=1557-z*34+e+7*sin(j*3.65+side),q=side===1?-1:3;
   lock([[a-5,72+42*z,1740],[a-3,93+37*z,1708+d*9],[a+7+q,99+37*z,1664+e],[a+14,97+31*z,1623+e],[a+7+q,101+24*z,1586+e],[a+8+q,109+29*z,h+15],[a+22+q,116+41*z,h]].map(([a,r,h])=>[a*side,r,h]),18+d*8,9+d*6,1.06+.24*d,d*6)
  }
  for(let j=0;j<6;j++){
   const z=j/5,d=rnd(),a=66+18*j+(side===1?3:0),e=d*19;
   lock([[a-11,76+26*z,1741],[a,86+43*z,1718],[a+3,104+35*z,1689+e*.45],[a+15,104+37*z,1650+e],[a+12,101+33*z,1613+e],[a+24,119+33*z,1582+e]].map(([a,r,h])=>[a*side,r,h]),15+d*7,9+d*4,1.34+d*.19,d*5,13,9)
  }
  lock([[58,85,1731],[65,89,1697],[70,92,1664],[68,86,1631],[74,85,1593],[80,96,1580]].map(([a,r,h])=>[a*side,r,h+(side>0?5:0)]),10,6,1.03,side)
 }
 // Tucked over the ear and combed diagonally into the loose back.
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const d=j*10;
   lock([[49+d,75,1736],[56+d,98,1714],[65+d,102,1685],[78+d,98,1660],[94+d,99,1640],[100+d,111,1616],[98+d,114,1596-j*6]].map(([a,r,h])=>[a*side,r,h+(side===1?6:-2)]),13+j*2,6+j,1.4,1.43*j+side,14,8)
  }
 }
 lock([[175,98,1750],[178,134,1719],[183,142,1670],[190,133,1634],[178,132,1597],[171,149,1564]],23,10,1.26,3,16,9);
 const g=new T.BufferGeometry(),attr=a=>new T.Float32BufferAttribute(a,3);
 g.setAttribute('position',attr(points));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',attr(col));
 g.setIndex(idx);g.computeVertexNormals();
 g.morphTargetsRelative=true;if(!far)g.morphAttributes.position=[attr(sway),attr(lift),attr(flow)];
 users++;
 const map=(tile??=fibres(T,rnd)),m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.8});
 const hair=new T.Mesh(g,m);hair.name='Brushed waves';hair.frustumCulled=false;hair.castShadow=!far;
 hair.matrix.copy(bindHead).invert();hair.matrixAutoUpdate=false;head.add(hair);
 const prev=V(),vel=V(),next=V(),inertia=V(),pos=V(),last=V(),rotation=new T.Quaternion(),inv=new T.Matrix4();
 let fresh=true;
 const x=hair.morphTargetInfluences,v=[0,0,0];
 function update({dt,action,progress,hair:visible}){
  hair.visible=!!visible;
  if(!visible){fresh=true;return}
  pos.setFromMatrixPosition(head.matrixWorld);
  if(!Number.isFinite(dt)||dt>.14||dt<0||pos.distanceTo(last)>.88||Math.abs(head.getWorldQuaternion(rotation).dot(previousRotation))<.78)fresh=true;
  last.copy(pos);previousRotation.copy(rotation);
  inv.copy(group.matrixWorld).invert();
  pos.set(0,1.565,-.124).applyMatrix4(hair.matrix).applyMatrix4(head.matrixWorld).applyMatrix4(inv);
  if(fresh){prev.copy(pos);vel.set(0,0,0);v.fill(0);x.fill(0);fresh=false}
  if(!dt||dt>.14)return;
  next.subVectors(pos,prev).divideScalar(dt);
  inertia.subVectors(next,vel).divideScalar(dt).clampLength(0,19);
  vel.copy(next);prev.copy(pos);
  const run=action==='run',pace=run?1:action==='walk'?.38:0;
  const target=[-.033*inertia.x+pace*.37*sin(tau*progress),-.044*inertia.y+pace*.17*cos(2*tau*progress),.025*inertia.z+pace*.70];
  const n=Math.ceil(dt*120),h=dt/n;
  for(let j=0;j<3;j++){
   const rate=[17,25,19][j],a=Math.max(j===0?-.95:-.16,Math.min(.95,target[j]));
   for(let i=0;i<n;i++){
    v[j]+=(rate*rate*(a-x[j])-1.04*rate*v[j])*h;
    x[j]=Math.max(j===0?-1:-.2,Math.min(1,x[j]+h*v[j]))
   }
  }
 }
 const previousRotation=new T.Quaternion();
 return {update,mesh:hair,dispose(){hair.removeFromParent();g.dispose();if(!--users){map.dispose();tile=null}m.dispose()}}
}
