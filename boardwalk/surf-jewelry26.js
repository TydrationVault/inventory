// Curved individual petals with a rolled outer edge and a raised pollen center.
// Local Z is the flower normal. The leaf and petal tangents follow the strand.
const {sin,cos,PI,abs,max,min}=Math,tau=2*PI;
const butter=0xffc653,cream=0xfff9dc,leaf=0x266948,reed=0x69bc6d;
function petal(b,p,n,t,r,angle,color,slim=false){
 const [x,y,z]=p,a=cos(angle),d=sin(angle);
 const side=[a*t[0],d,a*t[2]],up=[-d*t[0],a,-d*t[2]];
 const width=slim?.22:.41;
 b.bands([[0,.04,.03],[.35,width*.81,.091],[.69,width,.119],[.9,width*.72,.086],[1,0,0]],color,6,1,([u,v,w])=>{
  const bend=w+.25*v*v+.11*u;
  return [x,y,z].map((c,k)=>c+r*(v*side[k]+u*up[k]+bend*n[k]))
 })
}
function flower(b,p,a,r,c,count=5,offset=0){
 const n=[sin(a),0,cos(a)],t=[cos(a),0,-sin(a)];
 for(let i=0;i<count;i++)petal(b,p,n,t,r,tau*i/count+offset,c);
 const core=p.map((v,k)=>v+n[k]*.14*r);
 b.orb(...core,r*.23,r*.23,r*.23,butter,8,4)
}
export function garland26(b,style,dye,fit){
 const {cut,design}=style,{main,dark,light,contrast}=dye;
 const flowers=['petal','double','leaf'].includes(cut),seed=design;
 const count=flowers?(cut==='double'?26:22):32;
 const drop=cut==='shell'?.139:flowers?.203:.244;
 const path=(offset,a)=>{
  const front=cos(a),x=(.12+.025*offset)*sin(a),u=max(front,0);
  const y=.118-.027*offset-.042*(front+1)*.5-(drop-.042)*u*u;
  const d=fit?(front>0?fit.front(x,y,.079):fit.rear(x,y,.068)):front>0?.117:.093;
  const z=(front>0?1:-1)*min((d+(flowers?.022:.012))*(1+offset*.09),abs(front)*.308);
  return [x,y,z]
 };
 for(let j=0;j<(cut==='double'?2:1);j++){
  const loop=Array.from({length:65},(_,i)=>path(j,tau*i/64));
  b.cord(loop,flowers?.006:.0035,flowers?leaf:cut==='nut'?dark:butter,6);
  for(let i=0;i<count;i++){
   const a=tau*(i+(j?.48:0))/count,p=path(j,a);
   if(flowers){
    const normal=[sin(a),0,cos(a)],t=[cos(a),0,-sin(a)];
    const radius=cut==='double'?.021:cut==='leaf'?.025:.029;
    const alt=seed===3?0xff9843:seed===6?butter:seed===4?light:seed===8?0xffbb62:cream;
    if(cut==='leaf'){
     for(let s of [-1,1])petal(b,p,normal,t,.034,s*1.02+.19,i%2?main:s>0?reed:light,true);
    }else{
     if(i%2===0)petal(b,p,normal,t,radius*1.28,.68+i*1.414,i%4?reed:leaf,true);
     flower(b,p,a,radius,(i+j)%3?main:alt,seed===6?8:seed===4?4:seed===2?6:5,.46*i)
    }
   }else{
    const bead=cut==='nut'?.012:cut==='shell'?.011:cut==='moon'?.009:.005;
    b.orb(...p,bead,bead*(cut==='shell'?1.4:1),bead,(seed===14?i%4:i%3)?main:cut==='moon'?cream:butter,8,4)
   }
  }
 }
 const [x,y,z]=path(0,0),h=y-.046;
 if(['surf','star','moon','fin'].includes(cut)){
  b.orb(0,y-.009,z,.01,.015,.01,butter,8,5);
  if(cut==='surf'){
   b.orb(x,h-.012,z,.021,.056,.008,main,16,10);
   b.cord([[0,h+.041,z+.004],[0,h-.012,z+.01],[0,h-.064,z+.004]],.002,contrast,6)
  }else if(cut==='star'){
   for(let j=0;j<5;j++){
    const a=tau*j/5;b.cord([[0,h,z],[.028*sin(a),h+.028*cos(a),z]],.009,main,7)
   }
   b.gem(0,h,z+.01,.012,.012,butter);
  }else if(cut==='moon'){
   b.orb(0,h,z,.034,.034,.009,butter,16,7);
   b.orb(0,h,z+.008,.029,.029,.015,main,16,7);
   b.gem(0,h,z+.024,.011,.017,cream)
  }else{
   b.cord([[-.042,h+.019,z],[0,h,z],[.042,h+.019,z]],.007,cream,8);
   b.gem(0,h,z+.002,.029,.037,main)
  }
 }
}
export function hats26(b,p,dye,original){
 const {cut,design}=p,{main,dark,light,contrast}=dye;
 const {bands,orb,cord}=b;
 const loop=(y,w,d)=>Array.from({length:37},(_,i)=>[w*sin(tau*i/36),y,d*cos(tau*i/36)-.006]);
 if(cut==='western')return original(b,'farmer',dye);
 if(cut==='cap')original(b,'cap',dye);
 if(cut==='sun')original(b,'beachgirl',dye);
 if(cut==='flora'){
  cord(loop(.185,.108,.127),.009,leaf);
  for(let i=0;i<14;i++){
   const a=tau*i/14;
   flower(b,[.104*sin(a),.182,.129*cos(a)-.006],a,.032,i%3?main:cream,5,.34*i)
  }
  return
 }
 if(cut==='flat'||cut==='visor'){
  bands([[.157,.104,.119],[.167,.107,.123],[.193,.103,.121],[.196,.103,.12]],main,36);
  bands([[.151,.098,.066,0,.098],[.159,.101,.073,0,.098],[.164,0,0,0,.105]],design===8?light:dark,28,.78);
  if(cut==='flat')bands([[.188,.105,.12],[.244,.095,.104],[.261,.076,.091],[.272,0,0]],main,26,.92)
 }
 if(cut==='pom'||cut==='beanie'){
  bands([[.144,.106,.124],[.161,.11,.128],[.19,.11,.129],[.194,.104,.123],[.226,.101,.117],[.261,.084,.093],[.28,.051,.059],[.291,0,0]],j=>j<=2?dark:main,36);
  for(let i=0;i<2;i++)cord(loop(.166+.013*i,.111,.13),.0033,i?contrast:main);
  if(cut==='pom')orb(0,.306,0,.044,.042,.044,main)
 }
 if(['fedora','boater','sailor','bucket'].includes(cut)){
  const w=cut==='bucket'?.149:cut==='sailor'?.137:.188;
  const height=cut==='bucket'?.114:cut==='sailor'?.186:.157;
  bands([[.16,.099,.116],[height,w,w],[height+.009,w,w],[.172,.108,.124],[.235,.101,.117],[.253,.088,.106],[cut==='fedora'?.216:.253,0,0]],j=>j===1?dark:main,36);
  for(let j=0;j<3;j++)cord(loop(.177+j*.007,.108,.126),.004,j===1?contrast:dark)
 }
 if([1,6,9].includes(design))flower(b,[.066,.196,.094],.65,.03,design===1?cream:main,6);
 if([4,5,8,13].includes(design))b.gem(0,.176,.125,.016,.015,butter)
}
