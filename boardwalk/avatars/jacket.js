import {wristChannels} from './wristwear.js';
const channels=new WeakMap();
import {textileRelief} from './drape.js';
import {humanLine,calmCuff} from './human156.js';
import {attach158,tails158} from './fitted158.js';
import {garmentBase,releaseGarment} from './builds.js';
// Yard hooded canvas jacket. Re-fit the City rail's actual cut on the
// wearer's bind skeleton, keeping the original swatch, hardware and print.
import {entry} from '../store-layout6817.js';
import {catalogCut35} from '../shared-tailor35.js';
import {displayCity19} from '../retail-fashion19.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';
import {finish34,tier34} from '../pbr34.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function sleeve(T,sk,female,sign){
 const side=sign===1?'Left':'Right';
 const V=(...a)=>new T.Vector3(...a);
 const bone=name=>sk.bones.findIndex(b=>b.name===side+name);
 const point=name=>V().setFromMatrixPosition(sk.boneInverses[bone(name)].clone().invert());
 const upper=point('Arm'),elbow=point('ForeArm'),wrist=point('Hand'),fore=wrist.clone().sub(elbow).normalize();
 const dest=wrist.clone().addScaledVector(fore,female?.001:.018);
 const sourceUpper=V(sign*.187,1.396,.001),sourceElbow=V(sign*.250,1.179,.007),sourceWrist=V(sign*.284,.978,.043);
 function line(a,b,c,d){
  const src=b.clone().sub(a),length=src.length(),dst=d.clone().sub(c);
  const dir=src.normalize(),rotation=new T.Quaternion().setFromUnitVectors(dir,dst.clone().normalize());
  return (v,out,r)=>{
   out.copy(v).sub(a);
   const along=out.dot(dir);
   return out.addScaledVector(dir,-along).applyQuaternion(rotation).multiplyScalar(r).add(c).addScaledVector(dst,along/length)
  }
 }
 const arm=line(sourceUpper,sourceElbow,upper,elbow);
 const lower=line(sourceElbow,sourceWrist,elbow,dest);
 return {arm,lower,wrist,fore,hand:bone('Hand')}
}

// Fold depths are millimetres in the unposed City pattern. Pull lines
// gather at the underarm, elbow, pocket opening and the sewn waist band.
// A continuous warp keeps the separate cords, zipper and pressed hems
// joined as the same panel turns away from the light.
const bell=(d,w)=>Math.exp(-(d*d)/(w*w));
function roll(d,w){
 return .63*bell(d+w*.96,w)-bell(d,w*.56)+.37*bell(d-w*1.18,w*.81)
}
function drape(p,sleeve,hooded){
 const a=Math.abs(p.x)*1000,sign=Math.sign(p.x),y=p.y*1000,z=p.z*1000;
 const front=smooth((z+57)/114),face=2*front-1;
 const wr=smooth((1069-y)/43);
 const u=Math.max(-1,Math.min(1,(a-254+.188*(y-1160))/55));
 const w=Math.max(-1,Math.min(1,(z-12+.146*(y-1160))/58));
 const upper=smooth((1360-y)/80)*sleeve;
 const waist=y-1079,diagonal=waist-.28*a+.075*z;
 let crease= 6.6*roll(diagonal-1.25*sign,19)*bell(a-124,73)
             +4.2*roll(waist+29+.087*a+8.7*sign-7*face,16)*bell(a-105,84)
             +5.1*roll(waist+69-.068*a+5*sign+14*face,13)*bell(a-137,60)
             +6.8*roll(y-1205-.56*a+15*sign,24)*bell(a-135,52)
             +4.9*roll(y-1282-.32*a+6*sign+13*face,19)*bell(a-142,62)
             +2.9*roll(a-104+.21*(y-1140)+7*sign,23)*bell(y-1180,94)
             +3.7*roll(a-43-.11*(y-1250)-8*sign,32)*bell(y-1212,112)*(1-front);
 crease*= (1-sleeve)*smooth((y-978)/38)*smooth((1420-y)/84)*(1-.91*front*(1-smooth((a-30)/43)));
 // Compression folds change direction on either side of the elbow.
 const inner=1-smooth((u+.05)/1.05);
 const cuff=1-wr;
 const braid= (6.8*roll(y-1202+21*u-5*w+3*sign,15)
              +8.6*roll(y-1168-17*u-10*w+4*sign,15)
              +6.4*roll(y-1121+18*w-14*u,21))*(.62+.38*inner)
              +6.7*roll(y-1085-12*w-6*sign+13*u,16)
              +4.1*roll(y-1052+12*u+4*sign,13)
              +4.9*roll(y-1274+12*w-19*u,19);
 const depth=braid*upper*cuff;
 const width=smooth((a-75)/100);
 p.x+=sign*.001*(crease*width*.74+depth*u);
 p.z+=.001*(crease*face*(1-.53*width)+depth*w);
 p.y+=.001*(roll(diagonal+7,18)*(1-sleeve)*1.17+upper*cuff*(2.7*u*w+1.4*depth));
 // Store broad shadows in bind space. Fine canvas texture and seams use
 // the retailer's shader at full resolution.
 const shoulderShade=.123*bell(a-175,27)*bell(y-1322,78);
 const placket=front*(.22*bell(a-36,7)+.11*bell(a-43,13))*smooth((1445-y)/68);
 const collar=.21*bell(y-1439+.21*a,30)*bell(a,111);
 const hood=hooded?.17*(1-front)*bell(y-1369-.32*a,20)*bell(a,87):0;
 const seam=.18*bell(y-1007-.017*a,5)*(1-sleeve);
 return 1+Math.min(.078,.026*(crease+depth))-shoulderShade-(1-sleeve)*(placket+collar+hood)-seam
}

// The City pattern consists of a turned neck above 35 chest rows and
// two 32-point sleeves, joined at the armscye. Keep the original seam
// vertices so front, back and both sleeve faces remain a single surface.
const collarRows744=(35+4)*48,sleeveCount744=32*32;
function cap744(P,W,female,hoodie,short,stand=hoodie?0:430){
 const start=collarRows744+stand;
 for(let side=0;side<2;side++){
  const sign=side?1:-1,base=start+side*(short?17*32:sleeveCount744);
  for(let j=0;j<32;j++){
   const column=j<8?8+j:j<16?16:j<24?32-j:8;
   const ring=j<8?5:j<16?j-3:j<24?13:37-j;
   const border=ring*48+(48+sign*column)%48;
   const a=Math.PI*(j+4)/16,c=Math.cos(a),s=Math.sin(a);
   const end=base+j+8*32;
   const shoulder=Math.max(0,s),pitch=Math.max(0,-s);
   const arc=.017*shoulder+.006*(1-pitch);
   for(let l=0;l<8;l++){
    const i=base+j+l*32;
    const t=(l+1)/9,u=1-t,curve=4*t*u;
    const arm=t*.43+.57*smooth((l+1)/8),weight=(1-arm)*W[border*4+1];
    if(l<7){W[i*4]=1-arm-weight;W[i*4+1]=arm;W[i*4+2]=weight;}
    const x=P[border*3]*u+P[end*3]*t;
    const y=P[border*3+1]*u+P[end*3+1]*t;
    const z=P[border*3+2]*u+P[end*3+2]*t;
    const radial=(female?.86:1)*curve;
    P[i*3]=x+sign*radial*(.10*arc-.004*shoulder-.009*pitch);
    P[i*3+1]=y+radial*(arc*.91+.014*pitch);
    P[i*3+2]=z+radial*.010*c
   }
  }
 }
}
// Fit the stripe artwork after sculpting the folds. A row in the cut
// can rise or fall several centimetres between adjacent vertices. Its
// row number therefore cannot tell us how far the cloth runs down the
// arm. Lay the ink perpendicular to the dressed forearm in bind space.
function forearmInk(g,uv,side,lunar){
 const p=g.attributes.position,base=collarRows744+side*sleeveCount744;
 function center(row){
  const out=[0,0,0];
  for(let k=base+row*32;k<base+(row+1)*32;k++){
   out[0]+=p.getX(k)/32;out[1]+=p.getY(k)/32;out[2]+=p.getZ(k)/32
  }
  return out
 }
 const start=center(17),end=center(26);
 const x=end[0]-start[0],y=end[1]-start[1],z=end[2]-start[2];
 const range=x*x+y*y+z*z;
 if(range<1e-8)return;
 for(let row=9;row<32;row++){
  const blend=smooth((row-9)/4);
  for(let j=0;j<32;j++){
   const k=base+row*32+j,t=((p.getX(k)-start[0])*x+(p.getY(k)-start[1])*y+(p.getZ(k)-start[2])*z)/range;
   const d=uv.getY(k)*256;
   // Below the wrist the cuff turns inward. Finish the fifth chevron
   // above the fold and leave the underside in the unprinted fabric.
   const target=lunar?(row>=27?204+Math.min(2,row-27):157+34*t):Math.min(200,157+31*t);
   const v=d+(target-d)*blend;
   // Use two half-circumferences so the V keeps its straight sides
   // across the folded sleeve. The smock uses solid bands here.
   const wave=Math.abs((j+4)%32-16)/8-1;
   const u=lunar?(side?224:32)+24*wave:uv.getX(k)*256;
   uv.setXY(k,u/256,v/256)
  }
 }
}
// The front graphic and both sleeve prints share a texture atlas. Flat
// projection in X assigned the inner arm to the torso, cutting the cuff
// stripes when the arm turned. Wrap each print around its own sleeve.
function sleeves744(g,item){
 if(item.source==='classic')return;
 const uv=g.attributes.uv.clone(),start=collarRows744;
 const smock=item.sku==='N080',lunar=item.sku==='moon-jelly-hoodie';
 const torso=35*48;
 // Front and rear pattern pieces meet at the two side seams. Pay out
 // fabric by arc length on the rest cut. A hard clamp would make the
 // outside stripe bleed across a whole run of sideways-facing triangles.
 const P=g.attributes.cutYard;
 for(let off=0;off<torso;off+=48)for(const h of [0,24])for(const dir of [-1,1]){
  const at=k=>off+(h+dir*k+48)%48;
  let distance=0;
  const length=k=>{
   const a=at(k-1),b=at(k);
   return Math.hypot(P.getX(b)-P.getX(a),P.getZ(b)-P.getZ(a))
  };
  for(let k=1;k<=12;k++)distance+=length(k);
  let u=0;
  const sign=h?-dir:dir;
  for(let k=0;k<=12;k++){
   if(k)u+=length(k);
   // Keep the chest artwork at the original scale. Spread the remaining
   // ink into the side seam without collapsing the striped edge.
   const along=u/Math.max(.001,distance);
   const center=Math.abs(P.getX(at(k))*326);
   const mapped=along*59.5;
   const ink=mapped+(center-mapped)*.82*(1-smooth((along-.29)/.63));
   uv.setX(at(k),(128+sign*ink)/256)
  }
 }
 for(let side=0;side<2;side++)for(let l=0;l<32;l++){
  const base=start+side*sleeveCount744+l*32;
  let level=0;for(let j=0;j<32;j++)level+=uv.getY(base+j)/32;
  for(let j=0;j<32;j++){
   const i=base+j,t=Math.PI*(j+4)/16;
   const width=smock?12:lunar?24:22;
   const u=(side?224:32)+width*Math.cos(t);
   const v=uv.getY(i);
   const wrap=smooth((l+.7)/4.7);
   uv.setXY(i,u/256,v+(level-v)*wrap*.95)
  }
 }
 if(lunar||smock)for(let side=0;side<2;side++)forearmInk(g,uv,side,lunar);
 g.setAttribute('uv',uv)
}

