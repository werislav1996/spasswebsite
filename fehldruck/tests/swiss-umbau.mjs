// node fehldruck/tests/swiss-umbau.mjs --referenz <exportiertes fehldruck von f999369>
// Alternativ ein Verzeichnis mit den gespeicherten JSON-Kontrollpunkten übergeben.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {ladeBord} from '../swiss-bord.js'
import {lesen} from '../swiss-lauf.js'
import {stand,len} from '../space.js'
import {achse,ausstieg,sitz} from '../swiss-fuhrpark.js'
import {karte,untergrund} from '../swiss-karte.js'
import {newGame} from '../mission.js'
let count=0
const orte=new Set()
function pruefe(raw,standDamals){
 const vor=JSON.parse(raw),s=lesen(raw)
 assert(s,vor.op+' / '+vor.sw.phase)
 assert.equal(s.sw.ausbau,1)
 // Die Altwerte bleiben vergleichbar, auch bei den versionierten Ergänzungen.
 if(vor.sw.n===10&&vor.sw.ride.bordVersion===undefined){
  const alt=vor.sw.ride.flotte.find(v=>v.kind==='ac')
  const {secondary,zoom}=alt
  assert(ladeBord(vor.sw))
  assert.equal(alt.waffe,secondary?'schwer':'minigun')
  assert.equal(alt.bildwinkel,zoom?15:53)
  alt.platzVersion=1
 }
 for(const k of ['phase','meters','active','reached','seat','passed','doors','reserve','carry','konvoi','signal','ride','rows'])assert.deepEqual(s.sw[k],vor.sw[k],k)
 for(const k of ['energy','checkpoint','stage','stats'])assert.deepEqual(s[k],vor[k],k)
 assert.deepEqual(s.w.slots,vor.w.slots)
 const posten=q=>q.enemies.map(e=>[e.posten,e.board,e.hp,e.seat,e.impact])
 assert.deepEqual(posten(s),posten(vor))
 const m=karte(s.op)
 function frei(p){
  // --referenz kann auch einen bereits umgebauten Stand vergleichen. Die
  // damalige Patrouille in Kloten verwendet während der Bewegung 30 cm.
  // Das neue Spiel darf eine davor freie Position keinesfalls versperren.
  const alt=vor.enemies[p.id]
  if(standDamals&&!stand(s,p.x,p.y,p.z,.32)&&vor.sw.ausbau===1&&p.posten&&alt?.posten===p.posten&&!standDamals(vor,alt.x,alt.y,alt.z,.32)){
   assert.deepEqual([p.x,p.y,p.z],[alt.x,alt.y,alt.z])
   assert(standDamals(vor,alt.x,alt.y,alt.z,.30)&&stand(s,p.x,p.y,p.z,.30),s.op+' '+p.posten)
  }else assert(stand(s,p.x,p.y,p.z,.32),s.op+' '+(p.posten||'Spieler'))
  assert(Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.235)
 }
 if(!s.sw.seat&&!s.transit&&!s.p.motion)frei(s.p)
 for(const e of s.enemies)if(e.hp&&!e.escaped&&!e.board)frei(e)
 const neu=lesen(JSON.stringify(s))
 assert(neu)
 assert.deepEqual(neu.sw.ride,s.sw.ride)
 assert.deepEqual(neu.p,s.p)
 assert.deepEqual(neu.enemies,s.enemies)
 count++;orte.add(s.op)
 return s
}
if(process.argv[2]==='--referenz'){
 const root=pathToFileURL(resolve(process.argv[3])+'/')
 const {newGame}=await import(new URL('mission.js',root))
 const standDamals=(await import(new URL('space.js',root))).stand
 const {spielen}=await import(new URL('tests/swiss-weg.mjs',root))
 for(let i=1;i<=12;i++){
  const s=newGame(false,'swiss'+String(i).padStart(2,'0'))
  s.difficulty='normal'
  pruefe(JSON.stringify(s),standDamals)
  spielen(s,0,e=>{if(e.type==='swissSave')pruefe(JSON.stringify(s),standDamals)})
 }
}else if(process.argv[2]){
 const dir=process.argv[2]
 for(const f of readdirSync(dir).filter(f=>f.endsWith('.json')))pruefe(readFileSync(join(dir,f),'utf8'))
}
if(process.argv[2]){assert.equal(orte.size,12);assert(count>=60)}
console.log('Altstände',count,'Missionen',orte.size)
for(const [n,x,y,z] of [[7,277,59,-75],[7,277,62,-105],[7,-120,12,-69],[1,225.92,4,239.9]]){
 const s=newGame(false,'swiss0'+n)
 s.difficulty='normal'
 delete s.sw.ausbau
 Object.assign(s.p,{x,y,z})
 const neu=pruefe(JSON.stringify(s))
 assert(Math.hypot(neu.p.x-x,neu.p.z-z)>(n===7?7:.3))
}
// Alter Kontrollpunkt direkt zwischen Fahrersitz und Poller. Auch
// bei schräger Anfahrt bleiben Platznummer und Schrittanteil erhalten.
for(const [yaw,u] of [[Math.PI/2,.4],[1.36,.93]]){
 const s=newGame(false,'swiss06')
 s.difficulty='normal'
 delete s.sw.ausbau
 const boot=q=>q.sw.konvoi.find(v=>v.id==='swiss06/boot3'),v=boot(s)
 Object.assign(v,v.kurs.at(-1),{fahrt:v.kurs.length,yaw,door:1,zustand:'öffnen',strecke:1600})
 for(const id of v.sitze)Object.assign(s.enemies[id],sitz(v,s.enemies[id].seat))
 const figur=v.sitze[0],von=sitz(v,0),nach=achse(v,-2.17,-1.54)
 v.ausstieg={figur,von,nach,u,dauer:Math.max(.68,len(von,nach)/1.69)}
 for(const k of ['x','y','z'])s.enemies[figur][k]=von[k]+u*(nach[k]-von[k])
 const neu=lesen(JSON.stringify(s)),a=boot(neu).ausstieg,ziel=ausstieg(v,0)
 assert.equal(a.figur,figur);assert.equal(a.u,u);assert.equal(neu.enemies[figur].seat,0)
 assert(len(a.nach,ziel)<.001);assert.equal(a.dauer,Math.max(.68,len(von,ziel)/1.69))
 for(const k of ['x','y','z'])assert(Math.abs(neu.enemies[figur][k]-von[k]-u*(ziel[k]-von[k]))<.001)
 assert.deepEqual(boot(lesen(JSON.stringify(neu))).ausstieg,a)
 for(const fehler of [q=>boot(q).ausstieg.nach.z+=.2,q=>boot(q).ausstieg.dauer+=.1,
   q=>q.enemies[figur].x-=.06,q=>boot(q).door=0,q=>q.sw.ausbau=1]){
  const q=structuredClone(s);fehler(q);assert.equal(lesen(JSON.stringify(q)),null,String(fehler))
 }
}
// Kloten, Kontrollpunkt vor der KI-Umstellung. Die Fusswache stand
// 30,29 cm vor dem Motor der Hangarwerkstatt. Die neue Ladeprüfung darf
// nur die Position in diesem schmalen Band auf derselben Seite anpassen.
{
 const alt=newGame(false,'swiss02');alt.difficulty='normal'
 const post=q=>q.enemies.find(e=>e.posten==='swiss02/E/29')
 const e=post(alt)
 Object.assign(e,{x:290.36875070185624,y:0,z:118.52712650386786})
 assert(stand(alt,e.x,e.y,e.z,.3)&&!stand(alt,e.x,e.y,e.z,.32))
 const neu=pruefe(JSON.stringify(alt)),q=post(neu)
 assert(len(e,q)>0&&len(e,q)<=.03)
 assert.equal(q.y,e.y)
 assert.equal(q.state,e.state)
 assert.deepEqual(q.route,e.route)
 for(let i=0;i<=30;i++)assert(stand(alt,e.x+(q.x-e.x)*i/30,e.y,e.z+(q.z-e.z)*i/30,.30))
 // Dieselbe Position in einem neu gespeicherten Stand bleibt unverändert.
 const aktuell=structuredClone(neu)
 Object.assign(post(aktuell),{x:e.x,z:e.z})
 const fort=lesen(JSON.stringify(aktuell))
 assert(fort);assert.equal(len(post(fort),e),0)
 // Eine bereits für 30 cm gesperrte Position ist kein solcher Altfall.
 const blockiert=structuredClone(alt);post(blockiert).z+=.015
 const b=post(blockiert)
 assert(!stand(blockiert,b.x,b.y,b.z,.30))
 const ergebnis=lesen(JSON.stringify(blockiert))
 if(ergebnis)assert.equal(len(post(ergebnis),b),0)
}
const s=newGame(false,'swiss01')
s.difficulty='normal'
assert(lesen(JSON.stringify(s)))
s.sw.ausbau=2
assert.equal(lesen(JSON.stringify(s)),null)
console.log('Stützpunkte, Kutterausstieg und Versionsprüfung bestanden.')
