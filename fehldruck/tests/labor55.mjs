import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {injure} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {stand,clear,eyes} from '../space.js'
import {aufstellung53,aufnahme53,schaden54,standbild53,zeitachse55} from '../trefferhof53.js'
const dt=1/120
function versuch(opts={}){
 const s=aufstellung53(newGame('combat'),{id:'pistol',ladung:'normal',distanz:6,haltung:'stand',anzahl:1,tempo:1,ziel:'chest',...opts})
 const b=aufnahme53(),emit=a=>b.event(s,a),e=s.enemies[0]
 function tick(n,start=-1,puls=-1){
  for(let i=0;i<n;i++){
   step(s,{fire:i===start,pressed:i===start,released:start>=0&&i===start+1,alt:i===puls},dt,emit)
   b.bild(s)
  }
 }
 function hit(ziel,wert){
  injure(s,ziel,wert,koerper(ziel,s.t).chest,'pistol',emit,
   {direct:true,owner:'player',serial:Math.round(s.t/dt),contact:{zone:'chest',grade:1}})
 }
 return {s,e,b,tick,hit}
}
for(const distanz of [3,6,12,20])for(const anzahl of [20,40]){
 const {s,tick}=versuch({distanz,anzahl,haltung:'sprint'})
 assert.equal(s.enemies.length,anzahl)
 for(const e of s.enemies)for(const dx of [-.59,0,.59])assert(stand(s,e.x+dx,0,e.z,.36,1.76))
 tick(100,12)
 assert(s.enemies.every(e=>Number.isFinite(e.hp+e.x+e.z)))
}
for(const distanz of [3,6,12,20])for(const anzahl of [1,3,9,20,40]){
 const {s}=versuch({distanz,anzahl,haltung:'deckung',material:'glass'})
 const a=eyes(s.p)
 assert(stand(s,a.x,0,a.z,.41))
 const platten=s.platten55
 delete s.platten55
 for(const [i,b] of platten.entries()){
  for(const x of [b.left,b.x,b.right])for(const y of [.14,b.high])
   assert(clear(s,a,{x,y,z:b.z},.04),[distanz,anzahl,i,x,y])
  assert(clear(s,a,koerper(s.enemies[i],s.t).head,.04))
 }
}
for(const distanz of [3,6,12,20])for(const material of ['glass','wood','concrete','metal']){
 const {s,e,tick,b}=versuch({distanz,material,haltung:'deckung'})
 const p=koerper(e,s.t),a=eyes(s.p),w=s.platten55[0]
 assert(clear(s,a,p.head)&&!clear(s,a,p.chest)&&!clear(s,a,p.footL),[distanz,material])
 assert(!stand(s,w.x,0,w.z))
 tick(48,12)
 if(material==='glass'){
  assert(s.damage[w.damageId]?.level&&e.hp<85&&e.hp>48,[distanz,e.hp])
  assert(stand(s,w.x,0,w.z))
  assert(!standbild53(b.serie[0]).damage[w.damageId])
  assert(standbild53(b.serie.at(-1)).damage[w.damageId])
 }else assert.equal(e.hp,85)
}
{
 const {s,e,tick}=versuch({haltung:'deckung',material:'concrete',ziel:''})
 tick(48,12)
 assert.equal(e.hp,85,'Bei Zielpunkt Mitte trifft die Kugel die Deckung')
}
{
 const {s,e,tick}=versuch({id:'m82',haltung:'deckung',material:'wood'})
 tick(82,12)
 assert(e.hp<85)
}
for(const distanz of [6,12])for(const material of ['wood','concrete','glass','metal']){
 const {s,b}=versuch({id:'alpenblick',haltung:'deckung',material,distanz,ziel:''})
 const gemeldet=[]
 for(let i=0;i<164;i++){
  step(s,{fire:i>=12&&i<158,pressed:i===12,released:i===158},dt,q=>{b.event(s,q);gemeldet.push(q)})
  b.bild(s)
 }
 if(distanz===6)assert(gemeldet.some(q=>q.type==='hint'&&q.text.includes('ab 7 m')))
 assert.equal(gemeldet.some(q=>q.type==='shot'&&q.id==='alpenblick'),distanz===12,material)
}
for(const verletzt of [false,true]){
 const {s,e,b,tick,hit}=versuch({id:'taser'})
 if(verletzt)hit(e,12)
 tick(120,12,80)
 assert(e.ko&&e.hp===0)
 assert.equal(schaden54(s),verletzt?12:0)
 assert.equal(b.serie.at(-1).ko,1)
 assert(b.text.includes('Betäubt')&&b.text.endsWith((verletzt?73:85)+' LP'),b.text)
}
{
 const {s,e,b,hit,tick}=versuch({anzahl:3})
 s.blutverlust51=true
 tick(10);hit(e,45);tick(38);hit(s.enemies[1],18);tick(1092)
 const letzte=b.serie.at(-1)
 assert.equal(letzte.fokus,1)
 assert.equal(letzte.blut,9)
 assert.equal(letzte.schaden,72)
 assert.equal(letzte.schaden,schaden54(s))
 assert.equal(standbild53(letzte).enemies[0].hp,e.hp)
}
{
 const a=versuch(),b=versuch({id:'m1911'})
 a.tick(200,14);b.tick(300,114)
 const filme=[a.b.serie,b.b.serie],achse=zeitachse55(filme)
 const bilder=filme.map(r=>r.find(f=>f.marken.includes('Schuss')))
 assert(bilder[1].t-bilder[0].t>.8)
 assert.equal(achse.anteil(0,bilder[0].t),achse.anteil(1,bilder[1].t))
 assert.equal(achse.wechseln(0,1,bilder[0].t),bilder[1].t)
 for(const [i,bild] of bilder.entries()){
  assert(Math.abs(achse.zeit(i,achse.anteil(i,bild.t))-bild.t)<1e-6)
  assert(filme[i].some(f=>f.marken.some(k=>k.includes('Brust'))))
 }
}
console.log('20/40 Ziele, vier Distanzen, vier Materialien, Durchschuss, Taser, Fokuswechsel und Schusssynchronisation geprüft.')