function fit(T,g,A,sk,female,arms,shorts,hoodie,bomber,suit=false,short,hooded=false,stand){
 const pelvis=sk.bones.findIndex(b=>b.name==='Hips');
 const old=A.pos,n=old.length/3;
 const names=A.joints.map(i=>A.names[i]),map={Spine:'Spine02',Spine1:'Spine01',Spine2:'Spine'};
 const id=names.map(name=>sk.bones.findIndex(b=>b.name===(map[name]||name)));
 const shade=new Float32Array(n);
 const joints=new Uint16Array(n*4),weights=A.wts.slice(),positions=new Float32Array(n*3);
 const p=new T.Vector3(),q=p.clone(),s=p.clone(),t=p.clone();
 for(let i=0;i<n;i++){
  let amount=0,lower=0;
  const j=i*4;
  for(let k=j;k<j+4;k++){
   const joint=A.jidx[k],w=weights[k];joints[k]=id[joint];
   if(!w)continue;
   if(id[joint]<0)throw Error('Missing jacket joint '+names[joint]);
   if(names[joint].endsWith('Arm'))amount+=w;
   if(names[joint].endsWith('ForeArm'))lower+=w
  }
  p.fromArray(old,i*3);shade[i]=drape(p,amount,hooded);
  const {x,y,z}=p,waist=smooth((1.18-y)/.21),collar=smooth((y-1.36)/.13);
  if(female){
   // No depth step across the side seam. A narrow projection at the
   // centre of the pattern made every print, zip and placket stand
   // away from the ribcage, especially in profile.
   const front=Math.exp(-(((y-1.30)/.17)**2));
   const wrap=smooth((z+.020)/.130);
   const ease=short==='tank'?.022:.010-.008*smooth((.100-Math.abs(x))/.108);
   q.set(x*(.78+.17*waist-.058*collar),
    .862+1.046*(y-.970),
    z*(.90+.122*waist-.06*collar)+wrap*ease*front-.012+.013*front)
  }else{
   q.set(x*(1.043-.061*waist-.088*collar),
    .903+1.166*(y-.970),
    z*(1.088-.028*waist-.16*collar)-.039-.007*collar);
   // Release the front over the sternum into the lower ribcage.
   // Work on the pattern before loading the sleeves or trim.
   const front=smooth((z-.025)/.101)*smooth((y-1.211)/.131)*smooth((1.457-y)/.102);
   q.z-=(short==='tank'?.003:.0165)*front
  }
  // Follow the raised nape on the stock rig. Keep the front opening and cords
  // at their original heights, with the turned back edge folded over the lining.
  if(!female&&!hooded)q.y+=.038*smooth((y-1.374)/.141)*smooth((.027-z)/.086);
  if(amount){
   const {arm,lower:fore,hand}=arms[+(x<0)];
   const cuff=smooth((1.054-y)/.058);
   arm(p,s,female?.804:.96);fore(p,t,female?.832+.045*cuff:.944+.034*cuff);
   q.lerp(s.lerp(t,lower),amount);
   if(cuff){
    // A ribbed pullover follows the lower arm into the turned facing.
    // Blending nearly equal hand and forearm weights used to collapse
    // this edge into the wrist when the swimmer twists the palm over.
    const handWeight=cuff*(hoodie?(female?.32:.79):female?.54:.84);
    for(let k=j;k<j+3;k++)weights[k]*=1-handWeight;
    joints[j+3]=hand;weights[j+3]=handWeight
   }
  }
  // The City template stacks both a pullover placket and two jacket
  // tracks. Turn the redundant placket into the facing and let the
  // inset shirt cover it from the collar to the bottom of the zip.
  if(A.uv[i*2]>1.5&&z>0){
   q.z+=.0038*(1-smooth((Math.abs(x)-.021)/.025));
   q.y+=.008*smooth((y-1.344)/.1)
  }
  if(!hoodie&&A.dye34[i]===2&&A.uv[i*2]<1.5&&Math.abs(x)<.007&&z>.055)q.z-=.015;
  // Curve the opened collar into the edge of the white lining.
  if(!hoodie&&!bomber&&i>=n-948&&i<n-420&&z>0){
   const center=smooth((z-.020)/.084)*(1-smooth((Math.abs(x)-.029)/.072));
   q.y+=.053*center*(1-smooth((y-1.399)/.097));
   q.z-=.018*center
  }
  // Recess the inner collar's transition under the throat. Keep the
  // turned outer edge, drawstrings, facing and zipper in place.
  if(!bomber&&!female&&y>1.369&&y<1.536&&z>-.072&&Math.abs(x)<.113&&!(stand&&i>=collarRows744)){
   const inner=smooth((y-1.369)/.060)*(1-smooth((y-1.492)/.044))
     *(1-smooth((Math.abs(x)-.052)/.061))*(1-smooth((z-.073)/.041));
   q.z-=.035*inner
  }
  // Keep the rear casing over the waistband when the lower back
  // bends away from the pelvis. Preserve the free drape above the waist.
  if(female&&!amount&&q.y<1.118&&q.z<0){
   const tuck=smooth((1.118-q.y)/.168)*smooth(-q.z/.054);
   for(let k=j;k<j+3;k++)weights[k]*=1-tuck;
   joints[j+3]=pelvis;weights[j+3]=tuck
  }
  if(female&&!shorts&&!amount&&q.y<1.068){
   const fold=smooth((1.068-q.y)/.206);
   q.x*=1-.049*fold;
   q.z-=(q.z+.011)*.025*fold
  }
  if(bomber){
   if(A.snap&&i>=4350&&z>.04){
    // The team cut fastens down the centre. Carry the existing six
    // domed snaps and both folded plackets onto that line instead of
    // leaving a second fastening or a shirt opening beside the snaps.
    const gap=.034+.010*smooth((y-1.265)/.164)+.017*smooth((y-1.404)/.088)+.015*smooth((1.100-y)/.138);
    const across=Math.abs(x)-gap;
    if(i>=6550&&i<7030){
     const snap=Math.floor((i-6550)/80);
     const center=[1.001,1.088,1.175,1.262,1.348,1.424][snap];
     const pin=.044+.010*smooth((center-1.265)/.164)+.017*smooth((center-1.404)/.088)+.015*smooth((1.100-center)/.138);
     q.x=(x+pin)*(female?.90:1);
     const overlap=[.0129,.0103,.0104,.0094,.0094,.0115];
     q.z+=overlap[snap];
    }else if(i<5815){
     q.z-=.045;
    }else if(i<6134){
     q.z-=.018
    }else if(i<6453||i<7349&&i>=7030){
     q.x=Math.sign(x)*(across-.001)*(female?.89:1);
     q.z+=.007+.002*Math.sin(Math.PI*clamp(across/.023))
    }
   }
   // Ease the outer shell above the knit cuff. The hand and lining
   // share the Yard wrist profile; the collar stays at the nape.
   const wrist=smooth((1.085-y)/.050)*amount;
   if(wrist){
    const {fore}=arms[+(x<0)];
    q.addScaledVector(fore,wrist*(female?.012:.010))
   }
   if(!amount){
    const band=smooth((1.030-y)/.035);
    // Give the two rear panels room over the sewn pocket bags as
    // each thigh drives forward. Gather the front into the zip band.
    const ease=female&&shorts?smooth((1.098-y)/.103)*smooth((.057-z)/.092):0;
    q.x*=1-.047*band+.084*ease;
    if(A.rain&&female){
     // The quilted cut already includes its storm allowance. Release
     // the front and gather the hip all the way into the bound hem.
     q.x*=1-.032*band-.056*ease
    }
    q.z-=(q.z+(female?.011:.039))*.023*band+.012*ease
   }
   if(!female&&y>1.412){
    // Finish the neckline over the original fused rib. The collar
    // roll is integral to the bomber, unlike the canvas hood.
    const rim=smooth((y-1.412)/.05);
    const outer=i>=collarRows744&&i<collarRows744+430;
    if(outer){
     q.x=x*1.03;q.z=z*1.02-.036;
     const nape=smooth((.012-z)/.057);
     q.y=1.515+.96*(y-1.472)+.012*smooth(-z/.059)+.014*nape*smooth((y-1.478)/.017)
    }else{
     q.y+=rim*.018;
     q.z+=.007*rim
    }
   }
  }
  if(suit&&!amount){
   // Roll the shirt behind the notched collar. Let the two tips sit
   // inside the facing rather than showing a bright horizontal lip.
   if(i<collarRows744&&z>.035){
    const gap=.017+.062*smooth((y-1.120)/.331);
    q.z-=.019*(1-smooth((Math.abs(x)-gap+.002)/.019))
   }else if(i>=4350&&i<4669){
    const neck=smooth((y-1.414)/.042);
    q.y-=neck*(.008-.006*smooth((Math.abs(x)-.009)/.046));
    q.x*=1-.34*neck;
    q.z+=.003*neck
   }
   if(female&&y<1.037){
    // Keep the longer skirt over a high rise even with wide hips.
    const skirt=smooth((1.037-y)/.083);
    q.x*=1+.062*skirt;
    q.z+=(q.z+.011)*.067*skirt
   }
   if(A.velvet){
    if(i>=4350&&i<4669){
     const taper=smooth((1.45-y)/.196);
     q.x*=1-.24*taper
    }
    if(i>=4988&&i<5160||i>=5639&&i<5811){
     // Round the satin-facing tips into the button line and lift the
     // upper gorge above the shoulder panels.
     const taper=clamp((1.32-y)/.171);
     q.x*=1-.69*taper;
     q.y+=.118*taper;
     q.z+=.006*smooth((y-1.32)/.11)
    }
    // Roll both ends of the cut stand down into the facing. Otherwise
    // the hollow ends expose skin triangles through the dress collar.
    if(i>=collarRows744&&i<collarRows744+430){
     const t=(i-collarRows744)%43,end=1-smooth(Math.min(t,42-t)/4);
     q.y-=end*(female?.014:.025);
     q.z+=end*(female?.006:.014)
    }
   }
   if(A.velvet||A.officer){
    // The dress blazer buttons up. Join the two facings below the
    // gorge and tuck the inset shirt back behind the button line.
    const v=smooth((1.366-y)/.101),gap=.016+.062*smooth((y-1.12)/.331);
    if(i>=4350&&i<4669){
     q.x*=1-.94*v;
     q.z-=.011*v
    }
    if(i>=4669&&i<4988||i>=5320&&i<5639){
     const band=1-smooth((Math.abs(x)-gap-.003)/.020);
     q.x-=Math.sign(x)*v*band*gap*(female?.85:1.04);
     q.z+=v*band*(x>0?.007:.003)
    }
    if(i>=5160&&i<5320){
     // Its two lower fastenings follow the three piped upper ones.
     const first=i<5240;
     q.x=x+(first?.035:.038);
     q.y-=first?.001:.044;
    }
   }
  }
  if(female&&shorts&&!amount&&q.y<.950&&q.z<-.019){
   // The shirttail clears the curved yoke and the thickness of
   // both pocket bags even when the hips turn during a stride.
   const flare=smooth((.950-q.y)/.073)*smooth((-.019-q.z)/.069);
   q.z-=flare*(.007+.014*smooth((Math.abs(q.x)-.016)/.058));
   q.x*=1+.024*flare
  }
  q.toArray(positions,i*3)
 }
 if(!short)cuffClearance(T,arms,positions,joints,sk,female);
 if(suit)seatFittings(positions,A.idx,A.velvet);
 if(short!=='tank')cap744(positions,weights,female,hoodie,short,stand);
 g.setAttribute('shade706',new T.BufferAttribute(shade,1));
 g.setAttribute('cutYard',g.attributes.position);
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(positions.length),3));
 g.setAttribute('skinIndex',new T.BufferAttribute(joints,4));
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 g.computeVertexNormals();
}

// Seat the rolling piping and every button against the fitted facing.
// The shirt, welt and folded lapels all have different depths. Resolve
// the outermost triangle at each contact once, in bind space.
function seatFittings(P,idx,velvet){
 const front=[];
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2];
  if(a>=5907||a>=5160&&a<5320||a>=collarRows744&&a<4350)continue;
  if(P[a*3+2]>.015)front.push(3*a,3*b,3*c)
 }
 function raised(k,n,step,depth){
  let x=0,y=0,z=0;const start=k*3,end=start+n*step*3;
  for(let i=start;i<end;i+=step*3){x+=P[i];y+=P[i+1];z+=P[i+2]}
  x/=n;y/=n;z/=n;
  let out=.015;
  for(let i=0;i<front.length;i+=3){
   const a=front[i],b=front[i+1],c=front[i+2];
   const x1=P[a]-P[c],x2=P[b]-P[c],x3=x-P[c];
   const y1=P[a+1]-P[c+1],y2=P[b+1]-P[c+1],y3=y-P[c+1];
   const det=x1*y2-x2*y1;
   if(Math.abs(det)<1e-9)continue;
   const u=(x3*y2-x2*y3)/det,v=(x1*y3-x3*y1)/det;
   if(u>=0&&v>=0&&u+v<=1)out=Math.max(out,P[a+2]*u+P[b+2]*v+P[c+2]*(1-u-v))
  }
  return out>.015?out+depth-z:0
 }
 for(const k of [5160,5240]){
  const off=raised(k,10,1,-.0015);
  for(let i=k;i<k+80;i++)P[i*3+2]+=off
 }
 if(!velvet)return;
 // Each cord consists of eight paired ring vertices and two caps.
 for(let k=5907;k<6267;k+=18)for(let end=0;end<2;end++){
  const off=raised(k+end,8,2,.0046);
  for(let i=end;i<18;i+=2)P[(k+i)*3+2]+=off
 }
 for(let k=6267;k<6651;k+=128){
  const off=raised(k,18,2,-.001);
  for(let i=k;i<k+128;i++)P[i*3+2]+=off
 }
}

