// Örtliche Geländerkörper. Das Raster in space.js erhält die AABB, während
// Körper und Schüsse denselben geneigten, lotrecht geschnittenen Holm prüfen.
export function holmKoerper(id,a,b,w,h,mat='metal'){
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dx,dz)
 if(!(L>0&&w>0&&h>0))throw Error('Ungültiger Holm '+id)
 const X=dx/L,Z=dz/L,g=dy/L
 const x=(a.x+b.x)/2,y=(a.y+b.y)/2,z=(a.z+b.z)/2
 function test(px,py,pz,r=.33,hh=1.77){
  const u=(px-x)*X+(pz-z)*Z,v=(px-x)*Z-(pz-z)*X
  if(Math.max(0,Math.abs(u)-L/2)**2+Math.max(0,Math.abs(v)-w/2)**2>r*r)return false
  const mitte=y+Math.min(L/2,Math.max(-L/2,u))*g
  return py+.23<mitte+h/2&&py+hh>mitte-h/2
 }
 function strahl(p,d,range){
  const u=(p.x-x)*X+(p.z-z)*Z,du=d.x*X+d.z*Z
  let ein=0,aus=range
  for(const [o,f,r] of [[u,du,L/2],[(p.x-x)*Z-(p.z-z)*X,d.x*Z-d.z*X,w/2],[p.y-y-u*g,d.y-du*g,h/2]]){
   if(Math.abs(f)<1e-10){if(Math.abs(o)>r)return Infinity;continue}
   const l=(-r-o)/f,t=(r-o)/f
   ein=Math.max(ein,Math.min(l,t));aus=Math.min(aus,Math.max(l,t))
   if(ein>aus)return Infinity
  }
  return ein
 }
 return {kind:'sbau',bau:true,modell:'holm',id,mat,x,y,z,w:Math.abs(dx)+Math.abs(Z)*w,
  h:Math.abs(dy)+h,d:Math.abs(dz)+Math.abs(X)*w,test,strahl}
}
export function holm(m,...daten){
 const q=holmKoerper(...daten)
 m.solids.push(q)
 return q
}
