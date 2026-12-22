// Isolierte Reproduktion des fehlenden Kartenanschlusses, keine zusätzliche
// Beute im Spiel. Die einzigen Veränderungen betreffen dieses Testverfahren.
// swiss-einsatz.js · vorbereiten() initialisiert lose Waffen nur in Zürich.
// pickups.js · update() wählt waffenorte nur für swiss01.
// save.js · pruefeSwissBestand() und inventory() verlangen auf swiss09
// exakt null freie Fundobjekte und die ursprüngliche Zahl an Exemplaren.
import assert from 'node:assert/strict'
import {newGame,focus,step,available} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {fundorte} from '../swiss-versorgung.js'
import {makeGun} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {face,eyes,dist,stand,move} from '../space.js'
import {hurt} from '../combat.js'

const m=karte('swiss09'),dt=1/120
assert.equal(m.name,'Weisser Tod')
for(const [raum,id,x,y,z] of [['Pistenwerk','pump',-52.1,0,-19.7],['Trockenraum','uzi',419.1,136,-21.7]]){
 const ort=m.id+'/'+raum+'/waffe',key='oberalp-'+id
 assert(fitsSlot(id,1)&&fitsSlot(id,2))
 const start=()=>{
  const s=newGame(false,m.id)
  s.difficulty='normal'
  fundorte(s)
  assert.deepEqual(s.w.slots.map(g=>g.id),['pistol','mp5','sg550'])
  assert.deepEqual(s.items,{})
  assert(lesen(JSON.stringify(s)))
  return s
 }
 // Die Kontrollprobe unterscheidet sich in genau einem Eintrag von
 // s.items. Schon vor irgendeinem Tausch lehnt der echte Leser sie ab.
 const s=start(),db=new Map()
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},k=lauf(speicher)
 assert(k.schreibe(s))
 s.items[key]=makeGun(id)
 assert.equal(lesen(JSON.stringify(s)),null,ort+' Zusatzbestand wird inzwischen unterstützt, Test anpassen')
 assert.equal(k.schreibe(s),false)
 hurt(s,500,{x:0,y:0,z:0},()=>{})
 assert.equal(s.mode,'dead')
 assert.deepEqual(lauf(speicher).weiter().items,{},'Letzter gültiger Stand bleibt erhalten')
 // Unter der Karten-ID sucht available() nur bei der Versorgung. Für die
 // getrennte F-Probe verwenden wir deshalb den kurzen Interaktionsschlüssel.
 const ziel={x,y:y+.78,z}
 assert(!available(start(),ort))
 assert(!Object.hasOwn(m.spots,key))
 m.spots[key]=[x,ziel.y,z]
 try{
  for(const frei of [false,true]){
   const q=start(),p=q.p
   Object.assign(p,{x,y,z:z-1.32})
   assert(stand(q,x,y,p.z))
   p.yaw=face(p,ziel);p.pitch=Math.atan2(ziel.y-eyes(p).y,dist(p,ziel))
   const waffe=q.items[key]=makeGun(id),alt=q.w.slots[1]
   if(frei)q.w.slots[2]=null // Nur die Wahl eines freien Platzes isolieren.
   const angebot=focus(q)
   assert.equal(angebot?.key,key)
   assert.match(angebot.text,frei?/nehmen/:/gegen MP5 tauschen/)
   // Ablehnen, weggehen und wiederkommen. Der Griff löst immer erst auf F aus.
   for(let j=0;j<42;j++)move(q,p,0,-.04)
   assert.notEqual(focus(q)?.key,key)
   for(let j=0;j<42;j++)move(q,p,0,.04)
   assert.equal(focus(q)?.key,key)
   assert.equal(q.items[key],waffe)
   assert.equal(q.w.slots[1],alt)
   step(q,{use:true},dt)
   assert.equal(q.w.slots[frei?2:1],waffe)
   assert.equal(q.items[key],frei?null:alt)
   assert.equal(lesen(JSON.stringify(q)),null)
   console.log(ort,angebot.text,'· nur Testobjekt, Speichern verweigert')
  }
 }finally{delete m.spots[key]}
}
console.log('Nachgewiesene Einschränkung · swiss09 speichert keine zusätzliche Fundwaffe.')
