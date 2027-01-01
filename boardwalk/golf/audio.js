// Short, deterministic impact responses. Web Audio and the review capture use the same samples.
const timbre={putt:[.23,1170,2750,4510],brick:[.19,1880,3950,5900],stone:[.17,1220,3510,3875],land:[.093,221,387,681],wood:[.13,480,1200,1820],metal:[.45,1330,3140,6690],rim:[.21,1191,2357,3929],cup:[.52,533,878,1834],loop:[.56,365,600,1144]}
export function sound(k,s=1,rate=44100,sec=0){
 let seed=1110881,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 let m=timbre[k],dur=sec||m?.[0]||(k==='water'||k==='lava'?.96:2),a=new Float32Array(Math.floor(dur*rate)),lo=0,mid=0
 for(let i=0;i<a.length;i++){
  let n=rnd(),t=i/rate,u=t/dur,p=t*6.283185,env=Math.min(1,t*900,(dur-t)*100)
  lo+=.049*(n-lo);mid+=.31*(n-mid)
  if(m){
   const r=k==='cup'?(t<.091?t:t<.153?t-.091:t-.153):t
   let g=Math.exp(-7*r/dur)*(r===t?1:t<.153?.64:.35)
   a[i]=env*g*Math.min(1,.34+.088*s)*(.348*Math.sin(6.283*r*m[1])+.21*Math.sin(6.283*r*m[2])+.14*Math.sin(6.283*r*m[3])+.24*mid+.33*n*Math.exp(-r*182))
  }else if(k==='roll')a[i]=(.096*lo+.04*mid)*(.75+.23*Math.sin(p*26))*env
  else if(k==='surf'||k==='falls')a[i]=(.13*lo+.021*mid)*(k==='surf'?.83-.3*Math.cos(3*p/dur):1)*env
  else if(k==='turn')a[i]=env*(.06*lo+.012*Math.sin(169*p+2*Math.sin(p*13)))*Math.sin(p*2/dur)**8
  else if(k==='lava'||k==='embers')a[i]=env*(.24*lo+.038*n+(rnd()>.996?n*.31:0))*(k==='lava'?1-u:.38)
  else if(k==='water')a[i]=env*(lo*.44+mid*.24+n*.09)*Math.min(1,t*45)*Math.exp(-3*u)
 }
 return a
}
export function makeAudio(){
 let ctx,pool=new Map,loops=[],token,channels={}
 function resume(){
  if(!ctx){ctx=new AudioContext();for(let k of ['roll','turn','falls','embers','surf']){
   const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer(k,1);src.loop=true;gain.gain.value=0;src.connect(gain).connect(ctx.destination);src.start();channels[k]={src,gain}
  }}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function buffer(k,v){
  const key=k+'/'+Math.round(v);
  if(!pool.has(key)){
   const a=sound(k,v),b=ctx.createBuffer(1,a.length,44100);b.copyToChannel(a,0);pool.set(key,b)
  }
  return pool.get(key)
 }
 function play(shot,t){
  if(!ctx||shot===token)return;token=shot;for(let src of loops)try{src.stop()}catch{}loops=[]
  if(!shot)return
  for(let e of shot.events){
   if(e.t<t-.09||!(timbre[e.type]||['lava','water'].includes(e.type)))continue
   const src=ctx.createBufferSource();src.buffer=buffer(e.type,e.k);src.connect(ctx.destination);src.start(ctx.currentTime+Math.max(0,e.t-t));loops.push(src)
  }
 }
 function mix(v,h){
  if(!ctx)return;const V={turn:h===5||h===15?.7:0,falls:h===11||h===7?.76:0,embers:h===13?.8:0,roll:Math.min(1,v*.28),surf:.24}
  for(let [k,c] of Object.entries(channels))c.gain.gain.setTargetAtTime(V[k],ctx.currentTime,.043)
  channels.roll.src.playbackRate.value=.59+Math.min(1.5,v*.22)
 }
 return {resume,play,mix,dispose:()=>ctx?.close()}
}
