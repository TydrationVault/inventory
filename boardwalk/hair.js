// Head-local hair. One tinted mesh per hairstyle, shared by all wearers with
// the same cut. IDs are native wardrobe choices, so no migration is needed.
export const hairChoices=[['long','Silky layers'],['wavy','Beach waves'],['ponytail','High pony'],['bob','Sleek bob']];
const cache=new Map();
const {sin,cos,PI}=Math,limit=t=>Math.max(0,Math.min(t,1));
function spline(rows,t){
 const m=rows.length-1, u=limit(t)*m,i=Math.min(m-1,Math.floor(u)),s=u-i;
 return rows[i].map((b,j)=>{
  const a=rows[Math.max(0,i-1)][j],c=rows[i+1][j],d=rows[Math.min(m,i+2)][j];
  return b+.5*s*(c-a+s*(2*a-5*b+4*c-d+s*(-a+3*b-3*c+d)));
 })
}
function cut(style,hat){
 const bob=style==='bob',pony=style==='ponytail',wave=style==='wavy';
 const pos=[],uv=[],idx=[],nrm=[],seams=[];
 // Each continuous patch is sampled along and across the fall of the hair.
 function patch(cols,rows,point,closed=true){
  const start=pos.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,l]=point(i/cols,j/rows);
   if(closed&&i===cols)seams.push([pos.length-3*cols,pos.length]);
   pos.push(x*.001,y*.001,z*.001);uv.push(.5,limit(l));nrm.push(0,0,0);
   if(i&&j){
    const b=start+j*(cols+1)+i,a=b-cols-1;
    idx.push(a-1,b-1,b,a-1,b,a)
   }
  }
 }
 const shift=bob?-50:pony?0:wave?-27:-15;
 // A single domed crown. Vary the hairline from the temples to the nape.
 if(pony)patch(36,12,(u,t)=>{
  const a=(u-.5)*2*PI, front=cos(a);
  const rim=1.83-.57*front;
  const b=.001+rim*t, scale=sin(b);
  const w=hat?112:116;
  const lift=-5*front*front*t*t;
  return [sin(a)*scale*w,(hat?114:136)+cos(b)*(hat?95:130)+lift,-10+front*scale*((hat?126:129)-19*Math.pow(t,18)),
   .82+.055*sin(2*a+t)+.09*cos(b*4.8-.85)+.047*cos(a*8+t*2)]
 });
 // Directional locks follow a spline. Width, depth and tip taper can vary
 // independently. The short cap variant leaves space for headgear.
 function lock(points,s=1,gloss=.87,segments=14,width=9){
  patch(width,segments,(u,t)=>{
   let [x,y,z,rx,rz]=spline(points,t);
   const a=u*PI*2;
   const q=gloss+.083*cos(2*a+1.4*t)+.085*sin(15*t+2.9)+.04*sin(4*a+t);
   return [s*x+sin(a)*rx,y,z+cos(a)*rz,q-.10*t*t]
  })
 }
 if(!pony){
  // Seamless curtain with a rounded inner lip at the hem. Asymmetric S-bends
  // keep waves broad and break up the outline without individual tube strands.
  const curve=bob?[
    [167,117,126,-10],[132,123,135,-10],[78,127,142,-12],
    [26,127,137,-11],[-13,121,131,-11],[-32,109,123,-10],[-36,92,101,-6]
   ]:[
    [167,117,126,-10],[127,123,137,-13],[61,129,148,-14],
    [0,136,159,-21],[-63,141,173,-44],[-117,136,153,-74],
    [-174,124,123,-110],[-203,98,92,-126],[-188,74,67,-117]
   ];
  const crown=hat?[[167,103,111,-10,1.0,0]]:[
   [266,1,1,-8,0,shift*.34],[262,38,41,-8,0,shift*.27],
   [248,71,72,-8,0,shift*.15],[226,95,97,-8,0,shift*.09],
   [211,104,107,-8,0,0],[187,114,121,-8,.02,0]
  ];
  const rows=crown.concat(curve.map(([y,rx,rz,cz],i)=>[y,hat&&i<2?rx-7:rx,hat&&i<2?rz-10:rz,cz,i===0?.65:i===1?1.14:1.34,0]));
  patch(36,rows.length*2,(u,v)=>{
   const [y,rx,rz,cz,opening,dx]=spline(rows,v);
   const t=limit((v*(rows.length-1)-crown.length)/(curve.length-1));
   const drift=limit((y-130)/60);
   const a=Math.max(0,opening)+(2*PI-2*Math.max(0,opening))*u+shift/120*drift;
   const side=sin(a),back=cos(a),fall=limit((233-y)/127);
   const flow=a*4+1.1*t+.25*sin(a*3+7*t);
   const waveLift=wave?limit(t*4):0;
   const swell=fall*(sin(flow)*3+sin(7*a-2*t)*2+waveLift*(14*sin(t*15+1.3*back)+6*cos(a*4.7+9*t)));
   const taper=limit((t-.57)*3);
   const hem=bob?back*7:11*sin(4*a+.3)+6*sin(8.7*a-.8)+27*(1+back);
   const roll=limit((opening+.07)*3.4)*Math.pow(2*Math.abs(u-.5),16)*limit((256-y)/40);
   const arc=Math.abs(2*u-1);
   const part=Math.pow(arc,22)*limit((y-151)/37)*limit((278-y)/24);
   const sweep=Math.pow(arc,5)*limit((y-145)/45)*limit((262-y)/30);
   const sheen=.82+.05*sin(flow)+.04*sin(9*a-2*t)+.09*cos(y*.029+back)-.065*t;
   const gleam=.07*cos(7*a+t*4-.7*sin(7*t))-.03*sin(5*a-4*t);
   const lift=sweep*7-part*8;
   const shine=sheen+gleam+.065*sweep-.067*part;
   return [side*(rx+swell-22*roll)+(wave?10:4)*sin(t*8)*t+dx,y+taper*hem+lift,
    cz+back*(rz+swell-34*roll-8*sweep)+waveLift*6*cos(4*a+13*t),shine-.09*roll]
  },false);
 }
 if(!pony)for(const s of [-1,1]){
  // Face-framing locks taper around the collar and over the shoulders.
  const start=hat?[[94,153,42,17,20],[103,131,45,23,28],[111,97,52,22,32]]:[
    [79,193,35,7,13],[94,157,43,14,21],[105,134,48,18,26],[110,97,50,21,32]
  ];
  if(bob)lock([...start,[110,51,59,22,35],[100,12,62,20,32],[89,-16+s*6,71,11,17],[79,-28+s*6,74,1,2]],s,.9,18);
  else if(wave)lock([...start,[127,52,66,23,37],[114,12,90,23,32],[96,-22,113,21,31],[105,-64,131,19,28],[129,-106+s*9,140,16,23],[127,-148+s*14,149,10,14],[106,-175+s*17,156,1,1]],s,.94,23);
  else lock([...start,[114,55,63,22,32],[111,6,92,21,29],[104,-43,118,21,30],[90,-88+s*9,134,18,23],[69,-123+s*14,142,10,14],[59,-148+s*12,147,1,1]],s,.91,18);
 }
 if(pony){
  // Tucked behind the ears, with small wisps to frame the face.
  for(const s of [-1,1]){
   const roots=hat?[[94,156,43,8,14]]:[[80,181,39,5,11],[88,152,41,11,15]];
   lock([...roots,[97,120,48,11,16],[96,86,51,10,13],[93,57,59,9,12],[85,24+s*4,63,5,8],[84,-7+s*5,68,1,1]],s,.93,15,8);
  }
  if(hat)lock([[0,125,-87,40,36],[0,110,-120,42,31],[0,94,-154,37,29]],1,.72,8);
  else lock([[4,264,-129,12,19],[2,253,-112,43,42],[0,219,-82,50,50],[0,184,-54,42,43]],1,.64,9);
  const dy=hat?162:0;
  lock([[13,317-dy,-153,1,1],[16,310-dy,-158,29,32],[19,288-dy,-167,50,54],[16,254-dy,-182,63,64],[15,210-dy,-210,65,55],[9,140-dy,-225,57,49],[-6,63-dy,-219,48,41],[-17,-8-dy,-226,39,34],[-7,-74-dy,-241,23,22],[18,-112-dy,-248,1,1]],1,.89,21,14);
  lock([[-15,259-dy,-161,18,15],[-35,202-dy,-185,26,27],[-42,136-dy,-205,26,27],[-45,68-dy,-221,18,18],[-33,14-dy,-227,1,2]],1,.85);

 }
 for(let i=0;i<idx.length;i+=3){
  const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
  const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
  const X=pos[c]-pos[a],Y=pos[c+1]-pos[a+1],Z=pos[c+2]-pos[a+2];
  for(const k of [a,b,c]){nrm[k]+=y*Z-z*Y;nrm[k+1]+=z*X-x*Z;nrm[k+2]+=x*Y-y*X}
 }
 // Average the first and last normals on each closed section.
 for(const [a,b] of seams)for(let i=0;i<3;i++)nrm[a+i]=nrm[b+i]=nrm[a+i]+nrm[b+i];
 for(let i=0;i<nrm.length;i+=3){
  const len=Math.hypot(nrm[i],nrm[i+1],nrm[i+2])||1;
  for(let j=0;j<3;j++)nrm[i+j]/=len
 }
 const img=document.createElement('canvas');img.width=2;img.height=64;
 const ctx=img.getContext('2d');
 for(let i=0;i<64;i++){const c=Math.round(i*255/63);ctx.fillStyle='rgb('+[c,c,c]+')';ctx.fillRect(0,i,2,1)}
 return {pos:new Float32Array(pos),nrm:new Float32Array(nrm),uv:new Float32Array(uv),idx:new Uint16Array(idx),img,skin:false}
}
export function shapeHair(cfg){
 const {hair,hairColor='#4a2e1d'}=cfg.c;
 if(!hairChoices.some(x=>x[0]===hair)||cfg.hide.includes('hair')||cfg.parts.some(x=>x.slot==='hair'&&x.k?.startsWith('premium/')))return;
 const hat=cfg.hide.includes('hair-top'),key=hair+(hat?'-hat':'');
 if(!cache.has(key))cache.set(key,cut(hair,hat));
 const color=[1,3,5].map(i=>parseInt(hairColor.slice(i,i+2),16)/255);
 const part={slot:'hair',k:'hair/'+hair,A:cache.get(key),t:[color,color],e:{bone:'Head',twoSided:true},shine:.22};
 const index=cfg.parts.findIndex(x=>x.slot==='hair');
 if(index<0)cfg.parts.push(part);else cfg.parts[index]=part
}
