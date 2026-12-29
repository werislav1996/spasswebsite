// Integrierte Abnahme in der echten Spielwelt, einschliesslich Gegenfeuer,
// Truppbewegung, Sammelbuchungen und Wiederaufnahme alter Baupausen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'
import {rollen87,rekrut87,bezahlt87,plaetze87,truppSchritt87,befehl87,transport87,abwehrTrupp87,truppPause87} from '../werkhof-trupp87.js'
import {bauen,bauplan,module82} from '../werkhof-basis82.js'
import {sektor87} from '../werkhof-karte87.js'
import {sammel87} from '../werkhof-sammel87.js'
import {kapazitaet85,ertrag86,bezirke84} from '../werkhof-felder85.js'
import {vorteile84} from '../werkhof-bezirke84.js'
import {erweitern85,entwurf85,vorlage85,vorschau87,nachschub85} from '../werkhof-logistik85.js'
import {konvoiSchritt87} from '../werkhof-nachschub87.js'
import {vorrat86} from '../werkhof-posten86.js'
import {sparten87} from '../werkhof-sparten87.js'
import {dist,stand} from '../space.js'
import {makeGun,maxReserve} from '../weapons.js'
import {reserveOf} from '../munition.js'
import {bedarfKaufen,bedarfAngebote} from '../werkhof-bedarf.js'
import {neuesModul} from '../unterlauf.js'
const mem=new Map(),toene=new Set()
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const dt=1/60,emit=e=>{if(e.type==='sound')toene.add(e.name)}
function neu(){
 const s=werkhofStart(newGame(),87),h=s.hof
 s.mode='play';assert(starten(s));h.lauf=h.plan.menge;hofSchritt(s,dt,emit)
 s.mode='paused';buche(h,800000,'Prüfkasse','welle')
 assert.equal(h.bis-h.zeit,90)
 return s
}
function speicher(s){
 assert.equal(sichern(s),'gespeichert')
 return [...mem.values()].find(v=>v.includes('bauschaden'))
}
function tick(s,n){
 for(let i=0;i<n;i++){
  s.t+=dt;s.hof.zeit+=dt
  truppSchritt87(s,dt,emit)
 }
}
assert.deepEqual(Object.values(sparten87).flat().sort(),Object.keys(module82).sort())
{
 const s=neu(),h=s.hof,v=h.versorgung
 h.reviere84=15;vorteile84(h)
 for(let id=0;id<4;id++){
  for(let st=1;st<=6;st++)assert(erweitern85(s,id,emit))
  assert(!erweitern85(s,id,emit));assert.equal(kapazitaet85(v,id),32)
 }
 assert.equal(ertrag86(h),2400)
 tick(s,1)
 assert.equal(h.soldaten87.length,12)
 for(const r of bezirke84)assert.equal(h.soldaten87.filter(b=>b.bezirk===r.id).length,3)
 Object.assign(h,{maxHp:75000,hp:75000})
 assert.equal(plaetze87(h),12)
 for(const rolle of Object.keys(rollen87))assert(rekrut87(s,rolle,4,emit),rolle)
 assert.equal(bezahlt87(h),8)
 const b=h.soldaten87[12]
 h.marke83={x:145,y:0,z:113}
 assert(befehl87(h,b,'patrouille',0,emit))
 assert(befehl87(h,h.soldaten87[13],'erobern',0,emit))
 const text=speicher(s),t=auspacken(text)
 assert.equal(t.hof.soldaten87.length,20)
 assert.deepEqual(t.hof.soldaten87[12].marke,h.marke83)
 assert.equal(t.hof.soldaten87[13].zielBezirk,0)
 assert.deepEqual(t.hof.bilanz87,h.bilanz87)
 for(const fehler of [q=>q.gruppe87[0].hp=3000,q=>q.gruppe87[1].rolle='boss',q=>q.gruppe87[12].marke.z=131,
  q=>q.gruppe87[0].x=999,q=>q.gruppe87[0].befehl='neu',q=>q.gruppe87[1]=q.gruppe87[0],
  q=>q.bilanz87[0].aus=-5]){
  const a=JSON.parse(text);fehler(a.hof);assert.equal(auspacken(JSON.stringify(a)),null)
 }
 h.phase='welle';h.eingreif87=true;tick(s,2)
 assert.equal(h.soldaten87.filter(e=>e.dienst==='reserve').length,3)
 konvoiSchritt87(h,dt,emit);assert.equal(h.konvoi87.length,4)
 h.konvoi87[1].hp=0
 for(let i=0;i<1600;i++){h.zeit+=dt;konvoiSchritt87(h,dt,emit)}
 assert.equal(h.konvoi87.filter(w=>w.fertig).length,3)
 truppPause87(h);assert.equal(h.konvoi87.length,0);assert.equal(h.soldaten87.length,20)
}
{
 const s=neu(),h=s.hof
 for(const art of ['wache','draht','sensor']){
  let p
  for(let x=-7;x<=7;x+=3)if(!bauplan(s,art,{x,y:0,z:-5}).sperre){p={x,y:0,z:-5};break}
  assert(p&&bauen(s,art,p))
 }
 const liste=h.versorgung.bauten,b=liste[0]
 b.name87='Nordtor'
 const plan=vorlage85(h)
 plan[0].prio86='stark'
 const konto=h.konto.nr
 assert(entwurf85(s,undefined,plan,true,emit).ok);assert.equal(h.konto.nr,konto)
 const alle=h.versorgung.bauten
 assert.equal(alle[0].prio86,'stark')
 for(const q of alle)q.rest=0
 const vorher=h.geld
 const q=sammel87(s,[...alle,...alle],false,emit)
 assert(q.ok&&q.anzahl===3&&h.geld===vorher-q.preis&&h.konto.nr===konto+1)
 assert(!sammel87(s,alle,false,emit).ok)
 assert(sammel87(s,alle,true,emit).ok&&alle.every(b=>b.stufe86===2&&b.rest===vorrat86(b)))
 assert.equal(sektor87(s,alle[0]).length,97)
 const geld=h.geld;h.geld=1
 assert(!sammel87(s,alle,true,emit).ok&&alle.every(b=>b.stufe86===2))
 h.geld=geld;alle[0].rest=0;h.budget85=250
 assert.equal(vorschau87(h)[4],nachschub85(h,emit))
 const text=speicher(s)
 assert.equal(auspacken(text).hof.versorgung.bauten[0].name87,'Nordtor')
 const alt=JSON.parse(text)
 delete alt.hof.gruppe87;delete alt.hof.baujahr87;delete alt.hof.bilanz87;delete alt.hof.systeme.flotte87
 assert.equal(auspacken(JSON.stringify(alt)).hof.soldaten87.length,0)
}
{
 const s=neu(),h=s.hof
 assert(rekrut87(s,'infanterie',4,emit))
 const b=h.soldaten87[0]
 Object.assign(b,{x:-4,y:0,z:-24})
 h.marke83={x:-4,y:0,z:-40}
 assert(befehl87(h,b,'patrouille',4,emit))
 tick(s,210);assert(dist(b,h.marke83)<2&&stand(s,b.x,b.y,b.z),JSON.stringify([b.x,b.y,b.z,b.rueck]))
 tick(s,200);assert(dist(b,b.basis)<3,JSON.stringify([b.x,b.y,b.z,b.rueck]))
 h.besetzt86=1
 assert(befehl87(h,b,'erobern',0,emit))
 tick(s,1650)
 assert.equal(h.reviere84,1,JSON.stringify([b.x,b.y,b.z,b.weg.length,b.sicherung]))
 assert.equal(h.besetzt86,0)
 b.hp=0
 assert(transport87(s,'bergung',b,emit)&&b.hp===b.maxHp)
 const ort={x:-4,y:0,z:-48}
 assert(transport87(s,'trupp',ort,emit))
 const san=h.soldaten87.find(o=>o.rolle==='sanitaet'),verw=h.soldaten87[1]
 verw.hp=0;tick(s,190);assert(verw.hp>0&&san.hp===san.maxHp)
 san.mag=0;assert(transport87(s,'fracht',ort,emit));assert.equal(san.mag,san.magMax)
 truppPause87(h);assert.equal(h.soldaten87.length,1)
 Object.assign(b,ort);b.basis=ort;b.befehl='halten'
 s.mode='play';assert(starten(s));hofSchritt(s,dt,emit)
 const e=s.enemies[0]
 Object.assign(e,{x:-4,y:0,z:-56,kind:'guard',hp:300,visible:false,auftrag:false,reload:0,shot:0,stun:0})
 assert(abwehrTrupp87(s,e,emit));assert(b.hp<b.maxHp)
 tick(s,60);assert(e.hp<300&&b.treffer86>0)
}
{
 const s=neu(),h=s.hof,w=s.w
 s.mode='play';h.shop='schrank'
 w.slots[1]=makeGun('rifle');w.slots[2]=makeGun('akm')
 w.underStock.granaten.normal=0
 for(const g of w.slots.slice(1,3)){
  g.reserve=0;g.support='werfer';g.under=neuesModul();g.under.rounds.push('normal')
 }
 const preis=bedarfAngebote(s,'munition').liste[0].preis,geld=h.geld
 assert(bedarfKaufen(s,'munition','alle'))
 assert.equal(geld-h.geld,preis)
 assert.equal(w.underStock.granaten.normal,3)
 assert(w.slots.every(g=>!g||reserveOf(g)===maxReserve(g.id)))
 h.zeit++;assert(!bedarfKaufen(s,'munition','alle'))
}
// Vier unabhängige Ziele. Keine Abkürzung per Positionssprung und kein
// Spieler im Bezirk, der die Einnahme für die Soldaten erledigen könnte.
{
 const s=neu(),h=s.hof
 h.besetzt86=15
 for(let id=0;id<4;id++){
  assert(rekrut87(s,'infanterie',4,emit))
  assert(befehl87(h,h.soldaten87[id],'erobern',id,emit))
 }
 for(let i=0;i<1800&&h.reviere84!==15;i++){
  s.t+=1/30;h.zeit+=1/30;truppSchritt87(s,1/30,emit)
 }
 assert.equal(h.reviere84,15)
 assert.equal(h.besetzt86,0)
 for(const [i,e] of h.soldaten87.entries())assert(dist(e,bezirke84[i])<3.6)
}
{
 const s=neu(),h=s.hof
 Object.assign(s.p,{x:-4,y:0,z:-44,yaw:0})
 for(let id=0;id<4;id++){
  assert(rekrut87(s,'infanterie',4,emit))
  const e=h.soldaten87.at(-1)
  Object.assign(e,{x:-4,y:0,z:-40})
  assert(befehl87(h,e,'folgen',4,emit))
 }
 tick(s,180)
 for(const e of h.soldaten87){
  assert(e.z>s.p.z&&Math.abs(e.x-s.p.x)>1)
  assert(h.soldaten87.every(b=>e===b||dist(e,b)>.7))
 }
}
for(const id of ['hofLkw87','hofLieferung87','hofBereit87','hofTrupp87','hofHilfe87'])assert(toene.has(id),id)
console.log('8.7 · 7 Stufen, Truppen und Gegenfeuer, Transport, Bezirkskassen, Baupläne, Sammelaktionen, Munition und Speicher geprüft')
