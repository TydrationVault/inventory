import {pools} from './paving149.js'
const coveBounds=pools.map(v=>{
 const x=v.map(a=>a[0]),z=v.map(a=>a[1])
 return {l:Math.min(...x),r:Math.max(...x),t:Math.min(...z),b:Math.max(...z),v}
})
export function inPool(x,z){
 for(const {l,r,t,b,v} of coveBounds){
  if(x<l||x>r||z<t||z>b)continue
  let inside=false
  for(let j=0,k=v.length-1;j<v.length;k=j++){
   const [u,a]=v[j],[w,d]=v[k]
   if((a>z)!==(d>z)&&x<(w-u)*(z-a)/(d-a)+u)inside=!inside
  }
  if(inside)return true
 }
 return false
}
