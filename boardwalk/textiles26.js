// Printed cloth has its own bind-space coordinates. Merch, fitting room,
// peer rigs and crowds call this same function, with no texture streaming.
const groups=['top','tank','outer','shorts','pants','skirts','dresses','head','back','shoes'];
// Additional ranges keep all previous shader IDs stable in peer/crowd buffers.
const series33={long:10,dressshirt:11,sweat:12,tee:13,outer:14};
export const code26=p=>32+(p.area26==='shore'?15:p.area26==='wetsuit'?16:series33[p.department33]??groups.indexOf(p.area26))*16+p.design;
export const textiles26=`
float edge26(float dist,float w){
 return 1.-smoothstep(-w,w,dist);
}
// Knit chart in rest metres. Sample front, back and side panels separately
// instead of shearing every motif with z or expanding it across the sleeve.
float stroke35(float d,float radius,float aa){
 return 1.-smoothstep(radius-aa,radius+aa,abs(d));
}
vec3 plaid35(vec3 base,vec2 p,float scale,float aa){
 vec2 v=abs(fract(p/scale+.5)-.5);
 float f=min(.15,aa/scale);
 vec2 bands=1.-smoothstep(vec2(.21-f),vec2(.21+f),v);
 vec3 pine=vec3(.082,.145,.151)+base*.12;
 vec3 rust=base*vec3(1.26,.83,.71);
 vec3 flannel=mix(rust,pine,.4*(bands.x+bands.y));
 float twill=.5+.5*cos((v.x-v.y)*127.);
 flannel=mix(flannel,pine,.33*abs(bands.x-bands.y)*twill*(1.-smoothstep(.001,.006,aa)));
 vec2 thread=abs(v-.26);
 float rim=stroke35(min(thread.x,thread.y),.018,f);
 float border=stroke35(min(v.x,v.y),.008,f);
 flannel=mix(flannel,vec3(.83,.62,.36),rim*.54);
 flannel=mix(flannel,vec3(.2,.33,.345),border*.75);
 return flannel;
}
vec3 grove35(vec3 base,vec2 q,float aa,float art){
 // Alternate scale, angle and offset for each independent botanical sprig.
 float scale=art==3.?.113:.153;
 vec2 t=q/scale;
 t.x+=.5*mod(floor(t.y),2.);
 vec2 cell=floor(t);
 float angle=dot(cell,vec2(2.16,3.813))+.33*art;
 float cs=cos(angle),sn=sin(angle);
 vec2 p=mat2(cs,sn,-sn,cs)*(fract(t)-.5);
 float f=clamp(aa/scale,.004,.154);
 float small=.5+.5*cos(angle*6.3);
 vec3 cream=vec3(.976,.928,.81);
 vec3 deep=base*.57;
 vec2 v=p-vec2(.15,.21);
 float stem=stroke35(v.y-.37*v.x,.009,f)*stroke35(v.x,.287,f);
 vec2 leaf=vec2(v.x,v.y-.38*v.x);
 float size=max(0.,.1-.108*pow(abs(leaf.x)*3.9,1.56));
 float frond=stroke35(leaf.y,size,f)*stroke35(leaf.x,.252,f);
 float vein=abs(fract(15.*leaf.x-13.*abs(leaf.y))-.5);
 vec3 fabric=mix(base,deep,.47*frond);
 fabric=mix(fabric,cream,.46*max(stem,frond*stroke35(vein,.145,10.*f)));
 v=(p+vec2(.074,-.042))*(.84+.39*small);
 float a=atan(v.y,v.x+.00001),r=length(v),w=cos(5.*a+3.2*r);
 float petal=1.-smoothstep(.176-f,.176+f,r-.102*sqrt(max(0.,w*.5+.5)));
 float split=.57+.29*exp(-abs(r-.19)*9.)+.105*cos(15.*a+5.*r);
 vec3 tint=art==7.?vec3(.95,.683,.642):cream;
 fabric=mix(fabric,tint,petal*split);
 float filament=stroke35(v.x-.38*v.y,.008,f)*stroke35(v.y+.084,.089,f);
 float disk=stroke35(r,.047,f);
 fabric=mix(fabric,deep,max(filament,disk)*.82);
 return mix(fabric,cream,stroke35(length(v+vec2(.063,.168)),.023,f));
}
float swell35(vec2 p,float aa){
 // Negative space between the lip and the face of a breaking wave.
 float under=stroke35(p.y+.009+.004*cos(93.*p.x),.0016,aa)*stroke35(p.x,.039,aa);
 float barrel=1.-smoothstep(.019-aa,.019+aa,length(p-vec2(-.002,-.005)));
 float curl=smoothstep(.015-aa,.015+aa,length(p-vec2(.005,-.007)));
 float face=1.-smoothstep(.002-aa,.002+aa,p.y+.55*abs(p.x+.011));
 return max(under,max(face,barrel*curl)*smoothstep(-.009-aa,-.009+aa,p.y));
}
vec3 surf35(vec3 color,vec3 q,float line,float art,vec3 ink){
 float x=abs(q.x),y=q.y,z=q.z;
 float aa=clamp(length(fwidth(q))*.47,.00036,.027);
 vec3 base=mix(ink,color,.62),shade=base*.52,cream=vec3(.97,.955,.893);
 float pale=step(.66,dot(ink,vec3(.3,.6,.1)));
 vec3 contrast=mix(cream,vec3(.114,.167,.195),pale);
 vec3 dull=mix(base,contrast,.39);
 float arm=smoothstep(.17,.212,x);
 float fore=smoothstep(.037,.069,z);
 float badge=fore*swell35(q.xy-vec2(.093,1.32),aa);
 float groove=stroke35(abs(fract(q.x/.017+.5)-.5),.104,aa/.017);
 float cuff=1.-smoothstep(1.029,1.042,y);

 vec3 dyed=base;
 // Prevent low-contrast stripes and texture ribs from aliasing on phones.
 float detail=1.-smoothstep(.002,.008,aa);
 vec2 uv=vec2(q.x,y);
 if(line==16.){
  // A one-piece surf suit with black neoprene impact panels, bonded
  // shoulder seams, contrasting calf taping and padded knees.
  float armhole=x-.144-.094*(y-1.3);
  float upper=smoothstep(1.137,1.153,y);
  float arch=y-1.332+.139*x;
  float shoulder=upper*smoothstep(-.002,.002,armhole);
  float back=1.-fore;
  float yoke=smoothstep(-.002,.002,arch)*fore;
  vec3 carbon=vec3(.059,.077,.094)+base*.081;
  float line1=abs(x-(.129-.044*sin((y-.585)*6.3)));
  float panel=stroke35(line1,.011,aa)*smoothstep(.59,.78,y)*(1.-smoothstep(1.27,1.29,y));
  float ridge=stroke35(arch,.004,aa)*fore+stroke35(armhole,.004,aa)*upper;
  float legs=smoothstep(.174,.35,y)*(1.-smoothstep(.55,.57,y));
  float knee=smoothstep(.005,.035,z)*stroke35(y-.513,.092,aa)*stroke35(x-.107,.068,aa);
  float calf35=stroke35(y-.333-.24*q.x,.019,aa)*legs;
  float ribs=stroke35(abs(fract((y+.17*x)/.024)-.5),.131,aa/.024);
  float accent=art==4.?1.:art==2.?.67:.39;
  dyed=mix(carbon,base,.49+.34*accent);
  dyed=mix(dyed,carbon,.46*(1.-upper));
  dyed=mix(dyed,carbon,clamp(max(yoke,shoulder)+cuff*arm+step(y,.215)+knee,0.,1.));
  dyed=mix(dyed,shade,knee*ribs*detail*.49);
  dyed=mix(dyed,base,panel*.72);
  dyed=mix(dyed,mix(cream,base,.39),min(1.,ridge+calf35)*.79);
  dyed=mix(dyed,carbon,back*stroke35(q.x,.011,aa)*smoothstep(1.02,1.048,y));
  return mix(dyed,cream,fore*swell35(q.xy-vec2(.075,1.254),aa));
 }
 if(line==15.&&art==1.||line==11.&&(art==9.||art==11.)){
  // The chest pockets are cut on the bias, with a horizontal flap.
  float pocket=stroke35(x-.095,.038,aa)*stroke35(y-1.284,.036,aa);
  float width=art==9.?.147:art==11.?.084:.131;
  vec2 diagonal=mat2(.707,.707,-.707,.707)*vec2(x-.095,y-1.286);
  vec3 check35=plaid35(base,uv,width,aa);
  if(line==15.&&pocket*fore>.001)check35=mix(check35,plaid35(base,diagonal,.098,aa),pocket*fore*.91);
  return mix(base,check35,.95);
 }
 if(line==15.&&art==3.||line==0.&&(art==1.||art==2.||art==7.||art==9.)){
  return mix(base,grove35(base,uv,aa,art),1.-smoothstep(.009,.025,aa));
 }
 if(line==15.&&art==2.){
  float wale=.47+.53*cos(2.*3.14159265*q.x/.009);
  return base*(1.-.205*wale*wale*detail);
 }
 if(line==11.){
  // Oxford, poplin and cotton lawn with occasional gingham/pinstriping.
  vec2 wa=abs(fract(uv/.034+.5)-.5);
  if(art==6.)dyed=mix(base,contrast,.18*(stroke35(wa.x,.228,aa/.034)+stroke35(wa.y,.228,aa/.034)));
  if(art==3.||art==10.||art==15.)dyed=mix(base,contrast,.49*stroke35(art==15.?min(wa.x,wa.y):wa.x,.04,min(.31,aa/.034)));
  if(art==5.||art==14.)dyed=mix(base,dull,.52*fore*stroke35(x,.076,aa)*smoothstep(1.19,1.23,y)*groove*detail);
  if(art==13.)dyed=mix(base,dull,stroke35(length(wa),.063,min(.28,aa/.034)));
  return dyed;
 }
 if((line==0.||line==1.||line==10.)&&art==5.){
  // A few entry-price checker designs only. Cuffs and plackets stay plain.
  vec2 board=fract(uv/.093)-.5;
  float cell=smoothstep(-aa,aa,board.x*board.y*.19);
  float mask=line==10.?arm:line==1.?stroke35(y-1.283,.046,aa):1.-arm;
  return mix(base,contrast,cell*mask*(1.-cuff)*.94);
 }
 if(line==10.){
  if(art==1.||art==2.||art==8.||art==10.)dyed=mix(base,shade,arm*.87);
  if(art==4.||art==6.||art==7.||art==12.){
   float width=art==12.?.074:.022;
   float stripe=stroke35(y-1.289,width,aa);
   float rail=stroke35(abs(y-1.289)-width-.014,.003,aa);
   dyed=mix(base,contrast,.66*stripe+.42*rail);
  }
  if(art==3.||art==11.||art==14.)dyed*=1.-groove*.14*detail;
  if(art==13.)dyed=mix(dyed,shade,fore*stroke35(x,.008,aa)*step(1.361,y));
  if(art==9.)dyed=mix(dyed,dull,fore*stroke35(x-.011,.016,aa)*step(1.396,y));
  return mix(dyed,contrast,badge*step(mod(art,3.),1.));
 }
 if(line==2.||line==12.||line==14.){
  if(line==14.&&art==2.)dyed=mix(base,contrast,arm*.85);
  if(line==12.&&(art==3.||art==5.||art==11.)||line==2.&&art==11.)dyed*=1.-groove*.113*detail;
  if(line==12.&&(art==1.||art==8.||art==12.)||line==2.&&art==8.){
   float band=stroke35(y-1.285,.028,aa)+stroke35(y-1.329,.006,aa);
   dyed=mix(base,dull,band*(1.-arm));
  }
  if(line==2.&&art==4.||line==14.&&art==1.||line==12.&&art==9.)dyed=mix(base,shade,smoothstep(1.357,1.369,y)*.72);
  return mix(dyed,contrast,badge*(mod(art,2.)<.5?.8:.2));
 }
 if(line==15.&&(art==4.||art==5.)){
  float seam=stroke35(y-1.365,.006,aa);
  return mix(base,shade,arm*(.32+.36*seam));
 }
 if(line==15.&&art==6.){
  vec2 e=q.xy-vec2(.093,1.318);
  float diamond=stroke35(abs(e.x)*.72+abs(e.y+.01)-.032,.0019,aa);
  float crest=max(swell35(e+vec2(0.,.009),aa),diamond*.79);
  return mix(base,cream,fore*crest);
 }
 if(line==13.&&(art==1.||art==2.||art==3.||art==10.)||line==0.&&art==13.){
  vec2 pt=(q.xy-vec2(0.,1.279));
  float small=swell35(pt*.366,.366*aa);
  float sun=stroke35(length(pt-vec2(.03,.028)),.028,aa);
  float frame=stroke35(length(pt)-.084,.002,aa);
  dyed=mix(base,contrast,fore*max(small,frame));
  return mix(dyed,vec3(.91,.584,.29),sun*fore);
 }
 if(line==1.||line==0.){
  if(art==8.||art==15.)dyed=mix(base,dull,stroke35(y-1.289,.041,aa));
  if(art==4.||art==10.)dyed=mix(dyed,shade,arm*.85);
  if(line==1.&&art==1.)dyed=mix(base,grove35(base,uv,aa,art),.64);
  if(line==1.&&art==11.)dyed*=1.-groove*.111*detail;
 }
 return mix(dyed,contrast,badge);
}
vec3 print26(vec3 color,vec3 q,float id,vec3 ink){
 float line=floor((id-32.)/16.),art=mod(id,16.);
 if(line<3.||line>=10.)return surf35(color,q,line,art,ink);
 bool hat=line==7.,bag=line==8.,shoe=line==9.,shorts=line==3.;
 bool skirt=line==5.,dress=line==6.;
 float luminance=dot(ink,vec3(.299,.587,.114));
 vec3 trim=luminance>.644?vec3(.042,.105,.209):vec3(1.,.974,.86);
 vec3 shadow=ink*.37+vec3(.035,.054,.128),foam=mix(ink,vec3(1.,1.,.905),.73);
 vec3 gold=vec3(1.,.759,.25),coral=vec3(1.,.327,.333);
 float x=abs(q.x),y=q.y,z=q.z;
 float scale=shoe?.055:hat?.072:bag?.11:line==1.?.127:dress?.22:.164;
 // Slightly skewed repeat, with a stagger in the row below.
 vec2 uv=vec2(q.x+.52*q.z,y+(shoe?.823:.0)*q.z)/scale;
 uv.x+=.113*uv.y;
 float aa=clamp(length(fwidth(uv))*.48,.008,.2);
 vec2 p=fract(vec2(uv.x+.5*mod(floor(uv.y),2.),uv.y))-.5;
 float r=length(p),t=atan(p.y,p.x+.0001),m=0.,o=0.;
 vec3 paint=trim,spot=gold;
 if(art==1.||art==7.){
  // Curled five-petal hibiscus, or an orchid spray with a third lobe.
  float a=t+(art==1.?.9:.18);
  float lobes=.5+.5*cos((art==1.?5.:3.)*a);
  vec2 leaf=p-vec2(-.235,.23);
  float d=length(vec2(leaf.x+leaf.y,(leaf.y-leaf.x)*.42));
  color=mix(color,shadow,edge26(d-.119,aa));
  m=edge26(r-(.116+.219*sqrt(lobes)),aa);
  if(art==7.)m=max(m,edge26(length(p-vec2(.246,-.264))-.055-.061*cos(5.*atan(p.y+.264,p.x-.246)),aa));
  paint=mix(art==1.?coral:vec3(1.,.4,.66),trim,smoothstep(.052,.197,r));
  o=edge26(r-.071,aa);
 }else if(art==2.||art==9.){
  // Palm fronds and split leaves.
  vec2 v=mat2(.89,-.456,.456,.89)*p;
  float k=abs(v.x),height=v.y-(art==2.?k*.47:-k*.55);
  float width=sqrt(clamp(1.-pow(abs(height*2.81),2.),0.,1.));
  float cut=abs(fract(height*7.+.5)-.5);
  m=edge26(max(k-(art==2.?.218:.316)*width,(cut-(art==2.?.32:.43))*.153),aa);
  m=max(m,edge26(max(k-.013,abs(v.y)-.402),aa));
  paint=art==2.?trim:mix(vec3(.43,.9,.61),trim,.43);
  o=m*edge26(abs(k-.069)-.012,aa)*step(.086,width);
  spot=shadow;
 }else if(art==3.||art==13.){
  // Solstice motif and striped sunset.
  float ball=edge26(r-.298,aa);
  m=ball;
  paint=mix(coral,gold,smoothstep(-.19,.19,p.y));
  if(art==3.){
   m=max(m,edge26(max(abs(sin(t*7.))*.167-.026,abs(r-.374)-.052),aa));
   o=edge26(abs(r-.254)-.014,aa);spot=trim;
  }else{
   o=m*edge26(abs(fract(p.y*10.+.5)-.5)*.10-.014,aa)*step(p.y,.04);
   spot=shadow;
  }
 }else if(art==4.||art==10.){
  vec2 v=art==4.?uv:uv*1.53;
  float w=v.y+.102*sin(v.x*4.1)+.039*sin(v.x*8.+1.1);
  float d=abs(fract(w)-.5);
  m=edge26(d-(art==4.?.106:.039),aa);
  o=edge26(abs(d-.194)-.016,aa);
  if(art==10.)m=max(m,edge26(abs(length(fract(v)-.53)-.292)-.022,aa));
  spot=foam;
 }else if(art==5.){
  vec2 v=fract(uv*1.6)-.5;
  m=smoothstep(-aa*.45,aa*.45,v.x*v.y);
  o=edge26(abs(v.y-.245)-.035,aa)*edge26(abs(v.x-.247)-.134,aa);
 }else if(art==6.){
  m=edge26(r-.305,aa);paint=gold;
  o=edge26(abs(r-.245)-.021,aa)+step(r,.24)*edge26(abs(sin(t*4.))*r-.012,aa);spot=foam;
  color=mix(color,shadow,edge26(length((p-vec2(.196,.26))*vec2(1.,2.))-.116,aa));
 }else if(art==8.){
  float d=abs(fract((uv.y-.88*uv.x)*1.35)-.5);
  m=edge26(d-.131,aa);o=edge26(abs(d-.246)-.037,aa);spot=coral;
 }else if(art==11.){
  float d=abs(p.x)+abs(p.y);
  m=edge26(abs(d-.318)-.064,aa);o=edge26(abs(d-.159)-.041,aa);spot=shadow;
 }else if(art==12.){
  float k=abs(atan(p.x,p.y+.262));
  m=edge26(max(k-.69,length(p-vec2(0.,-.262))-.511-.022*cos(k*22.)),aa);
  paint=mix(shadow,trim,smoothstep(.045,.24,abs(sin(k*10.))));
  o=edge26(length(p-vec2(.35,.363))-.062,aa);spot=foam;
 }else if(art==14.){
  m=edge26((sqrt(abs(p.x))+sqrt(abs(p.y))-.547)*.38,aa);
  o=edge26(length(p-vec2(.286,.221))-.036,aa);
 }else{
  float v=fract(uv.y*.97);
  m=edge26(abs(v-.38)-.14,aa);o=edge26(abs(v-.675)-.057,aa);spot=coral;
 }
 vec3 fabric=mix(ink,color,.24);
 if(shoe)fabric=mix(color,ink,.55);
 if(hat||bag)fabric=color;
 vec3 result=mix(fabric,paint,clamp(m,0.,1.)*.96);
 result=mix(result,spot,clamp(o,0.,1.));
 result=mix(result,fabric,smoothstep(.12,.2,aa)*.76);
 if(dress){
  result=mix(result,shadow,step(.04,z)*step(y,1.462)*edge26(x-.013,.002));
  result=mix(result,trim,edge26(abs(y-1.023)-.03,.004));
 }else if(shorts||line==4.||skirt){
  float cuff=shorts?.717:skirt?.591:.19;
  result=mix(result,trim,edge26(abs(y-cuff)-.009,.002));
  result=mix(result,shadow,edge26(abs(y-cuff-.016)-.003,.002));
 }else if(shoe){
  result=mix(result,foam,step(y,.025));
 }else if(hat||bag){
  float facing=hat?smoothstep(.15,.181,y):smoothstep(.164,.225,abs(z));
  result=mix(color,result,facing*.87);
 }
 return clamp(result,0.,1.);
}
`;
