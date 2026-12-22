// Lokale Messpunkte für Kollision, Griff, Auflage und Restbestand.
// Die gesonderte Eingabefahrt unten beginnt tatsächlich am Aareufer.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {karte,untergrund} from '../swiss-karte.js'
import {newGame,step,focus,available} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {versorgungsbild} from '../swiss-fundbild.js'
import {fundorte,fundziel,erreichbar,entnehmen,menge,vorhanden,sammeln} from '../swiss-versorgung.js'
import {gang} from '../swiss-wege.js'
import {stand,eyes,dist,face,clear,path} from '../space.js'
import {zielId} from '../eingabeart.js'
import {GUNS,makeGun,maxReserve} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {initialAmmo} from '../munition.js'
import {greifbar,patronen} from '../beute.js'
import {hurt} from '../combat.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss12'),dt=1/120,manuell={autoAmmo:false,autoCare:false}
assert.equal(m.name,'Eidgenosse')
function neu(difficulty='normal'){
 const s=newGame(false,m.id)
 s.difficulty=difficulty
 fundorte(s)
 return s
}
function laden(s){
 const kopie=lesen(JSON.stringify(s))
 assert(kopie,'Spielstand abgewiesen')
 assert.deepEqual(kopie.sw.vorrat,s.sw.vorrat)
 assert.deepEqual(kopie.w.slots,s.w.slots)
 return kopie
}

