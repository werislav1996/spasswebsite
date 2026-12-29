// Isolierte Negativproben mit definiertem Ausgangspunkt. Nach der ersten
// Messung nur noch Blickbewegung. Kein direkter Eingriff in die Beweislage.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {stand,dist,face,angle,eyes,clear} from '../space.js'
import {ai} from '../combat.js'
import {darkAt} from '../revier.js'
import {lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'

for(const [n,raum,art,x,y,z] of [[4,'Schnitt','fern',9.043914,12,3.499035],[8,'Filmarchiv','koffer',148,0,-16],[8,'Filmarchiv','koffer',150.481413,0,-16.855025]]){
 const s=newGame(false,'swiss0'+n),m=karte(s.op),p=s.p
 s.difficulty='normal'
 const b=m.props.find(q=>q.room===raum&&q.type===art)
 assert(b&&stand(s,x,y,z))
 Object.assign(p,{x,y,z,pitch:0})
 p.yaw=angle(face(p,b)+Math.PI)
 const meldung=[],tick=i=>step(s,i,1/120,e=>{if(e.type==='hint')meldung.push(e.text)})
 tick({})
 assert.equal(s.sw.evidence,false,raum+' abgewandt')
 tick({dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y+.25*b.h-eyes(p).y,dist(p,b))})
 if(x===150.481413){
  assert.equal(s.sw.evidence,false,'Das Regal vor dem Koffer verdeckt den Blick')
  continue
 }
 assert.equal(s.sw.evidence,true,raum+' zugewandt')
 const beleg=n===4?'Original gesichert':'Kopie gesichert'
 assert.equal(meldung.filter(t=>t.includes(beleg)).length,1)
 const fort=lesen(JSON.stringify(s))
 assert(fort?.sw.evidence)
 // Im Filmarchiv wird die Nachtschicht erst im nächsten Takt alarmiert.
 // Die Sicherungsmeldung selbst darf nach dem Laden nicht erneut kommen.
 const vorher=meldung.length,danach=[]
 tick({})
 step(fort,{},1/120,e=>{if(e.type==='hint')danach.push(e.text)})
 assert.deepEqual(danach,meldung.slice(vorher))
 assert.equal(danach.length,n===8?1:0)
 if(n===8)assert.match(danach[0],/^Nachtschicht rückt über die Nottreppe vor/)
}
const villa=newGame(false,'swiss04')
for(const x of [3,4.1,5.4,6.4,7.27]){
 const a={x,y:9.56,z:6.35},b={x,y:5.5,z:6.35}
 assert(stand(villa,x,8,a.z))
 assert(clear(villa,a,b,.03,true))
 assert(!clear(villa,a,b))
}
const s=newGame(false,'swiss01')
s.difficulty='normal'
for(let j=0;j<12;j++)step(s,{},1/120,()=>{})
const d=s.enemies[0].sw.dienst
assert(d.halt>0&&d.index===0)
assert(lesen(JSON.stringify(s)))
d.richtung=-1
assert.equal(lesen(JSON.stringify(s)),null)
console.log('Blickwechsel, einmalige Aufnahme und unzulässiger Rückweg geprüft.')
// Eine neue Verdeckung gilt auch innerhalb der laufenden Sichtprobe.
// Der Wachposten darf seine alte Beobachtung weiter untersuchen.
for(const n of [1,10]){
 const z=newGame(false,n===1?'swiss01':'swiss10'),e=z.enemies[0]
 z.t=8;z.difficulty='normal'
 for(const q of z.enemies)q.drillAbsent=q!==e
 if(n===1){
  Object.assign(e,{x:5.28,y:12,z:5.98})
  Object.assign(z.p,{x:5.28,y:12,z:3.78})
  z.sw.doors[0].open=1
 }else{
  Object.assign(e,{x:-67,y:0,z:-32})
  Object.assign(z.p,{x:-67,y:0,z:-16.55})
 }
 e.yaw=face(e,z.p)
 const takt=()=>{z.t+=1/120;ai(z,1/120,()=>{})}
 for(let j=0;j<36;j++)takt()
 assert(e.visible&&!darkAt(z,z.p))
 const sicht={...e.spur.sicht}
 if(n===1){
  assert(e.check>z.t+1/120&&e.state==='combat')
  z.sw.doors[0].open=0;z.p.x+=.22
  assert(!clear(z,eyes(e),eyes(z.p)))
  takt()
  assert(!e.visible&&!e.wind)
 }else{
  z.p.z+=.12
  assert(clear(z,eyes(e),eyes(z.p))&&darkAt(z,z.p))
 }
 for(let j=0;j<13;j++)takt()
 assert(!e.visible&&!e.wind)
 assert.deepEqual(e.spur.sicht,sicht)
 assert.equal(e.lastSeen,sicht.t)
}
console.log('Zürcher Türblatt und Dunkelheit am Ausgang der Werkbucht geprüft.')
if(process.argv.includes('--galerie')){
 const s=newGame(false,'swiss02'),m=karte(s.op)
 s.difficulty='normal'
 const leitweg=m.guides[0].map(q=>q.name)
 leitweg.splice(leitweg.indexOf('Abflughalle')+1,0,'Galerie Nord','Abflughalle','Galerie Süd','Abflughalle')
 const besucht=new Set()
 const daten=spielen(s,0,()=>{},{leitweg,nachTakt:q=>{
  for(const name of ['Galerie Nord','Galerie Süd'])if(dist(q.p,m.nodes[name])<.5&&Math.abs(q.p.y-9.62)<.15)besucht.add(name)
 }})
 assert.equal(besucht.size,2)
 console.log('Kloten mit beiden Galerien, vollständiger Eingabeweg',daten.sekunden)
 const quer=newGame(false,'swiss02')
 quer.difficulty='normal'
 const tour=m.guides[0].map(q=>q.name),folge=[
  'Antritt Nord','Podest Nord','Galerie Nord','Ostpodest Nord','Osttreppe Nord',
  'Osttreppe Süd','Ostpodest Süd','Galerie Süd','Podest Süd','Antritt Süd']
 tour.splice(tour.indexOf('Abflughalle')+1,0,...folge,'Abflughalle')
 let erreicht=0
 const r=spielen(quer,0,()=>{},{leitweg:tour,nachTakt(q){
  const p=m.nodes[folge[erreicht]]
  if(p&&dist(q.p,p)<.6&&Math.abs(q.p.y-p.y)<.24)erreicht++
 }})
 assert.equal(erreicht,folge.length)
 console.log('Alle vier Antritte und beide Durchgänge im Spiel',r.sekunden)
}
