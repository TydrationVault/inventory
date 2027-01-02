// Deform the fused crown only on the wearer. Keep the shared geometry,
// source material, normal maps, UVs and all the other actors untouched.
export function styleHair(T,man,head,group,female){
 const four=()=>({x:0,y:0,z:0,w:0,set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w}});
 const uniforms={
  rim108:{value:four()},crown70:{value:four()}, waves70:{value:four()},frames70:{value:0},nape703:{value:0},milliner:{value:0}
 };
 const code=`
  uniform vec4 crown70;uniform vec4 rim108;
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
   if(rim108.w>2.5){
    // Keep the volume behind an open band. Sweep only the leading curls
    // back at the temples so they clear the embroidery and the bill.
    float side=abs(p.x)/crown70.y;
    float rise=p.y-crown70.x;
    float shape=sqrt(max(.10,.87-.68*min(1.,side*side)));
    float seat=crown70.w+crown70.z*shape;
    float pressure=smoothstep(-.063,-.018,rise)*(1.-smoothstep(.073,.180,rise));
    float lock=pressure*(1.-smoothstep(.91,2.0,side));
    p.z-=lock*max(0.,p.z-seat);
   }else if(rim108.w>1.5){
    vec2 offset=p.xz-vec2(0.,crown70.w);
    vec2 scaled=offset/crown70.yz;
    float radius=max(.001,length(scaled));
    float front=smoothstep(.04,.68,scaled.y/radius);
    float h=p.y-crown70.x;
    float tuck=smoothstep(-.008-front*.036,.005,h)*(1.-smoothstep(.052,.107,h));
    float band=mix(.993,.942,front);
    p.xz-=offset*front*tuck*max(0.,1.-band/radius);
   }else if(rim108.y>0.){
    vec2 offset=p.xz-vec2(0.,crown70.w);
    vec2 normalised=offset/crown70.yz;
    float radius=max(length(normalised),.0001);
    float front=normalised.y/radius;
    float h=p.y-crown70.x-rim108.x*front+.0033*(1.-front*front);
    ${female?'':`
    // Fold outer strands down and out under the sweatband. The brow
    // and temples inside the skull envelope retain the original shape.
    // Classify strands against the skull, independently of the new rim.
    // Otherwise a snugger band pulls the wearer's forehead down with them.
    float outer=length((p.xz+vec2(0.,.016))/vec2(.086,.105));
    float lock=smoothstep(.878,1.037,outer)*smoothstep(-.046,-.004,h)
             *(1.-smoothstep(.032,.081,h))*smoothstep(-.48,.44,front);
    float fall=min(max(0.,p.y-1.688),lock*(.029+.004*cos(74.*p.x-6.*front)));
    // The curved bill dips lower at both ends. Keep those strands
    // swept along its underside, leaving the center fringe longer.
    if(rim108.w>.5&&front>.40){
     float apex=smoothstep(.858,1.01,outer)*smoothstep(.4,.78,front);
     float end=apex*(1.-smoothstep(.001,.042,h-fall));
     float bill=crown70.x+rim108.x-.010-.018*pow(clamp(abs(p.x)/.070,0.,1.),2.);
     fall+=max(0.,p.y-fall-bill)*end;
    }
    p.y-=fall;
    h-=fall;
    float sweep=lock*smoothstep(.36,.85,front);
    p.z-=.016*sweep;
    offset.y-=.016*sweep;
    radius=max(length(offset/crown70.yz),.0001);
    `}
    // A downturned brim has a lower outer edge. Taper the outer locks
    // under that slope, leaving the hair beneath its hem at full volume.
    float drop=rim108.z;
    if(drop>0.){
     float brim=clamp((radius-.925)*2.7,0.,1.);
     float below=min(h,-.003-drop*brim);
     float slide=smoothstep(.93,1.13,radius)*(1.-smoothstep(-.019,.008,h));
     p.y-=slide*(h-below);
     h=mix(h,below,slide);
    }
    // A cap sits higher over the rear waves than a knit cuff. Keep the
    // broader tuck for caps only, leaving the ears and fringe alone.
    float looseLock=rim108.w*smoothstep(.985,1.20,radius)*(1.-smoothstep(.15,.8,front));
    float tuck=smoothstep(-.018-.85*drop-.027*looseLock,.001,h);
    // Press outer waves behind the crescent of a visor. Pulling these
    // points down instead can stretch a long triangle across the bill.
    if(rim108.w>.5){
     float visor=smoothstep(.18,.51,front)*smoothstep(.98,1.05,radius);
     tuck=max(tuck,visor*smoothstep(-.049,-.019,h));
    }
    float limit=max(.14,.947-.62*pow(clamp((h+.006)/rim108.y,0.,1.),2.1));
    p.xz-=offset*tuck*max(0.,1.-limit/radius);
    p.y-=.66*max(0.,h-rim108.y*.54);
    // The felt crown has a pressed centre, below the surrounding ridge.
    // Its height follows the band slope by depth, not by radial angle.
    // Compress the locks into the cavity, allowing room for tip sway.
    if(milliner>1.5){
     float slope=clamp((p.z-crown70.w)/crown70.z,-1.,1.);
     float seat=crown70.x+rim108.x*slope-.0033*(1.-slope*slope);
     float excess=max(0.,p.y-seat-.028);
     p.y-=excess*excess/(excess+.020);
    }
   }else if(crown70.x>0.){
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
 function fit(rim){uniforms.crown70.value.set(rim.cy*.001,rim.x*.001,rim.z*.001,rim.cz*.001)}
 function set({hair,hat,glasses,back,coils159=false,hairOnly=false}){
  const c=uniforms.crown70.value;
  uniforms.milliner.value=hat?.userData.earcups?1:hat?.userData.lowDome&&!hat?.userData.knit703?2:0;
  const rim=hat?.userData.crown108;
  uniforms.rim108.value.set(rim?.lift*.001||0,rim?.top*.001||0,rim?.brim||0,rim?.open159?(coils159?3:2):rim?.bill?1:0);
  if(rim)fit(rim);
  else if(hat?.userData.knit703)female?c.set(1.568,.096,.111,-.018):c.set(1.665,.080,.097,-.021);
  else if(hat&&!hat.userData.earcups)female?c.set(1.592,.105,.133,-.016):c.set(1.684,.094,.112,-.021);
  else c.set(0,0,0,0);
  uniforms.nape703.value=hat?.userData.knit703 && !female ? .031 : 0;
  uniforms.frames70.value=glasses?1:0;
  uniforms.waves70.value.w=hair?(back?.37:1):0;
  if(!hairOnly&&!mat&&(hat||female&&(glasses||hair))){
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
 return {set,fit,patch,update,dispose}
}
