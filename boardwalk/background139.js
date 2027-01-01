// IDs are persistent slots used by interactions and multiplayer. The
// visible subset changes by device, never with frame rate, view, or join
// order. Keep whole families, a full 4v4 game, and spaced single visitors.
// Reserve styles and bone-texture rows against the larger roster on both
// devices, so removing a desktop-only guest cannot change a shared one.
const core=new Set([0,5,17,28, 2,7,12,16,18,23,29,31,36]);
const additional=new Set([19,24, 10,15,22,32,35,38,40]);
const seats=new Set([1,6,10]);
const moreSeats=new Set([3,8,11]);
const runners=new Set([2,10,18,22,31,35,38]);
const adults=[0,3,5],kids=[1,4,7,8],sport=[2,6];
export function roster139(all,phone){
 let person=0,child=0,athlete=0;
 const slots=new Uint8Array(9);
 for(const g of all){
  const leader=g.host||g;
  const id=leader.route139;
  const shared=g.ball|| (g.bench?seats.has(g.seat139):core.has(id));
  const include=shared|| (g.bench?moreSeats.has(g.seat139):additional.has(id));
  g.desktop139=!!(include&&!shared);
  g.present139=!!(include&&(shared||!phone));
  if(!g.present139)g.placed=false;
  if(!include)continue;
  if(g.ball||runners.has(id))g.style=sport[athlete++%2];
  else if(g.s<.87)g.style=kids[child++%4];
  else g.style=adults[person++%3];
  g.slot17=slots[g.style]++;
 }
 // Avoid matching adult outfits in the same family. Swapping rows
 // rather than allocating a second row keeps all instance buffers bounded.
 for(const g of all){
  if(!g.host||g.s<.87||g.style!==g.host.style)continue;
  const spare=all.find(a=>a.bench&&(a.present139||a.desktop139)&&a.style!==g.style);
  if(spare){
   [g.style,spare.style]=[spare.style,g.style];
   [g.slot17,spare.slot17]=[spare.slot17,g.slot17]
  }
 }
 return Math.max(...slots)
}

// Use the adult's actual position after steering, not the ideal schedule
// across a railing. Walk in single file through a tight passage and ease
// back into formation on open ground.
export function follow139(g,m,dt,valid){
 const h=g.host,center=h.motion,p=h.position;
 const a=center.travelYaw,s=Math.sin(a),c=Math.cos(a);
 let side=g.side64,trail=g.trail64;
 const test=(x,z)=>{
  const place=valid(x,z);
  return place&&Math.abs(place[0]-p.y)<.25
 };
 let x=p.x+c*side-s*trail,z=p.z-s*side-c*trail;
 if(!test(x,z)||!test((p.x+x)*.5,(p.z+z)*.5)){
  const r=.84+.66*g.rank139;
  x=p.x-s*r;z=p.z-c*r;
  if(!test(x,z)||!test((p.x+x)*.5,(p.z+z)*.5)){
   x=p.x;z=p.z
  }
 }
 m.x=x;m.z=z;m.travelYaw=a;
 m.browse=center.browse;m.activity=center.activity;
 m.talk139=!!center.talk139;
 m.yaw=m.talk139?Math.atan2(p.x-x,p.z-z):center.yaw;
 // Faster companions catch up by jogging, without making the rest of
 // the family run or slide forward during a greeting.
 m.jog139=g.placed&&g.position.distanceToSquared(p)>5
}
export function visit139(g,m){
 const a=m.activity;
 m.talk139=false;
 if(!a)return;
 // Stagger the glance toward the companion, then face the attraction
 // again. Use the activity clock so late joiners see the same gesture.
 if(g.companions139&&a.stand==null){
  const age=a.elapsed139??0;
  const talking=a.topic==='talk'||(age>1.3&&age<5.8&&g.route139%3!==2);
  if(talking){
   const peer=g.companions139[Math.floor(age/3)%g.companions139.length];
   m.talk139=true;
   m.yaw=m.travelYaw+Math.atan2(peer.side64,-peer.trail64)
  }
 }
}
export function topic139(g){
 const a=g.motion.activity;
 if(g.ball)return 'volley';
 if(g.bench)return g.topic==='volley'?'volley':'bench';
 if(g.motion.talk139)return 'talk';
 if(g.motion.jog139)return 'jog';
 if(!a)return g.motion.z>64?'pier':g.motion.z>6?'beach':'view';
 if(a.destination==='fish'||a.destination==='fishR')return 'fish';
 if(a.destination==='snacks')return 'scoop';
 return a.topic||'view'
}

