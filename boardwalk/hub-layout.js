// East beach hangout. Shared by the scenery, movement, treasure mask and
// camera. The main path starts at the foot of the 36 m stairway.
export const tikiSpot={x:22,z:11},schoolSpot={x:51,z:11};
// Clear straight entry from the promenade. The two links around the
// surf rack end on its landward side, keeping the guest and kit lane free.
export const paths=[
 [34.74,37.26,3.3,22.82],
 [20.81,34.74,16.4,18.6],[37.26,57.14,16.4,18.6],
 [46.42,48.57,12.06,16.4],[48.57,53.11,12.06,13.94],
 [27.69,34.74,9.42,10.91],[37.26,47.1,9.42,10.91],
 [57.14,59.57,16.4,30.48],[59.57,78.12,28.21,30.48],
 [70.18,72.41,30.48,40.26],[62.6,70.18,38.08,40.26],[72.41,82.8,38.08,40.26],
 [63.21,68.60,20.21,23.53],[64.95,67.12,23.53,28.21],
 [56.67,60.06,30.48,34.46],[78.12,82.3,26.85,32.21]
];
export const porchLink=paths[4];
export const cabins=[[32.36,7.38],[39.62,7.38],[61.83,18.36],[70.24,21.63],[76.5,35.63],[83.91,29.42]];
// Every parasol and cabana owns a pair of chairs. The extra pair at the
// shoreline belongs to the existing shade in the packed scenery.
export const umbrellas=[[31.91,13.41],[39.33,13.41],[32.31,20.65],[38.85,20.68],[15.24,12.41],[55.74,12.82],
 [62.37,25.63],[70.1,25.67],[74.26,25.33],[61.54,33.36],[66.36,35.17],[80.86,35.22],[75.42,42.97],[80.07,43.19]];
export const seats=[[51.21,48.41],[52.83,48.41]];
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
 if(x<20.81||x>82.8||z<3.3||z>40.26)return false;
 for(let i=0;i<paths.length;i++){
  const p=paths[i];
  if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3])return true
 }
 return false
}
export const beachToys=[[-34,-32,25.6,27.4],[27.3,29.3,20.5,22.3],[37.3,39.3,27.5,29.3],[-9.54,-9.20,26.01,26.35]];
