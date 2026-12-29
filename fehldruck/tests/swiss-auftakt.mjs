// TV, Koffer und beide Zugänge. Die isolierten Startpositionen stehen
// immer auf begehbarem Boden. Die Routenprobe läuft separat ab dem TV.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame,step,focus} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {aufgabe} from '../swiss-einsatz.js'
import {gesperrt,oeffnen} from '../swiss-wege.js'
import {karte} from '../swiss-karte.js'
import {antwort,rufDauer,zieltext,koffer,kofferGriff,unbewaffnet} from '../swiss-auftakt.js'
import {auftaktTon} from '../swiss-kulisse-ton.js'
import {notice} from '../combat.js'
import {dist,face,stand,eyes} from '../space.js'

const m=karte('swiss01'),dt=1/120
const db=new Map(),l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const start=()=>l.start(1,false,'normal')
const kopie=s=>lesen(JSON.stringify(s))
const tasche=s=>[s.w.slot,s.w.grenades,s.w.slots.map(g=>[g.id,g.mag,g.reserve,g.mods,g.ammo])]
const schritt=(s,i={},emit)=>step(s,i,dt,emit)
function schauen(s,x,z,ziel){
 assert(stand(s,x,12,z,.315))
 Object.assign(s.p,{x,z,y:12})
 s.p.yaw=face(s.p,ziel)
 s.p.pitch=Math.atan2(ziel.y-eyes(s.p).y,dist(s.p,ziel))
}
const wav=readFileSync(new URL('../audio/swiss-nei.wav',import.meta.url))
assert.equal(wav.readUInt32LE(24),32000)
assert.equal(wav.readUInt16LE(22),1)
assert.equal(wav.readUInt32LE(40)/2/32000,rufDauer)
const s=start(),daten=[]
for(const k of ['x','z','y','yaw','pitch'])assert.equal(s.p[k],m.start[k]??0)
assert.deepEqual([s.p.x,s.p.z],[2.46,3.37])
assert(unbewaffnet(s)&&l.schreibe(s)&&unbewaffnet(l.weiter()))
s.w.slot=2
const alt=structuredClone(tasche(s))
const speichern=e=>{
 if(e.type==='swissSave'){
  assert(l.schreibe(s))
  const q=l.weiter()
  assert.deepEqual(q.sw.auftakt,s.sw.auftakt)
  daten.push([e.auftakt,q])
 }
}
const kampf={fire:true,pressed:true,slot:0,wheel:1,aim:true,reload:true,grenade:true,melee:true,slowPress:true,alt:true}
schritt(s,{...kampf,z:1,dx:.122})
assert(s.p.yaw!==m.start.yaw&&dist(s.p,m.start)>0)
schauen(s,12.93,2.93,koffer)
while(s.t<antwort+rufDauer-dt){
 assert(!kofferGriff(s))
 schritt(s,{...kampf,use:true},speichern)
}
assert.deepEqual(tasche(s),alt)
assert.equal(s.stats.shots,0)
assert.equal(s.stats.alarms,0)
assert(unbewaffnet(s))
schritt(s,{},speichern)
assert.equal(aufgabe(s)[0],zieltext)
assert.equal(focus(s)?.key,'waffenkoffer')
const offen=kopie(s)
schritt(s,{...kampf,use:true},speichern)
assert(!unbewaffnet(s)&&!focus(s))
assert.deepEqual(daten.map(([name])=>name),['tv','nei','waffen'])
assert.deepEqual(tasche(s),alt)
assert.equal(s.stats.alarms,0)
s.w.slots[2].mag-=4;s.w.grenades--
const angebrochen=structuredClone(tasche(s))
for(let i=0;i<70;i++)schritt(s,{use:true},speichern)
assert.deepEqual(tasche(kopie(s)),angebrochen)
assert.equal(daten.length,3)
const meldung=kopie(daten[0][1])
for(const [name,q] of daten){
 assert.equal(unbewaffnet(q),name!=='waffen')
 const spur=[],a=new Map()
 for(let i=0;i<2;i++)auftaktTon(q,a,()=>assert.fail('TV wiederholt'),(k,...rest)=>spur.push(k),0)
 assert.deepEqual(spur,name==='tv'?['swissNei']:[])
 q.mode='dead';q.p.hp=0
 assert.equal(kopie(q),null)
 assert.deepEqual(tasche(l.weiter()),alt)
}
assert(unbewaffnet(start())&&!start().sw.auftakt.tv)
for(const id of [6,7]){
 const t=m.doors[id]
 // Auch wer direkt vom Fernseher zur Tür geht, sieht beim Griff
 // dieselbe nächste Aktion wie unmittelbar nach dem Tastendruck.
 for(const [q,muster] of [[start(),/Meldung/],[kopie(meldung),/Meldung/],[kopie(offen),/Koffer.*Schlafzimmer/]]){
  const ereignisse=[]
  assert(gesperrt(q,id)&&!oeffnen(q,id))
  schauen(q,t.x-(id===6?.94:0),t.z-(id===7?.96:0),t)
  const griff=focus(q)
  assert.equal(griff?.extra,id)
  assert.match(griff.text,muster)
  schritt(q,{use:true},e=>ereignisse.push(e))
  assert(ereignisse.some(e=>e.type==='hint'&&e.text===griff.text))
  assert.equal(q.sw.doors[id].ziel,0)
 }
 const neu=l.weiter()
 assert(!gesperrt(neu,id))
 schauen(neu,t.x-(id===6?.94:0),t.z-(id===7?.96:0),t)
 schritt(neu,{use:true})
 assert.equal(neu.sw.doors[id].ziel,1)
}
const nebenan=kopie(offen)
schauen(nebenan,15.1,2.44,koffer)
assert(dist(nebenan.p,koffer)<1.2&&!kofferGriff(nebenan))
schauen(nebenan,12.9,2.8,koffer)
nebenan.p.yaw+=Math.PI
assert(!kofferGriff(nebenan))
for(const x of [2,3,5,6,7,8,9,10]){
 const q=start()
 schauen(q,x,-.87,{x,y:13.65,z:-5})
 for(let i=0;i<115;i++)schritt(q,{jump:i===3,sprint:true,z:1})
 assert(q.p.z>=-1.9&&q.p.y===12)
}
for(const a of [
 {tv:false,nei:true,ausgeruestet:false},{tv:true,nei:false,ausgeruestet:true},
 {tv:true,nei:true,ausgeruestet:1},null
]){
 const q=start();q.sw.auftakt=a;assert.equal(kopie(q),null)
}
const q=kopie(offen);q.sw.doors[6].ziel=1
assert.equal(kopie(q),null)
for(const [key,wo] of [['vorhangAb',{x:17,y:12,z:7}],['fluchtAb',{x:29,y:4,z:163}]]){
 const t=s.t
 for(let i=0;i<2;i++){
  notice(s,wo,51,false,'shot',-1)
  assert.equal(s.sw[key],t)
  schritt(s)
 }
 assert.equal(kopie(s)?.sw[key],t)
}
const anfang=l.weiter();assert(!anfang.sw.vorhangAb&&!anfang.sw.fluchtAb)
assert(!unbewaffnet(newGame(false,'swiss02')))
console.log('TV → NEI → Koffer, Slots, Feuersperre, beide Türen, acht Loggiasprünge, Laden und einmalige Reaktionen bestanden.')
