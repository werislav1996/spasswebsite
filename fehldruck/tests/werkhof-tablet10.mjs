import assert from 'node:assert/strict'
import {bau,still,dt,nord} from './werkhof-abwehr-hilfen.mjs'
import {bauen,gueltigeBasis,module82} from '../werkhof-basis82.js'
import {gruppen10,ausbau10,erweitern10,umrüsten10,empfehlung10} from '../werkhof-kommando10.js'
import {rang10,bezirksrang} from '../werkhof-stufen10.js'
import {stellungen,fern86,bauEingabe83,dachEnde,visier88} from '../werkhof-ego83.js'
import {geschuetz86} from '../werkhof-posten86.js'
import {sockel,amDach} from '../werkhof-dach.js'
import {hofSchritt,starten} from '../werkhof.js'
import {versorgungSchritt} from '../werkhof-stellungen.js'
import {hurt} from '../combat.js'
import {step} from '../mission.js'
import {endeLuft,startLuft,wechselLuft88} from '../werkhof-luft.js'
import {flugliste88} from '../werkhof-flug88.js'
import {reisen} from '../werkhof-standorte90.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'
import {verbessern} from '../werkhof-upgrades.js'

function tablet(s){
 s.mode='play'
 Object.assign(s.hof,{shop:'schrank',tablet10:true,fernkauf90:true,fernflug10:true,eintritt:s.p.hurt})
}
assert.equal(gruppen10.length,30)
assert.deepEqual([...new Set(gruppen10.flat(2))].sort(),Object.keys(module82).sort())
{
 const s=bau(1000),h=s.hof
 tablet(s)
 assert.equal(empfehlung10(h)[0],'tacker')
 const plan=h.plan
 h.plan={pflicht:['heli']};assert.equal(empfehlung10(h)[0],'flak')
 h.plan={pflicht:['tank']};assert.equal(empfehlung10(h)[0],'rakete')
 h.plan=plan
 assert(bauen(s,'tacker',sockel[0]))
 assert(bauen(s,'tacker',sockel[1]))
 h.versorgung.bauten[0].rest=0
 assert.equal(empfehlung10(h)[0],'Service')
 const alt=h.geld,preis=umrüsten10(s,'tacker','aktenwolf').preis
 assert(umrüsten10(s,'tacker','aktenwolf',still))
 assert.equal(h.geld,alt-preis)
 assert(h.versorgung.bauten.every(b=>b.art==='aktenwolf'))
 assert.equal(h.versorgung.bauten[0].rest,0)
 assert(!umrüsten10(s,'aktenwolf','rotation',still))
 assert(verbessern(s,'aktenwolf',0))
 assert(!erweitern10(s,0,still))
 for(let i=2;i<=6;i++){
  const vorher=h.geld,preis=ausbau10(h,4).preis
  assert(erweitern10(s,4,still))
  assert.equal(rang10(h),i);assert.equal(h.geld,vorher-preis)
 }
 assert(!erweitern10(s,4,still))
 assert(umrüsten10(s,'aktenwolf','rotation',still))
 assert(bauen(s,'kanone',nord))
 assert(umrüsten10(s,'kanone','mk30',still))
 assert.equal(h.versorgung.bauten.at(-1).art,'mk30')
 assert(gueltigeBasis(h.versorgung,h.maxHp))
 buche(h,400000,'Gebiete','welle')
 h.reviere84=15
 for(let id=0;id<4;id++)for(let n=2;n<=3;n++){
  assert(erweitern10(s,id,still))
  assert.equal(bezirksrang(h.versorgung.fest86[id]),n)
 }
 assert(!reisen(s,1))
 h.shop=null;delete h.tablet10
 assert(starten(s));assert(!reisen(s,1));h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 assert.equal(h.phase,'pause')
 tablet(s)
 assert(reisen(s,1));assert(reisen(s,4))
 assert(sichern(s))
 const q=fortsetzen().hof
 assert.equal(rang10(q),6);assert.deepEqual(q.versorgung.fest86,[10,10,10,10])
 assert(!q.tablet10&&!q.shop&&!q.mg83)
 console.log('30 Hauptmodelle, 103 Pläne, Umbau, 6 HQ- und 3 Bezirksstufen, Reise und Spielstand OK')
}
{
 const s=bau(1000),h=s.hof
 s.mode='play';assert(starten(s));tablet(s)
 const t=s.t,zeit=h.zeit
 step(s,{hofDt:.02,fire:true},.01,still)
 assert(Math.abs(s.t-t-.0015)<1e-8,s.t-t)
 assert(Math.abs(h.zeit-zeit-.003)<1e-8,h.zeit-zeit)
 h.shop='pult'
 s.p.armor=0
 const hp=s.p.hp
 hurt(s,20,nord,still);assert(s.p.hp<hp)
 assert(!startLuft(s,'ac'))
 assert(startLuft(s,'predator'))
 assert(!wechselLuft88(s,'ac'))
 const vor=s.p.hp
 hurt(s,40,nord,still);assert.equal(s.p.hp,vor)
 h.maxHp=135000
 for(const id of flugliste88.slice(1))assert(wechselLuft88(s,id),id)
 endeLuft(s);hurt(s,20,nord,still);assert(s.p.hp<vor)
 console.log('15 % Welt- und Werkhofzeit, sieben Fernflüge und Schutz nur während Steuerung OK')
}
{
 const s=bau(180000),h=s.hof
 buche(h,4000000,'Modelle','welle')
 for(const art of [...geschuetz86,'nest','bunker']){
  h.versorgung.bauten=[]
  assert(bauen(s,art,amDach({art})?sockel[1]:nord),art)
  const b=h.versorgung.bauten[0],pos=visier88(b)
  assert([pos.x,pos.y,pos.z].every(Number.isFinite),art)
  h.phase='welle';s.mode='play'
  b.yaw=0;b.pitch=amDach(b)?-.24:0
  assert(stellungen(h).includes(b),art);assert(fern86(s,b),art)
  const hp=s.p.hp,alt=b.rest
  hurt(s,30,nord,still);assert.equal(s.p.hp,hp)
  for(let i=0;i<80&&b.rest===alt;i++){
   h.zeit+=dt
   bauEingabe83(s,{fire:true,aim:true,reload:i===0},dt,still)
   versorgungSchritt(s,dt,still)
  }
  assert(b.rest<alt,art+' feuert')
  assert(Number.isFinite(b.zeit),art)
  assert.equal(h.fernblick86.waerme,1)
  bauEingabe83(s,{use:true},dt,still)
  assert(!h.mg83&&!h.fernblick86)
  h.phase='pause';s.mode='paused'
 }
 console.log(geschuetz86.size+2,'bewaffnete Modelle · Fernzugriff, Wärmebild, Schuss und Rückkehr OK')
}
{
 const s=bau(180000),h=s.hof
 h.reviere84=9;h.versorgung.fest86=[10,1,1,10];h.versorgung.erweitert85=9
 const tor=h.versorgung.posten.Nord
 tor.geschütz=true;tor.schuss=60
 assert(bauen(s,'wache',nord));assert(bauen(s,'tacker',sockel[1]))
 const [b,dach]=h.versorgung.bauten
 s.mode='play';assert(starten(s));hofSchritt(s,dt,still)
 const liste=stellungen(h),feste=liste.find(b=>b.torRecord)
 assert(feste);assert(liste.some(b=>h.batterie87.includes(b)));assert(liste.some(b=>h.kanonen86.includes(b)))
 assert.equal(liste.filter(b=>b.patrouille).length,3)
 const vorher={yaw:s.p.yaw,pitch:s.p.pitch}
 assert(fern86(s,dach))
 bauEingabe83(s,{dachWechsel:1},dt,still);assert.equal(h.mg83,b)
 b.zeit=0
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-11,hp:260,vest:0})
 b.yaw=s.p.yaw=0;b.pitch=s.p.pitch=0
 versorgungSchritt(s,dt,still);assert.equal(b.zeit,0)
 bauEingabe83(s,{fire:true},dt,still);assert(e.hp<260)
 bauEingabe83(s,{dachWechsel:1},dt,still);assert.equal(h.mg83,feste)
 const alt=tor.schuss;tor.zeit=0
 bauEingabe83(s,{fire:true},dt,still);assert.equal(tor.schuss,alt-1)
 bauEingabe83(s,{dachWechsel:1},dt,still);assert(h.mg83.patrouille)
 h.reviere84=0;dachEnde(s,still)
 assert(!h.mg83);assert.deepEqual({yaw:s.p.yaw,pitch:s.p.pitch},vorher)
 b.zeit=0;const v=b.rest
 versorgungSchritt(s,dt,still);assert(b.rest<v)
 console.log('HQ, Zug, Boot, geteilte Munition, Treffer, Automatik und Besitzverlust OK')
}
