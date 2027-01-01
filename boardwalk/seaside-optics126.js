// Lens outlines measured from the supplied designs, inner edge clockwise from the bridge.
// Local coordinates are millimetres; fitted frames are emitted in head bind space.
const profiles={
 walkclassic:{
  edge:[[10,8],[14,15],[26,18.6],[46,19.7],[63,18],[70,15],[71.8,8],[68,-7],[62,-18],[49,-21.5],[31,-20.5],[20,-16],[14,-6]],
  tint:0x354439,rim:4.1,top:3.4,wing:3.5,front:5.2,bow:14,band:12,bridge:13,shine:.215
 },
 cobaltsport:{
  edge:[[9,8],[11,14],[22,16.4],[47,19],[66,20],[74,18],[76,12],[72,-4],[66,-15],[55,-18],[33,-19],[20,-16],[14,-8]],
  tint:0x1666be,rim:2.65,top:2,wing:2.6,front:3.8,bow:22,band:8,bridge:12,shine:.51
 },
 tidalslate:{
  edge:[[10,8],[12,14],[24,16.8],[48,17.4],[66,17],[73,14],[73.2,5],[69,-11],[64,-17],[48,-18],[22,-17.6],[16,-14],[12,-4]],
  tint:0x5b647d,rim:2.65,top:1.5,wing:2.3,front:4.2,bow:12.5,band:8,bridge:10,shine:.52
 },
 anchorsquare:{
  edge:[[10,9],[14,16],[29,19.3],[50,20.4],[68,19],[73,15],[73,7],[70,-12],[66,-19],[56,-22],[32,-22],[22,-20],[16,-15],[12,-3]],
  tint:0x627565,rim:3.1,top:2.3,wing:3.2,front:4.7,bow:13,band:9,bridge:13,shine:.49
 },
 driftround:{
  edge:[[10,5],[14,15],[27,21],[42,22.6],[59,19],[68,11],[69.6,-1],[65,-15],[54,-24],[38,-26.4],[24,-22.7],[15,-13]],
  tint:0x665e3b,rim:2.95,top:1.4,wing:5.4,front:4.6,bow:12,band:7,bridge:13,shine:.29
 },
 pierkeyhole:{
  edge:[[11,4],[16,14],[29,20],[43,21],[57,19],[67,13],[69.6,3],[67,-9],[58,-19],[46,-23.9],[32,-23.4],[21,-18],[14,-9]],
  tint:0x404745,rim:3.9,top:1.9,wing:4.6,front:5.3,bow:13,band:10,bridge:14.8,shine:.49
 },
 ripchunky:{
  edge:[[12,7],[15,13.8],[27,16],[48,16.4],[62,15.6],[68,12.5],[68.6,5],[65.4,-10],[60,-15.5],[43,-18],[28,-17.8],[20,-15],[15,-7]],
  tint:0x41485e,rim:5.9,top:2.65,wing:3.7,front:7.6,bow:14.5,band:15.5,bridge:11,shine:.39
 }
};
const {sin,cos,PI,max,min,abs,sqrt,pow}=Math;
function spline(keys,t,loop=false){
 const n=keys.length,j=Math.floor(t),u=t-j;
 const at=i=>keys[loop?(i+n)%n:min(n-1,max(0,i))];
 const a=at(j-1),b=at(j),c=at(j+1),d=at(j+2);
 return b.map((v,i)=>v+.5*u*(c[i]-a[i]+u*((2*a[i]-5*v+4*c[i]-d[i])+u*(3*(v-c[i])+d[i]-a[i]))))
}
function shell(){
 const pos=[],faces=[],rgb=[];
 return {
  row(points,hue,join=true,reverse=false){
   const count=pos.length/3,n=points.length;
   for(let i=0;i<n;i++){
    const [x,y,z]=points[i],color=typeof hue==='function'?hue(x,y,z):hue;
    pos.push(x*.001,y*.001,z*.001);rgb.push(color.r,color.g,color.b);
    if(!join)continue;
    const a=count+i,b=count+(i+1)%n;
    if(reverse)faces.push(a-n,a,b,b,b-n,a-n);
    else faces.push(a-n,b-n,b,b,a,a-n)
   }
  },
  mount(T,g,name,m){
   if(!pos.length)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
   const piece=new T.Mesh(geo,m);piece.name=name;g.add(piece)
  }
 }
}
// Filleted sheet sections swept along a measured path. Width and thickness taper
// independently through the end-piece, temple bend and acetate ear tip.
function rail(layer,keys,side,axis,hue,far,rounded=.48){
 const res=far?8:16,N=(keys.length-1)*(far?2:4),curve=a=>Math.sign(a)*pow(abs(a),rounded);
 for(let k=0;k<=N;k++){
  const t=k*(keys.length-1)/N;
  const [x,y,z,w,h]=spline(keys,t);
  const pts=[];
  const a=spline(keys,max(0,t-.05)),b=spline(keys,min(t+.05,keys.length-1));
  const dx=b[0]-a[0],dz=b[2]-a[2],dl=Math.hypot(dx,dz)||1;
  for(let j=0;j<res;j++){
   const u=curve(cos(2*PI*j/res))*max(.02,w)/2,v=curve(sin(2*PI*j/res))*max(.02,h)/2;
   if(axis==='arm')pts.push([side*(x-u*dz/dl),y+v,z+u*dx/dl]);
   else if(axis==='nose')pts.push([side*(x+u),y,z+v]);
   else if(axis==='rivet')pts.push([side*(x+u),y+v,z]);
   else pts.push([side*x,y+v,z+u])
  }
  layer.row(pts,hue,k>0,side<0)
 }
}
function coastalLight(material,glass,blue){
 // Curved lens Fresnel response under a soft sky and horizon, evaluated in
 // view space for indoor previews and rooms with no reflection probe.
 material.customProgramCacheKey=()=>glass?(blue?'coastMirror126':'coastGlass126'):'coastAcetate126';
 material.onBeforeCompile=shader=>{
  if(glass){
   shader.vertexShader='varying float latitude126;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlatitude126=(position.y-.104)*24.;');
   shader.fragmentShader='varying float latitude126;\n'+shader.fragmentShader
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye126=normalize(vViewPosition);
   vec3 reflected126=reflect(-eye126,normal);
   float sky126=smoothstep(-0.26,.4,reflected126.y);
   float glint126=pow(max(dot(reflected126,normalize(vec3(-.38,.72,.61))),0.),16.);
   float soft126=pow(max(dot(reflected126,normalize(vec3(.55,.49,.72))),0.),7.);
   float edge126=pow(1.-max(dot(normal,eye126),0.),3.);
   ${glass?`
    float band126=smoothstep(-.81,.77,reflected126.y*.48+latitude126*1.04);
    float glow126=.45*sky126+.55*band126;
    vec3 coat126=mix(vec3(.04,.055,.072),vec3(.53,.63,.74),glow126);
    outgoingLight=diffuseColor.rgb*(.58+.53*glow126)+.115*outgoingLight
      +(.088+.12*soft126+.11*glint126+.24*edge126)*coat126;
    ${blue?`
     outgoingLight=mix(vec3(.014,.116,.38),vec3(.34,.71,1.),.79*band126+.21*sky126)+
       vec3(.36,.32,.25)*soft126+vec3(.34,.38,.39)*glint126+vec3(.1)*edge126;
    `:''}
   `:`
    outgoingLight+=vec3(.88,.94,1.)*(.021*sky126+.051*soft126+.093*glint126+.031*edge126);
   `}
   #include <opaque_fragment>`)
 }
 return material
}
export function seasideOptics126(T,item,color,body,far=false){
 const key=item.frame126,m=profiles[key],female=body==='female',scale=body?(female?.956:.853):1;
 const classic=key==='walkclassic',keyhole=key==='pierkeyhole',sport=key==='cobaltsport',tortoise=key==='driftround',chunky=key==='ripchunky';
 const group=new T.Group();group.name=item.name;group.userData.sku=item.sku;
 const frame=shell(),hardware=shell(),lenses=shell(),silver=new T.Color(tortoise?0xcaab7c:0xc2cbd1),dye=new T.Color(color||item.color);

 const pigment=tortoise?(x,y,z)=>{
  const vein=sin(1.02*x+.54*y+z*.43)+.61*cos(y*1.2+z*.64)+.54*sin(1.9*y+.78*z-x*.91)+.74*cos(x*.43+y*.32-z*.19);
  return dye.clone().multiplyScalar(.14+1.55*T.MathUtils.smoothstep(vein,-1.19,.92))
   .lerp(new T.Color(0xe89138),.26*T.MathUtils.smoothstep(vein,.8,1.92))
 }:dye;
 const front=x=>119-m.bow*(x/79)**2;
 const eye=new T.Color(m.tint);
 const count=m.edge.length*(far?2:6);
 const inner=Array.from({length:count},(_,i)=>spline(m.edge,m.edge.length*i/count,true));
 for(const side of [-1,1]){
  const profile=inner.map(([x,y],i)=>{
   const [a,b]=inner[(i+count-1)%count],[c,d]=inner[(i+1)%count];
   const magnitude=Math.hypot(b-d,c-a)||1;
   const u=(b-d)/magnitude,v=(c-a)/magnitude;
   const brow=T.MathUtils.smoothstep(y,2,17),tip=T.MathUtils.smoothstep(x,52,71)*T.MathUtils.smoothstep(y,-5,11);
   return [x,y,u*(m.rim+m.wing*tip+.25*brow),v*(m.rim+brow*m.top+.5*tip)]
  });
  const boundary=far?[[0,.21],[.17,.49],[.84,.49],[1,.27],[1,-.38],[.12,-.48],[0,-.18],[0,.21]]:
   [[0,.07],[.025,.32],[.12,.46],[.25,.51],[.74,.51],[.9,.455],[.982,.33],[1,.13],[1,-.29],[.94,-.44],[.81,-.5],[.16,-.5],[.04,-.42],[0,-.21],[0,.07]];
  boundary.forEach(([mix,depth],j)=>{
   const ring=profile.map(([x,y,dx,dy])=>{
    const X=x+dx*mix,Y=y+dy*mix;
    return [side*X,104+Y,front(X)+depth*m.front]
   });
   frame.row(ring,pigment,j!==0,side<0)
  });
  // The lens edge disappears into the bevel. A single outward surface avoids
  // drawing the same translucent pixel twice through the back wall.
  const n=far?3:8;
  for(let j=0;j<=n;j++){
   const f=j/n;
   lenses.row(inner.map(([x,y])=>{
    const X=41+(x-41)*f*1.013,Y=y*f*1.013;
    return [side*X,104+Y,front(X)+1.48*(1-f*f)+.2]
   }),eye,j!==0,side<0)
  }

  // Moulded nose rests follow the bridge down, with a small inside saddle.
  const pad=keyhole?9.35:9.7,drop=tortoise?2:0;
  rail(frame,[[pad+1,112,118,2,2],[pad,109,116,4.3,8],[pad-.7,104,116,4.6,10],
    [pad+.8,98+drop,116.4,5,11],[pad+3.2,93+drop,118.2,4.1,7.6],[pad+5,92+drop,119,.1,.1]],side,'nose',pigment,far,.74);
  const end=tortoise||keyhole?73.6:chunky?76:sport?78.5:76.7;
  const y=104+(sport?12.4:tortoise?9.3:keyhole?9.6:11.4),z=front(end);
  const out=body?(female?82.1:77.9)/scale:85;
  const earZ=body?(female?119-(112-6)/scale:119-(87+28)/scale):-1;
  const foldZ=body?(female?earZ-30:earZ-29):-34;
  const rise=body?(female?0:9):0,h=m.band;
  // Overswept outer lug, seated hinge and hinge gap.
  const hingeZ=z-10.2;
  rail(frame,[[end-5,y+1.7,front(end-5)-.3,m.front*.7,h*.25],[end-2.2,y+.4,z+.2,m.front+.4,h*.9],
   [end,y,z-.7,m.front+1.1,h],[end+2,y,z-4.5,m.front+.5,h],[end+2.3,y,hingeZ,m.front,h],
   [end+2.3,y,hingeZ-.25,.06,.06]],side,'arm',pigment,far);
  const start=end+2.45;
  rail(frame,[[start,y,hingeZ-.62,.15,.2],[start,y,hingeZ-.88,m.front,h],
   [start+.8,y-.3,hingeZ-7,m.front,h],[start+1.9,y-1,hingeZ-25,m.front*.82,h*.84],
   [out+(female?2.5:-.9),110+rise*.46,45,m.front*.76,h*(sport?.64:.53)],[out+(female?1.6:0),107+rise,earZ+17,3.6,5.5],
   [out-.2,105+rise,earZ+7,3.65,5.9],[out-.35,101+rise,earZ,3.95,6.2],
   [out-3.1,91+rise,foldZ+13,4.1,7.8],[out-5.7,86+rise,foldZ+5,4,7.5],
   [out-7,84+rise,foldZ+1,3,5.3],[out-7.1,84+rise,foldZ,.02,.02]],side,'arm',pigment,far);
  if(far)continue;
  for(let j=-1;j<=1;j++)rail(hardware,[[start-2.2,y+j*1.97-.97,hingeZ,2.5,3.3],[start-2.2,y+j*1.97+.9,hingeZ,2.5,3.3]],side,'nose',silver,false,.94);
  if(classic||keyhole||tortoise){
   const cx=end-2.6,cy=y+1.1,cz=front(cx)+m.front*.51,w=classic?4.2:tortoise?1.8:2.9;
   rail(hardware,[[cx,cy,cz-1,w,1.75],[cx,cy,cz+.33,w,1.75],[cx,cy,cz+.6,w*.78,1.45],[cx,cy,cz+.74,.01,.01]],side,'rivet',silver,false,.93)
  }
 }
 const h=104+m.bridge,b=keyhole?5.6:chunky?10.2:classic?8.5:tortoise?5.2:6.6;
 const bridge=keyhole?[[0,h,119.65,5,b],[4,h-1,119.2,5,b+.95],[7.2,h-4,119,5,7.4],[9.8,h-7,118.8,5,9],[13,h-6,118.6,4,10]]:
 [[0,h,119.8,m.front,b],[5.4,h-.55,119.4,m.front,b+.8],[9,h-2,118.9,m.front,b+3.2],[11.2,h-1.9,118.5,m.front-.35,b+2.8],[12.9,h+1.25,118,m.front*.5,b*.59]];
 rail(frame,[...bridge.slice(1).reverse().map(([x,...a])=>[-x,...a]),...bridge],1,'cross',pigment,far);
 const coat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:m.shine,metalness:.04});
 frame.mount(T,group,'Hand polished frame',coastalLight(coat,false,false));
 if(!far)hardware.mount(T,group,'Hinges and pins',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.57,roughness:.31}));
 const glass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:.23,opacity:sport?.936:classic||keyhole||chunky?.867:.825});
 glass.forceSinglePass=true;
 lenses.mount(T,group,'Curved tinted lenses',coastalLight(glass,true,sport));
 if(body){
  group.scale.setScalar(scale);
  group.position.set(0,(female?1.55:1.659)-.104*scale,(female?.112:.087)-.119*scale)
 }
 return group
}
