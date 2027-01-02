import {swatch158} from './city-archive-print158.js';
// Surf tees, bound tanks, camp shirts and brushed overshirts. Retain the
// shop's actual swatch, dye channels, pockets, piping and button layout.
import {entry} from '../store-layout6817.js';
import {catalogCut35} from '../shared-tailor35.js';
import {displayCity19} from '../retail-fashion19.js';
import {releaseGarment} from './builds.js';
import {sleeve,fit,underlay,hem,raisedHem,turnedEdges,finishCityTop} from './jacket.js';
import {anchorSkin,dress,farShell,bindSkin,hipPanel} from './short-sleeves.js';

const torso=39*48,stand=430;
// The cropped rail grading tapers everything below the waist, including
// the inside elbow where a loose sleeve overlaps the waist in bind pose.
// Keep that entire sleeve on the same uncropped grain and limb weights.
function pattern(row,geometry,collar,span){
 const A=catalogCut35('top',row.cut,row);
 if(!A.exposeWaist36||row.cut==='croptop')return A;
 const long=row.cut==='flannel';
 const source=catalogCut35('top',row.cut,long?entry.cvbluff:entry.cvwash);
 const first=torso+(collar?stand:0),last=first+2*span;
 const copy={...A};
 for(const attr of ['pos','jidx','wts']){
  const stride=attr==='pos'?3:4;
  const values=copy[attr]=A[attr].slice();
  values.set(source[attr].subarray(first*stride,last*stride),first*stride);
 }
 geometry.attributes.position.array.set(copy.pos);
 return copy
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// The long overshirt's elbow folds have a pitch of only a few
// millimetres. Ease the turn between adjoining rows before skinning so
// the compressed inside of a flexed elbow doesn't form pointed fins.
// Leave the cap and all nine rows of the rolled cuff unchanged.
export function easeElbow(p,first){
 const a=p.array,scratch=new Float32Array(14*32*3);
 for(const start of [first,first+32*32]){
  const base=(start+9*32)*3;
  for(let pass=0;pass<3;pass++){
   for(let j=0;j<14*32;j++){
    const i=base+3*j;
    const prev=j%32?i-3:i+93,next=j%32===31?i-93:i+3;
    for(let k=0;k<3;k++){
     const span=(a[i+k-96]+a[i+k+96])*.5;
     const round=(a[prev+k]+a[next+k])*.5;
     scratch[j*3+k]=.31*a[i+k]+.43*span+.26*round
    }
   }
   a.set(scratch,base)
  }
 }
}
function turnFacing(g,female,crop,collar,span,separate,rib,pelvis){
 const {position:p,cutYard:cut,shade706:shade}=g.attributes;
 const first=torso+(collar?stand:0);
 const mid=female?-.011:-.039;
 if(span===32*32)easeElbow(p,first);
 // Keep the inner turned hem inside the waistband when seen from
 // underneath. The visible edge and its twin-needle row stay free.
 for(let i=0;i<p.count;i++){
  if(i>=first&&i<first+2*span)continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(rib&&i<35*48){
   // Rib knit takes up gently at the natural waist before relaxing
   // over the waistband. Leave the top and lower facing unchanged.
   const tension=Math.exp(-(((cut.getY(i)-1.139)/.101)**2));
   p.setX(i,x*(1-(female?.082:.050)*tension));
   p.setZ(i,z-.054*(z-mid)*tension)
  }
  const ease=smooth(((crop?1.212:1.132)-cut.getY(i))/(crop?.112:.145));
  if(crop&&separate){
   // The separate high rise sits above the sewn-in jeans. Let the
   // boxy T-shirt clear its front when the rider leans over the bars.
   if(!collar)p.setY(i,y+ease*((female?.021:.008)+.008*smooth((z+.063)/.14)));
   // The wider hip on this rig sits well outside the forward bend
   // of the spine. Ease the shirt gradually toward the pelvic seam
   // from below the crest, carrying the buttons with the placket.
   const {skinIndex:ids,skinWeight:w}=g.attributes;
   const seat=female?(collar?.35:.39)*smooth((1.334-cut.getY(i))/.29):0;
   if(seat){
    w.setXYZW(i,w.getX(i)*(1-seat),w.getY(i)*(1-seat),w.getZ(i)*(1-seat),w.getW(i)*(1-seat)+seat);
    ids.setW(i,pelvis)
   }
  }
  if(!crop&&i>=34*48&&i<35*48){
   p.setXYZ(i,x*.46,y+.048,mid+(z-mid)*.42);
   shade.setX(i,.47);
  }else if(crop||!separate){
   p.setX(i,p.getX(i)*(1-ease*(crop?.073:collar?.033:.079)));
   p.setZ(i,p.getZ(i)-ease*(z-mid)*(crop?.041:.023))
  }
 }
 g.computeVertexNormals()
}

// These prints repeat around a sleeve as a separate sewn panel. A
// frontal projection bends stripes into arches at the outside shoulder.
// Encode each of the 32 seams as a circular coordinate, then unwrap it
// at the underarm. Keep the cotton grain and folds on the original cut.
export function sleevePrint(T,g,mat,span,first=torso+stand){
 const arc=new Int8Array(g.attributes.position.count*2);
 for(let j=0;j<32;j++){
  const angle=Math.PI*(j+4)/16;
  const x=Math.round(127*Math.sin(angle)),z=Math.round(-127*Math.cos(angle));
  for(let i=first+j;i<first+2*span;i+=32){arc[2*i]=x;arc[2*i+1]=z}
 }
 g.setAttribute('panelArc',new T.BufferAttribute(arc,2,true));
 const base=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/sleeve-arc';
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.vertexShader='attribute vec2 panelArc;varying vec2 armWeft;\n'+shader.vertexShader.replace('cloth706=shade706;', 'cloth706=shade706;armWeft=panelArc;');
  shader.fragmentShader='varying vec2 armWeft;\n'+shader.fragmentShader.replace('vec3 pattern26=print26(dye26,lay26,',`
     vec3 piece=lay26;
     if(dot(armWeft,armWeft)>.0001){
      float along=atan(armWeft.y,armWeft.x)+1.570796;
      piece.x=sign(lay26.x)*(.217+.0575*along);
     }
     vec3 pattern26=print26(dye26,piece,`)
 }
}

