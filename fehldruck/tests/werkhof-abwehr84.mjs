// Einbau, Kauf, Betrieb, Reparatur und Persistenz der zehn mobilen Posten.
import {posten87} from '../werkhof-posten87.js'
import {posten86} from '../werkhof-posten86.js'
import assert from 'node:assert/strict'
import {waffenname} from '../werkhof-erfolg.js'
import {werkhofKlang} from '../audio/werkhof83.js'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {bedarfKaufen} from '../werkhof-bedarf.js'
import {sichern,fortsetzen,auspacken} from '../werkhof-stand.js'
import {hqStufe,platzLimit,module82,bauen,bauplan,gueltigeBasis,stufen83} from '../werkhof-basis82.js'
import {startEgo83,bauHinweis83} from '../werkhof-ego83.js'
import {bewegung84} from '../werkhof-abwehr84.js'
import {posten85} from '../werkhof-posten85.js'
import {posten84} from '../werkhof-posten84.js'
import {versorgungSchritt,barriere} from '../werkhof-stellungen.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {clear,move} from '../space.js'

const daten=new Map(),nord={x:0,y:0,z:-5},dt=1/120,still=()=>{}
globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
const neu=()=>{
 const s=werkhofStart(newGame(),31)
 buche(s.hof,1600000,'Prüfgeld','welle')
 return s
}
// Echte Transformationsgruppen, ohne GPU und Texturatlas. Zu jedem Signal
// werden der Beginn und ein späteres Bild desselben Einsatzes verglichen.
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {postenbild84}=await import('../werkhof-postenbild84.js')
function pruefeBewegung(s,b){
 const teile=[]
 const form=(...werte)=>assert(werte.every(Number.isFinite),b.art)
 const formen={box:form,cyl:form,halo:form,ell:form,shaft:form}
 const zeigen=postenbild84(formen,formen,b.art,0,fn=>{
  const g=new THREE.Group()
  teile.push(g);fn()
  return g
 })
 const h=s.hof,vor=h.zeit,ab=bewegung84(b).ab
 function bild(dt,nacht){
  h.zeit=ab+dt;zeigen(s,b,nacht)
  return teile.map(g=>{
   g.updateMatrix()
   assert(g.matrix.elements.every(Number.isFinite),b.art)
   return [g.visible,...g.matrix.elements]
  })
 }
 assert.notDeepEqual(bild(.04,1),bild(.65,0),b.art)
 h.zeit=vor
}
const sounds=new Set()
function aufbauen(art,zweit){
 const s=neu(),h=s.hof,ev=[],emit=q=>ev.push(q)
 h.hp=h.maxHp=7500
 s.mode='paused'
 assert(bauen(s,art,nord),art)
 if(zweit)assert(bauen(s,zweit,{...nord,z:-10}))
 s.mode='play'
 starten(s);hofSchritt(s,dt,emit)
 const e=s.enemies[0],b=h.versorgung.bauten[0],a=h.versorgung.bauten[1]
 Object.assign(e,{x:0,y:0,z:-11,hp:240,vest:0,stun:0})
 h.naechste=Infinity
 b.zeit=0
 function tick(n=1){
  for(let i=0;i<n;i++){
   s.t+=dt;h.zeit+=dt;versorgungSchritt(s,dt,emit)
  }
 }
 function ton(name){
  const key='hof'+name
  assert(ev.some(q=>q.type==='sound'&&q.name===key),key)
  assert(werkhofKlang[key]?.length,key)
  pruefeBewegung(s,b)
  sounds.add(key)
  assert(gueltigeBasis(h.versorgung,h.maxHp))
 }
 return {s,h,b,a,e,tick,ev,emit,ton}
}
assert.equal(Object.keys(posten84).length,10)
assert.equal(Object.keys(module82).length,103)
assert.equal(new Set(Object.values(module82).map(m=>m.zeichen)).size,103)

