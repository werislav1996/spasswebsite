// Der Stoffweg endet am nächsten Gelenk. Erst dort löst sich ein Tropfen.
// Alle Zeitanteile sind Funktionen der Spieluhr, auch bei einem Filmsprung.
import {quelle54} from './wundort54.js'
const klemmen=n=>Math.min(1,Math.max(0,n))
const glieder={
 armL:['shoulderL','armL','handL'],armR:['shoulderR','armR','handR'],
 legL:['thighL','legL','footL'],legR:['thighR','legR','footR']
}
const weg={head:['head','chest'],chest:['chest','abdomen'],abdomen:['abdomen','hip']}
const glied={}
for(const [zone,orte] of Object.entries(glieder))for(const ort of orte){
 weg[ort]=orte;glied[ort]=zone
}
function gefaelle(p,a,q){
 const orte=weg[q.ort]
 if(!orte)return
 // Obere und untere Hälfte getrennt auswerten, damit eine Spur nie
 // vom Oberarm quer über die Luft auf eine gebeugte Hand verläuft.
 let kosten=Infinity,beste
 for(let i=1;i<orte.length;i++){
  const b=p[orte[i-1]],c=p[orte[i]]
  if(!b||!c)continue
  const x=c.x-b.x,y=c.y-b.y,z=c.z-b.z,d=x*x+y*y+z*z
  if(d<.001)continue
  const u=klemmen(((a.x-b.x)*x+(a.y-b.y)*y+(a.z-b.z)*z)/d)
  const r=(b.x+x*u-a.x)**2+(b.y+y*u-a.y)**2+(b.z+z*u-a.z)**2
  const rest=y<0?1-u:-u
  if(r>kosten+.0002)continue
  if(r<kosten-.0002){kosten=r;beste=null}
  if(Math.abs(y)<.025||Math.abs(rest*y)<.008)continue
  beste={x:x*rest,y:y*rest,z:z*rest}
 }
 return beste
}
export function stofflauf56(p,e,q,t){
 const a=quelle54(p,e,q),dt=Math.max(0,t-q.ab)
 const v=e.impact?.missing?.[glied[q.ort]]?null:gefaelle(p,a,q)
 if(!v)return {a,b:a}
 const d=Math.hypot(v.x,v.y,v.z),zug=Math.sqrt(-v.y/d)
 const weganteil=Math.min(.95,(q.stark?.235:.114)*zug*(1-Math.exp(-dt*(q.stark?1.4:1.06)))/d)
 const b={x:a.x+v.x*weganteil,y:a.y+v.y*weganteil,z:a.z+v.z*weganteil}
 return {a,b}
}

// Schmale Nebenläufe. Die Wandgrenzen werden schon im Strahltest gekappt.
// Auf glatten Flächen läuft die Farbe schneller, auf Stoff saugt sie sich fest.
export function rinnen56(a,malen){
 const t=a.age/(a.material53?.[2]??1)
 if(t<.28||a.lauf<.058||a.hand53)return
 const c=Math.cos(a.ry),s=Math.sin(a.ry)
 for(let j=0;j<2;j++){
  const u=klemmen((t-.28-j*.31)/(1.44+j*.61))
  if(!u)continue
  const h=a.lauf*(j?.53:.91)*u*(2-u)
  const d=(j?-.134:.118)*a.scale
  malen(a.x+c*d,a.y,a.z-s*d,h,(j?.016:.025)*a.scale,u)
 }
}
