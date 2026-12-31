// Rigid accessories are built once in the same local axes as the fitted
// sockets. High palette bytes separate functional details from dye.
const {PI,sin,cos,abs,min,max,pow}=Math,tau=PI*2;
const graphite=0x21a2022,steel=0x197a6a8,pewter=0x15e686a,ivory=0x2f4ead2;
const LED=c=>0x3000000+(c&0xffffff),lens=c=>0x4000000+(c&0xffffff);
const path=(steps,point)=>Array.from({length:steps+1},(_,i)=>point(i/steps));
const tint=(a,b,f)=>[0,8,16].reduce((c,n)=>c|(Math.round((a>>n&255)*(1-f)+(b>>n&255)*f)<<n),0);
export function capKnit35(b,p,d){
 const {bands,cord,cushion,orb}=b;
 const style=p.edition35,fold=style==='rib'||style==='watch',soft=style==='slouch',short=style==='dock';
 const lower=short?.151:.14,edge=lower+(fold?.064:soft?.04:.051),c=d.main,shadow=tint(c,0x121620,.18);
 const top=soft?.351:short?.288:.308;
 const dome=(x,y,z,t,j)=>{
  const v=max(0,(y-edge)/(top-edge)),gather=1-.022*v*cos(t*7);
  return [x*gather-(soft?.036:.005)*v*v,y-.003*sin(6*t)*v,z*gather-.006-v*v*(soft?.082:.016)]
 };
 bands([[lower,.101,.121],[edge-.012,.109,.127],[edge+.009,.106,.123],
  [edge+(top-edge)*.42,.097,.115],[top-.027,.081,.092],[top-.012,.056,.067],[top-.005,.033,.042],[top,.015,.018],[top-.006,0,0]],c,40,1,([x,y,z],t,j)=>dome(x,y,z,t,j));
 // Double-folded cuff with narrow highlights along the rib peaks.
 const stripe=style==='stripe'||style==='pom';
 bands([[lower+.005,.101,.121],[lower,.108,.127],[lower+.004,.111,.13],[lower+.011,.112,.13],
  [lower+.016,.112,.13],[lower+.021,.112,.13],[edge-.008,.111,.129],[edge-.003,.11,.128],[edge,.106,.123]],
  j=>j===0||j===8?shadow:j===4&&stripe?ivory:c,128,1,([x,y,z],a,i)=>{
   const rib=1+.008*cos(64*a);
   return [x*rib,y+.004*cos(a)+.001*sin(4*a),z*rib-.006]
  });
 for(let j=0;j<48;j++){
  const a=j*tau/48;
  cord([[.1116*sin(a),lower+.004*cos(a)+.005,.13*cos(a)-.006],[.112*sin(a),lower+.004*cos(a)+.023,.131*cos(a)-.006],[.1108*sin(a),edge-.004+.004*cos(a),.129*cos(a)-.006]],j%2?.00085:.0011,shadow,4)
 }
 if(p.price>=8000)cord(path(56,u=>[.112*sin(u*tau),edge-.009+.004*cos(u*tau),.131*cos(u*tau)-.006]),.0023,LED(d.light),6);
 // Sewn woven label with a minimal mountain-and-wave insignia.
 const Y=(edge+lower)/2+.004,tab=b.mark();
 cushion(0,Y,.125,.043,.025,.004,style==='watch'?0x2674734:graphite,.38,12);
 cord([[-.015,Y-.003,.128],[-.005,Y+.006,.128],[.002,Y-.001,.128],[.007,Y+.003,.128],[.014,Y-.003,.128]],.00165,p.price>=8000?LED(d.light):ivory,5);
 if(p.accessory36)b.shape(tab,(x,y,z)=>{
  // Set the label into the rib peaks and bend its ends with the fold.
  const t=min(1,max(0,(y-lower-.021)/(edge-lower-.029)));
  return [x,y,(.130-.001*t)*Math.sqrt(1-(x/.111)**2)-.0046+.79*(z-.125)]
 });
 if(style==='pom'){
  orb(0,top+.012,-.022,.038,.038,.039,c,16,10);
  for(let i=0;i<12;i++)orb(.03*sin(i*2.4),top+.017+.014*sin(i*1.1),-.025+.03*cos(i*2.4),.014,.014,.014,i%2?shadow:d.light,7,4)
 }
}
// Shaped acetate frames, polished hinge pins and separate colored lenses.
export function shades35(b,p,d){
 const {cord,bands,orb}=b;
 const sport=p.cut==='sport',shield=p.edition35==='polar',classic=p.edition35==='dune';
 const c=d.main,metal=p.price>=8000?LED(d.light):steel;
 const hues={flare:[0x562133,0xd03a25,0xfbaf47],slate:[0x1a293f,0x2c415e,0x536781],jet:[0x13171b,0x22292e,0x333a41],dune:[0x593929,0x442d25,0x211c1e],polar:[0x08324f,0x0993ca,0x08366d],tide:[0x594090,0x07ced6,0x7945b4]};
 const tones=hues[p.edition35]||hues.jet,Y=.103;
 const z=x=>.118-(sport?.034:.022)*pow(abs(x)/.091,2.1);
 for(const s of [-1,1]){
  const center=s*.042;
  const X=(u,v)=>center+s*(u*(.034+v*.0025)+.0025*v);
  const half=sport?.024:.027;
  const verts=path(32,t=>{
   const a=t*tau,r=classic?.75:sport?.4:.55;
   const v=Math.sign(sin(a))*pow(abs(sin(a)),r),u=Math.sign(cos(a))*pow(abs(cos(a)),r);
   const x=X(u,v);
   return [x,Y+v*half,z(x)]
  });
  const shape=path(14,t=>{
   const v=2*t-1;
   return [Y+half*v,.035*pow(max(0,1-pow(abs(v),classic?2.7:sport?4.9:3.5)),classic?.37:.22),.002]
  });
  bands(shape,j=>lens(tint(tones[j<7?0:1],tones[j<7?1:2],j<7?j/7:(j-7)/7)),24,1,([x,y,w])=>{
   const X=center+x*(1+.073*(y-Y)/half)+s*.0025*(y-Y)/half;
   return [X,y,z(X)+w]
  });
  cord(verts,sport?.0048:.004,c,9);
  if(shield)cord(verts.slice(1,9),.0016,steel,6);
  const v0=s*.079;
  cord([[v0,Y+.01,z(v0)],[s*.086,Y+.012,.08],[s*.09,Y+.011,.052],[s*.09,Y+.007,.006],[s*.084,Y-.002,-.017],[s*.083,Y-.02,-.029]],sport?.0075:.0048,c,9,sport?.005:.0038);
  cord([[s*.093,Y+.013,.074],[s*.096,Y+.012,.052],[s*.095,Y+.011,.045]],.0019,metal,7);
  orb(s*.071,Y+.019,z(.071)+.005,.003,.0018,.0016,metal,8,4);
  orb(.011*s,Y-.004,.112,.003,.008,.004,d.dark,9,5)
 }
 cord([[-.011,Y+.005,.119],[-.004,Y+.009,.121],[.004,Y+.009,.121],[.011,Y+.005,.119]],.0043,c,9);
 if(shield||sport&&p.edition35!=='flare')cord(path(18,u=>{const x=.14*(u-.5);return [x,Y+.0235,z(x)]}),.0038,c,7)
}
const sizes={
 canvas:[.285,.369,.139],roll:[.314,.455,.152],mini:[.204,.244,.104],fin:[.292,.472,.143],dry:[.267,.439,.162],
 alpine:[.342,.502,.184],duffel:[.379,.263,.168],puff:[.233,.29,.121],metro:[.286,.39,.125],
 sling:[.211,.321,.108],camera:[.24,.222,.132],hike:[.279,.361,.14],satchel:[.335,.297,.128],board:[.288,.436,.143]
};
export const packSize35=cut=>sizes[cut];
export function baggage35(b,p,dye,{w,h,d,y,z,f}){
 const {cord,bands,cushion,orb}=b,{cut}=p;
 const cloth=dye.main,shadow=tint(cloth,0x141d22,.34),pale=tint(cloth,0xcdd5ce,.24),lit=p.price>=8000,glow=lit?LED(dye.light):ivory;
 const pocket=cut==='satchel'||cut==='camera',roll=['roll','fin','dry'].includes(cut),wide=cut==='duffel',high=cut==='alpine'||cut==='hike';
 // Local coordinates on the front panel. Leave the padded straps on the
 // avatar side regardless of whether the bag is resting in a display.
 const xyz=(a,u,v)=>[a*w,y+u*h,z+v*d*f];
 const box=(a,u,v,W,H,D,c,r=.39)=>cushion(...xyz(a,u,v),W*w,H*h,D*d,c,r,16);
 const line=(list,size,c,sides=6)=>cord(list.map(q=>xyz(...q)),size,c,sides);
 const plt=(a,u,v,W,H,c)=>{
  box(a,u,v,W,H,.029,c,.3);
  line([[a-W*.33,u-H*.14,v+.021],[a-W*.095,u+H*.19,v+.021],[a+W*.093,u-H*.03,v+.021],[a+W*.29,u+H*.14,v+.021]],.0017,ivory)
 };
 const web=(a,u,v,W,H)=>{
  box(a,u,v,W,H,.047,graphite);
  for(const s of [-1,1])box(a+s*W*.357,u,v+.026,W*.055,H*.965,.008,0x2455050)
 };
 const clasp=(a,u,v)=>{
  box(a,u,v,.127,.069,.076,graphite);
  box(a,u,v+.04,.084,.046,.014,pewter);
  box(a,u,v+.052,.056,.034,.017,graphite);
  for(const s of [-1,1])box(a+s*.054,u,v+.021,.017,.051,.054,0x2384345)
 };
 const zipper=(list,accent=false)=>{
  line(list,.0056,graphite,7);
  line(list.map(([x,u,v])=>[x,u,v+.032]),.0023,accent?glow:pewter,6);
  const [a,u,v]=list[0];
  box(a,u-.014,v+.062,.039,.04,.029,steel);
  line([[a,u-.014,v+.088],[a+.02,u-.079,v+.116]],.003,graphite);
  orb(...xyz(a+.02,u-.079,v+.116),.004,.005,.004,steel,7,4)
 };
 const port=wide?.24:roll?.159:.215;
 line(path(13,t=>[-cos(PI*t)*.135,.433+sin(t*PI)*.139,-.265]),.012,graphite,8);
 const body=roll?[[-.5,0,0],[-.5,.39,.395],[-.48,.456,.457],[-.408,.492,.5],[.084,.5,.49],[.297,.486,.419],[.412,.471,.246],[.468,.437,.14],[.47,0,0]]:
 high?[[-.5,0,0],[-.498,.379,.421],[-.453,.49,.5],[.04,.47,.5],[.307,.483,.449],[.453,.392,.306],[.467,0,0]]:
 wide||pocket||cut==='metro'?[[-.5,0,0],[-.5,.382,.379],[-.444,.49,.48],[.329,.496,.484],[.425,.447,.426],[.457,.32,.31],[.458,0,0]]:
 [[-.5,0,0],[-.5,.38,.38],[-.448,.488,.489],[-.048,.5,.5],[.169,.479,.47],[.308,.415,.416],[.409,.311,.328],[.45,.213,.256],[.475,0,0]];
 bands(body.map(([v,a,k])=>[y+v*h,w*a,d*k,0,z]),i=>i===2?shadow:cloth,32,cut==='dry'?.88:wide?.65:.432,([x,Y,Z],a,i)=>{
  const t=(Y-y)/h;
  return [x+sin(a)*.002*sin(t*21+3*a),Y+.0012*cos(7*a),Z+.003*cos(a)*sin(a*9+4*t)]
 });
 if(roll){
  box(0,.428,.003,1.015,.104,.45,cloth,.62);
  box(0,.395,.193,.949,.018,.049,shadow);
  web(0,.371,.265,.114,.19);
  box(0,.325,.333,.112,.136,.052,graphite);
  for(let j=-1;j<=1;j++)line([[-.024,.325+j*.028,.372],[0,.315+j*.028,.372],[.024,.325+j*.028,.372]],.0016,j===0?glow:steel);
  for(const s of [-1,1]){
   line([[.476*s,.458,.007],[.54*s,.421,.027],[.51*s,.286,.049]],.01,graphite);
   clasp(.504*s,.254,.052)
  }
 }else if(!high){
  const zip=body.slice(2,-1).map(([u,a])=>[a,u,.046]);
  zipper([...zip,...[[0,.47,.046]],...zip.reverse().map(([a,u,v])=>[-a,u,v])],lit)
 }
 if(high){
  box(0,.363,.194,1.035,.231,.874,cloth,.54);
  zipper([[.344,.414,.616],[.155,.419,.638],[-.243,.411,.624]]);
  box(0,-.048,.493,.704,.539,.228,shadow);
  for(const s of [-1,1]){
   web(.307*s,.043,.628,.082,.557);
   clasp(.307*s,.136,.669);
   box(.485*s,-.24,.06,.183,.364,.769,cloth);
   box(.485*s,-.126,.064,.194,.054,.78,pale)
  }
  for(let i=0;i<6;i++){
   line([[-.22,-.315+.082*i,.685],[.22,-.236+.082*i,.685]],.0032,i%2?graphite:glow);
   line([[.22,-.315+.082*i,.685],[-.22,-.236+.082*i,.685]],.0032,graphite)
  }
  plt(0,.327,.633,.244,.08,graphite)
 }else if(cut==='puff'){
  for(let i=0;i<5;i++)box(0,-.408+i*.146,.388,.89-.067*max(0,i-2),.202,.563,i%2?cloth:pale,.7);
  zipper([[.307,-.099,.674],[-.307,-.099,.674]],lit);
  plt(0,.189,.684,.219,.117,graphite)
 }else if(cut==='board'||cut==='fin'){
  // The fin sleeve and board carrier use the shoulder straps already
  // fitted to the back. Paired bands secure the vertical payload.
  const surf=cut==='board',k=surf?.225:.19;
  const profile=surf?[[-.66,0],[-.66,.12],[-.55,.177],[-.18,k],[.09,k],[.382,.173],[.592,.072],[.64,0]]:
   [[-.484,0],[-.48,.185],[-.25,.215],[.14,.147],[.279,.094],[.316,0]];
  for(const s of surf?[0]:[-1,1]){
   const layer=.602;
   bands(profile.map(([u,a])=>[y+u*h,a*w,.047*d,s*.179*w,z+layer*d*f]),s===1?pale:surf?ivory:shadow,18,.78);
   for(const t of [-1,1])line([[s*.179+t*.076,-.412,.653],[s*.179+t*.102,-.095,.665],[s*.179+t*.045,.197,.658]],.0033,lit?glow:cloth);
   if(surf)line([[0,-.654,.655],[0,.612,.655]],.0029,shadow)
  }
  for(const u of [-.242,.135]){web(0,u,.691,.852,.077);clasp(.25,u,.741)}
  plt(0,-.044,.674,.201,.061,graphite)
 }else if(pocket){
  box(0,-.078,.491,.831,.647,.264,cloth);
  box(0,.179,.51,.959,.493,.348,pale);
  for(const s of [-1,1]){web(s*.259,-.021,.712,.072,.535);clasp(s*.259,-.092,.755)}
  plt(0,.188,.688,.209,.093,graphite)
 }else if(cut==='dry'){
  box(0,-.11,.473,.531,.625,.166,shadow,.65);
  zipper([[.028,.165,.571],[.028,-.355,.571]],true);
  for(const s of [-1,1])line([[.319*s,.29,.259],[.347*s,-.277,.37],[.29*s,-.441,.444]],.0037,glow);
  plt(-.165,.114,.56,.111,.08,graphite)
 }else{
  const mini=cut==='mini'||cut==='sling',u=roll?-.032:mini?-.212:-.117;
  const top=u+(roll?.248:mini?.157:.218),base=u-(roll?.25:mini?.17:.22);
  box(0,u,.473,mini?.787:.806,top-base,.325,cloth,.43);
  const loop=[[.39,base,.58],[.405,top-.061,.57],[.372,top-.007,.579],[.304,top,.598],[0,top,.606],[-.307,top,.59],[-.389,top-.039,.565],[-.396,base,.55]];
  zipper(loop,lit);
  if(cut==='sling'){
   zipper([[.266,.029,.637],[.108,-.092,.649],[-.196,-.278,.642]],true);
  }else if(roll||cut==='metro'){
   zipper([[.269,top-.03,.639],[.27,base+.083,.647]],roll||lit);
   plt(-.193,top-.067,.643,.207,.068,graphite)
  }else{
   zipper([[.285,top-.07,.649],[-.274,top-.07,.649]]);
   plt(0,port,.488,.21,.096,graphite)
  }
  if(roll||wide||cut==='metro'){
   for(const s of [-1,1]){
    box(.486*s,-.167,.023,.12,.336,.685,graphite);
    for(const U of [.18,-.129]){
     box(.507*s,U,.013,.128,.048,.81,graphite);
     clasp(.494*s,U,.416)
    }
   }
   web(0,-.381,.494,.587,.044);
   for(const j of [-1,0,1])box(.137*j,-.381,.529,.044,.059,.047,graphite);
   for(const s of [-1,1])clasp(.265*s,-.381,.546)
  }
 }
}
