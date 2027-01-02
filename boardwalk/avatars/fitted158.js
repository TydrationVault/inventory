// Saved Vault and Pier designs matched to the shared Island patterns.
// Keys are the printed names on existing purchases. A row describes the
// look of an item a player already has and never grants or prices one.
export const tops158=new Map([
 ["Koi Pond Hoodie",{"sku":"koi-pond-hoodie","color":"#094268","source":"wheel","fit158":true,"cut":"hoodie"}],
 ["Pier All Stars Jersey",{"sku":"pier-all-stars-jersey","color":"#dc1238","source":"wheel","fit158":true,"cut":"jersey","ownedTop":true}],
 ["Stormline Hoodie",{"sku":"stormline-hoodie","color":"#482883","source":"prize","fit158":true,"cut":"hoodie"}],
 ["Beachcomber Tank",{"sku":"N038","color":"#3498af","source":"vault","fit158":true,"cut":"tank","ownedTop":true}],
 ["Boardwalk After Dark",{"sku":"P090","color":"#150b46","source":"vault","fit158":true,"glow":2,"cut":"jacket"}],
 ["Cherry Bomb Varsity",{"sku":"N108","color":"#fa5085","source":"vault","fit158":true,"cut":"jacket"}],
 ["Cosmic Flight Bomber",{"sku":"P115","color":"#5624a0","source":"vault","fit158":true,"glow":2,"cut":"puffer"}],
 ["Crab Shack Baseball Jersey",{"sku":"N109","color":"#dc4727","source":"vault","fit158":true,"cut":"jersey","ownedTop":true}],
 ["Deepwater Peacoat",{"sku":"N150","color":"#122749","source":"vault","fit158":true,"cut":"jacket"}],
 ["Floatie Fleece",{"sku":"P117","color":"#ffc531","source":"vault","fit158":true,"glow":2,"cut":"sweater","ownedTop":true}],
 ["Forest Sprite Sweater",{"sku":"N132","color":"#168760","source":"vault","fit158":true,"cut":"sweater","ownedTop":true}],
 ["Gilded Outlaw Vest",{"sku":"P149","color":"#ad4433","source":"vault","fit158":true,"glow":3,"cut":"vneck","ownedTop":true}],
 ["Great White Lifeguard Tee",{"sku":"N133","color":"#1679aa","source":"vault","fit158":true,"cut":"tee","ownedTop":true}],
 ["Halfpipe Pullover",{"sku":"P051","color":"#192969","source":"vault","fit158":true,"glow":1,"cut":"sweater","ownedTop":true}],
 ["Iceberg Expedition Coat",{"sku":"P118","color":"#1874ae","source":"vault","fit158":true,"glow":2,"cut":"puffer"}],
 ["Lionfish Track Jacket",{"sku":"P052","color":"#3b1046","source":"vault","fit158":true,"glow":1,"cut":"zipup"}],
 ["Mirrorball Halter",{"sku":"P056","color":"#392655","source":"vault","fit158":true,"glow":1,"cut":"tank","ownedTop":true}],
 ["Night Ferry Sweater",{"sku":"N041","color":"#142f58","source":"vault","fit158":true,"cut":"sweater","ownedTop":true}],
 ["Open Tab Tuxedo",{"sku":"P092","color":"#190d22","source":"vault","fit158":true,"glow":2,"cut":"suit"}],
 ["Order Up Overcoat",{"sku":"N134","color":"#e94b39","source":"vault","fit158":true,"cut":"denim","ownedTop":true}],
 ["Palm Royale Resort Shirt",{"sku":"N113","color":"#137b75","source":"vault","fit158":true,"cut":"polo","ownedTop":true}],
 ["Pier Theater Blazer",{"sku":"N144","color":"#8b1439","source":"vault","fit158":true,"cut":"suit"}],
 ["Quarter Drop Hoodie",{"sku":"P057","color":"#332460","source":"vault","fit158":true,"glow":1,"cut":"hoodie"}],
 ["Sandbar Rash Guard",{"sku":"N044","color":"#04486e","source":"vault","fit158":true,"cut":"sweater","ownedTop":true}],
 ["Seawall Souvenir Jacket",{"sku":"N145","color":"#113976","source":"vault","fit158":true,"cut":"denim","ownedTop":true}],
 ["Slice Club Hoodie",{"sku":"N136","color":"#e94b39","source":"vault","fit158":true,"cut":"hoodie"}],
 ["Sunblock Tee",{"sku":"N045","color":"#c25339","source":"vault","fit158":true,"cut":"tee","ownedTop":true}],
 ["Wake Line Anorak",{"sku":"P060","color":"#04234b","source":"vault","fit158":true,"glow":1,"cut":"zipup"}]
]);
export function savedTop158(look){
 const row=tops158.get(look?.wear?.top);
 if(!row)return null;
 const dye=row.sku[0]==='P'&&look.vaultDyes21?.[row.sku],hex=/^#[a-f0-9]{6}$/i;
 return {...row,name:look.wear.top,slot:'top',dye:hex.test(dye)?dye:null,
  lining:hex.test(look.shirtColor)?look.shirtColor:'#ffffff'}
}

