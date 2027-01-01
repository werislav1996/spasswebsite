import {bodenImGebiet,floorAt,rails} from './layout.js'
import {spielorte} from './extras.js'
import {trainingsplatz} from './trainingsart.js'
import {karte} from './swiss-karte.js'
import {wall,clear} from './space.js'
import {radien,ruhepunkt} from './impact-gelenke.js'
import {impact} from './environment.js'

const unten={x:0,y:-1,z:0}
const achsen={x:[{x:-1,y:0,z:0},{x:1,y:0,z:0}],y:[unten,{x:0,y:1,z:0}],z:[{x:0,y:0,z:-1},{x:0,y:0,z:1}]}
const gelaender=s=>s.sw?karte(s.op).rails:s.op?spielorte[s.op].rails:trainingsplatz(s)?[]:rails

// Einmal bei der Übergabe prüfen, ob der Hüftkontakt auf ein Geländer
// zuläuft. Die eigentliche Überquerung hängt weiter von der Flughöhe ab.
export function amHolm(s,p,dir,weg){
 for(const [x,z,u,v,y] of gelaender(s)){
  if(p.y<y||p.y>y+1.36)continue
  const quer=x===u
  const achse=quer?dir.x:dir.z
  if(Math.abs(achse)<.001)continue
  const t=(quer?x-p.x:z-p.z)/achse
  if(t<=0||t>weg)continue
  const q=quer?p.z+t*dir.z:p.x+t*dir.x,l=quer?z:x,h=quer?v:u
  if(q>=Math.min(l,h)-.15&&q<=Math.max(l,h)+.15)return true
 }
 return false
}

// Der Strahl eines Geschosses geht zwischen zwei Holmen hindurch.
// Für einen Körper ist die durchgehende Fläche dazwischen gesperrt.
function holm(s,a,b,r,k,richtung){
 const x=k==='x',quer=x?a.z:a.x
 for(const [l,h,u,v,y] of gelaender(s)){
  if(a.y-r>=y+1.022||a.y+r<y-.015)continue
  if(x?u!==l||quer<Math.min(h,v)-r||quer>Math.max(h,v)+r:
       h!==v||quer<Math.min(l,u)-r||quer>Math.max(l,u)+r)continue
  const trennlinie=x?l:h
  const platz=(trennlinie-a[k])*richtung
  if(platz>=0&&(b[k]-a[k])*richtung>platz-r-.042)b[k]=a[k]+richtung*Math.max(0,platz-r-.042)
 }
}
export function auflage(s,p,r){
 const f=floorAt(p.x,p.z,p.y-r,s)
 if(bodenImGebiet(s,p.x,p.z,f)&&Math.abs(p.y-r-f)<.039)return true
 return !!wall(s,p,unten,r+.042).body
}
function fenster(s,h,v,r,emit){
 const b=h.body
 if(!b?.damageId||b.kind!=='pane')return
 // Ein Aufprall kann die Scheibe zerschlagen. Die nachfolgende Abfrage
 // prüft weiterhin den Rahmen, auch wenn die Mitte jetzt frei ist.
 impact(s,h,{id:'body',staerke:2},emit,false)
 if(!s.damage[b.damageId])return
 const x=!!v.x,c=x?h.at.z:h.at.x,lo=x?b.back:b.left,hi=x?b.front:b.right
 return Math.min(c-lo,hi-c,h.at.y-b.low,b.high-h.at.y)>r
}