// Unveränderte IDs und Freigaben aus 4f18ab3, je Rang von 1 bis 5.
const plus={
 hp:['Café','Setzerei','Publikumsfoyer','Maske','Dachatelier'],
 armor:['Pförtnerraum','Innenhof','Kulissen','Schaltraum','Rang'],
 ammo:['Dachatelier','Zeitungsbüro','Kulissen','Presselounge','Rang']
}
const arten={hp:['verband','verband','set','station','verband'],armor:['platte','platte','ersatz','weste','platte'],ammo:['klein','klein','mittel','mittel','klein']}
const depots=['Passage','Bühne','Hofeingang'],typen=Object.keys(plus)
const werte={easy:[24,435,174,805],normal:[21,360,150,540],hard:[18,190,106,336]}
const modell=new Map(),bewegt=[]
let gruppe
versorgungsbild({
 begin(x,y,z){return gruppe={x,y,z,rotation:{},unten:Infinity,breite:0,tiefe:0}},
 box(x,y,z,w,h,d){
  gruppe.unten=Math.min(gruppe.unten,y-h/2)
  gruppe.breite=Math.max(gruppe.breite,Math.abs(gruppe.x-x)+w/2)
  gruppe.tiefe=Math.max(gruppe.tiefe,Math.abs(gruppe.z-z)+d/2)
 },
 end(){modell.set(gruppe.name,gruppe)}
},m,bewegt)
assert.equal(modell.size,24)
function zeige(s,f){
 for(const aktualisieren of bewegt)aktualisieren(s)
 const obj=modell.get('Vorrat · '+f.id)
 assert.equal(obj.visible,vorhanden(s,f))
 assert.equal(available(s,f.id),obj.visible)
}
function schnitt(a,b){
 return ['x','y','z'].every((achse,i)=>{
  const mass=['w','h','d'][i]
  return Math.abs(a[achse]-b[achse])<(a[mass]+b[mass])/2-.0001
 })
}
const seite=(f,r)=>({x:f.x+r*Math.sin(f.winkel),y:f.boden,z:f.z+r*Math.cos(f.winkel)})
function pruefeOrt(s,f){
 const {platte,teile}=m.bernAblagen.get(f.raum+'/'+f.typ)
 assert(m.solids.includes(platte)&&platte.y+platte.h/2===f.y,f.id+' Oberkante')
 assert.equal(f.boden,m.nodes[f.raum].y,f.id+' Geschoss')
 assert.equal(untergrund(m,f.x,f.z,f.boden),f.boden,f.id+' Boden')
 for(const b of teile)for(const a of m.solids)
  assert(teile.includes(a)||!schnitt(a,b),f.id+' schneidet '+(a.id||a.type||a.kind)+' '+a.x+'/'+a.z)
 const obj=modell.get('Vorrat · '+f.id),quer=Math.abs(Math.sin(f.winkel))>.99
 assert.equal(obj.rotation.y||0,f.winkel||0)
 assert(Math.abs(obj.unten-f.y)<1e-6&&obj.x===f.x&&obj.z===f.z,f.id+' Modell')
 assert(Math.abs(obj.x-platte.x)+(quer?obj.tiefe:obj.breite)<=platte.w/2,f.id+' Breite')
 assert(Math.abs(obj.z-platte.z)+(quer?obj.breite:obj.tiefe)<=platte.d/2,f.id+' Tiefe')
 const vor=seite(f,1.48),ziel=fundziel(f)
 assert(stand(s,vor.x,vor.y,vor.z),f.id+' Standplatz')
 assert(clear(s,eyes(vor),ziel,.025),f.id+' Vorderseite')
 assert(!clear(s,eyes(seite(f,-1.48)),ziel,.025),f.id+' Rückseite')
 let a=m.nodes[f.raum]
 for(const b of [...(gang(s,a,vor)?[]:path(s,a,vor,2500)),vor]){
  assert(gang(s,a,b)&&gang(s,b,a),f.id+' Hin- und Rückweg '+[a.x,a.z,b.x,b.z])
  a=b
 }
}
function aufnahme(difficulty,f){
 const s=neu(difficulty),p=s.p,ziel=fundziel(f)
 Object.assign(p,seite(f,-1.48))
 assert(!erreichbar(s,f),f.id+' durch die Rückwand')
 Object.assign(p,seite(f,1.48))
 p.y-=12
 assert(!erreichbar(s,f),f.id+' eine Etage tiefer')
 p.y=f.boden
 s.sw.seat='lift'
 assert(!erreichbar(s,f),f.id+' aus der Kabine')
 s.sw.seat=null
 p.yaw=face(p,ziel)
 p.pitch=Math.atan2(ziel.y-eyes(p).y,dist(p,ziel))
 p.hp=97;p.armor=27
 for(const g of s.w.slots)g.reserve=maxReserve(g.id)-3
 assert(erreichbar(s,f),f.id+' Griff')
 let q=focus(s)
 for(let j=0;j<q?.count&&q.extra!==f.id;j++)q=focus(s,true)
 assert.equal(q?.extra,f.id)
 const vorher=menge(s,f),meldungen=[]
 // Auch ein Gang mit eingeschalteten Hilfen lässt grössere Pakete
 // liegen. Nur Verband, einzelne Platte und Kleinmunition gehen mit.
 const vorbei=laden(s),auto=['verband','platte','klein'].includes(f.art)
 Object.assign(vorbei.p,seite(f,1.46))
 assert(stand(vorbei,vorbei.p.x,vorbei.p.y,vorbei.p.z))
 sammeln(vorbei,manuell,()=>{})
 assert.equal(menge(vorbei,f),vorher)
 sammeln(vorbei,{autoAmmo:true,autoCare:true},()=>{})
 assert.equal(menge(vorbei,f),vorher-(auto?3:0),f.id+' automatische Entnahme')
 zeige(s,f)
 step(s,{...manuell,use:true,...(difficulty==='normal'?{touchZiel:zielId(s,q)}:{})},dt,e=>{
  if(e.type==='versorgung')meldungen.push(e)
 })
 const rest=menge(s,f)
 assert.equal(meldungen.length,1,f.id)
 assert.equal(meldungen[0].id,f.id)
 assert.equal(vorher-rest,f.art==='gross'?6:3,f.id+' Teilmenge')
 assert(rest>0)
 const kopie=laden(s)
 assert.equal(entnehmen(kopie,f),0,f.id+' erneut bei voller Reserve')
 assert.equal(menge(kopie,f),rest)
 zeige(kopie,f)
 kopie.p.hp=1;kopie.p.armor=0
 for(const g of kopie.w.slots)g.reserve=0
 assert.equal(entnehmen(kopie,f),rest,f.id+' Restmenge')
 assert(!vorhanden(kopie,f))
 zeige(kopie,f)
 assert.equal(entnehmen(laden(kopie),f),0)
}
for(const [stufe,[d,budget]] of Object.entries(werte).entries()){
 const s=neu(d),liste=fundorte(s)
 const summe=typ=>liste.reduce((n,f)=>n+(f.typ===typ?menge(s,f):0),0)
 assert.deepEqual([liste.length,...typen.map(summe)],budget)
 assert.equal(new Set(liste.map(f=>f.id)).size,liste.length)
 for(const [j,typ] of typen.entries()){
  const basis=depots.map((raum,i)=>[m.id+'/'+raum+'/'+typ,(i?['koffer','weste','gross']:['set','ersatz','mittel'])[j],0])
  const extras=plus[typ].slice(0,5-stufe).map((raum,i)=>[m.id+'/'+raum+'/'+typ,arten[typ][i],i+1])
  assert.deepEqual(liste.filter(f=>f.typ===typ).map(f=>[f.id,f.art,f.rang]),[...basis,...extras])
 }
 for(const f of liste){
  if(d==='easy')pruefeOrt(s,f)
  aufnahme(d,f)
 }
 console.log(d,'Pakete, Gesundheit, Schutz, Schuss',budget)
}

