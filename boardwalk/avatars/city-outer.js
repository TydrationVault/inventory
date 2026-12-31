// Use the merchandise pattern for the knitwear, utility outerwear and
// sleeveless quilted vests. Only alter the wearer's copy of each panel.
import {easeElbow,sleevePrint} from './city-tops.js';
import {entry} from '../store-layout6817.js';
import {catalogCut35} from '../shared-tailor35.js';
import {displayCity19} from '../retail-fashion19.js';
import {surfaces34} from '../weave34.js';
import {releaseGarment} from './builds.js';
import {sleeve,fit,underlay,hem,raisedHem,turnedEdges,finishCityTop} from './jacket.js';
import {anchorSkin,bindSkin,hipPanel,farShell,turnArmholes} from './short-sleeves.js';

const bodice=39*48,lapel=430,roll=7*47;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

function outerPattern(row,g){
 const A=catalogCut35('top',row.cut,row);
 if(row.shape36!=='utility')return A;
 // At the side of the waist the rail's crop mask crosses the inner
 // elbow. Keep the original cuff length and elbow joints at every build.
 const base=catalogCut35('top',row.cut,entry.cvburrow);
 const out={...A},first=bodice+lapel,last=first+2*32*32;
 for(const attr of ['pos','wts','jidx']){
  const n=attr==='pos'?3:4;
  out[attr]=A[attr].slice();
  out[attr].set(base[attr].subarray(n*first,n*last),n*first)
 }
 g.attributes.position.array.set(out.pos);
 return out
}

// The top fold and the turned inner binding share the same anatomical
// neck opening. Blend out to the undisturbed shoulder and chest rings.
function neckOpening(p,female,stand){
 const z0=female?-.009:-.027;
 for(let k=0;k<48;k++){
  const a=k*Math.PI/24,c=Math.cos(a),s=Math.sin(a);
  const front=Math.max(0,c),rear=Math.max(0,-c);
  const y=(female?1.394:1.494)-(female?.040:.050)*front*front+.013*rear+.001*Math.cos(5*a);
  const x=(female?.058:.067)*s,z=z0+(female?.070:.078)*c;
  const last=7*48+k;
  for(let row=0;row<7;row++){
   const i=row*48+k,t=[0,.026,.083,.157,.286,.43,.68][row];
   const level=y+(p.getY(last)-y)*t;
   const frontEase=front*front*ease(row/5);
   const depth=z+(p.getZ(last)-z)*(t+.12*frontEase*(1-t));
   const fall=ease(row/5);
   p.setXYZ(i,x+(p.getX(i)-x)*fall,level+.002*Math.sin(t*3.14),depth)
  }
  for(let row=0;row<4;row++){
   const f=[.45,.71,.88,.96][row];
   p.setXYZ((35+row)*48+k,x*f,y+[-.011,-.005,.001,.002][row],z0+(z-z0)*f)
  }
 }
 if(!stand)return;
 // Leave a small V at the end of the zipper. Roll the rim in at
 // the nape instead of extending the jacket right up to the skull.
 for(let row=0;row<7;row++)for(let k=0;k<47;k++){
  const i=bodice+row*47+k;
  const a=.075+k*(Math.PI*2-.15)/46;
  const c=Math.cos(a),s=Math.sin(a),front=Math.max(0,c);
  const h=(female?1.355:1.444)+[0,.031,.056,.066,.069,.067,.050][row];
  const r=[.078,.080,.079,.077,.078,.073,.054][row]*(female?.82:1);
  const lip=ease((row-.5)/3)*front**7;
  p.setXYZ(i,r*s*(1+lip*.71),h-front**3*.009,z0+r*c+.006*front)
 }
}

// Draw every tooth down to the front panel, including through the
// curve of the bust. The pull has its own raised bridge and open loop.
function mountZip(p,rest,first,quarter){
 function panel(pos,y){
  let hi=0;
  while(hi<30&&pos.getY((hi+1)*48)>y)hi++;
  const a=48*hi,b=a+48;
  const t=Math.min(1,Math.max(0,(pos.getY(a)-y)/Math.max(.001,pos.getY(a)-pos.getY(b))));
  return pos.getZ(a)+(pos.getZ(b)-pos.getZ(a))*t
 }
 for(let k=first;k<first+(quarter?844:825);k++){
  const cover=panel(p,p.getY(k));
  const d=rest.getZ(k)-panel(rest,rest.getY(k));
  const stand=quarter?.68-.46*ease((rest.getY(k)-1.434)/.030):k<first+640?.33:.57;
  p.setZ(k,cover+stand*d)
 }
}

