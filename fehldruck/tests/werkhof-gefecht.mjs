// Tatsächliche KI und Schadensauswertung, mit gesteuerten Treffern zur
// reproduzierbaren Lastmessung. Kein Ersatz für die Bedienprobe im Browser.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active,injure} from '../combat.js'
import {eyes,dist} from '../space.js'
import {werkhofStart,rest} from '../werkhof.js'
import {plan,typen,lage83} from '../werkhof-wellen.js'
import {wagenTreffer,kreuzung,wagenLimit} from '../werkhof-fahrzeuge.js'

// --vergleich misst die ersten 30 Wellen unter derselben Verteidigung.
// Bodenangreifer frühestens nach 16 s treffen. Luftlandetrupps ab 6 s.
// --lang prüft Wellen 50 und 100 separat bei 30 Hz.
// Die Lücke misst die längste Pause zwischen zwei Infanterietreffern.
// --bastion prüft die acht Sonderlagen bis zur Letzten Bastion.
// Einzelfall mit --bastion --welle=250 ausführen.
// --endsturm prüft Schachtangriff und spätes Zusammenspiel bis Welle 150.
const bastion=process.argv.includes('--bastion')
const endsturm=process.argv.includes('--endsturm')
const lang=bastion||endsturm||process.argv.includes('--lang')
const vergleich=process.argv.includes('--vergleich')||lang,hz=vergleich?30:120
const dt=1/hz,intervall=vergleich?6:23,still=()=>{}
const wellen=bastion?[160,170,175,180,190,200,225,250]:endsturm?[42,90,125,150]:lang?[50,100]:vergleich?Array.from({length:30},(_,i)=>i+1):[1,4,7,10,11,12,13,14,15,20,30]
const nur=process.argv.find(a=>a.startsWith('--welle='))
const auswahl=nur?[Number(nur.slice(8))]:wellen
assert(auswahl.every(n=>wellen.includes(n)),'Welle gehört nicht zu dieser Testreihe')
for(const n of auswahl){
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=n;const p=h.plan=plan(h.seed,n)
 Object.assign(s.p,{x:28,y:4,z:-7,ground:true})
 let max=0,slots=0,flug=0,anzahl=0,schaden=0,ausserhalb=0
 let sprint=0
 let ersterTreffer=null,letzterTreffer=null,luecke=0
 const eintritte=[],fahrten=new Set(),start=performance.now()
 const emit=e=>{
  if(e.type==='werkhofEintritt')eintritte.push(e.id)
  assert(!['save','extraSave','swissSave','chapter','report'].includes(e.type))
 }
 // Die 320 × 260 m grosse Karte verlängert bei gleichbleibender
 // Besetzungsgrenze besonders die späteren Nachschubfolgen.
 const zeitlimit=210+n*(bastion?4:lang?3:2)
 for(;anzahl<hz*zeitlimit&&h.phase!=='pause'&&s.mode==='play';anzahl++){
  step(s,{guide:anzahl===0},dt,emit)
  const aktiv=s.enemies.filter(e=>active(s,e)),wagen=h.wagen.filter(v=>v.hp)
  for(const e of aktiv)if(e.gang?.fuesse.some(f=>f.schwung?.sprint)){
   sprint++
   for(const f of e.gang.fuesse)assert(dist(f,e)<.82,JSON.stringify({n,t:s.t,id:e.id,typ:e.typ,delta:dist(f,e)}))
  }
  max=Math.max(max,aktiv.length+wagen.length);slots=Math.max(slots,s.enemies.length)
  flug=Math.max(flug,s.projectiles.length+h.ladungen.length)
  if(h.phase==='welle')assert(rest(s)>=aktiv.length+wagen.length)
  assert(max<=p.limit&&h.rufe<=(lage83(p,'Luftbrücke')?4:2)&&slots<=p.limit+5)
  assert(wagen.length<=wagenLimit(n))
  for(let i=0;i<wagen.length;i++)for(let j=0;j<i;j++)assert(!kreuzung(wagen[i].box,wagen[j].box,0))
  // Ein simulierter Verteidiger deckt den Innenhof. Erst nach dem
  // Anmarsch feuern, damit Funkruf, Fahrzeughalt und Flanken aktiv werden.
  if(anzahl%intervall===0){
   const e=aktiv.find(e=>s.t-e.antritt>(['abseiler','fallschirm'].includes(e.typ)?6:16)&&Math.abs(e.x)<43.6&&e.z> -37.6&&dist(e,s.p)<55)
   if(e){
    ersterTreffer??=s.t
    if(letzterTreffer!==null)luecke=Math.max(luecke,s.t-letzterTreffer)
    letzterTreffer=s.t
    const b=eyes(e)
    injure(s,e,1200,b,'rocket',still,{environment:true,owner:'player',explosive:true,druck:600,source:{...b,y:b.y+1.3}})
   }
   for(const v of wagen)if(Math.abs(v.x)<39&&v.z> -12){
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
