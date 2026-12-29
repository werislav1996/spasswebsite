import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {folge,rangVon,internAn,nachfolger,istFinale,kennung,kapitel} from '../swiss-reihenfolge.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte,swissID} from '../swiss-karte.js'
import {newGame} from '../mission.js'
import {fresh} from '../progress.js'
import {fundorte,erreichbar,entnehmen,menge,pruefeVorrat} from '../swiss-versorgung.js'
import {spielorte} from '../extras.js'
import {stand} from '../space.js'
import {maxReserve} from '../weapons.js'

const basis='nassfutter.fehldruck.swissman.v1.'
const profil=(alt,ende=false)=>{
 const db=new Map()
 if(alt!=null)db.set(basis+'kapitel',String(alt))
 if(ende)db.set(basis+'ende','1')
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 return {db,l:lauf(speicher),speicher}
}
assert.deepEqual(folge,[1,2,3,4,5,6,7,13,8,9,10,11,12])
assert.equal(new Set(folge).size,13)
for(const [i,n] of folge.entries()){
 assert.equal(internAn(i+1),n)
 assert.equal(rangVon(n),i+1)
 assert.equal(nachfolger(n),folge[i+1]??null)
 assert.equal(istFinale(n),n===12)
 const m=spielorte[kennung(n)]
 assert.equal(m.n,n)
 assert.equal(kapitel(m).slice(0,2),String(i+1).padStart(2,'0'))
}
for(const n of [NaN,null,0,false,-1,'8',1.1,14,Infinity]){
 for(const f of [internAn,rangVon,nachfolger,kennung])assert.equal(f(n),null)
 assert(!istFinale(n))
}
for(const id of ['swiss00','swiss14','swiss1','swiss013',null])assert(!swissID(id)&&!karte(id))
for(let n=1;n<=12;n++){
 const {db,l,speicher}=profil(n)
 assert.equal(l.frei(),n+(n>=8))
 assert.equal(lauf(speicher).frei(),l.frei())
 assert.equal(db.get(basis+'kapitel'),String(n))
 assert(!l.fertig())
}
for(const wert of ['-1','9.5','8x','13','1e1','']){
 const {l,db}=profil(wert,true)
 assert.equal(l.frei(),1);assert(!l.fertig());assert(!db.has(basis+'freigabe.v2'))
}
{
 const {l,speicher,db}=profil(8)
 const alt=newGame(false,'swiss08');alt.difficulty='hard'
 const raw=JSON.stringify(alt)
 db.set(basis+'aktuell',raw);db.set(basis+'bericht.8','unverändert')
 assert.equal(l.weiter().op,'swiss08')
 assert.equal(l.frei(),9)
 assert.equal(lauf(speicher).weiter().difficulty,'hard')
 assert.equal(db.get(basis+'aktuell'),raw);assert.equal(db.get(basis+'bericht.8'),'unverändert')
 assert(l.start(13,true));assert(!l.start(9))
}
{
 const {l,speicher,db}=profil(12,true)
 assert(l.fertig())
 const vorher=[...db],s=l.start(13,true)
 assert(l.schreibe(s))
 s.mode='report';s.sw.done=true
 assert.equal(l.naechste(l.ziel(s)),null)
 assert.deepEqual([...db],vorher);assert(l.fertig())
 assert(l.schreibe(l.start(1)))
 const neu=lauf(speicher)
 assert(!neu.fertig());assert.equal(neu.frei(),13);assert.equal(neu.weiter().op,'swiss01')
}
{
 const {l,speicher,db}=profil(7)
 let s=l.start(7)
 assert(l.schreibe(s))
 assert.equal(lauf(speicher).weiter().op,'swiss07')
 assert(!l.start(13));assert(!l.start(8))
 // Der echte zweite Bericht und Neustart stehen in swiss-adlerauge-szenen.
 assert.equal(s.sw.n,7)
 s.mode='report';s.sw.done=true
 const info=l.ziel(s)
 for(let j=0;j<3;j++){
  const neu=lauf(speicher)
  assert.equal(neu.weiter().sw.n,13)
  assert.equal(neu.naechste(info).sw.n,13)
  assert.equal(neu.frei(),8)
  assert(!neu.start(8));assert(!neu.start(12))
 }
 assert.equal(db.get(basis+'kapitel'),'7')
 const zuFrueh=l.naechste(info)
 zuFrueh.sw.done=true;zuFrueh.mode='report'
 assert.equal(l.ziel(zuFrueh),null)
 assert.equal(l.frei(),8)
 assert.equal(lesen(db.get(basis+'zuvor')).op,'swiss07')
 db.set(basis+'aktuell','{')
 assert.equal(lauf(speicher).weiter().op,'swiss07')
}
{
 const {db,speicher}=profil(8)
 const raw=JSON.stringify(fresh('swiss08'))
 db.set(basis+'aktuell',raw)
 const alt=[...db],l=lauf({...speicher,setItem(){throw Error('voll')}})
 assert.equal(l.frei(),9);assert.equal(l.weiter().op,'swiss08')
 assert(!l.schreibe(l.start(13)));assert.equal(l.weiter().op,'swiss13')
 assert.deepEqual([...db],alt);assert(l.hinweis())
}
for(const s of [fresh('swiss13'),newGame(false,'swiss13')]){
 s.difficulty='normal'
 const g=s.w.slots[2]
 assert.deepEqual(s.w.slots.slice(1).map(o=>o.id),['sg550','m82'])
 assert.deepEqual([g.optic,g.mag,g.reserve],['scope',5,8])
 assert.equal(s.enemies.length,36)
 assert.deepEqual(s.sw.reserve.map(r=>r.ids.length),[4,4,4])
 const raw=JSON.stringify(s)
 assert(lesen(raw))
 const alt=JSON.parse(raw)
 delete alt.sw.adlerauge.drohnen.bereitAb
 alt.sw.adlerauge.drohnen.ladungen=[0,0]
 assert(lesen(JSON.stringify(alt)))
 for(const f of [
  a=>a.drohnen.ladungen=[3,2],a=>a.drohnen.ladungen=[2,2,0],a=>a.drohnen.bereitAb=-1,a=>a.drohnen.bereitAb=11+s.t,a=>a.drohnen.angriff={ziel:'falsch'},
  a=>a.version=4,a=>a.zug.alarm={ort:'Torantrieb',rest:1,quellen:[10]},
  a=>a.zug.v=-1,a=>a.zug.passagiere[2]=3,a=>a.zug.x=1,a=>a.zug.gesichert=true,
  a=>a.warnung={id:14},a=>a.notfach.unbekannt=4]){
  const n=JSON.parse(raw);f(n.sw.adlerauge)
  assert.equal(lesen(JSON.stringify(n)),null,String(f))
 }
 for(const f of [s=>s.enemies[31].board=null,s=>s.enemies[31].seat=2,s=>s.sw.konvoi[1].id=s.sw.konvoi[0].id,
  s=>s.sw.konvoi[0].sitze[0]=19,s=>s.sw.phase=5,s=>s.sw.doors[karte(s.op).wartung].open=.4,s=>s.sw.n=8,s=>s.sw.reached=6]){
  const n=JSON.parse(raw);f(n)
  assert.equal(lesen(JSON.stringify(n)),null,String(f))
 }
}
for(const stufe of ['easy','normal','hard']){
 const s=newGame(false,'swiss13')
 s.difficulty=stufe
 const funde=fundorte(s)
 assert.equal(new Set(funde.map(f=>f.id)).size,13)
 for(const f of funde){
  let ok=false
  for(let i=0;i<24&&!ok;i++){
   const x=f.x+1.18*Math.sin(i*Math.PI/12),z=f.z+1.18*Math.cos(i*Math.PI/12)
   Object.assign(s.p,{x,y:f.y,z})
   ok=stand(s,x,f.y,z)&&erreichbar(s,f)
  }
  assert(ok,f.id)
  if(f.fach==='M82 West'){
   const gewehr=s.w.slots[2],grenze=maxReserve(gewehr.id)
   gewehr.reserve=grenze-2
   assert.equal(entnehmen(s,f),2)
   assert.equal(gewehr.reserve,grenze)
   assert.equal(menge(s,f),6)
   assert(pruefeVorrat(s))
   const geladen=lesen(JSON.stringify(s))
   assert(geladen);assert.equal(menge(geladen,f),6)
   assert.equal(geladen.w.slots[2].reserve,grenze)
   assert.equal(entnehmen(geladen,f),0)
  }
 }
}
console.log('13 Ränge · 07 → 08 und Sperre vor der Halle · alte Profile, Tab, Ende, Probe und beschädigte Zustände · 39 Fundproben')

