// 5.9.1. The ranges below are vertex offsets in the shipped 5.9.0 coast.
// Reuse its stair buffers. No second download, separate meshes or extra draws.
import {flights,risers} from './land.js?v=e83d9f95';
import {towerShift} from './beach.js?v=e83d9f95';
import {buildDock} from './dock.js?v=e83d9f95';

export function upgradeCoast(p,color,norm,idx){
 if(p.length!==330882*3||idx.length!==444972)throw Error('Boardwalk scenery and geometry versions differ');
 function move(a,b,tx,tz,sx=1,sz=1){
  for(let i=a*3;i<b*3;i+=3){p[i]=p[i]*sx+tx;p[i+2]=p[i+2]*sz+tz}
 }
 // Raise the roof, glazing and hinged awnings together. The counter and
 // merchandise stay at hand height. Origins are sea level, including piers.
 function raise(a,b,low,high,up){
  for(let i=a*3+1;i<b*3;i+=3)p[i]+=up*Math.min(1,Math.max(0,(p[i]-low)/(high-low)))
 }
 // Keep the balcony sightline open from the central promenade.
 // This contiguous coast.bin block includes the post, both lights and finial.
 move(162294,163635,7,0);
 // Shops, including signs and striped awnings. Keep pavement displays intact.
 for(const [a,b] of [[81293,86077],[86664,90936],[91370,95965],[97085,101858],[102530,107410],[108806,109484]])raise(a,b,1.18,3.54,1.36);
 for(const [a,b] of [[84743,85239],[90114,90706],[95143,95735],[101036,101628],[106588,107180]]){
  // Preserve the slant of the awning by removing the door-frame stretch.
  for(let i=a*3+1;i<b*3;i+=3)p[i]=1.18+(p[i]-1.18)/(1+1.36/2.36)+1.4
 }
 // Move the bandstand off the new lower landing and leave a promenade behind.
 move(166317,172243,-54*.22,-13.91+11.95*.78,.78,.78);
 raise(166317,172243,1.2,2.94,.8);
 raise(172243,176816,1.16,1.87,1.55); // ice cream
 raise(176816,180480,1.04,2.00,1.38); // shelter
 raise(180480,185681,1.32,2.08,1.36); // café
 // Recess the three longitudinal stringers into the depth of the deck
 // across the ATV lane. These indexed sections stop at the next supports.
 for(const [i,j] of [[233605,233725],[236197,236317]])for(let n=i;n<j;n++){
  const y=p[3*n+1];
  if(y>=1.67&&y<1.922)p[3*n+1]=1.89+(y-1.67)*.11
 }
 // Whole lifeguard tower, including stair and roof flag, in coast.bin.
 move(295868,300520,...towerShift);
 // Relocate the umbrella and deck chairs, with their companion mesh in life.js.
 move(300520,303126,-19,0);
 // Move floor, ramp, roof, shell, stock and stools as one unit.
 move(305754,311033,4.5,-8.5);
 raise(306992,310427,1.72,2.41,1.41); // beach bar
 for(const [a,b] of [[300520,301884],[303126,304490],[312725,314089]])raise(a,b,.25,1.4,1);
 // Re-seat the five original benches and lamps along rail sections. The
 // town-side approach now remains clear across the full length of the deck.
 for(const [a,b,dx] of [[192751,193120,-10],[201332,201701,-8],[206706,207075,10],[212080,212449,12],[217732,218101,0]])move(a,b,dx,3.44);
 for(const [a,b,dx] of [[193120,193695,-1.10],[198403,198978,0],[203777,204352,-9.50],[209429,210004,0],[214803,215378,1.10]])move(a,b,dx,4.02);
 move(201054,201332,-7.5,0,7/12); // rail opening west of the pier arch
 move(206428,206706,7.5,0,7/12);
 move(226041,227524,-3,0); // telescope
 let vertex=218101,cursor=300840;
 function quad(a,b,c,d,axis,sign,col){
  if(vertex+4>226041||cursor+6>311688)throw Error('Stair mesh too large');
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],r=c[0]-a[0],s=c[1]-a[1],t=c[2]-a[2];
  const n=[v*t-w*s,w*r-u*t,u*s-v*r],flip=n[axis]*sign<0;
  const scale=(flip?-127:127)/Math.hypot(...n);
  const first=vertex;
  for(const point of [a,b,c,d]){
   const k=vertex*3;
   p.set(point,k);
   for(let j=0;j<3;j++){norm[k+j]=Math.round(n[j]*scale);color[k+j]=(col[j]/255)**2.2}
   vertex++
  }
  for(const i of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3])idx[cursor++]=first+i;
 }
 function beam(x,w,z,Z,y,Y,h,c){
  const l=x-w*.5,r=x+w*.5;
  const a=[l,y,z],b=[r,y,z],d=[l,Y,Z],e=[r,Y,Z];
  const A=[l,y+h,z],B=[r,y+h,z],D=[l,Y+h,Z],E=[r,Y+h,Z];
  quad(A,B,E,D,1,1,c);quad(a,b,e,d,1,-1,c);
  quad(a,A,D,d,0,-1,c);quad(b,B,E,e,0,1,c);
  quad(a,b,B,A,2,-1,c);quad(d,e,E,D,2,1,c)
 }
 for(const [l,r,top,end] of flights){
  const dir=Math.sign(end-top),dz=(end-top)/risers;
  const sections=Math.ceil((r-l)/4.8);
  for(let i=0;i<risers;i++){
   const z=top+i*dz,Z=z+dz,y=2-(i+.5)*2/risers,Y=i===risers-1?0:y-2/risers;
   for(let j=0;j<sections;j++){
    const left=l+(r-l)*j/sections,right=l+(r-l)*(j+1)/sections;
    const t=(17*i+13*j)%19-9;
    quad([left,y,z],[right,y,z],[right,y,Z],[left,y,Z],1,1,[179+t,139+t,98+t]);
    quad([left,y,Z],[right,y,Z],[right,Y,Z],[left,Y,Z],2,dir,[127+t,96+t,68+t]);
   }
   // Separate planks with worn blond edges and a dark contact strip.
   const a=Z-dir*.031;
   quad([l,y+.002,a],[r,y+.002,a],[r,y+.002,Z],[l,y+.002,Z],1,1,[209,167,116]);
   quad([l,y,Z+dir*.002],[r,y,Z+dir*.002],[r,y-.038,Z+dir*.002],[l,y-.038,Z+dir*.002],2,dir,[97,69,49]);
   for(const x of [l,r])quad([x,0,z],[x,y,z],[x,y,Z],[x,0,Z],0,x===l?-1:1,[129,99,70]);
  }
  quad([l,2,top],[r,2,top],[r,2-1/risers,top],[l,2-1/risers,top],2,dir,[122,90,65]);
  for(const x of [l+.07,r-.07]){
   const lo=Math.min(top,end),hi=Math.max(top,end);
   const height=z=>2*(end-z)/(end-top);
   for(const f of [.04,.5,.96]){
    const z=lo+f*(hi-lo),y=height(z)-.12;
    beam(x,.115,z-.055,z+.055,y,y,1.08,[42,94,120]);
    beam(x,.145,z-.071,z+.071,y+1.075,y+1.075,.05,[196,160,106])
   }
   for(const h of [.4,.91])beam(x,.105,lo+.08,hi-.08,height(lo+.08)+h,height(hi-.08)+h,h>.5?.105:.065,h>.5?[214,178,126]:[50,120,149])
  }
 }
 // Dark timber under the physical plank gaps. Keep the seams, without
 // flickering strips of sky or sand between the planks on low camera angles.
 for(const [r,z,Z] of [[65.99,-5.99,-1.01],[4.98,-1.02,7],[3.98,7,44]]){
  quad([-r,1.976,z],[r,1.976,z],[r,1.976,Z],[-r,1.976,Z],1,1,[95,64,47])
 }
 // Terminate the original pier at the new tangent. The final spans of
 // handrail still have both end caps and meet the circular perimeter.
 for(let j=241275*3+2;j<241301*3;j+=3)p[j]=Math.min(44,p[j]);
 for(let j=242087*3+2;j<242875*3;j+=3)p[j]=39.023+(p[j]-39.023)*.69;
 // Keep the arch, its posts and arch bulbs. Omit both ticket windows,
 // their braces and trim, the striped booth farther along the pier, three
 // redundant planks, the square deck, pavilion and rides. Keep all boats.
 for(const [a,b] of [[311688,332352],[332460,335640],[351174,353724],[353904,354408],[355068,355104],[360450,364338],[400746,444972]]){
  idx.copyWithin(cursor,a,b);cursor+=b-a;
 }
 cursor=buildDock(p,color,norm,idx,cursor);
 // Replace only the rear block. Keep the road, crosswalk, and pavement.
 // Whole faces rather than a Y clip, so no floating windows or old posts.
 let end=0;
 for(let i=0;i<cursor;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2];
  if(a>=11980&&a<=135455&&Math.max(p[a*3+2],p[b*3+2],p[c*3+2])< -25.1 && Math.max(p[a*3+1],p[b*3+1],p[c*3+1])>.034)continue;
  idx[end++]=a;idx[end++]=b;idx[end++]=c
 }
 return idx.subarray(0,end)
}
