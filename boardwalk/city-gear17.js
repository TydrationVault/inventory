// City N Surf. These are reversible visual layers over the account's saved
// outfit. A preview, local actor and peer are dressed from the same recipe.
import * as T from './three.js?v=18a1fb25';
const {sin,cos,PI,max,min,abs,pow}=Math,tau=PI*2;
const styles={
 tee:{top:'tee'},tank:{top:'tank'},jacket:{top:'jacket'},hoodie:{top:'hoodie'},
 shorts:{bottom:'shorts'},jeans:{bottom:'jeans'},skirt:{bottom:'skirt'},flips:{shoes:'sandals'},
 cap:{hat:'cap'},straw:{hat:'bucket'},tiara:{hat:'none'},shades:{glasses:'shades'},
 school:{back:'school'},mini:{back:'mini'},surfpack:{back:'surfpack'},leather:{back:'leather'},
 princess:{top:'blouse',bottom:'longskirt',shoes:'heels',hat:'none'},
 farmer:{top:'tee',bottom:'jeans',shoes:'boots',hat:'bucket'},
 beachgirl:{top:'croptop',bottom:'shorts',shoes:'sandals',hat:'bucket'},
 hipcity:{top:'jacket',bottom:'track',shoes:'hightops',hat:'cap'}
};
// Explicit style codes keep the shader independent of catalog ordering.
const designs={tee:1,tank:2,jacket:3,hoodie:4,shorts:5,jeans:6,skirt:7,flips:8,
 princess:17,farmer:18,beachgirl:19,hipcity:20};
