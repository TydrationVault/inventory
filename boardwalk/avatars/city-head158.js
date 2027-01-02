// The historic crowns and frames have different local origins to the
// newer rail. Fit each original shell to the calibrated forehead and ear
// anchors. Keep the UVs in local space so the catalogue repeat is unchanged.
import {loom,millinery,palette} from '../city-gear17.js';
import {entry} from '../store-layout6817.js';
import {displayCity19} from '../retail-fashion19.js';
import {rimProfile} from './millinery.js';
import {cityFull158} from './city-archive158.js';
import {finish34} from '../pbr34.js';

export function citySetHat158(items){
 const row=items.find(i=>cityFull158(i?.sku));
 if(!row)return null;
 const stock=entry[row.sku],cut={princess:'tiara',farmer:'straw',hipcity:'cap'}[row.sku];
 return {...stock,city158:true,slot:'hat',cut,color:row.color||stock.color}
}

export function legacyHead158(T,item,female,far){
 const {sku,cut,color}=item;
 const glasses=item.slot==='glasses',anchor=!item.area26&&!glasses;
 let mesh;
 if(anchor){
  const b=loom();
  millinery(b,sku,palette(sku,color));
  mesh=b.show().children[0]
 }else mesh=displayCity19(sku,color).getObjectByProperty('isMesh',true);
 mesh.name=item.name;
 mesh.userData.sku=sku;
 mesh.userData.item34=item;
 mesh.castShadow=!far;
 mesh.receiveShadow=true;
 finish34(mesh.material,far?{...item,noSparks34:true}:item,'fabric',mesh);
 if(glasses){
  const basic=sku==='shades',size=(female?.956:.853)*(basic?.926:1);
  const p=mesh.geometry.attributes.position;
  for(let k=0;k<p.count;k++){
   const hook=T.MathUtils.smoothstep((basic?-.031:.044)-p.getZ(k),0,.077);
   p.setX(k,p.getX(k)-Math.sign(p.getX(k))*hook*(female?.005:.0028));
   p.setY(k,p.getY(k)+(female?0:.006*hook))
  }
  mesh.scale.setScalar(size);
  mesh.position.set(0,(female?1.550:1.659)-size*(basic?.035:.103),(female?.112:.0865)-size*(basic?.043:.118));
  return mesh
 }
 const open=cut==='tiara'||cut==='flora'||cut==='visor';
 const knit=cut==='beanie'||cut==='pom';
 const kind=knit?'beanie':cut==='flat'||cut==='cap'?'dad':cut==='boater'||cut==='western'||cut==='sun'?'straw':cut;
 const rim=rimProfile(female,kind);
 const pad=open?1.05:1;
 mesh.scale.set(rim.x/99*pad,(female?.96:.91),rim.z/119*pad);
 mesh.position.set(0,rim.cy*.001-.151*mesh.scale.y,rim.cz*.001+.006*mesh.scale.z);
 if(open){
  mesh.userData.ornament111=true;
  // The band tucks the curls at the temples but leaves the crown open.
  // Use the shallow pitch of the original band and keep the dome clear.
  mesh.userData.openBand159={userData:{crown108:{...rim,cy:rim.cy-9,top:285,lift:1,bill:true,open159:true}}};
 }
 else mesh.userData.crown108=rim;
 if(knit)mesh.userData.knit703=mesh.userData.lowDome=true;
 return mesh
}
