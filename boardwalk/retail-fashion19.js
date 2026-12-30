// Soft goods for rails, folded tables, the shoe wall and inspection viewer.
// All parts stay in the display's single indexed mesh, using the same dye
// and cut library as wardrobe attachments and the four full looks.
import {newCity26} from './city-stock26.js';
import {loom,millinery,palette,display17,display26} from './city-gear17.js';
const {sin,cos,PI,abs}=Math,cream=0x2fff1d5,brass=0x1eeb95e,ink=0x2182136;
export function displayCity19(sku,color,variant){
 if(Object.hasOwn(newCity26,sku))return display26(newCity26[sku],color,displayCity19);
 const b=loom(),c=palette(variant?.sku||sku,color),{bands,cushion,cord,orb}=b;
 const hardware=(variant?.price??(sku==='tee'||sku==='tank'||sku==='shorts'?0:3900))<3000?0x1d8e5f0:variant?.design%2?0x1e5a68d:brass;
 const jacket=sku==='jacket',hood=sku==='hoodie',tee=sku==='tee',tank=sku==='tank';
 if(tee||tank||jacket||hood){
  const long=jacket||hood,hems=long?.02:.068;
  const dress=variant?.cut==='flannel',crew=variant?.cut==='sweater';
  const varsity=jacket&&(!variant||variant.cut==='jacket');
  const upper=tank?.59:.64,depth=tank?.065:.085;
  const rows=[[hems,.237,.061],[hems+.011,.238,.064],[hems+.028,.236,.061],[hems+.042,.228,.061],
   [.162,.228,.071],[.186,.218,.064],[.217,.22,.069],[.29,.21,.072],[.40,.228,.084],[.465,.222,.089],
    [upper-.105,tank?.176:.22,depth],[upper-.043,tank?.158:.211,depth*.8],[upper-.017,tank?.136:.139,depth*.74],
    [upper,tank?.116:.09,.058],[upper+.013,tank?.11:.086,.056],[upper+.012,tank?.101:.08,.045],[upper-.027,.078,.044]];
  const fold=([x,y,z],a,j)=>{
   const drape=sin(10*a+.9*y)+.38*sin(17*a+2.1*y);
   return [x+.004*sin(a*3.5),y+.008*sin(3*a+y*6)-(tank&&j>=11?.093*abs(cos(a))**2:0),
    z+(.014-.016*y)*drape]
  };
  bands(rows,i=>i===1||i>=13&&i<=14?(long?c.contrast:c.dark):i>=15?c.dark:c.main,36,.83,fold);
  if(!tank)for(const s of [-1,1]){
   bands([...(long?[[.041,.042,.042,.32*s,.016],[.06,.044,.045,.32*s,.016],[.085,.046,.043,.321*s,.014],
     [.12,.057,.063,.326*s,.008],[.23,.053,.057,.316*s,.003],[.26,.059,.068,.313*s],
     [.28,.058,.075,.304*s],[.30,.067,.068,.303*s]]:[]),
    [.376,.071,.067,.297*s],[.385,.071,.068,.296*s],[.405,.069,.067,.288*s],
    [.47,.071,.075,.266*s],[.557,.069,.074,.231*s],[.589,.058,.062,.204*s],[.615,.047,.044,.171*s],[.624,0,0,.164*s]],
    j=>j===1?c.dark:varsity?cream:c.main,18,.83)
  }
  if(!tank){
   // Double turned hem, front saddle seam and a raised woven flag.
   for(const side of [-1,1]){
    cord(Array.from({length:9},(_,i)=>[side*(.107+.0141*i),.621-.0055*i,.065+.013*sin(i*.3)]),.0016,c.dark,4);
    cord(Array.from({length:15},(_,i)=>[side*(.237-.025*sin(PI*i/14)),hems+.015+i*(.355-hems)/14,.018]),.00185,c.dark,4);
   }
   if((variant?.price||0)>=3000&&!dress){
    cushion(-.104,.433,.104,.071,.045,.005,ink);
    cord([[-.132,.428,.11],[-.12,.439,.11],[-.108,.427,.11],[-.092,.438,.11],[-.079,.425,.11]],.0021,hardware,5);
    orb(-.089,.443,.11,.005,.005,.003,cream,7,4)
   }
  }
  if(jacket&&!dress&&!crew&&variant?.cut!=='suit'){
   // Individual zipper teeth, slider, ring and rounded pull tab.
   const z=y=>variant?.cut==='puffer'?.119:.091+.016*sin(y*4.3);
   for(let i=0;i<45;i++){
    const y=.042+.012*i;
    cushion((i%2?1:-1)*.0048,y,z(y),.009,.005,.004,hardware,.51,6)
   }
   cushion(0,.585,z(.585)+.006,.024,.026,.008,hardware);
   cord([[0,.58,z(.58)+.013],[.008,.56,z(.56)+.018],[.002,.542,z(.542)+.021],[-.01,.56,z(.56)+.018],[0,.58,z(.58)+.013]],.003,hardware)
  }
  if(dress){
   // Raised placket, folded points, cuff buttons and a five-sided pocket.
   const front=y=>.062+.031*sin(3.64*y);
   const seam=Array.from({length:19},(_,i)=>[0,.03+.032*i,front(.03+.032*i)]);
   cord(seam,.012,c.main,8,.004);
   for(let i=0;i<6;i++){
    const y=.1645+.071*i;
    orb(0,y,front(y)+.013,.007,.007,.004,hardware,10,5)
   }
   for(const s of [-1,1]){
    bands([[.545,.006,.005,.067*s,.087],[.59,.051,.008,.067*s,.083],[.632,.034,.008,.072*s,.049],
      [.652,.018,.008,.07*s,.027]],c.light,12,.61);
    cord([[s*.116,.591,.093],[s*.067,.545,.095],[s*.014,.59,.094]],.0024,c.dark,5);
    orb(.326*s,.066,.062,.007,.007,.004,cream,8,4)
   }
   cord([[.064,.467,.097],[.143,.467,.095],[.14,.408,.096],[.104,.383,.099],[.064,.408,.099],[.064,.467,.097]],.003,c.dark,6);
   orb(.105,.456,.097,.007,.007,.005,cream,8,4)
  }else if(crew){
   // Turned ribbed knit binding on the crew neck and cuffs.
   for(let i=0;i<3;i++){
    const h=.625+.005*i;
    bands([[h,.12-.007*i,.063],[h+.004,.116-.007*i,.063]],i===1?c.light:c.dark,28,.9);
    for(const s of [-1,1])bands([[.056+i*.012,.045,.047,.32*s,.016],[.059+i*.012,.045,.047,.32*s,.016]],c.dark,18)
   }
  }else if(jacket&&variant?.cut==='puffer'){
   // Rounded quilt baffles with a recessed seam between each section.
   for(let i=0;i<5;i++){
    const y=.054+i*.09,w=i<2?.228:.224;
    bands([[y,w,.083],[y+.015,w+.012,.097],[y+.045,w+.019,.117],[y+.075,w+.012,.098],[y+.09,w,.083]],
      j=>j===4?c.dark:c.main,30,.74)
   }
   cord([[0,.035,.09],[0,.193,.117],[0,.447,.119],[0,.63,.067]],.009,c.dark);
   cushion(0,.52,.107,.019,.044,.017,brass);
  }else if(jacket&&variant?.cut==='suit'){
   for(const s of [-1,1]){
    bands([[.312,.004,.004,.012*s,.093],[.512,.047,.007,.086*s,.094],[.56,.021,.008,.088*s,.092],
     [.573,.042,.007,.093*s,.08],[.643,.02,.006,.079*s,.052]],c.light,12,.52);
    cushion(.135*s,.217,.078,.112,.036,.009,c.light)
   }
   for(let i=0;i<3;i++)orb(0,.177+i*.066,.089,.008,.008,.004,brass,8,4);
  }else if(jacket){
   cord([[0,.03,.063],[0,.18,.075],[0,.445,.094],[0,.582,.069],[0,.639,.059]],.013,c.dark);
   for(let i=1;i<=6;i++)orb(0,.012+i*.092,.083+.02*sin(.43*i),.011,.011,.009,brass,8,5);
   for(const s of [-1,1]){
    cord([[s*.191,.237,.069],[s*.08,.142,.079]],.011,cream);
    cord([[s*.113,.642,.02],[s*.119,.559,.078],[s*.055,.596,.083],[s*.113,.642,.02]],.015,c.light)
   }
   if(varsity)cord([[.079,.49,.099],[.127,.49,.093],[.129,.467,.097],[.085,.455,.102],[.085,.421,.097],[.14,.433,.093]],.009,cream);
   else for(const s of [-1,1]){
    cushion(.111*s,.448,.091,.105,.096,.009,c.main);
    cushion(.111*s,.49,.099,.108,.031,.009,c.light);
    orb(.111*s,.483,.104,.007,.007,.005,brass,8,4)
   }
  }else if(hood){
   orb(0,.599,-.054,.166,.142,.086,c.main,22,10);
   cord([[.139,.563,.045],[.123,.664,.02],[.1,.71,.011],[.063,.734,.004],[0,.739,.002],[-.064,.734,.003],[-.109,.705,.015],[-.139,.563,.046]],.016,c.light);
   for(const s of [-1,1]){
    cord([[s*.072,.633,.076],[s*.052,.488,.099],[s*.059,.36+s*.031,.109]],.006,cream);
    orb(s*.059,.36+s*.031,.109,.007,.015,.007,brass)
   }
   cushion(0,.156,.069,.308,.127,.046,c.main);
   for(const s of [-1,1])cord([[s*.148,.137,.088],[s*.091,.223,.09]],.006,c.light)
  }else if(variant?.cut==='polo'){
   for(const s of [-1,1])cord([[s*.091,.641,.026],[s*.125,.576,.067],[s*.061,.55,.097],[s*.008,.604,.067]],.018,c.light);
  }else if(!variant){
   orb(0,.376,.094,.063,.06,.004,cream);
   for(let j=0;j<3;j++)cord(Array.from({length:13},(_,i)=>[(i-6)*.011,.328+j*.014+.009*sin(i*.51+j*.2),.101]),.005,j===2?c.dark:c.main)
  }
 }else if(['jeans','shorts','skirt'].includes(sku)){
  const skirt=sku==='skirt',rise=sku==='jeans'?.841:skirt?.421:.36;
  if(skirt)bands([[0,.306,.119],[.017,.309,.124],[.053,.301,.121],[.212,.258,.091],[.33,.225,.068],[.39,.213,.065]],
   j=>j===1?c.light:c.main,56,.8,([x,y,z],a)=>[x*(1+.065*cos(12*a)),y+.006*sin(9*a),z+.014*cos(12*a)]);
  else for(const s of [-1,1]){
   const at=(y,w,d,x)=>[y,w,d,x*s];
   const rows=[at(0,.087,.052,.154),at(.012,.089,.053,.154),at(.029,.088,.051,.154),at(.042,.091,.052,.154)];
   if(sku==='jeans')rows.push(at(.194,.094,.055,.144),at(.31,.09,.06,.128),at(.34,.1,.063,.123),at(.37,.099,.067,.121),at(.391,.094,.059,.119));
   rows.push(at(rise-.218,.111,.065,.114),at(rise-.16,.116,.069,.108),at(rise-.055,.111,.066,.104));
   bands(rows,j=>j===1?c.light:c.main,24,.74,([x,y,z],a)=>[x,y,z+.008*sin(a*5+y*3)]);
   if(variant?.cut==='cargo'){
    cushion(.173*s,.446,.064,.107,.166,.041,c.main);
    cushion(.173*s,.505,.087,.111,.048,.012,c.dark);
    for(const t of [-1,1])orb(.173*s+.028*t,.499,.094,.006,.006,.002,brass,8,5)
   }
   cord(rows.map(([y,r,d,x])=>[x+s*r,y,.013]),.003,cream);
   cord([[s*.117,rise-.054,.075],[s*.158,rise-.109,.071],[s*.193,rise-.116,.049]],.004,c.light)
  }
  bands([[rise-.16,.22,.061],[rise-.057,.222,.065],[rise-.049,.223,.071],[rise,.217,.072],[rise,.21,.063],[rise-.028,.21,.059]],j=>j>=2?c.dark:c.main,28,.79);
  for(const s of [-1,1])cushion(.116*s,rise-.027,.065,.022,.06,.011,c.main);
  orb(0,rise-.026,.077,.014,.015,.008,brass);
  cord([[0,rise-.05,.076],[0,rise-.112,.079],[.009,rise-.149,.077]],.003,c.light)
 }else if(['straw','cap','tiara'].includes(sku)){
  millinery(b,sku,c,-.149)
 }else if(sku==='shades'){
  for(const s of [-1,1]){
   cushion(s*.045,.035,.04,.085,.062,.017,c.main);
   cushion(s*.045,.035,.047,.07,.049,.015,ink);
   cord([[s*.085,.05,.04],[s*.09,.052,-.043],[s*.083,.032,-.087]],.005,c.main);
   cord([[s*.035,.051,.055],[s*.06,.034,.055]],.001,cream)
  }
  cushion(0,.04,.038,.036,.009,.011,c.main)
 }else if(['sneakers','slides','flips'].includes(sku)){
  for(const s of [-1,1]){
   const at=s*.083,cut=variant?.cut;
   if(['loafers','heels','flats','clogs'].includes(cut)){
    const heel=cut==='heels',mule=cut==='clogs',dress=cut==='loafers';
    // A narrow heel or low rubber sole under an open instep and toe box.
    if(heel){
     bands([[0,.016,.018,at,-.109],[.008,.017,.02,at,-.109],[.06,.026,.034,at,-.10],[.074,.058,.046,at,-.091]],j=>j===1?ink:c.main,14);
     cushion(at,.01,.084,.124,.017,.12,c.dark,.63,26)
    }else cushion(at,.012,0,.128,.024,.286,mule?c.light:c.dark,.63,26);
    const lift=z=>heel?Math.min(.052,Math.max(0,.019-z)*.49):0;
    bands([[.015,.062,.141,at],[.033,.065,.139,at],[.049,.064,.132,at],
     [.066,.062,.119,at,-.01],[.072,.053,.095,at,-.029],[.067,.042,.079,at,-.041],
     [.031,.042,.081,at,-.042],[.029,0,0,at,-.042]],j=>j>=6?c.dark:c.main,30,.68,
     ([x,y,z],a,j)=>[x,y+lift(z)+(j>=3&&j<=5&&dress?.022*Math.max(0,Math.cos(a)):0),z]);
    if(dress){
     cushion(at,.087,.055,.112,.013,.032,c.dark);
     cushion(at,.096,.055,.044,.008,.02,brass)
    }else if(mule){
     orb(at,.05,.065,.062,.046,.07,c.main);
     for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)
      orb(at+j*.02,.0965-.0031*j*j-.006*k,.067+.029*k,.005,.003,.006,c.dark,6,4)
    }else{
     for(const side of [-1,1])orb(at+side*.016,.069,.068,.019,.011,.012,c.light);
     b.gem(at,.074,.079,.012,.014,brass)
    }
    continue
   }
   if(variant?.cut==='hightops')bands([[.079,.062,.074,at,-.063],[.15,.058,.062,at,-.063],[.16,.058,.062,at,-.063],[.16,.045,.047,at,-.063],[.11,.043,.045,at,-.063]],j=>j>2?c.dark:c.main,22,.71);
   if(variant?.cut==='platform')cushion(at,-.012,0,.134,.05,.296,c.dark,.61,28);
   const sneaker=sku==='sneakers';
   cushion(at,.017,0,.132,.034,.292,sneaker?cream:c.dark,.63,26);
   if(sneaker){
    bands([[.033,.064,.14,at],[.041,.064,.14,at],[.068,.063,.136,at],[.079,.062,.109,at,-.017],
     [.128,.061,.079,at,-.061],[.141,.056,.067,at,-.071],[.14,.045,.058,at,-.067],[.066,.039,.044,at,-.064],[.065,0,0,at,-.067]],
     j=>j>=6?c.dark:c.main,24,.82);
    if(cut!=='skate')for(let i=0;i<5;i++){
     const v=(t,k)=>[at+.029*t,.087+k*.0118,.065-k*.018];
     for(const sign of [-1,1]){
      const eye=v(sign,i);
      orb(...eye,.0065,.003,.0065,hardware,8,4);
      if(i<4)cord([eye,v(0,i+.5+sign*.16),v(-sign,i+1)],.0037,cream,6)
     }
    }
    for(let j=0;j<7;j++){
     const x=.011*(j-3);
     orb(at+x,.068-.002*(j-3)**2,.101,.0026,.0033,.0026,ink,6,3)
    }
    for(const h of [-1,1])cord([[at+h*.064,.049,.013],[at+h*.063,.092,-.049],[at+h*.059,.108,-.089]],.007,brass)
   }else{
    cushion(at,.034,0,.127,.009,.287,c.light,.65,26);
    const strap=[[at-.064,.032,-.02],[at-.046,.076,.032],[at,.085,.082],[at+.046,.076,.032],[at+.064,.032,-.02]];
    if(sku==='flips'){
     cord(strap,.009,c.main);cord([[at,.085,.082],[at,.033,.094]],.008,c.main)
    }else{
     const v=[];
     for(let i=0;i<=16;i++){
      const a=PI*i/16;
      v.push([at+.065*cos(a),.034+.068*sin(a),.042]);
     }
     for(let i=0;i<7;i++)cord(v.map(([x,y,z])=>[x,y,z+.012*i-.031]),.009,i===2?cream:c.main)
    }
   }
  }
 }else return display17(sku,color);
 const obj=b.show();obj.name='City N Surf / '+sku;return obj
}

