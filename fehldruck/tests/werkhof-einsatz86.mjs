// Bezirke, Versorgung und Bauzeit am echten Wellenwechsel prüfen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {stand,clear,eyes} from '../space.js'
import {bezirke84,revierSchritt84,vorteile84,einnehmen84} from '../werkhof-bezirke84.js'
import {bauen,bauplan,preisService} from '../werkhof-basis82.js'
import {vorrat86} from '../werkhof-posten86.js'
import {station} from '../werkhof-handel.js'
import {felddienst86} from '../werkhof-felddienst86.js'
import {ausbau86,kapazitaet85,ertrag86,rabatt86,haeuser86,restzeit86} from '../werkhof-felder85.js'
import {modellAusbau} from '../werkhof-sammel87.js'
import {erweitern85,bauzeit85,nachschub85,entwurf85,vorlage85,lokal86,ortService86} from '../werkhof-logistik85.js'
import {buche} from '../werkhof-kasse.js'
import {sichern,auspacken} from '../werkhof-stand.js'

const mem=new Map(),rufe=[]
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const emit=e=>{if(e.type==='sound')rufe.push(e.name)}
function laden(s){
 assert.equal(sichern(s),'gespeichert')
 return [...mem.values()].find(v=>v.includes('bauschaden'))
}
function neu(tempo=false){
 const s=werkhofStart(newGame(),34,{tempo})
 s.mode='play';return s
}
function pause(s){
 const h=s.hof
 s.mode='play';assert(starten(s))
 h.lauf=h.plan.menge
 hofSchritt(s,1/120,emit)
 assert.equal(h.phase,'pause')
 assert.equal(h.bis-h.zeit,90)
 s.mode='paused'
}
for(const schnell of [false,true]){
 const s=neu(schnell)
 assert.equal(s.hof.bis,30)
 pause(s)
 const t=auspacken(laden(s))
 assert.equal(t.hof.bis-t.hof.zeit,90)
 s.mode='play'
 for(let n=1;n<2700;n++)step(s,{},1/30,emit)
 assert.equal(s.hof.phase,'pause')
 step(s,{},1/30,emit);assert.equal(s.hof.phase,'welle')
 t.mode='paused'
 assert(bauzeit85(t,emit)&&!bauzeit85(t,emit))
 const u=auspacken(laden(t))
 assert.equal(u.hof.bis-u.hof.zeit,120)
 u.mode='play';step(u,{guide:true},1/30,emit)
 assert.equal(u.hof.phase,'welle')
}
function vier(s){
 const h=s.hof,v=h.versorgung
 h.reviere84=15;vorteile84(h);buche(h,95000,'Prüfgeld','welle')
 s.mode='paused'
 for(const r of bezirke84){
  const i=r.id
  for(let n=1;n<4;n++){
   const alt=h.geld
   assert.equal(ausbau86(v,i),n)
   assert.equal(kapazitaet85(v,i),n*4)
   assert(erweitern85(s,i,emit))
   assert.equal(alt-h.geld,[0,1950,4500,8000][n])
  }
  assert.equal(ausbau86(v,i),4)
  assert.equal(kapazitaet85(v,i),16)
 }
 assert.equal(ertrag86(h),1000)
 assert.equal(rabatt86(h),25)
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 pause(s);vier(s)
 const q=haeuser86[0]
 Object.assign(s.p,{x:q.x-1,y:0,z:q.z,ground:true})
 assert(stand(s,s.p.x,0,s.p.z));assert.equal(station(s).key,'schrank')
 const p={x:0,y:0,z:-5}
 assert.equal(bauplan(s,'wache',p).preis,480)
 assert(bauen(s,'wache',p))
 assert(modellAusbau(s,['wache'],false,emit).ok)
 v.bauten[0].prio86='stark'
 const plan=vorlage85(h)
 assert(bauen(s,'verkauf',p))
 assert(entwurf85(s,undefined,plan).ok)
 assert.equal(v.bauten.length,0)
 assert(bauen(s,'wache',p))
 assert.equal(v.bauten[0].stufe86,2)
 assert.equal(v.bauten[0].prio86,undefined)
 assert(!entwurf85(s,undefined,[{art:'ungültig'}]).ok)
 assert.equal(v.bauten[0].rest,45)
 lokal86(h)[0]={limit:500,rang:'munition'}
 v.verteilung86=1;h.feldAus86=true
 const stand86=laden(s),t=auspacken(stand86)
 assert.deepEqual(t.hof.lokal86,h.lokal86)
 assert(t.hof.feldAus86&&t.hof.versorgung.verteilung86===1)
 for(const fehler of [a=>a.versorgung.fest86[2]=11,a=>a.versorgung.verteilung86=7,a=>a.lokal86[0].limit=42,
  a=>a.besetzt86=1,a=>a.feldAus86='ja',a=>a.versorgung.bauten[0].stufe86=4]){
  const a=JSON.parse(stand86);fehler(a.hof)
  assert.equal(auspacken(JSON.stringify(a)),null)
 }
 const alt=JSON.parse(stand86).hof
 delete alt.baujahr86;delete alt.versorgung.fest86;delete alt.versorgung.verteilung86
 const b=alt.versorgung.bauten[0]
 Object.assign(b,{x:q.x,z:q.z,revier85:0,rest:36})
 delete alt.versorgung.modellstufen
 delete b.prio86;delete b.stufe86;delete b.kauf86
 const u=auspacken(JSON.stringify({...JSON.parse(stand86),hof:alt}))
 assert(u&&ausbau86(u.hof.versorgung,0)===2)
 const migriert=u.hof.versorgung.bauten[0]
 assert(migriert.x!==q.x||migriert.z!==q.z)
}
{
 const s=neu(),h=s.hof
 h.maxHp=h.hp=15000;buche(h,10000,'Test','welle');s.mode='paused'
 assert(bauen(s,'minigun',{x:0,y:0,z:-5}))
 const b=h.versorgung.bauten[0],geld=h.geld
 b.rest=0;h.budget85=2000;lokal86(h)[4].limit=250
 const ausgabe=nachschub85(h,emit)
 assert(ausgabe>0&&ausgabe<=250&&b.rest>0&&b.rest<vorrat86(b))
 assert.equal(geld-h.geld,ausgabe)
 lokal86(h)[4].limit=0
 assert.equal(nachschub85(h,emit),0)
 const preis=preisService(b)
 assert.equal(ortService86(s).preis,preis)
 assert(ortService86(s,undefined,emit).ok)
 assert.equal(geld-h.geld,ausgabe+preis)
 assert.equal(b.rest,vorrat86(b))
}
for(const typ of ['patrol','techniker']){
 const s=neu(),h=s.hof,r=bezirke84[2],dauer=typ==='patrol'?45:30
 h.reviere84=4;vorteile84(h);assert(starten(s))
 const e={x:r.x,y:0,z:r.z,hp:60,typ}
 s.enemies.push(e)
 Object.assign(s.p,{x:r.x,y:0,z:r.z,ground:true})
 revierSchritt84(s,10,emit);assert.equal(h.druck84[2],0)
 let deckung=false
 for(let x=r.x-11;x<=r.x+11&&!deckung;x++)for(let z=r.z-11;z<=r.z+11;z++){
  if(Math.hypot(r.x-x,r.z-z)>12||!stand(s,x,0,z))continue
  Object.assign(s.p,{x,z})
  if(!clear(s,eyes(s.p),r,.2)){deckung=true;break}
 }
 assert(deckung)
 revierSchritt84(s,dauer-1,emit)
 assert.equal(restzeit86(h,2),1)
 revierSchritt84(s,1,emit)
 assert.equal(h.reviere84,0);assert.equal(h.besetzt86,4)
 assert.equal(h.nach.length,2);assert.equal(h.fremd86.length,2)
 s.enemies=[];h.nach=[];h.lauf=h.plan.menge
 hofSchritt(s,.01,emit)
 assert.equal(h.phase,'pause')
 const t=auspacken(laden(s)),g=t.hof.geld
 assert.equal(t.hof.fremd86.length,2)
 Object.assign(t.p,{x:r.x,y:0,z:r.z,ground:true})
 einnehmen84(t,{use:true},emit)
 revierSchritt84(t,3,emit)
 assert.equal(t.hof.geld,g+400);assert.equal(t.hof.fremd86.length,0)
 assert.equal(t.hof.reviere84,4)
}
{
 const s=neu(),h=s.hof
 vier(s);s.mode='play';assert(starten(s))
 hofSchritt(s,.01,emit)
 const e=s.enemies[0]
 // Der Hallenkörper zwischen Zug und Ziel blockiert das Feuer.
 Object.assign(e,{x:-38,y:0,z:-70,hp:350,vest:0,stun:0})
 h.zeit+=1;felddienst86(s,emit);assert.equal(e.hp,350)
 for(const [id,x,z,klang] of [[0,-32,-72,'hofZugwehr86'],[3,-23,126,'hofHafen86']]){
  assert(stand(s,x,0,z))
  Object.assign(e,{x,y:0,z,hp:350,vest:0,stun:0})
  h.zeit+=1
  felddienst86(s,emit)
  assert(e.hp<350&&rufe.includes(klang),klang)
  assert.equal(h.wache86[id].schuss,h.zeit)
 }
 h.wracks=[{x:-82,z:-21,art:'apc',ab:0,bis:32}]
 h.zeit=7;felddienst86(s,emit)
 assert(h.wracks[0].geborgen&&rufe.includes('hofBerge86'))
 s.enemies=[];h.lauf=h.plan.menge
 hofSchritt(s,.01,emit)
 assert.equal(h.abschluss.hafen85,1000)
 assert(auspacken(laden(s)))
}
console.log('8.6 · 90 s, Schnellmodus, Zusatzzeit, Rückeroberung, alte Stände, Logistik, Boot, Zug und Bergung geprüft')
