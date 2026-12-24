// Vom Festungstor bis zur Fahrzeughalle über die normalen Eingaben.
// „normal --leer“ beginnt mit leeren Drohnen. Alle Patronen werden regulär
// aufgenommen, bei Bedarf im Waffenmenü gewechselt und tatsächlich verschossen.
// „normal --infanterie --leer“ startet regulär mit 2+2 Ladungen, verbraucht
// alle vier gegen Fussgegner und holt danach den letzten M82-Notvorrat.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {newGame,focus} from '../mission.js'
import {talKoerper} from '../swiss-adlerauge-tal.js'
import {patronen} from '../beute.js'
import {config} from '../ausruestung.js'
import {commitConfig,current} from '../weapons.js'
import {notOrt} from '../swiss-adlerauge-funde.js'
import {eyes,wall,len,clear} from '../space.js'
import {infanterie} from './swiss-adlerauge-infanterie.mjs'
import {bilanz} from '../swiss-adlerauge-zug.js'
const fuss=process.argv.includes('--infanterie')
const leer=process.argv.includes('--leer')
const log=(...a)=>{if(process.env.WEG)console.log(...a)}
function barrett(s,{gehen,at,tick,bis,nach,decken,zielen,ausgefallen}){
 const q=s.sw.adlerauge.zug,g=s.w.slots.find(g=>g?.id==='m82')
 function packung(x,z,fach){
  const ziel={x,y:36.14,z},vorher=patronen(g)
  tick(nach(ziel))
  for(let j=0;j<200&&patronen(g)===vorher;j++){
   const f=focus(s),richtig=f?.key==='vorrat'&&f.extra.endsWith(fach)
   tick({...nach(ziel),use:richtig,cycleFocus:!!f&&!richtig})
  }
  log('Fach',fach,vorher,patronen(g))
  assert(patronen(g)>vorher,'Keine Entnahme '+fach+' '+focus(s)?.text)
 }
 function abwehren(id,anflug,n){
  const v=s.sw.konvoi.find(v=>v.id==='swiss13/'+id)
  bis(()=>v.zustand!=='bereit'&&anflug(v))
  const start=s.t,vorher=s.stats.shots
  while(!v.abbruch){
   const a=eyes(s.p),ziel=talKoerper(s).find(k=>k.id===v.id)
   assert(ziel?.aktiv&&s.t-start<22,'Ausbleibende Abwehr '+[id,v.x,v.y,v.z,v.zustand,v.treffer,patronen(g),q.alarm?.ort])
   const d=len(a,ziel),hit=wall(s,a,{x:(ziel.x-a.x)/d,y:(ziel.y-a.y)/d,z:(ziel.z-a.z)/d},d)
   zielen(ziel,hit.body?.fahrzeug===v.id)
  }
  assert.equal(v.treffer,n)
  log('Barrett',s.t.toFixed(2),id,n,s.stats.shots-vorher,patronen(g))
 }
 packung(-1,.85,'M82 Mitte')
 tick({reload:true})
 if(fuss)infanterie(s,{gehen,at,tick},0,[15,12])
 // Die Wache am Seitengang kann auf den Funkplatz nachrücken.
 while(q.x<-37){
  const e=s.enemies.slice(0,10).find(e=>e.hp&&!e.disarmed&&Math.abs(e.y-s.p.y)<3&&clear(s,eyes(s.p),eyes(e)))
  if(e)zielen(eyes(e),true)
  else tick({})
 }
 gehen('Beobachtung',at(0,-2.28))
 decken([17,15,16],()=>[17,15,16].every(ausgefallen),85)
 abwehren('apcWest',v=>v.x>=-31,3)
 abwehren('R2',v=>v.y<48,2)
 assert.equal(s.enemies[31].ausstieg,undefined)
 gehen('Beobachtung','Funkplatz')
 if(!leer)packung(-1,2.95,'M82 West')
 gehen('Leitstandzugang',at(-2.55,6),'Quergang Ost',at(14,-1.45))
 if(fuss){
  bis(()=>q.x>=8)
  infanterie(s,{gehen,at,tick},1,[32,35])
 }
 decken([32,33],()=>[32,33].every(ausgefallen),90)
 abwehren('apcOst',v=>v.x<68,3)
 if(leer){
  // Fehlversuche auf den unbesetzten Hang. Auch die Sonderpatronen über
  // denselben Sortenwechsel wie in der Werkstatt tatsächlich verschiessen.
  const fels={x:45,y:22,z:-80},start=s.t
  while(patronen(g)||s.w.reload){
   assert(s.t-start<44,'Munitionsverbrauch '+JSON.stringify([g.mag,g.reserve,g.stock]))
   if(!g.mag&&!s.w.reload&&!g.reserve&&!g.stock[g.selected]){
    const sorte=Object.keys(g.stock).find(k=>g.stock[k])
    if(sorte&&current(s.w)===g)commitConfig(s.w,config(g),s.t,undefined,sorte)
   }
   zielen(fels,true)
  }
  assert.equal(patronen(g),0)
  log('Leer',s.t.toFixed(2),patronen(g))
  gehen('Quergang Ost',at(2.5,6),'Pultzugang','Pult',at(3.85,2.55))
  bis(()=>s.sw.konvoi.find(v=>v.id==='swiss13/heliAngriff').zustand!=='bereit')
  tick(nach(notOrt))
  assert.equal(focus(s)?.key,'notfach')
  tick({use:true})
  assert.equal(patronen(g),4)
  assert.deepEqual(s.sw.adlerauge.notfach,{heliAngriff:4})
  log('Notreserve',s.t.toFixed(2),patronen(g))
  gehen('Pult','Pultzugang',at(2.5,6),'Quergang Ost',at(14,-1.45))
 }
 abwehren('heliAngriff',v=>v.x<50,2)
 bis(()=>q.gesichert)
 gehen('Quergang Ost')
 assert.equal(s.stage,6)
}
const s=newGame(false,'swiss13')
s.difficulty=process.argv.slice(2).find(a=>!['--leer','--infanterie'].includes(a))||'normal'
assert(['easy','normal','hard'].includes(s.difficulty))
// Einzige abweichende Anfangsbedingung des Belastungstests.
if(leer&&!fuss)s.sw.adlerauge.drohnen.ladungen=[0,0]
const ladungen=s.sw.adlerauge.drohnen.ladungen.slice()
if(fuss)assert.deepEqual(ladungen,[2,2])
const angriffe=[]
let hp=100
const bericht=spielen(s,0,()=>{},{barrett,nachTakt(s){
 const d=s.sw.adlerauge.drohnen
 if(!fuss)assert(!d.aktiv&&!d.angriff)
 else for(const k of [0,1]){
  if(ladungen[k]===d.ladungen[k])continue
  assert.equal(d.ladungen[k],ladungen[k]-1)
  assert.equal(d.angriff.art,'person')
  angriffe.push([k,d.angriff.ziel])
  ladungen[k]--
 }
 if(s.p.hp<hp)log('Treffer',s.t.toFixed(2),s.p.hp)
 hp=s.p.hp
}})
assert(s.sw.done&&s.mode==='report')
if(fuss)assert.deepEqual(angriffe,[[0,15],[0,12],[1,32],[1,35]])
assert.deepEqual(s.sw.adlerauge.drohnen.ladungen,fuss?[0,0]:ladungen)
assert.deepEqual(s.sw.adlerauge.notfach,leer?{heliAngriff:4}:{})
const treffer=s.sw.konvoi.filter(v=>v.kind!=='van').map(v=>[v.id,v.treffer])
assert.equal(treffer.reduce((sum,[,n])=>sum+n,0),10)
const {gerettet}=bilanz(s.sw.adlerauge.zug)
assert(gerettet>0&&s.sw.adlerauge.zug.gesichert)
console.log(JSON.stringify({...bericht,angriffe,gerettet,treffer,notfach:s.sw.adlerauge.notfach}))
