// Speichertrennung, optionaler Ausflug, Sicht in mehreren Höhen und
// begrenzte Luft-Effekte über einen langen Einsatz.
import assert from 'node:assert/strict'
import {blastDamage} from '../environment.js'
import {nachbrand} from '../werkhof-brand82.js'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,hofSchritt,starten} from '../werkhof.js'
import {spielplatz,fortsetzen,sichern,platzWaehlen,auspacken} from '../werkhof-stand.js'
import {aussenOrt,aussenZiel,inReichweite} from '../werkhof-aussen83.js'
import {etagenlage,kurzbericht} from '../werkhof-lage83.js'
import {wetterlage} from '../werkhof-wetter82.js'
import {bauen} from '../werkhof-basis82.js'
import {spur83,flugspur83} from '../werkhof-effekte83.js'
import {orbit} from '../werkhof-luftbahn.js'
import {clear,stand,move} from '../space.js'

const mem=new Map()
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const neu=n=>werkhofStart(newGame(),n),still=()=>{}
{
 const s=neu(7),h=s.hof
 Object.assign(s.p,{x:80,y:0,z:72,ground:true})
 assert.equal(focus(s)?.key,'kran83')
 assert(!stand(s,82.35,0,74))
 step(s,{use:true},1/60,still)
 for(let i=0;i<170;i++)step(s,{},1/60,still)
 assert.equal(h.last83.x,87.65)
 assert(stand(s,82.35,0,74))
 assert(!stand(s,87.65,0,74))
 h.wracks=Array.from({length:7},(_,i)=>({x:5,z:-45+i*5,y:0,art:'car',ab:h.zeit-10,bis:h.zeit+10}))
 nachbrand(s,still)
 assert.equal(h.blech83.length,6)
 assert(!clear(s,{x:5,y:.65,z:-12},{x:5,y:.65,z:-19}))
 assert(clear(s,{x:5,y:1.5,z:-12},{x:5,y:1.5,z:-19}))
 blastDamage(s,{x:-25,y:1,z:-4},still,4,3)
 nachbrand(s,still)
 assert(s.damage['hof-kiste--25_-6']?.brand83)
 assert(s.clouds.some(c=>c.rauch))
 starten(s);h.lauf=h.plan.menge
 hofSchritt(s,1/120,still)
 assert.equal(sichern(s),'gespeichert')
 const j=fortsetzen(1)
 assert.equal(j.hof.last83.x,87.65)
 assert.equal(j.hof.blech83.length,6)
 assert.equal(j.hof.abschluss.schaden,0)
 assert(!j.clouds.some(c=>c.rauch))
 nachbrand(j,still)
 assert(!j.hof.wracks?.length)
}
const alle=new Set()
for(let seed=0;seed<7;seed++){
 const s=neu(seed),h=s.hof
 assert.equal(aussenZiel(h),null)
 h.aussen83=true
 const q=aussenOrt(h)
 alle.add(q.typ)
 assert(stand(s,q.x,q.y,q.z),q.ort)
 Object.assign(s.p,{x:q.x,y:q.y,z:q.z,ground:true})
 h.hp=850;s.w.grenades=0
 assert(inReichweite(s,q))
 const tick=use=>step(s,{use},1/60,still)
 tick(true)
 assert(h.bergung83)
 // Im Kanal längs aus dem Bereich treten, im Wagen quer zur Rampe.
 const achse=q.y<0?'z':'x'
 s.p[achse]+=3
 tick(false);assert(!h.bergung83)
 s.p[achse]=q[achse]
 for(let i=0;i<120;i++)tick(i===0)
 assert.equal(h.geld,1000+q.bonus,q.name)
 assert.equal(h.auftraege83,1)
 assert.equal(aussenZiel(h),null)
 if(q.typ==='depot')assert.equal(s.w.grenades,2)
 if(q.typ==='rettung')assert.equal(h.hp,930)
 if(q.typ==='strom'){
  h.plan.spezial='Blackout'
  assert(!wetterlage(h).ausfall)
 }
 if(q.typ==='reserve')assert(Object.values(h.versorgung.posten).every(t=>t.mine))
 if(q.typ==='waffe')assert(h.fund)
 if(q.typ==='posten')assert(h.signal83>h.zeit)
 tick(true);assert(!h.bergung83)
}
assert.equal(alle.size,7)
for(const nr of [1,2,3]){
 const s=neu(nr+40),h=s.hof
 assert(platzWaehlen(nr));assert.equal(spielplatz(),nr)
 h.platz83=nr;h.maxHp=h.hp=[0,1300,2200,3000][nr]
 h.aussen83=h.monitor83=h.wieder83=true
 starten(s);h.lauf=h.plan.menge
 hofSchritt(s,1/120,still);s.mode='paused'
 assert(bauen(s,'stahl',{x:0,z:-8,y:0}))
 assert.equal(sichern(s),'gespeichert')
 const j=fortsetzen(nr)
 assert.equal(j.hof.seed,nr+40)
 assert.equal(j.hof.welle,2)
 assert(j.hof.aussen83&&j.hof.monitor83&&j.hof.wieder83)
 assert.equal(j.hof.deckung83.length,1)
 assert.deepEqual(j.hof.beginn,h.beginn)
 assert.equal(j.hof.konto.ausgaben-j.hof.beginn.ausgaben,250)
 assert(!clear(j,{x:0,y:1,z:-6},{x:0,y:1,z:-10}))
 Object.assign(j.p,{x:0,y:0,z:-6,ground:true})
 move(j,j.p,0,-5,.32,true)
 assert(j.p.z> -8)
}
assert(!platzWaehlen(0));assert(!fortsetzen(4))
assert.equal(fortsetzen().hof.seed,43)
assert.equal(fortsetzen(1).hof.seed,41)
assert.equal(fortsetzen(2).hof.seed,42)
const alt=JSON.parse(mem.get('nassfutter.fehldruck.werkhof.stand.v1'))
alt.hof.beginn.ausgaben=999999
assert.equal(auspacken(JSON.stringify(alt)),null)
delete alt.hof.beginn
delete alt.hof.abschluss
delete alt.hof.baujahr83
delete alt.hof.versorgung.bauten
assert(auspacken(JSON.stringify(alt)))
alt.hof.auftraege83=9
assert.equal(auspacken(JSON.stringify(alt)),null)
{
 const s=neu(17),h=s.hof
 const l=etagenlage([{x:-6,z:9,y:8.26,haus:{aufgang:'Osttreppe'}},{x:0,y:12.26,z:7},
  {x:1,z:7,y:0},{x:1,z:7,y:4.26},{x:20,z:7,y:4.26},{x:1,z:7,y:12.26,hang83:true}])
 assert.deepEqual(l.n,[1,1,1,1])
 assert.equal(l.alarm,3)
 assert.match(kurzbericht(h,l),/Osttreppe/)
 const q={predator:true,pos:{x:0,y:2,z:3}}
 for(let k=0;k<1200;k++){
  h.zeit+=.075
  spur83(h,q,{at:{x:2,y:0,z:3},body:{floor:true}})
  flugspur83(h,q)
 }
 assert.equal(h.einschlaege83.length,36)
 assert.equal(h.schweif83.length,65)
 assert(h.einschlaege83.every(p=>p.boden))
 for(const hp of [1000,3000]){
  h.maxHp=hp
  for(let t=0;t<300;t+=.5)assert(clear(s,orbit(t),{x:0,z:-21,y:0}),'Orbit '+t)
 }
 h.plan.zweite='Nebelwand';assert.equal(wetterlage(h).himmel,'Nebelwand')
}
console.log('8.3 · Kran, Trümmer, Rauch, 7 Aussenaufträge, 3 Speicherplätze, Altstand, Barriere, Etagenalarm, 600 Orbitpositionen je Ausbaustand und Effektgrenzen bestanden')
