// Lokale Stand-, Bedien- und Bestandsproben. Spielerposition und Inventarlücken
// sind Testeingaben. Aufnahme, Tausch, Schaden und Laden laufen über das Spiel.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {fundorte,entnehmen,menge,erreichbar,fundziel} from '../swiss-versorgung.js'
import {gang} from '../swiss-wege.js'
import {face,eyes,dist,stand,path,clear} from '../space.js'
import {greifbar,patronen,take} from '../beute.js'
import {GUNS,makeGun,maxReserve} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {hurt,injure} from '../combat.js'
import {emptyHanded,serviceGun} from '../dienst.js'
import {zielId} from '../eingabeart.js'
import {auflage} from '../impact-kontakt.js'

const m=karte('swiss08'),still=()=>{}
assert.deepEqual([m.n,m.name,m.start.name,m.exit.name],[8,'Réduit','Fahrzeughalle','Bergportal'])
const neu=difficulty=>Object.assign(newGame(false,m.id),{difficulty,t:8})
const wieder=s=>{
 const raw=JSON.stringify(s),q=lesen(raw)
 assert(q,s.op+' / '+s.difficulty+' / '+s.p.x+' / '+s.p.z)
 assert.deepEqual(q.w.slots,JSON.parse(raw).w.slots)
 assert.deepEqual(q.sw.vorrat,s.sw.vorrat)
 return q
}
const davor=(f,ab=1.25)=>({x:f.x+ab*Math.sin(f.winkel),z:f.z+ab*Math.cos(f.winkel),y:f.boden})
function pruefeWeg(s,f,p){
 const r=m.nodes[f.raum]
 let von=r
 for(const bis of [...(gang(s,r,p)?[]:path(s,r,p,1200)),p]){
  assert(gang(s,von,bis)&&gang(s,bis,von),f.raum+' Zugang '+JSON.stringify([von.x,von.z,bis.x,bis.z]))
  von=bis
 }
}
function zielen(s,f,griff){
 const p=davor(f)
 assert(stand(s,p.x,p.y,p.z,.33),f.raum+' Front '+p.x+'/'+p.z)
 assert.equal(untergrund(m,p.x,p.z,p.y+.12),p.y)
 Object.assign(s.p,p,{yaw:face(p,griff)})
 s.p.pitch=Math.atan2(griff.y-eyes(s.p).y,dist(s.p,griff))
 pruefeWeg(s,f,p)
}
function nutzen(s,key,extra,touch){
 let q=focus(s)
 for(let j=0;j<q?.count;j++){
  if(q.key===key&&q.extra===extra)break
  q=focus(s,true)
 }
 assert.deepEqual([q?.key,q?.extra],[key,extra])
 const eingabe={use:true,autoAmmo:false,autoCare:false}
 if(touch)eingabe.touchZiel=zielId(s,q)
 step(s,eingabe,1/120)
}
const summe=s=>[...s.w.slots,...s.enemies.flatMap(e=>[e.drop?.gun,e.sideDrop?.gun])].filter(Boolean)
 .reduce((n,g)=>n+patronen(g),0)