// Optional das isolierte Verzeichnis aus bern-bestand.mjs angeben.
// Die frühere automatische Entnahme in beiden Routen darf durch einen
// Ortswechsel weder aus dem Bestand verschwinden noch zurückkehren.
if(process.argv[2]){
 const ordner=process.argv[2],alt=new Map()
 const prefix='nassfutter.fehldruck.swissman.v1.'
 const dateien=readdirSync(ordner).filter(n=>/^[01]-.*\.json$/.test(n))
 for(const datei of dateien){
  const raw=readFileSync(join(ordner,datei),'utf8'),vor=JSON.parse(raw),s=laden(vor)
  assert.equal(s.op,m.id)
  // Das Profil von vor Adlerauge enthält noch die sichtbare Nummer 12.
  // Der aktive Stand muss auch beim zweiten Öffnen dieselbe Fahrt behalten.
  const db=new Map([[prefix+'kapitel','12'],[prefix+'aktuell',raw]])
  for(let j=0;j<2;j++){
   const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
   assert.equal(l.frei(),13)
   assert(!l.fertig())
   const weiter=l.weiter()
   assert.equal(weiter.op,'swiss12')
   assert.deepEqual(weiter.sw.ride,vor.sw.ride)
   assert.equal(weiter.p.y,vor.p.y)
   assert.deepEqual(weiter.sw.vorrat,vor.sw.vorrat)
   assert.equal(db.get(prefix+'aktuell'),raw)
   assert.equal(db.get(prefix+'kapitel'),'12')
  }
  for(const f of fundorte(s)){
   const q=vor.sw.vorrat.funde[f.id]
   if(!q.genommen)continue
   assert.equal(menge(s,f),q.erreicht-q.genommen,datei+' '+f.id)
   alt.set(f.id,q.genommen)
  }
 }
 assert(alt.has('swiss12/Dachatelier/ammo')&&alt.has('swiss12/Zeitungsbüro/ammo'))
 console.log(dateien.length,'Referenzstände, frühere Entnahmen',Object.fromEntries(alt))
}

// Auch alte Abschlüsse bleiben erhalten. Die Wiederholung von Adlerauge
// ist freigegeben und ersetzt den letzten Berner Kontrollpunkt nicht.
{
 const prefix='nassfutter.fehldruck.swissman.v1.'
 const db=new Map([[prefix+'kapitel','12'],[prefix+'ende','1'],[prefix+'aktuell',JSON.stringify(neu())]])
 const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 assert(l.fertig()&&l.frei()===13)
 assert.deepEqual(JSON.parse(db.get(prefix+'freigabe.v2')),{version:2,rang:13,ende:true})
 const vorher=new Map(db),probe=l.start(13,true,'normal')
 assert(probe?.op==='swiss13'&&probe.sw.probe&&l.schreibe(probe))
 assert.deepEqual(db,vorher)
 assert.equal(l.weiter().op,'swiss12')
}