// Die drei gerichteten Sweeps lassen nur den geblockten Geschwindigkeits-
// anteil weg. Die Abfrage hat immer mindestens den Kontaktradius Länge.
export function kontakt(s,a,b,r,stabil=false,emit,anprall,fahrzeug){
 let grund=false
 for(const k of ['x','z','y']){
  const delta=b[k]-a[k]
  if(Math.abs(delta)<1e-7){b[k]=a[k];continue}
  const richtung=Math.sign(delta),v=achsen[k][Number(richtung>0)],weg=Math.abs(delta)+r
  let h=wall(s,a,v,weg,null,false,null,null,fahrzeug)
  const seitlich=anprall&&k!=='y'&&Math.abs(b['v'+k])
  if(h.body&&seitlich>anprall?.speed){
   const {kind,mat}=h.body
   anprall.speed=seitlich
   anprall.art=kind==='pane'?'scheibe':kind==='guardBar'?'holm':
    anprall.art0==='kante'?'kante':anprall.art0==='stufe'?'stufe':'wand'
   anprall.surface=['wood','glass','metal'].includes(mat)?mat:'concrete'
   anprall.pos=h.at
  }
  if(h.body&&emit&&k!=='y'&&Math.abs(b['v'+k])>4.8&&fenster(s,h,v,r,emit))h=wall(s,a,v,weg,null,false,null,null,fahrzeug)
  if(h.body){
   b[k]=a[k]+richtung*Math.max(0,h.d-r)
   if(k==='y'&&richtung<0)grund=true
  }
  if(k!=='y'){
   if(stabil){
    const vor=b[k]
    holm(s,a,b,r,k,richtung)
    if(vor!==b[k]&&seitlich>anprall?.speed){
     anprall.speed=seitlich;anprall.art='holm';anprall.surface='metal'
     anprall.pos={x:b.x,y:b.y,z:b.z}
    }
   }
   // Huttwil hat gültige Strassen, Dächer und Geschosse unter y = −1.
   // Dort begrenzt allein der Kartenrand den seitlichen Sturz.
   const f=floorAt(b.x,b.z,a.y,s)
   const ausserhalb=s.schwer142?.huttwil ? !bodenImGebiet(s,b.x,b.z,f) : f < -1
   if(ausserhalb)b[k]=a[k]
  }
  a[k]=b[k]
 }
 const f=floorAt(b.x,b.z,b.y-r,s)
 if(bodenImGebiet(s,b.x,b.z,f)&&b.y-r<f+.003&&f<b.y+.34){b.y=f+r;grund=true}
 return grund
}

// Beim schnellen Überkippen kann ein Kontakt zur Seite über die
// Tischkante gelangen, solange er noch steigt. Der Mittelpunkt liegt
// bereits über dem Tisch, der Radius muss noch Platz erhalten.
export function tischkontakt52(s,h,p,r,land,prall){
 if(p.y<h.y-.008||p.y>h.y+r+.004)return land
 if(!land){
  const q=wall(s,{x:p.x,y:h.y+r+.031,z:p.z},unten,r+.052)
  if(!q.body||Math.abs(q.at.y-h.y)>.01)return false
  p.y=h.y+r
 }
 if(prall){
  const v=Math.max(-p.vy,Math.hypot(p.vx,p.vz))
  if(v>prall.speed){
   prall.art='kante';prall.surface=h.material;prall.speed=v
   prall.pos={x:p.x,y:h.y,z:p.z}
  }
 }
 return true
}

// Bei einer Auflage der Hüfte über dem Holm kippt das schwerere
// Rumpfende zuerst. Die Füsse folgen verzögert auf der Gegenseite.
export function kippen55(n,dt,masse){
 const [f,h,o]=n
 const x=(o.x-h.x)*.68+(f.x-h.x)*.32,z=(o.z-h.z)*.68+(f.z-h.z)*.32
 const d=Math.hypot(x,z)
 if(d<.033)return
 const kraft=Math.min(.23,d)*dt*26/masse
 const hebel=(o.x-h.x)*x+(o.z-h.z)*z>0?1:-1
 o.vy-=hebel*kraft;f.vy+=hebel*kraft*.74
 o.vx+=x*kraft/d;o.vz+=z*kraft/d
}

export function hang(s,p,h,dt){
 for(const k of ['x','z']){
  // Beide Seiten der Stufenkante prüfen. Die Richtung im Grundriss
  // entscheidet so nicht mehr, ob eine abwärts führende Stufe wirkt.
  const q={x:p.x,z:p.z}
  let gefaelle=0
  for(const seite of [-1,1]){
   q[k]=p[k]+.21*seite
   const diff=floorAt(q.x,q.z,h,s)-h
   if(Math.abs(diff)>.036&&Math.abs(diff)<.22&&Math.abs(diff)>Math.abs(gefaelle))gefaelle=diff*seite
  }
  p['v'+k]-=gefaelle*71*dt
 }
}

