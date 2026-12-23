import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {ground} from '../space.js'
import {standort,nadelbaum} from '../swiss-varianten.js'
import {deckhaut} from '../swiss-belaege.js'

const pruefen=[
 [1,'Wohnzimmer','wood'],[1,'Küche','tile'],[1,'Hausflur 8','concrete'],[1,'Hofflur 8','grate'],
 [2,'Schalter','tile'],[2,'Sortierband','concrete'],[2,'Vorfeld','asphalt'],[3,'Waldrand','earth'],
 [4,'Haupttreppe','wood'],[4,'Doppelgarage','concrete'],[5,'Bootssteg','wood'],
 [6,'Kranstand','metal'],[6,'Hallensteg','grate'],[7,'Unterer Lauf','concrete'],
 [13,'Gittersteg','grate'],[8,'Wartungsbrücke','grate'],[8,'Kantine','tile'],[9,'Dorfplatz','snow'],
 [9,'Bergperron','metal'],[10,'Rollweg','asphalt'],[11,'Prüfbühne','grate'],[12,'Publikumsfoyer','tile']
]
const sorten=new Set(),orte=new Set()
let schritte=0
for(const n of folge){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 for(const [,name,material] of pruefen.filter(q=>q[0]===n)){
  // Bergperron hat auch einen gleichnamigen Haltepunkt vor dem Deck.
  const p=m.rooms.find(r=>r.name===name)??m.nodes[name]
  assert.equal(ground(p,s),material,name)
  sorten.add(material)
 }
 for(const r of m.rooms){
  assert(r.belag)
  assert(deckhaut(m,r,0).every(Number.isFinite))
 }
 for(const w of m.ways)if(w.kind==='stairs'&&w.a.y!==w.b.y){
  const {a,b}=w
  for(const u of [.31,.49,.51,.69]){
   const p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,y:a.y+(b.y-a.y)*u}
   // Treffen zwei Flächen zusammen, hat die tatsächlich höhere Vorrang.
   if(Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)>.001)continue
   assert.equal(ground(p,s),w.belag,[m.id,a.name,b.name,u])
   schritte++
  }
 }
 for(const b of m.props)orte.add(standort(b.x,b.z,b.y))
}
assert.equal(sorten.size,8)
assert(schritte>500)
assert(orte.size>1000)

function baum(x,z,schnee){
 const teile=[],k={}
 for(const name of ['cyl','shaft','wire'])k[name]=(...a)=>teile.push([name,...a])
 nadelbaum(k,x,10,z,1,schnee,true)
 return teile
}
const arten=new Set(),lage=[]
for(let i=0;i<50;i++){
 const p=baum(i,4,false),q=baum(i,4,true)
 assert(p.flat().every(v=>typeof v==='string'||Number.isFinite(v)))
 assert.equal(q.filter(t=>t[0]==='shaft').length,2*p.filter(t=>t[0]==='shaft').length)
 arten.add(standort(i,4,10)%5)
 lage.push(p)
}
for(let i=49;i>=0;i--)assert.deepEqual(baum(i,4,false),lage[i])
assert.equal(arten.size,5)
console.log({materialien:[...sorten],referenzen:pruefen.length,schritte,standorte:orte.size,baumarten:arten.size})
