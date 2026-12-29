// Vom regulären Fokus und Eingabetakt über die Kollisionsgeometrie bis
// zum nachgeladenen Pausenstand. Die Gegner nehmen ihre echten Laufwege.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {werkhof,hqHoehe} from '../werkhof-plan.js'
import {schutzdeck84,sperren84} from '../werkhof-hqbau84.js'
import {hqSchritt84,hqRettung84,hqBedienen84,hqSperre84,gueltigHQ84} from '../werkhof-zitadelle84.js'
import {stand,wall,clear,move,obstacle} from '../space.js'
import {floorAt} from '../layout.js'
import {impact} from '../environment.js'
import {current} from '../weapons.js'
import {reserveOf} from '../munition.js'
import {sichern,auspacken} from '../werkhof-stand.js'
const neu=(hp=7500)=>{
 const s=werkhofStart(newGame(),45)
 s.hof.hp=s.hof.maxHp=hp
 return s
}
const still=()=>{},ereignisse=[],emit=e=>ereignisse.push(e)
const exakt=(a,b)=>assert(Math.abs(a-b)<.0001,a+' ≠ '+b)
const hin=(s,x,y,z)=>{
 assert(stand(s,x,y,z),'Zugang gesperrt '+[x,y,z])
 exakt(floorAt(x,z,y,s),y)
 Object.assign(s.p,{x,y,z,ground:true})
}
const s=neu()
function fahren(art,ziel){
 assert.equal(focus(s)?.key,'hq84-'+art)
 step(s,{use:true},1/30,emit)
 assert.equal(s.hof.fahrt84?.art,art)
 for(let i=0;i<155&&s.hof.fahrt84;i++)step(s,{up:true},1/30,emit)
 assert(!s.hof.fahrt84)
 step(s,{},1/30,emit)
 exakt(s.p.y,ziel)
 assert(s.p.ground)
}
hin(s,-2.7,0,15)
fahren('lift',-3.2)
fahren('lift',0)
fahren('lift',hqHoehe)
hin(s,4.65,hqHoehe,12)
fahren('deck',schutzdeck84)
fahren('deck',hqHoehe)
hin(s,2.7,hqHoehe,15)
fahren('leiter',0)
fahren('leiter',hqHoehe)
assert.equal(floorAt(0,12,schutzdeck84,neu(4000)).toFixed(2),hqHoehe.toFixed(2))
for(const [x,z] of [[-2.7,7],[3.2,7],[12,7]]){
 if(x===-2.7)hin(s,x,-3.2,14.75)
 move(s,s.p,x-s.p.x,z-s.p.z)
 exakt(s.p.x,x);exakt(s.p.y,-3.2);exakt(s.p.z,z)
}
hin(s,2.8,-3.2,2.36)
const w=current(s.w)
w.reserve=0
const menge=reserveOf(w)
assert(hqBedienen84(s,{use:true},emit))
const mehr=reserveOf(w)
assert(mehr>menge)
assert(hqBedienen84(s,{use:true},emit))
assert.equal(reserveOf(w),mehr)
const relais=werkhof.bruch.filter(b=>b.anlage84&&!b.abAusbau)
assert.equal(relais.length,3)
function trenne(q,b){
 const dir=Math.sign(b.x)
 const hit=wall(q,{x:b.x-dir,y:b.y,z:b.z},{x:dir,y:0,z:0},1.5)
 assert.equal(hit.body?.damageId,b.damageId)
 impact(q,hit,{id:'rocket',damage:1000},emit)
 hqSchritt84(q,.02,emit)
 assert(q.damage[b.damageId]?.level)
 assert(!obstacle(q,b))
}
for(const b of relais){
 const q=neu(),h=q.hof
 trenne(q,b)
 const feld=b.anlage84==='funk'?'radarDefekt84':'netzDefekt84'
 assert(h[feld])
 hin(q,b.x-Math.sign(b.x),b.y<0?-3.2:b.y<6?4.26:8.26,b.z)
 assert.equal(focus(q)?.key,'hq84-relais')
 assert(hqBedienen84(q,{use:true},emit))
 assert(!h[feld])
 assert(obstacle(q,b))
 assert.equal(h.geld,910)
}
{
 const q=neu(),h=q.hof
 for(const b of relais)trenne(q,b)
 hin(q,5.6,-3.2,12.88)
 assert.equal(focus(q)?.key,'hq84-werkstatt')
 assert(hqBedienen84(q,{use:true},emit))
 assert(!h.netzDefekt84&&!h.radarDefekt84)
 assert.equal(h.geld,865)
}
for(const [x,y,z,art] of [[6.25,4.26,10.59,'strom'],[-6.25,8.26,7,'funk']]){
 const q=neu(),e={x,y,z,hp:100,eye:1.67,haus:true,typ:'techniker'}
 for(let i=0;i<36;i++){
  q.t+=.05
  hqSperre84(q,e,.05,emit)
  hqSchritt84(q,.05,emit)
 }
 assert(q.damage['hof-relais-'+art]?.level)
 assert(e.anschluss84)
}
const tor=neu(4000),h=tor.hof
hin(tor,0,0,1)
hqBedienen84(tor,{use:true},emit)
assert(!h.quartier84.tore.nord)
hin(tor,0,0,-.1)
const schuss=()=>clear(tor,{x:0,y:1.1,z:-1},{x:0,y:1.1,z:2})
assert(schuss())
hqBedienen84(tor,{use:true},emit)
assert.equal(h.quartier84.tore.nord,168)
assert(!schuss())
assert(!stand(tor,0,0,1))
assert(werkhof.solids.filter(b=>b.art==='laden84'&&obstacle(tor,b)).length>=2)
const pionier={x:0,y:0,z:-.22,hp:100,typ:'pionier'}
hqSperre84(tor,pionier,1,emit)
hqBedienen84(tor,{use:true},emit)
assert(schuss())
hqBedienen84(tor,{use:true},emit)
assert.equal(h.quartier84.tore.nord,72)
hqSperre84(tor,pionier,1,emit)
assert.equal(h.quartier84.tore.nord,-1)
assert(schuss())
hqBedienen84(tor,{use:true},emit)
assert.equal(h.geld,880)
assert(gueltigHQ84(h))
assert(!gueltigHQ84({...h,quartier84:{tore:{nord:240}}}))
for(const front of ['Nord','Ost']){
 const q=neu(4000),h=q.hof,dt=1/15
 h.quartier84={tore:Object.fromEntries(sperren84.map(t=>[t.id,t.treppe?96:168]))}
 assert(starten(q))
 h.nach.push({id:'watch',front,weg:0,platz:2,sabotage:true,ab:0})
 hofSchritt(q,dt,still)
 const e=q.enemies[0]
 for(let j=0;j<110/dt&&h.hp===h.maxHp;j++){
  q.t+=dt;h.zeit+=dt;hofAuftrag(q,e,dt,emit)
 }
 assert.equal(h.quartier84.tore[front.toLowerCase()],-1)
 assert(Object.values(h.quartier84.tore).filter(v=>v<0).length>=4)
 assert(h.hp<h.maxHp)
}
{
 const q=neu(),h=q.hof
 assert(starten(q))
 q.enemies.push({x:0,y:0,z:-11,hp:100,eye:1.53})
 hqSchritt84(q,.1,emit)
 assert(h.drohne84)
 h.zeit=q.t=3.3;hqSchritt84(q,.1,emit)
 assert(q.enemies[0].stun>q.t)
 assert(q.enemies[0].markiert83>h.zeit)
 h.hp=0;q.enemies[0].z=3
 hqRettung84(q,emit)
 assert.equal(h.hp,900);assert(h.quartier84.reserve)
 assert(q.enemies[0].stun>q.t+3)
 h.hp=0;hqRettung84(q,emit)
 assert.equal(h.hp,0)
 h.hp=900;h.geld=2000
 hin(q,0,8.26,7)
 hqBedienen84(q,{use:true},emit)
 assert(h.quartier84.reserve)
 h.phase='pause'
 hqBedienen84(q,{use:true},emit)
 assert(!h.quartier84.reserve)
 assert.equal(h.geld,600)
}
{
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 const q=neu(),h=q.hof
 assert(starten(q))
 trenne(q,relais[2])
 h.quartier84={tore:{nord:37,ost:-1},magazin:1,reserve:true}
 h.lauf=h.plan.menge;hofSchritt(q,1/60,still)
 assert.equal(sichern(q),'gespeichert')
 const geladen=auspacken(json)
 assert(geladen)
 assert.deepEqual(geladen.hof.quartier84,h.quartier84)
 assert(geladen.damage[relais[2].damageId]?.level)
 assert(geladen.hof.radarDefekt84)
 assert(!stand(geladen,0,0,1))
}
for(const name of ['hofTor84','hofLift84','hofLeiter84','hofSchwarm84','hofReserve84','hofReparatur84','hofBruch84'])
 assert(ereignisse.some(e=>e.type==='sound'&&e.name===name),name)
console.log('Zitadelle 8.4 · Lift, Leiter, Keller, Nachschub, Leitungen, Durchbrüche, Drohne, Reservekern und Pausenstand bestanden')
