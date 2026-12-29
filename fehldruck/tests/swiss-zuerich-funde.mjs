// Isolierte Zugangs-, Bestands- und Tauschproben. Optionaler Vergleich
// mit einem echten, unveränderten fehldruck-Verzeichnis als erstem Argument.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {karte,untergrund} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {focus,step} from '../mission.js'
import {injure} from '../combat.js'
import {gang} from '../swiss-wege.js'
import {dist,face,eyes,path,stand} from '../space.js'
import {fundorte,menge,entnehmen,sammeln,ladeAuslagen,uebernehmeFunde} from '../swiss-versorgung.js'
import {greifbar,patronen,take} from '../beute.js'
import {maxReserve} from '../weapons.js'
import {zielId} from '../eingabeart.js'

const m=karte('swiss01'),stufen=['easy','normal','hard'],still=()=>{}
const vor=f=>({x:f.x+1.21*Math.sin(f.winkel),z:f.z+1.21*Math.cos(f.winkel),y:f.boden})
function stelle(s,f){
 const {p}=s
 Object.assign(p,vor(f))
 assert(stand(s,p.x,p.y,p.z),f.id)
 p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.106-eyes(p).y,dist(p,f))
}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,s.difficulty+' / '+s.p.x+' / '+s.p.z)
 for(const key of ['items','startGuns'])assert.deepEqual(q[key],s[key])
 assert.deepEqual(q.w.slots,s.w.slots)
 assert.deepEqual(q.sw.vorrat,s.sw.vorrat)
 return q
}
const volumen=s=>[...s.w.slots,...Object.values(s.items)].filter(Boolean).reduce((n,g)=>n+patronen(g),0)
const titel=s=>fundorte(s).map(f=>f.art).sort()
const budget=s=>['hp','armor','ammo'].map(typ=>fundorte(s).reduce((n,f)=>n+(f.typ===typ?menge(s,f):0),0))
const aktiv=s=>{s.sw.auftakt={tv:true,nei:true,ausgeruestet:true};s.t=8;return s}
const start=d=>lauf({}).start(1,false,d)
const schneidet=(a,b)=>['x','y','z'].every((k,i)=>{
 const mass=['w','h','d'][i]
 return Math.abs(a[k]-b[k])<(a[mass]+b[mass])/2-.0001
})
for(const [i,d] of stufen.entries()){
 const s=start(d),liste=fundorte(s)
 assert.deepEqual(budget(s),[[355,144,605],[290,120,390],[140,76,236]][i])
 assert.equal(new Set(liste.map(f=>f.altId)).size,21-i*3)
 assert(!liste.some(f=>['Gemeinschaftshof','Drucksaal','Redaktion','Disposition'].includes(f.raum)))
 const bad=liste.find(f=>f.raum==='Bad')
 stelle(s,bad);s.p.hp=75
 sammeln(s,{},still)
 assert.equal(entnehmen(s,bad),0)
 assert.equal(s.p.hp,75)
 for(const f of Object.values(m.waffenorte)){
  stelle(s,f)
  const vorher=structuredClone(s.items)
  take(s,f.art,null,f,still)
  assert.deepEqual(s.items,vorher)
 }
 aktiv(s)
 for(const name of ['Versand','Papierlager']){
  assert(gang(s,m.nodes[name],m.nodes.Sanitätsraum))
  assert(gang(s,m.nodes.Sanitätsraum,m.nodes[name]))
 }
 for(const {f,teile,platte} of m.ablagen){
  if(f.typ!=='waffe'&&!liste.includes(f))continue
  assert.equal(platte.y+platte.h/2,f.y)
  assert.equal(untergrund(m,f.x,f.z,f.boden+.16),f.boden)
  for(const b of teile)for(const a of m.solids)
   assert(teile.includes(a)||!schneidet(a,b),f.id+' überschneidet '+a.kind+' '+a.x+'/'+a.z)
  // Den gesamten lokalen Weg prüfen, auch den Rest hinter dem letzten
  // Rasterpunkt der Hindernissuche. Eine freie Endposition allein genügt nicht.
  const p=m.nodes[f.raum],q=vor(f)
  let von=p
  for(const bis of [...(gang(s,p,q)?[]:path(s,p,q,900)),q]){
   assert(gang(s,von,bis)&&gang(s,bis,von),f.id+' Zugang')
   von=bis
  }
 }
 for(const [key,f] of Object.entries(m.waffenorte)){
  if(f.waffe)continue // Neue Auslagen haben einen eigenen Bestandsversuch.
  let t=aktiv(start(d))
  const vorher=volumen(t),waffe=t.items[key],abgelegt=t.w.slots[1]
  assert.equal(patronen(waffe),0,'Kein Sondervorrat')
  if(key==='werkschutz'){
   const tuer=m.nodes.Seiteneingang
   Object.assign(t.p,{x:tuer.x-.51,z:tuer.z+.28,y:tuer.y})
   assert(dist(t.p,f)<=2.46&&!greifbar(t,{...f,y:f.y+.106}))
   take(t,key,null,t.p,still)
   assert.equal(t.items[key],waffe,'Durchgriff bei geschlossener Tür')
  }
  stelle(t,f)
  // Erst den Abschnitt betreten. Sein einmaliges Reserveminimum ist
  // unabhängig vom späteren Griff in den offenen Koffer.
  step(t,{autoAmmo:false,autoCare:false},1/120)
  const ziel=focus(t)
  assert.equal(ziel.key,key)
  step(t,{use:true,touchZiel:zielId(t,ziel),autoAmmo:false},1/120)
  assert.equal(t.w.slots[1],waffe)
  assert.equal(t.items[key],abgelegt)
  assert.equal(volumen(t),vorher)
  t=laden(t)
  const paket=fundorte(t).find(a=>a.raum===f.raum&&a.typ==='ammo')
  stelle(t,paket)
  const n=entnehmen(t,paket)
  assert(n>0)
  assert.equal(volumen(t),vorher+n)
  assert.equal(entnehmen(t,paket),0)
  stelle(t,f)
  take(t,key,null,f,still)
  assert.equal(t.w.slots[1].id,abgelegt.id)
  assert.equal(t.items[key].reserve,n)
  t=laden(t)
  take(t,key,null,f,still)
  assert.equal(t.w.slots[1].reserve,n)
  assert.equal(volumen(t),vorher+n)
  assert.equal(menge(t,paket),0)
  const kaputt=structuredClone(t)
  kaputt.items[key]=structuredClone(t.w.slots[1])
  assert.equal(lesen(JSON.stringify(kaputt)),null,'Doppeltes Exemplar')
 }
 // Eine bereits nach Waffe gebundene Packung übersteht die Umbenennung.
 const a=aktiv(start(d)),mittel=fundorte(a).find(f=>f.raum==='Papierlager'&&f.typ==='ammo')
 const mp=a.w.slots[1],grenze=maxReserve(mp.id)
 stelle(a,mittel);mp.reserve=grenze-3
 assert.equal(entnehmen(a,mittel),3)
 assert.equal(mp.reserve,grenze)
 const vorwechsel=structuredClone(a.sw.vorrat)
 a.items={};delete a.sw.auslagen
 a.sw.vorrat.funde=Object.fromEntries(fundorte(a).map(f=>[f.altId,vorwechsel.funde[f.id]]))
 const defekt=structuredClone(a)
 delete defekt.sw.vorrat.funde[mittel.altId]
 assert(!uebernehmeFunde(defekt,true))
 assert(uebernehmeFunde(a,true)&&ladeAuslagen(a,m))
 assert.deepEqual(a.sw.vorrat,vorwechsel)
 laden(a)
}
// Auch ein abgelegtes Beutestück gehört genau einer entwaffneten Wache.
{
 const s=aktiv(start('normal')),e=s.enemies[2],f=m.waffenorte.einsatzwagen
 injure(s,e,300,eyes(e),'pistol',still)
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z})
 take(s,'loot',e.id,e.drop,still)
 stelle(s,f)
 take(s,f.art,null,f,still)
 assert.equal(laden(s).items[f.art].herkunft,e.id+':drop')
 s.items[f.art].herkunft='0:drop'
 assert.equal(lesen(JSON.stringify(s)),null,'Falsche Herkunft im Koffer')
}
console.log('Zürich · alle drei Budgets, alle Zugänge, geschlossene Pforte, Waffentausch, Restmengen und Laden bestanden')

