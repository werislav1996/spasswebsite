import assert from 'node:assert/strict'
export function geometrie(o){
 const m=o.children.filter(k=>k.geometry?.attributes.paint&&!k.material.defines?.INK)
 assert.equal(m.length,1,o.name)
 return m[0].geometry
}
// Rastere die tatsächliche Seitenkontur im lokalen Millimeterraster.
// Eine neue Lackierung oder anders sortierte Dreiecke ändern sie nicht.
export function kontur(geo){
 const bild=new Set(),p=geo.attributes.position
 for(let i=0;i<geo.index.count;i+=3){
  const [a,b,c]=[i,i+1,i+2].map(j=>geo.index.getX(j))
  const za=p.getZ(a),zb=p.getZ(b),zc=p.getZ(c),ya=p.getY(a),yb=p.getY(b),yc=p.getY(c)
  const dz=zb-za,dy=yb-ya,vz=zc-za,vy=yc-ya,det=dz*vy-dy*vz
  if(Math.abs(det)<.001)continue
  const z0=Math.ceil(Math.min(za,zb,zc)),z1=Math.max(za,zb,zc)
  const y0=Math.ceil(Math.min(ya,yb,yc)),y1=Math.max(ya,yb,yc)
  for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++){
   const u=((z-za)*vy-(y-ya)*vz)/det,v=((y-ya)*dz-(z-za)*dy)/det
   if(u>=0&&v>=0&&u+v<=1)bild.add(z*1024+y)
  }
 }
 return bild
}