const erwartet={easy:[21,355,144,605],normal:[18,290,120,390],hard:[15,140,76,236]}
for(const [stufe,budget] of Object.entries(erwartet)){
 const s=neu(stufe),liste=fundorte(s)
 const summen=['hp','armor','ammo'].map(t=>liste.filter(f=>f.typ===t).reduce((n,f)=>n+menge(s,f),0))
 assert.deepEqual([liste.length,...summen],budget)
 assert(liste.some(f=>f.raum==='Materialgang'&&f.typ==='ammo'&&menge(s,f)))
 assert(liste.some(f=>f.raum==='Kantine'&&f.typ==='ammo'&&menge(s,f)))
 assert.deepEqual(Object.values(s.items).map(g=>g.id),['mp','flamer'])
 assert.equal(s.sw.auftakt,undefined)
 assert.equal(s.enemies.length,44)
 for(const f of liste){
  assert(f.traeger,f.id)
  const platte=m.solids.find(b=>b.kind==='sablage'&&Math.abs(b.x-f.x)<b.w/2&&Math.abs(b.z-f.z)<b.d/2&&b.y+b.h/2===f.y)
  assert(platte,f.id+' Auflage')
  assert(stand(s,f.x,f.y,f.z,.36),f.id+' Standfläche')
  zielen(s,f,fundziel(f))
  assert(erreichbar(s,f),f.id+' freie Sicht')
  s.p.y-=4
  assert(!erreichbar(s,f))
  Object.assign(s.p,davor(f,-1.35))
  assert(!erreichbar(s,f),f.id+' geschlossene Rückseite')
  Object.assign(s.p,davor(f))
  if(f.typ==='hp'){
   s.p.hp=100
   assert.equal(entnehmen(s,f),0)
   assert.equal(s.sw.vorrat.funde[f.id].genommen,0)
   s.p.hp=71
  }
  if(f.typ==='armor')s.p.armor=0
  if(f.typ==='ammo')for(const g of s.w.slots)g.reserve=0
  assert(entnehmen(s,f)>0,f.id)
 }
 wieder(s)
 // Teilmenge bleibt nach dem Laden an Modell und Munitionsart gebunden.
 const q=neu(stufe),pack=fundorte(q).find(f=>f.raum==='Materialgang')
 zielen(q,pack,fundziel(pack))
 const n=menge(q,pack)
 q.w.slots[1].reserve=maxReserve('mp5')-3
 assert.equal(entnehmen(q,pack),3)
 const rest=wieder(q)
 assert.equal(menge(rest,pack),n-3)
 rest.w.slots[1]=makeGun('double')
 assert.equal(entnehmen(rest,pack),0)
 const selten=neu(stufe)
 selten.w.slots=[makeGun('pistol'),makeGun('rocket'),makeGun('gl')]
 const gross=fundorte(selten).find(f=>f.art==='gross')
 zielen(selten,gross,fundziel(gross))
 for(const g of selten.w.slots)g.reserve=0
 assert.equal(entnehmen(selten,gross),2)
 console.log(stufe,budget,'Anzahl / Gesundheit / Rüstung / Patronen mit MP5 und SG 550')
 for(const [key,id] of [['swiss08/fahrzeugkoffer','double'],['swiss08/bereitschaft','mp']]){
  const ort=m.reduitWaffen[key],eigentum=t=>t.enemies.find(e=>e.posten===ort.posten)
  assert(Object.hasOwn(GUNS,id)&&fitsSlot(id,1))
  let t=neu(stufe),e=eigentum(t),fund=e.drop
  assert.equal(serviceGun(e,t),'pistol')
  assert(!emptyHanded(e))
  assert.equal(fund.gun.id,id)
  assert.equal(fund.key,key)
  assert.equal(patronen(fund.gun),id==='double'?2:12)
  assert.equal(fund.gun.reserve,0)
  assert.equal(fund.y-.04,ort.y)
  assert(auflage(t,fund,.061))
  if(id==='double'){
   for(const z of [-80,-76,-69]){
    const blick=eyes({...t.p,x:-287,y:10,z})
    assert(clear(t,blick,{x:ort.x-.428,y:ort.boden+1.62,z:ort.z},.025))
    assert(!clear(t,blick,fund,.025),'Griff vom Zufahrtsweg sichtbar')
   }
  }
  for(const p of [davor(ort,-1.38),{...davor(ort),y:ort.boden-4}]){
   Object.assign(t.p,p)
   assert(!greifbar(t,fund),key+' Rückseite oder tiefere Etage')
   take(t,'loot',e.id,fund,still)
   assert.equal(e.drop.gun.id,id)
  }
  zielen(t,ort,fund)
  // Einmal das tatsächliche Abschnittsminimum vor dem Vergleich anwenden.
  step(t,{autoAmmo:false,autoCare:false},1/120)
  const vorher=summe(t),getragen=t.w.slots[1]
  nutzen(t,'loot',e.id,true)
  assert.equal(t.w.slots[1].id,id)
  assert.equal(e.drop.gun,getragen)
  assert.equal(summe(t),vorher)
  const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
  assert(lauf(storage).schreibe(t),key+' Kontrollpunkt')
  hurt(t,1000,t.enemies[0],still)
  assert.equal(t.mode,'dead')
  t=lauf(storage).weiter()
  assert(t&&t.mode==='play')
  e=eigentum(t)
  assert.equal(e.drop.gun.id,getragen.id)
  assert.equal(t.w.slots[1].id,id)
  // Rückkehr zum Fach mit einem Teil des bestehenden Budgets.
  const paket=fundorte(t).find(f=>f.raum===(id==='double'?'Materialgang':'Schaltgang')&&f.typ==='ammo')
  zielen(t,paket,fundziel(paket))
  const plus=entnehmen(t,paket)
  assert(plus>0)
  const rest=t.w.slots[1].reserve
  zielen(t,ort,e.drop)
  take(t,'loot',e.id,e.drop,still)
  t=wieder(t)
  assert.equal(t.w.slots[1].id,getragen.id)
  e=eigentum(t)
  assert.equal(e.drop.gun.reserve,rest)
  assert.equal(summe(t),vorher+plus)
  // Der Besitzer gibt beim Tod nur seine noch getragene Seitenwaffe ab.
  injure(t,e,300,eyes(e),'rifle',still)
  assert.equal(e.drop.gun.id,id)
  assert.equal(e.sideDrop.gun.id,'pistol')
  const geladen=wieder(t)
  assert.equal(eigentum(geladen).drop.gun.id,id)
  const defekt=structuredClone(geladen)
  eigentum(defekt).drop.gun.herkunft='0:drop'
  assert.equal(lesen(JSON.stringify(defekt)),null)
  // Die Kampagne füllt beide Hauptplätze. Für den freien Platz die
  // vorhandenen Hauptwaffen in dieser isolierten Eingabeprobe ablegen.
  const frei=neu(stufe),post=eigentum(frei)
  frei.w.slots[1]=frei.w.slots[2]=null
  frei.w.slot=0
  zielen(frei,ort,post.drop)
  nutzen(frei,'loot',post.id,false)
  assert.equal(frei.w.slots[1].id,id)
  assert.equal(post.drop,null)
  const genommen=frei.w.slots[1]
  assert.equal(genommen.mag,id==='double'?2:12)
  for(let i=0;i<140;i++)step(frei,{autoAmmo:false,autoCare:false},1/120)
  const n=genommen.mag
  step(frei,{fire:true,pressed:true,autoAmmo:false,autoCare:false},1/120)
  assert(genommen.mag<n,id+' erster Schuss')
 }
}
console.log('Réduit · 54 Zugänge, Teilbestände, beide Waffentausche, Tod, Laden und Rückkehr bestanden')
