// 20 neue Stellungen mit der echten Versorgungsschleife, Animationen
// sowie maximaler Belegung aller fünf Baugebiete testen.
import assert from 'node:assert/strict'
import {bau,modell,still,dt,nord} from './werkhof-abwehr-hilfen.mjs'
import {starten,hofSchritt} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {bauen,bauplan,module82,deckungNeu,gueltigeBasis} from '../werkhof-basis82.js'
import {sparten87} from '../werkhof-sparten87.js'
import {posten87,klang87} from '../werkhof-posten87.js'
import {posten86,strom86,vorrat86,nachfuehren86} from '../werkhof-posten86.js'
import {ort87,beschleunigung87} from '../werkhof-abwehr87.js'
import {schalten84} from '../werkhof-abwehr84.js'
import {bezirke84} from '../werkhof-felder85.js'
import {versorgungSchritt,barriere} from '../werkhof-stellungen.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {festton87} from '../werkhof-festton87.js'
import {waffenname} from '../werkhof-erfolg.js'
import {clear} from '../space.js'
const arten=Object.keys(posten87)
assert.equal(arten.length,20)
assert.deepEqual(Object.values(sparten87).flat().sort(),Object.keys(module82).sort())
assert.equal(new Set(Object.values(module82).map(m=>m.zeichen)).size,103)
function aufbau(art,zusatz){
 const s=bau(75000),h=s.hof,ereignisse=[],emit=q=>ereignisse.push(q)
 assert(bauen(s,art,nord),art)
 if(zusatz)assert(bauen(s,zusatz,{...nord,x:3}))
 s.mode='play';assert(starten(s));hofSchritt(s,dt,emit)
 const [b,a]=h.versorgung.bauten,e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-16,hp:240,vest:0,stun:0})
 b.zeit=0;h.naechste=Infinity;h.radarDefekt84=true
 function tick(n=1){
  for(let i=0;i<n;i++){s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,emit)}
 }
 function pruefen(){
  const name=klang87(art),bild=modell(true)
  assert(ereignisse.some(q=>q.type==='sound'&&q.name===name),name)
  assert(festton87[name].length>1,name)
  assert(gueltigeBasis(h.versorgung,h.maxHp),art)
  const vor=h.zeit,anfang=bild(s).bild
  h.zeit+=.73
  assert.notDeepEqual(anfang,bild(s).bild,art)
  h.zeit=vor
 }
 return {s,h,b,a,e,tick,emit,pruefen}
}
const trupp=()=>({x:0,y:0,z:-3.7,hp:30,maxHp:100,mag:2,magMax:30})
for(const art of ['graben','panzerigel','schuetzengraben','schleuse','kaserne']){
 const {s,h,b,e,emit,tick,pruefen}=aufbau(art)
 const sicht=()=>clear(s,{...nord,z:-4,y:.24},{...nord,z:-6,y:.24})
 assert(!sicht(),art)
 const t=trupp();h.soldaten87=[t]
 if(art==='schleuse'){
  schalten84(s,b,emit);assert(sicht())
  t.z=-5;schalten84(s,b,emit);assert(b.offen84)
  t.z=-3.7;schalten84(s,b,emit);assert(!sicht())
 }
 e.z=-5.3;assert(barriere(s,e,1,emit));assert(b.rest<posten87[art].vorrat)
 tick();pruefen()
 if(art==='schuetzengraben')assert.equal(t.mag,t.magMax)
 if(art==='kaserne')assert(t.hp>30)
 b.rest=.02;assert(barriere(s,e,dt,emit));assert(sicht())
}
for(const [art,m] of Object.entries(posten87)){
 if(!m.schaden)continue
 const {h,b,e,tick,pruefen}=aufbau(art)
 assert.equal(waffenname('posten_'+art),m.name)
 if(m.luft){
  tick();assert.equal(b.rest,m.vorrat);b.zeit=0
  e.typ='drohne';e.salven83={pos:{x:0,y:3,z:-11}}
 }else e.hp=12
 tick(art==='m134paar'?40:1);pruefen()
 if(m.lenkung){assert.equal(h.flug85.length,1);tick(16);assert(!h.flug85.length)}
 if(m.luft)assert(!e.salven83,art)
 else assert(e.hp<=0,art)
 assert.equal(b.treffer86,1);assert.equal(b.abschuss86,1)
 if(m.mobil)assert.notEqual(ort87(b).z,b.z)
}
for(const art of ['luftradar','funkbus']){
 const {e,b,a,h,tick,pruefen}=aufbau(art,'gepard')
 e.typ='drohne';tick();pruefen()
 assert(e.markiert83>h.zeit);assert(beschleunigung87(h,a)>0)
 if(art==='funkbus')assert.notEqual(ort87(b).z,b.z)
}
for(const art of ['lazarett','depot','garage']){
 const {a,h,tick,pruefen}=aufbau(art,'jeep')
 const t=trupp();h.soldaten87=[t]
 if(art==='garage'){a.ausBis83=h.zeit+5;ort87(a).hp=0}
 if(art==='lazarett'){t.hp=0;t.totBis=100}
 tick();pruefen()
 if(art==='lazarett'){assert(t.hp>0&&!t.totBis);tick(370);assert.equal(t.hp,t.maxHp)}
 if(art==='depot'){assert.equal(t.mag,t.magMax);a.rest=0;tick(250);assert(a.rest>0)}
 if(art==='garage'){assert(!a.ausBis83);assert(ort87(a).hp>0)}
}
{
 const s=bau(),h=s.hof
 h.versorgung.fest86=[1,1,7,1];h.umspann84=true
 h.pufferWelle84=h.welle;h.puffer84=30
 versorgungSchritt(s,dt,still)
 assert.equal(h.puffer84,120)
 h.dunkel83=true
 for(const revier85 of [undefined,0,1,2,3])assert(strom86(h,{revier85}))
}
{
 const s=bau(75000),h=s.hof
 buche(h,3400000,'Vollausbau','welle')
 s.mode='play';starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused';h.netzDefekt84=true
 function fuellen(typen,x0,z0,w,d){
  const frei=[]
  for(let z=z0;z<=z0+d;z+=3)for(let x=x0;x<=x0+w;x+=3)frei.push({x,y:0,z})
  for(const art of typen){
   const i=frei.findIndex(p=>!bauplan(s,art,p).sperre)
   assert(i>=0&&bauen(s,art,frei.splice(i,1)[0]),art+' bei '+x0+' · '+h.versorgung.bauten.length)
   const b=h.versorgung.bauten.at(-1)
   if(nachfuehren86.has(art))b.prio86='spezial'
  }
 }
 fuellen([...Object.keys(module82).filter(a=>!module82[a].dach&&!(module82[a].ab>=16)),...arten.slice(0,8)],-23,-17,48,39)
 h.reviere84=h.versorgung.erweitert85=15
 h.versorgung.fest86=[7,7,7,7];h.versorgung.verteilung86=4
 for(const r of bezirke84)fuellen([...arten,...Object.keys(posten86).slice(0,12)],r.x-15,r.z-12,30,24)
 assert(h.bilanz87.every(b=>b.aus>0))
 const liste=h.versorgung.bauten
 assert.equal(liste.length,208);assert.equal(new Set(liste.map(b=>b.art)).size,72)
 assert(gueltigeBasis(h.versorgung,h.maxHp))
 assert(!gueltigeBasis({...h.versorgung,fest86:[11,7,7,7]},h.maxHp))
 assert(!gueltigeBasis({...h.versorgung,bauten:[...liste,liste[0]]},h.maxHp))
 delete h.netzDefekt84
 const bild=modell(true)
 assert(bild(s).bild.length>=208)
 for(const r of bezirke84){
  Object.assign(s.p,{x:r.x,y:0,z:r.z})
  assert(bild(s).bild.length>=208)
 }
 const vor=bild(s).neu
 for(let i=0;i<12;i++){h.zeit+=dt;assert.equal(bild(s).neu,vor)}
 h.reviere84=0;deckungNeu(h);assert(!h.deckung83.some(q=>q.b.revier85!=null))
 h.reviere84=15;deckungNeu(h)
 assert.equal(sichern(s),'gespeichert')
 const spiel=fortsetzen()
 assert.deepEqual(spiel.hof.versorgung,h.versorgung)
 spiel.mode='play';assert(starten(spiel))
 for(let i=0;i<360;i++){
  spiel.t+=dt;hofSchritt(spiel,dt,still)
  if(!(i%30)){
   assert(gueltigeBasis(spiel.hof.versorgung,spiel.hof.maxHp))
   assert(bild(spiel).bild.length>=208)
  }
 }
 assert.equal(spiel.hof.versorgung.bauten.length,208)
 assert(spiel.hof.versorgung.bauten.every(b=>b.rest<=vorrat86(b)))
}
console.log('Werkhof 8.7e · 79 Typen, 20 neue Wirkungen, 208 Plätze, Ortsbilanz, Wiederaufnahme und Modelle bestanden')
