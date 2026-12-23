// B13 · Reale Fahrwerksintegration mit fest gesetzten Startpositionen.
// Für die Abläufe mit KI und Wiederaufnahme läuft zusätzlich mission.step.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {fahren} from '../swiss-fahrt.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {fahrzeugkontakt} from '../swiss-fahrzeugkontakt.js'
import {achse as strecke} from '../swiss-mittelland-achse.js'
import {stand,point,face,clear} from '../space.js'
import {floorAt} from '../layout.js'
import {gangStart,gangSchritt} from '../gang.js'
import {gangPose} from '../gang-gelenke.js'

function probe(id='car1'){
 const s=newGame(false,id==='tank'?'swiss11':'swiss03'),map=karte(s.op)
 s.difficulty='normal'
 const v=s.sw.ride.flotte.find(q=>q.id===id),m=fahrzeugMasse(v.kind)
 for(const w of s.sw.ride.flotte)w.state=w===v?'fahrt':'abgestellt'
 s.sw.seat=s.sw.belegt=id
 const events=[],emit=q=>events.push(q)
 function tick(dt,i={}){
  s.t+=dt;s.moveTime=s.t
  fahren(s,map,i,dt,dt,emit)
 }
 function ziel(längs,quer=0,nr=0){
  const e=s.enemies[nr]
  return Object.assign(e,achse(v,quer,-längs))
 }
 const hits=()=>events.filter(q=>q.type==='blood'&&q.id==='fahrzeug')
 return {s,v,m,map,tick,ziel,hits,events,emit}
}

