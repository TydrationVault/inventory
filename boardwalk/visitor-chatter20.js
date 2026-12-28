// Short, non-verbal vowel reactions. Separate vocal tract lengths,
// inflection and breath for individual characters. No device narration.
const voices={kai:170,marlow:124,mack:144,pip:267,rosie:226,coco:294,dot:235,juniper:202,rook:115};
const vowels=[[440,1020,2500],[700,1510,2460],[340,2220,2900],[540,1840,2670]];
const phrases=[[0,1],[3,2],[1,0,3],[2,1],[3,0],[1,3,2]];
export function chatterProfile(id,n){
 const num=Number(id),base=voices[id]||[153,215,182,240,139,194,262][Math.abs(num||0)%7];
 return {base,shape:(base+n)%phrases.length}
}
export function chatterClip(ac,base,shape){
 const syllables=phrases[shape],rate=24000,step=.143;
 const clip=ac.createBuffer(1,Math.ceil(rate*(.045+syllables.length*step)),rate);
 const data=clip.getChannelData(0),stretch=.97+(base-138)*.00118;
 const tau=2*Math.PI;
 let seed=base*51;
 for(let j=0;j<syllables.length;j++){
  const [a,b,c]=vowels[syllables[j]],n=Math.floor(rate*(j===syllables.length-1?.172:.126));
  let phase=0;
  for(let i=0;i<n;i++){
   const t=i/n,hz=base*(.98+.067*j+.08*Math.sin(t*3.88)+(shape%2?.13:-.16)*t);
   phase=(phase+hz/rate)%1;
   // One glottal pulse excites three rapidly decaying resonances.
   const u=phase/hz;
   seed=(seed*16807)%2147483647;
   const hiss=(seed/2147483647-.5)*.042;
   const vel=.92+.08*Math.sin(3.14159*t);
   const voice=Math.sin(tau*a*stretch*u)*Math.exp(-389*u)
    +.44*Math.sin(tau*b*stretch*vel*u)*Math.exp(-602*u)
    +.16*Math.sin(tau*c*stretch*u)*Math.exp(-921*u);
   data[Math.floor(j*step*rate)+i]=(voice+hiss)*.45*Math.sin(Math.PI*t)**.86
  }
 }
 return clip
}
