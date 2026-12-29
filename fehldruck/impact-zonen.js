// 5.1 · Die sieben Trefferkapsel-Gruppen bleiben für Schaden, Deckung und
// alte Spielstände massgeblich. Erst der Kontakt auf dem bewegten Glied
// bestimmt die feinere Reaktion und die Zeichnung auf diesem Knochen.
const kopf=['helmet','face','head'],arm=['shoulder','upperarm','forearm','hand'],bein=['thigh','knee','shin','foot']
const lage={head:kopf,chest:['chest','vest','back'],abdomen:['abdomen','vest','back'],armL:arm,armR:arm,legL:bein,legR:bein}
export function gueltigesDetail(h){
 return (h.detail===undefined||Object.hasOwn(lage,h.zone)&&lage[h.zone].includes(h.detail))&&
  (h.aktion===undefined||['run','cover','kneel','reload','aim'].includes(h.aktion))
}
export function aktion(e,t){
 if(e.reload>t||e.impact?.reloadUntil>t)return 'reload'
 if(e.edge||e.suppressing||e.cover&&Math.hypot(e.cover.x-e.x,e.cover.z-e.z)<.86)return 'cover'
 if(e.duck>.1)return 'kneel'
 if(e.walk>2)return 'run'
 if(e.wind>0||e.aim||e.burstLeft||e.raise>0&&t-e.raise<.41)return 'aim'
}
function projektion(a,b,q){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 const u=q.x-a.x,v=q.y-a.y,w=q.z-a.z
 const t=Math.max(0,Math.min(1,(x*u+y*v+z*w)/(x*x+y*y+z*z||1)))
 return {t,d:(u-t*x)**2+(v-t*y)**2+(w-t*z)**2}
}
export function gliedkontakt(p,z,q){
 const k=z.at(-1),hand=z.startsWith('arm')
 const a=projektion(p[(hand?'shoulder':'thigh')+k],p[z],q)
 const b=projektion(p[z],p[(hand?'hand':'foot')+k],q)
 const unten=a.d>b.d
 const detail=hand?
  (unten?b.t>=.76?'hand':'forearm':a.t<=.37?'shoulder':'upperarm'):
  (unten?b.t>=.76?'foot':b.t<.26?'knee':'shin':a.t>=.74?'knee':'thigh')
 return {unten,detail}
}
export function trefferdetail(e,p,z,q,v,material,t){
 if(z.startsWith('arm')||z.startsWith('leg'))return gliedkontakt(p,z,q).detail
 if(z!=='head'&&(material==='plate'||material==='belt'))return 'vest'
 if(z==='head'&&material==='visor')return 'helmet'
 // Die Normale der Brust zeigt auch im Knien und Liegen vom Rücken weg.
 const a=p.shoulderL,b=p.shoulderR,h=p.head,m=p.hip
 const x=a.x-b.x,y=a.y-b.y,l=a.z-b.z,u=h.x-m.x,w=h.y-m.y,d=h.z-m.z
 const X=y*d-l*w,Y=l*u-x*d,Z=x*w-y*u,n=Math.hypot(X,Y,Z)||1
 const qx=q.x-p[z].x,qy=q.y-p[z].y,qz=q.z-p[z].z
 const vorn=(qx*X+qy*Y+qz*Z)/n
 // Bei Kontakten im Inneren der Kapsel entscheidet die Flugrichtung.
 const seite=Math.abs(vorn)>.025||!v?vorn:
  -.14*(v.x*X+v.y*Y+v.z*Z)/(n*(Math.hypot(v.x,v.y,v.z)||1))
 if(z!=='head')return seite<-.065?'back':z
 const hoehe=(qx*u+qy*w+qz*d)/(Math.hypot(u,w,d)||1)
 if(hoehe>.052&&(!e.helmetOff||e.helmAb===t))return 'helmet'
 return seite>.078?'face':'head'
}