const numbers={top:1,bottom:2,shoes:3,glasses:4,hat:5};
function shade(col,to,q){
 const mix=n=>Math.round(((col>>n)&255)*(1-q)+((to>>n)&255)*q);
 return mix(16)<<16|mix(8)<<8|mix(0)
}
const hex=c=>typeof c==='number'?c&0xffffff:/^#?[0-9a-f]{6}$/i.test(c)?parseInt(c.replace('#',''),16):0x1da0c0;
const css=c=>'#'+c.toString(16).padStart(6,'0'),navy=0x12273f,pearl=0xfff3d9,gold=0xffcc62;
function palette(sku,color){
 const a=hex(color),l=shade(a,0xffffff,.59),d=shade(a,0x061628,.55),accent=((a>>16)+2*((a>>8)&255)+(a&255))>716?navy:pearl;
 const cols={main:a,top:a,bottom:a,shoes:a,hat:a,glasses:a,light:l,dark:d,contrast:accent};
 if(sku==='farmer')Object.assign(cols,{shoes:0x8d4d29,hat:0xe7b468});
 if(sku==='beachgirl')Object.assign(cols,{bottom:shade(a,pearl,.64),hat:shade(a,0xffdc8d,.78)});
 if(sku==='hipcity')Object.assign(cols,{bottom:d});
 return cols
}
export function plan17(avatar){
 if(!Array.isArray(avatar?.city17)||!avatar.city17.length)return avatar;
 const look={...avatar,wear:{...avatar.wear}},pieces=look.cityPieces17={};
 for(const row of avatar.city17.slice(0,24)){
  if(!row||typeof row.sku!=='string'||!Object.hasOwn(styles,row.sku))continue;
  const {sku,color}=row;
  const dye=palette(sku,color);
  for(const [slot,cut] of Object.entries(styles[sku])){
   if(avatar.reveal18&&(slot==='hat'||slot==='glasses'))continue;
   delete look.wear[slot];
   pieces[slot]={sku,cut,dye};
   if(slot==='back')continue;
   look[slot]=cut;
   if(slot==='hat')delete look.wear.head;
   if(slot==='top')look.shirtColor=css(dye.contrast);
   look[slot==='shoes'?'shoeColor':slot+'Color']=css(dye[slot]);
  }
 }
 return look
}
// A single indexed mesh per static display or attachment. The same patterns
// feed dye swatches on rigid bone attachments and linear colours on displays.
function loom(){
 const pos=[],idx=[],rgb=[],indices=[],colors=new Map();
 function vertex(p,c){
  let i=colors.get(c);
  if(i==null){i=colors.size;colors.set(c,i)}
  indices.push(i);pos.push(...p);return indices.length-1
 }
 function join(a,b){
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length;
   idx.push(a[j],a[k],b[j],a[k],b[k],b[j])
  }
 }
 // Closed horizontal bands. Vertical profiles use small folded edges to
 // catch highlights on seams, zippers, hats and structured leather.
 function bands(rows,c,n=20,squareness=1,fn){
  let last;
  const curve=x=>Math.sign(x)*pow(abs(x),squareness);
  for(let j=0;j<rows.length;j++){
   const [y,w,d,x=0,z=0]=rows[j],row=[];
   for(let i=0;i<n;i++){
    const t=tau*i/n;
    let p=[x+w*curve(sin(t)),y,z+d*curve(cos(t))];
    if(fn)p=fn(p,t,j);
    row.push(vertex(p,typeof c==='function'?c(j,i):c))
   }
   if(last)join(last,row);
   last=row
  }
 }
 function orb(x,y,z,w,h,d,c,n=12,r=7){
  const rows=Array.from({length:r+1},(_,i)=>{const t=PI*(i/r-.5);return [y+h*sin(t),w*cos(t),d*cos(t),x,z]});
  bands(rows,c,n)
 }
 function cushion(x,y,z,w,h,d,c,s=.46,n=16){
  const b=min(w,h,d)*.24;
  bands([[y-h/2,0,0,x,z],[y-h/2,.44*w,.44*d,x,z],[y-h/2+b,w/2,d/2,x,z],[y+h/2-b,w/2,d/2,x,z],[y+h/2,.44*w,.44*d,x,z],[y+h/2,0,0,x,z]],c,n,s)
 }
 function cord(route,width,c,n=7,thickness=width){
  let last,ref;
  for(let i=0;i<route.length;i++){
   const a=route[max(0,i-1)],b=route[min(i+1,route.length-1)],p=route[i],row=[];
   const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
   if(!ref)ref=abs(d.x)<.82?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
   ref.addScaledVector(d,-ref.dot(d)).normalize();
   const v=new T.Vector3().crossVectors(d,ref);
   for(let j=0;j<n;j++){
    const t=tau*j/n,u=width*cos(t),w=thickness*sin(t);
    row.push(vertex([p[0]+u*ref.x+w*v.x,p[1]+u*ref.y+w*v.y,p[2]+u*ref.z+w*v.z],c))
   }
   if(last)join(last,row);last=row
  }
 }
 function gem(x,y,z,w,h,c){
  const pts=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0],[0,0,.62]];
  const sides=pts.map(([a,b,d],i)=>vertex([x+w*a,y+h*b,z+w*d],i===4?0xffffff:c));
  for(let i=0;i<4;i++)idx.push(sides[i],sides[(i+1)%4],sides[4])
 }
 function mesh(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setIndex(idx);g.computeVertexNormals();
  return g
 }
 function show(){
  const g=mesh(),root=new T.Group(),tones=[...colors.keys()].map(c=>new T.Color(c));
  for(const i of indices){const c=tones[i];rgb.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.BufferAttribute(Float32Array.from(rgb),3));
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  return root
 }
 function piece(slot,sku,bone){
  const g=mesh(),uv=[],img=document.createElement('canvas');
  img.width=colors.size*4;img.height=4;
  const ctx=img.getContext('2d');
  colors.forEach((id,c)=>{ctx.fillStyle=css(c);ctx.fillRect(4*id,0,4,4)});
  for(const id of indices)uv.push((id+.5)/colors.size,.5);
  const A={img,skin:false,pos:g.attributes.position.array,nrm:g.attributes.normal.array,idx:g.index.array,uv:Float32Array.from(uv)};
  return {slot,k:'city/'+sku,A,t:[[1,1,1],[1,1,1]],e:{bone,twoSided:true},mantle10:slot==='back',shine:.12}
 }
 return {bands,orb,cushion,cord,gem,show,piece}
}
function pack(b,sku,dye,fit){
 const small=sku==='mini',surf=sku==='surfpack',school=sku==='school';
 const leather=sku==='leather',rim=leather||small?gold:pearl,trim=leather?0x533830:dye.dark;
 const w=small?.219:surf?.283:.327,h=small?.261:surf?.424:.372,d=small?.102:surf?.147:.143;
 // Outward coordinates are positive Z for the selling display and negative
 // Z for the pack. Determine clearance from the actual shirt and hood.
 const f=fit?-1:1;
 let depth=0;
 if(fit)for(let i=0;i<=8;i++)for(let j=0;j<7;j++)depth=max(depth,fit.rear(j*.019,.07-i*.048,.122));
 const y=fit?(small?-.09:-.128):h*.5,z=fit?-(depth+d*.5+.014):0,face=z+f*d*.5;
 const {cushion,cord,orb,gem,bands}=b;
 const arc=(x,Y,Z,w,h)=>Array.from({length:15},(_,i)=>[x-w*cos(i*PI/14),Y+h*sin(i*PI/14),Z]);
 const a=dye.main;
 if(fit)for(const s of [-1,1]){
  const path=[[s*.08,y+h*.36,z],[s*.088,.074,-depth],[s*.093,.118,-.082],[s*.096,.132,-.032],[s*.097,.132,.018]];
  for(const u of [.12,.095,.06,.024,-.02,-.074,-.105]){
   const X=.097+(.12-u)*.208;
   path.push([s*X,u,fit.front(X,u,.102)+.015])
  }
  path.push([s*.17,-.148,.099],[s*.186,-.183,.049],[s*.192,-.212,-.017],[s*.183,-.227,-.09],[s*w*.41,y-h*.35,z]);
  cord(path,.021,trim,10,.008);
  cord(path.map(([x,y,z])=>[x-.002*s,y+.003,z+.006]),.015,school?dye.light:a,8,.005);
  cushion(s*.144,-.099,fit.front(.144,-.105,.102)+.023,.048,.024,.01,rim);
 }
 cord(arc(0,y+h*.45,z-f*d*.23,w*.18,h*.16),.012,trim);
 if(surf){
  bands([[y-h/2,0,0,0,z],[y-h/2,w*.455,d*.46,0,z],[y-h*.38,w*.5,d*.5,0,z],[y+h*.27,w*.49,d*.5,0,z],[y+h*.42,w*.437,d*.19,0,z],[y+h*.47,0,0,0,z]],a,24,.78);
  cushion(0,y+h*.438,z,w*1.06,.041,d*.69,trim);
  cushion(0,y+h*.456,z,w*1.04,.009,d*.72,dye.light);
  cushion(0,y+h*.418,z+f*.056,.058,.047,.022,navy);
  cushion(0,y+h*.418,z+f*.071,.038,.026,.013,rim);
  for(let j=0;j<3;j++){
   const path=Array.from({length:14},(_,i)=>{const u=i/13;return [(u-.5)*.184,y-.024+j*.027+.009*sin(9*u+j*.4),face+f*(.006-.016*(2*u-1)**2)]});
   cord(path,.005,j===1?dye.light:pearl)
  }
  cushion(0,y-h*.38,z,w*.98,.047,d*1.01,trim,.65,24);
 }else{
  cushion(0,y,z,w,h,d,a,leather?.33:.56,24);
  const corners=small?.45:.435;
  const arch=arc(0,y+h*.23,face-f*.01,w*corners,h*.231);
  arch.unshift([-w*corners,y-h*.29,face-f*.01]);arch.push([w*corners,y-h*.29,face-f*.01]);
  cord(arch,.006,trim);
  const pocket=face+f*.019;
  cushion(0,y-h*.219,pocket,w*.81,h*.435,d*.432,small?dye.light:a,.43);
  cushion(0,y-h*.116,pocket+f*d*.218,w*.69,.009,.005,trim);
  cushion(w*.24,y-h*.148,pocket+f*d*.26,.014,.035,.008,rim);
  if(leather){
   cushion(0,y+h*.26,face,w*.93,.135,.044,trim,.4);
   cushion(0,y+h*.26,face+f*.01,w*.91,.127,.044,a,.45);
   for(const s of [-1,1]){
    cushion(s*w*.258,y+.026,face+f*.038,.032,h*.5,.012,trim);
    cushion(s*w*.258,y+.011,face+f*.043,.043,.038,.011,gold);
    cushion(s*w*.258,y+.011,face+f*.049,.031,.024,.009,trim);
    orb(s*w*.258,y-.041,face+f*.051,.006,.006,.004,gold)
   }
  }else if(small){
   gem(0,y+h*.205,face+f*.01,.037,.044,gold);
   for(const s of [-1,1])orb(.036*s,y+.042,face+f*.012,.029,.013,.011,dye.light)
  }else{
   for(const s of [-1,1]){
    cushion(s*w*.487,y-.06,z,.047,.155,d*.81,trim);
    cushion(s*w*.487,y+.005,z,.049,.015,d*.83,dye.light)
   }
   for(let j=0;j<3;j++)cord([[-.056+j*.03,y+.039,face+f*.007],[-.025+j*.03,y+.099,face+f*.007]],.009,j===0?dye.light:pearl);
  }
 }
}
function millinery(b,sku,dye,dy=0){
 const {bands,orb,cushion,cord,gem}=b,c=dye.hat;
 const circle=(y,w,d,z=0)=>Array.from({length:41},(_,i)=>[sin(tau*i/40)*w,dy+y,cos(tau*i/40)*d+z]);
 if(sku==='tiara'||sku==='princess'){
  for(const delta of [0,.014])cord(circle(.16+delta,.098,.121,-.007),.0053,delta?gold:c,8);
  for(let j=-3;j<=3;j++){
   const t=.42*j,y=dy+.17,k=.048+.047*pow(1-abs(j/4),2);
   const pt=a=>[sin(a)*.099,y,cos(a)*.122-.006];
   const x=sin(t)*.104,z=cos(t)*.126-.005;
   cord([pt(t-.32),[x,y+k,z],pt(t+.32)],.0056,gold);
   gem(x,y+k*.39,z+.003,.014,k*.34,c);
   orb(x,y+k,z,.008,.008,.008,pearl,9,5)
  }
 }else if(sku==='cap'||sku==='hipcity'){
  bands([[.153,.099,.119],[.179,.101,.118],[.22,.085,.099],[.244,.062,.078],[.254,.039,.061],[.261,0,0]].map(([y,w,d])=>[dy+y,w,d,0,-.007]),c,24);
  bands([[dy+.151,.086,.064,0,.102],[dy+.159,.092,.069,0,.103],[dy+.16,0,0,0,.103]],dye.dark);
  orb(0,dy+.261,-.007,.011,.006,.011,dye.contrast);
  for(const s of [-1,1])cord([[-.02,dy+.173+s*.004,.114],[.002,dy+.202+s*.004,.103],[.02,dy+.173+s*.004,.114]],.003,dye.contrast);
 }else{
  const brim=sku==='beachgirl'?.238:.211;
  bands([[.161,.104,.118],[.16,brim,brim*.941],[.17,brim,brim*.941],[.172,.106,.119],[.223,.092,.106],[.249,.071,.088],[.257,.044,.061],[.259,0,0]].map(([y,w,d])=>[dy+y,w,d,0,-.008]),
    j=>j===2?shade(c,pearl,.37):c,36,1,([x,y,z],a,j)=>[x,y+(j===1||j===2?.012*sin(a*3)+.009*cos(2*a):0),z]);
  for(let j=0;j<3;j++)cord(circle(.174+j*.008,.108-.003*j,.119-.003*j,-.007),.005,j===1?dye.main:dye.dark,6);
  cord(circle(.219,.095,.109,-.007),.002,shade(c,pearl,.41),5)
 }
}
// Mannequins are immutable, single-draw objects. Their proportions follow
// the in-game body and only the selected pieces are colored.
export function display17(sku,color){
 const b=loom(),c=palette(sku,color),items=Object.hasOwn(styles,sku)?styles[sku]:{};
 if(items.back){pack(b,sku,c);const bag=b.show();bag.name='City N Surf · '+sku;return bag}
 const china=0xf2eee5,under=0xb2c1c5,head=1.537;
 const {bands,cushion,cord,orb,gem}=b;
 const {top,bottom,shoes,hat,glasses}=items;
 const shirt=top?(sku==='farmer'?pearl:c.top):under,pant=bottom?c.bottom:under;
 const princess=sku==='princess',girl=sku==='beachgirl',farm=sku==='farmer',jacket=top==='jacket',hood=top==='hoodie';
 const skirt=bottom==='skirt'||bottom==='longskirt';
 const tee=top==='tee'||!top,tank=top==='tank'||girl,long=jacket||hood||princess;
 const bottomEdge=girl?1.121:1,neck=1.471,hem=princess?.241:skirt?.565:bottom==='shorts'||!bottom?.686:.147;
 const roll=long?.01:0;
 bands([[1.38,.088,.075],[1.544,.057,.061],[1.608,.055,.065]],china);
 bands([[1.526,.024,.061,0,.019],[1.565,.062,.081,0,.008],[1.647,.087,.101],[1.72,.087,.099],[1.77,.064,.076],[1.79,.035,.048],[1.795,0,0]],china,24,.82);
 if(hat)millinery(b,sku,c,head);
 if(glasses)for(const s of [-1,1]){
  cushion(s*.043,1.642,.098,.079,.053,.023,c.main);
  cushion(s*.043,1.642,.105,.066,.042,.02,0x132239,.64);
  cord([[s*.079,1.645,.105],[s*.092,1.65,.006],[s*.088,1.628,-.035]],.005,c.main)
 }
 if(glasses)cushion(0,1.647,.105,.055,.008,.008,c.main);
 if(girl)bands([[.958,.162,.109],[1.11,.141,.098],[1.172,.145,.094]],china,20);
 bands([[bottomEdge-.02,.164,.11],[bottomEdge-.016,girl?.161:.198,.136],[bottomEdge+.01,girl?.165:.195,.135],
  [1.138,.158+roll,.115],[1.293,.175+roll,.122],[1.337,.18+roll,.132],[1.395,.185+roll,.128],[1.437,tank?.151:.173,.104],
  [1.467,tank?.121:.131,.093],[neck,.075,.067],[neck-.011,.051,.052]],(j)=>j===1&&top||j===9&&top?c.contrast:shirt,20);
 if(!skirt)bands([[.849,.112,.088],[.871,.172,.111],[.917,.192,.127],[.96,.194,.131],[.98,.187,.128],[1.008,.176,.116],[1.026,.157,.113]],pant);
 if(skirt){
  const w=princess?.344:.251,d=princess?.281:.177;
  bands([[hem,w*.976,d*.972],[hem+.009,w,d],[hem+.029,w-.003,d-.004],[hem+.039,w-.003,d-.004],[.74,.214,.146],[.908,.187,.135],[1.015,.177,.116]],j=>j===1||j===2?(princess?gold:c.light):pant,48,1,([x,y,z],a)=>[x*(1+.057*cos(12*a)),y,z*(1+.064*cos(12*a))]);
  if(princess)for(let j=0;j<8;j++)cord(Array.from({length:13},(_,i)=>{
   const a=(j+i/12)*tau/8,t=sin(i/12*PI);
   return [( .3+.034*t)*sin(a),.484-.12*t,(.247+.029*t)*cos(a)]
  }),.0043,pearl,5)
 }
 for(const s of [-1,1]){
  const at=s*.112;
  if(hem>.24||!bottom)bands([[.075,.04,.045,at],[.233,.048,.056,at],[.346,.059,.063,at],[.475,.054,.062,at],[.603,.071,.077,at],[.731,.082,.094,.103*s],[.862,.089,.098,.1*s]],china,12);
  if(!skirt)bands([[hem,.057,.062,at],[hem+.008,hem>.4?.094:.079,hem>.4?.102:.079,at],[hem+.032,hem>.4?.094:.079,hem>.4?.102:.079,at],
    ...hem<.5?[[.329,.086,.079,at],[.505,.083,.085,at],[.539,.084,.083,at],[.566,.086,.091,at],[.732,.093,.101,.105*s]]:[],
    [.818,.101,.116,.1*s],[.875,.102,.117,.094*s],[.894,.099,.113,.092*s],[.937,.085,.107,.091*s]],j=>bottom&&j===1?c.light:pant,14,.91);
  const sole=shoes?c.dark:under;
  cushion(at,.019,.049,.14,.038,.263,sole,.58);
  if(shoes==='sandals'){
   orb(at,.066,.055,.063,.039,.116,china);
   cord([[at-.067,.028,.015],[at-.038,.095,.08],[at,.109,.119],[at+.038,.095,.08],[at+.067,.028,.015]],.012,c.main);
   cord([[at,.109,.119],[at,.067,.15]],.009,c.main)
  }else{
   const boot=shoes==='boots'||shoes==='hightops';
   bands([[.025,.071,.13,at,.048],[.055,.071,.126,at,.047],[.081,.063,.117,at,.048],[.106,.063,.079,at,.017],[boot?.179:.122,.066,.066,at],[boot?.181:.123,.041,.046,at]],shoes?c.shoes:china,16,.72)
  }
  // Marble limbs in a slightly bent stance.
  bands([[.893,.03,.028,s*.289,.053],[.965,.033,.032,s*.285,.039],...long?[]:[[1.041,.036,.038,s*.276,.02],[1.145,.044,.043,s*.252,.005],[1.225,.039,.044,s*.232],...tank?[[1.374,.058,.064,s*.19],[1.43,.055,.051,s*.168],[1.45,.029,.032,s*.144]]:[[1.319,.048,.051,s*.207]]]],china,12);
  orb(s*.292,.857,.057,.036,.083,.043,china);
  orb(s*.271,.859,.089,.014,.052,.018,china,9,5);
  if(!tank)bands([...(long?[[.924,.037,.04,s*.29,.055],[.938,.046,.044,s*.29,.05],[.987,.042,.042,s*.282,.037],
   [1.114,.051,.057,s*.259,.013],[1.191,.054,.058,s*.244]]:[]),[1.258,.057,.061,s*.226],[1.278,.063,.073,s*.218],
   [1.379,.068,.078,s*.183],[1.422,.068,.073,s*.162],[1.463,.039,.047,s*.123],[1.469,0,0,s*.11]],(j)=>j===0&&top?c.contrast:jacket?c.contrast:shirt,12);
  if(hood)cord([[s*.071,1.454,.089],[s*.055,1.412,.122],[s*.029,1.318,.143],[s*.031,1.203,.129]],.006,pearl);
  if(princess)for(let j=0;j<4;j++)gem(s*(.024+j*.028),1.305+j*.021,.144-j*.008,.011,.017,gold);
  if(farm){
   cord([[s*.101,1.255,.128],[s*.116,1.344,.119],[s*.121,1.407,.11],[s*.116,1.471,.08],[s*.118,1.479,-.035],[s*.111,1.438,-.085],[s*.09,1.296,-.126],[s*.091,.995,-.137]],.022,c.main,8,.012);
   orb(.095*s,1.255,.144,.011,.011,.006,gold);
  }
 }
 if(hood)orb(0,1.391,-.093,.159,.127,.078,c.main);
 if(jacket){
  bands([[1.013,.055,.011,0,.133],[1.14,.054,.011,0,.113],[1.302,.053,.011,0,.124],[1.368,.055,.011,0,.127],[1.451,.061,.012,0,.094],[1.467,.063,.013,0,.086]],c.contrast,10);
  cord([[0,.997,.144],[0,1.14,.124],[0,1.307,.139],[0,1.368,.141],[0,1.451,.109]],.004,gold);
  for(let j=0;j<4;j++)orb(-.024,1.064+.079*j,[.144,.124,.129,.14][j],.007,.007,.005,gold,8,4);
 }
 if(hood){
  cord([[-.119,1.455,-.052],[-.078,1.463,.081],[0,1.429,.119],[.078,1.463,.081],[.119,1.455,-.052]],.022,c.light);
  bands([[1.014,.104,.013,0,.117],[1.061,.098,.014,0,.114],[1.14,.061,.012,0,.112],[1.146,.061,.014,0,.112]],j=>j===3?c.light:c.main,16,.37)
 }
 if(tank&&!girl)bands([[1.066,.177,.127],[1.08,.173,.126]],c.contrast);
 if(girl)for(const h of [1.226,1.248])bands([[h,.18,.127],[h+.007,.18,.127]],c.contrast,40,1,([x,y,z])=>[x,y-.009*sin(x*44.),z]);
 if(bottom==='shorts')for(const s of [-1,1])for(const h of [.735,.753])bands([[h,.096,.108,.111*s],[h+.008,.096,.108,.111*s]],c.contrast,14,.91);
 if(farm||bottom==='jeans')for(const s of [-1,1])cord([[.036*s,.939,-.121],[.049*s,.872,-.117],[.096*s,.854,-.119],[.137*s,.871,-.109],[.143*s,.928,-.099]],.002,c.light,5);
 if(farm){
  cushion(0,1.126,.124,.232,.28,.028,c.main);
  cushion(0,1.147,.139,.126,.104,.014,c.dark);
  cushion(0,1.153,.146,.116,.093,.013,c.main)
 }
 if(tee&&top&&!farm||hood||jacket){
  const x=jacket?.098:0;
  orb(x,1.324,.132,.049,.049,.009,c.light);
  for(let i=0;i<3;i++)cushion(x-.024+i*.023,1.32,.145,.017,.04+i%2*.029,.01,c.dark);
  orb(x,1.297,.146,.056,.009,.006,c.contrast)
 }
 if(princess){
  gem(0,1.306,.144,.028,.041,c.light);
  bands([[.978,.209,.142],[1.025,.204,.143],[1.032,.198,.142]],gold,32)
 }
 const root=b.show();root.name='City N Surf · '+sku;return root
}
export function fit17(cfg,look){
 const picked=look.cityPieces17;if(!picked)return;
 for(const [slot,{sku,dye}] of Object.entries(picked)){
  if(slot==='back'||slot==='hat'){
   const b=loom(),isPack=slot==='back';
   if(isPack)pack(b,sku,dye,cfg.fit10);else millinery(b,sku,dye);
   const item=b.piece(slot,sku,isPack?'Spine2':'Head');
   if(!isPack){
    item.e.size=[look.face==='round'?1.04:1,1,look.body==='fem'?.985:1];
   }
   cfg.parts=cfg.parts.filter(x=>x.slot!==slot);cfg.parts.push(item)
  }else{
   const x=cfg.parts.find(x=>x.slot===slot);
   if(!x)continue;
   const rgb=k=>[(k>>16)/255,((k>>8)&255)/255,(k&255)/255];
   x.t[0]=rgb(dye[slot]);
   if(x.e.accent!=='skin')x.t[1]=rgb(dye.contrast);
   if(designs[sku])x.city17={id:designs[sku],slot:numbers[slot],color:rgb(dye.main),trim:rgb(dye.contrast)};
  }
 }
}

