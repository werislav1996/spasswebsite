// Alle drei Ebenen unter echter Spielsteuerung. Die Fahrt benutzt dieselbe
// Zeitbasis wie die HQ-Aufzüge. Kein Teleport innerhalb der Wegprüfungen.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {werkhof,tore,hofBoden,randX,randZ,kanalZ,ausserhalbHof} from '../werkhof-plan.js'
import {haeuser87,leitern87,aufzug87,schaechte87,bruecken87} from '../werkhof-stadt87.js'
import {laufweg87} from '../werkhof-karte80.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {impact} from '../environment.js'
import {clear,move,stand,obstacle} from '../space.js'

assert.deepEqual([randX,randZ,kanalZ],[160,130,138])
for(const a of [-1,1]){
 assert(!ausserhalbHof(a*160,a*130))
 assert(ausserhalbHof(a*160.1,a*130))
 assert(ausserhalbHof(a*160,a*130.1))
}
const s=werkhofStart(newGame(),71),ton=[]
const emit=e=>{if(e.type==='sound')ton.push(e.name)}
const nah=(a,b)=>assert(Math.abs(a-b)<.001,a+' ≠ '+b)
function ort(x,y,z){
 assert(stand(s,x,y,z),[x,y,z].join(','))
 nah(hofBoden(x,z,y,s.damage,s.hof),y)
 Object.assign(s.p,{x,y,z,ground:true,vy:0})
}
function gehen(x,y,z){
 const p=s.p,n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)*7))
 const dx=(x-p.x)/n,dz=(z-p.z)/n
 for(let i=0;i<n;i++)move(s,p,dx,dz)
 assert(Math.hypot(p.x-x,p.y-y,p.z-z)<.001,JSON.stringify({ziel:[x,y,z],ist:[p.x,p.y,p.z]}))
}
function fahren(x,y,z){
 s.hof.bis=s.hof.zeit+90
 assert.equal(focus(s)?.key,'schacht85')
 step(s,{use:true},1/60,emit)
 assert(s.hof.fahrt84)
 for(let i=0;i<300&&s.hof.fahrt84;i++)step(s,{},1/60,emit)
 step(s,{},1/60,emit)
 assert(!s.hof.fahrt84&&s.p.ground)
 nah(s.p.y,y);nah(s.p.x,x);nah(s.p.z,z)
}
// Von 189 Blickpunkten aus sind alle Startpunkte gedeckt. Für die
// reale Silhouettenprüfung bleibt pro Seite mindestens ein ganzer
// Einstieg frei, selbst beim Blick von einer äusseren Dachkante.
for(const {x:u,z:v,n=1,deck=0,name,w,d} of haeuser87){
 for(const k of [-1,0,1])for(const l of [-1,0,1]){
  const a={x:u+k*(w/2-.41),z:v+l*(d/2-.41),y:n*4+deck+1.72}
  const gedeckt=(x,z)=>[.22,1.92].every(y=>!clear(s,a,{x,z,y},.03,true))
  for(const gruppe of Object.values(tore)){
   assert(gruppe.every(([x,z])=>gedeckt(x,z)),JSON.stringify({name,a,gruppe}))
   assert(gruppe.some(([x,z])=>gedeckt(x-.44,z)&&gedeckt(x+.44,z)),JSON.stringify({name,a,gruppe}))
  }
 }
}
for(const {x,z,oben,y} of leitern87.concat(aufzug87)){
 ort(x,0,z);fahren(oben,y,z);fahren(x,0,z)
}
assert.equal(ton.filter(q=>q==='hofLift84').length,aufzug87.length*2)
for(const {x,z} of schaechte87){
 ort(x,0,z);fahren(x,-3.2,z);fahren(x,0,z)
}
// Die Schächte sind mit den vier alten Versorgungsästen verbunden.
for(const weg of [
 [[-38,-112],[-40,-112],[-40,-65]],
 [[-38,-112],[-40,-112],[-40,-111],[-136,-111],[-136,-19],[-82,-19]],
 [[-19,105],[-40,105],[-40,64]],
 [[-19,105],[137,105],[137,1],[137,-19],[78,-19]]
]){
 ort(weg[0][0],-3.2,weg[0][1])
 for(const [x,z] of weg.slice(1))gehen(x,-3.2,z)
}
for(const {x,z,n=1,deck=0} of haeuser87){
 for(let j=0;j<=n;j++)ort(x,deck+j*4,z)
}
// Der Zug ist in voller Länge begehbar, der Frachter über Rampe und
// Kaibrücke. Die ersten beiden Wohnungen haben Innenräume in jedem Stock.
ort(-81,0,-112);gehen(-23,0,-112)
ort(1,0,97);gehen(1,4,109);gehen(1,4,114);gehen(47,4,114)
for(const [l,r,a,b,y] of bruecken87){
 const x=(l+r)/2,z=(a+b)/2,quer=r-l>b-a
 ort(quer?l-1:x,y,quer?z:a-1);gehen(quer?r+1:x,y,quer?z:b+1)
}
ort(-4,0,-26)
const route=laufweg87(s,{x:-4,y:0,z:-121})
assert(route.weg.length>=95&&route.text.includes('28 s'))
// LKW-Trajektorien enden an den Relais. Freier Korridor für Ladefläche,
// Achsen und Kabine, einschliesslich niedriger Dächer und neuer Gassen.
for(const [l,r,a,b] of [[-4,-4,-70,-23],[-45,-45,21,68],[-86,-15,-16,-16],[15,82,-16,-16]]){
 const k=werkhof.solids.find(q=>q.y+q.h/2>.05&&q.y-q.h/2<3.4&&l-q.w/2-1.8<q.x&&r+q.w/2+1.8>q.x&&a-q.d/2-1.8<q.z&&b+q.d/2+1.8>q.z)
 assert.equal(k,undefined)
}
const teile=werkhof.bruch.filter(q=>q.damageId.startsWith('hof-stadt87-'))
assert.equal(new Set(teile.map(q=>q.damageId)).size,teile.length)
assert.equal(teile.filter(q=>q.steg86).length,bruecken87.length+2)
for(const b of teile){
 assert(obstacle(s,b))
 impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'grenade',staerke:9},emit)
 assert(!obstacle(s,b),b.damageId)
 if(b.steg86)assert(hofBoden(b.x,b.z,b.high,s.damage,s.hof)<b.high-.5,b.damageId)
}
const daten=new Map()
globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
assert(starten(s));s.hof.lauf=s.hof.plan.menge
hofSchritt(s,1/120,emit)
assert.equal(s.hof.phase,'pause')
assert.equal(sichern(s),'gespeichert')
const neu=fortsetzen()
for(const q of teile)assert.equal(neu.damage[q.damageId].level,1,q.damageId)
console.log('8.7b · 320 × 260 m, '+haeuser87.length+' Gebäude, '+bruecken87.length+' Dachwege, Panzerzug, Frachter, vier UG-Verbindungen, fünf Aufzüge, vier Leitern und '+teile.length+' gespeicherte Trümmer geprüft')
