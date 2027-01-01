// Soft goods for rails, folded tables, the shoe wall and inspection viewer.
// All parts stay in the display's single indexed mesh, using the same dye
// and cut library as wardrobe attachments and the four full looks.
import * as T from './three.js?v=18a1fb25';
import {catalogCut35} from './shared-tailor35.js';
import {newCity26} from './city-stock26.js';
import {loom,millinery,palette,display17,display26} from './city-gear17.js';
const {sin,cos,PI,abs}=Math,cream=0x2fff1d5,brass=0x1eeb95e,ink=0x2182136;
import {display115} from './last115.js';
export function displayCity19(sku,color,variant){
 if(newCity26[sku]?.last115)return display115({...newCity26[sku],color},true);
 if(Object.hasOwn(newCity26,sku))return display26(newCity26[sku],color,displayCity19);
 if(['tee','tank','jacket','hoodie','wetsuit35','range36'].includes(sku))return rail35(sku,color,variant);
 const b=loom(),c=palette(variant?.sku||sku,color),{bands,cushion,cord,orb}=b;
 const hardware=(variant?.price??(sku==='tee'||sku==='tank'||sku==='shorts'?0:3900))<3000?0x1d8e5f0:variant?.design%2?0x1e5a68d:brass;
 if(['jeans','shorts','skirt'].includes(sku)){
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

// Use the very same cut, seams and folded cuffs as the fitted garment.
// Preserve the bind-space print origin used by the rail batching shader.
function rail35(sku,color,item){
 const root=new T.Group(),wet=sku==='wetsuit35'||sku==='range36',d=palette(item?.sku||sku,color);
 const main=new T.Color(d.main),gold=new T.Color(0xf1bf82),silver=new T.Color(0xbec9cd);
 const lining=new T.Color(d.contrast&0xffffff);
 function layer(slot,kind){
  const A=catalogCut35(slot,kind,item),pos=A.pos.slice();
  const g=new T.BufferGeometry(),rgb=new Float32Array(pos.length);
  for(let i=0;i<A.dye34.length;i++){
   const j=i*3,u=A.uv[i*2],lane=Math.floor(A.uv[i*2+1]*4);
   if(!wet)pos[j+1]-=.862;
   const c=A.dye34[i]===0||A.dye34[i]===3?main:lane===2?gold:lane===3?silver:lining;
   const shade=(u%1)**1.75;
   rgb[j]=c.r*shade;rgb[j+1]=c.g*shade;rgb[j+2]=c.b*shade
  }
  g.setIndex(new T.BufferAttribute(A.idx,1));
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('normal',new T.BufferAttribute(A.nrm,3));
  g.setAttribute('dye34',new T.BufferAttribute(A.dye34,1));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 if(item?.cloth36)for(const [slot,kind] of Object.entries(item.parts36))layer(slot,kind);
 else{layer('top',item?.cut||sku);if(wet)layer('bottom','leggings')}
 root.name='City N Surf / '+(item?.sku||sku);
 return root
}
