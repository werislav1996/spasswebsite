// node fehldruck/tests/swiss-umbau.mjs --referenz <exportiertes fehldruck von f999369>
// Alternativ ein Verzeichnis mit den gespeicherten JSON-Kontrollpunkten übergeben.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {lesen} from '../swiss-lauf.js'
import {stand,len} from '../space.js'
import {achse,ausstieg,sitz} from '../swiss-fuhrpark.js'
import {karte,untergrund} from '../swiss-karte.js'
import {newGame} from '../mission.js'
let count=0
const orte=new Set()
function pruefe(raw){
 const vor=JSON.parse(raw),s=lesen(raw)
 assert(s,vor.op+' / '+vor.sw.phase)
 assert.equal(s.sw.ausbau,1)
 for(const k of ['phase','meters','active','reached','seat','passed','doors','reserve','carry','konvoi','signal','ride','rows'])assert.deepEqual(s.sw[k],vor.sw[k],k)
 for(const k of ['energy','checkpoint','stage','stats'])assert.deepEqual(s[k],vor[k],k)
 assert.deepEqual(s.w.slots,vor.w.slots)
 const posten=q=>q.enemies.map(e=>[e.posten,e.board,e.hp,e.seat,e.impact])
 assert.deepEqual(posten(s),posten(vor))
 const m=karte(s.op)
 function frei(p){
  assert(stand(s,p.x,p.y,p.z,.32),s.op+' '+(p.posten||'Spieler'))
  assert(Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.235)
 }
 if(!s.sw.seat&&!s.transit&&!s.p.motion)frei(s.p)
 for(const e of s.enemies)if(e.hp&&!e.escaped&&!e.board)frei(e)
 const neu=lesen(JSON.stringify(s))
 assert(neu)
 assert.deepEqual(neu.p,s.p)
 assert.deepEqual(neu.enemies,s.enemies)
 count++;orte.add(s.op)
 return s
}
if(process.argv[2]==='--referenz'){
 const root=pathToFileURL(resolve(process.argv[3])+'/')
 const {newGame}=await import(new URL('mission.js',root))
 const {spielen}=await import(new URL('tests/swiss-weg.mjs',root))
 for(let i=1;i<=12;i++){
  const s=newGame(false,'swiss'+String(i).padStart(2,'0'))
  s.difficulty='normal'
  pruefe(JSON.stringify(s))
  spielen(s,0,e=>{if(e.type==='swissSave')pruefe(JSON.stringify(s))})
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
const s=newGame(false,'swiss01')
s.difficulty='normal'
assert(lesen(JSON.stringify(s)))
s.sw.ausbau=2
assert.equal(lesen(JSON.stringify(s)),null)
console.log('Stützpunkte, Kutterausstieg und Versionsprüfung bestanden.')