// The stock body contains a rolled sweater seam on the flank of
// the neck. Continue it under the shoulder instead of exposing the edge.
function tuckNeck(g,female,knit){
 const {position:p,cuffPigment:dye}=g.attributes;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i),a=Math.abs(x),z=p.getZ(i);
  if(female){
   if(y<1.31||y>1.407||a>.096||z<-.012)continue;
   const tuck=ease((a-.033)/.024)*ease((1.407-y)/.017);
   if(tuck)p.setXYZ(i,x*(1-.32*tuck),y-.035*tuck,z-.012*tuck);
   continue
  }
  if(y<1.32||y>1.526||Math.abs(x)>.126)continue;
  if(knit&&a<.081&&z>-.005){
   // The original neck roll shares UVs with the torso. Match its
   // upper row to the selected skin at the open top of the zipper.
   const blend=ease((1.500-y)/.03);
   if(blend>dye.getX(i))dye.setX(i,blend)
  }
  const tuck=ease((Math.abs(x)-.043)/.021)*ease((1.526-y)/.031);
  if(tuck)p.setXYZ(i,x*(1-.44*tuck),y-.044*tuck,p.getZ(i)-.016*tuck)
 }
}

function quiltedShoulder(g,female,first){
 const {position:p,cutYard:rest}=g.attributes;
 // Extend the yoke over the shoulder before sewing the facing into
 // the armhole. A sleeveless puffer carries its loft right to this seam.
 for(let i=0;i<35*48;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
  const rise=ease((rest.getY(i)-1.305)/.118);
  const out=ease((a-.031)/.070)*rise;
  const crown=ease((a-.043)/.039)*rise*ease((9-Math.floor(i/48))/5);
  const tuck=ease((a-.090)/.052)*Math.exp(-(((i/48-13)/3.4)**2));
  const front=z>(female?-.011:-.039);
  const slope=ease((a-.078)/.04);
  p.setX(i,x+Math.sign(x)*((female?.058:.044)*out-.012*tuck));
  p.setY(i,y+(female?.063-.009*slope:.005-.007*slope)*crown+.019*tuck);
  p.setZ(i,z+out*(front?.009:-.007))
 }
 // Round the horizontal quilting into the turn over each shoulder.
 const old=p.array.slice(0,5*48*3);
 for(let i=1;i<5*48-1;i++){
  if(Math.abs(p.getX(i))<.049)continue;
  const k=i*3;
  for(let j=k;j<k+3;j++)p.array[j]=.58*old[j]+.21*(old[j-3]+old[j+3])
 }
 turnArmholes(g,female,true,first);
 // Bring the turned inner facing up under the arm without changing
 // the rolled edge or the weights of the surrounding yoke.
 if(female)for(let i=first;i<first+2*266;i++){
  const k=(i-first)%266,j=k%38;
  const fold=ease((j-9)/8)*ease((37-j)/7)*ease((Math.floor(k/38)-3)/3);
  p.setY(i,p.getY(i)+.028*fold);
  p.setX(i,p.getX(i)+Math.sign(p.getX(i))*.008*fold)
 }
}

function contour(g,female,shape,first,span){
 const {position:p,cutYard:rest,shade706:shade}=g.attributes;
 const crop=shape==='utility',lined=shape==='sherpa';
 const mid=female?-.011:-.039;
 if(shape==='vest'||shape==='puff'){
  // The stock down channels are drawn on a flat hanging cut. Ease
  // the valleys over the rib cage, keeping the trim on its shell.
  for(let i=0;i<p.count;i++){
   if(i>=first&&i<first+2*span)continue;
   const x=p.getX(i),v=rest.getY(i),z=p.getZ(i),d=z-mid;
   if(v>1.41)continue;
   const loft=.0035*Math.cos(v*84)*Math.sign(d)*ease((Math.abs(d)-.02)/.055);
   const trim=shape==='puff'&&z>.04&&v>1.23&&g.attributes.dye34.getX(i)===3?
    .0042*(1-ease((Math.abs(x)-.022)/.032)):0;
   p.setZ(i,z-loft+trim)
  }
 }
 if(shape==='vest')quiltedShoulder(g,female,first);
 else easeElbow(p,first);
 if(first!==bodice+lapel)neckOpening(p,female,first>bodice);
 if(shape==='cardi'||shape==='quarter')mountZip(p,rest,first+2*span,shape==='quarter');
 for(let i=0;i<p.count;i++){
  if(i>=first&&i<first+2*span)continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=rest.getY(i);
  // Keep the outer fabric behind the inset shirt, below the collar.
  if(first===bodice+lapel&&i<bodice&&z>-.016&&v>1.37){
   const facing=ease((v-1.37)/.044)*(1-ease((Math.abs(x)-.034)/.029));
   p.setZ(i,z-.023*facing)
  }
  // Tuck the hidden edge of the casing beneath the waist while
  // leaving the visible outside bead and topstitching in place.
  if(i>=34*48&&i<35*48){
   p.setXYZ(i,x*.54,y+.041,mid+(z-mid)*.43);
   shade.setX(i,.52)
  }else if(crop&&v<1.207){
   const cinch=ease((1.207-v)/.104);
   p.setX(i,x*(1-.082*cinch));p.setZ(i,z-.054*(z-mid)*cinch)
  }else if(lined&&v<1.143){
   const sweep=ease((1.143-v)/.177);
   p.setX(i,x*(1+.048*sweep));p.setZ(i,z+.033*(z-mid)*sweep)
  }
 }
 g.computeVertexNormals()
}

