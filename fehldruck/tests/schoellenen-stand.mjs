// node tests/schoellenen-stand.mjs
// Optional SCHOELLENEN_ALT = Ordner mit 2.json bis 5.json und den beiden
// Zwischenaufnahmen nach-bruecke.json und vor-tor.json aus dem Basislauf.
// Ausschliesslich Eingaben an step() oder spielen(), eigene Speicherschlüssel
// im Arbeitsspeicher. Keine Eingriffe in Spielposition, Auslöser oder Dienst.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {atlas} from '../swiss-atlas.js'
import {nachfolger,rangVon} from '../swiss-reihenfolge.js'
import {angle,face,dist,len,stand} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss07'),dt=1/120,weg=m.guides[0].map(q=>q.name)
const ab=name=>{
 const index=weg.indexOf(name)
 assert(index>=0,name)
 return weg.slice(index)
}
const key='nassfutter.fehldruck.swissman.v1.'
function speicher(raw){
 const db=new Map(),writes=[]
 if(raw)db.set(key+'aktuell',raw)
 const storage={getItem:k=>db.get(k),setItem:(k,v)=>{db.set(k,v);writes.push(k)}}
 return {db,writes,neu:()=>lauf(storage)}
}
function gleich(raw,s){
 assert(s,'Fehler beim Laden')
 const alt=JSON.parse(raw)
 assert.equal(s.op,m.id)
 assert.equal(s.mode,'play')
 assert.equal(s.difficulty,'normal')
 assert.equal(s.stage,alt.stage)
 assert.equal(s.checkpoint,alt.checkpoint)
 assert.deepEqual(s.p,alt.p)
 assert.deepEqual(s.w.slots,alt.w.slots)
 for(const k of ['doors','reserve','konvoi','vorrat','rows'])assert.deepEqual(s.sw[k],alt.sw[k],k)
 assert.deepEqual(s.enemies.map(e=>[e.posten,e.hp,e.board]),alt.enemies.map(e=>[e.posten,e.hp,e.board]))
 assert(stand(s,s.p.x,s.p.y,s.p.z),'Kontrollpunkt blockiert')
}
function sichern(l,db,s){
 assert(l.schreibe(s))
 const raw=db.db.get(key+'aktuell')
 gleich(raw,db.neu().weiter())
 assert.deepEqual(JSON.parse(raw).sw.vorrat,s.sw.vorrat)
 return raw
}
function ankunft(l,db,s,leitweg,beobachte=()=>{},modus=0){
 assert.equal(l.ziel(s),null)
 const vor=JSON.stringify([...db.db]),cp=[]
 let abschluesse=0
 spielen(s,modus,(e,q)=>{
  if(e.type!=='swissSave')return
  cp.push(q.checkpoint)
  if(q.sw.probe)assert(l.schreibe(q))
  else sichern(l,db,q)
 },{leitweg,nachTakt(q){
  if(q.mode==='report')abschluesse++
  else beobachte(q)
 }})
 assert.equal(abschluesse,1)
 assert(s.sw.done&&s.mode==='report'&&s.stage===6)
 assert.equal(s.sw.rows[5].end,m.exit.name)
 assert(len(s.p,m.exit)<=3.25)
 // Selbst weitere Eingaben am bereits ausgelösten Tor starten keinen
 // zweiten Simulationsabschluss. Das Menü liest den Bericht einmal.
 const zeit=s.sw.active
 for(let i=0;i<120;i++)step(s,{use:true,z:1},dt,e=>assert.fail(e.type))
 assert.equal(s.sw.active,zeit)
 assert.equal(s.mode,'report')
 const ziel=l.ziel(s)
 assert.equal(ziel.n,7)
 if(s.sw.probe){
  assert(ziel.probe&&l.naechste(ziel)===null)
  assert.equal(JSON.stringify([...db.db]),vor)
 }else{
  assert.equal(db.writes.filter(k=>k===key+'bericht.7').length,1)
  assert.equal(l.bericht(7).rows.length,6)
  assert.equal(l.frei(),8)
  const folge=atlas.find(a=>a.n===nachfolger(m.n))
  assert.equal(folge.id,'swiss13')
  assert.equal(folge.name,'Adlerauge')
  assert.equal(rangVon(folge.n),8)
  assert.equal(nachfolger(folge.n),8)
  assert.equal(db.neu().start(8),null)
  assert.equal(db.neu().start(12),null)
  for(const weiter of [l.naechste(ziel),db.neu().weiter()]){
   assert.equal(weiter.op,folge.id)
   assert.equal(weiter.stage,1)
   assert(!weiter.sw.done&&!weiter.sw.probe)
   assert.equal(weiter.difficulty,s.difficulty)
  }
 }
 return cp
}

