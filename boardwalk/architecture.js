// 5.9.1. The ranges below are vertex offsets in the shipped 5.9.0 coast.
// Reuse its stair buffers. No second download, separate meshes or extra draws.
import {flights,risers,lift517,entranceWidth} from './land.js?v=2612271115';
import {buildDock} from './dock.js?v=7f56554600';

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
 // Five crossings line up with the five rail openings and the doorways.
 // The other three paint groups would lead straight into the rail.
 move(15350,15428,-3.95,0);
 move(15428,15506,-.2,0);
 move(15506,15584,8,0);
 move(15662,15740,-2,0);
 move(15740,15818,4,0);
 // Keep the balcony sightline open from the central promenade.
 // This contiguous coast.bin block includes the post, both lights and finial.
 move(162294,163635,7,0);
 move(163635,164976,10.95,0); // clear the arena crossing and marquee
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
 // Use the original five pier sections. The first is ten metres wide
 // and its last plank extends to 7.015625, beyond the nominal 7 m joint.
 // Extend the actual sand surface out to the new wash line. These are
 // the four ground strips, spanning the full visible coast.
 for(let i=11894;i<11996;i++)if(p[3*i+2]===34)p[3*i+2]=60.1;
 const spans=[229007,230751,233343,235935,238527];
 for(const [j,base] of spans.entries()){
  const end=spans[j+1]||241119;
  if(j)move(base,end,0,27);
  for(let i=base;i<end;i++){
   const q=3*i,y=p[q+1],z=p[q+2],part=i-base;
   const pileZ=(j?27:0)+j*8+(z<(j?27:0)+j*8+3?1.02:5.02);
   if(!j&&part<380)p[q]*=entranceWidth(z)/5;
   if(part>=380&&part<800){
    // Cap timbers and piling heads move together. Feet remain on the sand.
    if(!j)p[q]*=entranceWidth(pileZ)/5;
    if(y>0)p[q+1]+=lift517(pileZ)
   }else if(part>=800&&part<968){
    // Short knee braces under the side girders, clear of the centre lane.
    const leg=j?3.5:4.5,inner=j?1.17:1.5;
    const strip=Math.floor((part-800)/28)%3;
    if(strip===1){p[q+1]=-12;continue}
    const side=strip===0?-1:1;
    const near=Math.abs(p[q])>(leg+inner)/2;
    const u=Math.abs(p[q])-(near?leg:inner);
    p[q]=side*((near?leg:leg-.66)+u)*(j?1:entranceWidth(pileZ)/5);
    p[q+1]=lift517(pileZ)+(near?.98:1.56)+y-(y>.8?1.355:.245)
   }else{
    // Keep lamp heads level and both ends of every timber at deck height.
    const lamp=part>=(j?1816:968);
    p[q+1]+=lift517(lamp?(j?27:0)+j*8+3.02:z)
   }
  }
 }
 for(let i=255207;i<258372;i++)p[3*i+1]+=lift517(2.77);
 // Keep the two viewing points on the flat section, between the lamps.
 move(262668,264151,.37,23);
 move(264151,265634,-.37,13);
 for(let i=262668;i<265634;i++)p[3*i+1]+=lift517(p[3*i+2]);
 // The coastal kit builds the replacement tower at towerShift.
 // Relocate the umbrella and deck chairs, with their companion mesh in life.js.
 move(300520,303126,-19,0);
 move(312725,314089,19,21);
 move(315125,316161,50,1); // beach ball clear of the sand passage
 // Move floor, ramp, roof, shell, stock and stools as one unit.
 // The deck and six stools now share the Tiki roof batch.
 for(const [a,b] of [[300520,301884],[303126,304490],[312725,314089]])raise(a,b,.25,1.4,1);
 // Anchor sidewalk seats against fenced stretches between the crossings.
 move(185681,186561,-5,-.6);
 move(186561,187441,13.5,-.6);
 move(187441,188321,3.5,-.6);
 // Re-seat the five original benches and lamps along rail sections. The
 // town-side approach now remains clear across the full length of the deck.
 for(const [a,b,dx] of [[192751,193120,-9],[201332,201701,-25.4],[206706,207075,16.16],[212080,212449,12],[217732,218101,0]])move(a,b,dx,3.44);
 for(const [a,b,dx] of [[193120,193695,-1.10],[198403,198978,0],[203777,204352,-9.50],[209429,210004,7.7],[214803,215378,1.10]])move(a,b,dx,4.02);
 move(190397,190675,-31.5,0,5/12); // stair gap between -64 and -59
 move(201054,201332,-7.5,0,7/12); // rail opening west of the pier arch
 move(206428,206706,7.5,0,7/12);
 move(226041,227524,-12,0); // telescope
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
 function beam(x,w,z,Z,y,Y,h,c,X=x){
  const l=x-w*.5,r=x+w*.5;
  const a=[l,y,z],b=[r,y,z],d=[X-w*.5,Y,Z],e=[X+w*.5,Y,Z];
  const A=[l,y+h,z],B=[r,y+h,z],D=[X-w*.5,Y+h,Z],E=[X+w*.5,Y+h,Z];
  quad(A,B,E,D,1,1,c);quad(a,b,e,d,1,-1,c);
  quad(a,A,D,d,0,-1,c);quad(b,B,E,e,0,1,c);
  quad(a,b,B,A,2,-1,c);quad(d,e,E,D,2,1,c)
 }
 for(const [l,r,top,end] of flights){
  const dir=Math.sign(end-top),dz=(end-top)/risers;
  const sections=Math.ceil((r-l)/(top===-6?8:5.4));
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
 // Return the stair rails into the pier. Follow both the taper and
 // the rising deck, finishing flush with the old rail at the second span.
 for(const side of [-1,1]){
  const x=z=>side*(entranceWidth(z)-.1),deck=z=>2+lift517(z);
  for(const z of [-.95,1,3,5,7.02]){
   const post=z<0?side*4.99:x(z);
   beam(post,z<0?.32:.154,z-.077,z+.077,deck(z),deck(z),1.05,[42,104,150])
  }
  for(const [z,Z] of [[-.95,1],[1,7.02]]){
   beam(x(z),.115,z,Z,deck(z)+.46,deck(Z)+.46,.081,[50,128,167],x(Z));
   beam(x(z),.145,z,Z,deck(z)+.95,deck(Z)+.95,.096,[239,218,182],x(Z))
  }
 }
 // Dark timber under the physical plank gaps. Keep the seams, without
 // flickering strips of sky or sand between the planks on low camera angles.
 // Do not interpolate a single face across a change in grade.
 for(const [r,z,Z] of [[65.99,-5.99,-1.01],[4.99,-1.02,1],[4.99,1,7.02],[3.99,7.02,8],[3.99,8,59],[3.99,59,66.015625]]){
  const h=1.976+lift517(z),H=1.976+lift517(Z);
  const R=r===4.99?entranceWidth(Z)-.01:r;
  quad([-r,h,z],[r,h,z],[R,H,Z],[-R,H,Z],1,1,[95,64,47]);
  // The underside faces the beach. A dedicated face keeps ordinary
  // backface culling for the rest of the coast and seals the lamp bases.
  quad([-r,h-.057,z],[r,h-.057,z],[R,H-.057,Z],[-R,H-.057,Z],1,-1,[160,111,72]);
  if(r>5)continue;
  beam(0,.18,z,Z,h-.34,H-.34,.29,[94,62,44]);
  for(const side of [-1,1]){
   const x=side*(r-.076),X=side*(R-.076);
   beam(x,.18,z,Z,h-.34,H-.34,.342,[119,78,54],X);
   quad([x+side*.092,h-.052,z],[x+side*.092,h+.005,z],[X+side*.092,H+.005,Z],[X+side*.092,H-.052,Z],0,side,[185,126,78])
  }
 }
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
  if(a>=305754&&a<311033)continue; // Replaced beach bar.
  if(a>=295868&&a<300520)continue; // Original lookout, stairs and pennant.
  // Omit the two low steps at the viewers. Their eyepieces are at
  // standing height and the promenade stays clear across six metres.
  if(a>=263969&&a<264151||a>=265452&&a<265634)continue;
  if(a>=15272&&a<15350||a>=15584&&a<15662||a>=15818&&a<15896)continue;
  if(a>=257182&&a<257208)continue; // remaining ticket-booth foot in front of the arch
  if(a>=11980&&a<=135455&&Math.max(p[a*3+2],p[b*3+2],p[c*3+2])< -25.1 && Math.max(p[a*3+1],p[b*3+1],p[c*3+1])>.034)continue;
  // Preserve the extended 66 m approach but retire the old end span.
  if(a>=241119&&a<243711||a>=317197&&a<318233)continue;
  // Retire the old mid-lane legs. The clear-span edge bents above the
  // beach now come from buildHarbor and share the collision positions.
  if(a>=229007&&a<241119&&spans.some(base=>
   a>=base+260&&a<base+380||
   a>=base+380&&a<base+968&&(p[a*3+2]>3&&p[a*3+2]<62||
    a>=base+800&&Math.floor((a-base-800)/28)%3===1)))continue;
  idx[end++]=a;idx[end++]=b;idx[end++]=c
 }
 return idx.subarray(0,end)
}