// One shared variant for the articulated garments. Prints live in metre
// coordinates on the unposed cloth, so no stripe swims as a joint bends.
export const printCode17=`
#ifdef CITY17
uniform vec2 cityCode;
uniform vec3 cityColor,cityContrast;
float band17(float x,float w){ return 1.-smoothstep(w,w+.0018,abs(x)); }
float tile17(vec2 p,vec2 radius){return band17(p.x,radius.x)*band17(p.y,radius.y);}
vec3 cityFabric17(vec3 color,vec3 q){
 float id=cityCode.x,slot=cityCode.y;
 float x=abs(q.x),y=q.y,front=step(.034,q.z);
 vec3 ink=cityColor,trim=cityContrast;
 vec3 gold=vec3(1.,.8,.38),light=mix(ink,vec3(1.),.59),shadow=mix(ink,vec3(.03,.09,.17),.49);
 float tone=.94+.06*sin(y*141.+7.*q.z);
 if(slot==1.){
  if(id==1.||id==3.||id==4.||id==20.){
   bool varsity=id==3.||id==20.;
   vec2 p=q.xy-vec2(varsity?.09:0.,1.321);
   float m=step(.04,q.z);
   if(varsity){
    color=mix(color,trim*tone,smoothstep(.181,.214,x));
    color=mix(color,gold,front*band17(x,.0028)*step(y,1.38));
    for(int i=0;i<4;i++){
     color=mix(color,gold,front*band17(length(q.xy-vec2(.016,1.034+float(i)*.085)),.0055));
    }
   }
   // Skyline and sun over a longboard, with two parallel wake lines.
   color=mix(color,light,m*band17(length(p),.049));
   vec2 t=p+vec2(0.,.017);
   float print17=max(tile17(t-vec2(-.022,.015),vec2(.009,.015)),max(tile17(t-vec2(0.,.026),vec2(.01,.026)),tile17(t-vec2(.021,.019),vec2(.008,.019))));
   color=mix(color,shadow,m*print17);
   color=mix(color,trim,m*band17(length((t+vec2(0.,.004))*vec2(.17,1.)),.008));
   color=mix(color,trim,m*band17(t.y+.019,.0014)*band17(t.x,.026));
   color=mix(color,trim,.9*max(band17(y-.984,.003),band17(y-.996,.002))*step(x,.19));
  }else if(id==2.){
   color*=.974+.026*sin(316.*q.x+89.*q.z);
   color=mix(color,trim,.89*band17(y-1.073,.008));
  }else if(id==17.){
   float v=y-1.301-.62*x;
   float hem=max(band17(v,.004),band17(v-.024,.003));
   color=mix(color,gold,.93*front*hem);
   color=mix(color,light,front*band17(x+.68*abs(y-1.32),.021));
   color=mix(color,trim,front*band17(length(vec2(fract(18.*x)-.5,17.*(v-.013))),.105));
   color=mix(color,gold,band17(y-1.013,.017));
  }else if(id==18.){
   // The bib, pockets, shoulder straps and rivets share skin weights
   // with the torso so there is no second shirt bending against them.
   float u=x-.104-.084*(y-1.235);
   float overall=max(band17(u,.019),step(y,1.281)*step(x,.122));
   overall=max(overall,step(y,1.036));
   vec3 cotton=vec3(.99,.934,.81)*(.86+.14*step(0.,sin(114.*y)*sin(111.*x)));
   color=mix(cotton,ink*tone,overall);
   float edge=front*tile17(vec2(x,y-1.156),vec2(.072,.059));
   color=mix(color,shadow,edge);
   color=mix(color,ink,front*tile17(vec2(x,y-1.156),vec2(.068,.055)));
   color=mix(color,gold,front*band17(length(vec2(u,y-1.253)),.0095));
   color=mix(color,light,band17(abs(u)-.013,.0016)*step(1.281,y));
  }else if(id==19.){
   float v=y+.014*sin(q.x*44.);
   color=mix(color,trim,max(band17(v-1.237,.007),band17(v-1.258,.004)));
  }
 }else if(slot==2.){
  if(id==17.||id==7.){
   float a=atan(q.z,q.x);
   color*=.95+.062*cos(16.*a);
   color=mix(color,id==17.?gold:light,band17(y-(id==17.?.236:.575),.012));
   if(id==17.){
    float scallop=y-.399-.059*cos(8.*a);
    color=mix(color,gold,band17(scallop,.004));
    color=mix(color,trim,band17(scallop+.021,.003));
   }
  }else if(id==5.||id==19.){
   color=mix(color,trim,max(band17(y-.692,.014),band17(y-.728,.005)));
  }else if(id==20.){
   color=mix(color,ink,band17(q.z-.016,.026)*smoothstep(.14,.17,x));
   color=mix(color,trim,band17(q.z-.004,.003)*smoothstep(.14,.17,x));
  }else{
   color*=.964+.042*sin(659.*y+283.*x);
   color=mix(color,light,.43*band17(y-.167,.021));
  }
 }else if(slot==3.&&id==20.){
  color=mix(color,trim,step(y,.036));
 }
 return color;
}
#endif
`;
