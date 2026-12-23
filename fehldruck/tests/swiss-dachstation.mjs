// Isolierte Sitz- und Trefferversuche. Nur hier setzen wir den Fussgänger
// neben den Werkstattwagen und stellen zwei Prüfziele auf. Die vollständigen
// Wegläufe kennen diese Aufstellung nicht.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {achse,eigeneFahrt,fahrzeugSchaden,zivil} from '../swiss-fuhrpark.js'
import {fahrtZiel,fahrtBlick,pruefeFahrt,einsteigen,fahren,bordwaffe} from '../swiss-fahrt.js'
import {dachAchse,dachWaffe,dachProbe,dachDaten} from '../swiss-dachstation.js'
import {angle,len,vec,add,wall,face,stand} from '../space.js'
import {swissRoom} from '../swiss-kulisse-ton.js'
import {benutzt} from '../eingabeart.js'
const dt=1/120,schritte=(s,n,i={})=>{for(let j=0;j<n;j++)step(s,{...i},dt)}
const m=karte('swiss03')
function sitz(id,beschaedigt=false){
 const s=newGame(false,'swiss03')
 s.difficulty='normal'
 const v=s.sw.ride.flotte.find(q=>q.id===id)
 if(id==='car2'){
  assert(einsteigen(s,m));schritte(s,156)
  assert(!s.sw.seat)
  Object.assign(s.p,achse(v,-1.95,0))
  if(beschaedigt)fahrzeugSchaden(s,v,v.maxHP)
  assert.equal(fahrtZiel(s,m)?.id,id)
  assert(einsteigen(s,m));schritte(s,156)
  if(beschaedigt)assert(v.notsystem&&v.hp>0&&v.hp<v.maxHP)
 }
 assert.equal(eigeneFahrt(s),v)
 assert(dachWaffe(v)&&pruefeFahrt(s,m))
 return {s,v,r:s.sw.ride}
}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Speicherstand abgelehnt bei '+s.t)
 assert.deepEqual(q.sw.ride.flug,s.sw.ride.flug)
 return q
}
function falsch(s,edit){
 const kopie=structuredClone(s)
 edit(kopie.sw.ride,kopie)
 assert(!pruefeFahrt(kopie,m))
 assert(!lesen(JSON.stringify(kopie)))
}
const kloten=zivil(newGame(false,'swiss02'))[0]
assert(!dachWaffe(kloten)&&!bordwaffe(kloten))
for(const [art,merkmal] of [['touch','Feuer ziehen'],['pad','RT Feuer'],['tastatur','WASD']]){
 const {s}=sitz('car1'),hinweise=[]
 benutzt('tastatur');schritte(s,24)
 benutzt(art)
 for(let j=0;j<142;j++)step(s,{z:.55},dt,e=>{if(e.type==='hint'&&e.text.includes('Rückblick'))hinweise.push(e.text)})
 assert.equal(hinweise.length,1)
 assert(hinweise[0].includes(merkmal))
}
for(const id of ['car1','car2']){
 const {s,v,r}=sitz(id)
 let heiss
 const anfang=s.t
 for(let j=0;j<720;j++){
  s.t+=dt;s.moveTime=s.t
  fahren(s,m,{fire:!heiss},dt,dt)
  if(v.hot)heiss??=s.t
  if(heiss&&!v.hot)break
 }
 assert(heiss&&!v.hot&&v.heat<=.24)
 assert.equal(r.schuss,id==='car1'?19:8)
 console.log(id,r.schuss,'Schuss ab kaltem Lauf, heiss bei',(heiss-anfang).toFixed(3),'s, Kühlzeit',(s.t-heiss).toFixed(3),'s')
}
for(const id of ['car1','car2']){
 const {s,v,r}=sitz(id,id==='car2')
 const schwer=id==='car2',ereignisse=[],blick=fahrtBlick(s,m)
 assert.equal(swissRoom(s),'cabin')
 step(s,{aim:true,dx:.7,dy:.12,pressed:true,fire:true},dt,e=>ereignisse.push(e))
 const q=r.flug[0],schuss=ereignisse.find(e=>e.type==='shot')
 assert(q&&q.auto===id&&q.art==='car'&&q.nr===1)
 assert(len(q,dachAchse(v).start)<1e-6)
 assert(len(q,schuss.origin)<1e-6&&len(vec(schuss.yaw,schuss.pitch),q.richtung)<1e-6)
 assert(Math.abs(angle(v.turret-s.p.yaw))>.6&&v.zoom)
 assert(fahrtBlick(s,m).fov<blick.fov&&fahrtBlick(s,m).fov>59)
 laden(s)
 falsch(s,r=>r.flug[0].auto=schwer?'car1':'car2')
 falsch(s,r=>r.flug[0].auto='swiss03/verfolger')
 falsch(s,r=>r.flug[0].sek=true)
 falsch(s,r=>r.flug[0].richtung.y+=.15)
 falsch(s,r=>{r.flug[0].x+=20;r.flug[0].quelle.x+=20})
 falsch(s,r=>r.flug.push({...r.flug[0]}))
 falsch(s,(r,s)=>eigeneFahrt(s).dach.seite=4)
 falsch(s,(r,s)=>eigeneFahrt(s).dach.blockiert='nein')
 schritte(s,52,{aim:true})
 assert.equal(fahrtBlick(s,m).fov,59)
 assert(Math.abs(angle(v.turret-s.p.yaw))<1e-5)
 const vor=r.schuss
 step(s,{alt:true,fire:true,aim:true},dt)
 assert(v.look&&!v.zoom&&!v.secondary)
 schritte(s,31,{fire:true,z:1,x:.15})
 assert(v.speed>1.1&&!fahrtZiel(s,m))
 step(s,{alt:true,fire:true},dt)
 schritte(s,48,{fire:true,z:1,x:-.14})
 assert(!v.look&&r.schuss===vor)
 step(s,{},dt)
 schritte(s,36,{aim:true,fire:true,z:1,x:.2})
 assert(r.schuss>vor&&v.steer>.1&&v.speed>1.1&&v.zoom)
 const schwenk=angle(s.p.yaw-v.yaw)
 schritte(s,41,{jump:true})
 assert(Math.abs(angle(s.p.yaw-v.yaw-schwenk))<1e-6&&!v.zoom&&fahrtBlick(s,m).fov===74)
 schritte(s,115,{jump:true})
 const vorRueck=r.schuss
 schritte(s,68,{z:-1,fire:true})
 assert(v.speed<0&&r.schuss>vorRueck)
 schritte(s,145,{jump:true})
 assert.equal(v.speed,0)
 for(let j=0;j<500&&!v.hot;j++)step(s,{fire:true},dt,e=>ereignisse.push(e))
 assert(v.hot&&v.heat===1&&ereignisse.some(e=>e.name==='steamBurst'))
 const beiHitze=r.schuss,geladen=laden(s)
 assert.equal(eigeneFahrt(geladen).heat,1)
 assert(eigeneFahrt(geladen).hot)
 s.mode='paused'
 const pause=JSON.stringify(r)
 schritte(s,35,{fire:true,z:1})
 assert.equal(JSON.stringify(r),pause)
 s.mode='play'
 schritte(s,61,{fire:true})
 assert.equal(r.schuss,beiHitze)
 assert(v.hot)
 schritte(s,402)
 assert(!v.hot&&v.heat<.25)
 schritte(s,13,{fire:true})
 assert(r.schuss>beiHitze)
 schritte(s,8,{inputLocked:true,fire:true})
 const sperre=r.schuss
 schritte(s,31,{fire:true})
 assert.equal(r.schuss,sperre)
 step(s,{},dt);step(s,{fire:true},dt)
 assert.equal(r.schuss,sperre+1)
 assert(einsteigen(s,m));schritte(s,150)
 assert(!s.sw.seat&&fahrtZiel(s,m)?.id===id)
 assert(einsteigen(s,m));schritte(s,151,{fire:true})
 assert.equal(eigeneFahrt(s),v);assert.equal(r.schuss,sperre+1)
 assert.equal(v.zoom,false);assert.equal(v.look,false)
 console.log(id,'Stand, Fahrt, Lenken, Rückwärts, Optik, Rückblick, Hitze, Kontrollen, Pause und Wiedereinstieg bestanden')
}
for(const id of ['car1','car2']){
 const {s,v,r}=sitz(id),anderer=r.flotte.find(w=>w!==v)
 const ziel=s.sw.konvoi.find(w=>w.id==='swiss03/kolonne'),events=[]
 // Nur das Fahrmodul fortsetzen. Keine Bewegung der beiden Messziele.
 function tick(i={}){
  s.t+=dt;s.moveTime=s.t;fahren(s,m,i,dt,dt,e=>events.push(e))
 }
 // Isolierte Blende: Die Unterkante des zweiten Prüfkörpers liegt 18 cm
 // über der Rohrachse. Nur die Verbindung Optik–Mündung ist versperrt.
 s.p.yaw=v.yaw;s.p.pitch=0
 for(let j=0;j<50;j++)tick({aim:true})
 const rohr=dachAchse(v)
 Object.assign(anderer,achse(v,0,-2.6,rohr.basis.y-v.y+.18))
 tick({aim:true,fire:true})
 assert(!wall(s,rohr.basis,rohr.richtung,rohr.lauf+.1).body)
 assert(v.dach.blockiert&&dachProbe(s,v).body?.fahrzeug===anderer.id)
 assert.equal(r.schuss,0)
 for(let j=0;j<40;j++)tick()
 Object.assign(anderer,achse(v,0,-1.07))
 tick({fire:true})
 assert(v.dach.blockiert&&dachProbe(s,v).body?.fahrzeug===anderer.id)
 assert.equal(r.schuss,0)
 Object.assign(anderer,achse(v,0,-14))
 Object.assign(ziel,achse(v,0,-21))
 s.p.pitch=-.112
 for(let j=0;j<48;j++)tick()
 const {start,richtung}=dachAchse(v),treffer=wall(s,start,richtung,32)
 assert.equal(treffer.body?.fahrzeug,anderer.id)
 const hp=anderer.hp,danach=ziel.hp
 tick({fire:true})
 for(let j=0;j<43;j++)tick()
 assert.equal(anderer.hp,hp-dachDaten[id][3])
 assert.equal(ziel.hp,danach)
 const einschlag=events.filter(e=>e.type==='impact')
 assert.equal(einschlag.length,1)
 assert(len(einschlag[0].pos,treffer.at)<.001)
 assert.equal(r.flug.length,0)
 s.p.pitch=.3
 for(let j=0;j<83;j++)tick()
 tick({fire:true})
 for(let j=0;j<12;j++)tick()
 assert.equal(anderer.hp,hp-dachDaten[id][3])
 assert.equal(ziel.hp,danach)
 assert(!r.flug.length||len(r.flug[0],add(r.flug[0].quelle,r.flug[0].richtung,r.flug[0].flug))<.001)
 console.log(id,'Optikblende, Laufsperre, erster Körper, einmaliger Schaden, Einschlag und Fehlschuss bestanden')
}
// Reale Röhre aus dem Kartenplan. Der Wagen passt bis an die Schrammkante,
// der seitlich geschwenkte Lauf dort nicht mehr. In der Mitte trifft derselbe
// Schuss die Wand und erreicht den dahinter aufgestellten Wagen nicht.
for(const id of ['car1','car2']){
 const {s,v,r}=sitz(id),ereignisse=[]
 const e=m.ways.find(w=>w.kind==='tunnel'&&w.b.name==='Notnische West')
 const p={x:(e.a.x+e.b.x)/2,y:(e.a.y+e.b.y)/2,z:(e.a.z+e.b.z)/2,yaw:face(e.a,e.b)}
 const hinter=r.flotte.find(w=>w!==v)
 Object.assign(hinter,achse(p,e.w/2+4,0))
 function stellprobe(abstand){
  Object.assign(v,achse(p,abstand,0),{turret:angle(p.yaw+Math.PI/2),pitch:0})
  Object.assign(s.p,{yaw:v.turret,pitch:0})
  assert(stand(s,v.x,v.y,v.z,1,3.08))
 }
 function tick(fire){
  s.t+=dt;s.moveTime=s.t
  fahren(s,m,{fire,aim:true},dt,dt,e=>ereignisse.push(e))
 }
 stellprobe(e.w/2-1.31);tick(true)
 assert.equal(swissRoom(s),'tube')
 assert.equal(dachProbe(s,v).body.kind,'Tunnelwand')
 assert(v.dach.blockiert&&r.schuss===0)
 stellprobe(0);tick(false)
 const {start,richtung}=dachAchse(v),wand=wall(s,start,richtung,18)
 assert.equal(wand.body.kind,'Tunnelwand')
 assert(!dachProbe(s,v).body)
 tick(true)
 for(let j=0;j<6;j++)tick(false)
 const effekte=ereignisse.filter(e=>e.type==='impact')
 assert.equal(r.schuss,1);assert.equal(r.flug.length,0)
 assert.equal(effekte.length,1);assert.equal(effekte[0].mat,'concrete')
 assert(len(effekte[0].pos,wand.at)<.001&&hinter.hp===hinter.maxHP)
 console.log(id,'Röhre, Hall, freier Aufbau, seitlich blockierte Mündung und Abschirmung durch die Tunnelwand bestanden')
}
