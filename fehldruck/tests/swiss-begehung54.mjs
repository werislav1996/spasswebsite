// Separater Kartencheck: Türen öffnen, keine Missions- oder Kampfregeln ausführen.
// Der Eingabetest swiss-weg.mjs prüft die echten Freigaben und den Kampagnenverlauf.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand} from '../space.js'
import {gang} from '../swiss-wege.js'
import {karte} from '../swiss-karte.js'
import {floorAt} from '../layout.js'
import {folge,kennung,kapitel} from '../swiss-reihenfolge.js'
import {nebenwege54} from '../swiss-nebenwege54.js'
import {greifbar} from '../beute.js'
const fehler=[]
// Die Haltepunkte liegen im Fahrzeug oder im Fahrschacht. Eine direkte
// Gehlinie durch den Wagen ist dort kein zulässiger Zweig.
const halt={3:['Busbucht','Werkhof'],6:['Startfeld'],9:['Talperron'],11:['Vorführpanzer'],12:['Uferlift','Zytbogen','Fernsehwagen']}
function ersatz(m,a,b){
 const offen=[a.i],besucht=new Set(offen)
 for(const i of offen)for(const [j] of m.links[i]){
  if(besucht.has(j))continue
  if(j===b.i)return true
  besucht.add(j);offen.push(j)
 }
 return false
}
for(const n of folge){
 const s=newGame(false,kennung(n)),m=karte(s.op),frei=(x,y,z)=>Math.abs(floorAt(x,z,y,s)-y)<.3&&stand(s,x,y,z)
 // Im Mittelland startet Martin im Wagen. Den Griff zum Fach zu Fuss prüfen.
 s.sw.seat=null
 const {name,linien,fund}=nebenwege54(m)
 assert(fund&&linien.length&&linien.flat().some(p=>p.name===name),m.id+' Plan '+name)
 for(const d of s.sw.doors)d.open=d.ziel=1
 if(n===13)s.sw.adlerauge.zug.galerie=1
 if(s.sw.auftakt)s.sw.auftakt.ausgeruestet=true
 const log=(...a)=>console.log(m.n,...a)
 for(const [id,linie] of Object.entries(m.routes)){
  assert(linie.length>1&&linie.every(p=>[p.x,p.y,p.z].every(Number.isFinite)),m.id+' '+id)
 }
 let einbahn=0,haltpunkte=0
 let eingang=0,tueren=0
 let raum=0,wege=0,fahrt=0,umweg=0,auslage=0,probe=0
 for(const q of m.rooms){
  let ok=0
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   probe++
   if(frei(q.x+i*q.w*.166,q.y,q.z+j*q.d*.166))ok++
  }
  // Mindestens ein tatsächlich passierbarer Übergang über die Raumgrenze.
  // Die Mittellinie allein erkennt keinen rundum eingeschlossenen Raum.
  let offen=false
  for(const quer of [false,true])for(const seite of [-1,1]){
   const breite=quer?q.w:q.d
   for(let k=0;!offen&&k<=Math.ceil(breite/.23);k++){
    const u=breite*(k/Math.ceil(breite/.23)-.5)
    offen=[0,.48,-.48].every(t=>{
     const v=seite*((quer?q.d:q.w)/2+t)
     return frei(q.x+(quer?u:v),q.y,q.z+(quer?v:u))
    })
   }
  }
  if(offen)eingang++
  else fehler.push([n,'Grenze',q.name])
  if(!ok)fehler.push([n,'Raum',q.name])
  else raum++
 }
 for(const d of m.doors){
  const y=d.y-d.h/2
  if(frei(d.x,y,d.z))tueren++
  else fehler.push([n,'Tür',d.id,d.from,d.to])
 }
 for(const f of m.auslagen){
  let ok=false
  for(let i=0;i<20&&!ok;i++)for(const r of [1.27,1.62,.92,1.98]){
   const a=f.winkel+i*Math.PI/10,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r
   if(!frei(x,f.boden,z))continue
   Object.assign(s.p,{x,z,y:f.boden})
   if(greifbar(s,{...f,y:f.y+.106})){ok=true;break}
  }
  if(!ok)fehler.push([n,'Fund',f.raum,f.waffe])
  else auslage++
 }
 for(const w of m.ways){
  const {a,b,length,kind}=w
  assert(Number.isFinite(length)&&length>=0&&[a.x,a.y,a.z,b.x,b.y,b.z].every(Number.isFinite))
  const direkt=m.links[a.i].some(t=>t[0]===b.i)
  if(!['air','cable'].includes(kind))assert.equal(direkt,m.links[b.i].some(t=>t[0]===a.i))
  if(['air','water','cable','road'].includes(kind)){fahrt++;continue}
  wege++
  const hin=gang(s,a,b),zurueck=gang(s,b,a)
  const hits=new Set()
  for(let i=0,j=Math.max(1,Math.ceil(length/.18));i<=j;i++){
   const x=a.x+(b.x-a.x)*i/j,z=a.z+(b.z-a.z)*i/j,y=a.y+(b.y-a.y)*i/j
   stand(s,x,y,z,.33,1.77,o=>{
    if(x>o.left&&x<o.right&&z>o.back&&z<o.front&&(o.auslage||o.kind==='planke142'))hits.add(o.auslage||o.raum142)
    return true
   })
  }
  if(hits.size)fehler.push([n,'Wegmitte',...hits])
  if(!direkt){
   // Der ursprüngliche Boden bleibt unter Umgehungen durchgehend erhalten.
   assert(ersatz(m,a,b),m.id+' isolierte Bodenplatte '+a.i+'–'+b.i)
   umweg++
  }else if(!hin||!zurueck){
   if(kind==='piste'&&(hin||zurueck))einbahn++
   else if(halt[n]?.some(name=>a.name===name||b.name===name))haltpunkte++
   else fehler.push([n,'Kollision',a.name||a.i,b.name||b.i])
   if(process.env.DETAIL)log(kind,a.name||a.i,b.name||b.i,+hin,+zurueck)
  }
 }
 log(kapitel(m),JSON.stringify({raum,eingang,tueren,probe,wege,fahrt,umweg,einbahn,haltpunkte,auslage}))
}
assert.deepEqual(fehler,[])
