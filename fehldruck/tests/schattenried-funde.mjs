import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {fresh} from '../progress.js'
import {newGame,step,focus} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {stand,dist,angle,face,eyes,path} from '../space.js'
import {weg} from '../swiss-wege.js'
import {fundorte,menge,erreichbar,fundziel,entnehmen} from '../swiss-versorgung.js'
import {GUNS,makeGun} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {initialAmmo} from '../munition.js'
import {greifbar} from '../beute.js'
import {injure} from '../combat.js'
import {pruefeSwissBestand} from '../save.js'

const m=karte('swiss10'),N=m.nodes
const neu=difficulty=>Object.assign(newGame(false,m.id),{difficulty})
const schluessel=f=>f.id.slice(m.id.length+1)
const vorher={
 hp:['Westhangar/set','Nordhalle/koffer','Wetterhütte/verband','Werkbucht/verband','Waschraum/set','Ruheraum/station','Verbindungsgang/verband'],
 armor:['Westhangar/ersatz','Nordhalle/weste','Spinde/platte','Tankhof/platte','Begleitgarage/ersatz','Hofbus/weste','Werkbucht/platte'],
 ammo:['Westhangar/mittel','Nordhalle/gross','Werkbucht/klein','Tankhof/klein','Spinde/mittel','Begleitgarage/mittel','Leiterhaus/klein']
}
for(const [profil,zahl,...soll] of [['easy',7,355,144,605],['normal',6,290,120,390],['hard',5,140,76,236]]){
 const s=neu(profil),orte=fundorte(s)
 assert.deepEqual(s.w.slots.map(g=>g.id),['pistol','mp5','sg550'])
 assert.equal(orte.length,3*zahl)
 for(const [j,[typ,liste]] of Object.entries(vorher).entries()){
  const reihe=orte.filter(f=>f.typ===typ)
  assert.deepEqual(reihe.map(f=>[f.id,f.art,f.rang]),liste.slice(0,zahl).map((k,i)=>{
   const [raum,art]=k.split('/')
   return [m.id+'/'+raum+'/'+typ,art,Math.max(0,i-1)]
  }))
  assert.equal(reihe.reduce((n,f)=>n+menge(s,f),0),soll[j])
 }
 console.log(profil,orte.length,'Orte · HP, Schutz, Schuss (MP5/SG550)',...soll)
}