export const bottoms158=new Map([
 ["Cove Club Shorts",{"sku":"cove-club-shorts","owned108":"bball","color":"#0e777a","source":"prize","fit158":true,"art158":"shorts"}],
 ["Stormline Track Pants",{"sku":"stormline-track-pants","owned108":"joggers","color":"#482883","source":"prize","fit158":true,"art158":"track","cut":"joggers"}],
 ["Arcade Carpet Cargos",{"sku":"P075","owned108":"cargo","color":"#15104b","source":"vault","fit158":true,"art158":"cargo","cut":"cargo","glow":1}],
 ["Cinder Trail Pants",{"sku":"P095","owned108":"joggers","color":"#be2637","source":"vault","fit158":true,"art158":"track","cut":"joggers","glow":2}],
 ["Dancing Koi Culottes",{"sku":"P076","owned108":"skirt","color":"#072642","source":"vault","fit158":true,"art158":"skirt","glow":1}],
 ["Deep Groove Flares",{"sku":"P009","owned108":"baggy","color":"#0e1a3f","source":"vault","fit158":true,"art158":"baggy","cut":"baggy","glow":1}],
 ["Diner Pleats",{"sku":"N006","owned108":"skirt","color":"#bd2f43","source":"vault","fit158":true,"art158":"skirt"}],
 ["Finish Line Tearaways",{"sku":"P010","owned108":"joggers","color":"#4d1738","source":"vault","fit158":true,"art158":"track","cut":"joggers","glow":1}],
 ["Ghost Ship Pinstripes",{"sku":"P096","owned108":"chinos","color":"#21385a","source":"vault","fit158":true,"art158":"chinos","cut":"chinos","glow":2}],
 ["Light Rail Shorts",{"sku":"P012","owned108":"bball","color":"#1b1356","source":"vault","fit158":true,"art158":"shorts","glow":1}],
 ["Night Shift Jeans",{"sku":"N084","owned108":"jeans","color":"#342f66","source":"vault","fit158":true,"art158":"ripped","cut":"jeans"}],
 ["Pickleball Pleats",{"sku":"P013","owned108":"skirt","color":"#11253b","source":"vault","fit158":true,"art158":"skirt","glow":1}],
 ["Puddle Jumpers",{"sku":"N086","owned108":"cargo","color":"#ffc531","source":"vault","fit158":true,"art158":"cargo","cut":"cargo"}],
 ["Sidewalk Chalk Skort",{"sku":"N053","owned108":"miniskirt","color":"#22314a","source":"vault","fit158":true,"art158":"miniskirt"}],
 ["Snowdrift Pants",{"sku":"P135","owned108":"joggers","color":"#1874ae","source":"vault","fit158":true,"art158":"sweats","cut":"joggers","glow":3}],
 ["Soda Pop Skirt",{"sku":"N117","owned108":"skirt","color":"#fa5085","source":"vault","fit158":true,"art158":"skirt"}],
 ["Starfield Cargos",{"sku":"P136","owned108":"cargo","color":"#5624a0","source":"vault","fit158":true,"art158":"cargo","cut":"cargo","glow":3}],
 ["Ultraviolet Track Pants",{"sku":"N088","owned108":"joggers","color":"#7424b2","source":"vault","fit158":true,"art158":"track","cut":"joggers"}],
 ["Umbrella Culottes",{"sku":"N054","owned108":"skirt","color":"#f98d45","source":"vault","fit158":true,"art158":"skirt"}],
 ["Voltage Joggers",{"sku":"N118","owned108":"joggers","color":"#25375f","source":"vault","fit158":true,"art158":"joggers","cut":"joggers"}],
 ["Wild Fern Baggy Jeans",{"sku":"N089","owned108":"baggy","color":"#168760","source":"vault","fit158":true,"art158":"baggy","cut":"baggy"}]
]);
export function savedBottom158(look){
 const row=bottoms158.get(look?.wear?.bottom);
 if(!row)return null;
 const dye=row.sku[0]==='P'&&look.vaultDyes21?.[row.sku];
 return {...row,name:look.wear.bottom,slot:'bottom',dye:/^#[a-f0-9]{6}$/i.test(dye)?dye:null}
}
const keys158=new Map([...tops158,...bottoms158].filter(([,r])=>r.source!=='vault').map(([name,r])=>[r.sku,name]));
export function apparelFit158(kind,key){
 return kind==='vault'?[tops158,bottoms158].some(m=>m.get(key)?.source==='vault'):kind==='prize'&&keys158.has(key)
}
export function apparelRow158(row){
 if(!row||row.basic24||row.shop==='city')return false;
 const item=(row.slot==='top'?tops158:row.slot==='bottom'?bottoms158:null)?.get(row.name);
 return !!item&&(!row.key||row.key===item.sku)
}
// The attached pieces of some Vault prints were bound to the longer Classic
// skeleton. Move them to the matching joint of the shared City pattern.
export function attach158(A,base,sku,female=true){
 const n=A.pos.length/3,names=A.names.length;
 if(n<=base)return A;
 const jidx=A.jidx.slice(),pos=A.pos.slice();
 for(let i=base;i<n;i++){
  const left=pos[3*i]>0;
  for(let k=4*i;k<4*i+4;k++)if(A.wts[k]&&jidx[k]>=names-1)jidx[k]=left?6:11;
   else if(A.wts[k]&&sku==='P052'&&jidx[k]>3)jidx[k]=left?6:11;
  // Bowling pins sit on the outside of the back panel.
  if(sku==='P091')pos[3*i+2]-=female?.021:.044
 }
 return {...A,jidx,pos}
}
// Two lined tails for the opera coat, hung from the waist seam at the back.
// Each is a single curved panel with a folded edge, in place of loose ribs.
export function tails158(A,base){
 const pos=Array.from(A.pos.slice(0,3*base)),uv=Array.from(A.uv.slice(0,2*base)),jidx=Array.from(A.jidx.slice(0,4*base)),wts=Array.from(A.wts.slice(0,4*base));
 const idx=Array.from(A.idx).filter((_,i,a)=>{const t=i-i%3;return a[t]<base&&a[t+1]<base&&a[t+2]<base});
 const cols=14,rows=16;
 for(const side of [1,-1])for(const face of [0,1]){
  const start=pos.length/3;
  for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
   const t=r/rows,u=c/cols;
   // The inner edge drops straight. The outer edge cuts away to a round end.
   const width=.158-.088*t*t,x=.005+.004*t+width*u;
   const drop=.245*t*(1-.34*u**3),round=.020*Math.max(0,t-.72)/.28*(2*u-1)**4;
   const fold=.0055*t*Math.sin(u*9.4+side*.5);
   const y=1.012-drop+round,z=-.158+.066*(u*width/.158)**2-.019*t+fold+(face?.0042:0);
   pos.push(side*x,y,z);
   // Plain coat cloth outside, the darker turned facing inside.
   uv.push((face?22:96)/256,(face?226:150+52*t)/512);
   jidx.push(0,0,0,0);wts.push(1,0,0,0)
  }
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const a=start+r*(cols+1)+c,b=a+1,d=a+cols+1,e=d+1;
   if((side>0)===!face)idx.push(a,b,d,b,e,d);else idx.push(a,d,b,b,d,e)
  }
 }
 const n=pos.length/3,dye34=new A.dye34.constructor(n);dye34.set(A.dye34.slice(0,base));
 return {...A,pos:new Float32Array(pos),uv:new Float32Array(uv),jidx:new A.jidx.constructor(jidx),wts:new A.wts.constructor(wts),idx:new A.idx.constructor(idx),dye34}
}
