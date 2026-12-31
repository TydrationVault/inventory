import {buildState,garmentBase,releaseGarment} from './builds.js';
const bits=['/4CPBwCEwB4AfyD4H/D//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////xn/f/Cwv/w8/A//55+/P87/n5/dn0ccj/8Mn48Z/j2PQz4c/3v8Z/R+/tyD+RTA+X5OCD/wh4b+l/+DiAOMAfgHn78wEvjY4pl53ufhRHguDh0gtucfSE8BAHA4B4bAED4AAh84eACa9xAQBnMwz4N/2McPGIQBwGPIEAQAA1pwGAAAzvhpwAZA0AAANE8/hgDHZwfDGXAAYCbEA/sDABAGwIAG/nAAwBoB8COAGQ4g8BE4IuIAAPz5AxhyEjgjyICBAMEYwLNATCJwkAcQEANgAAAICAAABATCDowDgBPAAPAgEAEMEcAPcILAPASAAwIAIAAAIPIBHMCRocBAMACGB3yeIRAGjB0nAAADBABABDAAHUAACR7BIAeMIjhMfkhPyPEQEBAERgBQAAngAGBSCwgAAAQABwAABwFiBPAAMAAAAxAAAGAA0ICBAAAARs8AQgDJ8AcAAAEAGnJgADpZAAA4QAAQ4AAGACHHsAFi2IBjCBgxEJgOQEATAAQIJMAYQABuQBRAYAAAAAAAACAAAAdoRkjMEHkH0IaYCSA6IhxgABDDwKAgCAcAGACCLKAcACDAgQAADyiAGQOM6cADJigTGM7BAACfNcCADcAy4AjmOAh3MIwDG204fOHgDwAAwA3AwAGwQRQ5HHA3kGHAAfAwPiAAAIIpAAZmGDyAAYAhBAAAA3gACDwAgGAmMCwAwaQBdgCeYwggHIQFwAgIAGAwQAZDQMBHCAAAwwCADQ8DBgCA4HCQAAA4MAJEvn6jACBQCAFwAEAIIODgCTg6AAjBCYTNQALxgNMcCCAAAMASAAIA4QMAYAAAAABOIABgASYLFgwU4OAUAAIcBHCAYYAEdAAATADIXwC7MDikIPh+AGByQCCQEQ8WAAKcfIEBAACABIAABhgBgANjJwAcGBDggEAAABnAAAB4gAeAAAAIAAQABACAgAEUBAwEDhzBBwADEAIAAAAAn3kBAgAITAg80gCEAAgAuIEcAGAIECAEBh4A4CYBQoAPQICNAcB5IgDCGOYAQTBMDI3hA3AObAR4COAB4YeMADDAswzhH4w98FtA/CM+c5jJAxYwNKMOA3yq5yObEI7gAQIAAPgAz4zuMzzCBgiI3/BArgMXcDyAxU/gAOBPAU4Qoz4COZghdASABsBMGLmYA9QHBXIYIzeAD2A8Dgh4PhDwAFAwwPT2j4kGDQhkFlDAMRogn9ngEGLkrDHzk7DHADCR3IUeABcaABgAAgYIAAMAAIgEAwDGXAwyAgAbYAgGQwAEAEIASABGADrMIQgDPMAghgBEGAcsAAh4AIQNCAJBDBhgKrCwCgAADLDAEnxwAAGAgILhCGCOn0HAAGAQEAAgB2j4GWwfDgCIZxB2AWQAAEYB4AkHAAQwuyhPAMSZFQBaH8yEExYsIoC0HhiMk+KJi/0A6BhY+MTABNhy+ABVyIFgwHMAwIP7ESIggEBTB+ji8VkwToSBcGZNBoJ2AQYQD/lINAh849gfubJrB3D+M0TOT4MTFmE9D0GTM0bwGAH8H5yzOv9+ruD75x8bLf4fb+XgSQB0aD+KsDh67hlO8OMYHJcMYITYho9j2IAGQYABXgOKwwFJpjFlMWwIGhgYxGAfCHqA4A0MgGgSMcI4D3AoADgEXwQRACAAIC8ZBIIEgDuIJXCCBQogQgAAYACRA4QJEOEBYBDIgYEAIAUUpAgUgAQAAMaAA2SECASSkD1AAEKlAYQdQUGCEMAAyCAwAHwE0AQBYAIMjwGAIQ+YHwBzDAiAA3iEeQCAEM8AcUNAIAABCGQwYISIBDCBBajBeQEOKWAB2LgOkGH/A5ERAEAgZACoSSQGuAkQwTISBAA4CHk4OGACzoMDC3AwQeGFQAAnkYAiAzhAAAhCXPA5AAU8BgAECIyLWeMDgI14FhB5B5/TgS+HBxhzBDsA5GE+AHEQHzA+cCaHAwd+8OfjYCABN4ABA+AZQ5oCGDCA7IP53w7+ATsgHYGDw2LgAOKj90H4eQEIYwAAgRFwDgD4BwMCkCGnEGACAAA4oRcWBRwIgJgDCDwBCAAFEw7aAQQvAAgEAODBgAMADACAHwPBAAN8AjgAMAABAwDgIQwABIIBACA8AUDgQYAPHMAZACgAAMBgFgA4AAgAAOAAADgAQAAMAAMBADTAA0AwEAIBOAA5AABiAACB0xAAAvSAAASABwAgGBgAMgvgBABARRACQCIeCAIOyQEGCAaAA8LBANAwIAIAAmSAGBwIAAiAcwAMTMDmwABOAA//ATADYwAoCDgaAIABAcFwCAAZXAAgABFggAMwAEECGABvwCMGAgeSoQFgMwx4ADIAQAD2NMbhAAxgeEAA0AAWAAYFVoMAAADkAXGGBQAzcQDAAADY8HhwcAAAwm9GMABn8Ag8AeDgAAAQBgxAeGkmEgZggMADFQaAAROcEAIE3mHAD46OpzxwBJCEHggAcIgBAEAg4AR8gAMcAQgyxEQUPpBYAAMOAICCBIAI4iEMxxCgA2AIhAAPHsAQAAIDIGAA8AweoADNPDAA2ARTExjAMBA8IAFAALTAFBQIQAIBgABk4DEDAIGBQHAgIw9hAgIMCgAAGAAOYKIAA+GAGEbAAEAwQCD3aIwHEAAAAAAIAAcAOx4DEQAAwBAAnxpoBAMCPGCACIYDHAQPADwQTOEMkH8RXg6kMACQC2iAQ3gBJoAZIQI2Rgw/4PsBGJ4RAAcMAWKAw4AeAAhg4GEPDgACACMIgAGYAh+PEAeAMHhIwniAwBj4fQYWNvITIwDHAW6c+MDgOQBlGCDAg4/hBxlPO8Y3onv8kDH/584TNp49/vy/NH/z8fue9Xz/O+//Pz/78eT/359/zv+P9P9///7/f8/+3/9/fv79/z/4////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////P/w/APiRv+f////////////////////////////////////////////////////////////////////////////////////////////////+/////59//x8AwOX////////z////////P//f///x/cD/////AYD/////////////H/z///8f/P//////////z////4D//wf+//////z///f//x/g/4///QEAAPj///////////////////////////////////////////////////////+L//////f/////////////////////9/9/AABwwB/4A/4DAMBP/+8GgPv/+/8fAAAAAPD/HwA+/v/7AwAAAP+z/wHA////////7/////////j/x/////8PAOD///x//Qfg9/+/p///////v///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8fv//////////////////////////////+//////////WBv+///9/3/wg0vwB//v/////3/4/3/A/4M/8P93gEcA/wWA////////////////f/////8vB4RwAAcAIG6Aew7gAACPA/DzAfj/+yF+8J+xA2T/GP/8////////h/////////////////////////////////////////////////////////////////////3//////////////////////////////////////////////////////////////////////////////////////////////////0P/7z/M////f/7///////////////////////////////////////////////////////////////////////////////////////////+v//85AB+8A8cfnweDxxD+////AezgcQAACDlw+Qc/CT7Y/////////////////////f////7//3Hu////////////////z//+////////////////////wQf0OmJY/PO/wAAQJnke/////////////////3/+/+3////////////h////////fw==','fwD4////////////////////////////////////////////////////////////////////////////////P3nAPwHw/x8+HPzAjwEAA/zAE3gAsBkCBDAAAADweIDBEAgCAARMGAAAAAAAAEDA4AEAAQKAAQAGAgMAAAAAkAEAA8BgGAAABAAAMgAwBiDQYQAgAAAEwAxAAAYQAAEAABAPABDMAAAFRgAAiEEAAMAzABAAAEAgAAwAeACAAQAAAEAAAIAGDwAAgAfAAQTAcAAIYAAAAAAAAQAAAAAYQAAEAA4DgBEAAAMAAAAAAAAAAAwGDGAAAAAADAAAAIEAQCAABgAAAEAkABzOADggwPAgsIEPBPTDIM5JKCAEALieIABgwgAAXEgAEAEEFwIAAACEgflAAADIHwAABIgxIRgDnEVI8AC/wPXQFISAwRnbhw3Bj6AAkf8B50DAEWD0GzbORE4gQA1BBgABwd8gOgBYAABQAgwCBhygDAAcSDiAA8APAkCCwDAKDiggAJIPoAeAPyA8IQgoAABAcgCNBwAMIAD8OWD+AQAANgDIg2EIYCAABAAEAMAAAIBBAMAAAAwAAAACACAABAAw4ABgAAAAAAAB2BMAAgAGAAAAAIDgAeDAAPAAgAACgAEAMAAAOAYAAwjH4IAAACAwAAAE+AAAAQACAAAAnAEeAIAAAAhCAEMgAAAADwDgAACIQQAAI0QIADA8PWAOgDsAAQCAAAd4AgQAA+gBMAz82Tl+/uH35//Px/////////////////////////////////////////////////////////////////////////////////////////8f6///////////vx/4/5nvA/4/Dz/H/xdMAAD8///////3///AyRAcwAMKwOG//wH4//3/////////////////////////////8P///////wf/Zhj+fwjH/48BcEAIAPA3BYT/5//////////////////////////n/////////////wPgB3f/xwAAAP7/fX/g//////8XyAEAgfz/3/8/'];
import {anatomy5165} from '../anatomy5165.js';
// Rear skull and neck from Boardwalk's hm08 surface (CC0).
export async function scalp(T,man,far,spec,signal,hat,jacket){
 const a=await anatomy5165.body({body:'fem'});
 signal?.throwIfAborted?.();
 const src=man.geometry,g=garmentBase(src,[]);
 g.morphTargetsRelative=src.morphTargetsRelative;g.morphAttributes=src.morphAttributes;
 const p=g.attributes.position,I=g.index.array,ids=[];
 const trim=jacket?new Set(far?[1957, 1958, 1994, 1995, 2220, 2221, 2259, 3157, 3229, 5336]:[8411, 8412, 8696, 8754, 8757, 8778, 8892, 8947, 8992, 8997, 9130, 9316, 9348, 9410, 9602, 9603, 9806, 9807, 9831, 9856, 9857, 9866, 9964, 9965, 10067, 10082, 10094, 14025, 14061, 14129, 14196, 14197, 14198, 14229, 14368, 14369, 14389, 14402, 14538, 14544, 14545, 14584, 14585, 14736, 15156, 15157, 15160, 15216, 15489, 15849, 23108, 24147, 24382, 25111, 25112, 25113, 25468, 25469, 25470, 25471, 27858, 28772, 28773, 29813]):null;
 const data=Uint8Array.from(atob(bits[far?1:0]),c=>c.charCodeAt(0)),mask=i=>{
  if(i>=(far?6454:30727))return true;
  return ((data[i>>3]>>(i%8))&1)&&(!trim||!trim.has(i))
 };
 for(let j=0;j<I.length;j+=3)if(mask(I[j])&&mask(I[j+1])&&mask(I[j+2]))ids.push(I[j],I[j+1],I[j+2]);
 g.setIndex(ids);man.geometry=g;

 const skull=Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPzz/////wMAAAAAADwA////////////P/M7/8//////P///DwA4AAD///8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAnAAAAAAAAAAAAAMADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAwAAAAAAAAAAAAAAAAAAAAANHwAAAABAAPAAMAA8PwAAAAAAAM7///8AAAAAAAAA/P///z8AAAAAAAgAAMD/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/////wAAAAAAAA/A////////////z/zN//P/////z///A0ADAPD///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAALABAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMMAAAAAAAAAAAAAAAAAAAAADi8AAAAAAACwAPAAPD8AAAAAABA8///PwAAAAAAAMD/////AwAAAAAQAAAA/w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAAAAAAAAAAAAA'),c=>c.charCodeAt(0));
 const face=far?[3498, 3445, 3412, 3313, 3377, 3482, 3359, 3469, 3358, 3341, 5462, 5895, 2878, 2843, 2695, 2631, 2470, 2578, 2462, 2363, 2210, 2248, 2247, 2166, 2157, 2053, 2024, 2102, 2109, 2046, 2135, 2202, 2295, 5484, 2613, 2650, 2736, 2948, 3021, 3165, 3413, 3430]:[15212, 15211, 15038, 14978, 14754, 15092, 14759, 14928, 15196, 15171, 15115, 14800, 14784, 14509, 14259, 14271, 14041, 24964, 13456, 27672, 12674, 12571, 12356, 12014, 11905, 11685, 11512, 11343, 10967, 27693, 11056, 10654, 10223, 10151, 9839, 9749, 9998, 9836, 10135, 9829, 9441, 9297, 9088, 9022, 9070, 9060, 8996, 8795, 8971, 8869, 8764, 9048, 9033, 9357, 9379, 9710, 9897, 10156, 10506, 25078, 11177, 11596, 11758, 12047, 12251, 29006, 25014, 25015, 13351, 30584, 13838, 14080, 29728, 14525, 14899, 14972, 15147, 15135, 15237, 24100];
 const rim=[3468, 3471, 3276, 3277, 2743, 3481, 2335, 2336, 3514, 2342, 2320, 2869, 2872, 2876, 2317, 3512, 3524, 3523, 251, 1530, 1531, 1518, 246, 868, 864, 861, 249, 272, 1520, 266, 265, 1485, 719, 1273, 1272, 1474, 1471, 1469, 1466, 1491, 1492, 736, 735, 737, 812, 1229, 743, 817, 810, 878, 877, 879, 2884, 2885, 2824, 2831, 2764, 3233, 2826, 2758, 2756, 2757, 3488, 3487, 3463, 3466];
 const collar=far?[2221, 1994, 1428, 1059, 1314, 1350, 5534, 5533, 5918, 2712, 2972, 5859, 6093, 4578, 4354, 5268, 3862, 5336, 3229]:[9857, 9807, 9831, 9348, 8997, 8412, 7968, 7303, 7106, 6831, 6707, 7053, 7187, 6754, 25373, 6180, 25589, 25595, 25591, 25593, 27812, 6543, 7477, 30090, 8543, 25326, 25097, 25095, 29013, 25098, 11553, 12032, 12438, 12720, 28823, 24408, 27514, 24405, 24140, 27398, 23951, 23952, 28693, 17400, 17705, 18470, 27244, 18427, 19124, 18918, 18555, 18672, 18196, 23769, 23768, 16805, 16918, 16877, 16697, 16458, 16233, 15489, 14584, 14197];
 const stitch=atob(far?'AClqKWlqKWhpKShoKGdoKGZnKCdmJ2VmJ2RlJ2NkJyZjJmJjJmFiJiVhJWBhJV9gJSRfJF5fJF1eJCNdI1xdI1tcIyJbIlpbIllaIiFZIVhZIVdYIVZXISBWIFVWIB9VH1RVH1NUH1JTHx5SHlFSHh1RHVBRHRxQHE9QHE5PHBtOGxpOGk1OGkxNGhlMGUtMGRhLGBdLF0pLF0lKF0hJF0dIFxZHFhVHFRRHFEZHFEVGFERFFBNEE0NEE0JDE0FCE0BBEz9AExI/EhE/ERA/ED4/EA8+Dz0+Dzw9Dw48Dg08DTs8DTo7DQw6DAs6Czk6Cwo5Cgk5CTg5CTc4CTY3CTU2CTQ1CQg0CAc0BzM0BzIzBzEyBzAxBy8wBwYvBgUvBS4vBS0uBQQtBAMtAwItAiwtAissAiorAgEqAQAqAGsqAGpr':'AFFSAE9RT1BRT05QTpFQTk2RTZCRTUyQTI+QTEuPS0qPSo6PSkmOSY2OSYyNSUiMSIuMSIqLSEeKR0aKRkWKRUSKRImKRIiJREOIQ4eIQ0KHQoaHQkGGQYWGQUCFQISFQIOEQD+DP4KDPz6CPoGCPj2BPYCBPTyAPH+APDt/O35/O31+Ozp9Onx9Ojl8OTh8OHt8OHp7ODd6NzZ6Nnl6Nnh5NjV4NTR4NHd4NHZ3NDN2MzJ2MnV2MnR1MjF0MTB0MHN0MC9zL3JzLy5yLnFyLi1xLSxxLCtxKypxKnBxKilwKShwKCdwJyZwJiVwJSRwJCNwI29wI25vI21uI2xtI2tsI2prIyJqIiFqISBqIGlqIGhpIGdoIGZnIGVmIB9lHx5lHh1lHRxlHBtlG2RlGxpkGmNkGmJjGhliGRhiGBdiFxZiFhViFWFiFWBhFRRgFBNgE19gExJfEhFfERBfEF5fEA9eDw5eDl1eDlxdDltcDlpbDg1aDQxaDFlaDFhZDFdYDAtXCwpXCglXCVZXCVVWCVRVCQhUCFNUCAdTBwZTBgVTBQRTBANTAwJTAgFTAVJTAQBS');
 const geo=new T.BufferGeometry(),coords=[],colors=[],bones=[],weights=[],index=[];
 const sm=T.MathUtils.smoothstep;
 const donor=new Map(),stitchIDs=[],seam=new Map();
 for(const head of [true,false]){
  const o=head?a.cranium:a,maps=head?donor:new Map();
  function copy(i){
   if(maps.has(i))return maps.get(i);
   let x=o.pos[i*3],y=o.pos[3*i+1],z=o.pos[3*i+2];
   if(!head){y-=1.5547;z-=.0085}
   const key=[x,y,z].map(a=>Math.round(a*16000)).join('/');
   if(!head&&seam.has(key)){maps.set(i,seam.get(key));return seam.get(key)}
   const id=coords.length/3;maps.set(i,id);
   if(head&&y<.061)seam.set(key,id);
   const side=x<0?35:12;

   const X=x,Y=y,Z=z;
   const front=sm(z,.005,.048),low=1-sm(y,.130,.180);
   x*=.83+.22*sm(y,-.020,.061)+.115*front*low;
   z=z*(.79+.31*sm(y,-.035,.060))-.019*sm(y,.015,.067)*(1-front);
   const shirt=1-sm(y,-.079,-.009);
   const clavicle=1-sm(y,-.111,-.056);
   x*=1-.175*shirt-.14*clavicle;
   z*=1-.29*clavicle;
   const ax=Math.abs(x);
   if(ax>.055&&clavicle>0)x-=Math.sign(x)*(ax-.055)*clavicle*.65;
   z-=.031*shirt;
   if(head){
    const temple=sm(Math.abs(x),.057,.082)*sm(z,.005,.040)*(1-sm(y,.098,.156));
    x*=1-.026*temple;
    const ear=sm(Math.abs(X),.068,.078)*sm(Y,.028,.049)*(1-sm(Y,.114,.145))*(1-sm(Z,.011,.035))*sm(Z,-.052,-.029);
    x+=(X*1.036-x)*ear;
    y+=.004*ear;
    z+=(Z*.93+.022-z)*ear;
   }
   y=1.448+y*(y<=0?1.060:.928);
   if(hat&&!hat.userData.earcups){
    const knit=hat.userData.knit703,crown=knit?1.576:1.609;
    const tuck=sm(y,crown-.018,crown+.044);
    x*=1-.13*tuck;z-=tuck*(z+.018)*.125;y-=tuck*(knit?.042:.022);
   }
   coords.push(x,y,z);
   const h=sm(y,1.413,1.482),neck=sm(y,1.324,1.416)*(1-h),amount=sm(Math.abs(x),.017,.080);
   const rest=1-h-neck;
   bones.push(32,31,11,side);
   weights.push(h,neck,rest*(1-.64*amount),rest*.64*amount);
   const shade=sm(y,1.407,1.456)*(1-sm(y,1.466,1.499))*(.18+.25*sm(z,-.017,.041));
   const neckline=(1-sm(y,1.401,1.439))*sm(z,-.022,.004);
   const tone=.715+.26*sm((o.shade[i]??233)/255,.25,.92)-shade+.152*neckline;
   colors.push(tone,tone**1.13,tone**1.26);
   return id
  }
  for(let j=0;j<o.idx.length;j+=3){
   const a=o.idx[j],b=o.idx[j+1],c=o.idx[j+2];
   if(head&&!(skull[(j/3)>>3]>>((j/3)%8)&1))continue;
   if(!head&&(o.pos[a*3+1]<1.447||Math.abs(o.pos[a*3])>.113))continue;
   index.push(copy(a),copy(b),copy(c))
  }
 }

 const state=buildState(man),q=new T.Vector3();
 const cnt=coords.length/3;
 const skin=g.attributes.skinIndex,weight=g.attributes.skinWeight;
 const original=state?.src.attributes.position||p;
 const links=new Map();
 function link(a,b){
  if(!links.has(a))links.set(a,new Set());
  links.get(a).add(b)
 }
 for(const id of face){
  const cid=coords.length/3;
  stitchIDs.push(cid);
  q.fromBufferAttribute(original,id);coords.push(q.x,q.y,q.z);
  const cheek=sm(Math.abs(q.x),.038,.068)*(1-sm(Math.abs(q.y-1.52),.007,.045));
  const brow=sm(q.y,1.568,1.598);
  const tone=.965+.071*brow;

  colors.push(tone,tone-.255*cheek+.104*brow,tone-.255*cheek+.127*brow);
  for(let i=0;i<4;i++){
   bones.push(skin.getComponent(id,i));weights.push(weight.getComponent(id,i));
  }
 }
 for(const id of rim)stitchIDs.push(donor.get(id));
 for(let i=0;i<stitch.length;i++)index.push(stitchIDs[stitch.charCodeAt(i)]);

 for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
  const a=index[i+k],b=index[i+(k+1)%3];
  link(a,b);link(b,a)
 }
 const border=coords.length/3;
 const skinEnd=index.length;
 if(!jacket){
  let last;
  for(const id of collar){
   const base=coords.length/3;
   q.fromBufferAttribute(original,id);
   const x=q.x,y=q.y,z=q.z,s=Math.sign(x)||1;
   const a=Math.abs(x);
   const flap=sm(z,-.019,.003)*(1-sm(a,.062,.075));
   const insideX=x/(.0001+Math.hypot(x,z+.035))*.051+flap*s*.019;
   const insideZ=-.025+(z+.035)/(.0001+Math.hypot(x,z+.035))*.057-flap*.027;
   for(const k of [0,.24,.54,.82,.94,1,1.12]){
    const line=k===1?1:(k>1?.63:(k>.8?.91:1));
    const h=y+(1.395-y)*k+(k<1?.002*Math.sin(k*3.14):k>1?-.018+.018*flap:0);
    const soft=k>0?1:0;
    const neck=sm(z,-.008,.009)*(1-sm(a,.057,.074));
    coords.push(x+(insideX-x)*k+soft*neck*.009*s,h+soft*neck*.001,z+(insideZ-z)*k-.008*soft*neck);
    for(let i=0;i<4;i++){
     bones.push(skin.getComponent(id,i));weights.push(weight.getComponent(id,i));
    }
    colors.push(.391*line,.071*line,.030*line);
   }
   if(last!=null)for(let j=0;j<6;j++)index.push(base+j,last+j,last+j+1,last+j+1,base+j+1,base+j);
   last=base;
  }
 }
 geo.setIndex(index);
 geo.addGroup(0,skinEnd,0);if(index.length>skinEnd)geo.addGroup(skinEnd,index.length-skinEnd,1);

 const attr=(name,arr,d=3,type=Float32Array)=>geo.setAttribute(name,new T.BufferAttribute(new type(arr),d));
 attr('position',coords);attr('color',colors);attr('skinIndex',bones,4,Uint16Array);attr('skinWeight',weights,4);
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
 const wool=mat.clone();
 const head=new T.SkinnedMesh(geo,[mat,wool]);
 head.name='Occipital';head.frustumCulled=false;
 head.bind(man.skeleton,man.bindMatrix);man.parent.add(head);
 // Hide the baked shadow where the swept lock met the left brow.
 const originalMaterial=man.material,skinMat=man.material=originalMaterial.clone();
 const basePatch=originalMaterial.onBeforeCompile;
 const skinTone=new T.Color();
 skinMat.customProgramCacheKey=()=>originalMaterial.customProgramCacheKey()+'/cleanTemple';
 skinMat.onBeforeCompile=function(s,r){
  basePatch.call(this,s,r);
  s.uniforms.browSkin={value:skinTone};
  s.vertexShader='varying vec3 temple;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n temple=position;');
  s.fragmentShader='varying vec3 temple;uniform vec3 browSkin;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float h=temple.y-1.590;
  float patch0=smoothstep(.018,.026,-temple.x)*(1.-smoothstep(.067,.074,-temple.x))*smoothstep(.075,.088,temple.z)*smoothstep(.000,.006,h);
  diffuseColor.rgb=mix(diffuseColor.rgb,browSkin*vec3(1.,1.06,1.06),patch0);
  float transition=smoothstep(.050,.058,-temple.x)*smoothstep(1.565,1.570,temple.y)*(1.-smoothstep(1.572,1.581,temple.y))*smoothstep(.070,.081,temple.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,browSkin,transition);
  float neckPatch=smoothstep(1.365,1.389,temple.y)*(1.-smoothstep(.030,.049,abs(temple.x)))*(1.-smoothstep(1.414,1.442,temple.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,browSkin*vec3(1.035,1.027,1.022),neckPatch*.87);
  if(temple.y>1.390&&temple.y<1.411&&abs(temple.x)<.045&&temple.z>-.004)diffuseColor.rgb=browSkin*vec3(1.02,1.04,1.02);
  `);
 };
 function set(spec){
  mat.color.set(/^#[a-f0-9]{6}$/i.test(spec.skinColor)?spec.skinColor:'#F6B691');
  skinTone.copy(mat.color);
  const stamp=state?.version||0;
  if(stamp===head.userData.version)return;
  head.userData.version=stamp;
  const attr=geo.attributes.position;
  for(let i=0;i<coords.length;i+=3){
   q.fromArray(coords,i);state?.map(q);
   attr.setXYZ(i/3,q.x,q.y,q.z)
  }
  attr.needsUpdate=true;geo.computeVertexNormals();
  const n=geo.attributes.normal;
  for(let i=border;i<coords.length/3;i++){
   const id=collar[Math.floor((i-border)/7)];
   const t=(i-border)%7;
   const qn=q.fromBufferAttribute(g.attributes.normal,id);
   const f=t>0?Math.min(1,t*.42):0;
   qn.x*=1-f*.77;qn.y+=f;qn.z*=1-f*.56;qn.normalize();
   n.setXYZ(i,qn.x,qn.y,qn.z)
  }
  for(let i=0;i<face.length;i++){
   const id=face[i];q.fromBufferAttribute(g.attributes.normal,id);
   if(original.getX(id)<-.025&&original.getY(id)>1.558){
    q.set(original.getX(id)*10,(original.getY(id)-1.555)*6,original.getZ(id)*8).normalize()
   }
   n.setXYZ(stitchIDs[i],q.x,q.y,q.z);
  }
  const R=new T.Vector3();
  for(let iter=0;iter<6;iter++){
   const buf=n.clone();
   for(const [id,set]of links){
    const x=coords[3*id],y=coords[3*id+1],z=coords[3*id+2];
    if(y<1.395||y>1.653||z<.030||id>=cnt&&!(x<-.025&&y>=1.559))continue;
    R.fromBufferAttribute(buf,id);
    q.set(0,0,0);
    for(const other of set){
     q.x+=buf.getX(other);q.y+=buf.getY(other);q.z+=buf.getZ(other)
    }
    q.normalize().lerp(R,.22).normalize();n.setXYZ(id,q.x,q.y,q.z)
   }
  }
  for(let i=0;i<cnt;i++){
   const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
   if(y>1.427||z<-.033)continue;
   const amount=(1-sm(y,1.414,1.446))*sm(z,-.029,-.009);
   q.fromBufferAttribute(n,i);
   R.set(x*10,.22,1).normalize();
   q.lerp(R,.94*amount).normalize();n.setXYZ(i,q.x,q.y,q.z)
  }
  n.needsUpdate=true
 }
 set(spec);
 return {set,head,dispose(){head.removeFromParent();geo.dispose();mat.dispose();wool.dispose();if(man.material===skinMat)man.material=originalMaterial;skinMat.dispose();if(man.geometry===g)man.geometry=src;releaseGarment(src,g)}}
}
