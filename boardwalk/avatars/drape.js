// Stitched panel relief remains pinned to the fabric, including after
// gait deformation. Coordinates are the original designer's millimetres.
const jacketRelief=zipper=>`
 float tuft706(float d,float r){
  float h=clamp(1.-abs(d/r),0.,1.);
  return h*h*(3.-2.*h);
 }
 float gather706(float d,float r){
  return .57*tuft706(d-r*.89,1.3*r)+.38*tuft706(d+r*.73,r)-tuft706(d,r*.84);
 }
 float tailoring706(vec3 cut){
  float a=abs(cut.x),s=sign(cut.x),y=cut.y,z=cut.z;
  float front=smoothstep(-60.,60.,z);
  float sleeve=smoothstep(188.,207.,a)*smoothstep(1016.,1053.,y)*(1.-smoothstep(1305.,1430.,y));
  // Opposite sleeve folds break at different heights. Their grain still
  // follows the original garment coordinates through every motion.
  float place=y;
  y+=s*(5.9*sin(.022*y+.007*z+.012*a)+3.7*cos(.027*a-.031*y))*smoothstep(1008.,1090.,y)*(1.-smoothstep(1300.,1430.,y));
  float t=clamp((a-254.+.188*(y-1160.))/55.,-1.,1.);
  float m=clamp((z-12.+.146*(y-1160.))/58.,-1.,1.);
  float arm=gather706(y-1214.+16.*t+15.*m+3.*s,8.)
         +1.27*gather706(y-1186.-19.*t+12.*m+6.*s,10.)
         +1.28*gather706(y-1171.+5.*t-12.*m+4.*s,7.)
         +.69*gather706(y-1147.+22.*m-17.*t,12.)
         +.95*gather706(y-1098.+9.*t-19.*m,10.)
         +1.1*gather706(y-1064.-16.*m+6.*s,9.)
         +.84*gather706(y-1275.-19.*t+24.*m,13.)
         +.64*gather706(y-1301.+25.*t+16.*m,12.);
  float fall=.86*gather706(y-1086.-.28*a+.075*z-1.25*s,9.)*tuft706(a-127.,99.)
           +1.05*gather706(y-1045.+.087*a+8.7*s-.057*z,8.)*tuft706(a-109.,120.)
           +.87*gather706(y-1015.-.068*a+5.*s+.10*z,11.)*tuft706(a-137.,92.)
           +1.08*gather706(y-1209.-.56*a+15.*s,11.)*tuft706(a-135.,82.)
           +.95*gather706(y-1272.-.32*a+6.*s+.087*z,13.)*tuft706(a-142.,104.)
           +.4*gather706(a-104.+.21*(y-1140.)+7.*s,13.)*tuft706(y-1180.,113.)
           +.59*gather706(a-43.-.11*(y-1250.)-8.*s,19.)*tuft706(y-1212.,128.)*(1.-front);
  float panel=(1.-smoothstep(187.,208.,a))*(1.-.81*front*(1.-smoothstep(30.,69.,a)));
  float hood=(1.-smoothstep(-148.,-112.,z))*smoothstep(1231.,1320.,y);
  float roll=.91*gather706(y-1405.-.26*a+6.*sin(cut.x*.041),11.)*tuft706(a-47.,80.)
            +.68*gather706(y-1433.-.16*a+5.*sin(cut.x*.058),8.)*tuft706(a-68.,56.)
            +.46*gather706(a-76.+.37*(y-1424.)+9.*s,11.);
  y=place;\n  float opening=a-(34.+10.*smoothstep(1265.,1429.,y)+17.*smoothstep(1404.,1492.,y)+15.*(1.-smoothstep(962.,1100.,y)));
  float zip=front*tuft706(opening-9.,3.)*(1.-smoothstep(1387.,1417.,y));
  float band=tuft706(y-998.-.014*a,4.)*panel;
  float cuff=tuft706(y-1021.-.18*z,3.)*smoothstep(222.,240.,a);
  float back=tuft706(a,2.8)*hood;
  float rib=1.-smoothstep(.7,2.8,abs(y-981.+.003*a));
  float shoulder=tuft706(y-1400.-.16*z,3.)*tuft706(a-158.,41.)*smoothstep(23.,81.,abs(z));
  float seam=${zipper?'zip+':''}band+cuff+back+.46*rib*panel+.87*shoulder;
  float armhole=tuft706(a-175.+.13*(y-1370.),5.)*tuft706(y-1370.,113.);
  return arm*sleeve+fall*panel+roll*hood-.76*seam-.46*armhole;
 }
`;
const tideRelief=long=>`
 float tuck706(float d,float r){
  float q=clamp(abs(d/r),0.,1.);
  return q*q*(3.-2.*q)-1.+.71*(1.-smoothstep(.06,.92,abs(d/r-.80)));
 }
 float tailoring706(vec3 cut){
  float a=abs(cut.x),s=sign(cut.x),y=cut.y,z=cut.z;
  float front=smoothstep(-67.,54.,z),side=smoothstep(2.,55.,a)*smoothstep(670.,740.,y);
  float t=(y-782.)+.36*a+s*(2.7*sin(.041*a+.021*z)+.053*(a-107.));
  float pull=1.35*tuck706(t-42.+4.*s,11.)*(1.-smoothstep(19.,113.,abs(a-77.)))
            +1.05*tuck706(t-81.+3.*s,11.)*(1.-smoothstep(16.,141.,abs(a-85.)))
            +.64*tuck706(a-132.-.18*(y-763.)+8.*s,15.)*(1.-smoothstep(20.,120.,abs(y-744.)))
            +.79*tuck706(y-729.-.09*a+6.*s,17.)*smoothstep(114.,183.,a);
  float bend=tuck706(y-802.+.25*a+6.*s,18.)+.87*tuck706(y-764.-.22*a-7.*s,15.);
  ${long?pants745:`float tape=(1.-smoothstep(1.,4.,abs(abs(z-9.)-18.)))*smoothstep(151.,186.,a);
  float hem=1.-smoothstep(1.,4.,abs(y-674.));
  return side*mix(bend,pull,front)-.98*tape-.79*hem;`}
 }
`;
// No shorts hem or boardshort tape on trousers. Wrinkles radiate from
// each knee and from the inner crotch, then ease into the outside seam.
const pants745=`
  float dx=a-91., leg=1.-smoothstep(53.,110.,abs(dx));
  float knee=y-485.+s*7.+.19*z;
  float ankle=y-208.+s*8.-.15*z;
  float cuff=(.87*tuck706(ankle-.29*dx,10.)+.71*tuck706(ankle-29.+.38*dx,11.)
           +.43*tuck706(ankle-54.+.8*dx,14.))*smoothstep(179.,208.,y);
  float flex=(.68*tuck706(knee+.32*dx+5.*s,14.)+.50*tuck706(knee-23.-.37*dx,11.)
           +.59*tuck706(knee+30.-.27*dx,10.)+.46*tuck706(knee+49.+.28*dx,13.))*(1.-front*.78);
  float edge=.59*tuck706(knee-7.+.51*dx,16.)+.44*tuck706(knee-42.-.40*dx,13.);
  float crease=tuck706(y-821.+.12*dx+4.*s,9.)+.65*tuck706(y-840.+.28*dx-3.*s,7.);
  return .82*side*mix(bend,pull,front)+leg*(flex+cuff+edge*front*smoothstep(8.,61.,abs(dx)))
        +front*crease*(1.-smoothstep(46.,154.,a));
`;
// Textile grain is sampled in the undeformed pattern. Attenuate each
// frequency before the thread spacing falls below the pixel footprint.
function finish745(item,top,panels){
 const sku=item.sku,denim=item.shape36==='cutoffs'||item.cut==='jeans'||sku==='N010',woven=['wide','linen','hybrid'].includes(item.shape36)||item.shape36==='canvas'||item.cut==='chinos'||sku==='N080'||sku==='cvyard';
 const knit=item.shape36==='jog'||item.shape36==='sweat'||item.shape36==='baja'||sku==='moon-jelly-hoodie',fleece=item.shape36==='big'||item.shape36==='pullover'||sku==='N135'||sku==='top/hoodie',shell=item.shape36==='board'||item.shape36==='scallop'||item.cut==='zipup'||sku==='cvtide'||sku==='N087'||sku==='top/jacket'||sku==='N137';
 const varsity=sku==='N114';
 const leather=sku==='top/leather'||sku==='N107'||sku==='P116';
 const surface=leather?.475:denim?.82:knit?.89:fleece?.94:shell?.56:woven?.80:.87;
 return `
  {
   vec3 p=original706;
   float bias=sign(p.x);
   float u=${panels?'panel745.x':'abs(p.x)+.65*p.z'},v=p.y;
   float footprint=max(fwidth(u),fwidth(v));
   float closeUp=1.-smoothstep(.30,1.42,footprint);
   float mid=1.-smoothstep(1.,4.9,footprint);
   float dust=fract(52.982*fract(dot(floor(vec2(u,v)*vec2(.81,.96)),vec2(.06711,.00584))))-.5;
   float thread=0.;
   ${denim?`
   ${sku==='bottom/jeans'? `// At distance, the far shader uses the original palette alone.
   // Rejoin that dye as a pixel spans the full width of the stitches.
   float span759=max(abs(dFdx(vViewPosition.x)),abs(dFdy(vViewPosition.y)));
   float finish759=1.-smoothstep(.0055,.011,span759);
   vec3 plain759=diffuseColor.rgb;
   `:''}float warp=sin(2.86*u+2.12*v+.44*sin(v*.22)+.23*sin(.52*u));
   float slub=sin(1.29*u-.016*v+.33*sin(v*.082)+sin(.089*u)+.39*sin(1.2*v));
   thread=.24*warp*closeUp+(.07*slub+.23*dust)*mid;
   float t=abs(p.x)-95.;
   float front=smoothstep(-17.,64.,p.z);
   float thigh=(1.-smoothstep(3.,84.,abs(t+7.*sin(.030*v))))*(1.-smoothstep(6.,225.,abs(v-662.)));
   float seat=(1.-smoothstep(58.,105.,abs(t)))*(1.-smoothstep(33.,189.,abs(v-821.)));
   float crease=1.-smoothstep(1.,12.,abs(v-838.+.27*t+3.*bias));
   crease+=.63*(1.-smoothstep(.5,9.,abs(v-816.+.12*t-6.*bias)));
   float knee=1.-smoothstep(10.,105.,abs(v-473.+5.*bias));
   float wear=front*(.85*thigh+.33*knee+.58*crease*(1.-smoothstep(3.,78.,abs(t))))+.28*seat*(1.-front);
   wear*=.93+.04*sin(.131*u+.043*v)+.03*sin(.166*v-.031*u);
   float pick=min(1.,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)*7.);
   // Lighter dyed yarn along folds, preserving the selected hue and the printed art.
   vec3 yarn=mix(diffuseColor.rgb,sqrt(max(diffuseColor.rgb,vec3(0.))),.62);
   diffuseColor.rgb=mix(diffuseColor.rgb,yarn,clamp(wear*pick*${sku==='bottom/jeans'?'.58':'.16'},0.,.65));
   diffuseColor.rgb*=1.+.085*wear+.05*mid*slub*wear;
   ${sku==='bottom/jeans'?`
   // The original curved pocket piece occupies x 44..136 mm. Follow its
   // sloped mouth and the V in the turned edge with a double lockstitch.
   vec2 q=vec2(abs(p.x)-90.,v);
   float topEdge=936.-.065*(46.-q.x)-v;
   float toe=v-866.-.40*abs(q.x);
   float edge=min(min(toe,topEdge),42.-abs(q.x));
   float opening=1.-smoothstep(.25,1.4,abs(abs(edge-2.65)-2.05));
   float period=42.-abs(q.x)<min(toe,topEdge)?v:q.x;
   float dash=.76+.24*mid*sin(1.28*period);
   float stitch=opening*dash*(1.-smoothstep(-.5,1.5,edge-5.))*(1.-front);
   float slash=abs(q.x-5.-.79*(964.-v));
   float rim=1.-smoothstep(.37,1.61,abs(abs(slash-2.4)-2.4));
   stitch+=rim*front*smoothstep(876.,888.,v)*(1.-smoothstep(957.,965.,v))*(.77+.23*mid*sin(1.69*v));
   // Dark warp and pale weft settle differently as indigo wears away.
   // Stay in bind-space, where the folded cloth already has a panel arc.
   vec3 unwashed=diffuseColor.rgb;
   float ankle=1.-smoothstep(25.,121.,abs(v-224.-4.*bias));
   float shin=(1.-smoothstep(4.,77.,abs(t-8.+bias*6.)))*(1.-smoothstep(8.,143.,abs(v-345.)));
   float breakAt=v-486.+.17*p.z+8.*bias;
   float bunch=front*(.83*tuck706(breakAt+.32*(t-14.)+6.*bias,11.)
                       +.50*tuck706(breakAt-23.-.34*(t-8.),10.)
                       +.57*tuck706(breakAt+27.-.25*(t-16.),9.))
                   *(1.-smoothstep(6.,79.,abs(t-.15*p.z)));
   float stone=front*(.75*thigh+.66*knee+.21*shin+.12*ankle)
           +(1.-front)*(.34*seat+.15*shin+.15*ankle);
   float pocketWear=(1.-smoothstep(.3,8.,abs(edge-1.)))*(1.-front);
   float whisker=clamp(fold759+.05,0.,1.);
   float fray=(.24*max(bunch,0.)+.42*whisker+.19*crease*front+.22*pocketWear+.18*(1.-smoothstep(2.,13.,abs(u)))*smoothstep(101.,136.,abs(p.x)));
   // Blend out tiny dyed picks before aliasing, retaining larger vertical
   // yarn variations at the size of a normal in-game player.
   vec2 yarnCell=floor(vec2(u*.41,v*.57));
   vec3 scramble=fract(yarnCell.xyx*vec3(.1031,.1030,.0973));
   scramble+=dot(scramble,scramble.yzx+19.19);
   float fuzz=fract((scramble.x+scramble.y)*scramble.z)-.5;
   float tuft=fract(52.982*fract(dot(floor(vec2(u*.17,v*.07)),vec2(.06711,.00584))))-.5;
   float rollOff=1.-smoothstep(2.5,8.,footprint);
   float spun=sin(u*.493+.49*sin(u*.062+v*.013)+.04*v);
   float dapple=1.+.06*sin(.031*u+.024*v+.7*bias)+.056*sin(.057*v-.021*u);
   float dyeWear=clamp((stone+fray)*dapple,0.,1.43);
   float deep=1.-smoothstep(.15,.61,max(diffuseColor.b,max(diffuseColor.r,diffuseColor.g)));
   float value759=dot(diffuseColor.rgb,vec3(.23,.66,.11));
   float faded=deep*smoothstep(.003,.056,diffuseColor.b-diffuseColor.r);
   diffuseColor.rgb=mix(diffuseColor.rgb,value759*vec3(.83,1.01,1.07),faded*.46);
   diffuseColor.rgb+=vec3(.027,.028,.026)*(.18+dyeWear)*deep;
   diffuseColor.rgb*=1.+(.07*spun+.49*fuzz)*mid+.16*tuft*rollOff;
   diffuseColor.rgb*=1.+.076*dyeWear-.19*max(-fold759,0.)+.31*bunch*rollOff;
   // The fused waist still carries the original dye above the new rise.
   diffuseColor.rgb=mix(diffuseColor.rgb,unwashed,smoothstep(748.,950.,v));
   diffuseColor.rgb=mix(plain759,diffuseColor.rgb,finish759);
   diffuseColor.rgb+=vec3(.127,.078,.038)*stitch*(1.-smoothstep(2.,7.,footprint));
   `:''}
   `:knit?`
   thread=.12*closeUp*sin(2.64*v+1.8*abs(sin(1.57*u)))+.08*mid*sin(1.57*u)+.08*dust*mid;
   `:fleece?`
   float rib=(1.-smoothstep(996.,1005.,v))+(1.-smoothstep(1011.,1027.,v))*smoothstep(213.,235.,abs(p.x));
   thread=.10*dust*mid+.062*closeUp*sin(2.9*v+.6*sin(2.8*u))+.085*mid*sin(u*1.53)*min(1.,rib);
   `:leather?`
   // A low relief pebble catches light on soft leather. Taper
   // both grain scales out before a texel spans several fibres.
   float grain=sin(2.75*u+.56*sin(1.68*v))*sin(2.39*v+.39*sin(2.17*u));
   float breaks=sin(.49*u+.39*sin(.16*v))*sin(.55*v+.56*sin(.20*u));
   thread=.046*grain*closeUp+.070*dust*mid+.023*breaks*mid;
   `:varsity?`
   float pebble=sin(2.75*u+.56*sin(1.68*v))*sin(2.39*v+.39*sin(2.17*u));
   float jacketFelt=.13*dust*mid+.057*closeUp*sin(2.9*v+.6*sin(2.8*u));
   float sleeveLeather=step(.5,sleeveFace.x)*smoothstep(1015.,1058.,v);
   thread=mix(jacketFelt,.046*pebble*closeUp+.070*dust*mid,sleeveLeather);
   `:shell?`
   thread=.045*closeUp*(sin(3.2*v)+sin(u*3.21))+.035*mid*dust;
   `:`
   thread=.07*closeUp*(sin(2.91*v)+sin(2.62*u+.35*sin(v*2.81)))+.09*mid*dust;
   `}
   roughnessFactor=mix(roughnessFactor,${varsity?'mix(.89,.485,sleeveLeather)':surface}-.21*thread,.88*(1.-metalnessFactor));
   diffuseColor.rgb*=1.+thread;
  }`
}
export function textileRelief(shader,top,item={}){
 const cut=top?'lay26':'tailorRest';
 const detail=top?jacketRelief(item.sku==='cvyard'||item.sku==='top/jacket'||item.sku==='top/leather'||item.cut==='jacket'||item.cut==='leather'):tideRelief(!!item.cut);
 const finish=finish745(item,top,!top&&shader.fragmentShader.includes('panel745'));
 const flag='#include <normal_fragment_begin>';
 shader.fragmentShader=detail+shader.fragmentShader.replace(flag,`
  ${flag}
  vec3 original706=${cut}*1000.;
  ${item.sku==='bottom/jeans'?'float fold759=tailoring706(original706);':''}${finish}
  float res706=1.-smoothstep(3.8,14.,fwidth(original706.y));
  float gatherF706=${item.sku==='bottom/jeans'?'fold759':'tailoring706(original706)'}*res706;
  diffuseColor.rgb*=clamp(1.+.21*gatherF706,.64,1.15);
  vec3 u706=dFdx(-vViewPosition),v706=dFdy(-vViewPosition);
  vec3 r706=cross(v706,normal),s706=cross(normal,u706);
  float det706=dot(u706,r706);
  vec3 grad706=(dFdx(gatherF706)*r706+dFdy(gatherF706)*s706)*.00134;
  normal=normalize(normal-sign(det706)*grad706/max(1.e-10,abs(det706)));
 `)
}
