// Die komplette Route und die Bezirke durchlaufen den Spielcode. Nur der
// Anmarsch zwischen den einzelnen Testgebieten wird abgekürzt.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofEingabe,hofSchritt} from '../werkhof.js'
import {stand,move,obstacle,clear} from '../space.js'
import {floorAt} from '../layout.js'
import {impact} from '../environment.js'
import {nachbrand} from '../werkhof-brand82.js'
import {werkhof} from '../werkhof-plan.js'
import {hallen84} from '../werkhof-fabrik84.js'
import {bezirke84,revierSchritt84,verkehr84} from '../werkhof-bezirke84.js'
import {neupreis,posten84} from '../werkhof-posten84.js'
import {kontakte84} from '../werkhof-karte80.js'
import {aussenOrt} from '../werkhof-aussen83.js'
import {netzSchritt} from '../werkhof-module83.js'
import {buche} from '../werkhof-kasse.js'
import {bedarfKaufen} from '../werkhof-bedarf.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {current} from '../weapons.js'
import {reserveOf} from '../munition.js'

const neu=()=>werkhofStart(newGame(),34),rufe=[],emit=e=>{if(e.type==='sound')rufe.push(e.name)}
const genau=(a,b)=>assert(Math.abs(a-b)<.0001,a+' != '+b)
function hin(s,x,y,z){
 assert(stand(s,x,y,z),'Platz '+[x,y,z])
 genau(floorAt(x,z,y,s),y)
 Object.assign(s.p,{x,y,z,ground:true})
}
function weg(s,x,y,z){
 move(s,s.p,x-s.p.x,z-s.p.z)
 genau(s.p.x,x);genau(s.p.z,z);genau(s.p.y,y)
}
const mem=new Map()
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
function laden(s){
 assert.equal(sichern(s),'gespeichert')
 return [...mem.values()].find(v=>v.includes('bauschaden'))
}
{
 const s=neu(),h=s.hof
 h.shop='schrank'
 const pause=h.bis-h.zeit
 for(let n=0;n<400;n++)hofEingabe(s,{},.1,emit)
 genau(h.bis-h.zeit,pause);assert.equal(h.phase,'vorbereitung')
 h.shop=null
 const r=bezirke84[0]
 hin(s,r.x,0,r.z)
 step(s,{use:true},1/30,emit)
 assert(h.erobern84)
 assert.notEqual(focus(s)?.key,'revier84')
 hin(s,0,0,-16)
 step(s,{},1/30,emit);assert(!h.erobern84)
 for(const r of bezirke84){
  hin(s,r.x,0,r.z)
  h.marke83={x:r.x,y:0,z:r.z}
  assert.equal(focus(s)?.key,'revier84')
  for(let j=0;j<92;j++)step(s,{use:!j},1/30,emit)
  assert(h.reviere84&1<<r.id,r.name)
  assert(!h.marke83)
  assert.notEqual(focus(s)?.key,'revier84')
 }
 assert(h.umspann84&&h.rabatt84)
 assert.equal(neupreis(h,posten84.turm),2635)
 assert.equal(rufe.filter(n=>n==='hofBezirk84').length,4)
 const g=current(s.w);g.reserve=0
 starten(s)
 h.plan.spezial='Blackout'
 for(let i=0;i<30;i++){netzSchritt(s,1,emit);assert(!h.dunkel83)}
 netzSchritt(s,1,emit);assert(h.dunkel83)
 h.lauf=h.plan.menge
 hofSchritt(s,1/120,emit)
 assert.equal(h.phase,'pause')
 assert(reserveOf(g)>0)
 assert(h.konto.posten.some(e=>e.id==='hafen'&&e.betrag===350))
 assert(h.abschluss.extras>=350)
 h.dachblick84=4;h.profil83=1;h.marke83={x:r.x,y:0,z:r.z}
 const stand=laden(s),t=auspacken(stand)
 assert.equal(t.hof.reviere84,15)
 assert(t.hof.rabatt84&&t.hof.umspann84)
 assert.equal(t.hof.dachblick84,4);assert.deepEqual(t.hof.marke83,h.marke83)
 for(const [k,v] of Object.entries({reviere84:16,dachblick84:-1,profil83:3,marke83:{x:1200,y:0,z:0}})){
  const alt=JSON.parse(stand)
  alt.hof[k]=v
  assert.equal(!!auspacken(JSON.stringify(alt)),false,k)
 }
 const alt=JSON.parse(stand)
 for(const k of ['reviere84','dachblick84','profil83','marke83'])delete alt.hof[k]
 assert(auspacken(JSON.stringify(alt)))
 starten(s)
 s.enemies.push({hp:100,typ:'techniker',x:r.x,y:0,z:r.z})
 revierSchritt84(s,3,emit)
 assert(h.druck84[0]>0)
 hin(s,r.x+1,0,r.z)
 revierSchritt84(s,3,emit);assert.equal(h.reviere84,15)
 hin(s,0,0,-16)
 revierSchritt84(s,4,emit);assert.equal(h.reviere84,15)
 revierSchritt84(s,25,emit);assert.equal(h.reviere84,14)
 assert(rufe.includes('hofVerlust84'))
 s.p.yaw=0
 const sichtbar={x:0,y:0,z:-18},hinten={x:0,y:0,z:-12},signal={...hinten,markiert83:h.zeit+1}
 assert.deepEqual(kontakte84(s,[sichtbar,hinten,signal],{gegner:true,ortung:true}),[sichtbar,signal])
}
{
 const s=neu(),h=s.hof
 s.p.ground=true;h.shop='schrank';buche(h,180000,'Test','welle')
 for(const [hp,welle] of [[1300,0],[1700,0],[2200,0],[3000,0],[4000,10],[5500,15],[7500,20],[10000,30],[15000,40],[20000,50],[30000,65]]){
  h.zeit+=1
  if(welle){
   h.fertig=welle-1
   const vor=h.geld
   assert(!bedarfKaufen(s,'ausbau','stufe'))
   assert.equal(h.geld,vor)
  }
  h.fertig=welle
  assert(bedarfKaufen(s,'ausbau','stufe'),String(hp))
  assert.equal(h.maxHp,hp)
 }
 assert(!bedarfKaufen(s,'ausbau','stufe'))
}
{
 const s=neu()
 for(const {x,z} of hallen84){
  hin(s,x-5,0,z-3.5)
  for(const [a,y,b] of [[5,4,-3.5],[5,4,3.5],[-5,8,3.5],[-5,8,0],[5,8,0]])weg(s,x+a,y,z+b)
 }
 for(const y of [4,8]){
  hin(s,89,y,-80)
  weg(s,102.4,y,-80)
 }
 hin(s,3.2,-3.2,7)
 for(const [x,z] of [[26,7],[26,-9],[48,-9],[48,-19],[48,-9],[67,-9],[67,-33]])weg(s,x,-3.2,z)
 const teile=['treppe-84-0','bruecke-4','bruecke-8'].map(id=>werkhof.bruch.find(b=>b.damageId==='hof-fabrik-'+id))
 for(const b of teile){
  impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'grenade',staerke:3},emit)
  assert(s.damage[b.damageId]?.level)
  assert(!obstacle(s,b))
 }
 starten(s);s.hof.lauf=s.hof.plan.menge;hofSchritt(s,1/120,emit)
 const t=auspacken(laden(s))
 for(const u of [s,t]){
  genau(floorAt(84,-83.5,2,u),0)
  genau(floorAt(95.7,-80,8,u),0)
  for(const b of werkhof.solids)if(b.damageId===teile[0].damageId)assert(!obstacle(u,b))
 }
}
{
 const s=neu(),h=s.hof
 const [zug,kran]=h.mobil84
 assert(!clear(s,{x:-43,y:1,z:-75},{x:-43,y:1,z:-84}))
 for(let i=0;i<240;i++)verkehr84(s,.05,emit)
 assert(zug.x> -43&&kran.low>0)
 const x=zug.x
 Object.assign(s.p,{x:x+zug.w/2+.6,z:zug.z,y:0})
 for(let i=0;i<20;i++)verkehr84(s,.05,emit)
 genau(zug.x,x)
 const k=werkhof.bruch.find(b=>b.leitung84)
 h.wracks=[{art:'car',x:k.x,y:0,z:k.z-2,ab:0,impuls:null,naechster:7,bis:32}]
 h.zeit=3
 nachbrand(s,emit);nachbrand(s,emit)
 assert(s.damage[k.damageId]?.brand83)
 assert(h.wracks[1].geprueft84)
 assert(s.clouds.some(c=>c.rauch))
}
for(let seed=0;seed<35;seed++){
 let alt
 for(let block=0;block<12;block++){
  const orte=new Set()
  for(let i=1;i<=7;i++){
   const {typ}=aussenOrt({seed,welle:block*7+i})
   assert.notEqual(typ,alt);orte.add(typ);alt=typ
  }
  assert.equal(orte.size,7)
 }
}
console.log('8.4 · vier Bezirke, Kasse, Kartensicht, zwölf HQ-Stufen, Stege, UG, Verkehr, Kettenbrand und Speicherstände geprüft')