function kontrollieren(raw){
 const db=speicher(raw),s=db.neu().weiter()
 gleich(raw,s)
 const p=s.p,davor=p.y-untergrund(m,p.x,p.z,p.y)
 for(let i=0;i<36;i++)step(s,{},dt)
 assert(s.mode==='play'&&p.ground&&stand(s,p.x,p.y,p.z))
 assert(Math.abs(p.y-untergrund(m,p.x,p.z,p.y))<.001)
 assert(Math.abs(p.y-JSON.parse(raw).p.y)<.31,'Höhensprung beim Laden')
 return +davor.toFixed(3)
}
function fortsetzen(raw,name){
 const db=speicher(raw),l=db.neu(),s=l.weiter()
 gleich(raw,s)
 const cp=ankunft(l,db,s,ab(name))
 assert.deepEqual(cp,name==='Kanzel'?[5]:[])
}
if(process.env.SCHOELLENEN_ALT){
 const alt=id=>readFileSync(join(process.env.SCHOELLENEN_ALT,id+'.json'),'utf8')
 for(const id of [2,3,4,5,'nach-bruecke','vor-tor']){
  const raw=alt(id)
  if(typeof id==='number')assert.equal(lesen(raw)?.checkpoint,id)
  console.log('Basis',id,'geladen, Höhenversatz vor erstem Takt',kontrollieren(raw))
 }
 fortsetzen(alt('vor-tor'),'Festungstor')
 fortsetzen(alt('nach-bruecke'),'Kanzel')
 console.log('Beide alten Zwischenstände regulär bis zum Bericht und dem Folgekapitel fortgesetzt.')
}else console.log('Keine alten Sicherungen angegeben. Vergleich mit Basis ausgelassen.')

// Einzelstart wie swiss-weg.mjs. Die Kampagnenverwaltung liest die
// Freischaltung aus diesem echten Kapitelstart, ohne manuelle Änderung
// der Kapitelnummer oder der Kapitelwahl im Speicher.
const db=speicher(),start=newGame(false,m.id)
start.difficulty='normal'
assert(db.neu().schreibe(start))
const l=db.neu()
assert.equal(l.weiter().op,m.id)
const s=l.start(m.n,false,'normal')
sichern(l,db,s)
const punkte=[],stopp=Symbol('Vor dem Turm')
try{
 spielen(s,0,(e,q)=>{
  if(e.type!=='swissSave')return
  punkte.push(q.checkpoint)
  const raw=sichern(l,db,q)
  kontrollieren(raw)
  if(q.checkpoint===3)throw stopp
 })
}catch(e){if(e!==stopp)throw e}
assert.deepEqual(punkte,[2,3])
const vorTod=db.db.get(key+'aktuell'),ziel=m.nodes['Alte Strasse']
let feuer=0,tod=0
for(let i=0;i<120*60&&s.mode==='play';i++){
 // Über die Köpfe hinweg schiessen, dann ungeschützt in den Turm laufen.
 step(s,{z:dist(s.p,ziel)>1?1:0,dx:angle(face(s.p,ziel)-s.p.yaw),dy:1.2-s.p.pitch,
  fire:i<35,pressed:i===0},dt,e=>{
  if(e.type==='hostile')feuer++
  if(e.type==='dead')tod++
  assert.notEqual(e.type,'swissSave')
 })
}
assert(s.mode==='dead'&&feuer>0&&tod===1)
assert(l.schreibe(s))
assert.equal(db.db.get(key+'aktuell'),vorTod)
console.log('Beschuss und Tod nach Kontrollpunkt 3, Sicherung intakt.',feuer,'feindliche Schüsse')
const neu=db.neu(),versuch=neu.weiter()
gleich(vorTod,versuch)
let nachBruecke,vorTor
const rest=ankunft(neu,db,versuch,ab('Alte Strasse'),q=>{
 // Das Spiel speichert nur bei den Phasen 2 bis 5 automatisch.
 // Zwei zusätzliche Zustände aus dem laufenden Spiel separat halten.
 if(!nachBruecke&&q.p.x>135)nachBruecke=JSON.stringify(q)
 if(!vorTor&&q.p.x>387)vorTor=JSON.stringify(q)
})
assert.deepEqual([...punkte,...rest],[2,3,4,5])
assert.equal(lesen(nachBruecke)?.stage,4)
assert.equal(lesen(vorTor)?.stage,6)
console.log('Neuer Durchgang nach Tod bis Festungstor, vier reguläre Kontrollpunkte, ein Bericht, Weiter und Fortsetzen in Adlerauge.')
fortsetzen(vorTor,'Festungstor')
fortsetzen(nachBruecke,'Kanzel')
console.log('Beide neuen Zwischenstände bis zum Bericht fortgesetzt.')
const wiederholung=neu.start(m.n,true,'normal')
assert(wiederholung.sw.probe&&wiederholung.stage===1)
assert.deepEqual(ankunft(neu,db,wiederholung,weg,undefined,2),[2,3,4,5])
assert.equal(db.neu().weiter().op,'swiss13')
console.log('Kapitelwiederholung bis zum Festungstor ohne Änderungen an Bericht, Freischaltung oder Kampagnenstand.')
