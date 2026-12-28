// Ohne Argumente alle neun Fahrten. Einzelprobe z. B. mit
// node tests/thun-stahlgewitter.mjs ostring hard
// Ausschliesslich Eingaben an step(), vom Uferweg bis zum Missionsbericht.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-auftrag.js'
import {dist} from '../space.js'
import {lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'

const spuren={
 unterfuehrung:['Unterführung','querstand','hofreserve','allee'],
 waschplatz:['Waschplatz','waschhof','hofreserve','allee'],
 ostring:['Ostring','container','bruecke','lieferung']
}
const stufen=['easy','normal','hard']
const [weg,stufe]=process.argv.slice(2)
if(weg)assert(Object.hasOwn(spuren,weg))
if(stufe)assert(stufen.includes(stufe))
for(const name of weg?[weg]:Object.keys(spuren))for(const difficulty of stufe?[stufe]:stufen){
 const s=newGame(false,'swiss11'),m=karte(s.op),v=s.sw.ride.flotte[0]
 s.difficulty=difficulty
 const [punkt,...ziele]=spuren[name],ladungen={rocket:0,lmg:0},orte=new Set(),funk=new Set()
 let lenkung=0,feuer=0,bremsen=false,aussteigen=false,check=0,anflug=false
 const lauf=spielen(s,+(name==='ostring'),(e,g)=>{
  if(e.type==='swissSave'){
   assert(lesen(JSON.stringify(g)),'Kontrollpunkt '+g.sw.phase)
   check++
  }
  if(e.type==='shot'&&e.bord)ladungen[e.id]++
  if(e.type==='sound'&&e.name==='raketenstart')feuer++
  if(e.type==='hint'&&e.text.startsWith('Funk · '))funk.add(e.text)
 },{
  waschplatz:name==='waschplatz',gemischt:true,
  vorTakt(g,i){
   if(v.state!=='fahrt')return
   // Ein- und Ausschalten während der Fahrt, ohne Eingriff in die Schusswahl.
   if(++lenkung===90||lenkung===360)i.reload=true
   if(lenkung===130||lenkung===400)assert.equal(v.waerme,lenkung===130)
   if(lenkung%12===0)for(const [ort] of Object.values(spuren))if(dist(v,m.nodes[ort])<18)orte.add(ort)
   if(!anflug&&g.sw.werk.flug.length){
    const kopie=lesen(JSON.stringify(g))
    assert(kopie,'Laden mit anfliegender Rakete')
    assert.deepEqual(kopie.sw.werk,g.sw.werk)
    anflug=true
   }
   if(!g.sw.passed.tank)return
   const text=aufgabe(g)[0]
   if(Math.abs(v.speed)>1.1)bremsen||=text.includes('Bremsen')
   if(i.use)aussteigen=text.startsWith('Aussteigen')
  }
 })
 assert(s.sw.done&&s.sw.evidence&&!s.sw.seat&&s.sw.passed.tank&&v.hp>0)
 assert.equal(s.mode,'report')
 assert.deepEqual([...orte],[punkt])
 assert(check&&anflug&&feuer>=2&&funk.size>=3&&bremsen&&aussteigen)
 assert(ladungen.rocket>0&&ladungen.lmg>0)
 const panzer=s.sw.konvoi.filter(w=>w.anlass==='werk'&&w.zustand!=='bereit')
 assert.deepEqual(panzer.map(w=>w.id.slice(8)).sort(),[...ziele,'glaswache'].sort())
 assert(panzer.some(w=>w.kind==='tank'&&!w.hp)&&panzer.some(w=>w.kind==='apc'&&!w.hp))
 console.log(punkt,difficulty,'· Bericht nach',lauf.sekunden,'s · Panzer',Math.round(v.hp)+'/'+v.maxHP,'· Kanone',ladungen.rocket,'· MG',ladungen.lmg,'· Raketen',feuer)
}
