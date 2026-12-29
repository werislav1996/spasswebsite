// Gemeinsamer Einschlagpunkt für Druck, Figur, Ton, Spur und Trefferlabor.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {injure,aimHit} from '../combat.js'
import {aufstellung53} from '../trefferhof53.js'
import {koerper,zwischen} from '../impact-pose.js'
import {nachstoss,druckstoss,ruhePose,bodyStep,weaponStep} from '../dienst-sturz.js'
import {len,vec} from '../space.js'
import {restore} from '../save.js'
import './anwesenheit.mjs'

for(const ziel of ['chest','footR']){
 const s=aufstellung53(newGame('combat'),{id:'m82',ladung:'explosive',anzahl:9,haltung:'stand',distanz:6,schutz:false,tempo:1,ziel})
 const meldungen=[]
 for(let i=0;i<23;i++)step(s,{fire:i===12,pressed:i===12,released:i===13},1/120,a=>meldungen.push(a))
 const blut=meldungen.filter(a=>a.type==='blood')
 assert.equal(s.stats.kills,1)
 assert.equal(blut.length,s.stats.hits)
 assert(blut.length>=3)
 for(const id of [1,2]){
  const e=s.enemies[id],h=e.impact.last,visuell=e.impact.spuren.at(-1)
  const a=blut.find(q=>q.target===id),ton=meldungen.find(q=>q.name==='flesh'&&q.detail.target===id)
  const zone=(ziel==='chest'?'arm':'leg')+(id===1?'L':'R')
  assert.equal(visuell.zone,zone)
  assert.equal(h.zone,visuell.zone)
  assert.equal(e.blut51.stellen54[0].ort,zone)
  assert.equal(a.bodyZone,zone)
  assert.equal(ton.detail.ort,visuell.detail)
  assert(len(a.at,h.point)<.0001&&len(ton.pos,a.at)<.0001)
  assert.equal(h.damage,85-e.hp)
 }
}
console.log('Explosivmunition am Oberkörper und Boden: identischer Ort für Figur, Blut, Reaktion und Ton.')

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=cast(new THREE.Scene(),bilder,newGame(false,'tower'))
function szene(){
 const s=newGame(false,'tower'),e=s.enemies[1],log=[]
 s.t=s.uiTime=2
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,state:'combat',vest:0})
 crew.select(s)
 const r=crew.rigs[e.id],emit=a=>log.push(a)
 let serial=0
 function hit(zone,at,id='pistol',schaden=4,optionen={}){
  injure(s,e,schaden,at,id,emit,{owner:'player',serial:++serial,direct:true,velocity:vec(0),
   distance:1,contact:{zone,grade:1},...optionen})
 }
 function bild(gore='uncut',blutmenge=1,low=false){
  const stand=JSON.stringify(e)
  crew.update(s,0,{gore,blutmenge,low})
  r.root.updateMatrixWorld(true)
  r.root.traverseVisible(m=>assert(m.matrixWorld.elements.every(Number.isFinite),m.name))
  assert.equal(JSON.stringify(e),stand)
 }
 return {s,e,r,hit,log,emit,bild,laden:()=>restore(JSON.stringify(s),s.op),
  farbe:g=>r.aufdruck?.find(q=>q.mesh.parent===g)?.daten}
}
for(const direkt of [false,true]){
 const {s,e,r,hit,log,bild,farbe,laden}=szene(),p=koerper(e,s.t)
 const hp=e.hp
 hit('abdomen',p.abdomen,'grenade',4,{environment:true,explosive:true,direct:direkt,source:s.p,
  exposure:{armL:21,legR:16,chest:10,head:5,abdomen:0},druck:4,impuls:.2})
 const zone=direkt?'abdomen':'armL',spuren=e.impact.spuren
 assert.deepEqual(spuren.map(a=>a.zone),direkt?['armL','legR',zone]:['legR','chest',zone])
 assert.deepEqual(spuren.map(a=>a.art),['splitter','splitter','spreng'])
 assert.equal(e.hp,hp-4)
 assert.equal(s.stats.hits,1)
 assert.equal(e.blut51.stellen54.length,1)
 assert.equal(e.blut51.stellen54[0].ort,zone)
 assert.equal(log.filter(a=>a.type==='blood').length,1)
 assert.deepEqual(laden().enemies[e.id].impact.spuren,spuren)
 bild()
 assert.equal(Math.floor(farbe(r.limbs[0].leg).strahl.value[0].w),8)
}
{
 const {s,e,hit,log,laden}=szene(),p=koerper(e,s.t)
 hit('abdomen',p.abdomen,'grenade',300,{environment:true,explosive:true,direct:false,
  exposure:{head:158,chest:170},source:s.p,druck:300,impuls:.2})
 const a=log.find(q=>q.type==='blood')
 assert.equal(a.bodyZone,'chest')
 assert.deepEqual(a.at,p.chest)
 assert.deepEqual(a.kopfOrt56,p.head)
 assert(a.headBreak&&laden())
}
console.log('Verdeckte Zonen, Nebenspuren, direkter Kontakt, zweiter Effektort und unveränderte Trefferzahl geprüft.')

