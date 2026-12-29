import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry} from './three.js?v=18a1fb25';

export function visitorFlame670(scene){
 if(!scene)return;
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=112;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const halo=ctx.createRadialGradient(47,70,9,47,64,46);
 halo.addColorStop(0,'#ffc23082');halo.addColorStop(1,'#ff470000');
 ctx.fillStyle=halo;ctx.fillRect(0,0,96,112);
 const fire=ctx.createLinearGradient(0,10,0,102);
 fire.addColorStop(0,'#ff5929');fire.addColorStop(.59,'#ff7815');fire.addColorStop(1,'#ffd552');
 ctx.fillStyle=fire;ctx.beginPath();ctx.moveTo(49,98);
 ctx.bezierCurveTo(17,98,13,67,28,47);
 ctx.bezierCurveTo(26,60,39,63,37,41);
 ctx.bezierCurveTo(34,22,56,20,57,7);
 ctx.bezierCurveTo(68,27,50,41,67,57);
 ctx.bezierCurveTo(73,54,73,44,71,38);
 ctx.bezierCurveTo(95,66,84,98,49,98);ctx.fill();
 const core=ctx.createLinearGradient(0,54,0,100);
 core.addColorStop(0,'#ffc641');core.addColorStop(1,'#fff4bb');
 ctx.fillStyle=core;ctx.beginPath();ctx.moveTo(50,94);
 ctx.bezierCurveTo(28,94,34,72,47,64);
 ctx.bezierCurveTo(47,75,57,63,56,55);
 ctx.bezierCurveTo(75,73,71,92,50,94);ctx.fill();
 const map=new CanvasTexture(canvas),geo=new PlaneGeometry(1,1);
 const material=new MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,alphaTest:.02});
 const flames=new Map(),still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {
  draw(now,cam,returning,watching){
   for(const [g,mesh] of flames){
    const entry=returning.get(g);
    if(!entry||entry.depart){mesh.removeFromParent();flames.delete(g)}
   }
   for(const [g,entry] of returning){
    if(entry.depart)continue;
    let mesh=flames.get(g);
    if(!mesh){
     mesh=new Mesh(geo,material);mesh.name='Super Punch visitor flame';
     flames.set(g,mesh);scene.add(mesh)
    }
    mesh.visible=watching&&!entry.route.swim&&g.root.visible;
    if(!mesh.visible)continue;
    const breath=still?.matches?0:Math.sin(now*.014+(g.id||0)*1.4);
    mesh.position.copy(g.root.position);mesh.position.y+=2.17*g.s+.036*breath;
    mesh.quaternion.copy(cam.quaternion);mesh.rotateZ(.088*breath);
    mesh.scale.set(.58-.034*breath,.86+.075*breath,1)
   }
  },
  dispose(){
   for(const mesh of flames.values())mesh.removeFromParent();
   flames.clear();material.dispose();map.dispose();geo.dispose()
  }
 }
}
