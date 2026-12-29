// Echte Eintritte und Laufwege messen, unabhängig von e.walk und Gangpose.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {plan,platz,fern} from '../werkhof-wellen.js'
import {wellenziel} from '../werkhof-erfolg.js'
import {dist,overlaps} from '../space.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'

const sicherung=new Set(['shield','heavy','riegel','sniper','ausguck','fernwache',
 'pionier','techniker','sturmtrupp','nachtsicht','sanitaeter','flammen','stoersender'])
function anmarsch(n,hz){
 const s=werkhofStart(newGame(),31,{tempo:n===8}),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n);wellenziel(h)
 // Erste Welle vollständig, später die ersten vier Paare auf den angekündigten Fronten.
 const zahl=n===1?6:8,gruppe=[],fall=n+' / '+hz+' Hz'
 let gemischt=0
 for(let tick=0;tick<16*hz;tick++){
  step(s,{guide:tick===0},1/hz)
  const trupp=s.enemies.slice(0,zahl)
  for(const e of trupp){
   let q=gruppe[e.id]
   if(!q){
    const a=platz(h.plan,e.id)
    // Bei Blackout und Nebelwand verfolgt auch die erste Sicherung
    // den Verteidiger auf dem HQ über das Dach.
    const dach=fern(a.id)||e.id===0&&['nachtsicht','flammen'].includes(a.id)
    assert.deepEqual([e.typ,e.front,e.auftrag,e.dach],[a.id,a.front,a.sabotage,dach],fall)
    gruppe[e.id]={typ:e.typ,x:e.x,z:e.z,auftrag:e.auftrag,v:[],weg:0}
    continue
   }
   const strecke=dist(q,e)
   q.x=e.x;q.z=e.z;q.tempo=strecke*hz
   if(q.v.length<4*hz){
    q.v.push(q.tempo);q.weg+=strecke
    assert(!e.fest&&!e.ersetzt&&e.auftrag===q.auftrag,fall+' · Auftrag '+e.typ)
   }
   // Auch bei erhöhter Wellenfrequenz läuft nur eine Spitze im Nahbereich.
   // Einen Zeitschritt Abstand zur Grenze von 15 m lassen.
   for(const partner of trupp){
    if(partner.id>=e.id||partner.front!==e.front||dist(partner,e)>=14.5)continue
    const a=gruppe[partner.id].tempo>4.5,b=q.tempo>4.5
    assert(!(a&&b),fall+' · gemeinsamer Sprint '+partner.typ+' / '+e.typ)
    if(a||b)gemischt++
   }
  }
  if(gruppe.at(zahl-1)?.v.length===4*hz)break
 }
 assert.equal(gruppe.length,zahl,fall)
 assert(gemischt>=hz/2,fall+' · kein Läufer neben der Sicherung')
 for(const q of gruppe){
  const name=fall+' · '+q.typ
  assert.equal(q.v.length,4*hz,name)
  assert(q.v[0]>.5&&q.v[0]<2.5&&q.weg>7,name+' · Antritt oder Fortschritt')
  q.spitze=Math.max(...q.v)
  q.anlauf=q.v.findIndex(v=>v>=.95*q.spitze)/hz
  assert(q.anlauf>.7,name+' · sofortiges Höchsttempo')
  if(sicherung.has(q.typ))assert(q.spitze<=4.5,name+' · Sicherung sprintet')
  if(['advance','nahschutz'].includes(q.typ))assert(q.spitze>4.5,name+' · Vorstoss fehlt')
 }
 const antritt=gruppe.map(q=>q.anlauf)
 assert(Math.max(...antritt)-Math.min(...antritt)>.35,fall+' · gleichzeitige Beschleunigung')
 if(n===1)for(const typ of ['watch','patrol']){
  const reihe=gruppe.filter(q=>q.typ===typ)
  assert(reihe.some(q=>q.spitze<=4.5)&&reihe.some(q=>q.spitze>4.5),fall+' · '+typ)
 }
 return gruppe
}

const wellen=[1,6,7,8,18,19,23,24]
for(const n of wellen){
 const basis=anmarsch(n,120)
 for(const hz of [30,60])for(const [i,q] of anmarsch(n,hz).entries()){
  const a=basis[i],name=n+' / '+hz+' Hz · '+q.typ
  assert.equal(q.spitze>4.5,a.spitze>4.5,name)
  assert(Math.abs(q.weg-a.weg)<.4,name+' · Weg über 4 s')
 }
}
console.log('Werkhof · Anmarsch, Staffelung und Aufträge in Wellen '+wellen.join(', ')+' bei 30/60/120 Hz geprüft')

// Eine langsame Wache hat die letzte Kurvenmarke am Nordtor bereits
// passiert. Der Panzer hält davor an und fährt weiter, sobald sie abbiegt.
for(const hz of [30,60,120]){
 const s=werkhofStart(newGame(),31),v=fahrzeug('tank',1),still=()=>{}
 v.waffenausfall=true
 const wache={x:-3,y:0,z:-129.25,hp:100}
 s.enemies=[wache]
 s.hof.wagen=[v]
 for(let i=0;i<7*hz;i++){
  s.t+=1/hz
  fahrdienst(s,v,1/hz,still,still,still)
  assert(!overlaps(v.box,wache.x,0,wache.z,.32,1.8),'Panzer schiebt sich in die Wache')
 }
 assert(v.speed===0&&dist(v,wache)<5.7,'Vor der Wache anhalten')
 wache.x=4
 for(let i=0;i<3*hz;i++){
  s.t+=1/hz
  fahrdienst(s,v,1/hz,still,still,still)
 }
 assert(v.z>wache.z+5,'Nach Freigabe weiterfahren')
}