export function folded19(color,pants,index){
 const b=loom(),c=palette('tee',color);
 const {bands,cord,cushion}=b;
 bands([[-.042,.241,.251],[-.035,.318,.304],[-.026,.343,.332],[-.016,.362,.337],[.016,.364,.336],[.032,.338,.321],[.044,.26,.29],[.044,0,0]],
  j=>j===1?c.dark:c.main,24,.289,([x,y,z],a)=>[x,y+.006*sin(a*5+index),z]);
 for(const s of [-1,1]){
  cord([[s*.161,.043,.255],[s*.166,.04,.319],[s*.172,.018,.336],[s*.157,-.006,.341],[s*.148,-.035,.307]],.003,c.dark,5);
  if(index===3){
   if(!pants)cord([[s*.236,.038,.168],[s*.241,.049,-.038],[s*.236,.039,-.227]],.004,c.dark,5);
   else cord([[s*.24,.046,.181],[s*.138,.055,.086],[s*.092,.054,.138]],.006,c.light,6)
  }
 }
 if(index===3&&!pants)cord(Array.from({length:19},(_,i)=>[.108*cos(i*PI/9),.042,-.147+.073*sin(i*PI/9)]),.016,c.dark);
 if(index===3)cushion(.226,0,.341,.073,.046,.008,cream,.54,9);
 return b.show()
}
