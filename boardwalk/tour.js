// Scripted tracking shots drive only the camera. Room updates continue normally.
const chapters=[
 ['Bait & Tackle','Fish on either side of the shop. Sell your catch for tickets.',[1,7.2,53,11.8,3.1,59],[3.4,5.5,63,11,3.2,60]],
 ['Carnival games','Ring Toss, Can Knockdown and Hoop Shot are free. Each star earns tickets.',[.5,6.6,54,-8,3.25,57],[.1,6.2,63,-9,3.3,63]],
 ['Prize Counter','Spend tickets on new looks for your avatar, fishing rod and chat.',[1.2,5.5,61,-2.65,3.45,70],[-2,4.1,63.7,-2.65,3.55,70]],
 ['Sand sculptures','Take the beach stairs. Build a sculpture and vote every 48 hours.',[-6.5,6.2,2.8,-11,1.05,9],[-12.9,3.55,5.35,-11,1.55,11.7]],
 ['Enjoy the Boardwalk!','Replay the tour at the Welcome Center.']
];
const mix=(a,b,t)=>a.map((n,i)=>n*(1-t)+b[i]*t);
const smooth=t=>t*t*(3-2*t);
export function tourPanel(host,stop,finish){
 const root=host.attachShadow({mode:'open'}),ac=new AbortController(),signal=ac.signal;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.innerHTML=`<style>
 :host{position:absolute;inset:0;display:block;font:500 16px/1.38 system-ui,sans-serif;color:white;background:linear-gradient(#0825465e,transparent 23%,transparent 60%,#06192c91);pointer-events:auto}
 button{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(18px + env(safe-area-inset-top));font:700 15px system-ui;border:1px solid #fff9;border-radius:30px;color:white;background:#062339ed;min-width:90px;min-height:46px;cursor:pointer}
 button:focus-visible{outline:3px solid #ffdc87;outline-offset:3px}
 section{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(510px,calc(100% - 28px));box-sizing:border-box;border:1px solid #ffdd9388;border-radius:20px;background:linear-gradient(125deg,#0c3454f7,#05182cf2);text-align:center;padding:16px 18px;box-shadow:0 10px 36px #00142550}
 h2{font:bold clamp(22px,5vw,30px)/1.12 Georgia,serif;color:#ffe19e;margin:4px 0 7px}p{margin:0 auto;font-size:clamp(14px,3.8vw,17px);max-width:37ch}small{font-size:10px;font-weight:800;letter-spacing:.18em;color:#96eced}
 nav{display:flex;gap:5px;margin:14px auto 0;width:75%}i{display:block;flex:1;height:3px;border-radius:5px;background:#fff3}i.on{background:#ffd478}
 </style><button type="button">Skip tour</button><section aria-live="polite"><small></small><h2></h2><p></p><nav aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></nav></section>`;
 const btn=root.querySelector('button');btn.onclick=stop;btn.focus({preventScroll:true});
 window.addEventListener('keydown',e=>{if(['Escape','Space','Enter','Tab'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&e.code!=='Tab')stop()}},{capture:true,signal});
 let page=-1,armed=false,t=0,done=false;
 const show=i=>{
  if(i===page)return;page=i;const [title,text]=chapters[i];
  root.querySelector('small').textContent='BOARDWALK TOUR   ·   '+(i+1)+' / 5';
  root.querySelector('h2').textContent=title;root.querySelector('p').textContent=text;
  root.querySelectorAll('i').forEach((e,n)=>e.classList.toggle('on',n<=i));
  if(i===4)btn.textContent='Play'
 };
 show(0);
 function move(dt,camera,aim,portrait){
  if(done)return;
  const g=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected),down=[0,1,9].some(i=>g?.buttons[i]?.pressed);
  if(!down)armed=true;else if(armed){stop();return}
  t+=dt;
  const durations=[5.4,5.45,4.5,5.5,3.6];
  let i=0,u=t;
  while(i<5&&u>=durations[i])u-=durations[i++];
  if(i===5){stop();return}
  const follow=[...camera.position.toArray(),...aim.toArray()];
  const pose=(k,v)=>{
   if(k<0||k===4)return follow;
   const q=mix(chapters[k][2],chapters[k][3],still?.5:v);
   if(portrait){q[0]+=(q[0]-q[3])*.44;q[2]+=(q[2]-q[5])*.44;q[1]+=.85}
   return q
  };
  const travel=[1.9,1.25,1,1.85,1.5][i],v=Math.min(1,u/travel);
  show(i&&v<.5?i-1:i);
  let q=pose(i,Math.max(0,(u-travel)/(durations[i]-travel)));
  if(!still&&v<1){
   q=mix(pose(i-1,1),q,smooth(v));
   q[1]+=Math.sin(v*Math.PI)*[11,3,1.6,12,4][i]
  }
  camera.position.set(...q.slice(0,3));camera.lookAt(...q.slice(3));camera.updateMatrixWorld()
 }
 return {move,cancel(){if(done)return;done=true;ac.abort();finish()}}
}