export async function addCityTop({THREE:T,man,body,bones,far,signal,avatar,pause124},item){
 const saved=item?.ownedTop,row=saved||item?.city158?item:entry[item?.sku];
 if(!saved&&!row?.city158&&(!row?.cloth36||!['mtees','mshirts','wtees'].includes(row.department33)))return null;
 const {sku,cut}=row,meta={...row,color:item.color||row.color};
 const collar=cut==='polo'||cut==='flannel'||cut==='denim',long=cut==='sweater'||cut==='flannel'||cut==='denim'||cut==='blouse',tank=cut==='tank';
 const span=long?32*32:tank?7*38:17*32;
 const crop=cut==='croptop'||row.shape36==='croplaid'||row.shape36==='boxy';
 const short=long?null:tank?'tank':'tee',exposed=crop?'croptop':cut==='blouse'?'blouse':short;
 const source=man.geometry,sk=man.skeleton,female=body==='female';
 const separate=man.parent.children.some(o=>o.userData.shorts728);
 const arms=[1,-1].map(sign=>sleeve(T,sk,female,sign));
 signal?.throwIfAborted?.();
 const owned=row.starter159?await import('./starter-print159.js'):saved?await import('./owned-tops.js').catch(()=>{
  signal?.throwIfAborted?.();
  return import('./owned-tops.js?retry='+Date.now())
 }):null;
 signal?.throwIfAborted?.();
 const anchor=exposed?await anchorSkin(T,body,sk,arms,exposed,far,signal,separate,row.shape36==='boxy'||row.shape36==='wash'?'loose':cut==='blouse'?'flannel':cut,pause124):null;
 signal?.throwIfAborted?.();
 const sample=owned?owned.print(T,item,far,female):row.city158?swatch158(meta):displayCity19(sku,meta.color).getObjectByProperty('isMesh',true);
 const g=sample.geometry,A=owned?sample.source:pattern(row,g,collar,span);
 fit(T,g,A,sk,female,arms,separate,!collar,collar,false,short);
 const shirt=new T.SkinnedMesh(g,sample.material);
 // The uncropped shirt covers a separate waistband. Mark the actual
 // fitted cut, including saved swatches that have no current rail tag.
 shirt.userData.overRise158=female&&!crop&&separate&&row.slot==='top';
 shirt.name=sku;shirt.userData.item34=meta;shirt.userData.sku=sku;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=owned?sample.material:finishCityTop(shirt,meta,far,avatar.light70,female);
 if(!collar&&!long)dress(T,g,short,female,mat,far,!saved);
 else if(!owned)sleevePrint(T,g,mat,span,torso+(collar?stand:0));
 turnFacing(g,female,crop,collar,span,separate,row.shape36==='rib'||cut==='sweater',sk.bones.findIndex(b=>b.name==='Hips'));
 if(owned)sample.finish();
 hem(T,g,female,!collar,female&&!separate,collar,false,span,undefined,{sk,short,thick:long?.35:0,band:!collar&&(short==='tee'||cut==='sweater'),tail:collar});
 if(far)farShell(g,long?'flannel':cut,collar);
 shirt.updateMorphTargets();
 const lining=underlay(T,source,female,arms,separate,!collar,sk,far,collar,exposed);
 man.geometry=lining;man.add(shirt);
 const join=turnedEdges(T,man,female,avatar.island70,!female&&!separate,tank&&!female);
 const skin=anchor?bindSkin(T,anchor,man,female,avatar.island70):null;
 const band=crop&&!separate?hipPanel(T,man,female,far,catalogCut35('bottom','jeans')):null;
 const lift=raisedHem(T,man,bones,shirt);
 const update=sample.glow?step=>{sample.glow(step,shirt);lift(step)}:lift;
 return {layers:[shirt,skin?.mesh,band?.mesh].filter(Boolean),shell:g,update,
  setSkin(look){join.setSkin(look);skin?.setSkin(look)},
  dispose(){
   skin?.dispose();band?.dispose();join.dispose?.();
   man.geometry=source;
   shirt.removeFromParent();g.dispose();sample.release?.();mat.dispose();releaseGarment(source,lining)
  }}
}
