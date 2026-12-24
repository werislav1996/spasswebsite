// Die Wohnung und der ganze Anmarsch gehören zur Probe. Erst am unteren
// Absatz übernimmt die seitliche Steuerung vom regulären Eingabespieler.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {lauf} from '../swiss-lauf.js'
import {step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {angle,face,len,stand} from '../space.js'
import {bewegteBauten} from '../swiss-requisiten.js'

const m=karte('swiss01'),N=m.nodes,treppe=m.ways.find(w=>w.a===N.Garagentreppe&&w.b===N.Treppenaustritt)
assert(treppe&&treppe.kind==='stairs')
const {a,b,w}=treppe,dt=1/120,r=.32
const speicher=new Map(),s=lauf({getItem:k=>speicher.get(k),setItem:(k,v)=>speicher.set(k,v)}).start(1,false,'normal'),p=s.p
const angekommen=Symbol('Absatz')
const leitweg=['Diele','Stockflur','Treppe 3. OG','EG · Briefkästen','Gemeinschaftshof','Tiefgarage','Fussgängerausgang','Garagentreppe','Treppenaustritt']
try{
 spielen(s,0,()=>{},{leitweg,nachTakt:()=>{if(len(p,a)<.49)throw angekommen}})
}catch(e){if(e!==angekommen)throw e}
assert(s.sw.auftakt.ausgeruestet&&len(p,a)<.49&&s.mode==='play')
const arm=bewegteBauten(s).find(v=>v.kind==='sschranke')
assert(arm&&arm.d<.09,'Schranke am Garagenzugang nicht eingefahren')

// Das Garagenauto folgt mit seiner Hinterachse zwei Tangenten und einem
// Kreisbogen. Radstand und Überhang sind Modellannahmen, Breite und Länge
// stammen vom geparkten Fahrzeug. Die vier Trennachsen prüfen auch den
// Ausschwenkbereich der Karosserie und die Schräglage im Grundriss.
const auto=m.props.find(v=>v.room==='Tiefgarage'&&v.type==='auto'&&v.d>v.w)
const X=N.Tiefgarage.x,Z=N.Einfahrt.z,R=7.2,radstand=2.75,hinten=.94
assert(Math.atan(radstand/R)<.52)
const halbe=auto.d/2,breite=auto.w/2
assert(halbe>2&&breite>.9)
let abstand=Infinity,nahmen=0
const hindernisse=[...m.solids,arm].filter(v=>v.x+v.w/2>N.Seitenstrasse.x-auto.d&&v.x-v.w/2<X+auto.d&&v.z+v.d/2>Z-6&&v.z-v.d/2<171.4)
function messen(x,z,phi){
 const u=Math.cos(phi),v=Math.sin(phi),cx=x+(halbe-hinten)*u,cz=z+(halbe-hinten)*v
 const y=untergrund(m,cx,cz,4)
  assert(y>=0&&y<=4.12,'Fahrzeugmitte ausserhalb der Fahrspur')
 for(const q of hindernisse){
  if(q.y-q.h/2>y+auto.h+.35||q.y+q.h/2<y-.35)continue
  const a=q.w/2,b=q.d/2,dx=q.x-cx,dz=q.z-cz
  const trennung=Math.max(Math.abs(dx)-a-u*halbe-v*breite,Math.abs(dz)-b-v*halbe-u*breite,
   Math.abs(dx*u+dz*v)-halbe-u*a-v*b,Math.abs(dz*u-dx*v)-breite-v*a-u*b)
  assert(trennung>.025,'Fahrzeugkontakt bei '+[x,z,phi,q.kind,q.x,q.z])
  abstand=Math.min(abstand,trennung)
 }
 nahmen++
}
for(let x=N.Seitenstrasse.x;x<X-R;x+=.05)messen(x,Z,0)
for(let j=0;j<=250;j++){
 const alpha=j*Math.PI/500
 messen(X-R+R*Math.sin(alpha),Z+R-R*Math.cos(alpha),alpha)
}
for(let z=Z+R;z<171.4-auto.d+hinten;z+=.05)messen(X,z,Math.PI/2)
console.log('W109–111',JSON.stringify({breite:auto.w,laenge:auto.d,radstand,radius:R,lagen:nahmen,abstand}))

function eingabe(i){
 step(s,i,dt)
 assert.equal(s.mode,'play')
 assert(p.ground&&Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.001,'Absatz oder Absturz')
}
function gehe(x,z){
 for(let j=0;j<1200;j++){
  if(Math.hypot(p.x-x,p.z-z)<.019)return
  eingabe({dx:angle(face(p,{x,z})-p.yaw),dy:-p.pitch,x:0,z:1})
 }
 assert.fail('Rückweg blockiert bei '+[p.x,p.y,p.z]+' nach '+[x,z])
}
const stationen=[148,154,158.7,161]
const kontakte=[]
gehe(a.x,a.z)
for(const auf of [true,false]){
 for(const z of auf?stationen:stationen.slice().reverse()){
  gehe(a.x,z)
  const h=a.y+(z-a.z)*(b.y-a.y)/(b.z-a.z)
  assert(Math.abs(p.y-h)<.01)
  for(const seite of [-1,1]){
   const rand=a.x+seite*w/2
   let ruhe=0
   for(let n=0;n<100&&ruhe<24;n++){
    const x=p.x
    eingabe({dx:angle(seite*Math.PI/2-p.yaw),dy:-p.pitch,x:0,z:1,sprint:!auf})
    ruhe=Math.abs(p.x-x)<1e-6?ruhe+1:0
   }
   const d=seite*(rand-p.x)
   assert(ruhe===24&&d>=r+.034&&d<r+.09,'Handlauf bei '+[z,seite,p.x,d])
   let sperre
   // Nur bis unmittelbar ins Metall abtasten. Wenige Zentimeter weiter
   // aussen würde bereits die Stützmauer beide Prüfungen überlagern.
   assert(!stand(s,rand-seite*(r+.035),p.y,p.z,r,1.76,q=>{sperre=q;return false}))
   assert.equal(sperre?.id,'Treppenholm','Seitlicher Kontakt muss den Treppenholm treffen')
   assert(sperre.sicherung&&sperre.nurKoerper,'Treppenholm muss die Figur sichern')
   assert(Math.abs(sperre.x-rand)<.001,'Kollision liegt neben der Handlaufachse')
   kontakte.push([auf?'auf':'ab',z,seite,+d.toFixed(4)])
   gehe(a.x,z)
  }
 }
 const absatz=auf?N.Parkausgang:N.Fussgängerausgang
 gehe(absatz.x,absatz.z)
 assert(len(p,absatz)<.025)
}
assert.equal(kontakte.length,16)
console.log('Garagentreppe',JSON.stringify({kontakte,sekunden:s.sw.active,lp:p.hp}))
