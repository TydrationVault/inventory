const {sin,cos,PI,abs,min,max,pow}=Math,tau=2*PI,sides=[-1,1];
const wave=(v,e)=>Math.sign(v)*pow(abs(v),e);
export function outdoor37(p,kit){
 const {pipe,grid,badge,plate,dRing,buckle,binding,stroke,frame,night,dye,edge,tone,led,deep,lit,wall,shade,blend,spline,mix,mark,liner,black,nickel,gum}=kit;
 const variant=p.trail37,trim=lit?led:mark,web=blend(gum,night,.6,2),metal=p.price>4000?shade('#e7ba72',1):nickel;
 const N=wall?14:32,M=wall?4:8,accent=blend(dye,mark,.33),front=(x,y,z)=>(a,b,h)=>[a+x,b+y,h+z];
 const cap=(x,y,z,w,h,d,c,n=N)=>grid(wall?4:9,n,(t,u)=>[x+w*cos(t*PI-PI/2)*sin(tau*u),y-h*cos(t*PI),z+d*cos(t*PI-PI/2)*cos(tau*u)],c,false,true);
 const torus=(A,r,th,c)=>pipe(t=>A(r*cos(tau*t),r*sin(tau*t),0),th,c,N,M);
 const lathe=(rows,c,n=N,e=1,A=(x,y,z)=>[x,y,z])=>grid(rows.length-1,n,(t,u)=>{
  const [h,w,d=w,x=0,z=0]=rows[Math.round(t*(rows.length-1))];
  return A(x+w*wave(sin(u*tau),e),h,z+d*wave(cos(u*tau),e))
 },typeof c==='function'?(t,u)=>c(Math.round(t*(rows.length-1)),u):c,false,true);
 function carabiner(A,k=1){
  const F=(x,y,z)=>A(x*k,y*k,z*k);
  stroke(F,[[.026,.02,0],[.028,.039,0],[.018,.057,0],[-.008,.058,0],[-.026,.039,0],[-.026,.013,0],[-.014,-.029,0],[.008,-.038,0],[.023,-.027,0],[.026,-.016,0]],.0066*k,metal,wall?1:3);
  stroke(F,[[.026,.026,0],[.026,-.021,0]],.0048*k,black);
  stroke(F,[[.026,.012,0],[.026,-.012,0]],.0074*k,trim)
 }
 function lead(){
  const braid=variant==='braid',waist=variant==='waist',short=variant==='traffic',stretch=variant==='bungee',spool=variant==='retract';
  function clasp(x,y,z){
   const C=front(x,y,z);
   torus(C,.029,.008,metal);
   lathe([[-.067,.007],[-.061,.021],[-.036,.021],[-.028,.016],[-.025,0]],metal,wall?8:16,1,C);
   stroke(C,[[0,-.056,0],[.016,-.08,0],[.026,-.116,0],[.019,-.135,0],[-.01,-.14,0],[-.026,-.129,0],[-.028,-.112,0]],.009,metal,wall?1:3);
   stroke(C,[[-.028,-.116,0],[-.015,-.05,0]],.0065,nickel);
   plate((u,v,d)=>C(u-.023,v-.071,d),.011,.008,0,.021,web,.005)
  }
  if(spool){
   // Finger aperture, overmolded grip, thumb lock and visible spool hub.
   const A=front(-.021,.049,0);
   for(const s of sides){
    const circ=(t,r,d)=>A(r*cos(t*tau),r*sin(t*tau),d*s);
    grid(N,5,(t,u)=>circ(t,.215-.05*u*u,.092*sin(u*PI/2)),(t,u)=>u<.2?web:dye,true);
    grid(N,5,(t,u)=>circ(t,.165*(1-u),.092+.018*u),deep,true);
    pipe(t=>circ(t,.155,.094),.006,trim,N,M);
    pipe(t=>circ(t,.112,.099),.007,web,N,M);
    badge((x,y,h)=>A(x,y,s*(.119+h)),1.16)
   }
   const grip=spline([[-.071,.187,0],[-.254,.233,0],[-.342,.137,0],[-.35,-.052,0],[-.305,-.137,0],[-.148,-.124,0]]);
   pipe(grip,.046,web,N,wall?6:13);
   pipe(t=>{const [x,y,z]=grip(t);return [x,y,z+.045]},.007,trim,N,M);
   plate(front(-.145,.25,0),.053,.028,0,.104,web);
   plate(front(-.145,.274,0),.042,.017,0,.067,trim);
   stroke(front(0,0,0),[[.17,.083,0],[.224,.083,0]],.031,web);
   stroke(front(0,0,0),[[.216,.083,0],[.284,.061,0],[.309,.018,0],[.313,-.038,0]],.012,deep,4);
   clasp(.313,-.064,0);return
  }
  // Spiral of continuous webbing with a padded oval wrist loop. Front coil
  // and handle sit at different depths so both apertures remain clear.
  const rx=short?.124:waist?.221:.18,ry=short?.126:waist?.127:.169,Y=short?-.068:-.046;
  const coil=(t,u=0,h=0)=>{
   const a=(-.064+t*(short?1.273:2.273))*tau,r=.051*(1-t);
   return [(rx+r*.73+u)*cos(a),Y+(ry+r*.6+u)*sin(a),.084*t-.057+h]
  };
  if(braid||stretch){
   pipe(t=>coil(t),.021,deep,wall?47:108,M);
   for(let i=0;i<(stretch?2:3);i++){
    const line=t=>{const a=t*tau*(stretch?36:17)+i*tau/(stretch?2:3);return coil(t,.017*cos(a),.017*sin(a))};
    pipe(line,stretch?.008:.012,i===0?tone:i===1?trim:accent,wall?72:stretch?226:132,wall?4:6)
   }
  }else{
   const belt=(t,w,h)=>coil(t,w*(waist?.039:.024),h);
   binding(belt,wall?35:90,lit?led:deep,.014,night,tone);
   for(const s of sides)pipe(t=>belt(t,s*.71,.002),.0025,trim,wall?41:96,5)
  }
  // Overlock the strap at the exit and wrap the display keeper.
  const foot=coil(0),end=front(foot[0],foot[1],foot[2]);
  stroke(end,[[0,0,0],[-.011,-.024,.021],[-.031,-.043,.062]],.018,tone,3);
  clasp(foot[0]-.031,foot[1]-.066,foot[2]+.062);
  const top=coil(1),W=waist?.136:short?.114:.096;
  const hand=(t,u,h)=>[top[0]-.02+(.136+u)*cos(t*tau),top[1]+W+(W+u)*sin(t*tau),top[2]+.019+h-.017*cos(t*tau)];
  binding((t,w,h)=>hand(t,.023*w,h),wall?15:38,deep,.024,gum,dye);
  for(const s of sides)pipe(t=>hand(t,s*.013,.002),.0028,s===1?trim:edge,N,5);
  const base=front(top[0]-.021,top[1]-.007,top[2]+.035);
  plate(base,.042,.018,0,.036,web);frame(base,.036,.019,.017,.005,metal);
  const keeper=front(-.041,Y-ry,.027);
  plate(keeper,.045,.057,0,.021,web);badge((x,y,z)=>keeper(x,y,z+.01),.72);
  if(waist)buckle((u,v,d)=>[-.21+v+.75*u,.014+u-.72*v,.015+d],.873,web);
  else if(!wall)for(const i of [-1,1])stroke(keeper,[[i*.029,.042,.012],[i*.029,-.042,.012]],.002,accent)
 }
 const i=p.variant37||0;
 function boots(){
  for(const s of sides){
   const F=(x,y,z)=>[.164*s+x+.073*z*s,y,z];
   const h=.325+i*.02;
   const sole=[[0,0],[0,.115,.153,0,.041],[.012,.129,.169,0,.045],[.036,.129,.172,0,.044],[.057,.126,.171,0,.043],[.059,.118,.165,0,.042]];
   lathe(sole,j=>j===5?trim:black,N,.75,F);
   const toe=[[.051,.123,.168,0,.042],[.072,.125,.165,0,.044],[.099,.122,.154,0,.036],[.131,.113,.128,0,.019],[.17,.111,.101],[.22,.105,.097],[h-.04,.109,.101],[h-.03,.118,.115],[h,.116,.115],[h+.007,.108,.108],[h,.092,.092],[.18,.09,.081],[.156,0]];
   lathe(toe,j=>j>9?black:j>6?deep:j<2?web:dye,N,.83,F);
   const rim=(y,w,r,c)=>pipe(t=>F(w*sin(tau*t),y,w*cos(tau*t)),r,c,N,M);
   rim(h,.109,.006,trim);
   const strap=(t,w,d)=>F((.117+d)*sin(t*tau),.225+w*.03,(.109+d)*cos(t*tau));
   binding(strap,N,trim,.009,web,deep);
   if(i>1)rim(h-.062,.115,.011,web);
   if(i===0&&!wall)for(let a=-2;a<=2;a++)for(let j=0;j<3;j++){
    const t=a*.246+j*.06;
    cap(...F(.115*sin(t),.132+.017*j,.141*cos(t)-j*.015),.005,.005,.004,deep,6)
   }
   if(i>=2)for(const side of sides){
    const base=(t,h)=>F(side*(.105-.038*t),.119+.076*t,.076+.021*t+h);
    pipe(t=>base(t,0),.009,web,8,5);
    pipe(t=>base(t,.006),.003,trim,8,5)
   }
   badge((x,y,z)=>F(x,.221+y,z+.11),.91);
   if(!wall)for(let j=0;j<4;j++)plate((x,y,z)=>F(x,z,.123-.058*j+y),.097,.016,-.006,.018,gum,.008);
   for(const side of sides){
    const toeCurve=t=>F(side*.116*sin(t*1.6),.094+.031*t,.182*cos(t*1.6)+.014);
    pipe(toeCurve,.008,trim,12,M);
    for(let j=0;j<5;j++)plate((x,y,z)=>F(side*.122+z,.036+y,.133-.048*j+x),.016,.024,-.004,.022,web)
   }
  }
 }
 function bed(tent){
  const w=tent?.53:.558,d=tent?.426:.382,H=tent?.07:.094;
  const footprint=(t,h,a=0)=>[(w+a)*wave(sin(t*tau),.24),h,(d+a)*wave(cos(t*tau),.24)];
  lathe([[0,0],[0,w-.02,d-.02],[.018,w,d],[H*.73,w,d],[H-.005,w-.017,d-.016],[H,w-.04,d-.04],[H,0]],j=>j<3?web:j>4&&tent?accent:tone,N,.24);
  for(const e of [.013,H-.018])pipe(t=>footprint(t,e,-.003),.008,lit?led:deep,N,M);
  const count=tent?7:7+i;
  for(let j=0;j<count;j++){
   const ww=(w-.025)/count;
   if(!wall||!tent)cap((2*j-count+1)*ww,H-.016,0,ww*1.15,.029,d-.027,tent?accent:i===1&&j%2?edge:dye,wall?9:18)
  }
  if(!tent){
   // Integrated travel pillow, folded carrying tapes and side loops.
   lathe([[-d+.05,0],[-d+.056,.07,.063],[-d+.11,.111,.099],[d-.11,.111,.099],[d-.056,.07,.063],[d-.05,0]],deep,N,.79,(x,y,z)=>[-.443+x,.15+z,y]);
   for(const sign of sides){
    pipe(t=>[-.443+.11*cos(t*tau),.15+.101*sin(t*tau),sign*.179],.013,web,N,M);
    buckle((x,y,z)=>[-.443+x,.249+z,sign*.179+y],.49,night);
    stroke(front(0,0,0),[[.461,.06,sign*.23],[.564,.055,sign*.23],[.614,.058,sign*.173],[.569,.06,sign*.116],[.457,.06,sign*.116]],.012,web,2)
   }
   badge(front(.161,.049,d+.003),1.22);
   if(i>=2)for(const sign of sides)pipe(t=>[.052+.421*cos(t*PI),.085,(d-.05)*sign+.017*sin(t*PI)],.035,deep,N,M);
   return
  }
  // Freestanding arched fly with bound entrance, rear wall and twin poles.
  const canopy=(u,t,r=0)=>{
   const a=PI*u,hem=1-.212*sin(PI*t)*(i===0?1:.43),rise=.755+.04*i;
   return [(.514+r)*wave(cos(a),.79),.031+(rise+r)*sin(a)*(.946+.054*sin(t*PI)),(.421+r)*hem*(1-2*t)+.046*(1-t)*sin(a)]
  };
  grid(N,wall?6:18,(u,t)=>canopy(u,t),(u,t)=>t>.841||u<.148||u>.861?deep:i===2&&u>.68?accent:dye);
  grid(N,3,(u,t)=>{const [x,y,z]=canopy(u,1);return [x*t,.03+(y-.03)*t,z]},deep);
  for(const k of [0,1])pipe(t=>canopy(t,k,.006),.015,lit?led:web,N,M);
  for(const s of sides){
   const q=s<0?.68:.32;
   grid(wall?6:11,3,(t,u)=>{const [x,y,z]=canopy(q+(s<0?.31:-.31)*t,0);return [x-(1-t)*u*s*.19,y-(1-t)*.165*u,z]},edge);
   pipe(t=>canopy(s<0?.99-.842*t:.01+.842*t,t,.011),.009,lit?led:trim,N,M);
   pipe(t=>canopy(q,t,.007),.006,accent,wall?6:18,M);
   for(const f of sides){
    const v=front(.501*s,.054,.383*f);
    stroke(v,[[0,0,0],[.063*s,-.031,0],[.049*s,-.042,.042*f],[0,0,.024*f]],.012,web,2);
    cap(.56*s,.025,.398*f,.017,.028,.017,metal,10)
   }
  }
  pipe(t=>canopy(t,.046,.009),.008,trim,N,M);
  if(i>0)grid(N,3,(u,t)=>{const [x,y,z]=canopy(u,.061);return [x,y-.089*t*sin(PI*u),z+.019*t]},edge);
  if(i>1){
   const crest=canopy(.5,.5)[1];
   stroke(front(0,crest,0),[[-.114,-.031,.036],[-.087,.085,.036],[.081,.085,.036],[.114,-.031,.036]],.018,web,5)
  }
 }
 function travel(){
  if(variant==='bowl'){
   const stack=[[-.114,0],[-.114,.157],[-.105,.173],[-.089,.174],[-.077,.154],[-.047,.198],[-.026,.184],[-.006,.217],[.01,.204],[.031,.236],[.056,.253],[.077,.244],[.078,.213],[.062,.208],[.031,.204],[-.032,.164],[-.074,.142],[-.071,0]];
   lathe(stack,j=>j<3?web:j>9&&j<=13?trim:j>13?deep:j%2?edge:tone,N*2);
   pipe(t=>[.23*sin(t*tau),.079,.23*cos(t*tau)],.009,web,N*2,M);
   torus((x,y,z)=>[x+.263,.061+z,y],.041,.016,deep);
   carabiner((x,y,z)=>[.314+y,.061+z+.78*x,.64*x],1.53)
  }else if(variant==='bumper'){
   const bands=[[-.241,0],[-.231,.043],[-.215,.073],[-.181,.079],[-.158,.076],[-.14,.073],[-.121,.073],[.121,.073],[.14,.073],[.158,.076],[.181,.079],[.215,.073],[.231,.043],[.241,0]];
   lathe(bands,j=>j<3||j>10?deep:j===4||j===9?trim:tone,N,1,(x,y,z)=>[y-.102,x,z]);
   for(let j=-3;j<=3;j++)pipe(t=>[j*.033-.102,.073*cos(t*tau),.073*sin(t*tau)],.004,edge,N,M);
   const loop=spline([[.129,0,0],[.191,0,0],[.266,.047,0],[.334,.027,0],[.34,-.024,0],[.28,-.051,0],[.188,0,0]]);
   for(const side of sides)pipe(t=>{const [x,y,z]=loop(t);return [x,y+.006*side*cos(59*t),z+.006*side*sin(59*t)]},.009,side===1?tone:trim,N*2,M);
   cap(.184,0,0,.033,.026,.025,web,12)
  }else{
   const treat=variant==='treat',H=treat?.194:.142;
   lathe([[-H,0],[-H+.007,.105],[-H+.026,.145],[-H+.052,.156],[H-.032,.146],[H-.021,.149],[H-.011,.141],[H,.093],[H,0]],j=>j<3||j>6?web:j===5?trim:tone,N,.82);
   for(const s of sides)pipe(t=>[.152*wave(sin(t*tau),.82),s*(H-.047),.152*wave(cos(t*tau),.82)],.007,deep,N,M);
   const loop=front(.028,H+.088,.008);carabiner(loop,2);
   plate(front(0,H+.005,0),.043,.029,0,.058,web);
   if(treat){
    plate(front(0,-.024,.142),.099,.087,0,.035,deep);badge(front(0,-.017,.161),1.2);
    frame(front(0,-.024,.163),.097,.082,0,.007,trim)
   }else{
    torus(front(0,-.007,.151),.061,.013,web);
    cap(0,-.007,.143,.063,.061,.009,black);
    grid(8,12,(t,u)=>[(u-.5)*(.032+t*.103),-.008-.126*t+.007*sin(u*13+t*4),.146+.076*t+.027*cos(u*13)*t],trim)
   }
  }
 }
 if(p.slot==='leash')lead();
 else if(variant==='boot')boots();
 else if(variant==='tent'||variant==='roll')bed(variant==='tent');
 else travel()
}
