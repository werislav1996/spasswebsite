import {charcoal} from '../druckbogen.js'
// u parallel zur Bank bzw. zur Fahrtrichtung, v zeigt zur Sitzseite.
export function site({kit:k,height,ground},x,z,a){
 const c=Math.cos(a),s=Math.sin(a),y=height(x,z)
 const xy=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
 const pt=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
 const rise=(u,v)=>height(...xy(u,v))-y
 const box=(u,h,v,w,b,d,col,m=0,rx=0,rz=0)=>k.box(...pt(u,h,v),w,b,d,col,m,rx,a,rz)
 const rod=(start,end,w,col=charcoal)=>k.wire(...pt(...start),...pt(...end),w,col)
 const block=(u,v,w,d)=>ground.block([[-1,-1],[1,-1],[1,1],[-1,1]]
   .flatMap(([i,j])=>xy(u+i*w/2,v+j*d/2)))
 return {k,a,pt,xy,rise,box,rod,block}
}
