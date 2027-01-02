// Use the owner's original sew516 / thread515 print and physical details.
// The rail's full cuts share the same opening, seam and sleeve topology
// as City tops, but these older prints are projected from a flat atlas.
import {cropPattern} from './short-sleeves.js';
import {catalogCut35} from '../shared-tailor35.js';
import {ownedTopPrint,apparelPrint158} from '../wardrobe.js';
import {pullover,racingPanels} from './jacket.js';
import {attach158} from './fitted158.js';

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function denim(atlas,cut,female){
 const source=racingPanels(atlas,cut);
 // Leave the pocket flaps and the back yoke room to turn. Move the
 // original chest patches above the pockets and the sun below the yoke.
 for(let i=0;i<35*48;i++){
  const v=source.uv[2*i+1]*512,front=cut.pos[3*i+2]>0;
  const factor=front?smooth((v-33)/16)*(1-smooth((v-109)/62)):smooth((v-31)/38)*(1-smooth((v-137)/56));
  const target=90+(v-(front?73:102))*(front?female?1.64:1.54:female?1.21:1.01);
  source.uv[2*i+1]=(v+(target-v)*factor)/512
 }
 return source
}

// Keep the separate sleeve swatches on the arm, unwrapped from a single
// seam at the inside. A straight projection can put pieces of chest art
// on the back of an arm or lose the whole crest in the turned cuff.
function sleeves(T,g,mat,item,female){
 const {sku,cut}=item,palm=sku==='N043',cove=sku==='cove-club-jersey';
 const first=1872+(cut==='polo'?430:0),rows=cut==='blouse'?32:17;
 const uv=g.attributes.uv,arc=new Int8Array(uv.count*2);
 const bands=[44,47,51,55,63,76,87,95,106,115,117,119,127,129,130,131,132];
 for(let i=first;i<first+2*rows*32;i++){
  const j=i-first,side=j>=rows*32,n=(j>>5)%rows;
  const angle=Math.PI*((j&31)-4)/16;
  arc[i*2]=Math.round(127*Math.cos(angle));arc[i*2+1]=Math.round(127*Math.sin(angle));
  const original=uv.getY(i)*256;
  let v=original;
  if(cove)v=bands[n]-(1-Math.cos(angle))*smooth((n-1)/6)*6;
  else if(cut==='blouse'||sku==='P054'){
   const center=i-(j&31)+4;
   v=uv.getY(center)*256;
  }
  uv.setXY(i,(side?218:38)/256,v/256)
 }
 g.setAttribute('seamArc',new T.BufferAttribute(arc,2,true));
 const backs={
  // Patches, buttons and lapels belong to the front of these designs only.
  N038:'if(sheet.y>20.&&sheet.y<118.)sheet.x=sheet.x>128.?104.:min(sheet.x,112.);',
  N041:'if(sheet.y<98.)sheet.x=70.;',
  N043:'sheet.y+=256.;',
  N045:'if(sheet.y>24.&&sheet.y<128.)sheet.x=sheet.x>128.?104.:min(sheet.x,112.);',
  P091:'if(sheet.y>46.&&sheet.y<122.&&abs(sheet.x-128.)<36.)sheet.x=82.;',
  N039:'if(sheet.y>28.&&sheet.y<204.)sheet.x=sheet.y>120.&&sheet.y<166.?74.:104.;',
  N040:'if(sheet.y>29.&&sheet.y<99.)sheet=vec2(96.,74.);',
  N078:'if(abs(sheet.x-128.)<7.)sheet.x=118.;',
  P053:'sheet.x=128.;',
  P054:'if(sheet.y>54.&&sheet.y<84.&&abs(sheet.x-128.)<(sheet.y<65.?25.:12.5))sheet.x=256.-sheet.x;',
  'cove-club-jersey':'sheet.x=256.-sheet.x;',
  N076:`if(sheet.y<=40.5)sheet.x=90.;
    else if(sheet.y<103.)sheet.y+=64.;
    if(sheet.y>183.&&sheet.y<213.)sheet.x=113.;
    if(sheet.y>165.&&sheet.y<188.&&abs(sheet.x-128.)<15.)sheet.x=158.;`
 };
 const graphic=cove||sku==='N077'||sku==='P055';
 const offset=cove?90:sku==='N077'?88:99;
 const base=mat.onBeforeCompile;
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.vertexShader='attribute vec2 seamArc;varying vec2 armBand;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;armBand=seamArc;');
  shader.fragmentShader='varying vec2 armBand;\n'+shader.fragmentShader.replace('vec2 dx734=dFdx(coord),dy734=dFdy(coord);',`
   vec2 sheet=coord*256.;
   float onArm=dot(armBand,armBand);

   if(onArm>.0001){
    float arc=atan(armBand.y,armBand.x);
    ${cove?'sheet.x=(tailorRest.x>0.?218.:38.)+clamp(arc*30.,-21.,21.);':
      palm?'sheet.x=128.+arc*21.4859;sheet.y+=256.;':
      sku==='P054'?'sheet.x=7.+mod(arc*15.278875+24.,48.);':
      sku==='N042'?'sheet.x=97.+mod(arc*17.825354+28.,56.);sheet.y*=.92;':
      sku==='N076'?'sheet.x=28.+arc*8.41;':'sheet.x=32.;'}
   }else if(sheet.y<230.){
    sheet.x=clamp(sheet.x,65.5,190.5);
    ${sku==='N076'?'if(sheet.y>182.9&&sheet.y<213.&&(sheet.y>187.||abs(sheet.x-128.)>12.))sheet.x=113.;':''}
    ${backs[sku]?'if(tailorRest.z<0.){'+backs[sku]+'}':''}
    ${graphic?`
    float center=${offset}.;
    float grade=smoothstep(24.,51.,sheet.y)*(1.-smoothstep(147.,196.,sheet.y));
    sheet.y+=grade*((sheet.y-center)*${female?'.312':'.093'}-${cove?'6.':'9.'});
    ${sku==='N077'?'sheet.y=max(32.,sheet.y);':''}`:''}
   }
   ${sku==='N040'?'if(onArm>.0001)sheet.y=max(60.,sheet.y);else if(sheet.y<44.&&abs(sheet.x-128.)>27.)sheet=vec2(96.,74.);':''}
   coord=sheet/${palm?'vec2(256.,512.)':'256.'};
   vec2 dx734=dFdx(coord),dy734=dFdy(coord);
   ${['N076','P054','N040','N038','N041','N043','N045','P091'].includes(sku)?`
   // Keep a jump between non-adjacent parts of the same print from
   // mixing unrelated ink into the shoulder, back badge or belt.
   if(${sku==='N076'?'':'onArm<.0001&&'}max(length(dx734),length(dy734))>.046)dx734=dy734=vec2(0.);
   `:''}
   ${sku==='N042'||sku==='P054'?`
   // Preserve the mip level where the check repeats at the inner arm.
   float repeatWidth=${sku==='N042'?'56.':'48.'}/256.;
   if(onArm>.0001){
    dx734.x-=round(dx734.x/repeatWidth)*repeatWidth;
    dy734.x-=round(dy734.x/repeatWidth)*repeatWidth;
   }`:''}`)
 }
 const key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/atlas/'+Number(female)+(sku==='N040'?'/yoke':'')
}

