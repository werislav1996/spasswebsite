// Die Längen werden schon durch die bestehende Sturzphysik begrenzt.
// Zusätzlich darf ein Gelenk an der Streckgrenze seine Beugeseite nicht
// schlagartig wechseln. Nur der mittlere Punkt wird vor dem Wandsweep geführt.
function falte(a,b,c,alt,achse,grenze){
 const x=c.x-a.x,y=c.y-a.y,z=c.z-a.z
 const quadrat=x*x+y*y+z*z
 if(quadrat<.018)return
 const anteil=((b.x-a.x)*x+(b.y-a.y)*y+(b.z-a.z)*z)/quadrat
 const u=b.x-a.x-anteil*x,v=b.y-a.y-anteil*y,w=b.z-a.z-anteil*z
 const radius=Math.hypot(u,v,w)
 if(radius>.11)return
 // Der vorige Beugevektor wird auf die neue Gelenkebene projiziert.
 const vorher=((alt.x-a.x)*x+(alt.y-a.y)*y+(alt.z-a.z)*z)/quadrat
 let dx=alt.x-a.x-vorher*x,dy=alt.y-a.y-vorher*y,dz=alt.z-a.z-vorher*z
 let n=Math.hypot(dx,dy,dz)
 if(n<.012){
  const s=(achse.x*x+achse.y*y+achse.z*z)/quadrat
  dx=achse.x-s*x;dy=achse.y-s*y;dz=achse.z-s*z
  n=Math.hypot(dx,dy,dz)
  if(n<.01)return
 }
 const fehlt=grenze-(dx*u+dy*v+dz*w)/n
 if(fehlt<=0)return
 const faktor=Math.min(.011,fehlt)*.6/n
 b.x+=dx*faktor;b.y+=dy*faktor;b.z+=dz*faktor
}

export function beugen55(e,n,alt,alter){
 if(n.length!==14||alter>1.7)return
 const [,h,t,,l,r]=n
 // Brustnormale aus Rumpf und Schulterachse. Sie folgt der Drehung
 // auch nach einem Überschlag an der Brüstung.
 const x=r.x-l.x,y=r.y-l.y,z=r.z-l.z
 const a=t.x-h.x,b=t.y-h.y,c=t.z-h.z
 const vorn={x:b*z-c*y,y:c*x-a*z,z:a*y-b*x}
 const hinten={x:-vorn.x,y:-vorn.y,z:-vorn.z}
 for(let i=0;i<2;i++){
  const k=i?'R':'L',w=e.impact
  if(!w?.missing?.['leg'+k]||w.schnitt52?.['leg'+k]==='foot')falte(h,n[12+i],n[8+i],alt[12+i],vorn,.049)
  if(!w?.missing?.['arm'+k]||w.schnitt52?.['arm'+k]==='hand')falte(n[4+i],n[10+i],n[6+i],alt[10+i],hinten,.039)
 }
}
