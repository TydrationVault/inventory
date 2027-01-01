import {crankRadius716} from './cycle-fit716.js';
import {sockets23,rodAngle23,swing42} from './grip23.js';
import {stroke65} from './waves518.js';
import {performMission,clearMission,foldPatch25} from './mission-poses.js';
import {flightSeconds} from './visitor-launch667.js';
// Body-local +Z faces the water. IK targets are in the unit-height rig,
// scaled into world space by person(). Keep the reel offset in metres.
import {at,turn} from './wardrobe.js?v=c4d75a3f08';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],both=[['Right',-1],['Left',1]];
const sin=Math.sin,cos=Math.cos;
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const norm=a=>Math.hypot(...a);
const mul=(a,t)=>a.map(x=>x*t);
const unit=a=>mul(a,1/(norm(a)||1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const angler=new Set(['equip','cast','wait','bite','reel','catch','miss','unequip']);
const socials=new Set(['train','wave','dance','laugh','clap','cheer','point','thumbs','sit']);

export function actions(v,r,group){
 const W=v.W, pos=n=>at(W,r.i[n]);
 // Ankle-to-toe slope of a flat sole on each of the supplied rigs.
 const flat23=!v.body.island709?.47:v.body.url==='board-fem'?.92:.78;
 let swimPower=0,balanceDrive140=0;
 let step14=0,shot=null,kind=null,time=0,strength=0,active=false;
 function act(name,seconds){
  shot=name?.phase ? name : null;
  if(shot)name='throw';
  active=!!shot||angler.has(name)||socials.has(name);
  if(!active)return;
  if(name!==kind&&!(angler.has(kind)&&angler.has(name)))strength=0;
  kind=name;time=Number.isFinite(seconds)?Math.max(0,seconds):0
 }
 const sockets=sockets23(v,r,group),palm=sockets.palm,toyGrip20=sockets.toy,gripAxis23=sockets.world;
 function grip(out,radius=0){
  if(radius&&shot?.id==='cans'){
   sockets.ball(radius,.057*smooth(((shot.progress||0)-.90)/.10))
  }
  sockets.world('Right',out);
  return out
 }
 function apply(dt,moving,low=0,surfStage='',surfTime=0,speed=0){
  step14=dt;v.fingers.fill(0);
  sockets.reset(surfStage,shot,kind);
  group.userData.showCup149=false;
  const cup=(group.userData.cup149||group.userData.tasting)&&(!surfStage||surfStage==='idle')&&!low&&!kind;
  const mounted515=['atv','ski','rescue','surfboard','kayak'].includes(surfStage);
  const job=!mounted515&&group.userData.missionPose;
  if(!job)clearMission(group);
  const chore=group.userData.work517,pull=group.userData.pull517;
  const prep=group.userData.divePrep;
  const climbing=group.userData.climbProgress;
  const tide=group.userData.tide14;
  if(surfStage!=='swim'||!tide?.active)swimPower=0;
  const nudge25=group.userData.recoil669||group.userData.nudge25||group.userData.beachPose?.motion?.nudge25;
  const mount=group.userData.mount673;
  const tech=group.userData.tech42;
  const sized716=v.body.island709&&group.userData.stature716;
  const scooter=tech?.kind==='sea-scooter'&&(surfStage==='swim'||tide?.weight);
  const handheld=tech&&!nudge25&&!scooter&&!mounted515&&!mount&&!prep&&!climbing&&!job&&!chore&&!pull&&
   !group.userData.cycle682&&!group.userData.scan173&&!group.userData.sail25&&(!surfStage||surfStage==='idle');
  const surfing=handheld||group.userData.cycle682||group.userData.lead22||group.userData.fetch17||group.userData.rushPose6816||mount||group.userData.sail25||nudge25||climbing||tide?.weight||job||group.userData.scan173||prep!=null||group.userData.rescuePose||group.userData.beachPose||chore||pull||surfStage==='rescueCarry'||mounted515||surfStage==='carry'||surfStage==='paddle'||surfStage==='swim';
  if(!kind&&!low&&!surfing&&!cup)return;
  if(surfing){active=false;kind=null;strength=0;shot=null}
  if(moving)active=false;
  const seated=kind==='sit';
  const fishing=angler.has(kind);
  if(active)strength=shot?1:seated?smooth(time/.73):fishing&&kind!=='equip'?1:smooth(time/(kind==='equip'?.38:.26));
  else strength=Math.max(0,strength-dt/(seated?.42:.22));
  if(!active&&!strength){kind=null;if(!low&&!surfing&&!cup)return}
  let k=active?strength:smooth(strength);
  if(kind==='unequip')k*=1-smooth(time/.4);
  const t=time;
  function rot(n,axis,angle){
   const i=r.i[n];if(i>=0)turn(W,r.kids[i],pos(n),axis,angle*k)
  }
  // Shortest arc, including during the transition to a raised arm.
  function direct(from,to,direction){
   const a=unit(sub(pos(to),pos(from))),b=unit(direction);
   const c=cross(a,b),l=norm(c);
   if(l>1e-6)rot(from,mul(c,1/l),Math.atan2(l,dot(a,b)))
  }
  // Two-link chain. The pole biases the bend toward a flared elbow or
  // raised knee, without stretching either bone at maximum reach.
  function reach(base,joint,end,target,pole,palmEnd){
   const a=pos(base),b=pos(joint),c=palmEnd?palmEnd():pos(end);
   const u=norm(sub(a,b)),w=norm(sub(b,c)),delta=sub(target,a);
   const d=Math.max(Math.abs(u-w)+.001,Math.min(u+w-.001,norm(delta)));
   const dir=unit(delta),normal=unit(sub(pole,mul(dir,dot(dir,pole))));
   const along=(u*u-w*w+d*d)/(2*d);
   const bend=plus(mul(dir,along),mul(normal,Math.sqrt(Math.max(0,u*u-along*along))));
   direct(base,joint,bend);
   const aim=sub(mul(dir,d),bend);
   if(!palmEnd)direct(joint,end,aim);
   else{
    // Aim the forearm and closed hand together after the wrist limit.
    // Preserve all segment lengths and the natural angle of the wrist.
    const u=unit(sub(palmEnd(),pos(joint))),v=unit(aim);
    const c=cross(u,v),l=norm(c);
    if(l>1e-6)rot(joint,mul(c,1/l),Math.atan2(l,dot(u,v)))
   }
  }
  // Keep a high elbow from the catch through recovery. Normalizing the
  // reach to the arm avoids locking a shorter swimmer's elbow on pull.
  function swimArm(side,g,drive,stroke,lead,target,glide){
   const upper=side+'Arm',elbow=side+'ForeArm',hand=side+'Hand';
   const a=pos(upper),b=pos(elbow),c=pos(hand),span=norm(sub(a,b))+norm(sub(b,c));
   const recover=smooth(-stroke*2.3),rise=Math.max(0,-stroke),pull=Math.max(0,stroke);
   const leadIn=smooth(lead),finish=smooth(-lead);
   const forward=.924*lead+.092*pull*pull-.22*pull*leadIn;
   const deep=.245+.525*pull-.462*rise;
   const x=.176+.327*rise*rise-.042*finish;
   const dst=plus(a,mul([g*x,forward,deep],span));
   const h=smooth(drive);
   for(let n=0;n<3;n++)target[n]+=(dst[n]-target[n])*h;
   const pole=[g*(1-.28*h-.59*recover*h),-.36+h*(.65+.39*pull)-.69*glide,-.84-.226*h];
   reach(upper,elbow,hand,target,pole);
   const line=unit(sub(pos(hand),pos(elbow)));
   // The hand and forearm push as a pair. Keep the thumb in and
   // pronate at the forearm rather than twisting through the cuff.
   const i=r.i[hand]*16;
   const palm=mul([W[i],W[i+1],W[i+2]],-g);
   const normal=[-g*(.07+.94*finish),-.08-pull,.28+.73*leadIn];
   const u=unit(cross(line,palm)),w=unit(cross(line,normal));
   const roll=Math.atan2(dot(line,cross(u,w)),Math.max(.24,dot(u,w)));
   rot(elbow,line,roll*h*.84);
   const aim=plus(line,mul(unit([.058*g,-pull*.84*drive,1]),.171+.074*rise*h));
   direct(hand,hand+'Middle4',aim)
  }
  function settleGrip716(side,grip){
   if(!sized716||norm(sub(palm(side),grip))<.001)return;
   const upper=side+'Arm',fore=side+'ForeArm';
   reach(upper,fore,null,grip,sub(pos(fore),pos(upper)),()=>palm(side))
  }
  // The prone rig's +Y points toward the board nose and +Z into the sea.
  // Plant on the outside rail, hold a cupped palm below the water through
  // the power phase, then recover with the elbow leading above the rail.
  function paddleArm65(side,g,stroke,upright=0,balance=null){
   if(stroke?.sovereign130&&upright>.99&&balance){
    // Place both wrists relative to this rider's actual shoulder and arm
    // span. Fixed world targets hit full extension, then snap into flexion
    // as the rider leans or ducks. Keep a soft elbow throughout the turn.
    const upper=side+'Arm',lower=side+'ForeArm',hand=side+'Hand';
    const origin=pos(upper),elbow=pos(lower),wrist=pos(hand);
    const span=norm(sub(elbow,origin))+norm(sub(wrist,elbow));
    const steer=stroke.steer||0,flex=Math.abs(steer),duck=stroke.duck30||0;
    const drive=balanceDrive140,lead=g>0;
    const drift=.032*sin(surfTime*2.3+g);
    const axis=unit([g*((lead?.42:.52)+.12*drive)-.14*steer+drift,
     (lead?-.91:-1.02)+.42*drive+.14*steer*g+.12*duck+.041*sin(surfTime*2.7),
     g*((lead?.60:.45)+.23*drive)+.065*steer]);
    // An outward/back elbow pole keeps the forearm in line with the
    // rider's shoulder. Shortening the reach from here crumples the
    // elbow on the trailing arm, especially at the apex of a carve.
    const reachRatio=cos((19+3*drive+4*flex+5*duck)*Math.PI/360);
    const target=plus(origin,mul(axis,span*reachRatio));
    reach(upper,lower,hand,target,lead?[.68,-.62,-.64]:[-.24,-.69,-.97]);
    const fore=unit(sub(pos(hand),pos(lower)));
    const aim=unit(plus(fore,[0,-.083,0]));
    direct(hand,hand+'Middle4',aim);
    // Thumb points forward, palm down. Rotate around the solved forearm
    // instead of inheriting an arbitrary twist from the idle animation.
    const j=r.i[hand]*16,thumb=[W[j+8],W[j+9],W[j+10]];
    const a=cross(aim,thumb),b=cross(aim,[-g*aim[2],.27,g*aim[0]]);
    rot(hand,aim,Math.atan2(dot(aim,cross(a,b)),dot(a,b)));
    v.fingers[g===-1?0:1]=.13;
    return
   }
   const sit=group.userData.straddle651||0;
   const pull=(stroke?.effort65||0)*(1-sit);
   const t=((stroke?.stroke65||0)+(g>0?.5:0))%1;
   const catchIn=smooth(t/.065),exit=smooth((t-.35)/.13);
   const drawn=smooth((t-.014)/.438),reachOut=smooth((t-.50)/.5);
   const high=sin(Math.PI*reachOut),wet=catchIn-exit;
   const hand=[g*(.368+pull*(.06*wet+.204*high)),
    1.31+pull*(.444-.915*(drawn-reachOut)),
    .178+pull*(.06+.248*wet-.30*high)];
   const fingers=[.12*g,.91*high+.47*(1-catchIn+reachOut-high)-.32*wet,.86-.56*high];
   if(sit){
    // Brace the palms on the rails while pushing upright. Rest the
    // wrists just above the thighs once the board is between the knees.
    const target=[g*(.32-.06*sit),1.045,.135+.074*(1-sit)];
    for(let i=0;i<3;i++)hand[i]+=(target[i]-hand[i])*sit;
    fingers[1]+=(-.42-fingers[1])*sit;
    fingers[2]+=(.84-fingers[2])*sit
   }
   if(balance){
    // Sweep each hand down past the hips on its way out to balance.
    // Straight across, it folds the elbow through the shoulder.
    const low=1-upright,c=cos(group.rotation.x),s=sin(group.rotation.x);
    const dy=(g<0?-.95:-.34)*low,dz=(g<0?-.60:.10)*low;
    const to=[balance[0]+.10*g*low,balance[1]+dy*c+dz*s,balance[2]+dz*c-dy*s];
    for(let i=0;i<3;i++)hand[i]+=(to[i]-hand[i])*upright
   }
   const brace=smooth(upright/.14)*(1-smooth((upright-.25)/.455));
   if(brace){
    // Push off the deck with both hands before opening into balance.
    const c=cos(group.rotation.x),s=sin(group.rotation.x);
    const dy=(.155-group.position.y)/group.scale.y,dz=(.34-group.position.z)/group.scale.y;
    const palm=[g*.215,dy*c+dz*s,dz*c-dy*s];
    const plant=[.16*g,s-.29*c,c+.29*s];
    for(let i=0;i<3;i++){
     hand[i]+=(palm[i]-hand[i])*brace;
     fingers[i]+=(plant[i]-fingers[i])*brace
    }
   }
   // A stable outward elbow pole prevents a flip as the wrist passes the
   // shoulder. Blend back to the usual upright reach while popping up.
   const n=side+'Hand';
   reach(side+'Arm',side+'ForeArm',n,hand,
    // The trailing arm reaches back. Hang that elbow under the arm, or its
    // pole runs along the arm and the joint flips halfway through a pop-up.
    g<0?[-1.1+.1*upright,-.39-.11*upright,-.57+.67*upright-.45*high*pull]:[1.1-.48*upright,-.39-.61*upright,-.57-.45*high*pull]);
   if(upright){
    // Trail the forearm through the turn. A fixed wrist target folds the
    // hand backwards as the rear shoulder crosses over the rail.
    const line=unit(sub(pos(n),pos(side+'ForeArm')));
    line[1]-=.24;line[2]+=.17*g;
    const release=smooth((upright-.34)/.45);
    for(let i=0;i<3;i++)fingers[i]+=(line[i]-fingers[i])*release
   }
   direct(n,n+'Middle4',fingers);
   if(sit){
    const i=r.i[n]*16,axis=unit(sub(pos(n+'Middle4'),pos(n)));
    const a=cross(axis,[W[i+8],W[i+9],W[i+10]]),b=cross(axis,[-g,0,0]);
    rot(n,axis,sit*Math.atan2(dot(axis,cross(a,b)),dot(a,b)));
    v.fingers[g===-1?0:1]=.21*sit
   }
  }
  function boardLeg(side,g,sit,pulse){
   // Swing the knees around the rails. At rest the thighs run forward
   // beside the board and the shins hang nearly vertical in the water.
   const c=cos(group.rotation.x),s=sin(group.rotation.x);
   const local=(x,y,z)=>[g*x,y*c+z*s,z*c-y*s];
   const bend=Math.PI*.91*sit;
   const hang=smooth((sit-.19)/.81);
   const kick=.04*g*pulse*(1-hang);
   direct(side+'UpLeg',side+'Leg',local(.56*sin(bend)+.56*hang/group.scale.y,.05+kick*.45-.22*sit,-cos(bend)));
   direct(side+'Leg',side+'Foot',local(.19*hang+.23*sin(Math.PI*sit),.145+kick-1.27*hang,-1+.84*hang));
   direct(side+'Foot',side+'ToeBase',local(.04,.13-.68*hang,-1+1.88*hang))
  }
  // Slide each foot forward at deck height as the rider pops up. Targets
  // in the pitching torso frame would put the ankles through the board.
  function popLeg(side,front,u,sole){
   const c=cos(group.rotation.x),s=sin(group.rotation.x);
   const local=(x,y,z)=>[x,y*c+z*s,z*c-y*s];
   // Step the rear foot under the hips first. Lead the front knee out
   // around the chest, then turn it across the deck as the hips open.
   const scale=group.scale.y,plant=smooth(u/(front?.8:.66));
   const x=(front?.093:-.093)*(1-plant)+(front?.039:.068)*plant+(front?.175:-.054)*sin(Math.PI*plant);
   const floor=v.deckFloor651;
   const y=(.105+.24*scale)*(1-plant)+(floor+sole*scale)*plant;
   const z=.045+scale*(-.881*(1-plant)+(front?.30:-.34)*plant);
   // The Sovereign's whole mount is already in the deck frame. Solving
   // again against world up would raise one foot through every bank.
   if(group.userData.ride518?.sovereign130){
    const reachZ=(front?.30:-.28)*Math.min(1,scale);
    reach(side+'UpLeg',side+'Leg',side+'Foot',[x/group.scale.x,sole+(front?.003:.008),reachZ/scale],[-.84,.05,front?.57:.18]);
    direct(side+'Foot',side+'ToeBase',[-.8,-flat23*(front?.98:.80),front?.56:.06]);
    return
   }
   const ankle=local(x,(y-group.position.y)/scale,(z-group.position.z)/scale);
   const bend=front?.73-1.57*smooth((u-.23)/.65):-.84;
   reach(side+'UpLeg',side+'Leg',side+'Foot',ankle,local(bend,.31*(1-u)+.05,front?.42+.15*smooth((u-.1)/.35):-.23+.41*u));
   direct(side+'Foot',side+'ToeBase',local(-.8*plant,.13-(.13+flat23*(front?.98:.80))*plant,-1+plant*(front?1.56:1.06)))
  }
  function arm(s,target,hand,curl=0,thumbAxis=null,towLift=null,elbowPole=null){
   const g=s==='Right'?-1:1,n=s+'Hand';
   // Keep the elbow clear of the raised rod or bar before constraining the wrist.
   const grip709=v.body.island709&&curl>.73&&(fishing||mount||group.userData.ride518?.rear6812||sized716&&(scooter||group.userData.cycle682||surfStage==='atv'||surfStage==='ski'));
   // The old elbow pole could become parallel to a rising forearm.
   // Follow the grip pitch so the elbow stays on the same side.
   const steer=towLift!=null&&(surfStage==='swim'||tide?.weight)?towLift:0;
   const pole=towLift!=null?[(.45-.60*towLift-.16*(1-towLift)*smooth((.92-group.scale.x)/.2))*g,-1,-.55+.86*steer*steer]:
    grip709&&group.userData.stature716&&(group.userData.ride518?.rear6812||group.userData.cycle682?.passenger)?[1.25*g,-.28,-.44]:grip709&&fishing&&s==='Right'?[1.12*g,-1,-.55]:grip709&&mount?[.82*g,-1,-.93]:[.62*g,-1,-.55];
   reach(s+'Arm',s+'ForeArm',n,target,elbowPole||pole);
   if(kind==='train'||v.visitor&&group.userData.beachPose&&!group.userData.beachPose.motion?.ready){
    // The elbow solver changes the forearm angle for each build, cue and
    // paw height. Follow the solved arm, with at most ~16° of wrist flex.
    const fore=unit(sub(pos(n),pos(s+'ForeArm')));
    hand=plus(mul(fore,.78),mul(unit(hand),.22))
   }
   const oriented=thumbAxis||job||group.userData.scan173||cup||kind==='thumbs'||kind==='point'||kind==='wave'||fishing||shot||kind==='clap';
   if(oriented&&curl>.73){
    // Constrain the actual wrist frame, not the diagonal middle-knuckle
    // bone. First align the shaft and then rotate the palm around it.
    const i=r.i[n]*16,axis=unit(thumbAxis||Y);
    const from=[W[i+8],W[i+9],W[i+10]],crossed=cross(from,axis),sine=norm(crossed);
    if(sine>.00001)rot(n,mul(crossed,1/sine),Math.atan2(sine,dot(from,axis)));
    else if(dot(from,axis)<0)rot(n,[W[i],W[i+1],W[i+2]],Math.PI);
    const forward=[-W[i+4],-W[i+5],-W[i+6]];
    const c=dot(axis,cross(forward,hand)),d=dot(forward,hand);
    if(Math.abs(c)+Math.abs(d)>.00001)rot(n,axis,Math.atan2(c,d));
    if(grip709&&k>.999){
     // Keep the handle axis fixed as the forearm approaches the wrist limit.
     const forearm=unit(sub(pos(n),pos(s+'ForeArm'))),facing=[-W[i+4],-W[i+5],-W[i+6]];
     const along=dot(facing,forearm),around=dot(axis,cross(facing,forearm));
     if(along<.39){
      const angle=Math.atan2(around,along),room=Math.acos(Math.min(1,.39/Math.max(1e-6,Math.hypot(along,around))));
      rot(n,axis,Math.sign(angle)*Math.min(.94,Math.max(0,Math.abs(angle)-room)))
     }
    }
   }else{
    direct(n,n+'Middle4',hand);
    if(oriented){
     const i=r.i[n]*16,axis=unit(sub(pos(n+'Middle4'),pos(n)));
     const thumb=[W[i+8],W[i+9],W[i+10]];
     const target=thumbAxis||(kind==='wave'?X:Y);
     const a=cross(axis,thumb),b=cross(axis,target);
     rot(n,axis,Math.atan2(dot(axis,cross(a,b)),dot(a,b)))
    }
   }
   if(curl)v.fingers[g===-1?0:1]=Math.min(1,curl*.57)*k;
  }
  function body(lean,yaw,tilt,nod=0){
   rot('Spine',X,lean);rot('Spine1',Y,yaw);rot('Spine2',Z,tilt);
   rot('Neck',X,nod-lean*.55);rot('Neck',Y,-yaw*.55)
  }
  const rush=group.userData.rushPose6816;
  if(rush){
   k=rush.mix;
   if(rush.win){
    const lift=rush.lift;
    body(-.112,.152,.045*lift,-.05);
    arm('Right',[-.34-.13*lift,1.16+.665*lift,.386-.14*lift],[.35,.13,.86],1.54,Y);
    arm('Left',[.224,1.001,.131],[-.2,-1,-.08],.44);
    for(const [s,g] of both){
     reach(s+'UpLeg',s+'Leg',s+'Foot',[g*.204,v.body.island709?.113:.094,.065*g],[g*.23,0,1]);
     direct(s+'Foot',s+'ToeBase',[g*.2,-.3,.95])
    }
   }else{
    const phase=rush.step,inc=.31577;
    body(.16,.048*Math.sin(phase*Math.PI),.043*Math.cos(phase*Math.PI),-.3);
    for(const [s,g] of both){
     // Alternate planted hands and feet, keeping the bearing foot on its rung.
     const stride=(phase+(g<0?1:0))%2,plant=stride<1?1-stride:stride-1;
     const bow=Math.sin(plant*Math.PI);
     arm(s,[g*.299,1.34+inc*plant,.349-.112*bow],[0,.25,1],1.21,Y);
     reach(s+'UpLeg',s+'Leg',s+'Foot',[g*.151,.093+inc*(1-plant),.237-.143*bow],[g*.31,.1,1]);
     direct(s+'Foot',s+'ToeBase',[0,-.31,1])
    }
   }
   return
  }
  // Both grips use the same world-metre spacing as the remote and
  // scooter handles. A scooter transfers a deployed lead to the wrist.
  function pairedGrip42(controller,swimming){
   const pitch=swimming?group.rotation.x-(group.userData.dive517||0):0;
   const forward=[0,sin(pitch),cos(pitch)];
   const half=(controller?.078:.202)/group.scale.x;
   const reach=swimming?Math.min(1,Math.max(0,pitch/(Math.PI*.5))):0;
   // The grip width stays at 404 mm in world space. A shorter arm
   // needs the tow bar slightly nearer when reaching over the head.
   const tow=sized716&&!controller;
   const small=tow&&v.body.url==='board-fem';
   const y=controller?1.261:1.241+(.55-(small?.052:0))*reach;
   const z=controller?.402:.443-.195*reach+(tow?(small?.029:.069)*(1-reach):0);
   // Both cuffs pass between the motor pods. Roll the wrists inward
   // without changing the grip spacing or moving the tow bar off-centre.
   const cant=tow?(swimming?.56-.10*reach:.64)+.085*(1-reach)*smooth((.94-group.scale.x)/.20):0;
   const lift=tow?(swimming?reach:0.15):null;
   // At the waterline the dry grip tracks the moving shoulders.
   // Move both handle targets together into the prone grip as the
   // chest pitches forward so the scooter never changes width.
   const shore=tow&&swimming&&surfStage==='wade'&&tide?.active?1-smooth(tide.weight/.65):0;
   const shortReach=small&&swimming?.016*reach*smooth((.89-group.scale.x)/.17):0;
   let dx=0,dy=0,dz=0;
   if(shore){
    const mid=mul(plus(pos('LeftArm'),pos('RightArm')),.5);
    const h=small?.92:1,lean=small?smooth(mid[2]/.06)*(1-smooth((group.scale.y-.72)/.12)):0;
    dx=mid[0]*shore;dy=(mid[1]-.167*h-1.241)*shore;
    dz=((.496+.047*lean)*h-.443-(small?.029:.069))*shore
   }
   const weight=k;
   k=1;
   for(const [side,sign] of both){
    if(controller&&side==='Left'&&group.userData.lead22)continue;
    const axis=controller?Y:[-sign*cos(cant),sin(cant)*forward[1],sin(cant)*forward[2]];
    const goal=[half*sign+dx,y+dy-shortReach,z+dz],wrist=sub(goal,mul(forward,.085));
    arm(side,wrist,forward,1.37,axis,lift);
    arm(side,plus(wrist,sub(goal,palm(side))),forward,1.37,axis,lift);
    if(tow){
     arm(side,plus(pos(side+'Hand'),sub(goal,palm(side))),forward,1.37,axis,lift);
     settleGrip716(side,goal)
    }
   }
   k=weight
  }
  const lead=group.userData.lead22;
  if(lead&&!nudge25&&tech?.kind!=='sea-scooter'&&!group.userData.cycle682&&!group.userData.scan173&&!group.userData.fetch17?.praise22&&!group.userData.fetch17?.bite){
   // Solve from the shoulder and the measured length of both links. Keep
   // the fist next to the thigh, clear of the hip even on broad builds.
   const a=pos('LeftArm'),elbow=pos('LeftForeArm'),wrist=pos('LeftHand');
   const length=norm(sub(a,elbow))+norm(sub(wrist,elbow)),strain=lead.strain;
   const x=Math.max(.296,a[0]+.108)+.031*strain;
   const z=a[2]+.061+.078*strain+.019*sin(lead.phase);
   const drop=Math.sqrt(Math.max(0,length*length-(x-a[0])**2-(z-a[2])**2));
   k=1;
   arm('Left',[x,a[1]-drop+.012+.024*strain,z],[0,-1,.193+.17*strain],1.41,[-1,0,0]);
   if(!group.userData.fetch17&&!handheld)return
  }
  if(handheld){
   if(tech.kind==='pulse-saber'&&v.body.island709)return;
   // The gait and jump supply spine, legs and the free arm. Only override the
   // right chain, after the lead has independently solved the left chain.
   if(tech.kind==='rc-car'||tech.kind==='sea-scooter'){
    pairedGrip42(tech.kind==='rc-car',false);return
   }
   const use=smooth(tech.use||0),sweep=Math.PI*smooth(tech.swing||0);
   const shoulder=pos('RightArm'),swing=sin(sweep);
   let forward=[.155,0,1],axis=Y;
   let x=Math.min(-.28,shoulder[0]-.085),y=shoulder[1]-.404,z=.275;
   if(tech.kind==='pocket-phone'||tech.kind==='slate-tablet'){
    x=-.175+.05*use;
    y+=.196+.162*use;
    z+=.104+.03*use;
   }else if(tech.kind==='pulse-saber'||tech.kind==='glow-wand'){
    x+=swing*(.17-.201*cos(sweep));
    y+=.083+swing*(.235+.109*cos(sweep));
    z+=.187*swing;
    const [pitch,roll]=swing42(tech.swing||0);
    forward=[0,-sin(pitch),cos(pitch)];
    axis=[-sin(roll),cos(roll)*cos(pitch),cos(roll)*sin(pitch)];
   }else{
    y+=.198*use;
    z+=.212*use;
    // Leading a dog or crouching uses this activity rig in place of
    // the standing arm solver. Keep the same clearance over the cuff.
    if(tech.kind==='bubble-jet'&&sized716)y+=.12*(1-use)*smooth((.88-group.scale.y)/.19);
   }
   k=1;
   arm('Right',[x,y,z],forward,1.37,axis);
   return
  }
  if(group.userData.fetch17&&!nudge25){
   const praise=group.userData.fetch17.praise22;
   if(praise){
    k=1;
    const {age,jaw,brow}=praise;
    const down=smooth((age-.17)/.63)*(1-smooth((age-2.4)/.73));
    const take=smooth((age-.5)/.4)*(1-smooth((age-1.08)/.36));
    const pet=smooth((age-1.13)/.36)*(1-smooth((age-2.18)/.32));
    const short=smooth((.65-jaw[1])/.31);
    const lift=down*(pos('Hips')[1]-.47+.045*short);
    // Kneel on the right knee, bring the other foot forward, and
    // preserve ankle height while the pelvis descends and rises.
    for(let i=0;i<v.body.n;i++){W[16*i+13]-=lift;W[16*i+14]+=.052*down}
    for(const [side,g] of both){
     const ankle=pos(side+'Foot'),rear=g<0;
     const toe=sub(pos(side+'ToeBase'),ankle);
     const target=plus(ankle,[.039*g*down,lift+.04*sin(down*Math.PI),down*(rear?-.422:.28)]);
     reach(side+'UpLeg',side+'Leg',side+'Foot',target,[g*.12,rear?-down:0,1-.43*down]);
     direct(side+'Foot',side+'ToeBase',plus(toe,[0,rear?-.013*down:0,.004*down]))
    }
    body((.53+.38*short+.126*pet)*down,(.1*take-.28*pet)*down,-.04*take,.24*down);
    // The right hand takes the toy, then holds it away from the muzzle.
    // The left rubs the forehead, tracking the animated skull.
    const hold=[-.30-.034*down,1.06-lift+.132*down,.286-.071*down];
    const grasp=[jaw[0]-.026,jaw[1]-.008,jaw[2]-.102];
    const lerp=(a,b,u)=>plus(a,mul(sub(b,a),u));
    arm('Right',lerp(hold,grasp,take),[.067,-.03,1],1.22*(1-take*(1-smooth((age-.85)/.23))*.86),Y);
    const fore=pos('LeftHand');
    const stroke=[brow[0]+.044*cos(12*age),brow[1]+.027+.009*sin(16*age),brow[2]-.118+.054*sin(10*age)];
    if(down>.001){
     arm('Left',lerp(lerp(fore,[.251,1.03-lift,.24],down),stroke,pet),[-.22,-1+pet*.88,.18+pet*.82],.08,[-1,0,0])
    }
    return
   }
   k=1;const {lift,reach:reaching,sku,bite,pull}=group.userData.fetch17;
   if(bite){
    const lean=(.26+.135*pull)*bite;
    body(lean,-.13*bite,.065*bite,.17*bite);
    arm("Left",[.31,1.04+.08*pull,.21],[0,-.35,1],.64,Y)
   }
   arm("Right",[-.30+.15*bite,1.06+.53*lift-(.135+.08*pull)*bite,.286+.30*reaching-.29*lift+(.17+.095*pull)*bite],
    [0,.34*lift-.43*bite,1],1.22,Y);return
  }
  // Riders answer the vehicle: weight goes forward under power and back
  // against the bars under braking, they rise off the saddle in the air and
  // fold on touchdown. Filtered, so uneven network samples stay smooth.
  function carry(ride){
   const s=v.carry??={speed:ride?.speed||0,push:0,air:0,land:0,foot:0,still:0};
   const speed=ride?.speed||0,air=!!ride?.air;
   if(!(v.life-s.at<.25)){
    // A fresh ride starts settled, with the foot already down when parked.
    s.speed=speed;s.push=s.air=s.land=0;s.foot=Math.abs(speed)<.3?1:0;s.still=s.foot
   }
   s.at=v.life;
   if(dt>0){
    const pull=Math.max(-1,Math.min(1,(speed-s.speed)/dt/8));
    s.push+=(pull-s.push)*(1-Math.exp(-dt*5));s.speed=speed;
    if(!air&&s.air>.4)s.land=1;
    s.air+=(air-s.air)*(1-Math.exp(-dt*(air?14:9)));
    s.land*=Math.exp(-dt*5.5);
    s.still=Math.abs(speed)<.3&&!air?s.still+dt:0;
    s.foot+=((s.still>.25&&!ride?.wet?1:0)-s.foot)*(1-Math.exp(-dt*(s.still?6:8)))
   }
   s.dip=s.land*(1-s.air);
   return s
  }
  // A high saddle can leave a short rider just out of reach. Lean from
  // the hips and settle toward the bars without lengthening any limbs.
  // Saved legacy characters keep their original fitting.
  const short716=sized716?smooth((.91-group.scale.y)/.21):0;
  if(group.userData.cycle682){
   // Work entirely in chassis space. The avatar pivot and frame use the same
   // yaw, pitch and bank, so neither the hands nor the hips slide on a slope.
   k=1;
   const cycle=group.userData.cycle682,scale=group.scale;
   const steer=-.49*(cycle.steer||0),phase=cycle.crank||0;
   const lean=cycle.lean||0;
   const fit=smooth((1.036-(v.cfg?.h||1))/.27);
   const local=(x,y,z)=>[(x-group.position.x)/scale.x,(y-group.position.y)/scale.y,(z-group.position.z)/scale.z];
   const rear=cycle.passenger===true;
   const radius716=crankRadius716(sized716);
   // Keep the shoe on the rubber tread. Its 21 mm radius stays fixed
   // even when the rider's shoe and the crank arm become smaller.
   const smaller716=radius716<.144;
   const fem716=v.body.url==='board-fem';
   // The authored shoe soles do not sit at identical offsets from the
   // two ankle joints. Use the measured tread contact for each foot.
   const tread716=side=>{
    if(!Number.isInteger(sized716)||sized716<48||sized716>77)return 0;
    if(smaller716)return fem716?.035+.00027*(sized716-48):.026;
    return fem716?(side==='Left'?.0402:.0360)+.00032*(sized716-56)
      :(side==='Left'?.0270:.0305)+.00005*(sized716-56)
   };
   // Slide slightly forward on the saddle to keep a short rider's
   // outside hand on the grip through the full steering range.
   const feel=sized716?carry(cycle):null,leg716=smooth((scale.y-.80)/.14);
   const rise=feel?.075*feel.air*leg716:0,pushed=feel?.075*feel.push+.17*feel.dip-.05*feel.air:0;
   const offset=sub(rear?local(0,.87+.106*scale.y+rise,-.645):local(0,.827+.106*scale.y+rise,-.153+(.057+.103*Math.abs(steer))*fit+(v.body.url==="board-fem"?.051:.004)*short716),pos('Hips'));
   for(let j=0;j<v.body.n;j++){
    W[16*j+12]+=offset[0];W[16*j+13]+=offset[1];W[16*j+14]+=offset[2]
   }
   if(rear){
    // Keep the second rider clear of the rotating pedals and the driver's
    // back. Their hands and feet stay on the fixed handles and rear pegs.
    body(.082+pushed*.8+.054*Math.abs(lean),steer*.13,-.22*lean,-.047);
    for(const [side,g] of both){
     const foot=side+'Foot';
     const ankle=local(g*.216,.337+.108*scale.y,-.449-.072*scale.z);
     reach(side+'UpLeg',side+'Leg',foot,ankle,[g*.276,-.06,1]);
     direct(foot,side+'ToeBase',[g*.078,-.46,.889]);
     const grip=local(g*.231,1.016,-.67);
     const hand=unit([g*.078,-1,.15]),thumb=Z;
     const wrist=sub(grip,mul(hand,.09/scale.y));
     arm(side,wrist,hand,1.47,thumb);
     arm(side,plus(wrist,sub(grip,palm(side))),hand,1.47,thumb);
     settleGrip716(side,grip)
    }
    return
   }
   // Pitch the torso toward the bars during lift, with the neck keeping
   // the rider's gaze on the path. Solve both wrists after this weight shift.
   const wheelie=cycle.wheelie134||0;
   body(.37+pushed+.34*fit+(.09+.30*fit)*Math.abs(steer)+.063*Math.min(1,Math.abs(cycle.speed||0)/13.5)+wheelie*(.34-.17*fit),
     steer*(sized716?1.29-.35*short716:.88),-lean*.18,-.132+wheelie*(.70+.07*fit));
   for(const [side,g] of both){
    const foot=side+'Foot';
    const ankle=local(g*.16,.345+g*radius716*cos(phase)+.107*scale.y+tread716(side),.016+g*radius716*sin(phase)-.072*scale.z);
    if(feel?.foot>.004&&g>0){
     // Put the near foot down at a stop when the leg can reach the ground.
     const rest=local(.27,.128*scale.y,-.02),far=norm(sub(rest,pos(side+'UpLeg')));
     const long=norm(sub(pos(side+'UpLeg'),pos(side+'Leg')))+norm(sub(pos(side+'Leg'),pos(foot)));
     const down=smooth(feel.foot)*smooth((long-far)/.012);
     for(let i=0;i<3;i++)ankle[i]+=(rest[i]-ankle[i])*down;
     ankle[0]+=.07*sin(Math.PI*down);feel.down=down
    }else if(feel&&g>0)feel.down=0;
    reach(side+'UpLeg',side+'Leg',foot,ankle,[g*.182,-.08,1]);
    direct(foot,side+'ToeBase',[.037*g,g>0&&feel?-.46-.19*feel.down:-.46,.889]);
    const bar716=.26+(sized716?(.037*steer*g-.005*Math.abs(steer))/.49:0);
    const grip=local(bar716*g*cos(steer)-.187*sin(steer),1.134,.499-bar716*g*sin(steer)-.187*cos(steer));
    const toward=unit(sub(grip,pos(side+'Arm')));
    const forward=sized716?unit([sin(steer),-.49-.15*steer*g/.49+.42*short716,cos(steer)]):toward,thumb=[-g*cos(steer),0,g*sin(steer)];
    const wrist=sub(grip,mul(forward,.09/scale.x));
    const elbow=wheelie?[g*(.62+.38*wheelie),-1+.50*wheelie,-.55-.93*wheelie]:null;
    arm(side,wrist,forward,1.38,thumb,null,elbow);
    arm(side,plus(wrist,sub(grip,palm(side))),forward,1.38,thumb,null,elbow);
    settleGrip716(side,grip)
   }
   return
  }
  // Anchor the pelvis in the furniture frame, independently of avatar
  // size. Inclined seats support the back and heels, upright ones the feet.
  // Use the same joint targets on remote players and instanced visitors.
  // Shoes stay where they are placed in the world while the body walks up,
  // turns and lowers onto a public seat. A foot that has fallen behind
  // takes the next step, so nothing slides in any direction of travel.
  function plant14(q){
   const female=v.body.url==='board-fem',scale=group.scale.y;
   const ankle=female?.142:.128;
   const st=v.step14?.q===q?v.step14:v.step14={q,first:true,lead:-1,feet:both.map(([side,g])=>({side,g,x:0,z:0,yaw:0,h:0,p:1,fx:0,fz:0,fy:0,X:0,Z:0,Y:0,rise:0}))};
   const c=cos(q.angle),n=sin(q.angle),cg=cos(q.gyaw),ng=sin(q.gyaw);
   const wide=(female?.081:.088)+q.stance*.012;
   const goal=f=>{
    const x=f.g*wide*scale,z=-.042*scale;
    f.X=q.gx+x*cg+z*ng;f.Z=q.gz-x*ng+z*cg;f.Y=q.gyaw+.07*f.g;
    const turn=Math.atan2(sin(f.Y-f.yaw),cos(f.Y-f.yaw));
    f.turn=turn;f.off=Math.hypot(f.X-f.x,f.Z-f.z);return f.off+.17*Math.abs(turn)
   };
   if(st.first){
    st.first=false;
    for(const f of st.feet){
     if(q.still){goal(f);f.x=f.X;f.z=f.Z;f.yaw=f.Y}
     else{
      const at=pos(f.side+'Foot'),toe=sub(pos(f.side+'ToeBase'),at),x=at[0]*scale,z=at[2]*scale;
      f.x=q.rx+x*c+z*n;f.z=q.rz-x*n+z*c;f.h=Math.max(0,at[1]-ankle);
      f.yaw=q.angle+Math.atan2(toe[0],toe[2])
     }
    }
   }
   let most=0;
   if(!q.still){
    const [one,two]=st.feet;
    for(const f of st.feet)f.need=goal(f);
    const time=Math.abs(one.turn+two.turn)>.9?.24:.3;
    const busy=one.p<1||two.p<1;
    if(!busy){
     const spin=one.turn+two.turn;
     // Lead a turn with the inside foot so the shins never cross.
     let f=Math.abs(one.turn-two.turn)<.2&&Math.abs(spin)>.5?(spin>0===one.g>0?one:two):one.need>two.need?one:two;
     if(f.need<(q.stance?.03:.012))f=null;
     if(f){f.p=0;f.fx=f.x;f.fz=f.z;f.fy=f.yaw;f.rise=f.h;f.tall=Math.min(.085,.012+.2*f.off+.02*Math.abs(f.turn));f.tx=f.X;f.tz=f.Z;f.ty=f.Y}
    }
    for(const f of st.feet){
     if(f.p>=1){f.h*=Math.exp(-18*step14);continue}
     f.p=Math.min(1,f.p+step14/time);
     const w=smooth(f.p);
     // Follow a moving destination early in the swing, never at the end.
     const m=(1-Math.exp(-16*step14))*(1-f.p);
     f.tx+=(f.X-f.tx)*m;f.tz+=(f.Z-f.tz)*m;f.ty+=Math.atan2(sin(f.Y-f.ty),cos(f.Y-f.ty))*m;
     f.x=f.fx+(f.tx-f.fx)*w;f.z=f.fz+(f.tz-f.fz)*w;
     f.yaw=f.fy+Math.atan2(sin(f.ty-f.fy),cos(f.ty-f.fy))*w;
     f.h=f.rise*(1-w)+f.tall*sin(Math.PI*f.p)
    }
    for(const f of st.feet)most=Math.max(most,f.p<1?1:goal(f)+f.h)
   }
   q.settled=most<(q.stance?.05:.018);
   for(const f of st.feet){
    const x=(f.x-q.rx)/scale,z=(f.z-q.rz)/scale,r=f.yaw-q.angle;
    f.at=[x*c-z*n,ankle+f.h/scale,x*n+z*c];
    const pitch=f.p<1?.45*sin(Math.PI*f.p)*Math.min(1,f.tall/.07):0;
    f.dir=[.116*sin(r),(female?-.106:-.091)-.116*pitch,.116*cos(r)]
   }
   return st.feet
  }
  function seat14(q){
   const scale=group.scale.y,weight=k,female=v.body.url==='board-fem',L=q.lie;
   const feet=plant14(q),t=v.life;
   const seat=(q.seatHeight-group.position.y)/scale,edge=Math.max(0,q.front/scale-.2);
   const c=cos(q.angle),n=sin(q.angle),cf=cos(q.final),nf=sin(q.final);
   // A point measured from the hips on the finished seat, in this frame.
   const rest=(x,y,z)=>{
    const X=(q.hx-q.rx)/scale+x*cf+z*nf,Z=(q.hz-q.rz)/scale-x*nf+z*cf;
    return [X*c-Z*n,y,X*n+Z*c]
   };
   const over=smooth(L/.82),back=q.recline?smooth((L-.24)/.76):0;
   // Sitting on the edge leaves the hips forward of the seat anchor.
   const deep=edge*(q.side?1-over:1);
   const start=pos('Hips');
   if(weight<.0001){
    // Standing. Soften the knees just enough for both shoes to reach.
    let drop=.012;
    for(let j=0;j<v.body.n;j++){W[16*j+12]+=q.ox/scale;W[16*j+14]+=q.oz/scale}
    for(const f of feet){
     const hip=pos(f.side+'UpLeg'),leg=norm(sub(hip,pos(f.side+'Leg')))+norm(sub(pos(f.side+'Leg'),pos(f.side+'Foot')));
     const away=Math.hypot(f.at[0]-hip[0],f.at[2]-hip[2]),high=Math.sqrt(Math.max(.01,leg*leg*.985-away*away));
     drop=Math.max(drop,hip[1]-f.at[1]-high)
    }
    const st=v.step14;st.drop=st.drop==null?.004:st.drop+(Math.min(.075,drop)-st.drop)*(1-Math.exp(-16*step14));
    k=1;
    for(let j=0;j<v.body.n;j++)W[16*j+13]-=st.drop;
    for(const f of feet){
     reach(f.side+'UpLeg',f.side+'Leg',f.side+'Foot',f.at,[f.g*.12+.5*sin(Math.atan2(f.dir[0],f.dir[2])),.1,1]);
     direct(f.side+'Foot',f.side+'ToeBase',f.dir)
    }
    const swing=(feet[0].at[2]-feet[1].at[2])*.62;
    for(const f of feet)rot(f.side+'Arm',X,(f===feet[0]?1:-1)*Math.max(-.3,Math.min(.3,swing)));
    k=weight;return
   }
   const legs=both.map(([s])=>norm(sub(pos(s+'Leg'),pos(s+'Foot'))));
   function settle(pad,u,lie){
    // The hips lead backward, then the weight comes down.
    const w=1-(1-u)*(1-u),lift=(seat+pad+(.124-pad)*lie*(q.recline?1:0)-start[1])*u;
    const x=q.ox/scale*(1-w)+w*(q.dx/scale),z=q.oz/scale*(1-w)+w*(q.dz/scale+deep);
    for(let j=0;j<v.body.n;j++){
     W[16*j+12]+=x;W[16*j+13]+=lift;W[16*j+14]+=z
    }
   }
   function limbs(pad,u){
    for(let i=0;i<2;i++){
     const f=feet.find(o=>o.side===both[i][0]),{side,g}=f;
     // On a tall seat the heels lift with the toes still touching, and
     // shorter legs hang clear.
     const gap=Math.max(0,seat+.022-legs[i]+.85*(pad-.225)-f.at[1]);
     const hang=gap*smooth((u-.58)/.42),base=female?.106:.091,down=Math.min(.84,(base+gap)/Math.hypot(base,.116));
     const dip=Math.max(0,down/Math.sqrt(1-down*down)-base/.116)*smooth((u-.58)/.42);
     let at=[f.at[0],f.at[1]+hang,f.at[2]],dir=[f.dir[0]/.116,f.dir[1]/.116-dip,f.dir[2]/.116],pole=[g*.1,.32,1];
     if(L){
      const lead=g===-q.side,w=smooth(lead?L/.78:(L-.2)/.8);
      if(q.recline){
       const end=rest(.128*g,seat+.098,.836+.023*g),high=smooth(Math.min(1,w*1.75));
       at=[at[0]+(end[0]-at[0])*w,at[1]+(end[1]-at[1])*high+.13*sin(Math.PI*w),at[2]+(end[2]-at[2])*w];
       dir=plus(mul(dir,1-w),mul([g*.104,.88,.536],w));pole=[g*.104,.32+.68*w,1-.84*w]
      }else{
       const end=rest(.1*g,f.at[1]+gap,.385);
       at=[at[0]+(end[0]-at[0])*w,at[1]+.10*sin(Math.PI*w),at[2]+(end[2]-at[2])*w];
       dir=plus(mul(dir,1-w),mul([g*.1,(female?-.91:-.79)-dip,1],w))
      }
     }
     k=1;
     reach(side+'UpLeg',side+'Leg',side+'Foot',at,pole);
     direct(side+'Foot',side+'ToeBase',dir);
     k=weight
    }
   }
   // Set the support from the worn surface once per seat or refit.
   const fit=v.contact,version=v.bench.p.version;
   if(!fit||fit.q!==q||fit.scale!==scale||fit.version!==version||Math.abs(fit.height-seat)>.002){
    const before=W.slice(),lie=L;
    let pad=.225,knees;
    for(let pass=0;pass<3;pass++){
     settle(pad,1,0);limbs(pad,1);
     if(pass===2)knees=both.map(([s])=>({at:pos(s+'Leg'),high:.061}));
     pad+=v.bench.measure(seat,q.dz/scale+deep-edge,q.front/scale,knees);
     W.set(before)
    }
    v.contact={q,scale,height:seat,pad,version,knees}
   }
   settle(v.contact.pad,weight,back);
   if(back)rot('Hips',X,-.807*back);
   limbs(v.contact.pad,weight);
   const bend=sin(Math.PI*weight),breath=.011*sin(1.46*t);
   const look=(1-.5*back)*(.23*smooth((sin(t*.41)-.35)/.5)-.2*smooth((sin(t*.33+2.1)-.45)/.5));
   body((.082-.048*back)+.62*bend+breath,.042*sin(t*.58)*(1-back),0,.048+.063*back+.025*sin(t*1.2)-.12*bend);
   rot('Neck',Y,look*(1-bend));
   const deck14=pos('Hips');
   for(let i=0;i<2;i++){
    const [s,g]=both[i],knee=pos(s+'Leg'),support=v.contact.knees[i].high;
    const from=knee[1]+support+(female?.052:.05)+(female?.005:.009)*smooth((scale-1)/.10);
    // Rest the hands along the thighs at whatever angle those have.
    const hip=pos(s+'UpLeg'),slope=Math.max(-.5,Math.min(.5,(knee[1]-hip[1])/Math.max(.1,knee[2]-hip[2])));
    let hand=[knee[0]+.039*g,from-.09*slope,knee[2]-.135],aim=[-.23*g,-.10+slope,1],curl=.23;
    if(L&&q.recline){
     // Push off the cushion beside the hips while the legs swing over.
     const w=smooth(L/.34),side=[deck14[0]+g*.264,seat+.158,deck14[2]+.098+g*.037];
     hand[1]=Math.min(hand[1],deck14[1]+.12);
     hand=[hand[0]+(side[0]-hand[0])*w,hand[1]+(side[1]-hand[1])*w+.06*sin(Math.PI*w),hand[2]+(side[2]-hand[2])*w];
     aim=[-.23*g*(1-w),(-.10+slope)*(1-w)-.21*w,1];curl=.23-.1*w
    }
    arm(s,hand,aim,curl,[-g,0,-.26*(1-back)])
   }
  }
  function restOnSeat(q,t){
   if(q.v14&&v.bench&&q===group.userData.bench)return seat14(q);
   const scale=group.scale,rest=q.recline;
   const x=k*(q.dx||0)/scale.x,z=k*(q.dz||0)/scale.z;
   const base=((q.seatHeight??.48)-group.position.y)/scale.y;
   const dy=k*(base+.124-pos('Hips')[1]);
   for(let j=0;j<v.body.n;j++){
    W[16*j+12]+=x;W[16*j+13]+=dy;W[16*j+14]+=z
   }
   const breath=.011*sin(1.46*t);
   if(rest){
    rot('Hips',X,q.flat?-1.56:-.807);
    body(.034+breath,0,0,q.flat?-.54:.111);
    rot('Neck',Y,.107*sin(.65*t));
    for(const [s,g] of both){
     reach(s+'UpLeg',s+'Leg',s+'Foot',[x+.128*g,base+.124,z+.836+.023*g],[g*.104,1,.16]);
     direct(s+'Foot',s+'ToeBase',[g*.104,.88,.536]);
     arm(s,[x+g*.264,base+.158,z+(q.flat?-.246:.098)+g*.037],[0,-.21,1],.13)
    }
   }else{
    body(.082+.163*sin(Math.PI*k)+breath,.042*sin(t*.58),0,.048+.025*sin(t*1.2));
    for(const [s,g] of both){
     reach(s+'UpLeg',s+'Leg',s+'Foot',[x+.138*g,.1135+(q.footrest||0)/scale.y,z+.483+.023*g],[g*.075,.32,1]);
     direct(s+'Foot',s+'ToeBase',[.077*g,-.48,.846]);
     // Spectators share the bench IK, including fixed ankle targets.
     // Blend their arms up during a rally without lifting the seat.
     const wave=q.cheer18?smooth(q.cheer18)*(.82+.18*sin(8.7*t+g)):0;
     arm(s,[x+(.197+.14*wave)*g,base+.242+wave*1.14,z+.318+.018*g-.174*wave],[-.29*g,-.411+wave*1.54,1-.85*wave],.13+wave*.58)
    }
   }
  }
  function crouch(drop,shift=0,slide=0){
   // Drop and slide already include the blend. Solve the planted feet
   // fully here so they stay above the floor midway through sitting.
   const weight=k;k=1;
   for(let i=0;i<v.body.n;i++){W[16*i+12]+=shift;W[16*i+13]-=drop}
   for(const [s,g] of both){
    const ankle=s+'Foot',p=pos(ankle);
    const step=slide*(g===1?.95:.78);
    const f=[p[0]-shift+slide*.12*g,p[1]+drop+.046*slide,p[2]+step];
    reach(s+'UpLeg',s+'Leg',ankle,f,[g*.13,seated?slide:0,1-slide]);
    direct(ankle,s+'ToeBase',[.06*g,-.50+1.45*slide,.86-.42*slide])
   }
   k=weight
  }
  if(nudge25){
   // Open hands, two alternating footfalls, then brush each shoulder.
   // Do not touch movement, jump state or the equipped item transforms.
   let age=nudge25.age;
   if(nudge25.retaliation){
    // Land hard, stay down through the taunt, brace with both hands
    // and recover as the visitor waves goodbye.
    age=age<.82?age:Math.max(.82,age-1.10);
    const fall=smooth(age/.43),rise=smooth((age-1.08)/1.49),onDeck=fall*(1-rise);
    const flail=smooth(age/.08)*(1-smooth((age-.34)/.39));
    const tuck=smooth((age-.83)/.74)*(1-smooth((age-1.94)/.76));
    const brace=smooth((age-1.10)/.46)*(1-smooth((age-1.93)/.49));
    k=smooth(age/(v.body.island709?.13:.065))*(1-smooth((age-2.66)/.23));
    body(.36*tuck-.18*flail,.17*nudge25.side*flail,-.22*nudge25.side*flail,-.12);
    for(const [side,sign] of both){
     const f=pos(side+'Foot');
     const beat=flail*Math.max(0,sin(age*18+(sign>0?Math.PI:0)));
     reach(side+'UpLeg',side+'Leg',side+'Foot',[f[0]+.08*sign*tuck,f[1]+.17*beat+.24*tuck*(v.body.island709?1-rise:1),f[2]+.28*beat+.31*tuck],[sign*.10,.13,1]);
     arm(side,[sign*(.34+.34*flail+.24*onDeck-.25*tuck),1.15+.42*flail,-.06+.32*tuck],[sign*.16,.41,1],.10)
    }
    const hip=pos('Hips'),axis=[nudge25.forward,0,-nudge25.side];
    turn(W,r.kids[r.i.Hips],hip,axis,1.48*onDeck);
    const offset=(.155-hip[1])*onDeck+.11*sin(Math.PI*smooth(age/.44))-.14*brace;
    for(let i=0;i<v.body.n;i++)W[16*i+13]+=offset;
    // Roll up through a seated crouch with both hands planted on the deck,
    // then transfer weight to the feet before lifting the hands.
    if(brace>.003){
     k=brace;
     for(const [side,sign] of both){
      reach(side+'UpLeg',side+'Leg',side+'Foot',[sign*.13,.112,.29+.18*sign*nudge25.side],[sign*.16,.39,1]);
      arm(side,[sign*.34,.12,.39],[-sign*.12,.10,1],.06)
     }
    }
    if(v.body.island709){
     // Heels rest on the boards. A flat shoe needs more room below the
     // ankle than one lying on its heel with the toes up.
     k=1;
     for(const [side] of both){
      const p=pos(side+'Foot'),toe=sub(pos(side+'ToeBase'),p);
      const low=.132-.036*smooth((toe[1]+.07)/.14);
      if(p[1]>=low&&p[1]+toe[1]>=.05)continue;
      p[1]=Math.max(p[1],low);toe[1]=Math.max(toe[1],.058-p[1]);
      const knee=sub(pos(side+'Leg'),pos(side+'UpLeg'));
      reach(side+'UpLeg',side+'Leg',side+'Foot',p,plus(knee,[0,.5,.15]));
      direct(side+'Foot',side+'ToeBase',toe)
     }
    }
    return
   }
   if(nudge25.punch){
    if(nudge25.counter&&age>.67){
     const t=age-.29;
     const jeer=smooth((t-.38)/.28)*(1-smooth((t-2.49)/.35));
     const laugh=smooth((t-2.04)/.15)*(1-smooth((t-2.77)/.26));
     const wave=smooth((t-2.69)/.29)*(1-smooth((t-3.66)/.32));
     k=Math.max(jeer,laugh,wave);
     body(.27*jeer+(.19+.12*sin(25*t))*laugh,-.17*jeer,.05*sin(t*8),.22*jeer);
     arm('Left',[.28,.99,.27],[.57,.29,-.36],.26);
     arm('Right',[-.19-.32*wave+.125*wave*sin(16*t),1.07+.83*wave+.12*jeer,.62-.41*wave-.4*laugh],[-.72,-.27,.38],.45*jeer);
     if(nudge25.water)for(let i=0;i<v.body.n;i++)W[16*i+13]-=.72;
     return
    }
    const wind=smooth(age/.182)*(1-smooth((age-.183)/.103));
    const strike=smooth((age-.165)/.125)*(1-smooth((age-.321)/.285));
    k=smooth(age/.078)*(1-smooth((age-.49)/.17));
    body(-.14*wind+.23*strike,.32*wind-.37*strike,-.031);
    if(nudge25.counter){
     const tuck=wind*(1-strike);
     for(const [side,sign] of both){
      const f=pos(side+'Foot');
      reach(side+'UpLeg',side+'Leg',side+'Foot',[f[0]+.07*sign,f[1]+(sign>0?.21:.10)*tuck,f[2]+.27*sign*tuck],[sign*.2,.10,1]);
     }
    }
    const soles=v.body.island709&&!nudge25.counter&&!moving&&both.map(([side])=>[side+'Foot',pos(side+'Foot'),sub(pos(side+'ToeBase'),pos(side+'Foot'))]);
    for(let i=0;i<v.body.n;i++)W[16*i+14]+=.143*strike;
    if(soles){
     // Step into it. The left foot leads and takes the weight, the right
     // one drives from where it stands. Neither slides with the hips.
     const step=smooth(age/.20),back=smooth((age-.43)/.23),lead=step*(1-back);
     const off=Math.sin(Math.PI*step)+Math.sin(Math.PI*back);
     k=1;
     for(const [foot,p,toe] of soles){
      const front=foot[0]==='L',side=front?'Left':'Right';
      for(let i=0;front&&i<3;i++)p[i]+=[.01,.045*off,.17*lead][i];
      reach(side+'UpLeg',side+'Leg',foot,p,[front?.12:-.18,0,1]);
      direct(foot,side+'ToeBase',toe)
     }
    }
    if(v.body.island709){
     // Fade whole poses in and out on this rig, never single joints. A
     // half-weighted solve folded the elbow through the shoulder. Chamber
     // the fist beside the ribs with the elbow behind it, then drive it out.
     k=1;
     arm('Right',[-.34+.18*strike+nudge25.side*.53*strike,1.25-.12*wind+.088*strike,.21-.16*wind+.72*strike],[-.03,.01,.8],.98,X,null,[-.4,-.2,-1])
    }else
    arm('Right',[-.34+.18*strike+nudge25.side*.53*strike,1.27+.068*strike,.19-.44*wind+.74*strike],[-.03,.01,.8],.98,X);
    arm('Left',[.245,1.16+.17*wind,.29+.067*strike],[.06,.72,.51],.63);
    if(nudge25.water)for(let i=0;i<v.body.n;i++)W[16*i+13]-=.72;
    return
   }
   if(nudge25.fall){
    if(nudge25.launch){
     // Hold the feet-up pose in flight and blend into the usual landing.
     const time=age/flightSeconds;
     age=time<1?.78*smooth(time/.88)+.055*sin(time*21)*sin(Math.PI*time):.78+age-flightSeconds;
    }
    // Stagger with windmilling arms, land on the back with a quick
    // bicycle kick, then tuck the knees in to get back on both feet.
    const fall=smooth((age-.17)/.61),rise=smooth((age-1.25)/1.04);
    const down=fall*(1-rise);
    const flail=smooth(age/.14)*(1-smooth((age-.58)/.24));
    const hop=.31*sin(Math.PI*smooth((age-.27)/.51));
    const kick=smooth((age-.77)/.12)*(1-smooth((age-1.15)/.22));
    const tuck=smooth((age-1.21)/.29)*(1-smooth((age-1.67)/.52));
    const bump=.064*sin(Math.PI*smooth((age-.78)/.21));
    k=smooth(age/.08)*(1-smooth((age-2.05)/.29));
    body(-.13*flail+.37*tuck,.14*flail*cos(age*16),.21*flail*sin(age*17),.16*kick);
    for(const [side,sign] of both){
     const spin=age*21+(sign>0?Math.PI:0);
     arm(side,[sign*(.31+.29*flail+.32*down-.35*tuck),1.15+flail*(.23+.54*sin(spin))-.13*down,.20+.43*flail*cos(spin)+.23*tuck],
      [sign*.22,.43,1],.12);
     const foot=pos(side+'Foot');
     const step=flail*Math.max(0,sin(age*20+(sign>0?Math.PI:0)));
     const pedal=kick*(.5+.5*sin(spin*.92));
     reach(side+'UpLeg',side+'Leg',side+'Foot',[
      foot[0]+sign*(.042*flail+.063*tuck),foot[1]+.19*step+.22*pedal+.22*tuck,
      foot[2]-.22*step+.63*pedal+.37*tuck
     ],[sign*.13,.10,1])
    }
    const hip=pos('Hips');
    turn(W,r.kids[r.i.Hips],hip,X,-1.49*down);
    const height=hop+bump+(.136-hip[1])*down-.055*flail*(1-fall);
    for(let i=0;i<v.body.n;i++)W[16*i+13]+=height;
    return
   }
   if(nudge25.shove){
    const extend=smooth(age/.135)*(1-smooth((age-.185)/.259));
    k=extend;
    body(.235,nudge25.side*.46,-.036,-.08);
    for(const [side,sign] of both)arm(side,[sign*.174+nudge25.side*.57,1.28,.785],[sign*.09,.94,.36],.12,X)
   }else{
    const recoil=smooth(age/.121)*(1-smooth((age-.22)/.375));
    const left=smooth((age-.555)/.155)*(1-smooth((age-.816)/.206));
    const right=smooth((age-.999)/.15)*(1-smooth((age-1.235)/.23));
    k=smooth(age/.085)*(1-smooth((age-1.27)/.32));
    body(-.34*recoil+.137*(left+right),.19*(right-left),.097*recoil,.113);
    for(const [side,sign] of both){
     const brush=sign<0?left:right,pulse=sin(23*age)*brush;
     const ankle=side+'Foot',a=pos(ankle);
     const foot=sin(Math.PI*Math.min(1,Math.max(0,(age-(sign<0?0:.215))/.25)));
     if(foot>0)reach(side+'UpLeg',side+'Leg',ankle,[a[0]+.035*sign*foot,a[1]+.112*foot,a[2]-.151*foot],[sign*.09,.07,1]);
     arm(side,[sign*(.31+.298*recoil-.52*brush),1.053+.36*recoil+.352*brush+.067*pulse,.254+.095*recoil],[sign*.17,.4,1],.21)
    }
   }
   return
  }
  if(mount){
   k=1;
   const sc=group.scale,o=group.position;
   const local=(x,y,z)=>[(x-o.x)/sc.x,(y-o.y)/sc.y,(z-o.z)/sc.z];
   // Wrist and palm are different joints. Solve a neutral wrist first,
   // then use the measured palm offset to wrap the fingers around the bar.
   function grasp684(side,target,axis,thumb,curl){
    const wrist=sub(target,mul(unit(axis),.092/sc.y));
    arm(side,wrist,axis,v.body.island709?curl:0,thumb);
    arm(side,plus(wrist,sub(target,palm(side))),axis,curl,thumb);
    if(v.body.island709&&curl>.73)arm(side,plus(pos(side+'Hand'),sub(target,palm(side))),axis,curl,thumb)
   }
   // Orient the thumb along the moving grip and close the fingers
   // around it. A forward solve from the wrist limit can swap sides
   // at a tight elbow. Solve the wrist using the palm's measured
   // offset in the hand frame, then rotate in that same frame.
   function sternPalm(side,goal,angle,inward,hold){
    const upper=side+'Arm',fore=side+'ForeArm',n=side+'Hand',i=r.i[n]*16;
    const g=side==='Right'?-1:1;
    const column=j=>[W[i+j],W[i+j+1],W[i+j+2]];
    const palmDelta=sub(palm(side),pos(n));
    const coefficients=[0,4,8].map(j=>dot(column(j),palmDelta));
    const ideal=[-g*sin(inward),cos(inward)*sin(angle),cos(inward)*cos(angle)];
    // Follow the forearm with a soft bend. Project a fixed guide
    // into the wrist plane so the fingers curl around the grip.
    const inwardAxis=unit([1,.055*g*hold,.08*g*hold]);
    const pole=[g*(.89+.34*hold),-.96,-.96];
    let wrist=sub(goal,mul(ideal,.089)),thumb,fingers;
    for(let pass=0;pass<4;pass++){
     reach(upper,fore,n,wrist,pole);
     const forearm=unit(sub(pos(n),pos(fore)));
     fingers=unit(plus(mul(forearm,.74),mul(ideal,.26)));
     thumb=unit(cross(fingers,inwardAxis));
     const across=cross(thumb,fingers);
     const offset=plus(mul(across,coefficients[0]),plus(mul(fingers,-coefficients[1]),mul(thumb,coefficients[2])));
     wrist=sub(goal,offset)
    }
    const from=column(8),crossed=cross(from,thumb),sine=norm(crossed);
    if(sine>1e-6)rot(n,mul(crossed,1/sine),Math.atan2(sine,dot(from,thumb)));
    else if(dot(from,thumb)<0)rot(n,column(0),Math.PI);
    const forward=mul(column(4),-1);
    rot(n,thumb,Math.atan2(dot(thumb,cross(forward,fingers)),dot(forward,fingers)));
    if(norm(sub(palm(side),goal))>.001)reach(upper,fore,null,goal,sub(pos(fore),pos(upper)),()=>palm(side));
    v.fingers[g<0?0:1]=.17+.61*hold
   }
   // Set the leading foot on the outer sponson, bring the far leg
   // over the tube and move both palms onto their actual handles.
   if(mount.transfer?.phase>0){
    const {phase:a,step,walk,rise,dir,out,flank,turn:yaw,height}=mount.transfer;
    const s=dir*(out?-1:1),u=1-a,fem=v.body.url==='board-fem';
    const between=(p,q)=>smooth((u-p)/(q-p)),blend=(p,q,w)=>plus(p,mul(sub(q,p),w));
    // Work on the craft. The avatar pivot slides alongside it, so bring
    // each contact on the vinyl back into the pivot's own frame.
    const cs=cos(yaw),sn=sin(yaw),side0=(out?-1:1)*flank;
    const craft=(x,y,z)=>local((x-side0)*cs-z*sn,y-height,z*cs+(x-side0)*sn);
    const sole=.322+(fem?.134:.129)*sc.y,near=between(.02,.34),far=between(.42,.93);
    // Stand on the near float before the weight goes across the saddle.
    const hip=pos('Hips'),stand=plus(hip,[0,-.03*near,0]);
    const crest=craft(s*(.52-.30*between(.38,.72)),sole+(fem?.70:.74)*sc.y,-.03);
    const over=blend(blend(stand,crest,between(.10,.50)),craft(0,.68,0),between(.52,1));
    const shift=sub(over,hip);
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j];
    // A waist-deep walk, five short strides for each two metres.
    const gait=walk*8*Math.PI,lean=sin(Math.PI*between(.05,.98));
    body(.225*u+.30*lean+.097*step,step*.094*sin(gait)-.10*s*lean,-.10*s*sin(Math.PI*far),-.11*u-.16*lean);
    for(const [side,g] of both){
     const trail=g!==s,w=trail?far:near,foot=side+'Foot',arc=sin(Math.PI*w);
     const swing=g*sin(gait)*step;
     const down=plus(pos(foot),mul(shift,-1));
     const start=[down[0],down[1]+.15*step*Math.max(0,g*cos(gait)),down[2]+.31*swing];
     const target=blend(start,craft(g*.455,sole,.17),w);
     const lift=trail?.52*arc:.24*arc;
     const ankle=plus(target,[0,lift/sc.y,(trail?-.10:.04)*arc]);
     reach(side+'UpLeg',side+'Leg',foot,ankle,[g*(.34+.5*arc),.53*w,1]);
     direct(foot,side+'ToeBase',[g*.12,-flat23,1]);
     // The near hand takes its handle first and guides the climb.
     const hold=between(trail?.16:.05,trail?.42:.28);
     const free=plus(pos(side+'Arm'),[g*.10,-.50,.07-.22*swing]);
     const grip=craft(g*.175,.80,.445);
     const bar=unit([.08*g,-.35-.65*(1-hold),.96*hold+.05]),thumb=unit([-g*hold,0,1-hold]);
     const wrist=blend(free,sub(grip,mul(bar,.092/sc.y)),hold);
     arm(side,wrist,bar,.75+.58*hold,thumb);
     if(hold)arm(side,plus(wrist,mul(sub(grip,palm(side)),hold)),bar,.75+.58*hold,thumb)
    }
   }else if(mount.boatStep?.ladder){
    const L=mount.boatStep.ladder,{age,hardware:h}=L;
    const hip=pos('Hips'),rise=(v.body.url==='board-fem'?.134:.129)*sc.y;
    const ease=(start,end)=>smooth((age-start)/(end-start));
    const curve=(a,b,t)=>a+(b-a)*t;
    const tall=smooth((sc.y-.686)/.445);
    const tread=(sign)=>{
     const right=sign<0,level=right?[.595,h.rungs[0],h.rungs[2],-.476,-.739]:[.595,h.rungs[1],h.rungs[3],-.701,-.818];
     const times=right?[.035,.29,.55,.79]:[.162,.423,.68,.87];
     let y=.595,z=-3.195,x=h.u+sign*.105,step=0;
     for(let i=0;i<4;i++){
      const t=ease(times[i],times[i]+(i===3?.128:.125));
      y+=t*(level[i+1]-level[i]);
      if(!i)z=curve(z,h.v-(.124+.033*tall),smooth(t*1.18));
      if(i===2)z=curve(z,h.v-.367,t);
      if(i===3)z-=t*.14;
      step+=Math.sin(t*Math.PI)
     }
     return {x,y:y+step*.075,z:z-step*.108}
    };
    const soles=[tread(-1),tread(1)];
    const brace=ease(0,.148)*(1-ease(.68,.966));
    const pelvis=curve(.595+hip[1]*sc.y,.529+hip[1]*sc.y*.816,ease(0,.17))
     -.161*ease(.16,.29)-.231*ease(.28,.42)-.228*ease(.408,.55)-.251*ease(.54,.68)
     -.321*ease(.675,.83)-.221*ease(.78,1);
    const target=local(0,curve(pelvis,-.195,L.out)-L.y,0);
    const shift=sub(target,hip);
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j];
    body((.47+.245*tall)*brace+.24*L.out,-.091*brace,.064*brace,-.085*brace);
    for(const [i,[side,g]] of both.entries()){
     const foot=soles[i];
     const ankle=local(foot.x-L.x,foot.y+rise-L.y,foot.z-L.z);
     reach(side+'UpLeg',side+'Leg',side+'Foot',ankle,[g*.28,.21,1]);
     direct(side+'Foot',side+'ToeBase',[g*.084,-.74,1]);
     const right=g===-1;
     const hold=right?ease(.015,.127)*(1-ease(.645,.82)):ease(.44,.650)*(1-ease(.76,.91));
     // Slide down the return curve as the shoulder passes the top
     // corner. A shorter swimmer reaches lower on the very same rail.
     const shoulder=pos(side+'Arm');
     const extension=curve(ease(.092,.245),ease(.038,.195),1-tall);
     const low=h.grip[0],bend=h.grip[1],top=h.grip[2];
     const targetY=curve(top[0],shoulder[1]*sc.y+L.y+.034,extension);
     const y=right?Math.max(low[0],Math.min(top[0],targetY)):.631;
     const u=(y-low[0])/(bend[0]-low[0]),w=(y-bend[0])/(top[0]-bend[0]);
     const z=right?curve(h.grip[3][1],y>bend[0]?curve(bend[1],top[1],w*w):curve(low[1],bend[1],u),extension):h.v;
     const grip=local((right?h.railU:-.439)-L.x,y-L.y,z-L.z);
     const free=local(g*(.25+.09*brace)*sc.y,(.87-.03*brace+.38*ease(.604,.812))*sc.y,.09+.19*brace+.13*ease(.67,.84));
     const aim=plus(free,mul(sub(grip,free),hold));
     const rest=-1.19+.58*brace+.69*ease(.60,.83);
     const gripAngle=right?curve(.64,.055,ease(.145,.33)):curve(-.6,.26,ease(.54,.76));
     sternPalm(side,aim,curve(rest,gripAngle,hold),-.08+.30*hold,hold)
    }
   }else if(mount.boatStep?.stern){
    const {step,stride,seated,wheel}=mount.boatStep;
    const fem=v.body.url==='board-fem';
    const shift=sub(local(0,.53,0),pos('Hips'));
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j]*seated;
    body(.067*seated+.048*stride+.22*sin(seated*Math.PI),.043*stride*sin(step),0,-.025*seated);
    for(const [side,g] of both){
     const swing=stride*g*sin(step),rise=stride*Math.max(0,g*cos(step));
     const lift=(fem?.140:.131)*sc.y;
     const foot=local(g*(.105+.055*seated),lift+(.13-lift)*seated+rise*.072,.42*seated+.204*swing);
     reach(side+'UpLeg',side+'Leg',side+'Foot',foot,[g*.22,.21+.64*seated,1]);
     direct(side+'Foot',side+'ToeBase',[g*(.084+.036*seated),-.74+.62*seated,1]);
     const base=local(g*.25*sc.y,(.87+.031*rise)*sc.y,.09-.16*swing);
     const target=local(g*(wheel?.189:.18),.841,wheel?.426:.43);
     const aim=plus(base,mul(sub(target,base),seated));
     sternPalm(side,aim,-1.19+1.15*seated,-.08+.12*seated,seated)
    }
   }else if(mount.boatStep){
    const {seated:a,stride,step,climb}=mount.boatStep;
    const shift=sub(local(0,.53,0),pos('Hips'));
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j]*a;
    body(.067*a+.17*stride+.14*sin(a*Math.PI),.07*stride*sin(step),0,-.025*a);
    for(const [side,g] of both){
     const swing=stride*g*sin(step),rise=stride*Math.max(0,g*cos(step));
     const foot=local(g*(.12+.04*a),.11+.02*a+rise*(climb?.31:.175),.42*a+.24*swing);
     reach(side+'UpLeg',side+'Leg',side+'Foot',foot,[g*.22,.68,1]);
     direct(side+'Foot',side+'ToeBase',[g*.12,-.12-.18*rise,1]);
     const palm=local(g*(.18+.21*stride),1.01-.17*a+(climb?.21:.04)*stride,.40*a-.19*swing+.12*stride);
     arm(side,palm,[.08*g,-.7,.19+.68*a],1.33*a,X)
    }
   }else if(mount.tube||mount.tubeDrive){
    // Keep the seat and hands attached to the inflatable while the
    // hips and shoulders absorb a crossing. Both seats use the same rig.
    const driver=!!mount.tubeDrive,air=smooth((mount.air||0)/1.25);
    const lean=Math.max(-.21,Math.min(.21,(mount.bank||0)*.75));
    // Unload the saddle over a crest and fold into the landing. The chest
    // takes the chop while the grips and both soles stay on the vinyl.
    const land=mount.impact||0,chop=driver?0:(mount.lift||0)*(1-air)*(.022*sin(7.3*(mount.age||0))+.014*sin(11.9*(mount.age||0)));
    const seat=local(0,driver?.53:.68+.055*air,0),shift=sub(seat,pos('Hips'));
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j];
    body(driver?.067:.225+.17*smooth((.84-sc.y)/.18)-.05*air+.19*land+chop,.04*lean,-lean,driver?-.025:-.11-.07*air-.10*land-chop);
    for(const [side,g] of both){
     const ankle=driver?local(g*.16,.13,.42):local(g*.455,.322+(v.body.url==='board-fem'?.134:.129)*sc.y+air*.03,.17);
     reach(side+'UpLeg',side+'Leg',side+'Foot',ankle,driver?[g*.22,.85,1]:[g*.34,.53,1]);
     direct(side+'Foot',side+'ToeBase',[g*.12,driver?-.12:-flat23,1]);
     const wheel=driver&&mount.wheel23!==false;
     const grip=driver?local(g*(wheel?.189:.18),.841,wheel?.426:.43):local(g*.175,.80,.445);
     grasp684(side,grip,[.08*g,-.35,.96],wheel?Y:[-g,0,0],1.33)
    }
   }else if(mount.launch!=null){
    const age=mount.launch,hold=smooth(mount.open/.70),fly=smooth((age-6.16)/.19);
    const load=smooth((age-4.6)/1.47)*(1-fly);
    if(!fly){
     const reach=smooth((age-.43)/.11)*(1-smooth((age-.70)/.26)),push=mount.press||0;
     crouch(.24*load+.035*push);
     body(.29*load+.16*reach+.038*push,-.14*reach,0,-.24*load-.09*reach);
     if(reach>0){
      // Let the arms leave their swing and return to it gradually.
      k=smooth(reach/.2);
      grasp684('Right',local(-.235+.235*reach,1.01+.47*reach-.099*push,.1+.59*reach),[0,-.24,.97],X,.17);
      arm('Left',local(.26,1.02+.08*reach,-.13*reach),[.04,-.93,-.19],.26);
      k=1
     }
     if(load>0){k=smooth(load/.4);for(const [side,g] of both)arm(side,local(.28*g,1.04-.21*load,-.4*load),[g*.12,-.94,-.36],.7);k=1}
    }else{
     const settle=mount.settle||0;
     body(.10*fly-.19*hold+.17*settle,mount.bank*.12,-mount.bank*.065,-.19+.27*hold-.14*settle);
     // Suspend the body from the grip instead of extending a short avatar's
     // arms. Shoulder height varies with the outfit, build and torso angle.
     const level=(pos('RightArm')[1]+pos('LeftArm')[1])*.5;
     const dy=hold*(local(0,1.90,0)[1]-.386-level);
     for(let i=0;i<v.body.n;i++)W[16*i+13]+=dy;
     for(const [side,g] of both){
      // Seat the palm behind the rubber, between the thumb and fingers.
      // The knuckles wrap over the grip as the elbow takes the load.
      const goal=local(g*(.60-.28*hold),1.05+(.85-.018*sc.y)*hold,.132*hold-.24*(1-hold));
      grasp684(side,goal,[g*(.62-.51*hold),-.25+1.17*hold,.48+.36*hold],[-g,0,0],.21+1.19*hold);
      const leg=.12+.15*hold+.035*sin(age*3+g)+Math.max(0,dy)*sc.y;
      const ankle=local(g*.165,leg*(1-settle)+.095*settle,(-.22+.16*g*hold)*(1-settle));
      reach(side+'UpLeg',side+'Leg',side+'Foot',ankle,[g*.18,.1,1]);
      direct(side+'Foot',side+'ToeBase',[g*.1,-.62+.41*settle,.74+.23*settle])
     }
    }
   }else if(mount.side){
    crouch(.046);body(.186,0,0,-.115);
    for(const [side,g] of both)arm(side,local(.176*g,1.207,.425),[.07*g,.12,1],1.2,Y)
   }else{
    if(mount.land){
     const {hop,brace,step,stride}=mount.leg;
     const release=mount.land;
     if(brace)crouch(.189*brace);
     body(.14*hop+.21*brace+.097*step,.08*step*sin(stride),0,-.11*brace);
     for(const [side,g] of both){
      const foot=side+'Foot',swing=g*step*sin(stride);
      if(hop||step){
       const ankle=local(g*(.145+.063*hop),.122+hop*(.25+.074*g)+.164*step*Math.max(0,g*cos(stride)),.22*swing+.17*g*hop);
       reach(side+'UpLeg',side+'Leg',foot,ankle,[g*.16,.21,1]);
       direct(foot,side+'ToeBase',[.10*g,-.39-.17*hop,1])
      }
      const armTip=local(g*(.336-.052*release+.36*hop),1.533-.641*release+.37*hop,.155*(1-release)+.23*hop-.22*swing-.16*brace);
      // Keep the elbows behind the hands as they drop, swing out and settle.
      arm(side,armTip,[.19*g,.56-1.4*release,.85-.51*release],1.35*(1-release),null,null,[.62*g,-.30-.7*(1-release),-1])
     }
     return
    }
    const w=smooth(mount.lift);
    const shift=mul(sub(local(0,.9,0),pos('Hips')),w);
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j];
    body(-.19*w,.05*mount.bank,0,.108*w);
    for(const [side,g] of both){
     grasp684(side,local(.336*g,1.533,.155),[.19*g,.56,.85],Y,1.35);
     const foot=side+'Foot',target=local(g*.18,.26+.06*g*mount.bank,.5);
     reach(side+'UpLeg',side+'Leg',foot,plus(mul(pos(foot),1-w),mul(target,w)),[g*.13,.12,1]);
     direct(foot,side+'ToeBase',[.10*g,-.39-.30*w,1])
    }
   }
   return
  }
  const sail=group.userData.sail25;
  if(sail){
   const cloth=sail.mode==='hoist'&&job?.key==='patch_sail'&&job.progress<.212;
   if(!cloth)clearMission(group);
   k=1;
   const {scale,position}=group;
   const local=([x,y,z])=>[(x-position.x)/scale.x,(y-position.y)/scale.y,(z-position.z)/scale.z];
   const seated=sail.mode==='helm',push=sail.mode==='push';
   const grip=push?smooth((sail.reach-.65)/.35)*(1-smooth(sail.hop/.19)):seated?1:sail.clip;
   if(seated){
    const shift=sub(local(sail.seat),pos('Hips'));
    for(let i=0;i<v.body.n;i++)for(let j=0;j<3;j++)W[16*i+12+j]+=shift[j];
    body(.285,0,-.06*(sail.hands[1][1]-sail.hands[0][1]),-.061)
   }else if(push){
    const lean=(.36+.074*sail.effort)*grip;
    crouch((.08+.02*sail.effort)*grip);
    body(lean,0,.032*sail.effort,-.174*grip)
   }else{
    const sway=sin(sail.cycle*Math.PI*2);
    body(.104*sail.clip,.08*sway,-.026*sway,-.32*sail.clip);
   }
   for(let j=0;j<2;j++){
    const [side,g]=both[j];
    if(seated){
     reach(side+'UpLeg',side+'Leg',side+'Foot',local(sail.feet[j]),[g*.66,.28,1]);
     direct(side+'Foot',side+'ToeBase',[g*.06,-.48,.86])
    }else{
     const hop=push?sin(Math.PI*sail.hop):sin(Math.PI*sail.reach);
     const step=push?Math.PI*2*sail.stride:0;
     const foot=pos(side+'Foot');
     reach(side+'UpLeg',side+'Leg',side+'Foot',[g*.16,
      foot[1]+Math.max(0,sin(step)*g)*.118+hop*(.32+g*.14),
      g*.232*cos(step)*(push?grip:.35)+hop*.21],[.17*g,0,1]);
     direct(side+'Foot',side+'ToeBase',[.05*g,-.54,.87])
    }
    const goal=local(sail.hands[j]);
    const forward=push?[0,.89,.41]:[seated?.15*g:-g*.439,seated?-.18:.015,1];
    const direction=unit(forward);
    const span=seated?sub(sail.hands[1],sail.hands[0]):null;
    const thumb=push?[-g,0,0]:seated?[-span[1],span[0],0]:Y;
    const wrist=sub(goal,mul(direction,.092/scale.x));
    const curl=push?.18:seated?1.47:1.54-.94*smooth(Math.abs(sail.hands[j][0])/.078);
    if(grip<1){
     const armUp=push?.25:.45;
     arm(side,plus(mul(wrist,grip),mul([g*.318,1.067,armUp],1-grip)),forward,curl*grip,thumb)
    }else{
     arm(side,wrist,forward,curl,thumb);
     const error=sub(goal,palm(side));
     if(norm(error)>.002)arm(side,plus(wrist,error),forward,curl,thumb)
    }
    const pt=palm(side),out=sail.palms??=new Float32Array(6);
    out[3*j]=pt[0]*scale.x+position.x;
    out[3*j+1]=pt[1]*scale.y+position.y;
    out[3*j+2]=pt[2]*scale.z+position.z
   }
   if(cloth)foldPatch25(group,palm);
   return
  }
  if(surfStage==='kayak'){
   // Fix the pelvis to the sling seat before solving ankles and palms.
   // A stroke draws the submerged blade aft, then lifts it clear while
   // the other blade enters. Turning banks the boat, never the hips.
   k=1;
   const ride=group.userData.ride518,scale=group.scale;
   // In the double both paddlers sit down inside the shell, not on it.
   const sink=ride?.tandem?.085:0,sling=.27-sink;
   const local=(x,y,z)=>[(x-group.position.x)/scale.x,(y-group.position.y)/scale.y,(z-group.position.z)/scale.z];
   const hull=q=>[q[0]*scale.x+group.position.x,q[1]*scale.y+group.position.y,q[2]*scale.z+group.position.z];
   const island=v.body.island709,girl=v.body.url==='board-fem';
   const ankleY=.2795-sink+(girl?.058:.097)*scale.y+(girl?0:.008*smooth((scale.y-.908)/.17));
   const ankleZ=Math.min(girl?.502:.476,Math.max(.359,-.167+.694*scale.z));
   // Slide up on the sling until a shorter rider can brace both feet.
   const seatZ=-.191+Math.max(0,ankleZ+.191-.704*scale.z);
   const legFrame=()=>{
    for(const [s,g]of both){
     reach(s+'UpLeg',s+'Leg',s+'Foot',local(g*.129,ankleY,ankleZ),[g*.119,1,.12]);
     direct(s+'Foot',s+'ToeBase',[.054*g,.723,.61])
    }
   };
   const place=height=>{
    const shift=sub(local(0,height,island?seatZ:-.191),pos('Hips'));
    for(let i=0;i<v.body.n;i++){
     W[16*i+12]+=shift[0];W[16*i+13]+=shift[1];W[16*i+14]+=shift[2]
    }
    if(island)legFrame()
   };
   if(island&&v.bench){
    const prior=v.sling,version=v.bench.p.version;
    if(!prior||scale.y!==prior.scale||version!==prior.version||sink!==prior.sink){
     let height=sling+.195*scale.y;
     const before=W.slice();
     for(let pass=0;pass<2;pass++){
      place(height);
      height+=v.bench.measure((sling-group.position.y)/scale.y,(-.193-group.position.z)/scale.z,.17/scale.z)*scale.y;
      W.set(before)
     }
     v.sling={height,scale:scale.y,version,sink}
    }
   }
   place(island&&v.sling?v.sling.height:.398-sink);
   const speed23=ride?.speed??speed,pace=Math.min(1,Math.abs(speed23)/3.7);
   // The bow paddler of a double is handed the stroke of the pair.
   const paired=ride?.tandem==='bow';
   const phase=paired?ride.cycle23:(ride?.cycle23||0)+dt*(2.65+pace*2.72)*(speed23<0?-1:1);
   const raw=ride?.pull23||0,drive=paired?raw:raw+(smooth(4*pace)-raw)*(1-Math.exp(-dt*9));
   if(ride){ride.pull23=drive;ride.cycle23=phase}
   const dip=sin(phase)*drive,pull=cos(phase)*drive;
   body(.125+.063*drive-.031*drive*cos(phase*2),-.28*pull,-.1*dip,-.032);
   // Keep the touring stroke shallow enough to avoid an extreme wrist
   // angle. Let the shoulder span follow the body, within the grips.
   const width=island?Math.max(girl?.242:.244,(girl?.27:.289)*scale.y):.309;
   const center=island?[
    (.059+.087*smooth((scale.y-.65)/.46)-(girl?.014:0))*dip,
    .786-sink*.5+(girl?.022:0)+(girl?.345:.24)*(scale.y-1)+.035*drive*cos(phase*2),
    .177-(girl?.018:0)+.206*(scale.y-1)+.027*drive
   ]:[.137*dip,.793-sink*.5+.046*drive*cos(phase*2),.241+.034*drive];
   const dy=-.735*dip,dz=(island?(girl?.275:.293):.469)*pull;
   const axis=[Math.sqrt(1-dy*dy-dz*dz),dy,dz],grips=[];
   for(const [s,g] of both){
    if(!island){
     reach(s+'UpLeg',s+'Leg',s+'Foot',local(g*.129,.356-sink,.515),[g*.119,1,.12]);
     direct(s+'Foot',s+'ToeBase',[.054*g,.723,.61])
    }
    const goal=local(...plus(center,mul(axis,g*width)));
    // Overhand paddling grip. Keep both thumbs pointing inward along
    // the same moving shaft and avoid a sideways bend at either wrist.
    const thumb=mul(axis,-g);
    if(island){
     // Aim for a neutral wrist. Bias the elbow around the reach axis
     // toward the plane normal to the shaft, keeping both arms relaxed.
     const shoulder=pos(s+'Arm'),elbow=pos(s+'ForeArm'),wrist=pos(s+'Hand');
     const chainLen=norm(sub(wrist,elbow)),tip=sub(goal,mul(thumb,girl?.02:.021));
     const delta=sub(tip,shoulder),dir=unit(delta);
     const u=norm(sub(elbow,shoulder)),h=chainLen+(girl?.077:.085);
     const palmOffset=(girl?.0135:.0145)+.019/scale.x;
     const length=Math.hypot(h,palmOffset);
     const d=Math.max(Math.abs(u-length)+.001,Math.min(u+length-.001,norm(delta)));
     const along=(u*u-length*length+d*d)/(2*d),side=Math.sqrt(Math.max(0,u*u-along*along));
     const normal=sub(axis,mul(dir,dot(dir,axis))),span=norm(normal),n=unit(normal),b=cross(dir,n);
     const demand=dot(dir,axis)*(d-along)/Math.max(.0001,side*span);
     const turn=Math.max(-.92,Math.min(.92,demand));
     const pole=unit(plus(mul(n,turn),mul(b,-Math.sqrt(1-turn*turn))));
     const bend=plus(mul(dir,d-along),mul(pole,-side));
     const fore=unit(sub(bend,mul(axis,dot(axis,bend))));
     const aim=unit(sub(mul(fore,h),mul(cross(axis,fore),palmOffset)));
     const goalWrist=sub(tip,plus(mul(aim,girl?.077:.085),mul(cross(axis,aim),palmOffset)));
     arm(s,goalWrist,aim,1.59,thumb,null,pole);
     grips.push(hull(palm(s)));
     continue
    }
    const fore=[-.12*g,-.182-.14*g*dip,1];
    const forward=unit(sub(fore,mul(axis,dot(fore,axis))));
    const wrist=sub(goal,mul(forward,.077/scale.x));
    arm(s,wrist,forward,1.59,thumb);
    const offset=sub(goal,palm(s));
    if(norm(offset)>.005)arm(s,plus(wrist,offset),forward,1.59,thumb);
    grips.push(hull(palm(s)))
   }
   if(ride){
    const out=ride.paddle23??=new Float32Array(6);
    for(let j=0;j<3;j++){
     out[j]=.5*(grips[0][j]+grips[1][j]);out[j+3]=grips[1][j]-grips[0][j]
    }
   }
   return
  }
  if(climbing){
   const rail=group.userData.ladder23;
   if(rail){
    // Hand over hand. A hand and the opposite foot hold their rungs while
    // the body rises past, then reach two rungs up. Heights are measured
    // from the feet, so the grips stay on the steel at any body size.
    const sc=group.scale.y,{top,along,y,h}=rail,face=along-.20,rung=.32;
    const inland=smooth((.45-along)/.42),aboard=smooth((.1-along)/.9),step=y/(2*rung);
    const first=((h-.16)%rung+rung)%rung,snap=q=>first+rung*Math.round((q-first)/rung);
    k=1;body((.20-.10*aboard)*(1-aboard)+.05,.05*sin(step*Math.PI*2)*(1-inland),0,-.17*(1-inland));
    const hold=(offset,reachUp)=>{
     const q=step+offset,n=Math.floor(q),move=smooth((q-n-.48)/.52);
     return [2*rung*(n-offset+move)+snap(reachUp),sin(Math.PI*move)]
    };
    for(const [side,g] of both){
     const lead=g>0?0:.5;
     let [grip,open]=hold(lead,1.42*sc);
     // Past the last rung both hands take the returned side rails.
     const high=smooth((grip-h+.16)/.5);
     grip=Math.min(grip,h+.46);
     const out=smooth((.02-along)/.38),shoulder=pos(side+'Arm');
     const free=plus(shoulder,[g*.10,-.50,.05]);
     const bar=[g*(.20+.27*high)/sc,(grip-y)/sc,(face-.10*open)/sc];
     const palmTo=plus(mul(bar,1-out),mul(free,out));
     const hand=unit([-.10*g*high,.42*(1-out)-out,1-out]);
     const thumb=unit([-g*(1-high)*(1-out),high*(1-out),out]);
     arm(side,sub(palmTo,mul(hand,.088/sc)),hand,1.36*(1-out),thumb,null,[g*.85,-1,-.5]);
     const [tread,lift]=hold(lead+.5,.36);
     const ankle=pos(side+'Foot'),rest=ankle[1];
     const low=Math.min(tread,h-.16),onRung=[g*.13/sc,(low-y)/sc+rest+.04/sc,(face-.115-.11*lift)/sc];
     // Step across the lip one foot at a time.
     const cross=smooth(((g>0?.34:.02)-along)/.62),arc=sin(Math.PI*cross);
     const deck=[g*.105,Math.max(0,top)/sc+rest+(.13*arc)/sc,(.16*arc)/sc];
     const foot=plus(mul(onRung,1-cross),mul(deck,cross));
     reach(side+'UpLeg',side+'Leg',side+'Foot',foot,[g*.30,.10,1]);
     direct(side+'Foot',side+'ToeBase',[g*.08,-flat23*.9,.9])
    }
    return
   }
   // Grab high, draw one knee in as the arms pull, plant and stand.
   const t=climbing,pull=smooth((t-.13)/.54),step=sin(Math.PI*t);
   k=smooth(t/.11)*smooth((1-t)/.22);
   body(.16+.27*step,-.055*step,.058*step,-.12);
   for(const [s,g] of both){
    const lift=step*(g>0?.22:.48);
    arm(s,[g*.266,1.87-.96*pull-g*.054,.435+.11*step],[0,.5-pull,1],1.26);
    reach(s+'UpLeg',s+'Leg',s+'Foot',[g*.157,.123+lift,.16*step],[g*.15,0,1]);
    direct(s+'Foot',s+'ToeBase',[g*.08,-.55,.78])
   }
   return
  }
  function holdRail(reachOut=0,curl=1,lower=0,board=false){
   // Wrap the lower rail under the right arm. Let the opposite arm
   // continue its gait or perform the handoff with the compass.
   const out=reachOut;
   reach('RightArm','RightForeArm','RightHand',
    [-.313+.089*out,.982+.134*out-(board?.34:.075)*lower,.049+(board?.09:.534)*out+.17*lower],
    [-1,-.105,-.16]);
   direct('RightHand','RightHandMiddle4',[.31-.04*out,-.91+.74*out,.28+.72*out]);
   v.fingers[0]=.86*curl*k
  }
  if(job){
   if(job.kind==='coconut64'){
    clearMission(group);k=job.weight;
    if(k)job.solve({crouch,body,arm,reach,direct});
    return
   }
   const p=job.progress||0;
   if(job.kind==='boardGrab'||job.kind==='boardLaunch'||job.kind==='boardLand'){
    clearMission(group);
    const take=job.kind==='boardGrab',launch=job.kind==='boardLaunch';
    const out=take?smooth(p/.32)*(1-smooth((p-.39)/.51)):0;
    const bend=take?0:Math.sin(Math.PI*p);
    k=take?smooth(p/.16):1;
    if(bend)crouch(.108*bend);
    body(.18*out+.16*bend,-.125*out,-.04*out,.061*out);
    holdRail(out,take?smooth((p-.31)/.125):1,bend);
    arm('Left',[.267-.149*bend,1-.024*out-.076*bend,.038+.22*out+.28*bend],
      [-.15,-.36,1],launch?.48:.18);
    return
   }
   // The hand opens on release. Do not scale a physical item out of existence.
   k=job.carry||['returnCompass','compass','beacon','recovery','lightsReport','patient'].includes(job.kind)?1:
     .28+.72*smooth(p/.125)*smooth((1-p)/.123);
   performMission(group,job,{crouch,body,rot,arm,palm,water:surfStage==='swim'||surfStage==='paddle'});
   if(surfStage==='carry'){k=1;holdRail()}
   return
  }
  if(group.userData.scan173){
   const {u,v:reach}=group.userData.scan173;
   k=1;body(.083,-.14*u,.016*u,.24);
   arm('Right',[-.301-.167*u,.989-.038*reach,.332+.108*reach],[-.29*u,-.15,1],1.54);
   return
  }
  if(group.userData.rescuePose){
   // The same swimmer keeps a full rig through the ring, the passenger
   // saddle and the piggyback walk. Targets are in the rig's own space.
   const {mode,age}=group.userData.rescuePose;
   const pulse=sin(age*2.7);k=1;
   if(mode==='float'){
    const wave=sin(age*6);
    body(.04+.025*pulse,-.08,.03*wave,-.06);
    arm('Right',[-.38+.114*wave,1.815-.047*wave*wave,.129],[.48*wave,1,.1]);
    arm('Left',[.317,1.307,.267],[-.45,-.43,.87],.32);
    for(const [s,g] of both){
     direct(s+'UpLeg',s+'Leg',[g*.16,-1,.16+g*.18*pulse]);
     direct(s+'Leg',s+'Foot',[g*.03,-1,-.32+g*.24*pulse]);
     direct(s+'Foot',s+'ToeBase',[g*.04,-1,.25]);
    }
   }else{
    const seated=mode==='ski';
    body(seated?.16:.285,.045*pulse,.017*pulse,seated?-.039:-.073);
    rot('Neck',Y,.092*pulse);
    for(const [s,g] of both){
     reach(s+'UpLeg',s+'Leg',s+'Foot',seated?[g*.34,.436,.105]:[g*.305,.51,.055],[g*.59,-.11,1]);
     direct(s+'Foot',s+'ToeBase',[g*.08,seated?-.46:-.88,.9]);
     arm(s,seated?[g*.201,1.21,.614]:[g*.256,1.411,.402],[-g*.9,seated?-.15:-.49,.6],.83)
    }
   }
   return
  }
  if(group.userData.beachPose){
   k=1;
   const {role,age:t}=group.userData.beachPose;
   if(role==='photo139'){
    // Frame the view with a portrait phone. One hand carries it by
    // the right edge, thumb on the shutter, then lowers it to review.
    const lift=group.userData.beachPose.lift,press=group.userData.beachPose.press;
    const y=pos('RightArm')[1]-.35+.413*lift;
    body(.044-.026*lift,-.026,.009,.158*(1-lift)+.04*lift);
    arm('Right',[-.25+.16*lift,y,.245+.168*lift],[.13,.11,1],1.27,Y);
    rot('RightHand',X,.032*press);
    return
   }
   if(role==='day'){
    const m=group.userData.beachPose.motion;
    if(m.seat){
     k=smooth(m.seat);restOnSeat(m,t);
    }else if(m.browse){
     k=m.browse;
     // Look over the display with a small weight shift. Only an actual
     // wheel or vault action gets a reach and a follow-through.
     body(.027+.016*sin(.89*t),.074*sin(.72*t),-.013,.053+.035*sin(1.17*t));
     rot('Neck',Y,.164*sin(t*.83));
     const visit=m.activity;
     if(!m.pull&&visit&&Number.isFinite(visit.elapsed139)){
      const {topic,destination,elapsed139:u}=visit;
      const beat=(u%8.7),signal=smooth((beat-.85)/.7)*smooth((3.75-beat)/.77);
      if(topic==='talk'){
       // Each guest alternates a small explaining gesture with listening.
       const side=Math.floor(u/8.7)%2?'Left':'Right',sign=side==='Left'?1:-1;
       rot('Neck',X,.068*sin(5.7*u)*signal);
       if(signal>.001){
        k*=signal;
        arm(side,[sign*.28,1.19+.075*sin(5*u),.30+.03*sin(2.8*u)],[sign*.18,.46,.81],.19)
       }
      }else if((topic==='sand'||destination==='build')&&destination!=='dune'){
       const dig=smooth(u/1.06)*smooth((visit.duration139-u)/1.2);
       if(Number.isFinite(dig)&&dig>.001){
        k*=dig;crouch(.38*k,.024*k);body(.55,.067*sin(3*u),0,.28);
        arm('Right',[-.25,.36+.066*sin(3.15*u),.39+.12*cos(3.15*u)],[0,-.83,.47],.55);
        arm('Left',[.24,.57,.255],[.2,-1,.1],.2)
       }
      }else if(signal>.001&&['view','watch','shop','volley'].includes(topic)){
       k*=signal;
       arm('Right',[-.25,1.33+.1*sin(.88*u),.56],[.08,.1,.95],.27)
      }
     }
     if(m.pull){
      const v=m.pull;
      k*=smooth(v/.19)*smooth((1-v)/.23);
      arm('Right',[-.234,1.19+Math.sin(v*6.28)*.37,.279+.318*sin(v*3.14159)],[.31,-.21,1],.17)
     }
    }else if(m.court140){
     const kind=m.shot140,rdy=m.ready,tap=m.tap,low=kind==='dig';
     const lift=m.jump,serve=kind==='serve',soft=kind==='tip',roll=kind==='roll';
     const h=(v.body.url==='board-fem'?1.70:1.80)/m.courtHeight140;
     const follow=Math.max(-1,Math.min(1,-tap*(soft?3.2:roll?4.6:5.4)));
     const pull=serve?smooth((tap-.36)/.49):0;
     // Staggered feet under bent knees. Keep the original step during
     // the approach, then transfer weight to the lead leg before contact.
     const stride=Math.min(1,1.26*m.walk),plant=1-stride;
     const spread=(.17+(low?.149:.026)*rdy)*plant;
     if(m.crouch)crouch(m.crouch);
     for(const [s,g] of both){
      const ankle=s+'Foot',p=pos(ankle);
      if(plant>.001){
       const z=(.059+(low?.097:.016)*rdy)*g-.027;
       reach(s+'UpLeg',s+'Leg',ankle,[p[0]*stride+spread*g,p[1]*stride+.094*plant,p[2]*stride+z*plant],[g*.26,.03,1]);
       k=plant;direct(ankle,s+'ToeBase',[.14*g,-flat23,1]);k=1
      }
      if(lift>0){
       rot(s+'UpLeg',X,-lift*(.34+.13*g));
       rot(s+'Leg',X,.76*lift);rot(ankle,X,.39*lift)
      }
     }
     body(.123*(1-rdy),0,0,-.126);
     // Watch the other side over relaxed hands between touches. Blend
     // from a normal step into the selected contact, then follow through.
     k=plant*(1-rdy);
     if(k>.001)for(const [s,g] of both)
      arm(s,[.169*g,.998,.357],[.03*g,.12,1],.28);
     if(rdy<.001)return;
     k=rdy;
     if(m.setter){
      const reverse=kind==='backset';
      body(-.088-.123*(reverse?Math.max(0,follow):0),.057*follow,0,-.17);
      for(const [s,g] of both){
       const push=reverse?-.19:.14;
       arm(s,[g*(.109+.033*follow),(1.795+.146*follow)*h,.236+push*follow],[-g*.52,.91,.29+push*follow],.18,[-g,.35,.21]);
      }
     }else if(m.spike){
      const whip=(soft?.49:roll?.81:1)*follow;
      body(-.033+.185*whip,.17*whip,.085,-.29);
      rot('LeftShoulder',Z,.29);
      // Open the hitting shoulder, reach high and wrap the wrist over
      // the ball. A tip stays high and a roll follows the cross-court line.
      arm('Left',[.184-(roll?.156:.071)*follow,2.08-.44*whip*whip,.197+.692*whip],
       [roll?-.25:0,.93-.82*whip,.31+whip],soft?.12:.21,[-1,.08,.013]);
      arm('Right',[-.32,1.56-.35*follow,.387],[-.29,.55-follow,.92],.18)
     }else if(serve){
      body(.087+.52*pull,-.09-.15*follow,0,.18*pull);
      arm('Right',[-.182,(.835+.296*follow-.552*pull)*h,.44+.246*follow-.21*follow*follow+.28*pull],
       [.12,.12+.49*follow-.53*pull,1],.54);
      arm('Left',[.115,1.189-.51*pull,.393+.127*pull],[.08,-.13-.47*pull,1],.25)
     }else{
      body(low?.307:.212,.025*follow,low?-.082:0,-.149);
      for(const [s,g] of both){
       const y=(low?.542:.91)+.217*follow;
       arm(s,[.052*g,y*h,(low?.49:.546)+.061*follow],[-.19*g,-.17+.56*follow,1],.66,[-g,.11,-.14]);
      }
     }
    }else if(m.ready||m.crouch||m.jump){
     if(m.crouch)crouch(m.crouch);
     if(m.jump>0)for(const [s,g] of both){
      rot(s+'UpLeg',X,-m.jump*(.34+.13*g));
      rot(s+'Leg',X,.76*m.jump);rot(s+'Foot',X,.39*m.jump)
     }
     k=m.ready;
     const follow=Math.max(-1,Math.min(1,-m.tap*4.1));
     body(m.spike?-.037+.214*follow:m.setter?-.084:.219,m.spike?.084*follow:.009,0,m.spike?-.35:-.103);
     if(m.setter){
      // Cushion the ball above the forehead and extend both wrists.
      for(const [s,g] of both){
       arm(s,[g*(.136+.044*follow),1.938+.145*follow,.274+.115*follow],[-g*.35,.94,.33],.41)
      }
     }else if(m.spike){
      const swing=follow*1.17;
      rot('LeftShoulder',Z,.32);
      arm('Left',[.218,2.06-.36*follow*follow,.155+swing],[0,1-.53*follow,swing+.31],.13);
      arm('Right',[-.34,1.62-.37*follow,.369],[-.3,.58-follow,.94],.12)
     }else for(const [s,g] of both){
      arm(s,[.086*g,.989+.245*follow,.543],[-.31*g,-.32+.58*follow,1],.78)
     }
    }
    return
   }
   if(role==='dismount'){
    const {amount:u,side:landing,sea}=group.userData.beachPose;
    const saddle=1-u,lift=sin(Math.PI*u),foot=sea?.29:.36,grip=sea?1.025:1.064;
    for(let i=0;i<v.body.n;i++)W[16*i+13]-=saddle*(sea?.128:.096);
    body(.24*saddle,-.17*landing*lift,.13*landing*lift,-.07*saddle);
    // Plant the inside foot first. The trailing leg clears the saddle
    // while the outside hand still has a grip on the handlebar.
    for(const [side,g] of both){
     const lead=g===landing,land=smooth(lead?u/.76:(u-.19)/.81);
     const swing=lead?0:sin(Math.PI*land),release=smooth((u-(lead?0:.2))/.8);
     reach(side+'UpLeg',side+'Leg',side+'Foot',
      [g*(.27-.14*land),foot*(1-land)+.1*land+.43*swing,.133*(1-land)-.28*swing],[g*.41,.28*swing,1]);
     direct(side+'Foot',side+'ToeBase',[g*.05,-.44,.88]);
     arm(side,[g*(.307-.067*release),grip-.18*release,.46*(1-release)],
      [g*.034,-.2-.8*release,1-release],1.25*(1-release))
    }
   }else if(role==='recline'){
    // Sit with heels planted and knees bent, then ease back onto the
    // towel. On departure the same motion plays in reverse.
    const u=group.userData.beachPose.amount,sit=smooth(u/.51),back=smooth((u-.41)/.59);
    const rest=smooth((u-.72)/.28),lean=.32*sin(sit*Math.PI)-1.575*back;
    const pelvis=pos('Hips'),drop=(pelvis[1]-.17)*sit;
    for(let i=0;i<v.body.n;i++){
     W[16*i+13]-=drop;
     W[16*i+14]-=.22*sit-.136*back
    }
    rot('Hips',X,lean);
    body(.09*sin(sit*Math.PI)+.009*sin(t*1.4),0,0,.14*back);
    rot('Neck',Y,.23*sin(.68*t)*rest);
    k=smooth(u/.19);
    for(const [side,g] of both){
     const slide=.23*sit+back*(g===1?.53:.59);
     reach(side+'UpLeg',side+'Leg',side+'Foot',[g*.148,.113+.032*back,slide],[g*.18,sit,1-back]);
     direct(side+'Foot',side+'ToeBase',[g*.14,-.45+1.42*back,.88-.28*back]);
     const armX=g<0?-.277:.277-.204*rest;
     const armY=.91-.815*sit+(g<0?.056:.235)*rest;
     const armZ=.24*sin(sit*Math.PI)-.36*sit+(g<0?.36:.18)*rest;
     arm(side,[armX,armY,armZ],[-rest*(g>0?1:0),-.7*(1-sit),.78-.77*rest*(g>0?1:0)],.09)
    }
   }else if(role==='lounger'){
    restOnSeat(group.userData.beachPose.seat,t);
   }else if(role==='builder'){
    const scoop=.5+.5*sin(2.4*t),pat=.5+.5*sin(5.6*t);
    k=smooth(group.userData.beachPose.dig139??1);
    crouch((.477+.052*scoop)*k,.018*k);
    body(.86+.29*scoop,.14*cos(2.4*t),-.046,.29);
    arm('Left',[.265,.43,.44],[.16,-.69,.7],.12);
    arm('Right',[-.204+.14*pat,.35-.212*scoop+.06*pat,.68-.24*scoop],[.2,-.61,.81],.19)
   }else if(role==='talk'){
    // Preserve the relaxed arm chain and weight shifts of the standing
    // pose. Each listener follows the speaker with an occasional nod.
    const listen=smooth((sin(t*.78)-.38)*2);
    body(.014+.008*sin(t*.84),.047*sin(t*.74),.009*sin(t),.055*listen*sin(t*5.3));
    rot('Neck',Y,.073*sin(t*.64))
   }
   return
  }
  if(surfing){
   k=1;
   if(prep!=null){
    // The stern rails are 66 cm apart. Pull up on both rails and
    // lead with alternating knees before planting the feet on deck.
    const ease=(a,b)=>smooth((prep-a)/(b-a)),lift=ease(.46,1.79);
    if(prep<1.87){
     const reachRail=1-ease(1.21,1.87),wave=sin(11*(prep-.44));
     body(.34*reachRail,0,.067*wave,.17*lift);
     for(const [s,g] of both){
      const step=(.5+.5*g*wave)*(1-ease(1.35,1.78));
      reach(s+'UpLeg',s+'Leg',s+'Foot',[g*.134,.115+.34*step,.225*step],[.3*g,0,1]);
      direct(s+'Foot',s+'ToeBase',[g*.06,-.51,.86]);
      arm(s,[g*(.28+.045*reachRail),.89+reachRail*(.74-.95*lift),.085+.32*reachRail],[-.2*g,-.95*lift,1],.91*reachRail)
     }
    }else if(prep<5.37){
     // Bring each ankle up to meet the hands, then seat the mask.
     const fit=a=>ease(a,a+.41)*(1-ease(a+.63,a+1.04));
     const l=fit(2.17),r=fit(3.25),f=l+r,hands=ease(4.29,4.71)*(1-ease(5.02,5.37));
     crouch(.249*f,.074*(r-l));
     body(.87*f,.065*(r-l),.055*(r-l),.36*f+.12*hands);
     for(const [s,g] of both){
      const up=g>0?l:r;
      reach(s+'UpLeg',s+'Leg',s+'Foot',[.136*g,.115+.29*up,.35*up],[g*(.17+up*.64),0,1]);
      direct(s+'Foot',s+'ToeBase',[.056*g,-.51,.86]);
      arm(s,[g*(.283-.137*hands-.17*f)+.125*(l-r),.87+.68*hands-.37*f,.087+.104*hands+.31*f+.214*sin(Math.PI*hands)],[-.48*g,-.97+1.43*hands,.19-.56*hands],.45*(hands+f))
     }
    }else{
     const squat=ease(5.37,5.73)*(1-ease(5.73,5.98)),leap=ease(5.72,6.13),glide=ease(6.64,7.25);
     crouch(.36*squat);
     body(.68*squat-.25*glide,0,0,-.19*squat-.77*glide);
     for(const [s,g] of both){
      const start=.28+.105*sin(leap*Math.PI);
      arm(s,[g*(start-.18*leap+.276*glide),.89+.13*squat+1.15*leap-.78*glide,.06-.46*squat+.59*sin(leap*Math.PI)+.14*glide],[.06*g,-1+2*leap-glide,.21+.82*glide]);
      rot(s+'Foot',X,.92*leap)
     }
    }
    return
   }
   if(pull){
    // Match the real 1.218 m peg ring. The old upper peg was above
    // arm's reach on shorter builds. Grip the next clockwise one.
    k=smooth((pull.age-.34)/.414)*(1-smooth((pull.age-1.12)/.27));
    if(!k)return;
    const a=7*Math.PI/12+.81*pull.pull*pull.pull;
    const {scale,position}=group;
    const target=[(.88-1.218*sin(a)-position.x)/scale.x,
     (1.78+1.218*cos(a)-position.y)/scale.y,(.50-.084-.119-position.z)/scale.z];
    const low=smooth((1.46-target[1])/.84),high=smooth((target[1]-1.53)/.30);
    crouch(k*.46*low,k*(Math.min(.26,Math.max(0,target[0]+.19)*.43)-.167*high));
    body(.153+.31*low+.17*high,.092+.36*high,-.29*low+.086*high,-.091);
    // A short visitor lifts the shoulder to meet the high pin.
    if(high)rot('RightShoulder',Z,-1.02*high);
    const direction=[0,.26-.68*low+.64*high,1];
    // Solve to the centre of the palm, not the wrist. Its offset from
    // the joint depends on the build, hand direction and grip.
    let wrist=sub(target,[0,0,.07]);
    if(k===1){
     arm('Right',wrist,direction,v.body.island709?1.31:0,Y);
     wrist=plus(pos('RightHand'),sub(target,palm('Right')))
    }
    arm('Right',wrist,direction,1.31,Y);
    return
   }
   if(surfStage==='rescueCarry'){
    body(.21,0,0,-.14);
    for(const [side,g] of both)arm(side,[.26*g,.94,-.23],[0,1,0],1.14);
    return
   }
   if(surfStage==='surfboard'){
    const ride=group.userData.lessonTransfer||group.userData.ride518;
    const h=ride?.hand61||0;
    if(h>=.97){k=1-smooth(ride.stow||0);if(k)holdRail();return}
    const bank=ride?.bank||0,drive=Math.min(1,Math.abs(ride?.speed??speed)/4.4);
    // Ease the balance response even when a remote speed jumps in a
    // single update. Advance this clock once per rider, not once per hand.
    if(ride?.sovereign130)
     balanceDrive140+=(smooth(Math.abs(ride.speed||0)/7)-balanceDrive140)*(1-Math.exp(-dt*9));
    const upright=v.boardUpright651,paddle=1-upright;
    // Load the rear leg on the rail, compress into the bottom turn, then
    // extend back up the face. Both feet stay anchored in board space.
    const roll=ride?.lean||0,edge=Math.min(1,Math.abs(roll)*1.52);
    const pitch=ride?.pitch||0,steer=ride?.steer||0;
    const flex=Math.min(1,.55*edge+.32*Math.abs(steer)+.35*Math.abs(pitch)+.25*Math.abs(bank));
    const pulse=sin(3.3*surfTime),tuck=sin(Math.PI*upright);
    // A shared reversible transfer: lead foot steps over the rail,
    // then the trail foot follows. Crouch and grasp before lifting.
    const off=smooth((h-.31)/.33),reachDown=sin(Math.PI*smooth((h-.43)/.53));
    const shift=sin(Math.PI*off),tuckArm=smooth((h-.33)/.32),weight=1-smooth((h-.84)/.13);
    const duck=ride?.duck30||0;
    const drop=(.145+.28*duck+.044*drive+.013*pulse+.212*flex+.144*tuck)*upright*(1-off)+.268*reachDown;
    const feet=both.map(([side])=>pos(side+'Foot')[1]);
    for(let i=0;i<v.body.n;i++){
     W[16*i+13]-=drop;
     W[16*i+12]+=(-.051+.095*roll)*upright*(1-off)+.107*shift-.034*reachDown;
     W[16*i+14]+=(.048-.099*edge-.058*pitch)*upright*(1-off)
    }
    rot('Hips',Y,(-1.04+.14*steer)*upright*(1-off));
    const sit=(group.userData.straddle651||0)*paddle,flat=paddle-sit;
    const roll65=.114*sin(2*Math.PI*(ride?.stroke65||0))*(ride?.effort65||0)*flat;
    const balanceWeight=upright*(1-off),tumble=group.userData.tumble653||0;
    body((.228+.27*duck+.2*flex+.12*tuck)*balanceWeight-.205*flat+(.11+.018*pulse)*sit+.54*reachDown,
     (.54+.12*steer+.037*pulse)*balanceWeight+roll65+.046*sin(surfTime*1.34)*sit-.34*reachDown,
     (.13+.25*roll-.38*bank)*balanceWeight+.31*reachDown,-.044-.97*flat+.15*reachDown);
    rot('Neck',Y,(.70-.45*steer)*balanceWeight+.092*sin(surfTime*1.34+.38)*sit);
    for(const [side,g] of both){
     k=weight;
     const front=g>0;
     if(h>.31){
      const u=smooth((h-(front?.31:.45))/.195),arc=sin(Math.PI*u);
      const x=(front?.039:.068)*(1-u)+g*.125*u+(front?.195:.092)*arc;
      const z=(.045+(front?.30:-.34)*group.scale.y)*(1-u)+g*.06*u;
      const y=feet[+front]+(.195*arc+.105*(off-u))/group.scale.y;
      reach(side+'UpLeg',side+'Leg',side+'Foot',[x/group.scale.x,y,z/group.scale.z],
       [g*.21-.89*(1-u),.12,.97*u+(front?.83:-.44)*(1-u)]);
      direct(side+'Foot',side+'ToeBase',[-.8*(1-u)+g*.065*u,-flat23*(front?.98-.12*u:.80+.06*u),.86*u+(front?.56:.06)*(1-u)])
     }else{
      if(upright<.2)boardLeg(side,g,sit,pulse);
      if(upright>.001){
       k=weight*smooth(upright/.2)*(1-smooth((group.userData.adrift653||0)/.7));
       popLeg(side,front,upright,feet[+front]);k=weight
      }
     }
     const reachArm=front?.098:-.42;
     const balance=[reachArm-.34*steer+.072*g*pulse,
      (front?1.09:1.01)-.13*flex+.058*g*pulse+(.24*roll+.11*steer)*g,
      (front?.60:-.43)+.07*steer-.055*g*edge];
     paddleArm65(side,g,ride,upright,balance);
     if(tuckArm&&front){
      k=tuckArm*weight;arm('Left',[.25+.22*reachDown,.99+.08*reachDown,.11+.22*reachDown],[.06,-.9,.25]);k=1
     }
    }
    if(tumble){
     // Arms and legs go their own way in the white water.
     k=tumble;
     for(const [side,g] of both){
      const churn=sin(5.1*surfTime+g*1.1),kick=sin(6.4*surfTime-g*.9);
      arm(side,[g*(.52+.07*churn),1.50+.16*kick,.10+.15*g*churn],[.5*g,.7,.35],.2);
      k=group.userData.adrift653||0;
      direct(side+'UpLeg',side+'Leg',[g*.24,-.82,.52+.34*g*kick]);
      direct(side+'Leg',side+'Foot',[g*.08,-.80,-.55+.28*g*churn]);
      direct(side+'Foot',side+'ToeBase',[g*.12,-.92,.35]);k=tumble
     }
     rot('Neck',X,.2);k=1
    }
    if(tuckArm){
     k=tuckArm;
     holdRail(-.69*reachDown,1,reachDown,true);k=1
    }
    return
   }
   if(mounted515){
    const jet=surfStage!=='atv',ride=group.userData.ride518,rear=!!ride?.rear6812;
    const lean=ride?.lean||0,steer=-.43*(ride?.steer||0);
    const pace=Math.min(1,Math.abs(ride?.speed||0)/10);
    const lift=jet?ride?.stand||0:0,weight=jet?ride?.weight||0:0;
    // Rise on the pegs, with the knees still soft and hands on the bars.
    const feel=sized716?carry(ride):null,hop=feel&&!jet?feel.air*smooth((group.scale.y-.72)/.2):0;
    const leg=group.scale.y,seat=(jet?.766:.826)+.10*hop+lift*Math.min(.284,Math.max(.157,.886*leg-.59));
    // Small builds sit a little closer to the tank. Shift weight forward
    // before the outside grip sweeps away from the shoulder in a turn.
    const fit=smooth((1.12-(v.cfg?.h||1))/.315);
    const turn=Math.abs(steer)/.43;
    const shift=(seat-group.position.y)/leg-pos('Hips')[1];
    const closer716=rear?0:short716*(v.body.url==='board-fem'?.092:.050);
    // Anchor hips to the saddle at every avatar height. Contact targets
    // below are in chassis space, converted to rig units before solving.
    for(let i=0;i<v.body.n;i++){
     W[16*i+13]+=shift;
     W[16*i+12]-=lean*.019;
     W[16*i+14]+=.025+.025*pace+.109*fit+.031*turn+.032*turn*fit*fit*(1-pace)+(.083*lift+.066*weight+closer716)/leg
    }
    const duck=group.userData.under516||0;
    const poseTuck=rear?.082+.08*pace:.242+.101*pace+(ride?.compression||0)*.4+.126*fit+.104*turn+.134*weight+.067*lift+closer716*1.29+(feel?.085*feel.push+(jet?.12:.10)*feel.dip+.04*hop:0);
    const tuck=poseTuck+duck*(.77-poseTuck);
    // On a remote avatar, interpolation can advance between the
    // skeleton update and the visual update. Latch this frame's yaw.
    if(ride)ride.handleYaw25=steer;
    body(tuck,steer*.79,lean*(jet?.16:.22),-.07-.12*duck);
    for(const [side,g] of both){
     const ankle=side+'Foot',scale=group.scale.x;
     const y=(rear?.256:jet?.201:.292)-group.position.y;
     reach(side+'UpLeg',side+'Leg',ankle,[(rear?.373:.295)*g/scale,y/leg+pos(ankle)[1]-shift,(rear?.421:.062)/scale],[.38*g,.05,1]);
     direct(ankle,side+'ToeBase',[.05*g,-.44,.88]);
     const radius=.307-.043*fit*turn;
     const grip=rear?[.314*g/scale,(.892-group.position.y)/leg,.116/group.scale.z]:[radius*g*cos(steer)/scale,((jet?.995:1.05)-group.position.y)/leg,(.522-radius*g*sin(steer))/group.scale.z];
     const forward=rear?(sized716?[.27*g,-1,.12]:[0,-1,.12]):unit([sin(steer),-.39,cos(steer)]),thumb=rear?Z:[-g*cos(steer),0,g*sin(steer)];
     const wrist=sub(grip,mul(forward,.09/scale));
     arm(side,wrist,forward,1.33,thumb);
     // Correct the hand centre for different finger and palm sizes.
     const offset=sub(grip,palm(side));
     if(norm(offset)>.001)arm(side,plus(wrist,offset),forward,1.33,thumb);
    if(v.body.island709&&(rear||sized716))arm(side,plus(pos(side+'Hand'),sub(grip,palm(side))),forward,1.33,thumb);
     settleGrip716(side,grip)
    }
    // Keep the throttle hand planted. Lift only the free hand over the
    // lever, turn the palm toward the pickup and return to the solved grip.
    const request=group.userData.missionPose;
    if(request?.kind==='transfer'||request?.kind==='rescue'){
     const u=request.progress||0,kit=request.kind==='transfer';
     const amount=smooth((u-.11)/.24)*smooth((.91-u)/.26);
     if(amount>0){
      const s=group.scale,p=group.position,arc=sin(Math.PI*amount);
      const target=[((kit?.515:.613)-p.x)/s.x,((kit?1.022:.935)-p.y)/s.y,((kit?-.25:.031)-p.z)/s.z];
      const blend=(a,b)=>plus(mul(a,1-amount),mul(b,amount));
      const q=plus(blend(palm('Left'),target),[.089*arc,.132*arc,0]);
      const forward=unit(blend([sin(steer),-.39,cos(steer)],kit?[.42,-.41,-.91]:[.82,-.6,.08]));
      const thumb=unit(blend([-cos(steer),0,sin(steer)],[.18,.94,.2]));
      const wrist=sub(q,mul(forward,.09/s.x)),curl=1.33-amount*(kit?.36:.81);
      arm('Left',wrist,forward,curl,thumb);
      const error=sub(q,palm('Left'));
      if(norm(error)>.002)arm('Left',plus(wrist,error),forward,curl,thumb)
     }
    }
    return
   }
   if(surfStage==='carry'){holdRail();return}
   // After the rig pitches forward, +Y leads and +Z points into the sea.
   // Recover with a high elbow, then reach out and pull down past the hip.
   if(surfStage==='paddle'&&!tide?.weight){
    // Mission boards use the same hand path as rentals. The local phase
    // comes from movement. Peers integrate cadence from received speed.
    const state=group.userData.missionStroke65;
    const st=state||(group.userData.peerStroke65??={});
    if(!state)stroke65(st,dt,Math.min(1,Math.abs(speed)),false);
    const roll=sin(2*Math.PI*(st.stroke65||0))*(st.effort65||0);
    const sit=group.userData.straddle651||0;
    body(-.235+.345*sit,.113*roll*(1-sit),0,-.89*(1-sit));
    for(const [side,g] of both){
     paddleArm65(side,g,st);
     boardLeg(side,g,sit,roll)
    }
    return
   }
   const swim=surfStage==='swim'||!!tide?.weight;
   const floating=swim&&tide?.active;
   // Depth keeps the body horizontal even at rest. Only actual travel
   // (including a dive or ascent) powers a stroke. Ease through a short
   // glide on release and ignore the tail of peer interpolation.
   const pitch=floating?tide.drive:Math.min(1,Math.max(0,speed*.65));
   let drive=pitch;
   if(floating&&surfStage==='swim'){
    const effort=Math.min(1,Math.max(0,(speed-.06)/1.5));
    swimPower+=Math.max(-dt/.48,Math.min(dt/.36,effort-swimPower));
    drive=Math.min(pitch,smooth(swimPower))
   }
   const scull=floating?1-pitch:0,glide=pitch-drive;
   const drift=surfTime*1.64;
   if(floating)k=tide.weight;
   const cycle=surfTime*(floating?5.28:swim?4.7+.65*drive:4.45);
   if(scooter)body(-.105+.033*scull,.05*sin(cycle)*drive,0,-.8+.63*scull);
   else body(swim?-.34+.24*scull+glide*(.124+.016*cos(drift)):-.265,
    (swim?.36:.12)*sin(cycle)*drive+.031*glide*sin(drift),0,-.87+.68*scull+.17*glide);
   for(const [side,g] of both){
    const a=cycle+(g>0?Math.PI:0),stroke=sin(a),lead=cos(a);
    const base=side+'Arm',hand=side+'Hand';
    // Relax the elbows below the shoulders. The palms sweep out slowly
    // and return with a small offset between the two sides.
    const sweep=drift+.32*g;
    const x=g*((swim?.32:.40)+.13*Math.abs(stroke)*(1-glide)+.06*scull+glide*(.084*sin(sweep)-.055));
    const y=1.29+drive*.63*lead+scull*(-.12+.08*lead)+glide*(.306+.041*cos(sweep));
    const z=.19+drive*((swim?.415:.34)*stroke-.157)+.24*scull*stroke+glide*(.02-.035*cos(sweep));
    if(!scooter){
     if(swim&&v.body.island709)swimArm(side,g,drive,stroke,lead,[x,y,z],glide);
     else{
      reach(base,side+'ForeArm',hand,[x,y,z],[g,-.36,-.84]);
      direct(hand,hand+'Middle4',[.12*g,.85*lead*drive,.98-.44*stroke])
     }
    }
    const kick=g*sin(cycle*2);
    rot(side+'UpLeg',X,swim?.23*kick*drive-.085+scull*(.20*g*sin(cycle)-.23)+glide*(.062*g*sin(drift)-.073):.075+.052*kick);
    rot(side+'Leg',X,swim?.18+.18*g*sin(cycle*2-.82)*drive+scull*(.30-.24*g*sin(cycle-.62))+glide*(.196-.074*g*sin(drift-.84)):.09);
    rot(side+'Foot',X,.86-glide*(.075+.035*g*sin(drift-1.44)))
   }
   if(scooter)pairedGrip42(false,true);
   if(group.userData.guestSwim667){
    const hip=pos('Hips');
    turn(W,r.kids[r.i.Hips],hip,X,1.39);
    const raise=.042+.017*sin(cycle)-hip[1];
    for(let i=0;i<v.body.n;i++){W[16*i+13]+=raise;W[16*i+14]-=.93}
   }
   return
  }
  if(cup){
   const sample=group.userData.tasting;
   if(sample?.visit139){
    // Visitor servings use the actual straw length and shrinking scoop.
    // Leave the avatar's ordinary food and drink poses unchanged.
    const female=v.body.url==='board-fem',drink=sample.visit139==='drink';
    const lift=sample.lift;
    k=1;body(.081*lift,-.021*lift,0,.13*lift);
    const x=drink?-.162:-.087,z=drink?(female?.175:.149):(female?.171:.163);
    const y=drink?(female?1.198:1.337):(female?1.295:1.427)+.19*(.70-sample.amount);
    arm('Right',[-.289+(x+.289)*lift,1.15+(y-1.15)*lift,.282+(z-.282)*lift],[.44+.13*lift,.11+.21*lift,1],1.32);
    group.userData.showCup149=drink;
    return
   }
   if(sample){
    const bite=Math.pow(.5-.5*cos(sample*3.04),2);
    k=1;body(.062*bite,0,0,.142*bite);
    arm('Right',[-.253+.14*bite,1.134+.222*bite,.255-.134*bite],[.43+.137*bite,.081+.199*bite,1],1.32);
    return
   }
   // Keep the left arm in its walking cycle while the right hand steadies the cup.
   const sip=group.userData.sip150||0;
   k=1;arm('Right',[-.323+.165*sip,1.156+.021*Math.sin(3*v.life)+.128*sip,.294+.052*sip],[.24+.34*sip,.076+.25*sip,1],1.27);
   group.userData.showCup149=true;return
  }
  if(low&&!active){
   // Apply the low stance after the gait. Both legs keep their walking
   // targets, so crouching in motion keeps each plant and swing intact.
   k=low;
   const drop=.36*k,back=.145*k;
   for(let i=0;i<v.body.n;i++){W[16*i+13]-=drop;W[16*i+14]-=back}
   body(.49,.015,0,-.13);
   for(const [s,g] of both){
    const ankle=s+'Foot',p=pos(ankle),toe=sub(pos(s+'ToeBase'),p);
    const weight=k;k=1;
    // A running heel can be higher than the lowered hip. Keep it below.
    const tuck=.8*weight*Math.max(0,p[1]+drop-.24);
    reach(s+'UpLeg',s+'Leg',ankle,plus(p,[0,drop-tuck,back]),[g*.26,0,1]);
    direct(ankle,s+'ToeBase',toe);k=weight;
    rot(s+'Arm',Z,.10*g);rot(s+'Arm',X,-.12);
    rot(s+'ForeArm',X,-.7)
   }
   return
  }
  if(kind==='train'&&t>=11&&group.userData.paw153){
   // The dog is solved on its own rig. Match the palm to its measured
   // pad in this actor's unscaled coordinates, keeping both feet planted.
   const age=t-11,pad=group.userData.paw153;
   const down=smooth((age-.15)/.84)*(1-smooth((age-2.60)/.95))*k;
   const touch=smooth((age-.91)/.39)*(1-smooth((age-2.49)/.43));
   const short=smooth((.36-pad[1])/.19);
   const drop=down*(.505+.134*short);
   crouch(drop,.035*down);
   body((1.04+.225*short)*down,.105*down,.055*down,.23*down);
   const offer=[-.22,1.025-down*.56,.21+down*.36];
   // The palm rests about 6 cm beyond the wrist. Leave room for the
   // downward pitch of the forearm while the trainer is crouched.
   const meet=plus(pad,[-.012,.004,-.058]);
   const wrist=plus(offer,mul(sub(meet,offer),touch));
   arm('Right',wrist,[.13,.14,1],.16);
   // Rotate the palm toward the pad rather than leaving a vertical fist.
   const n='RightHand',i=r.i[n]*16,axis=unit(sub(pos(n+'Middle4'),pos(n)));
   const side=[W[i],W[i+1],W[i+2]],a=cross(axis,side),b=cross(axis,Y);
   rot(n,axis,down*Math.atan2(dot(axis,cross(a,b)),dot(a,b)));
   arm('Left',[.29,.92-.51*down,.14+.36*down],[.23,-.88,.43],.29)
  }else if(kind==='train'){
   // One quiet training cycle. Keep the trainer's feet planted and reach to
   // the dog's nose with the same two-link solver used for throwing.
   const dip=smooth((t-5.3)/.9)*(1-smooth((t-8.2)/.85));
   const spin=smooth((t-2.55)/.48)*(1-smooth((t-4.15)/.4));
   const cue=smooth((t-.25)/.32)*(1-smooth((t-1.45)/.5));
   const pet=smooth((t-6.5)/.42)*dip;
   const a=(t-2.75)*4.4;
   crouch(.31*dip,.02*dip);
   body(.09+dip*.63,.055*spin,0,.22+.13*dip);
   // Give the cue out in front of the chest. Keep the other hand near
   // the thigh as the body lowers to place the bowl.
   arm('Right',[-.225+.135*spin*cos(a)+.115*dip,
    1.04+.16*cue-.32*dip+.035*pet*sin(t*8),
    .24+.185*cue+(.135+.106*sin(a))*spin+.355*dip],
    [0,-.38+.39*cue,.83],.27);
   arm('Left',[.24+.054*dip,.99-.345*dip,.125+.225*dip],[.1,-.95,.4],.39)
  }else if(shot){
   // The aiming stance, wind-up, release and recovery share the same palm
   // transform as the projectile. Plant both feet, then drive the throw
   // with the legs, torso and elbow before letting the fingers open.
   const {id,phase,progress=0,x=0,y=0}=shot;
   const hoop=id==='hoops',ring=id==='rings';
   const aim=Math.min(1,Math.max(-1,x)),high=Math.min(1,Math.max(-1,y));
   const p=phase==='wind'?progress:phase==='follow'?1:0;
   const f=phase==='follow'?progress:0,recover=smooth((f-.34)/.66);
   const draw=smooth(p/.42)*(1-smooth((p-.42)/.58));
   const drive=smooth((p-.4)/.6)*(1-recover);
   const snap=smooth((p-.81)/.19)*(1-recover);
   const follow=smooth(f/.34)*(1-recover);
   // A large baseball leaves room between the palm and fingertips.
   const grip=(1-snap)*1.35;
   const aimX=.11*aim,aimY=.075*high;
   crouch(.03+.082*draw-.028*drive,.027*drive);
   body(.048+.083*draw+(hoop?-.086:.102)*drive,
        -.08-.24*draw+.22*drive-.096*aim,.045*draw-.03*drive,hoop?-.18:.045-.087*drive);
   if(hoop){
    const z=.318-.089*draw+.17*drive;
    const h=1.34+.14*draw+.447*drive+aimY;
    // Both palms cup the same ball until the release. Opposing thumb
    // axes let the shooting hand follow through and the guide hand drop.
    const toward=[0,.4+.6*snap,-.92+.93*snap];
    arm('Right',[-.12-aimX,h,z],[0,.88-.98*snap-.75*follow,.54+.4*snap],grip,toward);
    const guide=[.106-aimX+.12*follow,h-.28*follow,z-.02],facing=[-.24,.8,.55];
    arm('Left',guide,facing,grip,toward);
    if(grip>.73)arm('Left',plus(guide,mul(sub(palm('Right'),palm('Left')),1-snap)),facing,grip,toward)
   }else{
    // Underhand for rings, an overhand pitch for the can game.
    const wrist=ring?[-.307-.11*draw-aimX,1.115-.174*draw+.254*drive+aimY,.284-.444*draw+.246*drive]:
        [-.34-.095*draw-aimX*(1-draw),1.316+.235*draw+.151*drive-.254*follow+aimY,.225-.259*draw+.318*drive];
    arm('Right',wrist,[.12,.06+(ring?.42:-.18)*snap-.55*follow,1],grip,ring?X:Y);
    arm('Left',[.292+.103*drive,1.05+.21*draw-.027*drive,.227+.143*draw-.29*drive],[-.55,-.64,.5],.48)
   }
   return
  }
  if(fishing){
   const wind=kind==='cast'?smooth(t/.25)*(1-smooth((t-.25)/.19)):0;
   const flick=kind==='cast'?smooth((t-.25)/.19)*(1-smooth((t-.44)/.44)):0;
   const reel=kind==='reel',angle=reel?10*t:0;
   const pull=reel?smooth(t/1):kind==='catch'?1+.33*smooth(t/.17):0;
   const miss=kind==='miss'?sin(Math.PI*Math.min(t/.6,1)):0;
   const tug=kind==='bite'?sin(t*19)*.014:0;
   body(.066+.13*flick-.14*wind-.1*pull+.13*miss,.15-.37*wind+.09*flick,.035,.095-.17*wind-.1*pull+.23*miss);
   const y=1.225+.3*wind+.11*pull-.082*miss+tug+.005*sin(t*2.3);
   const shaft=rodAngle23(kind,t,group.userData.rodBeat23||0);
   arm('Right',[-.103-.16*wind,y,.283-.107*wind+(v.body.island709?.093:.119)*flick-.019*pull],[.6,-.32,1],1.54,[0,sin(shaft),cos(shaft)]);
   const p=palm('Right'),m=1/group.scale.x;
   const offset=[.116*m,(-.108+.04*cos(angle))*m,(.08+.04*sin(angle))*m];
   const goal=plus(p,offset),wrist=sub(goal,[0,0,.09]);
   arm('Left',wrist,[0,-.16,1],1.32,[-1,0,0]);
   arm('Left',plus(wrist,sub(goal,palm('Left'))),[0,-.16,1],1.32,[-1,0,0]);
   if(v.body.island709&&k>.999)arm('Left',plus(pos('LeftHand'),sub(goal,palm('Left'))),[0,-.16,1],1.32,[-1,0,0]);
   return
  }
  switch(kind){
   case 'wave':{
    const wave=sin(10*t);
    body(.02,-.1,.056,-.045);
    arm('Right',[-.423+.093*wave,1.57-.03*wave*wave,.25],[.57*sin(10*t-.42),1,.07]);
    break
   }
   case 'dance':{
    const a=t*6.2,s=sin(a);
    crouch((.041+.035*cos(a*2))*k,.087*s*k);
    body(.1+.084*cos(2*a),.35*cos(a),-.21*s,.07*sin(a*2));
    for(const [n,g] of both)arm(n,[g*.51-.079*s,1.32+g*.268*s,.21+.099*g*cos(a)],[g*.55,g*s,.83],.46);
    break
   }
   case 'clap':{
    const spread=Math.pow(.5+.5*cos(t*15),1.65);
    body(.041-.037*spread,0,0,-.05);
    for(const [n,g] of both)arm(n,[g*(.043+.248*spread),1.266+.037*spread,.338],[-g*.078,.76,.75]);
    break
   }
   case 'cheer':{
    const pulse=.5+.5*sin(9*t);
    crouch(.058*k*(1-pulse));body(-.053,0,.044*sin(4.5*t),-.17);
    for(const [n,g] of both)arm(n,[g*(.37+.065*pulse),1.713+.129*pulse,.093],[.1*g,1,.29],1.35);
    break
   }
   case 'laugh':{
    const pulse=sin(t*17)*.5+.5;
    body(.18+.094*pulse,.12,-.08,-.2+.17*sin(t*9));
    arm('Right',[-.083,1.428+.036*pulse,.298],[.32,.89,.42]);
    arm('Left',[.087,1.139,.215],[-1,.16,.04]);
    break
   }
   case 'point':
    v.fingers[2]=1;
    body(.053,.34,.032,.04);
    arm('Right',[-.127,1.408+.025*sin(t*3),.555],[.055,.018,1],1.8);
    break;
   case 'thumbs':
    v.fingers[3]=k;
    body(-.03,.24,.067,.11*sin(8*t));
    arm('Right',[-.24,1.455+.037*sin(t*6),.394],[.05,.15,1],1.85);
    break;
   case 'sit':
    if(group.userData.bench){
     restOnSeat(group.userData.bench,t);
     break
    }
    if(v.body.island709)break;
    crouch(.815*k,0,k*.8);
    body(.12,0,.03,.11+.036*sin(t*2));
    for(const [s,g] of both)arm(s,[.251*g,.424,.353],[-.38*g,-.172,1]);
    break
  }
 }
 return {act,grip,gripAxis23,toyGrip20,apply,hand25:(side,out,wrist=false)=>group.localToWorld(out.set(...(wrist?pos(side+'Hand'):palm(side))))}
}
