// Periocular landmarks are measured on the two authored heads before
// animation. x and z are absolute lateral distance and forward depth in
// millimetres. d increases down from the original iris line.
function ramp(v,a,b){
 if(v<=a)return 0;
 if(v>=b)return 1;
 const t=(v-a)/(b-a);
 return t*t*(3-2*t)
}
function arch(v,a,b,c){
 return v<b?ramp(v,a,b):1-ramp(v,b,c)
}

export function sculptEyes731(q,p,side,x,d,z){
 const f=p.female;
 if(d<(f?-54:-41)||d>31||x<3||x>(f?72:65)||z<(f?48:25))return;
 // Exclude hair across the temple, especially the diagonal lock over the
 // woman's left brow. Both the skin and painted eye share the same UVs.
 const depth=ramp(z,f?48:25,f?76:51)*(1-ramp(z+(f?.4*Math.max(0,x-19):0),f?102:79,f?109:91));
 if(!depth)return;
 const u=x-(f?36.4:30.5),v=d+(f?0:.2),r=Math.abs(u);
 if((p.eyeShape||p.eyeSize||p.eyeAngle||p.eyelids)&&d>(f?-29:-21)){
  const edge=ramp(x,3,f?18:15)*(1-ramp(x,f?55:45,f?72:65));
  const band=ramp(v,f?-29:-21,f?-11:-8)*(1-ramp(v,f?11:8,31));
  const mix=Math.abs(p.eyeShape)+Math.abs(p.eyeSize)+Math.abs(p.eyeAngle)+Math.abs(p.eyelids);
  const adjacent=Math.abs(p.browShape)+Math.abs(p.browThickness);
  const a=depth*edge*band*.001*(1-.42*ramp(mix,1,4))*(1-.18*Math.abs(p.eyes)-.12*Math.abs(p.eyebrows)-.08*adjacent);
  const size=.179*p.eyeSize;
  // Spread the corners for an almond eye. Round the upper and lower arcs
  // with distinct falloffs, tapering around the pupil at the centre.
  const corner=ramp(r,f?7:4,f?21:15),core=1-ramp(r,f?5:4,f?22:16);
  const angle=p.eyeAngle*(f?.173:.201);
  const shape=p.eyeShape;
  const lift=(f?2.82:2.34)*p.eyelids*arch(v,f?-25:-18,f?-11:-7,f?6:5)*(1-ramp(r,4,f?23:18));
  const sx=(size-.178*shape*corner)*u+angle*v*.86;
  const sy=angle*u-size*v-shape*v*(f?.106:.128)*core+lift;
  q.x+=side*sx*a;q.y+=sy*a;
  q.z+=(.76*p.eyeSize*core-.28*lift)*a
 }
 if((p.browShape||p.browThickness)&&d< -2){
  // Derive thickness about the original pigment centre line rather than
  // changing brow height. Arc and tail follow the native temple break.
  const outer=f?ramp(x,46,66):ramp(x,41,57);
  const mid=f?-27-6.5*ramp(x,15,47)+4*outer:-18.8-2.3*ramp(x,16,41)+7.5*outer;
  const t=d-mid;
  const mask=ramp(x,3,15)*(1-ramp(x,f?58:50,f?72:63))*
   ramp(t,-20,-6)*(1-ramp(t,6,f?20:14));
  const bend=arch(x,14,f?46:39,f?70:59)-.26*(1-ramp(x,13,26))-.32*outer;
  const change=p.browShape*(f?4.5:3.7)*bend-p.browThickness*.48*t/Math.sqrt(1+t*t/54);
  const lids=Math.abs(p.eyelids)+Math.abs(p.eyeAngle)+Math.abs(p.eyeSize)+Math.abs(p.eyeShape);
  const blend=(1-.29*Math.abs(p.browThickness*p.browShape))*(1-.26*Math.abs(p.eyebrows)-.17*ramp(lids,0,2));
  q.y+=.001*depth*mask*blend*change
 }
}
