// Build the horizontal promenade in short stretches so the camera can
// cull the ends independently.
import * as T from './three.js?v=18a1fb25';
import {coastInk} from './coast-finish.js';
import {sandSign,marquee} from './beach.js?v=7f56554600';
import {flights,risers,promenadeY as y,curbZ,promenadeBack,rails} from './promenade-layout.js';
import {cedar,pine,navy,gold,amber,dark,baluster,rail} from './harbor518.js';
const sides=[-1,1],tau=2*Math.PI;
const stains=['wood:#d59a64','wood:#dea367','wood:#dc995a','wood:#e7a968','wood:#d59459','wood:#d89760'];
const stone=['stone:#ead8ba','stone:#decdb6','stone:#e7d5b9'];

// A frameless safety panel replaces the solid middle slats next to
// the exhibition. The same promenade edge still bounds movement.
const west=sandSign[0]-marquee.width/2-.28,east=sandSign[0]+marquee.width/2+.28;
function overlook(group){
 const glass=document.createElement('canvas');glass.width=256;glass.height=48;
 const g=glass.getContext('2d');
 g.fillStyle='#9deaf1';g.fillRect(0,0,256,48);
 g.fillStyle='#ffffff';g.transform(1,0,-.64,1,0,0);
 for(const x of [36,133,227]){g.fillRect(x,0,11,48);g.fillRect(x+14,0,4,48)}
 const mat=coastInk(glass,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.088,roughness:.36,emissiveIntensity:.08});
 mat.forceSinglePass=true;
 const pane=new T.Mesh(new T.PlaneGeometry(east-west-.088,.899),mat);
 pane.name='Showcase • clear safety panel';
 pane.position.set(sandSign[0],y+.514,-1.102);group.add(pane)
}
function run(kit,left,right,seed){
 const b=kit.build('Promenade • '+left+' m');
 const near=promenadeBack(left),far=promenadeBack(right);
 const mid=(right+left)/2,w=right-left;
 const back=(near+far)/2;
 b.caster(true);
 const fill=h=>[[left,h,-1],[right,h,-1],[right,h,far],[left,h,near]];
 const lower=fill(-.043),upper=fill(y-.069);
 b.quad(...upper,dark);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  b.quad(upper[j],upper[k],lower[k],lower[j],cedar)
 }
 b.caster(false);
 const count=Math.round(w/.373),dx=w/count;
 for(let i=0;i<count;i++){
  const x=left+(i+.5)*dx,z=promenadeBack(x),v=(i+seed)*37;
  const join=z+(-1-z)*(.31+(v%17)/44);
  for(const [a,c,j] of [[z,join,0],[join,-1,1]]){
   const length=c-a-.009;
   b.box(x,y-.036,(a+c)/2,length,.072,dx-.008,stains[(v+j*2+Math.floor(i/5))%6],0,Math.PI/2)
  }
 }
 const slope=-Math.atan2(far-near,w);
 // Narrow trim caps the end grain and protects the two tide-facing edges.
 b.box(mid,y-.099,-1.013,w,.176,.055,navy);
 b.box(mid,y-.119,-.978,w,.037,.031,gold);
 b.box(mid,y-.031,-1.043,w,.068,.101,pine);
 b.box(mid,y-.037,back+.037,Math.hypot(w,far-near),.081,.137,pine,0,slope);
 for(const [l,r] of rails){
  const lo=Math.max(left,l+.082),hi=Math.min(right,r-.082);
  if(hi<=lo)continue;
  for(const [a,c] of [[lo,Math.min(west,hi)],[Math.max(east,lo),hi]]){
   if(c<=a)continue;
   rail(b,a,-1.102,c,-1.102,y);
   const n=Math.ceil((c-a)/2.75);
   for(let i=0;i<=n;i++)if(!(i%2)){
    const x=a+(c-a)*i/n;
    b.box(x,y+1.032,-1.102,.138,.027,.144,amber)
   }
  }
  if(lo<west&&hi>east){
   const x=sandSign[0];
   b.box(x,y+.975,-1.102,east-west,.044,.092,gold);
   b.box(x,y+.075,-1.102,east-west,.107,.103,navy);
   for(const dx of [-2.4,-1.8,-.62,.62,1.8,2.4])b.box(x+dx,y+.163,-1.102,.092,.186,.104,gold)
  }
 }
 // Open the curb to every sidewalk crossing. Only the narrower, tapered
 // ends have a street-side rail.
 if(right<=-66||left>=66){
  rail(b,left,near+.092,right,far+.092,y)
 }else{
  const n=Math.round(w/1.203),width=w/n;
  const entry=curbZ-.003,dz=1.2;
  const pitch=-Math.atan2(y,dz);
  for(let i=0;i<n;i++){
   const x=left+width*(i+.5);
   b.box(x,y/2-.049,entry+dz/2+.011,width-.004,.093,Math.hypot(y,dz),stone[i%3],pitch)
  }
  b.box(mid,y-.021,-8.287,w,.022,.052,gold,pitch)
 }
 if(left===-124||right===90){
  const x=left===-124?left+.095:right-.095;
  rail(b,x,promenadeBack(x)+.123,x,-1.10,y)
 }
 const group=b.finish();
 if(left<west&&right>east)overlook(group)
}