for(const id of ['car1','car2','tank'])for(const sign of [1,-1])for(const hz of [30,60,120,4]){
 const {s,v,m,tick,ziel,hits,events}=probe(id)
 v.speed=sign*(id==='tank'?2:sign>0?28:9)
 const e=ziel(sign*(m.d/2+.41),-.55),f=ziel(sign*(m.d/2+.41),.55,id==='tank'?1:5)
 for(let i=0;i<hz/2;i++)tick(1/hz,{z:sign})
 assert.equal(hits().length,2,[id,sign,hz])
 assert.equal(new Set(hits().map(q=>q.target)).size,2)
 assert.equal(s.stats.shots+s.stats.hits+s.stats.heads,0)
 assert.equal(s.stats.kills,2)
 assert.equal(events.filter(q=>q.type==='kill').length,2)
 for(const q of [e,f]){
  assert.equal(q.hp,0);assert.equal(q.impact.last.owner,'player')
  assert.equal(Math.sign(q.impact.last.dir.x),sign)
 }
}
{
 // Anfang und Ende liegen ausserhalb der Fahrzeugfläche.
 const {v,tick,ziel,hits}=probe()
 const e=ziel(4,1.32),f=ziel(4,-1.34,5)
 v.speed=35;tick(.3,{z:1})
 assert(v.x>10&&e.x<v.x-3)
 assert.equal(hits().length,1)
 assert(!e.hp&&f.hp===85)
}
{
 const {s,v,tick,ziel,hits}=probe()
 const e=ziel(2.7)
 v.speed=2;tick(.05,{z:.1})
 assert.equal(hits().length,1)
 assert(e.hp>0&&e.hp<85&&e.stun>s.t&&e.push>0)
 const rest=e.hp
 for(let j=0;j<30;j++)tick(1/60,{z:.05})
 v.speed=0;for(let j=0;j<20;j++)tick(.05)
 assert.equal(e.hp,rest)
 v.speed=-3;tick(.5,{z:-.3})
 assert(!v.kontakte)
 v.speed=3;tick(.4,{z:.1})
 assert.equal(hits().length,2)
}
{
 const {s,v,ziel}=probe()
 const e=ziel(2.71)
 v.speed=2;e.stun=2
 for(let j=0;j<6;j++)step(s,{z:.15},1/60)
 assert(e.x>2.71&&stand(s,e.x,e.y,e.z,.26)&&e.stun>=2)
 assert.deepEqual(v.kontakte,[0])
 const q=lesen(JSON.stringify(s))
 assert(q)
 step(q,{z:.15},1/60)
 assert.equal(q.enemies[0].hp,e.hp)
 for(const bad of [[0,0],[-1],['0'],[s.enemies.length],null,3]){
  v.kontakte=bad;assert.equal(lesen(JSON.stringify(s)),null)
 }
 delete v.kontakte;assert(lesen(JSON.stringify(s)))
}
{
 const {s,v,tick,ziel,hits}=probe()
 const e=ziel(3)
 for(const [j,props] of [{board:'car1'},{ally:true},{kind:'civilian'},{onCall:true},{ko:true},{hp:0},{resigned:true},{escaped:true},{schlaf:true},{y:4},{y:-3}].entries()){
  const f=s.enemies[5+j];Object.assign(f,{x:e.x,y:e.y,z:e.z},props)
 }
 v.speed=14;tick(.22,{z:1})
 assert.deepEqual(hits().map(q=>q.target),[0])
}
{
 const {v,tick,ziel,hits}=probe('tank')
 ziel(3.8);v.speed=0
 for(let j=0;j<75;j++)tick(1/30,{x:1})
 assert.equal(hits().length,0)
}
for(const [z,weg,kurve] of [[2,false,false],[2.12,true,false],[8,true,true]]){
 // Ein seitlich stehender zweiter Wagen blockiert zuerst beide Ansätze,
 // dann nur die Kurve. Erst die freie Kurve streift das äussere Ziel.
 const {s,v,tick,hits,ziel}=probe()
 Object.assign(s.sw.ride.flotte[1],{x:4,z})
 ziel(3.15,1.43)
 ziel(3,0,5)
 v.steer=1;v.speed=12;tick(.1,{z:1,x:1})
 assert.equal(v.x>1,weg)
 assert.equal(v.z>.01,kurve)
 assert.deepEqual(hits().map(q=>q.target),kurve?[0,5]:weg?[5]:[])
}
{
 // Isolierte Sichtprobe durch die reale Wand der Mosterei. Selbst eine
 // künstlich darüber hinaus gesetzte Endpose gibt das Ziel nicht frei.
 const {s,v,map,ziel,hits,emit}=probe('car2')
 const b=map.solids.find(q=>q.id==='Mosterei'),a=b.winkel
 const vor={x:b.x-21*Math.cos(a),y:b.low,z:b.z-21*Math.sin(a),yaw:a+Math.PI/2}
 Object.assign(v,achse(vor,0,-36))
 const e=ziel(0)
 assert(!clear(s,{...vor,y:vor.y+1},{...e,y:e.y+1}))
 fahrzeugkontakt(s,v,vor,1.2,emit)
 assert.equal(hits().length,0)
}
{
 const {s,v,map,tick,ziel,hits}=probe('car2')
 const a=strecke(null,map.mittellandWege.ufer),t=a.km('Steilhang')+15
 const p=point(a.ort(t))
 Object.assign(v,p,{speed:13,yaw:face(p,point(a.ort(t+1)))})
 const e=ziel(3.3)
 e.y=floorAt(e.x,e.z,v.y,s)
 tick(.1,{z:.5})
 assert(Math.abs(v.y-p.y)>.001)
 assert.equal(hits().length,1)
}
// V6 · Seitwärtsschritte quer zur Fahrspur und Kontakt auf dem echten Boden.
for(const sign of [1,-1])for(const hz of [30,60,120]){
 const {s,m,v,tick,ziel,hits,emit}=probe()
 const e=ziel(sign*(m.d/2+.73),-.65)
 e.yaw=v.yaw
 v.speed=sign*1.25
 let belastet=0
 for(let i=0;i<hz*.65;i++){
  gangStart(s)
  if(!hits().length)e.z+=1.45/hz
  tick(1/hz,{z:sign*1.25/(sign>0?35:9)})
  gangSchritt(s,1/hz,emit)
  for(const f of gangPose(e)?.fuesse||[])if(f.boden){
   assert(Math.abs(f.sohle-floorAt(f.x,f.z,f.sohle,s))<.01)
   belastet++
  }
 }
 assert(belastet>0&&e.hp>0)
 assert.equal(hits().length,1,[sign,hz])
 assert.equal(s.stats.shots+s.stats.hits,0)
}
// Der langsame Stoss bewegt die Wache über displacement. Dieselbe
// Begegnung darf nach dem Schub bei keiner Bildrate neu beginnen.
for(const id of ['car1','tank']){
 const {m,tick,ziel,hits,v}=probe(id)
 ziel(m.d/2+.30);v.speed=-1;tick(.1,{z:-.1})
 assert.equal(hits().length,0,id+' entfernt sich bereits')
 for(const tempo of [.25,1,1.2])for(const hz of [30,60,120]){
  const {s,m,v,emit,hits,ziel}=probe(id)
  const e=ziel(m.d/2+.35)
  e.stun=10;v.speed=tempo
  for(let j=0;j<2*hz;j++)step(s,{z:tempo/(id==='tank'?13.4:35)},1/hz,emit)
  assert.equal(hits().length,1,[id,tempo,hz])
  assert(e.hp>0)
 }
}
console.log('B13 · 24 Fahrten mit je zwei Treffern, Streifkontakt, Trennung, KI, Laden, Schutz, Kurve, Wand und Gefälle bestanden')
