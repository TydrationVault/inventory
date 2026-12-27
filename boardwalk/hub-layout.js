// East beach hangout. Shared by the scenery, movement, treasure mask and
// camera. The main path starts at the foot of the 36 m stairway.
export const tikiSpot={x:25,z:11},schoolSpot={x:45,z:11};
export const paths=[
 [34.74,37.26,3.3,22.82],
 [23.84,34.74,16.4,18.6],[37.26,47.21,16.4,18.6],
 [40.42,42.57,12.06,16.4],[42.57,47.11,12.06,13.94],
 [30.69,34.74,9.42,10.91],[37.26,41.1,9.42,10.91]
];
export const cabins=[[32.36,7.94],[39.62,7.94]];
export const umbrellas=[[31.91,12.22],[38.75,12.12],[32.31,20.45],[38.85,20.52],[17.76,12.41],[50.62,13.06]];
export const seats=[];
export const hubBoxes=[],hubRoofs=[];
const {x:t,z:d}=tikiSpot,{x:u,z:v}=schoolSpot;
hubBoxes.push(
 [u-2,u+2,v-1,v+1,0,3.54],
 [u-.72,u+1.99,v+3.05,v+3.95,0,2.29],
 [u-2.2,u-1.8,v+3.05,v+3.45,0,1.83],
 [t-4,t+4,d-3,d+2.5,0,3.76],
 [t-3.58,t-1.12,d+2.45,d+2.96,0,1.2],
 [t+1.12,t+3.58,d+2.45,d+2.96,0,1.2],
 ...[-3.85,3.85].map(a=>[t+a-.202,t+a+.202,d+2.65,d+3.05,0,4.52])
);
hubRoofs.push([u-2.4,u+2.4,v-1.4,v+1.4,2.45,3.54],[t-4.55,t+4.55,d-3.68,d+3.68,3.38,5.97]);
for(const [x,z] of cabins){
 for(const s of [-1,1]){
  seats.push([x+s*.714,z]);
  for(const q of [-1,1]){
   const a=x+s*1.387,b=z+q*1.217;
   hubBoxes.push([a-.133,a+.133,b-.126,b+.126,0,2.69])
  }
 }
 hubRoofs.push([x-1.568,x+1.568,z-1.418,z+1.418,2.33,2.97])
}
for(const [x,z] of umbrellas){
 hubBoxes.push([x-.083,x+.083,z-.083,z+.083,0,2.92]);
 hubRoofs.push([x-1.507,x+1.507,z-1.507,z+1.507,2.235,2.92]);
 for(const s of [-1,1])seats.push([x+s*.731,z+.429])
}
for(const [x,z] of seats){
 hubBoxes.push([x-.362,x+.362,z-.931,z+1.027,0,.423,'wood'],
  [x-.359,x+.359,z-.93,z-.326,0,1.032,'wood'])
}
export function onHubWalk(x,z){
 if(x<23.84||x>47.21||z<3.3||z>22.82)return false;
 for(let i=0;i<paths.length;i++){
  const p=paths[i];
  if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3])return true
 }
 return false
}
