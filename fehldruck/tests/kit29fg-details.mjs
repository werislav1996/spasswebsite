// node tests/kit29fg-details.mjs
// Beschläge über echte Schuss-, Wechsel- und Prüfgesten prüfen.
import assert from 'node:assert/strict'
import {probe,rig,lokal,nah,hand} from './animationsprobe.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'

function muster(id,art='kittaktik',teile={}){
 const plan=entwurf(id,null,art)
 const p=probe(id,120,{...plan.config,...teile})
 if(plan.load)p.g.selected=plan.load
 p.draw()
 return p
}
function sichtbar(b,name){
 const liste=[]
 b.traverseVisible(o=>{if(o.name===name)liste.push(o)})
 return liste
}
function teil(b,name){
 const liste=sichtbar(b,name)
 assert.equal(liste.length,1,b.name+' · '+name)
 return liste[0]
}
function schuss(p){
 p.step({fire:true,pressed:true})
 p.step({},.023)
}
for(const id of ['pistol','compact']){
 const p=muster(id),b=p.b
 const z=name=>lokal(teil(b,name),b).z
 const bruecke=id==='pistol'?'Sportbrücke':'Fensterführung'
 const ruhend=z(bruecke)
 schuss(p)
 const weg=z('Kit · Schlittenwangen')
 assert(weg>15)
 nah(z('Visieraufnahme'),id==='pistol'?0:weg)
 nah(z(bruecke),ruhend+z('Visieraufnahme'))
 p.step({},.77)
 nah(z('Visieraufnahme'),0)
 // Nach dem Rückbau läuft die P226-Serienoptik wieder mit.
 const original=probe(id,120,{optic:'dot'})
 schuss(original)
 assert(lokal(teil(original.b,'Visieraufnahme'),original.b).z>15)
 assert.equal(sichtbar(original.b,bruecke).length,0)
}
{
 const p=muster('uzi'),links=rig.scene.getObjectByName('uzi-L')
 p.fill(5)
 schuss(p)
 assert.notEqual(p.g.mag,p.g.left)
 nah(teil(p.b,'Füllstand').scale.y,p.g.mag/p.cap)
 nah(teil(links,'Füllstand').scale.y,p.g.left/p.cap)
}
{
 const p=muster('mp','kittaktik',{akimbo:true,support:'none'})
 p.fill(4);p.draw()
 teil(p.b,'Geladen · subsonic')
 teil(rig.scene.getObjectByName('mp-L'),'Geladen · normal')
}
{
 const p=muster('mp7','kitmodern'),b=p.b
 const griff=teil(b,'Stützhand'),kappe=teil(b,'Kit · MP7-Kappe')
 const z=lokal(kappe,b).z
 p.step({inspect:true})
 const i=p.w.inspect
 p.phase(i,.34)
 assert(griff.rotation.x>1.2)
 nah(lokal(kappe,b).z,z)
 const fingerdistanz=()=>lokal(hand('L'),kappe).z
 const vorn=fingerdistanz()
 p.phase(i,.61)
 nah(griff.rotation.x,0)
 assert(lokal(kappe,b).z<z-50)
 assert(fingerdistanz()>vorn+140)
 p.phase(i,.76)
 nah(lokal(kappe,b).z,z)
}
for(const n of [1,2]){
 const p=muster('vector')
 const stand=()=>[1,2].map(k=>sichtbar(p.b,'Doppelschuss '+k).length)
 p.fill(n)
 schuss(p)
 for(let i=0;i<12;i++)p.step()
 assert.equal(p.shots().length,n)
 assert.deepEqual(stand(),[1,n-1])
 p.step({},.46)
 assert.deepEqual(stand(),[0,0])
}
{
 const p=muster('ksg'),b=p.b
 const z=()=>lokal(teil(b,'Kit · KSG-Pumpmantel'),b).z
 const start=z(),wahl=teil(b,'Aktive Röhre')
 p.step({fire:true,pressed:true})
 p.step({alt:true},.06)
 const vorgemerkt=teil(b,'Wahl vorgemerkt')
 assert(vorgemerkt.position.y>0&&wahl.position.y<0)
 p.step({},.34)
 assert(z()>start+85)
 assert(vorgemerkt.visible)
 p.step({},.42)
 assert(!vorgemerkt.visible&&wahl.position.y>0)
 nah(z(),start)
}
{
 const p=muster('six12')
 for(const n of [6,4,0]){
  p.fill(n);p.draw()
  assert.equal(sichtbar(p.b,'Belegt').length,n)
  assert.equal(sichtbar(p.b,'Kassette · slug').length,n)
 }
 p.fill(2)
 p.g.selected='normal'
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.18)
 assert.equal(sichtbar(p.b,'Kassette · slug').length,2)
 p.phase(r,.58)
 assert.equal(sichtbar(p.b,'Kassette · normal').length,6)
 p.phase(r,1.04)
 assert.equal(sichtbar(p.b,'Kassette · normal').length,6)
 schuss(p)
 assert.equal(p.g.spent,1)
 assert.equal(sichtbar(teil(p.b,'Kammer 1'),'Belegt').length,0)
 assert.equal(sichtbar(p.b,'Kassette · normal').length,5)
 const geschlossen=muster('six12','kitmodern')
 assert.equal(sichtbar(geschlossen.b,'Belegt').length,0)
 assert.equal(sichtbar(geschlossen.b,'Kassettenrippe').length,6)
}
for(const [id,k] of [['mp','subsonic'],['svd','match'],['scar','match']]){
 const p=muster(id)
 p.fill(2)
 p.g.selected='normal'
 p.draw()
 teil(p.b,'Geladen · '+k)
 teil(p.b,'Vorwahl · normal')
 p.fill(0);p.draw()
 assert.equal(sichtbar(p.b,'Geladen · '+k).length,0)
 teil(p.b,'Vorwahl · normal')
}
for(const [id,art,name,zeit,lage] of [
 ['fmg9','kittaktik','Visieraufnahme',.45,x=>-x.position.y/28],
 ['b93','kittaktik','Stützhand',.32,x=>x.rotation.x],
 ['b93','kittaktik','Schaft · wire',.57,x=>x.rotation.y],
 ['lmg','kitmodern','Kit · Para-Schieber',.73,x=>-x.parent.position.z/56],
 ['scar','kittaktik','Kit · Wangenpolster',.73,x=>x.position.y/8],
 ['eagle','kitmodern','Eagle-Fensterdeckel',.73,x=>-x.rotation.z],
 ['g36c','kittaktik','Schutzdeckel',.73,x=>-x.rotation.x],
 ['m14ebr','kittaktik','Klappvergrösserung',.73,x=>-x.rotation.z]
]){
 const p=muster(id,art),o=teil(p.b,name),anfang=lage(o)
 p.step({inspect:true})
 const i=p.w.inspect
 p.phase(i,zeit)
 assert(lage(o)>anfang+.9,id+' · '+name)
 const wert=lage(o)
 p.draw()
 nah(lage(o),wert)
 p.phase(i,1.05)
 nah(lage(o),anfang)
}
for(const [art,n] of [['kitmodern',0],['kittaktik',1]]){
 const p=muster('mp5',art)
 assert.equal(sichtbar(p.b,'Kit · SD-Rippenhülse').length,n)
}
console.log('2.9f/g · Schlitten, Visierbrücken, Akimbo, Impulse, Kassetten, Röhren, Sorten und Prüfgesten geprüft')
