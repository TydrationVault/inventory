import {lane,greens,center,cap,level} from './greens.js';
export {greens,center,level};
const {sin,cos,PI,exp,abs,hypot}=Math;
const shape=(v,w=.91)=>v.map((x,i)=>[x,Array.isArray(w)?w[i]:w*(i===0||i===v.length-1?1.12:1)]);
const hump=(x,a,w)=>exp(-(((x-a)/w)**2));
const ramp=(x,a,d)=>cap((x-a)/d);
function crest(x,a,d,k){return k*sin(PI*ramp(x,a,d))**2}
const lip=(x,a,d,H)=>x<a?0:x<a+d?H*((x-a)/d)**1.7:H*cap(1-(x-a-d)*2.7);
const curve=(a,b,kind)=>[a,-b,a+.34,b,kind,.15]
lane(2,'Loop the Lagoon',2,-15.55,6.7,-6,5.94,shape([0,0,0,0,0,0,0],[1.21,1.02,.965,.965,.965,1.16,1.21]),{
 loop:{x:2.69,R:.602,offset:.212,half:.17,neck:.68,wing:.12},
 rail:'brick',hint:'Line up with the green entrance. Carry the ball all the way around the loop.'
});
lane(3,'Shark Bite',2,-17.05,.27,-65,5.15,shape([.22,.09,-.1,0,.16,0]),{walls:[...[-1,1].flatMap(d=>[[3.29,d*.49,4.31,d*.49,'stone',.61],[3.29,d*.49,3.32,d*.89,'stone',.66],[4.31,d*.49,4.29,d*.91,'stone',.66]])],shell:true,floor:(x,z)=>crest(x,1,1.45,.094)*hump(z,-.72,.59)+crest(x,1.66,3.24,.084),hint:'Putt through the jaws or take the right bank.'});
lane(4,'Crooked Coast',2,-9.1,-.25,154,5.85,shape([-.57,-.7,.35,.73,-.28,-.71,.47],[.77,.81,.85,1,.97,.79,.9]),{rail:'brick',floor:(x,z)=>crest(x,.33,5.12,.263)+crest(x,.68,2.23,.095)*hump(z,-.05,.73)+crest(x,3.16,2.18,.135)*hump(z,-.96,.66),hint:'Play the bends or ricochet off the second wall.'});
lane(5,'Windmill Wharf',3,-.1,-7.27,189,5.56,shape([.25,.14,.07,-.35,-.14,.28],1.15),{rotor:{x:2.79,z:.14,H:1.48,R:1.473,rate:1.06,n:4},posts:[[3.59,-.66,.2],[3.59,.75,.20]],floor:(x,z)=>crest(x,.56,1.93,.095)*hump(z,.73,.58),hint:'Wait for the sails or aim wide on the left.'});
lane(6,'Pier Pilings',2,-8.62,-7.5,161,5.56,shape([.2,-.42,.14,-.12,.08],1.18),{posts:[[1.4,.16,.24],[2.25,-.67,.2],[3,.55,.22],[3.65,-.21,.26],[4.33,.87,.24]],rail:'wood',floor:(x,z)=>crest(x,.41,4.68,.13)*(.67+.33*cos(2*z+2*x)),hint:'Thread the pilings or bank along the rail.'});
lane(7,"Whale’s Wake",3,-17.23,-7.59,-128,5.83,shape([.52,-.33,-1.1,-1.15,-.56,.68],.91),{water:true,hazard:(x,z)=>hypot(x-3,z-.27)<1?'water':null,floor:(x,z)=>lip(x,.67,1.14,.275)*hump(z,.22,.4),hint:'Skirt the lagoon. Use the lip to clear the inlet.'});
lane(8,"Smuggler’s Cave",2,-15.89,-14.34,9,6.8,shape([.36,.45,-.44,-.32,-.21,.11],1.05),{posts:[[3.88,.44,.29,'stone'],[3.88,-1.11,.26,'stone']],floor:x=>crest(x,1.45,3.85,.245),hint:'Stay high through the cave or ride the side slope.'});
lane(9,'Sandcastle Siege',3,-5.28,-14.55,2,7.15,shape([.45,-.3,-.27,.22,.07,-.45],1.23),{posts:[[3.5,-.73,.27,'stone'],[3.5,.73,.27,'stone']],floor:x=>.31*ramp(x,2.1,1.25)-.18*ramp(x,4,2.4),hint:'Carry the drawbridge or use the outer bank.'});
lane(10,'Riptide Spiral',3,5.3,-14.43,8,7.05,shape([.43,.18,-.55,-.5,.21,.85,0],[.86,1,1.05,1.22,1.55,1.47,1.52]),{walls:Array.from({length:22},(_,i)=>{const p=j=>[6.36+cos(j*.183-1.71)*(1.45-j*.034),.28+sin(j*.183-1.71)*(1.45-j*.034)];return [...p(i),...p(i+1),'brick',.18]}),floor:(x,z)=>crest(x,.8,2,.18)+.053*hump(x,4,1)*z,hint:'Follow the outside curve or bank inside the spiral.'});
lane(11,'Hidden Falls',2,15.48,-14.2,24,6.61,shape([.2,.59,.12,-.5,-.55,.41],1.03),{water:true,hazard:(x,z)=>hypot(x-2.87,z+1.33)<1.04?'water':null,floor:(x,z)=>lip(x,1.2,1.2,.25)*hump(z,-.47,.45),hint:'Follow the dry shore or jump the corner.'});
lane(12,'Lost Atlantis',3,8.7,-7.12,-16,5.69,shape([-.33,-.52,.22,.46,-.15,.04],1.14),{posts:[[1.45,-.12,.16,'stone'],[2.64,-.62,.184,'stone'],[2.64,1.02,.184,'stone'],[4.22,.24,.21,'stone']],floor:x=>crest(x,.7,2.05,.13),hint:'Bank through the ruins or split the columns.'});
lane(13,'Molten Mountain',3,17.42,-7.09,51,5.92,shape([.31,-.49,-1.03,-.82,-.13,.44],1.02),{hazard:(x,z)=>hypot(x-3,z-.27)<1?'lava':null, floor:(x,z)=>lip(x,.86,1.24,.32)*hump(z,.02,.59),hint:'Putt around the lava or take the ramp.'});
lane(14,'Lighthouse Landing',2,17.18,.36,123,5.81,shape([.04,-.42,-1,-.86,.11,.5],.95),{posts:[[3,.52,.68,'stone']],floor:(x,z)=>crest(x,.46,4.98,.143)*(1+.75*z),hint:'Aim above the break around the light.'});
lane(15,"Captain’s Wheel",3,8.8,-.18,197,5.84,shape([-.32,-.07,-.38,-.04,.26],1.16),{rotor:{x:3,z:.51,H:1.07,R:1.1,rate:.76,n:8},water:true,hazard:(x,z)=>z>.46&&abs(x-3)<.69?'water':null,floor:(x,z)=>crest(x,.54,1.86,.083)*hump(z,-.58,.66),hint:'Use the dry edge or time the paddles.'});
lane(16,'Breakwater Bridge',3,.06,-.09,161,5.66,shape([.4,.05,-.33,-.07,.27],[1.03,.92,.94,.92,1.04]),{floor:x=>crest(x,.84,4,.59),water:true,hazard:(x,z)=>abs(x-2.88)<.8&&abs(z+.3)>.76?'water':null,rail:'wood',hint:'Ease over the crown or jump the downslope.'});
lane(17,'The Shipwreck',3,15.02,7.12,-13,6.67,shape([-.34,.12,.61,.5,-.11,.55],1.05),{posts:[[2.55,-.56,.46],[3.94,-.37,.31],[4.61,.56,.23]],walls:[[1.34,.52,1.8,1.08,'wood',.15]],floor:x=>crest(x,2.51,2.48,.205),rail:'wood',hint:'Bank off the bow or cut across the wreck.'});
lane(18,"Dead Man’s Treasure",3,15,12.7,172,7.19,shape([.22,-.49,.22,.78,.21,-.64,-.29,.13],1.08),{walls:[[2,-1,2.56,-.01,'metal',.135],[4.1,1.18,4.42,.36,'metal',.145]],floor:(x,z)=>lip(x,1.17,1.04,.21)*hump(z,-.44,.48)+crest(x,3.6,2.83,.22),hint:'Use the gold banks or launch for the chest.'});
for(const h of greens){
 h.sign=[-.18,h.start[1]+(h.id%2?1:-1)*(h.toe+.62)];
 h.marker=h.world(...h.start);
}
export const kiosk=[0,15],desk=[-60.75,.08,32],location=(p)=>[center[0]+p[2],p[1],center[1]-p[0]];