// The licensed actors are single fused meshes. Remove the hidden jacket
// and sleeves without altering their shared geometry, hand rig or head.
// Keep the wrist, neck and waist tucks independent. A shared inlined
// smoothstep in this hot loop produced invalid neck positions and broken
// cuffs on WebKit after changing outfits. Every correction below has a
// physical limit. Positions use the same bind-space cut as the original.
function edgeBlend736(t){
 if(!(t>0))return 0;
 if(t>=1)return 1;
 return t*t*(3-2*t)
}
function cuff736(P,k,x,y,z,arm,female,hoodie){
 const wrist=arm.wrist,axis=arm.fore;
 const u=x-wrist.x,v=y-wrist.y,w=z-wrist.z;
 const along=u*axis.x+v*axis.y+w*axis.z;
 if(along>-.09&&along<(female?.008:.042)){
  const amount=edgeBlend736(((female?.008:.042)-along)/.04);
  // Taper the concealed lining beneath the turned edge. The Yard
  // opening is lower on the hand than the pullover. Keep the original
  // wrist length and let only outlying vertices follow the taper.
  const radius=Math.hypot(u-axis.x*along,v-axis.y*along,w-axis.z*along);
  const edge=hoodie?(female?-.001:.012):(female?.016:.038);
  const tuck=edgeBlend736((edge-along)/.024);
  const inside=edgeBlend736((-along-.009)/.033);
  const limit=(hoodie?.018:.013)-.006*inside;
  const original=1-(female?.22:.5)*amount;
  const lined=original+Math.min(0,limit/Math.max(radius,.001)-original)*tuck;
  const gather=hoodie&&!female?edgeBlend736((.036-along)/.022)*edgeBlend736((along+.010)/.017):0;
  const shrink=lined+gather*(.0188/Math.max(radius,.016)-lined);
  const push=female?0:-.014*amount;
  const a=(u-axis.x*along)*shrink+wrist.x+axis.x*along+push*axis.x;
  const b=(v-axis.y*along)*shrink+wrist.y+axis.y*along+push*axis.y;
  const c=(w-axis.z*along)*shrink+wrist.z+axis.z*along+push*axis.z;
  if(Math.abs(a-x)<.065&&Math.abs(b-y)<.065&&Math.abs(c-z)<.065){
   P[k]=a;P[k+1]=b;P[k+2]=c
  }
 }
 // The inner row of a cuff sits above the hand joint. Retain
 // the wrist through that row without the hidden forearm triangles
 // that break through the ribbing when the palm turns under.
 return along>(female?(hoodie?-.040:-.034):(hoodie?-.001:.005))
}
// Give an equipped band a clear strip of wrist. Roll only its own
// sleeve back along the forearm, leaving the hand free to turn.
export function cuffClearance(T,arms,p,ids,sk,female){
 const bands=channels.get(sk);
 if(!bands)return;
 for(let side=0;side<2;side++)if(bands[side]){
  const arm=arms[side],name=side?'Right':'Left';
  const id=k=>sk.bones.findIndex(b=>b.name===name+k);
  const point=k=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[id(k)].clone().invert());
  const width=point('HandIndex1').sub(point('HandPinky1'));
  const normal=width.clone().crossVectors(arm.fore,width).normalize();
  if(normal.z>0)normal.negate();
  width.crossVectors(normal,arm.fore).normalize();
  const shift=(female?.006:.004)*(side?-1:1);
  const seam=width.multiplyScalar(shift).addScaledVector(normal,.0015);
  arm.channel=bands[side];
  takeUp(T,arm,p,ids,id('ForeArm'),seam)
 }
}
function takeUp(T,arm,p,ids,fore,seam){
 const v=new T.Vector3(),axis=arm.fore,w=arm.wrist;
 const rows=[];
 let edge=Infinity;
 for(let i=0;i<p.length;i+=3){
  v.fromArray(p,i).sub(w);
  const h=-v.dot(axis);
  if(h>.192||h<-.091||v.addScaledVector(axis,h).lengthSq()>.114*.114)continue;
  rows.push(i);edge=Math.min(edge,h)
 }
 const up=Math.max(0,arm.channel-edge);
 for(const i of rows){
  v.fromArray(p,i).sub(w);
  const a=-v.dot(axis),gather=1-smooth((a-edge)/(.192-edge));
  const k=i/3*4,raised=a+up*gather;
  const ease=1-smooth((raised-.080)/.062);
  // Centre the rolled rib on the wrist, preserving its woven relief.
  // Carry the entire facing on the forearm when the player turns a palm.
  for(let j=k;j<k+4;j++)if(ids[j]===arm.hand)ids[j]=fore;
  v.addScaledVector(axis,a).multiplyScalar(1+.096*ease).addScaledVector(seam,ease);
  v.add(w).addScaledVector(axis,-raised).toArray(p,i)
 }
}
// The original collar, neck and chest are a single skinned surface.
// Retain that bridge and ease the baked-in knit into an anatomical slope.
// Use the original UV split only for shading, never for clipping faces.
function bridgeNormals(T,g,rest,f){
 const P=g.attributes.position,N=g.attributes.normal,I=g.index.array;
 const keys=new Map(),rows=[],at=[],v=new T.Vector3(),w=v.clone(),u=v.clone();
 const top=f?1.426:1.597,low=f?1.16:1.265;
 for(let i=0;i<P.count;i++){
  const y=P.getY(i);
  if(y<low||y>top||Math.abs(P.getX(i))>.229)continue;
  const key=[rest.getX(i),rest.getY(i),rest.getZ(i)].map(t=>Math.round(t*1e5)).join('/');
  let row=keys.get(key);
  if(!row){
   row={i,n:new T.Vector3()};keys.set(key,row)
  }else P.setXYZ(i,P.getX(row.i),P.getY(row.i),P.getZ(row.i));
  at[i]=row.n;rows.push(i)
 }
 for(let j=0;j<I.length;j+=3){
  const i=I[j],b=I[j+1],c=I[j+2];if(!at[i]&&!at[b]&&!at[c])continue;
  v.fromBufferAttribute(P,i);
  w.fromBufferAttribute(P,b).sub(v).cross(u.fromBufferAttribute(P,c).sub(v));
  at[i]?.add(w);at[b]?.add(w);at[c]?.add(w)
 }
 for(const i of rows){
  if(at[i].lengthSq()<1e-16)continue;
  const t=edgeBlend736((top-P.getY(i))/.038);
  v.fromBufferAttribute(N,i).lerp(at[i].normalize(),t).normalize();
  const back=edgeBlend736((-.006-P.getZ(i))/.03);
  const flank=edgeBlend736((Math.abs(P.getX(i))-.021)/.025);
  const rear=Math.max(back,flank*edgeBlend736((.018-P.getZ(i))/.029));
  const amount=rear*edgeBlend736((top-P.getY(i))/.021)*edgeBlend736((P.getY(i)-(f?1.33:1.477))/.035);
  if(amount)v.lerp(u.set(P.getX(i),.008,P.getZ(i)+(f?.016:.026)).normalize(),amount).normalize();
  N.setXYZ(i,v.x,v.y,v.z)
 }
}
function underlay(T,source,female,arms,shorts,hoodie,sk,far,bomber,short,hooded=false){
 const originalPants=female&&!shorts;
 const g=garmentBase(source,!originalPants?['position','normal','skinIndex','skinWeight']:far?['position','normal','skinIndex','skinWeight','uv']:['position','normal','skinIndex','skinWeight']),p=g.attributes.position,P=p.array;
 const ids=g.attributes.skinIndex,wts=g.attributes.skinWeight,normals=g.attributes.normal;
 const [rib,throat,skull]=['Spine','neck','Head'].map(k=>sk.bones.findIndex(b=>b.name===k));
 const pelvis=originalPants?sk.bones.findIndex(b=>b.name==='Hips'):-1;
 const legs=originalPants&&['Left','Right'].map(k=>sk.bones.findIndex(b=>b.name===k+'UpLeg'));
 const keep=new Uint8Array(p.count),idx=[];
 const rest=source.attributes.groomRest737||source.attributes.position;
 // The original diffuse map bakes the old cuff into the wrist crease.
 // Measure along each forearm before sculpting. This continuous field
 // is independent of UV splits, the new skin color and wrist flexion.
 const crease=new Uint8Array(p.count);
 g.userData.fullWrist108=arms.map(a=>!!a.channel);
 g.userData.hoodie108=!!hoodie;
 const originalJeans=!female&&!shorts;
 const h=shorts?.680:.985;
 for(let i=0,k=0;i<p.count;i++,k+=3){
  const x=P[k],y=P[k+1],z=P[k+2],a=Math.abs(x);
  if(a>(female?.259:.333)&&y>.675){
   const arm=arms[x<0?1:0],w=arm.wrist,d=arm.fore;
   const along=(x-w.x)*d.x+(y-w.y)*d.y+(z-w.z)*d.z;
   crease[i]=Math.round(255*edgeBlend736(female?(.032-along)/.026:(.034-along)/.015));
   keep[i]=arm.channel?+(along>-.080):+cuff736(P,k,x,y,z,arm,female,hoodie)
  }else if(originalPants&&y<1.02){
   // The stock blazer and trousers share an atlas and skeleton. Finish
   // the rise using only the navy island. The distant cut has a coarser
   // transition into the old blazer, so stop one row earlier on that mesh.
   keep[i]=+(y<(far?.801:.832));
   if(y>.632&&y<.89){
    const rise=edgeBlend736((y-.681)/.127);
    const back=1-edgeBlend736((z+.060)/.088);
    const middle=1-edgeBlend736((a-.021)/.067);
    const join=edgeBlend736((y-.657)/.092);
    const belt=edgeBlend736((y-.691)/.104);

    // Weight the two halves of the centre seam into the pelvis before
    // the wider sides. Otherwise the legs stretch the seam open on sit.
    const lateral=(x<0?-1:1);
    P[k]=x*(1-.14*belt)-lateral*middle*join*Math.min(.046,a+.006);
    P[k+1]=y+rise*.108;
    const A=z+.011;
    P[k+2]=-.011+A*(1-.228*belt)+.024*back*(.2+.8*middle)*edgeBlend736((y-.718)/.069)+middle*join*(-.051*back+.031*(1-back));
    if(y>.65){
     const thigh=legs[+(x<0)];
     const weight=edgeBlend736((y-.686+.045*middle)/.135);
     ids.setXYZW(i,pelvis,thigh,0,0);
     wts.setXYZW(i,weight,1-weight,0,0)
    }
    if(middle*join>.001){
     const r=middle*join*(.44+.52*Math.min(1,Math.abs(A)/.04));
     const n=new T.Vector3().fromBufferAttribute(normals,i);
     n.lerp(new T.Vector3(x*.54,.09,back>.5?-1:1).normalize(),r).normalize();
     normals.setXYZ(i,n.x,n.y,n.z)
    }
   }
   // Taper the original trouser waistband beneath the side panels
   // of a fitted top. Leave the thigh loose below the seam.
   if(y>.697&&y<.890){
    const band=edgeBlend736((y-.697)/.093)*edgeBlend736((a-.069)/.074);
    P[k]*=1-0.16*band;
    P[k+2]-=(P[k+2]+.011)*.088*band
   }
  }else if(!originalPants&&y<h+.065){
   keep[i]=+(y<h);
   if(originalJeans){
    // The default trousers share vertices with the original knit. Fold
    // only the rise beneath the new top, following the denim yoke.
    // Bit 1 marks a face that must end at the rise, even if another
    // vertex of that face is still part of the jeans.
    if(y>=h||(a>.203&&y>=.901)){keep[i]=2;continue}
    // Retain a continuation of the denim under the top. This covers
    // the space the front lining otherwise shows through in a deep sit.
    if(y>.89)crease[i]=Math.round(255*edgeBlend736((y-.89)/.024));
    const side=edgeBlend736((a-.080)/.054);
    const taper=1+.18*edgeBlend736((a-.141)/.024)*edgeBlend736((.089-Math.abs(z))/.049);
    const tuck=edgeBlend736((y-.824+.009*side)/.088)*taper;
    // The turned denim facing moves with the hips under a slimmer chest.
    // Ease only its hidden front into the waist, keeping the visible fly,
    // side seams and back panel in place as the wearer takes a stride.
    const facing=edgeBlend736((y-.862)/.064)*edgeBlend736((z-.017)/.053);
    P[k]=x*(1-.265*tuck);P[k+1]=y+.018*tuck+.068*edgeBlend736((y-.909)/.073);P[k+2]=z*(1-.335*tuck-.158*facing)
   }
  }else if(y>(female?1.155:1.263)){
   // Retain an extra ring below and outside the clavicles, then turn
   // it in under the lining. Do not fold the nape down through itself.
   const rear=edgeBlend736((-.005-z)/.057);
   const high=female?1.410:1.531+.061*rear;
   const depth=high-y;
   if(depth<0){keep[i]=1;continue}
   const shoulder=edgeBlend736((y-(female?1.207:1.329))/.095);
   const span=(female?.095:.123)+(female?.039:.05)*shoulder;
   if(a<span&&y>(female?1.197:1.302)||y>(female?1.397:1.534))keep[i]=1;
   const sideBlend=edgeBlend736((a-.022)/.025)*edgeBlend736((.028-z)/.03);
   const shade=edgeBlend736((depth+.020*sideBlend)/(female?.028:.019));
   const rim= female?edgeBlend736((a-.046)/.044):0;
   const blend=edgeBlend736(depth/(female?.055-.035*rim:.026));
   const slope=edgeBlend736(((female?1.355:1.488+.035*rear)-y)/.124);
   const mid=female?-.016:-.025;
   const rx=(female?.047:.056)+(female?.103:.119)*slope;
   const rz=(female?.035:.049)+(female?.031:.038)*slope;
   const r=Math.hypot(x/rx,(z-mid)/rz);
   const draw=blend*(1-.989/Math.max(.84,r));
   // Roll the hidden sides inwards below the shoulder join. The
   // collar itself retains the full original ring of triangles.
   const side=edgeBlend736((a-(female?.059:.076))/.074)*blend;
   P[k]=x*(1-draw)*(1-.22*side);
   P[k+1]=y-.028*side-.014*rim*blend;
   P[k+2]=mid+(z-mid)*(1-draw)*(1-.27*side);
   // Remove the old sleeve influences on the folded neckline. A smooth
   // axial partition is shared by both sides of every UV seam. It also
   // keeps the lower neck independent of the compensated cranium.
   const neckY=female?1.40:1.49;
   const lining=female?rear*edgeBlend736((1.368-y)/.073):0; const mask=blend*Math.max(lining,1-edgeBlend736((a-(female?.069:.077))/.042));
   if(mask>0&&Math.min(rib,throat,skull)>=0){
    const neck=edgeBlend736((y-neckY+.093)/.14);
    const head=edgeBlend736((y-neckY-.063)/.105);
    const shares=new Map([[rib,mask*(1-neck)],[throat,mask*neck*(1-head)],[skull,mask*neck*head]]);
    for(let j=0;j<4;j++){
     const id=ids.getComponent(i,j),w=wts.getComponent(i,j)*(1-mask);
     if(w>0)shares.set(id,(shares.get(id)||0)+w)
    }
    const take=Array.from(shares).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const total=take.reduce((sum,a)=>sum+a[1],0);
    for(let j=0;j<4;j++){
     ids.setComponent(i,j,take[j]?.[0]||0);wts.setComponent(i,j,(take[j]?.[1]||0)/total)
    }
   }
   crease[i]=Math.round(255*shade)
  }
 }
 if(short==='croptop'&&!shorts){
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),x=p.getX(i),z=p.getZ(i);
   if(h<(female?.786:.858)||h>1.137||Math.abs(x)>.20)continue;
   const ease=smooth((h-(female?.813:.878))/.089);
   p.setX(i,x*(1-.16*ease));
   p.setY(i,h-(female?.080:.151)*ease);
   p.setZ(i,(z+(female?.018:.035))*(1-.23*ease)-(female?.018:.035));
  }
 }
 const panel=originalPants&&far&&p.count===6454&&pelvis>=0&&legs.every(b=>b>=0)&&
  Math.abs(source.attributes.uv.getX(6152)-.594)<.001&&Math.abs(source.attributes.uv.getX(6123)-.452)<.001;
 // The far mesh originally leaves both leg tubes open under the
 // jacket. Use the original leg boundaries, moving the hidden seam
 // allowance to a single row that follows the pelvis when sitting.
 const inside=panel&&new Uint8Array(p.count),rim=panel&&[];
 if(panel){
  // Keep both sides of each atlas cut on identical joints. The
  // underside borrows the unprinted navy weave from the trouser lining.
  const edges={2448:2447,6152:6151,5412:5411,6123:6122,6147:6146,2611:2610,5579:5578,6129:6128,6131:6130,6121:6120};
  const uv=g.attributes.uv;
  function setSeam(i,x,y,z,wx,ny,nz,wt){
   p.setXYZ(i,x,short==='croptop'&&y>.86?.86+(y-.86)*.29:y,z);
   const n=new T.Vector3(wx,ny,nz).normalize();
   normals.setXYZ(i,n.x,n.y,n.z);
   ids.setXYZW(i,pelvis,legs[0],legs[1],0);
   wts.setXYZW(i,wt,(1-wt)/2,(1-wt)/2,0);
   uv.setXY(i,.484-.42*x,.549+.077*(y-.74)-.065*z)
  }
  for(const [i,y,z,ny,nz,wt] of [
   [2644,.946,-.076,.15,-1,1],[5603,.868,-.096,.10,-1,1],
   [5440,.805,-0.084,-.25,-1,0.77],[5602,.768,-.076,-.59,-1,0.42],
   [5439,.750,-.019,-1,-.16,.29],[5600,.776,.034,-.77,.58,.31],
   [6127,0.811,.070,-.12,1,0.52],[5599,.889,.070,.07,1,.88],[2784,.932,.059,.1,1,1]
  ])setSeam(i,0,y,z,0,ny,nz,wt);
  const left=[2448,6152,5975,6153,6147,2611,5579];
  const right=[2834,5412,6123,6136,5438,6129,6131,6121];
  for(const [ids0,dir]of [[left,-1],[right,1]]){
   const pairs=[[.031,.927,-.081],[.047,.820,-.095],[.041,0.746,-.076],[.033,.712,-.027],[.035,.734,.023],[.042,.807,.056],[.036,.919,.069]];
   if(dir>0)pairs.splice(1,0,[.034,.881,-.097]);
   for(let j=0;j<ids0.length;j++){
    const i=ids0[j],[width,h,z]=pairs[j];
    const back=z<-.05;
    for(const id of [i,edges[i]]){
     if(id===undefined)continue;
     p.setXYZ(id,dir*width,h,z);
     const n=new T.Vector3(dir*.10,h<.74?-.75:h<.785?-.62:-.04,back?-1:z>.01?.73:-.4).normalize();
     normals.setXYZ(id,n.x,n.y,n.z);
     // Share the high hip fold with the thigh as it turns up. A rigid
     // back corner otherwise forms a point that the close model lacks.
     const wt=z<-.060&&h<.85?(h<.79?.61:.807):z>.04&&h<.84?.42:edgeBlend736((h-.66)/.202);
     ids.setXYZW(id,pelvis,legs[+(dir<0)],0,0);
     wts.setXYZW(id,wt,1-wt,0,0)
    }
    // These vertices also belong to the outer legs. Give only the
    // panel its own side of the UV seam, keeping the leg atlas intact.
    ids0[j]=p.count+rim.length;
    rim.push([i,.484-.42*dir*width,.549+.077*(h-.74)-.065*z])
   }
  }
  // Oriented paths go down the seat, under the seat, and up toward the fly.
  const m=[2644,5603,5440,5602,5439,5600,6127,5599,2784];
  for(const i of m)inside[i]=1;
  function connect(edge,steps,flip){
   let a=0,b=0;
   for(const next of steps){
    const q=edge[a],t=m[b],u=next?edge[++a]:m[++b];
    if(flip)idx.push(t,q,u);else idx.push(q,t,u)
   }
  }
  connect(left,[0,1,0,1,0,1,0,1,0,1,0,0,1,0],false);
  connect(right,[1,0,1,0,1,0,1,0,0,1,0,1,0,1,0],true);
 }
 const old=source.index.array;
 for(let i=0;i<old.length;i+=3){
  const a=old[i],b=old[i+1],c=old[i+2];
  if(panel&&(inside[a]||inside[b]||inside[c]))continue;
  // Keep the old pullover out of the free edge, including on distant
  // players, where a single triangle can span several centimetres.
  if((keep[a]|keep[b]|keep[c])===1)idx.push(a,b,c)
 }
 g.setIndex(idx);bridgeNormals(T,g,rest,female);g.setAttribute('cuffPigment',new T.BufferAttribute(crease,1,true));
 if(panel){
  // Copy every channel including the rig. Matching positions and
  // weights keep the seam closed through all body and pose changes.
  for(const [name,attr] of Object.entries(g.attributes)){
   const n=attr.itemSize,src=attr.array;
   const dst=new src.constructor(src.length+rim.length*n);
   dst.set(src);
   rim.forEach(([i,u,v],j)=>{
    const offset=src.length+n*j;
    if(name==='uv'){dst[offset]=u;dst[offset+1]=v}
    else dst.set(src.subarray(i*n,i*n+n),offset)
   });
   g.setAttribute(name,new T.BufferAttribute(dst,n,attr.normalized))
  }
 }
 return g
}
// Lift the front panel on the side where the thigh rises. The original
// skirt of the shell is below the leg pivot on this skeleton, so this
// localised fold keeps seated and running poses out of the stitched hem.
// Compute both corrections together in a single pass per side. Keeping
// the two modes out of a nested loop prevents invalid offsets on WebKit
// after several outfits have been tried on in the same preview.
function legFolds(p,curve,sign,sleeve,end,female,stock,bomber){
 const stride=new Float32Array(p.count*3),offsets=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  if(i>=sleeve&&i<end)continue;
  const y=p.getY(i),x=sign*p.getX(i),z=p.getZ(i);
  const lerp=smooth((x+.110)/.220);
  const power=smooth((curve[0]-y)/.197)*lerp*smooth((z+.10)/.158);
  stride[i*3+1]=curve[1]*power;
  stride[i*3+2]=.024*power;
  // The side of the hem rises with the folded thigh and the fabric
  // tucks into the waist rather than stretching across the kneecap.
  const fold=smooth((curve[5]-y)/.31)*lerp;
  const flank=smooth((x-.027)/.125);

  const rear=1-smooth((z+.118)/.140);
  const roll=smooth((curve[6]-y)/.14);
  offsets[i*3]=sign*flank*fold*(female?-.010+.029*rear-.007*roll:-.014+.022*rear-.003*roll);
  offsets[i*3+1]=fold*(curve[2]+curve[3]*rear+curve[4]*flank);
  offsets[i*3+2]=fold*(.013+rear*(female?-.014+.048*roll:.004+.040*roll))
  if(stock){
   // The wide-leg trousers sit lower than the independent bottoms.
   // Leave a little more depth at the seat and follow the new yoke.
   const side=flank*fold;
   offsets[i*3]+=sign*.002*side;
   offsets[i*3+1]-=(.013+.026*rear)*side+.016*fold*rear;
   offsets[i*3+2]+=fold*(.012-.039*rear)
  }
  if(bomber&&female&&!stock){
   // An independent pair has a high yoke. Let the band follow
   // that curve, keeping the folded rear panel outside the rise.
   const seat=fold*rear*(1-.52*flank);
   offsets[i*3+1]-=.009*seat;
   offsets[i*3+2]-=.030*seat
  }
 }
 return [stride,offsets]
}
function hem(T,g,female,hoodie,stock,bomber,boardPanel,span=sleeveCount744,stand=hoodie?0:430,line=null){
 const sleeve=collarRows744+stand,end=sleeve+2*span;
 // The women's short cuffs take the same pressing. Their shape is set elsewhere.
 if(line&&female&&line.short&&line.short!=='tank'){calmCuff(g.attributes.position,sleeve,span/32);g.computeVertexNormals()}
 if(line&&!female)humanLine(T,g,line.sk,{first:sleeve,span,short:line.short,thick:line.thick,band:line.band,tail:line.tail});
 const p=g.attributes.position,low=female?.868:.907;
 const curve=new Float64Array([low+.195,female?.078:.044,
  female?.040:.041,female?.016:-.018,female?.055:.062,low+.314,low+.164]);
 const left=legFolds(p,curve,1,sleeve,end,female,stock,bomber);
 const right=legFolds(p,curve,-1,sleeve,end,female,stock,bomber);
 const lifts=[left[0],right[0],left[1],right[1]].map(a=>new T.BufferAttribute(a,3));
 if(boardPanel){
  // Free the lower front from the folded leg and settle the back
  // ribbing outside the printed waistband. Keep this a separate fold
  // so that high steps and jumps use their original hem.
  const offsets=new Float32Array(p.count*3);
  for(let i=0;i<sleeve;i++){
   const y=p.getY(i),z=p.getZ(i),arc=smooth((1.15-y)/.234);
   const front=smooth((z+.032)/.105),back=smooth((-.025-z)/.084);
   offsets[i*3+1]=arc*(.023*front-.006*back);
   offsets[i*3+2]=arc*(.004*front-.018*back)
  }
  lifts.push(new T.BufferAttribute(offsets,3))
 }
 g.morphTargetsRelative=true;g.morphAttributes.position=lifts
}
// At the neck and hands, a few millimetres of the old olive sweater are
// baked into the very same triangles as skin. Refinish those transition
// texels in the wearer's pigment, keeping their baked recess shading.
// Actual skin and the jacket have independent material channels.
function turnedEdges(T,man,female,spec,originalJeans,nape=false){
 const src=man.material,mat=src.clone(),edge=new T.Color();
 const key=src.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+(female?'/wristF':originalJeans?'/wristM-hem':'/wristM')+(nape?'/nape':'');
 mat.onBeforeCompile=function(shader,r){
  src.onBeforeCompile.call(this,shader,r);
  shader.uniforms.edge706={value:edge};
  shader.vertexShader='attribute float cuffPigment; varying float wristEdge; varying vec3 opening706;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopening706=position;wristEdge=cuffPigment;');
  shader.fragmentShader='uniform vec3 edge706;varying float wristEdge;varying vec3 opening706;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   {
    float a=abs(opening706.x),y=opening706.y;
    if(${originalJeans?'true':'false'}&&wristEdge>0.&&a<.265&&y<1.2){
     float texel=smoothstep(.10,.40,diffuseColor.g);
     // Borrow weave from the unprinted denim on each native atlas.
     // Repeat the swatch in mirrored tiles to keep the fibres continuous.
     bool farRise=textureSize(map,0).x<1000;
     vec2 center=farRise?vec2(.39233,.80609):vec2(.10854,.65456);
     vec2 panel=vec2(opening706.x+.53*opening706.z,opening706.y-.29*opening706.z);
     vec2 tile=1.-abs(2.*fract(panel*vec2(8.,6.))-1.);
     vec3 denim=textureLod(map,center+.025*(tile-.5),farRise?0.:.75).rgb;
     denim*=.88+.14*clamp(diffuseColor.g,0.,1.);
     diffuseColor.rgb=mix(diffuseColor.rgb,denim,max(texel,smoothstep(.952,.976,y))*wristEdge);
    }else if(wristEdge>0.&&y<1.15){
     vec3 raw=texture2D(map,vMapUv).rgb;
     float shade=${female?'clamp(.92+.08*raw.r,.90,1.02)':'clamp(.852+.17*raw.r,.866,1.02)'};
     diffuseColor.rgb=mix(diffuseColor.rgb,edge706*shade,wristEdge);
    }
   }`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   vec3 wristNormal108=normal;
   #include <normal_fragment_maps>
   if(wristEdge>0.&&abs(opening706.x)>.26){
    normal=normalize(mix(normal,wristNormal108,wristEdge));
    diffuseColor.rgb=mix(diffuseColor.rgb,edge706*vec3(.94,.96,1.),wristEdge);
    roughnessFactor=mix(roughnessFactor,.81,wristEdge);metalnessFactor*=1.-wristEdge;
   }`);
  // At the back of the neck, blend from the scanned skin to the
  // selected tone *after* the native tint pass. The original collar
  // has its own albedo and disconnected UV islands on both meshes.
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(wristEdge>0.&&abs(opening706.x)<.245&&opening706.y>1.15){
    vec3 nape=edge706*vec3(.827,.96,.92)*(.78+.22*smoothstep(${female?'1.255,1.405':'1.385,1.548'},opening706.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,nape,wristEdge);
   }`).replace('#include <normal_fragment_maps>',`
   vec3 neckNormal706=normal;
   #include <normal_fragment_maps>
   if(wristEdge>0.&&abs(opening706.x)<.245&&opening706.y>1.15){
    normal=normalize(mix(normal,neckNormal706,wristEdge));
    metalnessFactor*=1.-wristEdge;
    roughnessFactor=mix(roughnessFactor,.83,wristEdge);
   }`)
 };
 function setSkin(s={}){
  edge.set(typeof s.skinColor==='string'&&/^#[a-f0-9]{6}$/i.test(s.skinColor)?s.skinColor:female?0xfab794:0xef9d7f)
 }
 setSkin(spec);man.material=mat;
 return {setSkin,dispose(){man.material=src;mat.dispose()}}
}
// An overhead pose bends the underarm by well over a right angle. The
// interpolated bind normal can face away from the visible surface. Ease
// the grazing transition after applying the textile relief.
function bentPanel745(shader,rest){
 const marker='#include <emissivemap_fragment>';
 shader.fragmentShader=shader.fragmentShader.replace(marker,`
  ${marker}
  {
   vec3 cut745=${rest};
   ${rest==='lay26'?`
   // The compressed gusset can turn past the rest normal. Follow the
   // actual bent surface only where the two directions diverge.
   vec3 area745=cross(dFdx(vViewPosition),dFdy(vViewPosition));
   float size745=dot(area745,area745);
   vec3 face745=area745*inversesqrt(max(1.e-24,size745));
   float reach745=(1.-metal34)*smoothstep(.068,.121,abs(cut745.x))*smoothstep(1.14,1.246,cut745.y)*(1.-smoothstep(1.404,1.484,cut745.y));
   float split745=1.-smoothstep(.40,.89,dot(face745,normal));
   float oblique745=1.-smoothstep(.12,.55,dot(normal,normalize(vViewPosition)));
   vec3 orient745=mix(normal,face745,reach745*max(split745,oblique745));
   if(size745>1.e-23)normal=orient745*inversesqrt(max(1.e-9,dot(orient745,orient745)));
   `:'float reach745=smoothstep(.101,.145,abs(cut745.x))*smoothstep(1.21,1.29,cut745.y)*(1.-smoothstep(1.40,1.46,cut745.y));'}
   vec3 view745=normalize(vViewPosition);
   float facing745=dot(normal,view745);
   float bent745=1.-smoothstep(-.11,.46,facing745);
   vec3 fitted745=normal+view745*(.24-facing745)*bent745*reach745;
   normal=fitted745*inversesqrt(max(1.e-8,dot(fitted745,fitted745)));
  }
 `)
}
const lunarInks=new WeakMap();
function lunarInk(image){
 const cached=lunarInks.get(image);
 if(cached)return cached;
 // The torso hem was printed across the final two sleeve chevrons.
 // Recover those strips from the identical earlier repeat of the
 // original ink. Keep the shared shop atlas and torso untouched.
 const tile=document.createElement('canvas'),scale=image.width/256;
 tile.width=image.width;tile.height=image.height;
 const ctx=tile.getContext('2d');
 ctx.drawImage(image,0,0);
 for(const x of [0,192])for(const y of [188,196]){
  ctx.drawImage(image,x*scale,(y-26)*scale,64*scale,4*scale,x*scale,y*scale,64*scale,4*scale)
 }
 lunarInks.set(image,tile);
 return tile
}
// The leather pattern has its own lapped collar, pockets and proportions.
// Its two separate lapel panels interrupt the same base topology that
// the reduced distant jacket uses. Put those panels after the shell.
let orderedLeather;
function leatherPattern(){
 if(orderedLeather)return orderedLeather;
 const src=catalogCut35('top','leather'),shell=catalogCut35('top','jacket');
 if(src.pos.length!==7762*3||shell.pos.length!==7446*3)return src;
 const remap=i=>i<6453?i:i<6611?i+993:i<7507?i-158:i<7665?i+97:i-316;
 const layer={...src};
 for(const [name,n] of [['pos',3],['nrm',3],['dye34',1],['jidx',4],['wts',4],['uv',2]]){
  const input=src[name],output=new input.constructor(input.length);
  for(let i=0;i<input.length/n;i++){
   const target=remap(i)*n;
   for(let k=0;k<n;k++)output[target+k]=input[i*n+k]
  }
  layer[name]=output
 }
 let base=0,end=shell.idx.length;
 const idx=new Uint16Array(src.idx.length);
 for(const v of src.idx){
  const k=remap(v);
  if(k<7446){
   if(shell.idx[base]!==k)return src;
   idx[base++]=k
  }else idx[end++]=k
 }
 if(base!==shell.idx.length||end!==idx.length)return src;
 layer.idx=idx;
 return orderedLeather=layer
}
let linedRaincoat;
function stormPattern(){
 if(linedRaincoat)return linedRaincoat;
 const rain=catalogCut35('top','puffer'),lining=catalogCut35('top','jacket');
 const pos=rain.pos.slice();
 // Both patterns share the same stitch order, including the separate
 // facings, snapped band and turned pockets. Ease the quilt towards its
 // lining so ribs stay rounded through the back crest and crossing stripe.
 if(rain.idx.length!==lining.idx.length||rain.idx.some((k,j)=>k!==lining.idx[j]))return rain;
 for(let i=0;i<pos.length;i+=3){
  const depth=.32+.26*smooth((Math.abs(pos[i])-.154)/.074);
  for(const k of [i,i+2])pos[k]=lining.pos[k]+(rain.pos[k]-lining.pos[k])*depth
 }
 return linedRaincoat={...rain,pos}
}
// The two older jackets store their artwork in the Classic GLB geometry
// (premium/striped-jacket and premium/varsity-wave-jacket). Reproject the
// original swatches and embroidered wave paths on the new pattern panels.
// No second body, image fetch, UV projection from camera, or extra draw.
const teamSwatches=new Map();
function teamPrint(cut,sku,near){
 const key=sku+'/'+Number(near);
 if(teamSwatches.has(key))return teamSwatches.get(key);
 const striped=sku==='striped-jacket';
 const img=document.createElement('canvas');
 img.width=near?768:256;img.height=img.width*2;
 const g=img.getContext('2d'),unit=img.width/256;
 g.scale(unit,unit);
 const navy=striped?'#121832':'#0f1a3d',sleeve=striped?'#242e50':'#efe1c6';
 const band=striped?'#ffbc43':'#52d7e9',tape=striped?'#fffbf1':'#efe1c6',blue='#115bb1';
 function fabric(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function wave(cx,cy,size){
  // The centers and full widths of the three ribbons are in the
  // original embroidery's own local millimetres. Read from the
  // reverse of the back panel so the badge faces away from the seam.
  g.save();g.translate(cx,cy);g.scale(size/100,-size/100);
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
  circle(0,0,100,tape);circle(0,0,89,navy);circle(22,21,42,'#ee652e');
  const X=[-70,-48,-23,2,19,41,56,70];
  const volume=[.32,1,1,1,1,.9,.6,.14];
  for(const [Y,width,c] of [
   [[-26,-60,-51,-12,-6,-21,-54,-49],16.5,blue],
   [[-2,-37,-28,11,18,2,-30,-26],12,band],
   [[12,-22,-14,25,32,17,-16,-11],5,tape]
  ]){
   g.beginPath();g.fillStyle=c;
   for(let sign of [1,-1])for(let j=0;j<8;j++){
    const i=sign===1?j:7-j;
    g.lineTo(X[i],Y[i]+sign*width*volume[i])
   }
   g.closePath();g.fill()
  }
  g.restore()
 }
 for(const dy of [0,256]){
  g.save();g.translate(0,dy);
  fabric(0,0,256,256,sleeve);
  if(striped){
   fabric(64,0,128,199,'#e83b51');
   for(let x=72;x<=173;x+=32){
    fabric(x,0,16,199,'#991c39');fabric(x+1,0,14,199,tape)
   }
   fabric(127.25,0,1.5,199,band)
  }else{
   fabric(64,0,128,199,blue);
   if(dy)wave(128,112,35);else wave(161,93,15)
  }
  for(let x of [0,192]){
   fabric(x,58,64,3,striped?tape:band);
   fabric(x,61,64,2,striped?'#e83b51':blue);
   fabric(x,63,64,7,band);
   fabric(x,70,64,1,striped?'#991c39':blue);
  }
  fabric(0,195,256,39,navy);
  fabric(0,202,256,4,band);
  fabric(64,197,128,2,striped?'#e83b51':tape);
  fabric(0,240,160,16,navy);fabric(192,240,32,16,striped?band:tape);
  fabric(224,240,32,16,tape);g.restore()
 }
 const result={...cut,img};
 teamSwatches.set(key,result);
 return result
}
export function racingPanels(A,cut,zip='',team=false,officer=false){
 const uv=A.uv.slice(),p=cut.pos;
 const start=collarRows744+(zip?0:430);
 const bands=[42,44,46,49,52,56,61,67,74,83,96,108,114,119,127,134,143,152,160,167,174,180,185,190,192,194,196,204,207,209,212,214];
 const face=new Uint8Array(p.length/3*2);
 for(let i=0;i<p.length/3;i++){
  const y=p[i*3+1];
  let u,v=(zip==='N079'?347:351)*(1.57-y);
  if(cut.dye34[i]===1){
   // Keep the raised metal edges unprinted. Borrow the light thread
   // tile in the original trim bank for highlights on the teeth.
   u=zip==='N079'?24:officer?48:208;v=249
  }else if(cut.uv[i*2]>1.5){
   u=team?752:720;v=249
  }else if(i<35*48){
   const j=i%48,k=Math.min(j,48-j),sign=j<24?1:-1;
   // The 48 columns run from the front around the entire body.
   // Spread the artwork along each quarter, with a little extra
   // ease across the shoulder blades. Both meet at the same selvedge.
   const t=Math.min(k,24-k)/12;
   const across=60*t+Math.sin(Math.PI*t)*(k>12?10:11.75);
   u=128+sign*across;
  }else if(i<start){
   u=zip==='N079'?8:16;v=249
  }else if(i<start+2*sleeveCount744){
   const n=i-start,l=Math.floor(n/32)%32,j=n%32;
   const side=n>=sleeveCount744?1:-1;
   // The two faces share the same braid along the arm, but only
   // the outward-facing half carries an embroidered patch.
   const offset=(j+12)%32-16;
   const crest=side>0?218:38;
   u=crest+Math.max(-21,Math.min(21,offset*5.1));
   face[i*2]=1;
   face[i*2+1]=Math.abs(offset)>8?1:0;
   const arc=Math.cos((j-4)*Math.PI/16);
   // A sleeve cap is deeper outside than inside. Rotate the bands
   // toward the elbow on the inside so the braid wraps the bicep.
   v=bands[l]-(1-arc)*smooth((l-2)/5)*(1-smooth((l-10)/4))*7.2;
  }else{
   if(zip){
    // Keep the folded hood separate from the front zip and cords.
    if(i>=4745&&i<5041)u=128+326*p[i*3];
    else if(i<5569){u=zip==='N079'?8:16;v=249}
    else if(i>=5905)u=128;
    else {u=zip==='N079'?40:48;v=249}
   }else {u=102;v=249}
  }
  uv[i*2]=u/256;uv[i*2+1]=v/512
 }
 return {...A,uv,face,snap:team}
}
// A stripe measured by row number bends at the elbow when a fold
// reverses. Measure along each fitted limb in rest space instead.
function zipSleeves(g,sku){
 const {uv,position:p}=g.attributes;
 const jelly=sku==='N112',laser=sku==='laserline-jacket';
 // Fold the head of the placket behind the turned neck binding.
 for(let k=5905;k<5926;k++){
  const fold=smooth((g.attributes.cutYard.getY(k)-1.38)/.047);
  if(fold)p.setZ(k,p.getZ(k)-.015*fold)
 }
 for(const side of [0,1]){
  const start=collarRows744+side*sleeveCount744;
  function center(row){
   let x=0,y=0,z=0;
   for(let i=start+row*32;i<start+(row+1)*32;i++){
    x+=p.getX(i);y+=p.getY(i);z+=p.getZ(i)
   }
   return [x/32,y/32,z/32]
  }
  function project(a,b){
   const [x,y,z]=center(a),end=center(b);
   const X=end[0]-x,Y=end[1]-y,Z=end[2]-z;
   const length=X*X+Y*Y+Z*Z;
   return k=>((p.getX(k)-x)*X+(p.getY(k)-y)*Y+(p.getZ(k)-z)*Z)/Math.max(length,.00001)
  }
  const upper=project(6,14),fore=project(17,26);
  for(let row=0;row<32;row++)for(let j=0;j<32;j++){
   const k=start+row*32+j;
   const offset=(j+12)%32-16;
   let v=uv.getY(k)*512;
   if(row<16&&(jelly||laser)){
    const upperV=(jelly?76:73)+upper(k)*(jelly?63:70);
    v+=(upperV-v)*smooth((row+.3)/3)*(1-smooth((row-12)/4))
   }
   if(row>11){
    const target=row>=27?205+Math.min(2,row-27):(laser?155:151)+(laser?34:38)*fore(k);
    v+=(target-v)*smooth((row-11)/5)
   }
   if(jelly){
    // Avoid pieces of the wide chest chevron leaking into the
    // sleeve emblem at either edge of its printed panel.
    uv.setX(k,((side?218:38)+Math.max(-15,Math.min(15,offset*4.2)))/256)
   }else if(sku==='P148'){
    uv.setX(k,((side?218:38)+Math.max(-17,Math.min(17,offset*5.1)))/256)
   }else if(laser){
    uv.setX(k,((side?222:34)+26*Math.sin(offset*Math.PI/16))/256)
   }
   uv.setY(k,Math.max(41,v)/512)
  }
 }
}
// The windbreaker tape has eight courses while the teeth are set at
// forty heights. Clear the fitted tape between courses on both bodies,
// especially through the curve from the upper chest to the collar.
function windZip(g){
 const {position:p,cutYard:rest}=g.attributes;
 const tape=p.count-84,teeth=collarRows744+2*sleeveCount744;
 // Turn the end of the tape under the brass slider. The first
 // two courses and both edge returns must finish at the same fold.
 const grip=teeth+40*16;
 for(let i=tape;i<p.count;i++){
  if(rest.getY(i)<1.43)continue;
  const fold=rest.getY(i)>1.44;
  p.setY(i,p.getY(grip)-(fold?.003:.009));
  p.setZ(i,p.getZ(grip)-(fold?.018:.004)-(i>=p.count-22?.009:0))
 }
 // The tape has eight rows and the front panel has 35. Lift only
 // the spans where the denser panel bows through the straight tape.
 // Leave the tucked return behind the cloth to close each edge.
 const offset=new Float32Array(8);
 for(let i=8*48;i<32*48;i+=48){
  const y=p.getY(i);
  if(y>p.getY(tape+7))continue;
  let r=1;
  while(r<6&&p.getY(tape+5*r+7)>y)r++;
  const k=tape+5*r+2;
  const u=clamp((p.getY(k)-y)/(p.getY(k)-p.getY(k+5)));
  const plane=p.getZ(k)+(p.getZ(k+5)-p.getZ(k))*u;
  const lift=p.getZ(i)+.0035-plane;
  offset[r]=Math.max(offset[r],lift);
  offset[r+1]=Math.max(offset[r+1],lift)
 }
 for(let i=tape;i<p.count-22;i++){
  let r=0;
  while(r<7&&rest.getY(i)<rest.getY(tape+r*5))r++;
  p.setZ(i,p.getZ(i)+offset[r])
 }
 for(let j=0;j<40;j++){
  const start=teeth+16*j,y=p.getY(start+5);
  let k=tape+2;
  while(k<tape+32&&p.getY(k+5)>y)k+=5;
  const u=clamp((p.getY(k)-y)/(p.getY(k)-p.getY(k+5)));
  const plane=p.getZ(k)+(p.getZ(k+5)-p.getZ(k))*u;
  const lift=plane+.0028-p.getZ(start+5);
  for(let i=start;i<start+16;i++)p.setZ(i,p.getZ(i)+lift)
 }
 g.computeVertexNormals()
}
export function pullover(T,A,item,far,female,lined){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(A.pos,3));
 geometry.setAttribute('uv',new T.BufferAttribute(A.uv,2));
 geometry.setIndex(new T.BufferAttribute(A.idx,1));
 const texture=new T.Texture(item.sku==='moon-jelly-hoodie'?lunarInk(A.img):A.img);
 texture.flipY=false;texture.anisotropy=4;texture.needsUpdate=true;
 const V=(x=1,y=1,z=1)=>new T.Vector3(x,y,z);
 const pigment=hex=>hex&&(item.source==='classic'||item.cut)?V(...hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)):V();
 const shimmer=new Float32Array(4);
 const material=coastOutfit('top',texture,item.dye?{WEAVE:1,VAULT_DYE21:1}:{WEAVE:1},T.DoubleSide,{
  lining516:{value:item.lining?pigment(item.lining):V()},glow516:{value:shimmer},base:{value:item.cut&&!item.starter159?V():pigment(item.color)},accent:{value:pigment(item.accent)},
  bias:{value:0}
 },'uniform float bias; attribute vec3 cutYard; void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}',fs);
 if(item.dye)material.uniforms.vaultDye21={value:pigment(item.dye)};
 const suit=item.sku==='top/suit'||item.sku==='P059'||item.sku==='P147'||item.fit158&&item.cut==='suit';
 if(item.sku==='P059'||item.sku==='P119')material.defines.VELVET659=1;
 const leather=item.sku==='top/leather'||item.cut==='leather',bomber=leather||item.cut==='denim'||item.sku==='top/jacket'||item.cut==='jacket'||item.cut==='puffer';
 if(bomber||suit||item.cut==='zipup'){
  const trim=new Uint8Array(A.dye34.length);
  for(let i=0;i<trim.length;i++)trim[i]=+(A.dye34[i]===1);
  geometry.setAttribute('brass',new T.BufferAttribute(trim,1))
 }
 const setup=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  setup.call(this,shader,renderer);
  shader.vertexShader='attribute float shade706;varying float cloth706;\n'+shader.vertexShader.replace('tailorRest=position;','tailorRest=cutYard;cloth706=shade706;');
  shader.fragmentShader='varying float cloth706;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n diffuseColor.rgb*=cloth706;');
  shader.fragmentShader=shader.fragmentShader.replace('vec4 dye=texture2D(map,coord);',`
   vec2 dx734=dFdx(coord),dy734=dFdy(coord);
   vec4 dye=dot(dx734,dx734)+dot(dy734,dy734)<1.e-10
    ?textureLod(map,coord,0.):textureGrad(map,coord,dx734,dy734);
  `);
  if(A.velvet){
   // Use the separate swatch islands to keep the cord and ivory inset
   // crisp under dye, with a satin roll on the folded edges.
   shader.fragmentShader=shader.fragmentShader.replace('if(vMapUv.x<=1.5)pigment=vaultFabric21(', 'if(vMapUv.x<=1.5&&coord.y<.91)pigment=vaultFabric21(')
    .replace('#include <emissivemap_fragment>', `
     #include <emissivemap_fragment>
     if(vMapUv.x<1.5&&coord.y>.91&&hardware<.5)roughnessFactor=.48;
     if(vMapUv.x>1.5){
      vec2 mm=tailorRest.xy*1000.;
      float width=abs(mm.x),seam=abs(width-9.);
      float fade=1.-smoothstep(1.,3.,fwidth(mm.x));
      float button=length(vec2(mm.x,mod(mm.y-1324.+22.,44.)-22.));
      diffuseColor.rgb*=.96-.12*smoothstep(7.,11.,width)
       -fade*(.26*(1.-smoothstep(.2,1.2,seam))+.31*(1.-smoothstep(1.,4.,abs(button-3.2))));
      roughnessFactor=.78;
     }
     float cuffDistance=abs(tailorRest.y-1.004);
     if(abs(tailorRest.x)>.215&&cuffDistance<.010){
      float aa=max(.00025,fwidth(cuffDistance));
      float cord=1.-smoothstep(.0022-aa,.0022+aa,cuffDistance);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.013,.26),cord);
     }
    `)
  }
  if(A.face){
   shader.vertexShader='attribute vec2 patchFace; varying vec2 sleeveFace;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;sleeveFace=patchFace;');
   shader.fragmentShader='varying vec2 sleeveFace;\n'+shader.fragmentShader.replace('vec2 dx734=dFdx(coord),dy734=dFdy(coord);',`
    vec2 dx734=dFdx(coord),dy734=dFdy(coord);
    // The first ring of the cap shares its vertices with the torso.
    // Read the actual binding swatch here instead of interpolating
    // from chest artwork through to the sleeve's part of the atlas.
    if(sleeveFace.x>.0001&&sleeveFace.x<.9999){
     coord=vec2(28.,46.)/vec2(256.,512.);
     dx734=dy734=vec2(0.);
    }else if((sleeveFace.x>.5?sleeveFace.y>.5:tailorRest.z<0.)&&coord.y<.445)coord.y+=.5;
    ${far&&A.snap?`
    // The reduced template joins widely spaced columns under the
    // arm. Stay inside the three-texel panel margin, so distant
    // sleeves cannot sample the neighboring fabric on this atlas.
    vec2 stepInk=vec2(.0125,.007);
    dx734=clamp(dx734,-stepInk,stepInk);dy734=clamp(dy734,-stepInk,stepInk);
    `:''}
   `).replace('if(vMapUv.x<=1.5)pigment=vaultFabric21(', 'if(vMapUv.x<=1.5&&hardware<.5)pigment=vaultFabric21(')
  }
  if(item.sku==='N135'){
   // Cut the crest from the original print once and sew it to the
   // unbroken back panel, below the folded edge of the hood.
   shader.vertexShader='attribute float torsoPanel; varying vec3 patrolInk;\n'+shader.vertexShader.replace('tailorRest=cutYard;',`
    tailorRest=cutYard;
    float chest=step(0.,cutYard.z);
    patrolInk=vec3(vec2(position.x, ${female?'1.157':'1.230'}+.052*chest-position.y)*${female?'456.':'365.'},torsoPanel);
   `);
   shader.fragmentShader='varying vec3 patrolInk;\n'+shader.fragmentShader.replace('vec2 dx734=dFdx(coord),dy734=dFdy(coord);',`
    vec2 dx734=dFdx(coord),dy734=dFdy(coord);
    vec2 badge=vec2(128.,90.)/256.;
    vec2 logoCoord=badge+patrolInk.xy/256.;
    vec2 logoX=dFdx(logoCoord),logoY=dFdy(logoCoord);
    if(abs(tailorRest.z)>.03){
     // The original vertical stripe repeats every 10 ink units. Pull
     // the same row from an undamaged repeat beneath the old crest.
     vec2 delta=coord-badge;
     if(dot(delta,delta)<(40.*40.)/(256.*256.)){
      coord.x=(79.+mod(256.*coord.x-79.,10.))/256.;
     }
     if(patrolInk.z>.5&&dot(patrolInk.xy,patrolInk.xy)<38.6*38.6){
      coord=logoCoord;dx734=logoX;dy734=logoY;
     }
    }
   `);
  }
  if(item.sku==='P057'){
   // The pouch and its coin are sewn to the front only.
   shader.fragmentShader=shader.fragmentShader.replace('vec2 dx734=dFdx(coord),dy734=dFdy(coord);',`
    if(tailorRest.z<-.012&&abs(tailorRest.x)<.205&&coord.y>.19&&coord.y<.755)coord=vec2(.30,.20);
    vec2 dx734=dFdx(coord),dy734=dFdy(coord);`)
  }
  if(lined){
   // A garment's printed face should never be repeated on its inside.
   // All three authored prints have a clean swatch between the pocket
   // and ribbing. Read the original atlas there without a mip bleeding
   // the stripe into the lining. Keep the woven finish on both faces.
   shader.fragmentShader=shader.fragmentShader.replace('vec3 dyeTone=',`
    bool inside=!gl_FrontFacing&&tailorRest.y<1.139&&abs(tailorRest.x)<.197;
    if(inside)dye=textureLod(map,${item.cut==='zipup'?'vec2(113.,438.)/vec2(256.,512.)':'vec2(124.5,181.5)/256.'},0.);
    vec3 dyeTone=`).replace('outgoingLight+=enamel516(', 'if(!inside)outgoingLight+=enamel516(')
  }
  if(!far){textileRelief(shader,true,A.rain?{...item,cut:'zipup'}:item.cut==='denim'?{...item,cut:'jeans'}:item);shader.fragmentShader=shader.fragmentShader.replace('lay26*1000.','tailorRest*1000.');bentPanel745(shader,'tailorRest')}
  if(item.cut==='zipup'||suit){
   shader.vertexShader='attribute float brass;varying float hardware;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;hardware=brass;');
   shader.fragmentShader='varying float hardware;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(hardware>.5){metalnessFactor=.72;roughnessFactor=.32;}
   `)
  }
  if(bomber){
   shader.vertexShader='attribute float brass;varying float hardware;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;hardware=brass;');
   shader.fragmentShader='varying float hardware;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    vec3 mm=1000.*tailorRest;
    float widthB=abs(mm.x);
    float cuffB=smoothstep(212.,231.,widthB)*(1.-smoothstep(1034.,1045.,mm.y));
    float bandB=(1.-smoothstep(180.,205.,widthB))*(1.-smoothstep(998.,1011.,mm.y));
    float collarB=smoothstep(1457.,1484.,mm.y);
    float knitB=vMapUv.x>1.5?0.:max(max(cuffB,bandB),collarB);
    float ribB=(widthB>215.?mm.z-.135*mm.y:mm.x+.69*mm.z);
    float ribFade=1.-smoothstep(.8,2.8,fwidth(ribB));
    ${leather?`
    if(vMapUv.x>1.5)roughnessFactor=.87;
    if(hardware<.5&&vMapUv.x<=1.5){
     float fold=sin(.24*mm.y+.08*mm.x)*sin(.27*mm.z+.09*mm.y);
     roughnessFactor=mix(roughnessFactor,.458+.06*fold,.7);
     diffuseColor.rgb*=1.+.028*fold*knitB;
    }
    `:`
    diffuseColor.rgb*=1.+knitB*(-.14+.132*sin(2.*ribB)*ribFade);
    roughnessFactor=mix(roughnessFactor,.9,knitB);`}
    if(hardware>.5){metalnessFactor=.77;roughnessFactor=.33;}
   `)
  }
 };
 material.customProgramCacheKey=()=> 'island-hood734/'+Number(far)+'/'+item.sku+(item.dye?'/dye':'')+(lined?'/hem':'')+(item.sku==='N135'?'/'+Number(female):'');
 const glowing=item.source==='wheel'||item.glow;
 const calm=glowing&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function glow({time=0,speed=0,action}={}){
  const weight=Math.min(1,speed/5.3125);
  shimmer[0]=item.glow||.65;shimmer[1]=calm?0:time+(item.glow?Number(item.sku.slice(1)):item.sku==='laserline-jacket'?102:item.sku==='iceberg-puffer'?113:106)*.041;
  shimmer[2]=calm?0:weight*.62;
  shimmer[3]=calm?0:action?.startsWith('jump')?1:weight*.4
 }
 return {geometry,material,glow:glowing?glow:null,release(){texture.dispose()}}
}

export async function addJacket({THREE:T,man,body,bones,far,tailor,signal,avatar,pause124},item){
 const bands108=wristChannels(avatar);
 if(bands108)channels.set(man.skeleton,bands108);else channels.delete(man.skeleton);
 if(entry[item?.sku]?.bundle36){
  const part=await import('./featured.js');signal?.throwIfAborted?.();
  return part.addJacket({man,body,bones,far,tailor,signal,avatar},item)
 }
 const dept=entry[item?.sku]?.department33;
 if(dept==='wdresses'){
  const {addDress}=await import('./dresses.js');signal?.throwIfAborted?.();
  return addDress({THREE:T,man,body,bones,far,signal,avatar,pause124},item)
 }
 if(dept==='wswim'){
  const {addSwim}=await import('./swim.js');signal?.throwIfAborted?.();
  return addSwim({THREE:T,man,body,bones,far,signal,avatar,pause124},item)
 }
 const set=item?.sku==='cvlace'?await import('./maxi.js'):null;
 if(set)item=set.part(item,'top');
 const stock=entry[item?.sku],shape=stock?.shape36;
 if(item?.ownedTop||stock?.cloth36&&['mtees','mshirts','wtees'].includes(stock.department33)){
  const {addCityTop}=await import('./city-tops.js');
  return addCityTop({THREE:T,man,body,bones,far,signal,avatar,pause124},item)
 }
 if(stock?.cloth36&&['quarter','ombre','chunky','cardi','shacket','utility','sherpa','puff','vest'].includes(shape)){
  const {addOuter}=await import('./city-outer.js');
  return addOuter({THREE:T,man,body,bones,far,signal,avatar,pause124},{...stock,color:item.color||stock.color})
 }
 const city=stock?.cloth36&&['canvas','wind','pullover','baja','big'].includes(shape);
 const suit=item?.sku==='top/suit'||item?.sku==='P059'||item?.sku==='P147'||item?.fit158&&item.cut==='suit';
 const puffer=item?.starter159==='puffer'||item?.fit158&&item.cut==='puffer'||item?.sku==='N111'||item?.sku==='iceberg-puffer';
 const leather=item?.sku==='top/leather'||item?.sku==='N107'||item?.sku==='P116',bomber=puffer||suit||leather||item?.fit158&&item.cut==='jacket'||item?.sku==='top/jacket'||item?.sku==='N137'||item?.sku==='N114'||item?.sku==='striped-jacket',hoodie=!bomber&&shape!=='canvas';
 const zip=item?.starter159==='zipup'||shape==='wind'||item?.cut==='zipup'&&(item.fit158||['N112','laserline-jacket','N079','P148'].includes(item.sku));
 const short=set||item?.sku==='top/tank'?'tank':item?.sku==='top/tee'?'tee':item?.sku==='top/croptop'?'croptop':null;
 if(!city&&!zip&&!short&&!bomber&&!(item?.fit158&&item.cut==='hoodie')&&!['top/hoodie','N080','N135','moon-jelly-hoodie'].includes(item?.sku))return null;
 signal?.throwIfAborted?.();
 const row=city?stock:item,color=item.color||row.color,sku=row.sku,meta={...row,color};
 const source=man.geometry,sk=man.skeleton,female=body==='female';
 const arms=[1,-1].map(sign=>sleeve(T,sk,female,sign));
 const sleeves=short?await import('./short-sleeves.js'):null;
 const anchor=short?await sleeves.anchorSkin(T,body,sk,arms,short,far,signal,man.parent.children.some(o=>o.userData.shorts728),null,pause124):null;
 signal?.throwIfAborted?.();
 const cut=city?catalogCut35('top',row.cut,row):set?catalogCut35('top','tank',entry[item.sku]):short==='croptop'?sleeves.cropPattern(catalogCut35('top','tee'),female):short?catalogCut35('top',short):puffer?stormPattern():suit?catalogCut35('top','suit'):zip?catalogCut35('top','zipup'):leather?leatherPattern():bomber?catalogCut35('top','jacket'):catalogCut35('top','hoodie');
 const team=item.sku==='N114'||item.sku==='striped-jacket';
 const print158=item.fit158?(await import('../wardrobe.js')).apparelPrint158:null;
 const panels=item.edition159||sku==='P131'?await import('./vault-panels159.js'):null;
 let A=item.edition159?await panels.edition159(item,signal,far,cut,racingPanels):city||item.starter159?cut:print158?(hoodie&&!zip?print158(cut,item.name,!far):racingPanels(print158(cut,item.name,!far,zip?'zipup':true),cut,...(zip?[item.sku]:suit?['',false,true]:['',puffer]))):sku==='P147'||item.fit158&&suit?racingPanels((await import('../wardrobe.js')).jacketPrint(cut,item.name,!far),cut,'',false,true):
  suit?(sku==='P059'?(await import('../wardrobe.js')).velvetPrint(cut,!far):cut):
  team?racingPanels(teamPrint(cut,item.sku,!far),cut,'',true):
  zip?racingPanels((await import('../wardrobe.js')).zipPrint(cut,item.name,!far),cut,item.sku):
  bomber&&item.cut?racingPanels((await import('../wardrobe.js')).jacketPrint(cut,item.name,!far),cut,'',puffer):
  hoodie&&item.source!=='classic'?(await import('../wardrobe.js')).hoodiePrint734(cut,item.name,!far):cut;
 if(item.fit158){
  const base=cut.pos.length/3;
  A=item.sku==='P131'?panels.opera159(A,cut,tails158):attach158({...A,names:A.names||cut.names},base,item.sku)
 }
 signal?.throwIfAborted?.();
 const shorts=man.parent.children.some(o=>o.userData.shorts728);
 const lined=!shorts&&(zip||item.fit158&&item.cut==='hoodie'||['N080','N135','moon-jelly-hoodie'].includes(item.sku));
 if(puffer)A.rain=true;
 if(sku==='P147'||item.fit158&&suit)A.officer=true;
 const sample=city?displayCity19(sku,color).getObjectByProperty('isMesh',true):pullover(T,A,item,far,female,lined);
 const g=sample.geometry;
 if(sku==='P119'||sku==='P131')panels.coat159(sample);
 if(A.face)g.setAttribute('patchFace',new T.BufferAttribute(A.face,2));
 fit(T,g,A,sk,female,arms,shorts,hoodie,bomber,suit,short,!bomber&&!short);
 if(short)sleeves.dress(T,g,short,female,sample.material,far);
 if(set)set.bodice(g,sample.material,item,female);
 if(city&&zip)windZip(g);
 if(!city){
  if(zip)zipSleeves(g,item.sku);else if(hoodie)sleeves744(g,item)
 }
 if(item.sku==='N135'){
  const torso=new Uint8Array(g.attributes.position.count);
  torso.fill(1,0,35*48);
  g.setAttribute('torsoPanel',new T.BufferAttribute(torso,1))
 }
 const boardPanel=female&&hoodie&&man.parent.children.some(o=>o.userData.shorts728&&['N083','N087','N010'].includes(o.name));
 hem(T,g,female,hoodie,female&&!shorts,bomber,boardPanel,short==='tank'?7*38:short?17*32:undefined,undefined,{sk,short,thick:puffer?1:suit?.5:short?0:.55,band:short==='tee'||short==='croptop',tail:suit});
 if(city&&tailor){
  const key=zip?'zipup':hoodie?'hoodie':'cvyard';
  // The LED cuts insert four lengths of piping in front of the hood.
  const pipe=sku==='cvglow'?3920:sku==='cvsqualllit'?4745:0;
  tailor(g,body,key,pipe?catalogCut35('top',row.cut):null,pipe)
 }else if(suit)tailor?.(g,body,sku==='P059'?sku:'suit');
 else if(leather){
  if(cut===orderedLeather)tailor?.(g,body,'top/jacket',catalogCut35('top','jacket'))
 }else if(short){if(far)sleeves.farShell(g,short)}
 else tailor?.(g,body,zip?'zipup':bomber?'top/jacket':hoodie?'hoodie':sku,item.sku==='N080'||sku==='P131'?cut:null);
 const shirt=new T.SkinnedMesh(g,sample.material);
 // Open canvas jackets have a raised placket and an inset lining. Use
 // the outer torso contact for harnesses, including their distant bind.
 if(A.velvet||city&&shape==='canvas')g.userData.raisedFacing=true;
 shirt.name=sku;shirt.userData.item34=meta;shirt.userData.sku=sku;
 shirt.userData.hoodDown=!bomber&&!short;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=city?finishCityTop(shirt,meta,far,avatar?.light70,female):shirt.material;
 const lining=underlay(T,source,female,arms,shorts,hoodie,sk,far,bomber,short,!bomber&&!short);man.geometry=lining;man.add(shirt);
 const lift=raisedHem(T,man,bones,shirt);
 function update(step){
  sample.glow?.(step);if(set)return;
  if(boardPanel)shirt.morphTargetInfluences[4]=step.action==='sit'?smooth((step.progress-.23)/.63):Math.max(0,shirt.morphTargetInfluences[4]-step.dt/.155);
  lift(step)
 }
 const join=turnedEdges(T,man,female,avatar?.island70,!female&&!shorts,!female&&shirt.userData.hoodDown);
 const skin=short?sleeves.bindSkin(T,anchor,man,female,avatar.island70):null;
 const band=short==='croptop'&&!shorts?sleeves.hipPanel(T,man,female,far,catalogCut35('bottom','jeans')):null;
 return {layers:band?[shirt,skin.mesh,band.mesh]:skin?[shirt,skin.mesh]:[shirt],shell:g,update,setSkin(look){join.setSkin(look);skin?.setSkin(look)},dispose(){
  skin?.dispose();band?.dispose();
  join.dispose?.();
  man.geometry=source;
  shirt.removeFromParent();g.dispose();sample.release?.();mat.dispose();releaseGarment(source,lining)
 }}
}

// Reuse the actual rail swatch, including its separate ink, lining,
// hardware and luminous piping. Only the fitted position is skinned.
// Anchoring the print and grain to the rest cut prevents them sliding
// across a fold when switching body builds or moving between poses.
export function finishCityTop(shirt,meta,far,light,female=false){
 const luminous=tier34(meta)===2;
 const stock=light||far?{...meta,noSparks34:true}:meta;
 const mat=!far||luminous?finish34(shirt.material,stock,'fabric',shirt):shirt.material;
 const dust=shirt.children.find(c=>c.userData.particles34);
 if(dust)mat.addEventListener('dispose',()=>{
  dust.removeFromParent();dust.material.dispose()
 });
  const base=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  const shape=meta.shape36,logo=shape==='graphic'||shape==='boxy'||shape==='surfTank'&&meta.design===11||
   (shape==='pullover'||shape==='big')&&[7,8,13].includes(meta.design);
  mat.customProgramCacheKey=()=>key+'/city-top/'+(far?'far':shape)+(logo?'/crest':'');
  mat.onBeforeCompile=function(shader,r){
   base.call(this,shader,r);
   shader.fragmentShader='varying float cloth706;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n diffuseColor.rgb*='+(far?'cloth706':'mix(cloth706,1.,step(.5,mask34))')+';');
   shader.vertexShader='attribute float shade706;varying float cloth706;attribute vec3 cutYard;\n'+shader.vertexShader.replace('lay26=position+printOffset;', 'cloth706=shade706;lay26=cutYard+printOffset;')
   if(logo){
    // Keep the roundel circular through all body builds. Position is
    // already graded here, before skinning, so its dimensions can be
    // used directly without stretching the back, sleeve or collar.
    const center=shape==='graphic'||shape==='surfTank'?1.267:shape==='boxy'?1.281:1.273;
    const level=(female?.862:.903)+(female?1.046:1.166)*(center-.970);
    shader.uniforms.crestForm={value:new Float32Array([center,level,female?1.14:.94])};
    shader.vertexShader='varying vec2 crestPanel; uniform vec3 crestForm;\n'+shader.vertexShader.replace('cloth706=shade706;',`
     cloth706=shade706;
     crestPanel=vec2(0.,crestForm.x)+vec2(position.x,position.y-crestForm.y)*crestForm.z;
    `);
    shader.fragmentShader='varying vec2 crestPanel;\n'+shader.fragmentShader.replace('print26(dye26,lay26,','print26(dye26,vec3(crestPanel,lay26.z),')
   }
   if(!far){
    // Only cloth receives the tighter weave. Keep the finish and
    // spacing of the original metal fasteners.
    // Each sweater rib or quilting diamond spans a whole repeat.
    // Preserve that repeat size, then layer the fine yarn relief.
    const full=meta.fabric34==='quilt'||meta.cut==='sweater'||shape==='cardi';
    const count=full?'1.':meta.fabric34==='knit'?'6.5':'3.';
    shader.fragmentShader=shader.fragmentShader.replace('vec2(3.12,3.97)','vec2(3.12,3.97)*mix('+count+',1.,step(.5,mask34))');
    textileRelief(shader,true,meta);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      vec3 metalNormal66=normal,metalDye66=diffuseColor.rgb;
      float metalGloss66=roughnessFactor;
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      normal=mix(normal,metalNormal66,metal34);
      diffuseColor.rgb=mix(diffuseColor.rgb,metalDye66,metal34);
      roughnessFactor=mix(max(roughnessFactor,.87),metalGloss66,metal34);
      #include <normal_fragment_maps>
    `);
    bentPanel745(shader,"lay26")
   }
  };

 return mat
}
export {sleeve,fit,underlay,hem,turnedEdges,bentPanel745};