// Secure the original waist bow and map marker to the same rows and
// skin weights as the placket. Keep the marker's authored bob on a
// raised face, following the cloth when the player bends forward.
function pin(g,start,item,sample){
 const {position:p,cutYard:rest,skinIndex:joint,skinWeight:weight}=g.attributes;
 const marker=item.sku==='P053',level=marker?1.259:.995;
 let row=0;
 while(row<32&&rest.getY(48*(row+1))>level)row++;
 const a=row*48,b=a+48,t=(level-rest.getY(a))/(rest.getY(b)-rest.getY(a));
 const z=p.getZ(a)*(1-t)+p.getZ(b)*t;
 const cy=p.getY(a)*(1-t)+p.getY(b)*t,id=t<.5?a:b;
 // Turn each side of the picnic tie back at the selvedge. Reuse the
 // original six rings and swatches for the gathered ends and knot.
 const loops=!marker&&p.count===start+132;
 const edge=[.003,.014,.034,.048,.051,.047],flare=[.006,.009,.017,.021,.022,.020];
 for(let i=start;i<p.count;i++){
  const x=rest.getX(i),y=rest.getY(i),j=i-start;
  if(item.sku==='P091'){
   // The pins belong on the opposite face to the ball. Read the
   // actual back panel at each height to follow both fitted spines.
   const col=24-Math.round(x/.025),h=y;
   let r=1;
   while(r<33&&rest.getY(48*r+col)>h)r++;
   const k=48*r+col,f=Math.min(1,Math.max(0,(rest.getY(k-48)-h)/Math.max(.00001,rest.getY(k-48)-rest.getY(k))));
   const yz=(n)=>p.array[3*(k-48)+n]*(1-f)+p.array[3*k+n]*f;
   const mid=48*r+24;
   const u=x*(p.getX(mid-4)-p.getX(mid+4))/.2;
   const drape=yz(2)-.011+(rest.getZ(i)+.124)*.60;
   p.setXYZ(i,u,yz(1),drape);
   for(const attr of [joint,weight])attr.copyAt(i,attr,f>.5?k:k-48);
   continue
  }
  if(item.sku==='P058'){
   // The bolero fins grow from the cap of each sleeve, not the placket.
   const sign=Math.sign(x),arm=1872+(x>0?544:0);
   const root=-.055+(Math.floor(j/16)%4)*.033;
   let k=arm,dist=Infinity;
   for(let a=arm;a<arm+32*6;a++){
    const d=(rest.getX(a)-sign*.194)**2+(rest.getY(a)-1.447)**2+(rest.getZ(a)-root)**2;
    if(d<dist){k=a;dist=d}
   }
   p.setXYZ(i,p.getX(k)+sign*(Math.abs(x)-.179),p.getY(k)+y-1.422,p.getZ(k)+rest.getZ(i)-root);
   for(const attr of [joint,weight])attr.copyAt(i,attr,k);
   continue
  }
  if(loops&&j<96){
   const k=Math.floor(j/8)%6,side=j<48?-1:1,swing=(j%8)*Math.PI/4;
   const ripple=-side*Math.sin(swing),sidewall=Math.cos(swing);
   const fall=edge[k]*(.105+.025*side);
   const depth=(.0045+.005*(1-k/5))*sidewall-.002*Math.cos(swing*4);
   p.setXYZ(i,side*(edge[k]+.0014*ripple),cy+flare[k]*ripple+fall,z+.011+depth);
   g.attributes.shade706.setX(i,k===5?.65:.965+.025*Math.sin(swing))
  }else if(loops){
   p.setXYZ(i,.63*x,cy+.87*(y-.990),z+.015+.48*(rest.getZ(i)-.141))
  }else p.setZ(i,z+.009+(rest.getZ(i)-.141)*.82);
  for(const attr of [joint,weight])attr.copyAt(i,attr,id)
 }
 g.computeVertexNormals();
 if(marker){
  // A tag outside the unit circle survives the remote mesh remap. A
  // single uniform also works on the editor's re-sculpted copy without
  // uploading the marker's vertices on each frame.
  for(let i=start;i<p.count;i++)g.attributes.seamArc.setXY(i,1,1);
  const mat=sample.material,base=mat.onBeforeCompile,rise={value:new Float32Array(2)};
  mat.onBeforeCompile=function(shader,r){
   base.call(this,shader,r);
   shader.uniforms.markerRise=rise;
   shader.vertexShader='uniform vec2 markerRise;\n'+shader.vertexShader.replace('armBand=seamArc;',`
    armBand=seamArc;
    if(dot(seamArc,seamArc)>1.9){armBand=vec2(0.);rigPoint.yz+=markerRise;}
   `)
  };
  const glow=sample.glow,calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Measure the entire excursion of the marker against the active
  // shirt, including a resculpt or the compressed remote mesh. Translate
  // the complete pin together to clear the chest at each point in its bob.
  const clearance=new Float32Array(9);
  let last,version;
  function support(geom){
   const {position:p,cutYard:rest,seamArc:arc}=geom.attributes;
   if(p===last&&p.version===version)return;
   last=p;version=p.version;
   const seam=[],tag=[];
   for(let i=0;i<p.count;i++){
    if(arc.getX(i)>.99&&arc.getY(i)>.99)tag.push(i);
    else if(Math.abs(rest.getX(i))<.0002&&rest.getZ(i)>.049&&rest.getY(i)>1.10&&rest.getY(i)<1.445)seam.push(i)
   }
   seam.sort((a,b)=>p.getY(b)-p.getY(a));
   for(let j=0;j<clearance.length;j++){
    const h=.007*j-.020;
    let gap=-.006;
    for(const i of tag){
     const y=p.getY(i)+h;
     for(let k=1;k<seam.length;k++){
      const a=seam[k-1],b=seam[k],dy=p.getY(a)-p.getY(b);
      if(dy<.0001||y<p.getY(b)||y>p.getY(a))continue;
      const z=p.getZ(b)+(p.getZ(a)-p.getZ(b))*(y-p.getY(b))/dy;
      gap=Math.max(gap,z+.0026-p.getZ(i))
     }
    }
    clearance[j]=gap
   }
  }
  sample.glow=(step,shirt)=>{
   glow(step);support(shirt.geometry);
   const h=calm?0:.02*Math.sin(2*step.time)+.016*Math.min(1,step.speed/5.3125);
   const n=(h+.020)/.007,k=Math.max(0,Math.min(7,Math.floor(n)));
   rise.value[0]=h;rise.value[1]=clearance[k]+(n-k)*(clearance[k+1]-clearance[k])
  }
 }
}
export function print(T,item,far,female){
 const cut=item.sku==='P058'?cropPattern(catalogCut35('top','tee'),female):catalogCut35('top',item.cut);
 let atlas=item.fit158?apparelPrint158(cut,item.name,!far):ownedTopPrint(cut,item.name,!far);
 if(item.fit158&&item.sku!=='P091')atlas=attach158({...atlas,names:cut.names},cut.pos.length/3,item.sku,female);
 const source=item.cut==='denim'?denim(atlas,cut,female):{...atlas,uv:atlas.uv.slice()};
 const sample=pullover(T,source,item,far,female,false);
 if(source.face)sample.geometry.setAttribute('patchFace',new T.BufferAttribute(source.face,2));
 else sleeves(T,sample.geometry,sample.material,item,female);
 const start=cut.pos.length/3;
 sample.source=source;
 sample.finish=()=>{if(start<source.pos.length/3)pin(sample.geometry,start,item,sample)};
 return sample
}
