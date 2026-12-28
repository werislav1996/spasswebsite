// Gezielte Ausgangsfixtures für beobachtbare Dienstfälle. Kein Versetzen
// während eines Marschs, kein Erzeugen von Personen oder Zielabschlüssen.
import assert from 'node:assert/strict'
import {schreiber} from './swiss-dienst-spur.mjs'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {notice,injure} from '../combat.js'
import {stand,len,eyes,dist} from '../space.js'
import {sitz,ausstieg} from '../swiss-fuhrpark.js'
import {debugDienst,dienstSchritt,validSwissDienst} from '../swiss-dienst.js'
import {transportTreffer} from '../swiss-konvoi.js'
import {posten,luftbesetzung,verstaerkungen} from '../swiss-dienstplan.js'
import {werkposten} from '../swiss-thun-dienst.js'
const stumm=()=>{},dt=1/120
const punkt=({x,y,z})=>({x,y,z})
const eingabe={x:0,z:0,dx:0,dy:0}
const nummer=n=>'swiss'+String(n).padStart(2,'0')
const bis=Number(process.argv[2]??12)
function beginn(n,carry=[]){
 const s=newGame(false,nummer(n),2,carry)
 s.difficulty='normal'
 return s
}
function gruppe(s,n){return s.sw.reserve[n-1].ids.map(i=>s.enemies[i])}
function melde(s,g){
 const e=s.enemies.find(e=>e.group===g&&e.kind==='radio')||s.enemies.find(e=>e.group===g&&!e.board)
 assert(e)
 Object.assign(e,{state:'combat',spotted:true,lastSeen:s.t,goal:punkt(e),visible:true})
 return e
}
function sekunden(s,n,prüfe=()=>{}){
 for(let i=0;i<Math.round(120*n);i++){
  step(s,eingabe,dt);prüfe(s,i)
 }
}
function sicherung(s){
 assert(validSwissDienst(s,karte(s.op)),s.op+' Dienst nicht speicherbar')
 const geladen=lesen(JSON.stringify(s))
 assert(geladen,s.op+' Kontrollpunkt')
 assert.deepEqual(debugDienst(geladen),debugDienst(s))
 return geladen
}
function aus(s,e){
 injure(s,e,999,eyes(e),'m82',stumm,{owner:'player',direct:true})
 assert.equal(e.hp,0)
}
// Raumprobe Zürich. Die Klinke bewegt sich erst auf ein hörbares Ereignis.
{
 let s=beginn(1)
 const m=karte(s.op),tür=m.doors.find(q=>q.to==='Nachbarwohnung')
 sekunden(s,6)
 assert(s.enemies.every(e=>e.id===e.slot))
 assert.equal(s.sw.doors[tür.id].open,0)
 assert(s.sw.reserve.every(r=>r.status==='bereit'))
 notice(s,m.nodes.Stockflur,18)
 melde(s,2);melde(s,3)
 const ids=s.enemies.map(e=>e.posten),vor=s.enemies.map(punkt)
 const spur=schreiber(s,'reserve')
 let bewegt=false
 const prüfen=s=>{
  spur?.takte(s)
  assert.equal(ids.length,s.enemies.length)
  for(const e of s.enemies.slice(33)){
   assert.equal(e.posten,ids[e.id])
   assert(dist(vor[e.id],e)<.109&&Math.abs(e.y-vor[e.id].y)<.37,s.op+' Sprung '+e.posten)
   if(e.x<tür.x&&vor[e.id].x>=tür.x&&e.group===7){
    assert(Math.abs(e.z-tür.z)<tür.d*.5+.06)
    assert(s.sw.doors[tür.id].open>.88)
    bewegt=true
   }
   vor[e.id]=punkt(e)
  }
 }
 sekunden(s,2,prüfen)
 assert(s.sw.doors[tür.id].open>0)
 s=sicherung(s)
 s.p.yaw+=Math.PI
 sekunden(s,3.86,prüfen)
 assert(s.sw.konvoi[0].ausstieg)
 const ungültig=structuredClone(s)
 ungültig.sw.konvoi[0].ausstieg.nach.x+=2
 assert(!lesen(JSON.stringify(ungültig)))
 s=sicherung(s)
 s.p.yaw-=Math.PI
 sekunden(s,83,prüfen)
 assert(bewegt)
 for(const r of s.sw.reserve){
  assert.equal(r.status,'vor Ort',r.id)
  assert(r.ids.every(i=>s.enemies[i].angekommen>r.ruf))
 }
 spur?.schreibe(s)
 console.log('swiss01 · erste Ankunft nach',s.sw.reserve.map(r=>r.id+' '+(r.ankunft-6).toFixed(1)+' s').join(' / '))
 const log=s.sw.protokoll.filter(q=>q.id==='swiss01/R2')
 const prot=aktion=>log.filter(p=>p.aktion===aktion)
 assert(prot('Halt')[0].t<prot('Tür offen')[0].t)
 assert(prot('Tür offen')[0].t<prot('Ausstieg')[0].t)
 assert.deepEqual(prot('Zu Fuss').map(q=>q.figur),s.sw.reserve[1].ids)
 assert(prot('Zu Fuss').every((p,i)=>!i||p.t>prot('Zu Fuss')[i-1].t+.5))
 s=sicherung(s)
 for(const f of [q=>q.enemies[0].id++,q=>q.sw.konvoi[0].sitze[0]++,q=>q.sw.reserve[0].ids[1]++,q=>q.sw.reserve[1].ruf+=1e5]){
  const kopie=structuredClone(s);f(kopie);assert(!lesen(JSON.stringify(kopie)),f.toString())
 }
 console.log('Zürich · 41 beständige IDs, drei Ankünfte, Türquerschnitt, Halt und Ausstieg, Sichtumkehr, dreimal geladen')
}
// Die Meldefrist bleibt unterbrechbar, ein abgefangener Trupp bleibt aus.
{
 const s=beginn(1),e=melde(s,2)
 e.stun=1.55;e.visible=false
 sekunden(s,3)
 assert.equal(s.sw.reserve[1].status,'bereit')
 for(const wache of gruppe(s,1))aus(s,wache)
 notice(s,karte(s.op).nodes.Stockflur,25)
 const kills=s.stats.kills
 sekunden(s,3)
 assert.equal(s.sw.reserve[0].status,'ausgefallen')
 const wieder=sicherung(s)
 notice(wieder,karte(s.op).nodes.Stockflur,25);sekunden(wieder,1)
 assert.equal(wieder.stats.kills,kills)
 assert.equal(gruppe(wieder,1).filter(e=>e.hp).length,0)
}
// Eine belegte Tür wird weder durchquert noch durch eine andere Ankunft ersetzt.
{
 let s=beginn(1),v=s.sw.konvoi[0]
 melde(s,2)
 const ziel=ausstieg({...v,...v.kurs.at(-1)},0)
 Object.assign(s.p,punkt(ziel))
 sekunden(s,6.6)
 assert(v.blockiert&&v.door===1&&v.speed===0)
 assert(gruppe(s,2).every(e=>e.board===v.id))
 s=sicherung(s)
 assert(s.sw.konvoi[0].blockiert)
}
// Der reale Wagen wird vor dem vorgesehenen Halt gestoppt.
{
 const s=beginn(1),v=s.sw.konvoi[0]
 melde(s,2);sekunden(s,1.2)
 transportTreffer(s,v,999,stumm)
 sekunden(s,8)
 assert(v.hp===0&&v.speed===0&&v.strecke<10)
 assert.equal(s.sw.protokoll.filter(p=>p.aktion==='Nothalt').length,1)
 assert.deepEqual(s.sw.protokoll.filter(p=>p.aktion==='Zu Fuss').map(p=>p.figur),v.sitze)
}
let personen=0,reservisten=0
for(let n=1;n<=bis;n++){
 const s=beginn(n),m=karte(s.op)
 const luft=luftbesetzung(s.sw)??[]
 if(n===9)assert.deepEqual(luft.map(p=>[p.ort,...p.rollen]),[
  ['Sprungschanze','heavy'],['Schneefeld','heavy'],['Waldweg Ost','heavy']])
 if(n===10)assert.deepEqual(luft.filter(p=>p.fahrzeug?.kind==='heli').map(p=>[p.fahrzeug.id,...p.rollen]),[
  ['begleitheli','watch','heavy'],['transportheli','watch','escort','hunter','patrol'],['westheli','watch','heavy']])
 const neu=n===11?werkposten:verstaerkungen[n]||[]
 const regulär=[...posten[n].flat(),...luft,...neu].reduce((sum,q)=>sum+q.rollen.length,0)
 if(n===10)assert.deepEqual([regulär,s.enemies.length-regulär],[101,8])
 assert.equal(s.enemies.length,regulär+m.reserve.reduce((sum,[k])=>sum+k,0))
 assert.equal(s.sw.reserve.length,3)
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
 for(const e of s.enemies){
  if(e.board){
   const v=s.sw.konvoi.find(q=>q.id===e.board)
   assert(v&&v.sitze.includes(e.id))
   assert(len(e,sitz(v,e.seat))<.001)
  }else assert(stand(s,e.x,e.y,e.z,.3),e.posten+' · '+e.sw.herkunft+' blockiert')
 }
 sicherung(s)
 personen+=regulär;reservisten+=s.enemies.length-regulär
 console.log(s.op,regulär+' Dienstposten, '+(s.enemies.length-regulär)+' Reservisten, '+s.sw.konvoi.length+' Fahrzeuge')
}
// Werkdienst Thun und die Zusatzbesatzungen in Mittelland, am See und am Pass.
if(bis===12){assert.equal(personen,475+25+6+6+2);assert.equal(reservisten,96)}
