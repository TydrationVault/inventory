// Size in metres in the bind frame of each arm. The two hands are
// asymmetric scans. Measure their axes separately, exactly as for a band.
const smooth=(a,b,x)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return t*t*(3-2*t)
};
function frame(sk,side){
 const bind=k=>{
  const i=sk.bones.findIndex(b=>b.name===side+k);
  return sk.bones[i].position.clone().setFromMatrixPosition(sk.boneInverses[i].clone().invert())
 };
 const root=bind('Hand'),up=bind('ForeArm').sub(root).normalize();
 const width=bind('HandIndex1').sub(bind('HandPinky1'));
 const depth=width.clone().crossVectors(width,up).normalize();
 if(depth.z>0)depth.negate();
 width.crossVectors(up,depth).normalize();
 // Use the same inward-positive coordinate on either side.
 if(side==='Right')width.negate();
 return {root,up,width,depth,forearm:sk.bones.findIndex(b=>b.name===side+'ForeArm')}
}
export function handFrames(sk){
 return [frame(sk,'Left'),frame(sk,'Right')]
}
// SleeveSkin is a separate, overlapping forearm on short-sleeved tops.
// Cuffed tops instead have a tapered lining on the fused actor. Restore
// an elliptical section through the carpal bones on the visible surfaces,
// extending only the hidden join beneath the turned edge.
export function handSection(out,x,y,z,female,hand){
 const side=+(x<0),{root,up,width,depth}=hand.frames[side];
 const a=x-root.x,b=y-root.y,c=z-root.z;
 const d=a*up.x+b*up.y+c*up.z;
 if(d>.107||d<-.225)return false;
 let u=a*width.x+b*width.y+c*width.z,v=a*depth.x+b*depth.y+c*depth.z;
 if(u*u+v*v>.0144)return false;
 const full=hand.long?.[side],original=hand.stock&&!full,sleeve=hand.arm;
 let dx=0,dz=0,dy=0;
 if(!sleeve){
  // Ease the palm and knuckles, feathering out before the fingertip.
  // Closing axes, grip markers and the stretch across the pad stay fixed.
  const palm=smooth(.022,.064,-d)*(1-smooth(.093,.163,-d));
  const line=(side?.011:.005)+.012*smooth(.072,.126,-d);
  dx=-(u-line)*(female?.091:.098)*palm;
  dz=-v*.068*palm;
  dy=.0028*smooth(.030,.106,-d)*(1-smooth(.12,.178,-d))
 }
 if(!original&&d>-.061){
  const beyond=smooth(.042,.091,d);
  const junction=sleeve?smooth(-.013,.006,d):smooth(-.061,-.020,d);
  const reach=sleeve||full?.098:female?.046:.026;
  const fade=sleeve?1-smooth(.041,reach,d):hand.stock?1-smooth(.056,.089,d):full?1:1-smooth(.012,reach,d);
  const fill=junction*fade;
  if(fill>0){
   // Let the two styloids lead into the palm at different heights.
   const across=(female?.004:.001)+.003*smooth(.002,.034,-d);
   const pad=smooth(-.011,.066,-d);
   const radius=(female?.0235:.028)+(female?.018:.021)*pad+.003*beyond;
   const thickness=(female?.019:.0215)+(female?.006:.005)*pad+.003*beyond;
   const off=sleeve?(female?.0045:.0004):full?(female?(side?.011:.005):(side?.014:.010)):
     (female?(side?.011:.006):.009)*smooth(-.009,.033,-d);
   const mid=sleeve?(female?-.001:.0002):full?(female?.002:.001):0;
   const A=u-off,B=v-mid;
   const r=Math.hypot(A/radius,B/thickness);
   if(r>.17){
    const scale=1/Math.max(.38,r);
    const settle=(sleeve?.94:full?.93+.05*smooth(.002,.013,d):.93)*fill;
    dx+=settle*(across+A*scale-u-dx);
    dz+=settle*(B*scale-v-dz)
   }
  }
 }
 if(!dx&&!dy&&!dz)return false;
 out.x=x+width.x*dx+depth.x*dz+up.x*dy;
 out.y=y+width.y*dx+depth.y*dz+up.y*dy;
 out.z=z+width.z*dx+depth.z*dz+up.z*dy;
 return true
}
// The scanned cuffs contain hard normals from the old fabric edge.
// Blend the two skin surfaces before the normal map, matching the
// turned edge pigment where the short sleeve forearm overlaps the hand.
export function wristFinish(g,p,hand,i,j){
 const {position:P,normal:N,tangent:T}=g.attributes;
 const v=P.array,n=N.array,t=T?.array;
 const x=v[i],y=v[i+1],z=v[i+2],side=+(x<0);
 if(hand.stock&&!hand.long?.[side])return;
 const {root,up,width,depth}=hand.frames[side];
 const a=x-root.x,b=y-root.y,c=z-root.z;
 const d=a*up.x+b*up.y+c*up.z;
 if(d<-.043||d>.083)return;
 if(hand.arm&&g.attributes.color){
  const color=g.attributes.color.array,edge=1-smooth(.032,.075,d);
  color[i]+=edge*(.94-color[i]);
  color[i+1]+=edge*(.96-color[i+1]);
  color[i+2]+=edge*(1-color[i+2])
 }
 const u=a*width.x+b*width.y+c*width.z-(p.female?.004:.001);
 const f=(a*depth.x+b*depth.y+c*depth.z)*(p.female?1.53:1.70);
 const inv=1/Math.max(.003,Math.hypot(u,f));
 const axial=.26*smooth(-.002,.052,-d)-.087*smooth(.032,.071,d);
 const weight=.993*smooth(-.032,-.005,d)*(1-smooth(.032,.074,d));
 const nx=n[i]*(1-weight)+weight*((u*width.x+f*depth.x)*inv+axial*up.x);
 const ny=n[i+1]*(1-weight)+weight*((u*width.y+f*depth.y)*inv+axial*up.y);
 const nz=n[i+2]*(1-weight)+weight*((u*width.z+f*depth.z)*inv+axial*up.z);
 const r=1/Math.hypot(nx,ny,nz);
 if(!Number.isFinite(r))return;
 n[i]=nx*r;n[i+1]=ny*r;n[i+2]=nz*r;
 if(t){
  const dot=t[j]*n[i]+t[j+1]*n[i+1]+t[j+2]*n[i+2];
  const tx=t[j]-dot*n[i],ty=t[j+1]-dot*n[i+1],tz=t[j+2]-dot*n[i+2];
  const k=1/Math.hypot(tx,ty,tz);
  if(Number.isFinite(k)){t[j]=tx*k;t[j+1]=ty*k;t[j+2]=tz*k}
 }
}

// A watch moves with the forearm. Keep the carpus under the band
// on the same joint. Retain the authored hand weights below it,
// including all finger and prop contact vertices.
export function bandWeights(g,hand){
 if(!hand.long?.[0]&&!hand.long?.[1])return;
 const {position,skinIndex,skinWeight}=g.attributes;
 if(!skinIndex||!skinWeight)return;
 const p=position.array,ids=skinIndex.array,w=skinWeight.clone();
 const weights=w.array;
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const side=+(p[i]<0);
  if(!hand.long[side]||p[i+1]<.810||p[i+1]>1.116||Math.abs(p[i])<.264)continue;
  const {root,up,forearm}=hand.frames[side];
  const a=p[i]-root.x,b=p[i+1]-root.y,c=p[i+2]-root.z;
  if(a*a+b*b+c*c>.0115)continue;
  const d=a*up.x+b*up.y+c*up.z;
  if(d<-.012||d>.09)continue;
  let k=j;
  while(k<j+4&&ids[k]!==forearm)k++;
  if(k===j+4)continue;
  const blend=smooth(-.012,.006,d);
  for(let m=j;m<j+4;m++)weights[m]*=1-blend;
  weights[k]+=blend
 }
 g.setAttribute('skinWeight',w)
}
