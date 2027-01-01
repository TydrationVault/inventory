// Display sectors are equal for readability. The server weights the results independently.
import * as T from './three.js?v=18a1fb25';
export const goldChance=.005;
export function sectors(count){
 const tau=Math.PI*2,gap=tau/(count+1),step=(tau-gap)/count;
 const edges=Array.from({length:count+1},(_,i)=>gap/2+i*step);
 return {edges,gap,step,middle:slot=>slot===count?0:edges[slot]+step/2}
}
export const tickets=sectors(12);

// A layered fan of shells above and around the wheel. One lazy draw per
// cabinet during fireworks, with no per-frame particle allocation.
export function fireworks6810(root,signal){
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let mesh,started;
 function build(){
  const count=matchMedia('(pointer:coarse)').matches?48:88;
  const geometry=new T.BufferGeometry();
  const motion=[],shell=[],position=[],tint=[];
  const colors=[0xffc32e,0xfffc9b,0x28e9fa,0xfb5286,0xffe595,0xe4a2ff];
  // Low salutes around the sign, followed by high volleys out over the sea.
  for(let i=0;i<26;i++){
   const side=i%2?-1:1;
   const low=i<6;
   const delay=i<2?0:i<18?.18*i:.13*(i-18)+3.28;
   const x=side*(low?2.01+i*.13:1.4+4.8*((i*7)%19)/19);
   const y=low?2.3+i*.41:4.2+((i*3)%7)*.87;
   const z=low?-.65:-2-(i%4);
   for(let j=0;j<count;j++){
    const angle=j*2.39996323+i,theta=1-2*(j+.5)/count;
    const mag=Math.sqrt(1-theta*theta),speed=(low?3.3:7.7)*(.55+((j*7)%11)*.045);
    const a=mag*Math.cos(angle)*speed,b=theta*speed,c=mag*Math.sin(angle)*speed;
    const col=new T.Color(colors[j%4===0?1:i%colors.length]);
    const time=delay+(j%8)*.004;
    for(const s of [-1,1,0]){
     position.push(s,low?.72:1,(j%3)*.016);
     shell.push(x,y,z,time);motion.push(a,b,c);tint.push(col.r,col.g,col.b)
    }
   }
  }
  for(const [k,v,n] of [['position',position,3],['shell',shell,4],['motion',motion,3],['tint',tint,3]])
   geometry.setAttribute(k,new T.BufferAttribute(new Float32Array(v),n));
  const material=new T.ShaderMaterial({
   depthWrite:false,transparent:true,side:T.DoubleSide,toneMapped:false,
   uniforms:{age:{value:0}},
   vertexShader:`attribute vec4 shell;
    attribute vec3 motion,tint;
    uniform float age;
    varying vec4 glow;
    void main(){
     float t=age-shell.w;
     float life=1.39+position.z*6.;
     float trail=1.-abs(position.x);
     if(t<0.||t>life){gl_Position=vec4(2.,2.,2.,1.);glow=vec4(0.);return;}
     float k=max(0.,t-trail*(.136+position.z));
     vec3 at=shell.xyz+motion*(1.-exp(-1.7*k))*.74;
     at.y+=.6*k-1.57*k*k;
     vec4 p=modelViewMatrix*vec4(at,1.);
     vec2 v=(modelViewMatrix*vec4(motion*1.26*exp(-1.7*k)+vec3(0.,.6-3.14*k,0.),0.)).xy;
     p.xy+=vec2(-v.y,v.x)/max(.001,length(v))*position.x*(.012+.49*position.z)*position.y;
     float fade=(1.-smoothstep(.58,life,t))*(.88+.12*cos(13.*t+motion.x*9.));
     glow=vec4(mix(tint,vec3(1.),.81*exp(-7.*t)+.19),fade*(1.-.95*trail));
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`varying vec4 glow;void main(){gl_FragColor=glow;
    #include <colorspace_fragment>
    }`
  });
  mesh=new T.Mesh(geometry,material);
  mesh.name='Jackpot • 26 volleys';mesh.frustumCulled=false;root.add(mesh);
  signal?.addEventListener('abort',()=>{
   root.remove(mesh);geometry.dispose();material.dispose()
  },{once:true})
 }
 function pop(){
  if(quiet.matches||signal?.aborted)return false;
  if(!mesh)build();
  mesh.visible=true;started=performance.now();mesh.material.uniforms.age.value=0;return true
 }
 function frame(now){
  if(!mesh?.visible)return;
  const age=(now-started)/1000;
  if(age>=6||quiet.matches){mesh.visible=false;return}
  mesh.material.uniforms.age.value=age
 }
 return {frame,pop}
}