// When a pedestrian is delayed at a crossing, don't cut the corner to
// catch up with a distant target behind a railing. Hold a short trail of
// *scheduled* marks and take the farthest safe shortcut through it. No
// map-wide path search. On an ordinary unobstructed walk this does no
// collision sampling beyond the existing movement step.
function visible139(from,x,z,valid){
 const dx=x-from.x,dz=z-from.z,n=Math.ceil(Math.hypot(dx,dz)/.12);
 let y=from.y;
 for(let i=1;i<=n;i++){
  const q=valid(from.x+dx*i/n,from.z+dz*i/n);
  if(!q||Math.abs(q[0]-y)>.22)return false;
  y=q[0]
 }
 return true
}
export function bend139(g,X,Z,dt,valid){
 const p=g.position;
 if(!g.placed||g.recover130||g.nudge25||g.punchReturn667){g.trace139=null;return}
 const dx=X-p.x,dz=Z-p.z,d2=dx*dx+dz*dz;
 if(d2<.09){if(g.trace139)g.trace139=null;return}
 const a=g.trace139??={marks:[],age:0,head:0};
 const path=a.marks,last=path[path.length-1];
 if((!last||(X-last.x)**2+(Z-last.z)**2>.12)&&path.length-a.head<144){
  path.push({x:X,z:Z});
  if(a.head>38){path.splice(0,a.head);a.head=0}
 }
 let q=a.turn;
 if(q&&(p.x-q.x)**2+(p.z-q.z)**2<.045){a.age=0;q=a.turn=null}
 if((a.age-=dt)>0)return q;
 a.age=.24;
 if(d2<64&&visible139(p,X,Z,valid)){
  a.turn=null;
  if(path.length>2)a.head=path.length-2;
  return
 }
 for(let i=path.length-1;i>=a.head;i--){
  const m=path[i],range=(m.x-p.x)**2+(m.z-p.z)**2;
  if(range>32||range<.043||!visible139(p,m.x,m.z,valid))continue;
  a.head=i;
  a.turn=m;return m
 }
 // The steering system handles short local detours when even the nearest
 // scheduled mark is occluded by an obstruction.
 a.turn=null
}

// Pier traffic flows in two lanes behind the people watching the booths.
// Fade toward the shop side at a stop but leave the center for walkers.
// Outside this stretch the itinerary already winds around its own hazards.
export function pierLane139(g,m,dt,valid){
 // The photo stop lies immediately before the pier gateway. Leave two
 // passing lanes on its left so through traffic can clear a whole family.
 if(m.z>44&&m.z<59&&Math.abs(m.x)<3&&!m.activity){
  const a=Math.min(1,(m.z-44)*.23,(59-m.z)*.23);
  const target=Math.cos(m.travelYaw)<0?-1.51:-.58;
  const x=m.x+(target-m.x)*a*a*(3-2*a),floor=valid(x,m.z),here=valid(m.x,m.z);
  if(floor&&here&&Math.abs(floor[0]-here[0])<.18)m.x=x
 }
 if(m.z<63||m.z>97||Math.abs(m.x)>3.5){g.lane139=null;return}
 const fade=Math.min(1,(m.z-63)*.4,(97-m.z)*.4);
 const dir=Math.cos(m.travelYaw);
 const lane=(dir<0?-1:1)*(.50+(g.id%3)*.08);
 const near=m.activity?1:Math.max(0,1-m.remaining*.65);
 const x=lane*(1-near)+Math.sign(m.x)*(g.companions139?1.94:1.52)*near;
 const target=m.x+(x-m.x)*fade;
 if(!valid(target,m.z))return;
 m.x=g.placed&&g.lane139!=null?g.lane139+(target-g.lane139)*(1-Math.exp(-5*dt)):target;
 if(!valid(m.x,m.z))m.x=target;
 g.lane139=m.x;
}

// When one member has to take the outside of a bend, the adult slows
// and looks back. The child's own stride still determines its footwork.
export function together139(g,m,limit){
 if(!g.companions139||!g.placed||g.nudge25||g.punchReturn667)return limit;
 let longest=0,straggler;
 for(const peer of g.companions139){
  if(!peer.placed||peer.nudge25||peer.punchReturn667)continue;
  const d=g.position.distanceToSquared(peer.position);
  if(d>longest){longest=d;straggler=peer}
 }
 if(longest<4.3)return limit;
 const pace=Math.min(limit,Math.max(.24,3.72-Math.sqrt(longest)));
 if(pace<.46){
  const p=straggler.position;
  m.yaw=Math.atan2(p.x-g.position.x,p.z-g.position.z)
 }
 return pace
}

// The Tiki counter is beside a through lane. Keep an open apron behind
// the group ordering there, so a runner cannot be boxed into a queue.
export function serve139(g,m,walkers,valid){
 if(m.activity||m.x<16||m.x>26.5||m.z<14.4||m.z>18.7)return;
 for(const q of walkers){
  if(q===g||q.host||q===g.host||!q.placed||q.motion.activity?.destination!=='tiki')continue;
  const a=Math.min(1,Math.max(0,(5.17-Math.abs(m.x-21.28))*.36));
  const z=m.z+(18.41-m.z)*(a*a*(3-2*a));
  if(valid(m.x,z))m.z=z;
  return
 }
}
