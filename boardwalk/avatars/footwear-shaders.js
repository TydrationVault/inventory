// Shared Classic wardrobe pose and finish programs, sourced from person.js.
import {fingers23} from '../grip23.js';
const vs=`
// Shared by the two renderers. motion516.xyz offsets are relative to
// the attachment's pivot in bind space, upstream of joint transforms.
uniform vec4 time516;
uniform vec4 event516;
attribute vec4 motion516;
mat2 spin516(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 move516(vec3 p) {
 float m=motion516.x;
 if(m<.5)return p;
 float t=time516.x,run=time516.y,lift=time516.z,beat=time516.w;
 vec3 a=motion516.yzw,v=p-a;
 float phase=t*1.7+run*.6;
 if(m<1.5)v.xy=spin516(-phase)*v.xy;
 else if(m<2.5)v.xy=spin516((.15+.23*run)*sin(2.*phase+a.x*31.))*v.xy;
 else if(m<3.5)v.x+=a.x*sin(1.9*t+run*sin(beat*6.283));
 else if(m<4.5)v.xy=spin516((-.44-.55*cos(2.*t))*(1.-run))*v.xy;
 else if(m<5.5){
   float h=max(lift,event516.x);
   v.y+=h*(.043+.016*sin(189.*v.z));
   v.xz*=1.+.51*h;
 }
 else if(m<6.5)v.xz=spin516(phase*1.45)*v.xz;
 else if(m<7.5)v.y*=.95+.05*sin(phase+a.x*16.)+run*.12;
 else if(m<8.5)v*=.86+.19*sin(5.5*t+72.*a.x)+.13*lift;
 else if(m<9.5)v.y+=a.y*max(run,event516.x);
 else if(m<10.5)v.y+=.02*sin(2.*t)+run*.016;
 else if(m<11.5)v.xy+=vec2(.072*sin(4.*t),.077*cos(6.*t));
 else if(m<12.5)v.xz*=.68+.43*lift+.18*run;
 else if(m<13.5)v.y-=.073*fract(.61*t);
 else if(m<14.5)v.yz=spin516(-max(event516.x,event516.w)*1.2)*v.yz;
 return v+a;
}

 uniform float bias;
 #ifdef HANDS
 attribute vec4 grasp;
 uniform vec4 fingers;
 // Repose the fingers in bind space, before the arm and wrist transform.
 // Close the fan at each knuckle and fold distal joints before proximal
 // ones. The thumb opposes the fingers around a different axis.
 void hinge67(inout vec2 p,inout vec2 n,vec2 joint,float angle){
   float c=cos(angle),s=sin(angle);
   mat2 R=mat2(c,s,-s,c);
   p=joint+R*(p-joint);n=R*n;
 }
 uniform vec2 freeHand67;
 void relax67(inout vec3 p,inout vec3 n,float side){
   float f=grasp.w,l=grasp.z,h=grasp.y,k=freeHand67.y,amount=freeHand67.x;
   if(grasp.x<4.5){
     float curl=-side*k*amount;
     float close=grasp.x<1.5?-.022:grasp.x<2.5?-.009:grasp.x<3.5?.002:.007;
     p.z+=close*f*(.58+.47*k)*amount;
     hinge67(p.xy,n.xy,vec2(.271*side,h-.686*l),.55*curl*smoothstep(.57,.79,f));
     hinge67(p.xy,n.xy,vec2(.281*side,h-.381*l),1.29*curl*smoothstep(.25,.52,f));
     hinge67(p.xy,n.xy,vec2(.289*side,h-.023*l),.89*curl*smoothstep(-.04,.22,f));
   }else{
     float m=amount*smoothstep(.089,.115,p.z)*(1.-smoothstep(.266,.292,abs(p.x)));
     hinge67(p.yz,n.yz,vec2(.889,.124),(.35*k+.085)*m*smoothstep(.46,.80,f));
     hinge67(p.yz,n.yz,vec2(.915,.099),(.56*k+.139)*m);
     p.x+=side*(.012+.003*k)*f*m;
     p.y-=(.014+.011*k)*f*m;
     p.z-=(.003+.006*k)*f*m;
   }
 }

 ${fingers23}
 #endif
 #ifdef FLEX
 attribute vec4 ids,weights;
 uniform vec4 bones[84];
 mat4 skin(float id){
  int i=int(id)*3;
  return transpose(mat4(bones[i],bones[i+1],bones[i+2],vec4(0.,0.,0.,1.)));
 }
 #endif
 #ifdef SKIRT
 mat4 mixLeg(mat4 a, mat4 b,float t){return a*(1.-t)+b*t;}
 #endif
 void coastalPose(out vec3 posed,out vec3 bent){
 mat4 m=mat4(1.);
 #ifdef FLEX
 m=skin(ids.x)*weights.x+skin(ids.y)*weights.y+skin(ids.z)*weights.z+skin(ids.w)*weights.w;
 #endif
 vec3 local=move516(position),n=normal;
 #ifdef SKIRT
 // Form a continuous shell around both legs. A weighted average of
 // opposite strides puts the cloth inside the leading thigh. Select
 // the outer leg in the panel's radial direction, easing over the seam.
 float loose=1.-smoothstep(.815,.956,local.y);
 float shin=1.-smoothstep(.34,.59,local.y);
 mat4 leftLeg=mixLeg(skin(float(LTHIGH)),skin(float(LSHIN)),shin);
 mat4 rightLeg=mixLeg(skin(float(RTHIGH)),skin(float(RSHIN)),shin);
 vec3 mid=vec3(.102,local.y,.01);
 vec3 delta=(leftLeg*vec4(mid,1.)-rightLeg*vec4(-mid.x,mid.yz,1.)).xyz;
 mat4 hips=skin(float(PELVIS));
 vec3 outward=normalize(mat3(hips)*vec3(local.x,0.,local.z*1.45));
 float side=smoothstep(-.145,.145,dot(delta,outward));
 mat4 panel=mixLeg(rightLeg,leftLeg,side);
 // Keep a long skirt hanging over a bent knee. Rotate the cloth
 // less than the shin while following the leg centre, so it can't
 // fold back on itself when the foot swings up behind the knee.
 float hang=(1.-smoothstep(.36,.55,local.y));
 vec4 axis=vec4(mix(-.102,.102,side),local.y,.01,1.);
 mat4 fabric=mixLeg(panel,hips,.31*hang);
 fabric[3].xyz+=(panel*axis-fabric*axis).xyz;
 panel=fabric;
 float swing=clamp((length(delta)-.202)*3.4,0.,1.);
 local.z*=1.+loose*(.065+.08*swing-.03*hang);
 local.y-=loose*(1.-hang)*swing*.009;
 local.x*=1.+loose*(.024+.065*swing);
 m=mixLeg(m,panel,loose);
 // Keep the trailing part of the hem lower through the recovery
 // phase and give it enough sweep to clear the rising heel.
 vec3 down=normalize(-hips[1].xyz);
 vec3 diff=(m*vec4(axis.xyz,1.)-hips*vec4(axis.xyz,1.)).xyz;
 m[3].xyz+=down*max(0.,-dot(diff,down))*hang*.065;
 #endif
 #ifdef HANDS
 float signHand=sign(position.x);
 float grip=signHand<0.?fingers.x:fingers.y;
 if(grasp.x>.5){
  if(freeHand67.x>0.&&grip<=.001){
   relax67(local,n,signHand);
  }else if(grip>.001)wrap23(local,n,signHand,grip);
 }
 #endif
 posed=(m*vec4(local,1.)).xyz;
 // Cofactor transform keeps fabric and skin normals perpendicular
 // to the new surface, including nonuniform build and limb scaling.
 mat3 j=mat3(m);
 vec3 normal18=mat3(cross(j[1],j[2]),cross(j[2],j[0]),cross(j[0],j[1]))*n;
 bent=dot(normal18,normal18)>.00000001?normalize(normal18):normalize(j*n+vec3(0.,.000001,0.));
 }`;
const fs=`
uniform vec3 lining516;
uniform vec4 glow516;
vec3 enamel516(vec3 lit,vec3 raw,vec2 uv,vec3 n){
 if(glow516.x<=0.)return lit;
 float level=glow516.x;
 float light=max(raw.r,max(raw.g,raw.b));
 float strength=smoothstep(.55,.96,light);
 float t=glow516.y+glow516.z*(1.6+level);
 float edge=pow(clamp(1.-abs(n.z),0.,1.),3.);
 float pulse=.5+.5*sin((uv.x+.62*uv.y)*19.-t*3.);
 float flash=.5+.5*cos(uv.y*71.+uv.x*23.-t*4.);
 float twinkle=pow(flash,8.)*smoothstep(.70,.99,pulse);
 vec3 halo=mix(raw,vec3(1.),.19);
 float detail=.12+.18*pulse+.29*twinkle+.24*glow516.w;
 vec3 pearl=.035*(.5+.5*cos(t+vec3(.0,2.1,4.2)+uv.x*8.));
 return lit+halo*strength*(detail*(.7+level*.23))+(pearl+halo*(.24+.12*pulse))*edge*(.5+.19*level);
}

`;

export {vs,fs};
