// Wahrnehmung ohne Mischpult oder AudioContext. Nur die Ausgangsszenen
// werden eingerichtet, die Ereignisse laufen durch die Spielsimulation.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {active,notice,fireBack,ai} from '../combat.js'
import {schallfeld,schussweite} from '../swiss-schall.js'
import {stand,eyes,clear,len,face} from '../space.js'
import {posts} from '../dienst.js'
import {worldInput,focusTick} from '../fokus.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {lesen} from '../swiss-lauf.js'
import {noiseAt} from '../soundscape.js'
const dt=1/120,leer=()=>{}
function neu(n,d='normal'){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 if(n===1)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 s.t=8;s.difficulty=d
 return s
}
function stellen(s,i,p){
 const {x,y,z}=p
 assert(stand(s,x,y,z,.31),'Begehbar '+JSON.stringify({x,y,z}))
 return Object.assign(s.enemies[i],{x,y,z})
}
for(const [min,max,ids] of [
 [40,55,['pistol','compact','dual','revolver','eagle']],[50,70,['mp','mp5','uzi']],
 [70,95,['carbine','sg550','akm','lever']],[65,90,['pump','double','rotation']],
 [90,120,['lmg','gatling']],[100,150,['rifle','fern','m82']]
])for(const id of ids){
 assert(schussweite(id)>=min&&schussweite(id)<=max,id)
 assert(schussweite(id,true)>=8&&schussweite(id,true)<=30,id)
}
for(const stufe of ['easy','normal','hard']){
 // Die Strecke zwischen Werkbucht und Rollweg ist eben und frei.
 const s=neu(10,stufe),quelle={x:-67,y:0,z:-27},radius=schussweite('pistol')
 for(const [id,d] of [2,17,32,radius-.05,radius+.05].entries()){
  const e=stellen(s,id,{...quelle,z:quelle.z+d})
  assert(active(s,e)&&clear(s,eyes(e),eyes(quelle)))
 }
 notice(s,eyes(quelle),radius,false,'shot',-1)
 for(const e of s.enemies.slice(0,4)){
  assert.equal(e.state,'inspect')
  assert.equal(e.akustik.art,'shot')
  assert(!e.visible&&!e.spotted&&!e.spur.sicht)
  assert.deepEqual(e.goal,quelle)
 }
 assert(!s.enemies[4].akustik)
 assert.equal(s.stats.alarms,0)
}
// Ein MP5-Schuss gegen die Decke und ein weiterer kurzer Feuerstoss.
{
 const s=neu(1),salve=[]
 s.p.pitch=1
 const tick=()=>step(s,{fire:true,pressed:!salve.length},dt,e=>{if(e.type==='shot')salve.push(e)})
 tick()
 assert.equal(salve.length,1)
 const hoerer=s.enemies.filter(e=>e.akustik?.art==='shot')
 assert.deepEqual(hoerer.map(e=>e.id),[1,2])
 const e=hoerer[0],vor=e.heardUntil
 assert(len(e.akustik,salve[0].origin)<.001)
 for(let j=0;j<27;j++)tick()
 assert(salve.length>=3&&s.stats.hits===0)
 assert(hoerer.every(e=>e.heardUntil>vor&&e.akustik.zuletzt>e.akustik.t&&!e.spotted))
 const ziel={...e.goal}
 for(const art of ['mechanism','step','door','impact','glass'])notice(s,e,5,true,art,-1)
 assert.deepEqual(e.goal,ziel)
 assert.equal(e.akustik.art,'shot')
 assert.equal(e.spur.hinweis.art,'shot')
 assert.equal(s.stats.alarms,0)
 const geladen=lesen(JSON.stringify(s))
 assert(geladen)
 assert.deepEqual(geladen.enemies[e.id].akustik,e.akustik)
 geladen.enemies[e.id].akustik.zuletzt+=8
 assert.equal(lesen(JSON.stringify(geladen)),null)
 s.t=e.akustik.t+.57
 notice(s,e,5,true,'step',-1)
 assert.equal(e.akustik.art,'shot')
 s.t+=1
 for(const art of ['mechanism','impact','glass'])notice(s,e,5,true,art,-1)
 assert.equal(e.akustik.art,'shot')
 console.log('MP5',salve.length,'Schüsse, Hörer',hoerer.map(e=>e.id),'+',+(e.heardUntil-vor).toFixed(3),'s')
}
for(const langsam of [false,true]){
 const s=neu(1),[e,q]=s.enemies,quelle=eyes(e),events=[]
 if(langsam)worldInput(s,{slow:true},dt,leer)
 assert.equal(focusTick(s),langsam)
 fireBack(s,e,quelle,{...quelle,y:quelle.y+8},false,a=>events.push(a),posts.pump)
 const schuesse=events.filter(a=>a.type==='hostile')
 assert.equal(schuesse.length,1)
 if(langsam)assert.equal(s.projectiles.length,1)
 else assert.equal(schuesse[0].pellets.length,5)
 assert(!e.akustik)
 assert.equal(q.akustik.schuetze,e.id)
 assert.equal(q.akustik.zuletzt,undefined,'Nur ein Schallereignis je Abzug')
 assert(len(q.akustik,quelle)<.001&&len(q.goal,e)<.001&&len(q.goal,s.p)>5)
 assert(!q.spotted&&!q.visible&&!q.spur.sicht)
 assert.equal(s.stats.alarms,0)
}
// Dieselbe Salve vor und nach Öffnung. Ausbreitung durch eine Zürcher Tür,
// über zwei offene Treppenläufe und durch massive Bunkerabschirmung.
{
 const s=neu(1),m=karte(s.op),a={x:5.28,y:12,z:3.78},b=stellen(s,0,{...a,z:5.98})
 const schuss=()=>notice(s,eyes(a),schussweite('pistol',true),true,'shot',-1)
 assert(!clear(s,eyes(a),eyes(b)))
 schuss()
 assert(!b.akustik)
 s.t+=.14;s.sw.doors[0].open=1
 schuss()
 assert.equal(b.akustik.art,'shot')
 const reichweite=(von,nach)=>schallfeld(s,eyes(m.nodes[von]),120,'shot').kosten(m.nodes[nach])
 assert(reichweite('Hausflur 12','Hausflur 4')<47)
 assert(reichweite('Bad','Hausflur 4')>80)
}
{
 const s=neu(7),m=karte(s.op),a=m.nodes.Mittelpodest,b=m.nodes.Brückenansatz
 assert(!clear(s,eyes(a),eyes(b)))
 const umEcke=schallfeld(s,eyes(a),47,'shot').kosten(b)
 assert(umEcke>len(a,b)&&umEcke<47)
 const z=neu(8),k=karte(z.op),o=k.nodes.Lastenlift,q=k.nodes['Lift oben']
 assert(len(o,q)<13&&schallfeld(z,eyes(o),100,'shot').kosten(q)>76)
 const v=neu(11),panzer=v.sw.ride.flotte[0]
 assert.equal(noiseAt(v,panzer),0)
 panzer.state='fahrt';panzer.speed=8
 assert(noiseAt(v,panzer)>.3)
}
// Eine tatsächlich gesehene Person löst den Funkruf aus. Im zweiten
// Versuch wird der Funker während der Meldung betäubt und die Sicht bricht ab.
for(const abbruch of [false,true]){
 const s=neu(1),m=karte(s.op),e=s.enemies[1],start={x:s.p.x,y:s.p.y,z:s.p.z}
 for(const q of s.enemies)q.drillAbsent=q!==e
 Object.assign(s.p,{x:7,y:12,z:10})
 e.yaw=face(e,s.p)
 let ruf=false
 for(let i=0;i<490;i++){
  s.t+=dt;dienstSchritt(s,m,dt,leer);ai(s,dt,leer)
  if(!ruf&&e.state==='report'){
   ruf=true
   if(abbruch){e.stun=s.t+.36;Object.assign(s.p,start)}
  }
 }
 assert(ruf&&e.spotted)
 assert.equal(s.sw.meldungen.length,abbruch?0:1)
 assert.equal(s.stats.alarms,abbruch?0:1)
 assert.equal(s.sw.reserve.filter(r=>r.status!=='bereit').length,abbruch?0:1)
}
console.log('Hörgrenze, Schrot sofort und fliegend, Tür, Treppe, Stollen, Lift, Motor und Funk bestanden.')
