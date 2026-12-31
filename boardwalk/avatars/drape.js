// Stitched panel relief remains pinned to the fabric, including after
// gait deformation. Coordinates are the original designer's millimetres.
const jacketRelief=`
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
  float roll=gather706(y-1362.+.36*a+7.*s,17.)*tuft706(a-74.,70.)+.58*gather706(a-76.+.24*(y-1424.),14.);
  y=place;\n  float opening=a-(34.+10.*smoothstep(1265.,1429.,y)+17.*smoothstep(1404.,1492.,y)+15.*(1.-smoothstep(962.,1100.,y)));
  float zip=front*tuft706(opening-9.,3.)*(1.-smoothstep(1387.,1417.,y));
  float band=tuft706(y-998.-.014*a,4.)*panel;
  float cuff=tuft706(y-1021.-.18*z,3.)*smoothstep(222.,240.,a);
  float back=tuft706(a,2.8)*hood;
  float rib=1.-smoothstep(.7,2.8,abs(y-981.+.003*a));
  float shoulder=tuft706(y-1400.-.16*z,3.)*tuft706(a-158.,41.)*smoothstep(23.,81.,abs(z));
  float seam=zip+band+cuff+back+.46*rib*panel+.87*shoulder;
  float armhole=tuft706(a-175.+.13*(y-1370.),5.)*tuft706(y-1370.,113.);
  return arm*sleeve+fall*panel+roll*hood-.76*seam-.46*armhole;
 }
`;
const tideRelief=`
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
  float tape=(1.-smoothstep(1.,4.,abs(abs(z-9.)-18.)))*smoothstep(151.,186.,a);
  float hem=1.-smoothstep(1.,4.,abs(y-674.));
  return side*mix(bend,pull,front)-.98*tape-.79*hem;
 }
`;
export function textileRelief(shader,top){
 const cut=top?'lay26':'tailorRest';
 const detail=top?jacketRelief:tideRelief;
 const flag='#include <normal_fragment_begin>';
 shader.fragmentShader=detail+shader.fragmentShader.replace(flag,`
  ${flag}
  vec3 original706=${cut}*1000.;
  float res706=1.-smoothstep(3.8,14.,fwidth(original706.y));
  float gatherF706=tailoring706(original706)*res706;
  diffuseColor.rgb*=clamp(1.+.21*gatherF706,.64,1.15);
  vec3 u706=dFdx(-vViewPosition),v706=dFdy(-vViewPosition);
  vec3 r706=cross(v706,normal),s706=cross(normal,u706);
  float det706=dot(u706,r706);
  vec3 grad706=(dFdx(gatherF706)*r706+dFdy(gatherF706)*s706)*.00134;
  normal=normalize(normal-sign(det706)*grad706/max(1.e-10,abs(det706)));
 `)
}