// Optional den damaligen Eingabespieler bis zu einem echten Kontrollpunkt
// laufen lassen. Der heutige Leser muss die exakte Position wiederfinden.
if(process.argv[2]==='--referenz'){
 const quelle=pathToFileURL(resolve(process.argv[3])+'/')
 const {newGame:damals}=await import(new URL('mission.js',quelle))
 const {spielen}=await import(new URL('tests/swiss-weg.mjs',quelle))
 const halt=Symbol('Kontrollpunkt')
 for(const n of [7,8]){
  const alt=damals(false,kennung(n))
  alt.difficulty='normal'
  let raw
  try{
   spielen(alt,0,e=>{
    if(e.type==='swissSave'&&alt.stage===3){raw=JSON.stringify(alt);throw halt}
   })
  }catch(e){if(e!==halt)throw e}
  assert(raw)
  const {db,speicher}=profil(n)
  db.set(basis+'aktuell',raw)
  for(let j=0;j<3;j++){
   const neu=lauf(speicher),q=neu.weiter()
   assert.equal(q.op,alt.op);assert.equal(q.sw.n,n);assert.equal(q.stage,3)
   assert.deepEqual(q.p,JSON.parse(raw).p)
   assert.deepEqual(q.sw.rows,JSON.parse(raw).sw.rows)
   assert.deepEqual(q.w.slots,JSON.parse(raw).w.slots)
   assert.equal(neu.frei(),rangVon(n))
   assert.equal(db.get(basis+'aktuell'),raw)
  }
  console.log('Alte Karte',alt.op,'Abschnitt',alt.stage,'aktiver Rang',rangVon(n),'Meter',alt.sw.meters.toFixed(2))
 }
}
