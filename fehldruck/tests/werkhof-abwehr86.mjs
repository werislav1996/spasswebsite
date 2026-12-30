// Alle Kaufwege führen zum selben Posten. Ein Treffer zählt erst nach
// Einschlag, eine Lieferung erst nach der tatsächlichen Flugzeit.
import assert from 'node:assert/strict'
import {bau,modell,still,dt,nord} from './werkhof-abwehr-hilfen.mjs'
import {modellAusbau} from '../werkhof-sammel87.js'
import {sockel} from '../werkhof-dach.js'
import {starten,hofSchritt} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {bauen,bauplan,module82,deckungNeu,gueltigeBasis,preisService} from '../werkhof-basis82.js'
import {posten86,tor86,strom86,vorrat86,upgradePreis86,nachfuehren86} from '../werkhof-posten86.js'
import {bewegung86,befehl86} from '../werkhof-abwehr86.js'
import {schalten84} from '../werkhof-abwehr84.js'
import {bauEingabe83,fern86} from '../werkhof-ego83.js'
import {ausserBetrieb} from '../werkhof-module83.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {bezirke84} from '../werkhof-felder85.js'
import {versorgungSchritt,barriere} from '../werkhof-stellungen.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {werkhofKlang} from '../audio/werkhof83.js'
import {clear,smokeFree} from '../space.js'