{
 const {s,e,r,hit,bild,farbe,laden}=szene(),p=koerper(e,s.t).chest
 const h=aimHit(s,{...p,z:p.z+1.4},vec(0),2)
 hit('chest',h.at,'m82')
 const alt=structuredClone(e.impact.spuren),vorher=e.impact.spuren[0]
 assert.deepEqual(alt.map(q=>q.art),['gross','aus'])
 s.t=s.uiTime=5
 hit('chest',h.at)
 const [aus,ein]=e.impact.spuren
 assert.deepEqual(vorher,alt[0])
 assert.equal(ein.stufe52,2)
 assert.equal(ein.alt56,2)
 assert.equal(ein.form54,'ausriss')
 assert(ein.r>alt[0].r)
 assert.deepEqual(aus,alt[1])
 bild()
 assert.equal(r.extras.get('Geöffnete Naht 0').userData.vorlage,'Eintrittskragen')
 assert.equal(r.extras.get('Geöffnete Naht 1').userData.vorlage,'Austrittsfalte')
 assert.equal(farbe(r.body).merkmal52.value[1],3301)
 bild('reduced')
 assert(!r.extras.get('Geöffnete Naht 0').visible)
 assert.deepEqual(laden().enemies[1].impact.spuren,e.impact.spuren)
 for(const wert of [ein.zeit+.1,-1,'2',null]){ein.alt56=wert;assert(!laden())}
 delete ein.alt56
 assert(laden())
}
{
 const {s,e,r,hit,bild}=szene()
 for(const unten of [false,true]){
  for(let i=0;i<2;i++){
   const p=koerper(e,s.t)
   hit('armL',unten?zwischen(p.armL,p.handL,.5):zwischen(p.shoulderL,p.armL,.6))
  }
  bild()
  const g=r.extras.get('Stoffkante 1')
  assert(g?.visible&&g.userData.vorlage==='Risssaum')
  assert(g.parent===(unten?r.limbs[1].elbow:r.limbs[1].arm))
  bild('uncut',0,true)
  assert(!g.visible)
 }
}
{
 const {s,e,r,hit,bild,farbe,laden}=szene(),p=koerper(e,s.t).chest
 for(const x of [-.136,-.08,-.021,.035,.161])hit('chest',{...p,x:p.x+x},'pump',1,{serial:6})
 const [q]=e.impact.spuren
 assert.equal(q.koerner.length,21)
 assert.equal(q.stufe52,1)
 assert(q.koerner.some((x,i)=>i%7===1&&Math.abs(x)>.15))
 bild()
 const uniform=farbe(r.body).strahl.value
 assert.deepEqual(uniform.slice(0,4).map(v=>Math.floor(v.w)),[2,9,9,9])
 assert(laden())
}
console.log('Getrocknete Ränder, Material, Ärmel am richtigen Gelenk, Ein- und Austritt und spätes Randkorn geprüft.')

{
 const {s,e,r,hit,bild}=szene(),p=koerper(e,s.t).head
 hit('head',{...p,x:p.x+.165})
 bild()
 assert(r.extras.get('Gelöster Ohrbügel').visible)
}
{
 const {s,e,r,hit,bild,laden}=szene(),p=koerper(e,s.t).head
 e.helmetOff=true
 hit('head',{...p,z:p.z+.155,y:p.y+.095},'m82',310)
 assert.equal(e.impact.last.kopf52,'stirn')
 assert.equal(e.impact.spuren[0].kopf52,'stirn')
 assert(laden())
 bild('uncut',0)
 assert.match(r.extras.get('Kopfbruch').userData.vorlage,/Stirn trocken$/)
 bild('off')
 assert(r.head.visible&&!r.extras.get('Kopfbruch').visible)
}
{
 const {s,e,r,hit,emit,bild,laden}=szene()
 hit('chest',koerper(e,s.t).chest,'pistol',300)
 for(let i=0;i<450;i++){s.t+=1/120;bodyStep(s,e,1/120,emit);weaponStep(s,e,1/120,emit)}
 const p=ruhePose(e),v={x:0,y:-1,z:0},vorher=structuredClone([e.impact.last,s.stats,e.dead])
 assert(nachstoss(s,{...p.head,y:p.head.y+1},v,1.5,{id:'m82',load:'normal'},emit))
 const spur=e.impact.spuren.findLast(q=>q.zone==='head'&&q.kopf52)
 assert.equal(spur.kopf52,e.impact.kopf52)
 bild()
 assert(r.extras.get('Kopfbruch').visible)
 assert.deepEqual([e.impact.last,s.stats,e.dead],vorher)
 s.uiTime=s.t
 const q=ruhePose(e)
 druckstoss(s,{...q.legR,y:q.legR.y+.24},2.2,7)
 const a=e.impact.spuren.at(-1)
 assert.equal(a.art,'spreng')
 assert.equal(a.zone,'legR')
 assert(e.impact.spuren.some(q=>q.art==='splitter'))
 assert.deepEqual([e.impact.last,s.stats,e.dead],vorher)
 assert.deepEqual(laden().enemies[1].impact.spuren,e.impact.spuren)
}
console.log('Helm, Stirn, trockene Silhouette und Nachtreffer ohne erneute Wertung geprüft.')
