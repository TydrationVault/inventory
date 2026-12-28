// One gap-guarded mono recording shared by the whole harbor. Ranges are
// seconds, independent of the output device sample rate.
export const voiceBank='crowd-voices22';
const cues={
 m0:[0.0,0.573],m1:[0.573,0.51],m2:[1.083,0.573],
 m3:[1.6561,0.953],m4:[2.6091,0.813],m5:[3.4221,0.643],
 m7:[4.0651,0.593],m8:[4.6582,0.613],m10:[5.2712,1.043],
 b0:[6.3142,1.363],b2:[7.6772,0.903],b4:[8.5802,0.753],
 b5:[9.3332,0.723],b6:[10.0562,0.823],b7:[10.8792,0.523],
 b8:[11.4022,0.723],b10:[12.1252,0.933],b11:[13.0582,0.463],
 f0:[13.5212,0.813],f2:[14.3342,1.033],f6:[15.3672,0.633],
 f7:[16.0002,0.823],f8:[16.8232,1.033],f9:[17.8562,0.523],
 f10:[18.3792,1.063],f11:[19.4423,0.983],s1:[20.4252,0.983],
 s2:[21.4082,1.113],s4:[22.5212,1.023],s5:[23.5443,0.813],
 s6:[24.3573,0.953],s7:[25.3102,1.063],s8:[26.3732,0.683],
 s9:[27.0562,0.913],s10:[27.9692,0.783],

};
// Quiet listening, acknowledgement, laughter and excitement. Keep a
// compatible register across each character's different expressions.
const warm=[
 ['b6','b10','b5','m2'], ['b4','b8','m1','m0'],
 ['m4','m0','m3','m7'], ['b7','b8','m1','m5'],
 ['m10','b11','m3','m8'], ['b0','b2','b5','m0'],
 ['b6','b8','m1','m2'], ['m4','b7','b5','m7']
];
const bright=[
 ['f7','f10','s8','f2'], ['s1','s5','f0','f6'],
 ['s2','s9','s8','f8'], ['s4','s10','s5','f2'],
 ['s6','f9','f0','f11'], ['s7','s9','s8','f2'],
 ['s1','s10','f6','f8'], ['s7','f10','s5','f11']
];
// Cast by persistent person, never by the current route, camera slot,
// subtitle or language. Party, shore and instanced IDs each start at zero.
const cast=new Map();
function assign(id,bank,n){
 const family=bank[n%8];
 // Each speaker has a stable tuning. Space people sharing a take farther
 // apart, keeping the inflection of the recorded human performance.
 const rate=.90+((n*11)%47)*.004;
 const warmth=((n*7)%11-5)*.65;
 cast.set(id,{family,rate,warmth})
}
['rook','kai','pip','mack','marlow','party1','party2','party5','party7','party9','party11','shore3','shore6'].forEach((id,i)=>assign(id,warm,i));
['juniper','dot','coco','rosie','party0','party3','party4','party6','party8','party10','party12','shore4','shore5'].forEach((id,i)=>assign(id,bright,i));
// The six wardrobe slots used by guests16 are 0, 1, 2, 4, 5, 6.
for(let i=0;i<63;i++)assign('guest'+i,[0,3,5].includes(i%6)?bright:warm,13+3*Math.floor(i/6)+[0,0,1,1,2,2][i%6]);
export const chatterProfile=id=>cast.get(id);
const cheer=new Set(['after','rare','perfect','round','catch','bigcatch','playBall','volley','splash','vault','wheel','stage','watch']);
const friendly=new Set(['wave','dog','cape','talk','hello','gull','start']);
export function voiceDirector(){
 const spoken=new Map(),heard=new Map();
 return (id,topic,time,guest)=>{
  const speaker=chatterProfile(id);
  if(!speaker)return;
  const last=spoken.get(id);
  if(last&&time-last.at<(guest?19:9))return;
  // Avoid an excited whoop in a conversation or a sleepy murmur after
  // a win. Leave the caption alone if all suitable reads just played.
  const order=cheer.has(topic)?[3,2,1]:friendly.has(topic)?[2,1,0]:[1,0,2];
  for(const i of order){
   const key=speaker.family[i];
   if(key===last?.key||key===last?.prior||time-(heard.get(key)??-Infinity)<24)continue;
   heard.set(key,time);spoken.set(id,{at:time,key,prior:last?.key});
   const [offset,length]=cues[key];
   return {offset,length,rate:speaker.rate,warmth:speaker.warmth}
  }
 }
}
