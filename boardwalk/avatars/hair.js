// Deform the fused crown only on the wearer. Keep the shared geometry,
// source material, normal maps, UVs and all the other actors untouched.
export function styleHair(T,man,head,group,female){
 const four=()=>({x:0,y:0,z:0,w:0,set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w}});
 const uniforms={
  crown70:{value:four()}, waves70:{value:four()},frames70:{value:0},nape703:{value:0},milliner:{value:0}
 };
 const code=`
  uniform vec4 crown70;
  uniform vec4 waves70;
  uniform float frames70;
  uniform float nape703;
  uniform float milliner;
  void comb70(inout vec3 p){
   if(p.y<1.32)return;
   ${female?`
   // The loose curls outside the nape have free ends. Restrict their
   // motion to the actual hair, clear of the neckline and shoulders.
   float loose=smoothstep(1.355,1.407,p.y)*(1.-smoothstep(1.415,1.55,p.y));
   loose*=smoothstep(.098,.135,length(vec2(p.x,p.z*1.08)));
   p+=waves70.xyz*loose;
   p.y-=waves70.w*.051*loose;
   p.z-=waves70.w*.017*loose;
   // Sweep the fringe behind the temples while frames are present.
   float part=frames70*smoothstep(.025,.065,abs(p.x))*
    smoothstep(.084,.108,p.z)*smoothstep(1.523,1.555,p.y)*(1.-smoothstep(1.575,1.624,p.y));
   p.z-=part*.036;
   p.x+=part*.018*sign(p.x);
   `:''}
   // Ease hair under the band's inner ellipse. Above the seam the
   // shell tapers to a narrower dome. Original bangs remain below it.
   if(crown70.x>0.){
    float h=p.y-crown70.x;
    // Tuck the loose ends under the sloped rear edge too, especially
    // on the lighter mesh where the hair locks have fewer segments.
    float a=smoothstep(-.035,-.001,h+nape703*smoothstep(.026,.111,-p.z));
    float taper=1.-.55*smoothstep(.026,.11,h);
    vec2 q=p.xz-vec2(0.,crown70.w);
    float r=length(q/crown70.yz);
    p.xz-=q*a*max(0.,1.-taper/max(.0001,r));
    p.y-=.33*max(0.,h-.043);
    // Leave room under the pompom or the recessed felt crown.
    if(milliner>1.5)p.y-=.75*max(0.,p.y-crown70.x-.047);
   }
   // Part the curls under the cushions and band only.
   if(milliner>.5&&milliner<1.5){
    vec2 center=vec2(${female?'1.523,-.012':'1.635,-.026'});
    float weight=1.-smoothstep(.036,.089,abs(p.z-center.y));
    weight*=smoothstep(-.092,-.034,p.y-center.x);
    float limit=${female?'.104':'.077'};
    p.x-=weight*sign(p.x)*max(0.,abs(p.x)-limit);
    float t=abs(p.x)/limit;
    float dome=center.x+${female?'.163':'.138'}-${female?'.069':'.064'}*t*t;
    p.y-=weight*max(0.,p.y-dome);
   }
  }
 `;
 function patch(material){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer);
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader=code+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n comb70(transformed);')
  };
  material.customProgramCacheKey=()=>key+'/tuck703/'+Number(female)
 }
 let original,mat;
 function set({hair,hat,glasses,back}){
  const c=uniforms.crown70.value;
  uniforms.milliner.value=hat?.userData.earcups?1:hat?.userData.lowDome?2:0;
  if(hat?.userData.knit703)female?c.set(1.568,.096,.111,-.018):c.set(1.665,.080,.097,-.021);
  else if(hat)female?c.set(1.592,.105,.133,-.016):c.set(1.684,.094,.112,-.021);
  else c.set(0,0,0,0);
  uniforms.nape703.value=hat?.userData.knit703 && !female ? .031 : 0;
  uniforms.frames70.value=glasses?1:0;
  uniforms.waves70.value.w=hair?(back?.37:1):0;
  if(!mat&&(hat||female&&(glasses||hair))){
   original=man.material;man.material=mat=original.clone();
   // Material.clone omits the previous garment's shader and its cache key.
   mat.onBeforeCompile=original.onBeforeCompile;
   mat.customProgramCacheKey=()=>original.customProgramCacheKey();
   patch(mat)
  }
 }
 const inv=new T.Matrix4(),pos=new T.Vector3(),last=pos.clone(),prior=pos.clone(),motion=pos.clone(),a=pos.clone(),v=pos.clone();
 let fresh=true;
 function update({action,progress=0,dt=0}){
  const x=uniforms.waves70.value;
  inv.copy(group.matrixWorld).invert();
  pos.setFromMatrixPosition(head.matrixWorld).applyMatrix4(inv);
  if(!Number.isFinite(dt)||dt<=0||dt>.14||last.distanceTo(pos)>.17||fresh){
   x.set(0,0,0,x.w);v.set(0,0,0);last.copy(pos);prior.set(0,0,0);fresh=false;return
  }
  motion.subVectors(pos,last).divideScalar(dt);
  a.subVectors(motion,prior).divideScalar(dt).clampLength(0,18);
  last.copy(pos);prior.copy(motion);
  const phase=progress*Math.PI*2,drive=action==='run'?1:action==='walk'?.43:0;
  a.multiplyScalar(-.00057);
  a.x+=drive*.009*Math.sin(phase);a.y+=drive*.005*Math.cos(2*phase);a.z-=drive*.01;
  const steps=Math.ceil(dt*120),h=dt/steps;
  for(let i=0;i<steps;i++)for(const k of ['x','y','z']){
   v[k]+=h*(441*(a[k]-x[k])-22*v[k]);
   x[k]=Math.max(-.021,Math.min(.021,x[k]+h*v[k]))
  }
 }
 function dispose(){if(mat){man.material=original;mat.dispose()}}
 return {set,patch,update,dispose}
}
