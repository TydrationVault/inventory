import {packedBounds,protectMove} from './site-plan.js';
import {pierPlan} from './layout.js?v=0728212e06';
// 5.9.1. The ranges below are vertex offsets in the shipped 5.9.0 coast.
// Keep the original IDs through the boat and pavement extraction passes.
import {lift517} from './land.js?v=2612271115';
import {loungeShifts} from './beach.js?v=7f56554600';


export function upgradeCoast(p,color,norm,idx){
 if(p.length!==330882*3||idx.length!==444972)throw Error('Boardwalk scenery and geometry versions differ');
 function move(a,b,tx,tz,sx=1,sz=1){
  protectMove(packedBounds(p,a,b,tx,tz,sx,sz),a);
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
 // Extend the real beach plane to the wash line.
 for(let i=11894;i<11996;i++)if(p[3*i+2]===34)p[3*i+2]=60.1;
 // Keep the two viewing points on the flat section, between the lamps.
 move(262668,264151,pierPlan.stem-3.63,23);
 move(264151,265634,3.63-pierPlan.stem,13);
 for(let i=262668;i<265634;i++)p[3*i+1]+=lift517(p[3*i+2]);
 // The coastal kit builds the replacement tower on its braced stilts.
 // Relocate the umbrella and deck chairs, with their companion mesh in life.js.
 move(300520,303126,...loungeShifts[1]);
 move(303126,305754,...loungeShifts[3]);
 move(312725,314089,19,21);
 move(315125,316161,50,1); // beach ball clear of the sand passage
 // Move floor, ramp, roof, shell, stock and stools as one unit.
 // The deck and six stools now share the Tiki roof batch.
 for(const [a,b] of [[300520,301884],[303126,304490],[312725,314089]])raise(a,b,.25,1.4,1);
 // Anchor sidewalk seats against fenced stretches between the crossings.
 move(185681,186561,-5,-.6);
 move(186561,187441,13.5,-.6);
 move(187441,188321,3.5,-.6);
 // The full-length boardwalk, sloping pier and all three beach
 // entrances replace the previous segmented deck, furniture, lamps,
 // telescope, staircase and two high stair landings in coast.bin.
 let cursor=300840;
 for(const [a,b] of [[311688,332352],[332460,335640],[351174,353724],[353904,354408],[355068,355104],[360450,364338],[400746,444972]]){
  idx.copyWithin(cursor,a,b);cursor+=b-a;
 }
 // Replace only the rear block. Keep the road, crosswalk, and pavement.
 // Whole faces rather than a Y clip, so no floating windows or old posts.
 let end=0;
 for(let i=0;i<cursor;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2];
  if(a>=172243&&a<185681)continue; // Retired scoop, visitor bays and octagonal café.
  if(a>=305754&&a<311033)continue; // Replaced beach bar.
  if(a>=295868&&a<300520)continue; // Original lookout, stairs and pennant.
  // Omit the two low steps at the viewers. Their eyepieces are at
  // standing height and the middle of the promenade stays clear.
  if(a>=263969&&a<264151||a>=265452&&a<265634)continue;
  if(a>=15272&&a<15350||a>=15584&&a<15662||a>=15818&&a<15896)continue;
  if(a>=257182&&a<257208)continue; // remaining ticket-booth foot in front of the arch
  if(a>=11980&&a<=135455&&Math.max(p[a*3+2],p[b*3+2],p[c*3+2])< -25.1 && Math.max(p[a*3+1],p[b*3+1],p[c*3+1])>.034)continue;
  // Rails, posts, braces and lamps on the prebuilt wide stem are
  // replaced together. Never leave an old piling in the ATV crossing.
  if(a>=188321&&a<243711||a>=317197&&a<318233)continue;
  idx[end++]=a;idx[end++]=b;idx[end++]=c
 }
 return idx.subarray(0,end)
}
