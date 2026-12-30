// Die reale erste Welle liefert das Ziel. Nur das Fadenkreuz wird ausgerichtet.
import assert from 'node:assert/strict'
import {bau,still} from './werkhof-abwehr-hilfen.mjs'
import {newGame,step} from '../mission.js'
import {werkhofStart,hofSchritt,starten} from '../werkhof.js'
import {active,aimHit} from '../combat.js'
import {angle,dist,face,len,vec} from '../space.js'
import {bauen,gueltigeBasis} from '../werkhof-basis82.js'
import {muendung,sockel} from '../werkhof-dach.js'
import {fern86} from '../werkhof-ego83.js'
import {dachstand} from '../werkhof-dachfeuer.js'
import {komplett} from '../werkhof-upgradekarte.js'
import {vorrat86} from '../werkhof-posten86.js'
import {reiseziel,reisen} from '../werkhof-standorte90.js'
import {lokal86,nachschub85,vorschau87} from '../werkhof-logistik85.js'
import {revier85} from '../werkhof-felder85.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'

const nord=sockel[1]
{
 const s=bau(),h=s.hof,v=h.versorgung
 assert.equal(sockel.length,12)
 for(const q of sockel)assert(bauen(s,'feierabend',q),q.name)
 assert.equal(v.bauten.length,12)
 assert(gueltigeBasis(v,h.maxHp))
 const geld=h.geld
 assert(!bauen(s,'tacker',nord))
 assert.equal(h.geld,geld)
 // Das alte Nordgeschütz bleibt nutzbar und besetzt weiterhin den Nordplatz.
 v.bauten[1].z=-1
 assert(gueltigeBasis(v,h.maxHp))
 assert(bauen(s,'verkauf',sockel[11]))
 assert(!bauen(s,'tacker',nord))
 assert(bauen(s,'feierabend',sockel[11]))
 for(const b of v.bauten)b.rest=0
 lokal86(h)[4].voll=true
 s.mode='play';assert(starten(s))
 h.lauf=h.plan.menge;hofSchritt(s,1/60,still)
 assert(h.abschluss.service86>5000)
 assert(v.bauten.every(b=>b.rest===vorrat86(b)))
 lokal86(h)[4].voll=false
 assert.equal(sichern(s),'gespeichert')
 const kopie=fortsetzen().hof
 assert.equal(kopie.versorgung.bauten.length,12)
 assert.equal(kopie.abschluss.service86,h.abschluss.service86)
 console.log('Zwölf Geschütze gleichzeitig, alter Sockel und hohe Wartungskosten OK')
}
{
 const s=werkhofStart(newGame(),31),h=s.hof
 s.mode='paused'
 assert(bauen(s,'tacker',nord))
 const b=h.versorgung.bauten[0],p=muendung(b)
 s.mode='play'
 let schuss
 for(let n=0;n<700;n++){
  if(n===15)assert(fern86(s,b))
  const e=s.enemies.find(e=>active(s,e))
  let input={guide:n===0}
  if(e&&h.mg83&&!h.sperre){
   const q={x:e.x,y:e.y+1.06-(e.duck||0),z:e.z}
   const yaw=face(p,q),pitch=Math.atan2(q.y-p.y,dist(p,q)),r=len(p,q)
   if(r<=125&&aimHit(s,p,vec(yaw,pitch),200).victim===e){
    schuss={r,hp:e.hp}
    input={dx:angle(yaw-b.yaw),dy:pitch-b.pitch,pressed:true,fire:true}
   }
  }
  step(s,input,1/30,still)
  if(schuss){
   const a=dachstand(h,b)
   assert(schuss.r>100)
   assert(e.hp<schuss.hp&&b.treffer86>0)
   assert(a.treffer>h.zeit&&a.marken.includes(e)&&a.kontakt&&Math.abs(a.meter-schuss.r)<1)
   console.log('Nord, M240B, ohne Zielhilfe, '+schuss.r.toFixed(1)+' m, HP '+schuss.hp+' → '+e.hp)
   step(s,{inspect:true,aim:true,wheel:-1,reload:true},1/30,still)
   assert(h.zielhilfe90)
   assert.equal(h.fernblick86.waerme,1)
   assert.equal(h.fernblick86.optik90,3.5)
   assert(h.fernblick86.zoom90>1)
   for(let j=0;j<16;j++)step(s,{aim:true,wheel:-1},1/30,still)
   assert.equal(h.fernblick86.optik90,8)
   step(s,{reload:true,inspect:true},1/30,still)
   assert.equal(h.fernblick86.waerme,2)
   assert(!h.zielhilfe90)
   break
  }
 }
 assert(schuss)
}
{
 const s=bau(),h=s.hof,geld=h.geld
 h.reviere84=15
 for(const phase of ['vorbereitung','welle']){
  h.phase=phase
  assert(!reisen(s,0))
 }
 h.phase='pause'
 const spieler={...s.p}
 Object.assign(s.p,{x:40,y:0,z:42})
 assert(!reisen(s,0))
 Object.assign(s.p,spieler)
 const wachleute=h.soldaten87
 h.soldaten87=Array.from({length:121},(_,i)=>({x:-15+i%11,y:0,z:-75+Math.floor(i/11)}))
 assert.match(reiseziel(s,0).grund,/blockiert/)
 h.soldaten87=wachleute
 for(const id of [-1,5,'0',4])assert(!reisen(s,id))
 assert(!reiseziel(s,0).grund,JSON.stringify(reiseziel(s,0)))
 s.p.ground=false;assert(!reisen(s,0));s.p.ground=true
 s.w.reload={};assert(!reisen(s,0));s.w.reload=null
 h.luft={};assert(!reisen(s,0));h.luft=null
 for(const id of [0,1,2,3,4]){
  assert(reisen(s,id),JSON.stringify(reiseziel(s,id)))
  assert.equal(revier85(s.p)??4,id)
  assert(!reisen(s,id))
  assert.equal(h.geld,geld)
 }
 assert(reisen(s,0))
 h.reviere84=14
 assert(!reisen(s,4))
 h.reviere84=1
 assert(!reisen(s,1))
 assert(reisen(s,4))
 h.reviere84=0
 assert(!reisen(s,0))
 console.log('Schnellreise, 4 Relais, HQ, Rückeroberung, Phasen und Sperren OK')
}
{
 const s=werkhofStart(newGame(),31),h=s.hof
 s.mode='paused'
 assert(bauen(s,'tacker',nord))
 const b=h.versorgung.bauten[0]
 b.rest-=2
 assert(!komplett(s,'tacker',true))
 assert.equal(h.geld,250)
 assert(!h.technik&&!h.versorgung.modellstufen?.tacker)
 assert(!komplett(s,'feierabend'))
 assert(!komplett(s,'constructor',true))
 assert(buche(h,100000,'Bonus-Credits','bonus'))
 h.technik={tacker:[1,2,3]}
 const preis=komplett(s,'tacker'),vor=h.geld
 assert(preis>0)
 assert.equal(komplett(s,'tacker',true),preis)
 assert.equal(h.geld,vor-preis)
 assert(!komplett(s,'tacker',true))
 assert.equal(b.rest,vorrat86(b)-2)
 assert(bauen(s,'tacker',sockel[0]))
 assert.equal(h.versorgung.bauten[1].stufe86,6)
 assert.deepEqual(h.technik.tacker,[5,5,5,5])
 assert(komplett(s,'ac',true))
 assert.deepEqual(h.technik.ac,[5,5,5])
 h.zielhilfe90=true
 lokal86(h)[4].voll=true
 s.mode='play';assert(starten(s))
 h.lauf=h.plan.menge
 hofSchritt(s,1/60,still)
 assert.equal(sichern(s),'gespeichert')
 const neu=fortsetzen().hof
 assert(neu.zielhilfe90&&neu.lokal86[4].voll)
 assert.deepEqual(h.technik,neu.technik)
 assert.equal(neu.versorgung.bauten[0].stufe86,6)
 console.log('Vollausbau, alte Technik, Nachkauf und Speicherstand OK')
}
{
 const s=bau(),h=s.hof
 assert(bauen(s,'tacker',nord))
 const b=h.versorgung.bauten[0]
 b.rest=0
 assert(!nachschub85(h,still))
 lokal86(h)[4].voll=true
 h.plan.blockade88=true;assert(!nachschub85(h,still))
 h.plan.blockade88=false
 const vorher=h.geld,preis=vorschau87(h)[4]
 h.baureserve88=5000;h.geld=5000
 assert(!nachschub85(h,still))
 h.geld=vorher
 assert(preis>0)
 assert.equal(nachschub85(h,still),preis)
 assert.equal(b.rest,vorrat86(b))
 assert.equal(h.geld,vorher-preis)
 b.rest=0;h.budget85=250
 assert(nachschub85(h,still)<=250)
 assert(b.rest>0&&b.rest<vorrat86(b))
 lokal86(h)[4].voll=false
 assert(!nachschub85(h,still))
 console.log('Automatik, Blockade, Reserve, Limit und Deaktivierung OK')
}
