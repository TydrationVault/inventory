import {batch} from './tackle.js?v=18cdd21ccb';

// Tabletop specimens. Sections run from the tip of the snout to the tail
// stock, with independent heights above and below the lateral line.
const sections={
 shark:[[-1,.016,-.008,.018],[-.94,.071,-.056,.091],[-.812,.14,-.113,.172],[-.659,.195,-.176,.222],[-.5,.229,-.205,.243],[-.32,.248,-.222,.251],[-.1,.236,-.21,.229],[.09,.208,-.171,.191],[.29,.158,-.122,.132],[.48,.103,-.07,.083],[.62,.074,-.042,.047],[.712,.092,-.047,.04]],
 hammer:[[-.96,.018,-.011,.04],[-.9,.064,-.046,.139],[-.78,.096,-.078,.185],[-.69,.116,-.094,.148],[-.54,.153,-.118,.162],[-.28,.183,-.144,.19],[-.07,.167,-.127,.177],[.24,.128,-.088,.11],[.54,.07,-.034,.06],[.712,.068,-.04,.043]],
 spotted:[[-.995,.06,-.043,.199],[-.951,.103,-.115,.273],[-.81,.16,-.171,.31],[-.59,.205,-.211,.317],[-.36,.229,-.226,.29],[-.11,.226,-.207,.24],[.163,.18,-.155,.17],[.44,.117,-.085,.1],[.612,.065,-.046,.052],[.705,.083,-.056,.046]],
 whale:[[-1,.052,-.032,.041],[-.956,.094,-.113,.118],[-.83,.122,-.188,.204],[-.67,.173,-.234,.261],[-.55,.219,-.243,.279],[-.345,.254,-.239,.291],[-.18,.258,-.221,.274],[.057,.232,-.166,.222],[.29,.185,-.084,.166],[.455,.135,-.03,.119],[.666,.089,.004,.064],[.789,.079,.015,.09]],
 orca:[[-.995,.031,-.024,.026],[-.945,.114,-.108,.133],[-.831,.195,-.18,.19],[-.664,.242,-.218,.231],[-.465,.268,-.244,.257],[-.276,.28,-.256,.269],[-.064,.28,-.233,.23],[.262,.214,-.153,.173],[.474,.146,-.072,.117],[.676,.085,-.006,.077],[.79,.082,.014,.085]],
 dolphin:[[-1,.012,-.022,.023],[-.94,.035,-.041,.039],[-.81,.056,-.057,.062],[-.742,.142,-.085,.102],[-.639,.192,-.123,.142],[-.399,.224,-.17,.19],[-.16,.217,-.158,.184],[.11,.182,-.113,.147],[.442,.115,-.048,.087],[.704,.071,-.002,.045],[.79,.074,.01,.071]],
 reef:[[-.92,-.02,-.092,.029],[-.861,.068,-.12,.072],[-.714,.211,-.212,.151],[-.53,.316,-.277,.203],[-.3,.362,-.331,.218],[-.045,.344,-.324,.192],[.193,.269,-.251,.159],[.421,.172,-.168,.098],[.54,.139,-.137,.067]],
 sword:[[-.66,.016,-.029,.017],[-.587,.093,-.086,.077],[-.496,.136,-.122,.106],[-.328,.175,-.166,.145],[-.091,.185,-.173,.149],[.121,.153,-.128,.132],[.349,.097,-.076,.089],[.515,.055,-.039,.043],[.647,.039,-.032,.037]],
 puffer:[[-.79,.009,-.074,.068],[-.744,.119,-.196,.183],[-.63,.263,-.33,.304],[-.46,.391,-.425,.39],[-.266,.433,-.449,.429],[-.012,.396,-.417,.381],[.218,.267,-.266,.262],[.344,.139,-.13,.147],[.494,.079,-.068,.085]],
 ray:[[-.673,.02,-.023,.137],[-.556,.107,-.092,.264],[-.381,.153,-.108,.333],[-.184,.146,-.115,.34],[.027,.108,-.101,.241],[.212,.068,-.063,.124],[.35,.038,-.041,.064]]
};
const palette={
 'shark':['shark',0x284258,0x5a8396,0xe1ebe6,0x446a7b],
 'hammerhead shark':['hammer',0x204d5e,0x4f9397,0xd0ebe1,0x367a89],
 'whale shark':['spotted',0x17354c,0x337080,0xd3e4df,0x27576c],
 'megalodon':['shark',0x162432,0x35546e,0xabbfc6,0x243d52],
 'golden megalodon':['shark',0xb26717,0xecab37,0xffeeb4,0xd7861d],
 'blue whale':['whale',0x1a4169,0x3579a0,0x89bcc9,0x24577d],
 'crystal whale':['whale',0x325499,0x42bdda,0xdefaf7,0x717ce2],
 'orca':['orca',0x071422,0x0c202c,0xebf6ee,0x091929],
 'dolphin':['dolphin',0x224d6d,0x599ab1,0xe7f1eb,0x396b87],
 'swordfish':['sword',0x173b6e,0x307eab,0xb5dbea,0x254980],
 'goldfish':['reef',0xc23f17,0xfd8c24,0xffe493,0xf45a1f],
 'tropical fish':['reef',0xb43e19,0xf77517,0xffb137,0xf65b24],
 'pufferfish':['puffer',0x79632a,0xc69e3d,0xfbe6b7,0xd89a23],
 'manta ray':['ray',0x10213a,0x1f5571,0xd5e3e1,0x275676]
};
const sides=[-1,1],tau=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
function bead(b,[x,y,z],rx,ry,rz,c,n=8){
 const p=(j,k)=>[x+rx*Math.cos(j*tau/n)*Math.sin(k*Math.PI/5),y+ry*Math.cos(k*Math.PI/5),z+rz*Math.sin(j*tau/n)*Math.sin(k*Math.PI/5)];
 for(let j=0;j<n;j++)for(let k=0;k<5;k++)b.panel(p(j,k),p(j,k+1),p(j+1,k+1),p(j+1,k),c)
}
// Taper both faces of a fin from a central ridge to a thin trailing edge.
function fin(b,points,ridge,axis,thickness,c,edge=c){
 for(const side of sides){
  const peak=ridge.slice();peak[axis]+=side*thickness;
  for(let j=0;j<points.length;j++)b.tri(points[j],points[(j+1)%points.length],peak,(axis===1&&side===-1)||j===0?edge:c)
 }
}
export function marine(root,key){
 const spec=Object.hasOwn(palette,key)&&palette[key];
 if(!spec)return null;
 const [kind,back,flank,belly,finColor]=spec,b=batch();
 const mammal=['whale','orca','dolphin'].includes(kind),whale=kind==='whale',crystal=key==='crystal whale',orca=kind==='orca';
 const reef=kind==='reef',puffer=kind==='puffer',sword=kind==='sword',ray=kind==='ray';
 const spotted=kind==='spotted',hammer=kind==='hammer',mega=key.endsWith('megalodon'),gold=key==='golden megalodon';
 const contour=sections[kind].map(([x,top,bot,r])=>[x,top*(mega?1.19:1),bot*(mega?1.18:1),r*(mega?1.117:1)]);
 const N=24,first=contour[0][0],last=contour[contour.length-1][0];
 function section(x){
  let i=1;while(i<contour.length-1&&contour[i][0]<x)i++;
  const a=contour[i-1],c=contour[i],k=Math.min(1,Math.max(0,(x-a[0])/(c[0]-a[0])));
  return [mix(a[1],c[1],k),mix(a[2],c[2],k),mix(a[3],c[3],k)]
 }
 function surface(x,angle,side=1,extra=0){
  const [top,bot,r]=section(x);
  return [x,(top+bot)/2+Math.sin(angle)*((top-bot)/2+extra),side*(r+extra)*Math.cos(angle)]
 }
 // Surface inlays follow curvature, including the pale rows on the
 // whale shark. The triangles sit within the skin's silhouette.
 function spot(x,angle,s,rx,ry,c){
  const vertex=i=>surface(x+rx*Math.cos(tau*i/9),angle+ry*Math.sin(tau*i/9),s,.0024);
  const mid=surface(x,angle,s,.0024);
  for(let j=0;j<9;j++)b.tri(mid,vertex(j),vertex(j+1),c)
 }
 const ink=0x091828,ivory=0xfff6da;
 const clown=key==='tropical fish';
 const xs=contour.map(c=>c[0]);
 if(clown)for(const x of [-.5,-.013,.37])for(const width of [.056,.088])xs.push(x-width,x+width,x+width+.0001);
 if(orca||sword||crystal)for(let i=1;i<34;i++)xs.push(mix(first,last,i/34));
 xs.sort((a,b)=>a-b);
 for(let j=0;j<N;j++){
  const a=tau*j/N,d=tau*(j+1)/N,t=Math.sin((a+d)/2);
  for(let i=1;i<xs.length;i++){
   const u=xs[i-1],v=xs[i],x=(u+v)/2;
   let c=t<-.35?belly:t>.64?back:flank;
   
   if(clown){
    const dist=Math.min(Math.abs(x+.5),Math.abs(x+.013),Math.abs(x-.37));
    if(dist<.088)c=dist<.056?ivory:ink
   }
   if(sword&&x>-.28&&x<.38&&t<.77&&t>-.3&&i%3===0)c=0x60b2ce;
   const skin=(x,k)=>{
    if(clown)x+=Math.sin(k)*(.051*Math.cos(5.79*(x+.49))+.018)*(1-Math.min(1,Math.abs(x+.19)/.746));
    if(orca&&x>.067&&x<.552)k+=Math.cos(k)*Math.exp(-((Math.sin(k)+.35)**2)*2.02)*.796*Math.sin(Math.PI*(x-.067)/.485);
    return surface(x,k)
   };
   const p=skin(u,a),q=skin(u,d),r=skin(v,d),w=skin(v,a);
   if(crystal){
    const colors=t<-.35?[belly,0xabf5ef,0x99dae6]:t>.6?[back,0x635ace,0x6784eb]:[flank,0x79dbec,0x4296ce,0x7289fa];
    b.tri(p,q,r,colors[(i*7+j*5)%colors.length]);b.tri(p,r,w,colors[(i+j*7+1)%colors.length])
   }else b.panel(p,q,r,w,c)
  }
  b.tri([first,0,0],surface(first,a),surface(first,d),spotted?ink:flank);
  b.tri([last,.025,0],surface(last,d),surface(last,a),flank)
 }
 function seam(path,w,c){
  for(let j=1;j<path.length;j++)b.tube(...path[j-1],...path[j],w,w,c,5)
 }
 function dorsal(x,w,h,sweep){
  const y=section(x)[0]-.034,X=x+w;
  fin(b,[[x,y,0],[x+sweep*.62,y+h*.81,0],[x+sweep,y+h,0],[X-.035,y+.082,0],[X+.042,y+.025,0],[X,section(X)[0]-.055,0]],
   [x+w*.6,y+h*.34,0],2,.038,finColor,gold?0xffdf78:back)
 }
 if(mammal)dorsal(whale?.26:-.206,whale?.144:.34,whale?.145:orca?.448:.325,whale?.134:.313);
 else if(sword)dorsal(-.418,.39,.39,.25);
 else if(reef)dorsal(-.45,.57,.231,.26);
 else if(puffer)dorsal(.163,.116,.134,.105);
 else if(!ray){
  dorsal(hammer?-.246:spotted?-.063:-.26,.38,hammer?.454:mega?.403:.35,.294);
  dorsal(.371,.131,.131,.114)
 }
 if(mammal){
  const p=[-.61,section(-.61)[0]+.002,0];
  bead(b,p,.035,.008,.026,ink)
 }
 if(sword)b.tube(-.612,.009,0,-1.162,.037,0,.037,.002,0x9bcbdd,9);
 if(ray)b.tube(.274,.01,0,.94,-.032,0,.046,.008,back,7);
 for(const s of sides){
  if(ray){
   fin(b,[[-.5,.04,.18*s],[-.185,.054,.805*s],[.043,.153,1.057*s],[.023,.007,.806*s],[.126,-.045,.414*s],[.3,-.03,.094*s],[.033,.028,.072*s]],[-.138,.019,.408*s],1,.061,finColor,belly);
   b.tube(-.47,.02,s*.194,-.763,.041,s*.269,.104,.038,flank,10)
  }else if(!reef&&!puffer){
   const x=mammal?-.46:sword?-.421:-.381,y=section(x)[1]*.49,z=section(x)[2]*s;
   const l=orca?.39:whale?.54:.419,w=orca?.409:sword?.25:.342;
   fin(b,[[x,y,z*.68],[x+.07,y-.08,z+s*.163],[x+l-.135,y-.128,z+s*w],[x+l,y-.135,z+s*(w-.021)],[x+l-.062,y-.09,z+s*.151],[x+.186,y+.022,z*.59]],
    [x+.181,y-.069,z+s*.095],1,.034,finColor,orca?back:belly);
   if(!mammal&&!sword)fin(b,[[.17,-.053,s*.069],[.33,-.164,.226*s],[.455,-.146,.257*s],[.34,-.039,s*.06]],[.301,-.094,s*.151],1,.019,finColor,belly)
  }else{
   const x=puffer?-.211:-.43;
   fin(b,[surface(x,.07,s),surface(x,-.21,s),[x+.192,-.24,.4*s],[x+.295,-.126,.395*s],[x+.167,.044,.34*s]],[x+.118,-.096,.337*s],1,.027,finColor,ivory)
  }
  if(mammal){
   // Horizontal flukes, including the notch at the fork.
   fin(b,[[.657,.051,.032*s],[.741,.082,.218*s],[.957,.131,.462*s],[.92,.063,.254*s],[.942,.03,.113*s],[.84,.03,0],[.675,.023,0]],
    [.794,.064,.139*s],1,.039,finColor,crystal?0xb8ecff:flank)
  }else if(!ray){
   const X=sword?.585:reef||puffer?last-.064:.63;
   const a=s*(puffer?.258:reef?.367:sword?.387:s>0?.399:.309);
   const v=reef||puffer;
   fin(b,[[X,0,0],[X+.073,.33*a,0],[v?.831:.839,.81*a,0],[v?.969:.98,a,0],[v?.968:.875,.48*a,0],[v?.87:.797,.172*a,0],[v?.846:.768,0,0]],[v?.723:.756,.224*a,0],2,.045,finColor,back);
   if(v)for(let i=1;i<6;i++)seam([[X+.072,.042*s,s*.019],[.833+.079*i/6,a*i/6,s*.018]],.006,0xffb645)
  }
  if(hammer){
   const a=[-.82,.008,s*.376];
   bead(b,a,.107,.064,.284,flank,14);
   bead(b,[-.804,.012,s*.616],.104,.064,.075,back,10)
  }
  const ex=sword?-.527:orca?-.742:whale?-.621:mammal?-.659:reef?-.701:puffer?-.569:ray?-.476:spotted?-.88:-.807;
  const eye=hammer?[-.851,.024,.665*s]:surface(ex,reef||puffer?.366:ray?.576:whale?-.213:.152,s,.008);
  const r=whale?.018:reef||puffer?.057:mega?.034:.026;
  bead(b,eye,r*1.19,r*1.13,r*.77,gold?ivory:back);
  bead(b,[eye[0],eye[1],eye[2]+s*r*.45],r,r,r*.62,reef||puffer?0xf6c947:ink);
  if(reef||puffer)bead(b,[eye[0]-.005,eye[1],eye[2]+s*r*.93],r*.7,r*.71,r*.38,ink);
  bead(b,[eye[0]-r*.27,eye[1]+r*.31,eye[2]+s*r*(reef||puffer?1.21:1.01)],r*.206,r*.206,r*.14,ivory,6);
  if(orca)bead(b,surface(-.571,.44,s,.003),.121,.05,.043,0xf1fcff,10);
  if(mammal){
   const path=Array.from({length:13},(_,j)=>surface(first+.022+j*(whale?.031:.022),-.16-j*.031,s,.004));
   seam(path,.008,ink);
   if(whale)for(let k=0;k<5;k++)seam(Array.from({length:7},(_,j)=>surface(-.925+.103*j,-.423-k*.185-.049*j,s,.004)),.005,crystal?ivory:0x538ead)
  }else if(!reef&&!puffer&&!ray){
   for(let j=0;j<(sword?1:5);j++){
    const x=(spotted?-.683:sword?-.456:-.615)+j*.041;
    seam([surface(x,.39,s,.005),surface(x+.019,.026,s,.007),surface(x-.001,-.37,s,.005)],.008,ink)
   }
   if(spotted)seam([[-.995,.057,.005*s],[-.995,.048,.18*s],surface(-.947,-.078,s,.008)],.013,belly);
   else if(hammer||sword)seam([surface(first+.011,-.07,s,.011),surface(first+.097,-.348,s,.012),surface(first+.184,-.224,s,.008)],.008,ink);
   else{
    // The mouth tracks the changing curvature of the muzzle. Two rows
    // of individual teeth face into a dark jaw, with larger tusks on the apex.
    const jaw=(u,h,e)=>surface(-.941+.28*u,-.349-.084*u-h*(mega?.731:.453)*Math.sin(Math.PI*u),s,e);
    for(let j=0;j<11;j++){
     const k=j/11,l=(j+1)/11,m=(j+.5)/11;
     b.panel(jaw(k,0,.008),jaw(k,1,.008),jaw(l,1,.008),jaw(l,0,.008),ink);
     b.tri(jaw(k,0,.013),jaw(m,.51,.013),jaw(l,0,.013),ivory);
     if(mega)b.tri(jaw(k,1,.014),jaw(m,.662,.014),jaw(l,1,.014),ivory)
    }
    if(mega)for(let j=0;j<3;j++)seam([surface(.041+j*.062,.555,s,.006),surface(.103+j*.062,-.191,s,.006)],.006,gold?ivory:0x8a9cab)
   }
  }
  if(spotted||puffer){
   for(let j=0;j<(spotted?16:10);j++)for(let k=0;k<5;k++){
    const x=(spotted?-.846:-.552)+(j+k%2*.5)*(spotted?.084:.092),a=(spotted?-.197:-.496)+k*.361;
    const p=surface(x,a,s,.005);
    if(spotted)spot(x,a,s,.014,.071,0xc4e9da);
    else b.tube(...p,x+.008,p[1]+Math.sin(a)*.047,p[2]+s*Math.cos(a)*.047,.021,.001,0xfce096,4)
   }
  }
 }
 if(crystal)for(let i=0;i<7;i++){
  const x=-.462+.094*i,y=section(x)[0]-.012,h=.075+.117*Math.sin(i*.529);
  for(let j=0;j<5;j++){
   const p=k=>[x+.078*Math.cos(tau*k/5),y,.079*Math.sin(tau*k/5)];
   b.tri(p(j),p(j+1),[x+.063,y+h,0],j%2?0xc5ffff:0x7ac6fc)
  }
 }
 const body=b.mesh(root);body.name=key;
 // Bend the body continuously from the tail stock. Rays undulate across
 // the wings, cetaceans flex vertically and fish beat the tail side to side.
 const clock={value:0};
 body.material.onBeforeCompile=shader=>{
  shader.uniforms.marineTime=clock;
  shader.vertexShader='uniform float marineTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
    float f=${ray?'abs(position.z)':'position.x'};
    float wave=sin(marineTime-f*2.65)*smoothstep(${ray?'.14':'.04'},1.09,f);
    transformed.${mammal||ray?'y':'z'}+=wave*${ray?'.21':mammal?'.142':'.174'};`)
 };
 body.material.customProgramCacheKey=()=>ray?'wing5163':mammal?'fluke5163':'fin5163';
 const scale=ray?.42:sword?.45:.48;
 root.scale.setScalar(scale);root.rotation.y=ray?.42:hammer?.58:.166;
 root.rotation.x=ray?.565:hammer?.271:mammal?.214:.12;
 return t=>{
  clock.value=t*(ray?2.69:mammal?2.25:reef?4.59:3.41);
  root.position.y=(ray?.338:.29)+.018*Math.sin(t*1.95);
  root.rotation.z=.035*Math.cos(t*1.47)
 }
}
