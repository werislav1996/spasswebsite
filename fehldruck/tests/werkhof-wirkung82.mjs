// Werkhof 8.2 · Simulation, Material, Folgezündung und alter Pausenstand.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofEingabe,hofSchritt} from '../werkhof.js'
import {startLuft} from '../werkhof-luft.js'
import {bordDaten} from '../swiss-bord.js'
import {ladezeit} from '../swiss-adlerauge-drohnen.js'
import {werkhof,hqHoehe} from '../werkhof-plan.js'
import {plan} from '../werkhof-wellen.js'
import {wetterlage} from '../werkhof-wetter82.js'
import {fahrzeug,wagenTreffer} from '../werkhof-fahrzeuge.js'
import {nachbrand,wrackLimit} from '../werkhof-brand82.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {wall,stand} from '../space.js'
import {impact,blastDamage} from '../environment.js'

const neu=()=>werkhofStart(newGame(),31),still=()=>{}
const meldungen=[]
for(const fps of [15,30,60,120,144]){
 const s=neu(),h=s.hof
 s.p.x=5.55
 assert(startLuft(s,'ac'))
 const tick=i=>hofEingabe(s,i,1/fps,still)
 for(let j=0;j<fps&&!s.stats.shots;j++)tick({fire:true})
 assert.equal(s.stats.shots,1)
 for(let j=0;j<fps;j++)tick({fire:true})
 assert.equal(s.stats.shots-1,33)
 meldungen.push(fps+' Hz')
}
for(const [art,wechsel,kraft,radius,kaliber] of [
 ['ac',0,96,3.6,'minigun'],['ac',1,225,10.5,'spreng'],
 ['ac',2,1050,25,'schwer'],['predator',0,900,19,'predator']
]){
 const s=neu(),h=s.hof,events=[]
 s.p.x=5.35
 assert(startLuft(s,art))
 const tick=i=>hofEingabe(s,i,1/120,e=>events.push(e))
 for(let j=0;j<wechsel;j++)tick({alt:true})
 for(let j=0;j<20&&!h.ladungen.length;j++)tick({fire:true,pressed:!j})
 assert.equal(h.ladungen[0].kraft,kraft)
 assert.equal(h.ladungen[0].radius,radius)
 if(art==='predator')assert.equal(h.luft.schuss-h.ladungen[0].ab,2)
 for(let j=0;j<680&&h.ladungen.length;j++)tick({})
 assert(events.some(e=>e.kaliber===kaliber&&e.type==='boom'))
 assert(events.some(e=>e.name==='explode'&&e.detail.kaliber===kaliber))
 if(wechsel||art==='predator')assert.equal(h.wellenbild[0].radius,radius)
}
assert.equal(ladezeit,10)
assert.deepEqual(bordDaten.minigun,['gatling',.045,840,48,2.6])
assert.deepEqual(bordDaten.spreng,['gl',.18,560,165,5.6])
assert.deepEqual(bordDaten.schwer,['rocket',4,390,820,15])
{
 const s=neu(),h=s.hof,events=[],emit=e=>events.push(e)
 const teile=werkhof.bruch.filter(b=>b.hofBruch&&!b.neu83&&!b.neu84)
 assert.deepEqual([...new Set(teile.map(b=>b.art))].sort(),['mast','sperre','trafo'])
 for(const b of teile){
  assert(!stand(s,b.x,0,b.z),b.damageId+' '+JSON.stringify(s.damage[b.damageId]))
  const src={x:b.x,z:b.z-b.d/2-.5,y:.75},hit=wall(s,src,{x:0,y:0,z:1},1)
  assert.equal(hit.body,b,b.damageId)
  impact(s,hit,{id:'pistol',damage:40},emit)
  assert.equal(s.damage[b.damageId]?.verschleiss,40)
  blastDamage(s,src,emit,1.35,3)
  assert(s.damage[b.damageId].level,b.damageId)
  assert(stand(s,b.x,0,b.z),b.damageId)
 }
 nachbrand(s,emit)
 assert.equal(h.wracks.length,2)
 const v=fahrzeug('car',0)
 Object.assign(v,{x:1,z:-11})
 h.wagen.push(v)
 wagenTreffer(s,v.id,400,'rocket',v,emit,null,true,'ac_schwer')
 for(let j=0;j<5;j++)nachbrand(s,emit)
 assert.equal(h.wracks.length,3)
 assert.equal(s.stats.kills,1)
 h.wagen=[]
 h.zeit=2
 for(let j=0;j<5;j++)nachbrand(s,emit)
 assert.equal(events.filter(e=>e.id==='nachbrand').length,3)
 assert.equal(s.stats.kills,1)
 for(let j=1;j<20;j++){
  const v=fahrzeug('bus',j)
  h.wagen=[v]
  wagenTreffer(s,v.id,900,'rocket',v,still)
  nachbrand(s,still)
 }
 assert.equal(h.wracks.length,wrackLimit)
 h.zeit=35
 nachbrand(s,emit)
 assert.equal(h.wracks.length,0)
 h.wagen=[]
 assert(starten(s));h.lauf=h.plan.menge;hofSchritt(s,.01,emit)
 h.schwarz=true;h.radiusAus=true
 let text
 globalThis.localStorage={setItem(k,v){text=v}}
 assert.equal(sichern(s),'gespeichert')
 const q=auspacken(text)
 assert(q.hof.schwarz&&q.hof.radiusAus)
 assert.equal(q.p.y,hqHoehe)
 assert.deepEqual(wetterlage(q.hof),wetterlage(h))
 nachbrand(q,emit);assert(!q.hof.wracks?.length)
 for(const b of teile)assert(q.damage[b.damageId].level)
 const alt=JSON.parse(text)
 alt.hof.schwarz=1
 assert(!auspacken(JSON.stringify(alt)))
 delete alt.hof.schwarz;delete alt.hof.radiusAus
 assert(auspacken(JSON.stringify(alt)))
}
{
 const h=neu().hof
 assert.equal(wetterlage(h).nacht,0)
 h.zeit=360;assert.equal(wetterlage(h).nacht,1)
 h.zeit=960;assert.equal(wetterlage(h).zeit,'15:00')
 const arten=new Set()
 for(h.welle=1;h.welle<=30;h.welle++){
  h.plan=plan(h.seed,h.welle)
  const l=wetterlage(h)
  if(h.welle===8)assert(l.ausfall&&l.nacht===1)
  if(h.welle===16)assert(l.regen===1&&l.donner>=0)
  arten.add(l.himmel)
 }
 assert.deepEqual(arten,new Set(['Klar','Wolken','Regen','Dunst','Schnee','Gewitter','Nebelwand']))
}
console.log('OK · vier Luftwaffen, Minigun +50 % ('+meldungen.join(', ')+'), Bauteile, Brand, Nachladen und Wetter')
