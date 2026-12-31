import {strands} from './strands.js';
// Uneven diagonal fringe. Long sections travel from the crown over shorter
// cuts. The tips clear the brow and spectacle rim before they taper out.
function guides({curl,rand}){
 const {sin,cos,abs}=Math;
 for(let j=0;j<14;j++){
  const t=j/13,k=t*2-1,x=k*58,d=rand()*11,edge=abs(k),turn=8*sin(j*.85);
  const y=1686+edge**2*12+7*k+13*rand(),z=78-edge**2*29,root=x*.72+20;
  const row=[[root,1743,-27],[root+8*(1-edge),1758+rand()*13,11],[x+12+turn,1755+d-edge*21,41-edge*15],
   [x+8+turn,1731+d,61-edge**2*28],[x+4+turn,y+17,z-2],[x-3,y+6,z+4],[x-9-7*cos(j*1.6),y,z]];
  curl(row,8+rand()*4,6+rand()*3,false,.95+.43*rand(),false,{steps:12,far:6});
  curl(row.slice(2).map(([x,y,z],i)=>[x+sin(i*.75+j)*5+1,y+4-.94*i,z+5+cos(j)]),2.7,1.65,false,1.32,true,{steps:9})
 }
 for(let j=0;j<6;j++)for(let k=0;k<6;k++){
  const z=-85+18*j+rand()*13,x=(k-2.5)*19+rand()*7-4,y=1770-.0058*x*x-.004*(z+25)**2;
  const a=rand()*12,r=(rand()-.5)*17;
  const row=[[x+10,y-23,z-17],[x+7,y-1,z-4],[x+r*.23,y+a*.67,z+16],
   [x+r*.67-9,y+a*.51,z+32],[x+r-17,y+rand()*13-9,z+47],[x+r-24,y+rand()*10-8,z+54]];
  curl(row,11+rand()*3,5+rand()*4,false,1.04+rand()*.35);
  if(k%2===1)curl(row.slice(1).map(([x,y,z])=>[x+6,y+4,z+6]),2.6,1.74,false,1.42,true)
 }
 for(const side of [-1,1])for(let j=0;j<9;j++){
  const z=21-j*14,k=j/8,y=1739+sin(5*k)*7-16*k**3,a=rand()*9,x=side*(67-13*k*k);
  const path=[[x*.71,y-7,z-16],[x*.92,y+a,z-6],[x*1.07,y+a*.58,z+15],
   [x*1.12,y-9,z+28],[x*1.14,y-14-a,z+43]];
  curl(path,12+rand()*3,7+rand()*3,true,1.08+rand()*.35);
  curl(path.slice(1).map(([x,y,z],i)=>[x+3*side,y+3*cos(i),z+3]),2.1,1.7,true,1.37,true)
 }
 for(let j=0;j<12;j++){
  const x=(j-5.5)*11,s=x/65,z=-105+s*s*36,y=1730+s*s*11+7*sin(j*2.8);
  const path=[[x*.72-6,y+3,z+26],[x*.88-9,y+9,z+4],[x-2,y-3,z-2],
   [x+7,y-19,z-10],[x+7+sin(j*.61)*11,y-27-11*rand(),z-9]];
  curl(path,11+rand()*4,7.8+rand()*3,true,1.02+rand()*.3)
 }
 for(let j=0;j<11;j++){
  const k=(j-5)/5,x=44*k,r=rand()*16,y=1764-9*abs(k),z=69-21*k*k,offset=sin(2*j)*13;
  const path=[[x+11,y-21,9],[x+12,y+r*.61,32],[x+4+offset,y-7,z-9],
   [x-9+offset,y-17-r,z+8],[x-17+offset*.61,y-27-r,z+10],[x-24-r*.42,y-41-r*.86,z+12]];
  curl(path,8+rand()*4,6+rand()*2,false,1.16+rand()*.21);
  curl(path.slice(1).map(([x,y,z],i)=>[x-4,y+5*cos(i),z+3]),2.1,1.35,false,1.3,true)
 }
}
const cut={style:'fringe',guides,seed:3922,amplitude:1.43};
export function fringe(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
