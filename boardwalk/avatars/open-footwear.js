import {footPanel} from './foot-panels.js?v=bw-197751a3992b';
// Keep the player's selected dye on the upper. Skin and inset soles have
// separate swatches. No dynamically generated copy of a player profile.
import * as T from '../three.js?v=18a1fb25';

const {cos,sin,PI,min,max,abs,pow,exp}=Math,ss=T.MathUtils.smoothstep;
export function cityLast(body,row,far){
 const female=body==='female';
 return ()=>cut(footPanel(female),female,row.cut==='sandals',far,row.sku,row)
}
export async function openLast(body,row,far){
 const {anatomy5165}=await import('../anatomy5165.js?v=519c85d9ec');
 if(row.grade158)row={...row,openInk158:(await import('./foot-last158.js')).openInk158};
 const female=body==='female',foot=await anatomy5165.body({body:female?'fem':'masc'});
 return ()=>cut(foot,female,row.sku==='shoes/sandals'||row.cut==='sandals',far,row.sku,row.shop==='city'?row:null,row.edition?row:null)
}
function cut(body,female,thong,far,sku,city,archive){
 // All exposed feet meet the same shin. Keep each upper’s own material
 // while carrying the calf taper, strap fit and skin finish across all cuts.
 const woven=city?.fabric34==='rope',leather=city?.fabric34==='leather';
 const clog=city?.cut==='clogs'||sku==='shoes/clogs'||archive?.cut==='clogs';
 const pos=[],uv=[],ids=[],weights=[],ix=[],points=[[],[]];
 // Table columns carry the wearer's leather, skin, strap shadow, welt,
 // tread and stitching respectively. Rows hold local occlusion.
 const swatch=city?.last115?null:document.createElement('canvas');
 if(swatch){
 swatch.width=24;swatch.height=64;
 const ctx=swatch.getContext('2d');
 const colors=[[252,251,250,1],[255,255,255,.5],[142,126,119,1],[211,179,134,.23],[53,47,43,.23],[242,224,192,.23]];
 if(city){
  // Keep the almond thread and edge separate from the cedar insole.
  // Split the last swatch between the sand yarn and the brass rivet.
  colors[2]=[125,77,55,.23];colors[3]=[206,177,132,.23];
  colors[4]=[34,41,43,.23];colors[5]=[244,228,200,.23];colors[6]=[214,165,88,.23]
 }
 if(clog){
  colors[3]=[174,176,181,1];colors[4]=[103,111,124,1];colors[5]=[230,233,240,1]
 }
 if(archive){
  const rgb=i=>archive.trim[i].slice(1).match(/../g).map(x=>parseInt(x,16));
  colors[2]=[...rgb(1),.23];colors[3]=[...rgb(2),.23];colors[4]=[...rgb(3),.23];colors[5]=[...rgb(1),.23]
 }
 colors.forEach(([r,g,b,a],col)=>{
  for(let i=0;i<64;i++){
   const k=.33+.67*i/63;
   ctx.fillStyle='rgba('+r*k+','+g*k+','+b*k+','+a+')';ctx.fillRect(col===6?22:4*col,i,city&&col>=5?2:4,1)
  }
 });
 }
 const vertex=(side,x,y,z,col,shade=1)=>{
  const i=pos.length/3,s=side?-1:1,t=ss(z,49,155);
  const a=s*(.12+x*.001);
  pos.push(a,y*.001,z*.001);
  uv.push((col+.5)/6,max(.008,min(.992,(shade-.33)/.67)));
  ids.push(side,side+2,0,0);weights.push(1-t,t,0,0);
  if(y<32&&col!==1)points[side].push({v:new T.Vector3(a,y*.001,z*.001),toe:t});
  return i
 };
 // The shared CC0 foot includes the toes, nails, arches and ankle bones.
 // Map the metatarsal line into each last before applying toe flexion.
 const remap=new Map(),p=body.pos;
 function footPoint(i){
  if(remap.has(i))return remap.get(i);
  let x=abs(p[3*i])*1000,y=p[3*i+1]*1000,z=p[3*i+2]*1000;
  const side=+(p[3*i]<0),heel=1-ss(z,-22,62);
  x-=(female?128:124)+2*ss(z,0,115);
  x*=female?.97:1.013;
  z-=(female?7:4)*heel;
  // Ease the Achilles into the existing ankle without changing the heel's
  // contact with the insole or rescaling the authored toes.
  x*=1-.34*ss(y,39,99)-.38*ss(y,102,159);
  x-=(female?.5:2.6)*ss(y,59,98);
  z*=1-(z<0?.49*ss(y,45,113):.646*ss(y,50,100))-.23*ss(y,106,157);
  if(!city?.last115&&!clog&&z<0){
   const tendon=ss(y,23,63)*(1-ss(y,68,105));
   z+=(female?6.8:10.8)*ss(-z,11,45)*tendon
  }
  const fore=ss(z,40,163);
  if(clog){
   z-=11*ss(z,80,172);
   x*=1-.086*ss(z,36,102);
   x-=.055*max(0,z-100);
   x*=1-.155*ss(y,50,99);
   z*=1-.37*ss(y,55,89);
   // Keep the inset heel continuous with the ankle where it emerges
   // through the edge of the vamp, away from the vent openings.
   z-=9*ss(y,65,107)*ss(z,3,32)
  }
  y=19+(y-(female?6.9:7.8))*(female?.92:.865)+.0022*max(0,z-130)**2;
  y-=max(0,y-55)*.19+max(0,y-82)*.22;
  if(clog){
   y-=max(0,y-75)*ss(z,8,23)*.85;
   // Load the heel into the footbed after the lateral inset.
   const insole=1-ss(y,26,45);
   x*=1-.21*insole;
   z-=(z-48)*.084*insole;
   const inset=ss(y,55,95);
   x*=1-.30*inset;z*=1-.12*inset;
   y=max(y,19.1+liftPoint(z))
  }
  const shin=ss(y,67,109);
  const shade=.939-.09*ss(-y,-51,-22)-.084*(1-min(1,body.uv[2*i]));
  const n=vertex(side,x,y,z,1,(shade+.01*shin-.02*fore)*(clog?.86:1));
  remap.set(i,n);return n
 }
 function liftPoint(z){return .0022*max(0,z-130)**2+.002*max(0,-32-z)**2}
 for(let i=0;i<body.idx.length;i+=3){
  const a=body.idx[i],b=body.idx[i+1],c=body.idx[i+2];
  if(max(p[3*a+1],p[3*b+1],p[3*c+1])>.166)continue;
  ix.push(footPoint(a),footPoint(b),footPoint(c))
 }
 if(city?.last115)return {pos,ix,uv,weights,ids};
 for(let side=0;side<2;side++){
  // Bevelled edge around an asymmetric footbed, broader at the ball
  // than the heel, toe spring and a slight roll at the back.
  function sweep(m,n,path,reverse=false){
   const start=pos.length/3;
   for(let i=0;i<=m;i++)for(let j=0;j<n;j++){
    const a=vertex(side,...path(i/m,2*PI*j/n,i,j));
    if(i){
     const b=start+i*n+(j+1)%n;
     if(reverse!==!!side)ix.push(a-n,a,b-n,b-n,a,b);else ix.push(a-n,b-n,a,b-n,b,a)
    }
   }
  }
  const lift=liftPoint;
  const edge=[ [.01,1,4],[.93,0,4],[.988,1,4],[1,4,4],[1,5,4],[.995,6,2],[1,7,2],
    [1,13,0],[.995,14,0],[.982,15,2],[.96,16,3],[.95,19,3],[.92,20,3],[.885,20,3],[.88,19,3],[.01,19,3] ];
  sweep(edge.length-1,far?32:64,(t,a,i)=>{
   const [r,h,c]=edge[i],u=cos(a),v=sin(a);
   const z=56+130*r*Math.sign(u)*pow(abs(u),.855)-3*r*v*ss(u,.45,1);
   const toe=ss(z,42,132),s=(female?44:46)+10*toe-4*exp(-(((z-14)/31)**2));
   const x=r*s*Math.sign(v)*pow(abs(v),.77)+3*ss(z,0,65)-9*ss(z,113,187);
   // Keep all rim vertices in adjoining dye swatches. A varying that
   // traverses column 1 would show the skin tint midway up the sole.
   const layer=city?(c===0||i>=12&&leather?2:i===9?3:c):c;
   return [x,h+lift(z)+(clog&&i<15?4.8*ss(h,13,18):0),z,clog?(c===0||c===3?3:4):layer,i===14?.79:i===5?.66:i>10?.96:.89]
  },true);
  const tape=(path,w,h,c,steps)=>{
   sweep(steps,far?6:10,(t,a)=>{
    const [x,y,z]=path(t),[ax,ay,az]=path(min(1,t+.01)),[bx,by,bz]=path(max(0,t-.01));
    const tangent=new T.Vector3(ax-bx,ay-by,az-bz).normalize();
    const right=new T.Vector3(0,1,0).cross(tangent);
    if(right.lengthSq()<.00001)right.set(1,0,0);
    right.normalize();
    const up=tangent.cross(right);
    const r=w*Math.sign(cos(a))*pow(abs(cos(a)),.55),s=h*Math.sign(sin(a))*pow(abs(sin(a)),.55);
    return [x+right.x*r+up.x*s,y+right.y*r+up.y*s,z+right.z*r+up.z*s,c,.9+.095*sin(a)]
   })
  };
  if(clog){
   // The cup and back strap follow the ankle rather than the toe pivot.
   const sign=x=>Math.sign(x);
   const up=t=>pow(max(0,cos(t)),.57);
   const vamp=(u,v)=>{
    const a=PI*v*.5,t=sin(a),d=ss(u,.64,1);
    const z=30+156*u-3*t*d-11*t*t*d;
    const w=(47+5*sin(u*PI))*pow(max(.0001,1-pow(u,5)),.35);
    const x=w*sign(t)*pow(abs(t),.90)+1-7*d;
    const h=(female?78:82)-39*u+11*(1-ss(u,.17,.70));
    const y=15+lift(z)+h*up(a)*pow(max(0,1-pow(u,7)),.44);
    return [x,y,z]
   };
   const M=far?24:48,N=far?16:32,k=far?1:2;
   const holes=[];
   for(const j of [-4,0,4])for(const i of [13,17])holes.push([i*k,(8+j)*k]);
   const grid=new Map();
   function face(i,j){
    const key=i*(N+1)+j;
    let v=grid.get(key);if(v!==undefined)return v;
    const edge=holes.find(([a,b])=>Math.max(abs(i-a),abs(j-b))===k);
    let u=i/M,t=2*j/N-1;
    if(edge){
     const [a,b]=edge,phi=Math.atan2(j-b,i-a);
     u=a/M+.034*cos(phi);t=2*b/N-1+.069*sin(phi)
    }
    v=vertex(side,...vamp(u,t),0,edge?.86:1);
    grid.set(key,v);return v
   }
   function quad(a,b,c,d){if(side)ix.push(a,b,c,c,b,d);else ix.push(a,c,b,c,d,b)}
   for(let i=0;i<M;i++)for(let j=0;j<N;j++){
    if(holes.some(([a,b])=>abs(i+.5-a)<k&&abs(j+.5-b)<k))continue;
    quad(face(i,j),face(i+1,j),face(i,j+1),face(i+1,j+1))
   }
   // Rounded inlet rims roll down to the inner wall of each vent.
   for(const [i,j] of holes){
    const loop=[];
    for(let a=-k;a<k;a++)loop.push([i-k,j+a]);
    for(let a=-k;a<k;a++)loop.push([i+a,j+k]);
    for(let a=k;a>-k;a--)loop.push([i+k,j+a]);
    for(let a=k;a>-k;a--)loop.push([i+a,j-k]);
    let previous=loop.map(([i,j])=>face(i,j));
    for(const [radius,drop,shade] of [[.82,.46,.87],[.75,1.64,.66],[.74,4.5,.41]]){
     const row=loop.map(([x,y])=>{
      const a=Math.atan2(y-j,x-i);
      const [X,Y,Z]=vamp(i/M+.034*radius*cos(a),2*j/N-1+.069*radius*sin(a));
      return vertex(side,X,Y-drop,Z,0,shade)
     });
     for(let a=0;a<row.length;a++){
      const b=(a+1)%row.length;quad(previous[a],previous[b],row[a],row[b])
     }
     previous=row
    }
   }
   tape(t=>vamp(0,t*2-1),2.9,2.4,5,far?22:48);
   tape(t=>{
    const a=t*PI;
    return [44*cos(a),25+6*sin(a),24-90*pow(sin(a),.8)]
   },4.6,9.5,0,far?21:42);
   const back=t=>[48*cos(PI*t),55-6*sin(PI*t),49-108*pow(sin(PI*t),.71)];
   tape(back,3.1,10.4,0,far?20:40);
   for(const d of [-1,1])sweep(4,far?10:20,(t,a,i)=>{
    const r=[7.8,8.4,7.9,6.9,.0001][i];return [(42+11*t)*d,55+r*sin(a),49+r*cos(a),i===4?4:2,1]
   })
   if(archive){
    for(let j=-1;j<=1;j++){
     tape(t=>vamp(.58+.36*t,j*.49).map((v,k)=>v+(k===1?2.3:0)),5.6,3.1,5,14)
    }
   }
  }else if(thong){
   if(sku==='N072'){
    // Flex the graduated fin ribs with the ball of the foot.
    sweep(18,40,(t,a)=>{
     const w=37+24*t,u=sin(a),r=t*(1-.10*u*u);
     return [-5+w*u,11+6*Math.sin(t*PI)+3.8*cos(a)+4*r*r,143+118*r,cos(a)<0?4:0,.95]
    });
    for(let j=-2;j<=2;j++)tape(t=>[-5+j*(15+12*t),15+6*sin(t*PI)+4*t*t,151+101*t-2*t*j*j],2.6,1.9,j%2?0:5,16)
   }
   if(sku==='N034'){
    for(const d of [-1,1]){
     // The two diagonal straps cross the arch at different heights.
     // Measurements follow the instep and turn down outside the ball.
     const profile=d===1?[16,50,62,69,72,73,71,71,67,56,14]:[16,51,69,78,81,80,73,63,56,44,14];
     const cross=t=>{
      const k=min(9,Math.floor(t*10)),u=t*10-k;
      const A=profile[max(0,k-1)],B=profile[k],C=profile[k+1],D=profile[min(10,k+2)];
      const h=B+.5*u*((C-A)+u*((2*A-5*B+4*C-D)+u*(3*(B-C)+D-A)));
      return [d*(44+7*t)*cos(PI*t)+1,h,37+92*t]
     };
     tape(cross,10.2,3.9,2,32);
     if(!far)for(const s of [-1,1])tape(t=>cross(t).map((v,i)=>v+[0,3.8,s*6.5][i]),.57,.56,3,32)
    }
   }else{
   tape(t=>[-17,18+t*40,130+3*t],3.5,3.5,city?0:2,3);
   if(city){
    // Flush cap with a crimped flange and a turned rim.
    const rim=[[0,-1],[5.7,-1],[6.8,.1],[6.8,1.4],[6.2,2.2],[3,3.1],[0,3.3]];
    sweep(rim.length-1,far?9:18,(t,a,i)=>{
     const [r,y]=rim[i];return [-17+r*cos(a),59+y,133+r*sin(a),city.design%2?5.25:0,.81+.17*t]
    })
   }
   for(const d of [-1,1]){
    const path=t=>[-17+(d*(female?35.5:37.5)+20)*t+d*12.5*sin(PI*t),
     56+(female?16:19.5)*sin(PI*t)-43*pow(t,5),133-101*t];
    tape(path,9,3.4,0,far?13:26);
    if(!far)for(const edge of [-1,1]){
     if(woven)tape(t=>{
      const [x,y,z]=path(t),a=10*PI*t+edge*PI*.5;
      return [x+7.5*cos(a),y+3.45*sin(a),z+d*3.55*cos(a)]
     },1.25,1,edge===1?4.75:2,54);
     else tape(t=>{const [x,y,z]=path(t);return [x+6.5*edge,y+3.1,z+edge*d*2.3]},city?.85:.54,city?.77:.54,city?3:5,32)
    }
   }
   }
  }else{
   // Shape both edges of the padded band to the slope of the instep.
   function pad(u,v,r){
    const t=u*PI,arch=sin(t),z=78+v*32-7*arch;
    const cut=female?39:41;
    const height=female?62:65;
    return [3-(cut+9*arch+r+2*v)*cos(t),15+pow(arch,.68)*(height+r-13*v+3*cos(t)),z]
   }
   const folds=[[-1,0],[-1,3],[-.97,5],[-.94,5.6],[-.86,4.5],[-.72,5.3],[-.49,5.7],[-.17,5.9],[.17,5.9],[.49,5.7],[.72,5.3],[.86,4.5],[.94,5.6],[.97,5],[1,3],[1,0],[.98,-1],[.3,-1],[-.3,-1],[-.98,-1]];
   sweep(far?14:32,folds.length,(u,a,i,j)=>[...pad(u,...folds[j]),j<2||j>13?2:0,j===4||j===11?.77:.99]);
   if(sku==='N035'){
    for(let j=0;j<5;j++){
     const u=.18+j*.16;
     sweep(9,far?8:14,(t,a)=>{
      const r=7.5*sin(t*PI),v=pad(u,.21,5.6);
      return [v[0]+r*cos(a),v[1]+6.5*cos(t*PI),v[2]+r*sin(a),5,.82+.18*t]
     })
    }
   }
   if(city){
    // Nine raised welts across the padded slide, with alternating yarns
    // on the woven style. Follow the curve and flex of the wearer's arch.
    for(let j=-4;j<=4;j++)tape(t=>pad(t,j*.226,5.15),4.43,1.74,0,far?14:28);
    for(let j=-3;j<=3;j++)for(const d of woven&&!far?[-1,1]:[1]){
     tape(t=>pad(t,j*.246+(woven?.054*d*sin(t*12*PI):0),7.1),1.06,.84,j%2?3:2,far?15:woven?48:30)
    }
   }else if(!far)for(const d of [-1,1])tape(t=>pad(t,d*.86,5.05),.43,.5,5,34)
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,array,n] of [['position',pos,3],['uv',uv,2],['weights',weights,4],['ids',ids,4]])g.setAttribute(key,new T.Float32BufferAttribute(array,n));
 g.setIndex(ix);g.computeVertexNormals();
 {
  // Match the calf normal as the instep disappears under the shin.
  const shade=new T.Vector3(),toward=new T.Vector3(),normal=g.attributes.normal;
  for(const i of remap.values()){
   const j=3*i,t=ss(pos[j+1],.045,.077);
   if(!t)continue;
   toward.set(pos[j]-Math.sign(pos[j])*.117,.001,pos[j+2]*.67).normalize();
   shade.fromBufferAttribute(normal,i).lerp(toward,t).normalize().toArray(normal.array,j)
  }
 }
 const tex=new T.Texture(archive?.grade158?archive.openInk158(g,swatch,archive,female,far):swatch);tex.flipY=false;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 return {g,tex,item34:city||{sku,slot:'shoes',color:'#ffffff',cut:thong?'sandals':clog?'clogs':'slides'},points,users:0,finish:archive?.grade158?mat=>finish(mat,true):finish}
}
function finish(mat,ink=false){
 const base=mat.onBeforeCompile;
 // A positive depth offset pulls the foot forward through the cuff.
 mat.uniforms.bias.value=0;
 mat.customProgramCacheKey=()=>ink?'original-open-shoes158':'coastal-open-soles-fitted';
 mat.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float skinMask=${ink?'1.-step(.5,coord.x)':'step(.17,coord.x)*(1.-step(.33,coord.x))'};
    float skinJoin=skinMask*smoothstep(.031,.066,tailorRest.y);
    {
     vec3 rest=tailorRest*1000.;
     float grain=sin(rest.x*1.92+rest.y*2.37)*sin(rest.z*2.61-rest.y*.83);
     float nearDetail=1.-smoothstep(.57,2.,max(fwidth(rest.x),fwidth(rest.z)));
     float bottom=step(.67,coord.x)*(1.-step(.82,coord.x))*step(rest.y,6.);
     float tread=smoothstep(.66,.88,cos(rest.z*1.12+.29*abs(abs(rest.x)-120.)));
     diffuseColor.rgb*=mix(1.+nearDetail*(.065*grain-.45*tread*bottom),1.08,skinMask);
     roughnessFactor=mix(.64+.05*grain*nearDetail,.82,skinMask);
     diffuseColor.rgb=mix(diffuseColor.rgb,sRGBTransferEOTF(vec4(accent,1.)).rgb*.85,skinJoin);
    }
   `);
  if(ink)shader.fragmentShader=shader.fragmentShader.replace('if(vMapUv.x<=1.5)pigment=vaultFabric21(', 'if(coord.x>.5)pigment=vaultFabric21(');
  // Keep leather grain and edge lighting off the shared ankle surface.
  shader.fragmentShader=shader.fragmentShader
   .replace('normal,gradient,faceDirection','normal,gradient*(1.-skinJoin),faceDirection')
   .replace('*(.067+.136*edge*edge);','*(.067+.136*edge*edge)*(1.-skinJoin);');
 }
}