if(process.argv[2]){
 const quelle=name=>import(pathToFileURL(resolve(process.argv[2],name)))
 const alt=await quelle('mission.js'),versorgung=await quelle('swiss-versorgung.js')
 for(const d of stufen){
  const s=alt.newGame(false,m.id)
  s.difficulty=d
  const liste=versorgung.fundorte(s)
  assert.deepEqual(liste.map(f=>f.art).sort(),titel(start(d)))
  for(const f of liste){
   Object.assign(s.p,{x:f.x,y:f.y,z:f.z,hp:97,armor:29})
   s.w.slots[1].reserve=149
   assert(versorgung.entnehmen(s,f)>0,f.id)
  }
  const neu=lesen(JSON.stringify(s))
  assert(neu,'Stand vor Umbau '+d)
  for(const f of fundorte(neu))assert.deepEqual(neu.sw.vorrat.funde[f.id],s.sw.vorrat.funde[f.altId])
  assert.deepEqual(neu.w.slots,s.w.slots)
  assert.equal(volumen(neu)-m.auslagen.reduce((n,f)=>n+patronen(neu.items[f.id]),0),volumen(s))
  laden(neu)
 }
 console.log('54 echte Altbestände auf drei Stufen inklusive angebrochener Munitionspackungen übernommen')
}
