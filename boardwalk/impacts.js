// Short SFX generated once at the native output rate. A pressure pulse and decaying
// partials distinguish the inflated ball, bent rim, thin cans and bottle necks.
export const impacts={
 toss:[.27,.53,.27,[]],
 bounce:[.32,.34,.24,[[112,14,.86],[204,22,.17],[390,38,.12]]],
 rim:[.41,.27,.21,[[220,14,.61],[529,13,.24],[944,18,.16],[1818,23,.08]]],
 metal:[.55,.4,.32,[[412,15,.38],[883,16,.17],[1394,19,.19],[2021,24,.08]]],
 glass:[.58,.24,.48,[[805,11,.46],[1268,8,.36],[2254,16,.19],[3777,27,.077]]],
 woodHit:[.17,.59,.25,[[256,35,.43],[417,41,.23]]],
 ring:[.24,.5,.47,[[629,33,.32],[950,30,.29],[1322,42,.12]]],
 // Balloon Pop: rifle air valve, latex burst, BB on enamel, BB in the net.
 airgun:[.13,1.25,.62,[[173,58,.42],[1180,95,.13]]],
 pop:[.2,1.55,.86,[[242,64,.55],[610,88,.26]]],
 tick:[.19,.34,.8,[[3120,44,.2],[4630,58,.13],[1910,60,.08]]],
 thud:[.15,.5,.2,[[168,44,.32]]],
 buzz:[.34,.16,.2,[[147,9,.34],[155,9,.3],[294,12,.14]]],
 swish:[.36,.79,.23,[[132,36,.16]]],
 point:[.62,.065,.44,[[1320,7,.36],[2567,12,.12],[3280,12,.085]]],
 finish:[.92,.14,.32,[[805,5,.39],[1605,7,.16],[2450,9,.09]]],
 miss:[.28,.37,.16,[[191,22,.23],[366,23,.12]]]
};
export function renderImpact(ac,key){
 const [duration,noiseGain,smoothing,partials]=impacts[key],sr=ac.sampleRate;
 const buf=ac.createBuffer(1,Math.ceil(sr*duration),sr),d=buf.getChannelData(0);
 const pulses=key==='metal'?[0,.067,.159,.241]:key==='rim'?[0,.055]:key==='swish'?[0,.035,.061,.097,.143,.176]:[0];
 for(const delay of pulses){
  const offset=Math.floor(delay*sr),gain=Math.exp(-delay*6),pitch=1+delay*.87;
  let low=0,high=0;
  for(let i=offset;i<d.length;i++){
   const t=(i-offset)/sr;
   low+=(Math.random()*2-1-low)*smoothing;
   high+=(low-high)*.055;
   let v=key==='toss'?Math.sin(Math.PI*t/duration)**2*low*noiseGain:(low-high)*noiseGain*Math.exp(-34*t);
   for(const [h,decay,a] of partials){
    const dt=key==='bounce'?t+.003*(1-Math.exp(-t*110)):t;
    v+=a*Math.sin(Math.PI*2*h*dt*pitch)*Math.exp(-decay*t)
   }
   d[i]+=v*gain*Math.min(1,t*1050)*(1-t/duration)
  }
 }
 return buf
}
