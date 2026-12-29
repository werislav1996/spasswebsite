// Tatsächliche KI und Schadensauswertung, mit gesteuerten Treffern zur
// reproduzierbaren Lastmessung. Kein Ersatz für die Bedienprobe im Browser.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active,injure} from '../combat.js'
import {eyes,dist} from '../space.js'
import {werkhofStart,rest} from '../werkhof.js'
import {plan,typen} from '../werkhof-wellen.js'
import {wagenTreffer} from '../werkhof-fahrzeuge.js'

// --vergleich misst die ersten 30 Wellen unter derselben Verteidigung.
// Der erste gewertete Treffer kann frühestens nach 16 Sekunden fallen.
// Die Lücke misst die längste Pause zwischen zwei Infanterietreffern.
const vergleich=process.argv.includes('--vergleich'),hz=vergleich?30:120
const dt=1/hz,intervall=vergleich?6:23,still=()=>{}
const wellen=vergleich?Array.from({length:30},(_,i)=>i+1):[1,4,7,10,11,12,13,14,15,20,30]
for(const n of wellen){
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n)
 Object.assign(s.p,{x:28,y:4,z:-7,ground:true})
 let max=0,slots=0,flug=0,anzahl=0,schaden=0,ausserhalb=0
 let sprint=0
 let ersterTreffer=null,letzterTreffer=null,luecke=0
 const eintritte=[],fahrten=new Set(),start=performance.now()
 const emit=e=>{
  if(e.type==='werkhofEintritt')eintritte.push(e.id)
  assert(!['save','extraSave','swissSave','chapter','report'].includes(e.type))
 }
 for(;anzahl<hz*210&&h.phase!=='pause'&&s.mode==='play';anzahl++){
  step(s,{guide:anzahl===0},dt,emit)
  const aktiv=s.enemies.filter(e=>active(s,e)),wagen=h.wagen.filter(v=>v.hp)
  for(const e of aktiv)if(e.gang?.fuesse.some(f=>f.schwung?.sprint)){
   sprint++
   for(const f of e.gang.fuesse)assert(dist(f,e)<.82,JSON.stringify({n,t:s.t,id:e.id,typ:e.typ,delta:dist(f,e)}))
  }
  max=Math.max(max,aktiv.length+wagen.length);slots=Math.max(slots,s.enemies.length)
  flug=Math.max(flug,s.projectiles.length+h.ladungen.length)
  if(h.phase==='welle')assert(rest(s)>=aktiv.length+wagen.length)
  assert(max<=h.plan.limit&&h.rufe<=2&&slots<=h.plan.limit+5)
  // Ein simulierter Verteidiger deckt den Innenhof. Erst nach dem
  // Anmarsch feuern, damit Funkruf, Fahrzeughalt und Flanken aktiv werden.
  if(anzahl%intervall===0){
   const e=aktiv.find(e=>s.t-e.antritt>16&&Math.abs(e.x)<43.6&&e.z> -37.6&&dist(e,s.p)<55)
   if(e){
    ersterTreffer??=s.t
    if(letzterTreffer!==null)luecke=Math.max(luecke,s.t-letzterTreffer)
    letzterTreffer=s.t
    const b=eyes(e)
    injure(s,e,1200,b,'rocket',still,{environment:true,owner:'player',explosive:true,druck:600,source:{...b,y:b.y+1.3}})
   }
   const v=wagen[0]
   if(v&&Math.abs(v.x)<39&&v.z> -12){
    fahrten.add(v.typ)
    wagenTreffer(s,v.id,9000,'rocket',v,still,null,true)
    wagenTreffer(s,v.id,9000,'rocket',v,still,null,true)
   }
  }
  schaden=Math.max(schaden,100-s.p.hp)
  if(aktiv.some(e=>e.ersetzt))ausserhalb++
 }
 const ms=Math.round(performance.now()-start)
 const daten={n,sprint,sekunden:+s.t.toFixed(2),max,slots,flug,schaden,ms,ankunft:eintritte.length,nachschub:h.rufe,fahrten:[...fahrten]}
 if(vergleich){
  assert(ersterTreffer!==null)
  daten.ersterTreffer=+ersterTreffer.toFixed(2)
  daten.groessteLuecke=+luecke.toFixed(2)
 }
 console.log(JSON.stringify(daten))
 if(n===1)assert(sprint>0)
 assert.equal(h.phase,'pause',JSON.stringify({phase:h.phase,hp:h.hp,rest:rest(s),wagen:h.wagen.map(v=>[v.typ,v.x,v.z]),aktiv:s.enemies.filter(e=>active(s,e)).map(e=>[e.typ,e.x,e.z,e.etappe,e.fest])}))
 assert.equal(h.fertig,n);assert.equal(s.stats.kills,plan(h.seed,n).menge+h.rufe)
 assert(!s.flags.bossDead&&!ausserhalb&&eintritte.every(id=>typen.includes(id)))
}
