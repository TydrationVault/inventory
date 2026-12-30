// Contact radii in world metres. The same radius drives the posed skin,
// the position of the held prop and the airborne/grounded toy.
export const ball23=.0335;
// Pitch then roll about the handle, shared by the wrist and held mesh.
export function swing42(turn){
 const phase=Math.PI*turn;
 return [.25+Math.sin(phase)*1.31,.14+Math.sin(2*phase)*.79]
}
const toy={tennis:ball23,chew:.0273,rope:.022,treat:.029};
export function sockets23(v,r,group){
 v.contacts23??=new Float32Array(8);v.girth23??=new Float32Array(2);
 const W=v.W,K=v.KB||v.K,small=v.body?.url?.endsWith('-fem')?1:0;
 const slots=['Right','Left'].map((side,i)=>{
  const bone=r.i[side+'Hand'],at=bone*16,sign=i?-1:1;
  const center=v.contacts23.subarray(4*i,4*i+4);
  function fit(radius=.02,round=false){
   const k=K?.[bone*3]||1,size=group.scale?.x||1;
   // Coordinates of the cupped palm, relative to the wrist in hand axes.
   // X points through the pad, -Y toward the fingers, Z toward the index.
   center[0]=(.0145-.001*small)*k+radius/size;
   center[1]=.085-.008*small;
   center[2]=(.021-.001*small)*k;
   center[3]=(round?-1:1)*radius/size;
  }
  function local(){
   const x=sign*center[0],d=center[1],z=center[2];
   return [0,1,2].map(j=>W[at+12+j]+W[at+j]*x-W[at+4+j]*d+W[at+8+j]*z)
  }
  function world(out,axis){
   group.localToWorld(out.set(...local()));
   if(axis)axis.set(W[at+8],W[at+9],W[at+10]).transformDirection(group.matrixWorld);
   return out
  }
  return {fit,local,world}
 });
 const [right,left]=slots;
 function holdToy(sku){
  const tug=sku==='rope'&&group.userData.fetch17?.bite||0;
  right.fit(tug?.022+.014*tug:toy[sku],sku==='tennis'||tug>.62)
 }
 return {
  palm:side=>(side==='Left'?left:right).local(),
  world:(side,out,axis)=>(side==='Left'?left:right).world(out,axis),
  toy(out,sku,axis){
   holdToy(sku);return right.world(out,axis)
  },
  ball(radius,reach){right.fit(radius,true);v.contacts23[1]+=reach},
  reset(stage,shot,kind){
   const a=group.userData,f=a.fetch17;
   v.girth23[0]=K?.[r.i.RightHand*3]||1;v.girth23[1]=small;
   const fishing=kind==='cast'||kind==='equip'||kind==='unequip'||kind==='reel'||kind==='catch'||kind==='wait'||kind==='bite'||kind==='miss';
   const size=stage==='atv'||stage==='ski'||stage==='rescue'?.022:
    a.cycle682?.021:a.sail25?.022:a.mount673?.024:.019;
   left.fit(a.lead22?.016:fishing?.014:a.ride518?.rear6812?.026:size);
   if(a.tech42){
    const device=a.tech42.kind;
    const radius=device==='slate-tablet'||device==='pocket-phone'?.014:
     device==='rc-car'?.028:.024;
    right.fit(radius);
    if(device==='sea-scooter'||device==='rc-car'&&!a.lead22)left.fit(radius)
   }
   else if(f)holdToy(f.sku);
   else if(fishing)right.fit(.029);
   else if(a.missionPose?.kind==='coconut64')right.fit(.027);
   else if(a.scan173||a.rushPose6816)right.fit(.022);
   else if(a.tasting)right.fit(a.snack23||.031);
   else if(a.cup149)right.fit(.045);
   else if(shot?.id==='cans')right.fit(.10,true);
   else if(shot?.id==='hoops'){right.fit(.145*.65,true);left.fit(.145*.65,true)}
   else if(shot?.id==='rings')right.fit(.023);
   else right.fit(a.ride518?.rear6812?.026:size)
  }
 }
}

