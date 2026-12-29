// Sicht, Kollision und dynamische Trümmer in Spielerkoordinaten.
import assert from 'node:assert/strict'
import {newGame,locomotion} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {werkhof,punkt,hqHoehe as y} from '../werkhof-plan.js'
import {pollerHalt,uebergaenge83} from '../werkhof-bruecken83.js'
import {posten} from '../werkhof-schutz.js'
import {stufen83} from '../werkhof-basis82.js'
import {stand,clear,eyes,move,dist,wall,obstacle} from '../space.js'
import {floorAt} from '../layout.js'
import {impact,blastDamage} from '../environment.js'
import {sichern,auspacken} from '../werkhof-stand.js'

const neu=()=>werkhofStart(newGame(),31),s=neu(),still=()=>{}
// Die gleiche Augenhöhe wie im ersten Spielbild, an jeweils einer halben
// Meterbreite gemessen. Selbst vor den überdeckten Türen ein Ziel finden.
const rand=[]
for(let x=-12.25;x<=12.25;x+=.5)for(let z=-3.25;z<=17.25;z+=.5){
 if(Math.abs(x)!==12.25&&Math.abs(z-7)!==10.25)continue
 assert(stand(s,x,y,z,.33))
 assert(Math.abs(floorAt(x,z,y,s)-y)<1e-8)
 rand.push(eyes({x,y,z,eye:s.p.eye}))
}
assert.equal(rand.length,180)
const schutz=werkhof.solids.filter(b=>b.abAusbau)
for(const {hp} of stufen83){
 s.hof.maxHp=hp
 for(const {x,z} of rand)assert(stand(s,x,y,z,.33),hp+' · Wehrgang ' + [x,z])
 // Die Bunkerschotten sind anfangs offen. Die Gegenprobe mit
 // verriegelten Türen läuft für alle vier in werkhof-zentrale87.
 for(const b of schutz)assert.equal(!!obstacle(s,b),hp>=b.abAusbau&&!b.tor84,b.art+' · '+hp)
 const anzahl=[]
 for(const t of Object.values(posten))for(const d of [1,2.6]){
  const q={x:t.x+d*t.dx,y:1.56,z:t.z+d*t.dz}
  assert(stand(s,q.x,0,q.z))
  const sicht=rand.filter(k=>clear(s,k,q))
  assert(sicht.length>=2,JSON.stringify({hp,q,sicht}))
  anzahl.push(sicht.length)
 }
 console.log(hp,'HQ · freie Sichtlinien vor Nord, West, Ost in 1 und 2,6 m Entfernung',anzahl)
}
// Der obere Schutz am Pult folgt dem Kauf der Panzerung.
const von=punkt([10,3.6,y+1.42]),bis=punkt([7.35,3.6,y+1.42])
s.hof.maxHp=1700;assert(clear(s,von,bis));s.hof.maxHp=2200;assert(!clear(s,von,bis))
function laufen(weg){
 for(const liste of [weg,weg.slice().reverse()]){
  const p=punkt(liste[0])
  for(const q of liste.slice(1).map(punkt)){
   assert(stand(s,q.x,q.y,q.z,.46),JSON.stringify(q))
   const n=Math.ceil(dist(p,q)*10),dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
   for(let j=0;j<n;j++)move(s,p,dx,dz,.46)
   assert(dist(p,q)<.001&&Math.abs(p.y-q.y)<.001,JSON.stringify({p,q}))
  }
 }
}
// Laufgänge und Nebenaufträge.
laufen([[-12,-3,y],[12,-3,y],[12,17,y],[-12,17,y],[-12,-3,y]])
laufen([[24,-19],[35,-19,-3.2],[67,-19,-3.2],[67,-16,-3.2],[67,12]])
laufen([[-110,-37],[-104,-37,-1.25],[-99,-37],[-87,-37]])
laufen([[48,-85],[48,-80],[48,-75]])
laufen([[27,-80],[48,-80,4.5],[68,-80]])
laufen([[98,-65],[98,-58],[99,-56],[98,-56],[98,-50]])
laufen([[-7,78],[18,78,4],[39,78]])
laufen([[17,70],[17,78],[18,78],[17,78],[17,85]])
for(const [x,z,t] of [[30,-72,5],[-106,-30,2.85],[-94,-30,2.85]]){
 laufen([[x-t,z-3],[x-t,z],[x+t,z],[x+t,z+3]])
}
const teile=werkhof.bruch.filter(b=>b.neu83)
assert.equal(new Set(teile.map(b=>b.damageId)).size,teile.length)
for(const b of teile){
 const q=neu(),{x,y,z,art}=b
 const oben=art!=='schott',seite=art==='trennsteg'?1:-1
 const a=oben?{x,y:y+seite*.45,z}:{x,y,z:z-.45},v=oben?{x:0,y:-seite,z:0}:{x:0,y:0,z:1}
 const hit=wall(q,a,v,.9)
 assert.equal(hit.body?.damageId,b.damageId,b.damageId+' '+hit.body?.art)
 impact(q,hit,{id:'pistol',damage:15},still)
 assert.equal(q.damage[b.damageId]?.verschleiss,15)
 blastDamage(q,a,still,1,3)
 assert(q.damage[b.damageId]?.level,b.damageId)
 assert(!obstacle(q,b));assert(obstacle(neu(),b))
}
// Die Stahlplatte zwischen beiden Güterwagen darf nach der Zerstörung
// auch im geladenen Spiel keinen unsichtbaren Halt mehr bieten.
const t=neu(),a=punkt([-86.5,-72,3.68])
Object.assign(t.p,a)
assert(Math.abs(floorAt(a.x,a.z,a.y,t)-a.y)<1e-8)
blastDamage(t,{...a,y:a.y+.35},still,3,3)
assert.equal(floorAt(a.x,a.z,a.y,t),0)
for(let i=0;i<150;i++)locomotion(t,{},1/120,still)
assert(t.p.ground&&t.p.y===0)
let json
globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
assert(starten(t));t.hof.lauf=t.hof.plan.menge;hofSchritt(t,1/60,still)
assert.equal(sichern(t),'gespeichert')
const fort=auspacken(json)
assert(fort)
assert.equal(floorAt(a.x,a.z,a.y,fort),0)
assert(Math.abs(floorAt(a.x,a.z,a.y,neu())-a.y)<1e-8)
// Echte Wege von aussen. Der Posten hält die erste Gruppe kurz fest und
// wird schliesslich überwunden. Danach kann der Funkkern erreicht werden.
for(const {ort} of uebergaenge83){
 const g=neu(),h=g.hof,dt=1/30
 h.maxHp=h.hp=ort==='West'||ort==='Ost'?3000:2200
 const pionier=ort==='Nord'||ort==='Ost',halt=h.maxHp===3000?96:60
 assert.equal(pollerHalt(h,ort),halt)
 assert(starten(g))
 h.nach.push({id:pionier?'pionier':'watch',front:ort,weg:0,platz:2,sabotage:true,steg:true,ab:0})
 hofSchritt(g,dt,still)
 const e=g.enemies[0],events=[]
 let zeit=0
 for(let j=0;j<110/dt&&h.hp===h.maxHp;j++){
  g.t+=dt;h.zeit+=dt
  const alt=pollerHalt(h,ort),vor={...e}
  hofAuftrag(g,e,dt,a=>events.push(a))
  if(pollerHalt(h,ort)===alt)continue
  assert.equal(dist(e,vor),0);assert.equal(e.walk,0)
  zeit+=dt
 }
 assert.equal(pollerHalt(h,ort),0,ort)
 assert(Math.abs(zeit-halt/(pionier?72:24))<dt,ort)
 assert(events.some(a=>a.type==='impact'&&a.mat==='metal'),ort)
 assert(h.hp<h.maxHp,ort+' Zugang bleibt passierbar')
 h.lauf=h.plan.menge;e.hp=0;hofSchritt(g,dt,still)
 assert.equal(h.phase,'pause')
 assert.equal(pollerHalt(h,ort),halt)
 assert.equal(sichern(g),'gespeichert')
 const u=auspacken(json)
 assert.equal(pollerHalt(u.hof,ort),halt)
}
console.log('Festung 8.3 ·',rand.length,'Sichtpunkte,',stufen83.length,'Stufen,',teile.length,'zerstörbare Bauteile, 4 Bezirke, Stegabsturz und Pausenstand bestanden')
