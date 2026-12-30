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

// Cosmetics are plain catalog values. No untrusted string is used as CSS.
const bubbles={
 'Lagoon Bubble':['#e2fffa','#9aeee1','#073644','#138d8c'],
 'Sunset Bubble':['#fff1ce','#ffbf99','#542035','#c4563a'],
 'Sea Glass Bubble':['#f7ffff','#67efe3','#092c41','#19d1ae'],
 'Orchid Bubble':['#f7eaff','#dbbaff','#40205d','#975ebf']
};
export function paintSpeech(a){
 if(!a.speech)return;
 const {bubble}=a.speech;
 const [hi,lo,text,edge]=has(bubbles,a.bubble)?bubbles[a.bubble]:['#fff','#e9f6ff','#0a2540','#d8e7f1'];
 bubble.style.background=a.bubble==='Sea Glass Bubble'?'linear-gradient(120deg,#dcfff8 12%,#7ceee2 32%,#f0fff9 44%,#9be6fb 64%,#b6fff0 85%)':'linear-gradient('+hi+','+lo+')';
 bubble.style.color=text;bubble.style.borderColor=edge;
}
export function speak(root,a,value){
 clearSpeech(a);
 if(typeof value!=='string')return false;
 const msg=Array.from(value.trim()).slice(0,220).join('');
 if(!msg)return true;
 const bubble=document.createElement('div');
 bubble.dataset.speech='';bubble.dir='auto';bubble.textContent=msg;
 bubble.style.cssText='position:absolute;top:0;left:0;pointer-events:none;max-width:min(66%,270px);box-sizing:border-box;padding:8px 11px;border-radius:14px 14px 14px 4px;border:1.5px solid;font:600 14px/18px Arial,sans-serif;overflow-wrap:anywhere;white-space:normal;overflow:hidden;box-shadow:0 3px 12px #00152655;display:block;max-height:106px;visibility:hidden';
 root.append(bubble);
 a.speech={bubble,start:performance.now(),duration:Math.min(8000,5000+msg.length*26)};
 paintSpeech(a);return true
}
export function clearSpeech(a){a.speech?.bubble.remove();a.speech=null}
export function layoutSpeech(actors,w,h,labels=[]){
 const now=performance.now(),taken=labels.slice();
 for(const a of actors){
  const s=a.speech;if(!s)continue;
  const age=now-s.start;
  if(age>=s.duration){clearSpeech(a);continue}
  const {bubble}=s;
  bubble.style.visibility='hidden';
  if(!a.anchor)continue;
  const [x,y,d,flight]=a.anchor;
  if(s.flight!==flight){
   s.flight=flight;s.w=0;bubble.style.zIndex=flight?'5':'';
   bubble.style.maxHeight=flight?'min(36vh,180px)':'106px';
   bubble.style.fontSize=flight?'15px':'14px'
  }
  if(d>=24)continue;
  if(s.w!==w){s.w=w;s.width=bubble.offsetWidth;s.height=bubble.offsetHeight}
  const l=Math.max(4,Math.min(w-s.width-4,x-s.width/2)),r=l+s.width;
  let b=y-7,t=b-s.height;
  for(let tries=0;tries<taken.length;tries++){
   const hit=taken.find(q=>l<q.r+4&&r>q.l-4&&b>q.t-4&&t<q.b+4);
   if(!hit)break;
   b=hit.t-5;t=b-s.height
  }
  if(flight&&t<2){
   // Keep both speakers onscreen when the flight banks near the top edge.
   t=5;b=t+s.height;
   for(let i=0;i<taken.length;i++){
    const hit=taken.find(q=>l<q.r+4&&r>q.l-4&&b>q.t-4&&t<q.b+4);
    if(!hit||hit.b+5+s.height>h)break;
    t=hit.b+5;b=t+s.height
   }
  }
  if(t<2||b>h)continue;
  taken.push({l,r,t,b});
  if(flight)labels.push({l,r,t,b})
  bubble.style.transform='translate3d('+Math.round(l)+'px,'+Math.round(t)+'px,0)';
  bubble.style.opacity=String(Math.min(1,age/120,(s.duration-age)/420,(24-d)/4));
  bubble.style.visibility='visible'
 }
}
