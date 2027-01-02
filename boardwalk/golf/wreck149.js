import {group,surface,sweep,contour,V,tau,PI,sin,cos,rng} from './craft.js'

// Frame stations run from the stem to the fractured transom. The sheer,
// tumblehome and rake are shared by the planking, ports, wales and rail.
export function wreck(p,tile){
 const ship=group(p,-2.16,.45,-8.03),rand=rng(1629),wood=tile('wood')
 ship.name='Galleon wreck'
 ship.rotation.set(.235,-.045,.12)
 const tar='#291c18',oak='#543629',cork='#91654a',pitch='#38251c',hemp='#b99a70',
       bronze='#af7941:metal',iron='#403c38:metal',deep='#141614',verdigris='#46605b:metal'
 const tones=['#613d2b','#76503b','#6b4838','#835b41','#855c42','#573827']
 const len=5.14,deck=t=>2.32+.98*Math.max(-t,0)**3+.51*Math.max(t,0)**3
 const half=(s,h=1)=>.03+(1.88-1.68*Math.max(-s,0)**2.85-.58*Math.max(s,0)**3)*
    (.048+.95*Math.max(0,sin(Math.min(1,h)*2.15))**.52)
 function hull(d,s,h,off=0,up=0){
  const b=Math.max(-s,0),a=Math.max(s,0)
  return [d*(half(s,h)+off),deck(s)+2.32*(h-1)+up,
    len*s+(1-h)*(1.55*b**4-.58*a**3)]
 }
 function stroke(c,pts,r=.021,n=6,k=5){sweep(ship,c,pts,r,n,k)}
 function strand(a,b,sag=.08,r=.019,c=tar){
  stroke(c,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2],b],r,sag>.18?7:4,4)
 }
 // Split, tapered lengths of timber. Grain runs parallel to the axis.
 function spar(a,b,r,R,c=wood,split=0,n=9){
  const axis=V(...b).sub(V(...a)).normalize(),e=V(0,0,1)
  if(Math.abs(axis.z)>.9)e.set(0,1,0)
  e.cross(axis).normalize()
  const f=axis.clone().cross(e),chips=Array.from({length:n},(_,i)=>split*(rand()-.48)*(i%2?1:.4))
  const rings=split||n>=12?[[0,0],[0,.94],[.045,1],[.79,1],[1,.94],[1,0]]:[[0,0],[0,1],[1,1],[1,0]]
  const length=V(...b).distanceTo(V(...a))
  surface(ship,c,rings.length-1,n,(u,v,i,j)=>{
   const [h,k]=rings[i],w=k*(r+(R-r)*h)
   const out=V(...a).lerp(V(...b),h).addScaledVector(e,w*cos(v*tau)).addScaledVector(f,w*sin(v*tau))
   if(i===rings.length-2)out.addScaledVector(axis,chips[j%n])
   return [...out.toArray(),h*length*.41,v*r*2]
  })
 }
 function lintel(d,s,t,h,up,r,c){
  stroke(c,Array.from({length:8},(_,j)=>hull(d,s+(t-s)*j/7,h,.012,up)),r,Math.ceil(14*(t-s))+1,7)
 }
 const nd=13
 for(const d of [-1,1]){
  for(let i=0;i<nd;i++){
   const stop=.945+.097*rand()-(i>8?.11*rand():0),breaks=Array.from({length:7},()=>rand()*.049)
   const wale=i===5||i===10||i===12,offset=wale?.061:.014+rand()*.011
   const c=wale?pitch:i===0?tar:[tones[1],tones[i%6],wood,tones[3],oak,wood,tones[(i+2)%6]][i%7]
   // Each strake has a return, a catching edge and a torn, uneven end.
   const rim=[[.005,-.048],[.027,offset*.81],[.105,offset],[.89,offset],[.98,offset*.71],[1,-.06]]
   surface(ship,c,26,rim.length-1,(u,v,k,j)=>{
    let [t,x]=rim[j],h=(i+t)/nd,s=-1+u*(1+stop)+(k===26?breaks[j]:0)
    return [...hull(d,s,h,x),s*2.1,h*1.42+i*.17]
   })
   surface(ship,cork,5,1,(u,v,j)=>{
    let [t,x]=rim[j]
    return hull(d,stop+breaks[j],(i+t)/nd,v?-.08:x)
   })
   // Fissures running along the grain and patinated fastenings.
   for(let k=0;k<5;k++){
    const s=rand()*1.56-.84,t=.018+rand()*.12,h=(i+.24+rand()*.45)/nd
    surface(ship,k%3?pitch:cork,4,1,(u,v,j)=>hull(d,s+u*t,h+sin(u*12+k)*.0016+v*.006*sin(PI*u),offset+.008))
   }
   if(wale)for(let j=0;j<13;j++){
    const s=-.948+j*.138
    surface(ship,i===12?bronze:iron,6,1,(u,v)=>hull(d,s+v*.005*cos(u*tau),(i+.52+v*.141*sin(u*tau))/nd,offset+.018-v*.024))
   }
   if(i<4)surface(ship,i<2?'#3b3528':'#4b432c',24,1,(u,v)=>{
    const s=-.78+1.65*u
    return hull(d,s,(i+.055+v*(.16+.09*sin(s*48+i)+.057*cos(72*s)))/nd,offset+.009)
   })
  }
  // Interior lining below the exposed, broken deck and framing at the stern.
  surface(ship,tar,24,10,(u,v)=>hull(d,-1+u*1.935,v,-.031))
  for(let i=5;i<9;i++){
   const s=.39+i*.072,H=i<6?.99:1+rand()*.2
   stroke(i%2?oak:pitch,Array.from({length:9},(_,j)=>hull(d,s,H*j/8,-.095)),.095,10,6)
  }
  for(let j of [6,10,13])lintel(d,-1,.92,j/nd,.007,j===13?.064:.027,j===10?tar:cork)
  // Strakes folded away from the last intact frame at the impact site.
  for(let j=0;j<5;j++){
   const h=.195+.149*j,bend=.25+rand()*.2,fall=rand()*.55-.29,end=.992+rand()*.069
   const grain=[0,.016,.008,.025,.071,.022,.047,.055,.021,0]
   surface(ship,j%2?tones[1]:wood,6,9,(u,v,i,k)=>{
    const s=.806+u*(end-.806)+(i===6?grain[k]:0),top=k<5?k/4:1-(k-5)/4,
          [x,y,z]=hull(d,s,h+.067*top,-.031+bend*u**1.6+(k<5?.056:0))
    return [x,y+u*u*fall,z,s*3,top*.12]
   })
  }
  // Bulwarks and topside rails. The lee rail has torn out of its sockets.
  for(let [s,t] of [[-1,-.51],[-.53,d===-1?.14:.41],[.6,.88]]){
   const h=s===-.53?.39:.59,n=Math.ceil((t-s)*len/.39)
   for(let j=0;j<=n;j++){
    const q=s+(t-s)*j/n
    spar(hull(d,q,1),hull(d,q,1,-.015,h+.025),.05,.042,j%2?oak:wood,0,6)
   }
   lintel(d,s,t,1,h,.063,pitch)
   lintel(d,s,t,1,h+.053,.026,cork)
   lintel(d,s,t,1,.19,.037,oak)
  }
  // Curved head rails sweeping up to the knee of the beakhead.
  for(let k=0;k<3;k++){
   const pts=[hull(d,-.68,.74+k*.126,.055),hull(d,-.87,.73+k*.124,.06),
    [d*.47,2.96+k*.266,-5.35],[d*.14,4.02+k*.068,-6.41]]
   stroke(k===2?cork:pitch,pts,k===2?.066:.049,14,7)
  }
  for(let j=0;j<5;j++){
   const t=j/5
   spar([d*(.5-t*.34),2.96+t*.97,-5.31-t*1.04],[d*(.5-t*.34),3.53+t*.57,-5.31-t*1.04],.038,.032,bronze,0,6)
  }
  // Cast surrounds and oak sills follow the hull, including the arched
  // leaded windows in the surviving section of the quarter gallery.
  for(const s of [-.607,-.341,-.066,.208,.541,.643,.745]){
   const glass=s>.5,w=glass?.038:.045,H=glass?.202:.139
   const face=(u,v,x)=>hull(d,s+w*(u*2-1),.56+H*v+(glass?.057*v*sin(PI*u):0),x)
   surface(ship,glass?'#1e3336':deep,8,3,(u,v)=>face(u,v,.043))
   for(const t of [0,1]){
    stroke(t?bronze:oak,Array.from({length:7},(_,i)=>face(i/6,t,.061)),t?.031:.05,7,5)
    stroke(oak,[face(t,0,.069),face(t,.5,.069),face(t,1,.069)],.035,3,5)
   }
   if(glass){
    for(let u of [.32,.66])stroke(bronze,[face(u,0,.05),face(u,.5,.05),face(u,1,.05)],.012,3,4)
    stroke(bronze,[face(0,.69,.056),face(.5,.69,.056),face(1,.69,.056)],.015,4,4)
   }else{
    // Recessed iron rim around the bore.
    const c=face(.5,.49,.077)
    let port=contour(ship,iron,...c,[[-.034,.111],[.048,.098],[.069,.114],[.091,.097],[.089,.065],[.002,.061]],10)
    port.rotation.z=-PI*d/2
   }
  }
 }
 // Curled stem, hood ends, and joined keel.
 surface(ship,pitch,14,4,(u,v,i,j)=>{
  const [x,y,z]=hull(-1,-1,u)
  return [x*(1-v*2),y,z-.08*sin(v*PI)]
 })
 stroke(oak,[[0,.33,4.48],[0,0,.15],[0,.12,-2.38],[0,1,-3.61],[0,2.49,-4.55],[0,3.12,-5.27],[0,3.98,-6.42]],.139,30,9)
 stroke(bronze,[[0,3.66,-6.25],[0,3.92,-6.55],[0,4.17,-6.46],[0,4.11,-6.31],[0,4,-6.43]],.06,16,7)
 // Deck crown, with mouldering gaps, splinters and sawn waterways.
 surface(ship,pitch,24,5,(u,v)=>{let s=-1+1.795*u;return [(v*2-1)*half(s),deck(s)-.046,len*s]})
 for(let i=0;i<20;i++){
  const k=i/10-1,end=.774+rand()*.2
  surface(ship,i%3===0?'#936d51':wood,24,4,(u,v,m,j)=>{
   const s=-1+(end+1)*u+(m===24?rand()*.076:0),x=k+v*.097
   return [x*half(s),deck(s)-.034*(j===0||j===4)+.036*(1-x*x),s*len,s*2.66,x*.8]
  })
 }
 // Weathered grating and split coaming over the fore hatch.
 const bed=(x,z,h)=>[x,deck(z/len)+h,z]
 surface(ship,deep,4,2,(u,v)=>bed((v-.5)*1.34,-2.15+u*1.18,.056))
 for(let i=-5;i<=5;i++){
  const edge=Math.abs(i)===5,x=i*.131,z=-1.56+i*.116,r=edge?.066:.023
  stroke(edge?pitch:tones[(5+i)%6],[bed(x,-2.15,.09),bed(x,-1.56,.09),bed(x,-.97,.09)],r,3,5)
  if(i!==2)stroke(edge?pitch:oak,[bed(-.66,z,.102),bed(.66,z,.102)],r,1,6)
 }
 // Rider knees secure the forward bulwarks and prevent the rail from spreading.
 for(let d of [-1,1])for(let s of [-.73,-.62,.74]){
  stroke(oak,[hull(d,s,1,-.37),hull(d,s,1,-.13,.129),hull(d,s,1,-.048,.496)],.067,5,5)
 }
 // Tapered spars, iron partners and gammoning bands.
 function bound(a,b,r,R,c,split,bands){
  spar(a,b,r,R,c,split,12)
  for(const t of bands){
   const at=k=>V(...a).lerp(V(...b),k).toArray(),rad=r+(R-r)*t+.014
   spar(at(t-.007),at(t+.007),rad,rad,t<.82?iron:bronze,0,10)
  }
 }
 const beak=[0,4.81,-7.58],trunk=[0,2.27,-.13],cap=[.08,8.38,.96],fore=[0,5.78,-3.06]
 bound([0,2.69,-3.53],beak,.153,.069,oak,.12,[.19,.47,.68,.7,.92])
 bound(trunk,cap,.208,.109,wood,.7,[.045,.11,.34,.57,.74,.86,.88,.96])
 bound([0,2.43,-2.83],fore,.163,.107,oak,.56,[.07,.25,.29,.84,.91])
 bound([0,2.39,2.63],[.45,4.93,4.13],.147,.106,wood,.73,[.08,.31,.63,.66])
 const yardarm=[-2.28,6.75,-1.12],yardend=[2.24,7.38,2.21]
 bound(yardarm,yardend,.071,.107,oak,.59,[.08,.48,.52,.91])
 bound([-1.37,5.31,-4.08],[1.96,5.06,-1.73],.078,.084,wood,.22,[.09,.35,.44,.87])
 // Tattered fragments of salt-stained canvas, with a roped bolt edge.
 for(const [left,right,drop] of [[.046,.19,.29],[.23,.58,.66],[.68,.94,1.12]]){
  const rips=Array.from({length:19},()=>rand()*.28)
  surface(ship,'#b19976',18,6,(u,v,i)=>{
   const t=left+(right-left)*u,h=drop*v*(.44+.53*u+rips[i]*v)
   return [-1.37+3.33*t-.16*h+.04*sin(u*18),5.31-.25*t-h,-4.08+2.35*t-.22*sin(v*PI)+.11*h+.069*cos(u*21)]
  })
 }
 strand(beak,fore,.15,.025)
 strand(beak,cap,.33,.016,hemp)
 strand(fore,cap,.14,.025)
 strand(yardarm,cap,.05)
 strand(yardend,cap,.06)
 strand(yardarm,hull(-1,-.48,1),.46,.021,hemp)
 strand(yardend,hull(1,.68,1),.32)
 strand([0,5.3,-3],[-1.37,5.31,-4.08],.55,.022,hemp)
 strand([.418,4.75,4.02],[.075,7.16,.76],.61,.028,pitch)
 stroke(hemp,[[.418,4.75,4.02],[.31,3.64,3.01],[.78,2.64,2.1],[1.44,2.55,1.86],[1.94,1.45,1.34]],.024,12)
 // Standing rigging, deadeyes and ratlines, sagged from age and impact.
 for(const d of [-1,1]){
  strand(beak,hull(d,-.71,.9),.14)
  strand(cap,hull(d,.85,1),.2,.023)
  for(const [s,end,spread] of [[.063,[.064,7.43,.79],.174],[-.52,[0,5.29,-3],.089]]){
   const foot=t=>hull(d,s+spread*(t*2-1),.87,.124),n=s<0?3:5
   stroke(pitch,Array.from({length:7},(_,i)=>hull(d,s+spread*(i/3-1),.87,.064)),.088,9,6)
   for(let i=0;i<n;i++){
    const a=foot(i/(n-1))
    stroke(tar,[a,end],.021,1,5)
    spar(a,V(...a).lerp(V(...end),.044).toArray(),.077,.058,pitch,0,7)
   }
   const count=s<0?9:18
   for(let i=0;i<count;i++){
    if(d===-1&&i===4)continue
    const knot=t=>V(...foot(t)).lerp(V(...end),.12+.7*i/count).toArray()
    stroke(i%3?oak:hemp,[knot(0),knot(1)],.013,1,4)
   }
  }
 }
 // The fighting top rests on the trestletrees immediately under the yard.
 contour(ship,pitch,.057,6.55,.616,[[-.45,.159],[-.18,.397],[-.035,.61],[.043,.62],[.043,.126]],15)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  spar([.057+.58*cos(a),6.55,.616+.58*sin(a)],[.057+.625*cos(a),6.94,.616+.625*sin(a)],.026,.031,oak,0,6)
 }
 contour(ship,cork,.057,6.95,.616,[[-.05,.596],[-.045,.653],[.03,.65],[.04,.6],[-.05,.596]],16)
 // Fallen spars across the aft deck and rope coiled at the main partners.
 bound([-1.69,2.73,2.12],[1.41,2.46,-2.08],.086,.128,oak,.53,[.27,.53,.65])
 bound([1.45,2.68,3.2],[-1.46,2.48,.8],.093,.065,wood,.66,[.73,.77])
 for(let i=0;i<3;i++){
  const r=.24+i*.046
  stroke(hemp,Array.from({length:15},(_,j)=>[.52+r*cos(j*tau/14),2.39+.02*sin(j*4),.41+r*sin(j*tau/14)]),.031,17,5)
 }
 // Damaged helm, still attached to the tilted steering drum.
 const helm=group(ship,.04,3.04,2.01)
 helm.rotation.set(-.18,-.22,.27)
 const spindle=(c,steps)=>{const m=contour(helm,c,0,0,0,steps,18);m.rotation.x=PI/2}
 spindle(oak,[[-.18,.098],[-.104,.095],[-.061,.127],[.04,.13],[.075,.091],[.076,0]])
 spindle(bronze,[[.06,.101],[.071,.102],[.079,.085]])
 spindle(oak,[[-.04,.352],[-.036,.426],[.018,.424],[.036,.358],[-.04,.352]])
 spindle(bronze,[[.024,.414],[.038,.407],[.037,.386]])
 for(let j=0;j<8;j++){
  const m=contour(helm,j===3?cork:oak,0,0,0,[[.092,.035],[.261,.019],[.406,.036],[j===3?.413:.56,.024],[j===3?.432:.59,0]],6)
  m.rotation.z=tau*j/8
 }
 spar([-.06,2.3,1.86],[.08,3.12,1.88],.138,.104,pitch)
 // Loose standing end draped over the broken lee rail.
 for(let j=0;j<3;j++){
  const z=.5+j*.052
  stroke(hemp,[[-1.35,2.41,z],[-1.58,2.81,z+.1],[-1.99,2.5,z+.16],[-2.04,1.63-j*.092,z+.088],[-2.01,1.39-j*.063,z-.06],[-2.02,2.26,z-.19],[-1.74,2.78,z-.14],[-1.41,2.35,z-.12]],.025,18,5)
 }
 // Stream anchor: forged flukes and a wooden stock hanging off the port cathead.
 const a=[-1.55,2.88,-3.4],b=[-1.82,1.27,-2.63]
 spar([-.64,2.63,-3.16],a,.102,.082,oak)
 stroke(iron,[a,b],.068,2,8)
 spar([-1.75,2.27,-3.91],[-1.67,2.78,-2.58],.081,.054,pitch)
 for(const d of [-1,1]){
  const [x,y,z]=b
  stroke(iron,[b,[x,y+.15*d,z+.31*d],[x,y+.32*d+.14,z+.54*d-.05],[x,y+.41*d+.29,z+.58*d-.14]],.066,6,7)
  surface(ship,verdigris,5,4,(u,v)=>[x+.069*sin(v*PI)*(1-u),y+.41*d+.18+u*.36+d*(v-.5)*.14*(1-u),z+.58*d-.08-.3*u+(v-.5)*.34*(1-u)])
 }
 stroke(hemp,[a,[-1.91,2.49,-3.44],[-1.80,1.88,-3.03],[-1.75,1.85,-2.98],[-1.69,1.87,-2.88]],.033,9,5)
}