// The existing mesh has a single skin joint per hand. Reshape its finger
// cross sections continuously in the wrist frame, before skinning. This
// also moves nail vertices with the distal pad and rotates their normals.
export const fingers23=`
 uniform vec4 contacts23[2];
 uniform vec2 girth23;
 void wrap23(inout vec3 p,inout vec3 n,float side,float grip){
  vec4 contact=side<0.?contacts23[0]:contacts23[1];
  float k=girth23.x,small=girth23.y,r=abs(contact.w);
  float sphere=1.-step(0.,contact.w);
  vec3 q=vec3(.292-side*p.x,.9571-p.y,p.z-.05);
  float t=grasp.x,amount=smoothstep(.0,.64,grip);
  vec3 dst=q,nn=n;
  if(t<4.5){
   if(t<1.5&&side<0.)amount*=1.-fingers.z;
   // Measured MCP, fingertip, relaxed spread and pad thickness.
   vec4 fit=t<1.5?vec4(.095,.064,.051,.023):
    t<2.5?vec4(.097,.078,.030,.010):
    t<3.5?vec4(.095,.069,.010,0.):vec4(.085,.049,-.008,-.006);
   fit.x-=small*.008;
   fit.y-=small*.004;
   fit.z-=small*(t<1.5?.005:t<2.5?.003:t<3.5?.001:-.002);
   float dx=(t>3.5?.021:t>2.5?.026:.030)-.004*small;
   float slope=dx/fit.y,dz=fit.w/fit.y;
   float s=((q.y-fit.x)+slope*q.x+dz*(q.z-fit.z))/(1.+slope*slope+dz*dz);
   float u=clamp(s/fit.y,0.,1.);
   float bend=u*u*(1.87-.87*u);
   float radial=(q.x-dx*bend+(t>1.5&&t<3.5?.0015:0.))*k*.88;
   float lane=(fit.z-contact.z/k)*k;
   float index=t<1.5?1.:0.;
   float outer=index+step(3.5,t);
   float pad=(t>3.5?.0085:.0095)*k;
   float edge=(q.z-fit.z-fit.w*u)*k;
   float dist=r+pad;
   lane*=1.-.115*outer*sphere*u;
   float arc=sqrt(max(.00025,dist*dist-sphere*lane*lane));
   // Spread the bend across the whole length, including on thin
   // handles. Clamping just the tips would collapse nails to a point.
   float span=max(max(arc,dist*.9),(fit.y+fit.x-contact.y+.002)/2.64);
   float angle=(s+fit.x-contact.y+.002)/span-.15*sphere*outer;
   float ca=cos(angle),sa=sin(angle);
   // Tilt each pad into the sphere and preserve the section's width.
   float sn=sphere*lane/dist,cs=sqrt(max(.05,1.-sn*sn));
   float radius=arc-radial*cs-edge*sn;
   dst=vec3((contact.x-radius*ca)/k,contact.y+radius*sa,(contact.z+lane-radial*sn+edge*cs)/k);
   amount*=smoothstep(-.004,.024,s);
   float tilt=angle-atan(slope);
   nn.xy=spin516(-side*tilt)*nn.xy;
  }else{
   if(side<0.)amount*=1.-fingers.w;
   // The thumb opposes across the *proximal* face, leaving an open
   // web between the thumb and the index. Isolate it from the palm.
   vec3 pivot=vec3(.020,.052,.052)-small*vec3(.002,.004,.003);
   vec3 axis=normalize(vec3(.026,.033,.032));
   float u=clamp(dot(q-pivot,axis)/.052,0.,1.);
   amount*=smoothstep(-.25,.48,u)*smoothstep(.004,.022,q.x)*smoothstep(.030,.053,q.z);
   float size=smoothstep(.019,.043,r);
   vec3 finish=normalize(vec3(.029+.030*size,.014-.002*size,-.030+.028*size));
   vec3 bend=cross(axis,finish);
   float inv=1./(1.+dot(axis,finish));
   vec3 rel=q-pivot;
   dst=pivot+rel+cross(bend,rel)+cross(bend,cross(bend,rel))*inv;
   vec3 mirror=vec3(-side,-1.,1.),ns=mirror*nn;
   nn=mirror*(ns+cross(bend,ns)+cross(bend,cross(bend,ns))*inv);
  }
  vec3 local=vec3(dst.x*k,dst.y,dst.z*k);
  vec3 diff=local-contact.xyz;
  diff.z*=sphere;
  // Surface contact, including when a fixed-size object is held by a
  // small hand. Resolve towards the surface only inside the pad.
  float d=max(.00001,length(diff));
  local+=diff*max(0.,(r+.0007)/d-1.);
  vec3 shaped=vec3(side*(.292-local.x/k),.9571-local.y,.05+local.z/k);
  p=mix(p,shaped,amount);
  n=mix(n,nn,amount);
 }`;

// One source of truth for rod angle on the rig and the tackle mesh.
export function rodAngle23(kind,t,beat=0){
 const ease=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u));
 const pump=Math.sin(t*10);
 const phase=kind==='equip'?ease(t/.45):kind==='unequip'?1-ease(t/.4):1;
 // Carry the tip upright when drawing or stowing. A downward sweep
 // cuts through the planks and the low rail before the cast begins.
 let a=30+40*(1-phase);
 if(kind==='cast')a+=80*ease(t/.25)-95*ease((t-.25)/.19)+15*ease((t-.44)/.44);
 if(kind==='bite')a=30-18*ease(t/.15)+2*pump+19*beat;
 if(kind==='reel')a=12+48*ease(t/.22)+6*pump*Math.sin(Math.PI*Math.min(1,Math.max(0,t)));
 if(kind==='catch')a=60+15*ease(t/.17);
 if(kind==='miss')a=12+18*ease(t/.42);
 return a*Math.PI/180
}
