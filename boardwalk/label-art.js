// Centre the ink itself, including descenders and the italic overhang. Fit
// once at paint time so swapping fonts on small phones cannot clip a frame.
export function letter(g,text,x,y,w,h,color,shadow=0){
 g.save();g.textBaseline='alphabetic';g.textAlign='left';
 const m=g.measureText(text),L=m.actualBoundingBoxLeft||0,R=m.actualBoundingBoxRight||m.width;
 const A=m.actualBoundingBoxAscent||h*.8,D=m.actualBoundingBoxDescent||0;
 const s=Math.min(1,(h-shadow)/Math.max(1,A+D));
 g.translate(x,y-shadow*.5);g.scale(Math.min(s,w/Math.max(1,L+R)),s);
 const u=(L-R)*.5,v=(A-D)*.5;
 if(shadow){g.fillStyle='#071729';g.fillText(text,u,v+shadow/s)}
 g.fillStyle=color;g.fillText(text,u,v);g.restore()
}

// Four mitered facets and slot screws. Albedo, height/roughness/metal
// and lit atlas layers share the same path, including the inset gutter.
export function bezel(g,w,h,pad,lip,channel='albedo',studs=true){
 g.save();
 const color=channel==='albedo',relief=channel==='structure';
 const a=pad,b=w-pad,c=h-pad,t=pad+lip,u=w-t,v=h-t;
 const rect=(ink,p,d)=>{
  g.lineWidth=d;g.strokeStyle=ink;g.strokeRect(p,p,w-2*p,h-2*p)
 };
 rect(color?'#44291e':relief?'#516009':'#221509',a+lip*.5,lip*1.43);
 const metal=g.createLinearGradient(0,a,0,c);
 for(const [x,tint] of [[0,'#fff2c1'],[.17,'#dc9748'],[.54,'#ffde8f'],[.82,'#b96c2a'],[1,'#734122']])metal.addColorStop(x,tint);
 rect(color?metal:relief?'#c95783':'#8b4a12',a+lip*.5,lip);
 rect(color?'#ffde92':relief?'#ad557d':'#ca8431',t,lip*.22);
 for(const [x,y,X,Y] of [[a,a,t,t],[a,c,t,v],[b,c,u,v],[b,a,u,t]]){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color?'#794224':relief?'#634f54':'black';g.lineWidth=.3*lip;g.stroke()
 }
 if(studs)for(const x of [t+h*.128,u-h*.128]){
  const r=h*.051,y=h*.5;
  for(const [delta,radius,tint] of [[.18,1.25,'#392112'],[0,1,metal],[-.33,.58,'#fff3b4']]){
   g.beginPath();g.arc(x,y+delta*r,radius*r,0,Math.PI*2);
   g.fillStyle=color?tint:relief?'#d25997':'#73411c';g.fill()
  }
  g.beginPath();g.moveTo(x-r*.56,y+r*.49);g.lineTo(x+r*.56,y-r*.49);
  g.strokeStyle=color?'#75391f':relief?'#663341':'black';g.lineWidth=.42*r;g.stroke()
 }
 g.restore()
}
