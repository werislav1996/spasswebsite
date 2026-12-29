import {floorAt,rails} from './layout.js'
import {spielorte} from './extras.js'
import {trainingsplatz} from './trainingsart.js'
import {karte} from './swiss-karte.js'
import {wall} from './space.js'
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
 if(f>=0&&Math.abs(p.y-r-f)<.039)return true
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
export function kontakt(s,a,b,r,stabil=false,emit,anprall){
 let grund=false
 for(const k of ['x','z','y']){
  const delta=b[k]-a[k]
  if(Math.abs(delta)<1e-7){b[k]=a[k];continue}
  const richtung=Math.sign(delta),v=achsen[k][Number(richtung>0)],weg=Math.abs(delta)+r
  let h=wall(s,a,v,weg)
  const seitlich=anprall&&k!=='y'&&Math.abs(b['v'+k])
  if(h.body&&seitlich>anprall?.speed){
   const {kind,mat}=h.body
   anprall.speed=seitlich
   anprall.art=kind==='pane'?'scheibe':kind==='guardBar'?'holm':
    anprall.art0==='kante'?'kante':anprall.art0==='stufe'?'stufe':'wand'
   anprall.surface=['wood','glass','metal'].includes(mat)?mat:'concrete'
   anprall.pos=h.at
  }
  if(h.body&&emit&&k!=='y'&&Math.abs(b['v'+k])>4.8&&fenster(s,h,v,r,emit))h=wall(s,a,v,weg)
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
   if(floorAt(b.x,b.z,a.y,s)<-1)b[k]=a[k]
  }
  a[k]=b[k]
 }
 const f=floorAt(b.x,b.z,b.y-r,s)
 if(f>=0&&b.y-r<f+.003&&f<b.y+.34){b.y=f+r;grund=true}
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

export function hang(s,p,h,dt){
 for(const k of ['x','z']){
  const q={x:p.x,z:p.z};q[k]+=.21
  const diff=floorAt(q.x,q.z,h,s)-h
  if(Math.abs(diff)>.036&&Math.abs(diff)<.22)p['v'+k]-=diff*71*dt
 }
}
