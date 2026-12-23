// Optional das unveränderte fehldruck-Verzeichnis aus a550161c706f
// übergeben. Die Laufzeitmigration benötigt keine Dateien der Basis.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fresh} from '../progress.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {glasAlt} from '../swiss-glas-alt.js'

const bruch=(at=0)=>({level:1,from:1,at})
function pruefen(id,h=bruch(),version){
 const s=fresh('swiss02')
 s.sw.glasplan=version
 s.damage={[id]:h}
 return lesen(JSON.stringify(s))
}
// Steg 12 ist neu ausgerichtet, 14 bis 17 gehörten zur früheren Diagonalen.
// Eine gleich lautende Kennung darf das neue Feld nicht verschwinden lassen.
for(const id of ['steg-12-0-0','steg-13-4-1','steg-14-0-1','steg-16-3-0','steg-17-1-1','glas-397-13-2','glas-398-3-2']){
 assert.deepEqual(pruefen(id)?.damage,{},id)
 for(const h of [null,{...bruch(),level:0},{...bruch(),level:2},{...bruch(),from:0},bruch(-1),bruch(1000),{...bruch(),x:2}])
  assert.equal(pruefen(id,h),null,id+' mit ungültigem Schaden')
}
for(const id of ['steg-17-2-1','steg-18-0-0','steg-12-0-2','glas-397-14-2','glas-397-13-3','glas-398-4-2','glas-6-0-1',
 'glas-5-7-1','glas-390-1-1','glas-439-100-1','glas-5-01-1','glas-neu','holz-123'])
 assert.equal(pruefen(id),null,id)
assert.deepEqual(pruefen('steg-12-0-0',bruch(),1)?.damage,{'steg-12-0-0':bruch()})
assert.equal(pruefen('steg-17-1-1',bruch(),1),null)
assert.equal(pruefen('steg-11-0-0',bruch(),2),null)
assert.deepEqual(pruefen('glas-391-2-1')?.damage,{'glas-267-2-1':bruch()})
assert.deepEqual(pruefen('steg-11-0-0')?.damage,{'steg-11-0-0':bruch()})
console.log('Kloten · Wegfall, Neuzuordnung, unveränderte und neue Felder, beschädigte Kontrollpunkte geprüft')

if(process.argv[2]){
 const datei=name=>pathToFileURL(resolve(process.argv[2],name)).href
 const {karte:alt}=await import(datei('swiss-karte.js'))
 const {fresh:damals}=await import(datei('progress.js'))
 // Winkel und tatsächliche Form der schrägen Stege gehören zum Vergleich.
 const lage=q=>[...(q.form||[q.x,q.y,q.z,q.w,q.h,q.d]),q.winkel||0,q.neigung||0]
  .map(n=>Number(n.toFixed(6))).join('/')
 const summe=[0,0,0]
 for(const n of folge){
  const id=kennung(n),m=karte(id),vor=alt(id),spiel=damals(id)
  assert.equal(spiel.sw.glasplan,undefined)
  const heute=new Map(m.scheiben.map(f=>[lage(f),f.damageId]))
  assert.equal(heute.size,m.scheiben.length)
  const erwartet={},probe={t:10000,bolts:[],sw:{},damage:{}}
  let gleich=0,verschoben=0,weg=0
  for(const [index,f] of vor.scheiben.entries()){
   const neu=heute.get(lage(f))
   probe.damage[f.damageId]=bruch(index)
   spiel.damage[f.damageId]=bruch()
   if(!neu){weg++;continue}
   if(neu===f.damageId)gleich++
   else verschoben++
   erwartet[neu]=bruch(index)
  }
  assert(glasAlt(probe,m),id)
  assert.deepEqual(probe.damage,erwartet,id+' · eindeutige Zeitstempel')
  const stand=lesen(JSON.stringify(spiel))
  assert(stand&&stand.sw.glasplan===1,id)
  assert.deepEqual(Object.keys(stand.damage).sort(),Object.keys(erwartet).sort(),id)
  assert.deepEqual(lesen(JSON.stringify(stand))?.damage,stand.damage,id+' · zweites Laden')
  const neu=fresh(id)
  for(const f of m.scheiben)neu.damage[f.damageId]=bruch()
  assert.equal(neu.sw.glasplan,1)
  assert.deepEqual(lesen(JSON.stringify(neu))?.damage,neu.damage,id+' · aktueller Kontrollpunkt')
  console.log(id,'gleich',gleich,'neue ID',verschoben,'entfallen',weg)
  summe[0]+=gleich;summe[1]+=verschoben;summe[2]+=weg
 }
 console.log('Alle Kapitel · unverändert, umnummeriert, entfallen',summe)
}
