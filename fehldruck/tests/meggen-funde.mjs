// Ein kompletter Rundgang mit echten Eingaben. Für jedes Möbel wird die
// Annäherung ab einem im Rundgang erreichten Spielstand separat wiederholt.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {fundorte,fundziel,menge,erreichbar,vorhanden} from '../swiss-versorgung.js'
import {versorgungsbild} from '../swiss-fundbild.js'
import {stand,clear,eyes,dist,len,angle,face} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {zielId} from '../eingabeart.js'
import {greifbar} from '../beute.js'

const m=karte('swiss04'),start=difficulty=>Object.assign(newGame(false,m.id),{difficulty})
const aufstellung=f=>({x:f.x+Math.sin(f.winkel)*1.31,y:f.boden,z:f.z+Math.cos(f.winkel)*1.31})
const art={hp:['set','koffer','verband','verband','set','station','verband'],
 armor:['ersatz','weste','platte','platte','ersatz','weste','platte'],
 ammo:['mittel','gross','klein','klein','mittel','mittel','klein']}
const modelle=new Map(),bewegt=[]
let gruppe
versorgungsbild({
 begin(x,y,z){return gruppe={x,y,z,rotation:{},tief:Infinity,hoch:0}},
 box(x,y,z,w,h,d){gruppe.tief=Math.min(gruppe.tief,y-h/2);gruppe.hoch=Math.max(gruppe.hoch,y+h/2)},
 end(){modelle.set(gruppe.name,gruppe)}
},m,bewegt)
for(const [i,profil] of ['easy','normal','hard'].entries()){
 const s=start(profil),orte=fundorte(s)
 assert.equal(new Set(orte.map(f=>f.id)).size,21-i*3)
 const neu=lesen(JSON.stringify(s))
 assert(neu&&neu.sw.vorrat.profil===profil)
 for(const [typ,budget] of Object.entries(art)){
  const sorten=orte.filter(f=>f.typ===typ)
  assert.deepEqual(sorten.map(f=>f.art),budget.slice(0,7-i))
  assert.deepEqual(sorten.map(f=>f.rang),[0,0,1,2,3,4,5].slice(0,7-i))
  for(const weg of m.guides)assert(weg.some(p=>sorten.some(f=>!f.rang&&f.raum===p.name)))
 }
 for(const f of orte){
  const {x,y,z}=aufstellung(f),q=fundziel(f),bild=modelle.get('Vorrat · '+f.id)
  assert.equal(untergrund(m,x,z,y),y)
  assert(stand(s,x,y,z)&&clear(s,{x,y:y+1.65,z},q,.025),f.id)
  assert.equal(m.nodes[f.raum].phase,f.phase)
  assert.notEqual(f.raum,'Waldtor')
  assert(m.solids.some(b=>b.id==='Ablage '+f.id.slice(8)&&Math.abs(b.y+b.h/2-f.y)<1e-8&&
   Math.abs(b.x-f.x)<=b.w/2&&Math.abs(b.z-f.z)<=b.d/2),f.id+' Auflage')
  assert.deepEqual([bild.x,bild.y,bild.z],[f.x,f.y,f.z])
  assert(Math.abs(bild.tief-f.y)<1e-7&&q.y>=bild.tief&&q.y<=bild.hoch&&q.y-y<=1.32)
  // Gleiche Grundrissposition auf dem Stockwerk darüber und darunter.
  for(const dy of [-4,4])assert(!erreichbar({...s,p:{x,y:y+dy,z}},f))
 }
 console.log(profil,orte.length,'Auflagen mit Fokuspunkt im sichtbaren Modell, Budget und Standfläche')
}
if(process.argv.includes('--plan'))process.exit(0)

const dt=1/120,ohneAuto={autoCare:false,autoAmmo:false}
function eingabe(s,i){step(s,{...ohneAuto,...i},dt);assert.equal(s.mode,'play')}
function blick(s,q){
 const p=s.p
 return {dx:angle(face(p,q)-p.yaw),dy:Math.atan2(q.y-eyes(p).y,dist(p,q))-p.pitch}
}
function hin(s,q){
 for(let i=0;dist(s.p,q)>.095&&i<540;i++)eingabe(s,{dx:angle(face(s.p,q)-s.p.yaw),dy:-s.p.pitch,z:1})
 assert(len(s.p,q)<.1,'Anmarsch '+JSON.stringify(q)+' von '+[s.p.x,s.p.y,s.p.z])
}
function fokus(s,key,id){
 let q=focus(s)
 for(let i=0;i<q?.count;i++){
  if(q.key===key&&q.extra===id)return q
  eingabe(s,{cycleFocus:true})
  q=focus(s)
 }
 throw Error(key+' '+id+' nicht im Fokus, aktuelle Aktion '+q?.text)
}
const leitweg=['Waldtor','Heckenweg','Gästeplatz','Pförtnerloge','Gästeplatz','Heckenweg','Waldtor','Garagenrampe','Doppelgarage','Keller','Haustechnik','Waschraum','Vorrat','Waschraum',
 'Vorraum','Kellertreppe','Wohnküche','Esszimmer','Entrée','Haupttreppe','Galerie','Familienbad','Galerie',
 'Bibliothek','Dachflur','Schnitt','Kofferboden','Kostüm','Requisite','Seitengang','Aussentreppe','Seeweg',
 'Bootshaus','Seeweg','Badesteg']