// Let the facing follow the rise as the spine folds forward over
// handlebars. Pin the low front and ease back onto the rib cage.
function waistFacing(man,shirt){
 const bottom=man.parent.children.find(o=>o.userData.shorts728)?.userData.item34;
 // Apply the same seated waist allowance to the archived catalogue's
 // fitted shirts on the female rig.
 const item=shirt.userData.item34;
 const city=item?.cloth36&&entry[shirt.userData.sku]?.slot==='top';
 const earned=man.name==='BoardwalkFemale'&&item?.ownedTop;
 if(!bottom||!(city||earned))return;
 const {position:p,skinWeight:w,skinIndex:id}=shirt.geometry.attributes;
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>1.158||z<-.042||Math.abs(x)>.207)continue;
  const front=smooth((z+.042)/.114)*smooth((.207-Math.abs(x))/.059);
  const seat=smooth((1.158-y)/.150)*front;
  if(!seat||w.getW(i)>0&&id.getW(i)!==hips)continue;
  w.setXYZW(i,w.getX(i)*(1-seat),w.getY(i)*(1-seat),w.getZ(i)*(1-seat),w.getW(i)*(1-seat)+seat);
  id.setW(i,hips)
 }
}
// A deep floor sit folds the tee above the waistband. Gather the
// front into the hip crease while keeping the turned back edge clear
// of the seat. Retain the original cloth in all other poses.
function seatedTee(T,man,shirt){
 const sku=shirt.userData.sku,stock=entry[sku];
 if(sku!=='top/tee'&&!(stock?.cloth36&&stock.cut==='tee'&&stock.shape36!=='boxy'))return;
 const separate=man.parent.children.find(o=>o.userData.shorts728);
 const lower=separate?.userData.sku;
 if(lower!=='bottom/shorts'&&!(entry[lower]?.slot==='bottom'&&entry[lower]?.parts36?.bottom==='shorts'))return;
 if(shirt.morphTargetInfluences?.length!==4)return;
 const p=shirt.geometry.attributes.position;
 const offsets=new Float32Array(3*p.count);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>1.162||Math.abs(x)>.240)continue;
  const ease=smooth((1.162-y)/.31);
  const rear=smooth((-.024-z)/.10),front=smooth((z-.025)/.098);
  const flank=smooth((Math.abs(x)-.015)/.142);
  offsets[i*3]=-x*ease*.089;
  offsets[i*3+1]=ease*(.042+.064*front*(1-.27*flank)+.012*rear-.019*flank*(.46+rear));
  offsets[i*3+2]=ease*(-.039*rear-.025*front);
 }
 shirt.geometry.morphAttributes.position.push(new T.BufferAttribute(offsets,3));
 shirt.updateMorphTargets();
 return true
}
export function raisedHem(T,man,bones,shirt){
 waistFacing(man,shirt);
 const sitting=man.name==='BoardwalkFemale'&&seatedTee(T,man,shirt);
 const legPairs=['Left','Right'].map(s=>[bones[s+'UpLeg'],bones[s+'Leg']]);
 const axis=new T.Vector3(),hip=axis.clone(),up=axis.clone(),inv=new T.Matrix4();
 return function(step){
  if(sitting){
   const v=shirt.morphTargetInfluences;
   v[4]=step?.action==='sit'?smooth((step.progress-.23)/.51):Math.max(0,v[4]-(step?.dt||0)/.155)
  }
  inv.copy(man.matrixWorld).invert();
  up.setFromMatrixPosition(bones.Spine01.matrixWorld).sub(hip.setFromMatrixPosition(bones.Hips.matrixWorld)).normalize();
  for(let i=0;i<2;i++){
   const [thigh,knee]=legPairs[i];
   axis.setFromMatrixPosition(knee.matrixWorld).sub(hip.setFromMatrixPosition(thigh.matrixWorld)).normalize();
   const gather=smooth((axis.dot(up)+.12)/.56);
   axis.transformDirection(inv);
   shirt.morphTargetInfluences[i]=(1-gather)*smooth((axis.z-.13)/.703);
   shirt.morphTargetInfluences[2+i]=gather
  }
 }
}