{
 const s=neu(),h=s.hof
 h.shop='schrank'
 const stufen=[1000,1300,1700,2200,3000,4000,5500,7500,10000,15000,20000,30000,40000,55000,75000,100000,135000,180000]
 assert.deepEqual(stufen83.map(q=>q.hp),stufen)
 for(let i=1;i<stufen.length;i++){
  h.zeit++
  const vor=h.geld
  if(i>=5){
   h.fertig=[10,15,20,30,40,50,65,80,100,125,150,175,200][i-5]-1
   assert(!bedarfKaufen(s,'ausbau','stufe'))
   h.fertig++
  }
  assert(bedarfKaufen(s,'ausbau','stufe'))
  assert.equal(h.hp,stufen[i]);assert.equal(hqStufe(h),i+1)
  assert.equal(platzLimit(h),i>=12?[56,64,80,96,112,128][i-12]:i>=9?36+6*(i-9):i===8?30:12+2*i)
  assert.equal(vor-h.geld,stufen83[i].preis)
 }
 h.zeit++
 assert(!bedarfKaufen(s,'ausbau','stufe'))
}
{
 const s=neu(),h=s.hof
 s.mode='paused'
 h.maxHp=4000
 assert.match(bauplan(s,'turm',nord).sperre,/HQ-Stufe 7/)
 assert.match(bauplan(s,'reparatur',nord).sperre,/HQ-Stufe 7/)
 for(const p of [{x:3,y:0,z:15},{x:-3,y:12.26,z:15},{x:4,y:12.26,z:12}]){
  assert.match(bauplan(s,'claymore',p).sperre,/freihalten/)
 }
 const alt=h.geld
 assert.match(bauplan(s,'generator',nord).sperre,/Notstrom/)
 assert(!bauen(s,'generator',nord))
 assert.equal(h.geld,alt)
 h.netzDefekt84=true
 assert(bauen(s,'generator',nord))
 h.maxHp=7500
 const g=h.geld
 h.rabatt84=true
 const p={...nord,x:3}
 const preis=Math.ceil(module82.rakete.preis*.85)
 assert.equal(bauplan(s,'rakete',p).preis,preis)
 assert(bauen(s,'rakete',p))
 h.rabatt84=false
 assert.equal(h.geld,g-preis)
 assert(bauen(s,'verkauf',p))
 assert.equal(h.geld,g-preis+Math.floor(preis/2))
}
{
 const s=neu(),h=s.hof
 h.maxHp=h.hp=7500
 starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused'
 h.netzDefekt84=true;h.rabatt84=true
 for(const art of [...Object.keys(module82).filter(a=>!module82[a].dach&&!(module82[a].ab>=16)&&!Object.hasOwn(posten87,a)&&!Object.hasOwn(posten85,a)&&!Object.hasOwn(posten86,a)),'sani','sack']){
  let platz
  for(let z=-17;!platz&&z<=22;z+=3)for(let x=-23;x<25;x+=3){
   const q={x,y:0,z}
   if(!bauplan(s,art,q).sperre){platz=q;break}
  }
  assert(platz,art)
  assert(bauen(s,art,platz),art)
 }
 delete h.netzDefekt84
 const liste=h.versorgung.bauten
 assert.equal(liste.length,26)
 assert(!bauen(s,'munition',{...nord,x:10}))
 assert(!gueltigeBasis(h.versorgung,5500))
 const tor=liste.find(b=>b.art==='schiebetor')
 tor.offen84=true
 assert.equal(sichern(s),'gespeichert')
 const q=fortsetzen()
 assert.deepEqual(q.hof.versorgung,h.versorgung)
 assert(!q.hof.deckung83.some(p=>p.b.art==='schiebetor'))
 const alt=JSON.parse(daten.get('nassfutter.fehldruck.werkhof.stand.v1'))
 for(const hp of [5501,7499,7501,9900]){
  const falsch=structuredClone(alt)
  falsch.hof.maxHp=hp;falsch.hof.hp=hp
  assert(!auspacken(JSON.stringify(falsch)),String(hp))
 }
 for(const [art,key,wert] of [['turm','rest',.5],['rakete','rest',12],['schiebetor','offen84',1],
   ['sack','offen84',true],['foerderer','depot84','ja']]){
  const falsch=structuredClone(alt)
  falsch.hof.versorgung.bauten.find(b=>b.art===art)[key]=wert
  assert(!auspacken(JSON.stringify(falsch)),art)
 }
}
{
 // Das HUD kann noch vor dem nächsten Simulationstakt gerendert werden.
 const s=neu()
 s.hof.maxHp=7500;s.hof.rabatt84=true;s.mode='paused'
 Object.assign(s.p,{x:0,y:0,z:-4,yaw:0,pitch:-.41,ground:true})
 for(const [art,m] of Object.entries(posten84)){
  assert(startEgo83(s,art))
  assert.equal(s.hof.ego83.preis,Math.ceil(m.preis*.85))
  assert(bauHinweis83(s).includes(m.name))
 }
}
{
 // Bereits in 8.3 zugelassene Plätze bei den neuen HQ-Installationen.
 for(const [x,y,z,art] of [[7,4.26,11,'sensor'],[-7,8.26,7,'sensor'],[1,8.26,7,'mg']]){
  assert(gueltigeBasis({bauten:[{x,y,z,art,rest:2,yaw:0,pitch:0,zeit:0}]},3000))
 }
}
{
 const {s,h,b,e,tick,ton}=aufbauen('turm')
 h.netzDefekt84=true;h.radar83=0
 tick(30)
 assert(h.dunkel83&&!h.strom83)
 assert.equal(b.rest,96);assert(!e.markiert83)
 h.netzDefekt84=false
 h.radarDefekt84=true;h.radar83=0
 tick()
 assert.equal(waffenname(e.hofWaffe),posten84.turm.name)
 assert(!e.markiert83);assert.equal(b.rest,95);assert(e.hp<240);ton('Turm')
}
{
 const {h,e,tick}=aufbauen('turm')
 e.x=60;h.radar83=0
 tick()
 assert(!e.markiert83)
 h.umspann84=true;h.radar83=0
 tick()
 assert(e.markiert83>h.zeit)
}
{
 const {b,e,tick}=aufbauen('flak')
 e.hang83={einstieg84:true}
 tick()
 assert.equal(b.rest,40)
 delete e.hang83.einstieg84
 tick(36)
 assert.equal(b.rest,39)
}
{
 const {s,h,b,e,tick,ton}=aufbauen('flamme')
 tick()
 assert.equal(waffenname(e.hofWaffe),posten84.flamme.name)
 assert(e.burn?.until>s.t)
 assert.equal(b.rest,35);ton('Flamme')
}
{
 const {h,b,tick,ton}=aufbauen('rakete')
 const v=fahrzeug('tank',1)
 Object.assign(v,{x:0,y:0,z:-20})
 Object.assign(v.box,{x:0,y:1.5,z:-20,w:3,d:4,h:3,left:-1.5,right:1.5,low:0,high:3,front:-18,back:-22})
 h.wagen.push(v)
 tick()
 assert.equal(b.rest,5);assert.equal(h.raketen84.length,1);assert.equal(v.hp,v.maxHP)
 tick(42)
 assert.equal(h.raketen84.length,0)
 assert(v.hp<v.maxHP,'Panzer getroffen')
 if(v.hp>0){v.hp=1;tick(490)}
 assert.equal(waffenname(v.hofWaffe),posten84.rakete.name)
 ton('Rakete')
}
{
 const {h,e,b,tick,ton}=aufbauen('claymore')
 e.z=-2
 tick(45)
 assert.equal(b.rest,1)
 e.z=-8
 tick(45)
 assert.equal(b.rest,0)
 const nach=e.hp
 assert.equal(waffenname(e.hofWaffe),posten84.claymore.name)
 assert(nach<240)
 tick(170)
 assert.equal(e.hp,nach)
 ton('Claymore')
}
{
 const {s,b,e,tick,ton}=aufbauen('zaun')
 e.z=-5.3;e.x=.77;e.sabotage=1
 tick()
 assert(e.stun>s.t&&e.sabotage===0)
 assert.equal(b.rest,23)
 barriere(s,e,dt,still)
 assert(e.draht82<1)
 ton('Zaun')
}
{
 const {s,b,e,emit,ton}=aufbauen('schiebetor')
 const oben=z=>({x:0,y:1.5,z})
 const offen=()=>clear(s,oben(-3.4),oben(-6.6))
 assert(!offen())
 Object.assign(s.p,{x:0,z:-3.4,y:0,ground:true})
 assert.equal(focus(s)?.key,'bauTor84')
 step(s,{use:true},dt,emit)
 assert(offen());ton('Schiebetor')
 Object.assign(s.p,{z:-5})
 step(s,{use:true},dt,emit)
 assert(offen())
 Object.assign(s.p,{z:-6.6})
 step(s,{use:true},dt,emit)
 assert(!offen())
 move(s,s.p,0,4,.32,true)
 assert(s.p.z< -5)
 e.z=-4.42
 assert(barriere(s,e,dt,emit))
 assert(b.rest<360)
}
{
 const {s,h,a,b,tick,ton}=aufbauen('reparatur','stahl')
 a.rest=80
 tick()
 assert.equal(a.rest,125);assert.equal(b.rest,13)
 a.ausBis83=h.zeit+8
 tick(365);assert(!a.ausBis83);ton('Reparatur')
}
{
 const {s,h,a,b,e,tick,ton}=aufbauen('foerderer','wache')
 a.rest=0;e.x=-52
 tick()
 assert.equal(a.rest,9);assert.equal(b.rest,17)
 ton('Foerderer')
}
{
 const {s,h,b,e,tick,ton}=aufbauen('koeder')
 e.wind=2
 tick()
 assert(e.koederBis84>s.t&&e.wind===0)
 assert(hofAuftrag(s,e,dt,still))
 assert(!e.visible&&!e.walk)
 tick(360)
 assert.equal(b.rest,9)
 ton('Koeder')
}
{
 const {s,h,b,e,tick,ton}=aufbauen('flutlicht')
 h.radar83=Infinity
 tick()
 assert.equal(b.rest,90)
 h.zeit=300
 tick(35)
 assert(e.markiert83>h.zeit)
 assert.equal(b.rest,89)
 ton('Flutlicht')
}
{
 const s=neu(),h=s.hof
 s.mode='paused';assert(bauen(s,'generator',nord));s.mode='play'
 h.plan.spezial='Blackout'
 h.umspann84=true
 starten(s)
 const b=h.versorgung.bauten[0]
 for(let i=0;i<300;i++)versorgungSchritt(s,.1,still)
 assert.equal(b.rest,150);assert(h.strom83)
 for(let i=0;i<150;i++)versorgungSchritt(s,.1,still)
 assert(Math.abs(b.rest-140)<.1)
}
assert.equal(sounds.size,10)
console.log('Werkhof 8.4c · 18 HQ-Stufen, 26 Posten, 10 neue Funktionen und Töne, Sperren, Netz, Rabatt und Stand geprüft')
