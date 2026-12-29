// Neue Anlagen im regulären Gefecht und mit echter Zieloptik betreiben.
// Die Bau-, Stufen-, Erstattungs- und Energieprüfungen erfolgen zusätzlich
// für alle 103 Typen in werkhof-abwehr86.mjs.
import assert from 'node:assert/strict'
import {bau,modell,dt,nord,still} from './werkhof-abwehr-hilfen.mjs'
import {rekrut87,truppSchritt87} from '../werkhof-trupp87.js'
import {step} from '../mission.js'
import {plan} from '../werkhof-wellen.js'
import {starten,hofSchritt} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {bauen,bauplan,module82,gueltigeBasis} from '../werkhof-basis82.js'
import {posten88,klang88} from '../werkhof-posten88.js'
import {festton88} from '../werkhof-festton88.js'
import {ort87,beschleunigung87} from '../werkhof-abwehr87.js'
import {strom86,tor86,vorrat86} from '../werkhof-posten86.js'
import {schalten84} from '../werkhof-abwehr84.js'
import {bauEingabe83,fern86,visier88,bauFokus83} from '../werkhof-ego83.js'
import {versorgungSchritt} from '../werkhof-stellungen.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {waffenname} from '../werkhof-erfolg.js'
import {bezirke84} from '../werkhof-felder85.js'
import {clear} from '../space.js'
import {waermeVisier} from '../swiss-waerme.js'
const arten=Object.keys(posten88)
assert.equal(arten.length,24)
assert.equal(new Set(Object.values(module82).map(m=>m.name)).size,103)
function aufbau(art,extra){
 const s=bau(180000),h=s.hof,ton=new Set(),emit=q=>{if(q.type==='sound')ton.add(q.name)}
 const m=posten88[art]
 h.maxHp=[75000,100000,135000][m.ab-16]
 assert.match(bauplan(s,art,nord).sperre,/HQ-Stufe/)
 h.maxHp=180000
 assert(bauen(s,art,nord),art)
 if(extra)assert(bauen(s,extra,{...nord,x:3}))
 s.mode='play';assert(starten(s));hofSchritt(s,dt,emit)
 const [b,q]=h.versorgung.bauten,e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-18,hp:8,vest:0,stun:0})
 b.zeit=0;h.naechste=Infinity
 function tick(n=1){
  for(let i=0;i<n;i++){s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,emit)}
 }
 return {s,h,b,q,e,emit,ton,tick}
}
for(const [art,m] of Object.entries(posten88)){
 const {s,h,b,q,e,emit,ton,tick}=aufbau(art,art==='fahrzeugdepot'||art==='kran'?'jeep':art==='umspann'?'mk30':null)
 const bild=modell(true)
 let aktiv
 if(m.schaden){
  assert.equal(waffenname('posten_'+art),m.name)
  if(m.luft){
   tick();assert.equal(b.rest,m.vorrat);b.zeit=0
   e.typ='drohne';e.x=18;e.salven83={pos:{x:0,y:3,z:-11}}
  }
  if(m.mobil)h.soldaten87=[{x:b.x,y:b.y,z:b.z,hp:99,fahrzeug88:b}]
  tick(m.rotor?40:1)
  assert(b.rest<m.vorrat,art)
  aktiv=bild(s).bild
  if(m.bogen||m.lenkung){assert(h.flug85.length,art);tick(62)}
  if(m.luft)assert(!e.salven83,art)
  else assert(e.hp<=0,art)
  if(m.mobil){tick(36);assert.notEqual(ort87(b).z,b.z);assert.equal(beschleunigung87(h,b),.4)}
  assert.equal(b.abschuss86,1,art)
 }else if(tor86(b)){
  const sicht=()=>clear(s,{...nord,z:-4,y:1},{...nord,z:-6,y:1})
  assert(!sicht());schalten84(s,b,emit);assert(sicht())
  e.z=-5;schalten84(s,b,emit);assert(b.offen84)
  e.z=-17;schalten84(s,b,emit);assert(!sicht())
 }else if(art==='unterstand'){
  const t={x:0,y:0,z:-3,hp:30,maxHp:100,mag:0,magMax:15}
  h.soldaten87=[t];tick();assert.equal(t.mag,15);assert(t.hp>30)
 }else if(art==='umspann'){
  h.netzAus88=16
  assert(!strom86(h,q));tick();assert(strom86(h,q))
  h.quartier84={tore:{},strom87:2}
  assert(!strom86(h,q))
 }else if(art==='fahrzeugdepot'){
  q.rest=0;tick();assert(q.rest>0&&q.rest<=vorrat86(q))
 }else if(art==='kran'){
  ort87(q).hp=0;tick();assert(ort87(q).hp>0)
 }else{e.auftrag=true;tick();assert(e.markiert83>h.zeit)}
 assert(ton.has(klang88(art)),art)
 assert(festton88[klang88(art)]?.length>=2)
 assert(gueltigeBasis(h.versorgung,h.maxHp),art)
 const vor=aktiv||bild(s).bild
 h.zeit+=1.67
 assert.notDeepEqual(vor,bild(s).bild,art)
}
for(const [art,m] of Object.entries(posten88).filter(([,m])=>m.optik)){
 const {s,h,b,e,emit,tick}=aufbau(art)
 Object.assign(s.p,{x:0,y:0,z:-4,ground:true,yaw:.57,pitch:-.023})
 assert.equal(bauFokus83(s)?.key,'mgStart')
 assert(fern86(s,b));assert.equal(h.mg83,b)
 for(const v of [1,2,0]){
  bauEingabe83(s,{reload:true,aim:true},dt,emit)
  assert.equal(h.fernblick86.waerme,v)
  assert.equal(waermeVisier(s),!!v);assert(h.fernblick86.zoom)
 }
 const pos=visier88(b)
 assert.equal(pos.y,m.achse)
 tick(27);assert.equal(b.rest,m.vorrat,'Automatik noch an · '+art)
 // Vom erhöhten Geschütz aus auf die Brustmitte statt über den Kopf zielen.
 const zielen=z=>{e.z=z;s.p.pitch=Math.atan2(e.y+1.2-pos.y,pos.z-z)}
 if(m.spreng){
  zielen(-7);bauEingabe83(s,{fire:true},dt,emit)
  assert.equal(b.rest,m.vorrat);assert(h.fernblick86.nah)
 }
 zielen(-18)
 bauEingabe83(s,{fire:true},dt,emit)
 if(m.rotor){tick(40);bauEingabe83(s,{fire:true},dt,emit)}
 assert.equal(b.rest,m.vorrat-1,art);assert(b.zeit>0)
 bauEingabe83(s,{fire:true},dt,emit)
 assert.equal(b.rest,m.vorrat-1,'Ladezeit · '+art)
 if(m.bogen)tick(55)
 assert(e.hp<=0,art)
 bauEingabe83(s,{use:true},dt,emit)
 assert(!h.mg83&&!h.fernblick86);assert.equal(s.p.yaw,.57)
}
{
 const s=bau(180000),h=s.hof
 buche(h,9500000,'Vollausbau','welle')
 s.mode='play';starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused';h.netzDefekt84=true
 function fuellen(typen,x0,z0,w,d){
  const frei=[]
  for(let z=z0;z<=z0+d;z+=3)for(let x=x0;x<=x0+w;x+=3)frei.push({x,y:0,z})
  for(const art of typen){
   const i=frei.findIndex(p=>!bauplan(s,art,p).sperre)
   assert(i>=0&&bauen(s,art,frei.splice(i,1)[0]),art+' bei '+x0+' · '+h.versorgung.bauten.length)
  }
 }
 fuellen([...Object.keys(module82).filter(k=>!module82[k].dach),...arten,...arten.slice(0,8)],-27,-17,54,48)
 h.reviere84=h.versorgung.erweitert85=15
 h.versorgung.fest86=[10,10,10,10];h.versorgung.verteilung86=4
 for(const r of bezirke84)fuellen([...arten,...Object.keys(module82).slice(0,40)],r.x-18,r.z-15,36,30)
 const liste=h.versorgung.bauten
 assert.equal(liste.length,384)
 assert.equal(new Set(liste.map(b=>b.art)).size,96)
 assert(gueltigeBasis(h.versorgung,h.maxHp))
 delete h.netzDefekt84
 const bild=modell(true)
 truppSchritt87(s,dt,still)
 for(let i=0;i<24;i++)assert(rekrut87(s,['infanterie','technik','versorgung','funker'][i%4],4,still))
 assert.equal(h.soldaten87.length,48)
 assert(bild(s).bild.length>=384)
 for(const r of bezirke84){
  Object.assign(s.p,{x:r.x,y:0,z:r.z})
  assert(bild(s).bild.length>=384)
 }
 const vor=bild(s).neu
 for(let i=0;i<12;i++){h.zeit+=dt;assert.equal(bild(s).neu,vor)}
 assert.equal(sichern(s),'gespeichert')
 const t=fortsetzen()
 assert.deepEqual(t.hof.versorgung,h.versorgung)
 assert.equal(t.hof.soldaten87.length,48)
 t.hof.plan=plan(t.hof.seed,250);t.hof.welle=250
 t.mode='play';assert(starten(t))
 const start=performance.now(),zeiten=[]
 for(let i=0;i<720;i++){
  const vor=performance.now()
  step(t,{},1/30,still)
  zeiten.push(performance.now()-vor)
  assert(t.hof.soldaten87.every(e=>[e.x,e.y,e.z,e.yaw,e.hp].every(Number.isFinite)))
 }
 assert(t.hof.lauf>=16,JSON.stringify([t.mode,t.hof.lauf,t.hof.phase,t.hof.naechste,t.hof.zeit]))
 zeiten.sort((a,b)=>a-b)
 const mitte=zeiten.length/2,median=(zeiten[mitte-1]+zeiten[mitte])/2
 console.log('Welle 250 mit 384 Posten und 48 Soldaten · 720 Takte in',Math.round(performance.now()-start),'ms · Median',median.toFixed(2),'ms')
 assert(gueltigeBasis(t.hof.versorgung,t.hof.maxHp))
}
console.log('Werkhof 8.8e · 24 Modelle und Wirkungen, 12 manuelle Geschütze, Wellenstart mit 384 Plätzen und Wiederaufnahme bestanden')
