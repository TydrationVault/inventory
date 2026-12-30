// One bounded canvas for the lifetime of a burst. The bits start in pairs of
// cannons, slow against drag and turn edge-on as they tumble down.
const colors=['#ffda64','#10dfd2','#ff658d','#f5faff','#bba0ff','#ff984f','#8bdfff'];
const pool=[],active=new WeakMap();
export function burst26(host,count=120,cls='pr10-paper'){
 if(!host?.isConnected)return;
 active.get(host)?.();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const compact=host.classList.contains('fast19'),big=count>200;
 const bits=pool.pop()||[],canvas=document.createElement('canvas');
 canvas.className=cls;canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='pointer-events:none;inset:0;position:'+(compact?'absolute;width:100%;height:100%':'fixed;width:100vw;height:100dvh')+';z-index:0';
 const ctx=canvas.getContext('2d');if(!ctx)return;
 host.append(canvas);
 const n=Math.min(320,count),limit=compact?2:big?5.2:3.85;
 let w=0,h=0,dpr=1,t=0,last,frame;
 function resize(){
  w=canvas.clientWidth||innerWidth;h=canvas.clientHeight||innerHeight;
  dpr=Math.min(1.5,devicePixelRatio||1,Math.sqrt(3300000/(w*h)));
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 resize();
 for(let i=0;i<n;i++){
  const p=bits[i]??={},left=i%2===0,second=i%4>=2;
  p.x=left?.015:.985;p.y=compact?.83:second?.53:.76;
  p.vx=(left?1:-1)*(.06+Math.random()*.77);
  p.vy=-(.85+Math.random()*(compact?1.2:1.65));
  p.start=Math.random()*.2+(second?(big?.62:.18):0)+(big&&i%6>3?1.1:0);
  p.angle=Math.random()*6.28;p.spin=(i%3?1:-1)*(3+Math.random()*6);
  p.size=(compact?2.5:w<500?4.2:6)*(1+Math.random()*.54);
  p.gravity=1.32+Math.random()*.6;p.phase=Math.random()*6.28
 }
 function end(){
  cancelAnimationFrame(frame);canvas.remove();active.delete(host);
  if(pool.length<3)pool.push(bits)
 }
 function draw(now){
  if(!host.isConnected||!canvas.isConnected||t>limit)return end();
  const dt=Math.max(0,Math.min(.05,(now-(last??now))/1000));last=now;t+=dt;
  if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  ctx.globalAlpha=Math.min(1,(limit-t)*3);
  for(let i=0;i<n;i++){
   const p=bits[i];if(t<p.start||p.y>1.1)continue;
   p.angle+=dt*p.spin;p.vx*=Math.exp(-dt*1.17);
   p.vy+=(p.gravity-p.vy*(p.vy<0?1.25:2.75))*dt;
   p.x+=(p.vx+.056*Math.sin(p.phase+6*t))*dt;p.y+=p.vy*dt;
   if(p.y<-.04)continue;
   const a=p.angle,tilt=Math.sin(a*1.37+p.phase),b=p.size;
   ctx.setTransform(dpr*Math.cos(a),dpr*Math.sin(a),-dpr*Math.sin(a),dpr*Math.cos(a),dpr*p.x*w,dpr*p.y*h);
   ctx.fillStyle=colors[(i+(tilt<0?2:0))%colors.length];
   ctx.fillRect(-b*.5,-b*tilt,b,b*2*tilt)
  }
  frame=requestAnimationFrame(draw)
 }
 active.set(host,end);frame=requestAnimationFrame(draw)
}