// Ein zusammenhängender Rundgang mit Schritt-, Blick- und Benutzen-Eingaben.
// Isolierte Geometrieprobe ohne Gefecht. Die Gegner bleiben betäubt, vor
// Entnahmen werden Gesundheit, Rüstung und Reserve künstlich geleert.
const s=neu('easy'),p=s.p,orte=fundorte(s),besucht=new Set()
for(const e of s.enemies)e.stun=1e5
const ort=q=>[q.x,q.z,q.y].map(n=>n.toFixed(2)).join('/')
const tick=(i={},emit)=>step(s,{autoAmmo:false,autoCare:false,...i},1/30,emit)
const blick=q=>({dx:angle(face(p,q)-p.yaw),dy:Math.atan2(q.y-eyes(p).y,dist(p,q))-p.pitch})
function gehe(q,r=.23,umweg=true){
 let unbewegt=0
 for(let j=0;dist(p,q)>r;j++){
  assert(j<1900&&s.mode==='play','Zeitlimit '+ort(p)+' → '+ort(q))
  if(q.door!=null&&!s.sw.doors[q.door].ziel&&dist(p,q)<1.7){
   tick(blick(m.doors[q.door]))
   const t=focus(s)
   if(t?.key==='tuer'&&t.extra===q.door){
    tick({use:true})
    for(let i=0;i<13;i++)tick()
    continue
   }
  }
  const d=dist(p,q)
  tick({dx:angle(face(p,q)-p.yaw),dy:-p.pitch,z:1,sprint:true})
  if(dist(p,q)<d-.005)unbewegt=0
  else if(++unbewegt>5){
   assert(umweg,'Kante '+ort(p)+' → '+ort(q))
   const stuecke=path(s,p,q,2400,.34)
   assert(stuecke.length,'Umweg '+ort(p)+' → '+ort(q))
   for(const u of stuecke)gehe(u,.25,false)
   unbewegt=0
  }
 }
}
function besuche(name){
 if(process.env.WEG)console.log(name,ort(p))
 for(const q of weg(s,p,N[name]))gehe(q)
 assert(dist(p,N[name])<.35,name)
}
function hole(key){
 const f=orte.find(f=>schluessel(f)===key)
 const {x,y,z,boden,winkel}=f,a=Math.sin(winkel),b=Math.cos(winkel)
 assert(y>boden&&m.solids.some(q=>q.id===f.id&&q.modell&&Math.abs(q.y+q.h/2-y)<1e-6))
 assert.equal(untergrund(m,x,z,y),y)
 assert(!stand(s,x,boden,z),key+' Unterbau')
 if(process.env.WEG)console.log(key,ort(p))
 gehe({x:x+a*1.49,y:boden,z:z+b*1.49})
 assert(erreichbar(s,f),key+' von '+ort(p))
 p.hp=10;p.armor=0
 for(const g of s.w.slots)g.reserve=0
 tick(blick(fundziel(f)))
 let q=focus(s)
 for(let i=0;i<q?.count&&q.extra!==f.id;i++)q=focus(s,true)
 assert.equal(q?.extra,f.id,key+' Fokus')
 const meldungen=[]
 tick({use:true},e=>{if(e.type==='versorgung')meldungen.push(e.id)})
 assert.deepEqual(meldungen,[f.id])
 assert(s.sw.vorrat.funde[f.id].genommen>0)
 besucht.add(f.id)
 // Separate Gegenproben an Rückwand und Untergeschoss, kein Teil des Laufwegs.
 for(const pos of [{x:x-a*1.3,y:boden,z:z-b*1.3},{x,y:boden-8,z}]){
  const probe={...s,p:{...p,...pos}}
  assert(!erreichbar(probe,f),f.id+' Rückseite / Etage')
  assert.equal(entnehmen(probe,f),0)
 }
}
besuche('Wetterhütte')
hole('Wetterhütte/hp')
besuche('Waldrand')
besuche('Westhangar')
gehe({x:-159,y:0,z:-48.05})
assert(greifbar(s,{x:-159,y:.726,z:-49.5}))
for(const typ of ['hp','armor','ammo'])hole('Westhangar/'+typ)
gehe(N.Westhangar)
besuche('Werkbucht')
for(const typ of ['hp','armor','ammo'])hole('Werkbucht/'+typ)
gehe(N.Werkbucht)
besuche('Rollweg')
gehe({x:-85,y:0,z:101})
hole('Hofbus/armor')
gehe({x:-110,y:0,z:104})
for(const typ of ['armor','ammo'])hole('Tankhof/'+typ)
gehe({x:-110,y:0,z:104})
gehe({x:-85,y:0,z:101})
gehe(N.Rollweg)
besuche('Werkbucht')
besuche('Leiterhaus')
hole('Leiterhaus/ammo')
besuche('Ruheraum')
hole('Ruheraum/hp')
besuche('Waschraum')
hole('Waschraum/hp')
besuche('Verbindungsgang')
hole('Verbindungsgang/hp')
besuche('Spinde')
for(const typ of ['armor','ammo'])hole('Spinde/'+typ)
besuche('Prüfplatz')
gehe({x:-7.95,y:8,z:-2.3})
assert(greifbar(s,{x:-7.95,y:8.986,z:-.85}))
besuche('Fernstation')
// Auch ein betäubter, alarmierter Posten sperrt die Konsole. Für diese
// Bestandsprobe den Bedienplatz wie in swiss-flugplatz.mjs gezielt freigeben.
if(focus(s)?.bedroht){
 const e=s.enemies[13]
 injure(s,e,999,{x:e.x,y:e.y+.78,z:e.z},'mp5',()=>{})
}
assert.equal(focus(s)?.aktion,'ein','Bedienplatz')
const vorOptik=structuredClone(s.sw.vorrat.funde)
tick({use:true})
assert.equal(s.sw.seat,'ac')
for(let j=0;j<3500&&s.sw.seat;j++)tick({use:focus(s)?.aktion==='aus'})
assert(s.sw.passed.ac&&!s.sw.seat,'Rückkehr zum Leitstand')
assert.deepEqual(s.sw.vorrat.funde,vorOptik,'Inventar nach der Fernoptik')
assert.deepEqual(lesen(JSON.stringify(s))?.sw.vorrat.funde,vorOptik,'Inventar nach dem Laden')
besuche('Hoftreppe')
besuche('Nordhalle')
for(const typ of ['hp','armor','ammo'])hole('Nordhalle/'+typ)
gehe(N.Nordhalle)
besuche('Hallengasse')
gehe(N.Talstrasse)
gehe({x:97,y:0,z:182})
for(const typ of ['armor','ammo'])hole('Begleitgarage/'+typ)
assert.equal(besucht.size,21)
const wieder=lesen(JSON.stringify(s))
assert(wieder,'Stand nach dem Rundgang')
assert.deepEqual(wieder.sw.vorrat,s.sw.vorrat)
assert.deepEqual(wieder.w.slots.map(g=>g.reserve),s.w.slots.map(g=>g.reserve))
console.log(besucht.size,'Ablagen in einem Rundgang, Fahrhöfe inbegriffen ·',Math.round(s.sw.meters),'m · Bestände nach Laden gleich')