// Weiche Kontakte zwischen zwei Gefallenen. Unabhängig vom Grafikbudget
// tragen immer Fussende, Hüfte und Brust das Gewicht. Ruhende Körper sind
// feste Hindernisse, aktive lösen ihren Gegenimpuls im eigenen Schritt.
// Auf den oberen Holm auflegen, solange sich der Schwerpunkt über
// seiner tatsächlichen Breite befindet. Ein seitlicher Impuls löst ihn.
export function aufHolm54(s,p,vorher,r){
 if(p.vy>0||vorher.y<p.y)return false
 for(const [x,z,u,v,y] of gelaender(s)){
  const hoch=y+1.022+r
  if(vorher.y<hoch-.012||p.y>hoch+.003)continue
  const dx=u-x,dz=v-z
  const f=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)))
  const a=p.x-x-f*dx,b=p.z-z-f*dz
  if(a*a+b*b>(.04+.41*r)**2)continue
  p.y=hoch
  return true
 }
 return false
}

export function koerperKontakt53(s,e,n,dt,masse){
 let frei=4
 for(const ziel of s.enemies){
  const b=ziel.bodyFall
  if(ziel===e||ziel.hp||!b||ziel.board||ziel.verschüttet||ziel.drillAbsent||
     Math.abs(ziel.x-e.x)>3||Math.abs(ziel.y-e.y)>3||Math.abs(ziel.z-e.z)>3)continue
  const beweglich=b.nodes||b.simple
  if(!beweglich&&!b.rest)continue
  let beruehrt=false
  for(let j=1;j<=(n.length>3&&beweglich?.length>3?3:2);j++){
   const q=beweglich?beweglich[j]:ruhepunkt(ziel,b.rest,j)
   for(let i=0;i<=(n.length>3?3:2);i++){
    const p=n[i],dx=p.x-q.x,dz=p.z-q.z,dy=p.y-q.y,r=(radien[i]+radien[j])*.96
    const abstand=dx*dx+dy*dy+dz*dz
    if(abstand>=r*r)continue
    const d=Math.sqrt(abstand)
    if(d>.05&&!clear(s,p,q,.001))continue
    const x=d>.001?dx/d:e.id<ziel.id?-1:1,z=d>.001?dz/d:0
    // Ein fallender Körper kann seitlich abgleiten. Ein Kontakt unter
    // der Hüfte darf den liegenden Körper nicht in den Boden drücken.
    const y=d>.001?Math.max(0,dy/d):0
    const schliessen=Math.min(0,x*(p.vx-(q.vx||0))+y*(p.vy-(q.vy||0))+z*(p.vz-(q.vz||0)))
    const druck=Math.min(75,(r-d)*154-15*schliessen)
    const k=dt*druck*(beweglich?.54:1)/masse
    p.vx+=k*x;p.vy+=k*y;p.vz+=k*z
    // Eine asymmetrische Landung leitet den Oberkörper seitlich ab.
    // Kein zusätzlicher Impuls für ausgerichtete ruhende Kontakte.
    if(i===2&&y>.31&&schliessen<-.45){
     const seite=Math.sign(x*(n[0].z-p.z)-z*(n[0].x-p.x))||1
     const gleiten=Math.min(.18,-schliessen*dt*.9)*seite
     p.vx+=z*gleiten;p.vz-=x*gleiten
     n[0].vx-=z*gleiten*.41;n[0].vz+=x*gleiten*.41
    }
    // Die zweite Figur erhält den Gegenimpuls nur bei Annäherung.
    // Ruhende Körper bleiben stabil. Die Höhenkorrektur wirkt einseitig.
    if(beweglich&&schliessen<0){
     const gegen=Math.min(.94,-schliessen*.17,k*masse)
     q.vx=Math.max(-17,Math.min(17,q.vx-gegen*x))
     q.vz=Math.max(-17,Math.min(17,q.vz-gegen*z))
    }
    beruehrt=true
   }
  }
  if(beruehrt&&!--frei)break
 }
}