function tuft(b){
 // Tapered bent leaves in three heights with a few spun seed heads.
 for(let i=0;i<17;i++){
  const a=i*2.4,c=Math.cos(a),s=Math.sin(a);
  const length=.24+(13*i%11)*.032,r=.151*(1-i/19);
  const tip=.149+r*.54,leaf=i%3===0?'leaf:#7e9c47':i%3===1?'leaf:#a3bb5b':'leaf:#5f9452';
  const p=(t,w)=>[c*(r+tip*t*t)-w*s,-.019+length*t,s*(r+tip*t*t)+w*c];
  const l=p(.62,-.019),right=p(.62,.019);
  b.quad(p(0,-.024),p(0,.024),right,l,leaf);
  b.tri(l,right,p(1,0),leaf)
 }
 for(const a of [1.25,3.8,5.1]){
  const x=Math.cos(a)*.138,z=Math.sin(a)*.138;
  b.tube(0,.027,0,x,.478,z,.009,.006,'leaf:#a3a64b',4);
  b.tube(x,.47,z,x*1.31,.597,z*1.31,.023,.009,'leaf:#edc271',5)
 }
}
function stairs(kit){
 const b=kit.build('Promenade • three beach landings');
 b.caster(false);
 for(const [l,r,a,c] of flights){
  const w=r-l,n=Math.ceil(w/3.75),dz=(c-a)/risers;
  for(let i=0;i<risers;i++){
   const z=a+i*dz,h=y*(1-(i+.5)/risers);
   for(let k=0;k<n;k++){
    const x=l+(k+.5)*w/n;
    b.box(x,h/2-.025,z+dz/2,w/n-.007,h+.05,dz-.004,cedar);
    for(const j of [0,1])b.box(x,h-.013,z+dz*(j+.5)/2,w/n-.007,.031,dz/2-.011,stains[(3*i+j+k)%6])
   }
   b.box((l+r)/2,h-.01,z+dz-.023,w,.033,.052,pine);
   b.box((l+r)/2,h-.033,z+dz,w,.018,.017,dark)
  }
  for(const s of sides){
   const x=s<0?l+.085:r-.085;
   const pitch=Math.atan2(y,c-a);
   b.box(x,y/2-.036,(c+a)/2,.155,.138,Math.hypot(c-a,y),navy,pitch);
   rail(b,x,a,x,c,y,0);baluster(b,x,y/2,(a+c)/2);
   b.box(x,1.032,c,.161,.028,.164,amber);
   b.box(x,y+1.032,a,.161,.028,.164,amber);
   for(let j=0;j<3;j++){
    const u=(s<0?l:r)+s*(.212+(j%2)*.266);
    b.repeat('Dune grass',u,0,c-.296*j,tau*(j*.357+s*.11),tuft,[.865,1.012,.781][j])
   }
  }
 }
 b.finish()
}

export function buildPromenade(kit){
 const cuts=[-124,-88,-66,-38,-5,31,66,90];
 for(let i=1;i<cuts.length;i++)run(kit,cuts[i-1],cuts[i],i);
 stairs(kit)
}
