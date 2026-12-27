// Carved kiosk plaques share an edge and mounting hardware. Each business
// has its own mark and paint finish. Ink is generated once at construction.
const gold='#ffe09b',ivory='#fff5d8',ink='#102333';
const shops=[
 [/tackle|fishing/i,'fish','#035860','#002e42','#8ee4c1'],
 [/Kai/i,'sail','#146890','#133458','#ffcc6c'],
 [/Mack/i,'lifering','#b84533','#672224','#ffda91'],
 [/pet/i,'paw','#275d42','#173d36','#d2e89c'],
 [/sand sc/i,'castle','#a7572c','#673622','#ffda8c'],
 [/rental|ATV/i,'wheel','#244661','#101f38','#ffa556'],
 [/welcome|tour/i,'compass','#176754','#10384a','#ffe0a5'],
 [/^Dot/,'cans','#a13a72','#3d1b4c','#ffd766'],
 [/^Juniper/,'home','#3f7a4c','#1d3f35','#ffe3a3'],
 [/ring toss/i,'ring','#bc4231','#681828','#ffda76'],
 [/can knock/i,'cans','#007667','#10373b','#9affe0'],
 [/hoop shot/i,'ball','#255aa0','#171f44','#ffb764'],
 [/prize/i,'star','#9b3860','#491838','#ffdf88']
];
export function etch(g,k,x,y,size,color=gold){
 g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=g.fillStyle=color;g.lineWidth=.115;
 const ellipse=(x,y,rx,ry,a=0,fill=true)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);fill?g.fill():g.stroke()};
 const path=(v,fill=true)=>{g.beginPath();for(const [x,y] of v)g.lineTo(x,y);if(fill)g.fill();else g.stroke()};
 if(k==='fish'){
  ellipse(.13,0,.77,.407,-.15);path([[-.52,.05],[-.94,-.31],[-.85,.13],[-.87,.52]]);
  path([[-.37,-.14],[-.39,-.65],[.32,-.31]]);g.fillStyle=ink;ellipse(.57,-.123,.089,.089)
 }else if(k==='sail'){
  path([[-.91,.32],[.88,.32],[.57,.645],[-.59,.645]]);
  path([[-.08,-.91],[-.08,.15],[-.76,.15]]);path([[.068,-.69],[.068,.15],[.648,.15]]);
  path([[-.7,.88],[.7,.88]],false)
 }else if(k==='paw'){
  ellipse(0,.31,.579,.44);for(const s of [-1,1]){ellipse(.645*s,-.192,.185,.291,.47*s);ellipse(.24*s,-.59,.202,.28,.14*s)}
 }else if(k==='lifering'||k==='ring'){
  g.lineWidth=.32;ellipse(0,0,.686,.686,0,false);g.lineWidth=.253;
  if(k==='lifering')for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.strokeStyle='#da4b36';path([[.579,0],[.794,0]],false)}
 }else if(k==='compass'||k==='star'){
  if(k==='compass'){ellipse(0,0,.66,.66,0,false);g.rotate(.45)}
  const count=k==='compass'?4:5;
  path(Array.from({length:2*count},(_,i)=>[Math.sin(i*Math.PI/count)*(i%2?.29:.96),-Math.cos(i*Math.PI/count)*(i%2?.29:.96)]))
 }else if(k==='castle'){
  g.fillRect(-.85,-.45,1.70,1.07);for(let i=-1;i<=1;i++)g.fillRect(i*.68-.18,-.75,.36,.45);
  g.fillStyle=ink;ellipse(0,.33,.207,.35);g.fillRect(-.21,.33,.42,.34)
 }else if(k==='home'){
  path([[-.95,-.06],[0,-.9],[.95,-.06]]);g.fillRect(-.66,-.06,1.32,.86);g.fillStyle=ink;g.fillRect(-.2,.2,.4,.6)
 }else if(k==='cans'){
  for(const [x,y] of [[-.69,.72],[.09,.72],[-.30,-.10]])g.fillRect(x,y-.72,.60,.72)
 }else{
  ellipse(0,0,.796,.796,0,false);
  if(k==='wheel'){
   for(let j=0;j<8;j++){g.rotate(Math.PI/4);path([[0,0],[0,.75]],false)}
   ellipse(0,0,.236,.236)
  }else{path([[-.77,0],[.77,0]],false);ellipse(0,0,.338,.796,0,false)}
 }
 g.restore()
}
export function shopMark(label,w,h){
 const [,k,bright,dark,trim]=shops.find(s=>s[0].test(label))||[null,'star','#71402b','#401d18','#ffdc89'];
 const main=!/mission|ATV|fishing|tour/i.test(label),t=label.replace(/‹ | ›/g,'').replace(' · Missions','  ·  Missions');
 const c=document.createElement('canvas');c.width=w>=2?1024:768;c.height=Math.round(c.width*h/w);
 const g=c.getContext('2d'),W=c.width,H=c.height;
 const back=g.createLinearGradient(0,0,0,H);
 back.addColorStop(0,bright);back.addColorStop(1,dark);g.fillStyle=back;g.fillRect(0,0,W,H);
 // Quarter-cut corners, inlaid edge, and two brass screw heads.
 for(let j=1;j<=22;j++){
  const y=H*j/23;
  g.strokeStyle='rgba(255,229,142,.048)';g.lineWidth=1.7;g.beginPath();g.moveTo(0,y);
  g.bezierCurveTo(W*.31,y+12*Math.cos(j*2),W*.8,y+Math.sin(j)*11,W,y-2);g.stroke()
 }
 g.strokeStyle=trim;g.lineWidth=H*.025;g.beginPath();
 for(const [x,y] of [[.04,.2],[.2,.04],['r',.04],['f',.2],['f',.80],['r',.96],[.2,.96],[.04,.80]]){
  g.lineTo(x==='r'?W-.2*H:x==='f'?W-.04*H:x*H,y*H)
 }
 g.closePath();g.stroke();
 for(const x of [.14*H,W-.14*H]){g.fillStyle=trim;g.beginPath();g.arc(x,H*.5,H*.032,0,2*Math.PI);g.fill()}
 const hasIcon=W/H>3.1,ox=hasIcon?.97*H:.17*H;
 if(hasIcon)etch(g,k,.527*H,H*.50,.343*H,trim);
 const width=W-ox-.225*H,center=ox+width*.5;
 g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+Math.min(.624*H,width/Math.max(1,t.length)*1.685)+'px '+(main&&k!=='wheel'?'Georgia,serif':'Arial,sans-serif');
 g.fillStyle='#081a21';g.fillText(t,center,H*.57,width);
 g.fillStyle=ivory;g.fillText(t,center,H*.524,width);
 return c
}
