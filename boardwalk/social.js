// The shell supplies accepted room events. Presentation never grants a reward.
export const emotes=Object.freeze({wave:2.6,dance:4.2,laugh:2.65,clap:2.5,cheer:2.85,point:2.3,thumbs:2,sit:Infinity});
export const fishing=Object.freeze({equip:.45,cast:.9,wait:Infinity,bite:Infinity,reel:1,catch:.85,miss:.6,unequip:.4});
export const has=(table,key)=>Object.prototype.hasOwnProperty.call(table,key);
export function transition(a,dt){
 if(!a.kind)return;
 a.elapsed+=dt;
 const limit=emotes[a.kind]??fishing[a.kind];
 if(a.elapsed<limit)return;
 if(a.kind==='cast'){a.kind='wait';a.elapsed-=limit}
 else if(a.kind==='reel'||a.kind==='equip')a.elapsed=limit;
 else {a.kind=null;a.elapsed=0}
}

// Keep the earned finish as an inset accent on the shared high-contrast card.
const finishes={'Lagoon Bubble':'#72eede','Sunset Bubble':'#ffab7e','Sea Glass Bubble':'#96e9f9','Orchid Bubble':'#e3a4fa'};
export function paintSpeech(a){
 if(!a.speech)return;
 const color=has(finishes,a.bubble)?finishes[a.bubble]:null;
 a.speech.bubble.style.boxShadow='0 5px 16px #03122062'+(color?',inset 3px 0 '+color:'')
}
export function speak(root,a,value){
 clearSpeech(a);
 if(typeof value!=='string')return false;
 const msg=Array.from(value.trim()).slice(0,220).join('');
 if(!msg)return true;
 const bubble=document.createElement('div'),tail=document.createElement('i');
 bubble.dataset.speech='';bubble.dir='auto';bubble.textContent=msg;
 bubble.style.cssText='position:absolute;top:0;left:0;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(93%,390px);padding:.64em 1em;border-radius:1.12em;border:1.5px solid #f5c97b;background:linear-gradient(#162c46,#0f2137);color:#fff;font:650 18px/1.34 system-ui,sans-serif;letter-spacing:.003em;overflow-wrap:anywhere;white-space:normal;text-align:start;visibility:hidden;transform-origin:50% 100%';
 tail.style.cssText='position:absolute;width:12px;height:12px;bottom:-7px;background:#0f2137;transform:rotate(45deg);border:solid #f5c97b;border-width:0 1.5px 1.5px 0;box-sizing:border-box';
 bubble.append(tail);root.append(bubble);
 a.speech={bubble,tail,start:performance.now(),duration:Math.min(11500,5300+msg.length*32),still:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
 if(typeof ResizeObserver==='function'){
  a.speech.observe=new ResizeObserver(()=>{if(a.speech?.bubble===bubble)a.speech.measure=true});
  a.speech.observe.observe(bubble)
 }
 paintSpeech(a);return true
}
export function clearSpeech(a){a.speech?.observe?.disconnect();a.speech?.bubble.remove();a.speech=null}
export function layoutSpeech(actors,w,h,labels=[]){
 const now=performance.now();
 for(const a of actors){
  const s=a.speech;if(!s)continue;
  const age=now-s.start;
  if(age>=s.duration){clearSpeech(a);continue}
  const {bubble,tail}=s;
  bubble.style.visibility='hidden';
  if(!a.anchor)continue;
  const [x,y,d,flight]=a.anchor;
  if(d>=28||w<66||x<0||x>w||y>h)continue;
  const size=(w<550?17:19)-Math.min(3,Math.floor(d/7));
  if(s.w!==w||s.size!==size||s.measure){
   s.w=w;s.size=size;s.measure=false;
   bubble.style.fontSize=size+'px';
   s.width=bubble.offsetWidth;s.height=bubble.offsetHeight
  }
  bubble.style.zIndex=flight?'5':'';
  const clamp=(u,l,h)=>Math.max(l,Math.min(h,u));
  let box;
  // Move up first. Near the top edge try either shoulder before placing
  // below the plate. Include the tail when reserving space for other labels.
  for(const offset of [0,-s.width*.53,s.width*.53]){
   const l=clamp(x-s.width*.5+offset,5,w-s.width-5),r=l+s.width;
   let b=y-13,t=b-s.height;
   for(let i=0;i<labels.length;i++){
    const hit=labels.find(q=>l<q.r+6&&r>q.l-6&&t<q.b+5&&b+8>q.t-4);
    if(!hit)break;
    b=hit.t-13;t=b-s.height
   }
   if(t>=4){box={l,r,t,b:b+8};break}
  }
  if(!box){
   const l=clamp(x-s.width*.5,5,w-s.width-5),r=l+s.width;
   let t=Math.max(5,y+5);
   for(let i=0;i<labels.length;i++){
    const hit=labels.find(q=>l<q.r+6&&r>q.l-6&&t<q.b+5&&t+s.height+8>q.t-4);
    if(!hit)break;t=hit.b+6
   }
   if(t+s.height+8>h)continue;
   box={l,r,t,b:t+s.height+8}
  }
  labels.push(box);
  const u=clamp(age/175,0,1),v=clamp((s.duration-age)/430,0,1);
  tail.style.left=Math.round(clamp(x-box.l-7,17,s.width-30))+'px';
  bubble.style.transform='translate3d('+Math.round(box.l)+'px,'+Math.round(box.t)+'px,0) scale('+(s.still?1:1-.09*(1-u)**3)+')';
  bubble.style.opacity=String(Math.min(u,v,(28-d)/5));
  bubble.style.visibility='visible'
 }
}
