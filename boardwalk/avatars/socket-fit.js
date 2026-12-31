// Work in actor space. An attachment inherits stance and rotation but not
// a bone's stretch or shear. Stature is applied once by the actor root.
// Preserve the socket origin and any deliberately uniform model-unit scale.
export function rigidSocket(m,size=1){
 const a=m.elements;
 let x=a[0],y=a[1],z=a[2],u=a[4],v=a[5],w=a[6];
 const l=Math.hypot(x,y,z);
 if(!(l>1e-8)){x=1;y=z=0}else{x/=l;y/=l;z/=l}
 let i=y*w-z*v,j=z*u-x*w,k=x*v-y*u;
 let d=Math.hypot(i,j,k);
 if(!(d>1e-8)){
  if(Math.abs(y)<.95){i=-z;j=0;k=x}
  else{i=0;j=z;k=-y}
  d=Math.hypot(i,j,k)
 }
 i/=d;j/=d;k/=d;
 a[0]=x*size;a[1]=y*size;a[2]=z*size;
 a[4]=(j*z-k*y)*size;a[5]=(k*x-i*z)*size;a[6]=(i*y-j*x)*size;
 a[8]=i*size;a[9]=j*size;a[10]=k*size;
 return m
}
