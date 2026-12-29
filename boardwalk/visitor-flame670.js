import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,ShaderMaterial,Vector3} from './three.js?v=18a1fb25';

function fireVolume(){
 const points=[],profile=[],triangles=[];
 const rings=8,sides=10;
 for(let tongue=0;tongue<5;tongue++){
  const phi=tongue*2.39996,base=tongue*.014+.05,tip=.61-.064*tongue;
  const sx=Math.cos(phi),sz=Math.sin(phi),start=points.length/3;
  for(let ring=0;ring<=rings;ring++){
   const u=ring/rings,r=(.13+.031*Math.sin(Math.PI*u))*(1-u)**.77+.005;
   for(let side=0;side<=sides;side++){
    const swirl=side/sides*Math.PI*2+.44*u;
    points.push(sx*(base+.115*u*u)+r*Math.cos(swirl),-.11+tip*u,sz*(base+.092*u*u)+r*Math.sin(swirl));
    profile.push(u,tongue*.73,side/sides);
    if(ring&&side){
     const a=start+ring*(sides+1)+side,b=a-sides-1;
     triangles.push(b-1,b,a-1,b,a,a-1)
    }
   }
  }
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new BufferAttribute(new Float32Array(points),3));
 geometry.setAttribute('fireInfo',new BufferAttribute(new Float32Array(profile),3));
 geometry.setIndex(triangles);
 return geometry
}

export function visitorFlame670(scene){
 if(!scene)return;
 const geo=fireVolume(),uniforms={time:{value:0}};
 const material=new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false,
  vertexShader:'uniform float time;attribute vec3 fireInfo;varying vec3 vFire;void main(){vFire=fireInfo;vec3 p=position;float t=time*7.0+fireInfo.y*5.2;float u=fireInfo.x;p.x+=sin(t+u*4.6)*u*u*.13;p.z+=cos(t*.79+u*5.2)*u*u*.10;p.y*=.91+.12*sin(t+u*3.2);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float time;varying vec3 vFire;void main(){float u=vFire.x;float flow=.5+.5*sin(u*13.0-time*9.0+vFire.y*4.1+sin(vFire.z*6.283)*2.0);vec3 core=vec3(1.,.94,.57);vec3 amber=vec3(1.,.43,.047);vec3 ember=vec3(.95,.11,.02);vec3 c=mix(core,amber,smoothstep(.13,.59,u+.12*flow));c=mix(c,ember,smoothstep(.51,1.0,u));float fade=smoothstep(0.,.095,u)*(1.-smoothstep(.72,1.,u));gl_FragColor=vec4(c,fade*(.35+.40*flow));}'
 });
 const flames=new Map(),anchor=new Vector3(),still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {
  draw(now,cam,returning,watching){
   uniforms.time.value=still?.matches?0:(now%60000)*.001;
   for(const [g,mesh] of flames){
    const entry=returning.get(g);
    if(!entry||entry.depart){mesh.removeFromParent();flames.delete(g)}
   }
   for(const [g,entry] of returning){
    if(entry.depart)continue;
    let mesh=flames.get(g);
    if(!mesh){
     mesh=new Mesh(geo,material);mesh.name='Super Punch visitor flame';
     mesh.frustumCulled=false;flames.set(g,mesh);scene.add(mesh)
    }
    mesh.visible=watching&&g.root.visible;
    if(!mesh.visible)continue;
    if(g.model.crown)g.model.crown(anchor);
    else if(g.crown671)anchor.copy(g.crown671);

    if(!g.model.crown&&!g.crown671){anchor.copy(g.root.position);anchor.y+=(entry.route.swim?.28:1.7)*g.s}
    mesh.position.copy(anchor);
    mesh.rotation.y=g.heading||0;
    // Lean with the movement instead of turning the effect towards the camera.
    mesh.rotation.x=-Math.min(.38,(g.speed||0)*.034);
    mesh.scale.setScalar(g.s*1.02)
   }
  },
  dispose(){
   for(const mesh of flames.values())mesh.removeFromParent();
   flames.clear();material.dispose();geo.dispose()
  }
 }
}