// The quilt diamonds and broad sweater ribs are visible across a shop.
// Reuse the same colour map on the distant shell. Luminous items already
// carry this swatch as part of their reflective material.
function distantPattern(mat,fabric){
 if(mat.userData.finished34||fabric!=='quilt'&&fabric!=='knit')return;
 const map=surfaces34(fabric).map;
 const base=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/outer-warp';
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.uniforms.outerWarp={value:map};
  shader.vertexShader='varying vec2 outerGrain;\n'+shader.vertexShader.replace('cloth706=shade706;',`
    cloth706=shade706;
    outerGrain=vec2(position.x+.67*position.z,position.y-.32*position.z)*vec2(3.12,3.97);
  `);
  shader.fragmentShader='uniform sampler2D outerWarp; varying vec2 outerGrain;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    vec3 yarn=texture2D(outerWarp,outerGrain).rgb*1.12;
    diffuseColor.rgb*=mix(yarn,vec3(1.),step(.5,printLock34));
  `)
 }
}

export async function addOuter({THREE:T,man,body,bones,far,signal,avatar},row){
 const {sku,shape36:shape}=row;
 const vest=shape==='vest',crop=shape==='utility',quilt=vest||shape==='puff';
 const outer=quilt||crop||shape==='shacket'||shape==='sherpa';
 const stand=outer?lapel:shape==='quarter'||shape==='cardi'?roll:0;
 const span=vest?7*38:32*32,short=vest?'tank':crop?'croptop':null;
 const female=body==='female',source=man.geometry,sk=man.skeleton;
 const separate=man.parent.children.some(m=>m.userData.shorts728);
 const arms=[1,-1].map(s=>sleeve(T,sk,female,s));
 signal?.throwIfAborted?.();
 const anchor=short?await anchorSkin(T,body,sk,arms,short,far,signal,separate,vest?'tank':'flannel'):null;
 signal?.throwIfAborted?.();
 // A tank exposes more of the ribcage than a padded vest. Ease the
 // hidden torso under the facing, leaving the arm rig untouched.
 if(vest&&female){
  const p=anchor.attributes.position,I=anchor.attributes.skinIndex,w=anchor.attributes.skinWeight;
  const torso=sk.bones.findIndex(b=>b.name==='Spine');
  for(let i=0;i<p.count;i++){
   if(I.getX(i)!==torso)continue;
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
   const tuck=ease((1.329-y)/.083)*ease((y-1.13)/.048)*ease((a-.061)/.052)*ease((w.getX(i)-.31)/.49);
   if(tuck)p.setXYZ(i,x*(1-.30*tuck),y,z-.14*tuck*(z+.011))
  }
  anchor.computeVertexNormals()
 }
 const sample=displayCity19(sku,row.color).getObjectByProperty('isMesh',true);
 const g=sample.geometry,cut=outerPattern(row,g);
 const pattern=quilt?{...cut,rain:true}:cut;
 fit(T,g,pattern,sk,female,arms,separate,!outer,outer,false,vest?'tank':null,false,stand);
 contour(g,female,shape,bodice+stand,span);
 hem(T,g,female,!outer,female&&!separate,outer,false,span,stand);
 const shirt=new T.SkinnedMesh(g,sample.material);
 shirt.name=sku;shirt.userData.item34=row;shirt.userData.sku=sku;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=finishCityTop(shirt,row,far,avatar.light70,female);
 if(shape==='shacket'||shape==='ombre'||shape==='cardi'||shape==='chunky')sleevePrint(T,g,mat,span,bodice+stand);
 if(far){
  distantPattern(mat,row.fabric34);
  farShell(g,vest?'tank':'flannel',stand);
  shirt.updateMorphTargets()
 }
 const lining=underlay(T,source,female,arms,separate,!outer,sk,far,outer,short,!female);
 if(!female||!outer)tuckNeck(lining,female,!outer);
 man.geometry=lining;man.add(shirt);
 const join=turnedEdges(T,man,female,avatar.island70,!female&&!separate,!female);
 const skin=anchor?bindSkin(T,anchor,man,female,avatar.island70):null;
 const band=crop&&!separate?hipPanel(T,man,female,far,catalogCut35('bottom','jeans')):null;
 const update=raisedHem(T,man,bones,shirt);
 return {layers:[shirt,skin?.mesh,band?.mesh].filter(Boolean),shell:g,update,
  setSkin(look){join.setSkin(look);skin?.setSkin(look)},
  dispose(){
   band?.dispose();skin?.dispose();join.dispose();
   man.geometry=source;
   shirt.removeFromParent();g.dispose();mat.dispose();releaseGarment(source,lining)
  }}
}
