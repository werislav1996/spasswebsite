// Wand, Tritt und Decke beziehen sich auf dieselbe gekürzte Achse.
// Die Wände werden an Querungen aufgeschnitten, nicht der ganze Weg gesperrt.
export function wegAchse({a,b,w,kind}){
 const dx=b.x-a.x,dz=b.z-a.z
 if(a.y===b.y&&(a.w||b.w)&&!['stairs','water'].includes(kind)){
  const ab=r=>r.w?Math.min(r.w*.5/(Math.abs(dx)||1e-8),r.d*.5/(Math.abs(dz)||1e-8)):0
  const l=ab(a),r=ab(b)
  if(l+r>=.999)return
  a={...a,x:a.x+l*dx,z:a.z+l*dz}
  b={...b,x:b.x-r*dx,z:b.z-r*dz}
 }
 const x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z),y=b.y-a.y
 if(L<.001)return
 return {a,b,x,y,z,L,w,kind}
}
function ausschnitt(m,e,x,y,z){
 if(m.n!==7&&m.n!==8&&m.n!==11)return false
 // Kein Abschluss quer vor dem Austritt in eine Halle oder vor einem zweiten Aufgang.
 for(const r of m.rooms){
  if(Math.abs(y-r.y)>.86||r.i===e.a.i||r.i===e.b.i)continue
  if(Math.abs(r.x-x)<r.w/2+.17&&Math.abs(r.z-z)<r.d/2+.17)return true
 }
 for(const p of m.ways){
  if(p===e||['indoor','air','water','cable'].includes(p.kind))continue
  const dx=p.b.x-p.a.x,dz=p.b.z-p.a.z,dd=dx*dx+dz*dz
  if(!dd)continue
  const u=Math.max(0,Math.min(1,((x-p.a.x)*dx+(z-p.a.z)*dz)/dd))
  if(Math.abs(p.a.y+u*(p.b.y-p.a.y)-y)>1.35)continue
  if((x-p.a.x-u*dx)**2+(z-p.a.z-u*dz)**2<(p.w*.5+.12)**2)return true
 }
 return false
}
// YXZ wie in pressKit. Auch bei geneigten Servicetreppen bleibt der
// erste Kontakt an der Sichtfläche, unabhängig vom Weltachsen-Hüllquader.
export function profilFeld(q,v,u,H,W,D,h,kind){
 const {a,x,y,z,L}=q,d=Math.hypot(y,L),si=y/d,co=L/d,X=x/L,Z=z/L
 const cx=a.x+x*u+v*Z,cy=a.y+y*u+H,cz=a.z+z*u-v*X
 const seit=W/2,oben=h/2,lang=D/2
 const weit=Math.abs(si)*oben+co*lang,hoch=co*oben+Math.abs(si)*lang
 const rx=Math.abs(X)*weit+Math.abs(Z)*seit,rz=Math.abs(Z)*weit+Math.abs(X)*seit
 function strahl(p,dir,range){
  const dx=p.x-cx,dz=p.z-cz,dy=p.y-cy,l=dx*X+dz*Z,t=dir.x*X+dir.z*Z
  let lo=0,hi=range
  for(const [o,f,b] of [[Z*dx-X*dz,dir.x*Z-dir.z*X,seit],[dy*co-l*si,dir.y*co-t*si,oben],[l*co+dy*si,t*co+dir.y*si,lang]]){
   if(Math.abs(f)<1e-10){if(Math.abs(o)>b)return Infinity;continue}
   const i=(-b-o)/f,j=(b-o)/f
   lo=Math.max(lo,Math.min(i,j));hi=Math.min(hi,Math.max(i,j))
   if(lo>hi)return Infinity
  }
  return lo
 }
 function test(px,py,pz,r=.33,hh=1.77){
  const dx=px-cx,dz=pz-cz,l=dx*X+dz*Z
  if(Math.abs(dx*Z-dz*X)>seit+r)return false
  const niveau=cy+l*si/co
  if(py+.22>niveau+oben/co||py+hh<niveau-oben/co)return false
  const mitte=py+(.22+hh)/2-cy
  return Math.abs(l*co+mitte*si)<=lang+r*co+Math.abs(si)*(hh-.22)/2
 }
 return {kind,mat:'concrete',x:cx,y:cy,z:cz,w:2*rx,h:2*hoch,d:2*rz,left:cx-rx,right:cx+rx,low:cy-hoch,high:cy+hoch,back:cz-rz,front:cz+rz,
  strahl,test,form:[cx,cy,cz,W,h,D],neigung:-Math.atan2(y,L),winkel:Math.atan2(x,z),v,u}
}
const cache=new WeakMap()
export function roehren(m){
 if(cache.has(m))return cache.get(m)
 const decken=[],waende=[]
 for(const e of m.ways){
  const stiege=e.kind==='stairs'
  if(e.kind!=='tunnel'&&!(m.n===8&&(stiege||e.kind==='walk')))continue
  const q=wegAchse(e)
  if(!q||q.L<=(stiege?11:6))continue
  const {a,x,y,z,L,w}=q,d=Math.hypot(y,L),höhe=stiege?3.54:m.n===11?6.2:4.9
  // Im gebogenen Islisberg überlappen die Stirnseiten auf der Aussenseite.
  // Ohne Überstand könnte ein schräger Schuss zwischen zwei Platten fliegen.
  const naht=e.ast==='tunnel'?1.35:0
  const decke=profilFeld(q,0,.5,höhe,w+(stiege?.38:.35),d+naht,stiege?.21:.41,'Tunneldecke')
  decken.push(decke)
  for(const seite of [-1,1]){
   const v=seite*(w/2+(stiege?.12:0)),schritte=Math.ceil(L/.2)
   let anfang=null
   for(let i=0;i<=schritte;i++){
    const u=(i+.5)/schritte
    const offen=i===schritte||ausschnitt(m,e,a.x+x*u+v*z/L,a.y+y*u,a.z+z*u-v*x/L)
    if(!offen&&anfang===null)anfang=i
    if(offen&&anfang!==null){
     const t=(anfang+i)*.5/schritte,lang=(i-anfang)*d/schritte
     if(lang>.12)waende.push(profilFeld(q,v,t,stiege?1.69:höhe*.5,stiege?.19:.23,lang+naht,stiege?3.58:höhe,'Tunnelwand'))
     anfang=null
    }
   }
  }
 }
 const profil=[...waende,...decken]
 cache.set(m,profil)
 return profil
}
export function roehrenBild(k,m,c){
 for(const b of roehren(m)){
  const decke=b.kind==='Tunneldecke'
  const [x,y,z,w,h,d]=b.form
  k.box(x,y,z,w,h,d,decke?0x41494f:m.n===8?0x858f8a:0x858584,17,b.neigung,b.winkel)
  if(decke)continue
  const treppe=w===.19
  k.box(x,y-h/2+(treppe?1.34:1.06),z,w+.025,treppe?.46:.19,d,treppe?0x345857:c.accent,6,b.neigung,b.winkel)
 }
}
