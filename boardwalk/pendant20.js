// The collar, inspection studio, store and receipt share one stone.
// Origin is the top of the suspension ring. +Z faces the viewer.
import * as T from './three.js?v=18a1fb25';
const {sin,cos,PI}=Math,tau=2*PI;
export function diamond20(tint){
 const pts=[],cut=[],y=-1.47;
 function facet(a,b,c,metal=0){
  pts.push(...a,...b,...c);
  const k=metal||-(1+((cut.length*37%53)/53));
  cut.push(k,k,k)
 }
 function quad(a,b,c,d,m){facet(a,b,c,m);facet(a,c,d,m)}
 // The octagonal girdle is a princess cut with cropped corners. The
 // recessed culet, crown and kite facets all have their own normals.
 const point=(j,r,z)=>{
  const angle=PI/2+j*PI/4+((j%2)?-.14:.14)-PI/8;
  return [cos(angle)*r*.93,y+sin(angle)*r,z]
 };
 const corner=(j,r,z)=>[.93*r*cos(PI/2+j*PI/4),y+r*sin(PI/2+j*PI/4),z];
 const edge=(j,r,z)=>point(j,r,z);
 for(let i=0;i<8;i++){
  const a=edge(i,.91,.076),b=edge(i+1,.91,.076);
  const ia=edge(i,.474,.368),ib=edge(i+1,.474,.368);
  const v=corner(i,.685,.247),u=corner(i-1,.685,.247);
  facet([0,y,.45],ia,ib);
  facet(ia,v,ib);
  facet(a,b,v);
  facet(a,v,ia);
  facet(a,ia,u);
  facet(edge(i,.9,-.065),[0,y,-.472],edge(i+1,.9,-.065));
  quad(edge(i,.9,-.065),edge(i+1,.9,-.065),b,a,0);
  // Rolled gold outer rail and rhodium inner rail.
  const ring=[[.884,.066],[.914,.103],[.94,.103],[.976,.083],[1.0,.037],[1,-.076],[.973,-.117],[.881,-.128],[.86,-.056]];
  for(let k=1;k<ring.length;k++){
   const last=ring[k-1],next=ring[k];
   quad(edge(i,...last),edge(i,...next),edge(i+1,...next),edge(i+1,...last),k<3?2:1)
  }
 }
 // Interlocking gold bails, modeled through the back as well as the front.
 function link(cy,r,w,side){
  const pos=(a,b)=>{
   a*=tau/24;b*=tau/8;
   const h=(r+w*cos(b)),d=h*cos(a)*.77,e=w*sin(b);
   return [side?e:d,cy+h*sin(a),side?d:e]
  };
  for(let i=0;i<24;i++)for(let j=0;j<8;j++)quad(pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1),1)
 }
 link(-.174,.15,.04,true);link(-.396,.198,.047,false);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(pts),3));
 geo.setAttribute('surface',new T.BufferAttribute(Float32Array.from(cut),1));
 geo.computeVertexNormals();
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0},dye:{value:new T.Color(tint||'#6be4ff').convertLinearToSRGB()}},
  vertexShader:`attribute float surface;varying float kind;varying vec3 N,V,P;
  void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   V=cameraPosition-world.xyz;N=mat3(modelMatrix)*normal;
   P=position;kind=surface;gl_Position=projectionMatrix*viewMatrix*world;
  }`,
  fragmentShader:`uniform float clock;uniform vec3 dye;
   varying float kind;varying vec3 N,V,P;
   vec3 studio(vec3 r){
    vec3 hue=mix(vec3(.10,.18,.26),vec3(.68,.88,1.),smoothstep(-.12,.49,r.y));
    hue+=.58*smoothstep(.3,.99,-r.y)*vec3(1.,.83,.58);
    hue+=1.14*smoothstep(.956,.998,abs(dot(r,normalize(vec3(-.66,.69,.41)))));
    hue+=.75*(1.-smoothstep(.01,.14,abs(r.x-.39*r.y+.2)));
    return hue;
   }
   void main(){
    vec3 v=normalize(V),n=normalize(N);if(dot(n,v)<0.)n=-n;
    vec3 reflected=reflect(-v,n);
    vec3 env=studio(reflected);
    float fres=pow(1.-abs(dot(v,n)),3.);
    vec3 col;
    if(kind>0.){
     vec3 alloy=kind>1.5?vec3(.85,.925,1.):vec3(1.,.72,.265);
     col=alloy*(vec3(.22)+env*1.17)+.39*fres;
     col+=.45*max(0.,env.g-.82);
    }else{
     vec3 inner=refract(-v,n,.414);
     vec3 facet=normalize(vec3(cos(kind*42.),sin(kind*42.),.84));
     vec3 ray=reflect(inner,facet);
     float light=.5+.5*sin(dot(ray,vec3(3.,5.,7.))+kind*35.);
     vec3 tint=mix(vec3(.59,.88,1.),dye,.54);
     vec3 dispersion=.09*cos(vec3(.4,2.5,4.7)+kind*31.+inner.x*7.);
     col=mix(tint*.47,tint*1.12,light)+dispersion+.25*studio(ray)+.16*env+.24*fres;
     col=mix(col,vec3(.98,1.,1.),smoothstep(.80,1.,light)*.91);
     float twinkle=pow(max(0.,sin(3.6*clock+kind*56.+dot(ray,vec3(3.,-2.,4.)))),25.);
     col+=twinkle*.36;
    }
    gl_FragColor=vec4(col,1.);
   }`});
 const stone=new T.Mesh(geo,mat);stone.name='Diamond charm';
 // A short, soft glint traverses the cut when light catches an edge.
 const flare=new T.Mesh(new T.PlaneGeometry(.96,.96),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:mat.uniforms.clock},
  vertexShader:`varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform float clock;
  void main(){
   float f=pow(max(0.,cos(clock*3.72)),10.);
   float a=clock*.43;
   vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
   float d=length(p);
   float star=exp(-14.*d)+exp(-78.*min(abs(p.x),abs(p.y)))*(1.-smoothstep(.02,.44,d));
   gl_FragColor=vec4(1.,.996,.932,star*f);
  }`}));
 flare.position.set(.38,y+.43,.373);stone.add(flare);
 stone.userData.clock20=mat.uniforms.clock;
 return stone
}