// Die gemeinsame Initialisierung und die Speicherprüfung kennen feste
// Swissman-Waffen in Zürich und Thun. Ein ungeprüfter neuer Schlüssel macht
// einen zuvor lesbaren Bern-Stand ungültig. Keine Manipulation im Spiel.
for(const [raum,id] of [['Pförtnerraum','double'],['Kulissen','mp']]){
 const s=neu(),g=makeGun(id),key=m.id+'/'+raum+'/waffe'
 g.mag=g.reserve=0
 initialAmmo(g,'normal',true)
 assert(GUNS[id]&&fitsSlot(id,1)&&!s.w.slots.some(a=>a.id===id))
 laden(s)
 assert.deepEqual(s.items,{})
 s.items[key]=g
 assert.equal(available(s,key),false)
 assert.equal(lesen(JSON.stringify(s)),null)
 s.items[key]=null
 assert.equal(lesen(JSON.stringify(s)),null)
 delete s.items[key]
 laden(s)
 console.log('Offene gemeinsame Schnittstelle für feste Waffen',raum,id)
}

// Echte Dienstbeute, kein Beleg für ortsfeste Waffen. Beide Varianten
// beginnen in einer Kopie des mit Eingaben erspielten Angebots.
function tausch(s,q){
 const t=laden(s),e=t.enemies[q.extra],g=e.drop.gun,vorher=t.w.slots[t.w.slot]
 assert.equal(focus(t)?.extra,e.id)
 assert.match(q.text,/tauschen/)
 const bilanz=patronen(g)+patronen(vorher)
 step(t,{...manuell,use:true},dt,()=>{})
 assert.equal(t.w.slots[t.w.slot].id,g.id)
 assert.equal(e.drop.gun.id,vorher.id)
 assert.equal(patronen(g)+patronen(e.drop.gun),bilanz)
 const db=new Map(),speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 assert(lauf(speicher).schreibe(t))
 hurt(t,500,e,()=>{})
 assert.equal(t.mode,'dead')
 const weiter=lauf(speicher).weiter()
 assert.equal(weiter.w.slots.filter(a=>a?.herkunft===g.herkunft).length,1)
 assert.deepEqual(weiter.enemies[e.id].drop.gun,e.drop.gun)
 assert.equal(focus(weiter)?.extra,e.id)
 step(weiter,{...manuell,use:true},dt,()=>{})
 const neu=laden(weiter)
 assert.equal(neu.w.slots[neu.w.slot].id,vorher.id)
 assert.equal(neu.enemies[e.id].drop.gun.herkunft,g.herkunft)
 assert.equal(patronen(neu.w.slots[neu.w.slot])+patronen(neu.enemies[e.id].drop.gun),bilanz)

 // Nur die freie Hand ist eine künstliche Inventarprobe. Ein solches
 // Loch gehört nicht zum regulären Startbestand und wird nie gespeichert.
 const frei=laden(s),slot=frei.w.slot===2?1:2
 frei.w.slots[slot]=null
 assert.match(focus(frei)?.text,/nehmen/)
 step(frei,{...manuell,use:true},dt,()=>{})
 assert.equal(frei.w.slots[slot].id,g.id)
 assert.equal(frei.enemies[e.id].drop,null)
 assert.equal(frei.w.slots.filter(a=>a?.herkunft===g.herkunft).length,1)
 frei.sw.seat='lift'
 assert(!greifbar(frei,q.pos))
 console.log('Dienstbeute',g.id,e.id,'bei',s.t.toFixed(2),'s, Tausch, Tod, Laden, Rücktausch und freier Platz')
}
const offen=new Set(['mp','double']),stopp=Symbol('Beide Angebote geprüft')
try{
 spielen(neu(),1,()=>{},{nachTakt(s){
  if(s.p.x< -219)return
  const q=focus(s)
  if(q?.key==='loot'&&offen.has(q.pos.gun.id)){
   tausch(s,q)
   offen.delete(q.pos.gun.id)
   if(!offen.size)throw stopp
  }
 }})
}catch(e){if(e!==stopp)throw e}
assert(!offen.size,'Fehlendes Waffenangebot im regulären Lauf '+[...offen])