// Getrennte lokale Sprungprobe. Exakter Start für den früheren Hänger an der
// östlichen Lehne im Leiterhaus, zwei Abstände und beide Eingaberichtungen.
let spruenge=0
for(const key of ['Leiterhaus/ammo','Spinde/armor','Nordhalle/ammo']){
 const f=orte.find(f=>schluessel(f)===key),richtung=Math.cos(f.winkel)
 for(const hz of [30,120])for(const x of [-1,1])for(const r of [1.48,1.85]){
  const t=neu('easy'),q=t.p
  for(const e of t.enemies)e.stun=1e5
  Object.assign(q,{x:f.x,z:f.z+richtung*r,y:f.boden,yaw:richtung>0?0:Math.PI,ground:true})
  const test=i=>step(t,{autoCare:false,autoAmmo:false,...i},1/hz)
  assert(stand(t,q.x,q.y,q.z),key+' Anlauf')
  test({jump:true,x,z:1})
  assert(!q.ground&&!t.transit,key+' Absprung')
  for(let j=0;j<hz&&!q.ground;j++)test({x,z:1})
  const landung={...q},fehler=key+' '+hz+' Hz, x='+x+' z=1, r='+r+' Landung '+ort(q)+
   ', Boden '+untergrund(m,q.x,q.z,q.y)
  assert(q.ground&&stand(t,q.x,q.y,q.z,.32),fehler)
  test({x:-x,z:-1})
  assert(dist(q,landung)>.01,fehler+' fest nach Landung')
  for(let j=1;j<hz*.25;j++)test({x:-x,z:-1})
  assert(dist(q,landung)>.3,fehler+' Rückweg')
  spruenge++
 }
}
console.log(spruenge,'lokale Sprünge am Rollwagen, Spind und an der Übergabebank · 30/120 Hz')

// Reproduktion der gemeinsamen Inventargrenze. Die beiden Fächer sind leer.
// Ein s.items-Eintrag verwirft den Spielstand bereits vor der ersten Entnahme.
for(const [raum,id,x,y,z,richtung] of [['Westhangar','double',-159,.62,-49.5,1],['Prüfplatz','uzi',-7.95,8.88,-.85,-1]]){
 const t=fresh(m.id),key=m.id+'/'+raum+'/fach',g=makeGun(id)
 initialAmmo(g,'normal',true)
 assert(fitsSlot(id,1)&&fitsSlot(id,2)&&g.mag>0&&g.reserve>0)
 assert(!t.w.slots.some(g=>g?.id===id))
 assert(m.solids.some(b=>b.id===key&&Math.abs(b.y+b.h/2-y)<1e-6))
 const probe={...t,p:{...t.p,x,y:N[raum].y,z:z+richtung*1.45}}
 assert(stand(probe,probe.p.x,probe.p.y,probe.p.z)&&greifbar(probe,{x,y:y+.106,z}),key)
 assert(lesen(JSON.stringify(t)))
 t.items[key]=g
 assert(!pruefeSwissBestand(structuredClone(t),()=>true))
 assert.equal(lesen(JSON.stringify(t)),null)
 t.items[key]=null
 assert.equal(lesen(JSON.stringify(t)),null)
 delete t.items[key]
 assert(lesen(JSON.stringify(t)))
 console.log('Inventargrenze reproduziert',key,id,GUNS[id].name,g.mag,g.reserve)
}