import {lane,greens,center,cap,level} from './greens.js';
export {greens,center,level};
const {sin,cos,PI,exp,abs,hypot}=Math;
const shape=(v,w=1.1)=>v.map((x,i)=>[x,Array.isArray(w)?w[i]:w*(i===0||i===v.length-1?1.14:1)]);
// Single planar breaks, with no lateral minimum that steers a missed putt.
const grade=(z,side)=>.59+.405*Math.tanh(side*z);
const ramp=(x,a,d)=>cap((x-a)/d);
const crest=(x,a,d,k)=>k*sin(PI*ramp(x,a,d))**2;
const step=(x,a,d)=>{let t=ramp(x,a,d);return t*t*(3-2*t)};
// A raised tee, a crossfall and a run-out. The crossfall has no centre trough.
const shelf=(x,z,H,L,K)=>H*(1-step(x,.38,L))+crest(x,.4,L,Math.abs(K)*1.8)*(1+Math.sign(K)*.51*z)
const lip=(x,a,d,H)=>x<a?0:x<a+d?H*((x-a)/d)**1.7:H*cap(1-(x-a-d)*2.7);
const ridge=(x,a,d,H)=>H*(step(x,a,d)-step(x,a+d+.86,d*1.22));
const bend=(x,z,a,b,c,d)=>crest(x,a,b,1.55*c)*(1+(d<0?-.45:.45)*z);
lane(2,'Loop the Lagoon',2,-15.95,-22.3,12,10.64,shape([-.315,-.31,-.28,-.05,.18,.32,.35],[1.16,1.17,1.04,1.07,1.17,1.11,1.19]),{
 loop:{x:5.18,R:.87,offset:.32,half:.259,neck:1.08,wing:.245},rail:'brick',
 floor:(x,z)=>crest(x,6.83,2.94,.132)*grade(z,-1)
});
lane(3,'Shark Bite',2,-9.6,-11.13,101,6.41,shape([.63,.42,.13,0,0,-.32,-.57],[1.07,1.12,1.57,1.72,1.74,1.32,1.18]),{
 offset:-.35,spill:6.78,water:true,hazard:x=>x>6.78?'water':null,walls:[-1,1].flatMap(d=>[[2.94,d*.49,4.02,d*.49,'stone',1.14],[2.94,d*.49,2.97,d*.9,'stone',1.09],[4.02,d*.49,3.96,d*.9,'stone',1.09]]),shell:true,
 floor:(x,z)=>shelf(x,z,.365,2.55,-.049)+crest(x,4.1,1.99,.081)*(1+.55*z)
});
lane(4,'Crooked Coast',2,-18.98,-11.04,-112,9.62,shape([-.81,-.98,.12,1.21,.51,-.86,-.55,.92],[1.05,.97,1.04,1.26,1.12,1.16,1.06,1.12]),{
 rail:'brick',floor:(x,z)=>crest(x,.72,7.9,.28)+bend(x,z,1.34,3.7,.105,-.2)+bend(x,z,5.1,3.88,.084,.32)
});
lane(5,'Windmill Wharf',3,-28.42,-11.14,69,10.53,shape([.2,.03,.63,.31,-.11,-.83,.46],[1.17,1.32,1.63,1.84,1.72,1.32,1.18]),{
 offset:1.97,rotor:{x:4.76,z:.14,H:1.48,R:1.473,rate:1.06,n:4},posts:[[5.56,-.66,.25],[5.56,.75,.25]],
 floor:(x,z)=>crest(x,.57,3.4,.38)*grade(z,1)+.71*step(x,6.39,2.95)+crest(x,6.41,3.39,.23)*grade(z,1)
});
lane(6,'Pier Pilings',2,-33.82,11.73,88,7.42,shape([.42,-.17,.33,.24,-.38,-.03,.58],1.34),{
 spill:7.82,water:true,hazard:x=>x>7.82?"water":null,posts:[[1.61,.16,.21],[2.81,-.67,.19],[3.86,.55,.23],[4.94,-.21,.26],[5.86,.93,.25]],rail:'wood',
 floor:(x,z)=>shelf(x,z,.455,3.57,.084)+crest(x,4.16,2.71,.082)*(.91+.48*z)
});
lane(7,"Whale’s Wake",3,-25.7,21.36,17,10.15,shape([.48,.29,-.58,-1.19,-1.23,-.47,.61],1.14),{
 offset:2,water:true,hazard:(x,z)=>hypot(x-5,z-.27)<1.08?'water':null,floor:(x,z)=>lip(x,1.52,2.19,.63)*grade(z,1)+bend(x,z,5.75,3.91,.12,-.18)+.49*step(x,6.23,3.28)
});
lane(8,"Smuggler’s Cave",2,-12.43,17.12,-53,10.22,shape([.38,.72,-.22,-.35,-.28,.51,.23],1.24),{
 offset:1.54,posts:[[5.42,.44,.37,'stone'],[5.42,-1.11,.37,'stone']],
 walls:[-1,1].map(d=>[4.18,-.34+.64*d,6.72,-.34+.64*d,'stone',.87]),shell:true,
 floor:(x,z)=>.237*(1-step(x,.44,3.01))+crest(x,.83,2.95,.114)*(1+.73*z)+crest(x,7.1,2.58,.19)*(1-.51*z)
});
lane(9,'Sandcastle Siege',3,-19.94,8.02,209,10.9,shape([.63,-.44,-.2,.03,.25,.93,-.38],[1.16,1.35,1.59,1.88,1.55,1.23,1.17]),{
 offset:1.95,walls:[[7.37,-.33,7.94,.47,'wood',.21]],posts:[[5.49,-.826,.45,'stone'],[5.49,.826,.45,'stone']],floor:(x,z)=>.31*step(x,1.29,2.67)-.31*step(x,6.65,2.1)+crest(x,2.88,1.7,.14)*grade(z,-1)
});
lane(10,'Riptide Spiral',3,14.13,11.76,35,10.26,shape([.61,-.41,-.73,.03,.76,-.29,-.24,.08],[1.01,1.14,1.15,1.26,1.36,1.62,2.04,1.69]),{
 walls:Array.from({length:36},(_,i)=>{const p=j=>[10.26+cos(j*.153-1.65)*(1.51-j*.026),.08+sin(j*.153-1.65)*(1.51-j*.026)];return [...p(i),...p(i+1),'brick',.18]}),
 floor:(x,z)=>crest(x,1.22,5.8,.32)+bend(x,z,5.46,3.64,.11,-.29)+.74*step(x,1.54,6.32)
});
lane(11,'Hidden Falls',2,13.4,20.53,-31,5.86,shape([.68,.79,.61,.38,.16,-.37,-.77],1.18),{
 offset:-.12,spill:6.28,water:true,hazard:(x,z)=>hypot(x-2.72,z+1.39)<1.07||x>6.28?'water':null,
 floor:(x,z)=>shelf(x,z,.32,2.49,-.092)+crest(x,3.55,1.86,.082)*(1-.52*z)
});
lane(12,'Lost Atlantis',3,26.84,21.72,-19,10.79,shape([-.39,-.59,.25,.58,.22,-.57,.19],1.39),{
 posts:[[1.83,-.15,.22,'stone'],[4.08,-.62,.22,'stone'],[4.08,1.02,.22,'stone'],[6.4,.26,.27,'stone'],[8.32,-.82,.22,'stone']],
 floor:(x,z)=>shelf(x,z,.27,3.39,-.06)+crest(x,4.71,5.14,.22)*(.87-.31*z)
});
lane(13,'Molten Mountain',3,29.85,10.92,214,10.76,shape([.35,-.29,-.94,-1.18,-.79,.03,.69],1.15),{
 offset:2.38,hazard:(x,z)=>hypot(x-5.38,z-.27)<1.13?'lava':null,floor:(x,z)=>lip(x,2,2.16,.68)*grade(z,1)+bend(x,z,6.25,3.8,.12,.02)+.78*step(x,6.43,3.65)
});
lane(14,'Lighthouse Landing',2,32.71,-12.84,-65,10.65,shape([.08,-.68,-1.21,-1.26,-.1,.85,.7],1.17),{
 offset:2.32,posts:[[5.32,.57,.738,'stone']],floor:(x,z)=>shelf(x,z,.22,3.51,.054)+crest(x,6.2,3.9,.27)*(.92-.32*z)
});
lane(15,"Captain’s Wheel",3,28.15,-22.79,165,6.52,shape([-.24,.24,-.38,-.72,-.03,.38,.18],1.26),{
 offset:.27,spill:6.9,rotor:{x:3.27,z:.51,H:1.07,R:1.1,rate:.76,n:8},water:true,hazard:(x,z)=>z>.41&&abs(x-3.27)<.83||x>6.9?'water':null,
 floor:(x,z)=>shelf(x,z,.391,2.23,-.057)+crest(x,4.14,1.91,.084)*grade(z,-1)
});
lane(16,'Breakwater Bridge',3,22.62,-11.27,71,10.94,shape([.68,.02,-.52,-.27,.22,.67,-.43],[1.16,1.28,1.15,1.03,1.11,1.25,1.27]),{
 offset:2.62,floor:(x,z)=>crest(x,1.64,7.45,1.32)+bend(x,z,3.59,4.47,.16,-.18),water:true,hazard:(x,z)=>abs(x-5.44)<1.66&&abs(z+.3)>.92?'water':null,rail:'wood'
});
lane(17,'The Shipwreck',3,13.86,-21.93,165,10.56,shape([-.42,.32,.87,.62,.01,-.61,.07,.72],1.43),{
 offset:2.27,posts:[[4.82,-.56,.49],[6.21,-.37,.39],[6.88,.56,.26]],walls:[[3.61,.52,4.07,1.08,'wood',.15]],floor:(x,z)=>shelf(x,z,.295,3.08,.081)+crest(x,7.53,2.17,.24)*grade(z,-1),rail:'wood'
});
lane(18,"Dead Man’s Treasure",3,12.2,-11.61,56,10.86,shape([.23,-.63,.29,1.18,.37,-.89,-.42,.13],1.24),{
 offset:3.67,walls:[[2.9,-1,3.36,.21,'metal',.169],[6.7,1.08,7.21,-.36,'metal',.189],[8.85,-1.7,9.34,-.72,'wood',.135]],floor:(x,z)=>lip(x,1.29,1.46,.32)*grade(z,-1)+ridge(x,3.72,1.91,.625)+.525*step(x,7.31,2.68)+bend(x,z,5,4.31,.083,.22)
});
for(const h of greens){
 h.sign=[-.16,h.start[1]+([1, 2, 14, 17].includes(h.id)?-1:1)*(h.id%2?1:-1)*(h.toe+.69)];
 h.marker=h.world(...h.start,h.floor(...h.start));
}
export const kiosk=[-42,-17],desk=[65,.08,-28.25],location=p=>[center[0]+p[2],p[1],center[1]-p[0]];
