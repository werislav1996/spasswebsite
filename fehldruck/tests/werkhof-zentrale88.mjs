import {bauen,bauplan,gueltigeBasis} from '../werkhof-basis82.js'
// Obere Stockwerke in der laufenden Partie und nach der Wiederaufnahme.
import assert from 'node:assert/strict'
import {bau,dt,still} from './werkhof-abwehr-hilfen.mjs'
import {focus,step} from '../mission.js'
import {starten,hofSchritt} from '../werkhof.js'
import {startEgo83,bauEingabe83} from '../werkhof-ego83.js'
import {ausfahrt88,haustechnik88} from '../werkhof-festung88.js'
import {etagen87,aufbau88,helipad88,pult88,sani88,karte88,halle88} from '../werkhof-hqbau84.js'
import {schalte87} from '../werkhof-festung87.js'
import {leitstelle85,gueltigHQ84} from '../werkhof-zitadelle84.js'
import {startLuft,endeLuft} from '../werkhof-luft.js'
import {ort87} from '../werkhof-abwehr87.js'
import {vorrat86} from '../werkhof-posten86.js'
import {etagenlage} from '../werkhof-lage83.js'
import {stand,clear} from '../space.js'
import {floorAt} from '../layout.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
const s=bau(180000),h=s.hof,ton=new Set(),emit=e=>{if(e.type==='sound')ton.add(e.name)}
const platz=(p,key)=>{
 const {x,y,z}=p
 assert(stand(s,x,y,z),String([x,y,z]))
 assert(Math.abs(floorAt(x,z,y,s)-y)<.001)
 Object.assign(s.p,{x,y,z,ground:true})
 if(key)assert.equal(focus(s)?.key,key,JSON.stringify(p))
}
assert.equal(etagen87.length,12)
s.mode='play';platz(helipad88)
for(const p of pult88){
 platz({...p,z:p.z-.97},'pult')
 for(const id of Object.keys(h.bereit)){
  assert(startLuft(s,id,emit),id)
  endeLuft(s,emit)
  step(s,{},dt,emit)
 }
}
platz({...karte88,x:karte88.x+1.98},'hq84-leitstelle')
platz(halle88,'hq84-leitstelle')
platz(sani88,'hq84-hilfe')
s.p.hp=5;step(s,{use:true},dt,emit)
assert.equal(s.p.hp,80)
assert(ton.has('hofSanitaet88'))
const frei=()=>clear(s,{x:-5.8,y:33.8,z:4},{x:-5.8,y:33.8,z:1})
assert(frei());assert(leitstelle85(s,'nord',emit).ok)
assert(!frei());assert(leitstelle85(s,'nord',emit).ok);assert(frei())
for(const i of [9,10,11])assert(schalte87(s,'strom',i,null,emit))
assert(gueltigHQ84(h))
assert.deepEqual(etagenlage([{...sani88},helipad88,{x:-4,y:40.26,z:8}]).deck87,[0,0,0,1,1,1])
assert(starten(s));h.lauf=h.plan.menge;hofSchritt(s,dt,emit);s.mode='paused'
assert(ausfahrt88(s,'leopard').sperre)
for(const art of ['leopard','abrams']){
 platz(halle88)
 const plan=ausfahrt88(s,art)
 assert(!plan.sperre,plan.sperre)
 const vorher=h.geld
 Object.assign(s.p,{x:plan.teil.x,z:20,yaw:0,pitch:-.5})
 assert(startEgo83(s,art,Math.PI,false,plan.teil))
 assert.equal(h.geld,vorher)
 s.mode='play'
 bauEingabe83(s,{pressed:true},dt,emit)
 s.mode='paused'
 assert.equal(h.geld,vorher-plan.preis)
}
assert(ausfahrt88(s,'bradley').sperre)
assert.equal(h.versorgung.bauten.length,2)
for(const {y} of aufbau88)assert(bauen(s,'sack',{x:-5,y,z:y===32.26?12:1}),'Platzierung auf '+y)
assert(!gueltigeBasis(h.versorgung,135000))
assert.match(bauplan(s,'sack',{...helipad88}).sperre,/Landefläche/)
assert.equal(h.versorgung.bauten.length,8)
assert(ton.has('hofWagenhalle88'))
assert.equal(sichern(s),'gespeichert')
const spiel=fortsetzen(),u=spiel.hof
assert.equal(u.quartier84.strom87,3584)
assert.equal(u.versorgung.bauten.length,8)
for(const i of [9,10,11])assert(schalte87(spiel,'strom',i,null,emit))
spiel.mode='play';assert(starten(spiel));hofSchritt(spiel,dt,still)
for(const b of u.batterie87){
 Object.assign(spiel.p,{x:b.x,y:b.y,z:b.z,ground:true})
 assert.equal(focus(spiel)?.key,'mgStart',String(b.id))
 step(spiel,{use:true},dt,still);assert.equal(u.mg83,b)
 step(spiel,{reload:true},dt,still);assert.equal(u.fernblick86.waerme,1)
 step(spiel,{use:true},dt,still);assert(!u.mg83)
 step(spiel,{},dt,still)
}
const b=u.versorgung.bauten[0],p=ort87(b)
assert.notEqual(p,b)
assert(p.z>b.z)
p.hp=0;b.rest=0
u.soldaten87=[{...sani88,hp:23,maxHp:100}]
u.zeit+=8;u.hp=50000;haustechnik88(spiel,emit)
assert(u.soldaten87[0].hp>23)
assert(p.hp>0&&p.hp<p.max)
assert(b.rest>0&&b.rest<vorrat86(b))
assert(ton.has('hofAufzug88')&&ton.has('hofNotlicht88'))
u.plan.blockade88=true
const rest=b.rest
u.zeit+=8;haustechnik88(spiel,emit)
assert.equal(b.rest,rest)
console.log('HQ 8.8c · Einsatzkarte, 14 Flugstarts an zwei Pulten, 4 Dachgeschütze, Garage, Fensterpanzerung, Lazarett, Lift, Notstrom und Reserve geprüft')