const arten=Object.keys(posten86),klänge=new Set()
assert.equal(arten.length,16)
assert.equal(Object.keys(module82).length,103)
function aufbau(art,zusatz){
 const s=bau(30000),h=s.hof,ereignisse=[],emit=q=>ereignisse.push(q)
 assert(bauen(s,art,nord),art)
 if(zusatz)assert(bauen(s,zusatz,{...nord,x:3}))
 s.mode='play';assert(starten(s));hofSchritt(s,dt,emit)
 const [b,a]=h.versorgung.bauten,e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-16,hp:240,vest:0,stun:0})
 b.zeit=0;h.naechste=Infinity;h.radarDefekt84=true
 function tick(n=1){
  for(let i=0;i<n;i++){s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,emit)}
 }
 function prüfen(){
  const name='hof'+art[0].toUpperCase()+art.slice(1)+'86'
  assert(ereignisse.some(q=>q.type==='sound'&&q.name===name),name)
  klänge.add(name)
  assert(gueltigeBasis(h.versorgung,h.maxHp),art)
  const vor=h.zeit,bild=modell(true)
  h.zeit=(bewegung86(b)?.ab??vor)+.02
  const start=bild(s)
  h.zeit+=.74
  assert.notDeepEqual(start.bild,bild(s).bild,art)
  h.zeit=vor
 }
 return {s,h,b,a,e,tick,emit,prüfen}
}
// Kauf, Upgrade und Reparatur mit exakter Abbuchung bei allen 103 Modulen.
for(const [art,m] of Object.entries(module82)){
 const ort=m.dach?sockel[1]:nord
 const s=bau(180000),h=s.hof
 buche(h,1000000,'Vollausbau','welle')
 h.netzDefekt84=true
 assert(bauen(s,art,ort),art)
 const b=h.versorgung.bauten[0]
 b.rest--
 for(const stufe of [2,3,4,5,6]){
  const geld=h.geld,kosten=upgradePreis86(b)
  assert(kosten>0&&modellAusbau(s,[art],false,still).ok,art)
  assert.equal(geld-h.geld,kosten)
  assert.equal(b.stufe86,stufe)
  assert(vorrat86(b)>m.vorrat)
  assert.equal(b.rest,vorrat86(b)-1)
 }
 assert.equal(upgradePreis86(b),0)
 assert(!modellAusbau(s,[art],false,still).ok)
 const geld=h.geld,kosten=preisService(b)
 assert(bauen(s,'service',ort));assert.equal(geld-h.geld,kosten);assert.equal(b.rest,vorrat86(b))
 assert(gueltigeBasis(h.versorgung,h.maxHp),art)
 b.rest++
 assert(!gueltigeBasis(h.versorgung,h.maxHp),art)
}
for(const art of ['poller','mauer','festungstor']){
 const {s,h,b,e,emit,tick,prüfen}=aufbau(art)
 const sicht=()=>clear(s,{...nord,z:-4,y:.57},{...nord,z:-6,y:.57})
 assert(!sicht())
 if(tor86(b)){
  schalten84(s,b,emit);assert(sicht())
  e.z=-5;schalten84(s,b,emit);assert(b.offen84)
  e.z=-11
  const v=fahrzeug('tank',1)
  Object.assign(v.box,{left:-1.5,right:1.5,low:0,high:3,front:-3,back:-7})
  h.wagen.push(v);schalten84(s,b,emit);assert(b.offen84)
  h.wagen.pop();schalten84(s,b,emit);assert(!sicht())
 }
 e.z=-5.3;assert(barriere(s,e,1,emit));assert(b.rest<posten86[art].vorrat)
 tick();prüfen()
 b.rest=.02;assert(barriere(s,e,dt,emit))
 assert.equal(h.deckung83.length,0);assert(sicht())
}
for(const art of ['nest','zwilling','kanone']){
 const {e,b,tick,prüfen}=aufbau(art)
 e.hp=12;tick();assert(e.hp<=0,art);assert.equal(b.treffer86,1);assert.equal(b.abschuss86,1)
 prüfen()
}
{
 const {s,h,e,b,tick,prüfen}=aufbau('salve')
 tick();assert.equal(h.granaten83.length,3);assert.equal(b.rest,33)
 assert.equal(e.hp,240);prüfen();tick(88)
 assert(!h.granaten83.length);assert(b.treffer86>=1&&e.hp<240)
 assert(s.enemies.length)
}
{
 const {h,e,b,tick,prüfen}=aufbau('panzerabwehr')
 const v=fahrzeug('tank',1)
 Object.assign(v,{x:0,y:0,z:-20})
 Object.assign(v.box,{x:0,y:1.5,z:-20,w:3,d:4,h:3,left:-1.5,right:1.5,low:0,high:3,front:-18,back:-22})
 h.wagen.push(v);tick()
 assert.equal(h.flug85.length,1);assert.equal(v.hp,v.maxHP);prüfen()
 tick(42);assert.equal(h.flug85.length,0);assert(v.hp<v.maxHP&&e.hp<240);assert.equal(b.treffer86,2)
}
{
 const {e,b,tick,prüfen}=aufbau('ciws')
 e.typ='drohne';e.salven83={pos:{x:0,y:3,z:-11}}
 tick();assert.equal(b.rest,640);assert(bewegung86(b).anlauf)
 tick(40);assert.equal(b.rest,639);assert(!e.salven83);assert.equal(b.abschuss86,1)
 prüfen()
}
for(const [art,ziel] of [['flickdrohne','mauer'],['kurier','fern']]){
 const {h,b,a,tick,prüfen}=aufbau(art,ziel)
 const flick=art==='flickdrohne',rest=flick?135:0
 h.versorgung.modellstufen[a.art]=a.stufe86=3;a.rest=rest
 if(flick)a.ausBis83=h.zeit+5
 tick();assert.equal(a.rest,rest);assert.equal(h.dienst86.length,1)
 prüfen();tick(66)
 b.zeit=0;tick();assert(!h.dienst86.length,'Kopter auf Rückflug')
 tick(60)
 assert.equal(a.rest,rest+(flick?135:Math.ceil(vorrat86(a)/4)))
 assert(!a.ausBis83)
 const vorher=a.rest
 assert.equal(h.dienst86.length,1)
 b.ausBis83=h.zeit+5;tick(99);assert.equal(a.rest,vorher);assert(!h.dienst86.length)
}
{
 const {s,e,tick,prüfen}=aufbau('stoerer')
 e.typ='drohne';e.salven83={pos:{x:0,y:3,z:-11}}
 tick();assert(!e.salven83);assert(e.stun>s.t);prüfen()
}
{
 const {s,e,b,tick,prüfen}=aufbau('rauch')
 e.typ='sniper';tick()
 assert(!smokeFree(s,{...b,y:1},{...e,y:1.61}));prüfen()
}
{
 const {s,tick,prüfen}=aufbau('mobil')
 Object.assign(s.p,{...nord,z:-4,hp:50,armor:10})
 tick();assert.equal(s.p.hp,66);assert.equal(s.p.armor,16);prüfen()
}
{
 const {s,h,b,e,emit,tick,prüfen}=aufbau('fern')
 Object.assign(s.p,{x:7,y:0,z:-11,yaw:1.34,pitch:.132,ground:true})
 e.hp=10;tick();assert.equal(b.rest,230)
 assert(fern86(s,b));assert.equal(h.mg83,b)
 bauEingabe83(s,{fire:true},dt,emit)
 assert.equal(b.rest,229);assert.equal(b.treffer86,1)
 assert.equal(s.p.x,7);prüfen()
 h.dunkel83=true;bauEingabe83(s,{},dt,emit)
 assert(!h.mg83&&!h.fernblick86);assert.equal(s.p.yaw,1.34);assert.equal(s.p.pitch,.132)
 assert(!fern86(s,b))
}
{
 const {e,a,tick,h,prüfen}=aufbau('kommando','wache')
 tick();assert(e.markiert83>h.zeit);assert(befehl86(h,a));prüfen()
}
// Ein Zielmodus darf die Zulässigkeit nicht umgehen.
for(const art of ['wache','turm','schrot','zwilling']){
 const {s,e,b,tick}=aufbau(art)
 e.z=-9;e.typ='soldat';e.kind='guard';delete e.auftrag
 const stark={...e,x:1,z:-11,hp:440},spezial={...e,x:-1,z:-12,typ:'pionier'}
 s.enemies.push(stark,spezial)
 for(const [prio86,ziel] of [['stark',stark],['spezial',spezial],['nah',e]]){
  b.zeit=0;b.prio86=prio86
  const hp=ziel.hp;tick()
  assert(ziel.hp<hp,art+' '+prio86)
 }
}
{
 const {h,e,b,tick}=aufbau('zwilling')
 const v=fahrzeug('heli',3)
 Object.assign(v,{x:0,y:3,z:-21})
 h.wagen.push(v)
 b.prio86='luft';tick()
 assert(v.hp<v.maxHP&&e.hp===240,'Flugziel trotz näherem Bodenziel')
}
{
 const {h,b,tick}=aufbau('kanone')
 h.netzDefekt84=true;h.umspann84=true
 h.versorgung.fest86=[1,1,4,1];h.versorgung.verteilung86=1
 delete h.pufferWelle84;tick()
 assert(h.puffer84>74&&h.puffer84<75)
 h.puffer84=0;tick();assert(h.dunkel83)
 assert(ausserBetrieb(h,b));assert(strom86(h,{revier85:1}))
 assert(!strom86(h,{revier85:2}))
 h.versorgung.verteilung86=4;assert(!ausserBetrieb(h,b))
 h.umspann84=false;assert(ausserBetrieb(h,b))
}
// Vollausbau mit Upgrade-Markierungen, allen Modellstufen und Speicherprobe.
{
 const s=bau(30000),h=s.hof
 buche(h,600000,'Vollausbau','welle')
 s.mode='play';starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused';h.netzDefekt84=true
 function füllen(typen,x0,z0,w,d){
  for(const art of typen){
   let frei
   for(let z=z0;!frei&&z<=z0+d;z+=3)for(let x=x0;x<=x0+w;x+=3){
    const p={x,y:0,z}
    if(!bauplan(s,art,p).sperre){frei=p;break}
   }
   assert(frei&&bauen(s,art,frei),art)
   if(art==='kanone'||art==='kommando'){
    if(!h.versorgung.modellstufen[art])assert(modellAusbau(s,[art],true,still).ok)
    assert.equal(h.versorgung.bauten.at(-1).stufe86,6)
   }
   const b=h.versorgung.bauten.at(-1)
   if(nachfuehren86.has(art))b.prio86='spezial'
  }
 }
 füllen(Object.keys(module82).slice(0,48),-23,-17,48,39)
 h.reviere84=h.versorgung.erweitert85=15
 h.versorgung.fest86=[4,4,4,4];h.versorgung.verteilung86=4
 for(const r of bezirke84)füllen(arten,r.x-15,r.z-12,30,24)
 const liste=h.versorgung.bauten
 assert.equal(liste.length,112);assert.equal(new Set(liste.map(b=>b.art)).size,52)
 assert(gueltigeBasis(h.versorgung,h.maxHp))
 delete h.netzDefekt84
 const bild=modell(true)
 assert(bild(s).bild.length>=112)
 for(const r of bezirke84){
  Object.assign(s.p,{x:r.x,y:0,z:r.z})
  assert(bild(s).bild.length>=112)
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
  if(!(i%30))assert(gueltigeBasis(spiel.hof.versorgung,spiel.hof.maxHp))
 }
 assert.equal(spiel.hof.versorgung.bauten.length,112)
}
assert.equal(klänge.size,16)
for(const name of klänge)assert(werkhofKlang[name]?.length,name)
console.log('Werkhof 8.6d · 103 Postentypen mit 5 Ausbaustufen, 16 neue Wirkungen, Animationen und Klänge, Zielwahl, Fernzugriff, Strom und 112 Plätze mit Wiederaufnahme bestanden')
