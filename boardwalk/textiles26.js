// Printed cloth has its own bind-space coordinates. Merch, fitting room,
// peer rigs and crowds call this same function, with no texture streaming.
const groups=['top','tank','outer','shorts','pants','skirts','dresses','head','back','shoes'];
export const code26=p=>32+groups.indexOf(p.area26)*16+p.design;
export const textiles26=`
float edge26(float dist,float w){
 return 1.-smoothstep(-w,w,dist);
}
vec3 print26(vec3 color,vec3 q,float id,vec3 ink){
 float line=floor((id-32.)/16.),art=mod(id,16.);
 bool hat=line==7.,bag=line==8.,shoe=line==9.,shorts=line==3.;
 bool top=line<3.,skirt=line==5.,dress=line==6.;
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
 if(top||dress){
  // Frame the print with a sewn binding or a full placket.
  if(line==0.&&(art==1.||art==2.||art==7.||art==9.||art==15.)||line==2.){
   float seam=step(.04,z)*step(y,1.462);
   result=mix(result,shadow,seam*edge26(x-.013,.002));
   result=mix(result,trim,seam*edge26(x-.002,.001));
   result=mix(result,gold,seam*edge26(length(vec2(q.x-.002,fract(y*10.)*.10-.05))-.0057,.0012));
  }
  if(line==1.)result=mix(result,trim,edge26(abs(y-1.038)-.009,.002));
  if(dress)result=mix(result,shadow,edge26(abs(y-1.023)-.03,.004));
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
