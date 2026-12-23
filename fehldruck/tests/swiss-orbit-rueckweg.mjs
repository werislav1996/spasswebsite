// Zweiter Fussweg nach dem regulären Aufstehen. Die Stände stammen
// aus dem Orbit ohne Bordfeuer und dem kombinierten Ausstiegsversuch A9.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {step} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {spielen} from './swiss-weg.mjs'

const ordner=process.argv[2]
assert(ordner,'Ordner der mit --bilder und trupp erzeugten Belege')
const r=n=>+n.toFixed(2)
const wege={
 hof:['Hoftreppe','Nordhalle','Hofgasse','Hallengasse','Fahrzeugausgang'],
 west:['Verbindungsgang','Leiterhaus','Werkbucht','Rollweg','Südhof','Vorfeldtreppe','Nordhalle','Hofgasse','Hallengasse','Fahrzeugausgang']
}
for(const art of ['trupp','ohne']){
 if(process.argv[3]&&process.argv[3]!==art)continue
 const datei=art==='trupp'?'10-trupp-boden.json':'zielbilder/R3-t230.json'
 const s=lesen(readFileSync(ordner+'/'+datei,'utf8'))
 assert(s&&s.op==='swiss10')
 for(let n=0;s.sw.seat;n++){
  assert(n<120*25)
  step(s,{use:eigeneFahrt(s).state==='halt'},1/120)
 }
 assert(s.sw.passed.ac)
 const stand=JSON.stringify(s)
 for(const [name,leitweg] of Object.entries(wege)){
  if(process.argv[4]&&process.argv[4]!==name)continue
  const s=lesen(stand),anfang=s.t,spur=[],orte=[]
  assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
  const start=s.sw.konvoi.map(w=>[w.id,w.hp,w.zustand,r(w.x),r(w.z)])
  console.log(art,name,'Fussweg',r(anfang))
  const gang=spielen(s,0,()=>{},{leitweg,zuFuss(g,i){spur.push(i)},zwischenhalt({z}){
   orte.push({name:z.name,t:r(s.t),x:r(s.p.x),z:r(s.p.z),hp:r(s.p.hp),gegner:s.enemies.filter(e=>e.hp>0&&!e.escaped&&!e.board).length})
  }})
  assert.equal(s.mode,'report')
  const db=new Map(),speicher={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)}
  const q=lauf(speicher).ziel(s),neu=lauf(speicher).weiter()
  assert.equal(neu.op,'swiss11')
  assert.deepEqual(neu.sw.carry,q.carry)
  const vor=neu.t
  step(neu,{z:1},1/120)
  assert(neu.mode==='play'&&neu.t>vor)
  const pfad=ordner+'/rueckweg-'+art+'-'+name
  writeFileSync(pfad+'.json',JSON.stringify({datei,start,orte,leitweg,gang,ergebnis:s.mode,thun:neu.sw.carry,zeit:r(s.t-anfang)},null,2))
  writeFileSync(pfad+'.json.gz',gzipSync(JSON.stringify(spur)))
  console.log(art,name,'Bericht',gang.sekunden,'Thun',neu.mode)
 }
}
