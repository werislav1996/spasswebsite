// Die Vermessung umfasst stellenweise auch Längsparkplätze innerhalb
// der Trottoirkontur. Parkflächen werden aus Gehfläche, Randstein und
// Laufhöhe gleichermassen ausgespart. Jeder Ausschnitt ist konvex.
import {contains} from './ground.js'

function edges(r,fn){
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)fn(r[j],r[j+1],r[i],r[i+1])
}
function overlaps(box,l,t,r,b){
 return box.l<r&&box.r>l&&box.t<b&&box.b>t
}
export function bays(layers){
 return layers.filter(a=>a.count).map(({rings:[ring]})=>{
   const x=ring.filter((_,i)=>i%2===0),z=ring.filter((_,i)=>i%2)
   return {ring,l:Math.min(...x),t:Math.min(...z),r:Math.max(...x),b:Math.max(...z)}
 })
}
export function onBay(list,x,z){
 return list.some(box=>overlaps(box,x,z,x,z)&&contains(box.ring,x,z))
}
export function nearby(list,[l,t,r,b]){
 return list.filter(box=>overlaps(box,l,t,r,b))
}

export function carve(polys,list){
 for(const box of list){
   const next=[]
   for(let poly of polys){
     if(poly.every(p=>p[0]<box.l)||poly.every(p=>p[0]>box.r)||
        poly.every(p=>p[1]<box.t)||poly.every(p=>p[1]>box.b)){
       next.push(poly);continue
     }
     edges(box.ring,(x,z,X,Z)=>{
       if(poly.length<3)return
       const inside=[],outside=[]
       const dist=([a,b])=>(a-x)*(z-Z)+(b-z)*(X-x)
       for(let i=0,j=poly.length-1;i<poly.length;j=i,i++){
         const a=poly[j],b=poly[i],u=dist(a),v=dist(b)
         if(u*v<0){
           const f=u/(u-v),cut=[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
           inside.push(cut);outside.push(cut)
         }
         if(v>=0)inside.push(b)
         if(v<=0)outside.push(b)
       }
       if(outside.length>=3)next.push(outside)
       poly=inside
     })
   }
   polys=next
 }
 return polys
}

export function segments(a,b,polygons,visible,draw){
 const steps=[0,1],dx=b.x-a.x,dz=b.y-a.y
 for(const poly of polygons)edges(poly,(x,z,X,Z)=>{
   const du=X-x,dv=Z-z,det=dx*dv-dz*du
   if(Math.abs(det)<1e-9)return
   const t=((x-a.x)*dv-(z-a.y)*du)/det,u=((x-a.x)*dz-(z-a.y)*dx)/det
   if(t>0&&t<1&&u>=0&&u<=1)steps.push(t)
 })
 steps.sort((a,b)=>a-b)
 for(let i=1;i<steps.length;i++){
   const start=steps[i-1],end=steps[i],mid=(start+end)/2
   if(end-start<1e-6||!visible(a.x+mid*dx,a.y+mid*dz))continue
   draw(start===0?a:a.clone().lerp(b,start),end===1?b:a.clone().lerp(b,end))
 }
}

export function cutEdges(THREE,ring,list,draw){
 for(const box of list){
   const others=list.filter(other=>other!==box)
   edges(box.ring,(x,z,X,Z)=>{
     const a=new THREE.Vector2(x,z),b=new THREE.Vector2(X,Z)
     segments(a,b,[ring,...others.map(s=>s.ring)],
       (u,v)=>contains(ring,u,v)&&!onBay(others,u,v),draw)
   })
 }
}
