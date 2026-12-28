import {anzahlRahmen} from './werkstatt29a-liste.mjs'
// node tests/werkstatt26-teile.mjs
import assert from 'node:assert/strict'
import {pruefeSerie} from './werkstatt-serie.mjs'
import {treffer} from '../werkstatt-suche.js'
import {neu37} from './arsenal100-liste.mjs'
import {gehaeuse} from '../werkstatt-teile.js'
import {rahmen26,magazine26,schaefte26} from '../werkstatt-26.js'
import {probe,rig,hand,V} from './animationsprobe.mjs'
const rest=[...neu37,...'revolver taser p90 bizon gatling double gl rocket flare quad bar shield ksg g11 sw500 c96'.split(' ')]
const ids=Object.keys(rahmen26)
assert.deepEqual([...ids,'bar','shield'].sort(),rest.slice().sort())
for(const id of ids)assert.equal(Object.keys(gehaeuse[id]).length,anzahlRahmen(id),id)
for(const id of ids)assert.equal(Object.keys(gehaeuse[id])[2],rahmen26[id][0])
for(const [q,n] of Object.entries({Drahtschubschaft:30,Stummelschaft:47,Zweihandgriff:1,Kipprahmen:3}))
 assert.equal(treffer(q).length,n,q)
for(const id of ['double','gl','flare']){
 const p=probe(id,60,{gehaeuse:'kippsteg'})
 p.draw()
 const steg=p.b.getObjectByName('Schwenkauflage')
 assert(steg?.visible&&p.b.getObjectByName('Kipplauf').getObjectByName(steg.name)===steg,id)
 p.g.gehaeuse='none'
 p.draw()
 assert(!steg.visible,id)
}
// Die Hand darf beim Lösen und Einsetzen der Doppeltrommel auch bei
// einem nach hinten versetzten Magazinschacht nicht aus dem Bild laufen.
for(const id of ['mp40','fal','an94','stg44','g3','sg553']){
 const p=probe(id,60,{gehaeuse:'bullpup',magazine:'twin'})
 p.fill(0);p.g.reserve=p.cap
 p.step({reload:true})
 const r=p.w.reload
 for(const u of [.18,.29,.56,.65,.69]){
  p.phase(r,u)
  const ort=hand('L').getWorldPosition(new V()).project(rig.camera)
  assert(Math.max(Math.abs(ort.x),Math.abs(ort.y))<1,id+' Stützhand bei '+u)
 }
 p.phase(r,1.04)
 assert.equal(p.mag(),p.cap)
}
const neu=Object.fromEntries(Object.entries(magazine26).map(([k,werte])=>[k,Object.keys(werte).join(' ')]))
const ohne=schaefte26.none.split(' ')
assert.equal(ohne.length,11)
const ergebnis=pruefeSerie(rest,neu,ohne)
const {magazine,modelle,schub,stummel,rahmengriffe}=ergebnis
assert.deepEqual([magazine,modelle,schub,stummel,rahmengriffe],[40,53,13,22,4])
console.log(ergebnis)
