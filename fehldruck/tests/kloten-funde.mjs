// Lokale Zugangs- und Inventarproben, unabhängig vom Kampagnenlauf.
// Erst kloten-kontrollpunkte.mjs --sichern, dann hier --alt. Kein Browserprofil.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {newGame,focus,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {fundorte,entnehmen,erreichbar,menge,fundziel,sammeln} from '../swiss-versorgung.js'
import {maxReserve} from '../weapons.js'
import {injure} from '../combat.js'
import {take} from '../beute.js'
import {stand,dist,face,eyes,path,move} from '../space.js'
import {zielId} from '../eingabeart.js'

const m=karte('swiss02'),still=()=>{}
const start=difficulty=>Object.assign(newGame(false,m.id),{difficulty})
function laden(s){
 const neu=lesen(JSON.stringify(s))
 assert(neu,'Laden '+s.difficulty)
 assert.deepEqual(neu.sw.vorrat,s.sw.vorrat)
 return neu
}
function platz(s,f){
 const r=m.nodes[f.raum],b=m.solids.find(b=>b.id==='Ablage '+f.id.slice(m.id.length+1))
 assert(b,f.id)
 const pos=k=>({x:f.x+k*(b.x-f.x),y:r.y,z:f.z+k*(b.z-f.z)})
 // Die Rückwand darf auch bei nur 1,45 m Abstand keinen Zugriff erlauben.
 Object.assign(s.p,pos(2.5))
 assert(!erreichbar(s,f),f.id+' hinter Rückwand')
 const ziel=pos(-2),p=s.p
 Object.assign(p,{x:r.x,y:r.y,z:r.z})
 for(const q of [...path(s,r,ziel,1000,.33),ziel]){
  const n=Math.ceil(dist(p,q)/.075)||1,dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
  for(let i=0;i<n;i++)move(s,p,dx,dz)
  assert(dist(p,q)<.01,f.id+' Anmarsch von '+r.name)
 }
 assert.equal(p.y,r.y)
 assert(stand(s,p.x,p.y,p.z)&&erreichbar(s,f),f.id+' ohne Sprung')
 const zielpunkt=fundziel(f)
 p.yaw=face(p,zielpunkt)
 p.pitch=Math.atan2(zielpunkt.y-eyes(p).y,dist(p,zielpunkt))
 const q=focus(s)
 assert.equal(q?.extra,f.id,f.id+' im Fokus')
 return q
}
function teilmenge(s){
 s.p.hp=99
 s.p.armor=29
 for(const g of s.w.slots)g.reserve=maxReserve(g.id)-1
}
for(const [index,difficulty] of ['easy','normal','hard'].entries()){
 const datei=join(tmpdir(),'kloten-02-alt-funde-'+difficulty+'.json')
 const basis=start(difficulty),orte=fundorte(basis)
 assert.equal(orte.length,21-3*index)
 if(process.argv.includes('--sichern')){
  for(const f of orte){
   Object.assign(basis.p,{x:f.x,y:f.y,z:f.z})
   teilmenge(basis)
   assert(entnehmen(basis,f)>0)
  }
  laden(basis)
  writeFileSync(datei,JSON.stringify(basis))
  continue
 }
 if(process.argv.includes('--alt')){
  const raw=readFileSync(datei,'utf8'),s=lesen(raw)
  assert(s,difficulty)
  assert.deepEqual(s.sw.vorrat,JSON.parse(raw).sw.vorrat)
  for(const f of orte){
   assert(s.sw.vorrat.funde[f.id].genommen>0)
   assert(menge(s,f)<menge(basis,f),f.id+' alter Teilbestand')
  }
 }
 for(const typ of ['hp','armor','ammo']){
  assert.deepEqual(orte.filter(f=>f.typ===typ).map(f=>f.rang),[0,0,1,2,3,4,5].slice(0,7-index))
 }
 for(const raum of ['Abflughalle','Ankunftshalle','Pausenraum Crew'])
  assert(orte.some(f=>f.raum===raum&&f.typ==='hp'))
 for(const f of orte){
  const s=start(difficulty)
  fundorte(s)
  teilmenge(s)
  assert(f.y>m.nodes[f.raum].y&&f.y-m.nodes[f.raum].y<.23)
  for(const dx of [-.35,.35])for(const dz of [-.34,.34])
   assert.equal(untergrund(m,f.x+dx,f.z+dz,f.y),f.y,f.id)
  const q=platz(s,f),vorher=menge(s,f)
  const auto=['verband','platte','klein'].includes(f.art)
  sammeln(s,{autoCare:true,autoAmmo:true},still)
  if(!auto){
   assert.equal(menge(s,f),vorher)
   step(s,{use:true,touchZiel:zielId(s,q),autoCare:false,autoAmmo:false},1/120)
  }
  const genommen=f.art==='gross'?2:1
  assert.equal(menge(s,f),vorher-genommen,f.id+' Teilentnahme')
  const neu=laden(s)
  assert.equal(entnehmen(neu,f),0,f.id+' Doppelentnahme')
  assert.equal(menge(neu,f),vorher-genommen)
 }
 console.log(difficulty,orte.length,'Auflagen, Anmarsch, Sichtschutz, Entnahme und Laden')
}
// Die Dienstwaffen der beiden Wege regulär fallen lassen und zurücktauschen.
// Dies prüft keinen ortsfesten Waffenfund in einem Schrank.
for(const [id,waffe] of [[28,'compact'],[30,'pump']]){
 const s=start('normal'),e=s.enemies[id]
 fundorte(s)
 s.t=8
 injure(s,e,300,eyes(e),'rifle',still)
 assert.equal(e.drop.gun.id,waffe)
 const alt=s.w.slots.map(g=>g.id)
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z})
 take(s,'loot',id,e.drop,still)
 const neu=laden(s)
 assert(neu.w.slots.some(g=>g.id===waffe))
 assert(neu.enemies[id].drop.exchanged)
 take(neu,'loot',id,neu.enemies[id].drop,still)
 const fort=laden(neu)
 assert.deepEqual(fort.w.slots.map(g=>g.id),alt)
 assert.equal(fort.enemies[id].drop.gun.id,waffe)
}
console.log('Dienstwaffen der Hangarwerkstatt und des Werkzeuggangs zweimal getauscht und geladen')
