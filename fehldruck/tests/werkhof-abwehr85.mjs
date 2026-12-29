// Neue Posten mit echten Bauaufträgen, Zeitschritten und Rückmeldungen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {waffenname} from '../werkhof-erfolg.js'
import {werkhofKlang} from '../audio/werkhof83.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
import {posten85} from '../werkhof-posten85.js'
import {bezirke84} from '../werkhof-felder85.js'
import {bauen,bauplan,module82,deckungNeu,gueltigeBasis} from '../werkhof-basis82.js'
import {ausserBetrieb} from '../werkhof-module83.js'
import {bewegung85,loeschen85} from '../werkhof-abwehr85.js'
import {versorgungSchritt,barriere} from '../werkhof-stellungen.js'
import {bauEingabe83,bauFokus83} from '../werkhof-ego83.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {clear} from '../space.js'

globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {modellPool83}=await import('../werkhof-modell83.js')
const daten=new Map()
globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
const still=()=>{},dt=1/120,nord={x:0,y:0,z:-5},töne=new Set()

function bau(hp=15000){
 const s=werkhofStart(newGame(),31)
 buche(s.hof,320000,'Prüfgeld','welle')
 s.mode='paused'
 s.hof.hp=s.hof.maxHp=hp
 return s
}
function modell(streng=false){
 const teile=[]
 let neu=0
 const form=(...werte)=>assert(werte.every(Number.isFinite))
 const zeichnen=modellPool83({
  box:form,cyl:form,halo:form,ell:form,shaft:form,end:still,
  begin:()=>{const g=new THREE.Group();teile.push(g);return g},
  finish:()=>neu++
 })
 return s=>{
  zeichnen(s)
  if(streng)for(const g of teile)assert.equal(typeof g.visible,'boolean')
  const bild=teile.filter(g=>g.visible).map(g=>{
   g.updateMatrix();assert(g.matrix.elements.every(Number.isFinite));return [...g.matrix.elements]
  })
  return {neu,bild}
 }
}
function aufbau(art,zusatz){
 const s=bau(),h=s.hof,ereignisse=[],emit=q=>ereignisse.push(q)
 assert(bauen(s,art,nord),art)
 if(zusatz)assert(bauen(s,zusatz,{...nord,z:-9}))
 s.mode='play';assert(starten(s))
 hofSchritt(s,dt,emit)
 const [b,a]=h.versorgung.bauten,e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-11,hp:240,vest:0,stun:0})
 b.zeit=0;h.naechste=Infinity;h.radarDefekt84=true
 function tick(n=1){
  for(let i=0;i<n;i++){
   s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,emit)
  }
 }
 function antwort(){
  const name='hof'+art[0].toUpperCase()+art.slice(1)+'85'
  assert(ereignisse.some(q=>q.type==='sound'&&q.name===name),name)
  töne.add(name)
  assert(gueltigeBasis(h.versorgung,h.maxHp),art)
  if(['beton','hesco'].includes(art))return
  const vor=h.zeit,ab=bewegung85(b).ab,bild=modell(!a)
  h.zeit=ab+.02
  const start=bild(s)
  h.zeit=ab+.8
  assert.notDeepEqual(start.bild,bild(s).bild,art)
  h.zeit=vor
 }
 return {s,h,b,a,e,tick,emit,antwort}
}
assert.equal(Object.keys(posten85).length,12)
for(const art of ['minigun','moerser','abfang','bunker']){
 const s=bau(7500)
 assert.match(bauplan(s,art,nord).sperre,/HQ-Stufe 9/)
 s.hof.hp=s.hof.maxHp=10000
 assert.equal(bauplan(s,art,nord).preis,posten85[art].preis)
 assert(bauen(s,art,nord))
}
// Eine Kolonne bleibt bis zum Durchbruch stehen und erzeugt dasselbe
// Materialgeräusch wie der Nahkampfangriff auf diese Deckung.
for(const [art,ton] of Object.entries({beton:'hofBeton85',hesco:'hofHesco85',bunker:'metal',schiebetor:'metal',sack:'wood'})){
 const s=bau(),h=s.hof,ev=[],v=fahrzeug('tank',20)
 assert(bauen(s,art,nord),art)
 const b=h.versorgung.bauten[0]
 b.rest=.01
 Object.assign(v,{...nord,z:-6,waffenausfall:true})
 h.wagen.push(v)
 const weiter=()=>fahrdienst(s,v,dt,q=>ev.push(q),still,still)
 weiter()
 assert.equal(v.speed,0);assert.equal(b.rest,0)
 assert(ev.some(q=>q.type==='sound'&&q.name===ton),art)
 weiter();assert(v.speed>0)
}
for(const art of ['beton','hesco']){
 const {s,h,b,e,emit,antwort}=aufbau(art)
 const sicht=y=>clear(s,{...nord,z:-4,y},{...nord,z:-6,y})
 assert(!sicht(.62))
 assert.equal(sicht(1.58),art==='beton')
 e.z=-5.32
 assert(barriere(s,e,1,emit))
 assert(b.rest<posten85[art].vorrat)
 antwort()
 b.rest=.01
 assert(barriere(s,e,dt,emit))
 assert.equal(h.deckung83.length,0);assert(sicht(.62))
}
{
 const {s,h,b,e,tick,antwort}=aufbau('beobachter')
 e.auftrag='Nord';e.z=-1;tick()
 assert.equal(b.rest,100)
 e.z=-11;tick(30)
 assert(e.markiert83>h.zeit&&e.stun>s.t)
 antwort()
}
{
 const {s,h,b,e,tick,antwort}=aufbau('radar','hesco')
 e.walk=0;tick()
 assert.equal(b.rest,80)
 e.walk=1;s.clouds.push({...nord,z:-9,y:1,until:100})
 tick(30)
 assert(e.markiert83>h.zeit)
 antwort()
}
{
 const {s,b,e,tick,antwort}=aufbau('schrot')
 const anderer={...e,x:1},aussen={...e,x:4}
 s.enemies.push(anderer,aussen)
 tick();assert(e.hp<240&&anderer.hp<240);assert.equal(aussen.hp,240)
 assert.equal(b.rest,25)
 antwort()
}
{
 const {b,e,tick}=aufbau('schrot','hesco')
 tick(4)
 assert.equal(b.rest,26);assert.equal(e.hp,240)
}
{
 const {b,e,tick,antwort}=aufbau('praezision')
 tick();assert.equal(b.rest,20)
 e.z=-19;e.typ='sniper';e.hp=48
 tick(32)
 assert.equal(e.hp,0);assert.equal(e.hofWaffe,'posten_praezision')
 assert.equal(waffenname(e.hofWaffe),posten85.praezision.name)
 antwort()
}
{
 const {e,b,tick,antwort}=aufbau('minigun')
 e.hp=2000
 tick(40);assert.equal(b.rest,360)
 tick(130);assert.equal(b.rest,348)
 assert(e.hp<2000)
 antwort()
}
{
 const {b,e,tick,antwort}=aufbau('bunker')
 e.z=-2;tick();assert.equal(b.rest,680)
 e.z=-12;tick(32);assert(b.rest<680&&e.hp<240)
 antwort()
}
{
 const {s,h,b,e,tick,antwort}=aufbau('moerser','hesco')
 e.z=-25;tick()
 assert.equal(b.rest,9)
 e.markiert83=h.zeit+5;tick(30)
 assert.equal(h.flug85.length,1);assert.equal(e.hp,240)
 antwort()
 tick(345)
 assert.equal(h.flug85.length,0)
 assert(e.hp<240)
 assert.equal(waffenname('posten_moerser'),posten85.moerser.name)
 h.phase='pause';h.flug85.push({});tick()
 assert.equal(h.flug85.length,0)
}
{
 const {s,h,b,e,tick,antwort}=aufbau('abfang')
 e.typ='operator'
 const drohne={x:0,y:3.6,z:-12,hp:1}
 e.aktion85={drohnen:[drohne]}
 tick();assert.equal(h.flug85.length,1)
 antwort()
 tick(20);assert.equal(drohne.hp,0)
 e.typ='drohne';e.salven83={pos:{x:0,y:3.7,z:-12}};b.zeit=0
 tick(20);assert(!e.salven83&&e.pause83>s.t)
 const v=fahrzeug('heli',1)
 Object.assign(v,{x:-5,y:15,z:-16})
 h.wagen.push(v);b.zeit=0
 tick(55);assert.equal(v.hp,0);assert.equal(v.hofWaffe,'posten_abfang')
 e.hang83={schwimmen85:true};b.zeit=0;tick()
 assert.equal(h.flug85.length,0)
 e.hang83={};e.y=4;b.zeit=0;tick(32)
 assert(e.hp<240)
}
{
 const {h,b,a,tick,antwort}=aufbau('werkstatt','beton')
 a.rest=61;a.ausBis83=h.zeit+6
 tick()
 assert.equal(a.rest,136);assert.equal(b.rest,23)
 assert(!a.ausBis83)
 antwort()
}
{
 const {s,h,b,tick,antwort}=aufbau('loescher')
 const wrack={...nord,ab:h.zeit,impuls:h.zeit+1.8,bis:h.zeit+30}
 h.wracks=[wrack,{...wrack,y:4},{...wrack,x:-16},{...wrack,wasser:true}]
 h.gluht83={bis:s.t+1.5}
 Object.assign(s.p,{...nord,z:-8})
 tick()
 assert.equal(b.rest,15)
 assert(wrack.geprueft84&&!wrack.impuls&&!h.gluht83)
 assert.equal(loeschen85(s,b,12),0)
 assert.equal(loeschen85(s,b,18),1)
 antwort()
}
{
 const {h,b,e,tick}=aufbau('schrot')
 h.plan.totalausfall85=true;tick()
 assert(h.dunkel83&&ausserBetrieb(h,b))
 assert.equal(e.hp,240)
 h.notbetrieb85=true;tick()
 assert(!h.dunkel83&&!ausserBetrieb(h,b))
 assert(e.hp<240)
}
{
 const s=bau(1000),h=s.hof
 assert(bauen(s,'generator',nord))
 const b=h.versorgung.bauten[0]
 s.mode='play';starten(s);hofSchritt(s,dt,still)
 const tick=n=>{for(let i=0;i<n;i++){s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,still)}}
 h.plan.totalausfall85=true;b.revier85=0;h.reviere84=0
 const rest=b.rest
 tick(120)
 assert(h.dunkel83);assert.equal(b.rest,rest)
 h.reviere84=1;tick(120)
 assert(h.strom83&&b.rest<rest)
}
{
 const {s,h,b,tick}=aufbau('mg')
 Object.assign(s.p,{...nord,z:-4,ground:true})
 b.revier85=0;h.reviere84=1
 assert.equal(bauFokus83(s)?.key,'mgStart')
 bauEingabe83(s,{use:true},dt,still);assert.equal(h.mg83,b)
 h.reviere84=0;tick();bauEingabe83(s,{},dt,still)
 assert(!h.mg83&&!bauFokus83(s))
}
{
 // Der Förderer beliefert verlorene Aussenposten erst wieder nach Rückeroberung.
 const {h,b,a,tick}=aufbau('foerderer','minigun')
 a.rest=0;a.revier85=0;h.reviere84=0
 tick();assert.equal(a.rest,0)
 h.reviere84=1;b.zeit=0;tick();assert.equal(a.rest,60)
}
{
 const s=bau(),h=s.hof
 s.mode='play';starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused';h.netzDefekt84=true
 function reihe(arten,x0,z0,w,d){
  for(const art of arten){
   let platz
   for(let z=z0;!platz&&z<=z0+d;z+=3)for(let x=x0;x<=x0+w;x+=3){
    const p={x,y:0,z}
    if(!bauplan(s,art,p).sperre){platz=p;break}
   }
   assert(platz&&bauen(s,art,platz),art)
  }
 }
 reihe(Object.keys(module82),-23,-17,48,39)
 h.reviere84=h.versorgung.erweitert85=15
 for(const r of bezirke84)reihe(['abfang','minigun','moerser','bunker','werkstatt','schrot','beton','hesco'],r.x-15,r.z-12,30,24)
 const liste=h.versorgung.bauten
 assert.equal(liste.length,68)
 assert(gueltigeBasis(h.versorgung,h.maxHp))
 delete h.netzDefekt84
 const bild=modell()
 const nah=bild(s)
 assert(nah.bild.length>=68)
 for(const r of bezirke84){Object.assign(s.p,{x:r.x,y:0,z:r.z});assert(bild(s).bild.length>=68)}
 const vor=bild(s).neu
 for(let i=0;i<8;i++){h.zeit+=dt;assert.equal(bild(s).neu,vor)}
 h.reviere84=0;deckungNeu(h)
 assert(!h.deckung83.some(q=>q.b.revier85!=null))
 assert(liste.filter(b=>b.revier85!=null).every(b=>ausserBetrieb(h,b)))
 h.reviere84=15;deckungNeu(h)
 assert.equal(sichern(s),'gespeichert')
 const spiel=fortsetzen()
 assert.deepEqual(spiel.hof.versorgung,h.versorgung)
 spiel.mode='play'
 assert(starten(spiel))
 for(let i=0;i<360;i++){
  spiel.t+=dt;hofSchritt(spiel,dt,still)
  if(!(i%30))assert(gueltigeBasis(spiel.hof.versorgung,spiel.hof.maxHp))
 }
 assert.equal(spiel.hof.versorgung.bauten.length,68)
}
assert.equal(töne.size,12)
for(const name of töne)assert(werkhofKlang[name]?.length,name)
console.log('Werkhof 8.5c · 12 Posten, Flugbahnen, Strom, 12 Klänge, Animationen, 68 Plätze und Wiederaufnahme bestanden')