const s=start('easy'),alle=fundorte(s),staende=new Map()
let beute
const protokoll=spielen(s,0,()=>{},{
 leitweg,
 zuFuss(q,i){Object.assign(i,ohneAuto)},
 nachTakt(q){
  if(!beute&&!q.pose&&!q.w.install){
   const e=q.enemies.find(e=>e.drop&&!q.w.slots.some(g=>g?.id===e.drop.gun.id)&&greifbar(q,e.drop,1.46))
   if(e)beute={id:e.id,raw:JSON.stringify(q)}
  }
  for(const f of alle){
   if(staende.has(f.raum)||len(q.p,m.nodes[f.raum])>.4)continue
   staende.set(f.raum,JSON.stringify(q))
  }
 }
})
console.log('Rundgang',protokoll.meter,'m',protokoll.sekunden,'s',staende.size,'besuchte Räume')
let teil=0
for(const [i,f] of alle.entries()){
 const s=lesen(staende.get(f.raum))
 assert(s,'Besuch in '+f.raum)
 if(f.raum==='Wohnküche')for(const ort of ['Inselgang','Thekenende','Spülplatz','Anrichte'])hin(s,m.nodes[ort])
 hin(s,aufstellung(f))
 eingabe(s,blick(s,fundziel(f)))
 assert(erreichbar(s,f))
 const q=fokus(s,'vorrat',f.id),alt=menge(s,f)
 eingabe(s,{use:true,...(i%2?{touchZiel:zielId(s,q)}:{})})
 const rest=menge(s,f),genommen=s.sw.vorrat.funde[f.id].genommen
 assert.equal(rest,alt-genommen)
 const neu=lesen(JSON.stringify(s))
 assert(neu,f.id+' nach Aktion laden')
 assert.equal(menge(neu,f),rest)
 assert.deepEqual(neu.sw.vorrat,s.sw.vorrat)
 for(const aktualisieren of bewegt)aktualisieren(neu)
 assert.equal(modelle.get('Vorrat · '+f.id).visible,vorhanden(neu,f))
 if(rest&&genommen){
  teil++
  eingabe(neu,{use:true})
  assert.equal(menge(neu,f),rest)
 }
 console.log(f.raum,f.traeger,q.text,genommen,'entnommen, Rest',rest)
}
assert(teil>0,'Mindestens eine echte Teilentnahme')
console.log(alle.length,'Zugänge mit Fokus, davon',teil,'Teilentnahmen und Laden ohne Nachschub')

// Feste Waffenschränke werden vom gemeinsamen Spiel nur für Zürich erzeugt.
// Hier stammt die Waffe aus dem tatsächlichen Gefecht im obigen Durchlauf.
assert(beute,'Kein erreichbarer Waffentausch')
const tausch=lesen(beute.raw),id=beute.id,ort=tausch.enemies[id].drop
const vor=tausch.w.slots.map(g=>g?.id),ursprung=ort.gun.herkunft,waffe=ort.gun.id
eingabe(tausch,blick(tausch,ort))
const wahl=fokus(tausch,'loot',id)
eingabe(tausch,{use:true,touchZiel:zielId(tausch,wahl)})
const weiter=lesen(JSON.stringify(tausch))
assert(weiter,'Tausch laden')
const platz=weiter.w.slots.findIndex(g=>g?.herkunft===ursprung)
assert(platz>=0&&weiter.w.slots[platz].id===waffe)
assert(weiter.enemies[id].drop.exchanged)
assert.equal(weiter.enemies[id].drop.gun.id,vor[platz])
assert.deepEqual(weiter.sw.vorrat,tausch.sw.vorrat)
assert.deepEqual(weiter.w.slots,tausch.w.slots)
assert.deepEqual(weiter.enemies[id].drop,tausch.enemies[id].drop)
console.log('Waffentausch',vor[platz],'gegen',waffe,'aus Beute',ursprung,'und anschliessendes Laden')
