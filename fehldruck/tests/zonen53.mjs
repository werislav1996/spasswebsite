// node tests/zonen53.mjs · Kontaktfolge, Shader, Restglieder und Physik.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {koerper,zwischen} from '../impact-pose.js'
import {validImpact} from '../impact-bestand.js'
import {restore} from '../save.js'
import {stuecke53,traeger53} from '../impact-zonen.js'
import {nachstoss,ruhePose,bodyStep,weaponStep,validateFalls,druckstoss} from '../dienst-sturz.js'
import {dist,add,vec} from '../space.js'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const {createFX}=await import('../fx.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=cast(new THREE.Scene(),bilder,newGame(false,'tower'))
const dt=1/120,stumm=()=>{},unten={x:0,y:-1,z:0}
function szene(){
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=2
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,state:'combat'})
 crew.select(s)
 const r=crew.rigs[e.id]
 function hit(zone,at,id='m82',schaden=6,zusatz={}){
  injure(s,e,schaden,at,id,stumm,{owner:'player',direct:true,velocity:vec(0),distance:1,
   contact:{zone,grade:1},...zusatz})
  return e.impact.last
 }
 function bild(gore='extreme',blutmenge=1){
  const vor=JSON.stringify(e)
  crew.update(s,0,{gore,blutmenge})
  assert.equal(JSON.stringify(e),vor)
  r.root.updateMatrixWorld(true)
  r.root.traverseVisible(m=>assert(m.matrixWorld.elements.every(Number.isFinite),m.name))
 }
 const laden=()=>restore(JSON.stringify(s),s.op)
 const farbe=g=>r.aufdruck?.find(q=>q.mesh.parent===g)?.daten
 return {s,e,r,hit,bild,laden,farbe}
}
{
 const {s,e,r,hit,bild,laden,farbe}=szene(),p=koerper(e,s.t).chest
 for(let i=0;i<22;i++){
  const q={...p,x:p.x-.18+i%6*.07,y:p.y-.15+Math.floor(i/6)*.07}
  hit('chest',q,i?'pistol':'m82',1,{serial:i})
 }
 assert.equal(e.impact.spuren.length,16)
 assert.equal(e.impact.spuren[0].art,'gross')
 assert.deepEqual(laden().enemies[1].impact.spuren,e.impact.spuren)
 e.impact.spuren.push(e.impact.spuren[0]);assert(!laden());e.impact.spuren.pop()
 bild()
 const shader=farbe(r.body)
 assert.equal(shader.anzahlSpuren.value,16)
 assert.equal(shader.stelle.value.length,16)
 assert.equal(shader.strahl.value.length,16)
 assert.equal(shader.merkmal52.value.length,16)
 const wert=shader.strahl.value[0],frisch=wert.w%1
 s.t+=7;bild()
 const trocken=wert.w%1
 assert(trocken>0&&trocken<frisch)
 s.t+=25;bild()
 assert.equal(wert.w,5)
 e.verbandZone='chest';e.verbandAt=s.t;e.verbandTeil='chest'
 s.t+=4;bild()
 const binde=r.extras.get('Druckverband'),alt=farbe(binde).strahl.value[0].w
 assert.equal(farbe(binde).merkmal52.value[0],0)
 hit('chest',koerper(e,s.t).chest,'pistol')
 bild()
 assert(farbe(binde).strahl.value[0].w>alt)
 assert.equal(farbe(binde).merkmal52.value[0],4)
 e.verbandAt=s.t;bild()
 assert.equal(farbe(binde).merkmal52.value[0],0)
}
console.log('16 priorisierte Stellen bis zum Shader, Altersstufen, erneuter Kontakt auf der Binde und gültige Spielstände.')
for(const zone of ['armL','armR','legL','legR']){
 const {s,e,r,hit,bild,laden,farbe}=szene()
 const arm=zone.startsWith('arm'),nah=(arm?'shoulder':'thigh')+zone[3],fern=(arm?'hand':'foot')+zone[3]
 const ende=arm?'hand':'foot',mitte=arm?'forearm':'shin'
 const letzte=zone+':'+ende,mittle=zone+':'+mitte
 hit(zone,koerper(e,s.t)[fern])
 const spitze=e.parts[zone]
 assert.equal(traeger53(e,zone,true,false),undefined)
 assert.equal(traeger53(e,zone,true,true),zone)
 assert(laden())
 bild()
 for(let i=0;i<13;i++){s.t+=dt;weaponStep(s,e,dt,stumm)}
 const p=koerper(e,s.t)
 hit(zone,zwischen(p[zone],p[fern],.5))
 assert.equal(e.impact.schnitt52[zone],mitte)
 assert.equal(e.parts[letzte],spitze)
 assert.equal(traeger53(e,zone,true,true),letzte)
 assert.equal(stuecke53(e,zone).spitze,false)
 assert(laden())
 bild()
 const q=koerper(e,s.t)
 hit(zone,zwischen(q[nah],q[zone],.55))
 assert(!e.impact.schnitt52?.[zone])
 assert.equal(traeger53(e,zone,true,false),mittle)
 assert.equal(traeger53(e,zone,false,false),zone)
 assert.deepEqual(Object.keys(e.parts),[letzte,mittle,zone])
 assert.deepEqual(laden().enemies[1].parts,e.parts)
 assert(validateFalls(s,e)&&validImpact(s,e))
 bild()
 const lose=name=>r.extras.get('Lose Teile · '+name)
 assert(lose(letzte).ende.visible&&farbe(lose(letzte).ende))
 assert(lose(mittle).bend.children[0].visible&&!lose(mittle).ende.visible)
 assert(lose(zone).base.children[0].visible&&!lose(zone).bend.children[0].visible&&!lose(zone).ende.visible)
 bild('reduced')
 assert(!lose(letzte).visible&&!lose(mittle).visible&&!lose(zone).visible)
 e.parts[zone+':falsch']=spitze
 assert(!laden())
}
console.log('Hand oder Fuss, mittleres und oberes Segment auf allen vier Seiten. Getrennte Weltorte ohne doppelte Geometrie.')
{
 const {s,e,r,hit,bild}=szene(),p=koerper(e,s.t)
 hit('head',p.head,'m82',320)
 assert.equal(e.impact.bruch53,'gross')
 const geometrien=new Set()
 for(const art of ['druck','garbe','gross','punkt']){
  e.impact.bruch53=art
  bild()
  const g=r.extras.get('Kopfbruch')
  assert(g.visible&&!r.head.visible)
  geometrien.add(g.children[0].geometry.attributes.position.count)
  bild('full',0)
  assert(r.extras.get('Kopfbruch').userData.vorlage.endsWith('trocken'))
  bild('off')
  assert(r.head.visible&&!r.extras.get('Kopfbruch').visible)
 }
 assert.equal(geometrien.size,4)
 const extra=()=>r.extras.get('Kopfbruch').children[0].geometry.attributes.position.count
 e.impact.kopf52='kinn';bild()
 const normal=extra()
 e.impact.kopf52='wange';bild()
 const seite=extra()
 assert(seite>normal)
 e.russ={anchor:'chest',stufe:3,seit:s.t,zonen52:{chest:3}}
 bild()
 assert(extra()>seite)
 bild('off')
 assert(r.head.visible&&!r.extras.get('Kopfbruch').visible)
 e.impact.bruch53='falsch';assert(!validImpact(s,e))
}
{
 const {s,e,hit}=szene(),p=koerper(e,s.t)
 const scene=new THREE.Scene(),fx=createFX(scene),o={gore:'off'}
 const stifte=scene.getObjectByName('Druckfarbe und Hülsen').children.find(m=>m.isInstancedMesh&&m.geometry.type==='CylinderGeometry')
 const zeichnen=()=>{fx.update(s,0,o);return stifte.count}
 const vorher=zeichnen()
 for(const [detail,at,id] of [['hand',p.handL,'nail'],['forearm',zwischen(p.armL,p.handL,.48),'bow'],['upperarm',zwischen(p.shoulderL,p.armL,.68),'rivet']])
  fx.event(s,{type:'blood',id,bodyZone:'armL',detail,at,target:e.id,velocity:vec(0)},o)
 assert.equal(zeichnen(),vorher+3)
 hit('armL',p.handL)
 assert.equal(zeichnen(),vorher+2)
 const u=koerper(e,s.t)
 hit('armL',zwischen(u.armL,u.handL,.5))
 assert.equal(zeichnen(),vorher+1)
 o.film53=true
 s.enemies[e.id]=structuredClone(e)
 assert.equal(zeichnen(),vorher+1)
 s.enemies[e.id].generation=(e.generation||0)+1
 assert.equal(zeichnen(),vorher)
}
{
 const s=newGame('combat'),e=s.enemies[1]
 s.probe53={schutz:true}
 s.t=2
 Object.assign(e,{x:18,y:0,z:52,yaw:Math.PI,state:'combat',visor:2})
 Object.assign(s.p,{x:18,z:55})
 crew.select(s)
 const r=crew.rigs[e.id]
 function visier(){
  injure(s,e,14,koerper(e,s.t).head,'pistol',stumm,{direct:true,owner:'player',velocity:vec(0),contact:{zone:'head',grade:1}})
  s.t+=.035
  crew.update(s,0,{gore:'full'})
 }
 visier()
 assert(r.visor.visible&&e.visor===1)
 const d=r.aufdruck.find(q=>q.mesh.parent===r.visor).daten
 assert.equal(d.merkmal52.value[0],10)
 assert(d.stelle.value[0].y>=.059&&d.stelle.value[0].y<=.121)
 assert(r.visor.rotation.x>-.24)
 visier()
 assert(!r.visor.visible&&!e.visor)
 assert(r.extras.get('Gebrochenes Visier').visible)
}
console.log('Vier Bruchsilhouetten, reduzierte Darstellung und anhaftende Projektile je verbleibendem Abschnitt.')
{
 const {s,e,hit,laden}=szene()
 hit('chest',koerper(e,s.t).chest,'pistol',300)
 for(let i=0;i<456;i++){s.t+=dt;bodyStep(s,e,dt,stumm);weaponStep(s,e,dt,stumm)}
 const konto=()=>structuredClone([e.impact.last,e.hp,e.dead,e.drop.gun,s.stats,s.energy])
 const alt=konto(),p=ruhePose(e)
 druckstoss(s,add(p.chest,unten,-.54),2.1,7)
 assert(e.impact.spuren.some(a=>a.art==='spreng'))
 assert.deepEqual(konto(),alt);assert(laden())
 for(let i=0;i<500;i++){s.t+=dt;bodyStep(s,e,dt,stumm);weaponStep(s,e,dt,stumm)}
 const q=ruhePose(e)
 assert(nachstoss(s,add(q.handR,unten,-.37),unten,.47,{id:'m82'},stumm))
 assert.equal(e.impact.schnitt52.armR,'hand')
 for(let i=0;i<500;i++){s.t+=dt;bodyStep(s,e,dt,stumm);weaponStep(s,e,dt,stumm)}
 const z=ruhePose(e),mitte=zwischen(z.armR,z.handR,.42)
 assert(nachstoss(s,add(mitte,unten,-.37),unten,.47,{id:'m82'},stumm))
 assert.equal(e.impact.schnitt52.armR,'forearm')
 assert(e.parts['armR:hand'])
 assert.deepEqual(konto(),alt);assert(laden())
}
{
 const {s,e}=szene(),b=s.enemies[0]
 for(const q of [e,b])Object.assign(q,{x:16,y:0,z:21,hp:0,yaw:0,dead:s.t,state:'dead',fallStyle:'back',fall:0,push:1})
 for(let i=0;i<95;i++){
  s.t+=dt
  for(const q of [e,b]){
   bodyStep(s,q,dt,stumm)
   assert(validateFalls(s,q))
  }
 }
 assert(dist(ruhePose(e).hip,ruhePose(b).hip)>.19)
}
console.log('Nachträglicher Druck, Folgetreffer und weicher Kontakt ohne zweite Wertung.')
