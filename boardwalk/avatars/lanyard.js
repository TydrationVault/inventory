// Ferry pass N029. The original ink, coral and paper palette, its punched
// laminate and woven tape. Artwork is authored directly in the texture atlas.
let shared;
function inks(T){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const c=canvas.getContext('2d');
 const ink='#155d85',coral='#f05b50',paper='#ffe3ae';
 const rect=(color,x,y,w,h,r=0)=>{
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 };
 const line=(color,d,...q)=>{
  c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(q[0],q[1]);
  for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);
  c.stroke()
 };
 function label(text,x,y,pt,color){
  c.fillStyle=color;c.font='bold '+pt+'px sans-serif';c.textAlign='center';c.fillText(text,x,y)
 }
 rect('#928a6c',0,0,512,512);rect(paper,5,5,350,492,17);
 rect('#fff6db',12,10,336,482,15);rect(paper,16,15,328,471,14);
 rect('#d6ac7f',99,19,162,42,12);rect('#f9d9a4',105,23,150,34,10);
 rect(ink,26,69,308,376,12);
 for(let y=100;y<410;y+=11)line('rgba(11,42,81,.27)',2,29,y,331,y-17);
 label('BOARDWALK',180,119,31,'#c1eef9');label('FERRY',180,183,67,paper);
 c.fillStyle=paper;c.beginPath();
 for(const [x,y]of [[89,242],[121,242],[121,221],[150,221],[150,207],[158,207],[158,221],[203,221],[203,213],[213,213],[213,221],[232,221],[232,240],[270,240],[239,265],[113,265]])c.lineTo(x,y);
 c.fill();
 for(let i=0;i<6;i++)rect(ink,130+i*17,229,10,8,1);
 for(let y=274;y<=290;y+=14){
  c.strokeStyle='#bbebee';c.lineWidth=5;c.beginPath();
  for(let x=81;x<=278;x++)c.lineTo(x,y+Math.sin(x*.13)*3.6);
  c.stroke()
 }
 for(let j=0;j<3;j++)rect(coral,83,314+j*28,194,15,2);
 label('BOARDING PASS',180,426,28,paper);
 for(let x=51;x<=300;x+=5)rect(ink,x,455,1+(x*17)%4,20);
 const shine=c.createLinearGradient(22,188,330,326);
 for(const [v,a] of [[0,.03],[.48,.015],[.54,.08],[.76,.014],[.92,.12],[1,.03]])shine.addColorStop(v,'rgba(244,252,255,'+a+')');
 c.fillStyle=shine;c.fillRect(8,8,344,486);
 // Grosgrain tape and folded stitching across both edges.
 rect(ink,366,0,100,512);rect('#113f60',366,0,9,512);rect('#113f60',457,0,9,512);
 for(let y=0;y<512;y+=4){
  line('#29769a',1,373,y,457,y+1);line('#174e72',1,373,y+2,457,y+3);
  if(y%16===0)for(const x of [378,452])rect('#dea795',x,y,2,10)
 }
 for(const y of [44,204,364])for(let i=0;i<3;i++)line(i===1?paper:coral,7,389,y+i*14,443,y+i*14-15);
 const g=c.createLinearGradient(469,0,512,0);
 for(const [r,h]of [[0,'#556371'],[.28,'#eae8d5'],[.66,'#afbdca'],[1,'#717581']])g.addColorStop(r,h);
 c.fillStyle=g;c.fillRect(469,0,43,512);
 const art=document.createElement('canvas');art.width=512;art.height=512;art.getContext('2d').drawImage(canvas,0,0);const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4;
 rect('#003d06',0,0,365,512);rect('#00d602',365,0,103,512);rect('#0042d0',468,0,44,512);
 const maps=document.createElement('canvas');maps.width=512;maps.height=512;
 maps.getContext('2d').drawImage(canvas,0,0);
 const rm=new T.CanvasTexture(maps);rm.flipY=false;
 return {tex,rm}
}
function sew(T){
 const P=[],UV=[],I=[];
 function pin(x,y,z,u,v){
  P.push(x*.001,y*.001,z*.001);UV.push(u/512,v/512)
 }
 function stitch(a,b,c,d){I.push(a,b,c,b,d,c)}
 const seam=[[-1,-.4],[-.96,-.73],[0,-.97],[.96,-.73],[1,-.4],[1,.4],[.96,.73],[0,.99],[-.96,.73],[-1,.4]];
 function band(q,h,t,hitch){
  const curve=new T.CatmullRomCurve3(q.map(a=>new T.Vector3(...a)));
  const vertex=new T.Vector3(),e=new T.Vector3(),left=new T.Vector3(1,0,0);
  let n=P.length/3;
  for(let j=0;j<=h;j++){
   const f=j/h,here=curve.getPoint(f),tan=curve.getTangent(f);
   // Transport the woven tape frame without a twist at the shoulder.
   left.addScaledVector(tan,-tan.dot(left)).normalize();
   const normal=e.crossVectors(tan,left);
   for(const [b,[s,r]] of seam.entries()){
    vertex.copy(here).addScaledVector(left,s*t).addScaledVector(normal,r);
    pin(vertex.x,vertex.y,vertex.z,hitch?490+s*20:416+s*48,1+f*510);
    if(j){
     const k=n+(b+1)%10;
     stitch(n+b-10,k-10,n+b,k)
    }
   }
   n+=10
  }
 }
 for(const s of [-1,1])band([[0,-35,138],[24,-8,137],[57,36,132],[81,86,112],[96,126,101],[104,152,91],[114,165,56],[111,156,5],[84,142,-66],[45,138,-85],[0,138,-89]].map(([x,y,z])=>[s*x,y,z]),34,8,false);
 const first=P.length/3;
 band([[0,-29,137],[0,-33,141],[0,-43,146],[0,-51,146],[0,-56,140],[0,-55,134],[0,-48,129],[0,-37,131],[0,-29,137]],22,6.4,true);
 // Pressed sleeve with eased corners and an open slotted suspension hole.
 const U=[-36.5,-35.8,-34,-31,-25,-18,-14,-12,-9,-4,4,9,12,14,18,25,31,34,35.8,36.5],V=[0,1,3,5,6,7,9,12,13,14,17,21,44,72,84,93,96,97,98];
 const nu=U.length,nv=V.length,L=nu*nv,start=P.length/3;
 for(let side=0;side<2;side++){
  for(const [j,y]of V.entries())for(const [i,x]of U.entries()){
   const edge=Math.min(36.5-Math.abs(x),y,98-y);
   const top=Math.min(y,98-y);
   const trim=top>=5?0:Math.max(0,5-Math.sqrt(25-(5-top)**2));
   const a=x-Math.sign(x)*trim*Math.pow(Math.abs(x)/36.5,3);
   let b=y;if((j===4||j===9)&&Math.abs(x)===14)b+=j===4?1.1:-1.1;
   const camber=.75*(1-(a/37)**2)+.22*Math.cos(y*.055);
   const z=1.72+Math.min(1,edge*.61)*1.26;
   pin(a,-44-b,138+camber+(side?-z:z),180+a*4.84,b*5.06+3);
   const p=P.length/3-1;
   if(i&&j&&!(i>=7&&i<=13&&j>=5&&j<=9)){
    if(side)stitch(p-nu-1,p-nu,p-1,p);
    else stitch(p-nu-1,p-1,p-nu,p)
   }
  }
 }
 function weld(i,j,a,b){
  const x=start+i+j*nu,y=start+a+b*nu;stitch(x,y,x+L,y+L)
 }
 for(let i=0;i<nu-1;i++){
  weld(i,0,i+1,0);weld(i+1,nv-1,i,nv-1);
  if(i>=6&&i<13){weld(i+1,4,i,4);weld(i,9,i+1,9)}
 }
 for(let j=0;j<nv-1;j++){
  weld(0,j+1,0,j);weld(nu-1,j,nu-1,j+1);
  if(j>=4&&j<9){weld(6,j,6,j+1);weld(13,j+1,13,j)}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geometry.setIndex(I);
 const {tex,rm}=inks(T);
 const material=new T.MeshStandardMaterial({map:tex,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,side:T.DoubleSide});
 return {geometry,material,first,remove(){geometry.dispose();tex.dispose();rm.dispose();material.dispose()}}
}
export function ferryPass(T){
 if(!shared)shared={users:0,source:sew(T)};
 shared.users++;const entry=shared;
 return {source:entry.source,release(){if(--entry.users===0){entry.source.remove();shared=null}}}
}
