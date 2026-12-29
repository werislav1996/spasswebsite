// 8.2e/h · Gleiche Geometrie für Rasterwahl, Abwehr, Kosten und Spielstände.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {hqEtagen,hqHoehe} from '../werkhof-plan.js'
import {bauplan,bauen,bauLimit,gueltigeBasis} from '../werkhof-basis82.js'
import {bedarfKaufen} from '../werkhof-bedarf.js'
import {sichern,fortsetzen,auspacken} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'
import {hofMenue} from '../werkhof-menue.js'
import {lage} from '../werkhof-karte80.js'

const still=()=>{}
const neu=()=>werkhofStart(newGame(),31)
const punkt=(x,z,y=0)=>({x,y,z})
const nord=punkt(0,-5)
function angriff(s){
 s.mode='play'
 assert(starten(s))
 hofSchritt(s,.01,still)
 return s.enemies[0]
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 assert(!bauen(s,'wache',nord))
 s.mode='paused'
 for(const p of [punkt(32,1),punkt(0,0),punkt(-3,7,4.26),punkt(4,6,7),punkt(0,8,hqHoehe),punkt(1.5,7),punkt(1,NaN)]){
  assert(!bauen(s,'wache',p),JSON.stringify(p))
 }
 assert(!bauen(s,'constructor',nord))
 assert.equal(h.geld,1000)
 assert.equal(bauplan(s,'wache',nord).preis,640)
 assert(bauen(s,'wache',nord))
 assert.equal(h.geld,360)
 assert(!bauen(s,'sensor',nord))
 assert(!bauen(s,'wache',punkt(6,-5)))
 assert(!bauen(s,'service',nord))
 assert(!bauen(s,'abbau',punkt(-4,-5)))
 assert.equal(v.bauten.length,1)
 const e=angriff(s)
 s.mode='paused'
 assert(!bauen(s,'sensor',punkt(6,-5)))
 s.mode='play'
 Object.assign(e,punkt(0,-10))
 for(let i=0;i<6;i++)hofSchritt(s,.33,still)
 assert.equal(e.hp,0)
 assert.equal(e.hofWaffe,'steinwaechter')
 assert(v.bauten[0].rest<36)
 h.phase='pause';s.mode='paused'
 const preis=bauplan(s,'service',nord).preis
 assert(preis>0&&bauen(s,'service',nord))
 assert.equal(v.bauten[0].rest,36)
 assert(bauen(s,'abbau',nord))
 assert.equal(v.bauten.length,0)
 assert.equal(h.konto.ausgaben,640+preis)
}
{
 const s=neu(),v=s.hof.versorgung
 s.mode='paused'
 assert(bauen(s,'draht',nord))
 const e=angriff(s)
 Object.assign(e,nord)
 hofAuftrag(s,e,.01,still)
 assert.equal(e.draht82,.4)
 assert(v.bauten[0].rest<24)
 Object.assign(e,punkt(0,-12))
 hofAuftrag(s,e,.01,still)
 assert.equal(e.draht82,1)
}
{
 const s=neu(),v=s.hof.versorgung
 s.mode='paused'
 const mitte=punkt(0,6,hqEtagen[2])
 assert(bauen(s,'sensor',mitte))
 const e=angriff(s)
 Object.assign(e,{...mitte,y:hqEtagen[1],auftrag:true})
 hofSchritt(s,.18,still)
 assert.equal(v.bauten[0].rest,6)
 Object.assign(e,mitte)
 hofSchritt(s,.18,still)
 assert.equal(v.bauten[0].rest,5)
 assert(e.stun>s.t)
 assert.match(lage(s).warnung,/2. OG/)
 hofSchritt(s,.18,still)
 assert.equal(v.bauten[0].rest,5)
}
{
 const s=neu(),h=s.hof
 h.shop='schrank'
 assert(bedarfKaufen(s,'ausbau','wartung'))
 h.shop=null
 h.hp=750
 assert(starten(s))
 h.lauf=h.plan.menge
 for(let i=0;i<100;i++)hofSchritt(s,.01,still)
 assert.equal(h.hp,810)
 assert.equal(h.versorgung.wartung,1)
}
{
 const speicher=new Map()
 globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
 const s=neu(),h=s.hof
 buche(h,10000,'Test','welle')
 assert(starten(s))
 h.lauf=h.plan.menge
 hofSchritt(s,.01,still)
 s.mode='paused'
 for(const y of hqEtagen)assert(bauen(s,'sensor',punkt(0,4,y)),y)
 for(let x=0;x<12;x+=4)assert(bauen(s,'wache',punkt(x,-6)))
 assert(!bauen(s,'wache',punkt(12,-6)))
 assert(bauen(s,'draht',punkt(12,-6)))
 // Das Grundlimit von zwölf Posten gilt auch bei der ersten Sicherung.
 for(const x of [-12,-8,-4,0])assert(bauen(s,'sensor',punkt(x,-11)))
 assert.equal(h.versorgung.bauten.length,bauLimit)
 assert(!bauen(s,'sensor',punkt(16,-6)))
 h.versorgung.bauten[0].rest=3
 h.versorgung.bauten[4].rest=10
 h.versorgung.bauten[7].rest=1.37
 assert.equal(sichern(s),'gespeichert')
 const q=fortsetzen()
 assert.deepEqual(q.hof.versorgung,h.versorgung)
 assert.equal(q.hof.geld,h.geld)
 // Auch Änderungen ohne Kaufbeleg müssen die automatische Sicherung
 // auslösen. Im unveränderten Zustand schreibt sie nicht jeden Frame.
 globalThis.document={getElementById:()=>({children:[]})}
 const auto=hofMenue()
 let schreibvorgänge=0
 const schreiben=localStorage.setItem
 localStorage.setItem=(k,v)=>{schreibvorgänge++;schreiben(k,v)}
 auto.sichern(s);auto.sichern(s)
 assert.equal(schreibvorgänge,1)
 for(const feld of ['schwarz','radiusAus']){
  h[feld]=true
  auto.sichern(s)
  assert(fortsetzen().hof[feld])
 }
 assert(bauen(s,'abbau',punkt(12,-6)))
 auto.sichern(s)
 assert.equal(fortsetzen().hof.versorgung.bauten.length,bauLimit-1)
 assert.equal(schreibvorgänge,4)
 delete globalThis.document
 const stand=JSON.parse(speicher.get('nassfutter.fehldruck.werkhof.stand.v1'))
 const v=stand.hof.versorgung
 for(const falsch of [{zeit:90},{rest:-1},{rest:7},{art:'constructor'},{x:199},{y:3.3},{yaw:null}]){
  const b=structuredClone(v)
  Object.assign(b.bauten[0],falsch)
  assert(!gueltigeBasis(b))
 }
 v.bauten[2]=structuredClone(v.bauten[3])
 assert.equal(auspacken(JSON.stringify(stand)),null)
 delete v.bauten
 assert(auspacken(JSON.stringify(stand)),'Alter Stand ohne Bauplätze')
}
console.log('Werkhof 8.2e/h · Raster auf vier Etagen, Kosten, Modulwirkung, Wartung, Abbau und Spielstand OK')
